import './style.css';
const $=s=>document.querySelector(s);
const S={step:0,model:null,catalogueWheel:null,designReference:null,market:'',regions:[],makes:[],models:[],years:[],trims:[],fitments:[],selected:null,vehicle:null,color:'black',surface:'satin'};
const catalogueParams=new URLSearchParams(location.search);
S.designReference=(catalogueParams.has('referenceStyle')||catalogueParams.has('vehicleMake'))?{vehicleMake:catalogueParams.get('vehicleMake')||'',vehicleModel:catalogueParams.get('vehicleModel')||'',style:catalogueParams.get('referenceStyle')||'',category:catalogueParams.get('referenceCategory')||'',image:catalogueParams.get('referenceImage')||'',source:catalogueParams.get('referenceSource')||''}:null;
const COLORS={black:0x242424,titanium:0x777b7d,silver:0xb9b9b5,bronze:0x80674e,champagne:0xd0c7b8}, ROUGH={satin:.34,gloss:.16,brushed:.48};
const NAMES={black:'Satin black',titanium:'Titanium grey',silver:'Silver',bronze:'Bronze',champagne:'Champagne'}, SURF={satin:'Satin',gloss:'Gloss',brushed:'Brushed'};
let wheelScene;
let activeModelUrl='/api/models/file?key=models%2Fsport_alloy_wheel_rim.glb';
let activeModelName='';
let modelLibrary=[];
let modelPage=0;
const MODELS_PER_PAGE=5;
const ids=['front-diameter','front-width','front-offset','front-pcd','front-bore','front-load','rear-diameter','rear-width','rear-offset','rear-pcd','rear-bore','rear-load','wheel-color','wheel-surface','finish-notes','vehicle-mods','special-requests','customer-name','customer-email'];
const val=id=>$('#'+id)?.value||'', put=(id,v)=>{const el=$('#'+id);if(!el)return;const value=v==null?'':String(v);if(el.localName.startsWith('p-'))el.setAttribute('value',value);el.value=value;};
const list=x=>Array.isArray(x)?x:Array.isArray(x?.data)?x.data:Array.isArray(x?.results)?x.results:[];
const name=x=>typeof x==='string'?x:x?.name||x?.title||x?.label||x?.slug||x?.code||'';
const slug=x=>typeof x==='string'?x.toLowerCase().replace(/\s+/g,'-'):x?.slug||x?.id||x?.code||name(x).toLowerCase().replace(/\s+/g,'-');
const first=(...x)=>x.find(v=>v!==undefined&&v!==null&&v!=='')??'';
const num=(...x)=>{for(const v of x)if(v!==undefined&&v!==null&&v!==''){const n=Number(v);if(Number.isFinite(n))return n;}return '';};
function status(t,k=''){ $('#api-status').textContent=t;$('#api-status').dataset.state=k; }
async function api(path,p={}){const q=new URLSearchParams({... (S.market?{region:S.market}:{}),...p});const r=await fetch('/api/wheel-size/'+path+'?'+q);const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d?.details?.detail||d?.details?.message||d?.message||d?.error||'API error '+r.status);return d;}
async function setOptions(el,items,placeholder){const native=el instanceof HTMLSelectElement,tag=native?'option':'p-select-option',fragment=document.createDocumentFragment(),o=document.createElement(tag);if(!native){await Promise.all([...el.querySelectorAll('p-select-option')].map(option=>typeof option.componentOnReady==='function'?option.componentOnReady():Promise.resolve()));}o.value='';o.textContent=placeholder;fragment.append(o);items.forEach(x=>{const a=document.createElement(tag);a.value=String(slug(x));a.textContent=name(x);fragment.append(a);});el.replaceChildren(fragment);if(!native){await Promise.all([...el.querySelectorAll('p-select-option')].map(option=>typeof option.componentOnReady==='function'?option.componentOnReady():Promise.resolve()));}el.value='';}
async function reset(id,label){await setOptions($('#'+id),[],label);$('#'+id).disabled=true;}
function syncStepper(){const el=$('#config-stepper');if(!el)return;Promise.all(['p-stepper-horizontal','p-stepper-horizontal-item'].map(tag=>customElements.whenDefined(tag))).then(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))).then(()=>{el.querySelectorAll('p-stepper-horizontal-item').forEach((item,i)=>{const state=i===S.step?'current':i<S.step?'complete':null;if(state)item.setAttribute('state',state);else item.removeAttribute('state');});}).catch(error=>console.error('Stepper synchronization failed',error));}
function applySelectedFitment(){if(!S.selectedData)return;const f=S.selectedData;requestAnimationFrame(()=>requestAnimationFrame(()=>{['diameter','width','offset','pcd','bore','load'].forEach(k=>{[['front',f.front],['rear',f.rear]].forEach(([axle,s])=>{const el=$('#'+axle+'-'+k);if(!el)return;el.value=s[k]==null?'':String(s[k]);el.dispatchEvent(new Event('input',{bubbles:true,composed:true}));});});sync();}));}
function setPdsDisabled(el,disabled){if(!el)return;if(disabled){el.setAttribute('disabled','');el.disabled=true;}else{el.removeAttribute('disabled');el.disabled=false;}}
function step(n){const next=Math.max(0,Math.min(4,n));if(next>0&&!S.model){$('#model-selection-error')?.remove();const error=document.createElement('p');error.id='model-selection-error';error.className='model-selection-error';error.textContent='Select a wheel model to continue.';$('#model-list').after(error);return;}S.step=next;document.querySelectorAll('.config-step').forEach((x,i)=>x.classList.toggle('active',i===S.step));syncStepper();$('#step-counter').textContent='0'+(S.step+1)+' / 05';setPdsDisabled($('#back-button'),S.step===0);$('#next-button').hidden=S.step===4;$('#submit-button').hidden=S.step!==4;if(S.step===2)applySelectedFitment();if(S.step===4)review();}
function save(){try{localStorage.setItem('ouranos-config-v2',JSON.stringify({market:S.market,fields:Object.fromEntries(ids.map(id=>[id,val(id)]))}));}catch{}}
function sync(){const wheelSummary=$('#summary-wheel');if(wheelSummary)wheelSummary.textContent=S.catalogueWheel?.name||'Not selected';const fmt=(a,b)=>[val(a)?val(a)+'J':'',val(b)?'×'+val(b):''].filter(Boolean).join(' ');$('#summary-vehicle').textContent=S.vehicle?.title||'Not selected';$('#summary-front').textContent=fmt('front-width','front-diameter')||'—';$('#summary-rear').textContent=fmt('rear-width','rear-diameter')||'—';$('#summary-finish').textContent=SURF[S.surface]+' · '+NAMES[S.color];save();}
function material(c,f){if(NAMES[c])S.color=c;if(SURF[f])S.surface=f;put('wheel-color',S.color);put('wheel-surface',S.surface);wheelScene?.setMaterial(COLORS[S.color],ROUGH[S.surface]);sync();}
function parseRim(s){const m=String(s||'').match(/([\d.]+)\s*J?\s*[x×]\s*([\d.]+)(?:\s*ET\s*(-?[\d.]+))?/i);return m?{width:m[1],diameter:m[2],offset:m[3]||''}:{};}
function side(rec,axle){const s=rec?.[axle]||rec?.[axle+'_wheel']||rec?.[axle+'Wheel']||{},r=s.rim||s.wheel||s,p=parseRim(typeof r==='string'?r:first(r.size,r.title,s.oem_rim)),t=rec.technical||rec.specifications||{};return{diameter:num(r.diameter,r.rim_diameter,s.rim_diameter,s.oem_rim_diameter,p.diameter),width:num(r.width,r.rim_width,s.rim_width,s.oem_rim_width,p.width),offset:num(r.offset,r.rim_offset,r.et,s.rim_offset,s.oem_rim_offset,p.offset),pcd:first(r.bolt_pattern,r.pcd,s.bolt_pattern,s.pcd,t.bolt_pattern,t.pcd,rec.bolt_pattern,rec.pcd),bore:num(r.centre_bore,r.center_bore,r.cb,s.centre_bore,s.center_bore,s.cb,t.centre_bore,t.center_bore,t.cb),load:num(r.load,r.load_capacity,s.load,s.load_kg,rec.load_kg)};}
function category(r){const t=String(first(r.fitment_type,r.type,r.category,r.source,r.kind,'')).toLowerCase();if(r.is_oe||r.is_stock||/oe|oem|original|factory|stock/.test(t))return'OE';if(/aftermarket|upgrade|option|alternative|upstep/.test(t))return'UPGRADE';return'OTHER';}
function hasAxleSpec(record){const wheel=record?.rim||record?.wheel||record;if(typeof wheel==='string')return !!wheel.trim();return ['diameter','rim_diameter','width','rim_width','offset','rim_offset','et','size','title','oem_rim'].some(key=>wheel?.[key]!==undefined&&wheel?.[key]!==null&&wheel?.[key]!=='');}
function packages(r){let w=r.wheels||r.fitments||r.rims||r.wheel_pairs||r.wheel||[],a=[];if(Array.isArray(w))a=w;else if(w&&typeof w==='object'){const f=Array.isArray(w.front)?w.front:[w.front].filter(Boolean),b=Array.isArray(w.rear)?w.rear:[w.rear].filter(Boolean);a=f.length||b.length?Array.from({length:Math.max(f.length,b.length)},(_,i)=>({front:f[i]||f[0],rear:b[i]||b[0]})):[w];}if(!a.length)a=[r];return a.map(p=>{const front=side(p,'front'),rearRecord=p.rear||p.rear_wheel||p.rearWheel||r.rear||r.rear_wheel||r.rearWheel,rear=hasAxleSpec(rearRecord)?side(p,'rear'):{...front},t=r.technical||p.technical||{},pcd=first(t.bolt_pattern,t.pcd,r.bolt_pattern,r.pcd),cb=num(t.centre_bore,t.center_bore,t.cb,r.centre_bore,r.center_bore,r.cb);[front,rear].forEach(s=>{if(!s.pcd)s.pcd=pcd;if(s.bore===''||s.bore===undefined)s.bore=cb;});const type=(p.is_oe!==undefined||p.type||p.fitment_type||p.category)?category(p):category(r);return{type,front,rear};}).filter(x=>Object.values(x.front).some(v=>v!=='')||Object.values(x.rear).some(v=>v!==''));}
function sideText(s){return s&& (s.width||s.diameter)?[s.width?s.width+'J':'',s.diameter?'×'+s.diameter:'',s.offset!==''?'ET'+s.offset:''].filter(Boolean).join(' '):'—';}
function render(records){S.fitments=records.flatMap(packages);const body=$('#fitment-rows');body.replaceChildren();$('#fitment-count').textContent=S.fitments.length+' RESULTS';$('#fitment-table-wrap').hidden=!S.fitments.length;$('#fitment-empty').hidden=!!S.fitments.length;if(!S.fitments.length){$('#fitment-empty').textContent='No wheel specifications returned for this vehicle and market.';return;}S.fitments.forEach((f,i)=>{const tr=document.createElement('tr'),vals=[f.type==='OE'?'ORIGINAL':f.type==='UPGRADE'?'UPGRADE':'OTHER',sideText(f.front),sideText(f.rear)];vals.forEach((v,j)=>{const td=document.createElement('td');td.textContent=String(v);if(!j)td.className='fitment-type fitment-'+f.type.toLowerCase();tr.append(td);});const td=document.createElement('td'),b=document.createElement('button');b.type='button';b.className='fitment-select-button';b.textContent=S.selected===i?'SELECTED':'SELECT';b.addEventListener('click',()=>choose(i));td.append(b);tr.append(td);if(S.selected===i)tr.classList.add('selected');body.append(tr);});}
function choose(i){const f=S.fitments[i];if(!f)return;S.selected=i;S.selectedData=f;if(S.step===2)applySelectedFitment();$('#front-source').textContent='REFERENCE · '+f.type;$('#rear-source').textContent='REFERENCE · '+f.type;$('#fitment-selection-text').textContent=[S.vehicle?.title,f.type,'Front '+sideText(f.front),'Rear '+sideText(f.rear)].filter(Boolean).join(' · ');$('#fitment-selection').hidden=false;render(S.raw||[]);sync();}
const MARKET_LABELS={usdm:'United States',cdm:'Canada',eudm:'Europe',jdm:'Japan'};
async function regions(){const market=$('#market');setPdsDisabled(market,true);status('LOADING VEHICLE MARKETS');try{S.regions=list(await api('regions'));if(!S.regions.length)throw Error('No vehicle markets returned');await Promise.all(['p-select','p-select-option'].map(tag=>customElements.whenDefined(tag)));await setOptions(market,S.regions.map(item=>{const code=String(slug(item)).toLowerCase();return {...item,name:(MARKET_LABELS[code]||name(item))+' ('+code.toUpperCase()+')'};}),'Select vehicle market');S.market='usdm';market.value=S.market;market.setAttribute('value',S.market);setPdsDisabled(market,false);status('MARKET: UNITED STATES','success');await makes();}catch{S.market='';setPdsDisabled(market,false);status('MARKET LOOKUP UNAVAILABLE','error');$('#fitment-empty').hidden=false;$('#fitment-empty').textContent='Vehicle markets could not be loaded. Please retry or skip vehicle selection.';}}
const BRAND_MARKS={'audi':'audi','bmw':'bmw','mercedes-benz':'mercedesbenz','mercedes benz':'mercedesbenz','porsche':'porsche','volkswagen':'volkswagen','toyota':'toyota','honda':'honda','nissan':'nissan','ford':'ford','chevrolet':'chevrolet','lexus':'lexus','subaru':'subaru','mazda':'mazda','hyundai':'hyundai','kia':'kia','volvo':'volvo','jaguar':'jaguar','land rover':'landrover','tesla':'tesla','mini':'mini','mclaren':'mclaren','bentley':'bentley','ferrari':'ferrari','lamborghini':'lamborghini','aston martin':'astonmartin','genesis':'genesis'};
function manufacturerLogo(item){const label=String(name(item)).toLowerCase();return first(item?.logo_url,item?.logoUrl,item?.logo,item?.image_url,item?.image,item?.brand_logo,item?.icon_url,BRAND_MARKS[label]?'https://cdn.simpleicons.org/'+BRAND_MARKS[label]:'');}
async function makes(){if(!S.market)return;const make=$('#make');setPdsDisabled(make,true);try{S.makes=list(await api('makes'));await Promise.all(['p-select','p-select-option'].map(tag=>customElements.whenDefined(tag)));await setOptions(make,S.makes,'Select manufacturer');[...make.querySelectorAll('p-select-option')].forEach(option=>{const item=S.makes.find(x=>String(slug(x))===option.value);const src=manufacturerLogo(item);if(!src)return;const img=document.createElement('img');img.src=src;img.alt='';img.setAttribute('aria-hidden','true');img.className='manufacturer-option-mark';img.onerror=()=>img.remove();option.replaceChildren(img,document.createTextNode(name(item)));});setPdsDisabled(make,false);status('SELECT A MANUFACTURER','success');}catch{status('VEHICLE LOOKUP UNAVAILABLE','error');$('#fitment-empty').hidden=false;$('#fitment-empty').textContent='Vehicle lookup is temporarily unavailable. You can skip this step and enter dimensions manually.';}}
async function models(){const make=val('make');await Promise.all([reset('model','Select model'),reset('year','Select year'),reset('variant','Select trim')]);S.selected=null;S.selectedData=null;S.vehicle=null;S.fitments=[];render([]);if(!make)return;status('LOADING MODELS');try{S.models=list(await api('models',{make}));await setOptions($('#model'),S.models,'Select model');$('#model').disabled=false;status('SELECT A MODEL','success');}catch{status('MODEL LOOKUP UNAVAILABLE','error');}}
async function years(){const make=val('make'),model=val('model');await Promise.all([reset('year','Select year'),reset('variant','Select trim')]);if(!make||!model)return;status('LOADING YEARS');try{S.years=list(await api('years',{make,model}));await setOptions($('#year'),S.years,'Select year');$('#year').disabled=false;status('SELECT A YEAR','success');}catch{status('YEAR LOOKUP UNAVAILABLE','error');}}
async function trims(){const make=val('make'),model=val('model'),year=val('year');await reset('variant','All modifications / trims');if(!make||!model||!year)return;status('LOADING TRIMS');try{S.trims=list(await api('modifications',{make,model,year}));await setOptions($('#variant'),S.trims,'All modifications / trims');$('#variant').disabled=false;status('SELECT TRIM OR KEEP ALL','success');await search();}catch{status('TRIM LOOKUP UNAVAILABLE','error');}}
async function search(){const make=val('make'),model=val('model'),year=val('year'),mod=val('variant');if(!make||!model||!year)return;status('SEARCHING FITMENT');$('#fitment-empty').hidden=false;$('#fitment-empty').textContent='Retrieving OE and alternative wheel specifications…';$('#fitment-table-wrap').hidden=true;try{const data=await api('search/by_model',{make,model,year,...(mod?{modification:mod}:{})}),records=list(data);S.raw=records;S.selected=null;S.selectedData=null;const mk=name(S.makes.find(x=>String(slug(x))===make)||make),md=name(S.models.find(x=>String(slug(x))===model)||model),tr=name(S.trims.find(x=>String(slug(x))===mod)||mod);S.vehicle={make:mk,model:md,year,trim:tr,title:[year,mk,md,tr].filter(Boolean).join(' ')};render(records);status(records.length?'FITMENT DATA LOADED':'NO MATCHING FITMENT',records.length?'success':'error');}catch{$('#fitment-empty').hidden=false;$('#fitment-empty').textContent='Vehicle specifications could not be loaded. Please retry or enter dimensions manually.';status('FITMENT SEARCH FAILED','error');}}
function review(){const rows=[...(S.designReference?.style?[['DESIGN REFERENCE',S.designReference.style],['REFERENCE VEHICLE',[S.designReference.vehicleMake,S.designReference.vehicleModel].filter(Boolean).join(' ')]]:[]),['CATALOGUE WHEEL',S.catalogueWheel?.name||'Not selected'],['MODEL',S.model?.name||'Not selected'],['VEHICLE',S.vehicle?.title||'Vehicle not selected'],['MARKET',S.market.toUpperCase()],['FRONT',sideText({width:val('front-width'),diameter:val('front-diameter'),offset:val('front-offset')})+' · PCD '+(val('front-pcd')||'—')+' · CB '+(val('front-bore')||'—')],['REAR',sideText({width:val('rear-width'),diameter:val('rear-diameter'),offset:val('rear-offset')})+' · PCD '+(val('rear-pcd')||'—')+' · CB '+(val('rear-bore')||'—')],['FINISH',SURF[S.surface]+' · '+NAMES[S.color]]];$('#review-summary').replaceChildren(...rows.map(([a,b])=>{const d=document.createElement('div');d.className='review-row';const k=document.createElement('span');k.textContent=a;const v=document.createElement('strong');v.textContent=b;d.append(k,v);return d;}));}
function submit(e){e.preventDefault();const axle=p=>({diameter_in:val(p+'-diameter')||null,width_j:val(p+'-width')||null,offset_et_mm:val(p+'-offset')||null,pcd:val(p+'-pcd')||null,centre_bore_mm:val(p+'-bore')||null,load_kg:val(p+'-load')||null});const data={design_reference:S.designReference,vehicle_context:S.designReference?{make:S.designReference.vehicleMake,model:S.designReference.vehicleModel}:null,catalogue_wheel:S.catalogueWheel,model_asset:S.model?.key||null,model_name:S.model?.name||null,vehicle:S.vehicle,market:S.market,fitment_type:S.selectedData?.type||null,front:axle('front'),rear:axle('rear'),finish:{color:NAMES[S.color],surface:SURF[S.surface],notes:val('finish-notes')},vehicle_modifications:val('vehicle-mods'),bespoke_requirements:val('special-requests'),customer:{name:val('customer-name'),email:val('customer-email')},fitment_status:'Pending engineering review'};const box=$('#submission-message');box.hidden=false;box.replaceChildren();const title=document.createElement('strong');title.textContent='Your configuration is ready for review.';const note=document.createElement('p');note.textContent='This specification has not been transmitted. Download or copy it for engineering review.';const actions=document.createElement('div');actions.className='submission-actions';const copy=document.createElement('p-button');copy.type='button';copy.variant='primary';copy.textContent='COPY CONFIGURATION';copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(JSON.stringify(data,null,2));copy.textContent='COPIED';}catch{copy.textContent='COPY UNAVAILABLE';}});const down=document.createElement('p-button');down.type='button';down.variant='secondary';down.textContent='DOWNLOAD CONFIGURATION';down.addEventListener('click',()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='ouranos-bespoke-configuration.json';a.click();URL.revokeObjectURL(u);});const pre=document.createElement('pre');pre.textContent=JSON.stringify(data,null,2);actions.append(copy,down);box.append(title,note,actions,pre);}
$('#market').addEventListener('change',async e=>{S.market=e.target.value||'';await Promise.all(['p-select','p-select-option'].map(tag=>customElements.whenDefined(tag)));await Promise.all([reset('model','Select model'),reset('year','Select year'),reset('variant','Select trim')]);S.makes=[];await setOptions($('#make'),[],'Select manufacturer');$('#make').disabled=true;S.selected=null;S.selectedData=null;S.fitments=[];render([]);if(S.market)await makes();else status('SELECT A VEHICLE MARKET');});
$('#make').addEventListener('change',models);$('#model').addEventListener('change',years);$('#year').addEventListener('change',trims);$('#variant').addEventListener('change',search);
$('#back-button').addEventListener('click',()=>{if(S.step>0)step(S.step-1);});$('#next-button').addEventListener('click',()=>step(S.step+1));
if(S.designReference?.style){
  const banner=document.createElement('aside');banner.className='customizer-reference-context';banner.setAttribute('aria-label','Selected wheel design reference');
  const copy=document.createElement('div');const eyebrow=document.createElement('span');eyebrow.className='eyebrow';eyebrow.textContent='YOUR DESIGN DIRECTION';
  const heading=document.createElement('strong');heading.textContent=S.designReference.style;
  const vehicle=document.createElement('p');vehicle.textContent=[S.designReference.vehicleMake,S.designReference.vehicleModel].filter(Boolean).join(' ')+' · visual reference only';
  copy.append(eyebrow,heading,vehicle);banner.append(copy);
  if(S.designReference.image){const image=document.createElement('img');image.src=S.designReference.image;image.alt='Selected wheel design reference';image.loading='lazy';image.referrerPolicy='no-referrer';image.addEventListener('error',()=>image.remove());banner.append(image);}
  $('.config-heading')?.after(banner);
}
const navDrilldown=$('#nav-drilldown'),navButton=$('#nav-button');if(navDrilldown&&navButton){navButton.addEventListener('click',()=>{navDrilldown.open=true;});navDrilldown.addEventListener('dismiss',e=>{e.target.open=false;});navDrilldown.addEventListener('update',e=>{e.target.activeIdentifier=e.detail.activeIdentifier;});}$('#skip-vehicle').addEventListener('click',()=>{S.vehicle=null;S.selected=null;S.selectedData=null;$('#front-source').textContent='MANUAL ENTRY · NO VEHICLE SELECTED';$('#rear-source').textContent='MANUAL ENTRY · NO VEHICLE SELECTED';step(2);sync();});$('#config-stepper').addEventListener('update',e=>step(e.detail.activeStepIndex));
const modelPagination=$('#model-pagination');
modelPagination.addEventListener('click',event=>{
  const path=typeof event.composedPath==='function'?event.composedPath():[];
  const target=event.target;
  const previous=path.includes($('#model-prev'))||target?.closest?.('#model-prev');
  const next=path.includes($('#model-next'))||target?.closest?.('#model-next');
  if(previous&&!$('#model-prev').hasAttribute('disabled')){event.preventDefault();renderModelPage(modelPage-1);}
  if(next&&!$('#model-next').hasAttribute('disabled')){event.preventDefault();renderModelPage(modelPage+1);}
});
$('#model-search').addEventListener('input',()=>renderModelPage(0));$('#model-sort').addEventListener('change',()=>renderModelPage(0));
$('#wheel-color').addEventListener('change',e=>material(e.target.value,S.surface));$('#wheel-surface').addEventListener('change',e=>material(S.color,e.target.value));ids.forEach(id=>{const el=$('#'+id);el?.addEventListener('input',sync);el?.addEventListener('change',sync);});$('#config-form').addEventListener('submit',submit);
async function initWheel(){
  const canvas=$('#wheel-canvas');
  try{
    const THREE=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
    const {GLTFLoader}=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js');
    const scene=new THREE.Scene();
    const camera=new THREE.PerspectiveCamera(44,1,.1,100);
    const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.15;
    scene.add(new THREE.HemisphereLight(0xffffff,0x292d31,2.1));
    const light=new THREE.DirectionalLight(0xffffff,3.1);
    light.position.set(4,5,7);
    scene.add(light);
    const rim=new THREE.DirectionalLight(0x9aa8b4,1.5);
    rim.position.set(-5,-2,3);
    scene.add(rim);
    const wheel=new THREE.Group();
    scene.add(wheel);
    const url=activeModelUrl;
    const response=await fetch(url,{credentials:'same-origin',cache:'default'});
    if(!response.ok)throw Error('GLB HTTP '+response.status);
    const buffer=await response.arrayBuffer();
    if(buffer.byteLength<20||new DataView(buffer).getUint32(0,true)!==0x46546c67)throw Error('Invalid GLB binary');
    const model=(await new GLTFLoader().parseAsync(buffer,new URL('.',new URL(url,location.origin)).href)).scene;
    if(!model)throw Error('Empty GLB scene');
    model.rotation.y=Math.PI/2;
    model.updateMatrixWorld(true);
    const box=new THREE.Box3().setFromObject(model);
    if(box.isEmpty())throw Error('No GLB geometry');
    const center=box.getCenter(new THREE.Vector3());
    const size=box.getSize(new THREE.Vector3());
    const scale=3.5/Math.max(size.x,size.y,size.z);
    const group=new THREE.Group();
    group.add(model);
    group.scale.setScalar(scale);
    group.position.copy(center).multiplyScalar(-scale);
    const mats=[];
    model.traverse(o=>{
      if(!o.isMesh)return;
      const source=Array.isArray(o.material)?o.material:[o.material];
      const clones=source.map(m=>{
        const c=m.clone();
        mats.push(c);
        if(c.color)c.color.setHex(COLORS[S.color]);
        if('metalness'in c)c.metalness=.88;
        if('roughness'in c)c.roughness=ROUGH[S.surface];
        return c;
      });
      o.material=Array.isArray(o.material)?clones:clones[0];
    });
    if(!mats.length)throw Error('No GLB mesh materials');
    wheel.add(group);
    const initialRotation={x:-.08,y:-.22,z:0};
    wheel.rotation.set(initialRotation.x,initialRotation.y,initialRotation.z);
    const modelSphere=new THREE.Sphere();
    new THREE.Box3().setFromObject(group).getBoundingSphere(modelSphere);
    const fitDistance=()=>{
      const verticalFov=THREE.MathUtils.degToRad(camera.fov);
      const horizontalFov=2*Math.atan(Math.tan(verticalFov/2)*Math.max(camera.aspect,.01));
      const limitingFov=Math.max(.01,Math.min(verticalFov,horizontalFov));
      return (modelSphere.radius/Math.sin(limitingFov/2))*1.22;
    };
    let fitZoom=fitDistance();
    const fitView=()=>{
      fitZoom=fitDistance();
      camera.position.set(0,.1,fitZoom);
      camera.lookAt(0,0,0);
      camera.updateProjectionMatrix();
    };
    fitView();
    let drag=false,x=0,y=0,pinch=0,pinchZoom=fitZoom;
    const clamp=z=>Math.max(fitZoom*.58,Math.min(fitZoom*2.5,z));
    const zoom=d=>{camera.position.z=clamp(camera.position.z+d);camera.lookAt(0,0,0);};
    canvas.addEventListener('pointerdown',e=>{drag=true;x=e.clientX;y=e.clientY;canvas.setPointerCapture?.(e.pointerId);});
    canvas.addEventListener('pointerup',()=>drag=false);
    canvas.addEventListener('pointercancel',()=>drag=false);
    canvas.addEventListener('pointermove',e=>{
      if(!drag)return;
      wheel.rotation.y+=(e.clientX-x)*.009;
      wheel.rotation.x+=(e.clientY-y)*.006;
      x=e.clientX;y=e.clientY;
    });
    canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY*.004);},{passive:false});
    canvas.addEventListener('touchstart',e=>{
      if(e.touches.length===2){
        pinch=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
        pinchZoom=camera.position.z;
      }
    },{passive:true});
    canvas.addEventListener('touchmove',e=>{
      if(e.touches.length===2&&pinch){
        const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
        camera.position.z=clamp(pinchZoom-(d-pinch)*.012);
        camera.lookAt(0,0,0);
      }
    },{passive:true});
    $('#zoom-in').addEventListener('click',()=>zoom(-fitZoom*.075));
    $('#zoom-out').addEventListener('click',()=>zoom(fitZoom*.075));
    $('#zoom-reset').addEventListener('click',()=>{
      wheel.rotation.set(initialRotation.x,initialRotation.y,initialRotation.z);
      fitView();
    });
    const resize=()=>{
      const r=canvas.getBoundingClientRect();
      if(!r.width||!r.height)return;
      renderer.setSize(r.width,r.height,false);
      camera.aspect=r.width/r.height;
      fitView();
    };
    const observer=new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    let animationFrame=0;
    const animate=()=>{
      renderer.render(scene,camera);
      animationFrame=requestAnimationFrame(animate);
    };
    animate();
    wheelScene={
      setMaterial(c,r){
        mats.forEach(m=>{
          if(m.color)m.color.setHex(c);
          if('roughness'in m)m.roughness=r;
        });
      },
      dispose(){
        cancelAnimationFrame(animationFrame);
        observer.disconnect();
        renderer.dispose();
        scene.clear();
      }
    };
    $('#preview-status').textContent='GLB LOADED · '+Math.round(buffer.byteLength/1024)+' KB';
    $('#preview-design').textContent=activeModelName.toUpperCase();
  }catch(e){
    console.error(e);
    $('#preview-status').textContent='MODEL LOAD FAILED · '+e.message;
  }
}
function selectModel(model){if(!model)return;S.model=model;activeModelUrl=model.url;activeModelName=model.name;$('#model-selection-error')?.remove();$('#preview-design').textContent=model.name.toUpperCase();$('#preview-status').textContent='LOADING GLB';renderModelPage(modelPage);wheelScene?.dispose?.();initWheel();}
function filteredModelLibrary(){
  const query=String($('#model-search')?.value||'').trim().toLowerCase();
  const sort=$('#model-sort')?.value||'newest';
  const rows=modelLibrary.filter(model=>!query||[model.name,model.key].some(value=>String(value||'').toLowerCase().includes(query)));
  rows.sort((a,b)=>sort==='name'?String(a.name).localeCompare(String(b.name)):sort==='size'?(Number(b.size)||0)-(Number(a.size)||0):new Date(b.uploaded||0).getTime()-new Date(a.uploaded||0).getTime());
  return rows;
}
function renderModelPage(nextPage){
  const filtered=filteredModelLibrary(),pages=Math.max(1,Math.ceil(filtered.length/MODELS_PER_PAGE));modelPage=Math.max(0,Math.min(pages-1,nextPage));
  const el=$('#model-list');el.replaceChildren();
  const visible=filtered.slice(modelPage*MODELS_PER_PAGE,(modelPage+1)*MODELS_PER_PAGE);
  if(!visible.length){const empty=document.createElement('p');empty.className='model-library-empty';empty.textContent=modelLibrary.length?'No models match your search. Try another name or file keyword.':'No GLB models found in ouranos-media/models/.';el.append(empty);}
  visible.forEach((model,index)=>{
    const b=document.createElement('button');b.type='button';b.className='model-card';b.dataset.modelKey=model.key;b.setAttribute('role','option');b.setAttribute('aria-selected',String(S.model?.key===model.key));
    const indexLabel=document.createElement('span');indexLabel.className='model-card-index';indexLabel.textContent=String(modelPage*MODELS_PER_PAGE+index+1).padStart(2,'0');
    const copy=document.createElement('span');copy.className='model-card-copy';const title=document.createElement('strong');title.textContent=model.name;
    const meta=document.createElement('small');meta.textContent=[Math.max(1,Math.round((Number(model.size)||0)/1024))+' KB','GLB MODEL'].join(' · ');copy.append(title,meta);
    const state=document.createElement('span');state.className='model-card-state';state.textContent=S.model?.key===model.key?'IN PREVIEW':'VIEW MODEL';
    b.append(indexLabel,copy,state);b.addEventListener('click',()=>selectModel(model));el.append(b);
  });
  $('#model-count').textContent=filtered.length+' / '+modelLibrary.length+' MODELS';
  $('#model-results-label').textContent=filtered.length?'Showing '+(modelPage*MODELS_PER_PAGE+1)+'–'+Math.min((modelPage+1)*MODELS_PER_PAGE,filtered.length)+' of '+filtered.length+' models':'0 models found';
  $('#model-page-label').textContent='PAGE '+(modelPage+1)+' / '+pages;
  $('#model-prev').toggleAttribute('disabled',modelPage===0);$('#model-next').toggleAttribute('disabled',modelPage>=pages-1);
}
async function loadModelLibrary(){
  const count=$('#model-count');
  try{
    const response=await fetch('/api/models',{cache:'no-cache'});if(!response.ok)throw Error('HTTP '+response.status);
    const data=await response.json();modelLibrary=Array.isArray(data.models)?data.models:[];
    count.textContent=modelLibrary.length+' MODELS';
    if(!modelLibrary.length){renderModelPage(0);return;}
    renderModelPage(0);if(!S.model)selectModel(filteredModelLibrary()[0]||modelLibrary[0]);
  }catch(error){count.textContent='UNAVAILABLE';$('#model-list').textContent='Model library unavailable: '+error.message;}
}
try{const d=JSON.parse(localStorage.getItem('ouranos-config-v2')||'null');if(d){for(const [id,v] of Object.entries(d.fields||{}))if(ids.includes(id)&&typeof v==='string')put(id,v);}}catch{}
const incomingWheelName=catalogueParams.get('wheelName')||'';
if(incomingWheelName){
  const rawOffset=(catalogueParams.get('offset')||'').replace(/^ET\s*/i,'');
  S.catalogueWheel={id:catalogueParams.get('wheel')||'',name:incomingWheelName,source:'wheels-catalogue'};
  const incoming={diameter:catalogueParams.get('diameter')||'',width:catalogueParams.get('width')||'',offset:rawOffset,pcd:catalogueParams.get('pcd')||'',bore:catalogueParams.get('bore')||''};
  for(const axle of ['front','rear'])for(const [key,value] of Object.entries(incoming))if(value)put(axle+'-'+key,value);
  $('#front-source').textContent='CATALOGUE REFERENCE · '+incomingWheelName;
  $('#rear-source').textContent='CATALOGUE REFERENCE · '+incomingWheelName;
}
put('market',S.market||'usdm');put('wheel-color',S.color);put('wheel-surface',S.surface);step(0);sync();regions();loadModelLibrary();
