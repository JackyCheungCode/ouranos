import './style.css';

const FALLBACK_WHEEL_IMAGE =
  'https://cdn.sanity.io/images/c8ihu5xk/production/590d943606b38e22443193de2bfc803dced2ff64-7008x4672.jpg';

// Prioritise the first viewport and keep editorial photography resilient.
document.querySelectorAll('.home-explore-card__visual img').forEach((image) => {
  image.loading = 'eager';
});

document.querySelectorAll('.ouranos-home img:not(#home-process-image)').forEach((image) => {
  const applyFallback = () => {
    if (image.dataset.fallbackApplied === 'true') return;
    image.dataset.fallbackApplied = 'true';
    image.src = FALLBACK_WHEEL_IMAGE;
  };
  image.addEventListener('error', applyFallback);
  if (image.complete && image.naturalWidth === 0) applyFallback();
});

// Home search is a focused entry point into the complete Discover experience.
const searchModeButtons = [...document.querySelectorAll('[data-home-search-mode]')];
const searchInput = document.querySelector('#home-search-query');
const searchInputRow = document.querySelector('#home-search-input-row');
const imagePanel = document.querySelector('#home-image-panel');
const vehiclePanel = document.querySelector('#home-vehicle-panel');
const imageInput = document.querySelector('#home-image-file');
const imageChoose = document.querySelector('#home-image-choose');
const imageName = document.querySelector('#home-image-name');
const imageSelected = document.querySelector('#home-image-selected');
const imageSubmit = document.querySelector('#home-image-submit');
const imageStatus = document.querySelector('#home-image-status');
const imageResults = document.querySelector('#home-image-results');
let homeVehicleState = { market: 'usdm', makes: [], models: [], years: [], modifications: [] };
const searchHint = document.querySelector('#home-search-hint');
const searchSubmit = document.querySelector('#home-search-submit');

let activeSearchMode = 'keyword';

const searchModeCopy = {
  keyword: {
    placeholder: 'Search by model, design, diameter or specification',
    hint: 'Search model names, design language, diameter and available specifications.',
    button: 'Search',
    icon: 'search',
  },
  url: {
    placeholder: 'Paste a public product page URL',
    hint: 'Enter a product page link. Review the extracted details before matching OURANOS designs.',
    button: 'Analyse link',
    icon: 'arrow-right',
  },
  image: {
    hint: 'Choose a reference image to begin visual discovery.',
  },
  vehicle: {
    hint: 'Select your vehicle and review factory wheel specifications without leaving this page.',
  },
};

function setHomeSearchMode(mode) {
  if (!Object.hasOwn(searchModeCopy, mode)) return;
  activeSearchMode = mode;
  searchModeButtons.forEach((button) => {
    const active = button.dataset.homeSearchMode === mode;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });

  const usesInput = mode === 'keyword' || mode === 'url';
  searchInputRow.hidden = !usesInput;
  if (imagePanel) imagePanel.hidden = mode !== 'image';
  if (vehiclePanel) vehiclePanel.hidden = mode !== 'vehicle';
  searchHint.textContent = searchModeCopy[mode].hint;

  if (usesInput) {
    const inputType = mode === 'url' ? 'url' : 'search';
    searchInput.setAttribute('type', inputType);
    searchInput.type = inputType;
    searchInput.setAttribute('placeholder', searchModeCopy[mode].placeholder);
    searchInput.placeholder = searchModeCopy[mode].placeholder;
    searchSubmit.textContent = searchModeCopy[mode].button;
    searchSubmit.icon = searchModeCopy[mode].icon;
  }
}

function openDiscover() {
  const params = new URLSearchParams({ mode: activeSearchMode });
  if (activeSearchMode === 'keyword' || activeSearchMode === 'url') {
    const value = searchInput?.value.trim() || '';
    if (!value) {
      searchInput?.focus();
      return;
    }
    params.set(activeSearchMode === 'url' ? 'url' : 'q', value);
  }
  window.location.assign('/discover/?' + params.toString());
}

searchModeButtons.forEach((button) => {
  button.addEventListener('click', () => setHomeSearchMode(button.dataset.homeSearchMode));
});
searchSubmit?.addEventListener('click', openDiscover);

searchInput?.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    openDiscover();
  }
});
setHomeSearchMode('keyword');

