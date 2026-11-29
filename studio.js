const workProjects = [
  {
    title: 'Lune', id: 'lune', accent: 'Brand identity', colour: '--work-lilac', type: "Brand identity · Jewellery",
    deliverables: "Logo, colour palette, typography, pattern, packaging and print mockups",
    tabs: ['pdf'],
    description: "Designed a brand identity for a fine silver and pearl jewellery label, inspired by finding beauty in imperfections, like the moon's uneven surface.",
    tools: "Illustrator, Photoshop, Figma", pages: 12, pdf: 'Hiral-Bapna-Lune-Case-Study.pdf',
    cover: ['lune-cards-cutout', 'Stacks of navy and ivory Lune business cards with a crescent-and-pearl pattern.'],
    previews: []
  },
  {
    title: 'Shapes & Sauces', id: 'shapes-and-sauces', accent: 'Illustrated', colour: '--contact-yellow', type: "Illustration · Print",
    deliverables: "Illustrations, colour palette, typography, zine layout, print mockup",
    tabs: ['pdf'],
    description: "Made an illustrated pasta guide, presented as a folded zine, that explains how pasta shapes pair with sauces through three simple combinations.",
    tools: "Illustrator, Figma", pages: 9, pdf: 'Hiral-Bapna-Shapes-and-Sauces-Case-Study.pdf',
    cover: ['shapes-and-sauces-artboard', 'Shapes &amp; Sauces zine cover beside an unfolded guide to three pasta and sauce pairings.'],
    previews: [
      ['zine-illustrations', 'Drawings', 'Three illustrated bowls of pasta and their ingredients.'],
      ['zine-layout', 'Layout', 'Pasta illustrations arranged across the zine panels.'],
      ['zine-mockup', 'Mockup', 'The printed-zine mockup showing the fold and cover.']
    ]
  },
  {
    title: 'Tracks', id: 'tracks', accent: 'App design', colour: '--blue', type: "UI / UX design · Mobile app",
    deliverables: "Problem statement, user flows, mobile screens, clickable prototype",
    tabs: ['pdf', 'screens', 'video'],
    description: "Designed a train travel app with a seat-swap feature, so passengers can request and accept seat changes instead of being stuck with scattered or unsuitable seats.",
    tools: "Figma", pages: 10, pdf: 'Hiral-Bapna-Tracks-Case-Study.pdf?v=uniform',
    screens: 'Hiral-Bapna-Tracks-Screens.pdf', screenCount: 13,
    screenStrip: [
      [1, 'Splash screen', 'Tracks launch screen with the train emblem.'],
      [2, 'Home', 'Train search, passenger services and the Switch Now shortcut.'],
      [3, 'Upper berth selection', 'Upper berth selected, with actions to create or review a swap request.'],
      [4, 'Middle berth selection', 'Middle berth selected on the seat map.'],
      [5, 'Seat details', 'Ticket selection and PNR entry for the current seat.'],
      [6, 'Swap request review', 'Two berth assignments compared before accepting an exchange.'],
      [7, 'Preferred seat details', 'Desired coach, seat type and seat number preferences.'],
      [8, 'Swap confirmation', 'Successful seat swap showing the new berth assignment.'],
      [10, 'Train search results', 'Train search results with dates and class availability.'],
      [11, 'Passenger profile', 'Passenger profile with settings and support options.'],
      [13, 'Edit profile', 'Edit profile form with a masked password.']
    ],
    video: 'tracks-cropped-prototype.mp4', poster: 'assets/work/tracks-cropped-poster.webp',
    previews: []
  }
];

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const assetRoot = 'assets/work/';
function artwork(key, alt, width, height, priority = false) {
  return `<picture><source type="image/webp" srcset="${assetRoot}${key}.webp">
    <img src="${assetRoot}${key}.jpg" alt="${alt}" width="${width}" height="${height}" ${priority ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"'} decoding="async"></picture>`;
}

