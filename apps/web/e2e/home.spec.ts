import { expect, test } from '@playwright/test';

const themes = [
  { colorScheme: 'light', background: 'rgb(255, 255, 255)', ink: 'rgb(15, 22, 20)' },
  { colorScheme: 'dark', background: 'rgb(12, 18, 16)', ink: 'rgb(238, 243, 241)' },
] as const;

for (const { colorScheme, background, ink } of themes) {
  test(`home page uses the ${colorScheme} tokens`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/');

    await expect(page.locator('body')).toHaveCSS('background-color', background);
    await expect(page.locator('body')).toHaveCSS('color', ink);
  });
}

test('home page is Indonesian and has one main landmark', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('html')).toHaveAttribute('lang', 'id');
  await expect(page.getByRole('main')).toHaveCount(1);
  await expect(page.getByText('Belum ada CV.')).toBeVisible();
});

test('unknown address answers 404 in Indonesian', async ({ page }) => {
  const response = await page.goto('/tidak-ada');

  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Halaman tidak ditemukan' })).toBeVisible();
});
