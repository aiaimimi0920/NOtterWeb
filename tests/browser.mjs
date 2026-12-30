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
import { playlists, kind } from '../src/demos.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.argv[2] ? resolve(process.argv[2]) : 'playwright');
const files = await build();
const port = process.env.WORKERS_LOCAL_PORT;
if (port) assert(/^\d{1,5}$/.test(port) && Number(port) > 0 && Number(port) < 65536);
const server = port ? null : previewServer(files).listen(0, '127.0.0.1');
if (server) await once(server, 'listening');
const base = `http://127.0.0.1:${port || server.address().port}`;
const screenshots = process.env.SCREENSHOT_DIR;
const widths = [320, 360, 371, 375, 390, 414, 540, 768, 820, 821, 900, 966, 1001, 1024, 1101, 1241, 1280, 1366, 1440, 1920];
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
  assert(!await page.evaluate(() => performance.getEntriesByType('resource').some(r => r.name.endsWith('.mp4'))));
  return page;
}

async function layout(page, t) {
  for (const width of widths) {
    await page.setViewportSize({ width, height: width < 600 ? 844 : 960 });
    await page.waitForFunction(w => document.querySelector('#menu').hidden === (w > 820), width);
    const issues = await page.evaluate(() => {
      const list = [];
      if (document.documentElement.scrollWidth > innerWidth) list.push('horizontal overflow');
      if (innerWidth > 820 && document.querySelector('header').offsetHeight > 100) list.push('oversized header');
      if (innerWidth <= 820 && document.querySelector('#start .display').offsetWidth < innerWidth * .8) list.push('narrow demo');
      const rect = selector => document.querySelector(selector).getBoundingClientRect();
      const copy = rect('.hero-copy'), frame = rect('.capture-frame');
      if (innerWidth > 820 ? frame.left < copy.right : frame.top < copy.bottom) list.push('artwork overlaps hero copy');
      if (rect('#show-capture').top !== rect('#show-record').top) list.push('feature navigation wraps');
      const roles = rect('.roles'), tasks = rect('.route:not([hidden])'), stage = rect('#start .display');
      const picker = rect('.switcher');
      if (innerWidth > 820) {
        if (roles.left !== tasks.left || roles.bottom > tasks.top || stage.left < tasks.right || picker.width) list.push('desktop task layout');
      } else if (tasks.width || roles.bottom > picker.top || picker.bottom > stage.top || picker.width !== roles.width) {
        list.push('compact task layout');
      }
      const label = rect('.tour-label');
      if (label.left < frame.left || label.right > frame.left + frame.width * .46 || label.bottom > frame.bottom) list.push('play label over mascot');
      const [primary, demo] = [...document.querySelectorAll('.button')].map(a => a.getBoundingClientRect());
      if (innerWidth > 370 && primary.top !== demo.top) list.push('button wrap');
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
    if (screenshots && [390, 821, 1280, 1440].includes(width)) {
      await page.screenshot({ path: resolve(screenshots, `${t.lang}-${width}.png`), fullPage: width === 1440 });
    }
    if (issues.length) errors.push([t.lang, width, issues]);
  }
  console.log(t.lang, 'layout widths checked:', widths.length);
}

async function interact(page, t) {
  await page.keyboard.press('Tab');
  assert(await page.locator('.skip:focus-visible').count());
  await page.keyboard.press('Enter');
  assert(page.url().endsWith('#main'));
  assert.equal(await page.locator('.hero .demo').count(), 1);
  await page.locator('.hero a[href="#start"]').press('Enter');
  await page.waitForURL(base + t.path + '#start');
  await page.locator('nav a[href="#features"]').press('Enter');
  await page.waitForURL(base + t.path + '#features');
  const feature = page.locator('#features');
  const pan = feature.locator('.pan [tabindex]');
  await pan.press('End');
  await page.waitForFunction(() => parseFloat(document.querySelector('#features .map i').style.top) > 0);
  for (const id of ['pins', 'measure', 'record', 'capture', 'ocr', 'edit']) {
    await page.locator('#show-' + id).click();
    assert(await page.locator('#feature-' + id).isVisible());
    assert.equal(await feature.locator('article:visible').count(), 1);
    if (await feature.locator('.theater').isVisible()) {
      await page.waitForFunction(() => document.querySelector('#features video').readyState >= 2);
    } else await feature.locator('.example img').first().evaluate(img => img.decode());
    if (id === 'record') {
      const topics = feature.locator('#feature-record .topics');
      assert.equal(await topics.locator('a:visible').count(), 1);
      if (screenshots) await feature.screenshot({path: resolve(screenshots, `${t.lang}-record.png`)});
      await topics.locator('summary').press('Enter');
      assert(await topics.locator('a[href="#help-tutorial"]').isVisible());
      await topics.locator('summary').press('Enter');
    }
    if (id === 'ocr') {
      await feature.locator('.reading summary').click();
      assert(await feature.getByText(/纯色卡片/).isVisible());
    }
  }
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
  await page.waitForFunction(() => document.querySelector('#start .theater.playing video')?.currentTime > 2.4);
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
  await page.locator('footer').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector('#start .theater video').paused);
  await page.locator('#start').evaluate(el => el.scrollIntoView());
  await page.waitForFunction(() => document.querySelector('#start .theater.playing'));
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
          assert.equal(await picker.locator('strong').textContent(), await page.locator(hash).evaluate(el => el.childNodes[1].textContent));
        }
        await page.locator('#start .display').scrollIntoViewIfNeeded();
        assert.equal(await page.locator('.route:not([hidden]) .lesson[aria-current=true]').count(), 1);
        assert.equal(await page.locator(hash).getAttribute('aria-current'), 'true');
        assert.equal(await page.locator('#start .display-footer a').evaluate(a => a.hash), '#help-' + topic);
        assert.equal(await viewSteps.getAttribute('aria-haspopup'), kind(task) === 'steps' ? null : 'dialog');
        if (kind(task) === 'video') {
          await ready();
          assert(await page.locator('#clip-description').isVisible());
          assert.equal(await page.locator('#clip-description').textContent(), await page.locator(hash).getAttribute('data-description'));
          assert(await player.locator('video').evaluate(v => v.videoWidth >= 900 && v.duration > 9 && v.duration < 14 && v.paused), hash);
        } else if (kind(task) === 'sample') {
          const sample = page.locator('#start .example.' + task);
          assert(await sample.isVisible());
          await sample.locator('img').evaluateAll(list => Promise.all(list.map(i => i.decode())));
          if (task === 'refill') {
            await sample.locator('button').last().click();
            assert(await sample.locator('img').last().isVisible());
          }
        } else assert(await page.locator('#start .sample .answer ol').isVisible());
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
  await page.locator('#show-ocr').click();
  await page.locator('#features .topics a[href="#help-ocr"]').click();
  assert(await quickGuide.locator('kbd').first().isVisible());
  await quickGuide.locator('a[href="#help-ocr"]').click();
  await page.locator('#help-ocr[open]').waitFor();
  assert.equal(await page.locator('.filters').inputValue(), 'group-4');
  await page.setViewportSize({ width: 1280, height: 960 });
  if (screenshots) {
    await search.fill('OCR');
    await page.locator('#manual').screenshot({path: resolve(screenshots, `${t.lang}-manual.png`)});
    await page.locator('.search button').click();
  }
  const demo = page.getByRole('link', { name: t.watch });
  await demo.press('Enter');
  const dialog = page.getByRole('dialog', { name: t.video });
  assert(await dialog.isVisible());
  assert(await dialog.getByRole('button', { name: t.close }).isVisible());
  await page.waitForFunction(() => {
    const v = document.querySelector('dialog video');
    return v.currentTime > 0 && v.videoWidth > 0 && Math.abs(v.duration - 104) < .25;
  });
  await dialog.locator('video').evaluate(v => { v.currentTime = 50; });
  await page.waitForFunction(() => document.querySelector('dialog video').currentTime > 50.01);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.querySelector('dialog video').paused && document.activeElement.matches('.demo'));
  assert(!await dialog.isVisible());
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
  assert.equal(await page.locator('nav a:focus').textContent(), t.links[0]);
  await page.keyboard.press('Escape');
  assert(await page.locator('#menu:focus').count());
  for (const [i, section] of ['features', 'start', 'manual', 'faq'].entries()) {
    await menu.click();
    await page.getByRole('navigation').getByText(t.links[i], { exact: true }).click();
    await page.waitForURL(base + t.path + '#' + section);
    assert.equal(await menu.getAttribute('aria-expanded'), 'false');
  }
  await page.locator('.language').click();
  await page.waitForURL(base + t.alternate + '#faq');
  console.log(t.lang, 'keyboard, 24 demo entries, captions, manual, video, FAQ, compact menu and language links OK');
}

