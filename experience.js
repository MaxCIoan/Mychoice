const $ = selector => document.querySelector(selector);
const scene = $('#scene');
const deck = $('.card-stack');
const mediaSlot = $('.media-slot');
const captions = [...document.querySelectorAll('.card-subtitle')];
const symbols = ['', '☾', '✦'];
const counter = $('#timer');
const imageDialog = $('#image-dialog');
const videoDialog = $('#video-dialog');
const shareDialog = $('#share-dialog');
const player = $('#video-player');
const video = $('#card-video');
const seek = $('#video-seek');
const volume = $('#video-volume');
// Embedded browsers without native dialogs still need usable media and sharing.
for (const dialog of [imageDialog, videoDialog, shareDialog]) {
  if (dialog.showModal) continue;
  dialog.showModal = () => {
    dialog.open = true;
    dialog.setAttribute('open', '');
    dialog.querySelector('button')?.focus();
  };
  dialog.close = () => {
    dialog.open = false;
    dialog.removeAttribute('open');
    dialog.dispatchEvent(new Event('close'));
  };
  dialog.addEventListener('submit', event => { event.preventDefault(); dialog.close(); });
  document.addEventListener('keydown', event => {
    if (dialog.open && event.key === 'Escape') {
      event.stopImmediatePropagation();
      dialog.close();
    }
  });
}
const pad = n => String(n).padStart(2, '0');
const timings = { intro: 6500, dwell: 6000, open: 2050, close: 1250, curtain: 400, ending: 12000 };
const positions = ['center', 'left', 'right'];

let world = 0, slide = 0, selected = 0;
let remaining = [], finished = false, paused = false;
let busy = false, navigating = false, pendingNavigation = null;
let scrubbing = false, playRequested = false;
const cards = symbols.map((symbol, index) => {
  const card = $('#card-template').content.firstElementChild.cloneNode(true);
  card.dataset.card = index;
  card.dataset.position = positions[index];
  card.querySelector('.corner').textContent = pad(index + 1);
  card.querySelector('.cover-symbol').textContent = symbol;
  if (index === 0) card.querySelector('.card-cover').id = 'card-flip';
  card.querySelector('.card-number').textContent = 'Card ' + pad(index + 1) + ' / ' + pad(symbols.length);
  card.querySelector('.card-cover').onclick = () => requestCard(index);
  card.querySelector('.card-inner').onclick = event => {
    if (!event.target.closest('.media-slot')) requestCard(index);
  };
  deck.append(card);
  return card;
});

const backs = cards.map(card => card.querySelector('.card-inner'));

function prepareMemory(memory, index) {
  const back = backs[index];
  cards[index].querySelector('.card-cover').setAttribute('aria-label',
    'Open ' + positions[index] + ' card, ' + memory.name);
  cards[index].querySelector('.cover-label').textContent = memory.name;
  back.querySelector('.memory-label').textContent = memory.name;
  captions[index].textContent = memory.caption;
  back.classList.toggle('has-media', Boolean(memory.media));
  if (memory.media) {
    if (mediaSlot.parentNode !== back) back.querySelector('.inner-bar').after(mediaSlot);
    player.hidden = memory.media !== 'video';
    $('#image-open').hidden = memory.media !== 'image';
  } else {
    back.querySelector('.outline').setAttribute('d', memory.outline);
    back.querySelector('.detail').setAttribute('d', memory.detail);
  }
}

function selectCard(index) {
  backs[selected].querySelector('.card-close').removeAttribute('id');
  selected = index;
  mediaSlot.hidden = !backs[index].classList.contains('has-media');
  backs[index].querySelector('.card-close').id = 'card-close';
  scene.dataset.card = index;
}

