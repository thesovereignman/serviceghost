#!/usr/bin/env node
// Read-only reconciliation of operator-verified exports. Inputs must stay outside Git.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

function fail(message) {
  throw new Error(message);
}

function requiredString(value, field) {
  if (typeof value !== "string" || value.trim() === "") fail(field + " is required");
  return value;
}

function nonnegativeMinor(value, field) {
  if (!Number.isSafeInteger(value) || value < 0) fail(field + " must be nonnegative integer minor units");
  return value;
}

function safeAdd(left, right, field) {
  const result = left + right;
  if (!Number.isSafeInteger(result)) fail(field + " exceeds safe integer minor units");
  return result;
}

function day(value, field) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) fail(field + " must be YYYY-MM-DD");
  const date = new Date(value + "T00:00:00.000Z");
  if (Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== value) fail(field + " is invalid");
  return date;
}

function plusDays(date, days) {
  return new Date(date.valueOf() + days * 86400000);
}

function ratio(numerator, denominator) {
  return denominator > 0 && numerator > 0
    ? Math.round((numerator / denominator) * 10000) / 10000
    : null;
}

/**
 * Returns aggregate figures only. The input uses opaque customer keys and authoritative
 * source references; this function cannot itself verify the operator's source export.
 */
export function reconcileMetaCash(input) {
  if (!input || input.schema_version !== 1) fail("schema_version must be 1");
  const cohort = input.cohort || {};
  const start = day(cohort.start, "cohort.start");
  const end = day(cohort.end, "cohort.end");
  const asOf = day(cohort.as_of, "cohort.as_of");
  if (end < start || asOf < end) fail("cohort dates must satisfy start <= end <= as_of");
  const followupDays = cohort.followup_days;
  if (!Number.isSafeInteger(followupDays) || followupDays < 1 || followupDays > 730) {
    fail("cohort.followup_days must be 1..730");
  }
  const currency = requiredString(cohort.currency, "cohort.currency").toLowerCase();
  if (!/^[a-z]{3}$/.test(currency)) fail("cohort.currency must be an ISO-style three-letter code");

  const meta = input.meta || {};
  const adAccountId = requiredString(meta.ad_account_id, "meta.ad_account_id");
  const spend = nonnegativeMinor(meta.spend_minor, "meta.spend_minor");
  const attributed = nonnegativeMinor(meta.attributed_purchase_value_minor, "meta.attributed_purchase_value_minor");
  requiredString(meta.attribution_setting, "meta.attribution_setting");
  requiredString(meta.source_ref, "meta.source_ref");
  if (meta.currency?.toLowerCase() !== currency) fail("meta.currency must match cohort.currency");

  if (!Array.isArray(input.acquisitions) || !Array.isArray(input.transactions)) {
    fail("acquisitions and transactions must be arrays");
  }
  const customers = new Map();
  for (const record of input.acquisitions) {
    const key = requiredString(record.customer_key, "acquisition.customer_key");
    if (customers.has(key)) fail("duplicate acquisition customer_key");
    const acquiredAt = day(record.acquired_at, "acquisition.acquired_at");
    if (!["meta", "other", "unknown"].includes(record.source)) fail("acquisition.source is invalid");
    if (record.source === "meta") requiredString(record.source_ref, "acquisition.source_ref");
    customers.set(key, { acquiredAt, source: record.source });
  }

  const byId = new Map();
  for (const record of input.transactions) {
    const id = requiredString(record.id, "transaction.id");
    if (byId.has(id)) fail("duplicate transaction.id");
    requiredString(record.customer_key, "transaction.customer_key");
    const recordedAt = day(record.recorded_at, "transaction.recorded_at");
    if (!["paid", "refund", "chargeback"].includes(record.kind)) fail("transaction.kind is invalid");
    if (!["scorecard_report", "ghost_system", "ghost_care", "other"].includes(record.product)) {
      fail("transaction.product is invalid");
    }
    const amount = nonnegativeMinor(record.amount_minor, "transaction.amount_minor");
    if (amount === 0) fail("transaction.amount_minor must be positive");
    if (record.currency?.toLowerCase() !== currency) fail("transaction.currency must match cohort.currency");
    requiredString(record.source_ref, "transaction.source_ref");
    if (record.kind !== "paid") requiredString(record.original_payment_id, "transaction.original_payment_id");
    byId.set(id, { ...record, recordedAt, amount });
  }

  const refundTotals = new Map();
  for (const record of byId.values()) {
    if (record.kind === "paid") continue;
    const original = byId.get(record.original_payment_id);
    if (!original || original.kind !== "paid" || original.customer_key !== record.customer_key) {
      fail("refund/chargeback must reference a paid transaction for the same customer");
    }
    if (record.recordedAt < original.recordedAt) fail("reversal cannot precede original payment");
    refundTotals.set(original.id, safeAdd(refundTotals.get(original.id) || 0, record.amount, "reversal total"));
    if (refundTotals.get(original.id) > original.amount) fail("reversals exceed original paid amount");
  }

  const eligiblePaid = new Set();
  let matchedPaid = 0;
  let matchedReversed = 0;
  let unmatchedPaid = 0;
  let unmatchedReversed = 0;
  const byProduct = Object.fromEntries(
    ["scorecard_report", "ghost_system", "ghost_care", "other"].map((name) => [name, 0]),
  );

  for (const [id, record] of byId) {
    if (record.kind !== "paid" || record.recordedAt > asOf) continue;
    const customer = customers.get(record.customer_key);
    const inCohort = customer?.source === "meta"
      && customer.acquiredAt >= start
      && customer.acquiredAt <= end
      && record.recordedAt >= customer.acquiredAt
      && record.recordedAt <= plusDays(customer.acquiredAt, followupDays);
    if (inCohort) {
      eligiblePaid.add(id);
      matchedPaid = safeAdd(matchedPaid, record.amount, "matched paid");
      byProduct[record.product] = safeAdd(byProduct[record.product], record.amount, "product net");
    } else {
      unmatchedPaid = safeAdd(unmatchedPaid, record.amount, "unmatched paid");
    }
  }
  for (const record of byId.values()) {
    if (record.kind === "paid" || record.recordedAt > asOf) continue;
    if (eligiblePaid.has(record.original_payment_id)) {
      matchedReversed = safeAdd(matchedReversed, record.amount, "matched reversal");
      byProduct[byId.get(record.original_payment_id).product] -= record.amount;
    } else {
      unmatchedReversed = safeAdd(unmatchedReversed, record.amount, "unmatched reversal");
    }
  }

  const firstPartyNet = matchedPaid - matchedReversed;
  return {
    period: { start: cohort.start, end: cohort.end, as_of: cohort.as_of, followup_days: followupDays },
    currency,
    ad_account_id: adAccountId,
    provisional: asOf < plusDays(end, followupDays),
    meta_platform: {
      spend_minor: spend,
      attributed_purchase_value_minor: attributed,
      roas: ratio(attributed, spend),
      attribution_setting: meta.attribution_setting,
    },
    first_party: {
      matched_paid_minor: matchedPaid,
      matched_reversed_minor: matchedReversed,
      matched_net_minor: firstPartyNet,
      roas: ratio(firstPartyNet, spend),
      by_product_net_minor: byProduct,
      unmatched_paid_minor: unmatchedPaid,
      unmatched_reversed_minor: unmatchedReversed,
      unmatched_net_minor: unmatchedPaid - unmatchedReversed,
    },
    notes: [
      "Meta ROAS is platform-attributed; first-party ROAS is cash matched to operator-verified ad-source records.",
      "A null ROAS means spend or verified positive revenue is absent; it is not zero performance.",
      "Unmatched transactions are excluded from first-party ROAS.",
    ],
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    if (process.argv.length !== 3) fail("usage: node scripts/meta-roas-reconcile.mjs /private/path/input.json");
    const input = JSON.parse(readFileSync(process.argv[2], "utf8"));
    process.stdout.write(JSON.stringify(reconcileMetaCash(input), null, 2) + "\n");
  } catch (error) {
    process.stderr.write("Reconciliation failed: " + error.message + "\n");
    process.exitCode = 1;
  }
}
