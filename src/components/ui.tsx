import type { ButtonHTMLAttributes, ReactNode } from "react";
import { DISCLAIMER } from "../data";
import { useStore } from "../store";

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: "primary" | "secondary" | "ghost";
};

export function Btn({ tone = "primary", className = "", type = "button", ...props }: BtnProps) {
  const tones = {
    primary:
      "bg-[#2b8659] text-white hover:bg-[#18784c] disabled:bg-[#e6e8eb] disabled:text-[#9aa1ab]",
    secondary: "border border-[#d8dbe0] bg-white text-[#2f313f] hover:bg-[#f7f9f8]",
    ghost: "bg-transparent text-[#18784c] hover:bg-[#e5f6ee]",
  };
  return (
    <button
      type={type}
      className={`inline-flex h-8 items-center justify-center rounded-full px-3.5 text-[13px] font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2a9c64] ${tones[tone]} ${className}`}
      {...props}
    />
  );
}

function Icon({ d }: { d: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d={d}
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const ICONS: Record<string, string> = {
  home: "M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z",
  chart: "M4 19V5M4 19h16M8 16v-5M12 16V8M16 16v-3",
  tag: "M3 12V5h7l11 11-7 7zM7.5 8.5h.01",
  menu: "M5 7h14M5 12h14M5 17h10",
  bag: "M6 8h12l-1 12H7zM9 8V7a3 3 0 0 1 6 0v1",
  star: "M12 3.5 14.2 9H20l-4.6 3.4L17 18l-5-3.4L7 18l1.6-5.6L4 9h5.8z",
  card: "M3 7h18v10H3zM3 11h18",
  file: "M7 3h7l5 5v13H7zM14 3v5h5",
  clock: "M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z",
  gear: "M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4",
  queue: "M4 6h16M4 12h16M4 18h10",
  rules: "M6 3h9l3 3v15H6zM9 12h6M9 16h4",
  people: "M8 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM3.5 19c.6-2.2 2.4-3.5 4.5-3.5s3.9 1.3 4.5 3.5M14 15.6c1.3-.4 2.6-.1 3.6.9.7.7 1.2 1.6 1.4 2.5",
  check: "M5 12.5 9.2 17 19 7",
};

export function Portal({
  variant,
  children,
}: {
  variant: "merchant" | "ops";
  children: ReactNode;
}) {
  return (
    <div className="flex h-[min(760px,calc(100vh-160px))] min-h-[560px] overflow-hidden rounded-2xl border border-[#e6e8eb] bg-white shadow-portal">
      <Sidebar variant={variant} />
      <div className="flex min-w-0 flex-1 flex-col bg-white">
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
        <p className="shrink-0 border-t border-[#eee] px-3 py-1.5 text-center text-[11px] leading-4 text-[#8b918d]">
          {DISCLAIMER}
        </p>
      </div>
    </div>
  );
}

function Sidebar({ variant }: { variant: "merchant" | "ops" }) {
  const { dispatch, state } = useStore();
  const merchant = [
    ["home", "Home"],
    ["chart", "Performance"],
    ["tag", "Promotions"],
    ["menu", "Menu editor"],
    ["bag", "Order history"],
    ["star", "Ratings and feedback"],
    ["card", "Deductions"],
    ["file", "Reports and invoices"],
    ["clock", "Opening hours"],
    ["gear", "Settings"],
  ];
  const ops = [
    ["queue", "Review queue"],
    ["rules", "Rules"],
    ["people", "Merchants"],
    ["check", "Published"],
  ];
  const items = variant === "merchant" ? merchant : ops;

  return (
    <aside className="flex w-[212px] shrink-0 flex-col border-r border-[#eef0f2] bg-[#fbfcfc]">
      <div className="border-b border-[#f0f1f0] px-3 py-3">
        {variant === "merchant" ? <VenueBlock /> : <OpsBrand />}
      </div>
      <nav className="flex-1 overflow-y-auto px-2 py-2">
        {items.map(([icon, label]) => {
          const active =
            (variant === "merchant" && label === "Menu editor") ||
            (variant === "ops" && label === "Review queue" && state.opsView !== "rules") ||
            (variant === "ops" && label === "Rules" && state.opsView === "rules");
          return (
            <button
              key={label}
              type="button"
              onClick={() => {
                if (variant === "ops" && label === "Review queue") {
                  dispatch({ type: "ops-view", view: "merchants" });
                  return;
                }
                if (variant === "ops" && label === "Rules") {
                  dispatch({ type: "ops-view", view: "rules" });
                  return;
                }
                if (variant === "merchant" && label === "Menu editor") return;
                dispatch({ type: "toast", message: "Not part of this prototype" });
              }}
              className={`mb-0.5 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[13px] ${
                active
                  ? "bg-[#e5f6ee] font-semibold text-[#18784c]"
                  : "text-[#2f313f] hover:bg-white"
              }`}
            >
              <span className={active ? "text-[#2b8659]" : "text-[#6b7280]"}>
                <Icon d={ICONS[icon]} />
              </span>
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}

function VenueBlock() {
  const { dispatch } = useStore();
  return (
    <div>
      <button
        type="button"
        onClick={() => dispatch({ type: "toast", message: "Not part of this prototype" })}
        className="flex w-full items-start justify-between text-left"
      >
        <span>
          <span className="block text-[13px] font-semibold text-[#2f313f]">Kohvik Luni</span>
          <span className="block text-[12px] text-[#7a827d]">Tallinn</span>
        </span>
        <span className="mt-1 text-[#7a827d]" aria-hidden>
          <Icon d="M6 9l6 6 6-6" />
        </span>
      </button>
    </div>
  );
}

function OpsBrand() {
  return (
    <div>
      <p className="text-[13px] font-semibold text-[#2f313f]">Catalog review</p>
      <p className="text-[12px] text-[#7a827d]">Catalog ops</p>
    </div>
  );
}

export function InfoTip({ label, text }: { label: string; text: string }) {
  return (
    <span className="group relative inline-flex align-middle">
      <button
        type="button"
        aria-label={label}
        className="flex h-4 w-4 items-center justify-center rounded-full border border-[#d5dad6] text-[10px] font-semibold leading-none text-[#5e6862] hover:border-[#2b8659] hover:text-[#18784c]"
      >
        i
      </button>
      <span
        role="tooltip"
        className="pointer-events-none absolute left-1/2 top-6 z-30 hidden w-56 -translate-x-1/2 rounded-lg bg-[#191f1c] px-2.5 py-2 text-left text-[12px] font-normal normal-case leading-4 tracking-normal text-white shadow-lg group-hover:block group-focus-within:block"
      >
        {text}
      </span>
    </span>
  );
}

export function Routing() {
  return (
    <div data-testid="routing">
      <p className="mb-1.5 flex items-center gap-1.5 text-[12px] font-semibold text-[#1B6B42]">
        Routing
        <span className="rounded-full bg-[#e5f6ee] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#18784c]">
          New
        </span>
      </p>
      <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
        <span className="rounded-full border border-[#e4e7e5] bg-white px-2.5 py-1">Imported items</span>
        <Arrow />
        <span className="rounded-full border border-[#e4e7e5] bg-white px-2.5 py-1">Automated checks</span>
        <Arrow />
        <span className="flex flex-col gap-1">
          <span className="rounded-full bg-[#E6F6EE] px-2.5 py-1 text-[#1B6B42]">
            Auto-accept if confidence is high
          </span>
          <span className="rounded-full bg-[#FFF6DE] px-2.5 py-1 text-[#8A6114]">
            Human review if confidence is low
          </span>
        </span>
      </div>
      <p className="mt-1.5 text-[11px] text-[#8b918d]">Illustrative routing. Threshold 0.75.</p>
    </div>
  );
}

function Arrow() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" className="text-[#9aa29d]">
      <path d="M3 8h9M9 4.5 12.5 8 9 11.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function Confidence({ value }: { value: number }) {
  return (
    <div className="w-[148px] shrink-0">
      <div className="flex items-center justify-between gap-1 text-[11px] text-[#6a706c]">
        <span className="inline-flex items-center gap-1">
          Confidence
          <span className="rounded-full bg-[#e5f6ee] px-1 py-px text-[9px] font-semibold uppercase tracking-wide text-[#18784c]">
            New
          </span>
        </span>
        <span className="tabular-nums">{value.toFixed(2)}</span>
      </div>
      <div className="mt-1 h-1.5 rounded-full bg-[#eceeed]">
        <div
          className="h-1.5 rounded-full bg-[#E0A100]"
          style={{ width: `${Math.round(value * 100)}%` }}
        />
      </div>
    </div>
  );
}
