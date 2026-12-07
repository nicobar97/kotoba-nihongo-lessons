import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

async function startFresh(page: Page): Promise<void> {
  await page.goto("/study");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Crea un gruppo di schede." }),
  ).toBeVisible();
}

async function chooseFiveItems(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Impostazioni" }).click();
  await page
    .getByRole("group", { name: "Numero di elementi per gruppo" })
    .getByRole("button", { name: "5", exact: true })
    .click();
  await page.getByRole("button", { name: "Studia" }).click();
}

async function createGroup(page: Page): Promise<void> {
  await chooseFiveItems(page);
  await page.getByRole("button", { name: "Crea gruppo" }).click();
  await expect(page.getByText("Gruppo · 1 di 5")).toBeVisible();
}

async function moveToExercise(page: Page): Promise<void> {
  for (let index = 0; index < 5; index += 1) {
    await page
      .getByRole("button", {
        name: index === 4 ? "Vai all’esercitazione" : "Prossimo elemento",
      })
      .click();
  }
  await expect(page).toHaveURL(/\/exercise\/session$/);
  await expect(page.getByText(/^DOMANDA 01 \/ 05/)).toBeVisible();
  await expect(page.locator(".answer-choice")).toHaveCount(4);
}

test.beforeEach(async ({ page }) => {
  await startFresh(page);
});

test("uses the dedicated Home route and keeps project information in settings", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /Comincia con こんにちは/ }),
  ).toBeVisible();
  await expect(page.locator(".landing-demo")).toHaveCount(2);
  await page.getByRole("link", { name: "Apri il quaderno" }).click();
  await expect(page).toHaveURL(/\/study$/);
  await page.getByRole("button", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL(/\/home$/);
  await page.locator(".landing-nav-cta").click();
  await expect(page).toHaveURL(/\/study$/);
  await page.getByRole("button", { name: "Impostazioni" }).click();
  await page.getByRole("button", { name: "Il progetto" }).click();
  await expect(page).toHaveURL(/\/settings\/about$/);
  await expect(
    page.getByRole("heading", { name: "Da dove nasce Kotoba" }),
  ).toBeVisible();
});

test("proposes cards in lesson order and moves the group into exercise", async ({
  page,
}) => {
  await createGroup(page);
  const lessonNumbers = [];

  for (let index = 0; index < 5; index += 1) {
    const badge = await page.locator(".card-top > span").nth(1).innerText();
    lessonNumbers.push(Number(badge.match(/LEZIONE (\d+)/)?.[1]));
    await page
      .getByRole("button", {
        name: index === 4 ? "Vai all’esercitazione" : "Prossimo elemento",
      })
      .click();
  }

  expect(lessonNumbers.every(Number.isFinite)).toBe(true);
  expect(lessonNumbers).toEqual([...lessonNumbers].sort((a, b) => a - b));
  await expect(page).toHaveURL(/\/exercise\/session$/);
  await expect(page.getByText(/^DOMANDA 01 \/ 05/)).toBeVisible();
});

test("restores the current study item after a page refresh", async ({
  page,
}) => {
  await createGroup(page);
  const firstJapanese = await page.locator(".review-answer strong").innerText();
  await page.getByRole("button", { name: "Prossimo elemento" }).click();
  await expect(page.getByText("Gruppo · 2 di 5")).toBeVisible();
  await expect(page.locator(".review-answer strong")).not.toHaveText(
    firstJapanese,
  );
  const japanese = await page.locator(".review-answer strong").innerText();

  await page.reload();

  await expect(page.getByText("Gruppo · 2 di 5")).toBeVisible();
  await expect(page.locator(".review-answer strong")).toHaveText(japanese);
});

test("keeps an unlearned card and removes it from the group once learned", async ({
  page,
}) => {
  await createGroup(page);
  const firstKey = await page.evaluate(() => {
    const saved = localStorage.getItem("kotoba-learning-v1");
    return saved ? (JSON.parse(saved).deck[0] as string) : "";
  });
  await moveToExercise(page);

  await page.getByRole("button", { name: "Non la ricordo ancora" }).click();
  await page.getByRole("button", { name: "Da ripassare" }).click();
  await expect(page.getByText(/^DOMANDA 02 \/ 05/)).toBeVisible();
  await page.getByRole("button", { name: "Studia" }).click();
  await expect(page.locator(".journey-item")).toHaveCount(5);
  await expect
    .poll(() =>
      page.evaluate((key) => {
        const saved = localStorage.getItem("kotoba-learning-v1");
        return saved ? JSON.parse(saved).deck.includes(key) : false;
      }, firstKey),
    )
    .toBe(true);

  await page.getByRole("button", { name: "Esercitati" }).click();
  await page.getByRole("button", { name: "Continua l’esercitazione" }).click();
  await page.locator('.answer-choice[data-correct="true"]').click();
  const learnedKey = await page.evaluate(() => {
    const saved = localStorage.getItem("kotoba-learning-v1");
    return saved ? (JSON.parse(saved).deck[1] as string) : "";
  });
  await page.getByRole("button", { name: "Imparata" }).click();
  await expect(page.getByText(/^DOMANDA 03 \/ 05/)).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() => {
        const saved = localStorage.getItem("kotoba-learning-v1");
        return saved ? JSON.parse(saved).deck : [];
      }),
    )
    .not.toContain(learnedKey);
  await page.getByRole("button", { name: "Studia" }).click();
  await expect(page.locator(".journey-item")).toHaveCount(4);
  await expect
    .poll(() =>
      page.evaluate((key) => {
        const saved = localStorage.getItem("kotoba-learning-v1");
        return saved ? JSON.parse(saved).deck.includes(key) : false;
      }, firstKey),
    )
    .toBe(true);
});

