import { describe, expect, it } from "vitest";
import { scriptedSource, seededSource } from "../test/seededSource";
import { randomInt, shuffle } from "./random";

describe("randomInt", () => {
  it("always returns an integer in [0, n)", () => {
    const source = seededSource(42);
    for (let i = 0; i < 5_000; i++) {
      const value = randomInt(7, source);
      expect(Number.isInteger(value)).toBe(true);
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(7);
    }
  });

  it("rejects a non-positive or non-integer upper bound", () => {
    expect(() => randomInt(0)).toThrow(RangeError);
    expect(() => randomInt(-3)).toThrow(RangeError);
    expect(() => randomInt(2.5)).toThrow(RangeError);
  });

  it("discards draws from the biased tail instead of folding them with modulo", () => {
    // For n = 3 the largest multiple of 3 below 2^32 is 0xFFFFFFFF, so that value is biased.
    expect(randomInt(3, scriptedSource([0xffffffff, 7]))).toBe(1);
  });

  it("is roughly uniform", () => {
    const source = seededSource(2027);
    const counts = new Array<number>(6).fill(0);
    for (let i = 0; i < 60_000; i++) counts[randomInt(6, source)]! += 1;
    for (const count of counts) {
      expect(count).toBeGreaterThan(9_500);
      expect(count).toBeLessThan(10_500);
    }
  });
});

describe("shuffle", () => {
  it("swaps from the back with Fisher–Yates", () => {
    // i=2 swaps with j=0 → [c,b,a]; i=1 swaps with j=0 → [b,c,a]
    expect(shuffle(["a", "b", "c"], scriptedSource([0, 0]))).toEqual(["b", "c", "a"]);
  });

  it("returns a permutation without touching the input", () => {
    const input = Object.freeze(["Ана", "Бојан", "Весна", "Горан", "Дафина"]);
    const result = shuffle(input, seededSource(7));
    expect([...result].sort()).toEqual([...input].sort());
    expect(input).toEqual(["Ана", "Бојан", "Весна", "Горан", "Дафина"]);
  });
});
