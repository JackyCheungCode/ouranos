import './style.css';

const slides = [...document.querySelectorAll('[data-home-slide]')];
const dots = [...document.querySelectorAll('[data-home-dot]')];
const progress = document.querySelector('[data-home-progress]');
const toggleButton = document.querySelector('[data-home-toggle]');
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
let activeIndex = 0;
let paused = reducedMotionQuery.matches;
let timer = null;
let pointerInsideHero = false;
let focusInsideHero = false;
const interval = 7200;

function resetProgress() {
  if (!progress) return;
  progress.style.transition = 'none';
  progress.style.transform = 'scaleX(0)';
  void progress.offsetWidth;
  if (!paused && !reducedMotionQuery.matches) {
    progress.style.transition = `transform ${interval}ms linear`;
    progress.style.transform = 'scaleX(1)';
  }
}

function stopAutoplay() {
  if (timer) window.clearInterval(timer);
  timer = null;
}

function setSlide(index) {
  if (!slides.length) return;
  activeIndex = (index + slides.length) % slides.length;
  slides.forEach((slide, position) => {
    const active = position === activeIndex;
    slide.classList.toggle('is-active', active);
    slide.hidden = !active;
    slide.setAttribute('aria-hidden', String(!active));
  });
  dots.forEach((dot, position) => {
    const active = position === activeIndex;
    dot.classList.toggle('is-active', active);
    if (active) dot.setAttribute('aria-current', 'true');
    else dot.removeAttribute('aria-current');
  });
  resetProgress();
}

function startAutoplay() {
  stopAutoplay();
  resetProgress();
  if (paused || reducedMotionQuery.matches || pointerInsideHero || focusInsideHero || document.hidden || slides.length < 2) return;
  timer = window.setInterval(() => setSlide(activeIndex + 1), interval);
}

function setPaused(value) {
  paused = value;
  if (toggleButton) {
    toggleButton.textContent = paused ? '▶' : 'Ⅱ';
    toggleButton.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
  }
  startAutoplay();
}

