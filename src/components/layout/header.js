const header = document.querySelector('.ouranos-header');

if (header) {
  const navDrilldown = header.querySelector('#nav-drilldown');
  const navButton = header.querySelector('#nav-button');
  const categoryTabs = header.querySelector('#ouranos-category-tabs');
  const wheelsTrigger = header.querySelector('#ouranos-wheels-trigger');
  const wheelsMenu = header.querySelector('#ouranos-wheels-mega-menu');

  if (wheelsTrigger && wheelsMenu) {
    let closeTimer;
    let openedByHover = false;
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
    const setWheelsMenuOpen = (open) => {
      window.clearTimeout(closeTimer);
      wheelsMenu.hidden = !open;
      wheelsTrigger.setAttribute('aria-expanded', String(open));
      header.classList.toggle('has-wheels-menu-open', open);
    };
    const scheduleClose = () => {
      window.clearTimeout(closeTimer);
      closeTimer = window.setTimeout(() => {
        openedByHover = false;
        setWheelsMenuOpen(false);
      }, 180);
    };

    wheelsTrigger.addEventListener('click', () => {
      // Pointer entry opens the desktop menu before the click event arrives.
      if (canHover.matches && openedByHover) {
        openedByHover = false;
        setWheelsMenuOpen(true);
        return;
      }
      setWheelsMenuOpen(wheelsMenu.hidden);
    });
    wheelsTrigger.addEventListener('pointerenter', () => {
      if (!canHover.matches) return;
      openedByHover = true;
      setWheelsMenuOpen(true);
    });
    wheelsMenu.addEventListener('pointerenter', () => window.clearTimeout(closeTimer));
    wheelsTrigger.addEventListener('pointerleave', () => {
      if (canHover.matches) scheduleClose();
    });
    wheelsMenu.addEventListener('pointerleave', () => {
      if (canHover.matches) scheduleClose();
    });
    wheelsTrigger.addEventListener('focus', () => {
      if (wheelsTrigger.matches(':focus-visible')) setWheelsMenuOpen(true);
    });
    wheelsMenu.addEventListener('focusout', (event) => {
      if (!wheelsMenu.contains(event.relatedTarget) && event.relatedTarget !== wheelsTrigger) {
        scheduleClose();
      }
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !wheelsMenu.hidden) {
        setWheelsMenuOpen(false);
        wheelsTrigger.focus();
      }
    });
    document.addEventListener('pointerdown', (event) => {
      if (!header.contains(event.target)) setWheelsMenuOpen(false);
    });
    wheelsMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setWheelsMenuOpen(false));
    });
  }

  if (navDrilldown && navButton) {
    navButton.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('ouranos:ai-close'));
      navDrilldown.open = true;
    });
    navDrilldown.addEventListener('dismiss', (event) => {
      event.target.open = false;
    });
    navDrilldown.addEventListener('update', (event) => {
      event.target.activeIdentifier = event.detail.activeIdentifier;
    });
  }

  const accountButton = header.querySelector('#ouranos-account');
  accountButton?.addEventListener('click', () => { window.location.href = '/account/'; });

  if (categoryTabs) {
    categoryTabs.addEventListener('update', (event) => {
      event.target.activeTabIndex = event.detail.activeTabIndex;
    });
  }

  // The shared header owns only its own white foreground; page and workspace themes remain page-scoped.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('video[autoplay]').forEach((video) => {
      if (video instanceof HTMLVideoElement) {
        video.pause();
        video.removeAttribute('autoplay');
      }
    });
  }
  header.dataset.sharedHeaderReady = 'true';
  header.dataset.themeControllerReady = 'true';
}