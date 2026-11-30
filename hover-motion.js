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

  for (const element of document.querySelectorAll('.portrait,.project-meta > div,.deck-image')) {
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

// Times in milliseconds. The optional introduction waits for the portrait to settle.
const flashConfig = {
  delay:80, cooldown:700, pop:70, peak:170, recoil:40, total:750,
  sparkle:420, delays:[0,70,120,190,240,310], light:520,
  fadeIn:150, fadeOut:250, firstFlash:false, firstDelay:1200
};

async function initCameraFlash(c, mobile) {
  const photo=document.querySelector('.hero .portrait');
  await Promise.all([document.fonts.ready,photo.decode()]);
  const hero=photo.closest('.hero'), plane=hero.querySelector('.flash-plane');
  const svg=plane.querySelector('svg'), action=svg.querySelector('.flash-action');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const fine=matchMedia('(hover:hover) and (pointer:fine)');
  const tracks=[], out=motionEase('--ease-out'), fade=motionEase('--ease-inout');
  function track(node,frames,duration=c.total,delay=0) {
    if (!node.animate) return;
    const animation=node.animate(frames,{duration,delay,fill:'both'});
    animation.cancel();
    tracks.push({node,animation});
  }
  function frame(t,transform,opacity,easing=fade) {
    return {offset:t/c.total,transform,opacity,easing};
  }
  const scale=n=>'scale('+n+')';
  const part=(id,peak,end,angle=0,start=1,startAngle=0)=>track(svg.querySelector('#flash-'+id),[
    frame(0,scale(start)+' rotate('+startAngle+'deg)',0,out),
    frame(c.pop,'scale(1)',1,out),frame(c.peak,scale(peak),1),
    frame(c.total,scale(end)+' rotate('+angle+'deg)',0)
  ]);
  track(action,[frame(0,scale(.15),0,out),frame(c.pop,scale(1.2),1,out),
    frame(c.pop+c.recoil/2,'translate(2px,-1px) scale(1.2)',1,out),
    frame(c.pop+c.recoil,scale(1.2),1,out),frame(c.peak,scale(1),1),frame(c.total,scale(1),0)]);
  part('halo',1,1.6,0,.4);
  part('burst',1.05,1.35,9,1,-16);
  part('burst-inner',1.1,1.5,-12);
  track(svg.querySelector('#flash-core'),[frame(0,scale(1),0,out),frame(c.pop,scale(1),1,out),
    frame(c.peak,scale(1.25),1),frame(c.peak+(c.total-c.peak)*.78,scale(.4),0),frame(c.total,scale(.4),0)]);
  // Crossfade white highlights onto the two hot shapes without animating paint.
  for (const id of ['flash-burst-inner','flash-core']) {
    const shape = svg.querySelector('#'+id);
    const white = shape.cloneNode(false);
    white.removeAttribute('id');
    white.classList.add('flash-highlight');
    white.setAttribute('fill','white');
    shape.after(white);
    const size = id==='flash-core' ? 1.25 : 1.1;
    track(white,[frame(0,scale(1),0,out),frame(c.pop,scale(1),0,out),
      frame(c.pop+c.recoil,scale(size),1),frame(c.peak,scale(size),1),
      frame(c.peak+c.recoil,scale(size),0),frame(c.total,scale(size),0)]);
  }
  svg.querySelectorAll('#flash-sparkles > *').forEach((star,i)=>track(star,[
    {opacity:0,transform:'scale(0) rotate(0deg)',easing:out},
    {opacity:1,transform:'scale(1.2) rotate(10deg)',easing:fade},
    {opacity:0,transform:'scale(0) rotate(25deg)',easing:fade}
  ],c.sparkle,c.delays[i]));
  const soft=c.fadeIn+c.fadeOut;
  track(svg.querySelector('#flash-burst'),[{opacity:0,easing:out},{opacity:1,offset:c.fadeIn/soft,easing:fade},{opacity:0,easing:fade}],soft);
  let raf,timer,intro,last=-Infinity,used=false;
  function stop() {
    clearTimeout(timer);clearTimeout(intro);cancelAnimationFrame(raf);
    for (const {node,animation} of tracks) {animation.cancel();node.style.removeProperty('will-change')}
    plane.classList.remove('firing','flash-simple');hero.classList.remove('flash-lit');
  }
  const shutter = new Audio();
  shutter.preload = 'none';
  shutter.src = 'assets/camera-click.mp3';
  let sounded = -Infinity;
  function clickShutter() {
    if (mobile.matches || document.hidden || sounded === last) return;
    const shot = last;
    sounded = shot;
    shutter.currentTime = 0;
    shutter.play().catch(() => {if (sounded === shot) sounded = -Infinity});
  }
  function fire() {
    stop();
    if (mobile.matches || document.hidden) return;
    const quiet=reduced.matches, duration=quiet?soft:c.total;
    svg.style.setProperty('--flash-rot',(-10+Math.random()*24)+'deg');
    svg.style.setProperty('--flash-scale',.95+Math.random()*.15);
    // Mirror the replaced image's box, object-fit and composited motion only while visible.
    function follow() {
      const style=getComputedStyle(photo);
      Object.assign(plane.style,{left:photo.offsetLeft+'px',top:photo.offsetTop+'px',width:style.width,height:style.height,
        transformOrigin:style.transformOrigin,transform:style.transform,translate:style.translate,scale:style.scale,opacity:style.opacity});
      plane.firstElementChild.style.width=Math.min(parseFloat(style.width),parseFloat(style.height)*photo.naturalWidth/photo.naturalHeight)+'px';
      raf=requestAnimationFrame(follow);
    }
    follow();
    plane.classList.add('firing');
    if (used) clickShutter();
    if (tracks.length) {
      for (const {node,animation} of quiet?tracks.slice(-1):tracks.slice(0,-1)) {
        node.style.willChange=quiet?'opacity':'transform, opacity';animation.play();
      }
    } else {
      plane.style.setProperty('--flash-time',duration+'ms');plane.classList.add('flash-simple');
    }
    if (!quiet) {
      const surface = hero.querySelector('.depth-surface');
      const bounds = surface.getBoundingClientRect();
      const core = new DOMPoint(102,97).matrixTransform(svg.getScreenCTM());
      surface.style.setProperty('--lit-x', (core.x - bounds.left) + 'px');
      surface.style.setProperty('--lit-y', (core.y - bounds.top) + 'px');
      hero.style.setProperty('--light-time',c.light+'ms');
      hero.classList.add('flash-lit');
    }
    timer=setTimeout(stop,duration);
  }
  function request(delay) {
    if (mobile.matches) return;
    used=true;
    if (document.hidden || performance.now()-last<c.cooldown || plane.classList.contains('firing')) return;
    last=performance.now();timer=setTimeout(fire,delay);
  }
  // The tilted element is a replaced img. Test its source alpha so it keeps
  // its full native hover target without an overlay intercepting events.
  const mask = document.createElement('canvas');
  mask.width = photo.naturalWidth;
  mask.height = photo.naturalHeight;
  const ctx = mask.getContext('2d');
  ctx.drawImage(photo,0,0);
  const pixels = ctx.getImageData(0,0,mask.width,mask.height).data;
  const alpha = new Uint8Array(mask.width * mask.height);
  for (let i=0; i<alpha.length; i++) alpha[i] = pixels[4*i+3];
  mask.width = mask.height = 0;
  function onPerson(event) {
    if (mobile.matches) return false;
    const style = getComputedStyle(photo);
    const width = parseFloat(style.width), height = parseFloat(style.height);
    const scale = Math.min(width/photo.naturalWidth,height/photo.naturalHeight);
    // offsetX/Y are local to the tilted element; the contained bitmap aligns bottom right.
    const x = (event.offsetX-width)/scale + photo.naturalWidth;
    const y = (event.offsetY-height)/scale + photo.naturalHeight;
    const inset = edge => parseFloat(style.getPropertyValue('--flash-hit-'+edge))/100;
    if (x < inset('left')*photo.naturalWidth || x >= (1-inset('right'))*photo.naturalWidth ||
        y < inset('top')*photo.naturalHeight || y >= (1-inset('bottom'))*photo.naturalHeight) return false;
    return alpha[Math.floor(y)*photo.naturalWidth+Math.floor(x)] >= 64;
  }
  let inside = false;
  function hover(event) {
    if (event.pointerType === 'touch' || !fine.matches) return;
    const hit = onPerson(event);
    if (hit && !inside) request(c.delay);
    inside = hit;
  }
  photo.addEventListener('pointerenter',hover);
  photo.addEventListener('pointermove',hover,{passive:true});
  photo.addEventListener('pointerleave',()=>{inside=false});
  photo.addEventListener('pointerdown',event=>{if (event.pointerType==='touch' && onPerson(event)) request(0)});
  photo.addEventListener('click', event => {
    if (!onPerson(event)) return;
    request(0);
    clickShutter();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden) {stop();shutter.pause()}});
  mobile.addEventListener('change', () => {
    if (mobile.matches) {
      inside = false;
      stop();
      shutter.pause();
    }
  });
  reduced.addEventListener('change',stop);
  if (c.firstFlash) watchMotion(photo,()=>requestAnimationFrame(async()=>{
    await Promise.allSettled(photo.getAnimations().map(a=>a.finished));
    if (!used && !document.hidden && !reduced.matches) intro=setTimeout(()=>{if(!used) request(0)},c.firstDelay);
  }),{once:true});
}
const mobileFlashLayout = matchMedia('(max-width: 767px)');
function startDesktopFlash() {
  if (mobileFlashLayout.matches) return;
  mobileFlashLayout.removeEventListener('change', startDesktopFlash);
  initCameraFlash(flashConfig, mobileFlashLayout).catch(()=>{});
}
mobileFlashLayout.addEventListener('change', startDesktopFlash);
startDesktopFlash();
