import {
  type CeremonyState,
  type Cutting,
  DEDICATION_PRESETS,
  type Dedication,
  type HostRole,
  initialState,
  type Participant,
  type Recipient,
  type Setup,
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

const HOST_ROLES: readonly string[] = [
  "kum",
  "kuma",
  "domakjin",
  "domakjinka",
] satisfies HostRole[];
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
  HOST_ROLES.includes(v.hostRole) &&
  isArrayOf(v.participants, isParticipant) &&
  isArrayOf(v.dedications, isDedication);

const isRecipient = (v: unknown): v is Recipient =>
  isRecord(v) && (v.kind === "person" || v.kind === "dedication") && isString(v.id);

const sameRecipient = (a: Recipient, b: Recipient) => a.kind === b.kind && a.id === b.id;

/** The cut pie must belong to this table: every recipient known, coin inside the pie. */
function isCuttingFor(setup: Setup, v: unknown): v is Cutting {
  if (!isRecord(v) || !isArrayOf(v.order, isRecipient)) return false;
  const known = new Set([
    ...setup.participants.map((p) => `person:${p.id}`),
    ...setup.dedications.map((d) => `dedication:${d.id}`),
  ]);
  const { order, coinSlice, slices } = v;
  return (
    order.every((r) => known.has(`${r.kind}:${r.id}`)) &&
    Number.isInteger(coinSlice) &&
    (coinSlice as number) >= 0 &&
    (coinSlice as number) < order.length &&
    Array.isArray(slices) &&
    slices.length === order.length &&
    slices.every((s) => s === null || (isRecipient(s) && order.some((r) => sameRecipient(r, s))))
  );
}

function isCeremonyState(v: unknown): v is CeremonyState {
  if (!isRecord(v) || !isSetup(v.setup)) return false;
  if (v.phase === "setup") return true;
  const cutPhases: unknown[] = ["picking", "searching", "revealed"];
  return cutPhases.includes(v.phase) && isCuttingFor(v.setup, v.cutting);
}
