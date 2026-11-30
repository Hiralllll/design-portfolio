// Enhance the original picture and video in place: PDF links and native playback still work without JS.
function initMediaMotion() {
  const slidesByProject = {
    lune: [
      ['lune-cards-cutout.webp', 'Business cards'],
      ['lune-box.webp', 'Packaging'],
      ['lune-pattern.webp', 'Pattern']
    ],
    'shapes-and-sauces': [
      ['shapes-and-sauces-artboard.webp', 'Zine mockup'],
      ['zine-layout.webp', 'Final design'],
      ['zine-illustrations.webp', 'Illustrations']
    ],
    tracks: [
      ['tracks-cropped-poster.webp', 'Prototype video'],
      ['tracks-screens/screen-02.webp', 'Home screen'],
      ['tracks-screens/screen-03.webp', 'Seat map']
    ]
  };

  for (const [id, slides] of Object.entries(slidesByProject)) {
    const section = document.getElementById(id);
    const stage = section.querySelector('.deck-image, .phone-frame');
    const video = stage.querySelector('video');
    const picture = stage.querySelector('picture');
    const originalAlt = picture?.querySelector('img').alt;
    const container = video ? stage.parentElement : document.createElement('div');
    if (!video) {
      stage.before(container);
      container.append(stage);
    }
    container.classList.add('media-unit');
    stage.tabIndex = 0;
    stage.setAttribute('role', 'group');
    stage.setAttribute('aria-label', section.querySelector('h2').textContent + ' media gallery');
    stage.id ||= id + '-media';
    let selected = 0;
    let swapping = false;
    let nextImage;

    const controls = document.createElement('div');
    controls.className = 'media-thumbs';
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', stage.getAttribute('aria-label') + ' thumbnails');
    const status = document.createElement('span');
    status.className = 'media-status';
    status.setAttribute('role', 'status');
    const still = video ? document.createElement('img') : null;
    const caption = container.querySelector('figcaption');
    const originalCaption = caption?.textContent;
    if (video) {
      still.className = 'phone-still';
      still.hidden = true;
      stage.append(still);
      caption.dataset.once = 'bounce';
      addPosterControl(stage, video);
    }
    const buttons = slides.map(([file, label], i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', 'Show ' + label);
      button.setAttribute('aria-controls', stage.id);
      button.setAttribute('aria-pressed', String(i === 0));
      const image = new Image();
      image.alt = '';
      image.decoding = 'async';
      image.loading = 'lazy';
      image.src = 'assets/work/' + file;
      button.append(image);
      button.addEventListener('click', () => select(i));
      controls.append(button);
      return button;
    });
    container.append(controls, status);

    function preloadNext() {
      nextImage = new Image();
      nextImage.decoding = 'async';
      nextImage.src = 'assets/work/' + slides[(selected + 1) % slides.length][0];
    }
    async function select(index, direction = Math.sign(index - selected)) {
      if (swapping || index === selected) return;
      swapping = true;
      try {
        const [file, label] = slides[index];
        const url = 'assets/work/' + file;
        const ready = nextImage?.getAttribute('src') === url ? nextImage : new Image();
        ready.src = url;
        await ready.decode().catch(() => {});
        await motionSwap(stage, () => {
          const previous = selected;
          selected = index;
          if (video) {
            video.pause();
            stage.classList.toggle('show-still', index !== 0);
            video.hidden = index !== 0;
            still.hidden = index === 0;
            if (index !== 0) {
              still.src = url;
              still.alt = 'Tracks ' + label;
            }
            caption.textContent = index === 0 ? originalCaption : label;
          } else {
            stage.classList.toggle('deck-slide', index !== 0);
            picture.querySelector('source').srcset = url;
            const image = picture.querySelector('img');
            image.src = url;
            image.alt = index === 0 ? originalAlt : section.querySelector('h2').textContent + ' — ' + label;
          }
          buttons[previous].setAttribute('aria-pressed', 'false');
          buttons[index].setAttribute('aria-pressed', 'true');
          status.textContent = label + ', ' + (index + 1) + ' of ' + slides.length;
          preloadNext();
        }, {direction, thumbnail: buttons[index]});
      } finally {
        swapping = false;
      }
    }
    function step(direction) {
      const index = (selected + direction + slides.length) % slides.length;
      if (controls.contains(document.activeElement)) buttons[index].focus({preventScroll:true});
      select(index, direction);
    }
    container.addEventListener('keydown', event => {
      if (event.target === video || swapping || event.altKey || event.metaKey || event.ctrlKey) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        step(event.key === 'ArrowLeft' ? -1 : 1);
      }
    });
    let touch;
    stage.addEventListener('touchstart', event => {
      touch = event.touches.length === 1 ? event.touches[0] : null;
    }, {passive:true});
    stage.addEventListener('touchcancel', () => { touch = null; }, {passive:true});
    stage.addEventListener('touchend', event => {
      if (!touch || swapping || (video && !video.paused)) return;
      const end = event.changedTouches[0];
      const dx = end.clientX - touch.clientX;
      const dy = end.clientY - touch.clientY;
      touch = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
    }, {passive:true});
    preloadNext();
  }
}

