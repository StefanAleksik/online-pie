import { describe, expect, it } from "vitest";
import { add, run } from "../test/ceremonyHelpers";
import { type CeremonyState, initialState } from "./ceremony";
import { deserialize, serialize } from "./persistence";

const table = [
  { type: "togglePreset", preset: "god" },
  { type: "addCustomDedication", id: "d1", label: "За патникот" },
  { type: "setHostRole", role: "domakjinka" },
] as const;

const phases: Record<CeremonyState["phase"], () => CeremonyState> = {
  setup: () => run(...table, add("Марија", "Петар")),
  picking: () =>
    run(
      ...table,
      add("Марија", "Петар"),
      { type: "start", coinIndex: 3 },
      { type: "pickSlice", slice: 0 },
    ),
  searching: () =>
    run(add("Марија"), { type: "start", coinIndex: 0 }, { type: "pickSlice", slice: 0 }),
  revealed: () =>
    run(
      add("Марија"),
      { type: "start", coinIndex: 0 },
      { type: "pickSlice", slice: 0 },
      { type: "revealDone" },
    ),
};

describe("persistence", () => {
  it.each(Object.keys(phases))("restores a ceremony saved during %s", (phase) => {
    const state = phases[phase as CeremonyState["phase"]]();
    expect(state.phase).toBe(phase);
    expect(deserialize(serialize(state))).toEqual(state);
  });

  it.each([
    ["nothing saved", null],
    ["broken JSON", "{not json"],
    ["an older format", JSON.stringify({ version: 0, state: phases.setup() })],
    ["an unknown host", serialize(phases.setup()).replace("domakjinka", "king")],
    ["a nameless person", serialize(phases.setup()).replace('"name":"Марија"', '"name":42')],
    ["an unknown preset", serialize(phases.setup()).replace('"preset":"god"', '"preset":"moon"')],
    [
      "a coin outside the pie",
      serialize(phases.picking()).replace('"coinSlice":3', '"coinSlice":9'),
    ],
    [
      "a turn that never came",
      serialize(phases.searching()).replace('"slices":[0]', '"slices":[1]'),
    ],
    [
      "one turn holding two slices",
      serialize(phases.picking()).replace(
        '"slices":[0,null,null,null]',
        '"slices":[0,0,null,null]',
      ),
    ],
    [
      "a pie cut for a different table",
      serialize(phases.picking()).replace('"slices":[0,null,null,null]', '"slices":[0,null,null]'),
    ],
  ])("starts fresh when it finds %s", (_, saved) => {
    expect(deserialize(saved)).toBe(initialState);
  });
});
