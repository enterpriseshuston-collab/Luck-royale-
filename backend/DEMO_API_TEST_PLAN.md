# Demo API smoke-test plan

Run these checks only against the deployed pre-launch demo backend. Do not use real payment credentials or real customer data.

Base URL: `https://luck-royale-api.onrender.com`

## 1. Health and readiness
- `GET /healthz` should return HTTP 200 and identify sandbox mode.
- `GET /readyz` should return HTTP 200 when PostgreSQL is reachable. `paymentsEnabled` must remain `false`.

## 2. Create a demo player
Request:
```http
POST /api/demo/players
Content-Type: application/json

{"displayName":"Demo Player"}
```
Expected: HTTP 201, a UUID profile ID, a unique `LRD-` referral code, and `mode: "demo"`.

## 3. Referral attribution
- Create a second demo profile with the first profile's referral code.
- The second profile response should return `referred: true`.
- Fetch the first profile and confirm `verified_demo_referrals` increases to 1.
- Try a made-up referral code; expected HTTP 400.

## 4. Free demo ticket codes
Request:
```http
POST /api/demo/players/PLAYER_UUID/tickets
Content-Type: application/json

{"quantity":2}
```
Expected: HTTP 201 and two unique `LRD-` codes with a notice that they have no monetary value. Confirm GET on the matching tickets endpoint returns those codes.

## 5. Draw history
- `GET /api/demo/draw-history` should return an empty list until a demo history record is explicitly published.
- No real draw, winner, prize, wallet credit, or payment must be created by any demo endpoint.

## 6. Negative checks
- Invalid display name: HTTP 400.
- Quantity 0 or greater than 20: HTTP 400.
- Unknown profile UUID: HTTP 404.
- Unknown referral code: HTTP 400.

## Security boundary
These are demonstration endpoints, not production account endpoints. There is no login, password, email verification, private player data, or real-money capability. Do not store sensitive information in demo profiles. Before production, replace this flow with reviewed authentication, authorization, privacy controls, abuse prevention, and independent security testing.
