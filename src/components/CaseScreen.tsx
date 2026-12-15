import { useEffect, useState, type ReactNode } from "react";
import {
  BOLT_FOOD_BUSINESSES,
  BOLT_FOOD_BUSINESSES_URL,
  EVALS,
  HEATMAP,
  runScenario,
  scalePoint,
  scaleSeries,
} from "../caseModel";
import {
  BASKET_COLS,
  BASKET_LIFT_ROWS,
  COMBINED_ROWS,
  formatRoi,
  INC_COLS,
  LIFT_ROWS,
  OPS_ROWS,
  ROI_BY_BASKET,
  ROI_BY_LIFT,
  ROI_HEADLINE,
  ROI_ORDER,
  SCENARIO_ROWS,
  type RoiScenario,
} from "../caseRoi";
import { useStore } from "../store";
import type { Tab } from "../types";
import { NewTag } from "./Compare";
import { Btn } from "./ui";

const PARTNER_TERMS = "https://bolt.eu/et-ee/legal/delivery/tnc-partners/";
const WOLT_REPORT = "https://retailreport.wolt.com/wolt-retail-report-2026.pdf";
const IGA_STORY = "https://merchants.doordash.com/en-au/success-stories/iga";
const DOORDASH_MENU = "https://careersatdoordash.com/blog/doordash-llm-transcribe-menu/";
const UBER_RETAIL = "https://www.uber.com/us/en/blog/scaling-uber-eats-for-everything/";
const DOORDASH_INVENTORY =
  "https://careersatdoordash.com/blog/unleashing-the-power-of-large-language-models-at-doordash-for-a-seamless-shopping-adventure/";

const NAV: [string, string][] = [
  ["vision", "Vision"],
  ["whats-new", "What's new"],
  ["problems", "Problems"],
  ["metrics", "Metrics"],
  ["pilot", "Pilot"],
  ["funnel", "Funnel"],
  ["prototype", "Prototype"],
  ["evals", "Evals"],
  ["delivery", "Delivery"],
  ["roi", "ROI"],
  ["ops-leverage", "Ops"],
  ["next", "Next"],
];

const WHAT_NEW: [string, string, string][] = [
  [
    "Ready draft from a link, a photo or a file (PDF or spreadsheet). Bolt's current options stay: New item, Send a file, HubRise.",
    "Merchants reuse a catalog they already have instead of rebuilding every item.",
    "Signup starts that reach a first successful order within 7 days · time to submit",
  ],
  [
    "Fix before going live, with a suggested fix to approve or edit, one by one or in bulk",
    "Blocking issues are clear, and the merchant cannot send for review until they are done.",
    "First-pass approvals · edits per 100 items",
  ],
  [
    "Recommended changes and tips (add a photo, write a description)",
    "Optional improvements that make items clearer and help items get more orders.",
    "Store conversion · basket starts per visit",
  ],
  [
    "Allergens are never filled in automatically. The merchant confirms them.",
    "Allergen information is the merchant's responsibility, and a wrong allergen is a safety issue.",
    "Successful orders per order placed (issue-free share)",
  ],
  [
    "Ops review by exception: a ranked waiting list, flags with the source and rule beside them, bulk approve",
    "Reviewers spend time on the risky rows, not on re-reading whole submissions.",
    "Share live within 24 hours · review minutes per submission",
  ],
];

const PROBLEMS: [string, string, string][] = [
  [
    "Merchant",
    "A restaurant may have to rebuild every meal option. A retailer may have to correct the same unit across thousands of rows. Both can abandon a usable draft before submitting.",
    "How might we turn an existing catalog into a ready-to-sell storefront in one click?",
  ],
  [
    "Ops",
    "When one item changes, reviewers may need to find it again in the full submission. Repeated checks consume capacity and leave other stores waiting.",
    "How might we get stores live within 24 hours of submission without compromising catalog quality?",
  ],
];

const FUNNEL: [string, string, string][] = [
  ["1 Register", "Details are requested before they are needed.", "Profile completion per start. Defer optional fields where exits cluster."],
  ["2 Import", "Files fail or POS mappings lose variants.", "Usable drafts per import attempt. Compare item and option counts with the source."],
  ["3 Submit", "Correcting items individually makes large drafts expensive to finish.", "Submissions per draft, active minutes and edits per 100 items. Test bulk fixes."],
  ["4 Review", "Reviewers repeat checks after small changes.", "First-pass approvals per submission. Split queue wait, review minutes and merchant response time."],
  ["5 Go live", "Approval may finish before verification or store activation.", "Share live within 24 hours. If another approval blocks launch, address that dependency first."],
  ["6 First order", "A live store lacks traffic, shoppers leave or staff reject orders.", "Compare visits, checkout and acceptance. Identify which step explains low seven-day activation."],
];

const DELIVERY: [string, string, string][] = [
  [
    "1 Shadow mode",
    "Checks run next to Ops. Nothing changes for merchants. Measure precision and recall, and baseline the funnel stages.",
    "Measures are steady enough to try with merchants.",
  ],
  [
    "2 Tallinn pilot",
    "New merchants. Ready draft and suggestions on. Measure the share of signup starts with a first successful order within 7 days, against a matched control. Guardrails: allergen errors stay at zero, auto-accept error under target.",
    "Pilot outcome improves and both guardrails hold.",
  ],
  [
    "3 Baltics rollout",
    "Add grocery checks for duplicates, prices and unit prices.",
    "Tallinn still holds, and the grocery checks are calibrated.",
  ],
  [
    "4 Next markets and verticals (illustrative)",
    "The same checks, with rules set per market and vertical.",
    "Cost per review stays below today's level, and the test set includes that vertical.",
  ],
];

const YEAR_ONE: [string, string, string][] = [
  [
    "More live stores",
    "1,000 monthly signup starts × 5 percentage points of activation lift. 80% of the difference persists after other stores catch up.",
    "40 additional stores per month, 480 by year end",
  ],
  [
    "More local choice",
    "100 additional in-stock items per store. Count distinct products within each delivery zone to check how much choice improves.",
    "48,000 live item listings at year end",
  ],
  [
    "More orders",
    "Mid-month launches average six months of trading. 480 × 6 × 300 successful orders per month × 50% net new to Bolt.",
    "432,000 incremental successful orders",
  ],
  [
    "Larger baskets",
    "€20 per order gives €8.64m GMV. At €22, broader baskets add €864k on the same orders.",
    "€9.50m GMV, €1.90m commission at 20%",
  ],
  [
    "Return",
    "10% of GMV remains after variable costs. Deduct €600k for build, rollout, review and ongoing support.",
    "€950,400 contribution, €350,400 net gain, 58.4% ROI, payback about 9.5 months",
  ],
];