function projectSection(p, index) {
  const metadata = [['Type',p.type],['Deliverables',p.deliverables],['Tools',p.tools]];
  if (p.year) metadata.push(['Year', p.year]);
  if (p.role) metadata.push(['Role', p.role]);
  const projectMeta = `<dl class="project-meta">${metadata.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>`;
  const isTracks = p.id === 'tracks';
  const documentLabel = isTracks ? 'case study' : 'deck';
  const media = isTracks ? `<figure id="tracks-prototype" class="walk-video"><div class="phone-frame"><video controls playsinline preload="none" poster="${p.poster}" width="448" height="894" src="${assetRoot}${p.video}" aria-label="Tracks seat-swap walkthrough" aria-describedby="tracks-video-alt"></video></div>
    <figcaption>Prototype walkthrough</figcaption><span id="tracks-video-alt" class="tracks-sr">The walkthrough shows how a passenger selects a berth, requests a swap and confirms their new seat.</span></figure>` : `<div class="deck-image enter-work">${artwork(...p.cover,900,600,p.id === 'lune')}</div>`;
  const screens = isTracks ? `<div class="screen-group"><div class="screens-heading"><h3>Mobile screens</h3></div>
    <div class="screen-rail"><div class="screen-strip" id="tracks-gallery" tabindex="0" role="region" aria-label="Tracks mobile screens">${p.screenStrip.map(([page,label,alt],i)=>{
      const number = String(page).padStart(2,'0');
      return `<figure><img src="${assetRoot}tracks-screens/screen-${number}.webp" width="780" height="1688" loading="${i < 3 ? 'eager' : 'lazy'}" decoding="async" alt="Tracks app: ${alt}"><figcaption>${label}</figcaption></figure>`;
    }).join('')}</div></div></div>` : '';
  return `<section id="${p.id}" class="project-block deck-feature" style="--block-color:var(${p.colour})" data-project="${index}" aria-labelledby="title-${p.id}">
      <h2 class="project-title" id="title-${p.id}">${p.title}</h2>
      <div class="enter-work">
        <p class="deck-description">${p.description}</p>
        ${projectMeta}
      </div>
      ${media}
      ${screens}
      <div class="project-actions"><a class="study-cta" href="${assetRoot}${p.pdf}" data-open="pdf" aria-label="View the ${p.title} ${documentLabel}">View ${documentLabel} ↗</a></div>
    </section>`;

}

const list = document.querySelector('.project-list');
list.innerHTML = workProjects.map(projectSection).join('');
const gallery = document.querySelector('#tracks-gallery');
function updateGalleryFade() {
  const atEnd = gallery.scrollLeft + gallery.clientWidth >= gallery.scrollWidth - 2;
  gallery.parentElement.classList.toggle('at-end', atEnd);
}
onMotionScroll(gallery, updateGalleryFade);
new ResizeObserver(updateGalleryFade).observe(gallery);
function enableMouseDrag(strip, moveBy) {
  let lastX;
  strip.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    lastX = event.clientX;
    strip.setPointerCapture(event.pointerId);
    strip.classList.add('dragging');
  });
  strip.addEventListener('dragstart', event => event.preventDefault());
  strip.addEventListener('pointermove', event => {
    if (lastX === undefined || !strip.hasPointerCapture(event.pointerId)) return;
    // scrollLeft is pixel-rounded on some browsers. Carry subpixel movement forward.
    const delta = Math.round(lastX - event.clientX);
    if (delta) {
      moveBy(delta);
      lastX -= delta;
    }
  });
  strip.addEventListener('lostpointercapture', () => {
    lastX = undefined;
    strip.classList.remove('dragging');
  });
}
enableMouseDrag(gallery, delta => { gallery.scrollLeft += delta; });
const dialog = document.querySelector('#work-reader');
const reader = dialog.querySelector('.reader-scroll');
const counter = dialog.querySelector('.reader-count');
const tabs = dialog.querySelector('.reader-tabs');
let activeProject = 0;
let opener;
let session;
let viewRevision = 0;
let requestedMode = 'pdf';
const tabButtons = [...tabs.querySelectorAll('[data-mode]')];

function releaseReader() {
  session?.abort();
  reader.querySelector('video')?.pause();
  reader.replaceChildren();
  reader.scrollTop = 0;
}

