import './style.css';

const FALLBACK_WHEEL_IMAGE =
  'https://cdn.sanity.io/images/c8ihu5xk/production/590d943606b38e22443193de2bfc803dced2ff64-7008x4672.jpg';

// Load the first editorial image and the two programme cards immediately; defer lower sections.
document
  .querySelectorAll('.home-discovery__visual img, .home-category__image img')
  .forEach((image) => {
    image.loading = 'eager';
  });

// Keep editorial photography resilient when third-party image hosts block hotlinking.
document.querySelectorAll('.ouranos-home img').forEach((image) => {
  const applyFallback = () => {
    if (image.dataset.fallbackApplied === 'true') return;
    image.dataset.fallbackApplied = 'true';
    image.src = FALLBACK_WHEEL_IMAGE;
  };

  image.addEventListener('error', applyFallback);
  if (image.complete && image.naturalWidth === 0) applyFallback();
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
