import type { Dedication, Recipient, Setup } from "../domain/ceremony";
import type { Messages } from "../i18n";

export const dedicationLabel = (dedication: Dedication, t: Messages): string =>
  "preset" in dedication ? t.presets[dedication.preset] : dedication.label;

/** Display name of whoever a slice is handed to. */
export function recipientLabel(setup: Setup, recipient: Recipient, t: Messages): string {
  if (recipient.kind === "person") {
    return setup.participants.find((p) => p.id === recipient.id)?.name ?? "";
  }
  const dedication = setup.dedications.find((d) => d.id === recipient.id);
  return dedication ? dedicationLabel(dedication, t) : "";
}
