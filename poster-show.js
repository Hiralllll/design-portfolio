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
      slide.disabled = i === index;
      slide.setAttribute('aria-label', dots[i].getAttribute('aria-label'));
    });
    updateDots();
  }
  slides.forEach((slide, i) => slide.addEventListener('click', () => {
    const keyboardFocus = slide.matches(':focus-visible');
    advance(i - index);
    if (keyboardFocus) dots[i].focus({preventScroll:true});
  }));

  function schedule() {
    clearTimeout(timer);
    if (visible && !reducedMotion.matches && !document.hidden)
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
  document.addEventListener('visibilitychange',schedule);
  reducedMotion.addEventListener('change',schedule);
  new IntersectionObserver(([entry]) => {visible = entry.isIntersecting; schedule();}).observe(stage);
}
initPosterShow(document.querySelector('.poster-show'));
