import { expect, type Page } from "@playwright/test";

/** Opens a fresh table and seats the guests by pasting a list. */
export async function seatGuests(page: Page, names: string[]) {
  await page.goto("/");
  await page.getByText("Додај повеќе одеднаш").click();
  await page.getByRole("textbox", { name: "Листа со имиња" }).fill(names.join("\n"));
  await page.getByRole("button", { name: "Додај ги од листата" }).click();
}

export const cutPie = (page: Page) => page.getByRole("button", { name: "Исечи ја питата" }).click();

export const pie = (page: Page) => page.getByRole("group", { name: "Питата" });

/** Free slices are named "Парче N"; handed-out ones "Парче N: name". */
export const freeSlices = (page: Page) => pie(page).getByRole("button", { name: /^Парче \d+$/ });

export async function pickSlices(page: Page, count: number) {
  for (let i = 0; i < count; i++) {
    const before = await freeSlices(page).count();
    await freeSlices(page).first().click();
    await expect(freeSlices(page)).toHaveCount(before - 1);
  }
}
