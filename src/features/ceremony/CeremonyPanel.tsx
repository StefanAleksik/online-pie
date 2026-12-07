import { type Dispatch, lazy, Suspense, useEffect } from "react";
import { recipientLabel } from "../../app/labels";
import { ConfirmButton } from "../../app/ui";
import {
  type CeremonyAction,
  type CutState,
  handedOutCount,
  handOutOrder,
  sliceOfTurn,
  winnerOf,
} from "../../domain/ceremony";
import { useLocale } from "../../i18n";
import { ceremonyHeadline } from "./prompt";

// Confetti and the share card are only needed at the reveal: keep them out of the first load.
const loadReveal = () => import("./RevealBlock");
const RevealBlock = lazy(() => loadReveal().then((module) => ({ default: module.RevealBlock })));

type Props = { state: CutState; dispatch: Dispatch<CeremonyAction> };

/** Right side of the table while the pie is being handed out: the order and progress. */
export function CeremonyPanel({ state, dispatch }: Props) {
  const { t } = useLocale();
  const { setup, cutting } = state;
  const order = handOutOrder(setup);
  const done = handedOutCount(cutting);
  const revealed = state.phase === "revealed";

  // Fetch the reveal while slices are handed out, so it is ready when the coin is found.
  useEffect(() => {
    void loadReveal();
  }, []);

  return (
    <>
      {revealed && (
        <Suspense>
          <RevealBlock
            headline={ceremonyHeadline(state, t)}
            household={winnerOf(state)?.kind === "dedication"}
            onPlayAgain={() => dispatch({ type: "playAgain" })}
          />
        </Suspense>
      )}
      <section aria-labelledby="progress-heading" className="space-y-4">
        <h2 id="progress-heading" className="font-display text-xl font-bold">
          {t.progress(done, order.length)}
        </h2>
        <ol className="space-y-1">
          {order.map((recipient, turn) => {
            const isCurrent = turn === done;
            const slice = sliceOfTurn(cutting, turn);
            const id =
              recipient.kind === "person" ? recipient.participant.id : recipient.dedication.id;
            return (
              <li
                key={id}
                aria-current={isCurrent ? "step" : undefined}
                className="flex items-baseline gap-3 border-l-4 border-transparent py-1 pl-3 aria-[current=step]:border-vez aria-[current=step]:bg-vez/8"
              >
                <span className="w-6 shrink-0 text-right font-display font-bold text-vez">
                  {turn + 1}.
                </span>
                <span
                  className={`flex-1 text-lg ${isCurrent ? "font-bold" : ""} ${slice < 0 && !isCurrent ? "text-thread-soft" : ""}`}
                >
                  {recipientLabel(recipient, t)}
                </span>
                {revealed && slice === cutting.coinSlice && (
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

      {!revealed && (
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
