import { screen, within } from "@testing-library/react";
import type userEvent from "@testing-library/user-event";
import { vi } from "vitest";

export type User = ReturnType<typeof userEvent.setup>;

/** Seats the guests, picks the role and cuts the pie. The coin goes into slice `coinSlice`. */
export async function cutPie(
  user: User,
  { guests = ["Марија", "Петар"], role = "Кум", god = false, coinSlice = 0 } = {},
) {
  for (const name of guests) {
    await user.type(screen.getByRole("textbox", { name: "Име на гостинот" }), `${name}{Enter}`);
  }
  await user.click(screen.getByRole("radio", { name: role }));
  if (god) await user.click(screen.getByRole("button", { name: "За Бога" }));
  vi.spyOn(crypto, "getRandomValues").mockImplementationOnce((buffer) => {
    (buffer as Uint32Array)[0] = coinSlice;
    return buffer;
  });
  await user.click(screen.getByRole("button", { name: "Исечи ја питата" }));
}

export const pie = () => screen.getByRole("group", { name: "Питата" });
export const slice = (n: number) =>
  within(pie()).getByRole("button", { name: new RegExp(`^Парче ${n}`) });
export const headline = () => screen.getByRole("heading", { level: 2, name: /Ајде|паричето/ });
