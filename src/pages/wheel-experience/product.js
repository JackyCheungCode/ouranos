import '../wheel-catalogue-shared.css';
import { forgedReferenceProducts } from '../forged-wheel-collection/products.js';
import { castProducts } from '../cast-wheel-collection/demo-products.js';

const params = new URLSearchParams(location.search);
const requestedType = params.get('type') === 'cast' ? 'cast' : 'forged';
const id = params.get('id') || '';
const $ = (selector) => document.querySelector(selector);
const safe = (value) => String(value ?? '');
const escapeHtml = (value) => safe(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

function setImage(src, alt) {
  const image = $('#product-image');
  image.src = src || '/images/wheel-placeholder.svg';
  image.alt = alt || 'OURANOS wheel product';
  image.addEventListener('error', () => { image.src = '/images/wheel-placeholder.svg'; }, { once: true });
}
function renderSpecs(specs) {
  $('#product-specs').innerHTML = specs.map(([label, value]) =>
    '<div class="spec-cell"><span>' + escapeHtml(label) + '</span><strong>' + escapeHtml(value || '—') + '</strong></div>'
  ).join('');
}
function renderReferenceProduct() {
  const type = requestedType;
  const product = type === 'cast' ? castProducts.find((item) => item.id === id) : forgedReferenceProducts.find((item) => item.id === id);
  if (!product) {
    $('#product-kicker').textContent = 'OURANOS / PRODUCT REFERENCE';
    $('#product-title').textContent = 'Product reference unavailable';
    $('#product-description').textContent = 'The selected product reference could not be found. Return to the collection to choose another wheel.';
    $('#product-image').hidden = true;
    $('#product-specs').innerHTML = '<p>Choose a product from the forged or cast collection.</p>';
    return;
  }
  const model = type === 'cast' ? product.part : product.model;
  $('#product-kicker').textContent = 'OURANOS / ' + (type === 'cast' ? 'CAST' : 'FORGED') + ' WHEEL';
  $('#product-title').textContent = model;
  $('#product-description').textContent = type === 'cast' ? product.family + ' · ' + product.finish : product.description;
  setImage(product.image, 'Wheel reference ' + model);
  $('#product-construction-copy').textContent = type === 'cast'
    ? 'Single-piece cast reference. Confirm the released specification and stock position before placing an order.'
    : 'Forged reference design. The spoke architecture remains model-specific; dimensions and finishing are configured against the vehicle application.';
  const specs = type === 'cast'
    ? [['Construction','Cast'],['Model',product.model],['Diameter',product.diameter + ' inch'],['Finish',product.finish],...product.preview,['Indicative stock',String(product.stock) + ' pcs']]
    : [['Construction','Forged'],['Model',product.model],['Architecture',product.construction],['Design',product.design],['Configuration','Bespoke specification'],['MOQ','4 wheels']];
  renderSpecs(specs);
  const enquiry = '/wheel-enquiry/?type='+type+'&id='+encodeURIComponent(product.id)+'&model='+encodeURIComponent(model)+'&stock='+encodeURIComponent(product.stock || 0);
  $('#product-enquire').href = enquiry;
  $('#product-enquire-bottom').href = enquiry;
  $('#product-fitment').href = '/fitment-guide/?product='+encodeURIComponent(product.id);
}
async function renderPublishedProduct() {
  if (!id) return false;
  try {
    const response = await fetch('/api/products/' + encodeURIComponent(id), { cache: 'no-store' });
    if (!response.ok) return false;
    const data = await response.json();
    const product = data.product;
    const specs = Array.isArray(data.specs) ? data.specs : [];
    const media = Array.isArray(data.media) ? data.media : [];
    const type = product.product_type;
    const model = product.model || product.product_name;
    const first = specs[0] || {};
    $('#product-kicker').textContent = 'OURANOS / ' + String(type).toUpperCase() + ' WHEEL';
    $('#product-title').textContent = model;
    $('#product-description').textContent = product.summary || product.description || 'Product specifications and configuration details.';
    setImage(product.image_url || media[0]?.url, 'OURANOS ' + model + ' wheel');
    $('#product-construction-copy').textContent = type === 'forged'
      ? 'The spoke architecture is model-specific. Dimensions, fitment references and finishing options are configured against the vehicle application.'
      : 'A single-piece cast wheel programme. Stock quantity and minimum order requirements are shown against the published product record.';
    const details = [
      ['Product line', type === 'forged' ? 'Forged' : 'Cast'],
      ['Model', model],
      ['Design', product.design],
      ['Construction', product.construction],
      ['Material', product.material],
      ['Manufacturing', product.manufacturing_method],
      ['Minimum order', String(product.minimum_order_qty || (type === 'cast' ? 100 : 4)) + ' wheels'],
      ['Availability', product.stock_status === 'in_stock' ? 'In stock · ' + String(product.stock_quantity || 0) + ' pcs' : product.stock_status === 'made_to_order' ? 'Made to order' : 'Out of stock'],
      ['Finish', product.finish],
    ].filter(([, value]) => value);
    const specRows = specs.flatMap((spec, index) => {
      const prefix = specs.length > 1 ? 'Specification ' + (index + 1) + ' · ' : '';
      const pcd = spec.pcd_holes && spec.pcd_mm ? String(spec.pcd_holes) + ' × ' + String(spec.pcd_mm) : '';
      return [
        [prefix + 'SKU', spec.sku],
        [prefix + 'Diameter', spec.diameter_in ? String(spec.diameter_in) + '″' : ''],
        [prefix + 'Width', spec.width_in ? String(spec.width_in) + 'J' : ''],
        [prefix + 'PCD', pcd],
        [prefix + 'Offset', spec.offset_mm === null || spec.offset_mm === undefined ? '' : 'ET' + String(spec.offset_mm)],
        [prefix + 'Centre bore', spec.center_bore_mm ? String(spec.center_bore_mm) + ' mm' : ''],
        [prefix + 'Load rating', spec.load_rating_kg ? String(spec.load_rating_kg) + ' kg' : ''],
        [prefix + 'Axle position', spec.axle_position],
        [prefix + 'Finish code', spec.finish_code],
      ].filter(([, value]) => value !== '' && value !== null && value !== undefined);
    });
    renderSpecs([...details, ...specRows]);
    const enquiry = '/wheel-enquiry/?type='+type+'&id='+encodeURIComponent(product.id)+'&model='+encodeURIComponent(model)+'&stock='+encodeURIComponent(product.stock_quantity || 0);
    $('#product-enquire').href = enquiry;
    $('#product-enquire-bottom').href = enquiry;
    $('#product-fitment').href = '/fitment-guide/?product='+encodeURIComponent(product.id);
    return true;
  } catch {
    return false;
  }
}
renderPublishedProduct().then((loaded) => {
  if (!loaded) renderReferenceProduct();
  document.documentElement.dataset.wheelProductReady = 'true';
});
