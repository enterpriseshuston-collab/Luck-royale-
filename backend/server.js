import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import pg from "pg";
import { randomUUID, createHash, timingSafeEqual } from "node:crypto";

const { Pool } = pg;
const app = express();
app.disable("x-powered-by");
app.use(helmet());
// Permit browser calls only from the published Luck Royale frontend origin.
const allowedFrontendOrigin = process.env.PUBLIC_SITE_URL || "https://luck-royale.onrender.com";
app.use((req, res, next) => {
  const origin = req.get("origin");
  if (origin === allowedFrontendOrigin) {
    res.setHeader("Access-Control-Allow-Origin", allowedFrontendOrigin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  }
  if (req.method === "OPTIONS") {
    return res.sendStatus(origin === allowedFrontendOrigin ? 204 : 403);
  }
  return next();
});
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


// Free, non-transferable demonstration profiles. These are not production accounts.
app.post("/api/demo/players", async (req, res) => {
  try {
    if (!pool) return res.status(503).json({ error: "Database unavailable." });
    const displayName = typeof req.body?.displayName === "string" ? req.body.displayName.trim() : "";
    const referralCode = typeof req.body?.referralCode === "string" ? req.body.referralCode.trim().toUpperCase() : "";
    if (displayName.length < 2 || displayName.length > 24 || !/^[a-zA-Z0-9 _-]+$/.test(displayName)) {
      return res.status(400).json({ error: "Display name must be 2–24 letters, numbers, spaces, _ or -." });
    }
    let referredBy = null;
    if (referralCode) {
      const referrer = await pool.query("SELECT id FROM demo_players WHERE referral_code=$1", [referralCode]);
      if (!referrer.rowCount) return res.status(400).json({ error: "That demo referral code does not exist." });
      referredBy = referrer.rows[0].id;
    }
    const id = randomUUID();
    const code = "LRD-" + randomUUID().replace(/-/g, "").slice(0, 10).toUpperCase();
    const inserted = await pool.query(
      "INSERT INTO demo_players (id, display_name, referral_code, referred_by) VALUES ($1,$2,$3,$4) RETURNING id, display_name, referral_code, created_at",
      [id, displayName, code, referredBy]
    );
    return res.status(201).json({ player: inserted.rows[0], referred: Boolean(referredBy), mode: "demo", notice: "Demo profile only. No password, payment, cash balance, or prize is created." });
  } catch {
    return res.status(500).json({ error: "Could not create demo profile." });
  }
});

app.get("/api/demo/players/:id", async (req, res) => {
  try {
    if (!pool) return res.status(503).json({ error: "Database unavailable." });
    const result = await pool.query(
      `SELECT p.id, p.display_name, p.referral_code, p.created_at,
        (SELECT COUNT(*)::int FROM demo_players r WHERE r.referred_by=p.id) AS verified_demo_referrals,
        (SELECT COUNT(*)::int FROM demo_entries e WHERE e.player_id=p.id) AS demo_ticket_count
       FROM demo_players p WHERE p.id=$1`,
      [req.params.id]
    );
    if (!result.rowCount) return res.status(404).json({ error: "Demo profile not found." });
    return res.json({ player: result.rows[0], mode: "demo" });
  } catch {
    return res.status(500).json({ error: "Could not load demo profile." });
  }
});

app.post("/api/demo/players/:id/tickets", async (req, res) => {
  try {
    if (!pool) return res.status(503).json({ error: "Database unavailable." });
    const quantity = Number(req.body?.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      return res.status(400).json({ error: "Demo ticket quantity must be between 1 and 20." });
    }
    const player = await pool.query("SELECT id FROM demo_players WHERE id=$1", [req.params.id]);
    if (!player.rowCount) return res.status(404).json({ error: "Demo profile not found." });
    const tickets = [];
    for (let i = 0; i < quantity; i++) {
      const code = "LRD-" + randomUUID().replace(/-/g, "").slice(0, 12).toUpperCase();
      const row = await pool.query(
        "INSERT INTO demo_entries (player_id, ticket_code) VALUES ($1,$2) RETURNING ticket_code, created_at",
        [req.params.id, code]
      );
      tickets.push(row.rows[0]);
    }
    return res.status(201).json({ tickets, mode: "demo", notice: "These free demo codes are not lottery entries and have no monetary value." });
  } catch {
    return res.status(500).json({ error: "Could not generate demo ticket codes." });
  }
});

app.get("/api/demo/players/:id/tickets", async (req, res) => {
  try {
    if (!pool) return res.status(503).json({ error: "Database unavailable." });
    const result = await pool.query(
      "SELECT ticket_code, created_at FROM demo_entries WHERE player_id=$1 ORDER BY created_at DESC LIMIT 100",
      [req.params.id]
    );
    return res.json({ tickets: result.rows, mode: "demo" });
  } catch {
    return res.status(500).json({ error: "Could not load demo tickets." });
  }
});

app.get("/api/demo/draw-history", async (_req, res) => {
  try {
    if (!pool) return res.status(503).json({ error: "Database unavailable." });
    const result = await pool.query(
      "SELECT public_draw_id, published_at, result_summary FROM demo_draw_history WHERE is_published=true ORDER BY published_at DESC LIMIT 50"
    );
    return res.json({ draws: result.rows, mode: "demo", notice: "Only explicitly published demo records appear here. No real draw is performed." });
  } catch {
    return res.status(500).json({ error: "Could not load draw history." });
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

    CREATE TABLE IF NOT EXISTS demo_players (
      id UUID PRIMARY KEY,
      display_name VARCHAR(24) NOT NULL,
      referral_code VARCHAR(20) NOT NULL UNIQUE,
      referred_by UUID REFERENCES demo_players(id) ON DELETE SET NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS demo_players_referred_by_idx ON demo_players(referred_by);

    CREATE TABLE IF NOT EXISTS demo_entries (
      id BIGSERIAL PRIMARY KEY,
      player_id UUID NOT NULL REFERENCES demo_players(id) ON DELETE CASCADE,
      ticket_code VARCHAR(24) NOT NULL UNIQUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS demo_entries_player_created_idx ON demo_entries(player_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS demo_draw_history (
      id BIGSERIAL PRIMARY KEY,
      public_draw_id VARCHAR(40) NOT NULL UNIQUE,
      published_at TIMESTAMPTZ NOT NULL,
      result_summary TEXT NOT NULL,
      is_published BOOLEAN NOT NULL DEFAULT FALSE
    );
  `);

  app.listen(port, "0.0.0.0", () => {
    console.log(`Luck Royale backend listening on ${port}`);
  });
}

start().catch((error) => {
  console.error("Backend startup failed: database initialization could not complete.");
  process.exit(1);
});
