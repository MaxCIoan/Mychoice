import assert from 'node:assert/strict';
import { once } from 'node:events';
import { chromium, firefox, webkit } from 'playwright';

process.env.PORT = '0';
process.env.HOST = '127.0.0.1';
const { server } = await import('../server.mjs');
if (!server.listening) await once(server, 'listening');
const origin = 'http://127.0.0.1:' + server.address().port;
const engines = { chromium, firefox, webkit, chrome: chromium, msedge: chromium };
const requested = process.argv.slice(2);
const targets = requested.length ? requested : ['chromium', 'firefox', 'webkit'];

async function start(browser, errors, reducedMotion) {
  const page = await browser.newPage({ reducedMotion, viewport: { width: 1280, height: 800 } });
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
  page.setDefaultTimeout(7500);
  await page.goto(origin, { waitUntil: 'domcontentloaded' });
  return page;
}

async function checkMedia(browser, errors) {
  const page = await start(browser, errors, 'reduce');
  const [originSlide, echo] = await page.evaluate(() => slides);
  // The deck floats continuously. Hit the visible control at its current position.
  const click = async selector => {
    const target = page.locator(selector);
    await target.waitFor();
    const rect = await target.boundingBox();
    await page.mouse.click(rect.x + rect.width / 2, rect.y + rect.height / 2);
    if (selector === '#card-flip') await page.locator('[data-stage=open]').waitFor();
    if (selector === '#card-close') await page.locator('[data-stage=closed]').waitFor();
  };
  const clock = () => page.locator('#timer').evaluate(e => e.getAnimations()[0]?.playState);
  const video = page.locator('#card-video');
  await page.locator('#skip-intro').click();
  await page.locator('[data-stage=lead]').waitFor();
  assert.equal(await page.locator('.achievement').isVisible(), false);
  assert.equal(await page.locator('.project-intro p').textContent(), originSlide.cards[1].caption);
  await click('#next');
  await page.locator('[data-stage=closed]').waitFor();
  const record = page.locator('.achievement');
  assert.equal(await record.isVisible(), true);
  assert.equal(await page.locator('.title-wrap').isVisible(), false);
  assert.equal(await record.locator('h1').textContent(), 'FlyGuessr — recorded 24-hour requests');
  assert.equal(await record.locator('strong').textContent(), '2,152');
  assert.deepEqual(await record.locator('dt').allTextContents(),
    ['🇧🇪 Belgium', '🇩🇪 Germany', '🇧🇷 Brazil', '🇺🇸 United States']);
  assert.deepEqual(await record.locator('dd').allTextContents(), ['~1,500', '243', '208', '105']);
  assert.equal(await record.locator('p').textContent(),
    'Selected countries. Requests do not necessarily represent unique players.');
  assert.equal(await page.locator('.card-stack').evaluate(el => getComputedStyle(el).animationName), 'float-deck');
  assert.equal(await page.locator('.card-cover:visible').count(), 3);
  assert.equal(await page.locator('.card-inner:visible').count(), 0);
  await click('#card-flip');
  assert.equal(await record.isVisible(), false);
  assert.equal(await page.locator('#title').textContent(), 'Flag Hunter');
  assert.equal(await page.locator('.flag-mark').isVisible(), true);
  assert.equal(await page.locator('.unity-mark').isVisible(), false);
  assert.equal(await page.locator('.card-cover:visible').count(), 2);
  assert.equal(await page.locator('.card-inner:visible').count(), 1);
  assert.equal(await video.evaluate(v => v.muted), true);
  await page.waitForFunction(() => {
    const video = document.querySelector('video');
    return video.readyState >= 2 && video.videoWidth > 0 && Number.isFinite(video.duration) && video.currentTime > .1;
  });
  console.log('  Decoded', await video.evaluate(v => v.currentSrc.split('/').pop()));
  assert.equal(await clock(), 'paused');
  await click('#video-native');
  assert.equal(await video.evaluate(v => v.controls), true);
  assert.equal(await page.locator('.video-controls').isVisible(), false);
  await click('#video-native');
  assert.equal(await video.evaluate(v => v.controls), false);
  assert.equal(await page.locator('.video-controls').isVisible(), true);
  await click('#video-toggle');
  assert.equal(await video.evaluate(v => v.paused), true);
  await page.waitForFunction(() => document.querySelector('#timer').getAnimations()[0]?.playState === 'running');
  await click('#autoplay');
  await click('#video-seek');
  await page.waitForFunction(() => document.querySelector('video').currentTime > 8);
  await click('#video-mute');
  assert.equal(await video.evaluate(v => v.muted), false);
  await click('#video-mute');
  await click('#video-enlarge');
  await page.locator('#video-player.expanded').waitFor();
  await click('#video-volume');
  assert.ok(await video.evaluate(v => v.volume > .2 && v.volume < .8));
  await click('#video-enlarge');
  await page.locator('#video-player.expanded').waitFor({ state: 'detached' });
  await click('#video-minimize');
  assert.equal(await video.isVisible(), false);
  await click('#video-minimize');
  await click('#video-close');
  await click('#video-reopen');
  assert.equal(await video.isVisible(), true);
  await click('#video-toggle');
  await page.waitForFunction(() => !document.querySelector('video').paused);
  await click('#card-close');
  assert.equal(await record.isVisible(), true);
  assert.equal(await page.locator('.title-wrap').isVisible(), false);
  assert.equal(await video.evaluate(v => v.paused), true);
  assert.equal(await page.locator('.card-subtitle:visible').count(), 0);

  await click('#next');
  await page.locator('[data-stage=open] [data-position=left].focused').waitFor();
  assert.equal(await page.locator('#title').textContent(), 'Flight map');
  assert.equal(await page.locator('.flight-mark').isVisible(), true);
  const image = page.locator('#image-open img');
  await image.evaluate(img => img.decode());
  assert.match(await image.getAttribute('src'), /Screenshot 2026-12-16 171823/);
  await click('#image-open');
  assert.equal(await page.locator('#image-dialog img').getAttribute('src'), await image.getAttribute('src'));
  await click('#image-close');
  await click('#next');
  await page.locator('[data-stage=open] [data-position=right].focused').waitFor();
  await page.waitForFunction(() => {
    const video = document.querySelector('video');
    return video.videoWidth > 0 && video.currentTime > .1;
  });
  assert.match(await video.evaluate(v => decodeURI(v.currentSrc)), /Video Project 18\.mp4|project-18\.(mp4|webm)/);
  assert.equal(await page.locator('#video-silent').isVisible(), true);
  await click('#next');
  await page.locator('[data-slide="1"][data-stage=closed]').waitFor();
  assert.equal(await record.isVisible(), false);
  assert.equal(await page.locator('.title-wrap').isVisible(), true);
  assert.equal(await page.locator('#chapter').textContent(), 'Echo');
  assert.equal(await page.locator('#title').textContent(), echo.panel.title);
  assert.deepEqual(await page.locator('#panel-rows dd').allTextContents(), echo.panel.rows.map(row => row[1]));
  assert.equal(await page.locator('#count').textContent(), '02 / 03');
  await click('#next');
  await page.locator('[data-stage=open] [data-position=left].focused').waitFor();
  assert.equal(await page.locator('.flipped .memory-label').textContent(), echo.cards[0].name);
  assert.equal(await page.locator('#title').textContent(), 'Unity');
  assert.equal(await page.locator('.unity-mark').isVisible(), true);
  assert.equal(await page.locator('.achievement').isVisible(), false);
  assert.deepEqual(await page.locator('#panel-rows dd').allTextContents(),
    ['C++', 'Ready-made assets', 'First person', 'Playable build']);
  const storyCaption = echo.cards[0].caption?.trim();
  assert.deepEqual(await page.locator('.card-subtitle:visible').allTextContents(), storyCaption ? [storyCaption] : []);
  const story = page.locator('.memory-story:visible');
  assert.equal(await story.textContent(), echo.cards[0].story);
  assert.equal(await page.locator('#timer').evaluate(el => getComputedStyle(el).animationDuration), '16s');
  for (const [width, height] of [[568,320], [320,568], [390,844], [841,661], [1280,800]]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await page.waitForFunction(() => {
      const card = document.querySelector('.flipped .card-inner');
      const panel = document.querySelector('.title-wrap').getBoundingClientRect();
      const caption = document.querySelector('.card-subtitle:not([hidden])')?.getBoundingClientRect();
      const face = card.getBoundingClientRect();
      return panel.height > 0 && panel.bottom <= (caption || document.querySelector('footer').getBoundingClientRect()).top &&
        (panel.right <= face.left || panel.top >= face.bottom) &&
        card.scrollHeight <= card.clientHeight + 1 && card.scrollWidth <= card.clientWidth + 1;
    });
  }
  for (const [position, number] of [['center',15], ['right',16]]) {
    await click('#next');
    await page.locator('[data-stage=open] [data-position=' + position + '].focused').waitFor();
    assert.equal(await page.locator('#title').textContent(), echo.cards[position === 'center' ? 1 : 2].panel.title);
    assert.equal(await page.locator('.play-mark').isVisible(), true);
    assert.equal(await page.locator('.unity-mark').isVisible(), false);
    assert.equal(await page.locator('#count').textContent(), '02 / 03');
    await page.waitForFunction(() => {
      const v = document.querySelector('video');
      return !v.paused && v.videoWidth > 0 && v.currentTime > .1;
    });
    const source = await video.evaluate(v => decodeURI(v.currentSrc).split('/').pop());
    console.log('  Decoded', source);
    assert.match(source, new RegExp('^project-' + number + '(-mp3)?[.](mp4|webm)'));
    assert.equal(await page.locator('#video-silent').isVisible(), false);
    assert.equal(await page.locator('#video-still').isVisible(), number === 15);
    if (number === 15) {
      await click('#autoplay');
      await click('#video-still');
      const still = page.locator('#image-dialog img');
      await still.evaluate(img => img.decode());
      assert.equal(await still.getAttribute('src'), 'assets/project-15-still.jpg');
      assert.equal(await clock(), 'paused');
      assert.equal(await video.evaluate(v => v.paused), true);
      assert.match(await page.locator('#image-close').evaluate(e => getComputedStyle(e).cursor), /cursor\.svg/);
      await page.keyboard.press('ArrowRight');
      await click('#image-close');
      await page.waitForFunction(() => !document.querySelector('video').paused);
      assert.equal(await page.locator('#scene').getAttribute('data-card'), '1');
      await click('#video-toggle');
      await page.waitForFunction(() => document.querySelector('#timer').getAnimations()[0]?.playState === 'running');
      await click('#autoplay');
      await click('#video-still');
      await click('#image-close');
      assert.equal(await video.evaluate(v => v.paused), true);
    }
  }
  await click('#next');
  await page.locator('[data-slide="2"][data-stage=closed]').waitFor();
  assert.equal(await page.locator('#chapter').textContent(), 'Orbit');
  assert.equal(await page.locator('.graduation-mark').isVisible(), true);
  assert.equal(await page.locator('#title').textContent(), 'BeCode');
  assert.deepEqual(await page.locator('#panel-rows dd').allTextContents(),
    ['The bootcamp', 'Lab work', 'Certification']);
  assert.equal(await page.locator('#count').textContent(), '03 / 03');
  await page.setViewportSize({ width: 390, height: 844 });
  const photos = await page.evaluate(() => orbitImages);
  for (const [position, id, label, title] of [
    ['left', 0, 'The bootcamp', 'Bootcamp'],
    ['center', 1, 'Lab work', 'Lab work'],
    ['right', 2, 'Certification', 'Certified']
  ]) {
    await click('[data-position=' + position + '] .card-cover');
    await page.locator('[data-stage=open][data-card="' + id + '"]').waitFor();
    assert.equal(await page.locator('.card-subtitle:visible').count(), 1);
    assert.equal(await page.locator('#image-open').isVisible(), Boolean(photos[id]));
    assert.equal(await page.locator('.flipped .memory-art').isVisible(), !photos[id]);
    if (photos[id]) {
      await image.evaluate(img => img.decode());
      assert.equal(await image.getAttribute('src'), photos[id]);
      await click('#image-open');
      assert.equal(await page.locator('#image-dialog img').getAttribute('src'), photos[id]);
      await click('#image-close');
    }
    assert.equal(await page.locator('.flipped .memory-label').textContent(), label);
    assert.equal(await page.locator('#title').textContent(), title);
    if (id === 0) {
      assert.deepEqual(await page.locator('#panel-rows dd').allTextContents(),
        ['February 2026', 'August 2026', '6 months', 'Hybrid']);
      assert.match(await page.locator('.card-subtitle:visible').textContent(), /information technology and cybersecurity/);
    }
    if (id === 1) {
      assert.equal(await page.locator('#panel-intro').innerText(),
        'Your technical projects became increasingly sophisticated throughout the year.');
      assert.deepEqual(await page.locator('#panel-rows dt strong').allTextContents(), [
        'Python Port Scanner', 'Packet Tracer', 'Active Directory Lab',
        'HIDS Project', 'NIST · CIS · CIA', 'Incident Investigations'
      ]);
      assert.deepEqual(await page.locator('#panel-rows dd').allTextContents(), [
        'Concurrent TCP and UDP network scanning.',
        'Enterprise routing, redundancy, VLANs and firewalls.',
        'Authentication, permissions and attack detection.',
        'Host intrusion detection and security monitoring.',
        'Security frameworks and information protection.',
        'Kerberoasting, DCSync and broken access control.'
      ]);
      assert.equal(await page.locator('.card-subtitle:visible').textContent(),
        'These are the multidisciplinary competences I acquired.');
      assert.equal(await page.locator('#timer').evaluate(el => getComputedStyle(el).animationDuration), '24s');
      for (const [width, height] of [[320,568], [568,320], [841,661], [1280,800], [390,844]]) {
        await page.setViewportSize({ width, height });
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        await page.waitForFunction(() => {
          const box = selector => document.querySelector(selector).getBoundingClientRect();
          const panel = box('.title-wrap'), caption = box('.card-subtitle:not([hidden])');
          const face = box('.flipped .card-inner');
          return panel.bottom >= box('#panel-rows dd:last-child').bottom &&
            box('#panel-rows > div:last-child dd').bottom <= panel.bottom &&
            (panel.right <= face.left || panel.top >= face.bottom) &&
            (panel.right <= caption.left || panel.bottom <= caption.top) &&
            document.documentElement.scrollHeight <= innerHeight + 1;
        });
      }
    }
    if (id === 2) {
      assert.equal(await page.locator('#panel-intro').isVisible(), false);
      assert.deepEqual(await page.locator('#panel-rows dd').allTextContents(), ['BeCode', 'Cybersecurity', '2026']);
      assert.equal(await page.locator('.flipped .memory-award').isVisible(), !photos[id]);
      assert.match(await page.locator('.card-subtitle:visible').textContent(), /BeCode Cybersecurity certification in 2026/);
    }
    await click('#card-close');
    assert.equal(await page.locator('#title').textContent(), 'BeCode');
  }
  await page.close();
}

