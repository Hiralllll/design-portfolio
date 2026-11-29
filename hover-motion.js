// Keep transforms on the artwork separate from the motion of the section and its media frame.
function initHoverMotion() {
  const desktop = matchMedia('(min-width: 900px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  const surfaces = [...document.querySelectorAll('.deck-image')];
  const near = new Set();
  const bindings = new Map();

  function bindTilt(surface) {
    const controller = new AbortController();
    const options = {signal: controller.signal, passive: true};
    let bounds, frame, x, y;
    function reset() {
      cancelAnimationFrame(frame);
      bounds = null;
      frame = 0;
      for (const name of ['--tilt-x', '--tilt-y', '--shadow-x', '--shadow-y']) {
        surface.style.removeProperty(name);
      }
    }
    function apply() {
      frame = 0;
      if (!bounds) return;
      const unit = value => Math.max(-1, Math.min(1, value));
      const dx = unit(2 * (x - bounds.left) / bounds.width - 1);
      const dy = unit(2 * (y - bounds.top) / bounds.height - 1);
      surface.style.setProperty('--tilt-x', -4 * dy + 'deg');
      surface.style.setProperty('--tilt-y', 4 * dx + 'deg');
      surface.style.setProperty('--shadow-x', -6 * dx + 'px');
      surface.style.setProperty('--shadow-y', -6 * dy + 'px');
    }
    function move(event) {
      if (event.pointerType === 'touch') return;
      bounds ||= surface.getBoundingClientRect();
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(apply);
    }
    surface.addEventListener('pointermove', move, options);
    surface.addEventListener('pointerleave', reset, options);
    surface.addEventListener('pointercancel', reset, options);
    controller.signal.addEventListener('abort', reset, {once:true});
    bindings.set(surface, controller);
  }

  function updateTilt() {
    for (const surface of surfaces) {
      if (desktop.matches && near.has(surface)) {
        if (!bindings.has(surface)) bindTilt(surface);
      } else {
        bindings.get(surface)?.abort();
        bindings.delete(surface);
      }
    }
  }
  for (const surface of surfaces) {
    watchMotion(surface, entry => {
      if (entry.isIntersecting) {
        near.add(surface);
      } else near.delete(surface);
      updateTilt();
    }, {once:false});
  }
  desktop.addEventListener('change', updateTilt);

  // Preserve the original text as one inline group next to the contact icon.
  for (const link of document.querySelectorAll('.links a, .study-cta')) {
    const label = link.lastChild;
    if (label?.nodeType !== Node.TEXT_NODE || !label.textContent.endsWith('↗')) continue;
    const group = document.createElement('span');
    const arrow = document.createElement('span');
    arrow.className = 'motion-arrow';
    arrow.textContent = '↗';
    group.append(label.textContent.slice(0, -1), arrow);
    label.replaceWith(group);
  }

  for (const element of document.querySelectorAll('.portrait,.project-meta > div,.screen-strip figure,.deck-image')) {
    element.tabIndex = 0;
  }

  // Intrinsic image dimensions reserve the original footprint throughout loading.
  for (const image of document.querySelectorAll('main img')) {
    if (image.complete || image.closest('.screen-strip,.poster-grid')) continue;
    image.classList.add('image-pending');
    const stop = watchMotion(image, entry => image.classList.toggle('loading-visible', entry.isIntersecting), {once:false});
    const clear = () => {
      stop();
      image.classList.remove('image-pending', 'loading-visible');
      image.removeEventListener('load', clear);
      image.removeEventListener('error', clear);
    };
    image.addEventListener('load', clear);
    image.addEventListener('error', clear);
    if (image.complete) clear();
  }
}
