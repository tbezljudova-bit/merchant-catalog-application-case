import assert from "node:assert/strict";
import test from "node:test";
import { MENU, MERCHANTS } from "./data.ts";
import {
  confirmationCopy,
  counts,
  customerRows,
  filterMerchants,
  itemCategory,
  openSuggestionCount,
  opsHeader,
  rankLines,
  reviewItems,
  sellCount,
  visibleItems,
} from "./logic.ts";
import { reducer } from "./reducer.ts";
import { initialState } from "./logic.ts";

test("replay returns to the start", () => {
  let state = initialState();
  state = reducer(state, { type: "start-read", source: "photo" });
  state = reducer(state, { type: "replay" });
  assert.equal(state.phase, "start");
  assert.equal(state.source, null);
  assert.equal(state.tab, "case");
});

test("menu has 42 items and 12 tips", () => {
  assert.equal(MENU.length, 42);
  assert.equal(MENU.filter((item) => item.tip).length, 12);
  assert.equal(new Set(MENU.map((item) => item.category)).size, 6);
});

test("happy path copy matches the brief", () => {
  let state = initialState();
  state = reducer(state, { type: "start-read", source: "photo" });
  state = reducer(state, { type: "draft-ready" });
  assert.deepEqual(counts(state), {
    mustFix: 3,
    toCheck: 2,
    tips: 12,
    items: 42,
    categories: 6,
    languages: 2,
  });
  state = reducer(state, { type: "fix-cucumber" });
  state = reducer(state, { type: "fix-latte" });
  state = reducer(state, { type: "merge-caesar" });
  state = reducer(state, { type: "confirm-satay" });
  state = reducer(state, { type: "copy-burger" });
  state = reducer(state, { type: "fill-all-translations" });
  assert.equal(counts(state).mustFix, 0);
  assert.equal(counts(state).toCheck, 0);
  assert.equal(visibleItems(state).length, 41);
  state = reducer(state, { type: "send" });
  const reviews = reviewItems(state);
  assert.equal(reviews.length, 3);
  assert.equal(reviews.some((item) => item.id === "kook"), false);
  assert.equal(
    confirmationCopy(reviews.length),
    "39 items passed automated checks. 3 items go to a quick Bolt review. You will usually be live today.",
  );
  assert.equal(opsHeader(reviews.length), "Kohvik Luni, 42 items: 39 auto-accepted, 3 need review");
  assert.equal(reviews[0].merchantDid, "Merchant confirmed peanuts and soy.");
  assert.equal(
    reviews[1].merchantDid,
    "Merchant copied allergens from Classic burger (gluten, milk, egg, mustard).",
  );
  for (const item of reviews) state = reducer(state, { type: "approve", id: item.id });
  const after = customerRows(state, "after");
  assert.equal(after.find((row) => row.id === "cucumber")?.price, "0,89 €");
  assert.deepEqual(after.find((row) => row.id === "satay")?.allergens, ["peanuts", "soy"]);
  assert.equal(after.find((row) => row.id === "salmon")?.fewLeft, "live");
  assert.deepEqual(after.find((row) => row.id === "burger")?.allergens, [
    "gluten",
    "milk",
    "egg",
    "mustard",
  ]);
});

test("kept price and removed peanut reach ops", () => {
  let state = initialState();
  state = reducer(state, { type: "draft-ready" });
  assert.equal(state.phase, "start");
  state = reducer(state, { type: "start-read", source: "sheet" });
  state = reducer(state, { type: "draft-ready" });
  state = reducer(state, { type: "keep-cucumber" });
  state = reducer(state, { type: "fix-latte" });
  state = reducer(state, { type: "merge-caesar" });
  state = reducer(state, { type: "open-satay-edit" });
  state = reducer(state, { type: "toggle-satay-allergen", allergen: "peanuts" });
  state = reducer(state, { type: "save-satay" });
  state = reducer(state, { type: "send" });
  const reviews = reviewItems(state);
  assert.equal(reviews.length, 4);
  assert.equal(
    reviews.find((item) => item.id === "cucumber")?.merchantDid,
    "Merchant kept a price after a warning.",
  );
  assert.equal(
    reviews.find((item) => item.id === "satay")?.merchantDid,
    "Merchant removed the suggested peanut allergen.",
  );
  assert.equal(
    confirmationCopy(4),
    "38 items passed automated checks. 4 items go to a quick Bolt review. You will usually be live today.",
  );
});

