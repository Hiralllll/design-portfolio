const workProjects = [
  {
    title: 'Lune', id: 'lune', indexType: 'Brand identity', accent: 'Brand identity', colour: '--work-lilac', type: "Brand identity | Jewellery",
    deliverables: "Logo, colour palette, typography, pattern, packaging and print mockups",
    tabs: ['pdf'],
    description: "Designed a brand identity for a fine silver and pearl jewellery label, inspired by finding beauty in imperfections, like the moon's uneven surface.",
    tools: "Illustrator, Photoshop, Figma", pages: 12, pdf: 'Hiral-Bapna-Lune-Case-Study.pdf',
    cover: ['lune-cards-cutout', 'Stacks of navy and ivory Lune business cards with a crescent-and-pearl pattern.'],
    previews: []
  },
  {
    title: 'Shapes & Sauces', id: 'shapes-and-sauces', indexType: 'Illustration | Print', accent: 'Illustrated', colour: '--contact-yellow', type: "Illustration | Print",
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
    title: 'Tracks', id: 'tracks', indexType: 'UI / UX | Mobile app', accent: 'App design', colour: '--blue', type: "UI / UX design | Mobile app",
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
    <div class="screen-rail"><div class="screen-strip" id="tracks-gallery" tabindex="0" role="region" aria-label="Tracks mobile screens">${p.screenStrip.map(([page,label,alt])=>{
      const number = String(page).padStart(2,'0');
      return `<figure><a class="screen-open" href="${assetRoot}tracks-screens/screen-${number}.webp" aria-label="View ${label} screen"><img src="${assetRoot}tracks-screens/screen-${number}.webp" width="780" height="1688" loading="eager" decoding="async" alt="Tracks app: ${alt}"></a><figcaption>${label}</figcaption></figure>`;
    }).join('')}</div></div></div>` : '';
  const actions = `<div class="project-actions"><a class="study-cta" href="${assetRoot}${p.pdf}" data-open="pdf" aria-label="View the ${p.title} ${documentLabel}">View ${documentLabel} ↗</a></div>`;
  return `<section id="${p.id}" class="project-block deck-feature" style="--block-color:var(${p.colour})" data-project="${index}" aria-labelledby="title-${p.id}">
      <h2 class="project-title" id="title-${p.id}">${p.title}</h2>
      <div class="enter-work">
        <p class="deck-description">${p.description}</p>
        ${projectMeta}
        ${isTracks ? actions : ''}
      </div>
      ${media}
      ${screens}
      ${isTracks ? '' : actions}
    </section>`;

}

// The static rows also serve as the no-JavaScript index.
const workLinks = document.querySelector('.work-links ol');
const gallerySection = document.querySelector('#gallery');
const indexEntries = [...workProjects, {
  id:gallerySection.id, title:gallerySection.querySelector('h2').textContent, indexType:'Event posters'
}];
const indexTemplate = workLinks.firstElementChild;
workLinks.replaceChildren(...indexEntries.map((project, i) => {
  const row = indexTemplate.cloneNode(true);
  row.querySelector('a').hash = project.id;
  row.querySelector('.work-number').textContent = String(i + 1).padStart(2,'0');
  row.querySelector('.work-name').textContent = project.title;
  row.querySelector('.work-type').textContent = project.indexType;
  row.style.setProperty('--row',i);
  return row;
}));

const list = document.querySelector('.project-list');
list.innerHTML = workProjects.map(projectSection).join('');
const gallery = document.querySelector('#tracks-gallery');
function updateGalleryFade() {
  const atEnd = gallery.scrollLeft + gallery.clientWidth >= gallery.scrollWidth - 2;
  gallery.parentElement.classList.toggle('has-earlier-screens', gallery.scrollLeft > 2);
  gallery.parentElement.classList.toggle('at-end', atEnd);
}
onMotionScroll(gallery, updateGalleryFade);
new ResizeObserver(updateGalleryFade).observe(gallery);
// Capture only after a drag starts so an ordinary click can open the screen.
let drag;
gallery.addEventListener('pointerdown', event => {
  if (event.pointerType === 'mouse' && event.button === 0)
    drag = {id:event.pointerId, x:event.clientX, scroll:gallery.scrollLeft, moved:false};
});
gallery.addEventListener('dragstart', event => event.preventDefault());
gallery.addEventListener('pointermove', event => {
  if (!drag || drag.id !== event.pointerId || !(event.buttons & 1)) return;
  const distance = drag.x - event.clientX;
  if (!drag.moved && Math.abs(distance) < 5) return;
  drag.moved = true;
  gallery.setPointerCapture(event.pointerId);
  gallery.classList.add('dragging');
  gallery.scrollLeft = drag.scroll + distance;
});
function endDrag() {
  drag = null;
  gallery.classList.remove('dragging');
}
gallery.addEventListener('pointerup', endDrag);
gallery.addEventListener('pointercancel', endDrag);
gallery.addEventListener('lostpointercapture', endDrag);
const screenViewer = document.querySelector('#screen-viewer');
gallery.addEventListener('click', event => {
  const link = event.target.closest('.screen-open');
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  openImageViewer(link.querySelector('img'), link.nextElementSibling.textContent, link.href);
});

function openImageViewer(source, caption, url = source.currentSrc || source.src) {
  const image = screenViewer.querySelector('img');
  image.src = url;
  image.alt = source.alt;
  screenViewer.querySelector('figcaption').textContent = caption;
  screenViewer.showModal();
}
screenViewer.querySelector('button').onclick = () => screenViewer.close();
screenViewer.addEventListener('click', event => {
  if (event.target !== screenViewer) return;
  const box = screenViewer.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) screenViewer.close();
});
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

// A deck owns its document and rendered pages for the lifetime of this tab.
const deckCache = new Map();
async function loadDeck(url) {
  const pdfjs = await import('./assets/pdfjs/pdf.min.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = './assets/pdfjs/pdf.worker.min.mjs';
  return pdfjs.getDocument(url).promise;
}

async function displayPdf(url, portrait, signal) {
  const project = workProjects[activeProject];
  const total = portrait ? project.screenCount : project.pages;
  let deck = deckCache.get(url);
  if (!deck) {
    const pages = document.createElement('div');
    pages.className = 'reader-document' + (portrait ? ' portrait-pages' : '');
    for (let n = 1; n <= total; n++) {
      const sheet = document.createElement('div');
      sheet.className = 'reader-sheet';
      sheet.dataset.page = n;
      pages.append(sheet);
    }
    deck = {pages, pdf:loadDeck(url), pending:new Map()};
    deckCache.set(url,deck);
    deck.pdf.catch(() => {if (deckCache.get(url) === deck) deckCache.delete(url)});
  }
  const pages = deck.pages;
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
    const pdf = await deck.pdf;
    if (signal.aborted) return;
    function requestPage(sheet) {
      if (sheet.firstChild) return;
      if (!deck.pending.has(sheet)) {
        const width = Math.max(1,sheet.clientWidth) * Math.min(devicePixelRatio,3);
        deck.pending.set(sheet, paint(sheet,width).finally(() => deck.pending.delete(sheet)));
      }
      deck.pending.get(sheet).catch(fallback);
    }
    requestPage(sheets[0]);
    for (const sheet of sheets.slice(1)) {
      if (!sheet.firstChild) subscriptions.push(watchMotion(sheet, () => requestPage(sheet), {once:true}));
    }
    async function paint(sheet,width) {
      const page = await pdf.getPage(Number(sheet.dataset.page));
      const viewport = page.getViewport({scale:width / page.getViewport({scale:1}).width});
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      canvas.setAttribute('role','img');
      canvas.setAttribute('aria-label',project.title + ', page ' + sheet.dataset.page);
      await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
      sheet.append(canvas);
      // Keep the cover ready to paint. Store other visited pages as compressed images.
      if (sheet !== sheets[0]) canvas.toBlob(async blob => {
        if (!blob) return;
        const image = new Image();
        image.src = URL.createObjectURL(blob);
        image.alt = canvas.getAttribute('aria-label');
        try {
          await image.decode();
          canvas.replaceWith(image);
          canvas.width = canvas.height = 0;
        } catch { URL.revokeObjectURL(image.src); }
      });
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
    reader.innerHTML = `<div class="reader-player"><div class="phone-frame"><video controls playsinline preload="none" width="448" height="894" poster="${project.poster}" src="${assetRoot}${project.video}" aria-label="Tracks seat-swap prototype walkthrough"></video></div></div>`;
    addPosterControl(reader.querySelector(".phone-frame"), reader.querySelector("video"));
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
  if (!reducedMotion.matches && !reader.querySelector('.reader-sheet:first-child canvas')) {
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
