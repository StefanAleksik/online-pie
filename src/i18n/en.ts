import type { AdditionReport, Messages } from "./types";

const listOf = (names: string[]) => names.join(", ");

export const en: Messages = {
  tagline: "The New Year pie with a hidden coin",
  language: "Language",
  sponsoredBy: "Supported by",

  hostQuestion: "Who is cutting the pie?",
  roles: { kum: "Godfather", kuma: "Godmother", domakjin: "Host", domakjinka: "Hostess" },
  vocative: { kum: "godfather", kuma: "godmother", domakjin: "host", domakjinka: "hostess" },

  tableHeading: "Who is at the table?",
  nameLabel: "Guest's name",
  namePlaceholder: "e.g. Grandma Tsveta",
  add: "Add",
  importToggle: "Add many at once",
  importHint: "Paste a list with one name per line, or upload a CSV/TXT file.",
  pasteLabel: "List of names",
  addList: "Add from list",
  uploadFile: "Upload a file",
  importReport: (r: AdditionReport) =>
    [
      `Added: ${r.added}.`,
      r.duplicates.length ? `Already at the table: ${listOf(r.duplicates)}.` : "",
      r.overLimit.length ? `No room for: ${listOf(r.overLimit)}.` : "",
      r.skippedBlank ? `Skipped empty rows: ${r.skippedBlank}.` : "",
    ]
      .filter(Boolean)
      .join(" "),
  alreadyAtTable: (name) => `${name} is already at the table.`,
  tableFull: (max) => `The pie has at most ${max} slices.`,
  emptyTable: "Nobody is at the table yet. Add the first guest.",
  moveUp: (name) => `Move up: ${name}`,
  moveDown: (name) => `Move down: ${name}`,
  remove: (name) => `Remove: ${name}`,
  shuffle: "Shuffle the order",
  clearAll: "Clear everything",
  confirmClearAll: "All guests and traditional slices will be removed.",
  confirmClearYes: "Yes, clear",
  cancel: "Cancel",
  sliceCount: (n, max) => `${n} of ${max} slices`,

  dedicationsHeading: "Traditional slices",
  dedicationsHint: "Handed out first. If the coin lands in one, the whole household is lucky.",
  presets: {
    god: "For God",
    theotokos: "For the Virgin Mary",
    house: "For the house",
    livestock: "For the livestock",
    fields: "For the fields",
  },
  customDedicationLabel: "Your own slice",
  customDedicationPlaceholder: "e.g. For the traveller",
  addDedication: "Add slice",

  start: "Cut the pie",
  startNeedsGuest: "Add at least one guest to cut the pie.",

  pieLabel: "The pie",
  pickForPerson: (vocative, name) => `Come on, ${vocative}, pick a slice for ${name}`,
  pickDedication: (vocative, label) => `Come on, ${vocative}, pick the slice “${label}”`,
  progress: (done, total) =>
    total === 1 ? `${done} of 1 slice handed out` : `${done} of ${total} slices handed out`,
  upNext: "Next up",
  sliceLabel: (n) => `Slice ${n}`,
  sliceTaken: (n, name) => `Slice ${n}: ${name}`,
  startOver: "Start over",
  confirmStartOver: "The slices handed out so far will be lost. Start over?",
  confirmYes: "Yes, start over",
  confirmNo: "Keep cutting",

  searching: "Looking for the coin…",
  winnerPerson: (name) => `${name} found the coin!`,
  winnerDedication: (label) => `The coin is in the slice “${label}”!`,
  luckPerson: (year) => `May ${year} bring you luck and plenty.`,
  luckHousehold: (year) => `Luck and plenty for the whole household in ${year}.`,
  share: "Share",
  saveImage: "Save image",
  playAgain: "Another pie",
};
