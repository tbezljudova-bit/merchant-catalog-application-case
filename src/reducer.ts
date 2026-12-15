import {
  ADDON_LABEL,
  COMBO_NAME,
  DESCRIPTION_SUGGESTIONS,
  PHOTO_SUGGESTIONS,
  SATAY_ALLERGENS,
  TRANSLATION_IDS,
} from "./data";
import { canEdit, initialState, reviewItems } from "./logic";
import type { Action, State } from "./types";

function acceptOpenDescriptions(state: State): Pick<State, "descStatus" | "descText"> {
  const descStatus = { ...state.descStatus };
  const descText = { ...state.descText };
  for (const item of DESCRIPTION_SUGGESTIONS) {
    if (descStatus[item.id] === "accepted") continue;
    descStatus[item.id] = "accepted";
    const text = (descText[item.id] ?? "").trim();
    descText[item.id] = text || item.text;
  }
  return { descStatus, descText };
}

function fillOpenPhotos(state: State, choice: "added" | "kept"): State["photoStatus"] {
  const photoStatus = { ...state.photoStatus };
  for (const item of PHOTO_SUGGESTIONS) {
    if (photoStatus[item.id] === "open") photoStatus[item.id] = choice;
  }
  return photoStatus;
}

function patch(state: State, next: Partial<State>): State {
  return { ...state, ...next };
}

