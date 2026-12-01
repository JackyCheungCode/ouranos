import './style.css';
import ExcelJS from 'exceljs';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const state = { page: 1, pages: 1, query: '', type: '', status: '', importRows: [], importValid: false };
const productModal = $('#product-modal');
const importModal = $('#import-modal');
const productForm = $('#product-form');

function notify(message, type = 'info') {
  const notice = $('#admin-notice');
  notice.setAttribute('type', type);
  notice.textContent = message;
  notice.style.display = 'block';
  notice.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
async function api(path, options = {}) {
  const response = await fetch(path, { credentials: 'same-origin', ...options });
  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;
  if (response.status === 401 || response.status === 403) {
    notify('Admin authentication is required. Sign in through the Cloudflare Access screen using the authorized administrator account.', 'error');
    throw new Error(data?.error || 'ADMIN_AUTHENTICATION_REQUIRED');
  }
  if (!response.ok) throw new Error(data?.error || 'REQUEST_FAILED_' + response.status);
  return data;
}
function formatDate(value) {
  if (!value) return '—';
  const date = new Date(String(value).replace(' ', 'T') + (String(value).includes('Z') ? '' : 'Z'));
  return Number.isNaN(date.getTime()) ? String(value) : new Intl.DateTimeFormat('en', { year: 'numeric', month: 'short', day: '2-digit' }).format(date);
}
function cell(tag, value, className = '') {
  const element = document.createElement(tag);
  element.textContent = value == null || value === '' ? '—' : String(value);
  if (className) element.className = className;
  return element;
}
function statusTag(status) {
  const tag = document.createElement('span');
  tag.className = 'status-tag status-' + status;
  tag.textContent = status || 'draft';
  return tag;
}
function renderProductRow(product) {
  const row = document.createElement('p-table-row');
  const productCell = document.createElement('p-table-cell');
  const productIdentity = document.createElement('div');
  productIdentity.className = 'product-identity';
  if (product.hero_media_id) {
    const image = document.createElement('img');
    image.src = '/api/admin/media/' + product.hero_media_id + '/file';
    image.alt = product.product_name + ' product image';
    image.loading = 'lazy';
    productIdentity.append(image);
  } else {
    const placeholder = document.createElement('span');
    placeholder.className = 'product-thumb-placeholder';
    placeholder.textContent = 'O';
    productIdentity.append(placeholder);
  }
  const names = document.createElement('div');
  names.append(cell('strong', product.product_name), cell('small', product.model + ' · ' + product.slug));
  productIdentity.append(names);
  productCell.append(productIdentity);
  row.append(productCell);
  row.append(cell('p-table-cell', product.product_type === 'forged' ? 'Forged' : 'Cast'));
  row.append(cell('p-table-cell', product.minimum_order_qty));
  row.append(cell('p-table-cell', product.spec_count || 0));
  const statusCell = document.createElement('p-table-cell');
  statusCell.append(statusTag(product.publication_status));
  row.append(statusCell);
  row.append(cell('p-table-cell', formatDate(product.updated_at || product.created_at)));
  const actionCell = document.createElement('p-table-cell');
  const actions = document.createElement('div');
  actions.className = 'row-actions';
  const edit = document.createElement('p-button-pure');
  edit.setAttribute('type', 'button');
  edit.setAttribute('icon', 'edit');
  edit.textContent = 'Edit';
  edit.addEventListener('click', () => editProduct(product.id));
  actions.append(edit);
  if (product.publication_status !== 'archived') {
    const archive = document.createElement('p-button-pure');
    archive.setAttribute('type', 'button');
    archive.setAttribute('icon', 'archive');
    archive.textContent = 'Archive';
    archive.addEventListener('click', () => archiveProduct(product.id, product.product_name));
    actions.append(archive);
  }
  actionCell.append(actions);
  row.append(actionCell);
  return row;
}
async function loadFitmentRequests() {
  const body = $('#fitment-requests-body');
  if (!body) return;
  body.replaceChildren();
  const loading = document.createElement('p-table-row');
  const loadingCell = document.createElement('p-table-cell');
  loadingCell.setAttribute('colspan', '7');
  loadingCell.textContent = 'Loading enquiries…';
  loading.append(loadingCell);
  body.append(loading);
  try {
    const data = await api('/api/admin/fitment-requests?limit=50');
    body.replaceChildren();
    if (!data.requests?.length) {
      const row = document.createElement('p-table-row');
      const cell = document.createElement('p-table-cell');
      cell.setAttribute('colspan', '7');
      cell.textContent = 'No vehicle fitment enquiries have been submitted.';
      row.append(cell); body.append(row); return;
    }
    data.requests.forEach((item) => {
      const row = document.createElement('p-table-row');
      const values = [
        item.reference,
        [item.customer_name, item.customer_email, item.customer_phone].filter(Boolean).join(' · '),
        item.vehicle?.title || '—',
        item.product_name || '—',
        item.assessment?.label || '—',
        String(item.market_code || '—').toUpperCase(),
        formatDate(item.created_at),
      ];
      values.forEach((value) => {
        const cell = document.createElement('p-table-cell');
        cell.textContent = String(value);
        row.append(cell);
      });
      body.append(row);
    });
  } catch (error) {
    body.replaceChildren();
    const row = document.createElement('p-table-row');
    const cell = document.createElement('p-table-cell');
    cell.setAttribute('colspan', '7');
    cell.textContent = error.message || 'Could not load fitment enquiries.';
    row.append(cell); body.append(row);
  }
}

async function loadProducts() {
  const body = $('#products-body');
  body.replaceChildren();
  body.append(cell('p-table-row', 'Loading catalogue…'));
  const params = new URLSearchParams({ page: String(state.page), limit: '25' });
  if (state.query) params.set('q', state.query);
  if (state.type) params.set('type', state.type);
  if (state.status) params.set('status', state.status);
  try {
    const data = await api('/api/admin/products?' + params.toString());
    body.replaceChildren();
    if (!data.products.length) {
      const row = document.createElement('p-table-row');
      const empty = document.createElement('p-table-cell');
      empty.setAttribute('colspan', '7');
      empty.textContent = 'No products found. Add a product or import a catalogue file.';
      row.append(empty);
      body.append(row);
    } else data.products.forEach((product) => body.append(renderProductRow(product)));
    state.pages = data.pagination.pages || 1;
    $('#pagination-copy').textContent = 'Page ' + data.pagination.page + ' of ' + state.pages + ' · ' + data.pagination.total + ' products';
    $('#page-prev').disabled = state.page <= 1;
    $('#page-next').disabled = state.page >= state.pages;
    await loadMetrics();
  } catch (error) {
    body.replaceChildren();
    const row = document.createElement('p-table-row');
    const empty = document.createElement('p-table-cell');
    empty.setAttribute('colspan', '7');
    empty.textContent = error.message;
    row.append(empty);
    body.append(row);
  }
}
async function loadMetrics() {
  const queries = [
    ['total', ''],
    ['forged', 'forged'],
    ['cast', 'cast'],
    ['drafts', 'draft'],
  ];
  const results = await Promise.all(queries.map(async ([key, filter]) => {
    const params = new URLSearchParams({ limit: '1', page: '1' });
    if (key === 'drafts') params.set('status', filter);
    else if (filter) params.set('type', filter);
    const data = await api('/api/admin/products?' + params.toString());
    return [key, data.pagination.total];
  }));
  for (const [key, value] of results) $('#metric-' + key).textContent = String(value);
}
function syncProductTypeFields(type) {
  $('[data-product-type]').forEach((field) => {
    field.hidden = field.dataset.productType !== type;
  });
}
function setField(name, value) {
  const field = productForm.elements.namedItem(name);
  if (field) field.value = value == null ? '' : String(value);
}
function addSpecRow(spec = {}) {
  const row = document.createElement('tr');
  const fields = [
    ['sku', 'text', spec.sku || '', 'SKU'],
    ['diameter_in', 'number', spec.diameter_in ?? '', 'Dia.'],
    ['width_in', 'number', spec.width_in ?? '', 'Width'],
    ['pcd_holes', 'number', spec.pcd_holes ?? '', 'Holes'],
    ['pcd_mm', 'number', spec.pcd_mm ?? '', 'PCD'],
    ['offset_mm', 'number', spec.offset_mm ?? '', 'ET'],
    ['center_bore_mm', 'number', spec.center_bore_mm ?? '', 'CB'],
    ['load_rating_kg', 'number', spec.load_rating_kg ?? '', 'Load'],
  ];
  for (const [name, type, value, label] of fields) {
    const td = document.createElement('td');
    const input = document.createElement(type === 'text' ? 'p-input-text' : 'p-input-number');
    input.dataset.spec = name;
    input.setAttribute('label', label);
    input.setAttribute('placeholder', label);
    if (value !== '') input.value = String(value);
    if (type === 'number') input.setAttribute('step', 'any');
    td.append(input);
    row.append(td);
  }
  const axleCell = document.createElement('td');
  const axle = document.createElement('p-select');
  axle.dataset.spec = 'axle_position';
  axle.setAttribute('label', 'Axle');
  for (const value of ['staggered', 'front', 'rear', 'square']) {
    const option = document.createElement('p-select-option');
    option.value = value;
    option.textContent = value;
    axle.append(option);
  }
  axle.value = spec.axle_position || 'staggered';
  axleCell.append(axle);
  row.append(axleCell);
  const finishCell = document.createElement('td');
  const finish = document.createElement('p-input-text');
  finish.dataset.spec = 'finish_code';
  finish.setAttribute('label', 'Finish');
  finish.setAttribute('placeholder', 'Finish');
  finish.value = spec.finish_code || '';
  finishCell.append(finish);
  row.append(finishCell);
  const removeCell = document.createElement('td');
  const remove = document.createElement('p-button-pure');
  remove.type = 'button';
  remove.setAttribute('icon', 'delete');
  remove.setAttribute('hide-label', 'true');
  remove.textContent = 'Remove specification';
  remove.addEventListener('click', () => row.remove());
  removeCell.append(remove);
  row.append(removeCell);
  $('#spec-rows').append(row);
}
function readSpecs() {
  return $$('#spec-rows tr').map((row) => {
    const spec = {};
    $$('[data-spec]', row).forEach((field) => { spec[field.dataset.spec] = field.value; });
    return spec;
  }).filter((spec) => spec.sku);
}
function renderMedia(media) {
  const target = $('#existing-media');
  target.replaceChildren();
  for (const item of media || []) {
    const card = document.createElement('div');
    card.className = 'media-card';
    const image = document.createElement('img');
    image.src = item.url;
    image.alt = item.alt_text || 'Product media';
    const meta = document.createElement('div');
    meta.append(cell('strong', item.media_role), cell('small', item.alt_text));
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'media-remove';
    remove.textContent = 'Remove';
    remove.addEventListener('click', async () => {
      if (!confirm('Delete this image from the product and R2?')) return;
      try {
        await api('/api/admin/media/' + item.id, { method: 'DELETE' });
        const id = productForm.elements.namedItem('id').value;
        const detail = await api('/api/admin/products/' + id);
        renderMedia(detail.media);
      } catch (error) { notify(error.message, 'error'); }
    });
    card.append(image, meta, remove);
    target.append(card);
  }
}
function openCreate() {
  productForm.reset();
  setField('id', '');
  setField('product_type', 'forged');
  setField('publication_status', 'draft');
  setField('minimum_order_qty', 4);
  setField('stock_status', 'made_to_order');
  setField('stock_quantity', 0);
  syncProductTypeFields('forged');
  $('#spec-rows').replaceChildren();
  addSpecRow();
  $('#existing-media').replaceChildren();
  $('#product-images').value = '';
  $('#upload-status').textContent = 'Save the product first, then images will be uploaded to its R2 folder.';
  $('#product-modal-title').textContent = 'Add product';
  productModal.open = true;
}
async function editProduct(id) {
  try {
    const data = await api('/api/admin/products/' + id);
    productForm.reset();
    for (const [key, value] of Object.entries(data.product)) {
      if (key === 'customization_json') {
        try { setField('customization', JSON.parse(value).join(', ')); } catch { setField('customization', ''); }
      } else setField(key, value);
    }
    syncProductTypeFields(String(data.product.product_type || 'forged'));
    $('#spec-rows').replaceChildren();
    (data.specs.length ? data.specs : [{}]).forEach(addSpecRow);
    renderMedia(data.media);
    $('#product-images').value = '';
    $('#upload-status').textContent = 'New images will be uploaded to this product’s R2 folder.';
    $('#product-modal-title').textContent = 'Edit product';
    productModal.open = true;
  } catch (error) { notify(error.message, 'error'); }
}
async function archiveProduct(id, name) {
  if (!confirm('Archive "' + name + '"? It will no longer be available as an active catalogue item.')) return;
  try {
    await api('/api/admin/products/' + id, { method: 'DELETE' });
    notify('Product archived.', 'success');
    await loadProducts();\n  loadFitmentRequests();
  } catch (error) { notify(error.message, 'error'); }
}
async function uploadSelectedImages(productId) {
  const files = [...$('#product-images').files];
  if (!files.length) return;
  const role = $('#upload-role').value;
  $('#upload-status').textContent = 'Uploading ' + files.length + ' image(s) to Cloudflare R2…';
  let uploaded = 0;
  for (let index = 0; index < files.length; index++) {
    const file = files[index];
    const form = new FormData();
    form.append('file', file);
    form.append('role', role === 'hero' && index > 0 ? 'gallery' : role);
    form.append('sort_order', String(index));
    form.append('alt_text', file.name.replace(/\\.[^.]+$/, '').replace(/[-_]+/g, ' '));
    const result = await api('/api/admin/products/' + productId + '/media', { method: 'POST', body: form });
    if (result.ok) uploaded++;
  }
  $('#upload-status').textContent = uploaded + ' image(s) uploaded to R2.';
  const detail = await api('/api/admin/products/' + productId);
  renderMedia(detail.media);
  $('#product-images').value = '';
}
productForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const submit = $('#save-product');
  submit.loading = true;
  const data = Object.fromEntries(new FormData(productForm).entries());
  const id = data.id;
  data.specs = readSpecs();
  data.customization = String(data.customization || '').split(',').map((item) => item.trim()).filter(Boolean);
  delete data.id;
  try {
    let productId = id;
    if (id) await api('/api/admin/products/' + id, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });
    else {
      const result = await api('/api/admin/products', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });
      productId = result.product.id;
      setField('id', productId);
    }
    await uploadSelectedImages(productId);
    productModal.open = false;
    notify(id ? 'Product updated.' : 'Product created.', 'success');
    state.page = 1;
    await loadProducts();
  } catch (error) {
    notify('Could not save product: ' + error.message, 'error');
  } finally { submit.loading = false; }
});
$('#open-create').addEventListener('click', openCreate);
$('#nav-add-product').addEventListener('click', (event) => { event.preventDefault(); openCreate(); });
$('#close-product').addEventListener('click', () => { productModal.open = false; });
$('#cancel-product').addEventListener('click', () => { productModal.open = false; });
$('#add-spec').addEventListener('click', () => addSpecRow());
productForm.elements.namedItem('product_type').addEventListener('change', (event) => {
  const cast = event.target.value === 'cast';
  setField('minimum_order_qty', cast ? 100 : 4);
  setField('stock_status', cast ? 'out_of_stock' : 'made_to_order');
  syncProductTypeFields(cast ? 'cast' : 'forged');
});
productForm.querySelector('[name="stock_status"]').addEventListener('change', (event) => {
  if (productForm.querySelector('[name="product_type"]').value === 'cast') {
    setField('minimum_order_qty', event.target.value === 'in_stock' ? 1 : 100);
  }
});
$('#refresh-products').addEventListener('click', loadProducts);\n$('#refresh-fitment-requests')?.addEventListener('click', loadFitmentRequests);
$('#reindex-discovery').addEventListener('click', async () => {
  if (!confirm('Rebuild the visual discovery index from up to 500 published product images? This uses Workers AI and Vectorize resources.')) return;
  const button = $('#reindex-discovery');
  button.loading = true;
  try {
    const result = await api('/api/admin/discovery/reindex', { method: 'POST' });
    notify('Discovery index rebuilt. Indexed: ' + result.indexed + ' · Skipped: ' + result.skipped + '.', 'success');
  } catch (error) {
    notify('Discovery index rebuild failed: ' + error.message, 'error');
  } finally {
    button.loading = false;
  }
});
$('#page-prev').addEventListener('click', () => { state.page = Math.max(1, state.page - 1); loadProducts(); });
$('#page-next').addEventListener('click', () => { state.page = Math.min(state.pages, state.page + 1); loadProducts(); });
$('#search-products').addEventListener('input', (event) => {
  clearTimeout(window.__ouranosAdminSearch);
  window.__ouranosAdminSearch = setTimeout(() => { state.query = event.target.value.trim(); state.page = 1; loadProducts(); }, 250);
});
$('#filter-type').addEventListener('change', (event) => { state.type = event.target.value; state.page = 1; loadProducts(); });
$('#filter-status').addEventListener('change', (event) => { state.status = event.target.value; state.page = 1; loadProducts(); });
$$('[data-type-filter]').forEach((link) => link.addEventListener('click', () => {
  state.type = link.dataset.typeFilter;
  $('#filter-type').value = state.type;
  state.page = 1;
  loadProducts();
}));

