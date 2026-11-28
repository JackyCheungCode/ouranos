import '../wheel-catalogue-shared.css';

const form = document.querySelector('#wheel-enquiry-form');
const status = document.querySelector('#enquiry-status');
const params = new URLSearchParams(location.search);
const field = (name) => form.querySelector('[name="' + name + '"]');
const value = (name) => String(field(name)?.value ?? '').trim();
const setValue = (name, next) => {
  const element = field(name);
  if (element) element.value = String(next ?? '');
};

const pdsFields = ['p-input-text', 'p-input-number', 'p-input-email', 'p-input-tel', 'p-select', 'p-textarea'];
await Promise.all(pdsFields.map((tag) => customElements.whenDefined(tag)));

const construction = field('construction');
const quantityField = field('quantity');

if (params.has('type')) setValue('construction', params.get('type') === 'cast' ? 'Cast' : 'Forged');
if (params.has('id')) setValue('product_id', params.get('id'));
if (params.has('model')) setValue('product_model', params.get('model'));

const stock = Number(params.get('stock') || 0);
const minQuantity = () => value('construction') === 'Forged' ? 4 : (params.get('type') === 'cast' && stock <= 0 ? 100 : 1);
const syncMinimum = () => {
  const minimum = minQuantity();
  quantityField.min = String(minimum);
  quantityField.value = String(Math.max(Number(quantityField.value || minimum), minimum));
  quantityField.setAttribute('description', value('construction') === 'Forged'
    ? 'Bespoke forged programmes start from four wheels.'
    : (minimum === 100 ? 'Out-of-stock cast production starts from 100 wheels.' : 'In-stock cast references may be requested in smaller quantities.'));
};
syncMinimum();
construction.addEventListener('change', syncMinimum);

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const selectedConstruction = value('construction');
  const quantity = Number(value('quantity'));
  const minimum = minQuantity();
  const requiredFields = ['product_model', 'product_id', 'customer_name'];
  const missing = requiredFields.filter((name) => !value(name));
  if (!selectedConstruction || missing.length || !Number.isFinite(quantity) || quantity < minimum) {
    status.textContent = quantity < minimum
      ? (selectedConstruction === 'Forged' ? 'Forged wheel enquiries require a minimum of four wheels.' : 'This out-of-stock cast production enquiry requires a minimum of 100 wheels.')
      : 'Complete the required product and contact fields before submitting.';
    return;
  }
  const email = value('customer_email');
  const phone = value('customer_phone');
  if (!email && !phone) {
    status.textContent = 'Provide an email address or WhatsApp / phone number so our team can reach you.';
    return;
  }
  const payload = {
    product: { id: value('product_id'), model: value('product_model'), construction: selectedConstruction },
    quantity, customer_name: value('customer_name'), customer_email: email,
    customer_phone: phone, customer_company: value('customer_company'), customer_type: value('customer_type'),
    vehicle_make: value('vehicle_make'), vehicle_model: value('vehicle_model'), vehicle_year: value('vehicle_year'),
    front_diameter: '', front_width: '', front_offset: '', front_pcd: value('pcd_cb'), front_cb: '',
    rear_diameter: '', rear_width: '', rear_offset: '', rear_pcd: value('pcd_cb'), rear_cb: '',
    finish: '', colour: '', finish_details: [value('front_spec'), value('rear_spec'), value('finish_details')].filter(Boolean).join(' | '),
    notes: value('notes') + '\\nRequested dimensions: ' + value('front_spec') + ' / ' + value('rear_spec'),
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
    if (params.has('type')) setValue('construction', params.get('type') === 'cast' ? 'Cast' : 'Forged');
    if (params.has('id')) setValue('product_id', params.get('id'));
    if (params.has('model')) setValue('product_model', params.get('model'));
    syncMinimum();
  } catch (error) {
    status.textContent = error.message || 'Submission failed. Please contact OURANOS directly.';
  } finally {
    submit.removeAttribute('loading');
  }
});
document.documentElement.dataset.wheelEnquiryReady = 'true';
