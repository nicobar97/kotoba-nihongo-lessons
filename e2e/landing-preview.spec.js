import { expect, test } from '@playwright/test';

test('shows the study and exercise previews in order and accepts an answer', async ({ page }) => {
  await page.goto('/home');

  const study = page.getByRole('region', { name: 'Anteprima di Studio' });
  const exercise = page.getByRole('region', { name: 'Anteprima di Esercitati' });
  await expect(study.getByText('Buongiorno', { exact: true })).toBeVisible();
  await expect(exercise.getByText('Buongiorno', { exact: true })).toBeVisible();
  await expect(exercise.locator('.landing-demo-options button')).toHaveCount(4);

  const studyBox = await study.boundingBox();
  const exerciseBox = await exercise.boundingBox();
  expect(studyBox).not.toBeNull();
  expect(exerciseBox).not.toBeNull();
  expect(exerciseBox.y).toBeGreaterThan(studyBox.y + studyBox.height);

  await exercise.scrollIntoViewIfNeeded();
  await exercise.getByRole('button', { name: 'おはようございます' }).click();
  await expect(exercise.getByText('Giusto.', { exact: true })).toBeVisible();
});
