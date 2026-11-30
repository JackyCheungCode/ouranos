import './style.css';

const FALLBACK_WHEEL_IMAGE =
  'https://cdn.sanity.io/images/c8ihu5xk/production/590d943606b38e22443193de2bfc803dced2ff64-7008x4672.jpg';

// Prioritise the first viewport and keep editorial photography resilient.
document.querySelectorAll('.home-explore-card__visual img').forEach((image) => {
  image.loading = 'eager';
});

document.querySelectorAll('.ouranos-home img').forEach((image) => {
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
const searchPrompt = document.querySelector('#home-search-prompt');
const searchPromptText = document.querySelector('#home-search-prompt-text');
const searchHint = document.querySelector('#home-search-hint');
const searchSubmit = document.querySelector('#home-search-submit');
const searchContinue = document.querySelector('#home-search-continue');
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
    prompt: 'Continue to Discover Wheels to upload a JPG, PNG or WEBP reference image.',
    hint: 'Search from a reference wheel image.',
    button: 'Choose image',
  },
  vehicle: {
    prompt: 'Continue to select your manufacturer, model, year and modification using Wheel-Size vehicle data.',
    hint: 'Retrieve factory front and rear wheel configurations for your exact vehicle.',
    button: 'Select vehicle',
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
  searchPrompt.hidden = usesInput;
  searchHint.textContent = searchModeCopy[mode].hint;

  if (usesInput) {
    const inputType = mode === 'url' ? 'url' : 'search';
    searchInput.setAttribute('type', inputType);
    searchInput.type = inputType;
    searchInput.setAttribute('placeholder', searchModeCopy[mode].placeholder);
    searchInput.placeholder = searchModeCopy[mode].placeholder;
    searchSubmit.textContent = searchModeCopy[mode].button;
    searchSubmit.icon = searchModeCopy[mode].icon;
  } else {
    searchPromptText.textContent = searchModeCopy[mode].prompt;
    searchContinue.textContent = searchModeCopy[mode].button;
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
searchContinue?.addEventListener('click', openDiscover);
searchInput?.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    openDiscover();
  }
});
setHomeSearchMode('keyword');

// Keep the three PDS accordions mutually exclusive.
const exploreAccordions = [...document.querySelectorAll('.home-explore-card')];
exploreAccordions.forEach((accordion) => {
  accordion.addEventListener('update', (event) => {
    const isOpening = Boolean(event.detail?.open);
    if (isOpening) {
      exploreAccordions.forEach((other) => {
        if (other !== accordion) other.open = false;
      });
    }
    accordion.open = isOpening;
  });
});

const pauseButton = document.getElementById('pause-button');
const video = document.querySelector('.ouranos-banner-video');

if (pauseButton && video instanceof HTMLVideoElement) {
  pauseButton.addEventListener('click', () => {
    const isPaused = video.paused;
    video[isPaused ? 'play' : 'pause']();
    pauseButton.textContent = isPaused ? 'Pause Video' : 'Play Video';
    pauseButton.icon = isPaused ? 'pause' : 'play';
  });
}
