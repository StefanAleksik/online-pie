import { type Dispatch, useEffect, useRef } from "react";
import { recipientLabel } from "../../app/labels";
import {
  type CeremonyAction,
  type CeremonyState,
  handOutOrder,
  sliceCount,
} from "../../domain/ceremony";
import { useLocale } from "../../i18n";
import { Pie, type PieSlice } from "./Pie";
import { ceremonyHeadline } from "./prompt";

type Props = { state: CeremonyState; dispatch: Dispatch<CeremonyAction> };

/** Left side of the table: the pie, previewed during setup and cut during the ceremony. */
export function PieStage({ state, dispatch }: Props) {
  const { t } = useLocale();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const cutting = state.phase !== "setup";

  // Entering the ceremony moves focus to the prompt (scrolls it into view on phones).
  useEffect(() => {
    if (cutting) headingRef.current?.focus();
  }, [cutting]);

  if (state.phase === "setup") {
    const count = Math.max(1, sliceCount(state.setup));
    const slices: PieSlice[] = Array.from({ length: count }, () => ({ takenBy: null, label: "" }));
    return (
      <div className="mx-auto w-full max-w-72 sm:max-w-md lg:max-w-[min(100%,72vh)] lg:pt-6">
        <Pie mode="preview" slices={slices} label={t.pieLabel} />
      </div>
    );
  }

  const { setup, cutting: cut } = state;
  const order = handOutOrder(setup);
  const slices: PieSlice[] = cut.slices.map((turn, index) => {
    const recipient = turn === null ? undefined : order[turn];
    const name = recipient ? recipientLabel(recipient, t) : null;
    return {
      takenBy: name,
      label: name === null ? t.sliceLabel(index + 1) : t.sliceTaken(index + 1, name),
    };
  });

  return (
    <div className="space-y-5">
      <h2
        ref={headingRef}
        tabIndex={-1}
        aria-live="polite"
        className="min-h-[2.4em] text-balance text-center font-display text-2xl font-extrabold text-linen [text-shadow:0_2px_6px_rgb(0_0_0/0.7)] focus:outline-none lg:text-3xl"
      >
        {ceremonyHeadline(state, t)}
      </h2>
      <div className="mx-auto w-full max-w-[min(100%,72vh)]">
        <Pie
          mode={state.phase}
          slices={slices}
          coinSlice={cut.coinSlice}
          label={t.pieLabel}
          onPick={(slice) => dispatch({ type: "pickSlice", slice })}
        />
      </div>
    </div>
  );
}
