import './product-pagination.css';

/** Accessible client-side pagination for product and discovery result grids. */
export function attachProductPagination(grid, { pageSize = 12, label = 'Products' } = {}) {
  if (!grid) return { refresh() {}, destroy() {}, setPage() {} };
  let page = 1;
  const nav = document.createElement('nav');
  nav.className = 'product-pagination';
  nav.setAttribute('aria-label', label + ' pagination');

  const previous = document.createElement('p-button');
  previous.setAttribute('variant', 'secondary');
  previous.setAttribute('size', 'small');
  previous.textContent = 'Previous';

  const pageList = document.createElement('div');
  pageList.className = 'product-pagination__pages';

  const status = document.createElement('span');
  status.className = 'product-pagination__status';
  status.setAttribute('aria-live', 'polite');

  const next = document.createElement('p-button');
  next.setAttribute('variant', 'secondary');
  next.setAttribute('size', 'small');
  next.textContent = 'Next';
  nav.append(previous, pageList, status, next);
  grid.insertAdjacentElement('afterend', nav);

  function items() {
    return [...grid.children].filter((item) => item.matches('article'));
  }

  function setPage(nextPage) {
    const totalPages = Math.max(1, Math.ceil(items().length / pageSize));
    page = Math.max(1, Math.min(totalPages, Number(nextPage) || 1));
    refresh();
  }

  function renderPageButtons(totalPages) {
    pageList.replaceChildren();
    const visible = totalPages <= 7
      ? Array.from({ length: totalPages }, (_, index) => index + 1)
      : [...new Set([1, totalPages, page - 1, page, page + 1].filter((value) => value >= 1 && value <= totalPages))];
    const ordered = [...visible].sort((a, b) => a - b);
    let previousPage = 0;
    for (const pageNumber of ordered) {
      if (pageNumber - previousPage > 1) {
        const ellipsis = document.createElement('span');
        ellipsis.className = 'product-pagination__ellipsis';
        ellipsis.textContent = '…';
        pageList.append(ellipsis);
      }
      const button = document.createElement('p-button');
      button.setAttribute('size', 'small');
      button.setAttribute('variant', pageNumber === page ? 'primary' : 'secondary');
      button.setAttribute('aria-label', 'Page ' + pageNumber);
      if (pageNumber === page) button.setAttribute('aria-current', 'page');
      button.textContent = String(pageNumber);
      button.addEventListener('click', () => setPage(pageNumber));
      pageList.append(button);
      previousPage = pageNumber;
    }
  }

  function refresh({ resetPage = false } = {}) {
    const currentItems = items();
    const totalPages = Math.max(1, Math.ceil(currentItems.length / pageSize));
    if (resetPage) page = 1;
    page = Math.max(1, Math.min(page, totalPages));
    const start = (page - 1) * pageSize;
    currentItems.forEach((item, index) => {
      item.hidden = index < start || index >= start + pageSize;
    });
    nav.hidden = currentItems.length <= pageSize;
    status.textContent = 'Page ' + page + ' of ' + totalPages + ' · ' + currentItems.length + ' ' + label.toLowerCase();
    previous.toggleAttribute('disabled', page <= 1);
    next.toggleAttribute('disabled', page >= totalPages);
    renderPageButtons(totalPages);
  }

  previous.addEventListener('click', () => setPage(page - 1));
  next.addEventListener('click', () => setPage(page + 1));
  refresh();
  return { refresh, destroy() { nav.remove(); }, setPage };
}
