import { expect, test } from '@playwright/test';

test('About Us presents OURANOS engineering story with the shared PDS layout', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await page.goto('/about-us/', { waitUntil: 'domcontentloaded' });

  await expect(page).toHaveTitle('OURANOS | About Us — Beyond the Wheel');
  await expect(page.locator('main.about-shell')).toHaveCount(1);
  await expect(page.locator('main.about-shell > section')).toHaveCount(10);
  await expect(page.locator('p-heading#about-title')).toContainText(/BEYOND\s*THE WHEEL\./);
  await expect(page.locator('p-heading#manufacturing-title')).toContainText(
    'TWO MANUFACTURING ROUTES',
  );
  await expect(page.locator('p-heading#quality-title')).toContainText('QUALITY MUST BE MEASURED');
  await expect(page.locator('p-heading#development-title')).toContainText('FROM CONCEPT');
  await expect(page.locator('p-button[href="/forged-wheels/collection/"]')).toHaveCount(2);
  await expect(page.locator('p-button[href="/cast-wheel-collection/"]')).toHaveCount(4);

  await expect(page.locator('.ouranos-header')).toHaveAttribute('data-header-variant', 'overlay');
  await expect(page.locator('#nav-drilldown p-drilldown-item[identifier="about-ouranos"]')).toHaveAttribute('label', 'About Ouranos');
  await expect(page.locator('footer')).toContainText('About Ouranos');
  expect(await page.locator('p-heading').count()).toBeGreaterThan(10);
  expect(await page.locator('p-text').count()).toBeGreaterThan(20);
  expect(await page.locator('p-button').count()).toBeGreaterThan(5);

  expect(pageErrors).toEqual([]);
});


test('News & Updates has a responsive OURANOS editorial landing page', async ({ page }) => {
  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const response = await page.goto('/news-updates/', { waitUntil: 'domcontentloaded' });
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle('OURANOS | News & Updates');
    await expect(page.locator('main.news-shell')).toHaveCount(1);
    await expect(page.locator('#news-title')).toContainText('The latest from OURANOS.');
    await expect(page.locator('.news-empty')).toContainText('There are no published updates at this time.');
    await expect(page.locator('header[aria-label="OURANOS site header"]')).toHaveCount(1);
    await expect(page.locator('footer')).toHaveCount(1);
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    );
    expect(hasOverflow, 'News & Updates should not overflow at ' + width + 'px').toBeFalsy();
  }
});
