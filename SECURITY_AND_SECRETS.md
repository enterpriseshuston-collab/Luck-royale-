# Luck Royale — Security and secrets handling

## Approved secret storage
Use the Render service's **Environment** settings as the server-side secret store for the backend. Secret values must never be placed in:
- GitHub source files or commits
- frontend HTML, browser JavaScript, or public build variables
- chat messages, screenshots, email, or support tickets
- public documents or issue trackers

Render's environment-variable listing may show variable names without revealing their values. That is expected. The backend reads the values at runtime.

## Required backend variables
- `DATABASE_URL` — PostgreSQL connection URL; sensitive.
- `MONNIFY_BASE_URL` — must remain `https://sandbox.monnify.com` for this build.
- `MONNIFY_API_KEY` — Monnify TEST key; sensitive.
- `MONNIFY_SECRET_KEY` — Monnify TEST secret; sensitive.
- `MONNIFY_CONTRACT_CODE` — Monnify TEST contract code; treat as confidential.
- `PUBLIC_SITE_URL` — public frontend origin; not a secret.
- `NODE_ENV` — runtime mode.

## Founder private-entry procedure
1. Open the Render dashboard for the `luck-royale-api` service.
2. Open **Environment**.
3. Add or edit the variable using the exact key above.
4. Paste the value directly into Render's Value field.
5. Save and deploy.
6. Do not paste the value into ChatGPT or commit it to GitHub.

There is no need to create or share a PIN with ChatGPT. A password manager controlled by the business owner is appropriate for keeping a backup of credentials. ChatGPT cannot retrieve a secret that the provider intentionally hides from the environment-variable listing.

## Credential exposure response
If a database URL, API secret, password, or private key is pasted into a chat or public repository, treat it as exposed:
1. Rotate/revoke it at the issuing provider.
2. Update the corresponding Render environment variable with the new value.
3. Redeploy and verify service readiness.
4. Remove the exposed value from source control if it was committed; rotating remains necessary even after deletion.

## Current security status
- Backend environment stores the database URL and Monnify TEST API key.
- Database URL was shared in a chat during setup and must be rotated before production use.
- Monnify TEST secret key and TEST contract code are not yet configured.
- No production credentials should be added until written provider approval and required regulatory authorisations exist.