async function setHomeSelectOptions(select, items, placeholder) {
  await Promise.all(['p-select', 'p-select-option'].map((tag) => customElements.whenDefined(tag)));
  const fragment = document.createDocumentFragment();
  const empty = document.createElement('p-select-option');
  empty.value = '';
  empty.textContent = placeholder;
  fragment.append(empty);
  items.forEach((item) => {
    const label = typeof item === 'string' ? item : item?.name || item?.title || item?.label || item?.slug || item?.code || '';
    const value = typeof item === 'string' ? item.toLowerCase().replace(/\s+/g, '-') : item?.slug || item?.id || item?.code || String(label).toLowerCase().replace(/\s+/g, '-');
    const option = document.createElement('p-select-option');
    option.value = String(value);
    option.textContent = String(label);
    fragment.append(option);
  });
  select.replaceChildren(fragment);
  select.value = '';
  select.setAttribute('value', '');
}
async function homeVehicleApi(path, params = {}) {
  const query = new URLSearchParams({ region: homeVehicleState.market, ...params });
  const response = await fetch('/api/wheel-size/' + path + '?' + query, { headers: { accept: 'application/json' } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || data.error || 'Vehicle data is unavailable.');
  const list = Array.isArray(data) ? data : Array.isArray(data.data) ? data.data : Array.isArray(data.results) ? data.results : Array.isArray(data.items) ? data.items : [];
  return list;
}
function homeVehicleStatus(message) {
  const status = document.querySelector('#home-vehicle-status');
  if (status) status.textContent = message;
}
async function loadHomeVehicleMakes() {
  const make = document.querySelector('#home-vehicle-make');
  try {
    homeVehicleState.makes = await homeVehicleApi('makes');
    await setHomeSelectOptions(make, homeVehicleState.makes, 'Select manufacturer');
    make.disabled = false;
    homeVehicleStatus('Select a manufacturer to continue.');
  } catch (error) { homeVehicleStatus(error.message); }
}
const homeMarket = document.querySelector('#home-vehicle-market');
const homeMake = document.querySelector('#home-vehicle-make');
const homeModel = document.querySelector('#home-vehicle-model');
const homeYear = document.querySelector('#home-vehicle-year');
const homeModification = document.querySelector('#home-vehicle-modification');
const homeConfigurations = document.querySelector('#home-vehicle-configurations');
async function loadHomeVehicleSelect(path, params, target, placeholder) {
  target.disabled = true;
  await setHomeSelectOptions(target, [], placeholder);
  const items = await homeVehicleApi(path, params);
  await setHomeSelectOptions(target, items, placeholder);
  target.disabled = false;
}
homeMarket?.addEventListener('change', async () => {
  homeVehicleState.market = homeMarket.value;
  homeConfigurations.hidden = true;
  await loadHomeVehicleMakes();
});
homeMake?.addEventListener('change', async () => {
  homeConfigurations.hidden = true;
  homeModel.disabled = homeYear.disabled = homeModification.disabled = true;
  if (!homeMake.value) return;
  try { await loadHomeVehicleSelect('models', { make: homeMake.value }, homeModel, 'Select model'); homeVehicleStatus('Select a model.'); }
  catch (error) { homeVehicleStatus(error.message); }
});
homeModel?.addEventListener('change', async () => {
  homeConfigurations.hidden = true;
  homeYear.disabled = homeModification.disabled = true;
  if (!homeModel.value) return;
  try { await loadHomeVehicleSelect('years', { make: homeMake.value, model: homeModel.value }, homeYear, 'Select year'); homeVehicleStatus('Select a model year.'); }
  catch (error) { homeVehicleStatus(error.message); }
});
homeYear?.addEventListener('change', async () => {
  homeConfigurations.hidden = true;
  homeModification.disabled = true;
  if (!homeYear.value) return;
  try { await loadHomeVehicleSelect('modifications', { make: homeMake.value, model: homeModel.value, year: homeYear.value }, homeModification, 'Select modification'); homeVehicleStatus('Select the exact vehicle modification.'); }
  catch (error) { homeVehicleStatus(error.message); }
});
homeModification?.addEventListener('change', async () => {
  homeConfigurations.hidden = true;
  if (!homeModification.value) return;
  homeVehicleStatus('Retrieving factory wheel data…');
  try {
    const data = await homeVehicleApi('search/by_model', { make: homeMake.value, model: homeModel.value, year: homeYear.value, modification: homeModification.value });
    const records = Array.isArray(data) ? data : [];
    const rows = records.flatMap((record) => {
      const packages = Array.isArray(record.wheels) && record.wheels.length ? record.wheels : [record];
      return packages.map((item) => {
        const front = item.front || item.front_wheel || item.frontWheel || {};
        const rear = item.rear || item.rear_wheel || item.rearWheel || front;
        const size = (wheel) => wheel.size || wheel.title || [wheel.width || wheel.rim_width, wheel.diameter || wheel.rim_diameter].filter(Boolean).join(' × ') || '—';
        const pcd = front.bolt_pattern || front.pcd || item.pcd || record.pcd || '—';
        const bore = front.centre_bore || front.center_bore || front.cb || item.centre_bore || record.centre_bore || '—';
        return { type: record.is_oe ? 'Factory' : 'Alternative', front: size(front), rear: size(rear), pcd, bore };
      });
    });
    homeConfigurations.replaceChildren();
    if (!rows.length) {
      homeConfigurations.textContent = 'No factory wheel specifications were returned for this vehicle.';
    } else {
      const heading = document.createElement('strong'); heading.textContent = 'Factory wheel configurations';
      const table = document.createElement('table');
      table.innerHTML = '<thead><tr><th>Type</th><th>Front</th><th>Rear</th><th>PCD</th><th>Centre bore</th><th>Selection</th></tr></thead>';
      const body = document.createElement('tbody');
      rows.forEach((item, index) => { const tr = document.createElement('tr'); [item.type,item.front,item.rear,item.pcd,item.bore].forEach((value) => { const td=document.createElement('td'); td.textContent=String(value); tr.append(td); }); const action=document.createElement('td'); const select=document.createElement('button'); select.type='button'; select.className='home-vehicle-config-select'; select.textContent='Select'; select.setAttribute('aria-pressed','false'); select.addEventListener('click',()=>{ body.querySelectorAll('tr').forEach((row)=>row.classList.remove('is-selected')); body.querySelectorAll('button').forEach((button)=>{button.textContent='Select';button.setAttribute('aria-pressed','false');}); tr.classList.add('is-selected'); select.textContent='Selected'; select.setAttribute('aria-pressed','true'); homeVehicleStatus('Selected factory configuration ' + (index + 1) + '. Front ' + item.front + ' · Rear ' + item.rear + ' · PCD ' + item.pcd + ' · Centre bore ' + item.bore + '.'); }); action.append(select); tr.append(action); body.append(tr); });
      table.append(body); homeConfigurations.append(heading, table);
    }
    homeConfigurations.hidden = false;
    homeVehicleStatus(rows.length + ' factory configuration(s) retrieved from Wheel-Size. Review the data before selecting a wheel.');
  } catch (error) { homeVehicleStatus('Factory wheel data unavailable: ' + error.message); }
});
loadHomeVehicleMakes();
imageSubmit?.addEventListener('click', async () => {
  const file = imageInput?.files?.[0];
  if (!file || imageSubmit.disabled) return;
  imageSubmit.disabled = true;
  imageSubmit.textContent = 'Analysing image…';
  imageStatus.textContent = 'Uploading the reference image and analysing wheel design features…';
  imageResults.hidden = true;
  try {
    const form = new FormData();
    form.append('image', file, file.name);
    const response = await fetch('/api/discover/image', { method: 'POST', body: form, headers: { accept: 'application/json' } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || data.error || 'Image upload failed.');
    const jobId = data.jobId;
    const started = Date.now();
    while (Date.now() - started < 120000) {
      await new Promise((resolve) => setTimeout(resolve, 1800));
      const statusResponse = await fetch('/api/discover/jobs/' + encodeURIComponent(jobId), { headers: { accept: 'application/json' } });
      const statusData = await statusResponse.json().catch(() => ({}));
      if (!statusResponse.ok) throw new Error(statusData.error || 'Unable to retrieve image search status.');
      if (statusData.job?.status === 'failed') throw new Error(statusData.job.error_message || 'Image analysis failed.');
      if (statusData.job?.status === 'completed') {
        const matches = statusData.matches || [];
        imageResults.replaceChildren();
        const heading = document.createElement('strong');
        heading.textContent = 'OURANOS visual matches';
        imageResults.append(heading);
        if (!matches.length) {
          const empty = document.createElement('p');
          empty.textContent = 'No indexed OURANOS products matched this reference yet.';
          imageResults.append(empty);
        }
        matches.forEach((match) => {
          const item = document.createElement('div');
          const title = document.createElement('strong');
          title.textContent = match.product_name || match.slug || 'OURANOS wheel';
          const detail = document.createElement('span');
          detail.textContent = String(match.match_type || 'visual match').replaceAll('_', ' ') + (Number.isFinite(match.similarity_score) ? ' · ' + (match.similarity_score * 100).toFixed(1) + '%' : '');
          item.append(title, detail);
          imageResults.append(item);
        });
        imageResults.hidden = false;
        imageStatus.textContent = 'Image analysis complete.';
        break;
      }
      imageStatus.textContent = 'Analysing the wheel image and searching the OURANOS catalogue…';
    }
  } catch (error) {
    imageStatus.textContent = error instanceof Error ? error.message : 'Image search failed.';
  } finally {
    imageSubmit.disabled = false;
    imageSubmit.textContent = 'Find matching wheels';
  }
});

imageChoose?.addEventListener('click', () => imageInput?.click());
imageInput?.addEventListener('change', () => {
  const file = imageInput.files?.[0];
  if (!file) return;
  if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) {
    imageName.textContent = 'Choose a JPG, PNG or WEBP image up to 10 MB.';
    return;
  }
  imageName.textContent = file.name;
  imageSelected.hidden = false;
  imageSelected.textContent = (file.size / 1024 / 1024).toFixed(2) + ' MB · Ready to search';
  imageSubmit.disabled = false;
  imageStatus.textContent = 'Reference image ready. Select Find matching wheels to search OURANOS designs.';
});


const pauseButton = document.getElementById('pause-button');
const video = document.querySelector('.home-hero__video');

if (pauseButton && video instanceof HTMLVideoElement) {
  const syncPauseButton = () => {
    pauseButton.textContent = video.paused ? 'Play Video' : 'Pause Video';
    pauseButton.icon = video.paused ? 'play' : 'pause';
  };
  video.addEventListener('play', syncPauseButton);
  video.addEventListener('pause', syncPauseButton);
  pauseButton.addEventListener('click', () => {
    video[video.paused ? 'play' : 'pause']();
  });
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    video.autoplay = false;
    video.pause();
  }
  syncPauseButton();
}