function render() {
  const data = worlds[world][slide];
  player.hidden = true;
  $('#image-open').hidden = true;
  $('#video-reopen').hidden = true;
  minimize(false);
  data.cards.forEach(prepareMemory);
  if (!player.hidden && video.preload === 'none') video.preload = 'metadata';
  if (!player.hidden && video.currentTime) video.currentTime = 0;
  remaining = cards.map((_, i) => i);
  selectCard(0);
  document.body.dataset.world = world;
  scene.dataset.slide = slide;
  $('#title').innerHTML = data.title[0] + '<br><em>' + data.title[1] + '</em>';
  $('#eyebrow').textContent = pad(slide + 1) + ' / ' + data.label;
  $('#hint').textContent = data.hint;
  $('#subtitle').textContent = data.subtitle;
  $('#chapter').textContent = 'Chapter ' + pad(world + 1);
  $('#count').textContent = pad(slide + 1) + ' / ' + pad(worlds[world].length);
  document.querySelectorAll('.world').forEach((button, index) =>
    button.setAttribute('aria-pressed', index === world));
  tone(330 + world * 80 + slide * 50, .35);
}

// The progress animation is the clock. Pausing it preserves the remaining time.
function syncClock() {
  const hold = paused || document.hidden || shareDialog.open || imageDialog.open || expanded() ||
    !video.paused || playRequested || scrubbing;
  counter.style.animationPlayState = hold ? 'paused' : 'running';
}

function stopClock() {
  counter.classList.remove('running');
}

function startClock() {
  stopClock();
  if (busy) return;
  counter.style.animationDuration = (finished ? timings.ending : timings.dwell) + 'ms';
  syncClock();
  counter.classList.add('running');
}
counter.addEventListener('animationend', event => {
  if (event.target === counter && counter.classList.contains('running')) run(finished ? startExperience : advance);
});

function togglePlayback() {
  paused = !paused;
  $('#autoplay').textContent = paused ? '▶' : 'Ⅱ';
  $('#autoplay').setAttribute('aria-label', paused ? 'Resume slideshow' : 'Pause slideshow');
  syncClock();
}
$('#autoplay').onclick = togglePlayback;
document.addEventListener('visibilitychange', syncClock);

// Each operation commits its final pose before handing control to the next stage.
async function animate(element, frames, duration, easing = 'ease-in-out') {
  if (!element.animate) {
    // Older embedded browsers can still turn the card using a CSS transition.
    const key = 'transform' in frames[0] ? 'transform' : 'opacity';
    const previous = element.style[key];
    element.style[key] = frames[0][key];
    void element.offsetWidth;
    element.style.transition = key + ' ' + duration + 'ms ' + easing;
    element.style[key] = frames[frames.length - 1][key];
    await new Promise(resolve => setTimeout(resolve, duration));
    element.style.transition = '';
    element.style[key] = previous;
    return;
  }
  const animation = element.animate(frames, {
    duration, easing, fill: 'both'
  });
  // An interrupted visual still commits its final pose and releases the deck.
  await new Promise(resolve => { animation.onfinish = animation.oncancel = resolve; });
  animation.cancel();
}

const turn = [
  { transform: 'translateZ(0px) rotateY(0deg) rotateX(0deg)', offset: 0 },
  { transform: 'translateZ(-32px) rotateY(-3deg) rotateX(-3deg)', offset: .08 },
  { transform: 'translateZ(124px) rotateY(-16deg) rotateX(7deg)', offset: .28 },
  { transform: 'translateZ(148px) rotateY(-90deg) rotateX(0deg)', offset: .52 },
  { transform: 'translateZ(80px) rotateY(-185deg) rotateX(-2deg)', offset: .84 },
  { transform: 'translateZ(58px) rotateY(-180deg) rotateX(0deg)', offset: 1 }
];

// Switch faces exactly edge-on. Some WebKit compositors paint the mirrored
// reverse side of a 3D layer even with backface-visibility set to hidden.
async function flip(rotor, opening) {
  const duration = opening ? timings.open : timings.close;
  const frames = opening ? turn : [...turn].reverse().map(frame => ({
    transform: frame.transform, offset: 1 - frame.offset
  }));
  const edge = opening ? 3 : 2;
  const midpoint = frames[edge].offset;
  const before = frames.slice(0, edge + 1).map(({ transform, offset }) =>
    ({ transform, offset: offset / midpoint }));
  const after = frames.slice(edge).map(({ transform, offset }) =>
    ({ transform, offset: (offset - midpoint) / (1 - midpoint) }));
  await animate(rotor, before, duration * midpoint, 'ease-in');
  rotor.classList.toggle('flipped', opening);
  await animate(rotor, after, duration * (1 - midpoint), 'ease-out');
}

