import {
  ADDON_LABEL,
  ALLERGEN_LABEL,
  CLASSIC_ALLERGENS,
  COMBO_CENTS,
  COMBO_NAME,
  DESCRIPTION_SUGGESTIONS,
  MENU,
  PHOTO_SUGGESTIONS,
  SATAY_ALLERGENS,
  TRANSLATION_IDS,
} from "./data";
import type {
  Category,
  MenuItem,
  MerchantFilter,
  MerchantSort,
  QueueMerchant,
  ReviewItem,
  State,
} from "./types";

export const FOUND_ITEMS = 42;

export function money(cents: number): string {
  const whole = Math.floor(cents / 100);
  const rest = Math.abs(cents % 100);
  return `${whole},${String(rest).padStart(2, "0")}`;
}

export function emptyTranslations(): Record<string, boolean> {
  return Object.fromEntries(TRANSLATION_IDS.map((id) => [id, false]));
}

export function initialState(): State {
  return {
    tab: "case",
    whyOpen: false,
    phase: "start",
    source: null,
    sourceDetail: "",
    readStep: 0,
    cucumber: null,
    latte: null,
    caesar: null,
    satay: null,
    satayEditing: false,
    satayDraft: [...SATAY_ALLERGENS],
    burger: null,
    translations: emptyTranslations(),
    filter: "all",
    confirmDismissed: false,
    ops: {},
    sendBackFor: null,
    noteDraft: "",
    opsView: "merchants",
    opsMerchant: null,
    rankOpen: null,
    merchantFilters: [],
    merchantSort: "priority",
    scoreNoteOpen: false,
    descStatus: Object.fromEntries(DESCRIPTION_SUGGESTIONS.map((item) => [item.id, "open"])),
    descText: Object.fromEntries(DESCRIPTION_SUGGESTIONS.map((item) => [item.id, item.text])),
    photoStatus: Object.fromEntries(PHOTO_SUGGESTIONS.map((item) => [item.id, "open"])),
    addon: "open",
    addonLabel: ADDON_LABEL,
    combo: "open",
    comboName: COMBO_NAME,
    comboCents: COMBO_CENTS,
    kookMoved: false,
    toast: "",
    guideStep: 1,
    flagStatus: {},
    flagNote: {},
    itemEdits: {},
    approvedMerchants: [],
    merchantHolds: {},
    salmon: null,
    recommendations: {},
    classicAllergens: null,
    mealAllergens: null,
  };
}

export function canEdit(state: State): boolean {
  return state.phase === "draft";
}

export function counts(state: State) {
  const mustFix =
    (state.cucumber ? 0 : 1) + (state.latte ? 0 : 1) + (state.caesar ? 0 : 1);
  const toCheck = (state.satay ? 0 : 1) + (state.burger ? 0 : 1);
  return {
    mustFix,
    toCheck,
    tips: MENU.filter((item) => item.tip && !tipResolved(item, state)).length,
    items: FOUND_ITEMS,
    categories: 6,
    languages: 2,
  };
}

export function tipResolved(item: MenuItem, state: State): boolean {
  if (item.tip === "photo") {
    const photo = PHOTO_SUGGESTIONS.find((entry) => entry.itemId === item.id);
    const key = photo?.id ?? item.id;
    const status = state.photoStatus[key];
    return status === "added" || status === "kept";
  }
  if (item.tip === "description") {
    const desc = DESCRIPTION_SUGGESTIONS.find((entry) => entry.itemId === item.id);
    return Boolean(desc && state.descStatus[desc.id] === "accepted");
  }
  return false;
}

export function sellCount(state: State): number {
  const descriptions = DESCRIPTION_SUGGESTIONS.filter(
    (item) => state.descStatus[item.id] !== "accepted",
  ).length;
  const photos = PHOTO_SUGGESTIONS.filter((item) => state.photoStatus[item.id] === "open").length;
  return descriptions + photos;
}

export function ideaCount(state: State): number {
  return (state.addon === "open" ? 1 : 0) + (state.combo === "open" ? 1 : 0) + (state.kookMoved ? 0 : 1);
}

export function openSuggestionCount(state: State): number {
  return sellCount(state) + ideaCount(state);
}

export function acceptedDescription(itemId: string, state: State): string {
  const desc = DESCRIPTION_SUGGESTIONS.find((entry) => entry.itemId === itemId);
  if (!desc || state.descStatus[desc.id] !== "accepted") return "";
  return state.descText[desc.id]?.trim() ?? "";
}

