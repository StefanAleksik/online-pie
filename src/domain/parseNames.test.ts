import { describe, expect, it } from "vitest";
import { parseNames } from "./parseNames";

describe("parseNames", () => {
  it("reads one name per line (LF or CRLF), trimming and counting blank rows", () => {
    expect(parseNames("  Марија \r\nПетар\n\n   \nЈована\n")).toEqual({
      names: ["Марија", "Петар", "Јована"],
      skippedBlank: 2,
    });
  });

  it("strips a byte-order mark and collapses runs of whitespace inside a name", () => {
    expect(parseNames("\uFEFFБаба   Цвета\nДедо\tТоде").names).toEqual(["Баба Цвета", "Дедо Тоде"]);
  });

  it("joins the columns of a CSV row with a space and skips empty cells", () => {
    expect(parseNames("Марко,Петровски\nАна,,Стојанова\n,,\n").names).toEqual([
      "Марко Петровски",
      "Ана Стојанова",
    ]);
  });

  it("keeps a quoted field together, including commas and escaped quotes", () => {
    expect(parseNames('"Петровски, Марко"\n"Баба ""Цвета"""\n').names).toEqual([
      "Петровски, Марко",
      'Баба "Цвета"',
    ]);
  });

  it("detects semicolon-separated files (Excel with Macedonian locale)", () => {
    expect(parseNames("Име;Презиме\nМарко;Петровски, ст.\n").names).toEqual([
      "Име Презиме",
      "Марко Петровски, ст.",
    ]);
  });

  it("detects tab-separated rows pasted from a spreadsheet", () => {
    expect(parseNames("Ана\tСтојанова, мл.\nБојан\tИлиев").names).toEqual([
      "Ана Стојанова, мл.",
      "Бојан Илиев",
    ]);
  });
});
