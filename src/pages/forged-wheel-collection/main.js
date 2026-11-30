import { forgedReferenceProducts } from './products.js';
let catalogueProducts = forgedReferenceProducts;
let liveCatalogue = false;
import { attachProductPagination } from '../../components/product-pagination.js';
import { attachFilterDrawer } from '../../components/filter-drawer.js';
import './style.css';
import { subscribeToVehicleChanges } from '../../features/vehicle-fitment/vehicle-context.js';

const grid = document.querySelector('#forged-products-grid');
const count = document.querySelector('#product-count');
const empty = document.querySelector('#forged-products-empty');
const constructionFilter = document.querySelector('#filter-construction');
const designFilter = document.querySelector('#filter-design');
const sortSelect = document.querySelector('#sort-products');
const pagination = attachProductPagination(grid, { pageSize: 12, label: 'Forged wheel products' });

const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

function renderCard(product, index) {
  const brand = product.brand || 'BBS';
  const configureUrl = '/customize/?reference=' + encodeURIComponent(brand + ' ' + product.model) + '#enquiry';
  return `
    <article class="forged-product-card" data-product="${escapeHtml(product.id)}">
      <a class="forged-product-card__visual" href="/wheel-product/?type=forged&id=${encodeURIComponent(product.id)}" aria-label="Discover ${escapeHtml(brand)} ${escapeHtml(product.model)} wheel details">
        <img src="${escapeHtml(product.image)}" alt="${escapeHtml(brand)} ${escapeHtml(product.model)} forged wheel" loading="lazy" decoding="async">
        <span class="forged-product-card__index">${String(index + 1).padStart(2, '0')}</span>
      </a>
      <div class="forged-product-card__body">
        <p class="forged-product-card__eyebrow">${escapeHtml(brand)} / FORGED${liveCatalogue ? '' : ' REFERENCE'}</p>
        <div class="forged-product-card__identity">
          <h3>${escapeHtml(product.model)}</h3>
          <p>${escapeHtml(product.design)}</p>
        </div>
        <div class="forged-product-card__construction">
          <span>CONSTRUCTION</span>
          <strong>${escapeHtml(product.construction)}</strong>
        </div>
        <p class="forged-product-card__description">${escapeHtml(product.description)}</p>
        <div class="forged-product-card__actions">
          <p-button href="/wheel-product/?type=forged&id=${encodeURIComponent(product.id)}" variant="primary">Discover</p-button>
          <p-button href="${escapeHtml(configureUrl)}" variant="secondary">Configure</p-button>
        </div>
      </div>
    </article>
  `;
}

function render() {
  const construction = constructionFilter.value || '';
  const design = designFilter.value || '';
  const sort = sortSelect.value || 'featured';
  const visible = catalogueProducts.filter((product) =>
    (!construction || product.construction === construction)
    && (!design || product.design === design)
  );

  if (sort === 'az') visible.sort((a, b) => a.model.localeCompare(b.model));
  if (sort === 'za') visible.sort((a, b) => b.model.localeCompare(a.model));

  grid.innerHTML = visible.map(renderCard).join('');
  grid.querySelectorAll('img').forEach((image) => {
    image.addEventListener('error', () => {
      image.src = '/images/wheel-placeholder.svg';
      image.classList.add('is-fallback');
    }, { once: true });
  });

  count.textContent = visible.length + (visible.length === 1 ? ' model' : ' models');
  empty.hidden = visible.length > 0;
  grid.hidden = visible.length === 0;
  pagination.refresh({ resetPage: true });
}

document.querySelector('#clear-filters')?.remove();
const filterDrawer = attachFilterDrawer({
  content: document.querySelector('.forged-collection-filters'),
  controls: [constructionFilter, designFilter],
  mount: document.querySelector('.forged-collection-toolbar__meta'),
  defaults: { 'filter-construction': '', 'filter-design': '' },
  onApply: render,
});
sortSelect.addEventListener('change', render);

async function loadPublishedCatalogue() {
  try {
    const response = await fetch('/api/products?type=forged&limit=100', { cache: 'no-store' });
    if (!response.ok) return;
    const data = await response.json();
    if (!Array.isArray(data.products) || !data.products.length) return;
    catalogueProducts = data.products.map((product) => ({
      ...product,
      brand: 'OURANOS',
      image: product.image_url || '/images/wheel-placeholder.svg',
      description: product.summary || product.description || '',
      design: product.design || 'Forged wheel',
      construction: product.construction || 'Forged',
    }));
    liveCatalogue = true;
    const constructions = [...new Set(catalogueProducts.map((product) => product.construction).filter(Boolean))];
    const designs = [...new Set(catalogueProducts.map((product) => product.design).filter(Boolean))];
    const fillOptions = (control, values, label) => {
      control.replaceChildren();
      const all = document.createElement('p-select-option');
      all.value = '';
      all.textContent = label;
      control.append(all);
      values.forEach((value) => {
        const option = document.createElement('p-select-option');
        option.value = value;
        option.textContent = value;
        control.append(option);
      });
      control.value = '';
    };
    fillOptions(constructionFilter, constructions, 'All constructions');
    fillOptions(designFilter, designs, 'All designs');
    filterDrawer.refresh();
    render();
  } catch {
    // Keep the existing reference catalogue visible if the public catalogue API is unavailable.
  }
}
render();
loadPublishedCatalogue();
subscribeToVehicleChanges(() => render());
document.documentElement.dataset.forgedCollection = 'ready';
