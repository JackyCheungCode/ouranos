import './style.css';

const slides = [...document.querySelectorAll('[data-home-slide]')];
const dots = [...document.querySelectorAll('[data-home-dot]')];
const progress = document.querySelector('[data-home-progress]');
const toggleButton = document.querySelector('[data-home-toggle]');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let activeIndex = 0;
let paused = reducedMotion.matches;
let timer = null;
let progressTimer = null;
const interval = 7200;

function setSlide(index) {
  if (!slides.length) return;
  activeIndex = (index + slides.length) % slides.length;

  slides.forEach((slide, position) => {
    const active = position === activeIndex;
    slide.classList.toggle('is-active', active);
    slide.hidden = !active;
    slide.setAttribute('aria-hidden', String(!active));
    const video = slide.querySelector('video');
    if (!video) return;
    if (active && !reducedMotion.matches) {
      const play = video.play();
      if (play && typeof play.catch === 'function') play.catch(() => {});
    } else {
      video.pause();
    }
  });

  dots.forEach((dot, position) => {
    const active = position === activeIndex;
    dot.classList.toggle('is-active', active);
    if (active) dot.setAttribute('aria-current', 'true');
    else dot.removeAttribute('aria-current');
  });
  resetProgress();
}

function resetProgress() {
  if (progress) {
    progress.style.transition = 'none';
    progress.style.transform = 'scaleX(0)';
    void progress.offsetWidth;
    if (!paused && !reducedMotion.matches) {
      progress.style.transition = 'transform 7.2s linear';
      progress.style.transform = 'scaleX(1)';
    }
  }
}

function stopAutoplay() {
  if (timer) window.clearInterval(timer);
  timer = null;
  if (progressTimer) window.clearTimeout(progressTimer);
  progressTimer = null;
}

function startAutoplay() {
  stopAutoplay();
  resetProgress();
  if (paused || reducedMotion.matches || slides.length < 2) return;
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
document.querySelector('#porsche-home-hero')?.addEventListener('mouseenter', stopAutoplay);
document.querySelector('#porsche-home-hero')?.addEventListener('mouseleave', startAutoplay);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopAutoplay();
  else startAutoplay();
});
reducedMotion.addEventListener?.('change', (event) => {
  if (event.matches) {
    setPaused(true);
    slides.forEach((slide) => slide.querySelector('video')?.pause());
  }
});

setSlide(0);
setPaused(paused);

const finderForm = document.querySelector('#porsche-finder-form');
finderForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const location = document.querySelector('#porsche-finder-location')?.value?.trim() || '';
  const url = new URL('https://finder.porsche.com/tw/zh-TW/search');
  if (location) url.searchParams.set('location', location);
  window.location.assign(url.toString());
});

const revealItems = document.querySelectorAll('.porsche-reveal');
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}

document.querySelectorAll('.porsche-home img').forEach((image) => {
  image.addEventListener('error', () => image.classList.add('is-broken'), { once: true });
});