function initPosterShow(show) {
  const stage = show.querySelector('.poster-grid');
  const slides = [...stage.children];
  const dots = [...show.querySelectorAll('.poster-dots button')];
  let index = 0, timer, visible = false;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  show.querySelectorAll('.poster-prev,.poster-next,.poster-dots button').forEach(button => { button.hidden = false; });

  function render() {
    const previous = (index + slides.length - 1) % slides.length;
    const next = (index + 1) % slides.length;
    slides.forEach((slide, i) => {
      slide.hidden = i !== index && i !== previous && i !== next;
      slide.dataset.slot = i === previous ? 'left' : i === next ? 'right' : 'center';
      if (i === index) slide.setAttribute('aria-haspopup', 'dialog');
      else slide.removeAttribute('aria-haspopup');
      const label = dots[i].getAttribute('aria-label');
      slide.setAttribute('aria-label', i === index ? label.replace(/^Show /, 'Enlarge ') : label);
    });
    updateDots();
  }
  slides.forEach((slide, i) => slide.addEventListener('click', () => {
    if (i !== index) {
      advance(i - index);
      return;
    }
    openImageViewer(slide.querySelector('img'), dots[i].getAttribute('aria-label').replace(/^Show /, ''));
    clearTimeout(timer);
  }));

  function schedule() {
    clearTimeout(timer);
    if (visible && !reducedMotion.matches && !document.hidden && !screenViewer.open)
      timer = setTimeout(() => advance(1), 5000);
  }
  function advance(delta) {
    index = (index + delta + slides.length) % slides.length;
    render();
    schedule();
  }
  show.querySelector('.poster-prev').onclick = () => advance(-1);
  show.querySelector('.poster-next').onclick = () => advance(1);
  function updateDots() {
    dots.forEach((dot,i) => dot.setAttribute('aria-current', String(i === index)));
  }
  dots.forEach((dot,i) => dot.onclick = () => advance(i - index));
  render();
  show.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();advance(event.key === 'ArrowRight' ? 1 : -1);
  });
  screenViewer.addEventListener('close', schedule);
  document.addEventListener('visibilitychange',schedule);
  reducedMotion.addEventListener('change',schedule);
  new IntersectionObserver(([entry]) => {visible = entry.isIntersecting; schedule();}).observe(stage);
}
initPosterShow(document.querySelector('.poster-show'));
