import type { DedicationPreset, HostRole } from "../domain/ceremony";

export type Locale = "mk" | "en";

export type AdditionReport = {
  added: number;
  duplicates: string[];
  overLimit: string[];
  skippedBlank: number;
};

/** Every user-facing string; each locale must provide all of them. */
export type Messages = {
  tagline: string;
  language: string;
  sponsoredBy: string;

  hostQuestion: string;
  roles: Record<HostRole, string>;
  /** How the person cutting is addressed ("Ајде куме, …"). */
  vocative: Record<HostRole, string>;

  tableHeading: string;
  nameLabel: string;
  namePlaceholder: string;
  add: string;
  importToggle: string;
  importHint: string;
  pasteLabel: string;
  addList: string;
  uploadFile: string;
  importReport: (report: AdditionReport) => string;
  alreadyAtTable: (name: string) => string;
  tableFull: (max: number) => string;
  emptyTable: string;
  moveUp: (name: string) => string;
  moveDown: (name: string) => string;
  remove: (name: string) => string;
  shuffle: string;
  clearAll: string;
  confirmClearAll: string;
  confirmClearYes: string;
  cancel: string;
  sliceCount: (n: number, max: number) => string;

  dedicationsHeading: string;
  dedicationsHint: string;
  presets: Record<DedicationPreset, string>;
  customDedicationLabel: string;
  customDedicationPlaceholder: string;
  addDedication: string;

  start: string;
  startNeedsGuest: string;

  pieLabel: string;
  pickForPerson: (vocative: string, name: string) => string;
  pickDedication: (vocative: string, label: string) => string;
  progress: (done: number, total: number) => string;
  upNext: string;
  sliceLabel: (n: number) => string;
  sliceTaken: (n: number, name: string) => string;
  startOver: string;
  confirmStartOver: string;
  confirmYes: string;
  confirmNo: string;

  searching: string;
  winnerPerson: (name: string) => string;
  winnerDedication: (label: string) => string;
  luckPerson: (year: number) => string;
  luckHousehold: (year: number) => string;
  share: string;
  saveImage: string;
  playAgain: string;
};
