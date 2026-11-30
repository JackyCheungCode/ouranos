import './style.css';
import { attachProductPagination } from '../../components/product-pagination.js';
import { attachFilterDrawer } from '../../components/filter-drawer.js';
import { forgedReferenceProducts } from '../forged-wheel-collection/products.js';
import { castProducts } from '../cast-wheel-collection/demo-products.js';
import { getActiveVehicle, productMatchesVehicle, subscribeToVehicleChanges } from '../../features/vehicle-fitment/vehicle-context.js';

const finderGrid = document.querySelector('#finder-results');
const finderKeyword = document.querySelector('#finder-keyword');
const escapeVehicle = (value) => String(value ?? '').replace(/[&<>\"']/g, (char) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '\"':'&quot;', "'":'&#39;' })[char]);
if (finderGrid) {
  const finderType = document.querySelector('#finder-type');
  const finderConstruction = document.querySelector('#finder-construction');
  const finderDesign = document.querySelector('#finder-design');
  const finderDiameter = document.querySelector('#finder-diameter');
  const finderDiameterFilter = document.querySelector('#finder-diameter-filter');
  const finderForgedNote = document.querySelector('#finder-forged-note');
  const finderCount = document.querySelector('#finder-count');
  const finderEmpty = document.querySelector('#finder-empty');
  const finderPagination = attachProductPagination(finderGrid, { pageSize: 12, label: 'Wheel search results' });
  const escapeFinder = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
  const finderItems = [
    ...forgedReferenceProducts.map((p) => ({ id:p.id, model:p.model, type:'forged', construction:p.construction, design:p.design, diameter:'', image:p.image, description:p.description, preview:[] })),
    ...castProducts.map((p) => ({ id:p.id, model:p.part, type:'cast', construction:'One-Piece', design:p.family, diameter:String(p.diameter), image:p.image, description:p.finish, preview:p.preview }))
  ];
  function renderFinder() {
    const type = finderType.value || 'all';
    const construction = finderConstruction.value || 'all';
    const design = finderDesign.value || 'all';
    const diameter = finderDiameter.value || 'all';
    if (finderDiameterFilter) finderDiameterFilter.hidden = type === 'forged';
    if (finderForgedNote) finderForgedNote.hidden = type !== 'forged';
    const keyword = (finderKeyword?.value || '').trim().toLocaleLowerCase();
    const activeVehicle = getActiveVehicle();
    const vehicleStatus = document.querySelector('#finder-vehicle-status');
    if (vehicleStatus) {
      vehicleStatus.hidden = !activeVehicle;
      vehicleStatus.textContent = activeVehicle
        ? 'Vehicle context: ' + [activeVehicle.yearName, activeVehicle.makeName, activeVehicle.modelName].filter(Boolean).join(' ') + '. Cast references are narrowed using available factory diameter / PCD data. Forged designs remain available for bespoke vehicle-specific specification.'
        : '';
    }
    const items = finderItems.filter((p) =>
      (type === 'all' || p.type === type) &&
      (construction === 'all' || p.construction === construction) &&
      (design === 'all' || p.design === design) &&
      (diameter === 'all' || p.type === 'forged' || p.diameter === diameter) &&
      (!activeVehicle || p.type !== 'cast' || productMatchesVehicle(p, activeVehicle)) &&
      (!keyword || [p.model, p.description, p.design, p.construction, p.type, p.id].join(' ').toLocaleLowerCase().includes(keyword))
    );
    finderGrid.innerHTML = items.map((p) => {
      const route = '/wheel-product/?type=' + p.type + '&id=' + encodeURIComponent(p.id);
      const typeLabel = p.type === 'forged' ? 'FORGED REFERENCE' : 'CAST REFERENCE';
      const specs = [p.construction, p.design, p.diameter ? p.diameter + '″' : ''].filter(Boolean).join(' · ');
      return '<article class="discover-finder-card">' +
        '<a class="discover-finder-card__visual" href="' + route + '" aria-label="View ' + escapeFinder(p.model) + ' details"><img src="' + escapeFinder(p.image) + '" alt="' + escapeFinder(p.model) + ' wheel reference" loading="lazy" decoding="async"></a>' +
        '<div class="discover-finder-card__body"><span class="discover-finder-card__eyebrow">' + typeLabel + '</span><h3>' + escapeFinder(p.model) + '</h3><p class="discover-finder-card__meta">' + escapeFinder(specs) + '</p><p class="discover-finder-card__meta">' + escapeFinder(p.description) + '</p><div class="discover-finder-card__actions"><p-button href="' + route + '" variant="primary">Discover</p-button></div></div></article>';
    }).join('');
    finderGrid.querySelectorAll('img').forEach((img) => img.addEventListener('error', () => { img.src='/images/wheel-placeholder.svg'; }, { once:true }));
    finderCount.textContent = items.length + (items.length === 1 ? ' reference' : ' references');
    finderEmpty.hidden = items.length > 0;
    finderGrid.hidden = items.length === 0;
    finderPagination.refresh({ resetPage: true });
  }
  document.querySelector('#finder-reset')?.remove();
  const filterDrawer = attachFilterDrawer({
    content: document.querySelector('.discover-filter-panel'),
    controls: [finderType, finderConstruction, finderDesign, finderDiameter],
    before: document.querySelector('.discover-filter-panel'),
    defaults: { 'finder-type': 'all', 'finder-construction': 'all', 'finder-design': 'all', 'finder-diameter': 'all' },
    onApply: renderFinder,
    onDraftChange: ({ controls, content }) => {
      const type = controls['finder-type']?.value || 'all';
      const diameterField = content.querySelector('#finder-diameter-filter--draft');
      if (diameterField) diameterField.hidden = type === 'forged';
      if (finderForgedNote) finderForgedNote.hidden = type !== 'forged';
    },
    onClose: () => {
      if (finderForgedNote) finderForgedNote.hidden = (finderType.value || 'all') !== 'forged';
    },
  });
  finderKeyword?.addEventListener('input', () => {
    if (!filterDrawer.isOpen()) renderFinder();
  });
  renderFinder();
  subscribeToVehicleChanges(() => renderFinder());
}


const imageInput = document.querySelector('#wheel-image');
const preview = document.querySelector('#image-preview');
const previewImage = document.querySelector('#preview-image');
const previewName = document.querySelector('#preview-name');
const previewSize = document.querySelector('#preview-size');
const imageStatus = document.querySelector('#image-status');
const imageSubmit = document.querySelector('#image-submit');
const urlInput = document.querySelector('#product-url');
const urlSubmit = document.querySelector('#url-submit');
const urlStatus = document.querySelector('#url-status');
const imageProgress = progressUI('image');
const urlProgress = progressUI('url');

const superSearchSubmit = document.querySelector('#super-search-submit');
const superImageTrigger = document.querySelector('#super-image-trigger');
const searchModeButtons = [...document.querySelectorAll('[data-search-mode]')];
const searchModePanels = [...document.querySelectorAll('[data-search-panel]')];

function setSearchMode(mode) {
  if (!['keyword', 'url', 'image', 'vehicle'].includes(mode)) return;
  searchModeButtons.forEach((button) => {
    const active = button.dataset.searchMode === mode;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  searchModePanels.forEach((panel) => {
    panel.hidden = panel.dataset.searchPanel !== mode;
  });
  if (mode === 'vehicle') initialiseVehicleSearch();
  const focusTarget = { keyword: finderKeyword, url: urlInput, image: superImageTrigger, vehicle: null }[mode];
  focusTarget?.focus?.();
}
searchModeButtons.forEach((button) => button.addEventListener('click', () => setSearchMode(button.dataset.searchMode)));

superSearchSubmit?.addEventListener('click', () => {
  const term = finderKeyword?.value.trim() || '';
  if (!term) return;
  const productUrl = validateProductUrl(term);
  if (/^https?:\/\//i.test(term)) {
    setSearchMode('url');
    urlInput.value = term;
    if (!productUrl) {
      urlStatus.textContent = 'Enter a public product page URL using HTTP or HTTPS.';
      urlStatus.dataset.state = 'error';
      return;
    }
    urlInput.value = productUrl.toString();
    urlSubmit.click();
    return;
  }
  document.querySelector('#discover-api-results')?.replaceChildren();
  finderKeyword.dispatchEvent(new Event('input', { bubbles: true }));
  document.querySelector('#finder-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
});
finderKeyword?.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    superSearchSubmit?.click();
  }
});
superImageTrigger?.addEventListener('click', () => imageInput?.click());


function progressUI(prefix) {
  const root = document.querySelector('#' + prefix + '-progress');
  const bar = document.querySelector('#' + prefix + '-progress-bar');
  const label = document.querySelector('#' + prefix + '-progress-step');
  const value = document.querySelector('#' + prefix + '-progress-value');
  return {
    set(percent, text, state = 'active') {
      root.hidden = false;
      bar.value = Math.max(0, Math.min(100, percent));
      value.textContent = Math.round(bar.value) + '%';
      label.textContent = text;
      root.dataset.state = state;
    }
  };
}

function intakeError(data, fallback) {
  if (data && data.error === 'DISCOVERY_INTAKE_FAILED') {
    return 'Unable to create the analysis job: the server database is not initialized. Please try again later.';
  }
  return (data && (data.message || data.error)) || fallback;
}
let selectedFile = null;
let previewUrl = null;
let activeJobId = null;

function renderDiscoveryMatches(matches, target = document.querySelector('#discover-api-results')) {
  const old = document.querySelector('#discovery-results');
  if (old) old.remove();
  const section = document.createElement('section');
  section.id = 'discovery-results';
  section.className = 'discover-results';
  const heading = document.createElement('h2');
  heading.textContent = 'Discovery results';
  section.append(heading);
  if (!matches.length) {
    const empty = document.createElement('p');
    empty.textContent = 'No indexed OURANOS products matched this reference yet.';
    section.append(empty);
  }
  for (const match of matches) {
    const item = document.createElement('article');
    const title = document.createElement('h3');
    title.textContent = match.product_name || match.slug || 'OURANOS wheel';
    const detail = document.createElement('p');
    detail.textContent = `${match.match_type.replaceAll('_', ' ')}${Number.isFinite(match.similarity_score) ? ` · ${(match.similarity_score * 100).toFixed(1)}%` : ''}`;
    item.append(title, detail);
    section.append(item);
  }
  target.replaceChildren(section);
  attachProductPagination(section, { pageSize: 12, label: 'Visual match results' });
}

async function pollDiscoveryJob(jobId) {
  const started = Date.now();
  while (Date.now() - started < 120000 && activeJobId === jobId) {
    const response = await fetch(`/api/discover/jobs/${encodeURIComponent(jobId)}`, { headers: { accept: 'application/json' } });
    if (!response.ok) throw new Error('Unable to retrieve discovery status.');
    const data = await response.json();
    if (data.job.status === 'completed') {
      imageProgress.set(100, 'Matching complete', 'success');
      setImageStatus('Analysis complete. Results are shown below.', 'success');
      renderDiscoveryMatches(data.matches || []);
      return;
    }
    if (data.job.status === 'failed') {
      throw new Error(data.job.error_message || 'Discovery processing failed.');
    }
    if (data.job.status === 'processing') {
      const elapsed = (Date.now() - started) / 1000;
      imageProgress.set(Math.min(90, 35 + elapsed * 1.4), elapsed < 8 ? 'Analyzing wheel image' : elapsed < 24 ? 'Generating visual features' : 'Searching OURANOS catalogue');
      setImageStatus('Analyzing the image and finding similar wheels.', 'info');
    } else {
      imageProgress.set(15, 'Waiting for analysis to start');
      setImageStatus('Image received. Waiting for the analysis job to start.', 'info');
    }
    await new Promise((resolve) => setTimeout(resolve, 1800));
  }
  if (activeJobId === jobId) { imageProgress.set(90, 'Still analyzing'); setImageStatus('This is taking longer than expected. The task is still processing.', 'info'); }
}

function setPdsDisabled(element, disabled) {
  element.disabled = disabled;
  element.toggleAttribute('disabled', disabled);
}

function setImageStatus(message, state = '') {
  imageStatus.textContent = message;
  imageStatus.dataset.state = state;
}

function clearImage() {
  selectedFile = null;
  imageInput.value = '';
  setPdsDisabled(imageSubmit, true);
  preview.hidden = true;
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = null;
  previewImage.removeAttribute('src');
  setImageStatus('Your image stays in this browser until you choose to continue.');
}

function acceptImage(file) {
  if (!file) return;
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    setImageStatus('Unsupported file. Choose a JPG, PNG or WEBP image.', 'error');
    return;
  }
  if (file.size > 10 * 1024 * 1024) {
    setImageStatus('This image is larger than 10 MB. Choose a smaller file.', 'error');
    return;
  }
  clearImage();
  selectedFile = file;
  previewUrl = URL.createObjectURL(file);
  previewImage.src = previewUrl;
  previewName.textContent = file.name;
  previewSize.textContent = (file.size / 1024 / 1024).toFixed(2) + ' MB';
  preview.hidden = false;
  setPdsDisabled(imageSubmit, false);
  setImageStatus('Reference image ready. Select Find matching wheels to submit it securely.');
}

imageInput.addEventListener('change', () => acceptImage(imageInput.files?.[0]));
document.querySelector('#remove-image').addEventListener('click', clearImage);
document.addEventListener('paste', (event) => {
  const file = [...(event.clipboardData?.items || [])]
    .find((item) => item.type.startsWith('image/'))?.getAsFile();
  if (file) acceptImage(file);
});

urlInput.addEventListener('input', () => {
  document.querySelector('#url-product-preview').hidden = true;
  const oldResults = document.querySelector('#discovery-results');
  if (oldResults) oldResults.remove();
  window.__ouranosDiscoveryJobId = null;
  setPdsDisabled(urlSubmit, !urlInput.value.trim());
  urlStatus.textContent = 'Paste a public product page URL. Page extraction runs in an isolated, hostname-restricted browser session after submission.';
  urlStatus.dataset.state = '';
});

function renderExtractedProduct(reference) {
  const section = document.querySelector('#url-product-preview');
  const image = document.querySelector('#url-product-image');
  const title = document.querySelector('#url-product-title');
  const fields = document.querySelector('#url-product-fields');
  const source = document.querySelector('#url-product-source');
  const confirm = document.querySelector('#url-confirm-search');
  section.hidden = false;
  title.textContent = reference.extracted_title || 'Product title not available';
  image.hidden = !reference.extracted_image_url;
  if (reference.extracted_image_url) image.src = reference.extracted_image_url;
  else image.removeAttribute('src');
  source.textContent = reference.source_domain ? 'Source: ' + reference.source_domain : '';
  let specs = {};
  try { specs = JSON.parse(reference.extracted_specs_json || '{}'); } catch { specs = {}; }
  const entries = [
    ['Brand', reference.extracted_brand],
    ['Model', reference.extracted_model],
    ['SKU', specs.sku],
    ['Diameter', specs.diameter ? specs.diameter + ' in' : ''],
    ['Width', specs.width ? specs.width + ' in' : ''],
    ['PCD', specs.pcdHoles && specs.pcdMm ? specs.pcdHoles + ' × ' + specs.pcdMm : ''],
    ['Offset', specs.offsetMm !== null && specs.offsetMm !== undefined ? 'ET' + specs.offsetMm : ''],
  ];
  fields.replaceChildren();
  let count = 0;
  for (const [label, value] of entries) {
    if (value === null || value === undefined || value === '') continue;
    const wrapper = document.createElement('div');
    const term = document.createElement('dt');
    const description = document.createElement('dd');
    term.textContent = label;
    description.textContent = String(value);
    wrapper.append(term, description);
    fields.append(wrapper);
    count++;
  }
  if (!count) {
    const wrapper = document.createElement('div');
    const term = document.createElement('dt');
    const description = document.createElement('dd');
    term.textContent = 'Specifications';
    description.textContent = 'No specifications could be extracted from this page.';
    wrapper.append(term, description);
    fields.append(wrapper);
  }
  confirm.hidden = false;
  setPdsDisabled(confirm, false);
}

async function pollUrlDiscoveryJob(jobId, waitForMatching = false) {
  const started = Date.now();
  while (Date.now() - started < 120000) {
    const response = await fetch(`/api/discover/jobs/${encodeURIComponent(jobId)}`, { headers: { accept: 'application/json' } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Unable to retrieve discovery status.');
    if (!waitForMatching && data.job.status === 'completed' && data.reference?.confirmation_status === 'pending') {
      urlProgress.set(100, 'Product details extracted', 'success');
      urlStatus.textContent = 'Product details extracted. Review the extracted details, then confirm to search the OURANOS catalogue.';
      urlStatus.dataset.state = 'success';
      renderExtractedProduct(data.reference);
      return;
    }
    if (waitForMatching && data.job.status === 'completed' && data.reference?.confirmation_status === 'confirmed') {
      urlProgress.set(100, 'Catalogue search complete', 'success');
      urlStatus.textContent = 'OURANOS catalogue search complete.';
      urlStatus.dataset.state = 'success';
      renderDiscoveryMatches(data.matches || []);
      return;
    }
    if (data.job.status === 'failed') throw new Error(data.job.error_message || 'Product page analysis failed.');
    const elapsed = (Date.now() - started) / 1000;
    if (data.job.status === 'processing') {
      urlProgress.set(Math.min(90, 35 + elapsed * 1.4), waitForMatching ? 'Searching OURANOS catalogue' : 'Extracting product details');
      urlStatus.textContent = waitForMatching ? 'Searching the OURANOS catalogue using the confirmed details.' : 'Extracting the product image, model and wheel specifications.';
    } else {
      urlProgress.set(15, waitForMatching ? 'Waiting for catalogue search' : 'Waiting for page analysis');
      urlStatus.textContent = waitForMatching ? 'Confirmation submitted. Waiting for the catalogue search.' : 'URL received. Waiting for product details to be extracted.';
    }
    urlStatus.dataset.state = 'info';
    await new Promise((resolve) => setTimeout(resolve, 1800));
  }
  urlProgress.set(90, 'Still processing');
  urlStatus.textContent = 'This is taking longer than expected. The task is still processing.';
  urlStatus.dataset.state = 'info';
}

function validateProductUrl(value) {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase().replace(/\.$/, '');
    const ip = /^(?:\d{1,3}\.){3}\d{1,3}$/.test(host) || host.includes(':') || host.startsWith('[');
    if (!['https:', 'http:'].includes(url.protocol) || !host.includes('.') || ip ||
      url.username || url.password || (url.port && !['80', '443'].includes(url.port)) ||
      host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') ||
      host.endsWith('.internal') || host.endsWith('.test') || host.endsWith('.invalid')) return null;
    return url;
  } catch { return null; }
}

urlSubmit.addEventListener('click', async () => {
  const source = validateProductUrl(urlInput.value.trim());
  if (!source) {
    urlStatus.textContent = 'Enter a public product page URL using HTTP or HTTPS.';
    urlStatus.dataset.state = 'error';
    return;
  }
  setPdsDisabled(urlSubmit, true);
  document.querySelector('#url-product-preview').hidden = true;
  const existingResults = document.querySelector('#discovery-results');
  if (existingResults) existingResults.remove();
  urlProgress.set(8, 'Submitting product URL');
  urlStatus.textContent = 'Extracting product details. The OURANOS catalogue will not be searched yet.';
  urlStatus.dataset.state = 'info';
  try {
    const response = await fetch('/api/discover/url', {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ url: source.toString() }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(intakeError(data, 'Unable to submit the product URL.'));
    window.__ouranosDiscoveryJobId = data.jobId;
    await pollUrlDiscoveryJob(data.jobId, false);
  } catch (error) {
    urlProgress.set(0, 'Extraction failed', 'error');
    urlStatus.textContent = error instanceof Error ? error.message : 'Product page analysis failed.';
    urlStatus.dataset.state = 'error';
  } finally {
    setPdsDisabled(urlSubmit, !urlInput.value.trim());
  }
});

document.querySelector('#url-confirm-search').addEventListener('click', async () => {
  const button = document.querySelector('#url-confirm-search');
  const jobId = window.__ouranosDiscoveryJobId;
  if (!jobId || button.disabled) return;
  setPdsDisabled(button, true);
  urlProgress.set(10, 'Submitting confirmation');
  urlStatus.textContent = 'Product details confirmed. Starting the OURANOS catalogue search.';
  urlStatus.dataset.state = 'info';
  try {
    const response = await fetch(`/api/discover/jobs/${encodeURIComponent(jobId)}/confirm`, {
      method: 'POST',
      headers: { accept: 'application/json' },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || data.error || 'Unable to start the catalogue search.');
    await pollUrlDiscoveryJob(jobId, true);
  } catch (error) {
    setPdsDisabled(button, false);
    urlProgress.set(0, 'Search could not start', 'error');
    urlStatus.textContent = error instanceof Error ? error.message : 'Catalogue search failed.';
    urlStatus.dataset.state = 'error';
  }
});

imageSubmit.addEventListener('click', async () => {
  if (!selectedFile || imageSubmit.disabled) return;
  document.querySelector('#discover-api-results')?.replaceChildren();
  setPdsDisabled(imageSubmit, true);
  imageProgress.set(8, 'Uploading image');
  setImageStatus('Uploading the image and creating the analysis job.', 'info');
  try {
    const form = new FormData();
    form.append('image', selectedFile, selectedFile.name);
    const response = await fetch('/api/discover/image', { method: 'POST', body: form, headers: { accept: 'application/json' } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(intakeError(data, 'Image upload failed.'));
    activeJobId = data.jobId;
    imageProgress.set(20, 'Image saved · waiting for analysis');
    setImageStatus('Image received. Waiting for visual analysis.', 'info');
    await pollDiscoveryJob(data.jobId);
  } catch (error) {
    imageProgress.set(0, 'Analysis failed', 'error');
    setImageStatus(error instanceof Error ? error.message : 'Image analysis failed.', 'error');
  } finally {
    setPdsDisabled(imageSubmit, !selectedFile);
  }
});


/* Vehicle search: retrieve factory wheel packages and compare them with published OURANOS variants. */
const vehicleState = {
  market: 'usdm', makes: [], models: [], years: [], modifications: [],
  configurations: [], selectedConfiguration: null, initialised: false,
};
const vehicleMarket = document.querySelector('#vehicle-market');
const vehicleMake = document.querySelector('#vehicle-make');
const vehicleModel = document.querySelector('#vehicle-model');
const vehicleYear = document.querySelector('#vehicle-year');
const vehicleModification = document.querySelector('#vehicle-modification');
const vehicleStatus = document.querySelector('#vehicle-fitment-status');
const vehicleEmpty = document.querySelector('#vehicle-fitment-empty');
const vehicleTableWrap = document.querySelector('#vehicle-spec-table-wrap');
const vehicleRows = document.querySelector('#vehicle-spec-rows');
const vehicleSearchButton = document.querySelector('#vehicle-search-products');
const vehicleResults = document.querySelector('#vehicle-catalog-results');
const vehicleCatalogGrid = document.querySelector('#vehicle-catalog-grid');
const vehicleCatalogEmpty = document.querySelector('#vehicle-catalog-empty');
const vehicleCatalogCount = document.querySelector('#vehicle-catalog-count');
const vehiclePagination = attachProductPagination(vehicleCatalogGrid, { pageSize: 12, label: 'Vehicle-matched wheels' });

const vehicleMarkets = [
  ['USA+ (USDM)', 'usdm'], ['Canada (CDM)', 'cdm'], ['Mexico (MXNDM)', 'mxndm'],
  ['Central & South America (LADM)', 'ladm'], ['Europe (EUDM)', 'eudm'],
  ['Russia+ (RUS)', 'rus'], ['Japan (JDM)', 'jdm'], ['China (CHDM)', 'chdm'],
  ['South Korea (SKDM)', 'skdm'], ['Southeast Asia (SAM)', 'sam'],
  ['Middle East (MEDM)', 'medm'], ['North Africa (NADM)', 'nadm'],
  ['South Africa (SADM)', 'sadm'], ['Oceania (AUDM)', 'audm'],
];
const vehicleList = (value) => Array.isArray(value) ? value : Array.isArray(value?.data) ? value.data : Array.isArray(value?.results) ? value.results : [];
const vehicleLabel = (item) => typeof item === 'string' ? item : item?.name || item?.title || item?.label || item?.slug || item?.code || '';
const vehicleSlug = (item) => typeof item === 'string' ? item.toLowerCase().replace(/\s+/g, '-') : item?.slug || item?.id || item?.code || vehicleLabel(item).toLowerCase().replace(/\s+/g, '-');
const vehicleFirst = (...values) => values.find((value) => value !== undefined && value !== null && value !== '') ?? '';
const vehicleNumber = (...values) => {
  for (const value of values) {
    if (value === undefined || value === null || value === '') continue;
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
};
function setVehicleStatus(message, stateName = '') {
  vehicleStatus.textContent = message;
  vehicleStatus.dataset.state = stateName;
}
async function vehicleApi(path, params = {}) {
  const query = new URLSearchParams({ region: vehicleState.market, ...params });
  const response = await fetch('/api/wheel-size/' + path + '?' + query.toString(), { headers: { accept: 'application/json' } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = data?.details ?? data?.message ?? data?.error ?? data;
    throw new Error((typeof detail === 'string' ? detail : JSON.stringify(detail)) + ' (HTTP ' + response.status + ').');
  }
  return data;
}
async function setVehicleOptions(element, items, placeholder) {
  await Promise.all(['p-select', 'p-select-option'].map((tag) => customElements.whenDefined(tag)));
  const fragment = document.createDocumentFragment();
  const empty = document.createElement('p-select-option');
  empty.value = '';
  empty.textContent = placeholder;
  fragment.append(empty);
  items.forEach((item) => {
    const option = document.createElement('p-select-option');
    option.value = String(vehicleSlug(item));
    const logo = typeof item === 'object' ? vehicleFirst(item.logo, item.logo_url, item.image, item.image_url, item.icon) : '';
    if (logo && /^https:\/\//i.test(String(logo))) {
      const image = document.createElement('img');
      image.src = String(logo);
      image.alt = '';
      image.loading = 'lazy';
      image.className = 'discover-vehicle-make-logo';
      image.referrerPolicy = 'no-referrer';
      option.append(image);
    }
    option.append(document.createTextNode(vehicleLabel(item)));
    fragment.append(option);
  });
  element.replaceChildren(fragment);
  element.value = '';
  element.setAttribute('value', '');
}
async function resetVehicleSelect(element, placeholder) {
  await setVehicleOptions(element, [], placeholder);
  setPdsDisabled(element, true);
}
function selectedVehicleValue(element, event) {
  const value = String(event?.detail?.value ?? event?.target?.value ?? element.value ?? '');
  element.value = value;
  return value;
}
function formatVehicleRim(rim) {
  const source = rim?.rim || rim?.wheel || rim || {};
  const size = vehicleFirst(source.size, source.title, source.oem_rim, '');
  const match = String(size).match(/([\d.]+)\s*J?\s*[x×]\s*([\d.]+)(?:\s*ET\s*(-?[\d.]+))?/i);
  return {
    width: vehicleNumber(source.width, source.rim_width, match?.[1]),
    diameter: vehicleNumber(source.diameter, source.rim_diameter, match?.[2]),
    offset: vehicleNumber(source.offset, source.rim_offset, source.et, match?.[3]),
  };
}
function vehicleAxle(record, name) {
  const wheel = record?.[name] || record?.[name + '_wheel'] || record?.[name + 'Wheel'] || {};
  const rim = formatVehicleRim(wheel);
  const technical = record?.technical || record?.specifications || {};
  return {
    ...rim,
    pcd: vehicleFirst(wheel.bolt_pattern, wheel.pcd, technical.bolt_pattern, technical.pcd, record?.bolt_pattern, record?.pcd),
    bore: vehicleNumber(wheel.centre_bore, wheel.center_bore, wheel.cb, technical.centre_bore, technical.center_bore, technical.cb, record?.centre_bore, record?.center_bore, record?.cb),
  };
}
function parseVehicleConfigurations(records) {
  return records.flatMap((record) => {
    const wheels = record?.wheels || record?.fitments || record?.rims || [];
    const packages = Array.isArray(wheels) && wheels.length ? wheels : [record];
    return packages.map((item) => {
      const front = vehicleAxle(item, 'front');
      const rearSource = item?.rear || item?.rear_wheel || item?.rearWheel || record?.rear || record?.rear_wheel;
      const rear = rearSource ? vehicleAxle(item, 'rear') : { ...front };
      const technical = record?.technical || item?.technical || {};
      const pcd = vehicleFirst(technical.bolt_pattern, technical.pcd, record?.bolt_pattern, record?.pcd);
      const bore = vehicleNumber(technical.centre_bore, technical.center_bore, technical.cb, record?.centre_bore, record?.center_bore, record?.cb);
      for (const axle of [front, rear]) {
        if (!axle.pcd) axle.pcd = pcd;
        if (axle.bore === null) axle.bore = bore;
      }
      if (!front.diameter && !front.width && !rear.diameter && !rear.width) return null;
      return {
        type: record?.is_oe || /oe|oem|original|factory/i.test(String(vehicleFirst(item?.type, record?.type, ''))) ? 'ORIGINAL' : 'ALTERNATIVE',
        front, rear,
      };
    }).filter(Boolean);
  });
}
const vehicleRimText = (spec) => [spec.width !== null ? spec.width + 'J' : '', spec.diameter !== null ? '×' + spec.diameter : '', spec.offset !== null ? 'ET' + spec.offset : ''].filter(Boolean).join(' ') || '—';
function renderVehicleConfigurations(records) {
  vehicleState.configurations = parseVehicleConfigurations(records);
  vehicleState.selectedConfiguration = null;
  vehicleRows.replaceChildren();
  vehicleSearchButton.disabled = true;
  vehicleSearchButton.setAttribute('disabled', '');
  vehicleResults.hidden = true;
  vehicleCatalogGrid.replaceChildren();
  vehiclePagination.refresh({ resetPage: true });
  document.querySelector('#vehicle-selected-summary').textContent = 'Select a configuration row to continue.';
  document.querySelector('#vehicle-spec-count').textContent = vehicleState.configurations.length + ' CONFIGURATIONS';
  vehicleTableWrap.hidden = !vehicleState.configurations.length;
  vehicleEmpty.hidden = !!vehicleState.configurations.length;
  if (!vehicleState.configurations.length) {
    vehicleEmpty.textContent = 'No factory wheel specifications were returned for this vehicle configuration.';
    return;
  }
  vehicleState.configurations.forEach((configuration, index) => {
    const row = document.createElement('tr');
    const values = [
      configuration.type,
      vehicleRimText(configuration.front),
      vehicleRimText(configuration.rear),
      vehicleFirst(configuration.front.pcd, configuration.rear.pcd, '—'),
      vehicleFirst(configuration.front.bore, configuration.rear.bore, '—'),
    ];
    values.forEach((value) => {
      const cell = document.createElement('td');
      cell.textContent = String(value);
      row.append(cell);
    });
    const actionCell = document.createElement('td');
    const select = document.createElement('button');
    select.type = 'button';
    select.className = 'discover-vehicle-select-row';
    select.textContent = 'Select';
    select.setAttribute('aria-label', 'Select wheel configuration ' + (index + 1));
    select.addEventListener('click', () => {
      vehicleState.selectedConfiguration = configuration;
      vehicleRows.querySelectorAll('tr').forEach((item) => item.classList.remove('is-selected'));
      vehicleRows.querySelectorAll('.discover-vehicle-select-row').forEach((button) => {
        button.textContent = 'Select';
        button.setAttribute('aria-pressed', 'false');
      });
      row.classList.add('is-selected');
      select.textContent = 'Selected';
      select.setAttribute('aria-pressed', 'true');
      const frontText = vehicleRimText(configuration.front);
      const rearText = vehicleRimText(configuration.rear);
      document.querySelector('#vehicle-selected-summary').textContent = 'Selected · Front ' + frontText + ' · Rear ' + rearText + ' · PCD ' + vehicleFirst(configuration.front.pcd, configuration.rear.pcd, '—');
      vehicleSearchButton.disabled = false;
      vehicleSearchButton.removeAttribute('disabled');
      vehicleResults.hidden = true;
    });
    actionCell.append(select);
    row.append(actionCell);
    vehicleRows.append(row);
  });
}
async function loadVehicleMakes() {
  setVehicleStatus('LOADING MANUFACTURERS');
  setPdsDisabled(vehicleMake, true);
  try {
    vehicleState.makes = vehicleList(await vehicleApi('makes'));
    await setVehicleOptions(vehicleMake, vehicleState.makes, 'Select manufacturer');
    setPdsDisabled(vehicleMake, false);
    setVehicleStatus('SELECT A MANUFACTURER', 'success');
  } catch (error) {
    setVehicleStatus('MANUFACTURER LOOKUP UNAVAILABLE', 'error');
    vehicleEmpty.hidden = false;
    vehicleEmpty.textContent = 'Vehicle catalogue could not return manufacturers. ' + error.message;
  }
}
async function loadVehicleModels() {
  const make = vehicleMake.value;
  await Promise.all([resetVehicleSelect(vehicleModel, 'Select model'), resetVehicleSelect(vehicleYear, 'Select year'), resetVehicleSelect(vehicleModification, 'Select modification')]);
  vehicleTableWrap.hidden = true;
  vehicleEmpty.hidden = true;
  if (!make) return;
  setVehicleStatus('LOADING MODELS');
  try {
    vehicleState.models = vehicleList(await vehicleApi('models', { make }));
    await setVehicleOptions(vehicleModel, vehicleState.models, 'Select model');
    setPdsDisabled(vehicleModel, false);
    setVehicleStatus('SELECT A MODEL', 'success');
  } catch (error) { setVehicleStatus('MODEL LOOKUP UNAVAILABLE', 'error'); vehicleEmpty.hidden = false; vehicleEmpty.textContent = error.message; }
}
async function loadVehicleYears() {
  const make = vehicleMake.value, model = vehicleModel.value;
  await Promise.all([resetVehicleSelect(vehicleYear, 'Select year'), resetVehicleSelect(vehicleModification, 'Select modification')]);
  vehicleTableWrap.hidden = true;
  if (!make || !model) return;
  setVehicleStatus('LOADING MODEL YEARS');
  try {
    vehicleState.years = vehicleList(await vehicleApi('years', { make, model }));
    await setVehicleOptions(vehicleYear, vehicleState.years, 'Select model year');
    setPdsDisabled(vehicleYear, false);
    setVehicleStatus('SELECT A MODEL YEAR', 'success');
  } catch (error) { setVehicleStatus('YEAR LOOKUP UNAVAILABLE', 'error'); vehicleEmpty.hidden = false; vehicleEmpty.textContent = error.message; }
}
async function loadVehicleModifications() {
  const make = vehicleMake.value, model = vehicleModel.value, year = vehicleYear.value;
  await resetVehicleSelect(vehicleModification, 'Select modification');
  vehicleTableWrap.hidden = true;
  if (!make || !model || !year) return;
  setVehicleStatus('LOADING GENERATIONS & MODIFICATIONS');
  try {
    vehicleState.modifications = vehicleList(await vehicleApi('modifications', { make, model, year }));
    await setVehicleOptions(vehicleModification, vehicleState.modifications, 'Select exact modification');
    setPdsDisabled(vehicleModification, false);
    setVehicleStatus('SELECT EXACT VEHICLE MODIFICATION', 'success');
  } catch (error) { setVehicleStatus('MODIFICATION LOOKUP UNAVAILABLE', 'error'); vehicleEmpty.hidden = false; vehicleEmpty.textContent = error.message; }
}
async function loadVehicleSpecifications() {
  const make = vehicleMake.value, model = vehicleModel.value, year = vehicleYear.value, modification = vehicleModification.value;
  if (!make || !model || !year || !modification) return;
  setVehicleStatus('RETRIEVING FACTORY WHEEL SPECIFICATIONS');
  vehicleTableWrap.hidden = true;
  vehicleEmpty.hidden = false;
  vehicleEmpty.textContent = 'Retrieving factory wheel specifications…';
  try {
    const data = await vehicleApi('search/by_model', { make, model, year, modification });
    renderVehicleConfigurations(vehicleList(data));
    const names = [
      vehicleLabel(vehicleState.years.find((item) => String(vehicleSlug(item)) === year) || year),
      vehicleLabel(vehicleState.makes.find((item) => String(vehicleSlug(item)) === make) || make),
      vehicleLabel(vehicleState.models.find((item) => String(vehicleSlug(item)) === model) || model),
      vehicleLabel(vehicleState.modifications.find((item) => String(vehicleSlug(item)) === modification) || modification),
    ];
    document.querySelector('#vehicle-title').textContent = names.filter(Boolean).join(' ');
    setVehicleStatus(vehicleState.configurations.length ? 'FACTORY DATA RETRIEVED' : 'NO FACTORY DATA FOUND', vehicleState.configurations.length ? 'success' : 'error');
  } catch (error) {
    setVehicleStatus('FACTORY DATA UNAVAILABLE', 'error');
    vehicleEmpty.hidden = false;
    vehicleEmpty.textContent = error.message + ' No fitment conclusion has been made.';
  }
}
async function initialiseVehicleSearch() {
  if (vehicleState.initialised) return;
  vehicleState.initialised = true;
  await setVehicleOptions(vehicleMarket, vehicleMarkets.map(([name, value]) => ({ name, slug: value })), 'Select market');
  vehicleMarket.value = vehicleState.market;
  vehicleMarket.setAttribute('value', vehicleState.market);
  setPdsDisabled(vehicleMarket, false);
  await loadVehicleMakes();
}
vehicleMarket.addEventListener('change', async (event) => {
  const market = selectedVehicleValue(vehicleMarket, event).toLowerCase();
  if (!vehicleMarkets.some((item) => item[1] === market)) return;
  vehicleState.market = market;
  vehicleState.makes = [];
  await resetVehicleSelect(vehicleMake, 'Select manufacturer');
  await Promise.all([resetVehicleSelect(vehicleModel, 'Select model'), resetVehicleSelect(vehicleYear, 'Select year'), resetVehicleSelect(vehicleModification, 'Select modification')]);
  vehicleTableWrap.hidden = true;
  await loadVehicleMakes();
});
vehicleMake.addEventListener('change', (event) => { selectedVehicleValue(vehicleMake, event); loadVehicleModels(); });
vehicleModel.addEventListener('change', (event) => { selectedVehicleValue(vehicleModel, event); loadVehicleYears(); });
vehicleYear.addEventListener('change', (event) => { selectedVehicleValue(vehicleYear, event); loadVehicleModifications(); });
vehicleModification.addEventListener('change', (event) => { selectedVehicleValue(vehicleModification, event); loadVehicleSpecifications(); });

function normalisePcd(value) {
  const match = String(value || '').toLowerCase().replace(/[\s×]/g, '').match(/^(\d+)x([\d.]+)$/);
  return match ? match[1] + 'x' + Number(match[2]).toFixed(1).replace(/\.0$/, '') : '';
}
function productSpecPcd(spec) {
  if (spec.pcd_holes && spec.pcd_mm) return normalisePcd(spec.pcd_holes + 'x' + spec.pcd_mm);
  return normalisePcd(spec.pcd || spec.bolt_pattern || '');
}
function numericEqual(a, b, tolerance = 0.1) {
  if (a === null || a === undefined || a === '' || b === null || b === undefined || b === '') return false;
  return Number.isFinite(Number(a)) && Number.isFinite(Number(b)) && Math.abs(Number(a) - Number(b)) <= tolerance;
}
function sameVehicleAxle(front, rear) {
  return numericEqual(front.width, rear.width) && numericEqual(front.diameter, rear.diameter)
    && numericEqual(front.offset, rear.offset, 0.5)
    && normalisePcd(front.pcd) === normalisePcd(rear.pcd);
}
function productSpecMatches(spec, requested) {
  if (!numericEqual(spec.diameter_in, requested.diameter) || !numericEqual(spec.width_in, requested.width)) return false;
  const requestedPcd = normalisePcd(requested.pcd);
  if (!requestedPcd || productSpecPcd(spec) !== requestedPcd) return false;
  if (requested.offset !== null && requested.offset !== undefined && spec.offset_mm !== null && spec.offset_mm !== undefined) {
    if (Math.abs(Number(spec.offset_mm) - Number(requested.offset)) > 5) return false;
  } else if (requested.offset !== null && requested.offset !== undefined) return false;
  if (requested.bore !== null && requested.bore !== undefined && spec.center_bore_mm !== null && spec.center_bore_mm !== undefined) {
    if (Number(spec.center_bore_mm) + 0.1 < Number(requested.bore)) return false;
  }
  return true;
}
function productMatchesVehicleConfiguration(product, configuration) {
  const specs = Array.isArray(product.specs) ? product.specs : [];
  if (!specs.length) return false;
  const sameAxle = sameVehicleAxle(configuration.front, configuration.rear);
  const frontMatch = specs.some((spec) => {
    const position = String(spec.axle_position || 'staggered').toLowerCase();
    return (sameAxle ? ['front', 'staggered', ''].includes(position) : position === 'front') && productSpecMatches(spec, configuration.front);
  });
  if (!frontMatch) return false;
  if (sameAxle) return true;
  return specs.some((spec) => String(spec.axle_position || '').toLowerCase() === 'rear' && productSpecMatches(spec, configuration.rear));
}
async function loadPublishedProducts() {
  const firstResponse = await fetch('/api/products?limit=100&page=1', { headers: { accept: 'application/json' }, cache: 'no-store' });
  const firstData = await firstResponse.json().catch(() => ({}));
  if (!firstResponse.ok) throw new Error(firstData.message || firstData.error || 'OURANOS catalogue is unavailable.');
  const products = [...(Array.isArray(firstData.products) ? firstData.products : [])];
  const pages = Math.min(20, Number(firstData.pagination?.pages || 1));
  for (let page = 2; page <= pages; page++) {
    const response = await fetch('/api/products?limit=100&page=' + page, { headers: { accept: 'application/json' }, cache: 'no-store' });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || data.error || 'Unable to load the complete OURANOS catalogue.');
    products.push(...(Array.isArray(data.products) ? data.products : []));
  }
  return products;
}
vehicleSearchButton.addEventListener('click', async () => {
  const configuration = vehicleState.selectedConfiguration;
  if (!configuration || vehicleSearchButton.disabled) return;
  setPdsDisabled(vehicleSearchButton, true);
  vehicleSearchButton.textContent = 'Searching catalogue…';
  vehicleResults.hidden = false;
  vehicleCatalogEmpty.hidden = true;
  vehicleCatalogGrid.replaceChildren();
  vehicleCatalogCount.textContent = 'Checking published OURANOS wheel specifications';
  try {
    const products = await loadPublishedProducts();
    const matches = products.filter((product) => productMatchesVehicleConfiguration(product, configuration));
    vehicleCatalogCount.textContent = matches.length + (matches.length === 1 ? ' matching product' : ' matching products');
    vehicleCatalogEmpty.hidden = matches.length > 0;
    if (!matches.length) vehicleCatalogEmpty.textContent = 'No published OURANOS wheel variant currently matches this complete specification in the catalogue. This is a catalogue data result, not a vehicle compatibility approval.';
    vehicleCatalogGrid.innerHTML = matches.map((product) => {
      const type = product.product_type || 'forged';
      const route = '/wheel-product/?type=' + encodeURIComponent(type) + '&id=' + encodeURIComponent(product.id);
      const image = product.image_url || '/images/wheel-placeholder.svg';
      const specs = (product.specs || []).map((spec) => [spec.width_in ? spec.width_in + 'J' : '', spec.diameter_in ? '×' + spec.diameter_in : '', spec.offset_mm !== null && spec.offset_mm !== undefined ? 'ET' + spec.offset_mm : '', productSpecPcd(spec)].filter(Boolean).join(' · ')).filter(Boolean);
      return '<article class="discover-finder-card"><a class="discover-finder-card__visual" href="' + route + '" aria-label="View ' + escapeVehicle(product.product_name) + ' details"><img src="' + escapeVehicle(image) + '" alt="' + escapeVehicle(product.product_name) + ' wheel" loading="lazy" decoding="async"></a><div class="discover-finder-card__body"><span class="discover-finder-card__eyebrow">' + escapeVehicle(String(type).toUpperCase()) + ' / OURANOS</span><h3>' + escapeVehicle(product.product_name || product.model || 'OURANOS wheel') + '</h3><p class="discover-finder-card__meta">' + escapeVehicle(specs.slice(0, 2).join(' | ')) + '</p><div class="discover-finder-card__actions"><p-button href="' + route + '" variant="primary">Discover</p-button></div></div></article>';
    }).join('');
    vehicleCatalogGrid.querySelectorAll('img').forEach((img) => img.addEventListener('error', () => { img.src = '/images/wheel-placeholder.svg'; }, { once: true }));
    vehiclePagination.refresh({ resetPage: true });
  } catch (error) {
    vehicleCatalogEmpty.hidden = false;
    vehicleCatalogEmpty.textContent = error instanceof Error ? error.message : 'OURANOS catalogue search failed.';
    vehicleCatalogCount.textContent = 'CATALOGUE SEARCH UNAVAILABLE';
  } finally {
    vehicleSearchButton.textContent = 'Find matching OURANOS wheels';
    setPdsDisabled(vehicleSearchButton, false);
  }
});

const navDrilldown = document.getElementById('nav-drilldown');
const navButton = document.getElementById('nav-button');
if (navDrilldown && navButton) {
  navButton.addEventListener('click', () => { navDrilldown.open = true; });
  navDrilldown.addEventListener('dismiss', (event) => { event.target.open = false; });
  navDrilldown.addEventListener('update', (event) => {
    event.target.activeIdentifier = event.detail.activeIdentifier;
  });
}


// Deep links from the Home hero and category cards initialise the same Discover controls.
const discoverParams = new URLSearchParams(window.location.search);
const requestedMode = discoverParams.get('mode');
if (requestedMode && ['keyword', 'url', 'image', 'vehicle'].includes(requestedMode)) {
  setSearchMode(requestedMode);
}
const requestedKeyword = discoverParams.get('q');
if (requestedKeyword && finderKeyword) {
  finderKeyword.value = requestedKeyword;
  finderKeyword.dispatchEvent(new Event('input', { bubbles: true }));
  document.querySelector('#finder-results')?.scrollIntoView({ block: 'start' });
}
for (const [parameter, selector] of [
  ['type', '#finder-type'],
  ['construction', '#finder-construction'],
  ['design', '#finder-design'],
  ['diameter', '#finder-diameter'],
]) {
  const value = discoverParams.get(parameter);
  const control = document.querySelector(selector);
  if (value && control) {
    control.value = value;
    control.dispatchEvent(new Event('change', { bubbles: true }));
  }
}
const requestedProductUrl = discoverParams.get('url');
if (requestedMode === 'url' && requestedProductUrl && urlInput && urlSubmit) {
  urlInput.value = requestedProductUrl;
  urlSubmit.click();
}
