import { useState } from "react";
import { queueMerchants } from "../data";
import {
  displayedFlags,
  filterMerchants,
  gmvHint,
  groupInt,
  isPastTarget,
  opsHeader,
  opsStatus,
  otherRatings,
  priorityHint,
  queueFlagItems,
  rankLines,
  reviewItems,
  waitLabel,
  type QueueFlag,
} from "../logic";
import { useStore } from "../store";
import type { MerchantFilter, MerchantSort } from "../types";
import { CompareStrip, NewTag } from "./Compare";
import { Btn, InfoTip, Portal, Routing } from "./ui";

const FILTERS: { id: MerchantFilter; label: string }[] = [
  { id: "waiting", label: "Over 24h" },
  { id: "hold", label: "Waiting on merchant" },
  { id: "chain", label: "Chain" },
  { id: "apps", label: "On other apps" },
  { id: "new", label: "New to delivery" },
  { id: "rating", label: "Rating 4.5+" },
];

const SORTS: { id: MerchantSort; label: string }[] = [
  { id: "priority", label: "Priority" },
  { id: "waiting", label: "Waiting time" },
  { id: "gmv", label: "Est. GMV" },
];

export function OpsScreen() {
  const { state, dispatch } = useStore();
  const merchant = queueMerchants(true).find((item) => item.id === state.opsMerchant);
  return (
    <div className="flex flex-col gap-2">
    <CompareStrip tab="ops" />
    <Portal variant="ops">
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="border-b border-[#eee] px-4 py-3">
          {(state.opsView === "items" || state.opsView === "other") && (
            <button
              type="button"
              data-testid="back-to-merchants"
              onClick={() => dispatch({ type: "ops-view", view: "merchants" })}
              className="mb-1 text-[12px] font-semibold text-[#1F7A4D]"
            >
              Back to waiting list
            </button>
          )}
          <p className="text-[12px] font-medium text-[#7a827d]">
            {state.opsView === "merchants" ? "Catalog review" : "Review"}
          </p>
          <OpsTitle />
          {state.opsView === "other" && merchant && (
            <p className="text-[12px] text-[#6a706c]">{merchant.presence}</p>
          )}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3" data-testid="ops-scroll">
          {state.opsView === "rules" && <Rules />}
          {state.opsView === "merchants" && <MerchantQueue />}
          {state.opsView === "items" && <FlagReview merchantId="luni" />}
          {state.opsView === "other" && state.opsMerchant && <FlagReview merchantId={state.opsMerchant} />}
        </div>
      </div>
    </Portal>
    </div>
  );
}

function OpsTitle() {
  const { state } = useStore();
  if (state.opsView === "rules") {
    return <h2 className="mt-0.5 text-[16px] font-semibold">Routing rules</h2>;
  }
  if (state.opsView === "merchants") {
    return (
      <h2 className="mt-0.5 flex items-center gap-2 text-[16px] font-semibold" data-testid="ops-header">
        Waiting to go live
        <NewTag />
      </h2>
    );
  }
  if (state.opsView === "other") {
    const merchant = queueMerchants(true).find((item) => item.id === state.opsMerchant);
    return <h2 className="mt-0.5 text-[16px] font-semibold">{merchant?.name ?? "Merchant"}</h2>;
  }
  if (state.phase === "sent") {
    return (
      <h2 className="mt-0.5 text-[16px] font-semibold leading-snug" data-testid="ops-header">
        {opsHeader(reviewItems(state).length)}
      </h2>
    );
  }
  return <h2 className="mt-0.5 text-[16px] font-semibold">Queue</h2>;
}

