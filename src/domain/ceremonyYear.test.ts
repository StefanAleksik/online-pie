import { describe, expect, it } from "vitest";
import { ceremonyYear } from "./ceremonyYear";

describe("ceremonyYear", () => {
  it("counts a December ceremony towards the coming year", () => {
    expect(ceremonyYear(new Date(2026, 11, 31, 23, 30))).toBe(2027);
    expect(ceremonyYear(new Date(2026, 11, 1))).toBe(2027);
  });

  it("uses the calendar year from January onwards (New Year, Василица on 14 January)", () => {
    expect(ceremonyYear(new Date(2027, 0, 1))).toBe(2027);
    expect(ceremonyYear(new Date(2027, 0, 14))).toBe(2027);
    expect(ceremonyYear(new Date(2027, 5, 10))).toBe(2027);
  });
});
