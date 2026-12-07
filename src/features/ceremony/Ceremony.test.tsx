import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "../../app/App";
import { cutPie, headline, pie, slice } from "../../test/ceremonyFlow";

afterEach(() => vi.restoreAllMocks());

describe("handing out the slices", () => {
  it("cuts one slice per recipient and asks the host, by role, to pick the first one", async () => {
    const user = userEvent.setup();
    render(<App />);
    await cutPie(user, { role: "Кума", god: true });
    expect(within(pie()).getAllByRole("button")).toHaveLength(3);
    expect(headline()).toHaveTextContent("Ајде кумо, бирај го парчето „За Бога“");
    expect(headline()).toHaveFocus();
  });

  it("gives the picked slice to whoever's turn it is and moves on", async () => {
    const user = userEvent.setup();
    render(<App />);
    await cutPie(user);
    await user.click(slice(2));
    expect(slice(2)).toHaveAccessibleName("Парче 2: Марија");
    expect(slice(2)).toHaveAttribute("aria-disabled", "true");
    expect(headline()).toHaveTextContent("Ајде куме, бирај парче за Петар");
    expect(screen.getByRole("heading", { name: "Поделени 1 од 2 парчиња" })).toBeVisible();
  });

  it("ignores a slice that is already taken", async () => {
    const user = userEvent.setup();
    render(<App />);
    await cutPie(user);
    await user.click(slice(1));
    await user.click(slice(1));
    expect(headline()).toHaveTextContent("за Петар");
  });

  it("can be cut with the keyboard", async () => {
    const user = userEvent.setup();
    render(<App />);
    await cutPie(user, { guests: ["Марија", "Петар", "Јована"] });
    await user.tab();
    expect(slice(1)).toHaveFocus();
    await user.keyboard("{Enter}");
    await user.tab();
    await user.keyboard(" ");
    expect(headline()).toHaveTextContent("за Јована");
  });

  it("starts over after confirming, keeping everyone at the table", async () => {
    const user = userEvent.setup();
    render(<App />);
    await cutPie(user);
    await user.click(slice(1));
    await user.click(screen.getByRole("button", { name: "Почни одново" }));
    await user.click(screen.getByRole("button", { name: "Продолжи со сечење" }));
    expect(headline()).toHaveTextContent("за Петар");
    await user.click(screen.getByRole("button", { name: "Почни одново" }));
    await user.click(screen.getByRole("button", { name: "Да, почни одново" }));
    expect(screen.getByRole("list", { name: "Кој е на маса?" })).toHaveTextContent("МаријаПетар");
  });

  it("resumes where it was after the page is reloaded", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await cutPie(user, { guests: ["Марија", "Петар", "Јована"] });
    await user.click(slice(3));
    unmount();
    render(<App />);
    expect(headline()).toHaveTextContent("за Петар");
    expect(slice(3)).toHaveAccessibleName("Парче 3: Марија");
  });
});
