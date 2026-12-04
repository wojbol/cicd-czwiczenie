import { test, expect } from '@playwright/test';

test('z kontaktu jest link do strony z boiskami', async ({ page }) => {
  await page.goto('/kontakt.html');
  await page.getByRole('link', { name: /zobacz zdjęcia i opisy boisk/i }).click();
  await expect(page).toHaveURL(/boiska/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/nasze boiska/i);
});

test('strona boisk ma 5 boisk ze zdjęciem, źródłem i 5-zdaniowym opisem', async ({ page }) => {
  await page.goto('/boiska.html');

  const plakaty = page.locator('article.plakat');
  await expect(plakaty).toHaveCount(5);

  for (let i = 0; i < 5; i++) {
    const plakat = plakaty.nth(i);
    await expect(plakat.getByRole('heading', { level: 2 })).toBeVisible();

    const img = plakat.locator('img');
    await expect(img).toHaveAttribute('alt', /.+/);
    await expect(img).toHaveAttribute('src', /wikimedia\.org/);
    await expect(plakat.locator('figcaption')).toContainText('CC BY-SA');

    const opis = (await plakat.locator('.opis').innerText()).trim();
    const zdania = opis.split(/[.!?]+/).map((z) => z.trim()).filter(Boolean);
    expect(zdania).toHaveLength(5);
  }
});

test('boiska na stronie boisk to te same co w formularzu', async ({ page }) => {
  await page.goto('/boiska.html');
  const naStronie = await page.locator('article.plakat h2').allInnerTexts();

  await page.goto('/kontakt.html');
  const wFormularzu = await page.locator('input[name="miejsce"]').evaluateAll(
    (radia) => radia.map((r) => r.value)
  );

  expect(naStronie).toEqual(wFormularzu);
});

test('"Zapisz się tutaj" otwiera formularz z wybranym boiskiem', async ({ page }) => {
  await page.goto('/boiska.html');
  await page.locator('#wilda').getByRole('link', { name: 'Zapisz się tutaj' }).click();

  await expect(page).toHaveURL(/kontakt(\.html)?#wilda$/);
  await expect(page.locator('input[data-id="wilda"]')).toBeChecked();
});
