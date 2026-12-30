import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { adapters } from '../adapter.mjs';

const accountId = '1'.repeat(32), zone = '2'.repeat(32), workerId = '3'.repeat(32);
const hostname = 'otter.aiaimimi.com', worker = 'prod-notterweb', origin = `https://${hostname}`;
const old = { applicationVersion: '0.0.9', sourceSha: 'a'.repeat(40) };
const { version } = JSON.parse(await readFile(new URL('../manifest.json', import.meta.url)));
const current = { applicationVersion: version, sourceSha: 'b'.repeat(40) };
const id = number => `00000000-0000-0000-0000-${String(number).padStart(12, '0')}`;
const headers = '/*\n  X-Content-Type-Options: nosniff\n  Cache-Control: no-cache, no-transform\n';
const module = { name: '_headers', content_type: 'text/plain', content_base64: Buffer.from(headers).toString('base64') };
const config = { html_handling: 'auto-trailing-slash', not_found_handling: '404-page' };
const health = release => JSON.stringify({ service: 'notterweb', revision: release.sourceSha, version: release.applicationVersion });

export function request(action) {
  return {
    schemaVersion: 3, taskId: 'dc-' + '6'.repeat(32), applicationId: 'notterweb', repository: 'aiaimimi0920/NOtterWeb',
    action, ...current, environment: 'prod', configuration: { accountId, worker, origin },
    previous: action === 'deploy' ? null : ['update', 'preview'].includes(action) ? old : current,
  };
}

export function files() {
  return new Map(Object.entries({
    '/index.html': '主页', '/en/index.html': 'Home', '/404.html': 'Missing', '/health.json': health(current),
    '/assets/site.css': 'body {}', '/assets/workflow.mp4': '\x00\x01', '/_headers': headers,
  }).map(([path, text]) => [path, Buffer.from(text)]));
}

