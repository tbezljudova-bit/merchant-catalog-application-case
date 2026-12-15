import { CaseScreen } from "./components/CaseScreen";
import { MerchantScreen } from "./components/MerchantScreen";
import { OpsScreen } from "./components/OpsScreen";
import { useStore } from "./store";
import type { Tab } from "./types";

const TABS: { id: Tab; n: string; label: string }[] = [
  { id: "case", n: "1", label: "The case" },
  { id: "merchant", n: "2", label: "Merchant import" },
  { id: "ops", n: "3", label: "Ops review" },
];

const MOVES: Record<Exclude<Tab, "case">, string> = {
  merchant: "Moves: time to first publish",
  ops: "Moves: ops review cost",
};

export function App() {
  const { state, dispatch } = useStore();
  const onCase = state.tab === "case";

  return (
    <div className="min-h-screen bg-[#f7f9f8] text-[#2f313f]">
      <header className="no-print mx-auto w-full max-w-[1440px] px-5 pb-1 pt-3">
        <p className="text-[12px] font-medium text-[#6a706c]">
          {onCase ? "Merchant Catalog concept" : "Kohvik Luni, Tallinn"}
        </p>
        {!onCase && (
          <>
            <h1 className="mt-1 max-w-3xl text-[clamp(22px,2.2vw,30px)] font-semibold leading-[1.15] tracking-tight">
              Merchant Catalog: from import to a menu
              <br />
              customers can trust
            </h1>
            <div className="mt-2 h-1 w-10 rounded-full bg-[#32bb78]" />
            <p className="mt-2 max-w-3xl text-[15px] leading-6 text-[#414a55]">
              A Tallinn cafe keeps the menu tools it already has. The new parts sit on top: a ready
              draft, and clearer checks.
            </p>
          </>
        )}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div role="tablist" aria-label="Prototype screens" className="inline-flex rounded-full bg-white p-1 shadow-sm">
            {TABS.map((tab) => {
              const active = state.tab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-testid={`tab-${tab.id}`}
                  onClick={() => dispatch({ type: "tab", tab: tab.id })}
                  className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-[13px] font-semibold ${
                    active ? "bg-[#2f313f] text-white" : "text-[#414a55]"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] ${
                      active ? "bg-white text-[#2f313f]" : "bg-[#eef0f2] text-[#414a55]"
                    }`}
                  >
                    {tab.n}
                  </span>
                  {tab.label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            data-testid="replay"
            onClick={() => dispatch({ type: "replay" })}
            className="text-[13px] font-semibold text-[#18784c]"
          >
            Replay
          </button>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1440px] px-5 pb-6 pt-2">
        {state.tab !== "case" && (
          <p className="mb-2 text-[13px] text-[#6a706c]" data-testid="moves-line">
            {MOVES[state.tab]}
          </p>
        )}
        <div className={state.tab === "case" ? "" : "hidden"} aria-hidden={state.tab !== "case"}>
          <CaseScreen />
        </div>
        <div className={state.tab === "merchant" ? "" : "hidden"} aria-hidden={state.tab !== "merchant"}>
          <MerchantScreen />
        </div>
        <div className={state.tab === "ops" ? "" : "hidden"} aria-hidden={state.tab !== "ops"}>
          <OpsScreen />
        </div>
      </main>
      {state.toast && (
        <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#191f1c] px-4 py-2 text-[13px] text-white shadow-lg">
          {state.toast}
        </div>
      )}
    </div>
  );
}
