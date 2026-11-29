import './style.css';

const STORAGE_KEY = 'ouranos.vehicle-garage.v1';
const $ = (id) => document.getElementById(id);
const state = { market: 'usdm', makes: [], models: [], years: [], modifications: [] };
const list = (value) => Array.isArray(value) ? value : Array.isArray(value?.data) ? value.data : Array.isArray(value?.results) ? value.results : [];
const label = (item) => typeof item === 'string' ? item : item?.name || item?.title || item?.label || item?.slug || item?.code || '';
const slug = (item) => typeof item === 'string' ? item.toLowerCase().replace(/\\s+/g, '-') : item?.slug || item?.id || item?.code || label(item).toLowerCase().replace(/\\s+/g, '-');
const safe = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
let vehicles = readGarage();

function readGarage() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{"vehicles":[],"activeId":null}');
    return { vehicles: Array.isArray(value.vehicles) ? value.vehicles : [], activeId: value.activeId || null };
  } catch { return { vehicles: [], activeId: null }; }
}
function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(vehicles));
  window.dispatchEvent(new CustomEvent('ouranos:vehicle-change', { detail: { ...vehicles, activeVehicle: vehicles.vehicles.find((item) => item.id === vehicles.activeId) || null } }));
}
function setStatus(message, error = false) {
  $('garage-status').textContent = message;
  $('garage-status').dataset.state = error ? 'error' : 'normal';
}
async function api(path, params = {}) {
  const query = new URLSearchParams({ region: state.market, ...params });
  const response = await fetch('/api/wheel-size/' + path + '?' + query, { headers: { accept: 'application/json' } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || data.details?.message || data.error || 'Vehicle catalogue request failed (' + response.status + ').');
  return data;
}
async function setOptions(element, items, placeholder) {
  await Promise.all(['p-select', 'p-select-option'].map((tag) => customElements.whenDefined(tag)));
  const fragment = document.createDocumentFragment();
  const empty = document.createElement('p-select-option');
  empty.value = '';
  empty.textContent = placeholder;
  fragment.append(empty);
  for (const item of items) {
    const option = document.createElement('p-select-option');
    option.value = String(slug(item));
    option.textContent = label(item);
    fragment.append(option);
  }
  element.replaceChildren(fragment);
  element.value = '';
  element.setAttribute('value', '');
}
function enable(element, enabled) { element.disabled = !enabled; if (enabled) element.removeAttribute('disabled'); else element.setAttribute('disabled', ''); }
async function reset(id, placeholder) { await setOptions($(id), [], placeholder); enable($(id), false); }
function selected(items, value) { return items.find((item) => String(slug(item)) === String(value)); }
function currentVehicle() {
  return {
    id: crypto.randomUUID(),
    market: state.market,
    make: $('garage-make').value,
    makeName: label(selected(state.makes, $('garage-make').value)),
    model: $('garage-model').value,
    modelName: label(selected(state.models, $('garage-model').value)),
    year: $('garage-year').value,
    yearName: label(selected(state.years, $('garage-year').value)),
    modification: $('garage-modification').value,
    modificationName: label(selected(state.modifications, $('garage-modification').value)),
    specifications: [],
    addedAt: new Date().toISOString()
  };
}
function renderGarage() {
  const root = $('garage-list');
  const active = vehicles.vehicles.find((item) => item.id === vehicles.activeId);
  $('garage-count').textContent = vehicles.vehicles.length + (vehicles.vehicles.length === 1 ? ' vehicle' : ' vehicles');
  $('garage-empty').hidden = vehicles.vehicles.length > 0;
  root.innerHTML = vehicles.vehicles.map((vehicle) => {
    const isActive = vehicle.id === vehicles.activeId;
    const specs = (vehicle.specifications || []).slice(0, 3).map((item) => item).join(' · ');
    return '<article class="garage-vehicle' + (isActive ? ' is-active' : '') + '">' +
      '<div class="garage-vehicle__top"><span class="garage-vehicle__market">' + safe(vehicle.market.toUpperCase()) + '</span>' +
      (isActive ? '<span class="garage-active-label">ACTIVE VEHICLE</span>' : '') + '</div>' +
      '<h3>' + safe([vehicle.yearName, vehicle.makeName, vehicle.modelName].filter(Boolean).join(' ')) + '</h3>' +
      '<p>' + safe(vehicle.modificationName) + '</p>' +
      '<small>' + safe(specs || 'Factory wheel data retrieved from Wheel-Size API') + '</small>' +
      '<div class="garage-vehicle__actions">' +
      (isActive ? '<p-button variant="secondary" disabled>Current vehicle</p-button>' : '<p-button variant="primary" data-activate="' + safe(vehicle.id) + '">Set as active</p-button>') +
      '<p-button variant="tertiary" data-remove="' + safe(vehicle.id) + '">Remove</p-button></div></article>';
  }).join('');
  if (active) $('garage-mode').textContent = 'ACTIVE · ' + [active.yearName, active.makeName, active.modelName].filter(Boolean).join(' ').toUpperCase();
  else $('garage-mode').textContent = 'GUEST GARAGE · SAVED ON THIS DEVICE';
  persist();
}
async function loadMakes() {
  setStatus('Loading manufacturers from Wheel-Size…');
  enable($('garage-make'), false);
  try {
    state.makes = list(await api('makes'));
    await setOptions($('garage-make'), state.makes, 'Select manufacturer');
    enable($('garage-make'), true);
    setStatus(state.makes.length + ' manufacturers available.');
  } catch (error) { setStatus(error.message, true); }
}
async function loadModels() {
  const make = $('garage-make').value;
  await Promise.all([reset('garage-model', 'Select model'), reset('garage-year', 'Select model year'), reset('garage-modification', 'Select exact modification')]);
  enable($('garage-add-button'), false);
  if (!make) return;
  setStatus('Loading models…');
  try {
    state.models = list(await api('models', { make }));
    await setOptions($('garage-model'), state.models, 'Select model');
    enable($('garage-model'), true);
    setStatus('Select a model.');
  } catch (error) { setStatus(error.message, true); }
}
async function loadYears() {
  const make = $('garage-make').value, model = $('garage-model').value;
  await Promise.all([reset('garage-year', 'Select model year'), reset('garage-modification', 'Select exact modification')]);
  enable($('garage-add-button'), false);
  if (!make || !model) return;
  setStatus('Loading model years…');
  try {
    state.years = list(await api('years', { make, model }));
    await setOptions($('garage-year'), state.years, 'Select model year');
    enable($('garage-year'), true);
    setStatus('Select a model year.');
  } catch (error) { setStatus(error.message, true); }
}
async function loadModifications() {
  const make = $('garage-make').value, model = $('garage-model').value, year = $('garage-year').value;
  await reset('garage-modification', 'Select exact modification');
  enable($('garage-add-button'), false);
  if (!make || !model || !year) return;
  setStatus('Loading generations and modifications…');
  try {
    state.modifications = list(await api('modifications', { make, model, year }));
    await setOptions($('garage-modification'), state.modifications, 'Select exact modification');
    enable($('garage-modification'), true);
    setStatus('Select the exact generation / modification.');
  } catch (error) { setStatus(error.message, true); }
}
$('garage-market').addEventListener('change', async (event) => {
  state.market = String(event.detail?.value ?? event.target.value ?? 'usdm').toLowerCase();
  await reset('garage-make', 'Select manufacturer');
  state.makes = [];
  await Promise.all([reset('garage-model', 'Select model'), reset('garage-year', 'Select model year'), reset('garage-modification', 'Select exact modification')]);
  enable($('garage-add-button'), false);
  loadMakes();
});
$('garage-make').addEventListener('change', (event) => { $('garage-make').value = event.detail?.value ?? event.target.value; loadModels(); });
$('garage-model').addEventListener('change', (event) => { $('garage-model').value = event.detail?.value ?? event.target.value; loadYears(); });
$('garage-year').addEventListener('change', (event) => { $('garage-year').value = event.detail?.value ?? event.target.value; loadModifications(); });
$('garage-modification').addEventListener('change', (event) => {
  $('garage-modification').value = event.detail?.value ?? event.target.value;
  enable($('garage-add-button'), Boolean($('garage-modification').value));
  setStatus('Exact vehicle selected. Add it to your garage.');
});
$('garage-add-button').addEventListener('click', async () => {
  const vehicle = currentVehicle();
  if (!vehicle.make || !vehicle.model || !vehicle.year || !vehicle.modification) return;
  enable($('garage-add-button'), false);
  setStatus('Retrieving factory wheel specifications…');
  try {
    const data = await api('search/by_model', { make: vehicle.make, model: vehicle.model, year: vehicle.year, modification: vehicle.modification });
    const records = list(data);
    const wheelsFor = (record) => {
      const wheels = record.wheels || record.fitments || record.rims || [record];
      return Array.isArray(wheels) ? wheels : [record];
    };
    const parseAxle = (rim, record) => {
      const source = rim?.rim || rim?.wheel || rim || {};
      const technical = record?.technical || record?.specifications || {};
      const size = String(source.size || source.title || source.oem_rim || '');
      const match = size.match(/([\\d.]+)\\s*J?\\s*[x×]\\s*([\\d.]+)(?:\\s*ET\\s*(-?[\\d.]+))?/i);
      return {
        diameter: Number(source.diameter || source.rim_diameter || match?.[2] || 0) || null,
        width: Number(source.width || source.rim_width || match?.[1] || 0) || null,
        offset: Number(source.offset || source.rim_offset || source.et || match?.[3] || 0) || null,
        pcd: String(source.bolt_pattern || source.pcd || technical.bolt_pattern || technical.pcd || record?.bolt_pattern || record?.pcd || ''),
        cb: Number(source.centre_bore || source.center_bore || source.cb || technical.centre_bore || technical.center_bore || technical.cb || record?.centre_bore || record?.center_bore || record?.cb || 0) || null
      };
    };
    vehicle.factorySpecs = records.flatMap((record) => wheelsFor(record).flatMap((wheel) => {
      const front = wheel.front || wheel.front_wheel || wheel;
      const rear = wheel.rear || wheel.rear_wheel;
      return [parseAxle(front, record), ...(rear ? [parseAxle(rear, record)] : [])];
    })).filter((spec) => spec.diameter || spec.pcd);
    vehicle.specifications = [...new Set(vehicle.factorySpecs.map((spec) => [
      spec.width ? spec.width + 'J' : '', spec.diameter ? '× ' + spec.diameter : '',
      spec.offset !== null ? 'ET' + spec.offset : '', spec.pcd, spec.cb ? 'CB ' + spec.cb : ''
    ].filter(Boolean).join(' / ')))].slice(0, 8);
    const existing = vehicles.vehicles.findIndex((item) => item.market === vehicle.market && item.make === vehicle.make && item.model === vehicle.model && item.year === vehicle.year && item.modification === vehicle.modification);
    if (existing >= 0) {
      vehicle.id = vehicles.vehicles[existing].id;
      vehicles.vehicles[existing] = vehicle;
    } else vehicles.vehicles.push(vehicle);
    vehicles.activeId = vehicle.id;
    renderGarage();
    setStatus(records.length ? 'Vehicle saved and set as active. Factory reference data is available.' : 'Vehicle saved. No factory wheel records were returned for this exact derivative.');
  } catch (error) {
    setStatus('Could not retrieve vehicle specifications: ' + error.message, true);
  } finally { enable($('garage-add-button'), Boolean($('garage-modification').value)); }
});
$('garage-list').addEventListener('click', (event) => {
  const activate = event.target.closest('[data-activate]')?.dataset.activate;
  const remove = event.target.closest('[data-remove]')?.dataset.remove;
  if (activate) { vehicles.activeId = activate; renderGarage(); setStatus('Active vehicle updated across this browser.'); }
  if (remove) {
    vehicles.vehicles = vehicles.vehicles.filter((item) => item.id !== remove);
    if (vehicles.activeId === remove) vehicles.activeId = vehicles.vehicles[0]?.id || null;
    renderGarage();
    setStatus('Vehicle removed from this device.');
  }
});
renderGarage();
loadMakes();
