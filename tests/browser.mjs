// Optional: use an existing Playwright installation and installed Chrome. Never installs browsers.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { prepare, verifySite } from '../.sba/assets.mjs';
import { build } from '../scripts/build.mjs';
import { previewServer } from '../scripts/serve.mjs';
import { languages, origin } from '../src/content.mjs';
import { roles } from '../src/handbook.mjs';
import { playlists, filmURL, tourURL, sampleIds } from '../src/demos.mjs';
import { tips } from '../src/guide.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.argv[2] ? resolve(process.argv[2]) : 'playwright');
const files = await build();
const port = process.env.WORKERS_LOCAL_PORT;
if (port) assert(/^\d{1,5}$/.test(port) && Number(port) > 0 && Number(port) < 65536);
const server = port ? null : previewServer(files).listen(0, '127.0.0.1');
if (server) await once(server, 'listening');
const base = `http://127.0.0.1:${port || server.address().port}`;
const screenshots = process.env.SCREENSHOT_DIR;
const viewports = [
  [320,568], [360,640], [371,812], [375,667], [390,844], [414,896], [540,720],
  [568,320], [667,375], [812,375], [844,390], [915,412],
  [768,1024], [820,1180], [821,960], [900,800], [966,680], [1001,700], [1024,768],
  [1101,720], [1241,800], [1280,720], [1366,768], [1440,900], [1920,1080], [2560,1440],
];
const errors = [];

async function checkOrigin() {
  const { revision: sourceSha, version: applicationVersion } = JSON.parse(files.get('/health.json'));
  const site = prepare(files, { sourceSha, applicationVersion });
  const local = (url, init) => {
    assert.equal(new URL(url).origin, origin);
    return fetch(base + new URL(url).pathname, init);
  };
  const result = await verifySite(local, { request: { action: 'verify' }, signal: AbortSignal.timeout(30000) }, site);
  assert(result.passed);
  console.log('Verified status, headers, MIME and bytes for every public file on', base);
}

async function visit(browser, t, options = {}) {
  const page = await browser.newPage({ reducedMotion: 'reduce', ...options });
  page.setDefaultTimeout(10000);
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('response', res => { if (res.status() >= 400) errors.push(res.url()); });
  await page.route('**/*', route => {
    if (new URL(route.request().url()).origin === base) return route.continue();
    errors.push('Requested third-party asset: ' + route.request().url());
    return route.abort();
  });
  await page.goto(base + t.path);
  assert.equal(await page.title(), t.title);
  assert.equal(await page.locator('html').getAttribute('lang'), t.lang);
  assert.equal(await page.getByRole('heading', { level: 1 }).count(), 1);
  assert(await page.locator('.hero').getByRole('link', { name: t.download, exact: true }).isVisible());
  assert(await page.evaluate(() => [...document.images].every(i => i.hasAttribute('alt') && i.naturalWidth > 0)));
  // Only the visible default clip may load. The full tour is always opt-in.
  const clips = await page.evaluate(() => performance.getEntriesByType('resource').map(r => new URL(r.name).pathname).filter(p => p.endsWith('.mp4')));
  assert(clips.every(path => path === filmURL('region', t.lang === 'en')));
  if (options.javaScriptEnabled === false || options.viewport?.height === 320) assert.equal(clips.length, 0);
  return page;
}

