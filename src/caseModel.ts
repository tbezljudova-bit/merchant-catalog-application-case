/**
 * Baltic catalog-check model. Edit the scenario inputs here.
 * Tags match the source note: SOURCED or ASSUMPTION.
 * Money is EUR per month. Scale-up past the Baltic base is illustrative.
 */

export type ScenarioId = "low" | "base" | "high";

export type ScenarioInput = {
  countryMultiplier: number;
  itemsPerStore: number;
  newMerchantsPerYear: number;
  restaurantChangeShare: number;
  restaurantTouchShare: number;
  storeChangeShare: number;
  storeTouchShare: number;
  minutesRestaurantToday: number;
  minutesStoreToday: number;
  autoAcceptShare: number;
  merchantConfirmShare: number;
  minutesFlaggedRestaurant: number;
  minutesAllergen: number;
  minutesFlaggedStore: number;
  payFactor: number;
  overhead: number;
  daysSaved: number;
  ordersRestaurantNew: number;
  ordersStoreNew: number;
  orderValueRestaurant: number;
  orderValueStore: number;
  extraShare: number;
  ordersRestaurantLive: number;
  ordersStoreLive: number;
  groceryShare: number;
  liftApplied: number;
  usefulDescriptionShare: number;
  inputTokens: number;
  outputTokens: number;
  inputPriceUsd: number;
  outputPriceUsd: number;
  recheckShare: number;
};

/** Counts and prices that do not change across Low, Base, and High. */
export const sharedFacts = {
  tallinnListings: 1112,
  rigaListings: 1072,
  vilniusListings: 1150,
  restaurantShare: 0.61,
  itemsPerRestaurant: 100,
  wageEe: 2196,
  wageLv: 1926,
  wageLt: 2647,
  taxEe: 0.338,
  taxLv: 0.2359,
  taxLt: 0.0177,
  paidHours: 168,
  doordashLift: 0.18,
  usdPerEur: 1.0733,
};

export const scenarios: Record<ScenarioId, ScenarioInput> = {
  low: {
    countryMultiplier: 1,
    itemsPerStore: 1000,
    newMerchantsPerYear: 0.1,
    restaurantChangeShare: 0.1,
    restaurantTouchShare: 0.2,
    storeChangeShare: 0.25,
    storeTouchShare: 0.02,
    minutesRestaurantToday: 0.3,
    minutesStoreToday: 0.03,
    autoAcceptShare: 0.4,
    merchantConfirmShare: 0.15,
    minutesFlaggedRestaurant: 0.3,
    minutesAllergen: 0.05,
    minutesFlaggedStore: 0.04,
    payFactor: 0.6,
    overhead: 0.15,
    daysSaved: 0.5,
    ordersRestaurantNew: 4,
    ordersStoreNew: 10,
    orderValueRestaurant: 15,
    orderValueStore: 25,
    extraShare: 0.2,
    ordersRestaurantLive: 15,
    ordersStoreLive: 30,
    groceryShare: 0.5,
    liftApplied: 0.05,
    usefulDescriptionShare: 0.3,
    inputTokens: 400,
    outputTokens: 80,
    inputPriceUsd: 0.05,
    outputPriceUsd: 0.25,
    recheckShare: 0.1,
  },
  base: {
    countryMultiplier: 1.4,
    itemsPerStore: 2000,
    newMerchantsPerYear: 0.2,
    restaurantChangeShare: 0.2,
    restaurantTouchShare: 0.3,
    storeChangeShare: 0.5,
    storeTouchShare: 0.05,
    minutesRestaurantToday: 0.5,
    minutesStoreToday: 0.05,
    autoAcceptShare: 0.6,
    merchantConfirmShare: 0.2,
    minutesFlaggedRestaurant: 0.4,
    minutesAllergen: 0.1,
    minutesFlaggedStore: 0.06,
    payFactor: 0.75,
    overhead: 0.25,
    daysSaved: 1,
    ordersRestaurantNew: 7,
    ordersStoreNew: 20,
    orderValueRestaurant: 18,
    orderValueStore: 32,
    extraShare: 0.3,
    ordersRestaurantLive: 25,
    ordersStoreLive: 60,
    groceryShare: 0.6,
    liftApplied: 0.1,
    usefulDescriptionShare: 0.5,
    inputTokens: 600,
    outputTokens: 120,
    inputPriceUsd: 0.1,
    outputPriceUsd: 0.5,
    recheckShare: 0.25,
  },
  high: {
    countryMultiplier: 1.8,
    itemsPerStore: 3500,
    newMerchantsPerYear: 0.3,
    restaurantChangeShare: 0.35,
    restaurantTouchShare: 0.5,
    storeChangeShare: 1,
    storeTouchShare: 0.1,
    minutesRestaurantToday: 1,
    minutesStoreToday: 0.1,
    autoAcceptShare: 0.75,
    merchantConfirmShare: 0.15,
    minutesFlaggedRestaurant: 0.6,
    minutesAllergen: 0.15,
    minutesFlaggedStore: 0.1,
    payFactor: 0.9,
    overhead: 0.35,
    daysSaved: 2,
    ordersRestaurantNew: 10,
    ordersStoreNew: 30,
    orderValueRestaurant: 22,
    orderValueStore: 40,
    extraShare: 0.5,
    ordersRestaurantLive: 40,
    ordersStoreLive: 100,
    groceryShare: 0.7,
    liftApplied: 0.2,
    usefulDescriptionShare: 0.7,
    inputTokens: 1000,
    outputTokens: 200,
    inputPriceUsd: 0.3,
    outputPriceUsd: 2.5,
    recheckShare: 0.5,
  },
};

