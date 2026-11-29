const header = document.querySelector('.ouranos-header');

if (header) {
  const navDrilldown = header.querySelector('#nav-drilldown');
  const navButton = header.querySelector('#nav-button');
  const categoryTabs = header.querySelector('#ouranos-category-tabs');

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
  const headerVideo = header.querySelector('.ouranos-header__video');
  if (headerVideo instanceof HTMLVideoElement && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    headerVideo.pause();
    headerVideo.removeAttribute('autoplay');
  }
  header.dataset.sharedHeaderReady = 'true';
  header.dataset.themeControllerReady = 'true';
}