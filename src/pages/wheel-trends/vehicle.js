import './style.css';
import recommendationData from '../../data/recommendations/verified-build-models.json';

const body = document.body;
const make = body.dataset.vehicleMake || '';
const model = body.dataset.vehicleModel || '';
const imageUrl = body.dataset.heroImage || '';
const grid = document.querySelector('#wheel-trends-grid');
const filterNav = document.querySelector('#wheel-trends-filters');
const resultLabel = document.querySelector('#wheel-trends-result-label');
const resultCount = document.querySelector('#wheel-trends-result-count');
const verifiedCount = document.querySelector('[data-verified-count]');
const hero = document.querySelector('.wheel-trends-hero');

if (hero && imageUrl) {
  hero.style.backgroundImage = 'linear-gradient(90deg,rgba(0,0,0,.68),rgba(0,0,0,.12)),url("' + imageUrl + '")';
}

const normalize = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const modelTokens = model.split('/').map((value) => value.trim()).filter(Boolean);
const makeKey = make.toLowerCase().startsWith('mercedes') ? 'mercedes' : normalize(make);

function belongsToVehicle(record) {
  const vehicle = String(record.vehicle || '');
  const vehicleKey = normalize(vehicle);
  if (!vehicleKey.includes(makeKey)) return false;

  if (makeKey === 'bmw' && /x5|x6/i.test(model)) {
    return /x5m|x6m/i.test(vehicleKey);
  }

  return modelTokens.some((token) => {
    const tokenKey = normalize(token);
    return tokenKey && vehicleKey.includes(tokenKey);
  });
}

const uniqueModels = new Map();
for (const record of recommendationData.records || []) {
  if (!record.productionCountable || !belongsToVehicle(record)) continue;
  const brandKey = normalize(record.sourceBrand);
  const wheelKey = normalize(record.wheelModel);
  if (!brandKey || !wheelKey) continue;
  const key = brandKey + ':' + wheelKey;
  if (!uniqueModels.has(key)) uniqueModels.set(key, record);
}

const verifiedModels = [...uniqueModels.values()].sort((a, b) => {
  const brandCompare = String(a.sourceBrand).localeCompare(String(b.sourceBrand));
  return brandCompare || String(a.wheelModel).localeCompare(String(b.wheelModel));
});

if (grid) {
  const count = document.createElement('div');
  count.className = 'wheel-trends-count';
  const countValue = document.createElement('strong');
  countValue.textContent = String(verifiedModels.length);
  const countLabel = document.createElement('span');
  countLabel.textContent = ' verified wheel models';
  count.append(countValue, countLabel);
  if (verifiedCount) verifiedCount.textContent = String(verifiedModels.length).padStart(2, '0');
  grid.before(count);

  if (verifiedModels.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'wheel-trends-empty';
    empty.textContent = 'No qualifying individual build records have been verified for this vehicle group yet. Research candidates are intentionally excluded from recommendations.';
    grid.append(empty);
  }

  const brands = [...new Set(verifiedModels.map((record) => record.sourceBrand))].sort((a, b) => a.localeCompare(b));
  if (filterNav) {
    for (const brandName of brands) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'wheel-trends-filter';
      button.dataset.filterBrand = brandName;
      button.setAttribute('aria-pressed', 'false');
      const label = document.createElement('span');
      label.className = 'wheel-trends-filter__label';
      label.textContent = brandName;
      button.append(label);
      filterNav.append(button);
    }
  }

  function renderRecords(filter = 'all') {
    const visible = filter === 'all' ? verifiedModels : verifiedModels.filter((record) => record.sourceBrand === filter);
    if (resultLabel) resultLabel.textContent = filter === 'all' ? 'ALL VERIFIED BUILDS' : filter.toUpperCase() + ' BUILDS';
    if (resultCount) resultCount.textContent = String(visible.length).padStart(2, '0') + ' BUILDS';
    grid.replaceChildren();
    if (visible.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'wheel-trends-empty';
      empty.textContent = 'No qualifying individual build records have been verified for this vehicle group yet. Research candidates are intentionally excluded from recommendations.';
      grid.append(empty);
      return;
    }
    for (const record of visible) {
    const card = document.createElement('article');
    card.className = 'wheel-trends-card';

    const imageLink = document.createElement('a');
    imageLink.className = 'wheel-trends-card__image';
    imageLink.href = record.sourceUrl;
    imageLink.target = '_blank';
    imageLink.rel = 'noopener noreferrer';
    imageLink.setAttribute('aria-label', 'Open original installation evidence for ' + record.sourceBrand + ' ' + record.wheelModel);

    const image = document.createElement('img');
    image.src = record.imageUrl;
    image.alt = record.vehicle + ' fitted with ' + record.sourceBrand + ' ' + record.wheelModel + ' wheels';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.referrerPolicy = 'no-referrer';
    image.addEventListener('error', () => imageLink.classList.add('is-unavailable'));
    imageLink.append(image);

    const meta = document.createElement('div');
    meta.className = 'wheel-trends-card__meta';
    const brand = document.createElement('span');
    brand.textContent = record.sourceBrand;
    const vehicle = document.createElement('span');
    vehicle.textContent = record.vehicle;
    meta.append(brand, vehicle);

    const title = document.createElement('h3');
    title.textContent = record.wheelModel;

    const fitment = document.createElement('p');
    fitment.className = 'wheel-trends-card__fitment';
    fitment.textContent = record.fitment || 'Detailed wheel and tyre fitment was not published in the source record.';

    const note = document.createElement('p');
    note.className = 'wheel-trends-card__note';
    note.textContent = record.notes || 'Refer to the original installation record for build context and limitations.';

    const source = document.createElement('a');
    source.className = 'wheel-trends-card__source';
    source.href = record.sourceUrl;
    source.target = '_blank';
    source.rel = 'noopener noreferrer';
    source.textContent = 'View original installation evidence';

    const body = document.createElement('div');
    body.className = 'wheel-trends-card__body';
    const actions = document.createElement('div');
    actions.className = 'wheel-trends-card__actions';
    actions.append(source);
    body.append(meta, title, fitment, note, actions);
    card.append(imageLink, body);
    grid.append(card);
    }
  }

  if (filterNav) {
    filterNav.addEventListener('click', (event) => {
      const button = event.target.closest('[data-filter-brand]');
      if (!button) return;
      filterNav.querySelectorAll('[data-filter-brand]').forEach((item) => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      renderRecords(button.dataset.filterBrand);
    });
  }
  renderRecords();

  const disclaimer = document.querySelector('.wheel-trends-disclaimer');
  if (disclaimer) {
    disclaimer.textContent = 'These records document real-world installations, not universal fitment approval. Vehicle generation, brake package, load rating, wheel offsets, tyre dimensions, suspension and clearance must be checked for the exact vehicle. Any specification not published by the source is shown as unknown rather than inferred.';
  }
}
