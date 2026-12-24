# Luck Royale — Execution Roadmap

Updated: 23 December 2026

## Project owner brief

Build Luck Royale as a polished Nigerian Naira-first lottery-style product, with the lottery as the primary experience and the arcade as secondary. The proposed commercial model in the brief is ₦100 per ticket, one ₦10,000 prize per draw, 12-hour rounds, and referral-based additional draw weight.

**Current operating mode: pre-launch demonstration only.** No real deposits, paid entries, cash prizes, withdrawals, or live random draw may be enabled until the legal operator, regulator approvals, payment-provider written approval, age/jurisdiction controls, and independent security review are complete. Do not disguise lottery payments as another product.

## Work split

### Builder / technical execution (ChatGPT can prepare and implement)
- Maintain the GitHub project and product specification.
- Build the responsive frontend and accessible player flows.
- Build a demo account, demo ticket wallet, demo referral dashboard, demo round timer, simulated draw animation, and clearly marked demo reports.
- Design the backend and database schema for a future authorised operation without activating real-money features.
- Prepare test plans, deployment checklists, support/terms drafts, security requirements, and regulator/payment-provider inquiry drafts.
- Inspect GitHub commits and Render deployment status; report only verified deployment results.
- Keep secrets out of source code and browser JavaScript.

### Founder / authorised adult / professional actions (cannot be performed or represented by ChatGPT)
- Decide who the legal business owner is and ensure that person is legally eligible.
- Engage a Nigerian gaming/regulatory lawyer.
- Incorporate the business through CAC if counsel confirms the correct structure and objects.
- Obtain the applicable Rivers State authorisation and any other state authorisations before targeting residents there.
- Obtain written payment-provider acceptance for this exact lottery model.
- Open and control the legitimate business bank/settlement account.
- Provide truthful KYC and beneficial ownership information directly to the relevant providers and authorities.
- Pay official fees only after verifying the regulator, invoice, and official payment channel.
- Sign applications, declarations, contracts, and legal terms.
- Arrange insurance/bank guarantee/capital requirements if imposed by the applicable regulator.
- Approve the final commercial rules and appoint independent legal/accounting/security reviewers.

## Regulatory research findings (not legal advice)

1. The Supreme Court judgment of 22 November 2024 in A.G. Lagos State & Ors v A.G. Federation & Ors (SC/1/2008) affirmed state legislative competence over lotteries within states. Do not assume a single national licence automatically covers all Nigerian states.
2. The Federation of State Gaming Regulators of Nigeria (FSGRN) published a notice on 16 December 2026 distinguishing corporate income tax from state gaming licences, Good Causes Levy, and other regulatory obligations. Tax registration is not a gaming licence.
3. A 2025 Aluko & Oyebode state regulatory tracker identifies the Rivers Gaming (Licensing) Law and Casino (Licensing and Taxation) Law, and says the Rivers State Board of Internal Revenue regulates gaming within the state. This secondary-source finding must be confirmed with the current Rivers authority and local counsel.
4. The exact current Rivers licensing authority, application route, licence category for this specific online paid-entry draw, fees, capital/security requirements, reporting, tax/levy basis, and permitted online reach remain to be confirmed in writing.
5. Nationwide online availability raises multi-state jurisdiction questions. Do not open access to other states until counsel maps the required authorisations and geo-restrictions.

Research links:
- Supreme Court ruling coverage: https://www.channelstv.com/2024/11/22/supreme-court-nullifies-national-lottery-act/
- FSGRN notice: https://fsgrn.org/clarification-on-corporate-income-tax-and-the-distinct-licensing-and-regulatory-obligations-of-gaming-operators-in-nigeria/
- Aluko & Oyebode state tracker: https://aluko-oyebode.com/wp-content/uploads/2026/07/State-Regulation-in-the-Gaming-Sector-Update-May-1.pdf

## Phase 0 — Keep demo safe and accurate
- Retain prominent pre-launch/demo notices.
- Demo credits and demo tickets have no monetary value and cannot be bought, redeemed, or withdrawn.
- Disable all payment gateway buttons, deposit instructions, cashout and real prize claims.
- Do not display fabricated players, referral counts, live odds, winners, or financial balances.
- Clearly label countdowns and spinning-wheel outcomes as simulations.
- Do not collect bank details, card details, PINs, OTPs, or payment credentials.

