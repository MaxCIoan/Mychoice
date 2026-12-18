const $ = selector => document.querySelector(selector);
const scene = $('#scene');
const deck = $('.card-stack');
const mediaSlot = $('.media-slot');
const captions = [...document.querySelectorAll('.card-subtitle')];
const panel = $('.title-wrap');
const symbols = ['☾', '', '✦'];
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
const timings = { intro: 6500, lead: 4800, dwell: 6000, story: 16000, open: 2050, close: 1250, curtain: 400, recap: 10000, ending: 12000 };
const positions = ['left', 'center', 'right'];

let slide = 0, selected = 0;
let remaining = [], view = 'deck', paused = false;
let busy = false, navigating = false, pendingNavigation = null;
let scrubbing = false, playRequested = false;
const cards = symbols.map((symbol, index) => {
  const card = $('#card-template').content.firstElementChild.cloneNode(true);
  card.dataset.card = index;
  card.dataset.position = positions[index];
  card.querySelector('.corner').textContent = pad(index + 1);
  card.querySelector('.cover-symbol').textContent = symbol;
  if (positions[index] === 'center') card.querySelector('.card-cover').id = 'card-flip';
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
  const award = back.querySelector('.memory-award');
  award.hidden = !memory.award;
  award.querySelector('strong').textContent = memory.award || '';
  const story = back.querySelector('.memory-story');
  story.hidden = !memory.story;
  story.textContent = memory.story || '';
  back.classList.toggle('has-story', Boolean(memory.story));
  captions[index].textContent = memory.caption?.trim() || '';
  back.classList.toggle('has-media', Boolean(memory.media));
  if (memory.outline) {
    back.querySelector('.outline').setAttribute('d', memory.outline);
    back.querySelector('.detail').setAttribute('d', memory.detail);
  }
}

// One media player belongs to the active card only. Other cards stay unloaded.
function showMedia(memory) {
  mediaSlot.hidden = !memory.media;
  player.hidden = memory.media !== 'video';
  $('#image-open').hidden = memory.media !== 'image';
  $('#video-still').hidden = !memory.still;
  $('#video-reopen').hidden = true;
  if (!memory.media) return;
  backs[selected].querySelector('.inner-bar').after(mediaSlot);
  const image = memory.media === 'image' ? memory : memory.still;
  if (image) {
    const preview = memory.still ? $('#video-still img') : $('#image-open img');
    const full = $('#image-dialog img');
    const updateSize = (width, height) => {
      full.width = width;
      full.height = height;
      imageDialog.style.setProperty('--image-width', (80 * width / height) + 'svh');
    };
    if (image.width && image.height) updateSize(image.width, image.height);
    preview.onload = () => updateSize(preview.naturalWidth, preview.naturalHeight);
    // A missing or unreadable Orbit photo leaves the matching illustration in place.
    preview.onerror = memory.outline ? () => {
      if (slides[slide].cards[selected] !== memory) return;
      mediaSlot.hidden = true;
      backs[selected].classList.remove('has-media');
      sizeFocus();
    } : null;
    full.alt = image.alt;
    preview.alt = memory.still ? '' : image.alt;
    preview.src = full.src = image.src;
  }
  if (memory.media === 'image') return;
  minimize(false);
  $('#video-error').hidden = true;
  $('#video-error a').href = memory.sources.filter(src => src.endsWith('.mp4')).pop();
  $('.video-bar span').textContent = memory.name;
  $('#video-reopen').textContent = '▶ ' + memory.name;
  $('#video-reopen').setAttribute('aria-label', 'Reopen ' + memory.name + ' video');
  videoDialog.setAttribute('aria-label', 'Enlarged ' + memory.name + ' video');
  video.setAttribute('aria-label', memory.name);
  $('#video-mute').hidden = volume.hidden = Boolean(memory.silent);
  $('#video-silent').hidden = !memory.silent;
  video.muted = true;
  syncVolume();
  video.preload = 'metadata';
  // VS Code can decode H.264 with MP3 but reports no AAC support. Check the
  // actual track combination instead of guessing from the browser name.
  const sources = [...memory.sources];
  const mp3Type = 'video/mp4; codecs="avc1.4D4020, mp3"';
  if (memory.mp3Audio && !video.canPlayType('video/mp4; codecs="avc1.4D4020, mp4a.40.2"') &&
      video.canPlayType(mp3Type)) {
    sources.unshift(memory.mp3Audio);
  }
  video.replaceChildren(...sources.map(src => {
    const source = document.createElement('source');
    const webm = src.endsWith('.webm');
    source.type = webm ? 'video/webm; codecs="vp8, vorbis"' : src === memory.mp3Audio ? mp3Type : 'video/mp4';
    source.src = webm ? src + '?v=10' : src;
    return source;
  }));
  const last = video.lastElementChild;
  last.onerror = () => { if (last.parentNode === video) playbackFailed(); };
  video.load();
  syncPlayer();
}

function selectCard(index) {
  backs[selected].querySelector('.card-close').removeAttribute('id');
  selected = index;
  backs[index].querySelector('.card-close').id = 'card-close';
  scene.dataset.card = index;
}

// The overview and the open card use the same space beside the deck.
function showPanel(details) {
  $('.achievement').hidden = !slides[slide].achievement || Boolean(details);
  scene.classList.toggle('show-projects', Boolean(details?.intro));
  panel.hidden = !details;
  if (!details) return;
  panel.dataset.icon = details.icon;
  $('#chapter').textContent = slides[slide].name;
  $('#title').textContent = details.title;
  $('#panel-intro').hidden = !details.intro;
  $('#panel-intro').textContent = details.intro || '';
  $('#subtitle').hidden = !details.note;
  $('#subtitle').textContent = details.note || '';
  $('#panel-rows').replaceChildren(...details.rows.map(([label, value]) => {
    const row = document.createElement('div');
    const term = document.createElement('dt');
    const description = document.createElement('dd');
    const heading = details.intro ? document.createElement('strong') : term;
    heading.textContent = label;
    if (heading !== term) term.append(heading);
    description.textContent = value ?? '';
    row.append(term, description);
    return row;
  }));
}

function render() {
  const data = slides[slide];
  data.cards.forEach(prepareMemory);
  remaining = cards.map((_, i) => i);
  selectCard(0);
  document.body.dataset.world = slide;
  scene.dataset.slide = slide;
  scene.classList.toggle('show-lead', Boolean(data.achievement));
  if (data.achievement) $('.project-intro p').textContent = data.cards[1].caption;
  showPanel(data.panel);
  $('#eyebrow').textContent = pad(slide + 1) + ' / ' + data.label;
  $('#hint').textContent = data.hint;
  $('#count').textContent = pad(slide + 1) + ' / ' + pad(slides.length);
  document.querySelectorAll('.world').forEach((button, index) =>
    button.setAttribute('aria-pressed', index === slide));
  tone(330 + slide * 80, .35);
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
  const stage = scene.dataset.stage;
  let duration = timings.dwell;
  if (view === 'finished') duration = timings.ending;
  else if (view === 'recap') duration = timings.recap;
  else if (stage === 'lead') duration = timings.lead;
  else if (stage === 'open') {
    const memory = slides[slide].cards[selected];
    duration = memory.duration ?? (memory.story ? timings.story : timings.dwell);
  }
  counter.style.animationDuration = duration + 'ms';
  syncClock();
  counter.classList.add('running');
}
counter.addEventListener('animationend', event => {
  if (event.target === counter && counter.classList.contains('running')) move(1);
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
  { transform: 'translateZ(28px) rotateY(-185deg) rotateX(-2deg)', offset: .84 },
  { transform: 'translateZ(0px) rotateY(-180deg) rotateX(0deg)', offset: 1 }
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
  // The reverse face is much wider. Keep it inside the stage while it turns
  // through the closest point of the perspective projection.
  const largeEdge = opening ? after[0] : before[before.length - 1];
  largeEdge.transform = 'translateZ(44px) rotateY(-90deg) rotateX(0deg) scale(.44)';
  await animate(rotor, before, duration * midpoint, 'ease-in');
  rotor.classList.toggle('flipped', opening);
  // Change panels while the card is edge-on so the longer lab list can
  // claim space on small screens before the reverse face comes into view.
  const data = slides[slide];
  showPanel(opening ? data.cards[selected].panel : data.panel);
  if (opening && scene.classList.contains('show-projects')) sizeFocus();
  if (!opening) rotor.parentElement.classList.remove('centered');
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

// Use the original slot as the return point, even when the phone rotates.
function sizeFocus() {
  const card = cards[selected];
  if (!card.classList.contains('focused')) return;
  const art = $('#art');
  const media = backs[selected].classList.contains('has-media');
  const maxWidth = art.clientWidth * .95;
  const maxHeight = art.clientHeight - (art.clientHeight < 360 ? 32 : 50);
  const height = Math.min(maxHeight, media ? 660 : 620);
  const story = backs[selected].classList.contains('has-story');
  const width = Math.min(maxWidth, media ? 840 : story ? 490 : Math.max(220, height * (height < 350 ? 1 : .79)));
  card.style.setProperty('--focus-width', width + 'px');
  card.style.setProperty('--focus-height', height + 'px');
  card.style.setProperty('--focus-x', (deck.clientWidth - card.offsetWidth) / 2 - card.offsetLeft + 'px');
  card.style.setProperty('--focus-y', (deck.clientHeight - card.offsetHeight) / 2 - card.offsetTop + 'px');
}
window.addEventListener('resize', sizeFocus);

async function openCard(index) {
  scene.classList.remove('show-lead');
  selectCard(index);
  const memory = slides[slide].cards[index];
  backs[index].classList.toggle('has-media', Boolean(memory.media));
  showMedia(memory);
  const rotor = cards[selected].querySelector('.card-rotor');
  scene.dataset.stage = 'opening';
  scene.classList.add('focusing');
  cards[selected].classList.add('focused');
  sizeFocus();
  cards[selected].classList.add('centered');
  await flip(rotor, true);
  cards[selected].querySelector('.card-cover').inert = true;
  backs[selected].inert = false;
  remaining = remaining.filter(index => index !== selected);
  scene.dataset.stage = 'open';
  captions[selected].hidden = !captions[selected].textContent;
  if (memory.media === 'video' && !pendingNavigation) playVideo();
  else tone(660, .16);
}

async function closeCard() {
  const rotor = cards[selected].querySelector('.card-rotor');
  if (!rotor.classList.contains('flipped')) return;
  scene.dataset.stage = 'closing';
  captions[selected].hidden = true;
  backs[selected].inert = true;
  stopVideo();
  await flip(rotor, false);
  cards[selected].classList.remove('focused');
  scene.classList.remove('focusing');
  mediaSlot.hidden = true;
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
    if (hadFocus && document.activeElement === document.body && view === 'deck') {
      cards[selected].querySelector(backs[selected].inert ? '.card-cover' : '.card-close').focus({ preventScroll: true });
    }
    startClock();
  }
}

async function advance() {
  if (scene.dataset.stage === 'lead') {
    await animate($('.project-intro'), [{ opacity: 1 }, { opacity: 0 }], 300);
    scene.classList.remove('show-lead');
    scene.dataset.stage = 'closed';
    return;
  }
  await closeCard();
  if (pendingNavigation) return;
  if (remaining.length) await openCard(remaining[0]);
  else await changeSlide(() => step(1));
}

function requestCard(index) {
  if (busy || view !== 'deck' || expanded() || imageDialog.open) return;
  highlightChoice(cards[index]);
  const closing = index === selected && scene.dataset.stage === 'open';
  run(async () => {
    await closeCard();
    if (!closing && !pendingNavigation) await openCard(index);
  });
}

function step(direction) {
  // The recap and thank-you screen follow Orbit without adding card decks.
  if (view === 'finished') view = 'recap';
  else if (view === 'recap') view = direction > 0 ? 'finished' : 'deck';
  else if (slide + direction === slides.length) view = 'recap';
  else slide = (slide + direction + slides.length) % slides.length;
}

function displayView() {
  document.body.classList.toggle('recapping', view === 'recap');
  document.body.classList.toggle('finished', view === 'finished');
  $('#recap').hidden = view !== 'recap';
  $('#ending').hidden = view !== 'finished';
  if (view === 'recap') {
    $('#count').textContent = 'Recap';
    document.querySelectorAll('.world').forEach(button => button.setAttribute('aria-pressed', false));
  }
}

async function changeSlide(update) {
  navigating = true;
  await closeCard();
  scene.dataset.stage = 'transition';
  const curtain = $('#scene-curtain');
  await animate(curtain, [{ opacity: 0 }, { opacity: 1 }], timings.curtain);
  curtain.style.opacity = '1';
  if (view === 'finished') stopComets();
  update();
  displayView();
  if (view === 'finished') startComets();
  if (view === 'deck') render();
  await animate(curtain, [{ opacity: 1 }, { opacity: 0 }], timings.curtain);
  curtain.style.opacity = '';
  scene.dataset.stage = view === 'deck' ? initialStage() : view;
  if (view === 'finished') $('#replay').focus({ preventScroll: true });
}

function navigate(action) {
  if (shareDialog.open || imageDialog.open || expanded() || navigating || scene.dataset.stage === 'intro') return;
  if (busy) pendingNavigation = action;
  else run(action);
}
function move(direction) {
  if (direction > 0 && view === 'finished') navigate(startExperience);
  else if (direction > 0 && view === 'deck') navigate(advance);
  else navigate(() => changeSlide(() => step(direction)));
}
function goToSlide(index) {
  navigate(() => changeSlide(() => {
    slide = index;
    view = 'deck';
  }));
}
$('#prev').onclick = () => move(-1);
$('#next').onclick = () => move(1);
$('#replay').onclick = () => navigate(startExperience);
$('.brand').onclick = event => { event.preventDefault(); navigate(startExperience); };
document.querySelectorAll('.world').forEach(button => {
  button.onclick = () => goToSlide(Number(button.dataset.world));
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

let resumeAfterImage = false;
function openImage() {
  resumeAfterImage = !video.paused && !video.ended;
  if (resumeAfterImage) video.pause();
  imageDialog.showModal();
  syncClock();
}
$('#image-open').onclick = openImage;
$('#video-still').onclick = openImage;
$('#image-close').onclick = () => imageDialog.close();
imageDialog.addEventListener('close', () => {
  if (resumeAfterImage) playVideo();
  resumeAfterImage = false;
  syncClock();
});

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
let playAttempt = 0;
function useBrowserControls(enabled) {
  video.controls = enabled;
  $('.video-controls').hidden = enabled;
  $('#video-native').textContent = enabled ? 'Card controls' : 'Browser controls';
}
$('#video-native').onclick = () => useBrowserControls(!video.controls);
function stopVideo() {
  playAttempt++;
  scrubbing = playRequested = false;
  video.pause();
  if (video.childElementCount) {
    video.replaceChildren();
    video.preload = 'none';
    video.load();
  }
}
function playbackFailed() {
  // With <source> fallbacks, play() can stay pending after the last source fails.
  // Release the slideshow here, even if the browser never rejects that promise.
  playAttempt++;
  video.pause();
  playRequested = scrubbing = false;
  $('#video-error').hidden = false;
  syncPlayer();
}
async function playVideo() {
  const attempt = ++playAttempt;
  if (!$('#video-error').hidden) {
    $('#video-error').hidden = true;
    video.load();
  }
  playRequested = true;
  syncClock();
  try {
    if (video.ended) video.currentTime = 0;
    await video.play();
    if (attempt === playAttempt) $('#video-error').hidden = true;
  } catch (error) {
    if (attempt !== playAttempt) return;
    if (error.name === 'NotAllowedError') useBrowserControls(true);
    else if (error.name !== 'AbortError') retryVideoFormat();
  } finally {
    if (attempt === playAttempt) {
      playRequested = false;
      syncPlayer();
    }
  }
}
function toggleVideo() {
  if (video.paused) playVideo();
  else video.pause();
}
$('#video-toggle').onclick = toggleVideo;
video.onclick = () => { if (!video.controls) toggleVideo(); };
video.addEventListener('timeupdate', updateTime);
for (const name of ['loadedmetadata','play','pause','ended','durationchange']) {
  video.addEventListener(name, syncPlayer);
}
// The browser tries the next <source> for a missing file, but may stop after
// choosing a file whose first frames it cannot decode. Continue inline.
function retryVideoFormat() {
  const failed = [...video.children].find(source => source.src === video.currentSrc);
  if (!failed?.nextElementSibling) return playbackFailed();
  const resume = scene.dataset.stage === 'open' && !player.hidden && !$('.video-content').hidden;
  while (video.firstElementChild !== failed) video.firstElementChild.remove();
  failed.remove();
  playAttempt++;
  playRequested = false;
  video.load();
  if (resume) playVideo();
}
video.addEventListener('error', () => {
  if (video.error && video.childElementCount) retryVideoFormat();
});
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
function syncVolume() {
  const silent = video.muted || !video.volume;
  $('#video-mute').classList.toggle('muted', silent);
  $('#video-mute').setAttribute('aria-label', silent ? 'Unmute video' : 'Mute video');
  volume.value = silent ? 0 : video.volume;
}
video.onvolumechange = syncVolume;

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
const soundButton = $('#sound');
const AudioEngine = window.AudioContext || window.webkitAudioContext;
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
  soundButton.hidden = true;
}
function syncSound() {
  const active = soundOn && audio?.state === 'running';
  soundButton.setAttribute('aria-pressed', active);
  soundButton.textContent = active ? 'Sound on' : soundOn ? 'Enable sound' : 'Sound off';
  if (!active) {
    clearInterval(ambientTimer);
    ambientTimer = null;
  } else if (!ambientTimer) {
    tone(523, 1.3, .035);
    const notes = [110,164.81,220,329.63];
    ambientTimer = setInterval(() => {
      tone(notes[Math.floor(Math.random() * notes.length)], 2.8, .018);
    }, 1900);
  }
}
function startSound() {
  if (!soundOn || document.hidden) return;
  if (!audio) {
    if (!AudioEngine) return disableSound();
    try { audio = new AudioEngine(); }
    catch { disableSound(); return; }
    audio.onstatechange = syncSound;
  }
  // Autoplay may be suspended until a gesture. Never hold up the opening for it.
  if (audio.state !== 'running') audio.resume().catch(syncSound);
  syncSound();
}
function unlockSound(event) {
  if (event.target !== soundButton && audio?.state !== 'running') startSound();
}
document.addEventListener('click', unlockSound);
document.addEventListener('keydown', unlockSound);
document.addEventListener('visibilitychange', unlockSound);
soundButton.onclick = () => {
  soundOn = soundButton.getAttribute('aria-pressed') !== 'true';
  if (soundOn) startSound();
  else {
    syncSound();
    audio.suspend().catch(syncSound);
  }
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

function initialStage() {
  return scene.classList.contains('show-lead') ? 'lead' : 'closed';
}

async function startExperience() {
  navigating = true;
  await closeCard();
  if (view === 'finished') stopComets();
  slide = 0;
  view = 'deck';
  if (paused) togglePlayback();
  scene.dataset.stage = 'intro';
  displayView();
  document.body.classList.add('opening');
  opening.hidden = false;
  sections.forEach(section => { section.inert = true; });
  opening.append(soundButton);
  startSound();
  await playOpening();
  $('#skip-intro').onclick = null;
  render();
  await animate(opening, [{ opacity: 1 }, { opacity: 0 }], 800);
  opening.hidden = true;
  $('#opening-lights').width = 0;
  document.body.classList.remove('opening');
  sections.forEach(section => { section.inert = false; });
  $('header').append(soundButton);
  scene.dataset.stage = initialStage();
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
  if(view !== 'finished'){cometFrame=0;return}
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
addEventListener('resize', () => { if (view === 'finished') { stopComets(); startComets(); } });


if (typeof slides === 'undefined' || typeof highlights === 'undefined') showLoadError();
else if ($('#load-error').hidden) {
  for (const stat of document.querySelectorAll('[data-stat]')) stat.textContent = highlights[stat.dataset.stat];
  run(startExperience);
}
