import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import pg from "pg";
import { randomUUID, createHash, timingSafeEqual } from "node:crypto";

const { Pool } = pg;
const app = express();
app.disable("x-powered-by");
app.use(helmet());
app.use(express.json({ limit: "32kb", verify: (req, _res, buffer) => { req.rawBody = Buffer.from(buffer); } }));
app.use("/api/", rateLimit({ windowMs: 60_000, limit: 30, standardHeaders: true, legacyHeaders: false }));

const port = Number(process.env.PORT || 10000);
const required = ["DATABASE_URL", "MONNIFY_API_KEY", "MONNIFY_SECRET_KEY", "MONNIFY_CONTRACT_CODE"];
const configured = required.every((key) => Boolean(process.env[key]));
const sandbox = process.env.MONNIFY_BASE_URL === "https://sandbox.monnify.com";
const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : undefined
    })
  : null;

function ensureSandbox() {
  if (!sandbox) {
    const error = new Error("Only Monnify sandbox mode is enabled in this build.");
    error.status = 403;
    throw error;
  }
  if (!configured || !pool) {
    const error = new Error("Backend setup is incomplete. Configure database and Monnify TEST credentials.");
    error.status = 503;
    throw error;
  }
}

async function monnifyToken() {
  const credentials = Buffer.from(
    `${process.env.MONNIFY_API_KEY}:${process.env.MONNIFY_SECRET_KEY}`
  ).toString("base64");
  const response = await fetch(`${process.env.MONNIFY_BASE_URL}/api/v1/auth/login`, {
    method: "POST",
    headers: { Authorization: `Basic ${credentials}`, "Content-Type": "application/json" }
  });
  const data = await response.json();
  if (!response.ok || !data.requestSuccessful || !data.responseBody?.accessToken) {
    throw new Error("Monnify sandbox authentication failed.");
  }
  return data.responseBody.accessToken;
}

async function verifyMonnifyPayment(paymentReference) {
  const token = await monnifyToken();
  const url = new URL("/api/v2/merchant/transactions/query", process.env.MONNIFY_BASE_URL);
  url.searchParams.set("paymentReference", paymentReference);
  const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  const data = await response.json();
  if (!response.ok || !data.requestSuccessful) throw new Error("Unable to verify payment with Monnify.");
  return data.responseBody;
}

app.get("/healthz", (_req, res) => res.json({
  ok: true,
  service: "luck-royale-backend",
  mode: sandbox ? "sandbox" : "disabled"
}));

app.get("/readyz", async (_req, res) => {
  try {
    if (!pool) return res.status(503).json({ ready: false, database: "not_configured" });
    await pool.query("SELECT 1");
    return res.json({
      ready: true,
      database: "connected",
      sandboxCredentialsConfigured: configured,
      paymentsEnabled: false
    });
  } catch {
    return res.status(503).json({ ready: false, database: "unavailable" });
  }
});

app.post("/api/sandbox/payments/initialize", async (req, res) => {
  try {
    ensureSandbox();
    const { email } = req.body ?? {};
    const amountNaira = Number(req.body?.amountNaira);
    if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: "Enter a valid email address." });
    }
    if (!Number.isSafeInteger(amountNaira) || amountNaira < 100 || amountNaira > 100000) {
      return res.status(400).json({ error: "Sandbox test amount must be between ₦100 and ₦100,000." });
    }

    const paymentReference = `LR-SANDBOX-${randomUUID()}`;
    const amountKobo = amountNaira * 100;
    const token = await monnifyToken();
    const response = await fetch(`${process.env.MONNIFY_BASE_URL}/api/v1/merchant/transactions/init-transaction`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: amountNaira,
        customerEmail: email,
        paymentReference,
        paymentDescription: "Luck Royale sandbox integration test — no lottery entry or prize",
        currencyCode: "NGN",
        contractCode: process.env.MONNIFY_CONTRACT_CODE,
        redirectUrl: `${process.env.PUBLIC_SITE_URL || "https://luck-royale.onrender.com"}/?sandboxPayment=complete`,
        paymentMethods: ["ACCOUNT_TRANSFER", "CARD"]
      })
    });
    const data = await response.json();
    const body = data.responseBody;
    if (!response.ok || !data.requestSuccessful || !body?.checkoutUrl) {
      return res.status(502).json({ error: "Monnify could not create a sandbox checkout." });
    }

    await pool.query(
      `INSERT INTO payment_attempts
       (payment_reference, customer_email, amount_kobo, checkout_url, provider_transaction_reference)
       VALUES ($1,$2,$3,$4,$5)`,
      [paymentReference, email, amountKobo, body.checkoutUrl, body.transactionReference ?? null]
    );
    return res.status(201).json({ paymentReference, checkoutUrl: body.checkoutUrl, mode: "sandbox" });
  } catch (error) {
    return res.status(error.status || 500).json({ error: error.status ? error.message : "Could not initialize sandbox payment." });
  }
});

