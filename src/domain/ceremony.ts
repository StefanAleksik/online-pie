/** Who can be cutting the pie, as offered in setup. */
export const HOST_ROLES = ["kum", "kuma", "domakjin", "domakjinka"] as const;
export type HostRole = (typeof HOST_ROLES)[number];

export type Participant = { id: string; name: string };

/** Traditional slices, in the order they are handed out. */
export const DEDICATION_PRESETS = ["god", "theotokos", "house", "livestock", "fields"] as const;
export type DedicationPreset = (typeof DEDICATION_PRESETS)[number];

/** A slice dedicated to something other than a person ("За Бога", "За куќата", …). */
export type Dedication = { id: string; preset: DedicationPreset } | { id: string; label: string };

export type Setup = {
  hostRole: HostRole;
  participants: Participant[];
  dedications: Dedication[];
};

/** Who a slice is handed to. */
export type Recipient =
  | { kind: "person"; participant: Participant }
  | { kind: "dedication"; dedication: Dedication };

/**
 * The cut pie. Turns follow `handOutOrder(setup)`; `slices[i]` is the turn that received
 * slice i (null while still in the tray), and `coinSlice` is where the coin was baked in.
 */
export type Cutting = { coinSlice: number; slices: (number | null)[] };

export const CUT_PHASES = ["picking", "searching", "revealed"] as const;

export type CeremonyState =
  | { phase: "setup"; setup: Setup }
  | { phase: (typeof CUT_PHASES)[number]; setup: Setup; cutting: Cutting };

/** Any state after the pie has been cut. */
export type CutState = Extract<CeremonyState, { cutting: Cutting }>;

type SetupAction =
  | { type: "setHostRole"; role: HostRole }
  | { type: "addParticipants"; participants: Participant[] }
  | { type: "removeParticipant"; id: string }
  | { type: "moveParticipant"; id: string; offset: -1 | 1 }
  | { type: "reorderParticipants"; ids: string[] }
  | { type: "togglePreset"; preset: DedicationPreset }
  | { type: "addCustomDedication"; id: string; label: string }
  | { type: "removeDedication"; id: string };

export type CeremonyAction =
  | SetupAction
  | { type: "start"; coinIndex: number }
  | { type: "pickSlice"; slice: number }
  | { type: "revealDone" }
  | { type: "playAgain" }
  | { type: "resetAll" };

/** Most slices a pie can be cut into (people plus traditional slices). */
export const MAX_SLICES = 50;

export const initialState: CeremonyState = {
  phase: "setup",
  setup: { hostRole: "kum", participants: [], dedications: [] },
};

const normalizeName = (name: string) => name.trim().replace(/\s+/g, " ");
/** Names are compared normalized and case-insensitively. */
const nameKey = (name: string) => normalizeName(name).toLocaleLowerCase("mk");

/** How many slices the pie will be cut into. */
export const sliceCount = (setup: Setup) => setup.participants.length + setup.dedications.length;
export const isFull = (setup: Setup) => sliceCount(setup) >= MAX_SLICES;
/** The pie can be cut once at least one person is at the table. */
export const canStart = (setup: Setup) => setup.participants.length > 0;
export const hasPreset = (setup: Setup, preset: DedicationPreset) =>
  setup.dedications.some((d) => "preset" in d && d.preset === preset);

/** Presets first in traditional order, then custom slices in the order they were added. */
const presetRank = (d: Dedication) =>
  "preset" in d ? DEDICATION_PRESETS.indexOf(d.preset) : DEDICATION_PRESETS.length;
const inTraditionalOrder = (dedications: Dedication[]) =>
  dedications.toSorted((a, b) => presetRank(a) - presetRank(b));

export type AdditionPlan = { accepted: Participant[]; duplicates: string[]; overLimit: string[] };

/** Decides which people can join the table (names normalized); blank names are dropped silently. */
export function planAddition(setup: Setup, candidates: readonly Participant[]): AdditionPlan {
  const seen = new Set(setup.participants.map((p) => nameKey(p.name)));
  const room = MAX_SLICES - sliceCount(setup);
  const plan: AdditionPlan = { accepted: [], duplicates: [], overLimit: [] };
  for (const candidate of candidates) {
    const name = normalizeName(candidate.name);
    const key = nameKey(name);
    if (!key) continue;
    if (seen.has(key)) plan.duplicates.push(name);
    else if (plan.accepted.length >= room) plan.overLimit.push(name);
    else {
      seen.add(key);
      plan.accepted.push({ id: candidate.id, name });
    }
  }
  return plan;
}

