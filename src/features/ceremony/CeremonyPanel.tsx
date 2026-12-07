import type { Dispatch } from "react";
import { recipientLabel } from "../../app/labels";
import { ConfirmButton } from "../../app/ui";
import {
  type CeremonyAction,
  type CeremonyState,
  currentRecipient,
  winnerOf,
} from "../../domain/ceremony";
import { useLocale } from "../../i18n";
import { ceremonyHeadline } from "./prompt";
import { RevealBlock } from "./RevealBlock";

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

  const winner = winnerOf(cutting);
  const isWinner = (r: (typeof cutting.order)[number]) =>
    state.phase === "revealed" && r.kind === winner?.kind && r.id === winner?.id;

  return (
    <>
      {state.phase === "revealed" && (
        <RevealBlock
          headline={ceremonyHeadline(state, t)}
          household={winner?.kind === "dedication"}
          onPlayAgain={() => dispatch({ type: "playAgain" })}
        />
      )}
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
                {isWinner(recipient) && (
                  <span
                    aria-hidden="true"
                    className="size-4 self-center rounded-full bg-radial-[at_35%_30%] from-coin-light to-coin ring-1 ring-coin/80"
                  />
                )}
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
