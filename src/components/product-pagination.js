import './product-pagination.css';

/**
 * Client-side pagination for the current reference datasets.
 * When catalogue queries move to D1, pass only the requested page to the grid
 * and keep this component as the presentation layer.
 */
export function attachProductPagination(grid, { pageSize = 12, label = 'Products' } = {}) {
  if (!grid) return { refresh() {}, destroy() {} };
  let page = 1;
  const nav = document.createElement('nav');
  nav.className = 'product-pagination';
  nav.setAttribute('aria-label', label + ' pagination');
  const previous = document.createElement('p-button');
  previous.setAttribute('variant', 'secondary');
  previous.setAttribute('size', 'small');
  previous.textContent = 'Previous';
  const status = document.createElement('span');
  status.className = 'product-pagination__status';
  status.setAttribute('aria-live', 'polite');
  const next = document.createElement('p-button');
  next.setAttribute('variant', 'secondary');
  next.setAttribute('size', 'small');
  next.textContent = 'Next';
  nav.append(previous, status, next);
  grid.insertAdjacentElement('afterend', nav);

  function refresh() {
    const items = [...grid.children].filter((item) => item.matches('article'));
    const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
    page = Math.min(page, totalPages);
    const start = (page - 1) * pageSize;
    items.forEach((item, index) => { item.hidden = index < start || index >= start + pageSize; });
    nav.hidden = items.length <= pageSize;
    status.textContent = 'Page ' + page + ' of ' + totalPages + ' · ' + items.length + ' ' + label.toLowerCase();
    previous.disabled = page <= 1;
    next.disabled = page >= totalPages;
    previous.toggleAttribute('disabled', page <= 1);
    next.toggleAttribute('disabled', page >= totalPages);
  }
  previous.addEventListener('click', () => { page = Math.max(1, page - 1); refresh(); });
  next.addEventListener('click', () => { page += 1; refresh(); });
  const observer = new MutationObserver(() => { page = 1; refresh(); });
  observer.observe(grid, { childList: true });
  refresh();
  return { refresh, destroy() { observer.disconnect(); nav.remove(); } };
}