document.querySelector('[data-home-prev]')?.addEventListener('click', () => {
  setSlide(activeIndex - 1);
  startAutoplay();
});
document.querySelector('[data-home-next]')?.addEventListener('click', () => {
  setSlide(activeIndex + 1);
  startAutoplay();
});
dots.forEach((dot) => {
  dot.addEventListener('click', () => {
    const index = Number(dot.dataset.homeDot);
    if (Number.isInteger(index)) setSlide(index);
    startAutoplay();
  });
});
toggleButton?.addEventListener('click', () => setPaused(!paused));
const heroCarousel = document.querySelector('#porsche-home-hero');
heroCarousel?.addEventListener('mouseenter', () => {
  pointerInsideHero = true;
  stopAutoplay();
});
heroCarousel?.addEventListener('mouseleave', () => {
  pointerInsideHero = false;
  startAutoplay();
});
// Pause while a keyboard or assistive-technology user is interacting with carousel controls.
heroCarousel?.addEventListener('focusin', () => {
  focusInsideHero = true;
  stopAutoplay();
});
heroCarousel?.addEventListener('focusout', (event) => {
  if (!heroCarousel.contains(event.relatedTarget)) {
    focusInsideHero = false;
    startAutoplay();
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopAutoplay();
  else startAutoplay();
});
reducedMotionQuery.addEventListener?.('change', (event) => {
  if (event.matches) setPaused(true);
});
setSlide(0);
setPaused(paused);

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
  image: { hint: 'Choose a reference image to begin visual discovery.' },
  vehicle: { hint: 'Select your vehicle and review factory wheel specifications without leaving this page.' },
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
  if (searchInputRow) searchInputRow.hidden = !usesInput;
  if (imagePanel) imagePanel.hidden = mode !== 'image';
  if (vehiclePanel) vehiclePanel.hidden = mode !== 'vehicle';
  if (searchHint) searchHint.textContent = searchModeCopy[mode].hint;
  if (usesInput && searchInput && searchSubmit) {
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
  return Array.isArray(data) ? data : Array.isArray(data.data) ? data.data : Array.isArray(data.results) ? data.results : Array.isArray(data.items) ? data.items : [];
}

function homeVehicleStatus(message) {
  const status = document.querySelector('#home-vehicle-status');
  if (status) status.textContent = message;
}

async function loadHomeVehicleMakes() {
  const make = document.querySelector('#home-vehicle-make');
  if (!make) return;
  try {
    homeVehicleState.makes = await homeVehicleApi('makes');
    await setHomeSelectOptions(make, homeVehicleState.makes, 'Select manufacturer');
    make.disabled = false;
    homeVehicleStatus('Select a manufacturer to continue.');
  } catch (error) {
    homeVehicleStatus(error instanceof Error ? error.message : 'Vehicle data is unavailable.');
  }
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
  if (homeConfigurations) homeConfigurations.hidden = true;
  await loadHomeVehicleMakes();
});
homeMake?.addEventListener('change', async () => {
  if (homeConfigurations) homeConfigurations.hidden = true;
  if (homeModel && homeYear && homeModification) homeModel.disabled = homeYear.disabled = homeModification.disabled = true;
  if (!homeMake.value || !homeModel) return;
  try {
    await loadHomeVehicleSelect('models', { make: homeMake.value }, homeModel, 'Select model');
    homeVehicleStatus('Select a model.');
  } catch (error) {
    homeVehicleStatus(error instanceof Error ? error.message : 'Vehicle data is unavailable.');
  }
});
homeModel?.addEventListener('change', async () => {
  if (homeConfigurations) homeConfigurations.hidden = true;
  if (homeYear && homeModification) homeYear.disabled = homeModification.disabled = true;
  if (!homeModel.value || !homeYear) return;
  try {
    await loadHomeVehicleSelect('years', { make: homeMake.value, model: homeModel.value }, homeYear, 'Select year');
    homeVehicleStatus('Select a model year.');
  } catch (error) {
    homeVehicleStatus(error instanceof Error ? error.message : 'Vehicle data is unavailable.');
  }
});
homeYear?.addEventListener('change', async () => {
  if (homeConfigurations) homeConfigurations.hidden = true;
  if (homeModification) homeModification.disabled = true;
  if (!homeYear.value || !homeModification) return;
  try {
    await loadHomeVehicleSelect('modifications', { make: homeMake.value, model: homeModel.value, year: homeYear.value }, homeModification, 'Select modification');
    homeVehicleStatus('Select the exact vehicle modification.');
  } catch (error) {
    homeVehicleStatus(error instanceof Error ? error.message : 'Vehicle data is unavailable.');
  }
});
homeModification?.addEventListener('change', async () => {
  if (homeConfigurations) homeConfigurations.hidden = true;
  if (!homeModification.value || !homeConfigurations) return;
  homeVehicleStatus('Retrieving factory wheel data…');
  try {
    const data = await homeVehicleApi('search/by_model', { make: homeMake.value, model: homeModel.value, year: homeYear.value, modification: homeModification.value });
    const rows = data.flatMap((record) => {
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
      const heading = document.createElement('strong');
      heading.textContent = 'Factory wheel configurations';
      const table = document.createElement('table');
      table.innerHTML = '<thead><tr><th>Type</th><th>Front</th><th>Rear</th><th>PCD</th><th>Centre bore</th><th>Selection</th></tr></thead>';
      const body = document.createElement('tbody');
      rows.forEach((item, index) => {
        const tr = document.createElement('tr');
        [item.type, item.front, item.rear, item.pcd, item.bore].forEach((value) => {
          const td = document.createElement('td');
          td.textContent = String(value);
          tr.append(td);
        });
        const action = document.createElement('td');
        const select = document.createElement('p-button');
        select.type = 'button';
        select.setAttribute('variant', 'secondary');
        select.className = 'home-vehicle-config-select';
        select.textContent = 'Select';
        select.setAttribute('aria-pressed', 'false');
        select.addEventListener('click', () => {
          body.querySelectorAll('tr').forEach((row) => row.classList.remove('is-selected'));
          body.querySelectorAll('p-button').forEach((button) => {
            button.textContent = 'Select';
            button.setAttribute('aria-pressed', 'false');
          });
          tr.classList.add('is-selected');
          select.textContent = 'Selected';
          select.setAttribute('aria-pressed', 'true');
          homeVehicleStatus('Selected factory configuration ' + (index + 1) + '. Front ' + item.front + ' · Rear ' + item.rear + ' · PCD ' + item.pcd + ' · Centre bore ' + item.bore + '.');
        });
        action.append(select);
        tr.append(action);
        body.append(tr);
      });
      table.append(body);
      homeConfigurations.append(heading, table);
    }
    homeConfigurations.hidden = false;
    homeVehicleStatus(rows.length + ' factory configuration(s) retrieved. Review the data before selecting a wheel.');
  } catch (error) {
    homeVehicleStatus('Factory wheel data unavailable: ' + (error instanceof Error ? error.message : 'Please try again.'));
  }
});

loadHomeVehicleMakes();

imageChoose?.addEventListener('click', () => imageInput?.click());
imageInput?.addEventListener('change', () => {
  const file = imageInput.files?.[0];
  if (!file) return;
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) {
    imageInput.value = '';
    if (imageSubmit) imageSubmit.disabled = true;
    if (imageSelected) imageSelected.hidden = true;
    if (imageName) imageName.textContent = 'Choose a JPG, PNG or WEBP image up to 10 MB.';
    if (imageStatus) imageStatus.textContent = 'The selected file is not supported. Choose a JPG, PNG or WEBP image up to 10 MB.';
    return;
  }
  if (imageName) imageName.textContent = file.name;
  if (imageSelected) {
    imageSelected.hidden = false;
    imageSelected.textContent = (file.size / 1024 / 1024).toFixed(2) + ' MB · Ready to search';
  }
  if (imageSubmit) imageSubmit.disabled = false;
  if (imageStatus) imageStatus.textContent = 'Reference image ready. Select Find matching wheels to search OURANOS designs.';
});

