import { describe, expect, it } from "vitest";
import { messages } from "./index";

describe("translations", () => {
  it("addresses the person cutting in the Macedonian vocative", () => {
    const { mk } = messages;
    expect(Object.values(mk.vocative)).toEqual(["куме", "кумо", "домаќине", "домаќинке"]);
    expect(mk.pickForPerson(mk.vocative.kuma, "Марија")).toBe("Ајде кумо, бирај парче за Марија");
  });

  it("reports what an import added and skipped", () => {
    expect(
      messages.mk.importReport({
        accepted: ["Петар", "Марија", "Вера"].map((name) => ({ id: name, name })),
        duplicates: ["Ана"],
        overLimit: [],
        skippedBlank: 2,
      }),
    ).toBe("Додадени: 3. Веќе на маса: Ана. Прескокнати празни редови: 2.");
  });

  it("counts slices with the Macedonian plural (21 is singular, 11 is not)", () => {
    const { mk } = messages;
    expect(mk.progress(0, 1)).toBe("Поделени 0 од 1 парче");
    expect(mk.progress(3, 11)).toBe("Поделени 3 од 11 парчиња");
    expect(mk.progress(5, 21)).toBe("Поделени 5 од 21 парче");
  });
});