test("suggestions are optional and show on the customer menu after accept", () => {
  let state = initialState();
  state = reducer(state, { type: "start-read", source: "photo" });
  state = reducer(state, { type: "draft-ready" });
  assert.equal(sellCount(state), 14);
  assert.equal(openSuggestionCount(state), 17);
  assert.equal(counts(state).mustFix, 3);
  assert.equal(counts(state).tips, 12);
  assert.equal(itemCategory(MENU.find((item) => item.id === "kook")!, state), "Bowls");

  state = reducer(state, { type: "set-desc-text", id: "d-satay", text: "Grilled chicken and peanut sauce" });
  state = reducer(state, { type: "accept-desc", id: "d-satay" });
  assert.equal(sellCount(state), 13);
  assert.equal(customerRows(state, "after").find((row) => row.id === "satay")?.detail, "Grilled chicken and peanut sauce");
  assert.equal(customerRows(state, "before").find((row) => row.id === "satay")?.detail, undefined);

  state = reducer(state, { type: "accept-all-suggestions" });
  assert.equal(openSuggestionCount(state), 0);
  assert.equal(counts(state).mustFix, 3);
  assert.equal(counts(state).tips, 2);
  assert.equal(state.phase, "draft");
  const blocked = reducer(state, { type: "send" });
  assert.equal(blocked.phase, "draft");

  state = reducer(state, { type: "fix-cucumber" });
  state = reducer(state, { type: "fix-latte" });
  state = reducer(state, { type: "merge-caesar" });
  state = reducer(state, { type: "send" });
  assert.equal(state.phase, "sent");
  const after = customerRows(state, "after");
  assert.equal(
    after.find((row) => row.id === "satay")?.detail,
    "Grilled chicken and peanut sauce",
  );
  assert.equal(after.find((row) => row.id === "burger")?.extra, "Extra cheese +1,00 EUR");
  assert.equal(after.find((row) => row.id === "combo")?.name, "Burger + fries + drink");
  assert.equal(after.find((row) => row.id === "combo")?.price, "12,90 €");
  assert.equal(after.find((row) => row.id === "kook")?.category, "Desserts");
  assert.equal(customerRows(state, "before").some((row) => row.id === "combo"), false);
});

test("kept photo does not come back on accept all", () => {
  let state = initialState();
  state = reducer(state, { type: "start-read", source: "photo" });
  state = reducer(state, { type: "draft-ready" });
  state = reducer(state, { type: "keep-photo", id: "p-eggs" });
  state = reducer(state, { type: "accept-all-suggestions" });
  assert.equal(state.photoStatus["p-eggs"], "kept");
  assert.equal(state.photoStatus["p-pancakes"], "added");
});

test("merchant queue filters and sorts the example rows", () => {
  const byPriority = filterMerchants(MERCHANTS, [], "priority").map((row) => row.name);
  assert.deepEqual(byPriority.slice(0, 3), ["Burger Chain X", "Kohvik Luni", "New Thai Place"]);

  const waiting = filterMerchants(MERCHANTS, ["waiting"], "priority").map((row) => row.id);
  assert.equal(waiting.includes("luni"), false);
  assert.equal(waiting.includes("thai"), true);
  assert.equal(waiting.includes("chain"), true);

  const chainsOnApps = filterMerchants(MERCHANTS, ["chain", "apps"], "gmv").map((row) => row.id);
  assert.deepEqual(chainsOnApps, ["chain", "pizza"]);

  const fresh = filterMerchants(MERCHANTS, ["new"], "waiting").map((row) => row.name);
  assert.deepEqual(fresh, ["New Thai Place", "Noodle Bar"]);

  const rated = filterMerchants(MERCHANTS, ["rating"], "gmv").map((row) => row.id);
  assert.deepEqual(rated, ["chain", "sushi", "luni", "cafe"]);

  const thai = MERCHANTS.find((row) => row.id === "thai")!;
  const lines = rankLines(thai);
  assert.equal(lines.find((line) => line.label === "Coverage")?.text, "Few Thai options in Kalamaja.");
  assert.match(lines.find((line) => line.label === "Waiting")?.text ?? "", /past the target/);

  let state = initialState();
  state = reducer(state, { type: "toggle-merchant-filter", filter: "chain" });
  state = reducer(state, { type: "toggle-merchant-filter", filter: "rating" });
  state = reducer(state, { type: "toggle-merchant-filter", filter: "chain" });
  assert.deepEqual(state.merchantFilters, ["rating"]);
  state = reducer(state, { type: "merchant-sort", sort: "gmv" });
  assert.equal(state.merchantSort, "gmv");
  state = reducer(state, { type: "open-review", id: "thai" });
  assert.equal(state.opsView, "other");
  state = reducer(state, { type: "open-review", id: "luni" });
  assert.equal(state.opsView, "items");
  state = reducer(state, { type: "ops-view", view: "merchants" });
  assert.equal(state.opsView, "merchants");
});

test("send stays blocked while a red row is open", () => {
  let state = initialState();
  state = reducer(state, { type: "start-read", source: "link", detail: "https://example.test" });
  state = reducer(state, { type: "draft-ready" });
  state = reducer(state, { type: "fix-cucumber" });
  state = reducer(state, { type: "fix-latte" });
  const blocked = reducer(state, { type: "send" });
  assert.equal(blocked.phase, "draft");
});