// Acknowledge the click even while the previous card finishes closing.
function highlightChoice(card) {
  const face = card.querySelector('.flipped') ? '.card-inner' : '.card-cover';
  card.querySelector(face).animate?.([
    { boxShadow: '0 0 0 1px #fff1c1, 0 0 55px 8px #f4bc68ab' },
    { boxShadow: '0 0 0 2px #e8c486, 0 0 30px 4px #edba7166', offset: .36 },
    { boxShadow: '0 22px 48px #0009, 0 0 26px #e8c48618' }
  ], { duration: 680, easing: 'ease-out' });
}

async function openCard(index) {
  selectCard(index);
  const rotor = cards[selected].querySelector('.card-rotor');
  scene.dataset.stage = 'opening';
  await flip(rotor, true);
  cards[selected].querySelector('.card-cover').inert = true;
  backs[selected].inert = false;
  remaining = remaining.filter(index => index !== selected);
  scene.dataset.stage = 'open';
  captions[selected].hidden = false;
  tone(660, .16);
}

async function closeCard() {
  const rotor = cards[selected].querySelector('.card-rotor');
  if (!rotor.classList.contains('flipped')) return;
  scene.dataset.stage = 'closing';
  captions[selected].hidden = true;
  backs[selected].inert = true;
  video.pause();
  scrubbing = false;
  await flip(rotor, false);
  cards[selected].querySelector('.card-cover').inert = false;
  scene.dataset.stage = 'closed';
}

// Only one sequence owns the deck. A navigation request during a turn waits for
// that turn to finish. Repeated clicks cannot queue up several slide changes.
async function run(action) {
  if (busy) return;
  const hadFocus = deck.contains(document.activeElement);
  busy = true;
  stopClock();
  deck.inert = true;
  try {
    await action();
    if (pendingNavigation) {
      const navigate = pendingNavigation;
      pendingNavigation = null;
      await navigate();
    }
  } finally {
    deck.inert = false;
    navigating = false;
    busy = false;
    if (hadFocus && document.activeElement === document.body && !finished) {
      cards[selected].querySelector(backs[selected].inert ? '.card-cover' : '.card-close').focus({ preventScroll: true });
    }
    startClock();
  }
}

async function advance() {
  await closeCard();
  if (pendingNavigation) return;
  if (remaining.length) await openCard(remaining[0]);
  else await changeSlide(() => step(1));
}

function requestCard(index) {
  if (busy || finished || expanded() || imageDialog.open) return;
  highlightChoice(cards[index]);
  const closing = index === selected && scene.dataset.stage === 'open';
  run(async () => {
    await closeCard();
    if (!closing && !pendingNavigation) await openCard(index);
  });
}

function step(direction) {
  if (finished) {
    finished = false;
    return;
  }
  slide += direction;
  if (slide < 0) {
    world = (world + worlds.length - 1) % worlds.length;
    slide = worlds[world].length - 1;
  } else if (slide === worlds[world].length) {
    if (world === worlds.length - 1) {
      finished = true;
      slide--;
    } else {
      world++;
      slide = 0;
    }
  }
}

async function changeSlide(update) {
  navigating = true;
  await closeCard();
  scene.dataset.stage = 'transition';
  const curtain = $('#scene-curtain');
  await animate(curtain, [{ opacity: 0 }, { opacity: 1 }], timings.curtain);
  curtain.style.opacity = '1';
  if (finished) stopComets();
  update();
  document.body.classList.toggle('finished', finished);
  $('#ending').hidden = !finished;
  if (finished) startComets();
  else render();
  await animate(curtain, [{ opacity: 1 }, { opacity: 0 }], timings.curtain);
  curtain.style.opacity = '';
  scene.dataset.stage = finished ? 'finished' : 'closed';
  if (finished) $('#replay').focus({ preventScroll: true });
}

