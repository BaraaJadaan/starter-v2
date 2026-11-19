import { expect, test } from '@playwright/test';

test('admin app loads the Arabic RTL home page', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.getByRole('heading', { name: 'لوحة الإدارة' })).toBeVisible();
});

test('admin app lists the items from the mocks', async ({ page }) => {
  await page.goto('/items');
  await expect(page.getByRole('table')).toBeVisible();
  await expect(page.getByText('ITM-0001')).toBeVisible();
});