const processSwitch=document.querySelector('#home-process-switch');
const processImage=document.querySelector('#home-process-image');
const processCaption=document.querySelector('#home-process-caption');
const processCredit=document.querySelector('#home-process-credit');
const processTitle=document.querySelector('#home-process-title');
const processParameters=document.querySelector('#home-process-parameters');
const processData={
 forging:{title:'Forging Line',image:'https://a0.pickpik.com/images/740/122/close-up-of-cnc-milling-machine-cutting-metal-with-coolant-spray.jpg',alt:'CNC milling cutter machining a metal workpiece with metal chips',caption:'FORGING LINE / PRECISION MACHINING DETAIL',credit:'Image source · Pickpik · Commercial use free',href:'https://www.pickpik.com/en/free-stock-photo-y4bwd',rows:[['RAW MATERIAL','Aerospace-Grade 6061-T6 Billet'],['FORGING PRESS','10,000-Ton Closed-Die Multi-Directional'],['MACHINING TOLERANCE','±0.02 mm (5-Axis CNC)'],['HEAT TREATMENT','Continuous T6 Solution & Aging']]},
 casting:{title:'Casting & Flow Forming',image:'https://commons.wikimedia.org/wiki/Special:FilePath/Gussmetallschmelze.jpg?width=1600',alt:'Close-up view of a hot metal casting mould and die',caption:'CASTING & FLOW FORMING / MOULD DETAIL',credit:'Image source · H005 · Public Domain',href:'https://commons.wikimedia.org/wiki/File:Gussmetallschmelze.jpg',rows:[['CASTING METHOD','Low-Pressure Die Casting (LPDC)'],['RIM FORMING','3-Roller Hot Flow Forming (-18% Weight)'],['MOLD DEVELOPMENT','In-House Moldflow & CNC Tooling (35 Days)'],['X-RAY INSPECTION','100% Inline Porosity & Structural Scan']]}
};
function renderHomeProcess(key){
 const data=processData[key]||processData.forging;
 processTitle.textContent=data.title;processImage.src=data.image;processImage.alt=data.alt;processCaption.textContent=data.caption;processCredit.textContent=data.credit;processCredit.href=data.href;processParameters.replaceChildren();
 data.rows.forEach(([label,value],index)=>{const row=document.createElement('div');row.className='home-process__parameter';const eyebrow=document.createElement('p-text');eyebrow.setAttribute('size','xs');eyebrow.setAttribute('color','contrast-medium');eyebrow.textContent=label;const strong=document.createElement('strong');strong.textContent=value;row.append(eyebrow,strong);processParameters.append(row);if(index<data.rows.length-1){const divider=document.createElement('p-divider');divider.setAttribute('color','contrast-low');processParameters.append(divider);}});
}
processSwitch?.addEventListener('change',event=>renderHomeProcess(event.detail?.value||processSwitch.value));
processSwitch?.addEventListener('update',event=>renderHomeProcess(event.detail?.value||processSwitch.value));
renderHomeProcess('forging');
const dossierFlyout=document.querySelector('#home-dossier-flyout');
const dossierOpen=document.querySelector('#home-open-dossier');
const dossierClose=document.querySelector('#home-dossier-close');
const dossierForm=document.querySelector('#home-dossier-form');
const dossierStatus=document.querySelector('#home-dossier-status');
const dossierSubmit=document.querySelector('#home-dossier-submit');
const dossierDownload=document.querySelector('#home-dossier-download');
dossierOpen?.addEventListener('click',async()=>{await customElements.whenDefined('p-flyout');dossierFlyout.open=true;});
dossierClose?.addEventListener('click',()=>{dossierFlyout.open=false;});
dossierFlyout?.addEventListener('dismiss',()=>{dossierFlyout.open=false;});
dossierForm?.addEventListener('submit',async event=>{
 event.preventDefault();
 const email=document.querySelector('#home-dossier-email')?.value?.trim()||'';
 const company=document.querySelector('#home-dossier-company')?.value?.trim()||'';
 const partner=document.querySelector('#home-dossier-partner')?.value||'';
 const requestType=document.querySelector('#home-dossier-request')?.value||'dossier';
 const honeypot=dossierForm.elements.website?.value||'';
 if(!email||!partner||honeypot){dossierStatus.textContent='Enter a company email and select a cooperation type.';return;}
 dossierSubmit.setAttribute('loading','true');dossierStatus.textContent='Submitting your request…';dossierDownload.hidden=true;
 try{
  const response=await fetch('/api/manufacturing-requests',{method:'POST',headers:{'content-type':'application/json',accept:'application/json'},body:JSON.stringify({company_email:email,company_name:company,partner_type:partner,request_type:requestType,website:honeypot})});
  const result=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(result.message||result.error||'The request could not be submitted.');
  if(requestType==='dossier'){dossierStatus.textContent='Request received. Reference: '+result.reference+'. Download the whitepaper below.';dossierDownload.hidden=false;}
  else dossierStatus.textContent='Audit request received. Reference: '+result.reference+'. Our team will contact you to arrange a suitable time.';
 }catch(error){dossierStatus.textContent=error instanceof Error?error.message:'The request could not be submitted.';}
 finally{dossierSubmit.removeAttribute('loading');}
});


