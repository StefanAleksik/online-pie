import { expect, test } from "@playwright/test";
import { freeSlices, pasteGuests, pickSlices, pie } from "./helpers";

const GUESTS = ["Баба Цвета", "Марија", "Петар"];

test("a whole ceremony: set the table, hand out every slice, find the coin, bake another", async ({
  page,
}) => {
  await page.goto("/");
  await pasteGuests(page, GUESTS);
  await page.getByRole("button", { name: "За Бога" }).click();
  await page.getByRole("button", { name: "Исечи ја питата" }).click();

  await expect(
    page.getByRole("heading", { name: "Ајде куме, бирај го парчето „За Бога“" }),
  ).toBeVisible();
  await expect(freeSlices(page)).toHaveCount(4);
  await pickSlices(page, 4);

  await expect(page.getByRole("heading", { name: "Се бара паричето…" })).toBeVisible();
  const winner = page.getByRole("heading", { level: 2, name: /^Паричето е (кај|во парчето)/ });
  await expect(winner).toBeVisible({ timeout: 6000 });
  const recipients = [...GUESTS.map((name) => `кај ${name}!`), "во парчето „За Бога“!"];
  expect(recipients.map((ending) => `Паричето е ${ending}`)).toContain(await winner.textContent());

  await expect(page.getByRole("button", { name: /Сподели|Зачувај слика/ })).toBeVisible();
  await page.getByRole("button", { name: "Нова пита" }).click();
  await expect(page.getByRole("list", { name: "Кој е на маса?" }).getByRole("listitem")).toHaveText(
    GUESTS,
  );
});

test("a reload in the middle of the ceremony resumes at the same turn", async ({ page }) => {
  await page.goto("/");
  await pasteGuests(page, GUESTS);
  await page.getByRole("button", { name: "Исечи ја питата" }).click();
  await pickSlices(page, 1);
  await expect(
    page.getByRole("heading", { name: "Ајде куме, бирај парче за Марија" }),
  ).toBeVisible();

  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Ајде куме, бирај парче за Марија" }),
  ).toBeVisible();
  await expect(pie(page).getByRole("button", { name: /: Баба Цвета$/ })).toBeVisible();
  await expect(freeSlices(page)).toHaveCount(2);
});

test("English stays chosen after a reload", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "EN" }).click();
  await expect(page.getByRole("heading", { name: "Who is at the table?" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Who is at the table?" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("the pie fits the screen and its slices can be tapped", async ({ page }) => {
  await page.goto("/");
  await pasteGuests(page, GUESTS);
  await page.getByRole("button", { name: "Исечи ја питата" }).click();

  const viewport = page.viewportSize();
  const box = await pie(page).boundingBox();
  expect(box && viewport && box.x >= 0 && box.x + box.width <= viewport.width).toBe(true);
  await freeSlices(page).first().click();
  await expect(freeSlices(page)).toHaveCount(2);
});
