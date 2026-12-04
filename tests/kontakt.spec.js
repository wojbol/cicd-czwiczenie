import { test, expect } from '@playwright/test';

// data jutrzejsza w formacie RRRR-MM-DD (input type=date nie przyjmie daty z przeszłości)
function jutro() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

test('link "kontakt" ze strony głównej prowadzi do zapisów', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'kontakt' }).click();
  await expect(page).toHaveURL(/kontakt/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/zapisy na kosza/i);
});

test('formularz ma datę, godzinę, 5 boisk i e-mail na dole', async ({ page }) => {
  await page.goto('/kontakt.html');

  await expect(page.getByLabel('Data')).toBeVisible();
  await expect(page.getByLabel('Godzina')).toBeVisible();
  await expect(page.locator('input[name="miejsce"]')).toHaveCount(5);

  const email = page.getByLabel('Adres e-mail');
  await expect(email).toBeVisible();
  await expect(email).toHaveAttribute('type', 'email');

  // e-mail jest ostatnim polem formularza
  const ostatnie = page.locator('#zapisy :is(input, select)').last();
  await expect(ostatnie).toHaveAttribute('name', 'email');
});

test('pusty formularz pokazuje błąd i nie zapisuje', async ({ page }) => {
  await page.goto('/kontakt.html');
  await page.getByRole('button', { name: 'Zapisuję się' }).click();

  await expect(page.locator('#blad')).toBeVisible();
  await expect(page.locator('#potwierdzenie')).toBeHidden();
});

test('błędny e-mail blokuje zapis', async ({ page }) => {
  await page.goto('/kontakt.html');
  await page.getByLabel('Data').fill(jutro());
  await page.getByLabel('Godzina').selectOption('18:00');
  await page.getByText('Orlik Rataje').click();
  await page.getByLabel('Adres e-mail').fill('to-nie-jest-mail');
  await page.getByRole('button', { name: 'Zapisuję się' }).click();

  await expect(page.locator('#blad')).toBeVisible();
  await expect(page.locator('#potwierdzenie')).toBeHidden();
});

test('poprawnie wypełniony formularz pokazuje potwierdzenie', async ({ page }) => {
  await page.goto('/kontakt.html');
  const data = jutro();

  await page.getByLabel('Data').fill(data);
  await page.getByLabel('Godzina').selectOption('18:00');
  await page.getByText('Golęcin – boisko 3x3').click();
  await page.getByLabel('Adres e-mail').fill('ziomek@example.com');
  await page.getByRole('button', { name: 'Zapisuję się' }).click();

  const potwierdzenie = page.locator('#potwierdzenie');
  await expect(potwierdzenie).toBeVisible();
  await expect(potwierdzenie).toContainText('Jesteś na liście');
  await expect(potwierdzenie).toContainText(data);
  await expect(potwierdzenie).toContainText('18:00');
  await expect(potwierdzenie).toContainText('Golęcin');
  await expect(potwierdzenie).toContainText('ziomek@example.com');
  await expect(page.locator('#zapisy')).toBeHidden();
});
