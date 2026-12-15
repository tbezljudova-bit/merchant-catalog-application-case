import { useState, type ReactNode } from "react";
import { DESCRIPTION_SUGGESTIONS, PHOTO_SUGGESTIONS } from "../data";
import { canEdit, ideaCount, money, sellCount } from "../logic";
import { useStore } from "../store";
import { NewTag } from "./Compare";
import { Btn } from "./ui";

export function Suggestions() {
  const { state, dispatch } = useStore();
  const [oneByOne, setOneByOne] = useState(false);
  const [editor, setEditor] = useState<string | null>(null);
  const editable = canEdit(state);
  const sell = sellCount(state);
  const ideas = ideaCount(state);
  const descOpen = DESCRIPTION_SUGGESTIONS.filter((item) => state.descStatus[item.id] !== "accepted");
  const photoOpen = PHOTO_SUGGESTIONS.filter((item) => state.photoStatus[item.id] === "open");
  const photosAdded = PHOTO_SUGGESTIONS.filter((item) => state.photoStatus[item.id] === "added").length;
  const photosKept = PHOTO_SUGGESTIONS.filter((item) => state.photoStatus[item.id] === "kept").length;
  const title =
    sell === 0
      ? "Descriptions and photos are set"
      : sell === 1
        ? "1 suggestion to help this menu sell"
        : `${sell} suggestions to help this menu sell`;

  return (
    <section className="bg-[#f6fbf8] px-2.5 py-2" data-testid="suggestions">
      <div>
        <div className="min-w-0">
          <h4 className="flex flex-wrap items-center gap-1.5 text-[13px] font-semibold leading-4" data-testid="suggestion-title">
            {title}
            <NewTag />
          </h4>
          <p className="text-[11px] leading-4 text-[#5e6862]">
            Ranked by impact. Optional. Only red rows block send. Example.
          </p>
        </div>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          <Btn
            data-testid="accept-all-suggestions"
            disabled={!editable || sell + ideas === 0}
            onClick={() => dispatch({ type: "accept-all-suggestions" })}
          >
            Accept all
          </Btn>
          <Btn
            tone="secondary"
            data-testid="review-one-by-one"
            aria-pressed={oneByOne}
            onClick={() => setOneByOne((value) => !value)}
          >
            {oneByOne ? "Show groups" : "Review one by one"}
          </Btn>
        </div>
      </div>
      <div className="mt-1.5 space-y-1">
        <Group
          testId="suggestion-descriptions"
          title="1. Descriptions"
          body={
            descOpen.length === 0
              ? "Descriptions added."
              : `${descOpen.length} ${descOpen.length === 1 ? "item has" : "items have"} none. Example: Chicken satay bowl.`
          }
        >
          {editable && descOpen.length > 0 && (
            <>
              <Btn data-testid="accept-descriptions" onClick={() => dispatch({ type: "accept-desc-group" })}>
                Accept
              </Btn>
              <Btn
                tone="secondary"
                data-testid="edit-satay-description"
                onClick={() => setEditor(editor === "d-satay" ? null : "d-satay")}
              >
                Edit
              </Btn>
            </>
          )}
          {editable && descOpen.length === 0 && (
            <TextButton testId="reopen-descriptions" onClick={() => dispatch({ type: "reopen-suggestion", id: "desc-all" })}>
              Change
            </TextButton>
          )}
        </Group>
        {editor === "d-satay" && state.descStatus["d-satay"] === "open" && (
          <Field
            testId="satay-description-input"
            label="Description for Chicken satay bowl"
            value={state.descText["d-satay"]}
            onChange={(text) => dispatch({ type: "set-desc-text", id: "d-satay", text })}
          />
        )}
        {oneByOne &&
          DESCRIPTION_SUGGESTIONS.map((item) => {
            const accepted = state.descStatus[item.id] === "accepted";
            return (
              <ItemLine key={item.id} testId={`desc-${item.id}`}>
                <p className="text-[13px] font-medium">{item.name}</p>
                {editor === item.id && !accepted ? (
                  <Field
                    testId={`desc-input-${item.id}`}
                    label={`Description for ${item.name}`}
                    value={state.descText[item.id]}
                    onChange={(text) => dispatch({ type: "set-desc-text", id: item.id, text })}
                  />
                ) : (
                  <p className="text-[12px] leading-4 text-[#5e6862]">{state.descText[item.id]}</p>
                )}
                {editable && !accepted && (
                  <div className="mt-1.5 flex gap-1.5">
                    <Btn data-testid={`accept-${item.id}`} onClick={() => dispatch({ type: "accept-desc", id: item.id })}>
                      Accept
                    </Btn>
                    <Btn tone="secondary" onClick={() => setEditor(editor === item.id ? null : item.id)}>
                      Edit
                    </Btn>
                  </div>
                )}
                {accepted && (
                  <p className="mt-1 text-[12px] text-[#1F7A4D]">
                    Added.
                    {editable && (
                      <TextButton onClick={() => dispatch({ type: "reopen-suggestion", id: item.id })}>
                        Change
                      </TextButton>
                    )}
                  </p>
                )}
              </ItemLine>
            );
          })}

        <Group
          testId="suggestion-photos"
          title="2. Photos"
          body={
            photoOpen.length === 0
              ? `${photosAdded} added. ${photosKept} kept as placeholders.`
              : `${photoOpen.length} ${photoOpen.length === 1 ? "item has" : "items have"} no photo.`
          }
        >
          {editable && photoOpen.length > 0 && (
            <>
              <Btn data-testid="add-photos" onClick={() => dispatch({ type: "add-photo-group" })}>
                Add photo
              </Btn>
              <Btn tone="secondary" data-testid="keep-photos" onClick={() => dispatch({ type: "keep-photo-group" })}>
                Keep placeholder
              </Btn>
            </>
          )}
          {editable && photoOpen.length === 0 && (
            <TextButton testId="reopen-photos" onClick={() => dispatch({ type: "reopen-suggestion", id: "photo-all" })}>
              Change
            </TextButton>
          )}
        </Group>
        {oneByOne &&
          PHOTO_SUGGESTIONS.map((item) => {
            const choice = state.photoStatus[item.id];
            return (
              <ItemLine key={item.id} testId={`photo-${item.id}`}>
                <p className="text-[13px] font-medium">{item.name}</p>
                <p className="text-[12px] text-[#5e6862]">
                  {choice === "added" ? "Photo added." : choice === "kept" ? "Placeholder kept." : "No photo yet."}
                </p>
                {editable && choice === "open" && (
                  <div className="mt-1.5 flex gap-1.5">
                    <Btn data-testid={`add-${item.id}`} onClick={() => dispatch({ type: "add-photo", id: item.id })}>
                      Add photo
                    </Btn>
                    <Btn tone="secondary" onClick={() => dispatch({ type: "keep-photo", id: item.id })}>
                      Keep placeholder
                    </Btn>
                  </div>
                )}
                {editable && choice !== "open" && (
                  <TextButton onClick={() => dispatch({ type: "reopen-suggestion", id: item.id })}>Change</TextButton>
                )}
              </ItemLine>
            );
          })}

        <Group
          testId="suggestion-addon"
          title="3. Add-ons"
          body={
            state.addon === "added"
              ? `Added: ${state.addonLabel}`
              : `Burgers: add ${state.addonLabel}. Example.`
          }
        >
          {editable && state.addon === "open" && (
            <>
              <Btn data-testid="add-addon" onClick={() => dispatch({ type: "add-addon" })}>
                Add
              </Btn>
              <Btn tone="secondary" data-testid="edit-addon" onClick={() => setEditor(editor === "addon" ? null : "addon")}>
                Edit
              </Btn>
            </>
          )}
          {editable && state.addon === "added" && (
            <TextButton testId="reopen-addon" onClick={() => dispatch({ type: "reopen-suggestion", id: "addon" })}>
              Change
            </TextButton>
          )}
        </Group>
        {editor === "addon" && state.addon === "open" && (
          <Field
            testId="addon-input"
            label="Add-on"
            value={state.addonLabel}
            onChange={(text) => dispatch({ type: "set-addon-label", label: text })}
          />
        )}

        <Group
          testId="suggestion-combo"
          title="4. Combos"
          body={
            state.combo === "created"
              ? `Created: ${state.comboName}, ${money(state.comboCents)} EUR`
              : `Create a ${state.comboName} meal at ${money(state.comboCents)} EUR? Example.`
          }
        >
          {editable && state.combo === "open" && (
            <>
              <Btn data-testid="create-combo" onClick={() => dispatch({ type: "create-combo" })}>
                Create
              </Btn>
              <Btn tone="secondary" data-testid="edit-combo" onClick={() => setEditor(editor === "combo" ? null : "combo")}>
                Edit
              </Btn>
            </>
          )}
          {editable && state.combo === "created" && (
            <TextButton testId="reopen-combo" onClick={() => dispatch({ type: "reopen-suggestion", id: "combo" })}>
              Change
            </TextButton>
          )}
        </Group>
        {editor === "combo" && state.combo === "open" && (
          <div className="grid gap-2 rounded-xl border border-[#e4e7e5] bg-white px-3 py-2 sm:grid-cols-2">
            <label className="text-[12px] text-[#3c4741]">
              Meal name
              <input
                data-testid="combo-name-input"
                value={state.comboName}
                onChange={(event) => dispatch({ type: "set-combo-name", name: event.target.value })}
                className="mt-1 h-8 w-full rounded-lg border border-[#e1e4e2] px-2 text-[13px] outline-none focus:border-[#2A9B63]"
              />
            </label>
            <label className="text-[12px] text-[#3c4741]">
              Price, EUR
              <input
                data-testid="combo-price-input"
                value={money(state.comboCents)}
                onChange={(event) => {
                  const cents = parseMoney(event.target.value);
                  if (cents) dispatch({ type: "set-combo-cents", cents });
                }}
                className="mt-1 h-8 w-full rounded-lg border border-[#e1e4e2] px-2 text-[13px] outline-none focus:border-[#2A9B63]"
              />
            </label>
          </div>
        )}

        <Group
          testId="suggestion-category"
          title="5. Categories"
          body={
            state.kookMoved
              ? "Kohupiimakook moved from Bowls to Desserts."
              : "Move Kohupiimakook from Bowls to Desserts."
          }
        >
          {editable && !state.kookMoved && (
            <Btn data-testid="move-kook" onClick={() => dispatch({ type: "move-kook" })}>
              Move
            </Btn>
          )}
          {editable && state.kookMoved && (
            <TextButton testId="reopen-kook" onClick={() => dispatch({ type: "reopen-suggestion", id: "kook" })}>
              Change
            </TextButton>
          )}
        </Group>
      </div>
    </section>
  );
}