function navigate(action) {
  if (shareDialog.open || imageDialog.open || expanded() || navigating || scene.dataset.stage === 'intro') return;
  if (busy) pendingNavigation = action;
  else run(action);
}
function move(direction) {
  if (finished && direction > 0) navigate(startExperience);
  else navigate(() => changeSlide(() => step(direction)));
}
function goToWorld(index) {
  navigate(() => changeSlide(() => {
    world = index;
    slide = 0;
    finished = false;
  }));
}
$('#prev').onclick = () => move(-1);
$('#next').onclick = () => move(1);
$('#replay').onclick = () => navigate(startExperience);
$('.brand').onclick = event => { event.preventDefault(); navigate(startExperience); };
document.querySelectorAll('.world').forEach(button => {
  button.onclick = () => goToWorld(Number(button.dataset.world));
});
document.addEventListener('keydown', event => {
  if (shareDialog.open || event.repeat || event.altKey || event.ctrlKey || event.metaKey || imageDialog.open || expanded() ||
      event.target.closest('video, input, dialog, #video-player')) return;
  if (event.key === 'ArrowRight') move(1);
  if (event.key === 'ArrowLeft') move(-1);
  if (event.key === 'Escape' && scene.dataset.stage === 'open') requestCard(selected);
});

// Local previews share the project's published address, never a local file path.
const shareUrl = $('#share-url');
const shareStatus = $('#share-status');
$('#share').onclick = () => {
  const local = location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  shareUrl.value = local ? 'https://maxcioan.github.io/Mychoice/' : location.origin + location.pathname;
  shareStatus.textContent = '';
  $('#share-via').hidden = !navigator.share;
  shareDialog.showModal();
  syncClock();
};
shareDialog.addEventListener('close', syncClock);
shareUrl.onclick = () => shareUrl.select();
$('#copy-link').onclick = async () => {
  try {
    await navigator.clipboard.writeText(shareUrl.value);
    shareStatus.textContent = 'Link copied.';
  } catch {
    shareUrl.select();
    shareStatus.textContent = 'Copy the selected link to share it.';
  }
};
$('#share-via').onclick = async () => {
  try {
    await navigator.share({ title: document.title, url: shareUrl.value });
  } catch (error) {
    if (error.name !== 'AbortError') shareStatus.textContent = 'Use Copy link to share this story.';
  }
};

$('#image-open').onclick = () => {
  imageDialog.showModal();
  syncClock();
};
$('#image-close').onclick = () => imageDialog.close();
imageDialog.addEventListener('close', syncClock);

function timeLabel(seconds) {
  return Math.floor(seconds / 60) + ':' + pad(Math.floor(seconds % 60));
}
function updateTime() {
  const ready = Number.isFinite(video.duration);
  seek.disabled = !ready;
  seek.max = ready ? video.duration : 0;
  if (!scrubbing) seek.value = video.currentTime;
  const time = timeLabel(video.currentTime) + (ready ? ' / ' + timeLabel(video.duration) : '');
  $('#video-time').textContent = time;
  seek.setAttribute('aria-valuetext', time);
}
function syncPlayer() {
  const playing = !video.paused && !video.ended;
  $('#video-toggle').textContent = playing ? 'Ⅱ' : '▶';
  $('#video-toggle').setAttribute('aria-label', playing ? 'Pause video' : video.ended ? 'Replay video' : 'Play video');
  updateTime();
  syncClock();
}
function playbackFailed() {
  // With <source> fallbacks, play() can stay pending after the last source fails.
  // Release the slideshow here, even if the browser never rejects that promise.
  video.pause();
  playRequested = scrubbing = false;
  $('#video-error').hidden = false;
  syncPlayer();
}
async function toggleVideo() {
  if (!video.paused) return video.pause();
  if (!$('#video-error').hidden) video.load();
  playRequested = true;
  syncClock();
  try {
    if (video.ended) video.currentTime = 0;
    await video.play();
    $('#video-error').hidden = true;
  } catch (error) {
    if (error.name !== 'AbortError') playbackFailed();
  } finally {
    playRequested = false;
    syncPlayer();
  }
}
$('#video-toggle').onclick = toggleVideo;
video.onclick = toggleVideo;
video.addEventListener('timeupdate', updateTime);
for (const name of ['loadedmetadata','play','pause','ended','durationchange']) {
  video.addEventListener(name, syncPlayer);
}
video.addEventListener('error', playbackFailed);
video.querySelector('source:last-child').addEventListener('error', playbackFailed);
seek.oninput = () => { video.currentTime = Number(seek.value); updateTime(); };
volume.oninput = () => {
  video.volume = Number(volume.value);
  video.muted = video.volume === 0;
};
for (const slider of [seek, volume]) {
  slider.onpointerdown = event => {
    if (!slider.setPointerCapture || !slider.hasPointerCapture) return;
    slider.setPointerCapture(event.pointerId);
    scrubbing = true;
    syncClock();
  };
  slider.onlostpointercapture = () => { scrubbing = false; syncClock(); };
}
$('#video-mute').onclick = () => {
  if (!video.volume) video.volume = 1;
  video.muted = !video.muted;
};
video.onvolumechange = () => {
  const silent = video.muted || !video.volume;
  $('#video-mute').classList.toggle('muted', silent);
  $('#video-mute').setAttribute('aria-label', silent ? 'Unmute video' : 'Mute video');
  volume.value = silent ? 0 : video.volume;
};