// Match the installed VS Code preview's missing AAC support and exercise a
// denied first play request. The retry still has to decode real video frames.
async function checkEmbeddedPlayer(browser, errors) {
  const page = await start(browser, errors, 'no-preference');
  await page.locator('#card-video').evaluate(video => {
    const supported = video.canPlayType.bind(video);
    video.canPlayType = type => type.includes('mp4a.40.2') ? '' : supported(type);
    video.play = () => {
      delete video.play;
      return Promise.reject(new DOMException('Gesture required', 'NotAllowedError'));
    };
  });
  await page.locator('#skip-intro').click();
  await page.locator('[data-stage=lead]').waitFor();
  await page.locator('#autoplay').click();
  for (const selector of ['#card-flip', '#video-native', '#video-toggle']) {
    const button = page.locator(selector);
    await button.waitFor();
    const box = await button.boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    if (selector === '#card-flip') await page.locator('[data-stage=open] video[controls]').waitFor();
  }
  await page.waitForFunction(() => {
    const video = document.querySelector('video');
    return video.videoWidth > 0 && video.currentTime > .25;
  });
  assert.match(await page.locator('video').evaluate(video => video.currentSrc), /fluguessr-mp3\.mp4$/);
  assert.equal(await page.locator('#video-error').isVisible(), false);
  await page.close();
}

