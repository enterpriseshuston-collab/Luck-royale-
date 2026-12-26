// Deterministic planning calculators for Royale Intelligence.
// Planning only: these functions do not process payments, issue entries, or run draws.

function money(value, field) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0 || n > 1_000_000_000_000) {
    throw new TypeError(`${field} must be a non-negative finite amount.`);
  }
  return Math.round(n * 100) / 100;
}

function count(value, field) {
  const n = Number(value);
  if (!Number.isSafeInteger(n) || n < 0 || n > 100_000_000) {
    throw new TypeError(`${field} must be a non-negative whole number.`);
  }
  return n;
}

function sumMoney(items) {
  return Math.round(items.reduce((total, n) => total + n, 0) * 100) / 100;
}

function commonCosts(input) {
  return {
    paymentFees: money(input.paymentFees ?? 0, "paymentFees"),
    taxesAndLevies: money(input.taxesAndLevies ?? 0, "taxesAndLevies"),
    refundsAndChargebacks: money(input.refundsAndChargebacks ?? 0, "refundsAndChargebacks"),
    operatingCosts: money(input.operatingCosts ?? 0, "operatingCosts")
  };
}

/**
 * Lottery planning model. All values are hypothetical until rules and approvals exist.
 * prizeReserve is ring-fenced cash allocated to cover prize liability.
 */
export function calculateLotteryScenario(input) {
  const tickets = count(input.paidTickets, "paidTickets");
  const price = money(input.ticketPrice, "ticketPrice");
  const prizeLiability = money(input.prizeLiability, "prizeLiability");
  const prizeReserve = money(input.prizeReserve, "prizeReserve");
  const costs = commonCosts(input);
  const grossReceipts = money(tickets * price, "grossReceipts");
  const totalCosts = sumMoney([
    prizeLiability,
    costs.paymentFees,
    costs.taxesAndLevies,
    costs.refundsAndChargebacks,
    costs.operatingCosts
  ]);
  return {
    product: "lottery_planning_only",
    currency: input.currency || "NGN",
    assumptions: { paidTickets: tickets, ticketPrice: price, prizeLiability, prizeReserve, ...costs },
    grossReceipts,
    totalCosts,
    estimatedContribution: money(grossReceipts - totalCosts, "estimatedContribution"),
    prizeReserveCoverage: prizeLiability === 0 ? null : Number((prizeReserve / prizeLiability).toFixed(4)),
    reserveShortfall: money(Math.max(0, prizeLiability - prizeReserve), "reserveShortfall"),
    warning: "Hypothetical planning estimate only. Not a live lottery calculation, legal opinion, odds statement, or authorization to sell entries."
  };
}

/**
 * Skill-competition planning model. Keep it separate from lottery ticket economics.
 */
export function calculateArcadeScenario(input) {
  const entries = count(input.paidEntries, "paidEntries");
  const fee = money(input.entryFee, "entryFee");
  const prizeObligations = money(input.prizeObligations ?? 0, "prizeObligations");
  const costs = commonCosts(input);
  const grossReceipts = money(entries * fee, "grossReceipts");
  const totalCosts = sumMoney([
    prizeObligations,
    costs.paymentFees,
    costs.taxesAndLevies,
    costs.refundsAndChargebacks,
    costs.operatingCosts
  ]);
  return {
    product: "skill_arcade_planning_only",
    currency: input.currency || "NGN",
    assumptions: { paidEntries: entries, entryFee: fee, prizeObligations, ...costs },
    grossReceipts,
    totalCosts,
    estimatedContribution: money(grossReceipts - totalCosts, "estimatedContribution"),
    warning: "Hypothetical skill-competition estimate only. Legal classification and approvals must be confirmed before charging entry fees or offering cash prizes."
  };
}