function expanded() {
  return document.fullscreenElement === player || videoDialog.open;
}
function updateExpanded() {
  player.classList.toggle('expanded', expanded());
  $('#video-enlarge').setAttribute('aria-label', expanded() ? 'Exit enlarged video' : 'Enlarge video');
  syncClock();
}
async function exitVideo() {
  if (document.fullscreenElement === player) {
    try {
      await document.exitFullscreen();
    } catch {
      // The system can exit fullscreen first when switching apps or rotating.
      updateExpanded();
    }
  }
  if (videoDialog.open) videoDialog.close();
}
$('#video-enlarge').onclick = async () => {
  if (expanded()) return exitVideo();
  if (document.fullscreenEnabled && player.requestFullscreen) {
    try {
      await player.requestFullscreen();
      return;
    } catch {
      // Embedded previews can deny fullscreen even when the API is present.
    }
  }
  const playing = !video.paused;
  videoDialog.append(player);
  videoDialog.showModal();
  updateExpanded();
  if (playing && video.paused) toggleVideo();
};
document.addEventListener('fullscreenchange', updateExpanded);
videoDialog.addEventListener('close', () => {
  const playing = !video.paused;
  $('.media-slot').prepend(player);
  updateExpanded();
  if (playing && video.paused) toggleVideo();
  if (!player.hidden) $('#video-enlarge').focus({ preventScroll: true });
});
function minimize(value) {
  $('.video-content').hidden = value;
  $('#video-minimize').textContent = value ? '+' : '−';
  $('#video-minimize').setAttribute('aria-label', value ? 'Restore video' : 'Minimize video');
  if (value) video.pause();
}
$('#video-minimize').onclick = async () => {
  await exitVideo();
  minimize(!$('.video-content').hidden);
};
$('#video-close').onclick = async () => {
  video.pause();
  await exitVideo();
  player.hidden = true;
  $('#video-reopen').hidden = false;
  $('#video-reopen').focus({ preventScroll: true });
};
$('#video-reopen').onclick = () => {
  minimize(false);
  player.hidden = false;
  $('#video-reopen').hidden = true;
  $('#video-toggle').focus({ preventScroll: true });
};

