import { expect, test } from "@playwright/test";

test("shows the study and exercise previews in order and accepts an answer", async ({
  page,
}) => {
  await page.goto("/home");

  const study = page.getByRole("region", { name: "Anteprima di Studio" });
  const exercise = page.getByRole("region", {
    name: "Anteprima di Esercitati",
  });
  await expect(study.getByText("Buongiorno", { exact: true })).toBeVisible();
  await expect(exercise.getByText("Buongiorno", { exact: true })).toBeVisible();
  await expect(exercise.locator(".landing-demo-options button")).toHaveCount(4);

  const studyBox = await study.boundingBox();
  const exerciseBox = await exercise.boundingBox();
  if (!studyBox || !exerciseBox)
    throw new Error("Landing preview is missing its layout box");
  expect(exerciseBox.y).toBeGreaterThan(studyBox.y + studyBox.height);

  await exercise.scrollIntoViewIfNeeded();
  await exercise.getByRole("button", { name: "おはようございます" }).click();
  await expect(exercise.getByText("Giusto.", { exact: true })).toBeVisible();
});

test("keeps the compact mobile header and Kotoba home mark readable", async ({
  page,
}) => {
  const isMobile = (page.viewportSize()?.width ?? 0) <= 700;
  await page.goto("/home");

  if (isMobile) {
    await expect(
      page.locator(".portfolio-nav .portfolio-brand>span"),
    ).toBeVisible();
    await expect(
      page.locator(".portfolio-nav .portfolio-brand>b"),
    ).toBeHidden();
    await expect(
      page.locator(".portfolio-nav .landing-home-link"),
    ).toBeHidden();
    await expect(
      page.getByRole("link", { name: "Studio", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Esercitati", exact: true }),
    ).toBeVisible();
  } else {
    await expect(
      page.locator(".portfolio-nav .portfolio-brand>b"),
    ).toBeVisible();
    await expect(
      page.locator(".portfolio-nav .landing-home-link"),
    ).toBeVisible();
  }

  await page.goto("/study");
  if (isMobile) {
    await expect(page.locator(".nav-kotoba-mark")).toBeVisible();
    await expect(page.locator(".nav-home-icon")).toBeHidden();
  } else {
    await expect(page.locator(".nav-kotoba-mark")).toBeHidden();
    await expect(page.locator(".nav-home-icon")).toBeVisible();
  }
});
