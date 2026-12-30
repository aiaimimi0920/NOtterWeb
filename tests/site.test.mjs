import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import { build, headers } from '../scripts/build.mjs';
import { groups, handbook, roles } from '../src/handbook.mjs';
import { playlists, legacy, kind } from '../src/demos.mjs';
import { explorer, sampleAssets } from '../src/explore.mjs';
import { previewServer } from '../scripts/serve.mjs';
import { checksum, docs, languages, origin, release, repo, zip } from '../src/content.mjs';
import { origin as permittedOrigin, prepare, verifySite } from '../.sba/assets.mjs';

const files = await build();
const text = key => files.get(key).toString();
const clips = 'brush chart circle cover feedback focus lake measure review ruler sketch spot stamp'.split(' ');

test('build is deterministic, only includes public files and rejects arbitrary revision data', async () => {
  assert.deepEqual([...files.keys()].sort(), ['/404.html', '/_headers', ...clips.map(id => `/assets/demo-${id}.mp4`),
    '/assets/lakeside.png', '/assets/notice.txt', '/assets/otter.svg',
    ...sampleAssets.map(name => `/assets/${name}`).sort(),
    '/assets/site.css', '/assets/site.js', '/assets/workflow.mp4', '/en/index.html', '/health.json', '/index.html']);
  const second = await build();
  for (const [key, data] of files) assert(data.equals(second.get(key)), key);
  await assert.rejects(build({ revision: '../private' }), /Invalid revision/);
  assert.equal(JSON.parse(text('/health.json')).revision, 'local');
  assert.equal(files.get('/assets/workflow.mp4').toString('ascii', 4, 8), 'ftyp');
  const lake = files.get('/assets/lakeside.png');
  assert.equal(lake.readUInt32BE(0), 0x89504e47);
  assert.deepEqual([lake.readUInt32BE(16), lake.readUInt32BE(20)], [1920, 1200]);
});

test('role playlists use local native clips and provide text alternatives in both languages', () => {
  assert.deepEqual(Object.keys(playlists), roles.map(([id]) => id));
  assert.deepEqual(new Set(Object.values(legacy).flat().map(([id]) => id)), new Set(clips));
  for (const [role, list] of Object.entries(legacy)) {
    assert.equal(list.length, 6);
    assert.equal(new Set(list.map(([id]) => id)).size, 6);
    for (const [id, zh, en] of list) {
      const mp4 = files.get(`/assets/demo-${id}.mp4`);
      assert.equal(mp4.toString('ascii', 4, 8), 'ftyp');
      assert(mp4.length < 512 * 1024 && mp4.indexOf('moov') < mp4.indexOf('mdat'));
      for (const t of languages) {
        const html = text(`${t.path}index.html`);
        assert(html.includes(`id="demo-${role}-${id}"`));
        const task = playlists[role].find(item => item[0] === id) ?? [id,zh,en];
        assert(html.includes(task[t.lang === 'en' ? 2 : 1]));
        assert.match(html, new RegExp(`demo-${id}.mp4" data-description="[^"]+"`));
      }
    }
  }
});

test('six feature views and four role paths point to the intended example and handbook entry', () => {
  assert.equal(explorer.length, 6);
  assert.equal(groups.length, 12);
  assert.equal(Object.keys(handbook).length, 63);
  for (const name of sampleAssets) assert.equal(files.get(`/assets/${name}`).readUInt32BE(0), 0x89504e47);
  for (const t of languages) {
    const html = text(`${t.path}index.html`);
    const check = (anchor, id, topic) => {
      assert(handbook[topic]);
      assert.match(html, new RegExp(`id="${anchor}"[^>]+data-task="${id}" data-topic="${topic}" data-kind="${kind(id)}"`));
      if (kind(id) === 'sample') assert(html.includes(`<template id="sample-${id}">`));
    };
    for (const [id,, sample, topics] of explorer) check(`show-${id}`, sample, topics[0]);
    for (const [role, list] of Object.entries(playlists)) {
      assert.equal(new Set(list.map(([id]) => id)).size, 6);
      for (const [id,,, topic] of list) check(`demo-${role}-${id}`, id, topic);
    }
  }
});