// Keep the actual pointer native, including in the dialog and fullscreen layers.
// Movement only adds short, pooled light trails. No full-window canvas runs at idle.
const sparks = Array.from({ length: 10 }, () => {
  const dot = document.createElement('i');
  dot.className = 'trail';
  dot.setAttribute('aria-hidden', 'true');
  document.body.append(dot);
  return dot;
});
let spark = 0, lastSpark = 0;
let audio, ambientTimer, soundOn = true;
function tone(frequency, duration = .12, gain = .045) {
  if (!soundOn || audio?.state !== 'running' || document.hidden || !video.paused) return;
  const note = audio.createOscillator(), envelope = audio.createGain();
  note.frequency.value = frequency;
  envelope.gain.setValueAtTime(gain, audio.currentTime);
  envelope.gain.exponentialRampToValueAtTime(.001, audio.currentTime + duration);
  note.connect(envelope).connect(audio.destination);
  note.start();
  note.stop(audio.currentTime + duration);
}
function disableSound() {
  soundOn = false;
  clearInterval(ambientTimer);
  $('#sound').hidden = true;
}
const AudioEngine = window.AudioContext || window.webkitAudioContext;
if (!AudioEngine) disableSound();
function startSound() {
  if (!soundOn) return;
  if (!audio) {
    try { audio = new AudioEngine(); }
    catch { disableSound(); return; }
  }
  if (audio.state === 'suspended') audio.resume().catch(disableSound);
  if (!ambientTimer) ambientTimer = setInterval(() => {
    const notes = [110,164.81,220,329.63];
    tone(notes[Math.floor(Math.random() * notes.length)], 2.8, .018);
  }, 1900);
}
document.addEventListener('pointerdown', startSound, { passive: true });
document.addEventListener('keydown', startSound);
$('#sound').onclick = () => {
  soundOn = !soundOn;
  $('#sound').textContent = soundOn ? 'Sound on' : 'Sound off';
  $('#sound').setAttribute('aria-pressed', soundOn);
  if (soundOn) startSound();
  else audio?.suspend().catch(disableSound);
};
document.addEventListener('click', event => {
  if (event.target.closest('button, a') && !event.target.closest('#video-player')) tone(520);
});
// Pointer velocity controls the interval between chimes.
let lastPointer=null, lastPointerChime=0;
document.addEventListener('pointermove',event=>{
  const now=performance.now();
  if(!lastPointer){lastPointer={x:event.clientX,y:event.clientY,time:now};return}
  const elapsed=now-lastPointer.time;
  if(elapsed<=0)return;
  const speed=Math.hypot(event.clientX-lastPointer.x,event.clientY-lastPointer.y)/elapsed;
  lastPointer={x:event.clientX,y:event.clientY,time:now};
  if(speed<.08||!audio||audio.state!=='running')return;
  const interval=Math.max(80,Math.min(650,650-speed*500));
  if(now-lastPointerChime<interval)return;
  lastPointerChime=now;
  // Twenty-six positions travel down in pitch, then reflect; vertical position rotates the sequence.
  const columns=52, scaleSize=26;
  const x=Math.max(0,Math.min(.999999,event.clientX/Math.max(1,innerWidth)));
  const y=Math.max(0,Math.min(.999999,event.clientY/Math.max(1,innerHeight)));
  const step=Math.floor(x*columns), reflected=step<scaleSize?step:columns-1-step;
  const rotation=Math.floor(y*scaleSize);
  const note=(reflected+rotation)%scaleSize;
  const frequency=1046.5*Math.pow(2,-note/12);
  tone(frequency,.65,.035);
},{passive:true});
document.addEventListener('pointerleave',()=>{lastPointer=null});

document.addEventListener('pointermove', event => {
  if (event.pointerType === 'touch' || imageDialog.open || expanded() ||
      event.timeStamp - lastSpark < 24) return;
  lastSpark = event.timeStamp;
  const dot = sparks[spark++ % sparks.length];
  dot.style.transform = 'translate3d(' + event.clientX + 'px,' + event.clientY + 'px,0)';
  dot.animate?.([{ opacity: .7 }, { opacity: 0 }], 215);
}, { passive: true });

for (let i = 0; i < 48; i++) {
  const dot = document.createElement('i');
  dot.style.left = Math.random() * 100 + '%';
  dot.style.top = Math.random() * 100 + '%';
  dot.style.setProperty('--size', (1 + Math.random() * 3) + 'px');
  dot.style.setProperty('--delay', (-Math.random() * 15) + 's');
  dot.style.setProperty('--speed', (7 + Math.random() * 14) + 's');
  $('#particles').append(dot);
}
const opening = $('#opening');
const sections = [$('header'), $('main'), $('footer')];

