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
  // The deck floats continuously. Hit the visible control at its current position.
  const click = async selector => {
    const target = page.locator(selector);
    await target.waitFor();
    const rect = await target.boundingBox();
    await page.mouse.click(rect.x + rect.width / 2, rect.y + rect.height / 2);
    if (selector === '#card-flip') await page.locator('[data-stage=open]').waitFor();
    if (selector === '#card-close' || selector === '#next') await page.locator('[data-stage=closed]').waitFor();
  };
  const clock = () => page.locator('#timer').evaluate(e => e.getAnimations()[0]?.playState);
  const video = page.locator('#card-video');
  await page.locator('#skip-intro').click();
  await page.locator('[data-stage=closed]').waitFor();
  assert.equal(await page.locator('.card-stack').evaluate(el => getComputedStyle(el).animationName), 'float-deck');
  assert.equal(await page.locator('.card-cover:visible').count(), 3);
  assert.equal(await page.locator('.card-inner:visible').count(), 0);
  await click('#card-flip');
  assert.equal(await page.locator('.card-cover:visible').count(), 2);
  assert.equal(await page.locator('.card-inner:visible').count(), 1);
  await click('#video-toggle');
  await page.waitForFunction(() => {
    const video = document.querySelector('video');
    return video.readyState >= 2 && Number.isFinite(video.duration) && video.currentTime > .1;
  });
  console.log('  Decoded', await video.evaluate(v => v.currentSrc.split('/').pop()));
  assert.equal(await clock(), 'paused');
  await click('#video-toggle');
  assert.equal(await video.evaluate(v => v.paused), true);
  await page.waitForFunction(() => document.querySelector('#timer').getAnimations()[0]?.playState === 'running');
  await click('#autoplay');
  await click('#video-seek');
  await page.waitForFunction(() => document.querySelector('video').currentTime > 8);
  await click('#video-mute');
  assert.equal(await video.evaluate(v => v.muted), true);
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
  assert.equal(await video.evaluate(v => v.paused), true);
  assert.equal(await page.locator('.card-subtitle:visible').count(), 0);

  await click('#next');
  await click('#card-flip');
  await click('#autoplay');
  await click('#image-open');
  assert.equal(await clock(), 'paused');
  const cursor = await page.locator('#image-close').evaluate(e => getComputedStyle(e).cursor);
  assert.match(cursor, /cursor\.svg/);
  await page.keyboard.press('ArrowRight');
  await click('#image-close');
  assert.equal(await page.locator('#scene').getAttribute('data-slide'), '1');
  await page.waitForFunction(() => document.querySelector('#timer').getAnimations()[0]?.playState === 'running');
  await click('#autoplay');
  await click('#card-close');
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [position, id] of [['left','1'], ['right','2']]) {
    await click('[data-position=' + position + '] .card-cover');
    await page.locator('[data-stage=open][data-card="' + id + '"]').waitFor();
    assert.equal(await page.locator('.card-subtitle:visible').count(), 1);
    assert.equal(await page.locator('#image-open').isVisible(), false);
    assert.equal(await page.locator('.flipped .memory-art').isVisible(), true);
    assert.equal(await page.locator('.flipped .memory-label').textContent(), id === '1' ? 'The flag' : 'Against time');
    await click('#card-close');
  }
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
  await page.locator('[data-stage=closed]').waitFor();
  const tap = async selector => {
    const box = await page.locator(selector).boundingBox();
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  };
  await tap('#card-flip');
  await page.locator('[data-stage=open]').waitFor();
  await tap('#video-enlarge');
  await page.locator('#video-dialog[open]').waitFor();
  await tap('#video-enlarge');
  await page.locator('#video-dialog').waitFor({ state: 'hidden' });
  await page.locator('#card-video').evaluate(video => {
    for (const source of video.querySelectorAll('source')) source.src = source.src.replace('fluguessr.', 'missing.');
    video.load();
  });
  await tap('#video-toggle');
  await page.locator('#video-error').waitFor();
  await page.waitForFunction(() => document.querySelector('video').paused &&
    document.querySelector('#timer').style.animationPlayState === 'running');
  await page.close();
}

