import './style.css';

const panels = [...document.querySelectorAll('.config-panel')];
const stepper = document.querySelector('#studio-stepper');
const stepItems = [...(stepper?.querySelectorAll('p-stepper-horizontal-item') || [])];
const titles = ['Select your wheel model','Select your vehicle','Configure dimensions','Choose your finish','Review your specification'];
let currentStep = 0;
let selectedModel = null;
let selectedColour = 'Satin black';
let vehicleLabel = 'Not selected';
let modelLibrary = [];
let wheelScene = null;
let activeLoad = 0;
const byId = (id) => document.getElementById(id);
const setText = (id, value) => { const node = byId(id); if (node) node.textContent = value; };

function updateSummary() {
  setText('viewer-model', selectedModel?.name || 'Select a model');
  setText('summary-model', selectedModel?.name || 'Not selected');
  setText('summary-vehicle', vehicleLabel);
  setText('summary-finish', selectedColour + ' · ' + (byId('surface-select')?.value || 'Painted'));
  setText('summary-engraving', byId('engraving')?.value?.trim() || 'Not specified');
  setText('action-model', selectedModel?.name || 'Select a wheel model');
  setText('action-detail', titles[currentStep]);
}
function setStepState(index) {
  stepItems.forEach((item, i) => { item.state = i === index ? 'current' : i < index ? 'complete' : undefined; });
}
function showStep(next) {
  currentStep = Math.max(0, Math.min(4, next));
  panels.forEach((panel, index) => panel.hidden = index !== currentStep);
  setStepState(currentStep);
  setText('process-title', titles[currentStep]);
  setText('step-count', String(currentStep + 1).padStart(2, '0') + ' / 05');
  byId('back-button').disabled = currentStep === 0;
  byId('next-button').textContent = currentStep === 4 ? 'Preview complete' : 'Continue';
  updateSummary();
}
stepper?.addEventListener('update', (event) => {
  const next = Number(event.detail?.activeStepIndex);
  if (Number.isInteger(next) && next <= currentStep) showStep(next);
  else setStepState(currentStep);
});
function progress(percent, label) {
  const wrap = byId('model-loading');
  if (wrap) wrap.hidden = false;
  setText('model-loading-label', label || ('Loading model · ' + percent + '%'));
  const fill = byId('model-progress-fill');
  if (fill) fill.style.width = Math.max(0, Math.min(100, percent)) + '%';
}
async function readWithProgress(response, loadId) {
  const total = Number(response.headers.get('content-length')) || 0;
  if (!response.body) return await response.arrayBuffer();
  const reader = response.body.getReader();
  const chunks = [];
  let received = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (loadId !== activeLoad) throw new Error('MODEL_LOAD_CANCELLED');
    chunks.push(value); received += value.byteLength;
    progress(total ? Math.round(received / total * 100) : 0,
      total ? 'Downloading model · ' + Math.round(received / total * 100) + '%' : 'Downloading model · ' + Math.round(received / 1024) + ' KB');
  }
  const buffer = new Uint8Array(received);
  let offset = 0;
  for (const chunk of chunks) { buffer.set(chunk, offset); offset += chunk.byteLength; }
  return buffer.buffer;
}
async function loadWheel(model) {
  const loadId = ++activeLoad;
  wheelScene?.dispose?.(); wheelScene = null;
  byId('model-load-error').hidden = true;
  progress(0, 'Preparing model…');
  try {
    const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
    const { GLTFLoader } = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js');
    const previousCanvas = byId('wheel-canvas');
    const canvas = previousCanvas.cloneNode(false);
    previousCanvas.replaceWith(canvas);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, 1, .1, 100);
    const defaultZoom = 6.1; camera.position.set(0, .1, defaultZoom);
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
    scene.add(new THREE.HemisphereLight(0xffffff, 0x292d31, 2.1));
    const key = new THREE.DirectionalLight(0xffffff, 3.1); key.position.set(4,5,7); scene.add(key);
    const rim = new THREE.DirectionalLight(0x9aa8b4, 1.5); rim.position.set(-5,-2,3); scene.add(rim);
    const response = await fetch(model.url, { credentials: 'same-origin', cache: 'default' });
    if (!response.ok) throw new Error('GLB HTTP ' + response.status);
    const buffer = await readWithProgress(response, loadId);
    if (loadId !== activeLoad) return;
    if (buffer.byteLength < 20 || new DataView(buffer).getUint32(0, true) !== 0x46546c67) throw new Error('Invalid GLB binary');
    progress(100, 'Building 3D scene…');
    const gltf = await new GLTFLoader().parseAsync(buffer, new URL('.', new URL(model.url, location.origin)).href);
    const object = gltf.scene;
    object.rotation.y = Math.PI / 2; object.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(object);
    if (box.isEmpty()) throw new Error('No GLB geometry');
    const center = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3());
    const scale = 3.5 / Math.max(size.x, size.y, size.z);
    const group = new THREE.Group(); group.add(object); group.scale.setScalar(scale); group.position.copy(center).multiplyScalar(-scale);
    const mats = [];
    object.traverse((node) => {
      if (!node.isMesh) return;
      const source = Array.isArray(node.material) ? node.material : [node.material];
      const clones = source.map((material) => { const clone = material.clone(); mats.push(clone); if (clone.metalness !== undefined) clone.metalness = .88; if (clone.roughness !== undefined) clone.roughness = .38; return clone; });
      node.material = Array.isArray(node.material) ? clones : clones[0];
    });
    if (!mats.length) throw new Error('No GLB mesh materials');
    scene.add(group); group.rotation.set(-.08, -.22, 0);
    let drag = false, x = 0, y = 0;
    const clamp = (z) => Math.max(4.2, Math.min(10, z));
    const resize = () => { const rect = canvas.getBoundingClientRect(); if (!rect.width || !rect.height) return; renderer.setSize(rect.width, rect.height, false); camera.aspect = rect.width / rect.height; camera.updateProjectionMatrix(); };
    const observer = new ResizeObserver(resize); observer.observe(canvas); resize();
    const onDown = (e) => { drag = true; x = e.clientX; y = e.clientY; canvas.setPointerCapture?.(e.pointerId); };
    const onUp = () => { drag = false; };
    const onMove = (e) => { if (!drag) return; group.rotation.y += (e.clientX-x)*.009; group.rotation.x += (e.clientY-y)*.006; x=e.clientX; y=e.clientY; };
    const onWheel = (e) => { e.preventDefault(); camera.position.z = clamp(camera.position.z + e.deltaY*.004); };
    canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointerup', onUp); canvas.addEventListener('pointercancel', onUp); canvas.addEventListener('pointermove', onMove); canvas.addEventListener('wheel', onWheel, { passive: false });
    let frame = 0; const animate = () => { renderer.render(scene,camera); frame = requestAnimationFrame(animate); }; animate();
    wheelScene = { setMaterial(colour, roughness) { mats.forEach(m => { if (m.color) m.color.set(colour); if (m.roughness !== undefined) m.roughness = roughness; }); }, dispose() { cancelAnimationFrame(frame); observer.disconnect(); canvas.removeEventListener('pointerdown',onDown); canvas.removeEventListener('pointerup',onUp); canvas.removeEventListener('pointercancel',onUp); canvas.removeEventListener('pointermove',onMove); canvas.removeEventListener('wheel',onWheel); renderer.dispose(); scene.clear(); } };
    byId('model-loading').hidden = true;
    setText('preview-status', 'GLB LOADED · ' + Math.round(buffer.byteLength/1024) + ' KB');
  } catch (error) {
    if (loadId !== activeLoad) return;
    byId('model-loading').hidden = true;
    byId('model-load-error').hidden = false;
    setText('preview-status', 'MODEL LOAD FAILED');
    console.error(error);
  }
}
function renderModels() {
  const list = byId('model-options'); list.replaceChildren();
  modelLibrary.slice(0,5).forEach((model) => {
    const button = document.createElement('p-button');
    button.setAttribute('variant', selectedModel?.key === model.key ? 'primary' : 'secondary');
    button.className = 'model-option'; button.type = 'button';
    button.dataset.modelKey = model.key;
    button.textContent = model.name;
    button.addEventListener('click', () => {
      selectedModel = model;
      renderModels(); updateSummary(); loadWheel(model);
    });
    list.append(button);
  });
}
async function loadModelLibrary() {
  const list = byId('model-options');
  try {
    const response = await fetch('/api/models', { cache: 'no-cache' });
    if (!response.ok) throw new Error('Model API HTTP ' + response.status);
    const data = await response.json();
    modelLibrary = Array.isArray(data.models) ? data.models : [];
    if (!modelLibrary.length) { list.textContent = 'No GLB models found in ouranos-media/models/.'; return; }
    renderModels();
    selectedModel = modelLibrary[0];
    updateSummary(); loadWheel(selectedModel);
  } catch (error) {
    list.textContent = 'Model library unavailable: ' + error.message;
    setText('preview-status', 'MODEL LIBRARY UNAVAILABLE');
  }
}
byId('make-select')?.addEventListener('change', (event) => {
  const make = event.detail?.value ?? event.target.value;
  vehicleLabel = make ? make + ' · Model and year not selected' : 'Not selected';
  setText('vehicle-status-text', make ? 'Manufacturer selected · Fitment not checked' : 'No vehicle selected · Fitment not checked');
  updateSummary();
});
byId('same-spec')?.addEventListener('change', (event) => {
  const rear = byId('rear-axle-block');
  rear?.classList.toggle('is-disabled', event.target.checked);
  rear?.querySelectorAll('p-input-text,p-select').forEach((field) => { field.disabled = event.target.checked; });
});
document.querySelectorAll('.colour-swatch').forEach((swatch) => swatch.addEventListener('click', () => {
  document.querySelectorAll('.colour-swatch').forEach((item) => item.setAttribute('aria-pressed','false'));
  swatch.setAttribute('aria-pressed','true'); selectedColour = swatch.dataset.colour;
  const tones = { 'Satin black':0x55585a,'Titanium grey':0x92999b,Silver:0xc8cbcc,Bronze:0x9a7958,Champagne:0xc7b79e };
  wheelScene?.setMaterial(tones[selectedColour] || 0xc6c8c9, .38);
  setText('selected-colour',selectedColour); updateSummary();
}));
byId('surface-select')?.addEventListener('change', updateSummary);
byId('engraving')?.addEventListener('input', updateSummary);
document.querySelectorAll('[data-edit-step]').forEach((button) => button.addEventListener('click', () => showStep(Number(button.dataset.editStep))));
document.querySelectorAll('[data-skip-vehicle]').forEach((button) => button.addEventListener('click', () => {
  vehicleLabel = 'Not selected · Fitment not checked'; setText('vehicle-status-text','Vehicle skipped · Fitment not checked'); showStep(2);
}));
byId('back-button')?.addEventListener('click', () => showStep(currentStep - 1));
byId('next-button')?.addEventListener('click', () => {
  if (currentStep < 4) showStep(currentStep + 1);
  else setText('action-detail','Visual preview only · Quotation workflow will be connected in the next phase.');
});
byId('next-button')?.addEventListener('click', () => { if (currentStep === 0 && !selectedModel) setText('action-detail','Select a model before continuing.'); });
byId('wheel-canvas')?.addEventListener('dblclick', () => { /* reset handled by dedicated PDS action */ });
byId('reset-view')?.addEventListener('click', () => {});
document.querySelector('[data-viewer="reset"]')?.addEventListener('click', () => {
  // Reset the camera and model orientation by reloading the selected GLB.
  if (selectedModel) loadWheel(selectedModel);
});
showStep(0);
loadModelLibrary();
