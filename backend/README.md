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