// Exercise the normal animations. Only speed up their clocks to cover all 27
// cards. The app must still finish each animation and respond to its own events.
async function checkSequence(browser, errors) {
  const page = await start(browser, errors, 'no-preference');
  await page.locator('#skip-intro').click();
  await page.locator('[data-stage=closed]').waitFor();
  await page.evaluate(() => {
    const scene = document.querySelector('#scene');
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
    const initialX = slots.map(el => el.getBoundingClientRect().x);
    function speedUp() {
      if (scene.dataset.stage === 'finished') return;
      const bounds = slots.map(slot => slot.querySelector('.card-rotor').getBoundingClientRect());
      for (let i = 0; i < slots.length; i++) {
        if (Math.abs(slots[i].getBoundingClientRect().x - initialX[i]) > 1) window.layoutErrors.push('moved ' + i);
        for (let j = 0; j < i; j++) {
          if (bounds[i].left < bounds[j].right && bounds[i].right > bounds[j].left) window.layoutErrors.push('overlap');
        }
      }
      for (const animation of document.getAnimations()) {
        if (seen.has(animation) || animation.effect.getTiming().iterations === Infinity) continue;
        seen.add(animation);
        if (animation.effect.target.id === 'timer' && scene.dataset.stage === 'open') {
          const caption = Array.from(document.querySelectorAll('.card-subtitle')).findIndex(p => !p.hidden);
          const face = document.querySelector('.flipped .card-inner');
          const art = face.querySelector('.outline').getAttribute('d');
          window.memories.push({
            title: face.querySelector('.memory-label').textContent,
            text: document.querySelector('.card-subtitle:not([hidden])').textContent,
            visual: art || face.querySelector('.media-slot > :not([hidden])').id
          });
          window.opened.push([+document.body.dataset.world, +scene.dataset.slide, +scene.dataset.card,
            caption, document.querySelectorAll('.card-subtitle:not([hidden])').length,
            document.querySelectorAll('.flipped').length]);
        }
        animation.playbackRate = 70;
      }
      requestAnimationFrame(speedUp);
    }
    speedUp();
  });
  await page.locator('[data-stage=finished]').waitFor({ state: 'attached', timeout: 50000 });
  assert.equal(await page.locator('#replay').isVisible(), true);
  const result = await page.evaluate(() => ({ opened: window.opened, steps: window.historyOfCards, memories: window.memories }));
  const expected = [], steps = [];
  for (let i = 0; i < 9; i++) {
    steps.push('closed');
    for (let card = 0; card < 3; card++) {
      steps.push('opening','open','closing','closed');
      expected.push([Math.floor(i / 3), i % 3, card, card, 1, 1]);
    }
    steps.push('transition');
  }
  assert.deepEqual(result.steps, steps);
  assert.deepEqual(result.opened, expected);
  assert.deepEqual(await page.evaluate(() => window.layoutErrors), []);
  for (const key of ['title','text','visual']) {
    assert.equal(new Set(result.memories.map(memory => memory[key])).size, 27, key + ' should be unique');
  }
  for (const memory of result.memories) assert.equal(memory.text.split(/\s+/).length, 25);
  assert.equal(await page.locator('#thanks').isVisible(), true);
  assert.equal(await page.locator('#comet-canvas').isVisible(), true);
  await page.locator('#share').click();
  assert.equal(await page.locator('#share-url').inputValue(), 'https://maxcioan.github.io/Mychoice/');
  await page.waitForFunction(() => document.querySelector('#timer').getAnimations()[0].playState === 'paused');
  await page.keyboard.press('Escape');
  await page.locator('#timer').evaluate(el => { el.getAnimations()[0].playbackRate = 30; });
  await page.locator('#opening').waitFor();
  assert.equal(await page.locator('#scene').getAttribute('data-stage'), 'intro');
  await page.locator('body[data-world="0"] [data-slide="0"][data-stage=closed]').waitFor({ timeout: 12000 });
  assert.equal(await page.locator('#opening').isVisible(), false);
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
  await page.locator('[data-stage=closed][data-slide="1"]').waitFor();
  assert.equal(await page.locator('.flipped').count(), 0);
  assert.equal(await page.locator('.card-subtitle:visible').count(), 0);
  await page.locator('.brand').click();
  await page.locator('#skip-intro').click();
  await page.locator('[data-stage=closed]').waitFor();
  await page.locator('#prev').click();
  await page.locator('[data-stage=closed][data-slide="2"]').waitFor();
  await page.locator('#next').click();
  await page.locator('[data-stage=finished]').waitFor({ state: 'attached' });
  await page.locator('#replay').click();
  await page.locator('#skip-intro').click();
  await page.locator('body[data-world="0"] [data-slide="0"][data-stage=closed]').waitFor();
  await page.close();
}

try {
  for (const name of targets) {
    let browser;
    try {
      browser = await engines[name].launch(['chrome','msedge'].includes(name) ? { channel: name } : {});
      console.log(name, browser.version());
      const errors = [];
      await checkMedia(browser, errors);
      await checkRecovery(browser, errors);
      await checkNavigation(browser, errors);
      await checkSequence(browser, errors);
      assert.deepEqual(errors, []);
      console.log('  Passed player, mobile recovery, manual navigation, all 27 cards, ending and replay');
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
