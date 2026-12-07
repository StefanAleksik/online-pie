import { recipientLabel } from "../../app/labels";
import { type CutState, currentRecipient, winnerOf } from "../../domain/ceremony";
import type { Messages } from "../../i18n";

/** The headline above the pie: whose turn it is, the search, or who found the coin. */
export function ceremonyHeadline(state: CutState, t: Messages): string {
  if (state.phase === "searching") return t.searching;
  if (state.phase === "revealed") {
    const winner = winnerOf(state);
    if (!winner) return "";
    const name = recipientLabel(winner, t);
    return winner.kind === "person" ? t.winnerPerson(name) : t.winnerDedication(name);
  }
  const next = currentRecipient(state);
  if (!next) return "";
  const vocative = t.vocative[state.setup.hostRole];
  const name = recipientLabel(next, t);
  return next.kind === "person"
    ? t.pickForPerson(vocative, name)
    : t.pickDedication(vocative, name);
}
