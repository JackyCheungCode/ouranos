import { expect, test } from '@playwright/test';

test('About Us preserves the engineering story in the React and Fluent UI shell', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto('/about-us/', { waitUntil: 'domcontentloaded' });

  await expect(page).toHaveTitle('OURANOS | About Us — Beyond the Wheel');
  await expect(page.locator('main.about-shell')).toHaveCount(1);
  await expect(page.locator('main.about-shell > section')).toHaveCount(10);
  await expect(page.locator('h1#about-title')).toContainText(/BEYOND\s*THE WHEEL\./);
  await expect(page.locator('h2#manufacturing-title')).toContainText('TWO MANUFACTURING ROUTES');
  await expect(page.locator('h2#quality-title')).toContainText('QUALITY MUST BE MEASURED');
  await expect(page.locator('h2#development-title')).toContainText('FROM CONCEPT');
  await expect(page.locator('a.fui-Button[href="/forged-wheels/collection/"]')).toHaveCount(2);
  await expect(page.locator('a.fui-Button[href="/cast-wheel-collection/"]')).toHaveCount(4);
  await expect(page.locator('header[aria-label="OURANOS site header"]')).toHaveCount(1);
  await expect(page.locator('footer')).toContainText('About Ouranos');
  await expect(page.locator('main.about-shell p-heading, main.about-shell p-text, main.about-shell p-button')).toHaveCount(0);
  expect(pageErrors).toEqual([]);
});

test('About Us layout remains usable at mobile, tablet and desktop widths', async ({ page }) => {
  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const response = await page.goto('/about-us/', { waitUntil: 'domcontentloaded' });
    expect(response?.status()).toBe(200);
    await expect(page.locator('main.about-shell > section')).toHaveCount(10);
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    );
    expect(hasOverflow, 'About Us should not overflow at ' + width + 'px').toBeFalsy();
  }
});
