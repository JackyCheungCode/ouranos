import { expect, test, type Page } from '@playwright/test';

async function mockVehicleCatalogue(page: Page) {
  await page.route('**/api/wheel-size/**', async (route) => {
    const path = new URL(route.request().url()).pathname;
    const responses: Record<string, unknown> = {
      '/api/wheel-size/makes': { data: [{ name: 'Porsche', slug: 'porsche' }] },
      '/api/wheel-size/models': { data: [{ name: '911', slug: '911' }] },
      '/api/wheel-size/years': { data: [{ name: '2025', slug: '2025' }] },
      '/api/wheel-size/modifications': { data: [{ name: 'Carrera GTS', slug: 'carrera-gts' }] },
      '/api/wheel-size/search/by_model': { data: [{ wheels: [{ is_stock: true, front: { rim_width: 8.5, rim_diameter: 20, rim_offset: 50, tire_full: '245/35R20' }, rear: { rim_width: 11.5, rim_diameter: 21, rim_offset: 45, tire_full: '305/30R21' } }] }] },
    };
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(responses[path] || { data: [] }) });
  });
}
async function selectPds(page: Page, selector: string, value: string) {
  await page.locator(selector).evaluate((element, next) => {
    (element as HTMLElement & { value: string }).value = next;
    element.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: { value: next } }));
  }, value);
}
test('calculator renders PDS controls, formulas and proportional tyre comparison', async ({ page }) => {
  await mockVehicleCatalogue(page);
  await page.goto('/wheel-tire-fitment-calculator/');
  await expect(page).toHaveTitle('OURANOS | Wheel & Tire Fitment Calculator');
  await expect(page.locator('.ouranos-header')).toBeVisible();
  await expect(page.locator('footer.grid-template')).toBeAttached();
  await expect(page.locator('p-input-number')).toHaveCount(29);
  await expect(page.locator('.wt-formula-grid')).toContainText('D = 2H + (R × 25.4)');
  await expect(page.locator('#wt-front-results')).toContainText('DIAMETER CHANGE');
  await expect(page.locator('#wt-front-diagram svg')).toBeAttached();
});
test('vehicle lookup loads factory front and rear tyre specifications', async ({ page }) => {
  await mockVehicleCatalogue(page);
  await page.goto('/wheel-tire-fitment-calculator/');
  await expect(page.locator('#wt-make')).toBeEnabled();
  await selectPds(page, '#wt-make', 'porsche');
  await expect(page.locator('#wt-model')).toBeEnabled();
  await selectPds(page, '#wt-model', '911');
  await expect(page.locator('#wt-year')).toBeEnabled();
  await selectPds(page, '#wt-year', '2025');
  await expect(page.locator('#wt-modification')).toBeEnabled();
  await selectPds(page, '#wt-modification', 'carrera-gts');
  await expect(page.locator('#wt-vehicle-status')).toContainText('FACTORY REFERENCE LOADED');
  await expect(page.locator('#wt-front-oem-width')).toHaveAttribute('value', '245');
  await expect(page.locator('#wt-rear-oem-width')).toHaveAttribute('value', '305');
});
test('manufacturer rim-width range is explicitly required for compatibility assessment', async ({ page }) => {
  await mockVehicleCatalogue(page);
  await page.goto('/wheel-tire-fitment-calculator/');
  await expect(page.locator('#wt-front-compatibility')).toContainText(/not assessed/i);
  await page.locator('#wt-front-min-rim').evaluate((element) => { (element as HTMLElement & { value: string }).value = '8'; element.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.locator('#wt-front-max-rim').evaluate((element) => { (element as HTMLElement & { value: string }).value = '10'; element.dispatchEvent(new Event('input', { bubbles: true })); });
  await expect(page.locator('#wt-front-compatibility')).toContainText('WITHIN ENTERED MANUFACTURER RANGE');
});
test('calculator has no horizontal page overflow at mobile width', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/wheel-tire-fitment-calculator/');
  const sizes = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(sizes.scroll).toBeLessThanOrEqual(sizes.client);
});

test('quick tyre size entry parses and updates structured PDS inputs', async ({ page }) => {
  await mockVehicleCatalogue(page);
  await page.goto('/wheel-tire-fitment-calculator/');
  await page.locator('#wt-front-new-size').evaluate((element) => {
    (element as HTMLElement & { value: string }).value = '265/40R19 102Y';
    element.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await expect(page.locator('#wt-front-new-width')).toHaveAttribute('value', '265');
  await expect(page.locator('#wt-front-new-aspect')).toHaveAttribute('value', '40');
  await expect(page.locator('#wt-front-new-rim')).toHaveAttribute('value', '19');
});
