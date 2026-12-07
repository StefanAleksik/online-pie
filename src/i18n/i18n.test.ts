import { describe, expect, it } from "vitest";
import { messages } from "./index";

const keysOf = (value: object): string[] =>
  Object.entries(value).flatMap(([key, v]) =>
    typeof v === "object" ? keysOf(v).map((k) => `${key}.${k}`) : [key],
  );

describe("translations", () => {
  it("English covers exactly the Macedonian strings", () => {
    expect(keysOf(messages.en).sort()).toEqual(keysOf(messages.mk).sort());
  });

  it("addresses the person cutting in the Macedonian vocative", () => {
    const { mk } = messages;
    expect(Object.values(mk.vocative)).toEqual(["куме", "кумо", "домаќине", "домаќинке"]);
    expect(mk.pickForPerson(mk.vocative.kuma, "Марија")).toBe("Ајде кумо, бирај парче за Марија");
  });

  it("reports what an import added and skipped", () => {
    expect(
      messages.mk.importReport({ added: 3, duplicates: ["Ана"], overLimit: [], skippedBlank: 2 }),
    ).toBe("Додадени: 3. Веќе на маса: Ана. Прескокнати празни редови: 2.");
  });
});