## Phase 1 — Define the product and rules
Before legal submission, prepare a versioned scheme document answering:
- Is this a public lottery, raffle, prize competition, or another regulated product under Rivers law? Obtain counsel/regulator classification.
- Who may participate, minimum age, identity checks, excluded jurisdictions, and geolocation rules.
- Exact 12-hour schedule and Africa/Lagos timezone; handling of outages, late payments, refunds, and interrupted rounds.
- Exact referral formula, qualification, cap, anti-self-referral and anti-fraud checks.
- Ticket issuance, unique code format, cancellation/refund/chargeback rules.
- Prize funding, unclaimed prizes, winner verification, payout deadlines, tax withholding if applicable.
- Independent draw verification, audit publication, complaints and dispute process.
- Advertising, responsible-gaming controls, limits, self-exclusion, and customer support.

## Phase 2 — Regulator and legal review
1. Ask Rivers State's current competent gaming authority to identify itself and confirm the law and licence category applicable to an online, paid-entry, chance-based draw with cash prizes and referral-weighted entries.
2. Request the current application pack, fees, documents, technical standards, capital/security requirements, levy/reporting schedule, inspection process, and approval timelines.
3. Ask whether approval covers only Rivers residents and what is required before accepting players in other states.
4. Ask whether the proposed referral mechanic changes the licence category or requires separate approval.
5. Have Nigerian gaming counsel review the scheme, company structure, consumer terms, data protection, AML/KYC, advertising and tax treatment.
6. Do not file or pay using outdated federal/NLRC materials as if they were current Rivers requirements.

## Phase 3 — Company, finance and provider onboarding
- Incorporate the correct legal entity after counsel confirms its objects and ownership requirements.
- Obtain tax registration and accounting advice; this does not replace gaming authorisation.
- Open a business bank account in the legal entity's name.
- Send the complete scheme and licence evidence to candidate providers (for example Paystack or Monnify) and request written approval for the exact lottery transactions.
- Compare only providers that approve the model in writing, including bank transfer/virtual account, card/USSD availability, settlement timing, webhook security, fees, reserves, refunds, disputes, payout support, and prohibited-business clauses.
- Keep customer funds, prize liabilities, taxes/levies, refunds, and operating surplus separately accounted for. Never treat gross collections as owner profit.
- Never route customer funds through an unrelated personal account or obscure the purpose of payment.

## Phase 4 — Production engineering (only after gates clear)
Target architecture:
- Frontend: responsive Next.js/TypeScript application.
- API: server-side TypeScript service with schema validation and role-based access.
- Database: PostgreSQL with immutable financial/draw audit events.
- Auth: managed authentication, verified email/phone, age/identity checks as legally required, MFA for administrators.
- Payments: provider adapter; server-created payment references; signed webhook verification; idempotency; reconciliation; refunds.
- Tickets: transactionally issue one unique ticket record per paid ticket only after verified successful payment.
- Referrals: server-verified attribution, duplicate/self-referral detection, published formula and caps.
- Draw: lock round and entry snapshot; use cryptographically secure random selection on server; preserve snapshot hash, algorithm/version, timestamp, operator and independent audit data. Animation only visualises the already-determined result.
- Finance: double-entry ledger; prize reserve; fees; refunds/chargebacks; taxes/levies; payout approvals; reconciliation.
- Operations: backups, monitoring, alerts, incident response, access logs, security testing, disaster recovery.

## Phase 5 — Acceptance and launch gates
No real-money launch unless every item is evidenced:
- Signed legal opinion and confirmed licence category.
- Valid regulator licence/approval for every territory served.
- Provider written approval for the exact product and transaction flow.
- Business bank account and approved settlement/payout structure.
- Published rules, terms, privacy notice, refund and complaints policies.
- Age, identity, location and responsible-play controls tested.
- Payment webhook, duplicate-event, chargeback, refund and reconciliation tests passed.
- Independent draw fairness/security review completed.
- Prize reserve and payout process tested with non-customer test funds.
- Production penetration test, backup restore and incident response exercise passed.
- Regulator reporting and ongoing levy/tax calendar documented.

## Immediate next milestone

Complete the demo product and prepare a regulator inquiry pack. The founder's only immediate external task should be to have an eligible adult legal owner and Nigerian gaming lawyer confirm the ownership/eligibility position and send the inquiry to the current Rivers regulator. No deposits or paid ticket sales.

