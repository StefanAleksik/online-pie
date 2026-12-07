import { describe, expect, it } from "vitest";
import { wrapLines } from "./shareCard";

const measure = (text: string) => text.length * 10;

describe("wrapLines", () => {
  it("keeps a line that fits", () => {
    expect(wrapLines("Паричето е кај Марија!", 400, measure)).toEqual(["Паричето е кај Марија!"]);
  });

  it("breaks between words when a line gets too wide", () => {
    expect(wrapLines("Паричето е во парчето „За Богородица“!", 200, measure)).toEqual([
      "Паричето е во",
      "парчето „За",
      "Богородица“!",
    ]);
  });

  it("lets a single word longer than the line stand on its own", () => {
    expect(wrapLines("Хиперсуперкалифрагилистички кум", 100, measure)).toEqual([
      "Хиперсуперкалифрагилистички",
      "кум",
    ]);
  });
});