async function layout(page, t) {
  for (const [width, height] of viewports) {
    await page.setViewportSize({ width, height });
    await page.waitForFunction(w => document.querySelector('#menu').hidden === (w > 820), width);
    const issues = await page.evaluate(() => {
      const list = [];
      if (document.documentElement.scrollWidth > innerWidth) list.push('horizontal overflow');
      if (innerWidth > 820 && document.querySelector('header').offsetHeight > 100) list.push('oversized header');
      if (innerWidth <= 820 && document.querySelector('#start .display').offsetWidth < innerWidth * .8) list.push('narrow demo');
      const rect = selector => document.querySelector(selector).getBoundingClientRect();
      const copy = rect('.hero-copy'), title = rect('h1'), pitch = rect('.hero p'), platform = rect('.platform');
      if (document.querySelector('.hero img') || Math.abs(copy.left + copy.right - innerWidth) > 1) list.push('unexpected hero layout');
      if (title.bottom > pitch.top || platform.bottom > innerHeight) list.push('hero overlap or download info below fold');
      if (parseFloat(getComputedStyle(document.querySelector('.hero p')).fontSize) < 16) list.push('small pitch');
      if (innerWidth <= 820 && rect('#show-pins').top !== rect('#show-record').top) list.push('feature navigation wraps');
      const roles = rect('.roles'), tasks = rect('.route:not([hidden])'), stage = rect('#start .display');
      const picker = rect('.switcher');
      if (innerWidth > 820) {
        if (roles.bottom > tasks.top || stage.left < tasks.right || picker.width) list.push('desktop task layout');
      } else if (!tasks.width || roles.bottom > tasks.top || tasks.bottom > stage.top || picker.width) {
        list.push('compact task layout');
      }
      const [primary, demo] = [...document.querySelectorAll('.button')].map(a => a.getBoundingClientRect());
      if (primary.top !== demo.top || demo.right > copy.right + 1 || primary.height > 55 || demo.height > 55) list.push('button wrap');
      if (pitch.bottom > primary.top || demo.bottom > platform.top || Math.abs(primary.left + demo.right - innerWidth) > 1) list.push('action alignment');
      if (innerHeight >= 720 && stage.top >= innerHeight) list.push('demo below fold');
      for (const el of document.querySelectorAll('.hero .button, .roles a, .modes a:not([hidden])')) {
        if (el.offsetHeight < 44 || el.scrollWidth > el.clientWidth + 1) list.push('cramped: ' + el.innerText);
      }
      for (const el of document.querySelectorAll('a, button, summary, select')) {
        if (!el.checkVisibility()) continue;
        const r = el.getBoundingClientRect();
        if (r.left < 0 || r.right > innerWidth + .5) list.push('outside: ' + el.outerHTML.slice(0, 60));
        if (r.width < 24 || r.height < 24) list.push('small: ' + el.outerHTML.slice(0, 60));
        if (!el.innerText.trim() && !el.ariaLabel) list.push('unnamed control');
      }
      if (getComputedStyle(document.documentElement).scrollBehavior === 'smooth') list.push('reduced motion');
      return list;
    });
    if (screenshots && [320, 390, 568, 768, 821, 844, 1280, 1440, 2560].includes(width)) {
      if (height >= 844) await page.waitForFunction(() => document.querySelector('#start video').readyState >= 2);
      await page.screenshot({ path: resolve(screenshots, `${t.lang}-${width}.png`), fullPage: [390, 1440].includes(width) });
    }
    if (issues.length) errors.push([t.lang, width, height, issues]);
  }
  console.log(t.lang, 'viewports checked:', viewports.length);
}

