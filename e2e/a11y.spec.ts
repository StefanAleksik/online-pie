import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { pasteGuests, pickSlices } from "./helpers";

async function seriousViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  return violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
}

test("no serious accessibility problems while setting the table, cutting, or revealing", async ({
  page,
}) => {
  await page.goto("/");
  await pasteGuests(page, ["Марија", "Петар"]);
  await page.getByRole("button", { name: "За куќата" }).click();
  expect(await seriousViolations(page), "setup").toEqual([]);

  await page.getByRole("button", { name: "Исечи ја питата" }).click();
  await pickSlices(page, 1);
  expect(await seriousViolations(page), "cutting").toEqual([]);

  await pickSlices(page, 2);
  await expect(page.getByRole("button", { name: "Нова пита" })).toBeVisible({ timeout: 6000 });
  expect(await seriousViolations(page), "revealed").toEqual([]);
});
