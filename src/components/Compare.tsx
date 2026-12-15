import type { Tab } from "../types";

type ProductTab = Exclude<Tab, "case">;

const STRIP: Record<ProductTab, string> = {
  merchant: "Bolt already lets a merchant add a dish, send a file, or copy a menu from HubRise. The new part is the ready draft.",
  ops: "Bolt already reviews every new menu. The new part is a ranked queue, with a person on the risky rows.",
};

export function NewTag() {
  return (
    <span className="inline-flex shrink-0 items-center rounded-full bg-[#e5f6ee] px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide text-[#18784c]">
      New
    </span>
  );
}

export function CompareStrip({ tab }: { tab: ProductTab }) {
  return (
    <p data-testid={`strip-${tab}`} className="text-[13px] leading-5 text-[#5e6862]">
      {STRIP[tab]}
    </p>
  );
}
