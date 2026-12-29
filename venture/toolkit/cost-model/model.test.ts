import assert from "node:assert/strict";
import {
  computeMonthlyCost,
  DEFAULT_LEDGER_DESK_INPUTS,
  runSensitivity,
} from "./model.ts";

// Test 1: total cost is the exact sum of model + runtime + review.
const base = computeMonthlyCost(DEFAULT_LEDGER_DESK_INPUTS);
assert.equal(
  base.totalCostUsd,
  Number((base.modelCostUsd + base.runtimeCostUsd + base.reviewCostUsd).toFixed(6)),
  "totalCostUsd must equal sum of parts",
);
assert.equal(base.byPart.find((p) => p.name === "match_bank_lines")?.costUsd, 0);

// Test 2: price below total cost produces negative contribution.
const lowPrice = structuredClone(DEFAULT_LEDGER_DESK_INPUTS);
lowPrice.monthlyPriceUsd.value = 10;
const lowResult = computeMonthlyCost(lowPrice);
assert.ok(lowResult.contributionUsd < 0, "price below cost must show negative contribution");

// Test 3: changing reviewMinutesPerJob moves ONLY reviewCostUsd (not model or runtime).
const moreReview = structuredClone(DEFAULT_LEDGER_DESK_INPUTS);
moreReview.reviewMinutesPerJob.value = 90;
const reviewResult = computeMonthlyCost(moreReview);
assert.equal(reviewResult.modelCostUsd, base.modelCostUsd, "model cost must stay unchanged");
assert.equal(reviewResult.runtimeCostUsd, base.runtimeCostUsd, "runtime cost must stay unchanged");
assert.ok(reviewResult.reviewCostUsd > base.reviewCostUsd, "review cost must increase");

// Test 4: sensitivity identifies human review as the largest swing driver.
const sens = runSensitivity(DEFAULT_LEDGER_DESK_INPUTS);
assert.ok(
  sens[0]!.driver === "reviewMinutesPerJob" || sens[0]!.driver === "reviewerHourlyRateUsd",
  "human review should be the biggest cost driver",
);

console.log("STEP 13 COST MODEL TESTS PASSED (4/4)");
console.log("Base breakdown:", JSON.stringify(base));
console.log("Top sensitivity driver:", sens[0]);
