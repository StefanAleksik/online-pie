/** Fills the buffer with uniformly random 32-bit values, like `crypto.getRandomValues`. */
export type RandomSource = (buffer: Uint32Array<ArrayBuffer>) => Uint32Array<ArrayBuffer>;

const UINT32_RANGE = 2 ** 32;

const cryptoSource: RandomSource = (buffer) => crypto.getRandomValues(buffer);

/** Uniform random integer in [0, n). */
export function randomInt(n: number, source: RandomSource = cryptoSource): number {
  if (!Number.isInteger(n) || n <= 0) {
    throw new RangeError(`randomInt: n must be a positive integer, got ${n}`);
  }
  // Rejection sampling: only accept draws below the largest multiple of n that fits in 32 bits.
  const limit = Math.floor(UINT32_RANGE / n) * n;
  const buffer = new Uint32Array(1);
  for (;;) {
    const draw = source(buffer)[0] ?? 0;
    if (draw < limit) return draw % n;
  }
}

/** Returns a uniformly shuffled copy (Fisher–Yates). */
export function shuffle<T>(items: readonly T[], source: RandomSource = cryptoSource): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(i + 1, source);
    [result[i], result[j]] = [result[j] as T, result[i] as T];
  }
  return result;
}