function parseCsv(source) {
  const rows = [];
  let row = [], value = '', quoted = false;
  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (char === '"' && quoted && source[i + 1] === '"') { value += '"'; i++; }
    else if (char === '"') quoted = !quoted;
    else if (char === ',' && !quoted) { row.push(value); value = ''; }
    else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && source[i + 1] === '\n') i++;
      row.push(value); value = '';
      if (row.some((item) => item.trim())) rows.push(row);
      row = [];
    } else value += char;
  }
  row.push(value);
  if (row.some((item) => item.trim())) rows.push(row);
  const headers = (rows.shift() || []).map((header) => header.trim().toLowerCase().replace(/[\\s-]+/g, '_'));
  return rows.map((values) => Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ''])));
}
async function readImportFile(file) {
  if (file.name.toLowerCase().endsWith('.csv')) return parseCsv(await file.text());
  if (!file.name.toLowerCase().endsWith('.xlsx')) throw new Error('Use an .xlsx workbook or .csv file.');
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(await file.arrayBuffer());
  const sheet = workbook.worksheets[0];
  if (!sheet) throw new Error('The workbook does not contain a worksheet.');
  const headers = sheet.getRow(1).values.slice(1).map((value) => String(value || '').trim().toLowerCase().replace(/[\\s-]+/g, '_'));
  const rows = [];
  for (let index = 2; index <= sheet.rowCount; index++) {
    const row = sheet.getRow(index);
    const record = {};
    headers.forEach((header, column) => {
      const cell = row.getCell(column + 1);
      record[header] = cell.text || (cell.value == null ? '' : String(cell.value));
    });
    if (Object.values(record).some((value) => String(value).trim())) rows.push(record);
  }
  return rows;
}
function groupImportRows(rows) {
  const groups = new Map();
  const errors = [];
  rows.forEach((raw, index) => {
    const item = Object.fromEntries(Object.entries(raw).map(([key, value]) => [key.toLowerCase().replace(/[\\s-]+/g, '_').trim(), value]));
    const productType = String(item.product_type || '').trim().toLowerCase();
    const productName = String(item.product_name || '').trim();
    const model = String(item.model || '').trim();
    const sku = String(item.sku || '').trim();
    if (!['forged', 'cast'].includes(productType) || !productName || !model || !sku) {
      errors.push('Row ' + (index + 2) + ': product_type, product_name, model and sku are required.');
      return;
    }
    const slug = String(item.slug || '').trim();
    const key = slug || productName.toLowerCase() + '::' + model.toLowerCase() + '::' + productType;
    let group = groups.get(key);
    if (!group) {
      group = {
        product_type: productType, product_name: productName, model, slug,
        summary: item.summary || '', description: item.description || '',
        design: item.design || '', construction: item.construction || '',
        material: item.material || '', manufacturing_method: item.manufacturing_method || '',
        minimum_order_qty: item.minimum_order_qty || (productType === 'cast' ? (String(item.stock_status || 'out_of_stock') === 'in_stock' ? 1 : 100) : 4),
        stock_status: item.stock_status || (productType === 'cast' ? 'out_of_stock' : 'made_to_order'),
        stock_quantity: item.stock_quantity || 0, finish: item.finish || '',
        publication_status: 'draft', customization: [],
        specs: [],
      };
      groups.set(key, group);
    }
    group.specs.push({
      sku, diameter_in: item.diameter_in, width_in: item.width_in,
      pcd_holes: item.pcd_holes, pcd_mm: item.pcd_mm, offset_mm: item.offset_mm,
      center_bore_mm: item.center_bore_mm, load_rating_kg: item.load_rating_kg,
      axle_position: item.axle_position || 'staggered', finish_code: item.finish_code || '',
    });
  });
  return { products: [...groups.values()], errors };
}
async function previewImport(file) {
  const preview = $('#import-preview');
  preview.textContent = 'Reading and validating file…';
  state.importRows = [];
  state.importValid = false;
  $('#run-import').disabled = true;
  try {
    const raw = await readImportFile(file);
    const result = groupImportRows(raw);
    state.importRows = result.products;
    state.importValid = result.products.length > 0 && result.errors.length === 0 && result.products.length <= 200;
    preview.replaceChildren();
    const summary = document.createElement('p');
    summary.className = 'import-summary';
    summary.textContent = raw.length + ' worksheet row(s) · ' + result.products.length + ' product(s) grouped · ' + result.errors.length + ' validation error(s)';
    preview.append(summary);
    if (result.errors.length) {
      const list = document.createElement('ul');
      list.className = 'import-errors';
      result.errors.slice(0, 10).forEach((error) => list.append(cell('li', error)));
      preview.append(list);
    }
    const table = document.createElement('table');
    table.className = 'import-preview-table';
    const head = document.createElement('tr');
    ['Product', 'Model', 'Type', 'SKUs'].forEach((label) => head.append(cell('th', label)));
    table.append(head);
    result.products.slice(0, 8).forEach((product) => {
      const row = document.createElement('tr');
      [product.product_name, product.model, product.product_type, product.specs.length].forEach((value) => row.append(cell('td', value)));
      table.append(row);
    });
    preview.append(table);
    if (result.products.length > 200) {
      const warning = cell('p', 'The import is limited to 200 products per batch.');
      warning.className = 'import-errors';
      preview.append(warning);
      state.importValid = false;
    }
    $('#run-import').disabled = !state.importValid;
  } catch (error) {
    preview.textContent = error.message;
  }
}
$('#open-import').addEventListener('click', () => { $('#import-file').value = ''; $('#import-preview').textContent = 'Choose a file to validate and preview the import.'; state.importRows = []; state.importValid = false; $('#run-import').disabled = true; importModal.open = true; });
$('#close-import').addEventListener('click', () => { importModal.open = false; });
$('#cancel-import').addEventListener('click', () => { importModal.open = false; });
$('#import-file').addEventListener('change', (event) => { const file = event.target.files[0]; if (file) previewImport(file); });
$('#run-import').addEventListener('click', async () => {
  if (!state.importValid) return;
  const button = $('#run-import');
  button.loading = true;
  try {
    const result = await api('/api/admin/products/import', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ rows: state.importRows }) });
    $('#import-preview').textContent = 'Import completed: ' + result.created + ' created, ' + result.failed + ' failed.';
    if (result.failed) {
      const list = document.createElement('ul');
      list.className = 'import-errors';
      result.results.filter((row) => row.error).forEach((row) => list.append(cell('li', 'Row ' + row.row + ': ' + row.error)));
      $('#import-preview').append(list);
    }
    state.importValid = false;
    button.disabled = true;
    state.page = 1;
    await loadProducts();
    notify(result.created + ' product(s) imported; ' + result.failed + ' failed.', result.failed ? 'warning' : 'success');
  } catch (error) { notify(error.message, 'error'); }
  finally { button.loading = false; }
});
$('#download-template').addEventListener('click', () => {
  const headers = ['product_type','product_name','model','slug','summary','description','design','construction','material','manufacturing_method','minimum_order_qty','stock_status','stock_quantity','finish','sku','diameter_in','width_in','pcd_holes','pcd_mm','offset_mm','center_bore_mm','load_rating_kg','axle_position','finish_code'];
  const blob = new Blob([headers.join(',') + '\n'], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'ouranos-product-import-template.csv';
  link.click();
  URL.revokeObjectURL(url);
});

for (const canvas of document.querySelectorAll('p-canvas')) {
  canvas.addEventListener('sidebarStartUpdate', (event) => { event.target.sidebarStartOpen = event.detail.open; });
  canvas.addEventListener('sidebarEndDismiss', (event) => { event.target.sidebarEndOpen = false; });
}
for (const modal of document.querySelectorAll('p-modal')) {
  modal.addEventListener('dismiss', (event) => { event.target.open = false; });
}
if (window.matchMedia('(min-width: 760px)').matches) {
  const canvas = document.querySelector('p-canvas');
  if (canvas) canvas.sidebarStartOpen = true;
}
loadProducts();
