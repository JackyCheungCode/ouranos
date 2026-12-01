import './style.css';

const page = document.querySelector('[data-forged-taxonomy]');
if (page) {
  page.dataset.ready = 'true';


  // Build compact subcategory chips from the cards on this taxonomy page.
  const cardGrid = page.querySelector('.taxonomy-card-grid');
  const sectionHeading = page.querySelector('.taxonomy-section-heading');
  if (cardGrid && sectionHeading) {
    const cards = [...cardGrid.querySelectorAll('.taxonomy-card')];
    const nav = document.createElement('nav');
    nav.className = 'taxonomy-subcategory-nav';
    nav.setAttribute('aria-label', 'Browse subcategories');
    const label = document.createElement('p');
    label.className = 'taxonomy-subcategory-nav__label';
    label.textContent = 'EXPLORE SUBCATEGORIES';
    nav.append(label);
    cards.forEach((card, index) => {
      const heading = card.querySelector('h3');
      if (!heading) return;
      const id = `taxonomy-subcategory-${index + 1}`;
      card.id = id;
      const chip = document.createElement('a');
      chip.href = `#${id}`;
      chip.textContent = heading.textContent.trim();
      nav.append(chip);
    });
    sectionHeading.after(nav);
  }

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
