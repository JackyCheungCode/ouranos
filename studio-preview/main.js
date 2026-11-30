import './style.css';

const panels = [...document.querySelectorAll('.config-panel')];
const steps = [...document.querySelectorAll('.studio-step')];
const titles = [
  'Select your wheel model',
  'Select your vehicle',
  'Configure dimensions',
  'Choose your finish',
  'Review your specification',
];
let currentStep = 0;
let selectedModel = 'OR — 01 / FORGED';
let selectedColour = 'Satin black';
let vehicleLabel = 'Not selected';

const byId = (id) => document.getElementById(id);
const setText = (id, value) => {
  const node = byId(id);
  if (node) node.textContent = value;
};

function updateSummary() {
  setText('viewer-model', selectedModel);
  setText('summary-model', selectedModel);
  setText('summary-vehicle', vehicleLabel);
  setText('summary-finish', selectedColour + ' · ' + (byId('surface-select')?.value || 'Painted'));
  setText('summary-engraving', byId('engraving')?.value.trim() || 'Not specified');
  setText('action-model', selectedModel);
  const details = [
    'Select your wheel model to begin.',
    vehicleLabel === 'Not selected' ? 'Vehicle selection can be skipped.' : vehicleLabel,
    'Front and rear dimensions are configured independently.',
    selectedColour + ' · ' + (byId('surface-select')?.value || 'Painted'),
    'Review the selections before continuing.',
  ];
  setText('action-detail', details[currentStep]);
}

function showStep(next) {
  currentStep = Math.max(0, Math.min(4, next));
  panels.forEach((panel, index) => panel.classList.toggle('is-active', index === currentStep));
  steps.forEach((step, index) => {
    step.classList.toggle('is-active', index === currentStep);
    step.classList.toggle('is-complete', index < currentStep);
    if (index === currentStep) step.setAttribute('aria-current', 'step');
    else step.removeAttribute('aria-current');
  });
  setText('process-title', titles[currentStep]);
  setText('step-count', String(currentStep + 1).padStart(2, '0') + ' / 05');
  byId('back-button').disabled = currentStep === 0;
  byId('next-button').innerHTML = currentStep === 4 ? 'Preview complete <span>✓</span>' : 'Continue <span>→</span>';
  updateSummary();
}

// Step navigation permits revisiting completed steps; forward progression uses Continue.
steps.forEach((step) => step.addEventListener('click', () => {
  const target = Number(step.dataset.step);
  if (target <= currentStep) showStep(target);
}));

document.querySelectorAll('.model-option').forEach((option) => {
  option.addEventListener('click', () => {
    document.querySelectorAll('.model-option').forEach((item) => {
      item.classList.remove('is-selected');
      item.setAttribute('aria-pressed', 'false');
    });
    option.classList.add('is-selected');
    option.setAttribute('aria-pressed', 'true');
    selectedModel = option.dataset.model;
    updateSummary();
  });
});

document.querySelectorAll('[data-skip-vehicle]').forEach((button) => {
  button.addEventListener('click', () => {
    vehicleLabel = 'Not selected · Fitment not checked';
    setText('vehicle-status-text', 'Vehicle skipped · Fitment not checked');
    showStep(2);
  });
});

byId('make-select')?.addEventListener('change', (event) => {
  const make = event.target.value;
  vehicleLabel = make ? make + ' · Model and year not selected' : 'Not selected';
  setText('vehicle-status-text', make ? 'Manufacturer selected · Fitment not checked' : 'No vehicle selected · Fitment not checked');
  updateSummary();
});

byId('same-spec')?.addEventListener('change', (event) => {
  const rear = byId('rear-axle-block');
  rear?.classList.toggle('is-disabled', event.target.checked);
  rear?.querySelectorAll('input,select').forEach((field) => { field.disabled = event.target.checked; });
});

document.querySelectorAll('.colour-swatch').forEach((swatch) => {
  swatch.addEventListener('click', () => {
    document.querySelectorAll('.colour-swatch').forEach((item) => {
      item.classList.remove('is-selected');
      item.setAttribute('aria-pressed', 'false');
    });
    swatch.classList.add('is-selected');
    swatch.setAttribute('aria-pressed', 'true');
    selectedColour = swatch.dataset.colour;
    const tones = {
      'Satin black': '#55585a',
      'Titanium grey': '#92999b',
      Silver: '#c8cbcc',
      Bronze: '#9a7958',
      Champagne: '#c7b79e',
    };
    byId('wheel-illustration')?.style.setProperty('--wheel-tone', tones[selectedColour] || '#c6c8c9');
    setText('selected-colour', selectedColour);
    updateSummary();
  });
});

byId('surface-select')?.addEventListener('change', updateSummary);
byId('engraving')?.addEventListener('input', updateSummary);

document.querySelectorAll('[data-edit-step]').forEach((button) => {
  button.addEventListener('click', () => showStep(Number(button.dataset.editStep)));
});

byId('back-button')?.addEventListener('click', () => showStep(currentStep - 1));
byId('next-button')?.addEventListener('click', () => {
  if (currentStep < 4) showStep(currentStep + 1);
  else setText('action-detail', 'Visual preview only · Quotation workflow will be connected in the next phase.');
});

document.querySelectorAll('[data-viewer]').forEach((button) => {
  button.addEventListener('click', () => {
    const wheel = byId('wheel-illustration');
    if (!wheel) return;
    if (button.dataset.viewer === 'reset') wheel.classList.remove('is-rotating');
    else wheel.classList.toggle('is-rotating');
  });
});

let dragStart = null;
const stage = byId('wheel-stage');
stage?.addEventListener('pointerdown', (event) => { dragStart = event.clientX; });
stage?.addEventListener('pointerup', (event) => {
  if (dragStart === null) return;
  if (Math.abs(event.clientX - dragStart) > 12) byId('wheel-illustration')?.classList.toggle('is-rotating');
  dragStart = null;
});

showStep(0);
