import assert from "node:assert/strict";
import test from "node:test";
import { runScenario, scalePoint } from "./caseModel.ts";
import { BASE_NO_BASKET_LIFT_ROI, formatRoi, NEW_STORES, ROI_BY_BASKET, ROI_BY_LIFT, ROI_HEADLINE } from "./caseRoi.ts";

test("base scenario matches the published Baltic model", () => {
  const base = runScenario("base");
  assert.equal(Math.round(base.listings), 4668);
  assert.equal(Math.round(base.opsCostToday), 4602);
  assert.equal(Math.round(base.opsCostAfter), 1430);
  assert.equal(Math.round(base.netCostSaving), 3042);
  assert.equal(Math.round(base.opsHoursToday), 308);
  assert.equal(Math.round(base.opsHoursAfter), 96);
  assert.equal(Math.round(base.aiCost), 129);
  assert.equal(Math.round(base.gmvPulledForward), 25396);
  assert.equal(Math.round(base.gmvExtra), 7619);
  assert.equal(Math.round(base.qualityGmv), 566206);
});

test("low and high stay on the published headline figures", () => {
  const low = runScenario("low");
  const high = runScenario("high");
  assert.equal(Math.round(low.listings), 3334);
  assert.equal(Math.round(low.netCostSaving), 153);
  assert.equal(Math.round(low.opsHoursToday), 37);
  assert.equal(Math.round(low.opsHoursAfter), 23);
  assert.equal(Math.round(high.listings), 6001);
  assert.equal(Math.round(high.opsCostToday), 56613);
  assert.equal(Math.round(high.netCostSaving), 44348);
  assert.equal(Math.round(high.opsHoursAfter), 427);
});

test("year-one figures match the sizing results", () => {
  assert.equal(NEW_STORES.base.contributionEur, 950400);
  assert.equal(NEW_STORES.base.netEur, 350400);
  assert.equal(NEW_STORES.base.roi, 0.584);
  assert.equal(NEW_STORES.base.incrementalOrders, 432000);
  assert.equal(NEW_STORES.base.gmvEur, 9504000);
  assert.equal(NEW_STORES.low.netEur, -373200);
  assert.equal(NEW_STORES.low.storesYearEnd, 252);
  assert.equal(NEW_STORES.high.contributionEur, 2503872);
  assert.equal(NEW_STORES.high.roi, 3.17312);
  assert.equal(ROI_HEADLINE.base.roi, "58%");
  assert.equal(ROI_HEADLINE.base.breakEvenShare, "31.6%");
  assert.equal(ROI_HEADLINE.base.breakEvenLift, "3.2 percentage points");
  assert.equal(BASE_NO_BASKET_LIFT_ROI, 0.44);
  assert.equal(formatRoi(ROI_BY_LIFT["5 pp"]["50%"]), "58.4%");
  assert.equal(formatRoi(ROI_BY_LIFT["2 pp"]["20%"]), "-74.7%");
  assert.equal(formatRoi(ROI_BY_LIFT["3 pp"]["30%"]), "-43.0%");
  assert.equal(formatRoi(ROI_BY_LIFT["8 pp"]["60%"]), "204.1%");
  assert.equal(formatRoi(ROI_BY_BASKET["0%"]["€16"]), "15.2%");
  assert.equal(formatRoi(ROI_BY_BASKET["10%"]["€20"]), "58.4%");
  assert.equal(formatRoi(ROI_BY_BASKET["15%"]["€25"]), "107.0%");
  assert.equal(formatRoi(ROI_BY_BASKET["0%"]["€25"]), "80.0%");
});

test("scale-up keeps manual cost linear and the AI line flatter", () => {
  const base = runScenario("base");
  const start = scalePoint(base.listings);
  const end = scalePoint(50_000);
  assert.equal(start.illustrative, false);
  assert.equal(end.illustrative, true);
  const manualGrowth = end.manualCost / start.manualCost;
  const routedGrowth = end.routedCost / start.routedCost;
  assert.ok(manualGrowth > 10);
  assert.ok(routedGrowth < manualGrowth / 1.5);
  assert.ok(end.perItemRouted < start.perItemRouted);
});
