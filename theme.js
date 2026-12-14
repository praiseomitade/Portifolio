// Apply the saved preference before the first paint, including on case studies.
(() => {
  const key = 'portfolio-color-mode';
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  let preference;
  let button;
  function apply() {
    const dark = preference ? preference === 'dark' : system.matches;
    root.dataset.theme = dark ? 'dark' : 'light';
    if (!button) return;
    button.setAttribute('aria-pressed', String(dark));
    button.title = dark ? 'Use light mode' : 'Use dark mode';
  }
  try { preference = localStorage.getItem(key); } catch {}
  apply();
  system.addEventListener('change', apply);
  window.addEventListener('storage', e => {
    if (e.key === key) { preference = e.newValue; apply(); }
  });
  document.addEventListener('DOMContentLoaded', () => {
    const bar = document.querySelector('.nav-shell, .study header nav, .hero .top');
    if (!bar) return;
    button = document.createElement('button');
    button.type = 'button';
    button.className = 'theme-switch';
    button.setAttribute('aria-label', 'Dark mode');
    button.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
      <path class="moon" d="M20.5 14.1A9 9 0 0 1 10 3.5a9 9 0 1 0 10.5 10.6Z"/>
      <g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4L19 5"/></g>
    </svg>`;
    button.addEventListener('click', () => {
      preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
      apply();
      try { localStorage.setItem(key, preference); } catch {}
    });
    bar.insertBefore(button, bar.querySelector('.nav-contact'));
    apply();
  });
})();