// Exercise the retry path and a touch browser without optional presentation APIs.
async function checkRecovery(browser, errors) {
  const page = await browser.newPage({
    viewport: { width: 375, height: 667 }, hasTouch: true,
    isMobile: browser.browserType() !== firefox
  });
  page.setDefaultTimeout(12000);
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/memories.js*', route => route.fulfill({ status: 404, body: '' }), { times: 1 });
  await page.goto(origin);
  await page.locator('#load-error').waitFor();
  await page.addInitScript(() => {
    Element.prototype.animate = undefined;
    Element.prototype.requestFullscreen = undefined;
    HTMLDialogElement.prototype.showModal = HTMLDialogElement.prototype.close = undefined;
    HTMLCanvasElement.prototype.getContext = () => null;
    window.AudioContext = class { constructor() { throw new Error('Audio unavailable'); } };
  });
  await page.locator('#load-error button').tap();
  await page.locator('#skip-intro').tap();
  await page.locator('[data-stage=lead]').waitFor();
  await page.locator('#next').tap();
  await page.locator('[data-stage=closed]').waitFor();
  assert.equal(await page.locator('.achievement').isVisible(), true);
  assert.equal(await page.locator('#sound').isVisible(), false);
  assert.ok(await page.locator('footer').evaluate(el => el.getBoundingClientRect().bottom <= innerHeight + 1));
  const tap = async selector => {
    const box = await page.locator(selector).boundingBox();
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  };
  await tap('#card-flip');
  await page.locator('[data-stage=open]').waitFor();
  assert.equal(await page.locator('.achievement').isVisible(), false);
  assert.equal(await page.locator('.card-subtitle:visible').count(), 1);
  await tap('#video-enlarge');
  await page.locator('#video-dialog[open]').waitFor();
  await tap('#video-enlarge');
  await page.locator('#video-dialog').waitFor({ state: 'hidden' });
  await page.locator('#card-video').evaluate(video => {
    for (const source of video.querySelectorAll('source')) source.src = source.src.replace('fluguessr', 'missing');
    video.load();
  });
  await tap('#video-toggle');
  await page.locator('#video-error').waitFor();
  await page.waitForFunction(() => document.querySelector('video').paused &&
    document.querySelector('#timer').style.animationPlayState === 'running');
  await page.close();
}