async function displayPdf(url, portrait, signal) {
  const pages = document.createElement('div');
  pages.className = 'reader-document' + (portrait ? ' portrait-pages' : '');
  const total = portrait ? workProjects[activeProject].screenCount : workProjects[activeProject].pages;
  for (let n = 1; n <= total; n++) {
    const sheet = document.createElement('div');
    sheet.className = 'reader-sheet';
    sheet.dataset.page = n;
    pages.append(sheet);
  }
  reader.append(pages);
  const sheets = [...pages.children];
  // All sheets in a deck use the same aspect ratio. Cache their geometry
  // when the reader resizes; scrolling only reads its current scroll offset.
  let firstBottom = 0;
  let stride = 1;
  let markerOffset = 0;
  let maxScroll = 0;
  const seenPages = new Set();
  function updatePage() {
    const top = reader.scrollTop;
    const marked = 1 + Math.ceil((top + markerOffset - firstBottom) / stride);
    let n = Math.min(total, Math.max(1, marked));
    if (top <= 1) n = 1;
    else if (top >= maxScroll - 1) n = total;
    const label = 'Page ' + n + ' of ' + total;
    if (counter.textContent === label) return;
    const number = document.createElement('span');
    number.textContent = String(n);
    if (!seenPages.has(n)) number.className = 'reader-roll';
    seenPages.add(n);
    counter.replaceChildren('Page ', number, ' of ' + total);
  }
  function measurePages() {
    firstBottom = pages.offsetTop + sheets[0].offsetTop + sheets[0].offsetHeight;
    stride = Math.max(1, sheets[1].offsetTop - sheets[0].offsetTop);
    markerOffset = reader.clientHeight * .45;
    maxScroll = reader.scrollHeight - reader.clientHeight;
    updatePage();
  }
  const resize = new ResizeObserver(measurePages);
  resize.observe(reader);
  resize.observe(pages);
  const stopScroll = onMotionScroll(reader, updatePage);
  const subscriptions = [];
  function disconnect() {
    stopScroll();
    resize.disconnect();
    subscriptions.splice(0).forEach(stop => stop());
  }
  signal.addEventListener('abort', disconnect, {once:true});
  measurePages();
  function fallback() {
    if (signal.aborted || !pages.isConnected) return;
    const frame = document.createElement('iframe');
    frame.src = url;
    frame.title = workProjects[activeProject].title + ' PDF';
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'Open in new tab ↗';
    pages.replaceWith(link,frame);
    disconnect();
    counter.textContent = total + ' pages';
  }
  try {
    // Vendored PDF.js 5.6.205, fetched only on opening a PDF.
    const pdfjs = await import('./assets/pdfjs/pdf.min.mjs');
    if (signal.aborted) return;
    pdfjs.GlobalWorkerOptions.workerSrc = './assets/pdfjs/pdf.worker.min.mjs';
    const task = pdfjs.getDocument(url);
    signal.addEventListener('abort', () => { task.destroy().catch(() => {}); }, {once:true});
    const pdf = await task.promise;
    if (signal.aborted) return;
    for (const sheet of sheets) {
      subscriptions.push(watchMotion(sheet, () => paint(sheet).catch(fallback), {once:true}));
    }
    async function paint(sheet) {
      const page = await pdf.getPage(Number(sheet.dataset.page));
      if (signal.aborted) return;
      const width = sheet.clientWidth * Math.min(devicePixelRatio,3);
      const viewport = page.getViewport({scale:width / page.getViewport({scale:1}).width});
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      canvas.setAttribute('role','img');
      canvas.setAttribute('aria-label',workProjects[activeProject].title + ', page ' + sheet.dataset.page);
      await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
      if (!signal.aborted) sheet.append(canvas);
    }
  } catch { fallback(); }
}

