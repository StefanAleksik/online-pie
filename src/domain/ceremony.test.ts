import { describe, expect, it } from "vitest";
import { add, namesOf, run } from "../test/ceremonyHelpers";
import { seededSource } from "../test/seededSource";
import {
  type CeremonyState,
  type CutState,
  ceremonyReducer,
  currentRecipient,
  handOutOrder,
  initialState,
  MAX_SLICES,
  planAddition,
  sliceOfTurn,
  winnerOf,
} from "./ceremony";
import { randomInt, shuffle } from "./random";

const cutState = (state: CeremonyState): CutState => {
  if (state.phase === "setup") throw new Error("pie not cut yet");
  return state;
};

describe("setup", () => {
  it("starts empty, in setup, with the кум cutting", () => {
    expect(initialState).toEqual({
      phase: "setup",
      setup: { hostRole: "kum", participants: [], dedications: [] },
    });
  });

  it("adds people in order, trimming names and skipping blank ones", () => {
    expect(namesOf(run(add(" Марија ", "Петар"), add("   ", "Јована")))).toEqual([
      "Марија",
      "Петар",
      "Јована",
    ]);
  });

  it("rejects a name already at the table, ignoring case and surrounding spaces", () => {
    expect(namesOf(run(add("Марија", "петар"), add("МАРИЈА ", "Петар", "Ана", "ана")))).toEqual([
      "Марија",
      "петар",
      "Ана",
    ]);
  });

  it(`stops adding people once the pie has ${MAX_SLICES} slices`, () => {
    const many = Array.from({ length: MAX_SLICES + 5 }, (_, i) => `Гостин ${i + 1}`);
    const names = namesOf(run(add(...many)));
    expect(names).toHaveLength(MAX_SLICES);
    expect(names.at(-1)).toBe(`Гостин ${MAX_SLICES}`);
  });

  it("explains which names an import would skip, and why", () => {
    const { setup } = run(add(...Array.from({ length: MAX_SLICES - 2 }, (_, i) => `Г${i}`)));
    const candidates = ["Г1", " Нов ", "  ", "нов", "Втор", "Трет"].map((name, i) => ({
      id: `n${i}`,
      name,
    }));
    expect(planAddition(setup, candidates)).toEqual({
      accepted: [
        { id: "n1", name: "Нов" },
        { id: "n4", name: "Втор" },
      ],
      duplicates: ["Г1", "нов"],
      overLimit: ["Трет"],
    });
  });

  it("remembers who is cutting the pie", () => {
    expect(run({ type: "setHostRole", role: "kuma" }).setup.hostRole).toBe("kuma");
  });

  it("removes a person", () => {
    const state = run(add("Марија", "Петар", "Јована"));
    const petar = state.setup.participants[1]!;
    expect(namesOf(ceremonyReducer(state, { type: "removeParticipant", id: petar.id }))).toEqual([
      "Марија",
      "Јована",
    ]);
  });

  it("moves a person up or down one place, staying put at either end", () => {
    const state = run(add("А", "Б", "В"));
    const [first, , last] = state.setup.participants.map((p) => p.id) as [string, string, string];
    const move = (id: string, offset: -1 | 1) =>
      namesOf(ceremonyReducer(state, { type: "moveParticipant", id, offset }));
    expect(move(last, -1)).toEqual(["А", "В", "Б"]);
    expect(move(first, 1)).toEqual(["Б", "А", "В"]);
    expect(move(first, -1)).toEqual(["А", "Б", "В"]);
    expect(move(last, 1)).toEqual(["А", "Б", "В"]);
  });

  it("puts people into a new order, ignoring an order that is not a permutation", () => {
    const state = run(add("А", "Б", "В"));
    const [a, b, c] = state.setup.participants.map((p) => p.id) as [string, string, string];
    const reorder = (ids: string[]) =>
      namesOf(ceremonyReducer(state, { type: "reorderParticipants", ids }));
    expect(reorder([c, a, b])).toEqual(["В", "А", "Б"]);
    expect(reorder([c, a])).toEqual(["А", "Б", "В"]);
    expect(reorder([c, a, a])).toEqual(["А", "Б", "В"]);
  });
});

