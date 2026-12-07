import { recipientLabel } from "../../app/labels";
import {
  type CeremonyState,
  currentRecipient,
  type Recipient,
  winnerOf,
} from "../../domain/ceremony";
import type { Messages } from "../../i18n";

type CutState = Exclude<CeremonyState, { phase: "setup" }>;

/** The headline above the pie: whose turn it is, the search, or who found the coin. */
export function ceremonyHeadline(state: CutState, t: Messages): string {
  const { setup, cutting } = state;
  const label = (r: Recipient) => recipientLabel(setup, r, t);
  if (state.phase === "searching") return t.searching;
  if (state.phase === "revealed") {
    const winner = winnerOf(cutting);
    if (!winner) return "";
    return winner.kind === "person"
      ? t.winnerPerson(label(winner))
      : t.winnerDedication(label(winner));
  }
  const next = currentRecipient(cutting);
  if (!next) return "";
  const vocative = t.vocative[setup.hostRole];
  return next.kind === "person"
    ? t.pickForPerson(vocative, label(next))
    : t.pickDedication(vocative, label(next));
}
