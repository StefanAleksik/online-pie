import {
  type CeremonyState,
  CUT_PHASES,
  type Cutting,
  DEDICATION_PRESETS,
  type Dedication,
  HOST_ROLES,
  initialState,
  type Participant,
  type Setup,
  sliceCount,
} from "./ceremony";

const VERSION = 1;
export const STORAGE_KEY = "paricheto:v1";

export function serialize(state: CeremonyState): string {
  return JSON.stringify({ version: VERSION, state });
}

/** Restores a saved ceremony; anything missing, outdated or malformed starts fresh. */
export function deserialize(saved: string | null): CeremonyState {
  if (saved === null) return initialState;
  try {
    const parsed: unknown = JSON.parse(saved);
    if (isRecord(parsed) && parsed.version === VERSION && isCeremonyState(parsed.state)) {
      return parsed.state;
    }
  } catch {
    // fall through: corrupted storage is treated like no storage
  }
  return initialState;
}

type UnknownRecord = Record<string, unknown>;

const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === "object" && value !== null;
const isString = (value: unknown): value is string => typeof value === "string";
const isArrayOf = <T>(value: unknown, item: (v: unknown) => v is T): value is T[] =>
  Array.isArray(value) && value.every(item);

const ROLES: readonly string[] = HOST_ROLES;
const PHASES: readonly unknown[] = CUT_PHASES;
const PRESETS: readonly string[] = DEDICATION_PRESETS;

const isParticipant = (v: unknown): v is Participant =>
  isRecord(v) && isString(v.id) && isString(v.name);

const isDedication = (v: unknown): v is Dedication =>
  isRecord(v) &&
  isString(v.id) &&
  ((isString(v.preset) && PRESETS.includes(v.preset)) || isString(v.label));

const isSetup = (v: unknown): v is Setup =>
  isRecord(v) &&
  isString(v.hostRole) &&
  ROLES.includes(v.hostRole) &&
  isArrayOf(v.participants, isParticipant) &&
  isArrayOf(v.dedications, isDedication);

const isIndexBelow = (v: unknown, length: number): v is number =>
  Number.isInteger(v) && (v as number) >= 0 && (v as number) < length;

/** The cut pie must fit this table: one slice per recipient, the coin inside, turns 0…k−1 once each. */
function isCuttingFor(setup: Setup, v: unknown): v is Cutting {
  if (!isRecord(v) || !Array.isArray(v.slices)) return false;
  const slices: unknown[] = v.slices;
  const turns = slices.filter((turn) => turn !== null);
  return (
    slices.length === sliceCount(setup) &&
    isIndexBelow(v.coinSlice, slices.length) &&
    turns.every((turn) => isIndexBelow(turn, turns.length)) &&
    new Set(turns).size === turns.length
  );
}

function isCeremonyState(v: unknown): v is CeremonyState {
  if (!isRecord(v) || !isSetup(v.setup)) return false;
  if (v.phase === "setup") return true;
  return PHASES.includes(v.phase) && isCuttingFor(v.setup, v.cutting);
}