function heat(value: number): string {
  if (value >= 90) return "bg-[#e5f6ee] text-[#145c3a]";
  if (value >= 50) return "bg-[#f3f6f4] text-[#2f313f]";
  if (value >= 8) return "bg-[#fff6e8] text-[#8a4b08]";
  if (value > 0) return "bg-[#fff1e8] text-[#9a4d2a]";
  return "bg-[#fdecee] text-[#9b2c3a]";
}

function grouped(n: number): string {
  return Math.round(n).toLocaleString("en-US");
}

function money(n: number): string {
  return `${grouped(n)} EUR`;
}

function perItem(n: number): string {
  return `${n.toFixed(3)} EUR`;
}

function Illustrative() {
  return (
    <span className="inline-flex items-center rounded-full bg-[#f1f2f1] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#6a706c]">
      Illustrative
    </span>
  );
}

function Sourced({ href, children }: { href?: string; children?: ReactNode }) {
  const className =
    "inline-flex items-center rounded-full bg-[#e8eef5] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#243044]";
  if (!href) return <span className={className}>{children ?? "Sourced"}</span>;
  return (
    <a href={href} target="_blank" rel="noreferrer" className={className}>
      {children ?? "Sourced"}
    </a>
  );
}

function Ext({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="font-semibold text-[#18784c] underline decoration-[#b7e0cb] underline-offset-2">
      {children}
    </a>
  );
}

