import './style.css';

const $ = (selector) => document.querySelector(selector);
const state = { market: 'usdm', makes: [], models: [], years: [], variants: [], oem: [], vehicle: null, vehicleSource: 'wheel-size-api', products: [], selected: null, report: null };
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
function status(message, stateName='') { const el=$('#vf-api-status'); el.textContent=message; el.dataset.state=stateName; }
async function api(path, params={}) {
  const query = new URLSearchParams({ region: state.market, ...params });
  const response = await fetch('/api/wheel-size/' + path + '?' + query.toString(), { headers:{accept:'application/json'} });
  const data = await response.json().catch(()=>({}));
  if (!response.ok) throw new Error(data?.message || data?.details?.message || data?.error || 'Vehicle data is unavailable.');
  return data;
}
function setSelect(element, items, placeholder) {
  const options = [new Option(placeholder,'')];
  items.forEach((item)=>options.push(new Option(label(item),String(slug(item)))));
  element.replaceChildren(...options);
  element.value='';
  element.disabled=true;
}
function enable(element, enabled) { element.disabled=!enabled; }
function resetVehicleResults() {
  state.vehicle=null; state.oem=[]; state.selected=null; state.report=null; state.vehicleSource='wheel-size-api';
  $('#vf-oem').hidden=true; $('#vf-products').replaceChildren(); $('#vf-report-section').hidden=true;
  $('#vf-products-state').textContent='Select your exact vehicle to check the published OURANOS catalogue.';
}
function parseRim(source={}) {
  const rim=source?.rim || source?.wheel || source || {};
  const raw=String(first(rim.size,rim.title,rim.oem_rim,''));
  const match=raw.match(/([\d.]+)\s*J?\s*[x×]\s*([\d.]+)(?:\s*ET\s*(-?[\d.]+))?/i);
  return { width:num(rim.width,rim.rim_width,match?.[1]), diameter:num(rim.diameter,rim.rim_diameter,match?.[2]), offset:num(rim.offset,rim.rim_offset,rim.et,match?.[3]) };
}
function axle(record, name) {
  const wheel=record?.[name] || record?.[name+'_wheel'] || record?.[name+'Wheel'] || {};
  const rim=parseRim(wheel); const tech=record?.technical || record?.specifications || {};
  return { ...rim, pcd:first(wheel.bolt_pattern,wheel.pcd,tech.bolt_pattern,tech.pcd,record?.bolt_pattern,record?.pcd), bore:num(wheel.centre_bore,wheel.center_bore,wheel.cb,tech.centre_bore,tech.center_bore,tech.cb,record?.centre_bore,record?.center_bore,record?.cb) };
}
function parseOem(records) {
  return records.flatMap((record)=>{
    const wheels=record?.wheels || record?.fitments || record?.rims || [];
    return (Array.isArray(wheels)&&wheels.length?wheels:[record]).map((item)=>{
      const front=axle(item,'front');
      const rearSource=item?.rear || item?.rear_wheel || item?.rearWheel || record?.rear || record?.rear_wheel;
      const rear=rearSource?axle(item,'rear'):{...front};
      const tech=record?.technical || item?.technical || {};
      for(const spec of [front,rear]) { spec.pcd=first(spec.pcd,tech.bolt_pattern,tech.pcd,record?.bolt_pattern,record?.pcd); if(spec.bore===null)spec.bore=num(tech.centre_bore,tech.center_bore,tech.cb,record?.centre_bore,record?.center_bore,record?.cb); }
      const type=record?.is_oe || /oe|oem|original|factory/i.test(String(first(item?.type,record?.type,'')))?'ORIGINAL':'ALTERNATIVE';
      return {type,front,rear};
    }).filter((item)=>item.front.diameter||item.front.width||item.rear.diameter||item.rear.width);
  });
}
function renderOem() {
  const grid=$('#vf-oem-grid'); grid.replaceChildren();
  state.oem.forEach((record)=>{
    for(const position of ['front','rear']) {
      const spec=record[position]; if(!spec.diameter&&!spec.width&&!spec.pcd&&!spec.bore)continue;
      const card=document.createElement('article');card.className='vf-oem-card';
      const title=document.createElement('h4');title.textContent=(record.sourceLabel || (record.type==='ORIGINAL'?'FACTORY':'ALTERNATIVE'))+' / '+position.toUpperCase();
      const size=document.createElement('strong');size.textContent=[spec.width?spec.width+'J':'',spec.diameter?'× '+spec.diameter+' in':'',spec.offset!==null?'ET '+spec.offset:''].filter(Boolean).join(' ')||'Dimensions not supplied';
      const details=document.createElement('p');details.textContent='PCD '+(spec.pcd||'—')+' · Centre bore '+(spec.bore??'—')+' mm';
      card.append(title,size,details);grid.append(card);
    }
  });
  $('#vf-oem-count').textContent=state.oem.length+' CONFIGURATIONS';
  $('#vf-oem').hidden=!grid.children.length;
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
  const root=$('#vf-products');root.replaceChildren();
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
    const choose=document.createElement('button');choose.className='vf-button vf-button--primary';choose.type='button';choose.textContent='Select for fitment report';
    choose.addEventListener('click',()=>selectProduct(product,result));
    body.append(tag,heading,desc,details,choose);card.append(image,body);root.append(card);
  });
}
function selectProduct(product,result) {
  state.selected={product,result}; state.report={createdAt:new Date().toISOString(),vehicle:state.vehicle,vehicleSource:state.vehicleSource,market:state.market,originalSpecifications:state.oem,product:{id:product.id,name:product.product_name,model:product.model,construction:product.product_type,specifications:product.specs},assessment:{status:result.status,label:result.label,reason:result.reason,geometryChecks:result.checks||null},limitations:['Brake caliper clearance is not verified.','Suspension and fender clearance are not verified.','Tyre compatibility and rolling circumference require confirmation.','Vehicle axle load and wheel load rating must be confirmed.','Fastener seat, thread engagement and torque must be confirmed.','A larger wheel centre bore may require an approved hub-centric centring ring.']};
  renderReport();
  $('#vf-report-section').hidden=false;
  $('#vf-report-section').scrollIntoView({behavior:'smooth',block:'start'});
}
function renderReport() {
  const report=state.report;const root=$('#vf-report-content');root.replaceChildren();
  const checkLabel=(check)=>check?`PCD ${check.pcd===true?'PASS':check.pcd===false?'FAIL':'UNVERIFIED'} · Centre bore ${check.bore===true?'PASS':check.bore===false?'FAIL':'UNVERIFIED'} · Width Δ ${check.widthDelta==null?'UNVERIFIED':(check.widthDelta>0?'+':'')+check.widthDelta+' in'} · Diameter Δ ${check.diameterDelta==null?'UNVERIFIED':(check.diameterDelta>0?'+':'')+check.diameterDelta+' in'} · Offset Δ ${check.offsetDelta==null?'UNVERIFIED':(check.offsetDelta>0?'+':'')+check.offsetDelta+' mm'}`:'Not available';
  const rows=[['VEHICLE',report.vehicle.title],['MARKET',report.market.toUpperCase()],['VEHICLE DATA SOURCE',report.vehicleSource==='manual'?'CUSTOMER-SUPPLIED OEM SPECIFICATIONS':'WHEEL-SIZE API'],['OURANOS PRODUCT',report.product.name],['ASSESSMENT',report.assessment.label],['FRONT AXLE SCREEN',checkLabel(report.assessment.geometryChecks?.front)],['REAR AXLE SCREEN',checkLabel(report.assessment.geometryChecks?.rear)],['RESULT BASIS',report.assessment.reason],['REPORT DATE',new Date(report.createdAt).toLocaleString()]];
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
function installManualEntry() {
  if ($('#vf-manual-entry')) return;
  const details=document.createElement('details');
  details.id='vf-manual-entry';
  details.className='vf-manual-entry';
  details.innerHTML=`
    <summary>Continue without Wheel-Size API — enter vehicle and OEM wheel data manually</summary>
    <p class="vf-manual-intro">The live vehicle database is currently unavailable. Enter the exact vehicle and factory wheel specifications from the vehicle handbook, door label or a verified manufacturer source. OURANOS will label these as customer-supplied data; no database verification is implied.</p>
    <form id="vf-manual-form" class="vf-fields">
      <div class="vf-fields vf-fields--four">
        <label>Manufacturer <input name="make" required maxlength="80" placeholder="e.g. Porsche"></label>
        <label>Model <input name="model" required maxlength="80" placeholder="e.g. 911"></label>
        <label>Model year <input name="year" required inputmode="numeric" maxlength="4" placeholder="e.g. 2025"></label>
        <label>Generation / trim <input name="variant" maxlength="100" placeholder="e.g. 992.2 Carrera GTS"></label>
      </div>
      <div class="vf-manual-axles">
        <section><h4>Front axle — factory wheel</h4><div class="vf-fields vf-fields--two">
          <label>Diameter (inch) <input name="front_diameter" type="number" min="10" max="30" step="0.5" required></label>
          <label>Width (inch) <input name="front_width" type="number" min="4" max="20" step="0.5" required></label>
          <label>Offset ET (mm) <input name="front_offset" type="number" min="-100" max="150" step="1"></label>
        </div></section>
        <section><h4>Rear axle — factory wheel</h4><div class="vf-fields vf-fields--two">
          <label>Diameter (inch) <input name="rear_diameter" type="number" min="10" max="30" step="0.5" required></label>
          <label>Width (inch) <input name="rear_width" type="number" min="4" max="20" step="0.5" required></label>
          <label>Offset ET (mm) <input name="rear_offset" type="number" min="-100" max="150" step="1"></label>
        </div></section>
      </div>
      <div class="vf-fields vf-fields--two">
        <label>Front PCD <input name="front_pcd" required pattern="[0-9]{1,2}\\s*[x×]\\s*[0-9.]{3,6}" placeholder="5x130"></label>
        <label>Front centre bore (mm) <input name="front_bore" type="number" min="30" max="150" step="0.1" required></label>
        <label>Rear PCD <input name="rear_pcd" required pattern="[0-9]{1,2}\\s*[x×]\\s*[0-9.]{3,6}" placeholder="5x130"></label>
        <label>Rear centre bore (mm) <input name="rear_bore" type="number" min="30" max="150" step="0.1" required></label>
      </div>
      <p class="vf-manual-warning">Check both axles carefully. Incorrect input can produce misleading screening results. The final decision always requires OURANOS engineering review.</p>
      <button class="vf-button vf-button--primary" type="submit">Use these specifications and compare OURANOS products</button>
      <p id="vf-manual-status" role="status" aria-live="polite"></p>
    </form>`;
  $('#vf-message').insertAdjacentElement('afterend',details);
  $('#vf-manual-form').addEventListener('submit',async(event)=>{
    event.preventDefault();
    const form=event.currentTarget, v=Object.fromEntries(new FormData(form).entries());
    const frontPcd=String(v.front_pcd).replace(/\s/g,'').replace('×','x');
    const rearPcd=String(v.rear_pcd).replace(/\s/g,'').replace('×','x');
    if(!/^[0-9]{1,2}x[0-9.]{3,6}$/i.test(frontPcd)||!/^[0-9]{1,2}x[0-9.]{3,6}$/i.test(rearPcd)){ $('#vf-manual-status').textContent='Enter front and rear PCD in the format 5x130.'; return; }
    const front={diameter:num(v.front_diameter),width:num(v.front_width),offset:num(v.front_offset),pcd:frontPcd,bore:num(v.front_bore)};
    const rear={diameter:num(v.rear_diameter),width:num(v.rear_width),offset:num(v.rear_offset),pcd:rearPcd,bore:num(v.rear_bore)};
    if(!front.diameter||!front.width||!rear.diameter||!rear.width||!front.bore||!rear.bore){ $('#vf-manual-status').textContent='Complete both axle dimensions, PCD and centre bore.'; return; }
    state.vehicle={make:v.make.trim(),model:v.model.trim(),year:v.year.trim(),variant:v.variant.trim(),title:[v.year.trim(),v.make.trim(),v.model.trim(),v.variant.trim()].filter(Boolean).join(' ')};
    state.vehicleSource='manual';
    state.oem=[{type:'MANUAL',sourceLabel:'CUSTOMER-SUPPLIED',front,rear}];
    state.selected=null;state.report=null;$('#vf-report-section').hidden=true;
    $('#vf-vehicle-title').textContent=state.vehicle.title;
    renderOem();status('MANUAL OEM DATA ENTERED','success');
    $('#vf-message').textContent='Customer-supplied OEM data is ready. Product screening will compare PCD and centre bore against the published OURANOS catalogue; final engineering confirmation is required.';
    $('#vf-message').dataset.state='success';
    const button=form.querySelector('button[type=submit]');button.disabled=true;
    try { if(!state.products.length) await loadProducts(); renderProducts(); $('#vf-products-state').scrollIntoView({behavior:'smooth',block:'center'}); }
    catch(error){$('#vf-manual-status').textContent=error.message||'OURANOS product catalogue is unavailable.';}
    finally{button.disabled=false;}
  });
}
async function loadMakes() {
  status('LOADING MANUFACTURERS');enable($('#vf-make'),false);
  try{state.makes=list(await api('makes'));setSelect($('#vf-make'),state.makes,'Select manufacturer');enable($('#vf-make'),true);status('SELECT A MANUFACTURER','success');}
  catch(error){status('LIVE VEHICLE DATA UNAVAILABLE','error');$('#vf-message').textContent=error.message+' You can still continue using verified OEM specifications entered manually below.';$('#vf-message').dataset.state='error';$('#vf-manual-entry').open=true;}
}
async function loadModels() {
  const make=$('#vf-make').value;setSelect($('#vf-model'),[],'Select model');setSelect($('#vf-year'),[],'Select year');setSelect($('#vf-variant'),[],'Select exact modification');resetVehicleResults();if(!make)return;
  status('LOADING MODELS');
  try{state.models=list(await api('models',{make}));setSelect($('#vf-model'),state.models,'Select model');enable($('#vf-model'),true);status('SELECT A MODEL','success');}
  catch(error){status('MODEL LOOKUP UNAVAILABLE','error');$('#vf-message').textContent=error.message+' You can continue by entering verified OEM specifications manually.';$('#vf-manual-entry').open=true;}
}
async function loadYears() {
  const make=$('#vf-make').value,model=$('#vf-model').value;setSelect($('#vf-year'),[],'Select year');setSelect($('#vf-variant'),[],'Select exact modification');resetVehicleResults();if(!make||!model)return;
  status('LOADING YEARS');
  try{state.years=list(await api('years',{make,model}));setSelect($('#vf-year'),state.years,'Select year');enable($('#vf-year'),true);status('SELECT A MODEL YEAR','success');}
  catch(error){status('YEAR LOOKUP UNAVAILABLE','error');$('#vf-message').textContent=error.message+' You can continue by entering verified OEM specifications manually.';$('#vf-manual-entry').open=true;}
}
async function loadVariants() {
  const make=$('#vf-make').value,model=$('#vf-model').value,year=$('#vf-year').value;setSelect($('#vf-variant'),[],'Select exact modification');resetVehicleResults();if(!make||!model||!year)return;
  status('LOADING GENERATIONS & MODIFICATIONS');
  try{state.variants=list(await api('modifications',{make,model,year}));setSelect($('#vf-variant'),state.variants,'Select exact modification');enable($('#vf-variant'),true);status('SELECT EXACT MODIFICATION','success');}
  catch(error){status('MODIFICATION LOOKUP UNAVAILABLE','error');$('#vf-message').textContent=error.message+' You can continue by entering verified OEM specifications manually.';$('#vf-manual-entry').open=true;}
}
async function loadVehicle() {
  const make=$('#vf-make').value,model=$('#vf-model').value,year=$('#vf-year').value,variant=$('#vf-variant').value;
  if(!make||!model||!year||!variant)return;
  status('RETRIEVING FACTORY SPECIFICATIONS');$('#vf-message').textContent='Retrieving OEM wheel data…';
  try{
    const data=await api('search/by_model',{make,model,year,modification:variant});
    state.oem=parseOem(list(data)).sort((a,b)=>(a.type==='ORIGINAL'?-1:0)-(b.type==='ORIGINAL'?-1:0));
    const makeName=label(state.makes.find((item)=>String(slug(item))===make)||make);
    const modelName=label(state.models.find((item)=>String(slug(item))===model)||model);
    const yearName=label(state.years.find((item)=>String(slug(item))===year)||year);
    const variantName=label(state.variants.find((item)=>String(slug(item))===variant)||variant);
    state.vehicle={make:makeName,model:modelName,year:yearName,variant:variantName,title:[yearName,makeName,modelName,variantName].filter(Boolean).join(' '),wheelSizeReference:variant};
    if(!state.oem.length)throw new Error('No factory wheel specifications were returned for this exact vehicle. No compatibility conclusion can be made.');
    $('#vf-vehicle-title').textContent=state.vehicle.title;renderOem();status('FACTORY DATA RETRIEVED','success');
    $('#vf-message').textContent='Vehicle data retrieved. Checking the published OURANOS wheel catalogue…';$('#vf-message').dataset.state='success';
    if(!state.products.length)await loadProducts();
    renderProducts();
  }catch(error){status('FACTORY DATA UNAVAILABLE','error');$('#vf-message').textContent=error.message+' You can continue by entering verified OEM specifications manually.';$('#vf-message').dataset.state='error';$('#vf-oem').hidden=true;$('#vf-manual-entry').open=true;}
}
async function decodeVin() {
  const vin=$('#vf-vin').value.trim().toUpperCase();
  if(!/^[A-HJ-NPR-Z0-9]{17}$/.test(vin)){$('#vf-vin-status').textContent='Enter a valid 17-character VIN. Letters I, O and Q are not used.';return;}
  if(state.market!=='usdm'){$('#vf-vin-status').textContent='The NHTSA VIN decoder is intended for supported US-market vehicles. Select USDM or continue with manual vehicle selection.';return;}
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
  }catch(error){$('#vf-vin-status').textContent=error.message||'VIN decoding is unavailable.';}
  finally{button.disabled=false;}
}
$('#vf-market').addEventListener('change',async()=>{state.market=$('#vf-market').value;resetVehicleResults();setSelect($('#vf-make'),[],'Select manufacturer');setSelect($('#vf-model'),[],'Select model');setSelect($('#vf-year'),[],'Select year');setSelect($('#vf-variant'),[],'Select exact modification');await loadMakes();});
$('#vf-make').addEventListener('change',loadModels);$('#vf-model').addEventListener('change',loadYears);$('#vf-year').addEventListener('change',loadVariants);$('#vf-variant').addEventListener('change',loadVehicle);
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
installManualEntry();
loadMakes();
