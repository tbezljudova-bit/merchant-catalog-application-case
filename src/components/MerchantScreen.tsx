import { useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import {
  ALLERGEN_LABEL,
  ALLERGENS,
  CATEGORIES,
  CLASSIC_ALLERGENS,
  DESCRIPTION_SUGGESTIONS,
  MENU,
  PHOTO_SUGGESTIONS,
  READ_STEPS,
  SATAY_ALLERGENS,
} from "../data";
import {
  acceptedDescription,
  canEdit,
  confirmationCopy,
  counts,
  displayName,
  itemCategory,
  menuChip,
  money,
  passesFilter,
  photoChoice,
  priceLabel,
  reviewItems,
  rowTone,
  sourceLabel,
  tipResolved,
  visibleItems,
} from "../logic";
import { useStore } from "../store";
import type { Action, MenuItem, State } from "../types";
import { CompareStrip, NewTag } from "./Compare";
import { Btn, Portal } from "./ui";

const MENU_TABS = [
  "My menu",
  "Items",
  "Modifiers",
  "Item availability",
  "Timetables",
  "Menu history",
  "Deposits",
];

export function doneLines(state: State): { id: string; label: string }[] {
  const lines: { id: string; label: string }[] = [];
  const names = (ids: string[]) => ids.map((id) => ALLERGEN_LABEL[id].toLowerCase()).join(", ") || "none";
  if (state.cucumber === "fixed") lines.push({ id: "cucumber", label: "Cucumber salad side. Fixed: 0,01 EUR/kg → 0,89 EUR" });
  else if (state.cucumber === "edited") {
    const price = state.itemEdits.cucumber ? money(state.itemEdits.cucumber.cents) : "0,89";
    lines.push({ id: "cucumber", label: `Cucumber salad side. Fixed: 0,01 EUR/kg → ${price} EUR` });
  } else if (state.cucumber === "kept") lines.push({ id: "cucumber", label: "Cucumber salad side. Kept at 0,01 EUR/kg" });
  if (state.latte === "fixed") lines.push({ id: "latte", label: "Latte. Fixed: 35,00 EUR → 3,50 EUR" });
  else if (state.latte === "edited") {
    const price = state.itemEdits.latte ? money(state.itemEdits.latte.cents) : "3,50";
    lines.push({ id: "latte", label: `Latte. Fixed: 35,00 EUR → ${price} EUR` });
  } else if (state.latte === "kept") lines.push({ id: "latte", label: "Latte. Kept at 35,00 EUR" });
  if (state.caesar === "merged") lines.push({ id: "caesar", label: "Caesar salad. Merged into one item" });
  else if (state.caesar === "kept") lines.push({ id: "caesar", label: "Caesar salad. Kept both rows" });
  if (state.satay) lines.push({ id: "satay", label: `Chicken satay bowl. Allergens confirmed: ${names(state.satay.allergens)}` });
  if (state.burger) {
    lines.push({
      id: "meal",
      label: `Burger meal. Allergens confirmed: ${names(state.mealAllergens ?? CLASSIC_ALLERGENS)}`,
    });
  }
  if (state.classicAllergens) {
    lines.push({ id: "classic", label: `Classic burger. Allergens confirmed: ${names(state.classicAllergens)}` });
  }
  if (state.salmon === "few") lines.push({ id: "salmon", label: "Salmon bowl. Marked Few left today" });
  else if (state.salmon === "kept") lines.push({ id: "salmon", label: "Salmon bowl. Skipped the availability mark" });
  if (state.recommendations.fish === "applied") lines.push({ id: "fish", label: "Fish of the day. Renamed to Grilled salmon" });
  else if (state.recommendations.fish === "skipped") lines.push({ id: "fish", label: "Fish of the day. Skipped the rename" });
  if (state.recommendations.pasta === "applied") lines.push({ id: "pasta", label: "Pasta al forno. Added parmesan and herbs" });
  else if (state.recommendations.pasta === "skipped") lines.push({ id: "pasta", label: "Pasta al forno. Skipped the ingredient add" });
  for (const item of MENU) {
    if (item.tip === "photo" && tipResolved(item, state)) {
      const photo = PHOTO_SUGGESTIONS.find((entry) => entry.itemId === item.id);
      const key = photo?.id ?? item.id;
      const kept = state.photoStatus[key] === "kept";
      lines.push({ id: key, label: `${item.name}. ${kept ? "Photo left off" : "Photo added"}` });
    }
    if (item.tip === "description" && tipResolved(item, state)) {
      const desc = DESCRIPTION_SUGGESTIONS.find((entry) => entry.itemId === item.id);
      if (desc) lines.push({ id: desc.id, label: `${item.name}. Description saved` });
    }
  }
  return lines;
}

function undoDone(id: string, dispatch: (action: Action) => void) {
  if (id.startsWith("d-") || id.startsWith("p-") || id === "goddess" || id === "curry") {
    dispatch({ type: "reopen-suggestion", id });
    return;
  }
  dispatch({ type: "reopen", id });
}

export function MerchantScreen() {
  const { state, dispatch } = useStore();
  const chip = menuChip(state);

  return (
    <div className="flex flex-col gap-2">
    <CompareStrip tab="merchant" />
    <Portal variant="merchant">
      <div className="flex items-center justify-between gap-3 px-5 pt-2">
        <h2 className="text-[18px] font-semibold tracking-tight">Menu</h2>
        <div className="flex items-center gap-3">
        <button
          type="button"
          data-testid="show-guide"
          onClick={() => dispatch({ type: "guide-show" })}
          className="text-[12px] font-semibold text-[#18784c]"
        >
          Show guide
        </button>
        {state.phase !== "start" && (
          <span
            className={`rounded-full px-2.5 py-1 text-[12px] font-semibold ${
              chip.tone === "green"
                ? "bg-[#E6F6EE] text-[#1B6B42]"
                : chip.tone === "amber"
                  ? "bg-[#FFF6DE] text-[#8A6114]"
                  : "bg-[#f1f2f1] text-[#5c6560]"
            }`}
          >
            {chip.label}
          </span>
        )}
        </div>
      </div>
      <div className="mt-1 flex gap-1 overflow-x-auto px-3">
        {MENU_TABS.map((tab) => {
          const active = tab === "My menu";
          return (
            <button
              key={tab}
              type="button"
              onClick={() => {
                if (!active) {
                  dispatch({ type: "toast", message: "Not part of this prototype" });
                }
              }}
              className={`shrink-0 border-b-2 px-2.5 pb-2 text-[13px] ${
                active
                  ? "border-[#2A9B63] font-semibold text-[#1B6B42]"
                  : "border-transparent text-[#5e6862] hover:text-[#24302b]"
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>
      <div className="h-px bg-[#eee]" />
      <div className="relative flex min-h-0 flex-1 flex-col">
        {state.phase === "start" && <StartState />}
        {state.phase === "reading" && <ReadingState />}
        {(state.phase === "draft" || state.phase === "sent") && <DraftState />}
      </div>
    </Portal>
    <GuideMark />
    </div>
  );
}

function AlreadyInBolt() {
  const { dispatch } = useStore();
  const items = ["New item", "Send a file", "HubRise"];
  return (
    <p className="text-[13px] text-[#6a706c]" data-testid="bolt-today-bar">
      Already in Bolt:{" "}
      {items.map((item, index) => (
        <span key={item}>
          {index > 0 && " · "}
          <button
            type="button"
            onClick={() => dispatch({ type: "toast", message: "Not part of this prototype" })}
            className="underline decoration-[#c5ccc8] underline-offset-2 hover:text-[#2f313f]"
          >
            {item}
          </button>
        </span>
      ))}
    </p>
  );
}

function StartState() {
  const { dispatch } = useStore();
  const [link, setLink] = useState("");

  function start(source: "link" | "photo" | "sheet") {
    dispatch({
      type: "start-read",
      source,
      detail: source === "link" ? link : "",
    });
  }

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
      <AlreadyInBolt />
      <section className="mt-4 rounded-2xl border border-[#b7e4c7] bg-[#f3fbf6] p-4">
      <h3 className="flex items-center gap-2 text-[18px] font-semibold">
        Ready draft
        <NewTag />
      </h3>
      <p className="mt-1 max-w-xl text-[13px] leading-5 text-[#414a55]">
        Import a link, photo, or file. You confirm the draft before anything goes live.
      </p>
      <div className="mt-4 grid gap-3 lg:grid-cols-3" data-guide="import">
        <div className="rounded-2xl border border-[#d7efe3] bg-white p-4">
          <StepIcon path="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1.2 1.2M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1.2-1.2" />
          <h4 className="mt-3 text-[15px] font-semibold">Link</h4>
          <p className="mt-1 text-[13px] leading-5 text-[#5e6862]">Paste a menu link.</p>
          <input
            data-testid="import-link-input"
            value={link}
            onChange={(event) => setLink(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                start("link");
              }
            }}
            placeholder="https://your-menu.example"
            className="mt-3 h-9 w-full rounded-lg border border-[#e1e4e2] px-3 text-[13px] outline-none focus:border-[#2A9B63]"
          />
          <Btn data-testid="import-link" className="mt-3" onClick={() => start("link")}>
            Read menu
          </Btn>
        </div>
        <div className="rounded-2xl border border-[#d7efe3] bg-white p-4">
          <StepIcon path="M4 7h3l2-2h6l2 2h3v12H4zM12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
          <h4 className="mt-3 text-[15px] font-semibold">Photo</h4>
          <p className="mt-1 text-[13px] leading-5 text-[#5e6862]">A picture of a printed menu.</p>
          <Btn data-testid="import-photo" className="mt-3" onClick={() => start("photo")}>
            Read menu
          </Btn>
        </div>
        <div className="rounded-2xl border border-[#d7efe3] bg-white p-4">
          <StepIcon path="M4 4h16v16H4zM4 9h16M9 9v11" />
          <h4 className="mt-3 text-[15px] font-semibold">File</h4>
          <p className="mt-1 text-[13px] leading-5 text-[#5e6862]">PDF or spreadsheet.</p>
          <Btn data-testid="import-sheet" className="mt-3" onClick={() => start("sheet")}>
            Read menu
          </Btn>
        </div>
      </div>
      </section>
    </div>
  );
}

function StepIcon({ path }: { path: string }) {
  return (
    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E6F6EE] text-[#1F7A4D]">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d={path} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

function ReadingState() {
  const { state } = useStore();
  const width = Math.min(100, (state.readStep / READ_STEPS.length) * 100);
  return (
    <div className="flex min-h-0 flex-1 items-center justify-center px-6" data-testid="reading">
      <div className="w-full max-w-md">
        <h3 className="text-[20px] font-semibold tracking-tight">Reading your menu</h3>
        <p className="mt-1 text-[13px] text-[#5e6862]">Source: {sourceLabel(state)}.</p>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#e7f3ec]">
          <div className="h-full rounded-full bg-[#2A9B63] transition-all duration-500" style={{ width: `${width}%` }} />
        </div>
        <ol className="mt-4 space-y-2.5">
          {READ_STEPS.map((label, index) => {
            const done = state.readStep > index;
            const current = state.readStep === index;
            return (
              <li key={label} className="flex items-center gap-2.5 text-[14px]" data-testid={`read-step-${index}`}>
                {done ? (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#E6F6EE] text-[12px] text-[#1F7A4D]">
                    ✓
                  </span>
                ) : current ? (
                  <span className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-[#d5e8dc] border-t-[#2A9B63]" />
                ) : (
                  <span className="h-5 w-5 rounded-full border border-[#e1e4e2]" />
                )}
                <span className={done || current ? "text-[#191f1c]" : "text-[#8b918d]"}>{label}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

function DraftState() {
  const { state, dispatch } = useStore();
  const [checkOpen, setCheckOpen] = useState(true);
  const [tipsOpen, setTipsOpen] = useState(true);
  const [doneOpen, setDoneOpen] = useState(true);
  const [pickedFix, setPickedFix] = useState<string[]>([]);
  const [bulkOpen, setBulkOpen] = useState(false);
  const summary = counts(state);
  const items = visibleItems(state).filter((item) => passesFilter(item, state));
  const toneRank: Record<string, number> = { red: 0, yellow: 1, note: 2 };
  const attentionOrder = ["cucumber", "latte", "caesar-2", "caesar", "satay", "meal", "salmon"];
  const attention = items
    .filter((item) => toneRank[rowTone(item, state)] !== undefined)
    .sort((a, b) => {
      const byTone = toneRank[rowTone(a, state)] - toneRank[rowTone(b, state)];
      if (byTone !== 0) return byTone;
      return attentionOrder.indexOf(a.id) - attentionOrder.indexOf(b.id);
    });
  const attentionIds = new Set(attention.map((item) => item.id));
  const showcaseIds = new Set(["omlett", "oj", "granola"]);
  const showcase = items.filter(
    (item) =>
      showcaseIds.has(item.id) &&
      !attentionIds.has(item.id) &&
      rowTone(item, state) !== "tip" &&
      rowTone(item, state) !== "done",
  );
  const groups = CATEGORIES.map((category) => ({
    category,
    items: items.filter(
      (item) =>
        itemCategory(item, state) === category &&
        !attentionIds.has(item.id) &&
        !showcaseIds.has(item.id) &&
        rowTone(item, state) !== "tip" &&
        rowTone(item, state) !== "done",
    ),
  })).filter(
    (group) =>
      group.items.length > 0 ||
      (group.category === "Burgers" && state.combo === "created" && state.filter === "all"),
  );
  const reviews = reviewItems(state);
  const mustFix = attention.filter((item) => rowTone(item, state) === "red" && item.kind !== "caesar");
  const toCheck = attention.filter((item) => {
    const tone = rowTone(item, state);
    return tone === "yellow" || tone === "note";
  });
  const tips = items.filter((item) => rowTone(item, state) === "tip");
  const showMust = state.filter === "all" || state.filter === "red";
  const showCheck = state.filter === "all" || state.filter === "yellow";
  const showTips = state.filter === "all" || state.filter === "tip";
  const showDone = state.filter === "all";
  const checkExpanded = state.filter === "yellow" || checkOpen;
  const tipsExpanded = state.filter === "tip" || tipsOpen;
  const finished = doneLines(state);
  const fixKey = mustFix.map((item) => item.id).join("|");
  useEffect(() => {
    setPickedFix(mustFix.map((item) => item.id));
    setBulkOpen(false);
  }, [fixKey]);

  function toggleFix(id: string) {
    setPickedFix((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  function applyFixes(ids: string[]) {
    dispatch({ type: "approve-fixes", ids });
    setBulkOpen(false);
  }

  const pickedItems = mustFix.filter((item) => pickedFix.includes(item.id));

  return (
    <>
      <div className="shrink-0 border-b border-[#f0f1f0] px-4 py-1.5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h3 className="text-[16px] font-semibold tracking-tight" data-testid="draft-heading">
            {summary.items} items found, {summary.categories} categories, {summary.languages} languages
          </h3>
          <p className="text-[12px] text-[#5e6862]">
            Source: {sourceLabel(state)}. Estonian and English. Nothing is live yet.
          </p>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2" aria-live="polite">
            <FilterChip
              testId="chip-all"
              active={state.filter === "all"}
              onClick={() => {
                dispatch({ type: "filter", filter: "all" });
                setCheckOpen(true);
                setTipsOpen(true);
                setDoneOpen(true);
              }}
            >
              All
            </FilterChip>
            <FilterChip
              testId="chip-red"
              active={state.filter === "red"}
              onClick={() => dispatch({ type: "filter", filter: "red" })}
            >
              Fix before live
            </FilterChip>
            <FilterChip
              testId="chip-yellow"
              active={state.filter === "yellow"}
              onClick={() => dispatch({ type: "filter", filter: "yellow" })}
            >
              Recommended
            </FilterChip>
            <FilterChip
              testId="chip-tip"
              active={state.filter === "tip"}
              onClick={() => dispatch({ type: "filter", filter: "tip" })}
            >
              Tips
            </FilterChip>
          </div>
        </div>
      <div className="flex min-h-0 flex-1">
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3" data-testid="menu-list">
        {showMust && (
          <section>
            <h4 className="text-[13px] font-semibold text-[#2f313f]" data-guide="blocking">
              Fix before going live
            </h4>
            <p className="mt-0.5 text-[12px] leading-4 text-[#6a706c]">
              You can't publish until these are resolved.
            </p>
            {mustFix.length > 0 && (
              <div className="mt-3">
                <Btn
                  data-testid="approve-all-fixes"
                  className="h-8 px-3 text-[13px]"
                  disabled={pickedItems.length === 0}
                  onClick={() => setBulkOpen(true)}
                >
                  Approve all suggested fixes ({pickedItems.length})
                </Btn>
              </div>
            )}
            <div className="mt-2 space-y-3">
              {mustFix.length === 0 ? (
                <p className="text-[13px] text-[#5e6862]">Nothing left to fix.</p>
              ) : (
                mustFix.map((item) => (
                  <DecisionCard
                    key={item.id}
                    item={item}
                    picked={pickedFix.includes(item.id)}
                    onToggle={() => toggleFix(item.id)}
                  />
                ))
              )}
            </div>
          </section>
        )}
        {showCheck && (
          <Fold
            testId="group-check"
            title="Recommended"
            hint="Optional changes that make items clearer. You can publish without these."
            count={toCheck.length}
            open={checkExpanded}
            onToggle={() => setCheckOpen((value) => !value)}
          >
            {toCheck.map((item) => (
              <DecisionCard key={item.id} item={item} />
            ))}
          </Fold>
        )}
        {showTips && (
          <Fold
            testId="group-tips"
            title="Tips (optional)"
            hint="Help your items get more orders"
            count={tips.length}
            open={tipsExpanded}
            onToggle={() => setTipsOpen((value) => !value)}
          >
            {tips.map((item) => (
              <TipCard key={item.id} item={item} />
            ))}
          </Fold>
        )}
        {showDone && (
          <Fold
            testId="group-done"
            title={`Done (${finished.length})`}
            count={finished.length}
            hideCount
            open={doneOpen}
            onToggle={() => setDoneOpen((value) => !value)}
          >
            {finished.length === 0 ? (
              <p className="text-[13px] text-[#5e6862]">Nothing resolved yet.</p>
            ) : (
              finished.map((line) => (
                <article key={line.id} data-testid={`done-${line.id}`} className="border-l-2 border-[#d7e7dc] py-1 pl-3">
                  <p className="text-[13px] leading-5 text-[#2f313f]">{line.label}</p>
                  <TextLink testId={`undo-${line.id}`} onClick={() => undoDone(line.id, dispatch)}>
                    Undo
                  </TextLink>
                </article>
              ))
            )}
          </Fold>
        )}
        {state.filter === "all" && showcase.length > 0 && (
          <section>
            <h4 className="border-b border-[#f3f4f3] bg-[#f7f8f7] px-5 py-1.5 text-[13px] font-semibold">
              On this menu
            </h4>
            {showcase.map((item) => (
              <ItemRow key={item.id} item={item} />
            ))}
          </section>
        )}
        {groups.length === 0 && attention.length === 0 && (
          <p className="px-5 py-8 text-sm text-[#5e6862]">Nothing in this filter.</p>
        )}
        {groups.map((group) => (
          <section key={group.category}>
            <h4 className="border-b border-[#f3f4f3] bg-[#f7f8f7] px-5 py-2 text-[13px] font-semibold">
              {group.category}{" "}
              <span className="font-medium text-[#7a827d]">({group.items.length})</span>
            </h4>
            {group.category === "Burgers" && state.addon === "added" && (
              <p className="border-b border-[#f2f3f2] bg-white px-5 py-1.5 text-[12px] text-[#1F7A4D]">
                Add-on on burgers: {state.addonLabel}
              </p>
            )}
            {group.items.map((item) => (
              <ItemRow key={item.id} item={item} />
            ))}
            {group.category === "Burgers" && state.combo === "created" && state.filter === "all" && (
              <ComboRow />
            )}
          </section>
        ))}
      </div>
      </div>
      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#eee] bg-white px-4 py-2.5">
        <p className="min-w-0 text-[12px] leading-4 text-[#5e6862]">
          {state.phase === "sent"
            ? `${reviews.length} ${reviews.length === 1 ? "item goes" : "items go"} to a quick review.`
            : summary.mustFix === 0
              ? "Ready to send."
              : "Fixes are still open."}
        </p>
        {state.phase === "sent" ? (
          <Btn
            data-testid="see-ops"
            onClick={() => {
              dispatch({ type: "ops-view", view: "merchants" });
              dispatch({ type: "tab", tab: "ops" });
            }}
          >
            See what Bolt ops sees
          </Btn>
        ) : (
          <div className="flex items-center gap-3">
            {summary.mustFix > 0 && (
              <span data-testid="left-to-fix" className="text-[12px] text-[#6a706c]">
                {summary.mustFix} left to fix
              </span>
            )}
            <Btn
              data-testid="send-for-review"
              data-guide="publish"
              className="h-10 px-4"
              disabled={summary.mustFix > 0}
              onClick={() => dispatch({ type: "send" })}
            >
              Send for review
            </Btn>
          </div>
        )}
      </div>
      {bulkOpen && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/80 px-6">
          <div className="w-full max-w-md rounded-2xl border border-[#e4e7e5] bg-white p-5 shadow-portal" data-testid="bulk-confirm">
            <p className="text-[16px] font-semibold">Approve these suggested fixes?</p>
            <ul className="mt-3 space-y-2 text-[13px] leading-5 text-[#2f313f]">
              {pickedItems.map((item) => (
                <li key={item.id}>
                  {displayName(item, state)}. {suggestionFor(item)}
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-center gap-3">
              <Btn data-testid="confirm-bulk" onClick={() => applyFixes(pickedFix)}>
                Approve
              </Btn>
              <TextLink onClick={() => setBulkOpen(false)}>Cancel</TextLink>
            </div>
          </div>
        </div>
      )}
      {state.phase === "sent" && !state.confirmDismissed && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/80 px-6">
          <div className="w-full max-w-md rounded-2xl border border-[#e4e7e5] bg-white p-5 shadow-portal">
            <p className="text-[17px] font-semibold leading-snug" data-testid="confirmation">
              {confirmationCopy(reviews.length)}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Btn
                data-testid="see-ops-modal"
                onClick={() => {
                  dispatch({ type: "ops-view", view: "merchants" });
                  dispatch({ type: "tab", tab: "ops" });
                }}
              >
                See what Bolt ops sees
              </Btn>
              <Btn tone="secondary" onClick={() => dispatch({ type: "dismiss-confirm" })}>
                Stay on this draft
              </Btn>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function FilterChip({
  children,
  active,
  onClick,
  testId,
}: {
  children: ReactNode;
  active: boolean;
  onClick: () => void;
  testId: string;
}) {
  return (
    <button
      type="button"
      data-testid={testId}
      onClick={onClick}
      className={`rounded-full px-3 py-1 text-[13px] font-semibold ${
        active ? "bg-[#2f313f] text-white" : "bg-white text-[#414a55] ring-1 ring-[#e6e8eb]"
      }`}
    >
      {children}
    </button>
  );
}

function Fold({
  title,
  hint,
  count,
  hideCount,
  open,
  onToggle,
  testId,
  children,
}: {
  title: string;
  hint?: string;
  count: number;
  hideCount?: boolean;
  open: boolean;
  onToggle: () => void;
  testId: string;
  children: ReactNode;
}) {
  return (
    <section className="mt-5">
      <button
        type="button"
        data-testid={testId}
        aria-expanded={open}
        onClick={onToggle}
        className="flex items-center gap-2 text-[13px] font-semibold text-[#2f313f]"
      >
        <span aria-hidden="true">{open ? "▾" : "▸"}</span>
        {title}
        {!hideCount && <span className="font-medium text-[#7a827d]">{count}</span>}
      </button>
      {hint && <p className="mt-0.5 pl-5 text-[12px] leading-4 text-[#6a706c]">{hint}</p>}
      {open && <div className="mt-2 space-y-3">{children}</div>}
    </section>
  );
}

function ComboRow() {
  const { state, dispatch } = useStore();
  const editable = canEdit(state);
  return (
    <article data-testid="row-combo" className="border-b border-[#f2f3f2] px-5 py-2.5">
      <div className="flex items-start gap-3">
        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#2A9B63]" />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-3">
            <h5 className="text-[14px] font-semibold">{state.comboName}</h5>
            <span className="text-[13px] font-medium tabular-nums">{money(state.comboCents)} EUR</span>
          </div>
          <p className="mt-1 text-[13px] text-[#1F7A4D]">
            Combo added.
            {editable && (
              <button
                type="button"
                className="ml-2 font-semibold underline"
                onClick={() => dispatch({ type: "reopen-suggestion", id: "combo" })}
              >
                Change
              </button>
            )}
          </p>
        </div>
      </div>
    </article>
  );
}

function ItemRow({ item }: { item: MenuItem }) {
  const { state, dispatch } = useStore();
  const tone = rowTone(item, state);
  const description = acceptedDescription(item.id, state);
  const photo = photoChoice(item.id, state);
  const editable = canEdit(state);

  return (
    <article id={`row-${item.id}`} data-testid={`row-${item.id}`} className="border-b border-[#f2f3f2] px-5 py-2.5">
      <div className="flex items-start gap-3">
        <Dot tone={tone} />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-3">
            <div className="flex min-w-0 flex-wrap items-center gap-1.5">
              <h5 className="text-[14px] font-semibold">{displayName(item, state)}</h5>
            </div>
            <span className="shrink-0 text-[13px] font-medium tabular-nums text-[#24302b]">
              {priceLabel(item, state)}
            </span>
          </div>
          {item.kind === "classic" && !state.classicAllergens && <AllergenConfirm id="classic" initial={CLASSIC_ALLERGENS} />}
          {item.kind === "classic" && state.classicAllergens && (
            <p className="mt-1 text-[12px] text-[#6a706c]">
              Allergens confirmed: {state.classicAllergens.map((id) => ALLERGEN_LABEL[id].toLowerCase()).join(", ") || "none"}
            </p>
          )}
          {description && <p className="mt-1 text-[12px] leading-4 text-[#414a55]">{description}</p>}
          {item.translationEn && (
            <p className="mt-0.5 text-[12px] leading-4 text-[#2f313f]">
              {item.translationEn}
              <span className="ml-2 text-[11px] text-[#6b7280]">Auto-translated by AI</span>
            </p>
          )}
          {(item.diet || item.availability) && (
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              {item.diet?.map((tag) => (
                <span key={tag} className="rounded-full border border-[#e6e8eb] px-1.5 py-px text-[10px] font-medium text-[#2f313f]">
                  {tag}
                </span>
              ))}
              {item.availability === "sold-out-today" && (
                <span className="text-[12px] font-medium text-[#2f313f]">Sold out today</span>
              )}
              {item.availability === "sold-out" && (
                <span className="text-[12px] font-medium text-[#6b7280]">Sold out indefinitely</span>
              )}
            </div>
          )}
          {photo === "added" && <p className="mt-1 text-[12px] text-[#1F7A4D]">Photo added.</p>}
          {photo === "kept" && <p className="mt-1 text-[12px] text-[#5e6862]">Placeholder kept.</p>}
          {item.id === "kook" && state.kookMoved && (
            <p className="mt-1 text-[13px] text-[#1F7A4D]">
              Moved from Bowls to Desserts.
              {editable && (
                <button
                  type="button"
                  className="ml-2 font-semibold underline"
                  onClick={() => dispatch({ type: "reopen-suggestion", id: "kook" })}
                >
                  Change
                </button>
              )}
            </p>
          )}
          <Issue item={item} />
          {editable && <ItemEditor item={item} />}
        </div>
      </div>
    </article>
  );
}

function Dot({ tone }: { tone: ReturnType<typeof rowTone> }) {
  const color =
    tone === "red"
      ? "bg-[#E5484D]"
      : tone === "yellow"
        ? "bg-[#E0A106]"
        : tone === "tip"
          ? "bg-[#8AA0B8]"
          : tone === "done"
            ? "bg-[#2A9B63]"
            : tone === "note"
              ? "bg-[#8AA0B8]"
              : "bg-[#d5dad6]";
  return <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${color}`} />;
}

function suggestionFor(item: MenuItem): string {
  if (item.kind === "cucumber") return "Suggested fix: 0,01 EUR/kg to 0,89 EUR per portion";
  if (item.kind === "latte") return "Suggested fix: 35,00 EUR to 3,50 EUR";
  if (item.kind === "caesar-dup") return "Suggested fix: two Caesar salad rows to one item";
  if (item.kind === "salmon") return "Suggested fix: availability to Few left today";
  return "";
}

function reasonFor(item: MenuItem): string {
  if (item.kind === "cucumber") return "Unit price looks wrong. Other sides on this menu are priced per portion.";
  if (item.kind === "latte") {
    return "Price is 8x higher than similar drinks (Cappuccino 3,40 EUR, Flat white 3,70 EUR, Espresso 2,40 EUR).";
  }
  if (item.kind === "caesar-dup") return "Caesar salad is listed twice, with the same name and price.";
  if (item.kind === "satay") return "The description says peanut sauce, so peanuts and soy were suggested.";
  if (item.kind === "burger") return "No allergens listed. Classic burger lists gluten, milk, egg, and mustard.";
  if (item.kind === "salmon") return "A note on the menu says lõhe, täna vähe. Confidence is low, so a person checks it.";
  return "";
}

function AllergenConfirm({ id, initial }: { id: "satay" | "meal" | "classic"; initial: string[] }) {
  const { dispatch } = useStore();
  const [picked, setPicked] = useState(initial);
  return (
    <div className="mt-2" data-testid={`allergens-${id}`}>
      <p className="text-[13px] leading-5 text-[#3c4741]">We never fill allergens automatically. Please confirm them.</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {ALLERGENS.map((allergen) => {
          const on = picked.includes(allergen);
          return (
            <button
              key={allergen}
              type="button"
              aria-pressed={on}
              onClick={() =>
                setPicked((current) =>
                  current.includes(allergen) ? current.filter((item) => item !== allergen) : [...current, allergen],
                )
              }
              className={`rounded-full px-2 py-0.5 text-[12px] font-semibold ${
                on ? "bg-[#e7f6ee] text-[#18784c]" : "border border-[#d8dbe0] text-[#5e6862]"
              }`}
            >
              {ALLERGEN_LABEL[allergen]}
            </button>
          );
        })}
      </div>
      <div className="mt-2">
        <Mini testId={`confirm-${id}`} onClick={() => dispatch({ type: "confirm-allergens", id, allergens: picked })}>
          Confirm
        </Mini>
      </div>
    </div>
  );
}

function Suggest({
  text,
  action,
  applyTest,
  skipTest,
  onApply,
  onSkip,
}: {
  text: string;
  action: string;
  applyTest: string;
  skipTest: string;
  onApply: () => void;
  onSkip: () => void;
}) {
  return (
    <div className="mt-2">
      <p className="text-[13px] leading-5 text-[#3c4741]">{text}</p>
      <div className="mt-2 flex items-center gap-3">
        <Mini testId={applyTest} onClick={onApply}>
          {action}
        </Mini>
        <TextLink testId={skipTest} onClick={onSkip}>
          Skip
        </TextLink>
      </div>
    </div>
  );
}

function Mini({
  children,
  onClick,
  testId,
  tone = "quiet",
}: {
  children: ReactNode;
  onClick: () => void;
  testId?: string;
  tone?: "quiet" | "line";
}) {
  const color = tone === "line" ? "border-[#b7d7c6] text-[#18784c]" : "border-[#d8dbe0] text-[#2f313f]";
  return (
    <button
      type="button"
      data-testid={testId}
      onClick={onClick}
      className={`inline-flex h-7 items-center rounded-full border bg-white px-2.5 text-[12px] font-semibold ${color}`}
    >
      {children}
    </button>
  );
}

function ItemEditor({ item, open, onClose }: { item: MenuItem; open?: boolean; onClose?: () => void }) {
  const { state, dispatch } = useStore();
  const [local, setLocal] = useState(false);
  const shown = open ?? local;
  const setShown = (value: boolean) => {
    if (onClose && !value) onClose();
    else setLocal(value);
  };
  const currentName = displayName(item, state);
  const cents = state.itemEdits[item.id]?.cents ?? item.cents;
  const [name, setName] = useState(currentName);
  const [price, setPrice] = useState((cents / 100).toFixed(2).replace(".", ","));
  if (!canEdit(state)) return null;
  if (!shown) {
    if (open !== undefined) return null;
    return (
      <div className="mt-2">
        <TextLink testId={`edit-item-${item.id}`} onClick={() => setShown(true)}>
          Edit
        </TextLink>
      </div>
    );
  }
  return (
    <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_120px_auto] sm:items-end">
      <label className="text-[12px] text-[#5e6862]">
        Name
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="mt-1 h-8 w-full rounded-lg border border-[#e1e4e2] px-2 text-[13px] text-[#2f313f] outline-none focus:border-[#2A9B63]"
        />
      </label>
      <label className="text-[12px] text-[#5e6862]">
        Price, EUR
        <input
          value={price}
          onChange={(event) => setPrice(event.target.value)}
          className="mt-1 h-8 w-full rounded-lg border border-[#e1e4e2] px-2 text-[13px] text-[#2f313f] outline-none focus:border-[#2A9B63]"
        />
      </label>
      <div className="flex items-center gap-3">
        <Mini
          testId={`save-item-${item.id}`}
          onClick={() => {
            const parsed = Number(price.replace(",", "."));
            if (!Number.isFinite(parsed)) return;
            dispatch({
              type: "save-item",
              id: item.id,
              name: name.trim() || item.name,
              cents: Math.round(parsed * 100),
            });
            setShown(false);
          }}
        >
          Save
        </Mini>
        <TextLink onClick={() => setShown(false)}>Discard</TextLink>
      </div>
    </div>
  );
}

function Issue({ item }: { item: MenuItem }) {
  const { state, dispatch } = useStore();
  const editable = canEdit(state);

  if (item.kind === "cucumber") {
    if (!state.cucumber) return null;
    return (
      <Done onChange={() => dispatch({ type: "reopen", id: "cucumber" })} editable={editable}>
        {state.cucumber === "fixed"
          ? "Updated to 0,89 EUR per portion."
          : state.cucumber === "edited"
            ? "Price updated."
            : "Kept at 0,01 EUR/kg. This row goes to review."}
      </Done>
    );
  }

  if (item.kind === "latte") {
    if (!state.latte) return null;
    return (
      <Done onChange={() => dispatch({ type: "reopen", id: "latte" })} editable={editable}>
        {state.latte === "fixed"
          ? "Updated to 3,50 EUR."
          : state.latte === "edited"
            ? "Price updated."
            : "Kept at 35,00 EUR. This row goes to review."}
      </Done>
    );
  }

  if (item.kind === "caesar-dup" && !state.caesar) return null;

  if (item.kind === "caesar" && state.caesar) {
    return (
      <Done onChange={() => dispatch({ type: "reopen", id: "caesar" })} editable={editable}>
        {state.caesar === "merged" ? "Merged into one item." : "Kept both rows. This goes to review."}
      </Done>
    );
  }

  if (item.kind === "satay" && state.satay) {
    const removedPeanut = !state.satay.allergens.includes("peanuts");
    const names = state.satay.allergens.map((id) => ALLERGEN_LABEL[id].toLowerCase()).join(", ");
    return (
      <Done onChange={() => dispatch({ type: "reopen", id: "satay" })} editable={editable}>
        {removedPeanut
          ? "Peanuts removed. A person still reviews allergen changes."
          : `Allergens set: ${names || "none"}. A person still reviews allergen changes.`}
      </Done>
    );
  }

  if (item.kind === "burger" && state.burger) {
    return (
      <Done onChange={() => dispatch({ type: "reopen", id: "burger" })} editable={editable}>
        Copied gluten, milk, egg, mustard. A person still reviews allergen changes.
      </Done>
    );
  }

  if (item.kind === "salmon" && state.salmon) {
    return (
      <Done onChange={() => dispatch({ type: "reopen", id: "salmon" })} editable={editable}>
        {state.salmon === "few" ? "Marked Few left today." : "Kept the current availability."}
      </Done>
    );
  }

  return null;
}

function FixActions({
  item,
  approveTest,
  keepTest,
  onApprove,
  onKeep,
}: {
  item: MenuItem;
  approveTest: string;
  keepTest?: string;
  onApprove: () => void;
  onKeep?: () => void;
}) {
  const [editing, setEditing] = useState(false);
  return (
    <div className="mt-2">
      <p className="text-[13px] leading-5 text-[#3c4741]">{reasonFor(item)}</p>
      <p className="mt-1 text-[13px] leading-5 text-[#2f313f]">{suggestionFor(item)}</p>
      {!editing && (
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <Mini tone="line" testId={approveTest} onClick={onApprove}>
            Approve
          </Mini>
          <Mini testId={`edit-${item.id}`} onClick={() => setEditing(true)}>
            Edit
          </Mini>
          {onKeep && keepTest && (
            <TextLink testId={keepTest} onClick={onKeep}>
              Keep as is
            </TextLink>
          )}
        </div>
      )}
      {editing && <ItemEditor item={item} open onClose={() => setEditing(false)} />}
    </div>
  );
}

function TextLink({
  children,
  onClick,
  testId,
}: {
  children: ReactNode;
  onClick: () => void;
  testId?: string;
}) {
  return (
    <button type="button" data-testid={testId} onClick={onClick} className="text-[12px] font-semibold text-[#5e6862] underline">
      {children}
    </button>
  );
}

function DecisionCard({
  item,
  picked,
  onToggle,
}: {
  item: MenuItem;
  picked?: boolean;
  onToggle?: () => void;
}) {
  const { state, dispatch } = useStore();
  const tone = rowTone(item, state);
  const open = tone === "red" || tone === "yellow" || tone === "note";
  const bar = tone === "red" ? "border-[#e7a0a6]" : tone === "yellow" || tone === "note" ? "border-[#e4c56a]" : "border-[#d7e7dc]";
  return (
    <article id={`row-${item.id}`} data-testid={`row-${item.id}`} className={`border-l-2 ${bar} py-1 pl-3`}>
      <div className="flex items-start gap-2">
        {onToggle && open && (
          <input
            type="checkbox"
            className="mt-1"
            data-testid={`pick-${item.id}`}
            checked={Boolean(picked)}
            onChange={onToggle}
            aria-label={`Select ${displayName(item, state)}`}
          />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-3">
            <h5 className="text-[14px] font-semibold">{displayName(item, state)}</h5>
            <span className="shrink-0 text-[13px] tabular-nums">{priceLabel(item, state)}</span>
          </div>
          {open && item.kind === "cucumber" && (
            <div data-testid="issue-cucumber">
              <FixActions
                item={item}
                approveTest="fix-cucumber"
                keepTest="keep-cucumber"
                onApprove={() => dispatch({ type: "fix-cucumber" })}
                onKeep={() => dispatch({ type: "keep-cucumber" })}
              />
            </div>
          )}
          {open && item.kind === "latte" && (
            <div data-testid="issue-latte">
              <FixActions
                item={item}
                approveTest="fix-latte"
                keepTest="keep-latte"
                onApprove={() => dispatch({ type: "fix-latte" })}
                onKeep={() => dispatch({ type: "keep-latte" })}
              />
            </div>
          )}
          {open && item.kind === "caesar-dup" && (
            <div data-testid="issue-caesar">
              <FixActions
                item={item}
                approveTest="merge-caesar"
                keepTest="keep-caesar"
                onApprove={() => dispatch({ type: "merge-caesar" })}
                onKeep={() => dispatch({ type: "keep-caesar" })}
              />
            </div>
          )}
          {open && item.kind === "satay" && (
            <div data-testid="issue-satay">
              <p className="mt-2 text-[13px] leading-5 text-[#3c4741]">{reasonFor(item)}</p>
              <AllergenConfirm id="satay" initial={[...SATAY_ALLERGENS]} />
            </div>
          )}
          {open && item.kind === "burger" && (
            <div data-testid="issue-burger">
              <p className="mt-2 text-[13px] leading-5 text-[#3c4741]">{reasonFor(item)}</p>
              <AllergenConfirm id="meal" initial={[...CLASSIC_ALLERGENS]} />
            </div>
          )}
          {open && item.kind === "salmon" && (
            <div data-testid="issue-salmon">
              <Suggest
                text="A note says the salmon is short today. Mark Few left today?"
                action="Mark"
                applyTest="accept-salmon"
                skipTest="keep-salmon"
                onApply={() => dispatch({ type: "set-salmon", choice: "few" })}
                onSkip={() => dispatch({ type: "set-salmon", choice: "kept" })}
              />
            </div>
          )}
          {open && item.id === "fish" && (
            <Suggest
              text="Name is vague. Rename 'Fish of the day' to 'Grilled salmon'?"
              action="Rename"
              applyTest="rename-fish"
              skipTest="skip-fish"
              onApply={() =>
                dispatch({ type: "set-recommendation", id: "fish", choice: "applied", name: "Grilled salmon", cents: item.cents })
              }
              onSkip={() => dispatch({ type: "set-recommendation", id: "fish", choice: "skipped" })}
            />
          )}
          {open && item.id === "pasta" && (
            <Suggest
              text="Ingredients look incomplete. Add parmesan and herbs?"
              action="Add"
              applyTest="add-pasta"
              skipTest="skip-pasta"
              onApply={() => dispatch({ type: "set-recommendation", id: "pasta", choice: "applied" })}
              onSkip={() => dispatch({ type: "set-recommendation", id: "pasta", choice: "skipped" })}
            />
          )}
          {!open && <Issue item={item} />}
        </div>
      </div>
    </article>
  );
}

function TipCard({ item }: { item: MenuItem }) {
  const { state, dispatch } = useStore();
  const [panel, setPanel] = useState<null | "photo" | "desc">(null);
  const photo = PHOTO_SUGGESTIONS.find((entry) => entry.itemId === item.id);
  const description = DESCRIPTION_SUGGESTIONS.find((entry) => entry.itemId === item.id);
  const photoKey = photo?.id ?? item.id;
  const draft = description ? state.descText[description.id] || description.text : `${item.name}. A short note for the menu.`;
  const ghost = "inline-flex h-7 items-center rounded-full border border-[#d8dbe0] bg-white px-2.5 text-[12px] font-semibold text-[#2f313f]";

  function toggle(next: "photo" | "desc") {
    setPanel((current) => (current === next ? null : next));
    if (next === "desc" && description && !(state.descText[description.id] ?? "").trim()) {
      dispatch({ type: "set-desc-text", id: description.id, text: description.text });
    }
  }

  return (
    <article data-testid={`tip-${item.id}`} className="border-l-2 border-[#c5d0dc] py-1 pl-3">
      <div className="flex items-baseline justify-between gap-3">
        <h5 className="text-[14px] font-semibold">{displayName(item, state)}</h5>
        <span className="shrink-0 text-[13px] tabular-nums">{priceLabel(item, state)}</span>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {item.tip === "photo" && (
          <button type="button" data-testid={`add-photo-${item.id}`} className={ghost} aria-expanded={panel === "photo"} onClick={() => toggle("photo")}>
            Add photo
          </button>
        )}
        {item.tip === "description" && description && (
          <button type="button" data-testid={`write-desc-${item.id}`} className={ghost} aria-expanded={panel === "desc"} onClick={() => toggle("desc")}>
            Write description
          </button>
        )}
      </div>
      {panel === "photo" && (
        <div className="mt-2 rounded-xl border border-[#e6e8eb] bg-white p-3" data-testid={`photo-picker-${item.id}`}>
          <p className="text-[12px] text-[#5e6862]">Choose a photo</p>
          <div className="mt-2 flex gap-2">
            {["Plate", "Close-up"].map((label) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  dispatch({ type: "add-photo", id: photoKey });
                  setPanel(null);
                }}
                className="h-16 w-24 rounded-lg border border-[#e6e8eb] bg-[#f7f8f7] text-[12px] font-semibold text-[#2f313f]"
              >
                {label}
              </button>
            ))}
          </div>
          <div className="mt-2">
            <TextLink onClick={() => setPanel(null)}>Discard</TextLink>
          </div>
        </div>
      )}
      {panel === "desc" && description && (
        <div className="mt-2">
          <label className="text-[12px] text-[#5e6862]" htmlFor={`desc-${item.id}`}>
            Suggested, edit before saving
          </label>
          <textarea
            id={`desc-${item.id}`}
            data-testid={`desc-draft-${item.id}`}
            value={state.descText[description.id] ?? draft}
            onChange={(event) => dispatch({ type: "set-desc-text", id: description.id, text: event.target.value })}
            rows={3}
            className="mt-1 w-full rounded-lg border border-[#e1e4e2] px-2.5 py-2 text-[13px] outline-none focus:border-[#2A9B63]"
          />
          <div className="mt-2 flex items-center gap-3">
            <Mini
              testId={`save-desc-${item.id}`}
              onClick={() => {
                dispatch({ type: "accept-desc", id: description.id });
                setPanel(null);
              }}
            >
              Save
            </Mini>
            <TextLink onClick={() => setPanel(null)}>Discard</TextLink>
          </div>
        </div>
      )}
    </article>
  );
}

function GuideMark() {
  const { state, dispatch } = useStore();
  const step = state.guideStep;
  const anchor = step === 1 ? "import" : step === 2 ? "blocking" : step === 3 ? "publish" : "";
  const [pos, setPos] = useState<{ top: number; left: number; dotTop: number; dotLeft: number } | null>(null);
  const [hint, setHint] = useState("");

  useEffect(() => {
    setHint("");
  }, [step]);

  useLayoutEffect(() => {
    if (!anchor || state.tab !== "merchant") return;
    let frames = 0;
    let raf = 0;
    const place = () => {
      const el = document.querySelector(`[data-guide="${anchor}"]`);
      if (!(el instanceof HTMLElement)) {
        setPos(null);
        return;
      }
      const rect = el.getBoundingClientRect();
      if (rect.width < 4 || rect.height < 4) {
        setPos(null);
        return;
      }
      const tip = document.querySelector("[data-testid=guide-mark]");
      const tipW = tip instanceof HTMLElement ? tip.offsetWidth : 280;
      const tipH = tip instanceof HTMLElement ? tip.offsetHeight : 120;
      const gap = 10;
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      const below = spaceBelow >= tipH + gap || spaceBelow >= spaceAbove;
      let top = below ? rect.bottom + gap : rect.top - tipH - gap;
      top = Math.max(8, Math.min(top, window.innerHeight - tipH - 8));
      let left = rect.left;
      left = Math.max(8, Math.min(left, window.innerWidth - tipW - 8));
      const dotTop = Math.max(8, Math.min(rect.top + Math.min(18, rect.height / 2), window.innerHeight - 16));
      const dotLeft = Math.max(8, Math.min(rect.left + 16, rect.right - 16, window.innerWidth - 16));
      setPos({ top, left, dotTop, dotLeft });
    };
    const tick = () => {
      place();
      frames += 1;
      if (frames < 12) raf = requestAnimationFrame(tick);
    };
    const el = document.querySelector(`[data-guide="${anchor}"]`);
    if (el instanceof HTMLElement) {
      const rect = el.getBoundingClientRect();
      const hidden = rect.bottom < 80 || rect.top > window.innerHeight - 80 || rect.width < 4;
      if (hidden) el.scrollIntoView({ block: "center", inline: "nearest" });
    }
    tick();
    const later = window.setTimeout(place, 250);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(later);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [anchor, state.tab, state.phase, state.filter, step]);

  if (!step || state.tab !== "merchant" || !pos) return null;
  const copy =
    step === 1
      ? "Imagine you're adding your menu. Use a link, a photo, or a file."
      : step === 2
        ? "Fix these before the menu can go live."
        : "Send for review when you are ready.";
  return (
    <>
      <span
        className="pulse-dot pointer-events-none fixed z-40 h-2.5 w-2.5 rounded-full bg-[#2b8659]"
        style={{ top: pos.dotTop, left: pos.dotLeft }}
      />
      <div
        data-testid="guide-mark"
        className="fixed z-40 w-[280px] rounded-2xl border border-[#d7efe3] bg-white p-3 shadow-portal"
        style={{ top: pos.top, left: pos.left }}
      >
        <p className="text-[12px] font-semibold text-[#18784c]">{step} of 3</p>
        <p className="mt-1 text-[13px] leading-5 text-[#2f313f]">{copy}</p>
        {hint && <p className="mt-1 text-[12px] leading-4 text-[#6a706c]">{hint}</p>}
        <div className="mt-2 flex items-center gap-3">
          <Btn
            data-testid="guide-next"
            className="h-7 px-3 text-[12px]"
            onClick={() => {
              if (step === 1 && !document.querySelector("[data-guide=blocking]")) {
                setHint("Read a menu to continue.");
                return;
              }
              setHint("");
              dispatch({ type: "guide-next" });
            }}
          >
            {step === 3 ? "Done" : "Next"}
          </Btn>
          <button
            type="button"
            data-testid="guide-skip"
            onClick={() => dispatch({ type: "guide-skip" })}
            className="text-[13px] font-semibold text-[#5e6862]"
          >
            Skip
          </button>
        </div>
      </div>
    </>
  );
}

function Done({
  children,
  onChange,
  editable,
}: {
  children: ReactNode;
  onChange: () => void;
  editable: boolean;
}) {
  return (
    <p className="mt-1.5 text-[13px] text-[#1F7A4D]">
      {children}
      {editable && (
        <button type="button" onClick={onChange} className="ml-2 font-semibold text-[#1F7A4D] underline">
          Change
        </button>
      )}
    </p>
  );
}
