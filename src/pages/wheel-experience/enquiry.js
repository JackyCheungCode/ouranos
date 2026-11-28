import '../wheel-catalogue-shared.css';

const form = document.querySelector('#wheel-enquiry-form');
const status = document.querySelector('#enquiry-status');
const params = new URLSearchParams(location.search);
const field = (name) => form.querySelector('[name="' + name + '"]');
const construction = field('construction');
const quantityField = field('quantity');

if (params.has('type')) construction.value = params.get('type') === 'cast' ? 'Cast' : 'Forged';
if (params.has('id')) field('product_id').value = params.get('id');
if (params.has('model')) field('product_model').value = params.get('model');

const stock = Number(params.get('stock') || 0);
const minQuantity = () => construction.value === 'Forged' ? 4 : (params.get('type') === 'cast' && stock <= 0 ? 100 : 1);
const syncMinimum = () => {
  const minimum = minQuantity();
  quantityField.min = String(minimum);
  quantityField.value = String(Math.max(Number(quantityField.value || minimum), minimum));
  quantityField.setAttribute('description', construction.value === 'Forged'
    ? 'Bespoke forged programmes start from four wheels.'
    : (minimum === 100 ? 'Out-of-stock cast production starts from 100 wheels.' : 'In-stock cast references may be requested in smaller quantities.'));
};
syncMinimum();
construction.addEventListener('change', syncMinimum);

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const selectedConstruction = String(data.get('construction') || '');
  const quantity = Number(data.get('quantity'));
  const minimum = minQuantity();
  const requiredFields = ['product_model', 'product_id', 'customer_name'];
  const missing = requiredFields.filter((name) => !String(data.get(name) || '').trim());
  if (!selectedConstruction || missing.length || !Number.isFinite(quantity) || quantity < minimum) {
    status.textContent = quantity < minimum
      ? (selectedConstruction === 'Forged' ? 'Forged wheel enquiries require a minimum of four wheels.' : 'This out-of-stock cast production enquiry requires a minimum of 100 wheels.')
      : 'Complete the required product and contact fields before submitting.';
    return;
  }
  const email = String(data.get('customer_email') || '').trim();
  const phone = String(data.get('customer_phone') || '').trim();
  if (!email && !phone) {
    status.textContent = 'Provide an email address or WhatsApp / phone number so our team can reach you.';
    return;
  }
  const payload = {
    product: { id: String(data.get('product_id')), model: String(data.get('product_model')), construction: selectedConstruction },
    quantity, customer_name: String(data.get('customer_name')), customer_email: email,
    customer_phone: phone, customer_company: String(data.get('customer_company')), customer_type: String(data.get('customer_type')),
    vehicle_make: String(data.get('vehicle_make')), vehicle_model: String(data.get('vehicle_model')), vehicle_year: String(data.get('vehicle_year')),
    front_diameter: '', front_width: '', front_offset: '', front_pcd: String(data.get('pcd_cb')), front_cb: '',
    rear_diameter: '', rear_width: '', rear_offset: '', rear_pcd: String(data.get('pcd_cb')), rear_cb: '',
    finish: '', colour: '', finish_details: [data.get('front_spec'), data.get('rear_spec'), data.get('finish_details')].filter(Boolean).join(' | '),
    notes: String(data.get('notes')) + '\nRequested dimensions: ' + String(data.get('front_spec')) + ' / ' + String(data.get('rear_spec')),
  };
  status.textContent = 'Submitting your enquiry…';
  const submit = document.querySelector('#submit-enquiry');
  submit.setAttribute('loading', 'true');
  try {
    const response = await fetch('/api/wheel-inquiries', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.message || result.error || 'Unable to submit this enquiry.');
    status.textContent = 'Enquiry received. Reference: ' + result.reference + '. Our team will review your requirements.';
    form.reset();
    if (params.has('type')) construction.value = params.get('type') === 'cast' ? 'Cast' : 'Forged';
    if (params.has('id')) field('product_id').value = params.get('id');
    if (params.has('model')) field('product_model').value = params.get('model');
    syncMinimum();
  } catch (error) {
    status.textContent = error.message || 'Submission failed. Please contact OURANOS directly.';
  } finally {
    submit.removeAttribute('loading');
  }
});
document.documentElement.dataset.wheelEnquiryReady = 'true';