async function interact(page, t) {
  await page.keyboard.press('Tab');
  assert(await page.locator('.skip:focus-visible').count());
  await page.keyboard.press('Enter');
  assert(page.url().endsWith('#main'));
  assert.equal(await page.locator('.hero .demo').count(), 1);
  assert.equal(await page.locator('.resource[open]').count(), 0);
  assert.equal(await page.locator('#start .display').count(), 1);
  await page.locator('nav a[href="#start"]').press('Enter');
  await page.waitForURL(base + t.path + '#start');
  await page.locator('[data-role="features"]').press('Enter');
  await page.waitForURL(base + t.path + '#features');
  const feature = page.locator('#start');
  assert(await feature.locator('#show-pins[aria-current=true]').isVisible());
  assert.equal(await feature.locator('.modes a:visible').count(), 6);
  await page.locator('#show-capture').click();
  await feature.locator('.sample-toggle').click();
  const pan = feature.locator('.pan [tabindex]');
  assert(await feature.locator('figcaption a[href="/assets/sample-long.png"]').isVisible());
  await pan.press('End');
  await page.waitForFunction(() => parseFloat(document.querySelector('#start .map i').style.top) > 0);
  for (const id of ['pins', 'mark', 'mask', 'record', 'capture', 'ocr']) {
    await page.locator('#show-' + id).click();
    assert(await page.locator(`#show-${id}[aria-current=true]`).isVisible());
    assert.equal(await feature.locator('article:visible').count(), 1);
    if (await feature.locator('.theater').isVisible()) {
      await page.waitForFunction(() => document.querySelector('#start video').readyState >= 2);
    } else await feature.locator('.example img').first().evaluate(img => img.decode());
    if (id === 'record') {
      assert(await feature.locator('.display-footer a[href="#help-studio"]').isVisible());
      if (screenshots) await feature.screenshot({path: resolve(screenshots, `${t.lang}-record.png`)});
    }
    if (id === 'ocr') {
      await feature.locator('.sample-toggle').click();
      assert(await feature.locator('figcaption a[href="/assets/sample-table.png"]').isVisible());
      await feature.locator('.reading summary').click();
      assert(await feature.getByText(/纯色卡片/).isVisible());
    }
  }
  await page.goto(base + t.path + '#show-edit');
  await feature.locator('.sample-toggle').click();
  await feature.locator('.wipe input').press('Home');
  assert.equal(await feature.locator('.wipe').evaluate(el => el.style.getPropertyValue('--cut')), '0%');
  await page.goto(base + t.path + '#demo-office-feedback');
  const player = page.locator('#start .theater');
  const ready = () => page.waitForFunction(() => document.querySelector('#start .theater video').readyState >= 2);
  await ready();
  assert(await player.locator('video').evaluate(v => v.paused && v.muted && v.loop));
  await player.locator('.toggle').click();
  await page.waitForFunction(() => document.querySelector('#start .theater video').currentTime > .1);
  await player.locator('.toggle').click();
  assert(await player.locator('video').evaluate(v => v.paused));
  await player.locator('.stages button').nth(1).click();
  await page.waitForFunction(() => document.querySelector('#start .theater.playing video')?.currentTime > 4);
  await player.locator('.stages button').last().click();
  assert(await player.locator('video').evaluate(v => v.paused && v.duration - v.currentTime < 2.5));
  await player.locator('input').press('Home');
  assert(await player.locator('video').evaluate(v => v.currentTime === 0));
  await player.locator('button.replay').click();
  await page.waitForFunction(() => document.querySelector('#start .theater.playing'));
  await player.locator('.enlarge').click();
  await page.waitForFunction(() => document.fullscreenElement?.matches('#start .theater'));
  await player.locator('.enlarge').click();
  await page.waitForFunction(() => !document.fullscreenElement);
  // The compact home can show the player and footer together. Scroll fully above it.
  await page.setViewportSize({ width: 1440, height: 320 });
  await page.locator('header').evaluate(el => el.scrollIntoView());
  assert(await player.evaluate(el => el.getBoundingClientRect().top >= innerHeight));
  await page.waitForFunction(() => document.querySelector('#start .theater video').paused);
  await page.locator('#start').evaluate(el => el.scrollIntoView());
  await page.waitForFunction(() => document.querySelector('#start .theater.playing'));
  await page.setViewportSize({ width: 1440, height: 960 });
  const quickGuide = page.locator('#steps');
  const viewSteps = page.locator('#start .display-footer a');
  await viewSteps.press('Enter');
  assert(await quickGuide.locator('ol').isVisible());
  assert(await player.locator('video').evaluate(v => v.paused));
  assert(page.url().endsWith('#demo-office-feedback'));
  if (screenshots) await quickGuide.screenshot({path: resolve(screenshots, `${t.lang}-steps.png`)});
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.activeElement.matches('#start .display-footer a') && !document.querySelector('#start video').paused);
  await player.locator('.toggle').click();
  const picker = page.locator('.pick-task');
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.locator('[data-role="tips"]').press('Enter');
    for (const [topic,, cues] of tips) {
      if (width <= 820) await picker.press('Enter');
      await page.locator(`#tip-${topic}`).press('Enter');
      await player.scrollIntoViewIfNeeded();
      await ready();
      assert.equal(await player.locator('.clip-description').textContent(), cues[Number(t.lang === 'en')]);
      assert.equal(await viewSteps.getAttribute('href'), `#help-${topic}`);
      assert.equal(await page.locator('.language').evaluate(a => a.hash), `#tip-${topic}`);
      assert(await player.evaluate(el => el.scrollWidth <= el.clientWidth && document.documentElement.scrollWidth <= innerWidth));
      if (screenshots && ['shake', 'edge'].includes(topic)) await feature.screenshot({ path: resolve(screenshots, `${t.lang}-${topic}-${width}.png`) });
    }
    for (const [id] of roles) {
      await page.locator(`[data-role="${id}"]`).press('Enter');
      for (const [task,,,topic] of playlists[id]) {
        const hash = `#demo-${id}-${task}`;
        if (width <= 820) {
          assert.equal(await page.locator('.lesson:visible').count(), 0);
          await picker.press('Enter');
          assert.equal(await picker.getAttribute('aria-controls'), `role-${id}`);
        }
        assert(await page.locator(`#role-${id}`).isVisible());
        assert.equal(await page.locator('.lesson:visible').count(), 6);
        await page.locator(hash).press('Enter');
        if (width <= 820) {
          assert.equal(await picker.getAttribute('aria-expanded'), 'false');
          assert(await picker.evaluate(el => el === document.activeElement));
          assert.equal(await picker.locator('strong').textContent(), await page.locator(hash + ' .long-label').textContent());
        }
        await page.locator('#start .display').scrollIntoViewIfNeeded();
        assert.equal(await page.locator('.route:not([hidden]) .lesson[aria-current=true]').count(), 1);
        assert.equal(await page.locator(hash).getAttribute('aria-current'), 'true');
        assert.equal(await page.locator('#start .display-footer a').evaluate(a => a.hash), '#help-' + topic);
        assert.equal(await viewSteps.getAttribute('aria-haspopup'), 'dialog');
        await ready();
        assert(await page.locator('#clip-description').isVisible());
        assert.equal(await page.locator('#clip-description').textContent(), await page.locator(hash).getAttribute('data-description'));
        assert(await player.locator('video').evaluate(v => v.videoWidth === 960 && v.duration === 12 && v.paused), hash);
        if (sampleIds.includes(task)) {
          await feature.locator('.sample-toggle').click();
          const sample = page.locator('#start .example.' + task);
          assert(await sample.isVisible());
          await sample.locator('img').evaluateAll(list => Promise.all(list.map(i => i.decode())));
          if (task === 'refill') {
            await sample.locator('button').last().click();
            assert(await sample.locator('img').last().isVisible());
          }
          await feature.locator('.sample-toggle').click();
          await ready();
        }
        assert.equal(await page.locator('.language').evaluate(a => a.href), `${base}${t.alternate}${hash}`);
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      }
    }
    await page.locator('[data-role="pen"]').click();
    if (width <= 820) await picker.click();
    await page.locator('#demo-pen-ruler').click();
    await ready();
    await player.locator('.stages button').last().click();
    await page.waitForFunction(() => !document.querySelector('#start .theater video').seeking);
    if (screenshots && width > 320) {
      await page.locator('#start').screenshot({path: resolve(screenshots, `${t.lang}-guide-${width}.png`)});
    }
  }
  await viewSteps.click();
  assert.equal(await quickGuide.locator('h2').textContent(), await page.locator('#help-ruler').getAttribute('data-task-title'));
  assert(await quickGuide.evaluate(el => el.scrollWidth <= el.clientWidth));
  if (screenshots) await page.screenshot({path: resolve(screenshots, `${t.lang}-sheet.png`)});
  await quickGuide.locator('a').click();
  await page.locator('#help-ruler[open]').waitFor();
  await page.goto(base + t.path + '#task-style');
  await page.locator('#help-style[open]').waitFor();
  const search = page.getByRole('searchbox');
  await search.fill('no-such-topic-123');
  assert.equal(await page.locator('.chapter:visible').count(), 0);
  assert(await page.getByRole('status').first().innerText());
  await search.fill(t.lang === 'en' ? 'shake' : '抖动隐藏');
  assert(await page.locator('#help-shake').isVisible());
  await search.fill('ctrl + 4');
  assert(!await page.locator('.filters').isVisible());
  assert(await page.locator('#help-ocr').isVisible());
  assert(!await page.locator('#help-setup').isVisible());
  await search.fill(t.lang === 'en' ? 'scroll' : '长截图');
  assert(await page.locator('#help-scroll').isVisible());
  await page.locator('.search button').click();
  assert(await page.locator('.filters').isVisible());
  assert(await page.locator('#help-style').isVisible());
  await page.locator('.filters').selectOption('group-1');
  assert.equal(await page.locator('.chapter:visible').count(), 1);
  assert(await page.locator('#help-scroll').isVisible());
  await page.locator('.filters').selectOption('all');
  assert.equal(await page.locator('.chapter:visible').count(), 12);
  assert(await page.locator('#help-setup').isVisible());
  await page.locator('[data-role="features"]').click();
  await page.locator('#show-ocr').click();
  await feature.locator('.display-footer a[href="#help-ocr"]').click();
  assert(await quickGuide.locator('kbd').first().isVisible());
  await quickGuide.locator('a[href="#help-ocr"]').click();
  await page.locator('#help-ocr[open]').waitFor();
  await page.locator('#help-ocr .watch-topic').press('Enter');
  await page.waitForFunction(() => document.querySelector('#tour[open] video')?.currentTime > 0);
  assert(await page.locator('#tour video').evaluate(v => v.duration === 12));
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.activeElement.matches('#help-ocr .watch-topic'));
  assert.equal(await page.locator('.filters').inputValue(), 'group-4');
  await page.setViewportSize({ width: 1280, height: 960 });
  if (screenshots) {
    await search.fill('OCR');
    await page.locator('#manual').screenshot({path: resolve(screenshots, `${t.lang}-manual.png`)});
    await page.locator('.search button').click();
  }
  await page.locator('#help-ocr a[href="#show-ocr"]').click();
  assert(await feature.locator('.example.text').isVisible());
  const demo = page.getByRole('link', { name: t.watch, exact: true });
  await demo.press('Enter');
  const dialog = page.getByRole('dialog', { name: t.video });
  assert(await dialog.isVisible());
  assert(await dialog.getByRole('button', { name: t.close }).isVisible());
  await page.waitForFunction(() => {
    const v = document.querySelector('dialog video');
    return v.currentTime > 0 && v.videoWidth > 0 && Math.abs(v.duration - 60) < .25;
  });
  await dialog.locator('video').evaluate(v => { v.currentTime = 50; });
  await page.waitForFunction(() => document.querySelector('dialog video').currentTime > 50.01);
  await page.setViewportSize({ width: 568, height: 320 });
  assert(await dialog.evaluate(el => el.querySelector('video').getBoundingClientRect().bottom <= el.getBoundingClientRect().bottom));
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.querySelector('dialog video').paused && document.activeElement.matches('.demo'));
  assert(!await dialog.isVisible());
  await page.setViewportSize({ width: 320, height: 568 });
  await page.locator('#faq > summary').press('Enter');
  for (const [question] of t.faq) {
    const summary = page.getByText(question, { exact: true });
    await summary.press('Space');
    assert(await summary.evaluate(el => el.parentElement.open));
  }
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.setViewportSize({ width: 390, height: 844 });
  const menu = page.getByRole('button', { name: t.menu });
  await menu.click();
  assert.equal(await menu.getAttribute('aria-expanded'), 'true');
  assert.equal(await page.locator('nav a:focus').textContent(), t.links[1]);
  await page.keyboard.press('Escape');
  assert(await page.locator('#menu:focus').count());
  for (const [i, section] of ['start', 'manual', 'faq'].entries()) {
    if (section !== 'start') await page.locator(`#${section} > summary`).click();
    await menu.click();
    await page.getByRole('navigation').getByText(t.links[i + 1], { exact: true }).click();
    await page.waitForURL(base + t.path + '#' + section);
    if (section !== 'start') await page.locator(`#${section}[open]`).waitFor();
    assert.equal(await menu.getAttribute('aria-expanded'), 'false');
  }
  await page.locator('.language').click();
  await page.waitForURL(base + t.alternate + '#faq');
  assert(await page.locator('#faq[open]').isVisible());
  console.log(t.lang, 'keyboard, 24 demo entries, captions, manual, video, FAQ, compact menu and language links OK');
}