describe("traditional slices", () => {
  const dedicationsOf = (...actions: Parameters<typeof run>) =>
    run(...actions).setup.dedications.map((d) => ("preset" in d ? d.preset : d.label));

  it("keeps preset slices in traditional order whatever order they were switched on in", () => {
    expect(
      dedicationsOf(
        { type: "togglePreset", preset: "house" },
        { type: "togglePreset", preset: "god" },
        { type: "addCustomDedication", id: "d1", label: "За патникот" },
        { type: "togglePreset", preset: "theotokos" },
      ),
    ).toEqual(["god", "theotokos", "house", "За патникот"]);
  });

  it("switches a preset slice off again", () => {
    expect(
      dedicationsOf(
        { type: "togglePreset", preset: "god" },
        { type: "togglePreset", preset: "god" },
      ),
    ).toEqual([]);
  });

  it("rejects blank or repeated custom slices and removes them by id", () => {
    expect(
      dedicationsOf(
        { type: "addCustomDedication", id: "d1", label: "  За патникот " },
        { type: "addCustomDedication", id: "d2", label: "за ПАТНИКОТ" },
        { type: "addCustomDedication", id: "d3", label: "   " },
        { type: "addCustomDedication", id: "d4", label: "За нивата горе" },
        { type: "removeDedication", id: "d4" },
      ),
    ).toEqual(["За патникот"]);
  });

  it("counts traditional slices towards the slice limit", () => {
    const full = run(
      { type: "togglePreset", preset: "god" },
      add(...Array.from({ length: MAX_SLICES }, (_, i) => `Гостин ${i}`)),
    );
    expect(full.setup.participants).toHaveLength(MAX_SLICES - 1);
    expect(ceremonyReducer(full, { type: "togglePreset", preset: "house" })).toBe(full);
    expect(
      ceremonyReducer(full, { type: "addCustomDedication", id: "x", label: "За патникот" }),
    ).toBe(full);
  });
});

describe("starting the ceremony", () => {
  const table = () =>
    run(
      add("Марија", "Петар"),
      { type: "togglePreset", preset: "house" },
      { type: "togglePreset", preset: "god" },
    );

  it("needs at least one person at the table", () => {
    const onlyDedications = run({ type: "togglePreset", preset: "god" });
    expect(ceremonyReducer(onlyDedications, { type: "start", coinIndex: 0 })).toBe(onlyDedications);
  });

  it("cuts one empty slice per recipient, traditional slices first, with the coin baked in", () => {
    const before = table();
    const state = ceremonyReducer(before, { type: "start", coinIndex: 2 });
    const [marija, petar] = before.setup.participants;
    expect(state).toMatchObject({
      phase: "picking",
      cutting: { coinSlice: 2, slices: [null, null, null, null] },
    });
    expect(handOutOrder(state.setup)).toEqual([
      { kind: "dedication", dedication: { id: "preset:god", preset: "god" } },
      { kind: "dedication", dedication: { id: "preset:house", preset: "house" } },
      { kind: "person", participant: marija },
      { kind: "person", participant: petar },
    ]);
  });

  it("ignores a coin position outside the pie", () => {
    const before = table();
    expect(ceremonyReducer(before, { type: "start", coinIndex: 4 })).toBe(before);
    expect(ceremonyReducer(before, { type: "start", coinIndex: -1 })).toBe(before);
  });
});

