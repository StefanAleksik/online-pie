import {
  type CeremonyAction,
  type CeremonyState,
  ceremonyReducer,
  initialState,
} from "../domain/ceremony";

/** Runs actions through the reducer from the initial state. */
export function run(...actions: CeremonyAction[]): CeremonyState {
  return actions.reduce(ceremonyReducer, initialState);
}

let nextId = 0;
/** `addParticipants` action with fresh ids, as the UI would dispatch it. */
export function add(...names: string[]): CeremonyAction {
  return {
    type: "addParticipants",
    participants: names.map((name) => ({ id: `p${nextId++}`, name })),
  };
}

export function namesOf(state: CeremonyState): string[] {
  return state.setup.participants.map((p) => p.name);
}
