import './style.css';

const wheelArt = {
  split: { count: 10, inner: 74, outer: 142, split: true, mesh: false },
  multi: { count: 20, inner: 70, outer: 144, split: false, mesh: false },
  five: { count: 5, inner: 76, outer: 145, split: false, mesh: false },
  mesh: { count: 15, inner: 68, outer: 143, split: true, mesh: true },
};

function wheelSvg(kind) {
  const config = wheelArt[kind];
  if (!config) return '';
  const spokes = Array.from({ length: config.count }, (_, index) => {
    const angle = (360 / config.count) * index;
    const second = config.split
      ? '<path d="M 0 -' + (config.inner + 5) + ' L -10 -' + (config.outer - 8) + ' L -3 -' + config.outer + ' L 7 -' + (config.inner + 8) + ' Z" fill="url(#spoke)" stroke="#555" stroke-width="1"/><path d="M 4 -' + (config.inner + 7) + ' L 12 -' + (config.outer - 9) + ' L 18 -' + (config.outer - 16) + ' L 10 -' + (config.inner + 3) + ' Z" fill="#737778" stroke="#555" stroke-width="1"/>'
      : '<path d="M -8 -' + (config.inner + 2) + ' L -5 -' + config.outer + ' L 7 -' + config.outer + ' L 8 -' + (config.inner + 2) + ' Z" fill="url(#spoke)" stroke="#555" stroke-width="1"/>';
    return '<g transform="rotate(' + angle + ')">' + second + (config.mesh ? '<path d="M -5 -' + (config.inner + 10) + ' L 12 -' + (config.outer - 12) + '" stroke="#d4d6d5" stroke-width="3"/>' : '') + '</g>';
  }).join('');
  return '<svg viewBox="0 0 320 320" role="img" aria-label="' + kind + ' original wheel design study"><defs><linearGradient id="spoke" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#f3f4f2"/><stop offset=".38" stop-color="#aeb2b1"/><stop offset=".72" stop-color="#666b6b"/><stop offset="1" stop-color="#d8dad8"/></linearGradient><radialGradient id="barrel"><stop offset="0" stop-color="#e6e8e6"/><stop offset=".72" stop-color="#777c7c"/><stop offset="1" stop-color="#282b2c"/></radialGradient></defs><circle cx="160" cy="160" r="151" fill="#222627"/><circle cx="160" cy="160" r="143" fill="url(#barrel)" stroke="#444" stroke-width="5"/><circle cx="160" cy="160" r="129" fill="#353a3b" stroke="#c4c8c6" stroke-width="3"/><g transform="translate(160 160)">' + spokes + '</g><circle cx="160" cy="160" r="79" fill="#333839" stroke="#b9bdbc" stroke-width="4"/><circle cx="160" cy="160" r="55" fill="url(#barrel)" stroke="#424748" stroke-width="5"/><circle cx="160" cy="160" r="26" fill="#292e2f" stroke="#c4c8c6" stroke-width="3"/><circle cx="160" cy="160" r="8" fill="#aeb2b1"/>' + Array.from({length:5},(_,i)=>'<circle cx="' + (160+38*Math.cos(i*Math.PI*2/5)) + '" cy="' + (160+38*Math.sin(i*Math.PI*2/5)) + '" r="3.4" fill="#25292a" stroke="#c6c9c7" stroke-width="1"/>').join('') + '</svg>';
}

document.querySelectorAll('[data-wheel-art]').forEach((element) => {
  element.insertAdjacentHTML('afterbegin', wheelSvg(element.dataset.wheelArt));
});

// The catalogue section intentionally renders only OURANOS records explicitly linked
// to this vehicle. No third-party brand catalogue or inferred fitment is shown.
async function loadVehicleProducts() {
  const target = document.querySelector('#m3-product-results');
  const count = document.querySelector('#m3-product-count');
  if (!target) return;
  try {
    const response = await fetch('/api/products?type=forged&limit=100', { headers: { accept: 'application/json' }, cache: 'no-store' });
    if (!response.ok) return;
    const data = await response.json();
    const products = Array.isArray(data.products) ? data.products : [];
    const matches = products.filter((product) => {
      const fitments = product.vehicle_fitments || product.fitments || product.compatible_vehicles || [];
      return Array.isArray(fitments) && fitments.some((fitment) => {
        const value = typeof fitment === 'string' ? fitment : [fitment.make, fitment.model, fitment.generation, fitment.vehicle].filter(Boolean).join(' ');
        return /BMW/i.test(value) && /M3/i.test(value) && /G80/i.test(value);
      });
    });
    if (!matches.length) return;
    count.textContent = matches.length + (matches.length === 1 ? ' MATCHED PRODUCT' : ' MATCHED PRODUCTS');
    target.innerHTML = '<div class="m3-product-grid">' + matches.map((product) => {
      const title = String(product.model || product.name || product.sku || 'OURANOS Wheel');
      const image = String(product.image_url || product.image || '/images/wheel-placeholder.svg');
      const summary = String(product.summary || product.description || 'OURANOS wheel product');
      const id = encodeURIComponent(String(product.id || product.slug || ''));
      return '<article class="m3-product-card"><div class="m3-product-card__image"><img src="' + image.replace(/["<>]/g, '') + '" alt="' + title.replace(/["<>]/g, '') + '" loading="lazy"></div><div class="m3-product-card__body"><span>OURANOS / FORGED</span><h3>' + title.replace(/[<>]/g, '') + '</h3><p>' + summary.replace(/[<>]/g, '') + '</p><p-button href="/wheel-product/?type=forged&id=' + id + '" variant="primary">Discover</p-button></div></article>';
    }).join('') + '</div>';
  } catch {
    // Keep the explicit empty state if the product API or fitment metadata is unavailable.
  }
}
loadVehicleProducts();
