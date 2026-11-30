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
  const axle = (prefix) => [val(prefix+'-width') ? val(prefix+'-width')+'J' : '',val(prefix+'-diameter') ? '×'+val(prefix+'-diameter') : '',val(prefix+'-offset') ? 'ET'+val(prefix+'-offset') : '',val(prefix+'-pcd') ? 'PCD '+val(prefix+'-pcd') : '',val(prefix+'-bore') ? 'CB '+val(prefix+'-bore') : '',val(prefix+'-load') ? val(prefix+'-load')+' kg' : ''].filter(Boolean).join(' · ');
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
  panels.forEach((panel, index) => { const active = index === currentStep; panel.hidden = !active; panel.classList.toggle('is-active', active); });
  setStepState(currentStep);
  setText('process-title', titles[currentStep]);
  setText('step-count', String(currentStep + 1).padStart(2, '0') + ' / 05');
  byId('back-button').disabled = currentStep === 0;
  if (currentStep === 0) byId('back-button').setAttribute('disabled', '');
  else byId('back-button').removeAttribute('disabled');
  byId('next-button').textContent = currentStep === 4 ? 'Prepare specification' : 'Continue';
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
function filteredModels(){
 const q=String(val('model-search')||'').trim().toLowerCase(),sort=val('model-sort')||'newest';
 const rows=modelLibrary.filter(m=>!q||[m.name,m.key].some(v=>String(v||'').toLowerCase().includes(q)));
 rows.sort((x,y)=>sort==='name'?String(x.name).localeCompare(String(y.name)):sort==='size'?(Number(y.size)||0)-(Number(x.size)||0):new Date(y.uploaded||0)-new Date(x.uploaded||0));
 return rows;
}
let modelPage=0;
const MODELS_PER_PAGE=5;
async function renderModels(){
 const list=byId('model-options');list.replaceChildren();
 const rows=filteredModels(),pages=Math.max(1,Math.ceil(rows.length/MODELS_PER_PAGE));
 modelPage=Math.max(0,Math.min(modelPage,pages-1));
 setText('model-count',rows.length+' / '+modelLibrary.length+' MODELS');
 setText('model-results-label',rows.length?'Showing '+(modelPage*5+1)+'–'+Math.min(modelPage*5+5,rows.length)+' of '+rows.length+' models':'No models found');
 setText('model-page-label','PAGE '+(modelPage+1)+' / '+pages);
 byId('model-prev').disabled=modelPage===0;byId('model-next').disabled=modelPage>=pages-1;
 const THREE=await import('https://esm.sh/three@0.170.0');
 const {GLTFLoader}=await import('https://esm.sh/three@0.170.0/examples/jsm/loaders/GLTFLoader.js');
 async function thumbnail(model){
  if(model.thumbnail)return model.thumbnail;
  try{
   const response=await fetch(model.url);if(!response.ok)throw Error('thumbnail download failed');
   const buffer=await response.arrayBuffer(),gltf=await new GLTFLoader().parseAsync(buffer,new URL('.',new URL(model.url,location.origin)).href);
   const scene=new THREE.Scene();scene.add(new THREE.HemisphereLight(0xffffff,0x333333,2));
   const light=new THREE.DirectionalLight(0xffffff,3);light.position.set(3,4,5);scene.add(light);
   const object=gltf.scene;scene.add(object);const box=new THREE.Box3().setFromObject(object),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());object.position.sub(center);
   const camera=new THREE.PerspectiveCamera(35,4/3,.1,100);const max=Math.max(size.x,size.y,size.z)||1;camera.position.set(max*1.4,max*1.1,max*1.7);camera.lookAt(0,0,0);
   const canvas=document.createElement('canvas');canvas.width=240;canvas.height=180;
   const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});renderer.setSize(240,180,false);renderer.setPixelRatio(1);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.render(scene,camera);
   const src=canvas.toDataURL('image/webp',.8);renderer.dispose();renderer.forceContextLoss?.();scene.clear();model.thumbnail=src;return src;
  }catch(e){console.warn('GLB thumbnail unavailable',model.name,e);return '';}
 }
 const visible=rows.slice(modelPage*5,modelPage*5+5);
 for(const model of visible){
  const button=document.createElement('p-button');button.setAttribute('variant',selectedModel?.key===model.key?'primary':'secondary');button.className='model-option';button.type='button';
  const content=document.createElement('span');content.className='model-option-content';
  const img=document.createElement('img');img.className='model-option-thumb';img.alt=model.name+' wheel preview';img.loading='lazy';
  const copy=document.createElement('span');copy.className='model-option-copy';const name=document.createElement('strong');name.textContent=model.name;
  const meta=document.createElement('small');meta.textContent=[Math.max(1,Math.round((Number(model.size)||0)/1024))+' KB','GLB MODEL'].join(' · ');
  copy.append(name,meta);content.append(img,copy);button.append(content);
  const check=document.createElement('p-icon');check.setAttribute('name','check');check.setAttribute('size','small');button.append(check);
  button.addEventListener('click',()=>{selectedModel=model;renderModels();updateSummary();loadWheel(model);});
  list.append(button);
  const src=await thumbnail(model);if(src)img.src=src;else{img.hidden=true;img.alt='Preview unavailable';}
 }
}
async function loadModelLibrary() {
  const list = byId('model-options');
  try {
    const response = await fetch('/api/models', { cache: 'no-cache' });
    if (!response.ok) throw new Error('Model API HTTP ' + response.status);
    const data = await response.json();
    modelLibrary = Array.isArray(data.models) ? data.models : []; modelPage=0;
    if (!modelLibrary.length) { list.textContent = 'No GLB models found in ouranos-media/models/.'; return; }
    selectedModel = modelLibrary[0];
    renderModels();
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
const optionValue = item => typeof item==='string'?item:item?.slug||item?.id||item?.code||optionName(item).toLowerCase().replace(/\s+/g,'-');
async function setPdsOptions(id,items,placeholder) {
  const el=byId(id); if(!el)return;
  await customElements.whenDefined('p-select'); await customElements.whenDefined('p-select-option');
  el.replaceChildren();
  const add=(value,label)=>{const o=document.createElement('p-select-option');o.value=String(value);o.textContent=label;el.append(o);};
  add('',placeholder); items.forEach(item=>add(optionValue(item),optionName(item)));
  el.value=''; el.setAttribute('value',''); el.disabled=!items.length;
}
async function resetVehicleChild(id,label){await setPdsOptions(id,[],label);}
async function loadMarkets(){
 const select=byId('market-select');if(!select)return;
 try{
  const rows=await vehicleApi('regions');
  await setPdsOptions('market-select',rows,'Select market');
  const preferred=rows.find(x=>String(optionValue(x)).toLowerCase()==='usdm')||rows.find(x=>/united states/i.test(optionName(x)));
  const value=preferred?optionValue(preferred):'usdm';
  select.value=String(value);select.setAttribute('value',String(value));select.disabled=false;
  await loadMakes();
 }catch(error){setText('vehicle-status-text','Market list unavailable · '+error.message);select.disabled=false;}
}
async function loadMakes(){
  const make=byId('make-select'); make.disabled=true;
  try {
    const makes=await vehicleApi('makes',{region:val('market-select')||'usdm'}); await setPdsOptions('make-select',makes,'Select manufacturer');
    const marks={audi:'audi',bmw:'bmw','mercedes-benz':'mercedesbenz','mercedes benz':'mercedesbenz',porsche:'porsche',volkswagen:'volkswagen',toyota:'toyota',honda:'honda',nissan:'nissan',ford:'ford',chevrolet:'chevrolet',lexus:'lexus',subaru:'subaru',mazda:'mazda',hyundai:'hyundai',kia:'kia',volvo:'volvo',tesla:'tesla',mini:'mini',mclaren:'mclaren',bentley:'bentley',ferrari:'ferrari',lamborghini:'lamborghini'};
    [...make.querySelectorAll('p-select-option')].forEach(option=>{const item=makes.find(x=>String(optionValue(x))===option.value);const key=String(optionName(item)).toLowerCase();const icon=marks[key];if(!icon)return;const img=document.createElement('img');img.className='manufacturer-option-mark';img.src='https://cdn.simpleicons.org/'+icon;img.alt='';img.setAttribute('aria-hidden','true');img.onerror=()=>img.remove();option.prepend(img);});
    make.disabled=false;
  } catch(error){setText('vehicle-status-text','Vehicle API unavailable · '+error.message);}
}
async function onMakeChange(){
  const make=val('make-select'); await resetVehicleChild('vehicle-model','Select model'); await resetVehicleChild('vehicle-year','Select year'); await resetVehicleChild('vehicle-trim','All modifications / trims');
  vehicleLabel='Not selected'; if(!make){updateSummary();return;}
  try{const items=await vehicleApi('models',{region:val('market-select')||'usdm',make});await setPdsOptions('vehicle-model',items,'Select model');byId('vehicle-model').disabled=false;setText('vehicle-status-text','Manufacturer selected · Select model');}catch(e){setText('vehicle-status-text','Model lookup unavailable · '+e.message);}
}
async function onModelChange(){
  const make=val('make-select'),model=val('vehicle-model'); await resetVehicleChild('vehicle-year','Select year');await resetVehicleChild('vehicle-trim','All modifications / trims');
  if(!make||!model)return;
  try{const items=await vehicleApi('years',{region:val('market-select')||'usdm',make,model});await setPdsOptions('vehicle-year',items,'Select year');byId('vehicle-year').disabled=false;setText('vehicle-status-text','Model selected · Select year');}catch(e){setText('vehicle-status-text','Year lookup unavailable · '+e.message);}
}
async function onYearChange(){
  const make=val('make-select'),model=val('vehicle-model'),year=val('vehicle-year');await resetVehicleChild('vehicle-trim','All modifications / trims');
  if(!make||!model||!year)return;
  try{const items=await vehicleApi('modifications',{region:val('market-select')||'usdm',make,model,year});await setPdsOptions('vehicle-trim',items,'All modifications / trims');byId('vehicle-trim').disabled=false;setText('vehicle-status-text','Vehicle selected · Fitment not checked');vehicleLabel=[year,make,model,val('vehicle-trim')].filter(Boolean).join(' ');updateSummary();}catch(e){setText('vehicle-status-text','Trim lookup unavailable · '+e.message);}
}
function fitmentSide(record,axle){
 const s=record?.[axle]||record?.[axle+'_wheel']||record?.[axle+'Wheel']||{},r=s.rim||s.wheel||s,t=record.technical||record.specifications||{};
 const size=String(r.size||r.title||s.oem_rim||'').match(/([\d.]+)\s*J?\s*[x×]\s*([\d.]+)(?:\s*ET\s*(-?[\d.]+))?/i)||[];
 return {width:r.width||r.rim_width||s.rim_width||size[1]||'',diameter:r.diameter||r.rim_diameter||s.rim_diameter||size[2]||'',offset:r.offset||r.rim_offset||r.et||s.rim_offset||size[3]||'',pcd:r.bolt_pattern||r.pcd||s.bolt_pattern||t.bolt_pattern||t.pcd||'',bore:r.centre_bore||r.center_bore||r.cb||s.centre_bore||t.centre_bore||'',load:r.load||r.load_capacity||s.load_kg||record.load_kg||''};
}
function renderFitments(records){
 const rows=byId('fitment-rows');rows.replaceChildren();const packages=[];
 for(const record of records){
  let sets=record.wheels||record.fitments||record.rims||record.wheel_pairs||[];
  if(!Array.isArray(sets))sets=[sets];
  if(!sets.length)sets=[record];
  for(const p of sets){
   const front=fitmentSide(p,'front'),rear=fitmentSide(p,'rear');
   const type=String(p.fitment_type||p.type||record.fitment_type||record.type||'OTHER').toUpperCase();
   packages.push({front,rear,type:/OE|OEM|FACTORY|ORIGINAL/.test(type)?'OE':/UPGRADE|ALTERNATIVE|AFTERMARKET/.test(type)?'UPGRADE':'OTHER'});
  }
 }
 setText('fitment-count',packages.length+' RESULTS');
 byId('fitment-table-wrap').hidden=!packages.length;byId('fitment-empty').hidden=!!packages.length;
 if(!packages.length){setText('fitment-empty','No OE or alternative wheel specifications were returned for this vehicle.');return;}
 packages.forEach((p,i)=>{
  const tr=document.createElement('tr');
  const fmt=s=>[s.width?s.width+'J':'',s.diameter?'×'+s.diameter:'',s.offset?'ET'+s.offset:''].filter(Boolean).join(' ')||'—';
  [p.type,fmt(p.front),fmt(p.rear)].forEach((v,j)=>{const td=document.createElement('td');td.textContent=v;if(j===0)td.className='fitment-type';tr.append(td);});
  const td=document.createElement('td'),btn=document.createElement('p-button');btn.setAttribute('variant','secondary');btn.type='button';btn.textContent='Select';
  btn.addEventListener('click',()=>{selectedFitment={...p};for(const axle of ['front','rear'])for(const key of ['diameter','width','offset','pcd','bore','load']){const el=byId(axle+'-'+key);if(el){el.value=p[axle][key]??'';el.setAttribute('value',p[axle][key]??'');}}setText('front-source','REFERENCE · '+p.type);setText('rear-source','REFERENCE · '+p.type);setText('fitment-selection-text',p.type+' selected · Front '+fmt(p.front)+' · Rear '+fmt(p.rear));byId('fitment-selection').hidden=false;setText('vehicle-status-text','Wheel Size API specification selected · Ready to continue');updateSummary();});
  td.append(btn);tr.append(td);rows.append(tr);
 });
}
let selectedFitment=null;
async function searchVehicleFitment(){
 const make=val('make-select'),model=val('vehicle-model'),year=val('vehicle-year'),trim=val('vehicle-trim');
 if(!make||!model||!year)return;
 setText('vehicle-status-text','Searching OE and alternative fitment data…');
 try{
  const data=await vehicleApi('search/by_model',{region:val('market-select')||'usdm',make,model,year,...(trim?{modification:trim}:{})});
  const records=Array.isArray(data)?data:Array.isArray(data.data)?data.data:Array.isArray(data.results)?data.results:[];
  renderFitments(records);
  vehicleLabel=[year,make,model,trim].filter(Boolean).join(' ');
  setText('vehicle-status-text',records.length?'Fitment data loaded · Select a specification':'No fitment records · You may enter dimensions manually');
  updateSummary();
 }catch(e){setText('vehicle-status-text','Fitment lookup unavailable · '+e.message);setText('fitment-empty','Could not retrieve vehicle specifications. You can continue with manual dimensions.');byId('fitment-empty').hidden=false;}
}
byId('make-select')?.addEventListener('change',onMakeChange);
byId('vehicle-model')?.addEventListener('change',onModelChange);
byId('vehicle-year')?.addEventListener('change',async()=>{
 selectedFitment=null;byId('fitment-selection').hidden=true;
 await onYearChange();
 await searchVehicleFitment();
});
byId('vehicle-trim')?.addEventListener('change',async()=>{
 selectedFitment=null;byId('fitment-selection').hidden=true;
 vehicleLabel=[val('vehicle-year'),val('make-select'),val('vehicle-model'),val('vehicle-trim')].filter(Boolean).join(' ');
 await searchVehicleFitment();
 updateSummary();
});
document.querySelectorAll('#front-diameter,#front-width,#front-offset,#front-pcd,#front-bore,#front-load,#rear-diameter,#rear-width,#rear-offset,#rear-pcd,#rear-bore,#rear-load').forEach(el=>el.addEventListener('change',updateSummary));
byId('same-spec')?.addEventListener('change',event=>{
 const rear=byId('rear-axle-block');rear?.classList.toggle('is-disabled',event.target.checked);
 rear?.querySelectorAll('p-input-text,p-select').forEach(field=>field.disabled=event.target.checked);
 updateSummary();
});
document.querySelectorAll('.colour-swatch').forEach(swatch=>swatch.addEventListener('click',()=>{
 document.querySelectorAll('.colour-swatch').forEach(item=>item.setAttribute('aria-pressed','false'));
 swatch.setAttribute('aria-pressed','true');selectedColour=swatch.dataset.colour;persistConfiguration();
 const tones={'Satin black':0x55585a,'Titanium grey':0x92999b,Silver:0xc8cbcc,Bronze:0x9a7958,Champagne:0xc7b79e};
 wheelScene?.setMaterial(tones[selectedColour]||0xc6c8c9,.38);setText('selected-colour',selectedColour);updateSummary();
}));
['surface-select','centre-cap'].forEach(id=>byId(id)?.addEventListener('change',updateSummary));
byId('engraving')?.addEventListener('input',updateSummary);
byId('model-search')?.addEventListener('input',()=>{modelPage=0;renderModels();});
byId('model-sort')?.addEventListener('change',()=>{modelPage=0;renderModels();});
byId('model-prev')?.addEventListener('click',()=>{modelPage=Math.max(0,modelPage-1);renderModels();});
byId('model-next')?.addEventListener('click',()=>{modelPage++;renderModels();});
document.querySelectorAll('[data-edit-step]').forEach(button=>button.addEventListener('click',()=>showStep(Number(button.dataset.editStep))));
document.querySelectorAll('[data-skip-vehicle]').forEach(button=>button.addEventListener('click',()=>{vehicleLabel='Not selected · Fitment not checked';setText('vehicle-status-text','Vehicle skipped · Fitment not checked');showStep(2);}));
// Capture composed clicks from the PDS custom element, including its shadow-root button.
document.addEventListener('click', event => {
 const back = byId('back-button');
 if (back && currentStep > 0 && event.composedPath().includes(back)) {
  event.preventDefault();
  showStep(currentStep - 1);
 }
}, true);
byId('market-select')?.addEventListener('change',async()=>{await loadMakes();await resetVehicleChild('vehicle-model','Select model');await resetVehicleChild('vehicle-year','Select year');await resetVehicleChild('vehicle-trim','All modifications / trims');vehicleLabel='Not selected';updateSummary();});
byId('next-button')?.addEventListener('click',()=>{
 if(currentStep===1 && val('make-select') && val('vehicle-model') && val('vehicle-year') && !selectedFitment && !byId('fitment-table-wrap').hidden) {
  setText('vehicle-status-text','Select an available OE or alternative wheel specification before continuing.');
  byId('fitment-table-wrap').scrollIntoView({behavior:'smooth',block:'center'});
  return;
 }
 if(currentStep===0&&!selectedModel){setText('action-detail','Select a wheel model before continuing.');return;}
 if(currentStep<4)showStep(currentStep+1);else {
 const customerName=val('customer-name').trim(),customerEmail=val('customer-email').trim();
 if(!customerName||! /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(customerEmail)){
  setText('action-detail','Enter a valid name and email address before preparing the specification.');
  byId(!customerName?'customer-name':'customer-email')?.scrollIntoView({behavior:'smooth',block:'center'});
  return;
 }
 const payload={wheel_model:selectedModel?.name||'',model_asset:selectedModel?.key||'',vehicle:vehicleLabel,fitment_type:selectedFitment?.type||null,front:Object.fromEntries(['diameter','width','offset','pcd','bore','load'].map(k=>[k,val('front-'+k)||null])),rear:Object.fromEntries(['diameter','width','offset','pcd','bore','load'].map(k=>[k,val('rear-'+k)||null])),finish:{colour:selectedColour,surface:val('surface-select'),centre_cap:val('centre-cap'),engraving:val('engraving'),special_request:val('finish-notes')},vehicle_modifications:val('vehicle-mods'),bespoke_requirements:val('special-requests'),customer:{name:val('customer-name'),email:val('customer-email')},fitment_status:'Pending engineering review'};
 const box=byId('submission-message');if(box){box.hidden=false;box.replaceChildren();const msg=document.createElement('p');msg.textContent='Configuration prepared. It has not been transmitted. Copy or download this file for engineering review.';const copy=document.createElement('p-button');copy.textContent='Copy configuration';copy.setAttribute('variant','primary');copy.addEventListener('click',()=>navigator.clipboard.writeText(JSON.stringify(payload,null,2)).then(()=>copy.textContent='Copied'));const download=document.createElement('p-button');download.textContent='Download JSON';download.setAttribute('variant','secondary');download.addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='ouranos-wheel-configuration.json';a.click();URL.revokeObjectURL(url);});box.append(msg,copy,download);}
 setText('action-detail','Configuration prepared · Pending engineering review.');
 }
});
document.querySelector('[data-viewer="reset"]')?.addEventListener('click',()=>{if(selectedModel)loadWheel(selectedModel);});

