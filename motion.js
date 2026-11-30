// One observer and one animation-frame queue serve both the page and its scrollers.
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const desktopDepth = matchMedia('(min-width:900px) and (pointer:fine) and (hover:hover)');
const motionWatches = new Map();
const motionObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    for (const watch of [...(motionWatches.get(entry.target) || [])]) {
      if (watch.once && !entry.isIntersecting) continue;
      watch.callback(entry);
      if (watch.once) watch.stop();
    }
  }
}, {threshold:[0,.25], rootMargin:'0px 0px -10% 0px'});

function watchMotion(node, callback, {once=false}={}) {
  if (!motionWatches.has(node)) motionWatches.set(node,new Set());
  const watches = motionWatches.get(node);
  const watch = {callback, once, stop() {
    watches.delete(watch);
    if (!watches.size) {
      motionObserver.unobserve(node);
      motionWatches.delete(node);
    }
  }};
  watches.add(watch);
  motionObserver.observe(node);
  return watch.stop;
}

const scrollJobs = new Map();
const pendingScroll = new Set();
let motionFrame = 0;
function queueMotion(callback) {
  pendingScroll.add(callback);
  if (!motionFrame) motionFrame = requestAnimationFrame(() => {
    motionFrame = 0;
    const jobs = [...pendingScroll];
    pendingScroll.clear();
    jobs.forEach(job => job());
  });
}
function onMotionScroll(element, callback) {
  scrollJobs.set(element,callback);
  return () => { scrollJobs.delete(element); pendingScroll.delete(callback); };
}
document.addEventListener('scroll',event => {
  const job = scrollJobs.get(event.target);
  if (job) queueMotion(job);
}, {capture:true,passive:true});

// Resolve CSS times, including calc() and author overrides, through computed CSS.
const motionProbe = document.createElement('i');
motionProbe.hidden = true;
document.body.append(motionProbe);
function motionTime(token, multiplier=1) {
  motionProbe.style.animationDuration = 'calc(var('+token+') * '+multiplier+')';
  return parseFloat(getComputedStyle(motionProbe).animationDuration)*1000;
}
function motionEase(token) {return getComputedStyle(document.documentElement).getPropertyValue(token).trim()}
function motionAnimate(node, frames, duration, easing, delay=0) {
  if (motionPreference.matches || !node.animate) return;
  const animation = node.animate(frames,{duration,easing,delay,fill:'backwards'});
  const cancel = () => {if (motionPreference.matches) animation.cancel()};
  motionPreference.addEventListener('change',cancel);
  animation.finished.catch(()=>{}).finally(()=>motionPreference.removeEventListener('change',cancel));
  return animation;
}

