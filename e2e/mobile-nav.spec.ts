import { expect, test } from "@playwright/test";

test("keeps the active tab visible in the iPhone top navigation without a scrollbar", async ({
  page,
}) => {
  test.skip((page.viewportSize()?.width ?? 0) > 700, "Mobile navigation only");

  await page.goto("/study");
  const rail = page.locator(".nav-rail");
  const activeTab = rail.locator('.nav[aria-current="page"]');

  await expect(activeTab).toHaveText("Studia");
  await expect
    .poll(() =>
      rail.evaluate((element) => getComputedStyle(element).scrollbarWidth),
    )
    .toBe("none");

  await page.getByRole("button", { name: "Impostazioni" }).click();
  await expect(page).toHaveURL(/\/settings$/);
  await expect
    .poll(() =>
      activeTab.evaluate((element) => {
        const rail = element.parentElement;
        if (!rail) return false;
        const railBox = rail.getBoundingClientRect();
        const tabBox = element.getBoundingClientRect();
        return (
          tabBox.left >= railBox.left + 8 && tabBox.right <= railBox.right - 8
        );
      }),
    )
    .toBe(true);

  expect(await page.evaluate(() => window.scrollX)).toBe(0);
});
