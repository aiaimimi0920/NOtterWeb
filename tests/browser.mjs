// Optional: use an existing Playwright installation and installed Chrome. Never installs browsers.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { prepare, verifySite } from '../.sba/assets.mjs';
import { build } from '../scripts/build.mjs';
import { previewServer } from '../scripts/serve.mjs';
import { languages, origin } from '../src/content.mjs';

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
  assert(await page.getByRole('link', { name: t.download, exact: true }).isVisible());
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
      const [primary, demo] = [...document.querySelectorAll('.button')].map(a => a.getBoundingClientRect());
      if (innerWidth > 370 && primary.top !== demo.top) list.push('button wrap');
      for (const el of document.querySelectorAll('a, button, summary')) {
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
  const group = page.getByRole('group', { name: t.toolbox });
  for (const name of [...t.tools.slice(1), t.tools[0]]) {
    const control = group.getByRole('button', { name, exact: true });
    await control.press('Enter');
    const effect = await control.getAttribute('data-effect');
    assert.equal(await control.getAttribute('aria-pressed'), 'true');
    assert.equal(await group.getByRole('button', { pressed: true }).count(), 1);
    assert(await page.locator(effect === 'scan' ? '.loupe' : `.mark-${effect}`).isVisible());
  }
  const demo = page.getByRole('link', { name: t.watch });
  await demo.press('Enter');
  const dialog = page.getByRole('dialog', { name: t.video });
  assert(await dialog.isVisible());
  assert(await dialog.getByRole('button', { name: t.close }).isVisible());
  await page.waitForFunction(() => {
    const v = document.querySelector('video');
    return v.currentTime > 0 && v.videoWidth > 0 && Math.abs(v.duration - 104) < .25;
  });
  await page.locator('video').evaluate(v => { v.currentTime = 50; });
  await page.waitForFunction(() => document.querySelector('video').currentTime > 50.01);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.querySelector('video').paused && document.activeElement.matches('.demo'));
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
  for (const [i, section] of ['features', 'release', 'start', 'faq'].entries()) {
    await menu.click();
    await page.getByRole('navigation').getByText(t.links[i], { exact: true }).click();
    await page.waitForURL(base + t.path + '#' + section);
    assert.equal(await menu.getAttribute('aria-expanded'), 'false');
  }
  await page.locator('.language').click();
  await page.waitForURL(base + t.alternate + '#faq');
  console.log(t.lang, 'keyboard, toolbar, video, FAQ, compact menu and language links OK');
}

async function touch(browser, t) {
  const page = await visit(browser, t, { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
  await page.locator('#menu').tap();
  assert(await page.getByRole('navigation').isVisible());
  await page.locator('.platform').tap();
  assert(!await page.getByRole('navigation').isVisible());
  await page.locator('[data-effect="pin"]').tap();
  assert(await page.locator('.mark-pin').isVisible());
  await page.route('**/assets/workflow.mp4', route => route.fulfill({ status: 200, contentType: 'text/html', body: 'Bad file' }));
  await page.locator('.demo').tap();
  await page.getByRole('alert').waitFor();
  assert(await page.getByRole('alert').getByRole('link', { name: t.guide }).isVisible());
  await page.getByRole('button', { name: t.close }).tap();
  assert(!await page.getByRole('dialog').isVisible());
  await page.close();
  console.log(t.lang, 'touch navigation, pin preview, demo error and accessible fallback OK');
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