function renderView(index, mode) {
  releaseReader();
  session = new AbortController();
  activeProject = (index + workProjects.length) % workProjects.length;
  const project = workProjects[activeProject];
  dialog.querySelector('#reader-name').textContent = project.title;
  dialog.querySelector('#reader-type').textContent = project.type;
  tabs.hidden = project.tabs.length === 1;
  for (const tab of tabButtons) tab.hidden = !project.tabs.includes(tab.dataset.mode);
  for (const tab of tabButtons) tab.setAttribute('aria-pressed',String(tab.dataset.mode === mode));
  dialog.style.setProperty('--reader-background', `var(${project.colour})`);
  if (!tabs.hidden) moveIndicator(tabs, tabButtons.find(tab => tab.dataset.mode === mode));
  if (mode === 'video') {
    reader.innerHTML = `<video controls playsinline preload="none" width="448" height="894" poster="${project.poster}" src="${assetRoot}${project.video}" aria-label="Tracks seat-swap prototype walkthrough"></video>`;
    counter.textContent = 'Prototype';
    return;
  }
  const pdfUrl = assetRoot + (mode === 'screens' ? project.screens : project.pdf);
  displayPdf(pdfUrl,mode === 'screens',session.signal);
}
function openView(index, mode = 'pdf', direction = 1) {
  requestedMode = mode;
  const revision = ++viewRevision;
  if (dialog.open) {
    return motionSwap(reader, () => {
      if (revision === viewRevision && dialog.open) renderView(index, mode);
    }, {direction});
  }
  const from = opener.getBoundingClientRect();
  dialog.showModal();
  renderView(index, mode);
  if (!reducedMotion.matches) {
    const to = dialog.getBoundingClientRect();
    dialog.style.setProperty('--reader-x', (from.left - to.left) + 'px');
    dialog.style.setProperty('--reader-y', (from.top - to.top) + 'px');
    dialog.style.setProperty('--reader-sx', String(from.width / to.width));
    dialog.style.setProperty('--reader-sy', String(from.height / to.height));
    dialog.classList.add('reader-enter');
    const footer = dialog.querySelector('.reader-nav');
    if (!footer.classList.contains('arrived')) {footer.dataset.reveal='fade-up'; playEntrance(footer)}
  }
}
dialog.addEventListener('animationend', event => {
  if (event.target === dialog && event.animationName === 'reader-open') {
    dialog.classList.remove('reader-enter');
  }
});
list.querySelectorAll('[data-open]').forEach(link => {
  link.setAttribute('aria-haspopup','dialog');
  link.addEventListener('click',event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = link;
    list.querySelector('video')?.pause();
    openView(Number(link.closest('[data-project]').dataset.project),link.dataset.open);
  });
});
dialog.querySelector('.reader-close').onclick = () => dialog.close();
dialog.addEventListener('click',event => {
  const next = event.target.closest('[data-mode]');
  if (next && next.dataset.mode !== requestedMode) {
    const previous = tabButtons.find(tab => tab.dataset.mode === requestedMode);
    openView(activeProject, next.dataset.mode, Math.sign(tabButtons.indexOf(next) - tabButtons.indexOf(previous)));
  }
  if (event.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
});
dialog.addEventListener('close', () => {
  viewRevision++;
  releaseReader();
  dialog.classList.remove('reader-enter');
  opener?.focus({preventScroll:true});
});
tabs.addEventListener('keydown', event => {
  const current = tabButtons.indexOf(document.activeElement);
  if (current < 0 || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  const direction = event.key === 'ArrowRight' ? 1 : -1;
  const next = tabButtons[(current + direction + tabButtons.length) % tabButtons.length];
  next.focus();
  openView(activeProject, next.dataset.mode, direction);
});
dialog.addEventListener('keydown',event => {
  if (event.key !== 'Tab') return;
  const stops = [...dialog.querySelectorAll('a[href],button,[tabindex="0"],video[controls],iframe')].filter(el => el.getClientRects().length);
  if (event.shiftKey && document.activeElement === stops[0]) { event.preventDefault(); stops.at(-1).focus(); }
  else if (!event.shiftKey && document.activeElement === stops.at(-1)) { event.preventDefault(); stops[0].focus(); }
});


function initPosterLoop(strip) {
  const posters = [...strip.children];
  if (posters.length !== 4) return;
  let first = 0;
  let step = 0;
  const controls = document.querySelector('.poster-controls');
  const slider = controls.querySelector('input');
  strip.classList.add('looping');

  function measure() {
    const style = getComputedStyle(strip);
    step = parseFloat(getComputedStyle(posters[0]).width) + parseFloat(style.columnGap);
    strip.scrollLeft = step;
  }

  function rotate(count) {
    first = ((first + count) % posters.length + posters.length) % posters.length;
    slider.value = first + 1;
    slider.setAttribute('aria-valuetext', posters[first].alt);
    posters.forEach((poster, index) => {
      poster.style.order = (index - first + posters.length) % posters.length;
    });
  }

  function placeAt(position) {
    if (!step) return;
    const count = Math.floor((position - step + 1) / step);
    if (count) rotate(count);
    strip.scrollLeft = position - count * step;
  }

  enableMouseDrag(strip, delta => placeAt(strip.scrollLeft + delta));
  strip.addEventListener('scroll', () => placeAt(strip.scrollLeft), {passive: true});

  strip.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    rotate(event.key === 'ArrowRight' ? 1 : -1);
    strip.scrollLeft = step;
    if (event.target !== strip) strip.focus({preventScroll: true});
  });

  function select(count) {
    rotate(count);
    strip.scrollLeft = step;
  }
  slider.addEventListener('input', () => select(Number(slider.value) - 1 - first));
  rotate(0);
  controls.hidden = false;
  measure();
  new ResizeObserver(measure).observe(strip);
}

initPosterLoop(document.querySelector('.poster-grid'));
