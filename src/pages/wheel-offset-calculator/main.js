import './style.css';

const MM_PER_INCH = 25.4;
const DEFAULTS = {
  front: { currentWidth: 8, currentEt: 50, newWidth: 9, newEt: 35, innerGap: '', outerGap: '' },
  rear: { currentWidth: 10, currentEt: 45, newWidth: 11, newEt: 35, innerGap: '', outerGap: '' },
};
let displayUnit = 'in';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const finite = (value) => value !== '' && value !== null && Number.isFinite(Number(value));
const signed = (value, digits = 1) => {
  const rounded = Math.abs(value) < 0.05 ? 0 : value;
  return (rounded > 0 ? '+' : rounded < 0 ? '−' : '') + Math.abs(rounded).toFixed(digits);
};
const toDisplay = (millimetres) => displayUnit === 'in' ? millimetres / MM_PER_INCH : millimetres;
const displayLength = (millimetres, digits = 1) => `${signed(toDisplay(millimetres), digits)} ${displayUnit === 'in' ? 'in' : 'mm'}`;
const readAxle = (card) => Object.fromEntries($$('[data-field]', card).map((input) => [input.dataset.field, input.value.trim()]));
const validSetup = (data) => ['currentWidth', 'currentEt', 'newWidth', 'newEt'].every((key) => finite(data[key]) && Number(data[key]) >= (key.includes('Width') ? 4 : -100) && Number(data[key]) <= (key.includes('Width') ? 16 : 150));

export function calculateOffset(data) {
  const currentWidthMm = Number(data.currentWidth) * MM_PER_INCH;
  const newWidthMm = Number(data.newWidth) * MM_PER_INCH;
  const widthDeltaHalf = (newWidthMm - currentWidthMm) / 2;
  const etDelta = Number(data.newEt) - Number(data.currentEt);
  return {
    outerChange: widthDeltaHalf - etDelta,
    innerClearanceChange: -(widthDeltaHalf + etDelta),
    widthChangeMm: newWidthMm - currentWidthMm,
    etChange: etDelta,
  };
}

function setText(card, key, value) {
  const target = `[data-result="${key}"]`;
  const element = $(target, card);
  if (element) element.textContent = value;
}

function updateClearance(card, key, currentGap, change, isOuter) {
  const value = finite(currentGap) ? Number(currentGap) + (isOuter ? -change : change) : null;
  setText(card, key, value === null ? '—' : `${value.toFixed(1)} mm`);
  const note = $(`[data-result-note="${key}"]`, card);
  if (!note) return;
  if (value === null) note.textContent = 'Enter a measured current gap to estimate the result.';
  else if (value < 0) note.textContent = 'Calculated overlap — physical interference is possible.';
  else if (value < 3) note.textContent = 'Very limited estimated gap. Physical verification is essential.';
  else note.textContent = 'Geometry estimate only; verify on the exact vehicle.';
  note.dataset.state = value === null ? 'empty' : value < 3 ? 'caution' : 'estimate';
}

function renderDiagram(data, result) {
  const scale = 1.35;
  const plane = 380;
  const oldHalf = Number(data.currentWidth) * MM_PER_INCH / 2;
  const newHalf = Number(data.newWidth) * MM_PER_INCH / 2;
  const oldEt = Number(data.currentEt);
  const newEt = Number(data.newEt);
  const geometry = (half, et) => ({
    inner: plane - (half + et) * scale,
    outer: plane + (half - et) * scale,
  });
  const old = geometry(oldHalf, oldEt);
  const next = geometry(newHalf, newEt);
  const draw = (x, y, color, label) => {
    const left = Math.max(28, Math.min(plane - 5, x.inner));
    const right = Math.max(plane + 5, Math.min(732, x.outer));
    return `<rect x="${left.toFixed(1)}" y="${y}" width="${Math.max(10, right-left).toFixed(1)}" height="38" rx="3" fill="${color}" fill-opacity=".12" stroke="${color}" stroke-width="2"/><line x1="${left.toFixed(1)}" y1="${y+19}" x2="${right.toFixed(1)}" y2="${y+19}" stroke="${color}" stroke-width="1" stroke-dasharray="3 4"/><text x="28" y="${y-8}" fill="#555b59" font-size="11" letter-spacing="1">${label}</text>`;
  };
  $('#diagram-current').innerHTML = draw(old, 76, '#777d7a', 'CURRENT');
  $('#diagram-new').innerHTML = draw(next, 166, '#ad8f62', 'NEW');
  $('#diagram-summary').textContent = displayLength(result.outerChange);
  const direction = result.outerChange >= 0 ? 'outboard' : 'inboard';
  $('#offset-diagram').setAttribute('aria-label', `Cross-section comparison. The new wheel outer edge moves ${Math.abs(result.outerChange).toFixed(1)} millimetres ${direction} relative to the current setup.`);
}