test("keeps the exercise count steady and completes the first group", async ({
  page,
}) => {
  await createGroup(page);
  await moveToExercise(page);

  for (let index = 0; index < 5; index += 1) {
    await expect(
      page.getByText(new RegExp(`^DOMANDA 0${index + 1} \/ 05`)),
    ).toBeVisible();
    await page.locator('.answer-choice[data-correct="true"]').click();
    await page.getByRole("button", { name: "Imparata" }).click();
    if (index === 0) {
      await expect(page.getByText(/^DOMANDA 02 \/ 05/)).toBeVisible();
      await page.reload();
      await expect(page).toHaveURL(/\/exercise\/session$/);
      await expect(page.getByText(/^DOMANDA 02 \/ 05/)).toBeVisible();
    }
  }

  await expect(page).toHaveURL(/\/study$/);
  await expect(
    page.getByRole("heading", { name: "Hai finito il gruppo." }),
  ).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          Object.keys(
            JSON.parse(localStorage.getItem("kotoba-progress-v2") || "{}"),
          ).length,
      ),
    )
    .toBe(5);
});

test("exports and imports the current session as Base64", async ({ page }) => {
  await createGroup(page);
  const firstJapanese = await page.locator(".review-answer strong").innerText();
  await page.getByRole("button", { name: "Prossimo elemento" }).click();
  await expect(page.getByText("Gruppo · 2 di 5")).toBeVisible();
  const japanese = page.locator(".review-answer strong");
  await expect(japanese).not.toHaveText(firstJapanese);
  const expectedJapanese = await japanese.innerText();

  await page.getByRole("button", { name: "Impostazioni" }).click();
  await page.getByRole("button", { name: "Esporta / importa dati" }).click();
  await page.getByRole("button", { name: "Esporta sessione" }).click();
  const code = await page
    .getByRole("textbox", { name: "Codice esportato" })
    .inputValue();
  const payload = await page.evaluate((base64) => {
    const binary = atob(base64);
    return JSON.parse(
      new TextDecoder().decode(
        Uint8Array.from(binary, (char) => char.charCodeAt(0)),
      ),
    );
  }, code);
  expect(payload.format).toBe("kotoba-session");
  expect(payload.version).toBe(1);
  expect(payload.data["kotoba-learning-v1"].studyIndex).toBe(1);

  await page.evaluate(() => localStorage.clear());
  await page.getByRole("textbox", { name: "Codice da importare" }).fill(code);
  await page.getByRole("button", { name: "Importa sessione" }).click();
  await expect(page).toHaveURL(/\/study\/session$/);
  await expect(page.getByText("Gruppo · 2 di 5")).toBeVisible();
  await expect(page.locator(".review-answer strong")).toHaveText(
    expectedJapanese,
  );
});

test("resets the learning journey after confirmation and preserves practice size", async ({
  page,
}) => {
  await createGroup(page);
  await moveToExercise(page);
  await page.locator('.answer-choice[data-correct="true"]').click();
  await page.getByRole("button", { name: "Imparata" }).click();
  await expect(page.getByText(/^DOMANDA 02 \/ 05/)).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem("kotoba-learning-v1")))
    .not.toBeNull();
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          Object.keys(
            JSON.parse(localStorage.getItem("kotoba-progress-v2") || "{}"),
          ).length,
      ),
    )
    .toBe(1);
  await page.getByRole("button", { name: "Impostazioni" }).click();
  await page.getByRole("button", { name: "Esporta / importa dati" }).click();
  await page.getByRole("button", { name: "Resetta il percorso" }).click();
  await expect(page.getByRole("alert")).toContainText(
    "Vuoi cancellare i progressi e ricominciare?",
  );
  await page.getByRole("button", { name: "Conferma reset" }).click();

  await expect(page).toHaveURL(/\/study$/);
  await expect(
    page.getByRole("heading", { name: "Crea un gruppo di schede." }),
  ).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() =>
        JSON.parse(localStorage.getItem("kotoba-learning-v1") || "null"),
      ),
    )
    .toMatchObject({ deck: [], phase: "empty" });
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          Object.keys(
            JSON.parse(localStorage.getItem("kotoba-progress-v2") || "{}"),
          ).length,
      ),
    )
    .toBe(0);
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem("kotoba-batch-size")))
    .toBe("5");
});