const seekableCopies = new Map();
function addPosterControl(stage, video) {
  const player = document.createElement('div');
  player.className = 'tracks-player';
  stage.before(player);
  player.append(stage, document.querySelector('#tracks-controls').content.cloneNode(true));
  const controls = player.querySelector('.tracks-controls');
  const toggle = controls.querySelector('.playback-toggle');
  const seek = controls.querySelector('input');
  const time = controls.querySelector('.playback-time');
  const expand = controls.querySelector('.playback-expand');
  const clock = seconds => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2,'0');

  function sync() {
    const ready = Number.isFinite(video.duration) && video.duration > 0;
    const label = video.ended ? 'Replay' : video.paused ? 'Play' : 'Pause';
    toggle.dataset.state = label.toLowerCase();
    toggle.setAttribute('aria-label',label);
    toggle.title = label;
    seek.disabled = !ready;
    if (ready) {
      seek.max = video.duration;
      seek.value = video.currentTime;
      seek.style.setProperty('--played', (100 * video.currentTime / video.duration) + '%');
      seek.setAttribute('aria-valuetext',clock(video.currentTime)+' of '+clock(video.duration));
    }
    time.textContent = clock(video.currentTime) + (ready ? ' / '+clock(video.duration) : '');
  }
  function nativeControls() {
    video.controls = true;
    controls.hidden = true;
    video.removeEventListener('click',togglePlayback);
  }
  function togglePlayback() {
    if (video.paused) video.play().catch(error => {if (error.name !== 'AbortError') nativeControls()});
    else video.pause();
  }
  toggle.addEventListener('click',togglePlayback);
  video.addEventListener('click',togglePlayback);
  let pendingSeek = null;
  seek.addEventListener('input', async () => {
    const target = Number(seek.value);
    if (pendingSeek !== null) { pendingSeek = target; return; }
    if (video.seekable.length && video.seekable.end(video.seekable.length - 1) >= target) {
      video.currentTime = target;
      return;
    }
    // Some static preview servers ignore byte ranges. A local copy lets the browser seek.
    const url = video.currentSrc || video.src;
    pendingSeek = target;
    const resume = !video.paused;
    try {
      if (!seekableCopies.has(url)) seekableCopies.set(url, fetch(url).then(response => {
        if (!response.ok) throw new Error('Video unavailable');
        return response.blob();
      }).then(blob => URL.createObjectURL(blob)));
      const copy = await seekableCopies.get(url);
      if (!player.isConnected) return;
      video.addEventListener('loadedmetadata', () => {
        video.currentTime = pendingSeek;
        pendingSeek = null;
        if (resume) video.play().catch(nativeControls);
      }, {once:true});
      video.src = copy;
    } catch {
      pendingSeek = null;
      seekableCopies.delete(url);
      nativeControls();
    }
  });
  for (const event of ['loadedmetadata','durationchange','timeupdate','play','pause','ended']) video.addEventListener(event,sync);
  expand.hidden = !player.requestFullscreen || !document.fullscreenEnabled;
  expand.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement === player) await document.exitFullscreen();
      else await player.requestFullscreen();
    } catch { nativeControls(); }
  });
  player.addEventListener('fullscreenchange',() => expand.setAttribute('aria-label',
    document.fullscreenElement === player ? 'Exit fullscreen' : 'Enter fullscreen'));
  video.addEventListener('error',nativeControls);
  video.preload = 'metadata';
  video.controls = false;
  sync();
}