describe("picking slices", () => {
  const cut = (coinIndex = 1) =>
    run(add("Марија", "Петар", "Јована"), { type: "start", coinIndex });
  it("hands the chosen slice to whoever's turn it is, then moves on to the next person", () => {
    const before = cutState(cut());
    const [marija, petar] = handOutOrder(before.setup);
    expect(currentRecipient(before)).toEqual(marija);
    const after = cutState(ceremonyReducer(before, { type: "pickSlice", slice: 2 }));
    expect(sliceOfTurn(after.cutting, 0)).toBe(2);
    expect(currentRecipient(after)).toEqual(petar);
  });

  it("ignores a slice that is already taken or outside the pie", () => {
    const once = ceremonyReducer(cut(), { type: "pickSlice", slice: 0 });
    expect(ceremonyReducer(once, { type: "pickSlice", slice: 0 })).toBe(once);
    expect(ceremonyReducer(once, { type: "pickSlice", slice: 3 })).toBe(once);
    expect(ceremonyReducer(once, { type: "pickSlice", slice: 1.5 })).toBe(once);
  });

  it("ignores picks before the pie is cut", () => {
    const setup = run(add("Марија"));
    expect(ceremonyReducer(setup, { type: "pickSlice", slice: 0 })).toBe(setup);
  });

  it("starts the search for the coin once every slice is handed out", () => {
    const picks = [2, 0, 1].map((slice) => ({ type: "pickSlice", slice }) as const);
    const searching = picks.reduce(ceremonyReducer, cut());
    expect(searching.phase).toBe("searching");
    expect(currentRecipient(cutState(searching))).toBeUndefined();
    expect(ceremonyReducer(searching, { type: "pickSlice", slice: 0 })).toBe(searching);
  });
});

describe("finding the coin", () => {
  // Coin in slice 1; Марија takes slice 2, За куќата is handed out first and takes slice 1.
  const handedOut = () =>
    run(
      { type: "togglePreset", preset: "house" },
      add("Марија", "Петар"),
      { type: "start", coinIndex: 1 },
      { type: "pickSlice", slice: 1 },
      { type: "pickSlice", slice: 2 },
      { type: "pickSlice", slice: 0 },
    );

  it("reveals the coin only after the search", () => {
    const before = handedOut();
    expect(before.phase).toBe("searching");
    const revealed = ceremonyReducer(before, { type: "revealDone" });
    expect(revealed.phase).toBe("revealed");
    expect(ceremonyReducer(revealed, { type: "revealDone" })).toBe(revealed);
  });

  it("does not reveal while slices are still being handed out", () => {
    const picking = run(add("Марија", "Петар"), { type: "start", coinIndex: 0 });
    expect(ceremonyReducer(picking, { type: "revealDone" })).toBe(picking);
  });

  it("names whoever received the coin slice as the winner, including a traditional slice", () => {
    expect(winnerOf(cutState(handedOut()))).toEqual({
      kind: "dedication",
      dedication: { id: "preset:house", preset: "house" },
    });
  });

  it("goes back to the table for another pie, keeping everyone", () => {
    const before = handedOut();
    expect(ceremonyReducer(before, { type: "playAgain" })).toEqual({
      phase: "setup",
      setup: before.setup,
    });
  });

  it("clears everything", () => {
    expect(ceremonyReducer(handedOut(), { type: "resetAll" })).toBe(initialState);
  });
});

describe("any full ceremony", () => {
  it("gives every recipient exactly one slice and the coin to exactly one of them", () => {
    for (let seed = 1; seed <= 200; seed++) {
      const source = seededSource(seed);
      const people = Array.from({ length: 1 + randomInt(12, source) }, (_, i) => `Гостин ${i}`);
      let state = run({ type: "togglePreset", preset: "god" }, add(...people));
      const slices = people.length + 1;
      state = ceremonyReducer(state, { type: "start", coinIndex: randomInt(slices, source) });
      for (const slice of shuffle([...Array(slices).keys()], source)) {
        state = ceremonyReducer(state, { type: "pickSlice", slice });
      }
      if (state.phase !== "searching") throw new Error(`seed ${seed}: still ${state.phase}`);
      const order = handOutOrder(state.setup);
      const received = order.map((_, turn) => sliceOfTurn(state.cutting, turn));
      expect(received.toSorted((a, b) => a - b)).toEqual([...order.keys()]);
      expect(order).toContainEqual(winnerOf(state));
    }
  });
});