async function touch(browser, t) {
  const page = await visit(browser, t, { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
  await page.locator('#menu').tap();
  assert(await page.getByRole('navigation').isVisible());
  await page.locator('.platform').tap();
  assert(!await page.getByRole('navigation').isVisible());
  await page.locator('.switcher button').last().tap();
  assert(await page.locator('#demo-office-lake[aria-current=true]').count());
  await page.locator('.switcher button').first().tap();
  const picker = page.locator('.pick-task');
  await picker.tap();
  assert(await page.locator('#demo-office-feedback[aria-current=true]').isVisible());
  await page.keyboard.press('Escape');
  assert.equal(await picker.getAttribute('aria-expanded'), 'false');
  await page.route('**/assets/sample-after.png', route => route.fulfill({ status: 200, contentType: 'image/png', body: 'Bad file' }));
  await page.locator('#show-edit').tap();
  await page.locator('#features .sample .answer ol').waitFor();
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
  await page.route('**/assets/demo-brush.mp4', route => route.fulfill({ status: 200, contentType: 'text/html', body: 'Bad file' }));
  await picker.tap();
  await page.locator('#demo-study-brush').tap();
  await page.locator('#start .theater .error a[href="#manual"]').waitFor();
  await picker.tap();
  await page.locator('#demo-study-focus').tap();
  await page.locator('#demo-study-focus[aria-current=true]').waitFor({state: 'attached'});
  await page.waitForFunction(() => document.querySelector('#start .theater.playing'));
  await page.route('**/assets/workflow.mp4', route => route.fulfill({ status: 200, contentType: 'text/html', body: 'Bad file' }));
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
    await page.close();
    await touch(browser, t);
    const basic = await visit(browser, t, { javaScriptEnabled: false, viewport: { width: 320, height: 720 } });
    assert(await basic.getByRole('navigation').isVisible());
    assert.equal(await basic.locator('.lesson:visible').count(), 24);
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