// PDS personalized-mailing hero: the full-bleed video insets into a rounded frame as it scrolls away.
const personalizedHero = document.getElementById('pm-hero');
const personalizedFrame = document.getElementById('pm-hero-frame');
const scrollNext = document.getElementById('pm-scroll-next');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp01 = (value) => Math.min(1, Math.max(0, value));
const easeInOut = (value) => value < 0.5 ? 2 * value * value : 1 - Math.pow(-2 * value + 2, 2) / 2;
let heroFrameRequest = 0;

function updatePersonalizedHero() {
  if (!personalizedHero || !personalizedFrame) return;
  const progress = clamp01(-personalizedHero.getBoundingClientRect().top / (window.innerHeight * 0.85));
  const eased = reducedMotion ? 0 : easeInOut(progress);
  personalizedFrame.style.setProperty('--pm-hero-inset', `${eased * 6}vh ${eased * 6}vw`);
  personalizedFrame.style.setProperty('--pm-hero-radius', `${eased * 1.5}rem`);
  if (scrollNext) {
    const opacity = clamp01(1 - progress * 2.5);
    scrollNext.style.opacity = String(opacity);
    scrollNext.inert = opacity === 0;
  }
}
window.addEventListener('scroll', () => {
  cancelAnimationFrame(heroFrameRequest);
  heroFrameRequest = requestAnimationFrame(updatePersonalizedHero);
}, { passive: true });
window.addEventListener('resize', updatePersonalizedHero);
scrollNext?.addEventListener('click', () => {
  window.scrollBy({ top: window.innerHeight * 0.9, behavior: reducedMotion ? 'auto' : 'smooth' });
});
updatePersonalizedHero();

