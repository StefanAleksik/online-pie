import type { Dedication, Recipient } from "../domain/ceremony";
import type { Messages } from "../i18n";

export const dedicationLabel = (dedication: Dedication, t: Messages): string =>
  "preset" in dedication ? t.presets[dedication.preset] : dedication.label;

/** Display name of whoever a slice is handed to. */
export const recipientLabel = (recipient: Recipient, t: Messages): string =>
  recipient.kind === "person"
    ? recipient.participant.name
    : dedicationLabel(recipient.dedication, t);
