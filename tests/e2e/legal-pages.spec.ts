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
    await expect(page.locator('main h1, main p-heading').first()).toContainText(heading);
    await expect(page.locator('header[aria-label="OURANOS site header"]')).toHaveCount(1);
    await expect(page.locator('footer')).toContainText('Products & Services');
    await expect(page.locator('footer a[href="/privacy-policy/"]')).toHaveCount(1);
    await expect(page.locator('footer a[href="/cookie-policy/"]')).toHaveCount(1);
    await expect(page.locator('footer a[href="/terms-of-use/"]')).toHaveCount(1);
    await expect(page.locator('footer a[href="/privacy-request/"]')).toHaveCount(1);
  }
});

test('footer navigation contains only real OURANOS destinations', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  const footer = page.locator('footer');
  const expectedLinks = [
    ['/about-us/', 'About Ouranos'],
    ['/discover/', 'Discover Wheels'],
    ['/forged-wheels/collection/', 'Forged Wheels'],
    ['/cast-wheel-collection/', 'Cast Wheels'],
    ['/customize/', 'Wheel Design Studio'],
    ['/fitment-guide/', 'Wheel Fitment Guide'],
    ['/technical-support/', 'Technical Support'],
    ['/contact/', 'Contact Us'],
    ['/terms-of-use/', 'Terms of Use'],
    ['/privacy-policy/', 'Privacy Policy'],
    ['/cookie-policy/', 'Cookie Policy'],
    ['/privacy-request/', 'Data Privacy Request'],
  ] as const;

  for (const [href, label] of expectedLinks) {
    await expect(footer.locator(`a[href="${href}"]`)).toContainText(label);
  }

  await expect(footer.locator('a[href="#"]')).toHaveCount(0);
  await expect(footer).not.toContainText('Timepieces');
  await expect(footer).not.toContainText('Jobs and Careers');
  await expect(footer).not.toContainText('Open Source Software Notice');
});

test('footer navigation destinations resolve to their corresponding pages', async ({ page }) => {
  const paths = [
    '/about-us/',
    '/discover/',
    '/forged-wheels/collection/',
    '/cast-wheel-collection/',
    '/customize/',
    '/fitment-guide/',
    '/technical-support/',
    '/contact/',
    '/terms-of-use/',
    '/privacy-policy/',
    '/cookie-policy/',
    '/privacy-request/',
  ];

  for (const path of paths) {
    const response = await page.goto(path, { waitUntil: 'domcontentloaded' });
    expect(response?.status(), `Expected ${path} to resolve`).toBeLessThan(400);
    await expect(page.locator('main')).toBeVisible();
  }
});

test('privacy request form submits its PDS form data and displays the receipt reference', async ({
  page,
}) => {
  await page.route('**/api/privacy-requests', async (route) => {
    await route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: JSON.stringify({ ok: true, reference: 'PR-TEST1234' }),
    });
  });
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
    setValue(
      '#privacy-details',
      'Please provide a copy of the personal information associated with my wheel enquiry.',
    );
    const acknowledgement = document.querySelector(
      'p-checkbox[name="acknowledgement"]',
    ) as HTMLElement & { checked: boolean };
    acknowledgement.checked = true;
  });
  await page.locator('form[data-privacy-request-form] p-button[type="submit"]').click();
  await expect(page.locator('[data-form-status]')).toContainText('Your request has been received.');
  await expect(page.locator('[data-form-status]')).toContainText('PR-TEST1234');
});

test('privacy request endpoint rejects incomplete submissions', async ({ request }) => {
  const response = await request.post('/api/privacy-requests', { data: {} });
  expect(response.status()).toBe(400);
  await expect(response.json()).resolves.toMatchObject({ error: 'INVALID_PRIVACY_REQUEST' });
});