imageSubmit?.addEventListener('click', async () => {
  const file = imageInput?.files?.[0];
  if (!file || imageSubmit.disabled) return;
  imageSubmit.disabled = true;
  imageSubmit.textContent = 'Analysing image…';
  if (imageStatus) imageStatus.textContent = 'Uploading the reference image and analysing wheel design features…';
  if (imageResults) imageResults.hidden = true;
  try {
    const form = new FormData();
    form.append('image', file, file.name);
    const response = await fetch('/api/discover/image', { method: 'POST', body: form, headers: { accept: 'application/json' } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || data.error || 'Image upload failed.');
    const jobId = data.jobId;
    if (typeof jobId !== 'string' || !jobId.trim()) {
      throw new Error('Image search could not be started because the server did not return a job ID.');
    }
    const started = Date.now();
    let completed = false;
    while (Date.now() - started < 120000) {
      await new Promise((resolve) => setTimeout(resolve, 1800));
      const statusResponse = await fetch('/api/discover/jobs/' + encodeURIComponent(jobId), { headers: { accept: 'application/json' } });
      const statusData = await statusResponse.json().catch(() => ({}));
      if (!statusResponse.ok) throw new Error(statusData.error || 'Unable to retrieve image search status.');
      if (statusData.job?.status === 'failed') throw new Error(statusData.job.error_message || 'Image analysis failed.');
      if (statusData.job?.status === 'completed') {
        completed = true;
        const matches = statusData.matches || [];
        if (imageResults) {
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
        }
        if (imageStatus) imageStatus.textContent = 'Image analysis complete.';
        break;
      }
      if (imageStatus) imageStatus.textContent = 'Analysing the wheel image and searching the OURANOS catalogue…';
    }
    if (!completed) throw new Error('Image search timed out after 2 minutes. Please try again.');
  } catch (error) {
    if (imageStatus) imageStatus.textContent = error instanceof Error ? error.message : 'Image search failed.';
  } finally {
    imageSubmit.disabled = false;
    imageSubmit.textContent = 'Find matching wheels';
  }
});

// Keep the editorial layout intentional when a remote reference image is unavailable.
document.querySelectorAll('.porsche-home img').forEach((img) => {
  img.addEventListener('error', () => {
    if (img.dataset.fallbackShown === 'true') return;
    img.dataset.fallbackShown = 'true';
    img.classList.add('is-broken');
    const host = img.parentElement;
    if (!host || host.querySelector('.porsche-home__image-fallback')) return;
    const fallback = document.createElement('span');
    fallback.className = 'porsche-home__image-fallback';
    fallback.setAttribute('role', 'status');
    fallback.textContent = 'Image temporarily unavailable';
    host.append(fallback);
  }, { once: true });
});

// Reveal editorial modules once they enter the viewport.
const revealItems = document.querySelectorAll('.porsche-reveal');
if ('IntersectionObserver' in window && !reducedMotionQuery.matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}
