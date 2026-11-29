import { expect, test } from '@playwright/test';

const publicRoutes = [
  '/',
  '/discover/',
  '/forged-wheels/collection/',
  '/cast-wheel-collection/',
  '/wheel-product/',
  '/wheel-enquiry/',
  '/configure/',
  '/customize/',
  '/my-garage/',
  '/account/',
  '/fitment-guide/',
  '/fitment-report/',
  '/contact/',
  '/about-us/',
  '/technical-support/',
  '/terms-of-use/',
  '/privacy-policy/',
  '/cookie-policy/',
  '/privacy-request/',
];

test('all public routes retain the shared PDS header and footer without horizontal overflow', async ({ page }) => {
  const failures: string[] = [];

  for (const route of publicRoutes) {
    for (const width of [375, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      const response = await page.goto(route, { waitUntil: 'domcontentloaded' });
      expect(response?.ok(), route + ' should return a successful response').toBeTruthy();
      await expect(page.locator('main')).toHaveCount(1);
      await expect(page.locator('.ouranos-header')).toHaveCount(1);
      await expect(page.locator('footer')).toHaveCount(1);

      const layout = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        document: document.documentElement.scrollWidth,
        foundation: getComputedStyle(document.documentElement).getPropertyValue('--ouranos-content-max').trim(),
      }));
      if (layout.document > layout.viewport + 1) {
        failures.push(route + ' at ' + width + 'px overflows by ' + (layout.document - layout.viewport) + 'px');
      }
      expect(layout.foundation).toBe('82.5rem');
    }
  }

  expect(failures, failures.join('\n')).toEqual([]);
});

test('Admin Panel uses the same PDS foundation without public marketing navigation', async ({ page }) => {
  for (const width of [375, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    const response = await page.goto('/admin-panel/', { waitUntil: 'domcontentloaded' });
  expect(response?.ok()).toBeTruthy();
  await expect(page.locator('main.admin-main')).toHaveCount(1);
  await expect(page.locator('p-canvas')).toHaveCount(1);
  await expect(page.locator('.ouranos-header')).toHaveCount(0);
  await expect(page.locator('footer')).toHaveCount(0);
    await expect(page.locator('p-heading').filter({ hasText: 'Product management' })).toHaveCount(1);
    const widthCheck = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1);
    expect(widthCheck, 'Admin Panel should not overflow at ' + width + 'px').toBeTruthy();
  }
});