// Exercise the normal animations. Only speed up their clocks to cover all nine
// cards. The app must still finish each animation and respond to its own events.
async function checkSequence(browser, errors) {
  const page = await start(browser, errors, 'no-preference');
  await page.locator('#skip-intro').click();
  await page.locator('[data-stage=closed]').waitFor();
  await page.evaluate(() => {
    const scene = document.querySelector('#scene');
    // Let each real video end naturally after skipping most of its runtime.
    const video = document.querySelector('video');
    const skipped = new Set();
    video.addEventListener('timeupdate', () => {
      if (video.currentTime < .25 || !Number.isFinite(video.duration) || skipped.has(video.currentSrc)) return;
      skipped.add(video.currentSrc);
      video.currentTime = video.duration - 1;
    });
    window.historyOfCards = [];
    new MutationObserver(records => {
      for (const record of records) {
        window.historyOfCards.push(record.oldValue);
      }
    }).observe(scene, { attributes: true, attributeOldValue: true, attributeFilter: ['data-stage'] });
    window.opened = [];
    window.memories = [];
    const seen = new WeakSet();
    window.layoutErrors = [];
    const slots = [...document.querySelectorAll('.card-slot')];
    const initialX = slots.map(el => el.offsetLeft);
    function speedUp() {
      if (scene.dataset.stage === 'finished') return;
      const bounds = slots.map(slot => slot.querySelector('.card-rotor').getBoundingClientRect());
      for (let i = 0; i < slots.length; i++) {
        if (slots[i].offsetLeft !== initialX[i]) window.layoutErrors.push('moved ' + i);
        if (slots[i].classList.contains('focused')) continue;
        for (let j = 0; j < i; j++) {
          if (slots[j].classList.contains('focused')) continue;
          if (bounds[i].left < bounds[j].right && bounds[i].right > bounds[j].left) window.layoutErrors.push('overlap');
        }
      }
      for (const animation of document.getAnimations()) {
        if (seen.has(animation) || animation.effect.getTiming().iterations === Infinity) continue;
        seen.add(animation);
        if (animation.effect.target.id === 'timer' && scene.dataset.stage === 'open') {
          const caption = Array.from(document.querySelectorAll('.card-subtitle')).findIndex(p => !p.hidden);
          const face = document.querySelector('.flipped .card-inner');
          const focused = document.querySelector('.focused');
          if (!focused || document.querySelectorAll('.focused').length !== 1 ||
              face.offsetWidth <= focused.offsetWidth) window.layoutErrors.push('focus');
          const art = face.classList.contains('has-media')
            ? face.querySelector('#video-player:not([hidden]) source, #image-open:not([hidden]) img').src
            : face.querySelector('.outline').getAttribute('d');
          window.memories.push({
            title: face.querySelector('.memory-label').textContent,
            panel: document.querySelector('.title-wrap:not([hidden]) #title')?.textContent ?? null,
            text: document.querySelector('.card-subtitle:not([hidden])')?.textContent || '',
            visual: art
          });
          window.opened.push([+document.querySelector('.world[aria-pressed=true]').dataset.world,
            +scene.dataset.slide, document.querySelector('#count').textContent,
            +scene.dataset.card, focused.dataset.position,
            caption, document.querySelectorAll('.card-subtitle:not([hidden])').length,
            document.querySelectorAll('.flipped').length]);
        }
        animation.playbackRate = 70;
      }
      requestAnimationFrame(speedUp);
    }
    speedUp();
  });
  await page.locator('[data-stage=finished]').waitFor({ state: 'attached', timeout: 70000 });
  assert.equal(await page.locator('#replay').isVisible(), true);
  const result = await page.evaluate(() => ({ opened: window.opened, steps: window.historyOfCards, memories: window.memories }));
  const expected = [], steps = [];
  const authoredCards = await page.evaluate(() => slides.flatMap(slide => slide.cards));
  const captions = authoredCards.map(card => card.caption?.trim() || '');
  for (let i = 0; i < 3; i++) {
    steps.push('closed');
    for (let card = 0; card < 3; card++) {
      steps.push('opening','open','closing','closed');
      const hasCaption = Boolean(captions[i * 3 + card]);
      expected.push([i, i, '0' + (i + 1) + ' / 03', card, ['left','center','right'][card],
        hasCaption ? card : -1, hasCaption ? 1 : 0, 1]);
    }
    steps.push('transition');
  }
  steps.push('recap', 'transition');
  assert.deepEqual(result.steps, steps);
  assert.deepEqual(result.memories.map(memory => memory.panel), authoredCards.map(card => card.panel.title));
  assert.deepEqual(result.opened, expected);
  assert.deepEqual(await page.evaluate(() => window.layoutErrors), []);
  assert.equal(new Set(result.memories.map(memory => memory.visual)).size, 9, 'visuals should be unique');
  assert.deepEqual(result.memories.map(m => m.title), authoredCards.map(card => card.name));
  assert.deepEqual(result.memories.map(m => m.text), captions);
  assert.equal(await page.locator('#thanks').isVisible(), true);
  assert.equal(await page.locator('#comet-canvas').isVisible(), true);
  await page.locator('#share').click();
  assert.equal(await page.locator('#share-url').inputValue(), 'https://maxcioan.github.io/Mychoice/');
  await page.waitForFunction(() => document.querySelector('#timer').getAnimations()[0].playState === 'paused');
  await page.keyboard.press('Escape');
  await page.locator('#timer').evaluate(el => { el.getAnimations()[0].playbackRate = 30; });
  await page.locator('#opening').waitFor();
  assert.equal(await page.locator('#scene').getAttribute('data-stage'), 'intro');
  await page.locator('body[data-world="0"] [data-slide="0"][data-stage=lead]').waitFor({ timeout: 12000 });
  await page.locator('[data-stage=closed]').waitFor();
  assert.equal(await page.locator('#opening').isVisible(), false);
  assert.equal(await page.locator('.achievement').isVisible(), true);
  assert.equal(await page.locator('.flipped').count(), 0);
  await page.close();
}