/** Everyone who gets a slice, in turn: traditional slices first, then the people. */
export function handOutOrder(setup: Setup): Recipient[] {
  return [
    ...setup.dedications.map((dedication) => ({ kind: "dedication" as const, dedication })),
    ...setup.participants.map((participant) => ({ kind: "person" as const, participant })),
  ];
}

export const handedOutCount = (cutting: Cutting) =>
  cutting.slices.filter((turn) => turn !== null).length;

/** Whose turn it is to receive a slice, or undefined once every slice is handed out. */
export const currentRecipient = ({ setup, cutting }: CutState): Recipient | undefined =>
  handOutOrder(setup)[handedOutCount(cutting)];

/** The slice a turn received, or -1 if that turn hasn't come yet. */
export const sliceOfTurn = (cutting: Cutting, turn: number) => cutting.slices.indexOf(turn);

/** Whoever received the slice with the coin (undefined until it is handed out). */
export function winnerOf({ setup, cutting }: CutState): Recipient | undefined {
  const turn = cutting.slices[cutting.coinSlice];
  return turn == null ? undefined : handOutOrder(setup)[turn];
}

export function ceremonyReducer(state: CeremonyState, action: CeremonyAction): CeremonyState {
  switch (action.type) {
    case "start": {
      const { setup } = state;
      const slices = sliceCount(setup);
      const coinInPie =
        Number.isInteger(action.coinIndex) && action.coinIndex >= 0 && action.coinIndex < slices;
      if (state.phase !== "setup" || !canStart(setup) || !coinInPie) return state;
      return {
        phase: "picking",
        setup,
        cutting: { coinSlice: action.coinIndex, slices: Array(slices).fill(null) },
      };
    }
    case "pickSlice": {
      if (state.phase !== "picking") return state;
      const { cutting } = state;
      if (cutting.slices[action.slice] !== null) return state;
      const slices = cutting.slices.with(action.slice, handedOutCount(cutting));
      const phase = slices.includes(null) ? "picking" : "searching";
      return { ...state, phase, cutting: { ...cutting, slices } };
    }
    case "revealDone":
      return state.phase === "searching" ? { ...state, phase: "revealed" } : state;
    case "playAgain":
      return { phase: "setup", setup: state.setup };
    case "resetAll":
      return initialState;
    default: {
      if (state.phase !== "setup") return state;
      const setup = editSetup(state.setup, action);
      return setup === state.setup ? state : { ...state, setup };
    }
  }
}

/** Applies a setup edit; returns the same object when nothing changes. */
function editSetup(setup: Setup, action: SetupAction): Setup {
  const { participants, dedications } = setup;
  switch (action.type) {
    case "setHostRole":
      return { ...setup, hostRole: action.role };
    case "addParticipants": {
      const { accepted } = planAddition(setup, action.participants);
      return accepted.length ? { ...setup, participants: [...participants, ...accepted] } : setup;
    }
    case "removeParticipant":
      return { ...setup, participants: participants.filter((p) => p.id !== action.id) };
    case "moveParticipant": {
      const from = participants.findIndex((p) => p.id === action.id);
      const to = from + action.offset;
      if (from < 0 || to < 0 || to >= participants.length) return setup;
      const moved = [...participants];
      [moved[from], moved[to]] = [moved[to] as Participant, moved[from] as Participant];
      return { ...setup, participants: moved };
    }
    case "reorderParticipants": {
      const byId = new Map(participants.map((p) => [p.id, p]));
      const reordered = action.ids.flatMap((id) => byId.get(id) ?? []);
      const isPermutation =
        reordered.length === participants.length && new Set(action.ids).size === action.ids.length;
      return isPermutation ? { ...setup, participants: reordered } : setup;
    }
    case "togglePreset": {
      if (hasPreset(setup, action.preset)) {
        return {
          ...setup,
          dedications: dedications.filter((d) => !("preset" in d && d.preset === action.preset)),
        };
      }
      if (isFull(setup)) return setup;
      const preset: Dedication = { id: `preset:${action.preset}`, preset: action.preset };
      return { ...setup, dedications: inTraditionalOrder([...dedications, preset]) };
    }
    case "addCustomDedication": {
      const label = normalizeName(action.label);
      const duplicate = dedications.some(
        (d) => "label" in d && nameKey(d.label) === nameKey(label),
      );
      if (!label || duplicate || isFull(setup)) return setup;
      return { ...setup, dedications: [...dedications, { id: action.id, label }] };
    }
    case "removeDedication":
      return { ...setup, dedications: dedications.filter((d) => d.id !== action.id) };
  }
}