async function manualVideos(page, t) {
  await page.goto(base + t.path + '#manual');
  await page.locator('.filters').selectOption('all');
  const links = page.locator('.chapter .watch-topic');
  assert.equal(await links.count(), 64);
  for (const link of await links.all()) {
    const url = await link.getAttribute('href');
    assert(url.endsWith(t.lang === 'en' ? '-en.mp4' : '-zh.mp4'), url);
    await link.evaluate(a => { a.closest('details').open = true; a.click(); });
    await page.waitForFunction(() => document.querySelector('#tour[open] video')?.currentTime > 0);
    const video = page.locator('#tour video');
    assert(await video.evaluate(v => v.duration === 12 && v.videoWidth === 960), url);
    await video.evaluate(v => { v.pause(); v.currentTime = 10.75; });
    await page.waitForFunction(() => !document.querySelector('#tour video').seeking);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('#tour video').hasAttribute('src'));
  }
  console.log(t.lang, '64 manual videos opened, played, sought and closed');
}

async function touch(browser, t) {
  const page = await visit(browser, t, { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
  await page.locator('#menu').tap();
  assert(await page.getByRole('navigation').isVisible());
  await page.locator('.platform').tap();
  assert(!await page.getByRole('navigation').isVisible());
  await page.locator('[data-role="tips"]').tap();
  await page.locator('.switcher button').last().tap();
  assert(await page.locator('#tip-edge[aria-current=true]').count());
  await page.locator('.language').tap();
  await page.waitForURL(base + t.alternate + '#tip-edge');
  await page.locator('.display-footer a[href="#help-edge"]').tap();
  await page.locator('#steps a').tap();
  await page.locator('#help-edge[open]').waitFor();
  await page.goto(base + t.path);
  await page.locator('[data-role="office"]').tap();
  await page.locator('.switcher button').last().tap();
  assert(await page.locator('#demo-office-lake[aria-current=true]').count());
  await page.locator('.switcher button').first().tap();
  const picker = page.locator('.pick-task');
  await picker.tap();
  assert(await page.locator('#demo-office-feedback[aria-current=true]').isVisible());
  await page.keyboard.press('Escape');
  assert.equal(await picker.getAttribute('aria-expanded'), 'false');
  await page.goto(base + t.path + '#show-measure');
  await page.locator('#show-measure[aria-current=true]').waitFor();
  assert(await page.locator('#start .theater').isVisible());
  assert.equal(await page.locator('.language').evaluate(a => a.hash), '#show-measure');
  // Use a fresh image: Chrome can reuse the initial comparison without a request.
  await page.route('**/assets/sample-long.png', route => route.fulfill({ status: 200, contentType: 'image/png', body: 'Bad file' }));
  await page.locator('#show-capture').tap();
  await page.locator('#start .sample-toggle').tap();
  await page.locator('#start .sample .answer ol').waitFor();
  await page.goto(base + t.path + '#demo-camera-spot');
  await page.locator('#demo-pen-spot[aria-current=true]').waitFor({state: 'attached'});
  assert.equal(await picker.locator('small').textContent(), '+');
  await page.goto(base + t.path + '#role-teach');
  await page.locator('[data-role="study"][aria-current=true]').waitFor();
  await page.locator('[data-role="study"]').tap();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await picker.tap();
  await page.locator('#demo-study-focus').tap();
  await page.waitForFunction(() => document.querySelector('#start .theater video').currentTime > .1);
  for (const path of [t.alternate, t.path]) {
    await page.locator('.language').tap();
    await page.waitForURL(base + path + '#demo-study-focus');
    assert(await page.locator('#demo-study-focus[aria-current=true]').count());
    assert.equal(await picker.locator('small').textContent(), '5/6');
    await page.waitForFunction(() => {
      const video = document.querySelector('#start .theater video');
      const rect = video.getBoundingClientRect();
      return rect.top >= 0 && rect.bottom <= innerHeight && !video.paused && video.currentTime > .3;
    });
  }
  await page.route('**' + filmURL('clip-brush', t.lang === 'en'), route => route.fulfill({ status: 200, contentType: 'text/html', body: 'Bad file' }));
  await picker.tap();
  await page.locator('#demo-study-brush').tap();
  await page.locator('#start .theater .error a[href="#help-brush"]').waitFor();
  await picker.tap();
  await page.locator('#demo-study-focus').tap();
  await page.locator('#demo-study-focus[aria-current=true]').waitFor({state: 'attached'});
  await page.waitForFunction(() => document.querySelector('#start .theater.playing'));
  await page.route('**' + tourURL(t.lang === 'en'), route => route.fulfill({ status: 200, contentType: 'text/html', body: 'Bad file' }));
  await page.locator('.demo').tap();
  await page.getByRole('alert').waitFor();
  assert(await page.getByRole('alert').getByRole('link', { name: t.guide }).isVisible());
  await page.getByRole('button', { name: t.close }).tap();
  assert(!await page.getByRole('dialog').isVisible());
  await page.close();
  console.log(t.lang, 'touch navigation, deep-linked lesson, demo error and accessible fallback OK');
}

let browser;
try {
  await checkOrigin();
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  for (const t of languages) {
    const page = await visit(browser, t);
    await layout(page, t);
    await interact(page, t);
    await manualVideos(page, t);
    await page.close();
    await touch(browser, t);
    const short = await visit(browser, t, { viewport: { width: 568, height: 320 } });
    await short.locator('.hero .primary').focus();
    assert(await short.locator('#start video').evaluate(v => !v.src && !v.currentTime));
    await short.close();
    const basic = await visit(browser, t, { javaScriptEnabled: false, viewport: { width: 320, height: 720 } });
    assert(await basic.getByRole('navigation').isVisible());
    assert.equal(await basic.locator('.tasks .lesson:visible').count(), 24);
    assert.equal(await basic.locator('.modes .lesson:visible').count(), 6);
    assert.equal(await basic.locator('#tips .lesson:visible').count(), 6);
    assert(await basic.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await basic.locator('summary').first().click();
    assert(await basic.locator('details[open]').count());
    await basic.locator('.language').click();
    await basic.waitForURL(base + t.alternate);
    await basic.close();
  }
  assert.deepEqual(errors, []);
  console.log('Fallback with JavaScript disabled OK; no unexpected requests or console errors');
} finally {
  if (errors.length) console.error(JSON.stringify(errors));
  await browser?.close();
  server?.close();
}
