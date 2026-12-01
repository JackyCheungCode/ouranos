import './style.css';
import { getActiveVehicle } from '../../features/vehicle-fitment/vehicle-context.js';
import { parseTireSize, calculateTireDimensions, compareTireSizes, calculateWheelPositionChange, calculateTyreSectionPositionChange, evaluateRimWidth } from '../../features/wheel-tire-fitment/calculations';

const $ = (selector) => document.querySelector(selector);
const state = { market: 'usdm', makes: [], models: [], years: [], modifications: [], configs: [], activeConfig: null, unit: 'metric', vehicle: null, isSyncingQuick: false };
const list = (value) => Array.isArray(value) ? value : Array.isArray(value?.data) ? value.data : Array.isArray(value?.results) ? value.results : [];
const label = (item) => typeof item === 'string' ? item : item?.name || item?.title || item?.label || item?.slug || item?.code || '';
const slug = (item) => typeof item === 'string' ? item.toLowerCase().replace(/\s+/g, '-') : item?.slug || item?.id || item?.code || label(item).toLowerCase().replace(/\s+/g, '-');
const controlValue = (element) => { const raw = element?.value ?? element?.getAttribute?.('value') ?? ''; return raw === '' || raw == null ? null : Number.isFinite(Number(raw)) ? Number(raw) : String(raw); };
const setValue = (id, next) => { const element = $('#' + id); if (!element || next == null || next === '') return; element.value = String(next); element.setAttribute('value', String(next)); };
const number = (id) => { const raw = controlValue($('#' + id)); return typeof raw === 'number' && Number.isFinite(raw) ? raw : null; };
const text = (id) => String(controlValue($('#' + id)) ?? '');
const setStatus = (message, stateName = '') => { const element = $('#wt-vehicle-status'); element.textContent = message; element.dataset.state = stateName; };
const api = async (path, params = {}) => {
  const query = new URLSearchParams({ region: state.market, ...params });
  const response = await fetch('/api/wheel-size/' + path + '?' + query.toString(), { headers: { accept: 'application/json' } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || data.error || 'Vehicle data is temporarily unavailable.');
  return data;
};
async function setOptions(id, items, placeholder) {
  const element = $('#' + id);
  await Promise.all(['p-select', 'p-select-option'].map((tag) => customElements.whenDefined(tag)));
  const fragment = document.createDocumentFragment();
  const empty = document.createElement('p-select-option'); empty.value = ''; empty.textContent = placeholder; fragment.append(empty);
  items.forEach((item) => { const option = document.createElement('p-select-option'); option.value = String(item.slug ?? slug(item)); option.textContent = label(item); fragment.append(option); });
  element.replaceChildren(fragment); element.value = ''; element.setAttribute('value', ''); element.disabled = true;
}
function enable(id, enabled) { const element = $('#' + id); element.disabled = !enabled; if (enabled) element.removeAttribute('disabled'); else element.setAttribute('disabled', ''); }
function parseRim(source = {}) {
  const nested = source.rim && typeof source.rim === 'object' ? source.rim : {};
  const raw = String(typeof source.rim === 'string' ? source.rim : source.size || source.title || source.oem_rim || '');
  const match = raw.match(/([\d.]+)\s*J?\s*[x×]\s*([\d.]+)(?:\s*ET\s*(-?[\d.]+))?/i);
  const get = (...values) => values.find((item) => item !== undefined && item !== null && item !== '') ?? null;
  return { width: Number(get(source.rim_width, source.width, nested.width, match?.[1])) || null, diameter: Number(get(source.rim_diameter, source.diameter, nested.diameter, match?.[2])) || null, offset: Number(get(source.rim_offset, source.offset, source.et, nested.offset, match?.[3])) || null, tire: String(get(source.tire_full, source.tire, source.tyre, nested.tire_full, '') || '') };
}
function parseFactoryConfigs(records) {
  return records.flatMap((record) => {
    const wheels = record.wheels || record.fitments || record.rims || [];
    const entries = Array.isArray(wheels) && wheels.length ? wheels : [record];
    return entries.map((entry, index) => {
      const front = parseRim(entry.front || entry.front_wheel || entry.frontWheel || entry);
      const rearSource = entry.rear || entry.rear_wheel || entry.rearWheel || record.rear || record.rear_wheel;
      const rear = rearSource ? parseRim(rearSource) : { ...front };
      const isFactory = entry.is_stock === true || record.is_stock === true || entry.is_oe === true || record.is_oe === true || /\b(oem|factory|stock|original)\b/i.test(String(entry.type || entry.fitment_type || record.type || ''));
      return { front, rear, isFactory, label: (isFactory ? 'FACTORY' : 'ALTERNATIVE') + ' / CONFIGURATION ' + String(index + 1).padStart(2, '0') };
    }).filter((config) => config.front.tire || config.rear.tire || config.front.diameter || config.rear.diameter);
  }).sort((a, b) => Number(b.isFactory) - Number(a.isFactory));
}
function applyTyre(idPrefix, raw) {
  const size = parseTireSize(raw);
  if (!size) return false;
  setValue(idPrefix.slice(0, -1) + '-size', String(raw || '').trim());
  setValue(idPrefix + 'width', size.width); setValue(idPrefix + 'aspect', size.aspect); setValue(idPrefix + 'rim', size.rim);
  return true;
}
function applyConfig(config) {
  if (!config) return;
  state.activeConfig = config;
  for (const axle of ['front', 'rear']) {
    const spec = config[axle], oem = 'wt-' + axle + '-oem-', next = 'wt-' + axle + '-new-';
    const hasTyre = applyTyre(oem, spec.tire);
    if (hasTyre) { setValue(next + 'width', number(oem + 'width')); setValue(next + 'aspect', number(oem + 'aspect')); setValue(next + 'rim', number(oem + 'rim')); }
    if (spec.width) { setValue(oem + 'wheel-width', spec.width); setValue(next + 'wheel-width', spec.width); }
    if (spec.offset != null) { setValue(oem + 'et', spec.offset); setValue(next + 'et', spec.offset); }
    if (spec.diameter && !hasTyre) { setValue(oem + 'rim', spec.diameter); setValue(next + 'rim', spec.diameter); }
  }
  recalculate();
}
function showMessage(message, stateName = 'info') { const element = $('#wt-vehicle-message'); element.setAttribute('state', stateName); element.setAttribute('description', message); }
async function loadMakes() {
  setStatus('LOADING MANUFACTURERS', 'pending'); enable('wt-make', false);
  try { state.makes = list(await api('makes')); await setOptions('wt-make', state.makes, 'Select manufacturer'); enable('wt-make', true); setStatus('SELECT A MANUFACTURER', 'success'); }
  catch (error) { setStatus('VEHICLE DATA UNAVAILABLE', 'error'); showMessage(error.message, 'error'); }
}
async function loadModels() {
  const make = text('wt-make');
  for (const id of ['wt-model', 'wt-year', 'wt-modification']) await setOptions(id, [], 'Select an option');
  state.configs = []; if (!make) return;
  try { state.models = list(await api('models', { make })); await setOptions('wt-model', state.models, 'Select model'); enable('wt-model', true); setStatus('SELECT A MODEL', 'success'); }
  catch (error) { setStatus(error.message, 'error'); }
}
async function loadYears() {
  const make = text('wt-make'), model = text('wt-model');
  for (const id of ['wt-year', 'wt-modification']) await setOptions(id, [], 'Select an option');
  if (!make || !model) return;
  try { state.years = list(await api('years', { make, model })); await setOptions('wt-year', state.years, 'Select model year'); enable('wt-year', true); setStatus('SELECT A MODEL YEAR', 'success'); }
  catch (error) { setStatus(error.message, 'error'); }
}
async function loadModifications() {
  const make = text('wt-make'), model = text('wt-model'), year = text('wt-year');
  await setOptions('wt-modification', [], 'Select exact modification'); if (!make || !model || !year) return;
  try { state.modifications = list(await api('modifications', { make, model, year })); await setOptions('wt-modification', state.modifications, 'Select exact modification'); enable('wt-modification', true); setStatus('SELECT EXACT MODIFICATION', 'success'); }
  catch (error) { setStatus(error.message, 'error'); }
}
async function loadVehicle() {
  const make = text('wt-make'), model = text('wt-model'), year = text('wt-year'), modification = text('wt-modification');
  if (!make || !model || !year || !modification) return;
  setStatus('RETRIEVING FACTORY TYRE & WHEEL DATA', 'pending');
  try {
    const records = list(await api('search/by_model', { make, model, year, modification }));
    state.configs = parseFactoryConfigs(records);
    if (!state.configs.length) { showMessage('No factory tyre / wheel configuration was returned for this exact derivative. Enter OEM dimensions manually; no vehicle compatibility conclusion can be made.', 'warning'); setStatus('NO FACTORY CONFIGURATION FOUND', 'warning'); return; }
    const options = state.configs.map((config, index) => ({ name: config.label, slug: String(index) }));
    await setOptions('wt-oem-configuration', options, 'Select a factory configuration'); enable('wt-oem-configuration', true); setValue('wt-oem-configuration', '0');
    const makeName = label(state.makes.find((item) => String(slug(item)) === make) || make);
    const modelName = label(state.models.find((item) => String(slug(item)) === model) || model);
    const yearName = label(state.years.find((item) => String(slug(item)) === year) || year);
    const modificationName = label(state.modifications.find((item) => String(slug(item)) === modification) || modification);
    state.vehicle = { market: state.market, make, model, year, modification, title: [yearName, makeName, modelName, modificationName].join(' ') };
    $('#wt-vehicle-status').textContent = state.vehicle.title;
    applyConfig(state.configs[0]);
    const tyreData = state.configs[0].front.tire || state.configs[0].rear.tire;
    showMessage(tyreData ? 'Factory wheel and tyre data loaded. Review the exact configuration before changing dimensions.' : 'Factory wheel data loaded, but no OEM tyre sizes were supplied. Enter the original tyre dimensions manually.', tyreData ? 'success' : 'warning');
    setStatus('FACTORY REFERENCE LOADED', 'success');
  } catch (error) { setStatus('FACTORY DATA UNAVAILABLE', 'error'); showMessage(error.message || 'Factory data could not be retrieved for this vehicle.', 'error'); }
}
function useGarageVehicle() {
  const vehicle = getActiveVehicle(); if (!vehicle) return;
  (async () => {
    state.market = vehicle.market || 'usdm'; setValue('wt-market', state.market); await loadMakes();
    setValue('wt-make', vehicle.make); await loadModels(); setValue('wt-model', vehicle.model); await loadYears();
    setValue('wt-year', vehicle.year); await loadModifications(); setValue('wt-modification', vehicle.modification); await loadVehicle();
  })().catch((error) => showMessage(error.message, 'error'));
}
function axleData(axle) {
  const prefix = 'wt-' + axle + '-';
  const oldInput = { width: number(prefix + 'oem-width'), aspect: number(prefix + 'oem-aspect'), rim: number(prefix + 'oem-rim') };
  const newInput = { width: number(prefix + 'new-width'), aspect: number(prefix + 'new-aspect'), rim: number(prefix + 'new-rim') };
  if (Object.values(oldInput).some((item) => item == null) || Object.values(newInput).some((item) => item == null)) return null;
  try {
    const oem = calculateTireDimensions(oldInput), replacement = calculateTireDimensions(newInput);
    const comparison = compareTireSizes(oem, replacement, number('wt-indicated-speed') || 100);
    const wheel = calculateWheelPositionChange(number(prefix + 'oem-wheel-width') ?? 0, number(prefix + 'new-wheel-width') ?? 0, number(prefix + 'oem-et') ?? 0, number(prefix + 'new-et') ?? 0);
    const tyrePosition = calculateTyreSectionPositionChange(oem.width, replacement.width, wheel.etDelta);
    const compatibility = evaluateRimWidth(number(prefix + 'new-wheel-width') ?? Number.NaN, number(prefix + 'min-rim'), number(prefix + 'max-rim'));
    return { oem, replacement, comparison, wheel, tyrePosition, compatibility, measuredInner: number(prefix + 'inner-clearance'), measuredOuter: number(prefix + 'outer-clearance') };
  } catch { return null; }
}
const format = (n, digits = 1) => Number.isFinite(n) ? n.toFixed(digits) : '—';
const signed = (n, digits = 1) => (n > 0 ? '+' : '') + format(n, digits);
const displayLength = (mm) => state.unit === 'metric' ? signed(mm) + ' mm' : signed(mm / 25.4) + ' in';
function renderDiagram(axle, data) {
  const host = $('#wt-' + axle + '-diagram');
  if (!data) { host.textContent = 'Enter valid dimensions to display a proportional comparison.'; return; }
  const scale = 196 / Math.max(data.oem.diameter, data.replacement.diameter);
  const oldRadius = data.oem.diameter * scale / 2, newRadius = data.replacement.diameter * scale / 2;
  const oldRim = data.oem.rim * 25.4 * scale / 2, newRim = data.replacement.rim * 25.4 * scale / 2;
  host.innerHTML = '<svg viewBox="0 0 620 270" role="img" aria-label="Proportional tyre diameter comparison. OEM diameter ' + format(data.oem.diameter) + ' millimetres; replacement diameter ' + format(data.replacement.diameter) + ' millimetres."><line x1="310" y1="18" x2="310" y2="248" class="wt-svg-axis"/><circle cx="310" cy="132" r="' + oldRadius + '" class="wt-svg-oem"/><circle cx="310" cy="132" r="' + newRadius + '" class="wt-svg-new"/><circle cx="310" cy="132" r="' + oldRim + '" class="wt-svg-oem-rim"/><circle cx="310" cy="132" r="' + newRim + '" class="wt-svg-new-rim"/><path d="M310 ' + (132 - oldRadius) + ' L430 34" class="wt-svg-guide"/><path d="M310 ' + (132 - newRadius) + ' L430 66" class="wt-svg-guide wt-svg-guide--new"/><text x="442" y="37" class="wt-svg-label">OEM ' + format(data.oem.diameter) + ' mm</text><text x="442" y="69" class="wt-svg-label">NEW ' + format(data.replacement.diameter) + ' mm</text><text x="310" y="258" text-anchor="middle" class="wt-svg-caption">SAME CENTRE / TRUE DIAMETER SCALE</text></svg><div class="wt-legend"><span><i class="wt-legend__oem"></i> OEM tyre</span><span><i class="wt-legend__new"></i> Replacement tyre</span></div>';
}
function renderAxle(axle, data) {
  const results = $('#wt-' + axle + '-results'), stateLabel = $('#wt-' + axle + '-state'), compatibility = $('#wt-' + axle + '-compatibility');
  if (!data) { results.textContent = 'Enter valid OEM and replacement dimensions to calculate the comparison.'; stateLabel.textContent = 'Check dimensions'; compatibility.textContent = 'Tyre / wheel compatibility: not assessed — enter valid dimensions and manufacturer rim-width limits.'; compatibility.dataset.state = 'pending'; renderDiagram(axle, null); return; }
  const c = data.comparison;
  const metrics = [
    ['DIAMETER CHANGE', signed(c.diameterDelta) + ' mm', signed(c.diameterDeltaPercent, 2) + '%'],
    ['SIDEWALL CHANGE', signed(c.sidewallDelta) + ' mm', 'Nominal sidewall height'],
    ['CIRCUMFERENCE', signed(c.circumferenceDelta) + ' mm', 'Theoretical rolling circumference'],
    ['SPEED AT ' + (number('wt-indicated-speed') || 100) + ' KM/H', format(c.actualSpeed) + ' km/h', 'Theoretical actual speed'],
    ['SPEED DIFFERENCE', signed(c.actualSpeed - (number('wt-indicated-speed') || 100)) + ' km/h', 'Actual minus indicated'],
    ['REVOLUTIONS / KM', format(data.replacement.revolutionsPerKm, 0), 'Theoretical unloaded revolutions'],
    ['GROUND CLEARANCE', signed(c.groundClearanceDelta) + ' mm', 'Geometric radius change'],
    ['TYRE OUTER POSITION', displayLength(data.tyrePosition.outerChange), 'Nominal section-width estimate'],
    ['WHEEL OUTER POSITION', displayLength(data.wheel.outerChange), 'Rim edge geometry'],
    ['WHEEL INNER CLEARANCE', displayLength(data.wheel.innerClearanceChange), 'Positive = more inner space'],
  ];
  results.innerHTML = metrics.map((item) => '<div class="wt-metric"><span>' + item[0] + '</span><strong>' + item[1] + '</strong><small>' + item[2] + '</small></div>').join('');
  stateLabel.textContent = 'Calculated';
  const labels = { 'within-range': 'WITHIN ENTERED MANUFACTURER RANGE', 'outside-range': 'OUTSIDE ENTERED MANUFACTURER RANGE', 'not-assessed': 'NOT ASSESSED — MANUFACTURER DATA REQUIRED' };
  compatibility.textContent = 'Tyre / wheel compatibility: ' + labels[data.compatibility] + '.';
  compatibility.dataset.state = data.compatibility === 'within-range' ? 'success' : data.compatibility === 'outside-range' ? 'error' : 'pending';
  const measured = [];
  if (data.measuredInner != null) measured.push('Estimated new inner clearance: ' + format(data.measuredInner + data.tyrePosition.innerClearanceChange) + ' mm');
  if (data.measuredOuter != null) measured.push('Estimated new outer clearance: ' + format(data.measuredOuter - data.tyrePosition.outerChange) + ' mm');
  if (measured.length) compatibility.textContent += ' ' + measured.join(' · ') + '.';
  renderDiagram(axle, data);
}
function syncQuickSize(axle, side) {
  const prefix = 'wt-' + axle + '-' + side + '-';
  const width = number(prefix + 'width'), aspect = number(prefix + 'aspect'), rim = number(prefix + 'rim');
  if (width != null && aspect != null && rim != null) {
    const nextSize = width + '/' + aspect + 'R' + rim;
    if (String(controlValue($('#' + prefix + 'size')) ?? '') !== nextSize) {
      state.isSyncingQuick = true;
      try { setValue(prefix + 'size', nextSize); } finally { state.isSyncingQuick = false; }
    }
  }
}
function recalculate() {
  for (const axle of ['front', 'rear']) for (const side of ['oem', 'new']) syncQuickSize(axle, side);
  renderAxle('front', axleData('front')); renderAxle('rear', axleData('rear'));
}
function reportText() {
  const lines = ['OURANOS — WHEEL & TIRE FITMENT COMPARISON', state.vehicle?.title || 'Manual comparison', ''];
  for (const axle of ['front', 'rear']) {
    const data = axleData(axle); if (!data) continue;
    lines.push(axle.toUpperCase() + ' AXLE', 'OEM: ' + data.oem.width + '/' + data.oem.aspect + ' R' + data.oem.rim, 'NEW: ' + data.replacement.width + '/' + data.replacement.aspect + ' R' + data.replacement.rim, 'OEM diameter: ' + format(data.oem.diameter) + ' mm', 'New diameter: ' + format(data.replacement.diameter) + ' mm', 'Diameter change: ' + signed(data.comparison.diameterDelta) + ' mm (' + signed(data.comparison.diameterDeltaPercent, 2) + '%)', 'Theoretical speed at reference: ' + format(data.comparison.actualSpeed) + ' km/h', 'Speed difference: ' + signed(data.comparison.actualSpeed - (number('wt-indicated-speed') || 100)) + ' km/h', 'Replacement revolutions / km: ' + format(data.replacement.revolutionsPerKm, 0), 'Tyre / wheel range: ' + data.compatibility, '');
  }
  lines.push('Geometric estimates only. Confirm manufacturer limits and physical vehicle clearance before installation.');
  return lines.join('\n');
}
function copyReport() {
  const content = reportText();
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(content).then(() => showMessage('Comparison copied to clipboard.', 'success')).catch(() => showMessage('Clipboard access is unavailable in this browser.', 'warning'));
}
function setupGarage() {
  const vehicle = getActiveVehicle(); if (!vehicle) return;
  $('#wt-garage-card').hidden = false;
  $('#wt-garage-label').textContent = 'Active vehicle: ' + [vehicle.yearName || vehicle.year, vehicle.makeName || vehicle.make, vehicle.modelName || vehicle.model].filter(Boolean).join(' ');
  $('#wt-use-garage').addEventListener('click', useGarageVehicle);
}
document.querySelectorAll('p-input-number').forEach((element) => { element.addEventListener('input', recalculate); element.addEventListener('change', recalculate); });
document.querySelectorAll('p-input-text.wt-size-shortcut').forEach((element) => {
  element.addEventListener('change', () => {
    if (state.isSyncingQuick) return;
    const match = element.id.match(/^wt-(front|rear)-(oem|new)-size$/);
    const size = parseTireSize(String(controlValue(element) || ''));
    if (!match) return;
    if (!size) { showMessage('Enter a tyre size such as 245/40R19. The size must include width, aspect ratio and rim diameter.', 'warning'); return; }
    const prefix = 'wt-' + match[1] + '-' + match[2] + '-';
    setValue(prefix + 'width', size.width); setValue(prefix + 'aspect', size.aspect); setValue(prefix + 'rim', size.rim);
    recalculate();
  });
});
$('#wt-market').addEventListener('change', async (event) => { state.market = event.detail?.value || $('#wt-market').value || 'usdm'; await loadMakes(); });
$('#wt-make').addEventListener('change', loadModels);
$('#wt-model').addEventListener('change', loadYears);
$('#wt-year').addEventListener('change', loadModifications);
$('#wt-modification').addEventListener('change', loadVehicle);
$('#wt-oem-configuration').addEventListener('change', (event) => { const index = Number(event.detail?.value ?? $('#wt-oem-configuration').value); if (Number.isInteger(index) && state.configs[index]) applyConfig(state.configs[index]); });
$('#wt-units').addEventListener('change', (event) => { state.unit = event.detail?.value || $('#wt-units').value || 'metric'; recalculate(); });
$('#wt-reset').addEventListener('click', () => {
  const defaults = { front: { 'oem-width':245,'oem-aspect':40,'oem-rim':19,'oem-wheel-width':8.5,'oem-et':50,'new-width':275,'new-aspect':35,'new-rim':20,'new-wheel-width':9.5,'new-et':35 }, rear: { 'oem-width':305,'oem-aspect':30,'oem-rim':21,'oem-wheel-width':11.5,'oem-et':45,'new-width':315,'new-aspect':30,'new-rim':21,'new-wheel-width':11.5,'new-et':45 } };
  Object.entries(defaults).forEach(([axle, fields]) => Object.entries(fields).forEach(([field, val]) => setValue('wt-' + axle + '-' + field, val)));
  for (const [axle, side, size] of [['front','oem','245/40R19'],['front','new','275/35R20'],['rear','oem','305/30R21'],['rear','new','315/30R21']]) setValue('wt-' + axle + '-' + side + '-size', size);
  for (const axle of ['front','rear']) for (const field of ['min-rim','max-rim','inner-clearance','outer-clearance']) $('#' + 'wt-' + axle + '-' + field).value = '';
  setValue('wt-indicated-speed', 100); setValue('wt-units', 'metric'); state.unit = 'metric'; recalculate();
});
$('#wt-copy').addEventListener('click', copyReport);
$('#wt-print').addEventListener('click', () => window.print());
recalculate(); setupGarage();
customElements.whenDefined('p-select').then(() => customElements.whenDefined('p-select-option')).then(loadMakes);