function Section({
  id,
  title,
  sub,
  tag,
  children,
}: {
  id: string;
  title: string;
  sub?: string;
  tag?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="case-section scroll-mt-16">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-[22px] font-semibold leading-7 tracking-tight text-[#2f313f]">{title}</h2>
        {tag}
      </div>
      {sub && <p className="mt-1 max-w-3xl text-[14px] leading-6 text-[#414a55]">{sub}</p>}
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Note({ children }: { children: ReactNode }) {
  return <p className="mt-3 max-w-3xl text-[13px] leading-5 text-[#5e6862]">{children}</p>;
}

function TableWrap({ children, min = "min-w-[640px]" }: { children: ReactNode; min?: string }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-[#e6e8eb] bg-white">
      <table className={`case-table w-full ${min} border-collapse text-left`}>{children}</table>
    </div>
  );
}

function Head({ children, right }: { children: ReactNode; right?: boolean }) {
  return (
    <th className={`px-3 py-2.5 text-[12px] font-semibold text-[#6a706c] ${right ? "text-right" : "text-left"}`}>
      {children}
    </th>
  );
}

function TextTable({ headers, rows }: { headers: string[]; rows: string[][] }) {
  return (
    <TableWrap>
      <thead>
        <tr className="border-b border-[#eef0f2]">
          {headers.map((header) => (
            <Head key={header}>{header}</Head>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row[0]} className="border-b border-[#f3f4f6] align-top last:border-0">
            {row.map((cell, index) => (
              <td
                key={`${row[0]}-${index}`}
                className={`px-3 py-2.5 text-[13px] leading-5 ${index === 0 ? "font-semibold text-[#2f313f]" : "text-[#414a55]"}`}
              >
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </TableWrap>
  );
}

function ScenarioTable({
  rows,
  selected,
}: {
  rows: { label: string; cells: [string, string, string]; strong?: boolean }[];
  selected: RoiScenario;
}) {
  const picked = ROI_ORDER.indexOf(selected);
  const names = ["Low", "Base", "High"];
  return (
    <TableWrap min="min-w-[560px]">
      <thead>
        <tr className="border-b border-[#eef0f2]">
          <Head>Illustrative</Head>
          {names.map((name, index) => (
            <Head key={name} right>
              <span className={index === picked ? "text-[#145c3a]" : undefined}>{name}</span>
            </Head>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.label} className="border-b border-[#f3f4f6] last:border-0">
            <td className={`px-3 py-2 text-[13px] text-[#414a55] ${row.strong ? "font-semibold text-[#2f313f]" : ""}`}>
              {row.label}
            </td>
            {row.cells.map((cell, index) => (
              <td
                key={`${row.label}-${index}`}
                className={`px-3 py-2 text-right text-[13px] tabular-nums ${
                  index === picked ? "bg-[#f3faf6] font-semibold text-[#145c3a]" : row.strong ? "font-semibold text-[#2f313f]" : "text-[#414a55]"
                }`}
              >
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </TableWrap>
  );
}

function RoiCell({ value, base }: { value: string; base?: boolean }) {
  const negative = value.startsWith("-");
  return (
    <td
      title={base ? "Base case" : undefined}
      className={`px-2 py-1.5 text-right text-[13px] tabular-nums ${
        negative ? "bg-[#fdecee] text-[#9b2c3a]" : "bg-[#e7f6ee] text-[#145c3a]"
      } ${base ? "font-semibold ring-2 ring-inset ring-[#2b8659]" : ""}`}
    >
      {value}
    </td>
  );
}

function Collapse({
  title,
  testId,
  summary,
  startOpen = false,
  children,
}: {
  title: string;
  testId: string;
  summary?: string;
  startOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(startOpen);
  return (
    <div className="mt-3">
      <button
        type="button"
        data-testid={testId}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-2 text-[13px] font-semibold text-[#2f313f] print:hidden"
      >
        <span aria-hidden="true">{open ? "▾" : "▸"}</span>
        {title}
      </button>
      {summary && !open && <p className="mt-1 text-[13px] text-[#5e6862] print:hidden">{summary}</p>}
      <div className={open ? "mt-2" : "mt-2 hidden print:block"}>
        <p className="mb-2 hidden text-[13px] font-semibold text-[#2f313f] print:block">{title}</p>
        {children}
      </div>
    </div>
  );
}

function CaseNav({
  active,
  onJump,
  vertical,
  className,
}: {
  active: string;
  onJump: (id: string) => void;
  vertical?: boolean;
  className: string;
}) {
  return (
    <nav aria-label="Case sections" className={className}>
      <div className={vertical ? "flex flex-col gap-1" : "flex gap-1"}>
        {NAV.map(([id, label]) => {
          const on = active === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onJump(id)}
              className={`whitespace-nowrap rounded-full px-2.5 py-1 text-left text-[12px] font-semibold ${
                on ? "bg-[#2f313f] text-white" : "text-[#5e6862] hover:bg-white"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export function CaseScreen() {
  const { dispatch } = useStore();
  const baltic = { low: runScenario("low"), base: runScenario("base"), high: runScenario("high") };
  const baseListings = Math.round(baltic.base.listings);
  const [listings, setListings] = useState(baseListings);
  const [scenario, setScenario] = useState<RoiScenario>("base");
  const [active, setActive] = useState("vision");
  const point = scalePoint(listings);
  const head = ROI_HEADLINE[scenario];
  const open = (tab: Tab) => dispatch({ type: "tab", tab });

  useEffect(() => {
    const nodes = NAV.map(([id]) => document.getElementById(id)).filter((node): node is HTMLElement => Boolean(node));
    const seen = new Map<string, IntersectionObserverEntry>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) seen.set(entry.target.id, entry);
        let best = "";
        let bestTop = Number.POSITIVE_INFINITY;
        for (const [id, entry] of seen) {
          if (!entry.isIntersecting) continue;
          const top = Math.abs(entry.boundingClientRect.top);
          if (top < bestTop) {
            bestTop = top;
            best = id;
          }
        }
        if (best) setActive(best);
      },
      { rootMargin: "-72px 0px -55% 0px", threshold: [0, 0.15, 0.4, 0.75] },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  function jump(id: string) {
    setActive(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div data-testid="case-page" className="case-page mx-auto max-w-[1180px] lg:grid lg:grid-cols-[minmax(0,1fr)_176px] lg:items-start lg:gap-8">
      <div className="flex min-w-0 flex-col gap-8 pb-4">
        <CaseNav active={active} onJump={jump} className="no-print sticky top-0 z-20 -mx-1 overflow-x-auto bg-[#f7f9f8]/95 py-2 backdrop-blur lg:hidden" />

        <header id="vision" className="case-hero scroll-mt-16 rounded-2xl border border-[#e6e8eb] bg-white px-6 py-7 sm:px-8">
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#8b919a]">
            Merchant Catalog concept · Tamara Bezljudova, Senior PM
          </p>
          <h2 data-testid="case-title" className="mt-3 max-w-[16em] text-[clamp(32px,4vw,44px)] font-semibold leading-[1.08] tracking-tight text-[#2f313f]">
            Bolt Food Merchant Catalog: an illustrative strategy
          </h2>
          <p data-testid="case-subtitle" className="mt-2 max-w-2xl text-[13px] leading-5 text-[#5e6862]">
            Prepared by Tamara Bezljudova for the Senior Product Manager, Merchant Catalog application. Not affiliated with Bolt.
          </p>
          <p className="mt-4 max-w-2xl text-[16px] leading-7 text-[#414a55]">
            One click to import an existing catalog. A store ready to take orders within 24 hours of submission. Customers receive what they ordered.
          </p>
          <p className="mt-3 max-w-2xl text-[13px] leading-5 text-[#5e6862]">
            I put this short exploration together to show how I make product decisions. All targets and financial inputs are illustrative assumptions. I have no access to Bolt's internal performance data.
          </p>
          <Btn data-testid="see-prototype" className="no-print mt-5 h-10 px-5" onClick={() => open("merchant")}>
            See the prototype
          </Btn>
        </header>

        <section id="whats-new" data-testid="whats-new" className="case-section scroll-mt-16 rounded-2xl border border-[#d7efe3] border-l-4 border-l-[#2b8659] bg-[#f3faf6] px-5 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-[22px] font-semibold leading-7 tracking-tight text-[#2f313f]">What's new</h2>
            <NewTag />
          </div>
          <p className="mt-1 max-w-3xl text-[14px] leading-6 text-[#414a55]">
            What this adds on top of Bolt today, why, and which metric it moves.
          </p>
          <div className="mt-3">
            <TextTable headers={["What we add", "Why", "Moves"]} rows={WHAT_NEW} />
          </div>
          <Note>
            Bolt today already has menu editing, file import through Support, HubRise menu copy, the Stores API, AI auto-translation and pre-launch review. This builds on top of them.
          </Note>
        </section>

        <Section id="problems" title="Where onboarding may lose merchants and margin">
          <TextTable headers={["User", "Problem to validate", "Opportunity"]} rows={PROBLEMS} />
          <Note>
            Customers feel it later, when an item is missing, wrong or listed at the wrong price. That is why the north star counts only orders that arrive as agreed.
          </Note>
        </Section>

        <Section
          id="audit"
          title="What public Bolt Food pages show today"
          sub="Public audit of Bolt Food web pages, 15 December 2026. 32 merchants in Tallinn, Riga and Vilnius, 43,725 items. A hand-picked sample, not the whole marketplace."
          tag={<Sourced>Sourced, own audit</Sourced>}
        >
          <div className="grid gap-3 sm:grid-cols-3">
            <NumberCard figure="4.1%" label="of restaurant items mention allergens (91 of 2,205), all free text, from only 3 menus." />
            <NumberCard figure="32" label="grocery duplicate groups with different prices. Selver lists the same 1 kg Baltix rice at 2,23 EUR and 0,51 EUR." />
            <NumberCard
              figure="17.9% and 2.3%"
              label="Price per kg or litre is shown on only 17.9% of Selver and 2.3% of IKI items. Where it is shown, 28 look wrong (below 0,10 EUR, one at 0,00 EUR per litre)."
            />
          </div>
          <Collapse title="Coverage by city and type" testId="coverage-toggle" startOpen>
            <TableWrap min="min-w-[720px]">
              <thead>
                <tr className="border-b border-[#eef0f2]">
                  {["City", "Type", "Photo", "Description", "Allergen text", "Dietary tag"].map((header) => (
                    <Head key={header} right={header !== "City" && header !== "Type"}>
                      {header}
                    </Head>
                  ))}
                </tr>
              </thead>
              <tbody>
                {HEATMAP.map((row) => (
                  <tr key={`${row.city}-${row.type}`} className="border-b border-[#f3f4f6] last:border-0">
                    <td className="px-3 py-2.5 text-[13px] font-semibold text-[#2f313f]">{row.city}</td>
                    <td className="px-3 py-2.5 text-[13px] text-[#414a55]">
                      {row.type} ({row.menus} menus, {row.items} items)
                    </td>
                    <HeatCell value={row.photo} />
                    <HeatCell value={row.description} />
                    <HeatCell value={row.allergen} />
                    <HeatCell value={row.dietary} />
                  </tr>
                ))}
              </tbody>
            </TableWrap>
          </Collapse>
          <Note>
            Hand-picked, not random. Public customer web view only. Allergens found by keyword. 9 grid-layout stores not captured, so Riga has no retail. Dietary tags from API merchants only. 23.8% of restaurant items in the English view carry Bolt's "Auto-translated by AI" flag.
          </Note>
          <p className="mt-3 max-w-3xl text-[14px] leading-6 text-[#2f313f]">
            These gaps show up as corrections before launch and as wrong or missing items after launch. Both slow activation and lower successful orders.
          </p>
        </Section>

        <Section id="metrics" title="How the catalog drives weekly orders">
          <div className="rounded-2xl bg-[#145c3a] px-4 py-4 text-white">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#b7e0cb]">Proposed north star</p>
            <p className="mt-1 text-[20px] font-semibold leading-6 tracking-tight">Weekly successfully fulfilled orders</p>
            <p className="mt-2 text-[13px] leading-5 text-[#d7efe3]">
              Weekly store visits × orders placed per visit × successful orders per order placed
            </p>
          </div>
          <div className="three-grid mt-3 grid gap-3 lg:grid-cols-3">
            <Driver
              n="1"
              title="Supply and reach"
              formula="Live stores × visits per live store"
              track="Track signup-to-live conversion, time to live and availability during scheduled hours."
            />
            <Driver
              n="2"
              title="Store conversion"
              formula="Basket starts per visit × orders per basket started"
              track="Track in-stock item views, completion of required options and checkout exits after price changes."
            />
            <Driver
              n="3"
              title="Successful fulfilment"
              formula="Acceptance × delivery after acceptance × issue-free share of deliveries"
              track="Separate capacity rejections, stockouts, incorrect items and delivery failures."
            />
          </div>
          <Note>
            Use the same week of placed orders. A success arrives as agreed without cancellation, discrepancy, 1 to 2 star rating or negative feedback within seven days of delivery. Include unrated orders and monitor response rates.
          </Note>
          <h3 className="mb-2 mt-4 text-[15px] font-semibold text-[#2f313f]">Inputs and guardrails</h3>
          <TextTable
            headers={["Driver", "Input metrics", "Guardrails"]}
            rows={[
              [
                "1 Supply and reach",
                "Merchant effort: time to submit, edits per 100 items. Ops: review minutes per submission, share of items needing a person, share live within 24 hours.",
                "Merchant suggestion acceptance · allergen errors (target zero)",
              ],
              [
                "2 Store conversion",
                "Catalog quality: photo and description coverage, price and duplicate errors.",
                "Complaints about wrong items",
              ],
              [
                "3 Successful fulfilment",
                "Catalog quality: allergen coverage, unavailable items per 1,000 ordered lines.",
                "Precision, recall and auto-accept error rate of the checks",
              ],
            ]}
          />
          <p className="mt-3 max-w-3xl text-[14px] leading-6 text-[#2f313f]">
            More weekly successfully fulfilled orders → more commission and contribution → lower cost per live store → room to grow into new markets and verticals.
          </p>
        </Section>

        <Section id="pilot" title="Pilot outcome: time to first successful order" tag={<Illustrative />}>
          <p className="max-w-3xl text-[15px] leading-6 text-[#2f313f]">
            I would optimise for the share of all locations starting signup that fulfil a first successful order within seven days. This keeps abandoned setups in the denominator.
          </p>
          <p className="mt-3 max-w-3xl text-[14px] leading-6 text-[#414a55]">
            Track median and p90 hours among those that succeed, split into setup, approval, activation and time to first delivery.
          </p>
          <p className="mt-3 max-w-3xl text-[14px] leading-6 text-[#414a55]">
            If 50% of signup starts reach a first successful order within 7 days today, a 5 percentage point lift means a pilot target of 55%. The 50% baseline is an illustrative placeholder to replace with Bolt data.
          </p>
          <Note>
            The investment case depends on more successful orders per signup and lower cost per live store. A faster review that moves the same work to merchants can hurt both.
          </Note>
          <p className="mt-3 text-[13px] leading-5 text-[#414a55]">
            Bolt role description. Estonian partner terms, §5.3 (catalog accuracy and allergens).{" "}
            <Ext href={PARTNER_TERMS}>bolt.eu/et-ee/legal/delivery/tnc-partners</Ext>
          </p>
        </Section>

        <Section
          id="funnel"
          title="Where does activation break down?"
          sub="Trace every location from signup. Compare merchants who stopped with those who finished, then replay delayed submissions with Ops to find the last blocker."
        >
          <TextTable headers={["Stage", "Possible cause of loss", "Measure and decision"]} rows={FUNNEL} />
          <Note>
            24-hour measure. Count all first submissions with a full 24 hours of observation. The clock stops when customers can order. Resubmissions never reset it. Compare by market, category, catalog size and input method.
          </Note>
        </Section>

        <Section id="prototype" title="Prototype: one-click import and review by exception">
          <div className="grid gap-3 lg:grid-cols-2">
            <article className="rounded-2xl border border-[#e6e8eb] bg-white p-4">
              <h3 className="text-[15px] font-semibold text-[#2f313f]">Merchant</h3>
              <p className="mt-2 text-[14px] leading-6 text-[#414a55]">
                Prefill the store profile. One click turns a link, a photo or a file (PDF or spreadsheet) into a preview. Apply local rules, group corrections and ask the merchant to confirm uncertain fields before submitting.
              </p>
            </article>
            <article className="rounded-2xl border border-[#e6e8eb] bg-white p-4">
              <h3 className="text-[15px] font-semibold text-[#2f313f]">Ops</h3>
              <p className="mt-2 text-[14px] leading-6 text-[#414a55]">
                Show the source and rule beside each flag. Request corrections together and recheck affected fields. Keep mandatory approvals. Test rules against AI-assisted extraction on held-out catalogs, then audit unflagged items for missed defects by language.
              </p>
            </article>
          </div>
          <Note>
            DoorDash combines automated transcription with human checks. Uber Eats reuses retail file mappings. I would test the shared review process first because it applies to both merchant paths.
          </Note>
          <p className="mt-2 text-[13px] leading-5 text-[#414a55]">
            <Ext href={DOORDASH_MENU}>DoorDash transcription</Ext>
            {" · "}
            <Ext href={UBER_RETAIL}>Uber Eats retail imports</Ext>
          </p>
          <div className="no-print mt-4 flex flex-wrap gap-2">
            <Btn data-testid="case-link-merchant" onClick={() => open("merchant")}>
              Open merchant import
            </Btn>
            <Btn tone="secondary" data-testid="case-link-ops" onClick={() => open("ops")}>
              Open ops review
            </Btn>
          </div>
        </Section>

        <Section
          id="evals"
          title="How the AI decides"
          sub="A confidence score picks the lane. The cut-off is a product decision, set for each check type and then calibrated."
          tag={<Illustrative />}
        >
          <div className="three-grid grid gap-3 lg:grid-cols-3">
            <Lane n="1" title="Applied automatically" body="High confidence, low risk. A category move or a typo fix." />
            <Lane n="2" title="Merchant confirms" body="Medium confidence. A description, an add-on or a combo." />
            <Lane
              n="3"
              title="Merchant confirms allergens, always"
              body="Allergens are never filled in or changed automatically, whatever the score. Ops checks them again before launch."
            />
          </div>
          <p className="mb-2 mt-4 text-[13px] font-semibold text-[#5e6862]">
            Example targets. The pilot calibrates them on a hand-checked sample of menus.
          </p>
          <p className="mb-2 max-w-3xl text-[13px] leading-5 text-[#414a55]">
            Precision: when a check flags something, how often it is right. Recall: how many of the real errors it catches. Auto-accept error: how often a change applied without a person turns out wrong.
          </p>
          <TableWrap min="min-w-[520px]">
            <thead>
              <tr className="border-b border-[#eef0f2]">
                {["Check", "Precision", "Recall", "Auto-accept error rate"].map((header) => (
                  <Head key={header}>{header}</Head>
                ))}
              </tr>
            </thead>
            <tbody>
              {EVALS.map((row) => (
                <tr key={row.check} className="border-b border-[#f3f4f6] text-[13px] text-[#2f313f] last:border-0">
                  <td className="px-3 py-2.5 font-semibold">{row.check}</td>
                  <td className="px-3 py-2.5 tabular-nums">{row.precision}</td>
                  <td className="px-3 py-2.5 tabular-nums">{row.recall}</td>
                  <td className="px-3 py-2.5">{row.autoError}</td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </Section>

        <Section id="delivery" title="Delivery: four steps, each with a gate">
          <TextTable headers={["Step", "What happens", "Decision gate"]} rows={DELIVERY} />
          <p className="mt-3 max-w-3xl text-[14px] leading-6 text-[#414a55]">
            The same checks and lanes work for restaurants, grocery, retail, pharmacy and flowers, because rules are set per check type and market, not rebuilt. Languages stay with Bolt's existing auto-translation. Each new market adds rows to the shared test set.
          </p>
        </Section>

        <Section id="roi" title="Global business case, illustrative year one" tag={<Illustrative />}>
          <div className="no-print inline-flex rounded-full bg-white p-1 shadow-sm" role="group" aria-label="ROI scenario">
            {ROI_ORDER.map((id) => (
              <button
                key={id}
                type="button"
                data-testid={`roi-${id}`}
                aria-pressed={scenario === id}
                onClick={() => setScenario(id)}
                className={`rounded-full px-3 py-1 text-[13px] font-semibold capitalize ${
                  scenario === id ? "bg-[#2f313f] text-white" : "text-[#414a55]"
                }`}
              >
                {id}
              </button>
            ))}
          </div>
          <p className="mt-2 hidden text-[13px] font-semibold capitalize text-[#2f313f] print:block">{scenario} case</p>
          <article data-testid="roi-headline" className="mt-3 rounded-2xl border border-[#d7efe3] bg-[#f6fbf8] px-5 py-4">
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#18784c]">{scenario} case</p>
            <p className="mt-1 max-w-3xl text-[18px] font-semibold leading-7 tracking-tight text-[#145c3a]">
              {head.roi} ROI in year one from new stores: {head.contribution} contribution against €600k program cost, payback {head.payback} after the first launch.
            </p>
            <p className="mt-2 text-[14px] leading-6 text-[#2f313f]">
              Range: <span className="font-semibold">-62% (low) to +317% (high)</span>.
            </p>
            <p className="mt-1 text-[14px] leading-6 text-[#2f313f]">
              Break-even: <span className="font-semibold">{head.breakEvenShare}</span> of the extra orders must be net new to Bolt, or the activation lift must be at least{" "}
              <span className="font-semibold">{head.breakEvenLift}</span>.
            </p>
            <p className="mt-1 text-[14px] leading-6 text-[#2f313f]">
              {scenario === "base" ? "With no basket lift, ROI is " : "On the base case, with no basket lift, ROI is "}
              <span className="font-semibold">44%</span>.
            </p>
          </article>
          <p className="mt-3 max-w-3xl text-[14px] leading-6 text-[#414a55]">
            A new store adds value when it fills a gap in local demand. Track whether shoppers can now find a missing item, complete a basket or order at a time when nearby stores are closed.
          </p>
          <h3 className="mb-2 mt-5 text-[15px] font-semibold text-[#2f313f]">What other merchants have seen</h3>
          <p className="max-w-3xl text-[14px] leading-6 text-[#414a55]">
            Wolt reports roughly 40% larger baskets at stores with the broadest selection. At IGA Nollamara, DoorDash reported 44% growth in average order size. Neither comparison isolates the effect of catalog breadth, and the DoorDash figure was linked to customers becoming familiar with delivery. I would test a smaller 10% basket increase and model the case with no increase as well.
          </p>
          <p className="mt-2 flex flex-wrap items-center gap-2 text-[13px] text-[#414a55]">
            <Sourced href={WOLT_REPORT} />
            <Ext href={WOLT_REPORT}>Wolt Retail Report 2026</Ext>
            <Sourced href={IGA_STORY} />
            <Ext href={IGA_STORY}>DoorDash, IGA Nollamara</Ext>
          </p>

          <h3 className="mb-2 mt-5 text-[15px] font-semibold text-[#2f313f]">Shared assumptions</h3>
          <TextTable
            headers={["Input", "Value", "Label"]}
            rows={[
              ["Average basket", "€20", "Illustrative"],
              ["Basket with wider selection", "€22 (+10%)", "Illustrative"],
              ["Commission", "20% of order value", "Illustrative"],
              ["Contribution", "10% of GMV (€2 per €20 order, €2.20 per €22 order)", "Illustrative"],
              ["Loaded ops cost", "€24 per hour", "Illustrative"],
            ]}
          />

          <h3 className="mb-2 mt-5 text-[15px] font-semibold text-[#2f313f]">Year-one return, base case, 12 monthly cohorts</h3>
          <TextTable headers={["Driver", "Planning assumption (illustrative)", "Year-one result"]} rows={YEAR_ONE} />
          <Note>
            Measure total orders in matched delivery zones to capture shifts between nearby stores. Payback counts months from the first launch until cumulative contribution covers the €600k, with the year-end stores assumed to keep trading after month 12.
          </Note>

          <h3 className="mb-2 mt-5 text-[15px] font-semibold text-[#2f313f]">Scenarios</h3>
          <ScenarioTable rows={SCENARIO_ROWS} selected={scenario} />

          <h3 className="mb-1 mt-5 text-[15px] font-semibold text-[#2f313f]">ROI by incrementality and activation lift</h3>
          <p className="mb-2 text-[13px] leading-5 text-[#5e6862]">Base case otherwise, basket lift 10%. Rows are activation lift. Columns are the share of extra orders net new to Bolt.</p>
          <TableWrap min="min-w-[640px]">
            <thead>
              <tr className="border-b border-[#eef0f2]">
                <Head>Activation lift</Head>
                {INC_COLS.map((col) => (
                  <Head key={col} right>
                    {col}
                  </Head>
                ))}
              </tr>
            </thead>
            <tbody>
              {LIFT_ROWS.map((lift) => (
                <tr key={lift} className="border-b border-[#f3f4f6] last:border-0">
                  <td className="px-3 py-1.5 text-[13px] font-semibold text-[#2f313f]">{lift}</td>
                  {INC_COLS.map((col) => (
                    <RoiCell key={col} value={formatRoi(ROI_BY_LIFT[lift][col])} base={lift === "5 pp" && col === "50%"} />
                  ))}
                </tr>
              ))}
            </tbody>
          </TableWrap>

          <h3 className="mb-1 mt-5 text-[15px] font-semibold text-[#2f313f]">ROI by basket and basket lift</h3>
          <p className="mb-2 text-[13px] leading-5 text-[#5e6862]">Base case otherwise (5 pp lift, 50% incrementality).</p>
          <TableWrap min="min-w-[560px]">
            <thead>
              <tr className="border-b border-[#eef0f2]">
                <Head>Basket lift</Head>
                {BASKET_COLS.map((col) => (
                  <Head key={col} right>
                    {col}
                  </Head>
                ))}
              </tr>
            </thead>
            <tbody>
              {BASKET_LIFT_ROWS.map((lift) => (
                <tr key={lift} className="border-b border-[#f3f4f6] last:border-0">
                  <td className="px-3 py-1.5 text-[13px] font-semibold text-[#2f313f]">{lift}</td>
                  {BASKET_COLS.map((col) => (
                    <RoiCell key={col} value={formatRoi(ROI_BY_BASKET[lift][col])} base={lift === "10%" && col === "€20"} />
                  ))}
                </tr>
              ))}
            </tbody>
          </TableWrap>
          <p className="mt-3 max-w-3xl text-[14px] leading-6 text-[#2f313f]">
            The case depends most on how many of the extra orders are truly new to Bolt and on how much activation improves. Basket size matters less: even at €16 with no basket lift, base ROI stays positive at 15%.
          </p>
        </Section>

        <Section id="ops-leverage" title="Operational leverage: capacity first, cash only if spend falls" tag={<Illustrative />}>
          <ScenarioTable rows={OPS_ROWS} selected={scenario} />
          <p className="mt-3 max-w-3xl text-[14px] leading-6 text-[#414a55]">
            At 600 monthly reviews, cutting handling from 30 to 15 minutes releases 1,800 hours annually. At €24 per hour plus €1 for automated checks, review cost falls from €12 to €7 per store. Count capacity as cash savings only if paid spend falls. Ops savings are not included in the ROI above.
          </p>
          <div className="mt-4 rounded-2xl border border-[#e6e8eb] bg-white p-4">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-[15px] font-semibold text-[#2f313f]">Cost per item reviewed</h3>
              {point.illustrative ? <Illustrative /> : <Sourced>Sourced, Baltic base</Sourced>}
            </div>
            <p className="mt-1 text-[13px] leading-5 text-[#414a55]">
              Baltic base: 0.027 EUR today, manual, versus 0.009 EUR with AI routing (always-a-person lane, sampling and AI run cost).
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <article className="rounded-xl bg-[#f7f9f8] p-3">
                <p className="text-[12px] font-semibold text-[#9b2c3a]">Today, manual</p>
                <p className="mt-1 text-[24px] font-semibold leading-none tracking-tight">{perItem(point.perItemManual)}</p>
              </article>
              <article className="rounded-xl bg-[#f7f9f8] p-3">
                <p className="text-[12px] font-semibold text-[#18784c]">With AI routing</p>
                <p className="mt-1 text-[24px] font-semibold leading-none tracking-tight">{perItem(point.perItemRouted)}</p>
              </article>
            </div>
            <ScaleChart listings={listings} />
            <div className="mt-1 flex flex-wrap items-center gap-4 text-[12px] text-[#414a55]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 bg-[#9b2c3a]" /> Manual
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 bg-[#18784c]" /> AI-routed
              </span>
            </div>
            <label className="mt-3 block print:hidden">
              <span className="flex items-baseline justify-between text-[13px] font-semibold text-[#2f313f]">
                <span>Listings</span>
                <span className="tabular-nums">{grouped(listings)}</span>
              </span>
              <input
                data-testid="scale-slider"
                className="mt-2 h-1.5 w-full cursor-pointer accent-[#2b8659]"
                type="range"
                min={baseListings}
                max={BOLT_FOOD_BUSINESSES}
                step={100}
                value={listings}
                aria-valuetext={`${grouped(listings)} listings`}
                onChange={(event) => setListings(Number(event.target.value))}
              />
              <span className="mt-1 flex justify-between text-[11px] text-[#8b919a]">
                <span>Baltic base {grouped(baseListings)}</span>
                <span>50,000 businesses</span>
              </span>
            </label>
            <p className="mt-2 hidden text-[13px] font-semibold text-[#2f313f] print:block">
              Listings shown: {grouped(listings)}. {point.illustrative ? "Illustrative example." : "Baltic base."}
            </p>
            <Note>
              Past {grouped(baseListings)} listings this is an illustrative example. Bolt Food's public page says 50,000+ businesses.{" "}
              <Ext href={BOLT_FOOD_BUSINESSES_URL}>bolt.eu/en/food/merchant</Ext>
            </Note>
            <p className="mt-3 max-w-3xl text-[13px] leading-5 text-[#414a55]">
              The per-store and per-item views describe the same work at different units. €12 per review is about 450 items at €0.027 per item, in the same range as the old model. The per-store view is the headline because it matches how Ops plans capacity.
            </p>
          </div>
          <Collapse
            title="Baltics, the grounded start"
            testId="baltic-toggle"
            summary={`Net saving per month: low ${money(baltic.low.netCostSaving)}, base ${money(baltic.base.netCostSaving)}, high ${money(baltic.high.netCostSaving)}.`}
          >
            <TableWrap min="min-w-[520px]">
              <thead>
                <tr className="border-b border-[#eef0f2]">
                  <Head> </Head>
                  <Head>Low</Head>
                  <Head>Base</Head>
                  <Head>High</Head>
                </tr>
              </thead>
              <tbody>
                {(
                  [
                    ["Listings", baltic.low.listings, baltic.base.listings, baltic.high.listings, "count"],
                    ["Ops cost today", baltic.low.opsCostToday, baltic.base.opsCostToday, baltic.high.opsCostToday, "eur"],
                    ["Ops cost after", baltic.low.opsCostAfter, baltic.base.opsCostAfter, baltic.high.opsCostAfter, "eur"],
                    ["Net cost saving", baltic.low.netCostSaving, baltic.base.netCostSaving, baltic.high.netCostSaving, "eur"],
                  ] as const
                ).map(([label, low, base, high, kind]) => (
                  <tr key={label} className="border-t border-[#f3f4f6]">
                    <td className="px-3 py-2 text-[13px] text-[#414a55]">{label}</td>
                    <td className="px-3 py-2 text-[13px] tabular-nums">{kind === "eur" ? money(low) : grouped(low)}</td>
                    <td className="bg-[#f3faf6] px-3 py-2 text-[13px] font-semibold tabular-nums text-[#145c3a]">
                      {kind === "eur" ? money(base) : grouped(base)}
                    </td>
                    <td className="px-3 py-2 text-[13px] tabular-nums">{kind === "eur" ? money(high) : grouped(high)}</td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
            <ul className="mt-2 space-y-1 text-[12px] leading-5 text-[#5e6862]">
              <li>Tallinn 1,112, Riga 1,072, Vilnius 1,150 listings. Sourced, own count. Country multiplier 1.0 / 1.4 / 1.8 is an assumption.</li>
              <li>Restaurant share 61%, own count. 100 items per restaurant menu, own audit.</li>
              <li>Wages and employer taxes are sourced. Ops pay versus the average, and overhead, are assumptions.</li>
            </ul>
          </Collapse>
        </Section>

        <Section id="next" title="More choice through accurate availability" tag={<Illustrative />}>
          <p className="max-w-3xl text-[14px] leading-6 text-[#414a55]">
            A customer loses choice when a restocked item stays hidden. They lose trust when an item appears available but the store cannot fulfil it. The system needs to catch both errors.
          </p>
          <p className="mt-3 text-[15px] font-medium leading-6 text-[#2f313f]">
            How might we keep every available item easy to find and order?
          </p>
          <div className="mt-3">
            <TextTable
              headers={["Signal", "Merchant back office", "Measure"]}
              rows={[
                [
                  "Listed but sold out",
                  "Use missing-item reports, substitutions and stale feeds to flag likely stockouts. Ask staff to confirm and set a restock reminder.",
                  "Unavailable items per 1,000 ordered lines and cancellations",
                ],
                [
                  "In stock but hidden",
                  "Compare fresh stock signals with the live listing. Restore verified items unless a merchant override applies. Prompt manual stores to confirm.",
                  "Time to relist and share of verified in-stock items visible to shoppers",
                ],
                [
                  "Store under pressure",
                  "Use rejection and preparation trends to suggest capacity changes. Keep unaffected categories available.",
                  "Successful orders per open hour and unnecessary pauses",
                ],
              ]}
            />
          </div>
          <Note>
            Wolt observed one fewer order the following month for every seven orders with an item missing. Track full-basket fulfilment and 30-day repeat orders. Exclude repeat gains from ROI until a controlled test verifies them.{" "}
            <Ext href={`${WOLT_REPORT}`}>Wolt Retail Report 2026, page 24</Ext>
          </Note>
          <h3 className="mb-2 mt-5 flex flex-wrap items-center gap-2 text-[15px] font-semibold text-[#2f313f]">
            Recovered orders per store
            <Sourced href={BOLT_FOOD_BUSINESSES_URL} />
          </h3>
          <p className="mb-2 max-w-3xl text-[14px] leading-6 text-[#414a55]">
            Bolt Food reports 50,000+ businesses. For illustration, assume 25,000 existing locations participate for 52 weeks. At €20 per basket and 10% contribution.
          </p>
          <TextTable
            headers={["Net orders per store per week", "Annual orders", "GMV", "Commission", "Contribution¹"]}
            rows={[
              ["0.25 (low)", "325,000", "€6.5m", "€1.3m", "€650k"],
              ["0.50 (base)", "650,000", "€13m", "€2.6m", "€1.3m"],
              ["1.00 (high)", "1,300,000", "€26m", "€5.2m", "€2.6m"],
            ]}
          />
          <Note>
            ¹ Before program costs. At an illustrative €1m annual cost including rollout, break-even is 0.385 additional orders per location per week. Low: net -€350k, ROI -35%. Base: net €300k, ROI 30%. High: net €1.6m, ROI 160%. This assumes full-year coverage.
          </Note>
          <p className="mt-3 max-w-3xl text-[14px] leading-6 text-[#414a55]">
            Pilot by delivery zone. Compare total successful orders against matched control zones to capture shifts between stores. Exclude new launches from the availability cohort and check for overlap before combining returns. Expand where local margin covers costs and customers see more genuine choice.
          </p>
          <p className="mt-2 text-[13px]">
            <Sourced href={DOORDASH_INVENTORY} />{" "}
            <Ext href={DOORDASH_INVENTORY}>DoorDash inventory and stock prediction</Ext>
          </p>
        </Section>

        <Section id="combined" title="Both opportunities together" tag={<Illustrative />}>
          <ScenarioTable rows={COMBINED_ROWS} selected={scenario} />
          <Note>
            New launches are excluded from the availability cohort, so the orders are not counted twice. The two programs may still share platform work, which could lower combined cost. Ops capacity is left out of both.
          </Note>
          <p className="mt-3 max-w-3xl text-[14px] leading-6 text-[#2f313f]">
            In the base case, both opportunities together return about €2.25m of contribution on €1.6m of program cost. The low case loses money, so the pilot has to show that the extra orders are real and net new.
          </p>
          <h3 className="mb-2 mt-5 text-[15px] font-semibold text-[#2f313f]">Sources</h3>
          <ul className="space-y-1.5 text-[13px] leading-5 text-[#414a55]">
            <li>
              <Ext href={WOLT_REPORT}>Wolt Retail Report 2026</Ext>
            </li>
            <li>
              <Ext href={IGA_STORY}>DoorDash, IGA Nollamara</Ext>
            </li>
            <li>
              <Ext href={DOORDASH_MENU}>DoorDash menu transcription</Ext>
            </li>
            <li>
              <Ext href={UBER_RETAIL}>Uber Eats, from restaurants to retail</Ext>
            </li>
            <li>
              <Ext href={DOORDASH_INVENTORY}>DoorDash, LLMs for retail shopping</Ext>
            </li>
            <li>
              <Ext href={BOLT_FOOD_BUSINESSES_URL}>Bolt Food merchants, 50,000+ businesses</Ext>
            </li>
            <li>
              <Ext href={PARTNER_TERMS}>Bolt Food partner terms, Estonia (from 26.08.2025), §5.3</Ext>
            </li>
            <li>Baltic audit: own public-page audit, 15 December 2026.</li>
          </ul>
        </Section>

        <p className="text-center text-[11px] leading-4 text-[#8b919a]">
          Illustrative data. This prototype is not affiliated with Bolt.
        </p>
      </div>
      <CaseNav active={active} onJump={jump} vertical className="no-print sticky top-3 hidden self-start lg:block" />
    </div>
  );
}

function NumberCard({ figure, label }: { figure: string; label: string }) {
  return (
    <article className="flex flex-col rounded-2xl border border-[#e6e8eb] bg-white p-4">
      <p className={`stat font-semibold tracking-tight text-[#2f313f] ${figure.length > 8 ? "text-[22px] leading-tight" : "text-[26px] leading-none"}`}>{figure}</p>
      <p className="mt-2 text-[13px] leading-5 text-[#414a55]">{label}</p>
    </article>
  );
}

function HeatCell({ value }: { value: number }) {
  return (
    <td className="px-2 py-2">
      <span className={`heat flex h-8 items-center justify-end rounded-lg px-2 text-[13px] font-semibold tabular-nums ${heat(value)}`}>
        {value.toFixed(1)}%
      </span>
    </td>
  );
}

function Driver({ n, title, formula, track }: { n: string; title: string; formula: string; track: string }) {
  return (
    <article className="rounded-2xl border border-[#e6e8eb] bg-white p-4">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-[#8b919a]">{n}</p>
      <h3 className="mt-1 text-[15px] font-semibold text-[#2f313f]">{title}</h3>
      <p className="mt-2 text-[13px] font-medium leading-5 text-[#2f313f]">{formula}</p>
      <p className="mt-2 text-[13px] leading-5 text-[#414a55]">{track}</p>
    </article>
  );
}

function Lane({ n, title, body }: { n: string; title: string; body: string }) {
  return (
    <article className="rounded-2xl border border-[#e6e8eb] bg-white p-4">
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#2f313f] text-[12px] font-semibold text-white">
        {n}
      </span>
      <h3 className="mt-3 text-[15px] font-semibold text-[#2f313f]">{title}</h3>
      <p className="mt-2 text-[13px] leading-5 text-[#414a55]">{body}</p>
    </article>
  );
}

function compactEur(n: number): string {
  if (n >= 1000) return `${Math.round(n / 1000)}k`;
  return String(Math.round(n));
}

function ScaleChart({ listings }: { listings: number }) {
  const series = scaleSeries(28);
  const maxY = 50_000;
  const minX = series[0].listings;
  const maxX = series[series.length - 1].listings;
  const width = 640;
  const height = 188;
  const pad = { l: 64, r: 8, t: 16, b: 22 };
  const xOf = (value: number) => pad.l + ((value - minX) / (maxX - minX)) * (width - pad.l - pad.r);
  const yOf = (value: number) => pad.t + (1 - value / maxY) * (height - pad.t - pad.b);
  const path = (key: "manualCost" | "routedCost") =>
    series
      .map((row, index) => `${index === 0 ? "M" : "L"}${xOf(row.listings).toFixed(1)},${yOf(row[key]).toFixed(1)}`)
      .join(" ");
  const here = scalePoint(listings);
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="mt-3 h-[180px] w-full"
      role="img"
      aria-label="Monthly review cost in EUR per month against listings. Manual rises in a straight line. AI-routed rises more slowly."
    >
      <text
        data-testid="scale-unit"
        x={14}
        y={height / 2}
        fontSize="11"
        fill="#5e6862"
        textAnchor="middle"
        transform={`rotate(-90 14 ${height / 2})`}
      >
        EUR per month
      </text>
      {[0, maxY / 2, maxY].map((tick) => (
        <g key={tick}>
          <line x1={pad.l} x2={width - pad.r} y1={yOf(tick)} y2={yOf(tick)} stroke="#eef0f2" />
          <text x={pad.l - 6} y={yOf(tick) + 3} textAnchor="end" fontSize="10" fill="#8b919a">
            {compactEur(tick)}
          </text>
        </g>
      ))}
      <path d={path("manualCost")} fill="none" stroke="#9b2c3a" strokeWidth="2.5" />
      <path d={path("routedCost")} fill="none" stroke="#18784c" strokeWidth="2.5" />
      <line x1={xOf(listings)} x2={xOf(listings)} y1={pad.t} y2={height - pad.b} stroke="#2f313f" strokeDasharray="3 3" />
      <circle cx={xOf(listings)} cy={yOf(here.manualCost)} r="3.5" fill="#9b2c3a" />
      <circle cx={xOf(listings)} cy={yOf(here.routedCost)} r="3.5" fill="#18784c" />
      <text x={pad.l} y={height - 6} fontSize="10" fill="#8b919a">
        {grouped(minX)}
      </text>
      <text x={width - pad.r} y={height - 6} textAnchor="end" fontSize="10" fill="#8b919a">
        50,000
      </text>
    </svg>
  );
}
