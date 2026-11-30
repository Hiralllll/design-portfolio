(() => {
  const root = document.documentElement;
  const toggle = document.getElementById('theme-toggle');
  const system = matchMedia('(prefers-color-scheme: dark)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let choice, transition;
  function readChoice() {
    try {
      const theme = localStorage.getItem('theme');
      return ['light','dark'].includes(theme) ? theme : null;
    } catch { return null; }
  }
  function apply() {
    const theme = choice || (system.matches ? 'dark' : 'light');
    root.dataset.theme = theme;
    toggle.setAttribute('aria-pressed', String(theme === 'dark'));
    toggle.setAttribute('aria-label', 'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' mode');
    const bg = getComputedStyle(root).getPropertyValue('--bg').trim();
    document.querySelectorAll('meta[name="theme-color"]').forEach(meta => meta.content = bg);
  }
  choice = readChoice();
  apply();
  system.addEventListener('change', () => { if (!choice) apply(); });
  window.addEventListener('storage', event => {
    if (event.key === 'theme' || event.key === null) { choice = readChoice(); apply(); }
  });
  toggle.addEventListener('click', () => {
    choice = (choice || root.dataset.theme) === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', choice); } catch {}
    transition?.skipTransition();
    if (reduced.matches) { apply(); return; }
    if (document.startViewTransition) {
      const rect = toggle.getBoundingClientRect();
      const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
      root.style.setProperty('--theme-x', x + 'px');
      root.style.setProperty('--theme-y', y + 'px');
      root.style.setProperty('--theme-radius', Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)) + 'px');
      root.classList.add('theme-switch');
      const current = transition = document.startViewTransition(apply);
      current.finished.finally(() => { if (transition === current) { transition = null; root.classList.remove('theme-switch'); } });
      return;
    }
    const surfaces = document.querySelectorAll('html,body>header,.depth-surface,.project-block,.project-meta>div,.study-cta,#work-reader,.reader-head,.reader-nav');
    function colours(el) {
      const s = getComputedStyle(el);
      return {backgroundColor:s.backgroundColor,color:s.color,borderColor:s.borderColor};
    }
    const before = Array.from(surfaces,colours);
    apply();
    surfaces.forEach((el,i) => el.animate([before[i],colours(el)],{duration:250,easing:'ease-out'}));
  });
})();