const persistedIds=['front-diameter','front-width','front-offset','front-pcd','front-bore','front-load','rear-diameter','rear-width','rear-offset','rear-pcd','rear-bore','rear-load','surface-select','centre-cap','engraving','finish-notes','vehicle-mods','special-requests','customer-name','customer-email'];
function restoreConfiguration(){
 try{const saved=JSON.parse(localStorage.getItem('ouranos-studio-config-v1')||'null');if(!saved)return;
  for(const id of persistedIds){const el=byId(id);if(el&&saved[id]!==undefined){el.value=saved[id];el.setAttribute('value',saved[id]);}}
  if(saved.colour){selectedColour=saved.colour;document.querySelectorAll('.colour-swatch').forEach(el=>{const active=el.dataset.colour===selectedColour;el.setAttribute('aria-pressed',String(active));el.classList.toggle('is-selected',active);});setText('selected-colour',selectedColour);}
 }catch(error){console.warn('Could not restore saved studio configuration',error);}
}
function persistConfiguration(){
 try{const saved={colour:selectedColour};for(const id of persistedIds)saved[id]=val(id);localStorage.setItem('ouranos-studio-config-v1',JSON.stringify(saved));}catch(error){console.warn('Could not save studio configuration',error);}
}

restoreConfiguration();
document.querySelectorAll('.studio-config p-input-text,.studio-config p-input-email,.studio-config p-input-number,.studio-config p-select,.studio-config p-textarea').forEach(el=>{el.addEventListener('input',persistConfiguration);el.addEventListener('change',persistConfiguration);});
showStep(0);
loadModelLibrary();
loadMarkets();
