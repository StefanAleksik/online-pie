import type { Dispatch } from "react";
import { recipientLabel } from "../../app/labels";
import { ConfirmButton } from "../../app/ui";
import { type CeremonyAction, type CeremonyState, currentRecipient } from "../../domain/ceremony";
import { useLocale } from "../../i18n";

type CutState = Exclude<CeremonyState, { phase: "setup" }>;
type Props = { state: CutState; dispatch: Dispatch<CeremonyAction> };

/** Right side of the table while the pie is being handed out: the order and progress. */
export function CeremonyPanel({ state, dispatch }: Props) {
  const { t } = useLocale();
  const { setup, cutting } = state;
  const current = currentRecipient(cutting);
  const done = cutting.slices.filter(Boolean).length;
  const sliceOf = (index: number) =>
    cutting.slices.findIndex(
      (r) => r?.kind === cutting.order[index]?.kind && r?.id === cutting.order[index]?.id,
    );

  return (
    <>
      <section aria-labelledby="progress-heading" className="space-y-4">
        <h2 id="progress-heading" className="font-display text-xl font-bold">
          {t.progress(done, cutting.order.length)}
        </h2>
        <ol className="space-y-1">
          {cutting.order.map((recipient, index) => {
            const isCurrent = recipient === current;
            const slice = sliceOf(index);
            return (
              <li
                key={`${recipient.kind}:${recipient.id}`}
                aria-current={isCurrent ? "step" : undefined}
                className="flex items-baseline gap-3 border-l-4 border-transparent py-1 pl-3 aria-[current=step]:border-vez aria-[current=step]:bg-vez/8"
              >
                <span className="w-6 shrink-0 text-right font-display font-bold text-vez">
                  {index + 1}.
                </span>
                <span
                  className={`flex-1 text-lg ${isCurrent ? "font-bold" : ""} ${slice < 0 && !isCurrent ? "text-thread-soft" : ""}`}
                >
                  {recipientLabel(setup, recipient, t)}
                </span>
                {slice >= 0 && (
                  <span className="text-sm text-thread-soft">{t.sliceLabel(slice + 1)}</span>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      {state.phase !== "revealed" && (
        <div className="border-t border-thread/15 pt-5">
          <ConfirmButton
            label={t.startOver}
            question={t.confirmStartOver}
            confirmLabel={t.confirmYes}
            cancelLabel={t.confirmNo}
            onConfirm={() => dispatch({ type: "playAgain" })}
          />
        </div>
      )}
    </>
  );
}
