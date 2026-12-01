import { expect, test } from '@playwright/test';

test('Engineering Tools renders its ten tool cards with the React and Fluent UI shell', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto('/engineering-tools/', { waitUntil: 'domcontentloaded' });

  await expect(page).toHaveTitle('OURANOS | Engineering Tools');
  await expect(page.locator('main.engineering-shell')).toHaveCount(1);
  await expect(page.locator('.engineering-tool-card')).toHaveCount(10);
  await expect(page.locator('#wheel-design-studio')).toHaveAttribute('href', '/customize/');
  await expect(page.locator('#vehicle-fitment-finder')).toHaveAttribute('href', '/vehicle-fitment-finder/');
  await expect(page.locator('#offset-calculator')).toHaveAttribute('href', '/wheel-offset-calculator/');
  await expect(page.locator('#wheel-tire-fitment-calculator')).toHaveAttribute('href', '/wheel-tire-fitment-calculator/');
  await expect(page.locator('.engineering-hero__actions a.fui-Button')).toHaveCount(2);
  await expect(page.locator('.engineering-note a.fui-Button')).toHaveCount(1);
  await expect(page.locator('header[aria-label="OURANOS site header"]')).toHaveCount(1);
  await expect(page.locator('footer')).toContainText('About Ouranos');
  await expect(page.locator('main.engineering-shell p-heading, main.engineering-shell p-text, main.engineering-shell p-button')).toHaveCount(0);
  expect(pageErrors).toEqual([]);
});

test('Engineering Tools remains responsive without horizontal overflow', async ({ page }) => {
  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const response = await page.goto('/engineering-tools/', { waitUntil: 'domcontentloaded' });
    expect(response?.status()).toBe(200);
    await expect(page.locator('.engineering-tool-card')).toHaveCount(10);
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    );
    expect(hasOverflow, 'Engineering Tools should not overflow at ' + width + 'px').toBeFalsy();
  }
});
