# Luck Royale backend (sandbox scaffold)

This is a separate Node.js API for the existing static Render website.

## Safety boundary

This branch intentionally supports **sandbox payment integration tests only**. It does not create customer wallets, sell lottery entries, issue tickets, award prizes, or enable withdrawals. Production Monnify mode is not implemented. Do not use it to collect real-money lottery or gambling payments. Obtain written approval from Monnify and all required Nigerian/state gaming authorizations before designing any production-money flow.

## Render service

Create a Node Web Service from this repository:
- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Health check: `/healthz`

Attach a PostgreSQL database and set these variables on the **backend service only**:
- `DATABASE_URL` — Render internal database URL
- `MONNIFY_BASE_URL=https://sandbox.monnify.com`
- `MONNIFY_API_KEY` — Monnify TEST API key
- `MONNIFY_SECRET_KEY` — Monnify TEST secret
- `MONNIFY_CONTRACT_CODE` — Monnify TEST contract code
- `PUBLIC_SITE_URL=https://luck-royale.onrender.com`
- `NODE_ENV=production`

Never put the secret key in frontend JavaScript or commit it to GitHub.

The backend now creates the initial `payment_attempts` table and index idempotently during startup. Keep `schema.sql` as the documented reference for the same initial schema. Confirm the table exists before sandbox testing. Set the Monnify transaction-completion webhook URL to:
`https://YOUR-BACKEND.onrender.com/api/sandbox/monnify-webhook`

## Endpoints

- `GET /healthz`
- `POST /api/sandbox/payments/initialize` body: `{"email":"test@example.com","amountNaira":100}`
- `POST /api/sandbox/payments/verify` body: `{"paymentReference":"LR-SANDBOX-..."}`

A successful sandbox verification is recorded for audit only. It does not credit a wallet or issue any lottery value.


## Free demo player and referral API

The backend also exposes a non-monetary demonstration flow:

- `POST /api/demo/players` — create a demo profile using a display name and optional existing demo referral code.
- `GET /api/demo/players/:id` — view that demo profile, its demo referral count, and demo ticket count.
- `POST /api/demo/players/:id/tickets` — create 1–20 free demonstration codes.
- `GET /api/demo/players/:id/tickets` — list those demonstration codes.
- `GET /api/demo/draw-history` — list only explicitly published demonstration history records.

These endpoints do not implement secure production authentication or identity verification. A demo profile ID is a locator, not a secure login credential. Do not use these endpoints for private user information, real money, actual lottery entries, cash balances, withdrawals, or prizes. Referral counts are demonstration counts only and do not establish legal eligibility or actual odds. The draw-history table is empty unless a controlled demo record is explicitly inserted.
