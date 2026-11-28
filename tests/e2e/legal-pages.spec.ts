import { expect, test } from '@playwright/test';

test('legal pages load with the shared OURANOS shell and legal footer links', async ({ page }) => {
  const pages = [
    ['/privacy-policy/', 'Privacy Policy.'],
    ['/cookie-policy/', 'Cookie Policy.'],
    ['/terms-of-use/', 'Terms of Use.'],
    ['/privacy-request/', 'Your data. Your rights.'],
  ] as const;

  for (const [path, heading] of pages) {
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('main')).toBeVisible();
    await expect(page.locator('main p-heading').first()).toContainText(heading);
    await expect(page.locator('.ouranos-header')).toHaveCount(1);
    await expect(page.locator('footer')).toContainText('Legal Services');
    await expect(page.locator('footer a[href="/privacy-policy/"]')).toHaveCount(2);
    await expect(page.locator('footer a[href="/cookie-policy/"]')).toHaveCount(1);
    await expect(page.locator('footer a[href="/terms-of-use/"]')).toHaveCount(2);
    await expect(page.locator('footer a[href="/privacy-request/"]')).toHaveCount(1);
  }
});

test('privacy request form validates and records a request', async ({ page }) => {
  await page.goto('/privacy-request/', { waitUntil: 'domcontentloaded' });
  await page.locator('#privacy-name').fill('Alex Example');
  await page.locator('#privacy-email').fill('alex@example.com');
  await page.locator('#privacy-country').fill('Taiwan');
  await page.locator('#privacy-type').selectOption('access');
  await page.locator('#privacy-details').fill('Please provide a copy of the personal information associated with my wheel enquiry.');
  await page.locator('input[name="acknowledgement"]').check();
  await page.locator('p-button[type="submit"]').click();
  await expect(page.locator('[data-form-status]')).toContainText('Your request has been received.');
  await expect(page.locator('[data-form-status]')).toContainText('PR-');
});
