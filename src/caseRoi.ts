/**
 * Year-one figures from the illustrative sizing results.
 * Display strings follow the case spec. Sensitivity cells are formatted from the raw rates.
 */

export type RoiScenario = "low" | "base" | "high";

export const ROI_ORDER: RoiScenario[] = ["low", "base", "high"];

export const NEW_STORES = {
  low: {
    contributionEur: 226800,
    programCostEur: 600000,
    netEur: -373200,
    roi: -0.622,
    gmvEur: 2268000,
    incrementalOrders: 113400,
    storesYearEnd: 252,
    breakEvenIncrementality: 0.7936507936507936,
    breakEvenActivationLiftPp: 0.07936507936507936,
    paybackMonths: 21.873015873015873,
  },
  base: {
    contributionEur: 950400,
    programCostEur: 600000,
    netEur: 350400,
    roi: 0.584,
    gmvEur: 9504000,
    incrementalOrders: 432000,
    storesYearEnd: 480,
    breakEvenIncrementality: 0.31565656565656564,
    breakEvenActivationLiftPp: 0.03156565656565657,
    paybackMonths: 9.52153110047847,
  },
  high: {
    contributionEur: 2503872,
    programCostEur: 600000,
    netEur: 1903872,
    roi: 3.17312,
    gmvEur: 25038720,
    incrementalOrders: 1088640,
    storesYearEnd: 864,
    breakEvenIncrementality: 0.14377731769036117,
    breakEvenActivationLiftPp: 0.01917030902538149,
    paybackMonths: 5.8642323859715155,
  },
} as const;

export const BASE_NO_BASKET_LIFT_ROI = 0.44;

/** Headline card. Base uses the spec's rounded 58%. Low and high follow the scenario table. */
export const ROI_HEADLINE: Record<
  RoiScenario,
  { roi: string; contribution: string; payback: string; breakEvenShare: string; breakEvenLift: string }
> = {
  low: {
    roi: "-62%",
    contribution: "€227k",
    payback: "about 22 months",
    breakEvenShare: "79.4%",
    breakEvenLift: "7.9 percentage points",
  },
  base: {
    roi: "58%",
    contribution: "€950k",
    payback: "about 9.5 months",
    breakEvenShare: "31.6%",
    breakEvenLift: "3.2 percentage points",
  },
  high: {
    roi: "317%",
    contribution: "€2.50m",
    payback: "about 5.9 months",
    breakEvenShare: "14.4%",
    breakEvenLift: "1.9 percentage points",
  },
};

export const SCENARIO_ROWS: { label: string; cells: [string, string, string]; strong?: boolean }[] = [
  { label: "Activation lift", cells: ["3 pp", "5 pp", "8 pp"] },
  { label: "Share of lift that persists", cells: ["70%", "80%", "90%"] },
  { label: "Orders per store per month", cells: ["250", "300", "350"] },
  { label: "Incrementality", cells: ["30%", "50%", "60%"] },
  { label: "Basket lift", cells: ["0%", "10%", "15%"] },
  { label: "Additional stores by year end", cells: ["252", "480", "864"] },
  { label: "Incremental orders", cells: ["113,400", "432,000", "1,088,640"] },
  { label: "GMV", cells: ["€2.27m", "€9.50m", "€25.04m"] },
  { label: "Contribution", cells: ["€226,800", "€950,400", "€2,503,872"] },
  { label: "Program cost", cells: ["€600,000", "€600,000", "€600,000"] },
  { label: "Net", cells: ["-€373,200", "€350,400", "€1,903,872"] },
  { label: "ROI", cells: ["-62.2%", "58.4%", "317.3%"], strong: true },
  { label: "Break-even incrementality", cells: ["79.4%", "31.6%", "14.4%"] },
  { label: "Payback from first launch", cells: ["about 22 months", "about 9.5 months", "about 5.9 months"] },
];

export const LIFT_ROWS = ["2 pp", "3 pp", "5 pp", "8 pp"] as const;
export const INC_COLS = ["20%", "25%", "30%", "40%", "50%", "60%"] as const;

/** ROI rates. Rows are activation lift, columns are incrementality. */
export const ROI_BY_LIFT: Record<string, Record<string, number>> = {
  "2 pp": { "20%": -0.74656, "25%": -0.6832, "30%": -0.61984, "40%": -0.49312, "50%": -0.3664, "60%": -0.23968 },
  "3 pp": { "20%": -0.61984, "25%": -0.5248, "30%": -0.42976, "40%": -0.23968, "50%": -0.0496, "60%": 0.14048 },
  "5 pp": { "20%": -0.3664, "25%": -0.208, "30%": -0.0496, "40%": 0.2672, "50%": 0.584, "60%": 0.9008 },
  "8 pp": { "20%": 0.01376, "25%": 0.2672, "30%": 0.52064, "40%": 1.02752, "50%": 1.5344, "60%": 2.04128 },
};

export const BASKET_COLS = ["€16", "€18", "€20", "€22", "€25"] as const;
export const BASKET_LIFT_ROWS = ["0%", "5%", "10%", "15%"] as const;

export const ROI_BY_BASKET: Record<string, Record<string, number>> = {
  "0%": { "€16": 0.152, "€18": 0.296, "€20": 0.44, "€22": 0.584, "€25": 0.8 },
  "5%": { "€16": 0.2096, "€18": 0.3608, "€20": 0.512, "€22": 0.6632, "€25": 0.89 },
  "10%": { "€16": 0.2672, "€18": 0.4256, "€20": 0.584, "€22": 0.7424, "€25": 0.98 },
  "15%": { "€16": 0.3248, "€18": 0.4904, "€20": 0.656, "€22": 0.8216, "€25": 1.07 },
};

export function formatRoi(rate: number): string {
  const pct = Math.round(rate * 1000) / 10;
  return `${pct.toFixed(1)}%`;
}

export const OPS_ROWS: { label: string; cells: [string, string, string] }[] = [
  { label: "Reviews per month", cells: ["600", "600", "600"] },
  { label: "Minutes per review, today → after", cells: ["30 → 20", "30 → 15", "30 → 10"] },
  { label: "Hours released per year", cells: ["1,200", "1,800", "2,400"] },
  { label: "Cost per review, today → after", cells: ["€12 → €9.50", "€12 → €7", "€12 → €5"] },
  { label: "Value of released capacity per year", cells: ["€28,800", "€43,200", "€57,600"] },
  { label: "After cost of automated checks", cells: ["€18,000", "€36,000", "€50,400"] },
];

export const COMBINED_ROWS: { label: string; cells: [string, string, string]; strong?: boolean }[] = [
  { label: "New stores, contribution", cells: ["€226,800", "€950,400", "€2,503,872"] },
  { label: "Availability, contribution", cells: ["€650,000", "€1,300,000", "€2,600,000"] },
  { label: "Total contribution", cells: ["€876,800", "€2,250,400", "€5,103,872"] },
  { label: "Total program cost", cells: ["€1,600,000", "€1,600,000", "€1,600,000"] },
  { label: "Net", cells: ["-€723,200", "€650,400", "€3,503,872"] },
  { label: "ROI", cells: ["-45.2%", "40.6%", "219.0%"], strong: true },
];
