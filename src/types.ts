export type Tab = "case" | "merchant" | "ops";
export type Phase = "start" | "reading" | "draft" | "sent";
export type Filter = "all" | "red" | "yellow" | "tip";
export type Source = "link" | "photo" | "sheet";
export type Category =
  | "Breakfast"
  | "Bowls"
  | "Burgers"
  | "Meals"
  | "Drinks"
  | "Desserts";

export type SatayChoice = {
  allergens: string[];
  via: "confirm" | "edit";
};

export type OpsStatus = "pending" | "approved" | "sent-back";
export type OpsView = "merchants" | "items" | "rules" | "other";
export type MerchantFilter = "waiting" | "chain" | "apps" | "new" | "rating" | "hold";
export type MerchantSort = "priority" | "waiting" | "gmv";
export type DescChoice = "open" | "accepted";
export type PhotoChoice = "open" | "added" | "kept";

export type QueueMerchant = {
  id: string;
  rank: number;
  name: string;
  gmv: number;
  orders: number;
  waitHours: number;
  branches: number;
  presence: string;
  presenceKind: "apps" | "new" | "site";
  chain: boolean;
  rating: number | null;
  flags: number;
  score: number;
  coverage: string;
};

export type OpsRecord = {
  status: OpsStatus;
  note: string;
};

export type MerchantHold = {
  note: string;
};

export type State = {
  tab: Tab;
  whyOpen: boolean;
  phase: Phase;
  source: Source | null;
  sourceDetail: string;
  readStep: number;
  cucumber: null | "fixed" | "kept" | "edited";
  latte: null | "fixed" | "kept" | "edited";
  caesar: null | "merged" | "kept";
  salmon: null | "few" | "kept";
  satay: null | SatayChoice;
  satayEditing: boolean;
  satayDraft: string[];
  burger: null | "copied";
  translations: Record<string, boolean>;
  filter: Filter;
  confirmDismissed: boolean;
  ops: Record<string, OpsRecord>;
  sendBackFor: string | null;
  noteDraft: string;
  opsView: OpsView;
  opsMerchant: string | null;
  rankOpen: string | null;
  merchantFilters: MerchantFilter[];
  merchantSort: MerchantSort;
  scoreNoteOpen: boolean;
  descStatus: Record<string, DescChoice>;
  descText: Record<string, string>;
  photoStatus: Record<string, PhotoChoice>;
  addon: "open" | "added";
  addonLabel: string;
  combo: "open" | "created";
  comboName: string;
  comboCents: number;
  kookMoved: boolean;
  toast: string;
  guideStep: 0 | 1 | 2 | 3;
  flagStatus: Record<string, "approved" | "rejected" | "edited">;
  flagNote: Record<string, string>;
  itemEdits: Record<string, ItemEdit>;
  approvedMerchants: string[];
  merchantHolds: Record<string, MerchantHold>;
  recommendations: Record<string, "applied" | "skipped">;
  classicAllergens: string[] | null;
  mealAllergens: string[] | null;
};

export type ItemEdit = { name: string; cents: number };

export type Action =
  | { type: "tab"; tab: Tab }
  | { type: "why" }
  | { type: "replay" }
  | { type: "start-read"; source: Source; detail?: string }
  | { type: "read-step"; step: number }
  | { type: "draft-ready" }
  | { type: "fix-cucumber" }
  | { type: "keep-cucumber" }
  | { type: "fix-latte" }
  | { type: "keep-latte" }
  | { type: "merge-caesar" }
  | { type: "confirm-satay" }
  | { type: "open-satay-edit" }
  | { type: "toggle-satay-allergen"; allergen: string }
  | { type: "save-satay" }
  | { type: "cancel-satay" }
  | { type: "copy-burger" }
  | { type: "fill-translation"; id: string }
  | { type: "fill-all-translations" }
  | { type: "reopen"; id: string }
  | { type: "send" }
  | { type: "dismiss-confirm" }
  | { type: "show-confirm" }
  | { type: "filter"; filter: Filter }
  | { type: "approve"; id: string }
  | { type: "undo-ops"; id: string }
  | { type: "open-send-back"; id: string }
  | { type: "set-note"; note: string }
  | { type: "cancel-send-back" }
  | { type: "confirm-send-back" }
  | { type: "ops-view"; view: OpsView }
  | { type: "open-review"; id: string }
  | { type: "toggle-rank"; id: string }
  | { type: "toggle-merchant-filter"; filter: MerchantFilter }
  | { type: "merchant-sort"; sort: MerchantSort }
  | { type: "toggle-score-note" }
  | { type: "set-desc-text"; id: string; text: string }
  | { type: "accept-desc"; id: string }
  | { type: "accept-desc-group" }
  | { type: "add-photo"; id: string }
  | { type: "keep-photo"; id: string }
  | { type: "add-photo-group" }
  | { type: "keep-photo-group" }
  | { type: "set-addon-label"; label: string }
  | { type: "add-addon" }
  | { type: "set-combo-name"; name: string }
  | { type: "set-combo-cents"; cents: number }
  | { type: "create-combo" }
  | { type: "move-kook" }
  | { type: "accept-all-suggestions" }
  | { type: "reopen-suggestion"; id: string }
  | { type: "toast"; message: string }
  | { type: "guide-next" }
  | { type: "guide-skip" }
  | { type: "guide-show" }
  | { type: "set-flag"; id: string; status: "approved" | "rejected" | "edited"; note?: string }
  | { type: "save-item"; id: string; name: string; cents: number }
  | { type: "keep-caesar" }
  | { type: "set-salmon"; choice: "few" | "kept" }
  | { type: "approve-merchants"; ids: string[]; message: string }
  | { type: "approve-fixes"; ids: string[] }
  | { type: "set-recommendation"; id: string; choice: "applied" | "skipped"; name?: string; cents?: number }
  | { type: "confirm-allergens"; id: "satay" | "meal" | "classic"; allergens: string[] }
  | { type: "finish-merchant-review"; merchantId: string; name: string; flagIds: string[]; live: boolean }
  | { type: "send-back-merchant"; merchantId: string; name: string; note: string };

export type MenuItem = {
  id: string;
  category: Category;
  name: string;
  cents: number;
  unit?: "kg";
  tip?: "photo" | "description";
  kind?:
    | "cucumber"
    | "latte"
    | "caesar"
    | "caesar-dup"
    | "satay"
    | "burger"
    | "salmon"
    | "classic";
  translationId?: string;
  translationEn?: string;
  allergens?: string[];
  availability?: "sold-out-today" | "sold-out";
  diet?: string[];
};

export type ReviewId =
  | "satay"
  | "burger"
  | "kook"
  | "salmon"
  | "cucumber"
  | "latte";

export type ReviewItem = {
  id: ReviewId;
  name: string;
  priceLabel: string;
  category: string;
  flagged: string;
  evidence: string;
  confidence: number;
  merchantDid: string;
  prefill: string;
  allergenRule: boolean;
};