app.post("/api/sandbox/payments/verify", async (req, res) => {
  try {
    ensureSandbox();
    const { paymentReference } = req.body ?? {};
    if (typeof paymentReference !== "string" || !paymentReference.startsWith("LR-SANDBOX-")) {
      return res.status(400).json({ error: "Invalid sandbox payment reference." });
    }
    const stored = await pool.query(
      "SELECT payment_reference, amount_kobo, status FROM payment_attempts WHERE payment_reference=$1",
      [paymentReference]
    );
    if (!stored.rowCount) return res.status(404).json({ error: "Payment reference not found." });

    const verified = await verifyMonnifyPayment(paymentReference);
    const paidKobo = Math.round(Number(verified.amountPaid) * 100);
    const valid = verified.paymentStatus === "PAID"
      && verified.currencyCode === "NGN"
      && paidKobo === Number(stored.rows[0].amount_kobo);

    if (valid) {
      await pool.query(
        "UPDATE payment_attempts SET status='PAID', amount_paid_kobo=$2, updated_at=NOW() WHERE payment_reference=$1 AND status='PENDING'",
        [paymentReference, paidKobo]
      );
    }
    return res.json({ verified: valid, paymentStatus: valid ? "PAID" : verified.paymentStatus, mode: "sandbox", note: "Sandbox verification only. No wallet balance, lottery entry, or prize is issued." });
  } catch (error) {
    return res.status(error.status || 500).json({ error: error.status ? error.message : "Payment verification failed." });
  }
});

app.post("/api/sandbox/monnify-webhook", async (req, res) => {
  try {
    ensureSandbox();
    const payload = req.body;
    const paymentReference = payload?.eventData?.paymentReference;
    if (typeof paymentReference !== "string") return res.status(400).json({ received: false });
    // Sandbox webhooks may omit monnify-signature. The payment is never marked paid
    // from a webhook alone; the verification endpoint performs a server-to-server check.
    const signature = req.get("monnify-signature");
    if (signature) {
      const expected = createHash("sha512").update(process.env.MONNIFY_SECRET_KEY + (req.rawBody || Buffer.from(""))).digest("hex");
      const a = Buffer.from(signature, "hex");
      const b = Buffer.from(expected, "hex");
      if (a.length !== b.length || !timingSafeEqual(a, b)) return res.status(401).json({ received: false });
    }
    return res.status(200).json({ received: true, action: "verification_required" });
  } catch {
    return res.status(400).json({ received: false });
  }
});

app.use((err, _req, res, _next) => {
  res.status(500).json({ error: "Unexpected server error." });
});

async function start() {
  if (!pool) throw new Error("DATABASE_URL is required to start the backend.");

  // Idempotent bootstrap for the initial sandbox schema.
  await pool.query(`
    CREATE TABLE IF NOT EXISTS payment_attempts (
      id BIGSERIAL PRIMARY KEY,
      payment_reference TEXT NOT NULL UNIQUE,
      customer_email TEXT NOT NULL,
      amount_kobo BIGINT NOT NULL CHECK (amount_kobo > 0),
      currency TEXT NOT NULL DEFAULT 'NGN',
      provider TEXT NOT NULL DEFAULT 'monnify_sandbox',
      provider_transaction_reference TEXT,
      checkout_url TEXT,
      status TEXT NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING','PAID','FAILED','EXPIRED')),
      amount_paid_kobo BIGINT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS payment_attempts_status_created_idx
      ON payment_attempts(status, created_at DESC);
  `);

  app.listen(port, "0.0.0.0", () => {
    console.log(`Luck Royale backend listening on ${port}`);
  });
}

start().catch((error) => {
  console.error("Backend startup failed: database initialization could not complete.");
  process.exit(1);
});