async function checkNavigation(browser, errors) {
  const page = await start(browser, errors, 'no-preference');
  await page.locator('#skip-intro').click();
  await page.locator('[data-stage=closed]').waitFor();
  await page.locator('#autoplay').click();
  const box = await page.locator('#card-flip').boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await page.locator('[data-stage=opening]').waitFor();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.locator('[data-stage=open][data-slide="0"][data-card="0"]').waitFor({ timeout: 10000 });
  assert.equal(await page.locator('.flipped').count(), 1);
  assert.equal(await page.locator('.card-subtitle:visible').count(), 1);
  await page.setViewportSize({ width: 841, height: 661 });
  await page.locator('.world[data-world="1"]').click();
  await page.locator('[data-stage=closed][data-slide="1"]').waitFor();
  assert.deepEqual(await page.locator('.cover-label').allTextContents(), await page.evaluate(() => slides[1].cards.map(card => card.name)));
  assert.ok(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1));
  await page.locator('.world[data-world="0"]').click();
  await page.locator('[data-stage=lead][data-slide="0"]').waitFor();
  assert.equal(await page.locator('#count').textContent(), '01 / 03');
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.locator('.brand').click();
  await page.locator('#skip-intro').click();
  await page.locator('[data-stage=lead]').waitFor();
  await page.locator('#prev').click();
  await page.locator('[data-stage=closed][data-slide="2"]').waitFor();
  const deckGold = await page.locator('#sound').evaluate(el => getComputedStyle(el).color);
  const deckTimer = await page.locator('#timer').evaluate(el => getComputedStyle(el).backgroundImage);
  for (let index = 0; index < 3; index++) {
    await page.locator('#next').click();
    await page.locator('[data-stage=open][data-card="' + index + '"]').waitFor({ timeout: 10000 });
  }
  await page.locator('#next').click();
  await page.locator('[data-stage=recap]').waitFor({ state: 'attached' });
  await page.locator('#autoplay').click();
  assert.equal(await page.locator('#timer').evaluate(el => getComputedStyle(el).animationPlayState), 'paused');
  assert.equal(await page.locator('#count').textContent(), 'Recap');
  assert.equal(await page.locator('.world[aria-pressed=true]').count(), 0);
  assert.equal(await page.locator('#recap .recap-card:visible').count(), 1);
  assert.equal(await page.locator('.card-cover:visible, .card-subtitle:visible, #ending:visible, #comet-canvas:visible').count(), 0);
  assert.deepEqual(await page.locator('#recap dd').allTextContents(), ['2,152', '1', '6', '7', '2026']);
  assert.ok(await page.locator('#recap dd').evaluateAll((figures, gold) =>
    figures.every(el => getComputedStyle(el).color === gold), deckGold));
  assert.equal(await page.locator('#timer').evaluate(el => getComputedStyle(el).backgroundImage), deckTimer);
  for (const [width, height] of [[320,568], [568,320], [841,661], [1280,800]]) {
    await page.setViewportSize({ width, height });
    await page.waitForFunction(() => {
      const card = document.querySelector('.recap-card');
      const bounds = card.getBoundingClientRect();
      return bounds.top >= document.querySelector('header').getBoundingClientRect().bottom &&
        bounds.bottom <= document.querySelector('footer').getBoundingClientRect().top &&
        [...card.querySelectorAll('dt, dd')].every(node => {
          const r = node.getBoundingClientRect();
          return r.left >= bounds.left && r.right <= bounds.right && r.top >= bounds.top && r.bottom <= bounds.bottom;
        });
    });
  }
  await page.locator('#next').click();
  await page.locator('[data-stage=finished]').waitFor({ state: 'attached' });
  assert.equal(await page.locator('#recap').isVisible(), false);
  assert.equal(await page.locator('#share').isVisible(), true);
  await page.keyboard.press('ArrowLeft');
  await page.locator('[data-stage=recap]').waitFor({ state: 'attached' });
  await page.keyboard.press('ArrowRight');
  await page.locator('[data-stage=finished]').waitFor({ state: 'attached' });
  await page.locator('#replay').click();
  await page.locator('#skip-intro').click();
  await page.locator('body[data-world="0"] [data-slide="0"][data-stage=lead]').waitFor();
  await page.close();
}

try {
  for (const name of targets) {
    let browser;
    try {
      browser = await engines[name].launch(['chrome','msedge'].includes(name) ? { channel: name } : {});
      console.log(name, browser.version());
      const errors = [];
      if (name === 'chromium') await checkEmbeddedPlayer(browser, errors);
      await checkMedia(browser, errors);
      await checkRecovery(browser, errors);
      await checkNavigation(browser, errors);
      await checkSequence(browser, errors);
      assert.deepEqual(errors, []);
      console.log('  Passed player, mobile recovery, manual navigation, all nine cards, recap, ending and replay');
    } catch (error) {
      console.error(name, error);
      process.exitCode = 1;
    } finally {
      await browser?.close();
    }
  }
} finally {
  server.close();
}