export function fixture(action, intercept = () => {}) {
  const input = request(action), log = [], writes = [];
  const installed = { name: worker, id: workerId, subdomain: { enabled: false, previews_enabled: false } };
  const binding = { service: worker, environment: 'production', hostname, id: '4'.repeat(32), zone_id: zone, enabled: true, previews_enabled: false };
  const first = { id: id(1), annotations: { 'workers/message': `notterweb@0.0.9:${old.sourceSha}` },
    assets: { config }, bindings: [], modules: [module], urls: [] };
  const state = {
    row: action === 'update' ? installed : null, bindings: action === 'update' ? [binding] : [], dns: [],
    versions: action === 'update' ? [first] : [], live: action === 'update' ? id(1) : null,
    release: action === 'update' ? old : current, pending: new Map(), files: files(),
  };
  if (action === 'repair') {
    input.previous = old;
    input.context = { repairId: 'finish-install', errorCode: 'SDK_WRITE_UNCONFIRMED',
      parentTaskId: 'dc-' + '8'.repeat(32), parentRunId: 42, requestDigest: 'a'.repeat(64), resultDigest: 'c'.repeat(64) };
    delete first.bindings;
    state.row = { ...installed, deployed_on: '2026-01-01' };
    state.versions = [structuredClone(first)];
    state.live = first.id;
    state.release = old;
  }
  const ok = result => Response.json({ success: true, result, errors: [] });
  async function fetch(url, init) {
    assert.equal(init.redirect, 'error');
    init.signal.throwIfAborted();
    const { method } = init;
    const body = typeof init.body === 'string' ? JSON.parse(init.body) : init.body;
    const base = `https://api.cloudflare.com/client/v4`;
    const path = url.replace(`${base}/accounts/${accountId}/workers`, '').replace(base, '');
    log.push(path);
    if (method !== 'GET') writes.push(path);
    if (path.startsWith(origin + '/')) {
      assert.equal(method, 'GET');
      assert.equal(init.headers, undefined);
      const override = intercept({ path, method, body, state, ok });
      if (override) return override;
      const suffix = path.slice(origin.length);
      const file = ({ '/': '/index.html', '/en/': '/en/index.html', '/notterweb-sba-missing': '/404.html' })[suffix] ?? suffix;
      const mime = { html: 'text/html', json: 'application/json', css: 'text/css', mp4: 'video/mp4' }[file.split('.').at(-1)];
      assert(mime, `unexpected public URL: ${suffix}`);
      return new Response(file === '/health.json' ? health(state.release) : state.files.get(file), {
        status: file === '/404.html' ? 404 : 200,
        headers: { 'content-type': mime, 'x-content-type-options': 'nosniff', 'cache-control': 'no-cache, no-transform' },
      });
    }
    assert(url.startsWith(base + '/'));
    assert.equal(init.headers.authorization, path.startsWith('/assets/upload') ? 'Bearer session' : 'Bearer mock');
    const override = intercept({ path, method, body, state, ok });
    if (override) return override;
    if (path === `/zones?name=aiaimimi.com&account.id=${accountId}`) return ok([{ name: 'aiaimimi.com', status: 'active', account: { id: accountId }, id: zone }]);
    if (path === `/zones/${zone}/dns_records?name=${hostname}`) return ok(state.dns);
    if (path === `/zones/${zone}/workers/routes`) return ok([]);
    if (path === `/domains?hostname=${hostname}`) return ok(state.bindings.filter(row => row.hostname === hostname));
    if (path === `/domains?service=${worker}`) return ok(state.bindings.filter(row => row.service === worker));
    if (path === '/workers?per_page=100') return ok(state.row ? [state.row] : []);
    if (path === '/workers' && method === 'POST') {
      assert.equal(state.row, null);
      assert.deepEqual(body, { name: worker, subdomain: installed.subdomain });
      state.row = installed;
      return ok(installed);
    }
    if (path === `/workers/${worker}`) return ok(state.row);
    if (path === `/scripts/${worker}/deployments`) return ok({ deployments: [
      { id: state.live === id(1) ? id(4) : id(5), versions: [{ version_id: state.live, percentage: 100 }] },
    ] });
    if (path === `/scripts/${worker}/assets-upload-session` && method === 'POST') {
      assert.deepEqual(Object.keys(body.manifest).sort(), [...state.files.keys()].filter(p => p !== '/_headers').sort());
      for (const [file, { hash, size }] of Object.entries(body.manifest)) {
        assert.match(hash, /^[a-f0-9]{32}$/);
        assert.equal(size, state.files.get(file).length);
        state.pending.set(hash, state.files.get(file));
      }
      const list = [...state.pending.keys()];
      return ok({ jwt: 'session', buckets: [list.slice(0, 1), list.slice(1)] });
    }
    if (path === '/assets/upload?base64=true' && method === 'POST') {
      assert(body instanceof FormData);
      for (const [hash, blob] of body) {
        assert.equal(blob.name, hash);
        assert.equal(await blob.text(), state.pending.get(hash).toString('base64'));
        state.pending.delete(hash);
      }
      return ok(state.pending.size ? {} : { jwt: 'complete' });
    }
    const versions = `/workers/${workerId}/versions`;
    if (path.startsWith(versions + '/') && method === 'GET') {
      assert(path.endsWith('?include=modules'));
      const name = path.split('?')[0].split('/').at(-1);
      return ok(name === 'latest' ? state.versions.at(-1) : state.versions.find(row => row.id === name));
    }
    if (path === versions + '/latest?deploy=false' && method === 'PATCH') {
      assert.equal(init.headers['content-type'], 'application/merge-patch+json');
      assert.deepEqual(Object.keys(body), ['annotations']);
      assert.equal(state.live, first.id);
      state.versions.push({ ...first, ...body, id: id(2) });
      return ok(state.versions.at(-1));
    }
    if (path === versions + '?deploy=true' && method === 'POST') {
      assert.deepEqual(body.modules, [module]);
      assert(!body.main_module);
      assert.deepEqual(body.bindings, []);
      assert.deepEqual(body.assets, { config, jwt: 'complete' });
      assert.deepEqual(body.annotations, { 'workers/message': `notterweb@${version}:${current.sourceSha}` });
      state.live = id(3);
      state.release = current;
      state.versions.push({ ...body, id: state.live, urls: [] });
      return ok(state.versions.at(-1));
    }
    if (path === `/scripts/${worker}/domains/records` && method === 'PUT') {
      assert.deepEqual(state.bindings, []);
      assert.deepEqual(body, { origins: [{ hostname, enabled: true, previews_enabled: false }],
        override_scope: false, override_existing_origin: false, override_existing_dns_record: false });
      state.bindings = [binding];
      return ok([]);
    }
    assert.fail(`unexpected request: ${method} ${path}`);
  }
  const adapter = adapters(async ({ revision }) => {
    assert.equal(revision, current.sourceSha);
    return state.files;
  }, fetch, async () => {});
  const ctx = { request: input, signal: new AbortController().signal, remainingMs: () => 120000,
    secret: name => { assert.notEqual(action, 'verify'); assert.equal(name, 'CLOUDFLARE_API_TOKEN'); return 'mock'; } };
  const run = async () => {
    for (const step of adapter[action].steps) {
      await step.probe?.(ctx);
      await step.run(ctx);
      await step.probe?.(ctx);
    }
    return adapter[action].verify(ctx);
  };
  return { request: input, adapter, state, log, writes, run };
}