export type ScenarioResult = {
  id: ScenarioId;
  listings: number;
  restaurants: number;
  stores: number;
  hourly: number;
  itemsReviewed: number;
  itemsRestaurant: number;
  itemsStore: number;
  humanShare: number;
  opsHoursToday: number;
  opsHoursAfter: number;
  opsCostToday: number;
  opsCostAfter: number;
  allergenCheckCost: number;
  opsSaving: number;
  aiCost: number;
  netCostSaving: number;
  gmvPulledForward: number;
  gmvExtra: number;
  qualityGmv: number;
};

function hourlyRate(input: ScenarioInput): number {
  const city = (wage: number, tax: number) =>
    (wage * (1 + tax) * input.payFactor * (1 + input.overhead)) / sharedFacts.paidHours;
  const ee = city(sharedFacts.wageEe, sharedFacts.taxEe);
  const lv = city(sharedFacts.wageLv, sharedFacts.taxLv);
  const lt = city(sharedFacts.wageLt, sharedFacts.taxLt);
  const weight =
    sharedFacts.tallinnListings + sharedFacts.rigaListings + sharedFacts.vilniusListings;
  return (
    (ee * sharedFacts.tallinnListings + lv * sharedFacts.rigaListings + lt * sharedFacts.vilniusListings) /
    weight
  );
}

export function runScenario(id: ScenarioId): ScenarioResult {
  const input = scenarios[id];
  const capital =
    sharedFacts.tallinnListings + sharedFacts.rigaListings + sharedFacts.vilniusListings;
  const listings = capital * input.countryMultiplier;
  const restaurants = listings * sharedFacts.restaurantShare;
  const stores = listings - restaurants;
  const hourly = hourlyRate(input);
  const newRestaurants = (restaurants * input.newMerchantsPerYear) / 12;
  const newStores = (stores * input.newMerchantsPerYear) / 12;
  const itemsRestaurant =
    newRestaurants * sharedFacts.itemsPerRestaurant +
    restaurants * input.restaurantChangeShare * sharedFacts.itemsPerRestaurant * input.restaurantTouchShare;
  const itemsStore =
    newStores * input.itemsPerStore +
    stores * input.storeChangeShare * input.itemsPerStore * input.storeTouchShare;
  const itemsReviewed = itemsRestaurant + itemsStore;
  const humanShare = 1 - input.autoAcceptShare - input.merchantConfirmShare;
  const opsHoursToday =
    (itemsRestaurant * input.minutesRestaurantToday + itemsStore * input.minutesStoreToday) / 60;
  const allergenHours = (itemsRestaurant * input.minutesAllergen) / 60;
  const flaggedHours =
    (itemsRestaurant * humanShare * input.minutesFlaggedRestaurant +
      itemsStore * humanShare * input.minutesFlaggedStore) /
    60;
  const opsHoursAfter = flaggedHours + allergenHours;
  const opsCostToday = opsHoursToday * hourly;
  const allergenCheckCost = allergenHours * hourly;
  const opsCostAfter = opsHoursAfter * hourly;
  const liveItems = restaurants * sharedFacts.itemsPerRestaurant + stores * input.itemsPerStore;
  const aiItems = itemsReviewed + liveItems * input.recheckShare;
  const aiCostPerItem =
    (input.inputTokens * input.inputPriceUsd + input.outputTokens * input.outputPriceUsd) /
    1_000_000 /
    sharedFacts.usdPerEur;
  const aiCost = aiItems * aiCostPerItem;
  const gmvPulledForward =
    (newRestaurants * input.ordersRestaurantNew * input.orderValueRestaurant +
      newStores * input.ordersStoreNew * input.orderValueStore) *
    input.daysSaved;
  const groceryGmv =
    stores * input.ordersStoreLive * input.orderValueStore * 30 * input.groceryShare;
  const lift = sharedFacts.doordashLift * input.liftApplied * input.usefulDescriptionShare;
  return {
    id,
    listings,
    restaurants,
    stores,
    hourly,
    itemsReviewed,
    itemsRestaurant,
    itemsStore,
    humanShare,
    opsHoursToday,
    opsHoursAfter,
    opsCostToday,
    opsCostAfter,
    allergenCheckCost,
    opsSaving: opsCostToday - opsCostAfter,
    aiCost,
    netCostSaving: opsCostToday - opsCostAfter - aiCost,
    gmvPulledForward,
    gmvExtra: gmvPulledForward * input.extraShare,
    qualityGmv: groceryGmv * lift,
  };
}