function renderAxle(card) {
  const data = readAxle(card);
  if (!validSetup(data)) {
    card.dataset.invalid = 'true';
    $$('.offset-result strong', card).forEach((element) => element.textContent = '—');
    return null;
  }
  card.dataset.invalid = 'false';
  const result = calculateOffset(data);
  const outerLabel = result.outerChange >= 0 ? 'Moves further outboard' : 'Moves further inboard';
  const innerLabel = result.innerClearanceChange >= 0 ? 'More geometric room inboard' : 'Less geometric room inboard';
  setText(card, 'outer', displayLength(result.outerChange));
  setText(card, 'inner', displayLength(result.innerClearanceChange));
  setText(card, 'width', `${signed(toDisplay(result.widthChangeMm))} ${displayUnit}`);
  setText(card, 'et', `${signed(result.etChange, 0)} mm`);
  $('[data-result-note="outer"]', card).textContent = outerLabel;
  $('[data-result-note="inner"]', card).textContent = innerLabel;
  const clearance = $('[data-clearance-results]', card);
  const hasGap = finite(data.innerGap) || finite(data.outerGap);
  clearance.hidden = !hasGap;
  if (hasGap) {
    updateClearance(card, 'innerGap', data.innerGap, result.innerClearanceChange, false);
    updateClearance(card, 'outerGap', data.outerGap, result.outerChange, true);
  }
  return { data, result };
}

function updateUnits() {
  $$('[data-unit]').forEach((button) => {
    const active = button.dataset.unit === displayUnit;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  $$('.width-unit').forEach((element) => element.textContent = displayUnit);
  $$('.offset-axle').forEach((card) => {
    $$('[data-field$="Width"]', card).forEach((input) => {
      const data = input.value.trim();
      if (data === '') return;
      const converted = displayUnit === 'in' ? Number(data) / MM_PER_INCH : Number(data) * MM_PER_INCH;
      input.value = String(Number(converted.toFixed(3)));
    });
  });
  $$('.offset-axle').forEach(renderAxle);
  const front = renderAxle($('[data-axle="front"]'));
  if (front) renderDiagram(front.data, front.result);
}

function recalculate() {
  let frontResult = null;
  $$('.offset-axle').forEach((card) => {
    const result = renderAxle(card);
    if (card.dataset.axle === 'front') frontResult = result;
  });
  if (frontResult) renderDiagram(frontResult.data, frontResult.result);
}

$$('.offset-axle [data-field]').forEach((input) => input.addEventListener('input', recalculate));
$$('[data-unit]').forEach((button) => button.addEventListener('click', () => {
  if (button.dataset.unit === displayUnit) return;
  const previous = displayUnit;
  displayUnit = button.dataset.unit;
  $$('.offset-axle').forEach((card) => {
    $$('[data-field$="Width"]', card).forEach((input) => {
      if (!finite(input.value)) return;
      const mm = Number(input.value) * (previous === 'in' ? MM_PER_INCH : 1);
      input.value = String(Number((displayUnit === 'in' ? mm / MM_PER_INCH : mm).toFixed(3)));
    });
  });
  updateUnits();
  recalculate();
}));

$('#offset-reset').addEventListener('click', () => {
  $$('.offset-axle').forEach((card) => {
    const values = DEFAULTS[card.dataset.axle];
    $$('[data-field]', card).forEach((input) => { input.value = values[input.dataset.field]; });
  });
  displayUnit = 'in';
  updateUnits();
  recalculate();
});
$('#offset-print').addEventListener('click', () => window.print());

updateUnits();
recalculate();