## Build progress — 23 December 2026

### Completed technical work
- Public static website remains a pre-launch demonstration; no real payments, paid tickets, prizes, withdrawals, or live draws are enabled.
- Separate Node.js/Express backend deployed on Render at `https://luck-royale-api.onrender.com`.
- Render PostgreSQL instance is available in Singapore.
- Backend `DATABASE_URL` is present in the service environment.
- Backend now performs idempotent creation of the initial `payment_attempts` table and status index at startup.
- Verified through a read-only database inspection that `public.payment_attempts` exists with 12 columns.
- Latest backend code commit: `873b5f38d02da13fe3741f9ad4e43bc453828bbd`; latest deployment for that commit reported `live`.
- Monnify TEST API key is stored server-side in Render. No payment test has been run.

### Current blockers / next work
- Monnify TEST secret key and TEST contract code are not configured; sandbox checkout cannot be authenticated or initialized until both are provided privately in Render.
- The database password was pasted into chat during setup. Rotate the database credentials in Render before any production use, then update `DATABASE_URL` with the replacement connection string. Do not repeat or commit the old value.
- The current Render MCP database query capability is read-only; do not claim it can perform write migrations. The backend startup migration is the method currently used for the initial sandbox table.
- Health endpoint is configured as `/healthz`; Render reported the service live and logs showed the server listening. An independent external HTTP probe was not available in this environment.
- Payment integration remains sandbox-only and must not issue wallet funds, paid entries, tickets, or prizes.
- Regulatory inquiry and written Monnify approval for the exact business model remain preconditions for any production payment flow.

### Immediate next technical milestone
Finish a sandbox-only integration check after the missing Monnify TEST secret and contract code are added privately. Then build non-monetary demo account, referral, and draw-history flows, with no real-money ticketing or cash prizes.


### Demo player/referral API work — 24 December 2026

- Added database tables for anonymous demo profiles, free demo ticket codes, and explicitly published demo draw-history records.
- Added API routes to create a demo profile, optionally attribute an existing demo referral code, view demo referral/ticket counts, issue free demo codes, and read published demo history.
- These routes are deliberately not production authentication: demo profile IDs are locators, not secure login credentials. No passwords, bank data, deposits, wallet balances, paid entries, odds calculation, or prizes are created.
- Next engineering step: deploy and verify these routes, then connect the pre-launch frontend to them with clear demo-only labels. Production account security remains a separate phase requiring secure authentication, verification, privacy controls, and security review.


### Frontend/API connection and deployment state — 24 December 2026

- The static frontend now contains a free demo-profile form, referral-code display, and API-backed free demo ticket history.
- The frontend calls the backend at `https://luck-royale-api.onrender.com`; the backend now permits browser API requests only from the configured `PUBLIC_SITE_URL` origin.
- Added a smoke-test plan at `backend/DEMO_API_TEST_PLAN.md`.
- GitHub branch heads contain the new work. Render's latest deployment list has not yet shown deployments for these newest commits, so the new routes and frontend changes are **committed but not yet verified live**.
- Before calling the feature complete, confirm both Render services deploy their respective latest branch commits, then run the smoke tests. If deployment does not start automatically, resolve the Render auto-deploy connection rather than claiming the feature is live.


### Visual redesign and 2D arcade — 24 December 2026

- Redesigned the main Luck Royale landing experience with a premium dark-navy and gold visual system, responsive layouts, refined cards, hover states, and subtle animated crown/orbit details.
- Repositioned the ticket hall as the primary product experience: hero calls to action lead to ticket preview and the player's ticket wallet; the arcade remains a secondary destination.
- Replaced passive game placeholders with three playable 2D browser demos: Royale Runner (animated pixel runner with jump controls), Royal Memory (flip-and-match board), and Number Quest (sequence puzzle).
- Added retro pixel-art canvas rendering and mobile tap controls for the runner. All games are free, score-only demonstrations with no stakes or prizes.
- Frontend changes are committed on `main`; backend demo APIs remain committed on `backend-integration`. Both Render services are configured for automatic deploy on commit. Deployment and browser-level verification are still required before describing the new experience as live.


- Final UI pass: renamed primary navigation around the Ticket Hall, upgraded the ticket wallet presentation, and added a compact four-destination mobile dock for Home, Tickets, Arcade and Profile.
