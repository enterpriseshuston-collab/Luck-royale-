# Luck Royale — Product & Build Specification

**Brand:** LUCK ROYALE  
**Tagline:** FORTUNE FAVOURS THE BOLD.  
**Visual identity:** premium black-and-gold, royal crest/crown emblem, dark interface with gold accents.  
**Primary product:** paid-entry draw/lottery. The lottery is the homepage and main acquisition path; arcade games are secondary.

## 1. Core draw concept (owner brief)

- Proposed ticket price: **₦100 per ticket**.
- Proposed prize: **one winner receives ₦10,000 per draw**.
- Referrals increase a participant's chance of winning; referrals do not guarantee a win.
- Count every valid ticket and keep participant, referral, and draw records.
- Intended draw cycle: **12 hours**. Exact local start time, close time, and timezone still need to be fixed in the published rules.
- The business owner wants the net surplus after the prize obligation and other legitimate costs to be accounted for and transferred to the owner. Do not calculate distributable surplus until prize reserve, payment fees, refunds/chargebacks, taxes, and regulatory levies have been reconciled.
- Player sign-in/account area is required.
- The site must explain the actual odds calculation. Never imply that referrals guarantee a win or publish invented odds.

## 2. Referral mechanics — unresolved policy detail

The requirement is that valid referrals improve the referring participant's odds. The precise formula has not yet been specified. Before launch, the operator must decide and publish:
- What qualifies as a valid referral (for example, a new eligible participant who completes a valid entry).
- How many bonus entries or what entry weight each valid referral creates.
- Whether there is a referral cap.
- How self-referrals, duplicate accounts, chargebacks, fake accounts, and collusion are detected and handled.
- Whether the referred participant receives any bonus.
- How the published odds are calculated from all eligible entries.

Until those details are approved and fixed, the website should describe the referral benefit without displaying a numeric odds promise.

## 3. Website structure and user experience

1. **Lottery homepage:** main attraction; ₦100 proposed ticket price, ₦10,000 proposed prize, one-winner draw, 12-hour cycle, referral explanation, and a clear entry CTA.
2. **Checkout:** transparent Naira checkout screen; show item, ticket quantity, unit price, total, terms, and provider identity. Do not disguise a lottery payment as another product or hide the payment purpose.
3. **Player account:** sign-up/sign-in, profile, ticket history, draw history, referral code/link, verified referral progress, and account settings.
4. **My entries:** ticket count by draw, payment status, eligibility, referral attribution, and entry weight.
5. **Rankings:** eligible entry standings, referral rankings, published draw results, and odds information. Do not fabricate live players or winners.
6. **How it works / official rules:** eligibility, ticket pricing, draw cycle, referral formula, selection process, refunds, complaints, and prize payment rules.
7. **Royale Arcade (secondary):** Lucky Draw, Royal Cards, Fortune Wheel, Mystery Vault, Royal Mind, Number Quest, and Royale Run. These are separate discovery/game pages, not the main homepage.
8. **Support / responsible play / privacy / terms:** clear support route, age and jurisdiction eligibility, limits, self-exclusion and complaint handling as required by the regulator.

## 4. Owner administration

The owner requested a separate owner-only admin system:
- Planned entry points: hidden `/admin` route and `admin.luckroyale.com` domain.
- Both entry points must lead to the same protected owner system. A hidden URL is not a security control.
- Owner email previously supplied for intended admin identity: `enterpriseshuston@gmail.com`. This email has not been authenticated or provisioned.
- Separate owner login/access code from ordinary player sign-in.
- Owner functions: draw/competition management, participant and ticket records, referral reports, payment reconciliation, prize reserve, payout/withdrawal workflow, surplus reports, settings, support, audit/security logs.
- Owner controls must be enforced server-side. Never put admin codes, secrets, payment keys, or authorization logic in public JavaScript.

Security requirements: strong password hashing, MFA, secure HTTP-only/SameSite sessions, CSRF protection, rate limits and lockouts, role-based authorization, audit trails, encrypted secrets, backups, and a controlled payout approval process.

## 5. Financial ledger

For each draw, separately track:
- Gross valid ticket sales.
- Successful, pending, failed, refunded, and charged-back payments.
- Payment processor fees.
- Prize reserve and prize payment.
- Applicable taxes, gaming levies, and regulatory fees.
- Refund and dispute liabilities.
- Net operating surplus after all obligations.

The ₦10,000 prize must be fully reserved before the draw is represented as funded or payable. Do not treat gross receipts as owner profit. Use unique transaction references and reconcile verified provider webhooks server-side.

## 6. Technical architecture target

The current public prototype is a static Render site. A production platform needs a backend and database; browser-only JavaScript/local storage is not sufficient for money, odds, authentication, referrals, or draw integrity.

Suggested production architecture:
- Responsive frontend: Next.js/React with Tailwind (or equivalent).
- Backend: Node.js/TypeScript API with server-side validation.
- Database: PostgreSQL.
- Authentication: secure managed auth or equivalent with separate player and owner roles.
- Background jobs: draw closing, payment reconciliation, notifications, and scheduled reporting.
- Payment adapter: provider-specific server integration only after written provider approval and all required gaming authorizations.
- Random draw: cryptographically secure server-side selection with immutable audit record and independent verification process.
- Hosting: Render or another production host with managed database, backups, TLS, monitoring, and secret management.

## 7. Payment and regulatory launch gate

The business model is a lottery/entry-fee game with a monetary prize. Before accepting money:
- Obtain the applicable gaming authorization for the operator and the territories served, including Rivers State where relevant; confirm current online-gaming jurisdiction with qualified Nigerian counsel and the competent regulator.
- Obtain written acceptance/pre-approval from the selected payment provider for this exact lottery business model.
- Complete business/KYC, tax, privacy, consumer-protection, AML, age/eligibility, responsible-gaming, advertising, and prize-funding requirements applicable to the approved operation.
- Do not disguise the business category or route payments through a different product description.
- Payment provider credentials must be stored as server-side secrets, never committed to source control or exposed to the browser.

The provider terms checked during this build state:
- Monnify restricts lottery tickets and entry-fee games with prizes unless required licensing and Monnify's prior approval are in place.
- Paystack lists lottery tickets/sweepstakes entries without required licensing as unsupported and requires prior approval for relevant entry-fee/prize games.
- Flutterwave lists lotteries and internet gambling as requiring pre-approval.

**Until those gates are satisfied, checkout, payment collection, live paid entries, cash prizes, and withdrawals remain disabled.**

## 8. Current repository/deployment status

- Repository: https://github.com/enterpriseshuston-collab/Luck-royale-
- Public site: https://luck-royale.onrender.com
- Render service: `luck-royale` (static site, branch `main`, auto-deploy configured).
- Current frontend commit: `cc517fccd0112d3acab275f59c476f099f2a42c3`.
- The updated homepage is a pre-launch preview. It shows the proposed lottery model and a disabled checkout preview; it does not collect payments or create real entries.
- The latest Render deployment has not yet been confirmed. Do not describe the updated version as live until Render reports the new commit as deployed/live.

## 9. Open decisions required before production

1. Exact draw start/close time and timezone for the 12-hour cycle.
2. Exact referral formula, qualification, and cap.
3. Eligibility and geographic scope (which states/countries may participate).
4. Approved regulator/license and approved legal operator entity.
5. Payment provider's written approval for lottery transactions.
6. Prize-funding policy, refund/chargeback handling, and final surplus formula.
7. Official random draw and audit procedure.
8. Support, complaints, privacy, and responsible-play policies.
