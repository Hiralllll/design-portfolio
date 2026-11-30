function initPosterShow(show) {
  const stage = show.querySelector('.poster-grid');
  const slides = [...stage.children];
  const dots = [...show.querySelectorAll('.poster-dots button')];
  let index = 0, timer, visible = false;
  let animations = [];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  slides.forEach((slide,i) => { slide.hidden = i !== 0; });
  show.querySelectorAll('button').forEach(button => { button.hidden = false; });

  function schedule() {
    clearTimeout(timer);
    if (visible && !reducedMotion.matches && !document.hidden)
      timer = setTimeout(() => advance(1), 5000);
  }
  function advance(delta) {
    if (!delta) { schedule(); return; }
    const direction = Math.sign(delta);
    animations.forEach(a => a.cancel());
    const previous = slides[index];
    index = (index + delta + slides.length) % slides.length;
    updateDots();
    const next = slides[index];
    slides.forEach(slide => {slide.hidden = slide !== next;});
    if (!reducedMotion.matches) {
      previous.hidden = false;
      const options = {duration:420,easing:'ease-in-out'};
      const shift = n => ({transform:'translateX('+n+'%)'});
      animations = [previous.animate([shift(0),shift(-direction*100)], options),
                    next.animate([shift(direction*100),shift(0)], options)];
      animations[0].onfinish = () => {if (previous !== slides[index]) previous.hidden = true;};
    }
    schedule();
  }
  show.querySelector('.poster-prev').onclick = () => advance(-1);
  show.querySelector('.poster-next').onclick = () => advance(1);
  function updateDots() {
    dots.forEach((dot,i) => dot.setAttribute('aria-current', String(i === index)));
  }
  dots.forEach((dot,i) => dot.onclick = () => advance(i - index));
  updateDots();
  show.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();advance(event.key === 'ArrowRight' ? 1 : -1);
  });
  document.addEventListener('visibilitychange',schedule);
  reducedMotion.addEventListener('change',schedule);
  new IntersectionObserver(([entry]) => {visible = entry.isIntersecting; schedule();}).observe(stage);
}
initPosterShow(document.querySelector('.poster-show'));
