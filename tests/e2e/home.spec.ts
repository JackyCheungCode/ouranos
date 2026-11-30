import { expect, test } from '@playwright/test';

test('homepage keeps the shared brand shell, hero, super search and three discovery categories', async ({ page, request }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page).toHaveTitle('Ouranos | Precision in Every Form');
  await expect(page.locator('.ouranos-header')).toBeVisible();
  await expect(page.locator('main.ouranos-home')).toHaveCount(1);
  await expect(page.locator('#home-title')).toContainText('Precision in Every Form.');
  const response = await request.get('/');
  const source = await response.text();
  expect(source).toContain('class="ouranos-banner-video');
  expect(source).toContain('<source src="/videos/mood-porsche-gts.mp4"');
  await expect(page.locator('.ouranos-banner-video')).toHaveCount(1);
  await expect(page.locator('.home-super-search')).toBeVisible();
  await expect(page.locator('.home-super-search__mode')).toHaveCount(4);
  await expect(page.locator('.home-explore-card')).toHaveCount(3);
  await expect(page.locator('.home-explore-card')).toContainText(['By Construction','By Vehicle & Scenario','By Design Style']);
  await expect(page.locator('.home-manufacturing')).toBeVisible();
  await expect(page.locator('#manufacturing-title')).toContainText('Precision is not inspected in');
  await expect(page.locator('.home-validation-card')).toHaveCount(3);
  await expect(page.locator('#home-open-dossier')).toContainText('Request Technical Dossier & Factory Audit');
  await expect(page.locator('footer')).toBeVisible();
  await expect(page.locator('#nav-drilldown')).toContainText('Ouranos Wheels');
  expect(pageErrors).toEqual([]);
});

test('super search switches between keyword, product link, image and vehicle modes', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const inputRow = page.locator('#home-search-input-row');
  const input = page.locator('#home-search-query');
  await expect(inputRow).toBeVisible();
  await expect(input).toHaveAttribute('type','search');
  await page.locator('[data-home-search-mode="url"]').click();
  await expect(input).toHaveAttribute('type','url');
  await page.locator('[data-home-search-mode="image"]').click();
  await expect(inputRow).toBeHidden();
  await expect(page.locator('#home-image-panel')).toBeVisible();
  await page.locator('[data-home-search-mode="vehicle"]').click();
  await expect(page.locator('#home-vehicle-panel')).toBeVisible();
  await page.locator('[data-home-search-mode="keyword"]').click();
  await expect(inputRow).toBeVisible();
});

test('manufacturing segmented control switches the image and four process parameters', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(async () => customElements.whenDefined('p-segmented-control'));
  await expect(page.locator('#home-process-title')).toHaveText('Forging Line');
  await page.locator('#home-process-switch').evaluate((element) => {
    const control = element as HTMLElement & { value: string };
    control.value = 'casting';
    control.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await expect(page.locator('#home-process-title')).toHaveText('Casting & Flow Forming');
  await expect(page.locator('#home-process-parameters')).toContainText('Low-Pressure Die Casting (LPDC)');
  await expect(page.locator('#home-process-parameters')).toContainText('3-Roller Hot Flow Forming (-18% Weight)');
  await expect(page.locator('#home-process-parameters .home-process__parameter')).toHaveCount(4);
});

test('technical dossier flyout opens and records a whitepaper request', async ({ page }) => {
  await page.route('**/api/manufacturing-requests', async (route) => {
    await route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ ok:true, reference:'MR-TEST1234', pdf_url:'/documents/ouranos-manufacturing-and-quality-whitepaper.pdf' }) });
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.locator('#home-open-dossier').click();
  await expect(page.locator('#home-dossier-flyout')).toHaveJSProperty('open', true);
  await page.locator('#home-dossier-email').evaluate((element) => { (element as HTMLElement & { value:string }).value='buyer@example.com'; });
  await page.locator('#home-dossier-partner').evaluate((element) => { (element as HTMLElement & { value:string }).value='oem'; });
  await page.locator('#home-dossier-request').evaluate((element) => { (element as HTMLElement & { value:string }).value='dossier'; });
  await page.locator('#home-dossier-submit').click();
  await expect(page.locator('#home-dossier-download')).toBeVisible();
  await expect(page.locator('#home-dossier-status')).toContainText('MR-TEST1234');
});

test('homepage sections remain within the viewport on mobile', async ({ page }) => {
  await page.setViewportSize({ width:375,height:812 });
  await page.goto('/', { waitUntil:'domcontentloaded' });
  const dimensions=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth}));
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport);
  expect(dimensions.body).toBeLessThanOrEqual(dimensions.viewport);
  await expect(page.locator('.home-super-search')).toBeVisible();
  await expect(page.locator('.home-explore-card')).toHaveCount(3);
  await expect(page.locator('.home-process__visual')).toBeVisible();
  await expect(page.locator('.home-validation-card')).toHaveCount(3);
});

test('home process visual sources are explicitly attributed', async ({ page }) => {
  await page.goto('/', { waitUntil:'domcontentloaded' });
  await expect(page.locator('#home-process-credit')).toHaveAttribute('href',/pickpik/);
  await page.locator('#home-process-switch').evaluate((element) => {
    const control=element as HTMLElement & {value:string};
    control.value='casting';
    control.dispatchEvent(new Event('change',{bubbles:true}));
  });
  await expect(page.locator('#home-process-credit')).toContainText('Public Domain');
  await expect(page.locator('#home-process-credit')).toHaveAttribute('href',/commons.wikimedia.org/);
});
