import { expect, test } from '@playwright/test';

test.describe('Wheel Offset Calculator', () => {
  test('shows premium calculator, live axle calculations and formula explanations', async ({ page }) => {
    await page.goto('/wheel-offset-calculator/');
    await expect(page).toHaveTitle(/Wheel Offset Calculator/);
    await expect(page.getByRole('heading', { name: 'Understand every millimetre.' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Front wheel' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Rear wheel' })).toBeVisible();
    const front = page.locator('[data-axle="front"]');
    await expect(front.locator('[data-result="outer"]')).toHaveText('+27.7 in');
    await expect(front.locator('[data-result="inner"]')).toHaveText('+2.3 in');
    await expect(page.getByText('((W₂ − W₁) × 25.4 ÷ 2) − (ET₂ − ET₁)')).toBeVisible();

    await front.locator('[data-field="newEt"]').fill('45');
    await expect(front.locator('[data-result="outer"]')).toHaveText('+17.7 in');
    await front.locator('[data-field="innerGap"]').fill('8');
    await expect(front.locator('[data-result="innerGap"]')).toHaveText('10.3 mm');

    await page.getByRole('button', { name: 'MM' }).click();
    await expect(front.locator('[data-result="outer"]')).toHaveText('+17.7 mm');
    await expect(front.locator('[data-field="newWidth"]')).toHaveValue('228.6');
    await page.getByRole('button', { name: 'Reset example values' }).click();
    await expect(front.locator('[data-result="outer"]')).toHaveText('+27.7 in');
  });

  test('explains that calculated geometry does not guarantee physical fitment', async ({ page }) => {
    await page.goto('/wheel-offset-calculator/');
    await expect(page.getByText(/does not measure the actual tyre section/i)).toBeVisible();
    await expect(page.getByRole('link', { name: /Vehicle Fitment Finder/ })).toHaveAttribute('href', '/vehicle-fitment-finder/');
  });
});