let swapQueue = Promise.resolve();
function motionSwap(element, update, {direction=1, thumbnail}={}) {
  const run = async () => {
    if (motionPreference.matches || !element.animate || !element.isConnected) {await update(); return}
    const duration = motionTime('--dur-swap');
    const easing = motionEase('--ease-inout');
    const main = element.getBoundingClientRect();
    const small = thumbnail?.getBoundingClientRect();
    const artwork = () => element.querySelector('picture, .phone-still:not([hidden]), video:not([hidden])');
    const outgoingArt = thumbnail && artwork();
    const oldImage = outgoingArt && (outgoingArt.poster || outgoingArt.currentSrc || outgoingArt.querySelector('img')?.currentSrc);
    const html = document.documentElement;
    const flight = () => {
      if (!oldImage || !small.width || !main.width) return;
      const ghost = new Image();
      ghost.src = oldImage;
      ghost.alt = '';
      ghost.setAttribute('aria-hidden','true');
      Object.assign(ghost.style,{position:'fixed',pointerEvents:'none',objectFit:'contain',zIndex:20,
        left:small.x+'px',top:small.y+'px',width:small.width+'px',height:small.height+'px',transformOrigin:'0 0'});
      document.body.append(ghost);
      const animation = motionAnimate(ghost,[{opacity:.65,transform:'translate('+(main.x-small.x)+'px,'+(main.y-small.y)+'px) scale('+main.width/small.width+','+main.height/small.height+')'},{opacity:0,transform:'none'}],duration,easing);
      if (animation) animation.finished.catch(()=>{}).finally(()=>ghost.remove());
      else ghost.remove();
    };
    const enter = 'translateX('+(12*direction)+'%) scale(1.04)';
    const exit = 'translateX('+(-12*direction)+'%) scale(.96)';
    if (document.startViewTransition) {
      html.classList.add('motion-swapping');
      html.style.setProperty('--swap-enter',12*direction+'%');
      html.style.setProperty('--swap-exit',-12*direction+'%');
      element.style.viewTransitionName = 'swap-panel';
      // Capture the thumbnail before the update and the incoming media afterwards.
      if (thumbnail) {
        thumbnail.style.viewTransitionName = 'swap-thumbnail';
        if (outgoingArt) outgoingArt.style.viewTransitionName = 'swap-return';
      }
      const transition = document.startViewTransition(async () => {
        await update();
        if (thumbnail) {
          if (outgoingArt) outgoingArt.style.viewTransitionName = '';
          thumbnail.style.viewTransitionName = 'swap-return';
          const incoming = artwork();
          if (incoming) incoming.style.viewTransitionName = 'swap-thumbnail';
        }
      });
      const skip = () => transition.skipTransition();
      motionPreference.addEventListener('change',skip);
      try {await transition.finished} finally {
        motionPreference.removeEventListener('change',skip);
        html.classList.remove('motion-swapping');
        element.style.viewTransitionName = '';
        if (thumbnail) thumbnail.style.viewTransitionName = '';
        element.querySelectorAll('[style*="swap-thumbnail"]').forEach(el=>el.style.viewTransitionName='');
      }
    } else {
      flight();
      const outgoing = motionAnimate(element,[{opacity:1,transform:'none'},{opacity:0,transform:exit}],duration/2,easing);
      await outgoing?.finished.catch(()=>{});
      await update();
      const from = small && main.width ? 'translate('+(small.x-main.x)+'px,'+(small.y-main.y)+'px) scale('+small.width/main.width+','+small.height/main.height+')' : enter;
      const incoming = motionAnimate(element,[{opacity:0,transformOrigin:'0 0',transform:from},{opacity:1,transformOrigin:'0 0',transform:'none'}],duration/2,easing);
      await incoming?.finished.catch(()=>{});
    }
  };
  const task = swapQueue.then(run);
  swapQueue = task.catch(()=>{});
  return task;
}

function moveIndicator(bar,item,box) {
  if (!item || !(box?.w ?? item.offsetWidth)) return;
  let indicator = bar.querySelector(':scope > .motion-indicator');
  const isNav = bar.tagName === 'NAV';
  if (!indicator) {
    indicator = document.createElement('i');
    indicator.className = 'motion-indicator';
    indicator.setAttribute('aria-hidden','true');
    bar.prepend(indicator);
  }
  const x = box?.x ?? item.offsetLeft;
  const height = box?.h ?? item.offsetHeight;
  const y = (box?.y ?? item.offsetTop) + (isNav ? height+3 : 0);
  indicator.style.transform = 'translate('+x+'px,'+y+'px) scale('+(box?.w ?? item.offsetWidth)/(isNav?1:100)+','+(isNav?1:height/44)+')';
  bar.classList.add('has-indicator');
  requestAnimationFrame(()=>indicator.classList.add('ready'));
}