// The three discovery tiles behave as a single-open accordion, retaining the PDS editorial tile composition.
const categoryTriggers = [...document.querySelectorAll('[data-home-category-trigger]')];
categoryTriggers.forEach((trigger) => {
  trigger.addEventListener('click', () => {
    const wasOpen = trigger.getAttribute('aria-expanded') === 'true';
    categoryTriggers.forEach((item) => {
      item.setAttribute('aria-expanded', 'false');
      const panel = document.getElementById(item.getAttribute('aria-controls'));
      if (panel) panel.hidden = true;
      item.closest('.home-explore-card')?.classList.remove('is-open');
    });
    if (!wasOpen) {
      trigger.setAttribute('aria-expanded', 'true');
      const panel = document.getElementById(trigger.getAttribute('aria-controls'));
      if (panel) panel.hidden = false;
      trigger.closest('.home-explore-card')?.classList.add('is-open');
    }
  });
});

// Staggered reveal on scroll, matching the template's once-only entrance behaviour.
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.dataset.revealed = '';
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('[data-reveal]').forEach((element) => revealObserver.observe(element));
} else {
  document.querySelectorAll('[data-reveal]').forEach((element) => element.dataset.revealed = '');
}

// The key figures count up on entry; their final values remain available in the text content.
const homeKpis = document.getElementById('home-kpis');
if (homeKpis && !reducedMotion && 'IntersectionObserver' in window) {
  const countUps = [...homeKpis.querySelectorAll('[data-countup]')];
  countUps.forEach((element) => { element.textContent = '0'; });
  const countObserver = new IntersectionObserver((entries, observer) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    countUps.forEach((element) => {
      const target = Number(element.dataset.countup);
      let start;
      const tick = (time) => {
        start ??= time;
        const progress = Math.min(1, (time - start) / 1200);
        element.textContent = String(Math.round(target * (1 - Math.pow(1 - progress, 3))));
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.4 });
  countObserver.observe(homeKpis);
}

// A compact OURANOS specialist bar replaces the personal sales-advisor bar of the reference template.
const contactBar = document.getElementById('home-contact-bar');
const homeFooter = document.querySelector('footer');
const homeContactSection = document.getElementById('pm-contact');
let heroIsVisible = true;
let contactIsVisible = false;
let footerIsVisible = false;
function syncContactBar() {
  if (!contactBar) return;
  const shown = !heroIsVisible && !contactIsVisible && !footerIsVisible;
  contactBar.toggleAttribute('data-shown', shown);
  contactBar.inert = !shown;
}
if (contactBar && 'IntersectionObserver' in window) {
  const heroObserver = new IntersectionObserver((entries) => {
    heroIsVisible = entries[0]?.isIntersecting ?? true;
    syncContactBar();
  }, { threshold: 0.08 });
  if (personalizedHero) heroObserver.observe(personalizedHero);
  const footerObserver = new IntersectionObserver((entries) => {
    footerIsVisible = entries[0]?.isIntersecting ?? false;
    syncContactBar();
  }, { threshold: 0.01 });
  if (homeContactSection) {
    const contactObserver = new IntersectionObserver((entries) => {
      contactIsVisible = entries[0]?.isIntersecting ?? false;
      syncContactBar();
    }, { threshold: 0.08 });
    contactObserver.observe(homeContactSection);
  }
  if (homeFooter) footerObserver.observe(homeFooter);
}
document.getElementById('home-contact-discover')?.addEventListener('click', () => {
  document.getElementById('home-super-search')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
});
