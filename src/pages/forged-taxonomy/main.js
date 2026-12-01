import './style.css';

const page = document.querySelector('[data-forged-taxonomy]');
if (page) {
  page.dataset.ready = 'true';

  const revealItems = [...page.querySelectorAll('[data-reveal]')];
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver((entries, activeObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        activeObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  page.querySelectorAll('.taxonomy-card__image img').forEach((image) => {
    image.addEventListener('error', () => {
      image.closest('.taxonomy-card__image')?.classList.add('is-image-unavailable');
      image.remove();
    }, { once: true });
  });
}