export function photoChoice(itemId: string, state: State): "open" | "added" | "kept" | null {
  const photo = PHOTO_SUGGESTIONS.find((entry) => entry.itemId === itemId);
  if (!photo) return null;
  return state.photoStatus[photo.id] ?? "open";
}

export function itemCategory(item: MenuItem, state: State): Category {
  if (item.id === "kook" && state.kookMoved) return "Desserts";
  return item.category;
}

export function groupInt(value: number): string {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

export function waitLabel(hours: number): string {
  return `${hours} h`;
}

export function isPastTarget(hours: number): boolean {
  return hours > 24;
}

export function filterMerchants(
  rows: QueueMerchant[],
  filters: MerchantFilter[],
  sort: MerchantSort,
): QueueMerchant[] {
  const list = rows.filter((row) => {
    if (filters.includes("waiting") && row.waitHours <= 24) return false;
    if (filters.includes("chain") && !row.chain) return false;
    if (filters.includes("apps") && row.presenceKind !== "apps") return false;
    if (filters.includes("new") && row.presenceKind !== "new") return false;
    if (filters.includes("rating") && !(row.rating !== null && row.rating >= 4.5)) return false;
    return true;
  });
  const copy = [...list];
  if (sort === "waiting") copy.sort((a, b) => b.waitHours - a.waitHours || a.rank - b.rank);
  else if (sort === "gmv") copy.sort((a, b) => b.gmv - a.gmv || a.rank - b.rank);
  else copy.sort((a, b) => a.rank - b.rank);
  return copy;
}

export function displayedFlags(merchant: QueueMerchant, state: State): number {
  if (merchant.id === "luni" && state.phase === "sent") return reviewItems(state).length;
  return merchant.flags;
}

export type RankLine = { label: string; text: string };

export function rankLines(merchant: QueueMerchant, flags = merchant.flags): RankLine[] {
  const past = isPastTarget(merchant.waitHours);
  const waiting = past
    ? `${waitLabel(merchant.waitHours)}. The target is 24 h. This wait is past the target, so the score gets a boost. A small place can still move up the queue.`
    : `${waitLabel(merchant.waitHours)}. The target is 24 h. This wait is inside the target.`;
  const flagWord = flags === 1 ? "item needs" : "items need";
  const flagText = flags === 0 ? "No items need a person." : `${flags} ${flagWord} a person.`;
  return [
    { label: "Expected orders", text: `About ${groupInt(merchant.orders)} a month.` },
    { label: "Estimated GMV", text: `${groupInt(merchant.gmv)} EUR a month. ${gmvHint}` },
    {
      label: "Rating on other places",
      text: otherRatings(merchant),
    },
    { label: "Coverage", text: merchant.coverage },
    { label: "Waiting", text: waiting },
    { label: "Flags", text: flagText },
    {
      label: "Priority score",
      text: `${merchant.score}. ${priorityHint}`,
    },
  ];
}

export function sourceLabel(state: State): string {
  if (state.source === "link") {
    return state.sourceDetail
      ? `Link ${state.sourceDetail}`
      : "A pasted link";
  }
  if (state.source === "photo") return "A photo";
  if (state.source === "sheet") return "A file";
  return "Menu";
}

export const priorityHint =
  "Priority = GMV at risk × issue severity × confidence gap. Higher means review first. Weights are illustrative.";

export const gmvHint =
  "Last 30 days of orders × average basket value for this merchant. Illustrative data.";

export function otherRatings(merchant: QueueMerchant): string {
  if (merchant.rating === null) return "No public rating yet";
  const primary = merchant.rating.toFixed(1);
  const second = (merchant.rating - 0.2).toFixed(1);
  const onWolt = merchant.presence.includes("Wolt");
  const onGoogle = merchant.presence.includes("site") || merchant.presence.includes("Google");
  if (onWolt && onGoogle) return `Wolt ${primary} · Google ${second}`;
  if (onWolt) return `Wolt ${primary} · Google ${second}`;
  return `Google ${primary}`;
}

const LUNI_FLAGS: { name: string; issue: string; fix: string }[] = [
  {
    name: "Cucumber salad side",
    issue: "Unit price looks wrong.",
    fix: "Change 0,01 EUR/kg to 0,89 EUR per portion.",
  },
  {
    name: "Latte",
    issue: "Price is far above similar drinks.",
    fix: "Change 35,00 EUR to 3,50 EUR.",
  },
  {
    name: "Caesar salad",
    issue: "The same dish is listed twice.",
    fix: "Keep one Caesar salad and remove the duplicate.",
  },
  {
    name: "Chicken satay bowl",
    issue: "Allergens are only in the description.",
    fix: "Confirm peanuts and soy, then a person reviews the change.",
  },
];

const FLAG_POOL: { name: string; issue: string; fix: string }[] = [
  { name: "House burger", issue: "Allergens are missing.", fix: "Add gluten, milk, and egg, then a person checks them." },
  { name: "Margherita", issue: "Two rows share this name and price.", fix: "Merge them into one item." },
  { name: "Pad thai", issue: "Price is far from similar noodle dishes.", fix: "Set the price to 11,50 EUR." },
  { name: "Green curry", issue: "No description.", fix: "Add a short description before it goes live." },
  { name: "Salmon nigiri", issue: "Availability note is unclear.", fix: "Mark Few left today, or confirm it is fully available." },
  { name: "Cheesecake", issue: "Photo is missing.", fix: "Add a photo, or leave a placeholder." },
  { name: "Kids meal", issue: "Combo price is higher than the parts.", fix: "Set the meal below the sum of its items." },
  { name: "Espresso", issue: "Price uses the wrong unit.", fix: "Price it per cup, not per kilogram." },
  { name: "Veggie bowl", issue: "Dietary label is missing.", fix: "Add the vegan label if the recipe has no animal products." },
  { name: "Soup of the day", issue: "The name changes, the price does not.", fix: "Confirm today's soup and price." },
  { name: "Fries", issue: "Listed under two categories.", fix: "Keep it in one category." },
  { name: "Iced latte", issue: "Translation does not match the source name.", fix: "Check the English name before publish." },
];

export type QueueFlag = { id: string; name: string; issue: string; fix: string };

export function queueFlagItems(merchant: QueueMerchant, state: State): QueueFlag[] {
  if (merchant.id === "luni" && state.phase === "sent") {
    return reviewItems(state).map((item) => ({
      id: item.id,
      name: item.name,
      issue: item.flagged,
      fix: item.prefill,
    }));
  }
  const source = merchant.id === "luni" ? LUNI_FLAGS : FLAG_POOL;
  return Array.from({ length: merchant.flags }, (_, index) => {
    const base = source[index % source.length];
    return {
      id: `${merchant.id}-${index}`,
      name: base.name,
      issue: base.issue,
      fix: base.fix,
    };
  });
}

function sameSet(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((item) => b.includes(item));
}

function listLower(ids: string[]): string {
  return ids.map((id) => ALLERGEN_LABEL[id]?.toLowerCase() ?? id).join(", ");
}

export function satayMerchantDid(state: State): string {
  if (!state.satay) return "Merchant did not confirm the suggestion.";
  const removed = SATAY_ALLERGENS.filter((id) => !state.satay!.allergens.includes(id));
  if (removed.includes("peanuts")) {
    return "Merchant removed the suggested peanut allergen.";
  }
  if (removed.length > 0) {
    return `Merchant removed the suggested ${listLower(removed)} allergen.`;
  }
  if (sameSet(state.satay.allergens, SATAY_ALLERGENS)) {
    return "Merchant confirmed peanuts and soy.";
  }
  const added = state.satay.allergens.filter((id) => !SATAY_ALLERGENS.includes(id));
  if (added.length) {
    return `Merchant confirmed peanuts and soy, and added ${listLower(added)}.`;
  }
  return "Merchant confirmed peanuts and soy.";
}

export function satayPrefill(state: State): string {
  if (state.satay && !state.satay.allergens.includes("peanuts")) {
    return "The description says peanut sauce. Please keep peanuts on the allergen list, or change the description if the sauce is not served.";
  }
  if (state.satay && !state.satay.allergens.includes("soy")) {
    return "Please confirm soy, or remove it if this bowl has none.";
  }
  if (!state.satay) {
    return "Allergens were suggested from the words peanut sauce. Please confirm peanuts and soy, or edit the dish.";
  }
  return "Please confirm this bowl is served with peanut sauce. If it is, keep peanuts and soy on the allergen list.";
}

export function reviewItems(state: State): ReviewItem[] {
  const items: ReviewItem[] = [
    {
      id: "satay",
      name: "Chicken satay bowl",
      priceLabel: "13,90 EUR",
      category: "Bowls",
      flagged: "Suggested allergens: peanuts, soy",
      evidence: "Grilled chicken, jasmine rice, cucumber, peanut sauce.",
      confidence: 0.62,
      merchantDid: satayMerchantDid(state),
      prefill: satayPrefill(state),
      allergenRule: true,
    },
    {
      id: "burger",
      name: "Burger meal",
      priceLabel: "15,90 EUR",
      category: "Burgers",
      flagged: state.burger
        ? "Allergens copied from another item"
        : "Allergen list may be missing",
      evidence:
        "Classic burger, fries, and a drink. Classic burger lists gluten, milk, egg, mustard.",
      confidence: 0.71,
      merchantDid: state.burger
        ? "Merchant copied allergens from Classic burger (gluten, milk, egg, mustard)."
        : "Merchant left allergens empty.",
      prefill: state.burger
        ? "Please confirm the meal includes the Classic burger, so gluten, milk, egg, and mustard apply."
        : "This meal has no allergens. The Classic burger lists gluten, milk, egg, and mustard. Please confirm whether those apply.",
      allergenRule: true,
    },
    {
      id: "salmon",
      name: "Salmon bowl",
      priceLabel: "14,50 EUR",
      category: "Bowls",
      flagged: "Availability may be limited",
      evidence: "Note on the source menu: lõhe, täna vähe.",
      confidence: 0.61,
      merchantDid: "Merchant left the row as read.",
      prefill:
        "A note on the menu says the salmon is short today. We will show Few left today unless you tell us the dish is fully available.",
      allergenRule: false,
    },
  ];

  if (state.cucumber === "kept") {
    items.push({
      id: "cucumber",
      name: "Cucumber salad side",
      priceLabel: "0,01 EUR/kg",
      category: "Bowls",
      flagged: "Unit price kept after a warning",
      evidence: "Cucumber salad side, 0,01 EUR/kg.",
      confidence: 0.48,
      merchantDid: "Merchant kept a price after a warning.",
      prefill:
        "The price is 0,01 EUR per kg. Similar sides are priced per portion. Please confirm the unit, or change the price to 0,89 EUR per portion.",
      allergenRule: false,
    });
  }

  if (state.latte === "kept") {
    items.push({
      id: "latte",
      name: "Latte",
      priceLabel: "35,00 EUR",
      category: "Drinks",
      flagged: "Price kept after a warning",
      evidence: "Latte, 35,00 EUR. Other coffees on the menu are 2,40 to 3,70 EUR.",
      confidence: 0.44,
      merchantDid: "Merchant kept 35,00 EUR after a warning.",
      prefill:
        "The price is 35,00 EUR. Your other coffees are near 3,50 EUR. Please confirm this price or change it.",
      allergenRule: false,
    });
  }

  return items;
}

export function confirmationCopy(reviewCount: number): string {
  const passed = FOUND_ITEMS - reviewCount;
  const verb = reviewCount === 1 ? "item goes" : "items go";
  return `${passed} items passed automated checks. ${reviewCount} ${verb} to a quick Bolt review. You will usually be live today.`;
}

export function opsHeader(reviewCount: number): string {
  const passed = FOUND_ITEMS - reviewCount;
  const need = reviewCount === 1 ? "needs" : "need";
  return `Kohvik Luni, 42 items: ${passed} auto-accepted, ${reviewCount} ${need} review`;
}

export type RowTone = "red" | "yellow" | "tip" | "done" | "ok" | "note";

export function rowTone(item: MenuItem, state: State): RowTone {
  if (item.kind === "cucumber") return state.cucumber ? "done" : "red";
  if (item.kind === "latte") return state.latte ? "done" : "red";
  if (item.kind === "caesar" || item.kind === "caesar-dup") {
    return state.caesar ? "done" : "red";
  }
  if (item.kind === "satay") return state.satay ? "done" : "yellow";
  if (item.kind === "burger") return state.burger ? "done" : "yellow";
  if (item.kind === "salmon") return state.salmon ? "done" : "yellow";
  if ((item.id === "fish" || item.id === "pasta") && state.recommendations[item.id]) return "done";
  if (item.id === "fish" || item.id === "pasta") return "yellow";
  if (item.tip && tipResolved(item, state)) return "done";
  if (item.tip) return "tip";
  return "ok";
}

export function priceLabel(item: MenuItem, state: State): string {
  if (item.kind === "cucumber" && state.cucumber === "fixed") return "0,89 EUR";
  if (item.kind === "latte" && state.latte === "fixed") return "3,50 EUR";
  const edit = state.itemEdits[item.id];
  if (edit) return `${money(edit.cents)} EUR`;
  if (item.unit === "kg") return `${money(item.cents)} EUR/kg`;
  return `${money(item.cents)} EUR`;
}

export function displayName(item: MenuItem, state: State): string {
  const edit = state.itemEdits[item.id];
  if (edit?.name) return edit.name;
  if (item.translationId && state.translations[item.translationId] && item.translationEn) {
    return `${item.name} · ${item.translationEn}`;
  }
  return item.name;
}

export function visibleItems(state: State): MenuItem[] {
  return MENU.filter((item) => !(item.kind === "caesar-dup" && state.caesar === "merged"));
}

export function passesFilter(item: MenuItem, state: State): boolean {
  const tone = rowTone(item, state);
  if (state.filter === "all") return true;
  if (state.filter === "red") return tone === "red";
  if (state.filter === "yellow") return tone === "yellow";
  return tone === "tip";
}

export type OpsView = {
  status: "pending" | "approved" | "sent-back";
  note: string;
};

export function opsStatus(state: State, id: string): OpsView {
  return state.ops[id] ?? { status: "pending", note: "" };
}

export function allHandled(state: State): boolean {
  const items = reviewItems(state);
  return items.length > 0 && items.every((item) => opsStatus(state, item.id).status !== "pending");
}

export function allApproved(state: State): boolean {
  const items = reviewItems(state);
  return items.length > 0 && items.every((item) => opsStatus(state, item.id).status === "approved");
}

export function sentBackCount(state: State): number {
  return reviewItems(state).filter((item) => opsStatus(state, item.id).status === "sent-back")
    .length;
}

export type CustomerRow = {
  id: string;
  category: string;
  name: string;
  price: string;
  badPrice: boolean;
  allergens: string[];
  allergenMode: "none" | "suggested" | "review" | "live" | "sent-back";
  fewLeft: "none" | "suggested" | "review" | "live" | "sent-back";
  hint: string;
  detail?: string;
  extra?: string;
  blurb?: string;
  translated?: boolean;
  stock?: "out" | "soon";
  diet?: string[];
};

function todayRows(): CustomerRow[] {
  return [
    {
      id: "omlett",
      category: "Breakfast",
      name: "Home omelette",
      price: "8,50 €",
      badPrice: false,
      allergens: [],
      allergenMode: "none",
      fewLeft: "none",
      hint: "",
      blurb: "Eggs, herbs, and salad.",
      translated: true,
    },
    {
      id: "oj",
      category: "Drinks",
      name: "Fresh orange juice",
      price: "4,20 €",
      badPrice: false,
      allergens: [],
      allergenMode: "none",
      fewLeft: "none",
      hint: "",
      stock: "out",
    },
    {
      id: "granola",
      category: "Breakfast",
      name: "Granola with yoghurt",
      price: "7,40 €",
      badPrice: false,
      allergens: [],
      allergenMode: "none",
      fewLeft: "none",
      hint: "",
      stock: "soon",
      diet: ["Vegetarian"],
    },
  ];
}

function decisionHint(
  state: State,
  mode: "none" | "suggested" | "review" | "live" | "sent-back",
): string {
  if (mode === "sent-back") return "Sent back";
  if (mode === "live") return "Live";
  if (mode === "review") return state.phase === "sent" ? "In review" : "Confirmed";
  if (mode === "suggested") return "Suggested";
  return "";
}

function cucumberHint(state: State): string {
  if (state.cucumber === "kept") {
    if (state.phase !== "sent") return "Kept";
    const status = opsStatus(state, "cucumber").status;
    if (status === "approved") return "Live";
    if (status === "sent-back") return "Sent back";
    return "In review";
  }
  if (state.cucumber === "fixed") return state.phase === "sent" ? "Live" : "Updated";
  return "Suggested";
}

function fieldMode(
  state: State,
  id: string,
  decided: boolean,
): "suggested" | "review" | "live" | "sent-back" {
  if (!decided) return "suggested";
  if (state.phase !== "sent") return "review";
  const status = opsStatus(state, id).status;
  if (status === "approved") return "live";
  if (status === "sent-back") return "sent-back";
  return "review";
}

export function customerRows(state: State, side: "before" | "after"): CustomerRow[] {
  const satayAllergens = state.satay?.allergens ?? SATAY_ALLERGENS;
  const satayDecided = Boolean(state.satay);
  const burgerDecided = state.burger === "copied";
  const burgerAllergens = burgerDecided || side === "after" ? CLASSIC_ALLERGENS : [];

  const cucumberAfterPrice =
    state.cucumber === "kept" ? "0,01 €/kg" : "0,89 €";
  const satayMode = fieldMode(state, "satay", satayDecided);
  const burgerMode = fieldMode(state, "burger", burgerDecided);
  const salmonMode: CustomerRow["fewLeft"] =
    state.phase === "sent" ? fieldMode(state, "salmon", true) : "suggested";

  if (side === "before") {
    return [
      ...todayRows().filter((row) => row.id !== "oj"),
      {
        id: "satay",
        category: "Bowls",
        name: "Chicken satay bowl",
        price: "13,90 €",
        badPrice: false,
        allergens: [],
        allergenMode: "none",
        fewLeft: "none",
        hint: "",
        blurb: "Grilled chicken with peanut sauce.",
      },
      {
        id: "salmon",
        category: "Bowls",
        name: "Salmon bowl",
        price: "14,50 €",
        badPrice: false,
        allergens: [],
        allergenMode: "none",
        fewLeft: "none",
        hint: "",
      },
      {
        id: "cucumber",
        category: "Bowls",
        name: "Cucumber salad side",
        price: "0,01 €/kg",
        badPrice: true,
        allergens: [],
        allergenMode: "none",
        fewLeft: "none",
        hint: "",
      },
      ...todayRows().filter((row) => row.id === "oj"),
      {
        id: "burger",
        category: "Burgers",
        name: "Burger meal",
        price: "15,90 €",
        badPrice: false,
        allergens: [],
        allergenMode: "none",
        fewLeft: "none",
        hint: "",
      },
      {
        id: "classic",
        category: "Burgers",
        name: "Classic burger",
        price: "12,90 €",
        badPrice: false,
        allergens: CLASSIC_ALLERGENS,
        allergenMode: "none",
        fewLeft: "none",
        hint: "",
        blurb: "Contains gluten, milk, egg, and mustard.",
      },
    ];
  }

  const salmonFew: CustomerRow["fewLeft"] =
    salmonMode === "sent-back" ? "sent-back" : salmonMode;
  const satayDetail =
    state.descStatus["d-satay"] === "accepted" ? state.descText["d-satay"].trim() : "";
  const addonExtra = state.addon === "added" ? state.addonLabel : "";

  const rows: CustomerRow[] = [
    ...todayRows().filter((row) => row.id !== "oj"),
    {
      id: "satay",
      category: "Bowls",
      name: "Chicken satay bowl",
      price: "13,90 €",
      badPrice: false,
      allergens: satayMode === "sent-back" ? [] : satayAllergens,
      allergenMode: satayMode === "sent-back" ? "sent-back" : satayMode,
      fewLeft: "none",
      hint: decisionHint(state, satayMode),
      detail: satayDetail,
      blurb: "Grilled chicken with peanut sauce.",
    },
    {
      id: "salmon",
      category: "Bowls",
      name: "Salmon bowl",
      price: "14,50 €",
      badPrice: false,
      allergens: [],
      allergenMode: "none",
      fewLeft: salmonFew,
      hint: decisionHint(state, salmonMode),
    },
    {
      id: "cucumber",
      category: "Bowls",
      name: "Cucumber salad side",
      price: cucumberAfterPrice,
      badPrice: state.cucumber === "kept",
      allergens: [],
      allergenMode: "none",
      fewLeft: "none",
      hint: cucumberHint(state),
    },
    ...todayRows().filter((row) => row.id === "oj"),
    {
      id: "burger",
      category: "Burgers",
      name: "Burger meal",
      price: "15,90 €",
      badPrice: false,
      allergens: burgerMode === "sent-back" ? [] : burgerAllergens,
      allergenMode: burgerMode === "sent-back" ? "sent-back" : burgerMode,
      fewLeft: "none",
      hint: decisionHint(state, burgerMode),
      extra: addonExtra,
    },
    {
      id: "classic",
      category: "Burgers",
      name: "Classic burger",
      price: "12,90 €",
      badPrice: false,
      allergens: CLASSIC_ALLERGENS,
      allergenMode: "live",
      fewLeft: "none",
      hint: "",
      extra: addonExtra,
      blurb: "Contains gluten, milk, egg, and mustard.",
    },
  ];

  if (state.combo === "created") {
    rows.push({
      id: "combo",
      category: "Burgers",
      name: state.comboName,
      price: `${money(state.comboCents)} €`,
      badPrice: false,
      allergens: [],
      allergenMode: "none",
      fewLeft: "none",
      hint: "",
    });
  }

  if (state.kookMoved) {
    rows.push({
      id: "kook",
      category: "Desserts",
      name: "Kohupiimakook",
      price: "4,90 €",
      badPrice: false,
      allergens: [],
      allergenMode: "none",
      fewLeft: "none",
      hint: "",
    });
  }

  return rows;
}

export type Callout = {
  id: string;
  kicker: string;
  change: string;
  metric: string;
};

export function callouts(state: State): Callout[] {
  let price = "0,01 EUR/kg becomes 0,89 EUR per portion.";
  if (state.cucumber === "kept") {
    price = "The 0,01 EUR/kg price was kept, so customers still see it.";
  } else if (state.cucumber === "fixed") {
    price = "0,01 EUR/kg is now 0,89 EUR per portion.";
  }

  let satay = "Peanuts and soy show on the bowl. The description says peanut sauce.";
  if (state.satay && !state.satay.allergens.includes("peanuts")) {
    satay = "Peanuts were removed. The description still says peanut sauce.";
  } else if (opsStatus(state, "satay").status === "sent-back" && state.phase === "sent") {
    satay = "The allergen edit was sent back, so the bowl is not published with that change.";
  }

  let meal = "The meal shows gluten, milk, egg, and mustard, copied from the Classic burger.";
  if (state.burger !== "copied") {
    meal = "Suggested allergens match the Classic burger: gluten, milk, egg, mustard.";
  } else if (opsStatus(state, "burger").status === "sent-back" && state.phase === "sent") {
    meal = "The copied allergens were sent back, so they are not on the live menu.";
  }

  let salmon = "The bowl says Few left today, instead of looking fully available.";
  if (opsStatus(state, "salmon").status === "sent-back" && state.phase === "sent") {
    salmon = "Few left today was sent back, so the bowl looks available.";
  }

  return [
    {
      id: "cucumber",
      kicker: "Price",
      change: price,
      metric: "Metric: menu-to-order conversion. Example.",
    },
    {
      id: "satay",
      kicker: "Allergens",
      change: satay,
      metric: "Metric: affected orders per 1,000. Example.",
    },
    {
      id: "burger",
      kicker: "Allergens",
      change: meal,
      metric: "Metric: orders fulfilled as listed. Example.",
    },
    {
      id: "salmon",
      kicker: "Availability",
      change: salmon,
      metric: "Metric: affected orders per 1,000. Example.",
    },
  ];
}

export function customerBanner(state: State): string {
  if (allApproved(state) && state.phase === "sent") {
    return "Published menu from this example.";
  }
  if (state.phase === "sent" && allHandled(state)) {
    return "Items sent back stay off the live menu. The rest can go live. Example.";
  }
  if (state.phase === "sent") {
    return "After follows this session. Rows still in review are marked. Example.";
  }
  if (state.phase === "draft" || state.phase === "reading") {
    return "After follows your choices. Open rows still show the suggestion. Example.";
  }
  return "After is the suggested menu. It changes when you resolve the draft and the review. Example.";
}

export function menuChip(state: State): { label: string; tone: "gray" | "green" | "amber" } {
  if (state.phase === "reading") return { label: "Reading", tone: "amber" };
  if (state.phase === "draft") return { label: "Draft", tone: "gray" };
  if (state.phase === "sent" && allApproved(state)) return { label: "Published", tone: "green" };
  if (state.phase === "sent" && allHandled(state)) return { label: "Sent back", tone: "amber" };
  if (state.phase === "sent") return { label: "In review", tone: "amber" };
  return { label: "No menu yet", tone: "gray" };
}
