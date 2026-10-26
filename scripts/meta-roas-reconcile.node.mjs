import assert from "node:assert/strict";
import test from "node:test";
import { reconcileMetaCash } from "./meta-roas-reconcile.mjs";

// Synthetic fixtures only. These are never Service Ghost transactions or spend.
function fixture() {
  return {
    schema_version: 1,
    cohort: {
      start: "2026-01-01",
      end: "2026-01-31",
      as_of: "2026-05-05",
      followup_days: 90,
      currency: "usd",
    },
    meta: {
      ad_account_id: "synthetic-ad-account",
      spend_minor: 100000,
      attributed_purchase_value_minor: 250000,
      attribution_setting: "synthetic-setting",
      source_ref: "synthetic-ads-export",
      currency: "usd",
    },
    acquisitions: [
      { customer_key: "opaque-a", acquired_at: "2026-01-10", source: "meta", source_ref: "synthetic-ghl-record-a" },
      { customer_key: "opaque-b", acquired_at: "2026-01-11", source: "unknown" },
    ],
    transactions: [
      { id: "report", customer_key: "opaque-a", recorded_at: "2026-01-15", kind: "paid", product: "scorecard_report", amount_minor: 9700, currency: "usd", source_ref: "synthetic-stripe-report" },
      { id: "core", customer_key: "opaque-a", recorded_at: "2026-01-20", kind: "paid", product: "ghost_system", amount_minor: 490000, currency: "usd", source_ref: "synthetic-stripe-core" },
      { id: "report-refund", customer_key: "opaque-a", recorded_at: "2026-02-01", kind: "refund", product: "scorecard_report", amount_minor: 9700, original_payment_id: "report", currency: "usd", source_ref: "synthetic-stripe-refund" },
      { id: "unmatched", customer_key: "opaque-b", recorded_at: "2026-01-22", kind: "paid", product: "ghost_system", amount_minor: 499700, currency: "usd", source_ref: "synthetic-stripe-unmatched" },
    ],
  };
}

test("keeps platform attribution separate and counts report credit only through actual cash", () => {
  const result = reconcileMetaCash(fixture());
  assert.equal(result.meta_platform.roas, 2.5);
  assert.equal(result.first_party.matched_paid_minor, 499700);
  assert.equal(result.first_party.matched_reversed_minor, 9700);
  assert.equal(result.first_party.matched_net_minor, 490000);
  assert.equal(result.first_party.roas, 4.9);
  assert.equal(result.first_party.by_product_net_minor.scorecard_report, 0);
  assert.equal(result.first_party.unmatched_net_minor, 499700);
  assert.equal(result.provisional, false);
});

test("does not report ROAS before verified positive value and spend", () => {
  const data = fixture();
  data.meta.spend_minor = 0;
  data.meta.attributed_purchase_value_minor = 0;
  data.transactions = [];
  const result = reconcileMetaCash(data);
  assert.equal(result.meta_platform.roas, null);
  assert.equal(result.first_party.roas, null);
});

test("rejects duplicate payments and excessive reversals", () => {
  const duplicate = fixture();
  duplicate.transactions.push({ ...duplicate.transactions[0] });
  assert.throws(() => reconcileMetaCash(duplicate), /duplicate transaction.id/);
  const excessive = fixture();
  excessive.transactions[2].amount_minor = 9701;
  assert.throws(() => reconcileMetaCash(excessive), /reversals exceed/);
});

test("excludes collections outside the acquisition follow-up window", () => {
  const data = fixture();
  data.transactions[1].recorded_at = "2026-05-01";
  const result = reconcileMetaCash(data);
  assert.equal(result.first_party.matched_paid_minor, 9700);
  assert.equal(result.first_party.matched_net_minor, 0);
  assert.equal(result.first_party.roas, null);
});

test("applies a later refund to its originating in-window payment", () => {
  const data = fixture();
  data.cohort.as_of = "2026-06-01";
  data.transactions[2].recorded_at = "2026-05-20";
  const result = reconcileMetaCash(data);
  assert.equal(result.first_party.matched_reversed_minor, 9700);
  assert.equal(result.first_party.by_product_net_minor.scorecard_report, 0);
});