// Reuse soft light sprites rather than building dozens of gradients per frame.
// The canvas only runs for the opening, including when replaying the story.
function playOpening() {
  const canvas = $('#opening-lights');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return new Promise(resolve => {
      const end = setTimeout(resolve, timings.intro);
      $('#skip-intro').onclick = () => { clearTimeout(end); resolve(); };
    });
  }
  const lights = [];
  const sprites = [35, 39, 43, 47].map(hue => {
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 128;
    const brush = sprite.getContext('2d');
    const glow = brush.createRadialGradient(64, 64, 0, 64, 64, 64);
    glow.addColorStop(0, 'hsla(' + hue + ',100%,85%,.9)');
    glow.addColorStop(.2, 'hsla(' + hue + ',100%,60%,.48)');
    glow.addColorStop(1, 'hsla(' + hue + ',100%,55%,0)');
    brush.fillStyle = glow;
    brush.fillRect(0, 0, 128, 128);
    return sprite;
  });
  const resize = () => {
    const ratio = Math.min(1, 850 / Math.max(innerWidth, innerHeight));
    canvas.width = Math.round(innerWidth * ratio);
    canvas.height = Math.round(innerHeight * ratio);
  };
  resize();
  addEventListener('resize', resize);
  return new Promise(resolve => {
    let frame, lastBell = 0;
    const start = performance.now();
    function finish() {
      cancelAnimationFrame(frame);
      removeEventListener('resize', resize);
      $('#skip-intro').onclick = null;
      resolve();
    }
    function draw(now) {
      const elapsed = Math.max(0, now - start);
      const progress = Math.min(1, elapsed / timings.intro);
      const { width, height } = canvas;
      ctx.fillStyle = '#08080a';
      ctx.fillRect(0, 0, width, height);
      while (lights.length < 3 + Math.floor(85 * progress ** 2)) {
        lights.push({
          x: Math.random(), y: Math.random(), phase: Math.random() * Math.PI * 2,
          speed: .3 + Math.random() * .6, size: .014 + Math.random() * (.04 + progress * .18),
          sprite: sprites[lights.length % sprites.length]
        });
      }
      for (const light of lights) {
        const angle = elapsed * .0004 * light.speed + light.phase;
        const x = width * (light.x + Math.sin(angle) * .025);
        const y = height * (light.y + Math.cos(angle) * .035);
        const radius = Math.max(width, height) * light.size * (.65 + progress * 2.7);
        ctx.drawImage(light.sprite, x - radius, y - radius, radius * 2, radius * 2);
      }
      if (progress > .68) {
        ctx.fillStyle = 'rgba(190,145,40,' + (progress - .68) / .32 + ')';
        ctx.fillRect(0, 0, width, height);
      }
      if (elapsed - lastBell > 750 - progress * 550) {
        lastBell = elapsed;
        tone([523,659,784,1046,1318][Math.floor(Math.random() * 5)], 1.3, .035);
      }
      if (progress === 1) finish();
      else frame = requestAnimationFrame(draw);
    }
    $('#skip-intro').onclick = finish;
    frame = requestAnimationFrame(draw);
  });
}

async function startExperience() {
  navigating = true;
  await closeCard();
  if (finished) stopComets();
  world = slide = 0;
  finished = false;
  if (paused) togglePlayback();
  scene.dataset.stage = 'intro';
  document.body.classList.remove('finished');
  $('#ending').hidden = true;
  document.body.classList.add('opening');
  opening.hidden = false;
  sections.forEach(section => { section.inert = true; });
  await playOpening();
  $('#skip-intro').onclick = null;
  render();
  await animate(opening, [{ opacity: 1 }, { opacity: 0 }], 800);
  opening.hidden = true;
  $('#opening-lights').width = 0;
  document.body.classList.remove('opening');
  sections.forEach(section => { section.inert = false; });
  scene.dataset.stage = 'closed';
}

