import type { AdditionReport, Messages } from "./types";

const listOf = (names: string[]) => names.join(", ");
const plurals = new Intl.PluralRules("mk");
const slices = (n: number) => (plurals.select(n) === "one" ? "парче" : "парчиња");

export const mk: Messages = {
  tagline: "Пита со париче",
  language: "Јазик",
  sponsoredBy: "Поддржано од",

  hostQuestion: "Кој ја сече питата?",
  roles: { kum: "Кум", kuma: "Кума", domakjin: "Домаќин", domakjinka: "Домаќинка" },
  vocative: { kum: "куме", kuma: "кумо", domakjin: "домаќине", domakjinka: "домаќинке" },

  tableHeading: "Кој е на маса?",
  nameLabel: "Име на гостинот",
  namePlaceholder: "На пр. Баба Цвета",
  add: "Додај",
  importToggle: "Додај повеќе одеднаш",
  importHint: "Залепи листа со по едно име во ред или подигни CSV/TXT датотека.",
  pasteLabel: "Листа со имиња",
  addList: "Додај ги од листата",
  uploadFile: "Подигни датотека",
  importReport: (r: AdditionReport) =>
    [
      `Додадени: ${r.accepted.length}.`,
      r.duplicates.length ? `Веќе на маса: ${listOf(r.duplicates)}.` : "",
      r.overLimit.length ? `Нема место за: ${listOf(r.overLimit)}.` : "",
      r.skippedBlank ? `Прескокнати празни редови: ${r.skippedBlank}.` : "",
    ]
      .filter(Boolean)
      .join(" "),
  alreadyAtTable: (name) => `${name} е веќе на маса.`,
  tableFull: (max) => `Питата има најмногу ${max} парчиња.`,
  emptyTable: "Уште нема никој на маса. Додај го првиот гостин.",
  moveUp: (name) => `Помести нагоре: ${name}`,
  moveDown: (name) => `Помести надолу: ${name}`,
  remove: (name) => `Отстрани: ${name}`,
  shuffle: "Измешај го редоследот",
  clearAll: "Исчисти сè",
  confirmClearAll: "Ќе се избришат сите гости и посебни парчиња.",
  confirmClearYes: "Да, исчисти",
  cancel: "Откажи",
  sliceCount: (n, max) => `${n} од ${max} ${slices(max)}`,

  dedicationsHeading: "Парчиња по обичај",
  dedicationsHint: "Се делат први. Ако паричето падне во нив, среќата е за целиот дом.",
  presets: {
    god: "За Бога",
    theotokos: "За Богородица",
    house: "За куќата",
    livestock: "За стоката",
    fields: "За нивата",
  },
  customDedicationLabel: "Свое парче",
  customDedicationPlaceholder: "На пр. За патникот",
  addDedication: "Додај парче",

  start: "Исечи ја питата",
  startNeedsGuest: "Додај барем еден гостин за да ја исечеш питата.",

  pieLabel: "Питата",
  pickForPerson: (vocative, name) => `Ајде ${vocative}, бирај парче за ${name}`,
  pickDedication: (vocative, label) => `Ајде ${vocative}, бирај го парчето „${label}“`,
  progress: (done, total) => `Поделени ${done} од ${total} ${slices(total)}`,
  sliceLabel: (n) => `Парче ${n}`,
  sliceTaken: (n, name) => `Парче ${n}: ${name}`,
  startOver: "Почни одново",
  confirmStartOver: "Поделените парчиња ќе се изгубат. Да почнеме одново?",
  confirmYes: "Да, почни одново",
  confirmNo: "Продолжи со сечење",

  searching: "Се бара паричето…",
  winnerPerson: (name) => `Паричето е кај ${name}!`,
  winnerDedication: (label) => `Паричето е во парчето „${label}“!`,
  luckPerson: (year) => `Нека ти е среќна и берекетна ${year}.`,
  luckHousehold: (year) => `Среќа и берекет за целиот дом во ${year}.`,
  share: "Сподели",
  saveImage: "Зачувај слика",
  playAgain: "Нова пита",
};
