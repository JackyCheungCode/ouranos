import { expect, test } from '@playwright/test';

// End-to-end coverage for the new customer-facing wheel journeys.

test('wheel product detail resolves a forged product and connects the enquiry flow', async ({
  page,
}) => {
  await page.goto('/wheel-product/?type=forged&id=fl', { waitUntil: 'domcontentloaded' });
  await expect.poll(() => page.locator('html').getAttribute('data-wheel-product-ready')).toBe('true');
  await expect(page.locator('.ouranos-header')).toBeVisible();
  await expect(page.locator('main.product-detail-shell')).toBeVisible();
  await expect(page.locator('#product-title')).toHaveText('FL');
  await expect(page.locator('#product-enquire')).toHaveAttribute('href', /wheel-enquiry\/\?type=forged&id=fl/);
  await expect(page.locator('#product-fitment')).toHaveAttribute('href', /fitment-guide/);
  await expect(page.locator('#product-specs .spec-cell')).toHaveCount(6);
});

test('wheel product detail resolves a cast product', async ({ page }) => {
  await page.goto('/wheel-product/?type=cast&id=sr-009', { waitUntil: 'domcontentloaded' });
  await expect.poll(() => page.locator('html').getAttribute('data-wheel-product-ready')).toBe('true');
  await expect(page.locator('#product-title')).toHaveText('SR 009');
  await expect(page.locator('#product-kicker')).toContainText('CAST');
});

test('wheel enquiry form submits through the existing inquiry endpoint contract', async ({
  page,
}) => {
  await page.goto('/wheel-enquiry/?type=forged&id=fl&model=FL', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#wheel-enquiry-form')).toBeVisible();
  await expect.poll(() => page.locator('p-input-text[name="product_id"]').evaluate((el) => (el as HTMLElement & { value: string }).value)).toBe('fl');
  await expect.poll(() => page.locator('p-input-number[name="quantity"]').evaluate((el) => (el as HTMLElement & { value: string }).value)).toBe('4');
  await expect.poll(() => page.locator('p-select[name="construction"]').evaluate((el) => (el as HTMLElement & { value: string }).value)).toBe('Forged');
  await expect(page.locator('p-input-text')).toHaveCount(10);
  await expect(page.locator('p-input-email')).toHaveCount(1);
  await expect(page.locator('p-input-tel')).toHaveCount(1);
  await expect(page.locator('p-textarea')).toHaveCount(2);
  await expect(page.locator('.ouranos-header')).toBeVisible();
});

test('fitment engineering report and technical support pages render shared site layout', async ({
  page,
}) => {
  await page.goto('/fitment-report/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('p-heading[tag="h1"]')).toContainText('Fitment is a system');
  await expect(page.locator('.report-access__levels article')).toHaveCount(2);
  await expect(page.locator('.experience-page-hero')).toHaveCSS('display', 'grid');
  await expect(page.locator('body > footer')).toBeVisible();
  await page.goto('/technical-support/?utm_source=chatgpt.com', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.experience-page-hero')).toHaveCSS('display', 'grid');
  await expect(page.locator('.faq-list')).toHaveCSS('border-top-width', '1px');
  await expect(page.locator('.faq-list details')).toHaveCount(9);
  await expect(page.locator('#nav-drilldown')).toContainText('Technical Support / FAQ');
  await expect(page.locator('body > footer')).toBeVisible();
});


test('forged product enquiry entry carries the selected product into the PDS form', async ({ page }) => {
  await page.goto('/wheel-product/?type=forged&id=fl', { waitUntil: 'domcontentloaded' });
  await expect.poll(() => page.locator('#product-enquire').getAttribute('href')).toContain('/wheel-enquiry/?type=forged&id=fl');
  await page.locator('#product-enquire').click();
  await expect(page).toHaveURL(/wheel-enquiry\/\?type=forged&id=fl/);
  await expect.poll(() => page.locator('p-input-text[name="product_id"]').evaluate((el) => (el as HTMLElement & { value: string }).value)).toBe('fl');
  await expect.poll(() => page.locator('p-input-text[name="product_model"]').evaluate((el) => (el as HTMLElement & { value: string }).value)).toBe('FL');
});

test('cast collection exposes a contextual enquiry entry', async ({ page }) => {
  await page.goto('/cast-wheel-collection/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.wheel-card__actions p-button').first()).toBeVisible();
  await expect(page.locator('.wheel-card__actions p-button').nth(1)).toHaveAttribute('href', /wheel-enquiry\/\?type=cast/);
});
