import { type Dispatch, type FormEvent, useId, useState } from "react";
import { dedicationLabel } from "../../app/labels";
import { Button, ConfirmButton, Icon, IconButton } from "../../app/ui";
import {
  type CeremonyAction,
  DEDICATION_PRESETS,
  type HostRole,
  MAX_SLICES,
  planAddition,
  type Setup,
} from "../../domain/ceremony";
import { parseNames } from "../../domain/parseNames";
import { randomInt, shuffle } from "../../domain/random";
import { useLocale } from "../../i18n";

type Props = { setup: Setup; dispatch: Dispatch<CeremonyAction> };

const HOST_ROLES: HostRole[] = ["kum", "kuma", "domakjin", "domakjinka"];

const sliceTotal = (setup: Setup) => setup.participants.length + setup.dedications.length;

export function SetupPanel({ setup, dispatch }: Props) {
  const { t } = useLocale();
  const total = sliceTotal(setup);
  const hasGuests = setup.participants.length > 0;
  const startHintId = useId();

  return (
    <>
      <HostRolePicker role={setup.hostRole} dispatch={dispatch} />
      <Guests setup={setup} dispatch={dispatch} />
      <Dedications setup={setup} dispatch={dispatch} />

      <div className="space-y-3 border-t border-thread/15 pt-6">
        <Button
          variant="primary"
          className="w-full"
          disabled={!hasGuests}
          aria-describedby={hasGuests ? undefined : startHintId}
          onClick={() => dispatch({ type: "start", coinIndex: randomInt(total) })}
        >
          {t.start}
        </Button>
        {total > 0 && (
          <p className="text-center text-sm text-thread-soft">{t.sliceCount(total, MAX_SLICES)}</p>
        )}
        {!hasGuests && (
          <p id={startHintId} className="text-center text-sm text-thread-soft">
            {t.startNeedsGuest}
          </p>
        )}
      </div>
    </>
  );
}

function HostRolePicker({ role, dispatch }: { role: HostRole; dispatch: Props["dispatch"] }) {
  const { t } = useLocale();
  return (
    <fieldset>
      <legend className="mb-3 font-display text-xl font-bold">{t.hostQuestion}</legend>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))] gap-2">
        {HOST_ROLES.map((option) => (
          <label
            key={option}
            className="cursor-pointer rounded-full border-2 border-thread/20 px-3 py-1.5 text-center font-medium has-checked:border-vez has-checked:bg-vez has-checked:text-linen has-focus-visible:outline-3 has-focus-visible:outline-coin-light"
          >
            <input
              type="radio"
              name="host-role"
              value={option}
              checked={role === option}
              onChange={() => dispatch({ type: "setHostRole", role: option })}
              className="sr-only"
            />
            {t.roles[option]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Guests({ setup, dispatch }: Props) {
  const { t } = useLocale();
  const headingId = useId();
  const [name, setName] = useState("");
  const [status, setStatus] = useState("");
  const full = sliceTotal(setup) >= MAX_SLICES;
  const { participants } = setup;

  /** Adds the names that fit and returns what was skipped. */
  function addNames(names: string[]) {
    const plan = planAddition(setup, names);
    if (plan.accepted.length) {
      dispatch({
        type: "addParticipants",
        participants: plan.accepted.map((n) => ({ id: crypto.randomUUID(), name: n })),
      });
    }
    return plan;
  }

  function addOne(event: FormEvent) {
    event.preventDefault();
    const plan = addNames([name]);
    setStatus(plan.duplicates[0] ? t.alreadyAtTable(plan.duplicates[0]) : "");
    if (plan.accepted.length) setName("");
  }

  function addMany(text: string) {
    const { names, skippedBlank } = parseNames(text);
    const plan = addNames(names);
    setStatus(t.importReport({ ...plan, added: plan.accepted.length, skippedBlank }));
  }

  return (
    <section aria-labelledby={headingId} className="space-y-4">
      <h2 id={headingId} className="font-display text-xl font-bold">
        {t.tableHeading}
      </h2>

      <form onSubmit={addOne} className="flex gap-2">
        <label className="sr-only" htmlFor={`${headingId}-name`}>
          {t.nameLabel}
        </label>
        <input
          id={`${headingId}-name`}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t.namePlaceholder}
          autoComplete="off"
          disabled={full}
          className="min-w-0 flex-1 rounded-full border-2 border-thread/20 bg-white/70 px-4 py-2 placeholder:text-thread-soft/70 focus:border-vez focus:outline-none disabled:opacity-60"
        />
        <Button type="submit" disabled={full}>
          {t.add}
        </Button>
      </form>
      {full && <p className="text-sm font-medium text-vez">{t.tableFull(MAX_SLICES)}</p>}

      <ImportPanel onImport={addMany} disabled={full} />

      <p role="status" className="text-sm text-vez empty:hidden">
        {status}
      </p>

      {participants.length === 0 ? (
        <p className="text-thread-soft italic">{t.emptyTable}</p>
      ) : (
        <ol
          aria-labelledby={headingId}
          className="list-decimal space-y-1 pl-8 marker:font-display marker:font-bold marker:text-vez"
        >
          {participants.map((person, index) => (
            <li key={person.id} className="pl-1">
              <div className="flex items-center gap-1 border-b border-dotted border-thread/20 py-1">
                <span className="flex-1 break-words text-lg">{person.name}</span>
                <IconButton
                  label={t.moveUp(person.name)}
                  disabled={index === 0}
                  onClick={() => dispatch({ type: "moveParticipant", id: person.id, offset: -1 })}
                >
                  <Icon.up />
                </IconButton>
                <IconButton
                  label={t.moveDown(person.name)}
                  disabled={index === participants.length - 1}
                  onClick={() => dispatch({ type: "moveParticipant", id: person.id, offset: 1 })}
                >
                  <Icon.down />
                </IconButton>
                <IconButton
                  label={t.remove(person.name)}
                  onClick={() => dispatch({ type: "removeParticipant", id: person.id })}
                  className="hover:text-vez"
                >
                  <Icon.remove />
                </IconButton>
              </div>
            </li>
          ))}
        </ol>
      )}

      {participants.length > 0 && (
        <div className="flex flex-wrap items-start justify-between gap-2">
          <Button
            variant="quiet"
            disabled={participants.length < 2}
            onClick={() =>
              dispatch({ type: "reorderParticipants", ids: shuffle(participants.map((p) => p.id)) })
            }
            className="inline-flex items-center gap-2"
          >
            <Icon.shuffle />
            {t.shuffle}
          </Button>
          <ConfirmButton
            label={t.clearAll}
            question={t.confirmClearAll}
            confirmLabel={t.confirmClearYes}
            cancelLabel={t.cancel}
            onConfirm={() => {
              setStatus("");
              dispatch({ type: "resetAll" });
            }}
          />
        </div>
      )}
    </section>
  );
}

function ImportPanel({
  onImport,
  disabled,
}: {
  onImport: (text: string) => void;
  disabled: boolean;
}) {
  const { t } = useLocale();
  const id = useId();
  const [text, setText] = useState("");

  return (
    <details className="group rounded-lg border border-dashed border-thread/30 px-4 py-2 open:pb-4">
      <summary className="cursor-pointer font-medium text-thread-soft marker:text-vez">
        {t.importToggle}
      </summary>
      <div className="mt-3 space-y-3">
        <p className="text-sm text-thread-soft">{t.importHint}</p>
        <label htmlFor={`${id}-paste`} className="sr-only">
          {t.pasteLabel}
        </label>
        <textarea
          id={`${id}-paste`}
          rows={4}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full rounded-lg border-2 border-thread/20 bg-white/70 px-3 py-2 focus:border-vez focus:outline-none"
        />
        <div className="flex flex-wrap gap-2">
          <Button
            disabled={disabled || !text.trim()}
            onClick={() => {
              onImport(text);
              setText("");
            }}
          >
            {t.addList}
          </Button>
          <label className="cursor-pointer rounded-full px-4 py-1.5 font-medium text-thread-soft underline decoration-dotted underline-offset-4 hover:text-thread has-focus-visible:outline-3 has-focus-visible:outline-coin-light">
            <input
              type="file"
              accept=".csv,.txt,text/csv,text/plain"
              disabled={disabled}
              className="sr-only"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) onImport(await file.text());
              }}
            />
            {t.uploadFile}
          </label>
        </div>
      </div>
    </details>
  );
}

