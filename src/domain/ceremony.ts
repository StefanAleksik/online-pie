export type HostRole = "kum" | "kuma" | "domakjin" | "domakjinka";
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
export type Recipient = { kind: "person" | "dedication"; id: string };

/** The cut pie: recipients in hand-out order, the slice hiding the coin, and who got each slice. */
export type Cutting = {
  order: Recipient[];
  coinSlice: number;
  slices: (Recipient | null)[];
};

export type CeremonyState =
  | { phase: "setup"; setup: Setup }
  | { phase: "picking" | "searching" | "revealed"; setup: Setup; cutting: Cutting };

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

const sliceCount = (setup: Setup) => setup.participants.length + setup.dedications.length;
const isFull = (setup: Setup) => sliceCount(setup) >= MAX_SLICES;

/** Presets first in traditional order, then custom slices in the order they were added. */
const presetRank = (d: Dedication) =>
  "preset" in d ? DEDICATION_PRESETS.indexOf(d.preset) : DEDICATION_PRESETS.length;
const inTraditionalOrder = (dedications: Dedication[]) =>
  dedications.toSorted((a, b) => presetRank(a) - presetRank(b));

export type AdditionPlan = { accepted: string[]; duplicates: string[]; overLimit: string[] };

/** Decides which of the given names can join the table; blank names are dropped silently. */
export function planAddition(setup: Setup, names: readonly string[]): AdditionPlan {
  const seen = new Set(setup.participants.map((p) => nameKey(p.name)));
  const room = MAX_SLICES - sliceCount(setup);
  const plan: AdditionPlan = { accepted: [], duplicates: [], overLimit: [] };
  for (const raw of names) {
    const name = normalizeName(raw);
    const key = nameKey(name);
    if (!key) continue;
    if (seen.has(key)) plan.duplicates.push(name);
    else if (plan.accepted.length >= room) plan.overLimit.push(name);
    else {
      seen.add(key);
      plan.accepted.push(name);
    }
  }
  return plan;
}

/** Whose turn it is to receive a slice, or undefined once every slice is handed out. */
export function currentRecipient(cutting: Cutting): Recipient | undefined {
  const handedOut = cutting.slices.filter(Boolean).length;
  return cutting.order[handedOut];
}

/** Who received the slice with the coin (null until every slice is handed out). */
export function winnerOf(cutting: Cutting): Recipient | null {
  return cutting.slices[cutting.coinSlice] ?? null;
}

export function ceremonyReducer(state: CeremonyState, action: CeremonyAction): CeremonyState {
  switch (action.type) {
    case "start": {
      const { setup } = state;
      const order: Recipient[] = [
        ...setup.dedications.map((d) => ({ kind: "dedication" as const, id: d.id })),
        ...setup.participants.map((p) => ({ kind: "person" as const, id: p.id })),
      ];
      const coinInPie = Number.isInteger(action.coinIndex) && action.coinIndex >= 0;
      if (state.phase !== "setup" || setup.participants.length === 0) return state;
      if (!coinInPie || action.coinIndex >= order.length) return state;
      return {
        phase: "picking",
        setup,
        cutting: { order, coinSlice: action.coinIndex, slices: order.map(() => null) },
      };
    }
    case "pickSlice": {
      if (state.phase !== "picking") return state;
      const { cutting } = state;
      const recipient = currentRecipient(cutting);
      if (!recipient || cutting.slices[action.slice] !== null) return state;
      const slices = cutting.slices.with(action.slice, recipient);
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
      const plan = planAddition(
        setup,
        action.participants.map((p) => p.name),
      );
      const accepted = new Set(plan.accepted.map(nameKey));
      const added = action.participants
        .filter((p) => accepted.delete(nameKey(p.name)))
        .map((p) => ({ id: p.id, name: normalizeName(p.name) }));
      return added.length ? { ...setup, participants: [...participants, ...added] } : setup;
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
      const id = `preset:${action.preset}`;
      if (dedications.some((d) => d.id === id)) {
        return { ...setup, dedications: dedications.filter((d) => d.id !== id) };
      }
      if (isFull(setup)) return setup;
      return {
        ...setup,
        dedications: inTraditionalOrder([...dedications, { id, preset: action.preset }]),
      };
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