// Falling lights and expanding splashes only run during the ending.
const cometCanvas=document.querySelector('#comet-canvas');
const cometContext=cometCanvas.getContext('2d');
let cometFrame=0,cometLast=0,cometSpawn=0,comets=[],impacts=[];
function sizeComets(){const ratio=Math.min(devicePixelRatio||1,1.5);cometCanvas.width=Math.round(innerWidth*ratio);cometCanvas.height=Math.round(innerHeight*ratio);cometContext.setTransform(ratio,0,0,ratio,0,0)}
function comet(y = -25) {
  return {
    x: Math.random() * innerWidth, y, vx: (Math.random() - .5) * 35,
    vy: 70 + Math.random() * 100 + y * .35, r: 1.4 + Math.random() * 2.2,
    hue: 35 + Math.random() * 12
  };
}
function startComets() {
  if (!cometContext) return;
  sizeComets();
  cometLast = cometSpawn = 0;
  comets = Array.from({ length: 14 }, () => comet(Math.random() * innerHeight * .95));
  impacts = [];
  cometFrame = requestAnimationFrame(drawComets);
}
function stopComets(){cancelAnimationFrame(cometFrame);cometFrame=0;cometContext?.clearRect(0,0,innerWidth,innerHeight)}
function drawComets(now){
  if(!finished){cometFrame=0;return}
  const dt=cometLast?Math.min((now-cometLast)/1000,.04):0;cometLast=now;
  const w=innerWidth,h=innerHeight,ground=h-Math.max(32,h*.08);
  cometContext.clearRect(0,0,w,h);
  cometSpawn+=dt;
  if(cometSpawn>.16&&comets.length<35){cometSpawn=0;comets.push(comet())}
  for(let i=comets.length-1;i>=0;i--){const c=comets[i];c.vy+=220*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;
    if(c.y>=ground){impacts.push({x:c.x,age:0,duration:1.5+Math.random()*.7});if(impacts.length>50)impacts.shift();comets.splice(i,1);continue}
    const tail=Math.min(105,20+c.vy*.14);const glow=cometContext.createLinearGradient(c.x,c.y,c.x-c.vx*.12,c.y-tail);glow.addColorStop(0,`hsla(${c.hue},100%,90%,.95)`);glow.addColorStop(.2,`hsla(${c.hue},100%,65%,.5)`);glow.addColorStop(1,'transparent');cometContext.strokeStyle=glow;cometContext.lineWidth=c.r*2;cometContext.lineCap='round';cometContext.beginPath();cometContext.moveTo(c.x,c.y);cometContext.lineTo(c.x-c.vx*.12,c.y-tail);cometContext.stroke();cometContext.fillStyle='#fff4d4';cometContext.shadowColor='#ffc775';cometContext.shadowBlur=12;cometContext.beginPath();cometContext.arc(c.x,c.y,c.r,0,Math.PI*2);cometContext.fill();cometContext.shadowBlur=0;
  }
  for(let i=impacts.length-1;i>=0;i--){
    const d=impacts[i];d.age+=dt;const progress=d.age/d.duration;
    if(progress>=1){impacts.splice(i,1);continue}
    const opacity=(1-progress)*.7;
    for(let ring=0;ring<2;ring++){
      const phase=Math.max(0,progress-ring*.12);
      cometContext.strokeStyle=`rgba(240,192,122,${opacity*(ring? .45:1)})`;
      cometContext.lineWidth=1.5*(1-progress)+.4;
      cometContext.beginPath();cometContext.ellipse(d.x,ground,4+phase*65,2+phase*14,0,0,Math.PI*2);cometContext.stroke();
    }
    for(let spark=0;spark<5;spark++){
      const direction=(spark-2)*.5;
      const x=d.x+direction*progress*55,y=ground-Math.sin(progress*Math.PI)* (12+spark%3*8);
      cometContext.fillStyle=`rgba(255,220,155,${opacity})`;cometContext.beginPath();cometContext.arc(x,y,1.5*(1-progress)+.3,0,Math.PI*2);cometContext.fill();
    }
  }
  cometFrame = requestAnimationFrame(drawComets);
}
addEventListener('resize', () => { if (finished) { stopComets(); startComets(); } });


if (typeof worlds === 'undefined') showLoadError();
else if ($('#load-error').hidden) run(startExperience);
