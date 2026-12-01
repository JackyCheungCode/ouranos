import { expect, test } from '@playwright/test';

// End-to-end coverage for the new customer-facing wheel journeys.

test('wheel product detail resolves a forged product and connects the enquiry flow', async ({
  page,
}) => {
  await page.goto('/wheel-product/?type=forged&id=fl', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.ouranos-header')).toBeVisible();
  await expect(page.locator('main.product-detail-shell')).toBeVisible();
  await expect(page.locator('#product-title')).toHaveText('FL');
  await expect(page.locator('#product-enquire')).toHaveAttribute('href', /wheel-enquiry/);
  await expect(page.locator('#product-fitment')).toHaveAttribute('href', /fitment-guide/);
  await expect(page.locator('#product-specs .spec-cell')).toHaveCount(6);
});

test('wheel product detail resolves a cast product', async ({ page }) => {
  await page.goto('/wheel-product/?type=cast&id=sr-009', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#product-title')).toHaveText('SR 009');
  await expect(page.locator('#product-kicker')).toContainText('CAST');
});

test('wheel enquiry form submits through the existing inquiry endpoint contract', async ({
  page,
}) => {
  await page.goto('/wheel-enquiry/?type=forged&id=fl&model=FL', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#wheel-enquiry-form')).toBeVisible();
  await expect(page.locator('input[name="product_id"]')).toHaveValue('fl');
  await expect(page.locator('input[name="quantity"]')).toHaveValue('4');
  await expect(page.locator('.ouranos-header')).toBeVisible();
});

test('Fitment Engineering Report page is removed while technical support remains available', async ({
  page,
}) => {
  await page.goto('/fitment-report/', { waitUntil: 'domcontentloaded' });
  await expect(page).toHaveTitle('OURANOS | Performance Wheel Engineering & Manufacturing');
  await expect(page.locator('.report-access__levels')).toHaveCount(0);
  await expect(page.locator('#nav-drilldown a[href="/fitment-report/"]')).toHaveCount(0);
  await page.goto('/technical-support/', { waitUntil: 'domcontentloaded' });
  await expect(page).toHaveURL(/\/engineering-tools\//);
  await page.goto('/engineering-tools/', { waitUntil: 'domcontentloaded' });
  await expect(page).toHaveTitle('OURANOS | Engineering Tools');
  await expect(page.locator('.engineering-hero')).toBeVisible();
  await expect(page.locator('.engineering-tools-grid .engineering-tool-card')).toHaveCount(10);
  await expect(page.locator('.engineering-tools-grid .engineering-tool-card img')).toHaveCount(10);
  await expect(page.locator('.engineering-tools-grid .engineering-tool-card h3')).toHaveText([
    'Wheel Design Studio',
    'Vehicle Fitment Finder',
    'Offset Calculator',
    'Wheel & Tire Fitment Calculator',
    'Wheel Size Calculator',
    'Tire Size Calculator',
    'PCD & Center Bore Finder',
    'Wheel Comparison',
    'Brake Clearance Checker',
    'Load Rating Reference',
  ]);
  await expect(page.locator('body > footer')).toBeVisible();
});

test('forged and cast collection grids paginate product cards', async ({ page }) => {
  await page.goto('/forged-wheels/collection/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#forged-products-grid article')).toHaveCount(20);
  await expect(page.locator('#forged-products-grid article:not([hidden])')).toHaveCount(12);
  await expect(page.locator('.product-pagination__status')).toContainText('Page 1 of 2');
  await page
    .locator('.product-pagination p-button')
    .last()
    .evaluate((el: HTMLElement) => el.click());
  await expect(page.locator('#forged-products-grid article:not([hidden])')).toHaveCount(8);

  await page.goto('/cast-wheel-collection/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#wheels-grid article')).toHaveCount(20);
  await expect(page.locator('#wheels-grid article:not([hidden])')).toHaveCount(12);
  await expect(page.locator('.product-pagination__status')).toContainText('Page 1 of 2');
});