function parseMoney(value: string): number | null {
  const cleaned = value.replace(/[^\d,.]/g, "").replace(",", ".");
  if (!cleaned) return null;
  const amount = Number(cleaned);
  if (!Number.isFinite(amount) || amount <= 0) return null;
  return Math.round(amount * 100);
}

function Group({
  title,
  body,
  children,
  testId,
}: {
  title: string;
  body: string;
  children?: ReactNode;
  testId: string;
}) {
  return (
    <div data-testid={testId} className="rounded-xl border border-[#e4e7e5] bg-white px-2 py-1">
      <p className="text-[12px] leading-4">
        <span className="font-semibold">{title}. </span>
        <span className="text-[#3c4741]">{body}</span>
      </p>
      {children && (
        <div className="mt-1 flex flex-wrap gap-1 [&_button]:h-7 [&_button]:px-2.5 [&_button]:text-[12px]">
          {children}
        </div>
      )}
    </div>
  );
}

function ItemLine({ children, testId }: { children: ReactNode; testId: string }) {
  return (
    <div data-testid={testId} className="rounded-xl border border-[#e4e7e5] bg-white px-3 py-2">
      {children}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  testId,
}: {
  label: string;
  value: string;
  onChange: (text: string) => void;
  testId: string;
}) {
  return (
    <label className="block rounded-xl border border-[#e4e7e5] bg-white px-3 py-2 text-[12px] text-[#3c4741]">
      {label}
      <textarea
        data-testid={testId}
        value={value}
        rows={2}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 w-full resize-none rounded-lg border border-[#e1e4e2] px-2 py-1.5 text-[13px] outline-none focus:border-[#2A9B63]"
      />
    </label>
  );
}

function TextButton({
  children,
  onClick,
  testId,
}: {
  children: ReactNode;
  onClick: () => void;
  testId?: string;
}) {
  return (
    <button type="button" data-testid={testId} onClick={onClick} className="ml-2 font-semibold text-[#1F7A4D] underline">
      {children}
    </button>
  );
}