export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "tab":
      return patch(state, { tab: action.tab, toast: "" });
    case "why":
      return patch(state, { whyOpen: !state.whyOpen });
    case "replay":
      return initialState();
    case "start-read":
      if (state.phase !== "start") return state;
      return patch(state, {
        phase: "reading",
        source: action.source,
        sourceDetail: action.detail?.trim() ?? "",
        readStep: 0,
      });
    case "read-step":
      if (state.phase !== "reading") return state;
      return patch(state, { readStep: action.step });
    case "draft-ready":
      if (state.phase !== "reading") return state;
      return patch(state, {
        phase: "draft",
        readStep: 3,
        guideStep: state.guideStep === 1 ? 2 : state.guideStep,
      });
    case "fix-cucumber":
      if (!canEdit(state)) return state;
      return patch(state, { cucumber: "fixed" });
    case "keep-cucumber":
      if (!canEdit(state)) return state;
      return patch(state, { cucumber: "kept" });
    case "fix-latte":
      if (!canEdit(state)) return state;
      return patch(state, { latte: "fixed" });
    case "keep-latte":
      if (!canEdit(state)) return state;
      return patch(state, { latte: "kept" });
    case "merge-caesar":
      if (!canEdit(state)) return state;
      return patch(state, { caesar: "merged" });
    case "keep-caesar":
      if (!canEdit(state)) return state;
      return patch(state, { caesar: "kept" });
    case "set-salmon":
      if (!canEdit(state)) return state;
      return patch(state, { salmon: action.choice });
    case "save-item": {
      if (!canEdit(state)) return state;
      const itemEdits = {
        ...state.itemEdits,
        [action.id]: { name: action.name, cents: action.cents },
      };
      const next: Partial<State> = { itemEdits };
      if (action.id === "cucumber" && !state.cucumber) next.cucumber = "edited";
      if (action.id === "latte" && !state.latte) next.latte = "edited";
      return patch(state, next);
    }
    case "approve-merchants":
      return patch(state, {
        approvedMerchants: [...new Set([...state.approvedMerchants, ...action.ids])],
        toast: action.message,
      });
    case "set-recommendation": {
      if (!canEdit(state)) return state;
      const recommendations = { ...state.recommendations, [action.id]: action.choice };
      const itemEdits = { ...state.itemEdits };
      if (action.choice === "applied" && action.name && action.cents !== undefined) {
        itemEdits[action.id] = { name: action.name, cents: action.cents };
      }
      return patch(state, { recommendations, itemEdits });
    }
    case "confirm-allergens": {
      if (!canEdit(state)) return state;
      if (action.id === "satay") {
        return patch(state, {
          satay: { allergens: [...action.allergens], via: "confirm" },
          satayEditing: false,
        });
      }
      if (action.id === "meal") {
        return patch(state, { burger: "copied", mealAllergens: [...action.allergens] });
      }
      return patch(state, { classicAllergens: [...action.allergens] });
    }
    case "finish-merchant-review": {
      const flagStatus = { ...state.flagStatus };
      const ops = { ...state.ops };
      for (const id of action.flagIds) {
        if (action.live) {
          const current = ops[id]?.status;
          if (!current || current === "pending") ops[id] = { status: "approved", note: ops[id]?.note ?? "" };
        } else if (!flagStatus[id]) {
          flagStatus[id] = "approved";
        }
      }
      return patch(state, {
        flagStatus,
        ops,
        approvedMerchants: [...new Set([...state.approvedMerchants, action.merchantId])],
        opsView: "merchants",
        opsMerchant: null,
        toast: `${action.name} approved`,
      });
    }
    case "send-back-merchant": {
      const note = action.note.trim();
      if (!note) return state;
      return patch(state, {
        merchantHolds: { ...state.merchantHolds, [action.merchantId]: { note } },
        opsView: "merchants",
        opsMerchant: null,
        toast: `Sent back to ${action.name}`,
      });
    }
    case "approve-fixes": {
      if (!canEdit(state)) return state;
      return patch(state, {
        cucumber: action.ids.includes("cucumber") ? "fixed" : state.cucumber,
        latte: action.ids.includes("latte") ? "fixed" : state.latte,
        caesar: action.ids.includes("caesar-2") ? "merged" : state.caesar,
      });
    }
    case "confirm-satay":
      if (!canEdit(state)) return state;
      return patch(state, {
        satay: { allergens: [...SATAY_ALLERGENS], via: "confirm" },
        satayEditing: false,
      });
    case "open-satay-edit":
      if (!canEdit(state)) return state;
      return patch(state, {
        satayEditing: true,
        satayDraft: state.satay ? [...state.satay.allergens] : [...SATAY_ALLERGENS],
      });
    case "toggle-satay-allergen": {
      if (!canEdit(state) || !state.satayEditing) return state;
      const has = state.satayDraft.includes(action.allergen);
      const satayDraft = has
        ? state.satayDraft.filter((id) => id !== action.allergen)
        : [...state.satayDraft, action.allergen];
      return patch(state, { satayDraft });
    }
    case "save-satay":
      if (!canEdit(state) || !state.satayEditing) return state;
      return patch(state, {
        satayEditing: false,
        satay: { allergens: [...state.satayDraft], via: "edit" },
      });
    case "cancel-satay":
      return patch(state, { satayEditing: false });
    case "copy-burger":
      if (!canEdit(state)) return state;
      return patch(state, { burger: "copied" });
    case "fill-translation":
      if (!canEdit(state)) return state;
      return patch(state, {
        translations: { ...state.translations, [action.id]: true },
      });
    case "fill-all-translations": {
      if (!canEdit(state)) return state;
      const translations = { ...state.translations };
      for (const id of TRANSLATION_IDS) translations[id] = true;
      return patch(state, { translations });
    }
    case "reopen": {
      if (!canEdit(state)) return state;
      const itemEdits = { ...state.itemEdits };
      delete itemEdits[action.id];
      const recommendations = { ...state.recommendations };
      delete recommendations[action.id];
      const cleared = { itemEdits, recommendations };
      if (action.id === "cucumber") return patch(state, { ...cleared, cucumber: null });
      if (action.id === "latte") return patch(state, { ...cleared, latte: null });
      if (action.id === "caesar") return patch(state, { ...cleared, caesar: null });
      if (action.id === "satay") return patch(state, { ...cleared, satay: null, satayEditing: false });
      if (action.id === "burger" || action.id === "meal") return patch(state, { ...cleared, burger: null, mealAllergens: null });
      if (action.id === "salmon") return patch(state, { ...cleared, salmon: null });
      if (action.id === "classic") return patch(state, { ...cleared, classicAllergens: null });
      if (action.id === "fish" || action.id === "pasta") return patch(state, cleared);
      if (action.id.startsWith("tr-")) {
        return patch(state, {
          translations: { ...state.translations, [action.id]: false },
        });
      }
      return state;
    }
    case "send": {
      if (state.phase !== "draft") return state;
      if (!state.cucumber || !state.latte || !state.caesar) return state;
      const ops: State["ops"] = {};
      for (const item of reviewItems(state)) {
        ops[item.id] = { status: "pending", note: "" };
      }
      return patch(state, {
        phase: "sent",
        ops,
        confirmDismissed: false,
        satayEditing: false,
        sendBackFor: null,
      });
    }
    case "dismiss-confirm":
      return patch(state, { confirmDismissed: true });
    case "show-confirm":
      return patch(state, { confirmDismissed: false });
    case "filter":
      return patch(state, { filter: action.filter });
    case "approve": {
      if (state.phase !== "sent" || !state.ops[action.id]) return state;
      return patch(state, {
        ops: {
          ...state.ops,
          [action.id]: { status: "approved", note: "" },
        },
        sendBackFor: state.sendBackFor === action.id ? null : state.sendBackFor,
      });
    }
    case "undo-ops": {
      if (state.phase !== "sent" || !state.ops[action.id]) return state;
      return patch(state, {
        ops: {
          ...state.ops,
          [action.id]: { status: "pending", note: "" },
        },
      });
    }
    case "open-send-back": {
      if (state.phase !== "sent") return state;
      const item = reviewItems(state).find((entry) => entry.id === action.id);
      if (!item) return state;
      return patch(state, { sendBackFor: action.id, noteDraft: item.prefill });
    }
    case "set-note":
      return patch(state, { noteDraft: action.note });
    case "cancel-send-back":
      return patch(state, { sendBackFor: null });
    case "confirm-send-back": {
      if (state.phase !== "sent" || !state.sendBackFor) return state;
      const note = state.noteDraft.trim();
      if (!note) return state;
      const id = state.sendBackFor;
      return patch(state, {
        ops: {
          ...state.ops,
          [id]: { status: "sent-back", note },
        },
        sendBackFor: null,
      });
    }
    case "ops-view":
      return patch(state, {
        opsView: action.view,
        opsMerchant: action.view === "merchants" ? null : state.opsMerchant,
      });
    case "open-review":
      if (action.id === "luni") {
        return patch(state, { opsView: "items", opsMerchant: "luni", rankOpen: null });
      }
      return patch(state, { opsView: "other", opsMerchant: action.id, rankOpen: null });
    case "toggle-rank":
      return patch(state, { rankOpen: state.rankOpen === action.id ? null : action.id });
    case "toggle-merchant-filter": {
      const has = state.merchantFilters.includes(action.filter);
      return patch(state, {
        merchantFilters: has
          ? state.merchantFilters.filter((item) => item !== action.filter)
          : [...state.merchantFilters, action.filter],
      });
    }
    case "merchant-sort":
      return patch(state, { merchantSort: action.sort });
    case "toggle-score-note":
      return patch(state, { scoreNoteOpen: !state.scoreNoteOpen });
    case "set-desc-text": {
      if (!canEdit(state) || state.descStatus[action.id] !== "open") return state;
      return patch(state, {
        descText: { ...state.descText, [action.id]: action.text.slice(0, 180) },
      });
    }
    case "accept-desc": {
      if (!canEdit(state) || state.descStatus[action.id] !== "open") return state;
      const item = DESCRIPTION_SUGGESTIONS.find((entry) => entry.id === action.id);
      if (!item) return state;
      const text = (state.descText[item.id] ?? "").trim() || item.text;
      return patch(state, {
        descStatus: { ...state.descStatus, [item.id]: "accepted" },
        descText: { ...state.descText, [item.id]: text },
      });
    }
    case "accept-desc-group":
      if (!canEdit(state)) return state;
      return patch(state, acceptOpenDescriptions(state));
    case "add-photo": {
      if (!canEdit(state)) return state;
      const current = state.photoStatus[action.id] ?? "open";
      if (current !== "open") return state;
      return patch(state, { photoStatus: { ...state.photoStatus, [action.id]: "added" } });
    }
    case "keep-photo": {
      if (!canEdit(state)) return state;
      const current = state.photoStatus[action.id] ?? "open";
      if (current !== "open") return state;
      return patch(state, { photoStatus: { ...state.photoStatus, [action.id]: "kept" } });
    }
    case "add-photo-group":
      if (!canEdit(state)) return state;
      return patch(state, { photoStatus: fillOpenPhotos(state, "added") });
    case "keep-photo-group":
      if (!canEdit(state)) return state;
      return patch(state, { photoStatus: fillOpenPhotos(state, "kept") });
    case "set-addon-label": {
      if (!canEdit(state) || state.addon !== "open") return state;
      return patch(state, { addonLabel: action.label.slice(0, 80) });
    }
    case "add-addon": {
      if (!canEdit(state) || state.addon !== "open") return state;
      const label = state.addonLabel.trim() || ADDON_LABEL;
      return patch(state, { addon: "added", addonLabel: label });
    }
    case "set-combo-name": {
      if (!canEdit(state) || state.combo !== "open") return state;
      return patch(state, { comboName: action.name.slice(0, 80) });
    }
    case "set-combo-cents": {
      if (!canEdit(state) || state.combo !== "open") return state;
      if (!Number.isFinite(action.cents) || action.cents <= 0 || action.cents > 100000) return state;
      return patch(state, { comboCents: Math.round(action.cents) });
    }
    case "create-combo": {
      if (!canEdit(state) || state.combo !== "open") return state;
      const name = state.comboName.trim() || COMBO_NAME;
      return patch(state, { combo: "created", comboName: name });
    }
    case "move-kook":
      if (!canEdit(state) || state.kookMoved) return state;
      return patch(state, { kookMoved: true });
    case "accept-all-suggestions": {
      if (!canEdit(state)) return state;
      return patch(state, {
        ...acceptOpenDescriptions(state),
        photoStatus: fillOpenPhotos(state, "added"),
        addon: "added",
        addonLabel: state.addonLabel.trim() || ADDON_LABEL,
        combo: "created",
        comboName: state.comboName.trim() || COMBO_NAME,
        kookMoved: true,
      });
    }
    case "reopen-suggestion": {
      if (!canEdit(state)) return state;
      if (action.id === "desc-all") {
        return patch(state, {
          descStatus: Object.fromEntries(DESCRIPTION_SUGGESTIONS.map((item) => [item.id, "open"])),
        });
      }
      if (action.id === "photo-all") {
        return patch(state, {
          photoStatus: Object.fromEntries(PHOTO_SUGGESTIONS.map((item) => [item.id, "open"])),
        });
      }
      if (action.id === "addon") return patch(state, { addon: "open" });
      if (action.id === "combo") return patch(state, { combo: "open" });
      if (action.id === "kook") return patch(state, { kookMoved: false });
      if (action.id.startsWith("d-") && state.descStatus[action.id]) {
        return patch(state, { descStatus: { ...state.descStatus, [action.id]: "open" } });
      }
      if (action.id.startsWith("p-") && state.photoStatus[action.id]) {
        return patch(state, { photoStatus: { ...state.photoStatus, [action.id]: "open" } });
      }
      if (state.photoStatus[action.id]) {
        return patch(state, { photoStatus: { ...state.photoStatus, [action.id]: "open" } });
      }
      return state;
    }
    case "toast":
      return patch(state, { toast: action.message });
    case "guide-next":
      if (state.guideStep === 0) return state;
      return patch(state, { guideStep: state.guideStep === 3 ? 0 : ((state.guideStep + 1) as 2 | 3) });
    case "guide-skip":
      return patch(state, { guideStep: 0 });
    case "guide-show":
      return patch(state, { guideStep: state.phase === "start" || state.phase === "reading" ? 1 : 2 });
    case "set-flag":
      return patch(state, {
        flagStatus: { ...state.flagStatus, [action.id]: action.status },
        flagNote:
          action.note === undefined
            ? state.flagNote
            : { ...state.flagNote, [action.id]: action.note },
      });
    default:
      return state;
  }
}
