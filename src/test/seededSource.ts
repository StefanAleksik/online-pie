import type { RandomSource } from "../domain/random";

/** Deterministic RandomSource (mulberry32) so tests involving randomness are repeatable. */
export function seededSource(seed: number): RandomSource {
  let state = seed >>> 0;
  return (buffer) => {
    for (let i = 0; i < buffer.length; i++) {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      buffer[i] = (t ^ (t >>> 14)) >>> 0;
    }
    return buffer;
  };
}

/** RandomSource that replays the given 32-bit values in order. */
export function scriptedSource(values: number[]): RandomSource {
  const queue = [...values];
  return (buffer) => {
    for (let i = 0; i < buffer.length; i++) {
      const next = queue.shift();
      if (next === undefined) throw new Error("scriptedSource exhausted");
      buffer[i] = next;
    }
    return buffer;
  };
}
