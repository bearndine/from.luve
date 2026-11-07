/* From.Luve unified Studio navigation — staging bridge, not a new login.
   Keeps V5 original website editing and V6 page builder under one Admin Studio.
   It does not change Supabase tables, writes or the original storefront. */
(() => {
  'use strict';
  const app = document.getElementById('app');
  if (!app) return;

  function sync() {
    // A single Studio tab is the entry point for both editors.
    const studioTab = app.querySelector('.tabs [data-t="studio"]');
    if (studioTab && studioTab.textContent !== 'Studio') studioTab.textContent = 'Studio';

    // Remove the legacy duplicate top bar shortcut if the older entry ran.
    app.querySelector('#fromluveV6Link')?.remove();

    const work = app.querySelector('#view.studio-view .studio-work');
    if (!work || work.querySelector('#fromluveUnifiedStudio')) return;

    // Install above the V5 controls; the V5 studio itself is fully functional.
    const controls = work.querySelector('.studio-work-body');
    if (!controls) return;
    const section = document.createElement('section');
    section.id = 'fromluveUnifiedStudio';
    section.className = 'fl-studio-switch';
    section.setAttribute('aria-label', 'Studio editing modes');
    section.innerHTML = `
      <div class="fl-studio-switch-title">
        <span class="fl-switch-kicker">ONE ADMIN · FULL SITE STUDIO</span>
        <strong>Your From.Luve Studio</strong>
        <p>Edit the original storefront visually and create pages from one admin account.</p>
      </div>
      <div class="fl-studio-switch-options" role="group" aria-label="Choose editing mode">
        <span class="fl-switch-current" aria-current="page">
          <span class="fl-switch-symbol" aria-hidden="true">♡</span>
          <span><b>Full Site editor</b><small>Click-to-edit homepage, catalog, cart, About, FAQ &amp; header/footer</small></span>
          <span class="fl-switch-active">Open</span>
        </span>
        <a class="fl-switch-link" href="studio-v6.html" data-studio-tab="pagesv6" aria-label="Open Page Builder for new pages and journal posts">
          <span class="fl-switch-symbol" aria-hidden="true">✦</span>
          <span><b>Pages &amp; Journal</b><small>New pages, posts &amp; canvas editor</small></span>
          <span class="fl-switch-arrow" aria-hidden="true">↗</span>
        </a>
      </div>`;
    work.insertBefore(section, controls);
  }

  // V5 redraws its studio as the admin tab changes and draft controls update.
  // We only watch direct #app DOM changes and reinsert when the studio is remounted.
  const observer = new MutationObserver(sync);
  observer.observe(app, { childList: true, subtree: true });
  sync();
})();
