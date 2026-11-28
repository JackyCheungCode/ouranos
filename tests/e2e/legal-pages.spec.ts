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

test('privacy request form submits through PDS controls and records a request', async ({ page }) => {
  await page.goto('/privacy-request/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(async () => {
    await Promise.all(
      ['p-input-text', 'p-input-email', 'p-select', 'p-textarea', 'p-checkbox'].map((tag) =>
        customElements.whenDefined(tag),
      ),
    );
    const setValue = (selector: string, value: string) => {
      const element = document.querySelector(selector) as HTMLElement & { value: string };
      element.value = value;
      element.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      element.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    };
    setValue('#privacy-name', 'Alex Example');
    setValue('#privacy-email', 'alex@example.com');
    setValue('#privacy-country', 'Taiwan');
    setValue('#privacy-type', 'access');
    setValue('#privacy-details', 'Please provide a copy of the personal information associated with my wheel enquiry.');
    const acknowledgement = document.querySelector('p-checkbox[name="acknowledgement"]') as HTMLElement & { checked: boolean };
    acknowledgement.checked = true;
  });
  await page.locator('p-button[type="submit"]').click();
  await expect(page.locator('[data-form-status]')).toContainText('Your request has been received.');
  await expect(page.locator('[data-form-status]')).toContainText('PR-');
});
