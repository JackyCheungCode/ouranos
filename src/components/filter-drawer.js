const DEFAULTS = {};
export function attachFilterDrawer({
  content,
  controls,
  mount,
  before = null,
  defaults = {},
  onApply,
  onDraftChange = () => {},
  onClose = () => {},
}) {
  if (!content || !controls?.length) return { isOpen: () => false, refresh: () => {} };

  const originalParent = content.parentElement;
  const originalDisplay = content.style.display;
  content.hidden = true;
  content.setAttribute('aria-hidden', 'true');

  const overlay = document.createElement('div');
  overlay.className = 'ouranos-filter-overlay';
  overlay.hidden = true;
  overlay.setAttribute('aria-hidden', 'true');

  const drawer = document.createElement('section');
  drawer.className = 'ouranos-filter-drawer';
  drawer.setAttribute('role', 'dialog');
  drawer.setAttribute('aria-modal', 'true');
  drawer.setAttribute('aria-labelledby', 'ouranos-filter-title');
  drawer.setAttribute('tabindex', '-1');

  const header = document.createElement('header');
  header.className = 'ouranos-filter-drawer__header';
  header.innerHTML = `
    <div>
      <span class="ouranos-filter-drawer__eyebrow">OURANOS / PRODUCT DISCOVERY</span>
      <h2 id="ouranos-filter-title">Refine your selection</h2>
      <p>Choose the details that matter to you.</p>
    </div>
    <button class="ouranos-filter-drawer__close" type="button" aria-label="Close filters">×</button>
  `;

  const body = document.createElement('div');
  body.className = 'ouranos-filter-drawer__body';
  const fields = content.cloneNode(true);
  fields.hidden = false;
  fields.removeAttribute('aria-hidden');
  fields.removeAttribute('id');
  fields.classList.add('ouranos-filter-drawer__fields');

  const draftControls = {};
  controls.forEach((control) => {
    const draft = fields.querySelector('#' + control.id);
    if (!draft) return;
    draft.dataset.filterSourceId = control.id;
    draft.id = control.id + '--draft';
    draftControls[control.id] = draft;
  });
  body.append(fields);

  const footer = document.createElement('footer');
  footer.className = 'ouranos-filter-drawer__footer';
  footer.innerHTML = `
    <button class="ouranos-filter-drawer__clear" type="button">Clear all</button>
    <button class="ouranos-filter-drawer__apply" type="button">Show results</button>
  `;

  drawer.append(header, body, footer);
  overlay.append(drawer);
  document.body.append(overlay);

  const trigger = document.createElement('button');
  trigger.className = 'ouranos-filter-trigger';
  trigger.type = 'button';
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.innerHTML = '<span class="ouranos-filter-trigger__icon" aria-hidden="true">☷</span><span>FILTER</span><span class="ouranos-filter-trigger__count" hidden>0</span>';
  if (before?.parentElement) before.parentElement.insertBefore(trigger, before);
  else mount?.append(trigger);

  const countBadge = trigger.querySelector('.ouranos-filter-trigger__count');
  const closeButton = header.querySelector('.ouranos-filter-drawer__close');
  const clearButton = footer.querySelector('.ouranos-filter-drawer__clear');
  const applyButton = footer.querySelector('.ouranos-filter-drawer__apply');
  let isOpen = false;
  let previousOverflow = '';

  const getDraftState = () => ({ controls: draftControls, content: fields });
  const activeCount = () => controls.filter((control) => {
    const fallback = defaults[control.id] ?? '';
    return String(control.value ?? '') !== String(fallback);
  }).length;

  const updateCount = () => {
    const count = activeCount();
    countBadge.textContent = String(count);
    countBadge.hidden = count === 0;
    trigger.setAttribute('aria-label', count ? 'Open filters, ' + count + ' active' : 'Open filters');
  };

  const syncDraftFromApplied = () => {
    controls.forEach((control) => {
      const draft = draftControls[control.id];
      if (draft) draft.value = control.value;
    });
    onDraftChange(getDraftState());
  };

  const refresh = () => {
    controls.forEach((control) => {
      const draft = draftControls[control.id];
      if (!draft) return;
      const value = control.value;
      draft.replaceChildren(...Array.from(control.children, (child) => child.cloneNode(true)));
      draft.value = value;
    });
    syncDraftFromApplied();
    updateCount();
  };

  const finishClose = (restoreFocus = true) => {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    trigger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = previousOverflow;
    isOpen = false;
    window.setTimeout(() => {
      if (!isOpen) overlay.hidden = true;
    }, 320);
    onClose();
    if (restoreFocus) trigger.focus();
  };

  const close = () => {
    if (!isOpen) return;
    syncDraftFromApplied();
    finishClose();
  };

  const open = () => {
    if (isOpen) return;
    syncDraftFromApplied();
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    overlay.hidden = false;
    overlay.setAttribute('aria-hidden', 'false');
    trigger.setAttribute('aria-expanded', 'true');
    isOpen = true;
    window.requestAnimationFrame(() => overlay.classList.add('is-open'));
    closeButton.focus();
  };

  trigger.addEventListener('click', open);
  closeButton.addEventListener('click', close);
  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) close();
  });
  document.addEventListener('keydown', (event) => {
    if (isOpen && event.key === 'Escape') close();
  });

  Object.values(draftControls).forEach((control) => {
    control.addEventListener('change', () => onDraftChange(getDraftState()));
  });

  clearButton.addEventListener('click', () => {
    controls.forEach((control) => {
      const draft = draftControls[control.id];
      if (draft) draft.value = defaults[control.id] ?? '';
    });
    onDraftChange(getDraftState());
  });

  applyButton.addEventListener('click', () => {
    controls.forEach((control) => {
      const draft = draftControls[control.id];
      if (draft) control.value = draft.value;
    });
    onApply?.();
    updateCount();
    finishClose();
  });

  updateCount();
  if (originalParent && originalDisplay) content.style.display = originalDisplay;
  return { isOpen: () => isOpen, refresh };
}
