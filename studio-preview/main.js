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

const val = (id) => { const el=byId(id); return el?.value ?? el?.getAttribute('value') ?? ''; };
function updateSummary() {
  setText('viewer-model', selectedModel?.name || 'Select a model');
  setText('summary-model', selectedModel?.name || 'Not selected');
  setText('summary-vehicle', vehicleLabel);
  setText('summary-finish', selectedColour + ' · ' + (val('surface-select') || 'Painted') + ' · ' + (val('centre-cap') || 'OURANOS standard'));
  setText('summary-engraving', val('engraving')?.trim() || 'Not specified');
  const axle = (prefix) => [val(prefix+'-diameter'),val(prefix+'-width'),val(prefix+'-offset') ? 'ET'+val(prefix+'-offset') : ''].filter(Boolean).join(' × ').replace(/ × ET/,' · ET');
  setText('summary-front', axle('front') || 'Not specified');
  setText('summary-rear', axle('rear') || (byId('same-spec')?.checked ? axle('front') : 'Not specified'));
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
  byId('next-button').textContent = currentStep === 4 ? 'Finish' : 'Continue';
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
    const THREE = await import('https://esm.sh/three@0.170.0');
    const { GLTFLoader } = await import('https://esm.sh/three@0.170.0/examples/jsm/loaders/GLTFLoader.js');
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
async function renderModels() {
  const list = byId('model-options'); list.replaceChildren();
  const THREE = await import('https://esm.sh/three@0.170.0');
  const { GLTFLoader } = await import('https://esm.sh/three@0.170.0/examples/jsm/loaders/GLTFLoader.js');
  async function thumbnail(model) {
    if (model.thumbnail) return model.thumbnail;
    try {
      const response = await fetch(model.url); if (!response.ok) throw Error('thumbnail download failed');
      const buffer = await response.arrayBuffer();
      const gltf = await new GLTFLoader().parseAsync(buffer, new URL('.', new URL(model.url, location.origin)).href);
      const scene = new THREE.Scene(); scene.add(new THREE.HemisphereLight(0xffffff,0x333333,2));
      const light = new THREE.DirectionalLight(0xffffff,3); light.position.set(3,4,5); scene.add(light);
      const object = gltf.scene; scene.add(object);
      const box = new THREE.Box3().setFromObject(object), size=box.getSize(new THREE.Vector3()), center=box.getCenter(new THREE.Vector3());
      object.position.sub(center);
      const camera = new THREE.PerspectiveCamera(35,1,.1,100); camera.position.set(3,2.5,4); camera.lookAt(0,0,0);
      const canvas=document.createElement('canvas'); canvas.width=240; canvas.height=180;
      const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});
      renderer.setSize(240,180); renderer.setPixelRatio(1); renderer.outputColorSpace=THREE.SRGBColorSpace;
      const max=Math.max(size.x,size.y,size.z)||1; camera.position.multiplyScalar(max/2.2); camera.lookAt(0,0,0); renderer.render(scene,camera);
      const src=canvas.toDataURL('image/webp',.78); renderer.dispose(); model.thumbnail=src; return src;
    } catch(error) { console.warn('Model thumbnail failed',model.name,error); return ''; }
  }
  modelLibrary.slice(0,5).forEach((model) => {
    const button=document.createElement('p-button'); button.setAttribute('variant',selectedModel?.key===model.key?'primary':'secondary');
    button.className='model-option'; button.type='button'; button.dataset.modelKey=model.key;
    const content=document.createElement('span'); content.className='model-option-content';
    const img=document.createElement('img'); img.className='model-option-thumb'; img.alt=''; img.loading='lazy';
    const copy=document.createElement('span'); copy.className='model-option-copy';
    const name=document.createElement('strong'); name.textContent=model.name;
    const meta=document.createElement('small'); meta.textContent='OURANOS · GLB MODEL';
    copy.append(name,meta); content.append(img,copy); button.append(content);
    const check=document.createElement('p-icon'); check.setAttribute('name','check'); check.setAttribute('size','small'); button.append(check);
    button.addEventListener('click',()=>{selectedModel=model;renderModels();updateSummary();loadWheel(model);});
    list.append(button);
    thumbnail(model).then(src=>{if(src)img.src=src;else img.alt='3D preview unavailable';});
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

const vehicleApi = async (route, params={}) => {
  const query=new URLSearchParams(params); const response=await fetch('/api/wheel-size/'+route+'?'+query);
  const data=await response.json().catch(()=>({}));
  if(!response.ok) throw new Error(data?.details?.detail||data?.message||'Vehicle API error '+response.status);
  return Array.isArray(data)?data:Array.isArray(data.data)?data.data:Array.isArray(data.results)?data.results:[];
};
const optionName = item => typeof item==='string'?item:item?.name||item?.title||item?.label||item?.slug||item?.code||'';
const optionValue = item => typeof item==='string'?item:item?.slug||item?.id||item?.code||optionName(item).toLowerCase().replace(/\\s+/g,'-');
async function setPdsOptions(id,items,placeholder) {
  const el=byId(id); if(!el)return;
  await customElements.whenDefined('p-select'); await customElements.whenDefined('p-select-option');
  el.replaceChildren();
  const add=(value,label)=>{const o=document.createElement('p-select-option');o.value=String(value);o.textContent=label;el.append(o);};
  add('',placeholder); items.forEach(item=>add(optionValue(item),optionName(item)));
  el.value=''; el.setAttribute('value',''); el.disabled=!items.length;
}
async function resetVehicleChild(id,label){await setPdsOptions(id,[],label);}
async function loadMakes(){
  const make=byId('make-select'); make.disabled=true;
  try {
    const makes=await vehicleApi('makes',{region:'usdm'}); await setPdsOptions('make-select',makes,'Select manufacturer'); make.disabled=false;
  } catch(error){setText('vehicle-status-text','Vehicle API unavailable · '+error.message);}
}
async function onMakeChange(){
  const make=val('make-select'); await resetVehicleChild('vehicle-model','Select model'); await resetVehicleChild('vehicle-year','Select year'); await resetVehicleChild('vehicle-trim','All modifications / trims');
  vehicleLabel='Not selected'; if(!make){updateSummary();return;}
  try{const items=await vehicleApi('models',{region:'usdm',make});await setPdsOptions('vehicle-model',items,'Select model');byId('vehicle-model').disabled=false;setText('vehicle-status-text','Manufacturer selected · Select model');}catch(e){setText('vehicle-status-text','Model lookup unavailable · '+e.message);}
}
async function onModelChange(){
  const make=val('make-select'),model=val('vehicle-model'); await resetVehicleChild('vehicle-year','Select year');await resetVehicleChild('vehicle-trim','All modifications / trims');
  if(!make||!model)return;
  try{const items=await vehicleApi('years',{region:'usdm',make,model});await setPdsOptions('vehicle-year',items,'Select year');byId('vehicle-year').disabled=false;setText('vehicle-status-text','Model selected · Select year');}catch(e){setText('vehicle-status-text','Year lookup unavailable · '+e.message);}
}
async function onYearChange(){
  const make=val('make-select'),model=val('vehicle-model'),year=val('vehicle-year');await resetVehicleChild('vehicle-trim','All modifications / trims');
  if(!make||!model||!year)return;
  try{const items=await vehicleApi('modifications',{region:'usdm',make,model,year});await setPdsOptions('vehicle-trim',items,'All modifications / trims');byId('vehicle-trim').disabled=false;setText('vehicle-status-text','Vehicle selected · Fitment not checked');vehicleLabel=[year,make,model,val('vehicle-trim')].filter(Boolean).join(' ');updateSummary();}catch(e){setText('vehicle-status-text','Trim lookup unavailable · '+e.message);}
}
byId('make-select')?.addEventListener('change',onMakeChange);
byId('vehicle-model')?.addEventListener('change',onModelChange);
byId('vehicle-year')?.addEventListener('change',onYearChange);
byId('vehicle-trim')?.addEventListener('change',()=>{vehicleLabel=[val('vehicle-year'),val('make-select'),val('vehicle-model'),val('vehicle-trim')].filter(Boolean).join(' ');setText('vehicle-status-text','Vehicle selected · Fitment not checked');updateSummary();});
document.querySelectorAll('#front-diameter,#front-width,#front-offset,#front-pcd,#front-bore,#front-load,#rear-diameter,#rear-width,#rear-offset,#rear-pcd,#rear-bore,#rear-load').forEach(el=>el.addEventListener('change',updateSummary));
byId('same-spec')?.addEventListener('change',event=>{
 const rear=byId('rear-axle-block');rear?.classList.toggle('is-disabled',event.target.checked);
 rear?.querySelectorAll('p-input-text,p-select').forEach(field=>field.disabled=event.target.checked);
 updateSummary();
});
document.querySelectorAll('.colour-swatch').forEach(swatch=>swatch.addEventListener('click',()=>{
 document.querySelectorAll('.colour-swatch').forEach(item=>item.setAttribute('aria-pressed','false'));
 swatch.setAttribute('aria-pressed','true');selectedColour=swatch.dataset.colour;
 const tones={'Satin black':0x55585a,'Titanium grey':0x92999b,Silver:0xc8cbcc,Bronze:0x9a7958,Champagne:0xc7b79e};
 wheelScene?.setMaterial(tones[selectedColour]||0xc6c8c9,.38);setText('selected-colour',selectedColour);updateSummary();
}));
['surface-select','centre-cap'].forEach(id=>byId(id)?.addEventListener('change',updateSummary));
byId('engraving')?.addEventListener('input',updateSummary);
document.querySelectorAll('[data-edit-step]').forEach(button=>button.addEventListener('click',()=>showStep(Number(button.dataset.editStep))));
document.querySelectorAll('[data-skip-vehicle]').forEach(button=>button.addEventListener('click',()=>{vehicleLabel='Not selected · Fitment not checked';setText('vehicle-status-text','Vehicle skipped · Fitment not checked');showStep(2);}));
byId('back-button')?.addEventListener('click',()=>showStep(currentStep-1));
byId('next-button')?.addEventListener('click',()=>{
 if(currentStep===0&&!selectedModel){setText('action-detail','Select a wheel model before continuing.');return;}
 if(currentStep<4)showStep(currentStep+1);else setText('action-detail','Configuration reviewed · Fitment and engineering approval remain unverified.');
});
document.querySelector('[data-viewer="reset"]')?.addEventListener('click',()=>{if(selectedModel)loadWheel(selectedModel);});
showStep(0);
loadModelLibrary();
loadMakes();