/** Public Bolt Food claim used as the top of the illustrative scale. */
export const BOLT_FOOD_BUSINESSES = 50_000;
export const BOLT_FOOD_BUSINESSES_URL = "https://bolt.eu/en/food/merchant/";

export type ScalePoint = {
  listings: number;
  manualCost: number;
  routedCost: number;
  perItemManual: number;
  perItemRouted: number;
  illustrative: boolean;
};

/**
 * Illustrative scale. Manual review grows in step with listings.
 * AI-routed cost is the always-a-person lane (scales), a sampling load held
 * at the Baltic base (does not scale), and AI run cost (scales).
 */
export function scalePoint(listings: number): ScalePoint {
  const base = runScenario("base");
  const ratio = listings / base.listings;
  const manualCost = base.opsCostToday * ratio;
  const allergenCost = base.allergenCheckCost * ratio;
  const samplingCost = base.opsCostAfter - base.allergenCheckCost;
  const aiCost = base.aiCost * ratio;
  const routedCost = allergenCost + samplingCost + aiCost;
  const items = base.itemsReviewed * ratio;
  return {
    listings,
    manualCost,
    routedCost,
    perItemManual: manualCost / items,
    perItemRouted: routedCost / items,
    illustrative: Math.abs(listings - base.listings) > 2,
  };
}

export function scaleSeries(steps = 25): ScalePoint[] {
  const start = runScenario("base").listings;
  const end = BOLT_FOOD_BUSINESSES;
  return Array.from({ length: steps }, (_, index) =>
    scalePoint(start + ((end - start) * index) / (steps - 1)),
  );
}

export const HEATMAP: {
  city: string;
  type: string;
  menus: number;
  items: string;
  photo: number;
  description: number;
  allergen: number;
  dietary: number;
}[] = [
  { city: "Tallinn", type: "Restaurant", menus: 8, items: "871", photo: 95.9, description: 91.4, allergen: 9.4, dietary: 3.0 },
  { city: "Tallinn", type: "Grocery/retail", menus: 5, items: "22,539", photo: 99.8, description: 1.4, allergen: 0.0, dietary: 0.2 },
  { city: "Riga", type: "Restaurant", menus: 8, items: "654", photo: 95.7, description: 94.6, allergen: 0.0, dietary: 4.1 },
  { city: "Riga", type: "Grocery", menus: 2, items: "8,851", photo: 100.0, description: 0.0, allergen: 0.0, dietary: 0.2 },
  { city: "Vilnius", type: "Restaurant", menus: 6, items: "680", photo: 98.8, description: 90.0, allergen: 1.3, dietary: 2.5 },
  { city: "Vilnius", type: "Grocery/retail", menus: 3, items: "10,130", photo: 100.0, description: 0.8, allergen: 0.0, dietary: 0.0 },
];

export const EVALS: { check: string; precision: string; recall: string; autoError: string }[] = [
  { check: "Allergen detection", precision: "0.90", recall: "0.98+", autoError: "Never auto-accepted" },
  { check: "Category", precision: "0.95", recall: "0.85", autoError: "under 2%" },
  { check: "Duplicate price", precision: "0.95", recall: "0.90", autoError: "under 1%" },
];