function FlagReview({ merchantId }: { merchantId: string }) {
  const { state, dispatch } = useStore();
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [sendBack, setSendBack] = useState(false);
  const [note, setNote] = useState("");
  const merchant = queueMerchants(true).find((item) => item.id === merchantId) ?? null;
  const flags = merchant ? queueFlagItems(merchant, state) : [];
  const live = merchantId === "luni" && state.phase === "sent";
  const [picked, setPicked] = useState<string[]>(() => flags.map((flag) => flag.id));
  if (!merchant) return null;

  function statusOf(flag: QueueFlag) {
    if (live) return opsStatus(state, flag.id).status === "pending" ? undefined : opsStatus(state, flag.id).status;
    return state.flagStatus[flag.id];
  }

  const pickedPending = flags.filter((flag) => picked.includes(flag.id) && !statusOf(flag));

  function openSendBack() {
    setNote("");
    setSendBack(true);
  }

  return (
    <div data-testid="flag-review">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[13px] text-[#5e6862]" data-testid="flag-count">
          {flags.length} flagged {flags.length === 1 ? "item" : "items"}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Btn
            tone="secondary"
            data-testid="send-back-merchant"
            className="h-8 px-3 text-[12px]"
            onClick={openSendBack}
          >
            Send back to merchant
          </Btn>
          <Btn
            data-testid="approve-all-flags"
            className="h-8 px-3 text-[12px]"
            onClick={() =>
              dispatch({
                type: "finish-merchant-review",
                merchantId,
                name: merchant.name,
                flagIds: flags.map((flag) => flag.id),
                live,
              })
            }
          >
            Approve all suggested fixes ({pickedPending.length})
          </Btn>
        </div>
      </div>
      <div className="mt-3 space-y-3">
        {flags.map((flag) => {
          const status = statusOf(flag);
          const note = live ? opsStatus(state, flag.id).note : state.flagNote[flag.id];
          return (
            <article key={flag.id} data-testid={`flag-${flag.id}`} className="rounded-xl border border-[#e6e8eb] bg-white px-3 py-3">
              <div className="flex items-start gap-2">
                <input
                  type="checkbox"
                  className="mt-1"
                  data-testid={`pick-flag-${flag.id}`}
                  checked={picked.includes(flag.id)}
                  disabled={Boolean(status)}
                  onChange={() =>
                    setPicked((current) =>
                      current.includes(flag.id) ? current.filter((id) => id !== flag.id) : [...current, flag.id],
                    )
                  }
                  aria-label={`Select ${flag.name}`}
                />
                <h3 className="text-[14px] font-semibold">{flag.name}</h3>
              </div>
              <p className="mt-2 text-[13px] leading-5">
                <span className="text-[#7a827d]">Issue. </span>
                {flag.issue}
              </p>
              <p className="mt-1 text-[13px] leading-5">
                <span className="text-[#7a827d]">Suggested fix. </span>
                {note && status === "edited" ? note : flag.fix}
              </p>
              {status === "approved" && <p className="mt-2 text-[13px] font-semibold text-[#1F7A4D]">Approved</p>}
              {status === "sent-back" && <p className="mt-2 text-[13px] text-[#8A6114]">Sent back. {note}</p>}
              {status === "rejected" && <p className="mt-2 text-[13px] text-[#8A6114]">Rejected</p>}
              {status === "edited" && <p className="mt-2 text-[13px] font-semibold text-[#1F7A4D]">Edit saved</p>}
              {!status && editing !== flag.id && (
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <Btn
                    tone="secondary"
                    data-testid={`approve-${flag.id}`}
                    className="h-7 px-2.5 text-[12px]"
                    onClick={() => {
                      if (live) dispatch({ type: "approve", id: flag.id });
                      else dispatch({ type: "set-flag", id: flag.id, status: "approved" });
                    }}
                  >
                    Approve
                  </Btn>
                  <TextAction
                    onClick={() => {
                      setEditing(flag.id);
                      setDraft(flag.fix);
                    }}
                  >
                    Edit
                  </TextAction>
                  <TextAction testId={`send-back-${flag.id}`} onClick={openSendBack}>
                    Send back
                  </TextAction>
                  <TextAction
                    testId={`reject-${flag.id}`}
                    onClick={() => {
                      if (live) {
                        dispatch({ type: "open-send-back", id: flag.id });
                        dispatch({ type: "set-note", note: "Please correct this before it goes live." });
                        dispatch({ type: "confirm-send-back" });
                      } else {
                        dispatch({ type: "set-flag", id: flag.id, status: "rejected" });
                      }
                    }}
                  >
                    Reject
                  </TextAction>
                </div>
              )}
              {editing === flag.id && (
                <div className="mt-3">
                  <label className="text-[12px] text-[#5e6862]" htmlFor={`edit-${flag.id}`}>
                    Suggested fix
                  </label>
                  <textarea
                    id={`edit-${flag.id}`}
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    rows={3}
                    className="mt-1 w-full rounded-lg border border-[#e1e4e2] px-2.5 py-2 text-[13px] outline-none focus:border-[#2A9B63]"
                  />
                  <div className="mt-2 flex items-center gap-3">
                    <Btn
                      onClick={() => {
                        const note = draft.trim() || flag.fix;
                        if (live) {
                          dispatch({ type: "open-send-back", id: flag.id });
                          dispatch({ type: "set-note", note });
                          dispatch({ type: "confirm-send-back" });
                        } else {
                          dispatch({ type: "set-flag", id: flag.id, status: "edited", note });
                        }
                        setEditing(null);
                      }}
                    >
                      Save
                    </Btn>
                    <TextAction onClick={() => setEditing(null)}>Discard</TextAction>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
      {sendBack && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2f313f]/30 px-4">
          <div data-testid="send-back-dialog" className="w-full max-w-md rounded-2xl bg-white p-4 shadow-xl">
            <p className="text-[15px] font-semibold">Send back to {merchant.name}</p>
            <label className="mt-3 block text-[13px] text-[#2f313f]" htmlFor="send-back-note">
              What should the merchant change?
            </label>
            <textarea
              id="send-back-note"
              data-testid="send-back-note"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={3}
              className="mt-1 w-full rounded-lg border border-[#e1e4e2] px-2.5 py-2 text-[13px] outline-none focus:border-[#2A9B63]"
            />
            <div className="mt-3 flex items-center gap-3">
              <Btn
                data-testid="send-back-confirm"
                disabled={!note.trim()}
                onClick={() =>
                  dispatch({
                    type: "send-back-merchant",
                    merchantId,
                    name: merchant.name,
                    note: note.trim(),
                  })
                }
              >
                Send
              </Btn>
              <TextAction
                onClick={() => {
                  setSendBack(false);
                  setNote("");
                }}
              >
                Cancel
              </TextAction>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TextAction({
  children,
  onClick,
  testId,
}: {
  children: string;
  onClick: () => void;
  testId?: string;
}) {
  return (
    <button type="button" data-testid={testId} onClick={onClick} className="text-[13px] font-semibold text-[#5e6862] underline">
      {children}
    </button>
  );
}

function VisionStrip() {
  const steps = [
    { label: "Today", text: "People review every new menu.", current: true },
    {
      label: "Next",
      text: "An agent approves menus that pass every check. People review only flagged cases.",
      current: false,
    },
    {
      label: "Later",
      text: "An agent approves most menus. People handle allergens and edge cases.",
      current: false,
    },
  ];
  return (
    <div data-testid="ops-vision" className="mb-3 rounded-xl border border-[#e6e8eb] bg-white p-3">
      <div className="grid gap-2 md:grid-cols-3">
        {steps.map((step) => (
          <div
            key={step.label}
            className={`rounded-lg px-2.5 py-2 ${step.current ? "bg-[#e7f6ee] ring-1 ring-[#b7e0cb]" : "bg-[#f7f8f7]"}`}
          >
            <p className={`text-[11px] font-semibold uppercase tracking-wide ${step.current ? "text-[#18784c]" : "text-[#7a827d]"}`}>
              {step.label}
            </p>
            <p className="mt-0.5 text-[12px] leading-4 text-[#2f313f]">{step.text}</p>
          </div>
        ))}
      </div>
      <p className="mt-2 text-[12px] text-[#5e6862]" data-testid="agent-meter">
        Approved by agent: 0% today, aiming for 70% (illustrative)
      </p>
    </div>
  );
}

function MerchantQueue() {
  const { state, dispatch } = useStore();
  const [picked, setPicked] = useState<string[]>([]);
  const [confirm, setConfirm] = useState(false);
  const pool = queueMerchants(true).filter((row) => !state.approvedMerchants.includes(row.id));
  const showingHolds = state.merchantFilters.includes("hold");
  const base = pool.filter((row) => (showingHolds ? Boolean(state.merchantHolds[row.id]) : !state.merchantHolds[row.id]));
  const rows = filterMerchants(
    base,
    state.merchantFilters.filter((filter) => filter !== "hold"),
    state.merchantSort,
  );
  const heldRows = pool.filter((row) => state.merchantHolds[row.id]);
  const activeCount = pool.filter((row) => !state.merchantHolds[row.id]).length;
  const selected = rows.filter((row) => picked.includes(row.id) && !state.merchantHolds[row.id]);
  return (
    <div data-testid="merchant-queue">
      <VisionStrip />
      <p className="text-[13px] leading-5 text-[#2f313f]" data-testid="queue-count">
        {activeCount} merchants waiting to go live, highest priority first. Goal: reviewed within 24 hours.
      </p>
      {state.merchantFilters.length > 0 && (
        <p className="mt-1 text-[12px] text-[#5e6862]" data-testid="queue-filter-count">
          Showing {rows.length} of {showingHolds ? heldRows.length : activeCount} listed rows.
        </p>
      )}
      <button
        type="button"
        data-testid="score-note-toggle"
        aria-expanded={state.scoreNoteOpen}
        onClick={() => dispatch({ type: "toggle-score-note" })}
        className="mt-2 flex items-center gap-2 text-[13px] font-semibold text-[#1F7A4D]"
      >
        How the priority score works (concept)
        <span aria-hidden="true">{state.scoreNoteOpen ? "▴" : "▾"}</span>
      </button>
      {state.scoreNoteOpen && (
        <p
          data-testid="score-note"
          className="mt-2 rounded-xl bg-[#f4f7f5] px-3 py-2 text-[13px] leading-5 text-[#24302b]"
        >
          The score is a weighted mix of expected GMV, waiting time against a 24 h target, a
          coverage gap in the area, and quality signals such as rating and flags. Merchants waiting
          past the target get a boost, so a small place can still move up the queue. The weights
          are illustrative.
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {FILTERS.map((filter) => {
          const on = state.merchantFilters.includes(filter.id);
          return (
            <button
              key={filter.id}
              type="button"
              data-testid={`filter-${filter.id}`}
              aria-pressed={on}
              onClick={() => dispatch({ type: "toggle-merchant-filter", filter: filter.id })}
              className={`rounded-full px-2.5 py-1 text-[12px] font-semibold ${
                on ? "bg-[#E6F6EE] text-[#1B6B42] ring-2 ring-[#2A9B63] ring-offset-1" : "bg-[#f3f4f3] text-[#3c4741]"
              }`}
            >
              {filter.label}
            </button>
          );
        })}
      </div>
      <div className="mt-2 inline-flex rounded-full bg-[#f3f4f3] p-0.5" role="group" aria-label="Sort merchants">
        {SORTS.map((sort) => {
          const on = state.merchantSort === sort.id;
          return (
            <button
              key={sort.id}
              type="button"
              data-testid={`sort-${sort.id}`}
              aria-pressed={on}
              onClick={() => dispatch({ type: "merchant-sort", sort: sort.id })}
              className={`rounded-full px-2.5 py-1 text-[12px] font-semibold ${
                on ? "bg-white text-[#191f1c] shadow-sm" : "text-[#5e6662]"
              }`}
            >
              {sort.label}
            </button>
          );
        })}
      </div>
      {selected.length > 0 && (
        <div className="mt-3">
          <Btn data-testid="approve-selected" className="h-8 px-3 text-[12px]" onClick={() => setConfirm(true)}>
            Approve selected ({selected.length})
          </Btn>
        </div>
      )}
      {confirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#191f1c]/30 px-6">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-portal" data-testid="approve-merchants-confirm">
            <p className="text-[16px] font-semibold">Approve {selected.length} selected merchants?</p>
            <ul className="mt-3 space-y-1 text-[13px] leading-5">
              {selected.map((row) => (
                <li key={row.id}>{row.name}</li>
              ))}
            </ul>
            <p className="mt-2 text-[12px] text-[#6a706c]">This marks their suggested fixes as approved.</p>
            <div className="mt-4 flex items-center gap-3">
              <Btn
                data-testid="confirm-approve-merchants"
                onClick={() => {
                  dispatch({
                    type: "approve-merchants",
                    ids: selected.map((row) => row.id),
                    message: selected.length === 1 ? `${selected[0].name} approved` : `${selected.length} merchants approved`,
                  });
                  setPicked([]);
                  setConfirm(false);
                }}
              >
                Approve
              </Btn>
              <button type="button" onClick={() => setConfirm(false)} className="text-[13px] font-semibold text-[#5e6862]">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[860px] border-collapse text-left text-[12px]">
          <thead className="text-[11px] uppercase tracking-wide text-[#7a827d]">
            <tr className="border-b border-[#eee]">
              <th className="px-2 py-2 font-semibold">
                <input
                  type="checkbox"
                  aria-label="Select visible merchants"
                  checked={rows.length > 0 && rows.every((row) => picked.includes(row.id))}
                  onChange={() => {
                    const ids = rows.map((row) => row.id);
                    const allOn = ids.every((id) => picked.includes(id));
                    setPicked(allOn ? [] : ids);
                  }}
                />
              </th>
              <th className="px-2 py-2 font-semibold">Rank</th>
              <th className="px-2 py-2 font-semibold">Merchant</th>
              <th className="px-2 py-2 font-semibold">
                <span className="inline-flex items-center gap-1">
                  Est. GMV / mo
                  <InfoTip label="How GMV is calculated" text={gmvHint} />
                </span>
              </th>
              <th className="px-2 py-2 font-semibold">Waiting</th>
              <th className="px-2 py-2 font-semibold">Branches</th>
              <th className="px-2 py-2 font-semibold">Present elsewhere</th>
              <th className="px-2 py-2 font-semibold">Rating</th>
              <th className="px-2 py-2 font-semibold">Flags</th>
              <th className="px-2 py-2 font-semibold">Score</th>
              <th className="px-2 py-2 font-semibold">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={11} className="px-2 py-6 text-[13px] text-[#5e6862]">
                  No merchants match these filters.
                </td>
              </tr>
            )}
            {rows.map((merchant) => {
              const open = state.rankOpen === merchant.id;
              const flags = displayedFlags(merchant, state);
              const past = isPastTarget(merchant.waitHours);
              const held = Boolean(state.merchantHolds[merchant.id]);
              return (
                <MerchantBlock
                  key={merchant.id}
                  id={merchant.id}
                  selected={picked.includes(merchant.id)}
                  approved={state.approvedMerchants.includes(merchant.id)}
                  held={held}
                  onToggle={() =>
                    setPicked((current) =>
                      current.includes(merchant.id)
                        ? current.filter((id) => id !== merchant.id)
                        : [...current, merchant.id],
                    )
                  }
                  rank={merchant.rank}
                  name={merchant.name}
                  gmv={merchant.gmv}
                  waiting={waitLabel(merchant.waitHours)}
                  past={past}
                  branches={merchant.branches}
                  presence={merchant.presence}
                  rating={otherRatings(merchant)}
                  flags={flags}
                  score={merchant.score}
                  open={open}
                  lines={rankLines(merchant, flags)}
                />
              );
            })}
          </tbody>
        </table>
      </div>
      {!showingHolds && heldRows.length > 0 && (
        <section data-testid="waiting-on-merchant" className="mt-4 rounded-xl border border-[#eee] bg-[#faf8f3] px-3 py-3">
          <h3 className="text-[13px] font-semibold">Waiting on merchant ({heldRows.length})</h3>
          <ul className="mt-2 space-y-2">
            {heldRows.map((row) => (
              <li key={row.id} data-testid={`hold-${row.id}`} className="text-[13px] leading-5">
                <p className="font-semibold">{row.name}</p>
                <p className="text-[12px] text-[#5e6862]">
                  {waitLabel(row.waitHours)} · Paused · Waiting on merchant
                </p>
                <p className="text-[12px] text-[#2f313f]">{state.merchantHolds[row.id].note}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function MerchantBlock({
  id,
  rank,
  name,
  selected,
  approved,
  held,
  onToggle,
  gmv,
  waiting,
  past,
  branches,
  presence,
  rating,
  flags,
  score,
  open,
  lines,
}: {
  id: string;
  selected: boolean;
  approved: boolean;
  held: boolean;
  onToggle: () => void;
  rank: number;
  name: string;
  gmv: number;
  waiting: string;
  past: boolean;
  branches: number;
  presence: string;
  rating: string;
  flags: number;
  score: number;
  open: boolean;
  lines: { label: string; text: string }[];
}) {
  const { dispatch } = useStore();
  return (
    <>
      <tr
        data-testid={`merchant-${id}`}
        onClick={() => dispatch({ type: "toggle-rank", id })}
        className={`cursor-pointer border-b border-[#f2f3f2] ${open ? "bg-[#f3faf6]" : "hover:bg-[#f7f8f7]"}`}
      >
        <td className="px-2 py-1.5" onClick={(event) => event.stopPropagation()}>
          <input
            type="checkbox"
            data-testid={`pick-merchant-${id}`}
            checked={selected || approved}
            disabled={approved || held}
            onChange={onToggle}
            aria-label={`Select ${name}`}
          />
        </td>
        <td className="px-2 py-1.5 tabular-nums font-semibold">{rank}</td>
        <td className="px-2 py-1.5 font-semibold">
          {name}
          {flags === 0 && !held && (
            <span data-testid={`agent-ok-${id}`} className="mt-0.5 block text-[10px] font-semibold text-[#18784c]">
              Agent could approve
            </span>
          )}
        </td>
        <td className="px-2 py-1.5 tabular-nums">{groupInt(gmv)} EUR</td>
        <td className="px-2 py-2 align-top">
          <div className="whitespace-nowrap leading-4">{waiting}</div>
          {held ? (
            <span className="mt-1 inline-flex rounded-full bg-[#f4f5f4] px-1.5 py-0.5 text-[10px] font-semibold text-[#5e6862]">
              Paused
            </span>
          ) : past ? (
            <span className="mt-1 inline-flex rounded-full bg-[#FFF6DE] px-1.5 py-0.5 text-[10px] font-semibold text-[#8A6114]">
              Over 24h
            </span>
          ) : (
            <span className="mt-1 inline-flex rounded-full bg-[#e7f6ee] px-1.5 py-0.5 text-[10px] font-semibold text-[#18784c]">
              Within 24h
            </span>
          )}
        </td>
        <td className="px-2 py-1.5 tabular-nums">{branches}</td>
        <td className="px-2 py-1.5">{presence}</td>
        <td className="px-2 py-1.5 tabular-nums">{rating}</td>
        <td className="px-2 py-1.5 tabular-nums">{flags}</td>
        <td className="px-2 py-1.5">
          <span className="inline-flex items-center gap-1 tabular-nums font-semibold">
            {score}
            <InfoTip label={`How the priority score for ${name} is calculated`} text={priorityHint} />
          </span>
        </td>
        <td className="px-2 py-1.5">
          <div className="flex items-center justify-end gap-1.5">
            {held ? (
              <span className="text-[12px] font-semibold text-[#8A6114]">Waiting on merchant</span>
            ) : approved ? (
              <span className="text-[12px] font-semibold text-[#1F7A4D]">Approved</span>
            ) : (
              <Btn
                data-testid={`review-${id}`}
                className="h-7 px-2.5 text-[12px]"
                onClick={(event) => {
                  event.stopPropagation();
                  dispatch({ type: "open-review", id });
                }}
              >
                Review
              </Btn>
            )}
          </div>
        </td>
      </tr>
      {open && (
        <tr data-testid={`why-rank-${id}`}>
          <td colSpan={11} className="border-b border-[#e7f3ec] bg-[#f6fbf8] px-3 py-3">
            <p className="text-[13px] font-semibold">Why this rank</p>
            <dl className="mt-2 grid gap-x-4 gap-y-2 sm:grid-cols-2">
              {lines.map((line) => (
                <div
                  key={line.label}
                  className={line.label === "Waiting" || line.label === "Priority score" ? "sm:col-span-2" : ""}
                >
                  <dt className="text-[11px] font-semibold uppercase tracking-wide text-[#7d8681]">{line.label}</dt>
                  <dd className="mt-0.5 text-[13px] leading-5">{line.text}</dd>
                </div>
              ))}
            </dl>
          </td>
        </tr>
      )}
    </>
  );
}

function Rules() {
  const { dispatch } = useStore();
  return (
    <div className="mx-auto max-w-lg">
      <Routing />
      <ul className="mt-4 space-y-2 text-[13px] leading-5">
        <li className="rounded-lg bg-[#f6f7f6] px-3 py-2">
          Rows at 0.75 or above are auto-accepted. The threshold is illustrative.
        </li>
        <li className="flex flex-wrap items-center gap-2 rounded-lg bg-[#FDECEE] px-3 py-2">
          Allergen changes are never auto-accepted.
          <NewTag />
        </li>
        <li className="rounded-lg bg-[#FFF6DE] px-3 py-2">
          A price the merchant keeps after a warning goes to a person.
        </li>
        <li className="rounded-lg bg-[#f6f7f6] px-3 py-2">
          A low-confidence read, such as a short-stock note, goes to a person.
        </li>
      </ul>
      <Btn className="mt-4" tone="secondary" onClick={() => dispatch({ type: "ops-view", view: "merchants" })}>
        Back to waiting list
      </Btn>
    </div>
  );
}