const revealFrames = {
  pop: [{opacity:0,transform:'translateY(18px) scale(.88)'},{opacity:1,transform:'none'}],
  'fade-up': [{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'}],
  'nav-entry': [{opacity:.75,transform:'translateY(-2px)'},{opacity:1,transform:'none'}],
  accent: [{opacity:0,transform:'translateY(-20px) rotate(-3deg) scale(.9)'},{opacity:1,transform:'none'}],
  block: [{opacity:0,transform:'scale(.985)'},{opacity:1,transform:'none'}],
  portrait: [{opacity:0,transform:'translateY(8%) scale(.88) rotate(-2deg)'},{opacity:1,transform:'none'}],
  backdrop: [{opacity:0,clipPath:'inset(100% 0 0)'},{opacity:1,clipPath:'inset(0)'}],
  shadow: [{opacity:0,transform:'scale(.8)'},{opacity:.25,transform:'none'}],
  image: [{opacity:0},{opacity:1}],
  'title-display': [{transform:'translateY(5px) scale(.974)'},{transform:'none'}],
  'title-script': [{transform:'translateY(5px) scale(.974)'},{transform:'none'}]
};
const phoneViewport = matchMedia('(max-width:767px)');
phoneViewport.addEventListener('change', () => {
  if (!phoneViewport.matches) return;
  for (const animation of document.getAnimations()) {
    if (animation.id === 'scroll-entry') animation.cancel();
  }
});
function scrollEntranceAnimation(...args) {
  const animation = motionAnimate(...args);
  if (animation) animation.id = 'scroll-entry';
  return animation;
}
const activeReveals = new WeakMap();
function finishReveal(node) {
  node.classList.remove('motion-pending');
  node.classList.add('arrived');
  for (const animation of activeReveals.get(node) || []) animation.finish();
}
function playEntrance(node, delay=0) {
  if (node.classList.contains('arrived')) return;
  finishReveal(node);
  if (motionPreference.matches || !node.animate) return;
  const kind = node.dataset.reveal;
  const animations = [];
  function play(target, frames, time, ease, wait=delay) {
    const a = scrollEntranceAnimation(target,frames,motionTime(time),motionEase(ease),wait);
    if (a) {
      const properties = Object.keys(frames[0]).filter(k=>k!=='offset').map(k=>k==='clipPath'?'clip-path':k);
      target.style.willChange=properties.join(', ');
      a.finished.catch(()=>{}).finally(()=>target.style.removeProperty('will-change'));
      animations.push(a);
    }
  }
  if (revealFrames[kind]) {
    const timing = {portrait:'--dur-image',shadow:'--dur-image',image:'--dur-image',backdrop:'--dur-wipe',accent:'--dur-accent','title-display':'--dur-heading','title-script':'--dur-heading','nav-entry':'--dur-fast'};
    const ease = kind.startsWith('title-') ? '--ease-heading' : ['pop','accent','portrait'].includes(kind) ? '--ease-spring' : '--ease-out';
    play(node,revealFrames[kind],timing[kind] || '--dur-slow',ease);
    if (kind==='image') {
      node.style.setProperty('--landing-time',(delay+motionTime('--dur-image'))+'ms');
      const media=node.querySelector('picture,.phone-frame');
      if (media) play(media,[{transform:'scale(1.08)'},{transform:'none'}],'--dur-image','--ease-out');
    }
  }
  activeReveals.set(node,animations);
  Promise.allSettled(animations.map(a=>a.finished)).then(()=>{if (activeReveals.get(node)===animations) activeReveals.delete(node)});
}

// Arm only near the viewport. If a threshold cannot be reached or observation
// stops, the same fail-open path also releases keyboard focus and nested content.
function revealAt(target, nodes, trigger) {
  let safety;
  watchMotion(target,entry=>{
    if (!entry.isIntersecting) {
      clearTimeout(safety);
      for (const node of nodes) {
        for (const animation of activeReveals.get(node) || []) animation.cancel();
        node.classList.remove('motion-pending','arrived');
      }
      return;
    }
    if (phoneViewport.matches) {clearTimeout(safety);nodes.forEach(finishReveal);return}
    if (nodes.every(node=>node.classList.contains('arrived'))) return;
    if (target.matches(':focus-within')) {nodes.forEach(finishReveal);return}
    if (entry.intersectionRatio >= .25 || entry.intersectionRect.height >= entry.rootBounds.height*.70) {
      clearTimeout(safety);trigger();return;
    }
    for (const node of nodes) if (!node.classList.contains('arrived')) node.classList.add('motion-pending');
    clearTimeout(safety);
    safety = setTimeout(()=>nodes.forEach(finishReveal),3000);
  });

}

// Set up after fonts.ready and restore native shaping when the entrance ends.
function setupHeadingReveals() {
  const visible = new Set();
  const running = new WeakMap();
  function play(heading) {
    if (running.has(heading)) return;
    if (heading.id === 'work-title') heading.closest('.work-intro').classList.add('index-entered');
    if (motionPreference.matches || !heading.animate) return;
    const display = heading.querySelector('.heading__display');
    // Keep the existing phone behaviour for Anton. Project names use whole words below 600px.
    const animateDisplay = display && !phoneViewport.matches;
    const target = display || heading;
    const original = target.textContent;
    const animations = [];
    if (!display || animateDisplay) {
      const units = [];
      const fragment = document.createDocumentFragment();
      const byWord = !display && matchMedia('(max-width:599px)').matches;
      target.setAttribute('aria-label', original);
      for (const part of original.split(/(\s+)/)) {
        if (!part.trim()) { fragment.append(part); continue; }
        const word = document.createElement('span');
        word.className = 'heading-word';
        word.setAttribute('aria-hidden','true');
        for (const text of byWord ? [part] : Array.from(part)) {
          const letter = document.createElement('span');
          letter.className = 'heading-letter';
          letter.setAttribute('aria-hidden','true');
          letter.textContent = text;
          word.append(letter);
          units.push(letter);
        }
        fragment.append(word);
      }
      target.replaceChildren(fragment);
      const stagger = motionTime(display ? '--stagger-letter' : '--stagger-project-letter');
      const step = Math.min(stagger,(display ? 500 : motionTime('--project-stagger-cap')) / Math.max(1,units.length-1));
      const start = display ? 'translateY(58%) scale(.91)' : 'translateY(40%)';
      units.forEach((el,i) => animations.push(motionAnimate(el,[
        {opacity:0,transform:start},{opacity:1,transform:'none'}
      ],display ? motionTime('--dur-title')*.75 : motionTime('--dur-project-letter'),motionEase('--ease-spring'),step*i)));
    }
    if (display) animations.push(motionAnimate(heading.querySelector('.heading__script'),[
      {opacity:0,transform:'translateY(-16px)'},{opacity:1,transform:'none'}
    ],motionTime('--dur-page-accent'),motionEase('--ease-spring'),motionTime('--delay-accent')));
    function reset() {
      if (running.get(heading) !== reset) return;
      running.delete(heading);
      animations.forEach(animation => animation?.cancel());
      if (!display || animateDisplay) target.textContent=original;
    }
    running.set(heading,reset);
    Promise.allSettled(animations.map(a=>a?.finished)).then(reset);
  }
  document.querySelectorAll('.heading,.project-title').forEach(heading => {
    watchMotion(heading, entry => {
      if (!entry.isIntersecting) {
        visible.delete(heading);
        running.get(heading)?.();
      } else if (!visible.has(heading) && entry.intersectionRatio >= .25) {
        visible.add(heading);
        play(heading);
      }
    });
  });
  document.querySelector('.work-links').addEventListener('click',event => {
    const link=event.target.closest('a');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const title=document.querySelector(link.hash+' .project-title');
    if (visible.has(title)) play(title);
  });
}

function setupEntrances() {
  const root=document.documentElement;
  const mark=(selector,kind)=>document.querySelectorAll(selector).forEach(el=>el.dataset.reveal=kind);
  mark('body > header nav a','nav-entry');
  mark('.screen-group h3','title-display');
  setupHeadingReveals();
  mark('.deck-description,#contact-form label','fade-up');
  mark('.project-block','block');
  // The first cover appears with its section, without a separate reveal delay.
  mark('.deck-feature:not(#lune) .media-unit,.walk-video','image');
  mark('.project-meta > div,.study-cta,.links a,#contact-form button,.swatch','pop');
  mark('.screen-strip figure:nth-child(-n+5)','pop');
  const stagger=motionTime('--stagger');
  const groups=['body > header nav','.project-meta','.links','#contact-form'];
  for (const selector of groups) document.querySelectorAll(selector).forEach(el=>el.dataset.stagger='');
  document.querySelectorAll('[data-stagger]').forEach(group=>{
    [...group.children].forEach((el,i)=>{
      if (el.matches('.motion-indicator')) return;
      el.dataset.reveal ||= 'fade-up';
      el.dataset.order=i;
    });
  });
  const hero=document.querySelector('.hero');
  const photo=hero.querySelector('.portrait');
  photo.dataset.reveal='portrait';
  hero.querySelector('.intro h2').dataset.reveal='accent';
  hero.querySelector('.intro-copy').dataset.reveal='fade-up';
  const shadow=document.createElement('span');
  shadow.className='portrait-shadow';
  shadow.setAttribute('aria-hidden','true');
  shadow.dataset.reveal='shadow';
  photo.before(shadow);
  const grouped=new Set();
  function group(target,items) {
    const nodes=items.map(([el])=>el);
    nodes.forEach(el=>grouped.add(el));
    revealAt(target,nodes,()=>items.forEach(([el,delay])=>playEntrance(el,manualDelay(el,delay))));
  }
  function manualDelay(el,base) {
    return el.hasAttribute('data-reveal-delay') ? Math.max(0,parseFloat(el.dataset.revealDelay)||0) : base;
  }
  const accentDelay=motionTime('--delay-accent'), copyStep=motionTime('--delay-copy');
  const titleStart=stagger, photoStart=titleStart+accentDelay-copyStep;
  group(hero,[
    [hero.querySelector('.depth-surface'),0],
    [photo,photoStart],[shadow,photoStart],
    [hero.querySelector('.intro h2'),photoStart+copyStep],[hero.querySelector('.intro-copy'),photoStart+2*copyStep]
  ]);
  // Observe the stationary strips so only vertical entry triggers their reveals.
  for (const row of document.querySelectorAll('.screen-strip')) {
    group(row,[...row.querySelectorAll('[data-reveal="pop"]')].map((el,i)=>[el,i*stagger]));
  }
  for (const el of document.querySelectorAll('[data-reveal]')) {
    if (grouped.has(el) || el.dataset.reveal==='none') continue;
    let delay=Number(el.dataset.order || 0)*stagger;
    if (el.dataset.reveal==='nav-entry') delay*=.25;
    if (el.matches('.deck-feature h2')) delay=stagger;
    if (el.matches('.deck-description')) delay=2*stagger;
    if (el.closest('.project-meta')) delay+=3*stagger;
    if (el.matches('.study-cta')) delay=6*stagger;
    if (el.dataset.reveal==='image') delay=7*stagger;
    if (el.matches('.swatch')) delay=[...el.parentElement.children].filter(s=>s.matches('.swatch')).indexOf(el)*motionTime('--stagger-swatch');
    if (el.matches('#contact-form button')) delay=el.form.querySelectorAll('label').length*stagger;
    if (el.matches('.links a')) delay+=stagger;
    revealAt(el,[el],()=>{
      const block=el.closest('[data-reveal="block"]');
      if (block && block!==el) playEntrance(block);
      playEntrance(el,manualDelay(el,delay));
    });
  }
  document.querySelectorAll('[data-once]').forEach(el=>watchMotion(el,()=>el.classList.add('arrived'),{once:true}));
  document.addEventListener('focusin',event=>{
    for(let el=event.target;el;el=el.parentElement) if(el.dataset.reveal) finishReveal(el);
  });
  root.classList.remove('pop-boot');
}

function startScrollMotion() {
  const root=document.documentElement;
  root.classList.add('js','pop-boot');
  const failOpen=()=>{
    root.classList.remove('pop-boot');
    document.querySelectorAll('.motion-pending').forEach(finishReveal);
  };
  const safety=setTimeout(failOpen,3000);
  for (const section of document.querySelectorAll('.hero,.project-block,#contact')) {
    const surface=document.createElement('span');
    surface.className='depth-surface';
    surface.setAttribute('aria-hidden','true');
    if (section.matches('.hero')) surface.dataset.reveal='backdrop';
    section.classList.add('depth-block');
    section.prepend(surface);
  }
  document.fonts.ready.then(()=>{
    setupEntrances();
    setupPageMotion();
    clearTimeout(safety);
  }).catch(failOpen);
  motionPreference.addEventListener('change',()=>{
    if (!motionPreference.matches) return;
    failOpen();
  });
}

function setupPageMotion() {
  const progress = document.createElement('i');
  progress.className = 'motion-progress';
  progress.setAttribute('aria-hidden','true');
  document.body.append(progress);
  const nav = document.querySelector('nav');
  const sections = [...document.querySelectorAll('.project-block')];
  const projectLinks = [...document.querySelectorAll('.work-links a')];
  let currentProject;
  const contact = document.querySelector('#contact');
  const work = document.querySelector('#work');
  const headings = new Set(document.querySelectorAll('.screen-group h3'));
  const layers = [...headings,...document.querySelectorAll('.portrait,.deck-image,.depth-surface')];
  const indicatorBoxes = new Map();
  const visible = new Set();
  const geometry = new Map();
  const activeItems = new Map();
  let limit, contactMargin, workMargin, navHeight;
  function documentY(node) {
    let y=0;
    for (;node;node=node.offsetParent) y+=node.offsetTop;
    return y;
  }
  function measure() {
    for (const el of [...sections,work,contact,...layers]) {
      const range = layers.includes(el) && !headings.has(el) ? el.closest('section') : el;
      geometry.set(el,{y:documentY(range),height:range.offsetHeight});
    }
    navHeight = nav.offsetHeight;
    limit = document.documentElement.scrollHeight-innerHeight;
    contactMargin = parseFloat(getComputedStyle(contact).scrollMarginTop)+2;
    workMargin = parseFloat(getComputedStyle(work).scrollMarginTop)+2;
    for (const link of nav.querySelectorAll('a')) {
      indicatorBoxes.set(link,{x:link.offsetLeft,y:link.offsetTop,w:link.offsetWidth,h:link.offsetHeight});
    }
    activeItems.clear();
    render();
    if (typeof tabs!=='undefined' && !tabs.hidden) moveIndicator(tabs,tabs.querySelector('[aria-pressed=true]'));
  }
  function select(bar,hash) {
    if (activeItems.get(bar) === hash) return;
    activeItems.set(bar,hash);
    const item = bar.querySelector('a[href="#'+hash+'"]');
    bar.querySelector('[aria-current]')?.removeAttribute('aria-current');
    item.setAttribute('aria-current','location');
    moveIndicator(bar,item,indicatorBoxes.get(item));
  }
  function render() {
    const y=scrollY;
    progress.style.transform='scaleX('+Math.min(1,Math.max(0,y/Math.max(1,limit)))+')';

    select(nav,y>=limit-2 || geometry.get(contact).y<=y+contactMargin ? 'contact' : geometry.get(work).y<=y+workMargin ? 'work':'home');
    // Use the same cached section bounds and scroll frame as the main navigation.
    const inView = sections.filter(section => {
      const box = geometry.get(section);
      return box.y < y + innerHeight && box.y + box.height > y + navHeight;
    });
    const current = inView.filter(section => geometry.get(section).y <= y + innerHeight / 2).at(-1) || inView[0];
    if (current !== currentProject) {
      currentProject = current;
      for (const link of projectLinks) {
        if (current && link.hash === '#'+current.id) link.setAttribute('aria-current','location');
        else link.removeAttribute('aria-current');
      }
    }
    if (motionPreference.matches || !desktopDepth.matches) return;
    for (const el of visible) {
      const range=geometry.get(el);
      const ratio=Math.max(0,Math.min(1,(y+innerHeight-range.y)/(innerHeight+range.height)));
      if (headings.has(el)) {
        const center=range.y+range.height/2-y;
        const departure=Math.min(1,Math.max(0,(innerHeight/2-center)/(innerHeight/2+range.height/2)));
        el.style.scale=String(1-.04*departure);
        el.style.opacity=String(Math.min(1,(1-departure)/.15));
      } else {
        const travel=el.matches('.portrait') ? 16 : 24;
        el.style.translate='0 '+((ratio-.5)*travel)+'px';
      }
    }
  }
  for (const layer of layers) watchMotion(layer,entry=>{
    if (entry.isIntersecting) visible.add(layer); else {visible.delete(layer);layer.style.opacity='';layer.style.scale=''}
    queueMotion(render);
  });
  function refresh() {
    if (!desktopDepth.matches || motionPreference.matches) layers.forEach(el=>{el.style.translate='';el.style.scale='';el.style.opacity=''});
    queueMotion(measure);
  }
  onMotionScroll(document,render);
  desktopDepth.addEventListener('change',refresh);
  motionPreference.addEventListener('change',refresh);
  window.addEventListener('resize',refresh);
  document.fonts.ready.then(refresh);
  const observer = new ResizeObserver(refresh);
  [document.body,nav,...sections,contact].forEach(el=>observer.observe(el));
  measure();

}
