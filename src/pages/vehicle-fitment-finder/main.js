import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { Button } from '@fluentui/react-components';

const $ = (selector) => document.querySelector(selector);
const productActionRoots = [];
const state = { market: 'usdm', makes: [], models: [], years: [], variants: [], oem: [], vehicle: null, products: [], selected: null, report: null };
const MARKETS = [
  ['USA+ (USDM)','usdm'],['Canada (CDM)','cdm'],['Mexico (MXNDM)','mxndm'],['Central & South America (LADM)','ladm'],
  ['Europe (EUDM)','eudm'],['Russia+ (RUS)','rus'],['Japan (JDM)','jdm'],['China (CHDM)','chdm'],
  ['South Korea (SKDM)','skdm'],['Southeast Asia (SAM)','sam'],['Middle East (MEDM)','medm'],['North Africa (NADM)','nadm'],
  ['South Africa (SADM)','sadm'],['Oceania (AUDM)','audm']
];
const list = (value) => Array.isArray(value) ? value : Array.isArray(value?.data) ? value.data : Array.isArray(value?.results) ? value.results : [];
const label = (item) => typeof item === 'string' ? item : item?.name || item?.title || item?.label || item?.slug || item?.code || '';
const slug = (item) => typeof item === 'string' ? item.toLowerCase().replace(/\s+/g, '-') : item?.slug || item?.id || item?.code || label(item).toLowerCase().replace(/\s+/g, '-');
const first = (...values) => values.find((value) => value !== undefined && value !== null && value !== '') ?? '';
const num = (...values) => { for (const value of values) { if (value === '' || value == null) continue; const n = Number(value); if (Number.isFinite(n)) return n; } return null; };
function status(message, stateName='') { const el=$('#vf-data-status'); el.textContent=message; el.dataset.state=stateName; }
async function api(path, params={}) {
  const query = new URLSearchParams({ region: state.market, ...params });
  const response = await fetch('/api/wheel-size/' + path + '?' + query.toString(), { headers:{accept:'application/json'} });
  const data = await response.json().catch(()=>({}));
  if (!response.ok) throw new Error('Vehicle specifications are temporarily unavailable.');
  return data;
}
async function setSelect(element, items, placeholder) {
  if (element.localName === 'p-select') {
    await Promise.all(['p-select', 'p-select-option'].map((tag) => customElements.whenDefined(tag)));
    const fragment = document.createDocumentFragment();
    const empty = document.createElement('p-select-option');
    empty.value = '';
    empty.textContent = placeholder;
    fragment.append(empty);
    items.forEach((item) => {
      const option = document.createElement('p-select-option');
      option.value = String(slug(item));
      const logo = typeof item === 'object' ? first(item.logo, item.logo_url, item.image, item.image_url, item.icon) : '';
      if (logo && /^https?:\/\//i.test(String(logo))) {
        const image = document.createElement('img');
        image.src = String(logo);
        image.alt = '';
        image.loading = 'lazy';
        image.className = 'vf-make-logo';
        image.referrerPolicy = 'no-referrer';
        option.append(image);
      }
      option.append(document.createTextNode(label(item)));
      fragment.append(option);
    });
    element.replaceChildren(fragment);
    element.value = '';
    element.setAttribute('value', '');
    return;
  }
  const options = [new Option(placeholder,'')];
  items.forEach((item)=>options.push(new Option(label(item),String(slug(item)))));
  element.replaceChildren(...options);
  element.value='';
  element.disabled=true;
}
function enable(element, enabled) {
  element.disabled = !enabled;
  if (enabled) element.removeAttribute('disabled');
  else element.setAttribute('disabled', '');
}
function resetVehicleResults() {
  state.vehicle=null; state.oem=[]; state.selected=null; state.report=null; 
  $('#vf-oem').hidden=true; $('#vf-products').replaceChildren(); $('#vf-report-section').hidden=true;
  $('#vf-products-state').textContent='Select your exact vehicle to check the published OURANOS catalogue.';
}
function parseRim(source={}) {
  const nested = source?.rim && typeof source.rim === 'object' ? source.rim : {};
  const rimText = typeof source?.rim === 'string' ? source.rim : '';
  const raw = String(first(rimText, nested.size, nested.title, nested.oem_rim, source?.size, source?.title, source?.oem_rim, ''));
  const match = raw.match(/([\d.]+)\s*J?\s*[x×]\s*([\d.]+)(?:\s*ET\s*(-?[\d.]+))?/i);
  return {
    width: num(source?.rim_width, source?.width, nested.width, nested.rim_width, match?.[1]),
    diameter: num(source?.rim_diameter, source?.diameter, nested.diameter, nested.rim_diameter, match?.[2]),
    offset: num(source?.rim_offset, source?.offset, source?.et, nested.offset, nested.rim_offset, nested.et, match?.[3]),
  };
}
function axle(record, name) {
  const wheel = record?.[name] || record?.[name + '_wheel'] || record?.[name + 'Wheel'] || {};
  const rim = parseRim(wheel);
  const technical = record?.technical || record?.specifications || {};
  return {
    ...rim,
    pcd: first(wheel.bolt_pattern, wheel.pcd, technical.bolt_pattern, technical.pcd, record?.bolt_pattern, record?.pcd),
    bore: num(wheel.centre_bore, wheel.center_bore, wheel.cb, technical.centre_bore, technical.center_bore, technical.cb, record?.centre_bore, record?.center_bore, record?.cb),
    tire: first(wheel.tire_full, wheel.tire, ''),
  };
}
function fitmentType(record, item) {
  const source = String(first(item?.fitment_type, item?.type, item?.category, record?.fitment_type, record?.type, '')).toLowerCase();
  if (item?.is_stock === true || record?.is_stock === true || item?.is_oe === true || record?.is_oe === true || /\b(oe|oem|original|factory|stock)\b/.test(source)) return 'FACTORY';
  if (item?.is_upgrade === true || item?.is_plus_size === true || item?.is_recommended_for_winter === true || /upgrade|plus.?size|winter|optional/.test(source)) return 'UPGRADE';
  return 'OTHER';
}
function parseOem(records) {
  return records.flatMap((record) => {
    const wheels = record?.wheels || record?.fitments || record?.rims || [];
    const pairs = Array.isArray(wheels) && wheels.length ? wheels : [record];
    return pairs.map((item) => {
      const front = axle(item, 'front');
      const rearSource = item?.rear || item?.rear_wheel || item?.rearWheel || record?.rear || record?.rear_wheel;
      const rear = rearSource ? axle(item, 'rear') : { ...front };
      const technical = record?.technical || item?.technical || {};
      for (const spec of [front, rear]) {
        spec.pcd = first(spec.pcd, technical.bolt_pattern, technical.pcd, record?.bolt_pattern, record?.pcd);
        if (spec.bore === null) spec.bore = num(technical.centre_bore, technical.center_bore, technical.cb, record?.centre_bore, record?.center_bore, record?.cb);
      }
      return { type: fitmentType(record, item), front, rear, winter: item?.is_recommended_for_winter === true };
    }).filter((item) => item.front.diameter || item.front.width || item.rear.diameter || item.rear.width || item.front.pcd || item.front.bore);
  });
}
function renderOem() {
  const grid = $('#vf-oem-grid');
  grid.replaceChildren();
  const labels = { FACTORY: 'FACTORY / OEM', UPGRADE: 'UPGRADE', OTHER: 'OTHER / ALTERNATIVE' };
  state.oem.forEach((record, index) => {
    const card = document.createElement('article');
    card.className = 'vf-oem-card';
    card.dataset.type = record.type.toLowerCase();
    const header = document.createElement('div');
    header.className = 'vf-oem-card__header';
    const badge = document.createElement('span');
    badge.className = 'vf-oem-card__type';
    badge.dataset.type = record.type.toLowerCase();
    badge.textContent = labels[record.type] || labels.OTHER;
    const title = document.createElement('h4');
    title.textContent = 'Wheel configuration ' + String(index + 1).padStart(2, '0');
    header.append(badge, title);
    const axles = document.createElement('div');
    axles.className = 'vf-oem-card__axles';
    for (const position of ['front', 'rear']) {
      const spec = record[position];
      const panel = document.createElement('section');
      panel.className = 'vf-oem-card__axle';
      const axleTitle = document.createElement('span');
      axleTitle.textContent = position.toUpperCase() + ' AXLE';
      const size = document.createElement('strong');
      size.textContent = [spec.width !== null ? spec.width + 'J' : '', spec.diameter !== null ? '× ' + spec.diameter + ' in' : '', spec.offset !== null ? 'ET ' + spec.offset : ''].filter(Boolean).join(' ') || 'Not specified';
      const tire = document.createElement('p');
      tire.textContent = spec.tire ? 'Tyre ' + spec.tire : 'Tyre specification not supplied';
      const geometry = document.createElement('p');
      geometry.className = 'vf-oem-card__geometry';
      geometry.textContent = 'PCD ' + (spec.pcd || '—') + ' · Centre bore ' + (spec.bore ?? '—') + ' mm';
      panel.append(axleTitle, size, tire, geometry);
      axles.append(panel);
    }
    card.append(header, axles);
    grid.append(card);
  });
  $('#vf-oem-count').textContent = state.oem.length + ' CONFIGURATIONS';
  $('#vf-oem').hidden = !grid.children.length;
}
async function loadProducts() {
  $('#vf-products-state').textContent='Loading published OURANOS wheel products…';
  const all=[]; let page=1; let pages=1;
  do {
    const response=await fetch('/api/products?limit=100&page='+page,{headers:{accept:'application/json'}});
    if(!response.ok)throw new Error('OURANOS product catalogue is temporarily unavailable.');
    const data=await response.json(); all.push(...(Array.isArray(data.products)?data.products:[])); pages=Math.max(1,Number(data.pagination?.pages)||1); page++;
  } while(page<=pages && page<=20);
  state.products=all;
}
function parsePcd(value) {
  const match=String(value||'').replace(/[×\s]/g,'x').match(/(\d+)x([\d.]+)/i);
  return match?{holes:Number(match[1]),pcd:Number(match[2])}:null;
}
function compareAxle(productSpecs, vehicleSpec, position) {
  const options=productSpecs.filter((spec)=> {
    const axlePos=String(spec.axle_position||'staggered').toLowerCase();
    return axlePos===position || axlePos==='staggered' || axlePos==='square';
  });
  if(!options.length)return {state:'missing',reason:'No published '+position+' axle specification.'};
  const checks=options.map((spec)=>{
    const wheelPcd=(spec.pcd_holes&&spec.pcd_mm)?{holes:Number(spec.pcd_holes),pcd:Number(spec.pcd_mm)}:null;
    const vehiclePcd=parsePcd(vehicleSpec.pcd);
    const pcd=wheelPcd&&vehiclePcd?wheelPcd.holes===vehiclePcd.holes&&Math.abs(wheelPcd.pcd-vehiclePcd.pcd)<0.15:null;
    const bore=spec.center_bore_mm!=null&&vehicleSpec.bore!=null?Number(spec.center_bore_mm)>=Number(vehicleSpec.bore)-0.1:null;
    const diameter=spec.diameter_in!=null&&vehicleSpec.diameter!=null?Number(spec.diameter_in)>=Number(vehicleSpec.diameter):null;
    const offsetDelta=spec.offset_mm!=null&&vehicleSpec.offset!=null?Number(spec.offset_mm)-Number(vehicleSpec.offset):null;
    const widthDelta=spec.width_in!=null&&vehicleSpec.width!=null?Number(spec.width_in)-Number(vehicleSpec.width):null;
    const diameterDelta=spec.diameter_in!=null&&vehicleSpec.diameter!=null?Number(spec.diameter_in)-Number(vehicleSpec.diameter):null;
    const hardFail=pcd===false||bore===false;
    return {spec,pcd,bore,diameter,offsetDelta,widthDelta,diameterDelta,hardFail};
  });
  const viable=checks.filter((item)=>!item.hardFail);
  if(!viable.length)return {state:'incompatible',reason:position.toUpperCase()+' PCD or centre bore conflicts with the vehicle.',checks:checks[0]};
  const best=viable.find((item)=>item.pcd===true&&item.bore===true)||viable[0];
  const known=best.pcd!==null&&best.bore!==null;
  return {state:known&&best.pcd&&best.bore?'mounting_match':'incomplete',spec:best.spec,checks:best,reason:known?'PCD and centre bore are compatible.':'PCD or centre-bore data is incomplete.'};
}
function evaluateProduct(product) {
  const specs=Array.isArray(product.specs)?product.specs:[];
  if(!specs.length)return {status:'insufficient',label:'DATA INCOMPLETE',reason:'No active wheel specifications are published.'};
  const front=compareAxle(specs,state.oem[0]?.front||{},'front');
  const rear=compareAxle(specs,state.oem[0]?.rear||{},'rear');
  const checks={front:front.checks||null,rear:rear.checks||null};
  if(front.state==='incompatible'||rear.state==='incompatible')return {status:'incompatible',label:'NOT COMPATIBLE',reason:[front.reason,rear.reason].filter(Boolean).join(' '),checks};
  if(front.state==='missing'||rear.state==='missing')return {status:'insufficient',label:'DATA INCOMPLETE',reason:[front.reason,rear.reason].filter(Boolean).join(' '),checks};
  if(front.state!=='mounting_match'||rear.state!=='mounting_match')return {status:'review',label:'ENGINEERING REVIEW',reason:'Mounting data is incomplete. Engineering confirmation is required.',front:front.spec,rear:rear.spec,checks};
  return {status:'review',label:'ENGINEERING REVIEW REQUIRED',reason:'PCD and centre bore match the available vehicle reference. Offset, wheel width and diameter require vehicle-specific engineering review; brake, suspension, fender, tyre and load checks remain outstanding.',front:front.spec,rear:rear.spec,checks};
}
function renderProducts() {
  const root=$('#vf-products');productActionRoots.forEach((actionRoot)=>actionRoot.unmount());productActionRoots.length=0;root.replaceChildren();
  if(!state.oem.length){$('#vf-products-state').textContent='No usable factory wheel specifications were returned. No product compatibility conclusion can be made.';return;}
  const matches=state.products.map((product)=>({product,result:evaluateProduct(product)})).filter((item)=>item.result.status!=='incompatible');
  if(!matches.length){$('#vf-products-state').textContent='No published OURANOS products passed the available mounting checks. Contact OURANOS for an engineering assessment.';return;}
  $('#vf-products-state').textContent=matches.length+' published OURANOS product(s) have available specifications to review. Results are screening references, not final installation approval.';
  matches.forEach(({product,result})=>{
    const card=document.createElement('article');card.className='vf-product';
    const image=document.createElement('img');image.src=product.image_url||'/images/wheel-placeholder.svg';image.alt=product.product_name||'OURANOS wheel';image.loading='lazy';
    const body=document.createElement('div');body.className='vf-product__body';
    const tag=document.createElement('span');tag.className='vf-tag';tag.dataset.state=result.status==='review'?'review':'bad';tag.textContent=result.label;
    const heading=document.createElement('h3');heading.textContent=product.product_name||product.model||'OURANOS wheel';
    const desc=document.createElement('p');desc.textContent=product.summary||product.description||'OURANOS wheel specification';
    const details=document.createElement('div');details.className='vf-product__specs';
    const axleSummary=(name,spec,check,factory)=>spec?name+': '+spec.width_in+'J × '+spec.diameter_in+' in · ET '+spec.offset_mm+' (OEM '+(factory.width??'—')+'J × '+(factory.diameter??'—')+' in · ET '+(factory.offset??'—')+', PCD '+(check?.pcd===true?'PASS':check?.pcd===false?'FAIL':'—')+', CB '+(check?.bore===true?'PASS':check?.bore===false?'FAIL':'—')+', ΔW '+(check?.widthDelta==null?'—':(check.widthDelta>0?'+':'')+check.widthDelta)+', ΔD '+(check?.diameterDelta==null?'—':(check.diameterDelta>0?'+':'')+check.diameterDelta)+', ΔET '+(check?.offsetDelta==null?'—':(check.offsetDelta>0?'+':'')+check.offsetDelta)+' mm)':'';
    details.textContent=[axleSummary('Front',result.front,result.checks?.front,state.oem[0]?.front||{}),axleSummary('Rear',result.rear,result.checks?.rear,state.oem[0]?.rear||{}),result.reason].filter(Boolean).join(' | ');
    const actionMount=document.createElement('div');
    const actionRoot=createRoot(actionMount);productActionRoots.push(actionRoot);
    actionRoot.render(createElement(Button,{appearance:'primary',onClick:()=>selectProduct(product,result)},'Select for fitment report'));
    body.append(tag,heading,desc,details,actionMount);card.append(image,body);root.append(card);
  });
}
function selectProduct(product,result) {
  state.selected={product,result}; state.report={createdAt:new Date().toISOString(),vehicle:state.vehicle,market:state.market,originalSpecifications:state.oem,product:{id:product.id,name:product.product_name,model:product.model,construction:product.product_type,specifications:product.specs},assessment:{status:result.status,label:result.label,reason:result.reason,geometryChecks:result.checks||null},limitations:['Brake caliper clearance is not verified.','Suspension and fender clearance are not verified.','Tyre compatibility and rolling circumference require confirmation.','Vehicle axle load and wheel load rating must be confirmed.','Fastener seat, thread engagement and torque must be confirmed.','A larger wheel centre bore may require an approved hub-centric centring ring.']};
  renderReport();
  $('#vf-report-section').hidden=false;
  $('#vf-report-section').scrollIntoView({behavior:'smooth',block:'start'});
}
function renderReport() {
  const report=state.report;const root=$('#vf-report-content');root.replaceChildren();
  const checkLabel=(check)=>check?`PCD ${check.pcd===true?'PASS':check.pcd===false?'FAIL':'UNVERIFIED'} · Centre bore ${check.bore===true?'PASS':check.bore===false?'FAIL':'UNVERIFIED'} · Width Δ ${check.widthDelta==null?'UNVERIFIED':(check.widthDelta>0?'+':'')+check.widthDelta+' in'} · Diameter Δ ${check.diameterDelta==null?'UNVERIFIED':(check.diameterDelta>0?'+':'')+check.diameterDelta+' in'} · Offset Δ ${check.offsetDelta==null?'UNVERIFIED':(check.offsetDelta>0?'+':'')+check.offsetDelta+' mm'}`:'Not available';
  const rows=[['VEHICLE',report.vehicle.title],['MARKET',report.market.toUpperCase()],['VEHICLE SPECIFICATION', 'FACTORY REFERENCE DATA'],['OURANOS PRODUCT',report.product.name],['ASSESSMENT',report.assessment.label],['FRONT AXLE SCREEN',checkLabel(report.assessment.geometryChecks?.front)],['REAR AXLE SCREEN',checkLabel(report.assessment.geometryChecks?.rear)],['RESULT BASIS',report.assessment.reason],['REPORT DATE',new Date(report.createdAt).toLocaleString()]];
  const grid=document.createElement('div');grid.className='vf-report-grid';
  rows.forEach(([labelText,value])=>{const item=document.createElement('div');item.className='vf-report-item';const labelEl=document.createElement('span');labelEl.textContent=labelText;const strong=document.createElement('strong');strong.textContent=value||'—';item.append(labelEl,strong);grid.append(item);});
  const notes=document.createElement('p');notes.className='vf-disclaimer';notes.textContent=report.limitations.join(' ');
  root.append(grid,notes);
}
function downloadReport() {
  if(!state.report)return;
  const blob=new Blob([JSON.stringify(state.report,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='ouranos-vehicle-fitment-report.json';link.click();URL.revokeObjectURL(url);
}
async function loadMakes() {
  status('LOADING MANUFACTURERS');enable($('#vf-make'),false);
  try{state.makes=list(await api('makes'));await setSelect($('#vf-make'),state.makes,'Select manufacturer');enable($('#vf-make'),true);status('SELECT A MANUFACTURER','success');}
  catch{status('VEHICLE DATA UNAVAILABLE','error');$('#vf-message').textContent='Vehicle specifications are temporarily unavailable. Please try again later.';$('#vf-message').dataset.state='error';}
}
async function loadModels() {
  const make=$('#vf-make').value;await Promise.all([setSelect($('#vf-model'),[],'Select model'),setSelect($('#vf-year'),[],'Select year'),setSelect($('#vf-variant'),[],'Select exact modification')]);resetVehicleResults();if(!make)return;
  status('LOADING MODELS');
  try{state.models=list(await api('models',{make}));await setSelect($('#vf-model'),state.models,'Select model');enable($('#vf-model'),true);status('SELECT A MODEL','success');}
  catch{status('MODEL DATA UNAVAILABLE','error');$('#vf-message').textContent='Vehicle models are temporarily unavailable. Please try again later.';$('#vf-message').dataset.state='error';}
}
async function loadYears() {
  const make=$('#vf-make').value,model=$('#vf-model').value;await Promise.all([setSelect($('#vf-year'),[],'Select year'),setSelect($('#vf-variant'),[],'Select exact modification')]);resetVehicleResults();if(!make||!model)return;
  status('LOADING YEARS');
  try{state.years=list(await api('years',{make,model}));await setSelect($('#vf-year'),state.years,'Select year');enable($('#vf-year'),true);status('SELECT A MODEL YEAR','success');}
  catch{status('VEHICLE YEAR DATA UNAVAILABLE','error');$('#vf-message').textContent='Vehicle year information is temporarily unavailable. Please try again later.';$('#vf-message').dataset.state='error';}
}
async function loadVariants() {
  const make=$('#vf-make').value,model=$('#vf-model').value,year=$('#vf-year').value;await setSelect($('#vf-variant'),[],'Select exact modification');resetVehicleResults();if(!make||!model||!year)return;
  status('LOADING GENERATIONS & MODIFICATIONS');
  try{state.variants=list(await api('modifications',{make,model,year}));await setSelect($('#vf-variant'),state.variants,'Select exact modification');enable($('#vf-variant'),true);status('SELECT EXACT MODIFICATION','success');}
  catch{status('VEHICLE MODIFICATION DATA UNAVAILABLE','error');$('#vf-message').textContent='Vehicle modification details are temporarily unavailable. Please try again later.';$('#vf-message').dataset.state='error';}
}
async function loadVehicle() {
  const make=$('#vf-make').value,model=$('#vf-model').value,year=$('#vf-year').value,variant=$('#vf-variant').value;
  if(!make||!model||!year||!variant)return;
  status('RETRIEVING FACTORY SPECIFICATIONS');$('#vf-message').textContent='Retrieving OEM wheel data…';
  try{
    const data=await api('search/by_model',{make,model,year,modification:variant});
    state.oem=parseOem(list(data)).sort((a,b)=>(a.type==='FACTORY'?-1:0)-(b.type==='FACTORY'?-1:0));
    const makeName=label(state.makes.find((item)=>String(slug(item))===make)||make);
    const modelName=label(state.models.find((item)=>String(slug(item))===model)||model);
    const yearName=label(state.years.find((item)=>String(slug(item))===year)||year);
    const variantName=label(state.variants.find((item)=>String(slug(item))===variant)||variant);
    state.vehicle={make:makeName,model:modelName,year:yearName,variant:variantName,title:[yearName,makeName,modelName,variantName].filter(Boolean).join(' ')};
    if(!state.oem.length)throw new Error('No factory wheel specifications were returned for this exact vehicle. No compatibility conclusion can be made.');
    $('#vf-vehicle-title').textContent=state.vehicle.title;renderOem();status('FACTORY DATA RETRIEVED','success');
    $('#vf-message').textContent='Vehicle data retrieved. Checking the published OURANOS wheel catalogue…';$('#vf-message').dataset.state='success';
    if(!state.products.length)await loadProducts();
    renderProducts();
  }catch{status('FACTORY DATA UNAVAILABLE','error');$('#vf-message').textContent='Factory wheel specifications could not be retrieved for this vehicle. Please review your selection or try again later.';$('#vf-message').dataset.state='error';$('#vf-oem').hidden=true;}
}
async function decodeVin() {
  const vin=$('#vf-vin').value.trim().toUpperCase();
  if(!/^[A-HJ-NPR-Z0-9]{17}$/.test(vin)){$('#vf-vin-status').textContent='Enter a valid 17-character VIN. Letters I, O and Q are not used.';return;}
  if(state.market!=='usdm'){$('#vf-vin-status').textContent='VIN identification is available for supported US-market vehicles only. Select USDM to continue.';return;}
  const button=$('#vf-vin-decode');button.disabled=true;$('#vf-vin-status').textContent='DECODING VIN…';
  try{
    const response=await fetch('https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValuesExtended/'+encodeURIComponent(vin)+'?format=json');
    if(!response.ok)throw new Error('VIN service returned HTTP '+response.status);
    const payload=await response.json();const decoded=payload?.Results?.[0]||{};
    const makeName=String(decoded.Make||'').trim(),modelName=String(decoded.Model||'').trim(),yearName=String(decoded.ModelYear||'').trim(),trimName=String(decoded.Trim||decoded.Series||'').trim();
    if(!makeName||!modelName||!yearName)throw new Error('VIN decoder did not return a complete make, model and year. Select the vehicle manually.');
    const match=(items,name)=>{const normalized=String(name).toLowerCase().replace(/[^a-z0-9]/g,'');const found=items.filter(item=>label(item).toLowerCase().replace(/[^a-z0-9]/g,'')===normalized);return found.length===1?found[0]:null;};
    const make=match(state.makes,makeName);
    if(!make){$('#vf-vin-status').textContent='VIN decoded as '+[yearName,makeName,modelName,trimName].filter(Boolean).join(' ')+'. Select the matching manufacturer manually.';return;}
    $('#vf-make').value=String(slug(make));await loadModels();
    const model=match(state.models,modelName);if(!model){$('#vf-vin-status').textContent='VIN decoded. Select the matching model manually.';return;}
    $('#vf-model').value=String(slug(model));await loadYears();
    const year=match(state.years,yearName);if(!year){$('#vf-vin-status').textContent='VIN decoded. Select the model year manually.';return;}
    $('#vf-year').value=String(slug(year));await loadVariants();
    const variant=trimName?match(state.variants,trimName):null;
    if(variant){$('#vf-variant').value=String(slug(variant));await loadVehicle();$('#vf-vin-status').textContent='VIN decoded. Review the selected modification and OEM data before proceeding.';}
    else $('#vf-vin-status').textContent='VIN decoded as '+[yearName,makeName,modelName,trimName].filter(Boolean).join(' ')+'. Confirm the exact generation / modification manually.';
  }catch{$('#vf-vin-status').textContent='VIN identification is temporarily unavailable. Please select your vehicle manually.';}
  finally{button.disabled=false;}
}
$('#vf-market').addEventListener('change',async()=>{state.market=$('#vf-market').value;resetVehicleResults();await Promise.all([setSelect($('#vf-make'),[],'Select manufacturer'),setSelect($('#vf-model'),[],'Select model'),setSelect($('#vf-year'),[],'Select year'),setSelect($('#vf-variant'),[],'Select exact modification')]);await loadMakes();});
$('#vf-make').addEventListener('change',(event)=>{ $('#vf-make').value=String(event.detail?.value??event.target.value??''); loadModels(); });$('#vf-model').addEventListener('change',loadYears);$('#vf-year').addEventListener('change',loadVariants);$('#vf-variant').addEventListener('change',loadVehicle);
$('#vf-vin-decode').addEventListener('click',decodeVin);
$('#vf-download').addEventListener('click',downloadReport);$('#vf-print').addEventListener('click',()=>window.print());
$('#vf-enquiry-form').addEventListener('submit',async(event)=>{
  event.preventDefault();if(!state.report||!state.selected)return;
  const form=event.currentTarget;const values=Object.fromEntries(new FormData(form).entries());const button=form.querySelector('button[type=submit]');const output=$('#vf-enquiry-status');
  button.disabled=true;output.textContent='Submitting your engineering enquiry…';
  try{
    const response=await fetch('/api/fitment-requests',{method:'POST',headers:{'content-type':'application/json',accept:'application/json'},body:JSON.stringify({
      customer:{name:values.name,email:values.email,phone:values.phone,company:values.company},
      vehicle:state.report.vehicle,market:state.market,product_id:state.selected.product.id,
      product_name:state.selected.product.product_name,product_model:state.selected.product.model,
      product_type:state.selected.product.product_type,assessment:state.report.assessment,
      wheel_specs:state.selected.product.specs,report:state.report,notes:values.notes,
      consent:values.consent==='on',website:values.website
    })});
    const data=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(data.message||data.error||'Your enquiry could not be submitted.');
    output.textContent='Enquiry received. Reference: '+data.reference+'. OURANOS will review the submitted details.';
    form.reset();
  }catch(error){output.textContent=error.message||'Submission failed. Please try again.';}
  finally{button.disabled=false;}
});
MARKETS.forEach(([name,code])=>$('#vf-market').add(new Option(name,code)));
$('#vf-market').value=state.market;
loadMakes();
