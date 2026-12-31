import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import { build, headers } from '../scripts/build.mjs';
import { groups, handbook, roles } from '../src/handbook.mjs';
import { playlists, legacy, demoAssets, films, filmId, filmURL, tourURL, sampleIds } from '../src/demos.mjs';
import { lines } from '../scripts/films/lines.mjs';
import { archivedFeatures, explorer, sampleAssets } from '../src/explore.mjs';
import { tips } from '../src/guide.mjs';
import { previewServer } from '../scripts/serve.mjs';
import { checksum, docs, languages, origin, release, repo, zip } from '../src/content.mjs';
import { origin as permittedOrigin, prepare, verifySite } from '../.sba/assets.mjs';

const files = await build();
const text = key => files.get(key).toString();
const clips = 'brush chart circle cover feedback focus lake measure review ruler sketch spot stamp'.split(' ');

test('build is deterministic, only includes public files and rejects arbitrary revision data', async () => {
  assert.deepEqual([...files.keys()].sort(), ['/404.html', '/_headers', ...demoAssets.map(name => '/assets/' + name),
    '/assets/notice.txt', '/assets/otter.svg', ...sampleAssets.map(name => '/assets/' + name),
    '/assets/site.css', '/assets/site.js', '/en/index.html', '/health.json', '/index.html'].sort());
  const second = await build();
  for (const [key, data] of files) assert(data.equals(second.get(key)), key);
  await assert.rejects(build({ revision: '../private' }), /Invalid revision/);
  assert.equal(JSON.parse(text('/health.json')).revision, 'local');
  assert.equal(files.get(tourURL(0)).toString('ascii', 4, 8), 'ftyp');
  for (const t of languages) assert.doesNotMatch(text(`${t.path}index.html`), /lakeside\.png/);
});

test('each manual topic and every archived clip has distinct localized, fast-start MP4 masters', () => {
  assert.deepEqual(Object.keys(lines).sort(), [...films].sort());
  assert.equal(new Set(Object.keys(handbook).map(topic => filmId(topic))).size, 64);
  const pairs = [...films.map(id => [filmURL(id,0), filmURL(id,1)]), [tourURL(0),tourURL(1)]];
  assert.equal(new Set(pairs.flat()).size, pairs.length * 2);
  for (const pair of pairs) {
    assert(!files.get(pair[0]).equals(files.get(pair[1])));
    for (const [k, path] of pair.entries()) {
      const bytes = files.get(path);
      assert.equal(bytes.toString('ascii', 4, 8), 'ftyp');
      assert(bytes.length < 512 * 1024 && bytes.indexOf('moov') > 0 && bytes.indexOf('moov') < bytes.indexOf('mdat'));
      assert(text(languages[k].path + 'index.html').includes(path));
      assert(!text(languages[1-k].path + 'index.html').includes(path));
    }
  }
  for (const [zh,en] of Object.values(lines)) {
    assert.match(zh,/\p{Script=Han}/u);
    assert.doesNotMatch(en,/\p{Script=Han}/u);
    for(const row of [zh,en]) assert.equal(row.split('|').filter(Boolean).length,3);
  }
  for (const [k,t] of languages.entries()) {
    const html = text(t.path + 'index.html');
    assert.equal(html.match(/class="text-link watch-topic"/g).length,64);
    for (const topic of Object.keys(handbook)) {
      const section = html.split('id="help-' + topic + '"')[1].split('</details>')[0];
      assert(section.includes('href="' + filmURL(filmId(topic), k) + '"'));
    }
  }
});

test('role playlists use local native clips and provide text alternatives in both languages', () => {
  assert.deepEqual(Object.keys(playlists), roles.map(([id]) => id));
  assert.deepEqual(new Set(Object.values(legacy).flat().map(([id]) => id)), new Set(clips));
  for (const [role, list] of Object.entries(legacy)) {
    assert.equal(list.length, 6);
    assert.equal(new Set(list.map(([id]) => id)).size, 6);
    for (const [id, zh, en] of list) {
      for (const t of languages) {
        const html = text(`${t.path}index.html`);
        assert(html.includes(`id="demo-${role}-${id}"`));
        const task = playlists[role].find(item => item[0] === id) ?? [id,zh,en];
        assert(html.includes(task[t.lang === 'en' ? 2 : 1]));
        assert(html.includes('href="' + filmURL('clip-' + id, t.lang === 'en') + '" data-description="'));
      }
    }
  }
});

test('six feature views and four role paths point to the intended example and handbook entry', () => {
  assert.deepEqual(explorer.map(item => item[0]), ['pins', 'mark', 'ocr', 'capture', 'mask', 'record']);
  assert.equal(groups.length, 12);
  assert.equal(Object.keys(handbook).length, 64);
  for (const name of sampleAssets) assert.equal(files.get(`/assets/${name}`).readUInt32BE(0), 0x89504e47);
  for (const t of languages) {
    const html = text(`${t.path}index.html`);
    const check = (anchor, id, topic) => {
      assert(handbook[topic]);
      const href = filmURL(filmId(topic,id), t.lang === 'en');
      const lesson = html.split('id="' + anchor + '"')[1].split('>')[0];
      assert(lesson.includes('data-task="' + id + '" data-topic="' + topic + '"'));
      assert(lesson.includes('href="' + href + '"'), anchor);
      if (sampleIds.includes(id)) assert(html.includes('<template id="sample-' + id + '">'));
    };
    for (const [id,, sample, topic] of [...explorer, ...archivedFeatures]) check(`show-${id}`, sample, topic);
    assert.equal((html.match(/class="display"/g) ?? []).length, 1);
    assert.equal((html.match(/class="button primary"/g) ?? []).length, 1);
    for (const [role, list] of Object.entries(playlists)) {
      assert.equal(new Set(list.map(([id]) => id)).size, 6);
      for (const [id,,, topic] of list) check(`demo-${role}-${id}`, id, topic);
    }
  }
});

test('tips have bilingual cues, stable links and no-script links to the matching video', () => {
  assert.deepEqual(tips.map(([id]) => id), ['shake', 'edge', 'pass', 'repeat', 'silent', 'save']);
  for (const [k, t] of languages.entries()) {
    const html = text(`${t.path}index.html`);
    assert(html.includes('href="#tips" data-role="tips"'));
    for (const [id, labels, cues] of tips) {
      assert(handbook[id][k]);
      assert(html.split('id="tip-' + id + '"')[1].split('>')[0].includes(filmURL(id,k)));
      assert(html.includes(`data-cue="${cues[k]}"`) && html.includes(labels[k]));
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
  const video = tourURL(0);
  const getRange = range => fetch(base + video, { headers: { range } });
  const part = await getRange('bytes=4-7');
  assert.equal(part.status, 206);
  assert.equal(part.headers.get('content-range'), `bytes 4-7/${files.get(video).length}`);
  assert.equal(await part.text(), 'ftyp');
  assert.equal((await getRange('bytes=10000000-')).status, 416);
});