test('four roles have six distinct bilingual guides each and retain all 18 original topics', () => {
  const ids = groups.flatMap(group => group.slice(2));
  assert.deepEqual(ids.sort(), Object.keys(handbook).sort());
  assert.equal(roles.length, 4);
  for (const [,,, ...topics] of roles) {
    assert.equal(topics.length, 6);
    assert.equal(new Set(topics).size, 6);
  }
  const tasks = 'feedback scroll cover ocr reference pages ruler palette contrast freeze record live tutorial bubble stamp gif stitch style'.split(' ');
  for (const topic of tasks) assert(ids.includes(topic));
  for (const id of ids) {
    assert.equal(handbook[id].length, 2);
    for (const [title, goal, steps, tip] of handbook[id]) {
      assert(title && goal && steps.length && steps.every(Boolean));
      if (tasks.includes(id)) assert(steps.length === 3 && tip);
    }
  }
  for (const t of languages) {
    const html = text(`${t.path}index.html`);
    assert.doesNotMatch(html, /data-effect|id="release"|undefined/);
    for (const id of ids) assert(html.includes(`id="help-${id}"`));
  }
});

test('both locales use the sole target host, local resources, real anchors and pinned Otter links', () => {
  assert.equal(origin, 'https://otter.aiaimimi.com');
  assert.equal(origin, permittedOrigin);
  for (const t of languages) {
    const html = text(`${t.path}index.html`);
    assert(html.includes(`<html lang="${t.lang}">`));
    assert(html.includes(`<link rel="canonical" href="${origin}${t.path}">`));
    assert(html.includes(`class="language" href="${t.alternate}"`));
    assert(html.includes(`class="button primary" href="${zip}"`));
    assert.match(checksum, /^[0-9a-f]{64}$/);
    assert(html.includes(checksum));
    assert.equal((html.match(/<h1>/g) ?? []).length, 1);
    const ids = Array.from(html.matchAll(/ id="([^"]+)"/g), m => m[1]);
    assert.equal(new Set(ids).size, ids.length);
    for (const [, id] of html.matchAll(/(?:href="#|aria-(?:labelledby|describedby|controls)=")([^"]+)"/g)) {
      assert(ids.includes(id), id);
    }
    const external = new Set();
    for (const [, target] of html.matchAll(/<a [^>]*?href="([^"]+)"/g)) {
      if (target.startsWith('https://')) external.add(target);
      else assert(target.startsWith('#') || target === t.alternate || files.has(target), target);
    }
    assert.deepEqual(external, new Set([repo, `${repo}/issues`, release, zip, `${zip}.sha256`,
      `${docs}/FEATURES.md`, `${docs}/guide/${t.guideFile}`, `${docs}/security/PRIVACY_POLICY.md`]));
  }
  for (const [file, bytes] of files) {
    if (!file.endsWith('.html')) continue;
    for (const [, path] of bytes.toString().matchAll(/(?: src|rel="(?:icon|stylesheet)" href)="([^"]+)"/g)) {
      assert(files.has(path), path);
    }
  }
  assert.doesNotMatch(text('/assets/site.css'), /@import|url\(/);
});

test('loopback preview matches the SpringBok public verifier and protects non-site files', async t => {
  const server = previewServer(files).listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  const local = (url, options) => {
    assert.equal(new URL(url).origin, origin);
    return fetch(base + new URL(url).pathname, options);
  };
  const { revision: sourceSha, version: applicationVersion } = JSON.parse(text('/health.json'));
  const site = prepare(files, { sourceSha, applicationVersion });
  const result = await verifySite(local, { request: { action: 'verify' }, signal: AbortSignal.timeout(10000) }, site);
  assert(result.passed);
  for (const path of ['/_headers', '/.sba/manifest.json', '/assets/../.git/config', '/src/content.mjs', '/unknown/']) {
    const res = await fetch(base + path);
    assert.equal(res.status, 404);
    assert.equal(await res.text(), text('/404.html'));
  }
  const redir = await fetch(base + '/en', { redirect: 'manual' });
  assert.equal(redir.headers.get('location'), '/en/');
  assert.equal((await fetch(base, { method: 'POST' })).status, 405);
  const head = await fetch(base, { method: 'HEAD' });
  for (const [key, value] of Object.entries(headers)) assert.equal(head.headers.get(key), value);
  assert.equal(await head.text(), '');
  const video = '/assets/workflow.mp4';
  const getRange = range => fetch(base + video, { headers: { range } });
  const part = await getRange('bytes=4-7');
  assert.equal(part.status, 206);
  assert.equal(part.headers.get('content-range'), `bytes 4-7/${files.get(video).length}`);
  assert.equal(await part.text(), 'ftyp');
  assert.equal((await getRange('bytes=10000000-')).status, 416);
});
