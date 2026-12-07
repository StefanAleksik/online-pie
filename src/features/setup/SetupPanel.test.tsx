import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { App } from "../../app/App";

const setup = () => {
  const user = userEvent.setup();
  render(<App />);
  return user;
};

const guests = () => {
  const list = screen.queryByRole("list", { name: "Кој е на маса?" });
  return list
    ? within(list)
        .getAllByRole("listitem")
        .map((li) => li.textContent)
    : [];
};
const nameInput = () => screen.getByRole("textbox", { name: "Име на гостинот" });

async function addGuests(user: ReturnType<typeof userEvent.setup>, ...names: string[]) {
  for (const name of names) await user.type(nameInput(), `${name}{Enter}`);
}

describe("setting the table", () => {
  it("invites you to add the first guest", () => {
    setup();
    expect(screen.getByText("Уште нема никој на маса. Додај го првиот гостин.")).toBeVisible();
  });

  it("adds guests with Enter or the Add button and clears the field", async () => {
    const user = setup();
    await user.type(nameInput(), "Марија{Enter}");
    await user.type(nameInput(), "Петар");
    await user.click(screen.getByRole("button", { name: "Додај" }));
    expect(guests()).toEqual(["Марија", "Петар"]);
    expect(nameInput()).toHaveValue("");
    expect(screen.getByText("2 од 50 парчиња")).toBeVisible();
  });

  it("says so when a guest is already at the table", async () => {
    const user = setup();
    await addGuests(user, "Марија", "марија");
    expect(guests()).toEqual(["Марија"]);
    expect(screen.getByRole("status")).toHaveTextContent("марија е веќе на маса.");
  });

  it("removes a guest", async () => {
    const user = setup();
    await addGuests(user, "Марија", "Петар");
    await user.click(screen.getByRole("button", { name: "Отстрани: Марија" }));
    expect(guests()).toEqual(["Петар"]);
  });

  it("moves guests up and down, but not past either end", async () => {
    const user = setup();
    await addGuests(user, "Марија", "Петар", "Јована");
    expect(screen.getByRole("button", { name: "Помести нагоре: Марија" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Помести надолу: Јована" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Помести нагоре: Јована" }));
    await user.click(screen.getByRole("button", { name: "Помести надолу: Марија" }));
    expect(guests()).toEqual(["Јована", "Марија", "Петар"]);
  });

  it("shuffles the order without losing anyone", async () => {
    const user = setup();
    await addGuests(user, "Марија", "Петар", "Јована", "Бојан");
    await user.click(screen.getByRole("button", { name: "Измешај го редоследот" }));
    expect(guests().toSorted()).toEqual(["Марија", "Петар", "Јована", "Бојан"].toSorted());
  });

  it("adds a pasted list and reports what it skipped", async () => {
    const user = setup();
    await addGuests(user, "Марија");
    await user.click(screen.getByText("Додај повеќе одеднаш"));
    await user.click(screen.getByRole("textbox", { name: "Листа со имиња" }));
    await user.paste("Петар\n\nмарија\nЈована");
    await user.click(screen.getByRole("button", { name: "Додај ги од листата" }));
    expect(guests()).toEqual(["Марија", "Петар", "Јована"]);
    expect(screen.getByRole("status")).toHaveTextContent(
      "Додадени: 2. Веќе на маса: марија. Прескокнати празни редови: 1.",
    );
    expect(screen.getByRole("textbox", { name: "Листа со имиња" })).toHaveValue("");
  });

  it("adds guests from an uploaded CSV file", async () => {
    const user = setup();
    await user.click(screen.getByText("Додај повеќе одеднаш"));
    const file = new File(["Име;Презиме\nМарко;Петровски\n"], "gosti.csv", { type: "text/csv" });
    await user.upload(screen.getByLabelText("Подигни датотека"), file);
    expect(await screen.findByText("Марко Петровски")).toBeVisible();
    expect(guests()).toEqual(["Име Презиме", "Марко Петровски"]);
  });

  it(`stops at 50 slices and names who did not fit`, async () => {
    const user = setup();
    await user.click(screen.getByText("Додај повеќе одеднаш"));
    await user.click(screen.getByRole("textbox", { name: "Листа со имиња" }));
    await user.paste(Array.from({ length: 51 }, (_, i) => `Гостин ${i + 1}`).join("\n"));
    await user.click(screen.getByRole("button", { name: "Додај ги од листата" }));
    expect(guests()).toHaveLength(50);
    expect(screen.getByRole("status")).toHaveTextContent("Нема место за: Гостин 51.");
    expect(screen.getByText("Питата има најмногу 50 парчиња.")).toBeVisible();
    expect(nameInput()).toBeDisabled();
  });

  it("remembers who is cutting the pie", async () => {
    const user = setup();
    await user.click(screen.getByRole("radio", { name: "Кума" }));
    expect(screen.getByRole("radio", { name: "Кума" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Кум" })).not.toBeChecked();
  });

  it("switches traditional slices on and off and adds your own", async () => {
    const user = setup();
    const god = screen.getByRole("button", { name: "За Бога" });
    await user.click(god);
    expect(god).toHaveAttribute("aria-pressed", "true");
    await user.type(screen.getByRole("textbox", { name: "Свое парче" }), "За патникот{Enter}");
    expect(screen.getByText("За патникот")).toBeVisible();
    expect(screen.getByText("2 од 50 парчиња")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Отстрани: За патникот" }));
    expect(screen.queryByText("За патникот")).not.toBeInTheDocument();
    await user.click(god);
    expect(god).toHaveAttribute("aria-pressed", "false");
  });

  it("cannot cut the pie until a guest is at the table", async () => {
    const user = setup();
    const start = screen.getByRole("button", { name: "Исечи ја питата" });
    expect(start).toBeDisabled();
    expect(start).toHaveAccessibleDescription("Додај барем еден гостин за да ја исечеш питата.");
    await addGuests(user, "Марија");
    expect(start).toBeEnabled();
  });

  it("clears everything after confirming", async () => {
    const user = setup();
    await addGuests(user, "Марија", "Петар");
    await user.click(screen.getByRole("button", { name: "Исчисти сè" }));
    await user.click(screen.getByRole("button", { name: "Откажи" }));
    expect(guests()).toHaveLength(2);
    await user.click(screen.getByRole("button", { name: "Исчисти сè" }));
    await user.click(screen.getByRole("button", { name: "Да, исчисти" }));
    expect(guests()).toEqual([]);
  });
});