function Dedications({ setup, dispatch }: Props) {
  const { t } = useLocale();
  const headingId = useId();
  const [label, setLabel] = useState("");
  const full = sliceTotal(setup) >= MAX_SLICES;
  const active = new Set(setup.dedications.map((d) => d.id));
  const custom = setup.dedications.filter((d) => !("preset" in d));

  return (
    <section aria-labelledby={headingId} className="space-y-3">
      <div>
        <h2 id={headingId} className="font-display text-xl font-bold">
          {t.dedicationsHeading}
        </h2>
        <p className="text-thread-soft">{t.dedicationsHint}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {DEDICATION_PRESETS.map((preset) => {
          const on = active.has(`preset:${preset}`);
          return (
            <button
              key={preset}
              type="button"
              aria-pressed={on}
              disabled={full && !on}
              onClick={() => dispatch({ type: "togglePreset", preset })}
              className="rounded-full border-2 border-dashed border-thread/30 px-3 py-1 font-medium text-thread-soft aria-pressed:border-solid aria-pressed:border-vez aria-pressed:bg-vez/10 aria-pressed:text-vez-deep disabled:opacity-40"
            >
              {t.presets[preset]}
            </button>
          );
        })}
        {custom.map((dedication) => (
          <span
            key={dedication.id}
            className="inline-flex items-center gap-1 rounded-full border-2 border-vez bg-vez/10 py-0.5 pr-1 pl-3 font-medium text-vez-deep"
          >
            <span>{dedicationLabel(dedication, t)}</span>
            <IconButton
              label={t.remove(dedicationLabel(dedication, t))}
              className="size-7"
              onClick={() => dispatch({ type: "removeDedication", id: dedication.id })}
            >
              <Icon.remove />
            </IconButton>
          </span>
        ))}
      </div>
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          dispatch({ type: "addCustomDedication", id: crypto.randomUUID(), label });
          setLabel("");
        }}
      >
        <label htmlFor={`${headingId}-custom`} className="sr-only">
          {t.customDedicationLabel}
        </label>
        <input
          id={`${headingId}-custom`}
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder={t.customDedicationPlaceholder}
          disabled={full}
          autoComplete="off"
          className="min-w-0 flex-1 rounded-full border-2 border-thread/20 bg-white/70 px-4 py-1.5 placeholder:text-thread-soft/70 focus:border-vez focus:outline-none disabled:opacity-60"
        />
        <Button type="submit" disabled={full || !label.trim()}>
          {t.addDedication}
        </Button>
      </form>
    </section>
  );
}
