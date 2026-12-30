import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { fixture, files, request } from './fixture.mjs';
import { prepare, upload } from '../assets.mjs';
import { build, headers } from '../../scripts/build.mjs';

const json = async name => JSON.parse(await readFile(new URL(`../${name}.json`, import.meta.url)));

test('the site builder produces uploadable files; _headers is configuration, never a public asset', async () => {
  const release = { sourceSha: 'f'.repeat(40), applicationVersion: (await json('manifest')).version };
  const built = await build({ revision: release.sourceSha });
  const { manifest, modules, expectedHeaders } = prepare(built, release);
  assert.equal(Object.keys(manifest).length, built.size - 1);
  assert(!('/_headers' in manifest));
  assert.equal(modules[0].content_base64, built.get('/_headers').toString('base64'));
  assert.equal(expectedHeaders.get('cache-control'), 'no-cache, no-transform');
  for (const [name, value] of Object.entries(headers)) assert.equal(expectedHeaders.get(name), value);
});

test('deploy creates only the private-by-default Worker, assets version and protected custom domain', async () => {
  const f = fixture('deploy');
  assert.deepEqual((await f.run()).checks, [{ id: 'service-ready', passed: true }]);
  assert.deepEqual(f.writes.map(path => path.replace(/\/[a-f0-9]{32}\//, '/id/')), [
    '/workers', '/scripts/prod-notterweb/assets-upload-session', '/assets/upload?base64=true', '/assets/upload?base64=true',
    '/workers/id/versions?deploy=true', '/scripts/prod-notterweb/domains/records',
  ]);
});

test('update checks the active release, keeps a non-routed copy and never rebinds the domain', async () => {
  const f = fixture('update');
  const { checks } = await f.run();
  assert.deepEqual(checks.map(row => row.id), ['backup-created', 'data-preserved', 'service-ready']);
  assert(checks.every(row => row.passed));
  assert.equal(f.state.versions.length, 3);
  assert.equal(f.state.live, f.state.versions.at(-1).id);
  assert(f.writes.at(-2).endsWith('latest?deploy=false'));
  assert(f.writes.at(-1).endsWith('versions?deploy=true'));
  assert(!f.writes.some(path => path.includes('/domains')));
});

test('repair preserves the authenticated parent and binds only an unused hostname', async () => {
  const f = fixture('repair');
  const { checks } = await f.run();
  assert.deepEqual(checks.map(c => c.id), ['repair-completed', 'data-preserved', 'unchanged-resources-verified', 'service-ready']);
  assert.ok(checks.every(c => c.passed));
  assert.equal(f.state.versions.length, 2);
  assert.ok(!f.writes.includes('/workers'));
  assert.equal(f.writes.at(-1), '/scripts/prod-notterweb/domains/records');
  for (const change of [
    x => { x.request.previous = request('deploy'); },
    x => { x.request.context.errorCode = 'OTHER'; },
    x => { x.state.versions[0].bindings = null; },
    x => { x.state.versions[0].bindings = [{ type: 'secret_text' }]; },
    x => { x.state.versions[0].assets.config.run_worker_first = true; },
    x => { x.state.versions[0].modules[0].content_base64 = 'drift'; },
    x => { x.state.dns.push({ type: 'TXT' }); },
    x => { x.state.bindings.push({ service: 'prod-notterweb' }); },
  ]) {
    const other = fixture('repair');
    change(other);
    await assert.rejects(other.run());
    assert.deepEqual(other.writes, []);
  }
});

test('preserve-html requires the previous health, headers and binding and never changes DNS', async () => {
  function installed() {
    const f = fixture('repair');
    Object.assign(f.request.context, { repairId: 'preserve-html', errorCode: 'SDK_VERIFICATION_FAILURE' });
    f.state.bindings = fixture('update').state.bindings;
    const old = f.state.files.get('/_headers').toString().replace(', no-transform', '');
    f.state.versions[0].modules[0].content_base64 = Buffer.from(old).toString('base64');
    return f;
  }
  const f = installed();
  const binding = structuredClone(f.state.bindings);
  assert.equal((await f.run()).checks.filter(c => c.passed).length, 4);
  assert.deepEqual(f.state.bindings, binding);
  assert(!f.writes.some(path => path.includes('/domains') || path.includes('/zones')));
  assert.equal(f.state.versions.length, 2);
  for (const change of [
    x => { x.state.bindings = []; }, x => { x.state.bindings[0].service = 'other'; },
    x => { x.request.context.errorCode = 'SDK_WRITE_UNCONFIRMED'; },
    x => { x.state.versions[0].modules[0].content_base64 = 'drift'; }, x => { x.state.release = request('deploy'); },
  ]) {
    const other = installed();
    change(other);
    await assert.rejects(other.run());
    assert.deepEqual(other.writes, []);
  }
});

test('verify is tokenless and checks all bytes, both directories and the 404 page', async () => {
  const f = fixture('verify');
  await f.run();
  assert.equal(f.log.length, files().size - 1);
  assert(f.log.every(path => path.startsWith('https://otter.aiaimimi.com/')));
  for (const response of [new Response('wrong', { headers: { 'content-type': 'text/html' } }), Response.redirect('https://example.invalid')]) {
    const bad = fixture('verify', ({ path }) => path.endsWith('/en/') ? response : null);
    await assert.rejects(bad.run(), /PUBLIC_.*MISMATCH|RESPONSE_TOO_LARGE/);
  }
});

test('unsupported actions and foreign targets fail before any provider or public call', async () => {
  for (const action of ['preview', 'destroy-preview']) {
    const f = fixture(action);
    await assert.rejects(f.run(), /NOTTERWEB_PRODUCTION_ONLY/);
    assert.deepEqual(f.log, []);
  }
  for (const change of [{ environment: 'stage' }, { repository: 'other/NOtterWeb' }, { origin: 'https://preview.workers.dev' },
    { worker: 'test-notterweb' }, { accountId: '../zones' }, { extra: 'wrong' }]) {
    const f = fixture('deploy');
    Object.assign('environment' in change || 'repository' in change ? f.request : f.request.configuration, change);
    await assert.rejects(f.run(), /NOTTERWEB_PRODUCTION_ONLY/);
    assert.deepEqual(f.log, []);
  }
});

test('occupied DNS, Worker, alias and incomplete or denied inventory never authorize a write', async () => {
  for (const [path, reply] of [
    ['/dns_records?', () => [{ type: 'CNAME' }]], ['/workers?', () => [{ name: 'prod-notterweb' }]],
    ['/workers/routes', () => [{ pattern: 'https://*.aiaimimi.com/*', script: 'other' }]],
    ['/domains?service=', () => [{ hostname: 'unrelated.invalid' }]], ['/domains?hostname=', () => [{ service: 'foreign' }]],
    ['/workers?', () => Response.json({ success: true, result: [], result_info: { total_count: 1 } })],
    ['/zones?', () => new Response('', { status: 403 })],
  ]) {
    const f = fixture('deploy', ({ path: url, ok }) => {
      if (url.includes(path)) { const value = reply(); return value instanceof Response ? value : ok(value); }
    });
    await assert.rejects(f.run());
    assert.deepEqual(f.writes, []);
  }
});

test('update refuses drift, arbitrary bindings, ambiguous traffic and a stale public release', async () => {
  for (const change of [
    s => { s.row.subdomain.previews_enabled = true; }, s => { s.row.subdomain.enabled = true; },
    s => { s.versions[0].bindings = [{ type: 'kv_namespace' }]; }, s => { s.versions[0].main_module = 'index.js'; },
    s => { s.versions[0].annotations = {}; }, s => { s.versions[0].id = 'stale'; }, s => { s.release = request('deploy'); },
    s => { s.bindings.push({ ...s.bindings[0], hostname: 'foreign.invalid' }); },
    s => { s.bindings[0].service = 'someone-else'; }, s => { s.bindings[0].previews_enabled = true; },
    s => { s.versions[0].urls.push('https://preview.invalid'); },
  ]) {
    const f = fixture('update');
    change(f.state);
    await assert.rejects(f.run());
    assert.deepEqual(f.writes, []);
  }
  const split = fixture('update', ({ path, ok }) => path.endsWith('/deployments') ? ok({ deployments: [{ versions: [{ percentage: 50 }] }] }) : null);
  await assert.rejects(split.run(), /AMBIGUOUS_DEPLOYMENT/);
  assert.deepEqual(split.writes, []);
});

test('malformed builds, unknown uploads and missing upload receipts are rejected; dedup hits use the session JWT', async () => {
  const input = request('deploy');
  for (const [path, bytes] of [['/health.json', '{}'], ['/assets/../secret.txt', 'x'], ['/_headers', ''], ['/x.json', '1']]) {
    assert.throws(() => prepare(files().set(path, Buffer.from(bytes)), input));
  }
  const site = prepare(files(), input);
  const hit = await upload(async () => ({ jwt: 'cached', buckets: [] }), site);
  assert.equal(hit.jwt, 'cached');
  await assert.rejects(upload(async () => ({ jwt: 'session', buckets: [['unknown']] }), site), /INVALID_UPLOAD_HASH/);
  const f = fixture('deploy', ({ path, ok }) => path.startsWith('/assets/upload') ? ok({}) : null);
  await assert.rejects(f.run(), /MISSING_UPLOAD_RECEIPT/);
  assert(!f.writes.some(path => path.includes('/versions')));
});

test('a changed domain during staging or a failed backup prevents the new version from going live', async () => {
  for (const mode of ['domain', 'backup']) {
    const f = fixture('update', ({ path, state }) => {
      if (mode === 'domain' && path.endsWith('assets-upload-session')) state.bindings[0].id = '9'.repeat(32);
      if (mode === 'backup' && path.endsWith('latest?deploy=false')) return new Response('', { status: 500 });
    });
    await assert.rejects(f.run());
    assert(!f.writes.some(path => path.endsWith('deploy=true')));
  }
});

const root = process.env.SPRINGBOK_ROOT;
test('SpringBok first-install plan selects otter from the registered zone and only two production targets', { skip: !root }, async () => {
  const { deploymentInput, automaticConfiguration, deploymentTargets } = await import(pathToFileURL(resolve(root, 'cloud/deployment-contract.mjs')).href);
  const declaration = await json('deployment');
  const { configuration, repository, sourceSha } = request('deploy');
  const ref = n => ({ id: `00000000-0000-4000-8000-00000000000${n}`, revision: 1 });
  const plan = deploymentInput({ action: 'preview', repository, sourceSha, github: ref(1), cloudflare: ref(2),
    environment: 'prod', values: {}, resources: {}, domains: { origin: { resource: ref(3), subdomain: 'otter' } } });
  const { accountId } = configuration;
  const accounts = { runtime: { accountId } };
  // Substitute only the vault's authenticated zone lookup; no registration IDs or tokens are needed offline.
  const values = { ...plan.values, origin: `https://${plan.domains.origin.subdomain}.aiaimimi.com` };
  const resolved = automaticConfiguration(declaration, values, plan.resources, accounts, plan.environment);
  assert.deepEqual(resolved, configuration);
  assert.deepEqual(deploymentTargets(declaration, resolved), [
    { kind: 'worker', value: 'prod-notterweb', accountId },
    { kind: 'domain', value: 'https://otter.aiaimimi.com', accountId },
  ]);
  assert.throws(() => automaticConfiguration(declaration, {}, {}, accounts, 'prod'));
});

test('optional SpringBok contract: generated targets, real SDK checkpoints and failure classifications', { skip: !root }, async () => {
  const local = file => import(pathToFileURL(resolve(root, file)).href);
  const { executeApplication } = await local('sdk/application.mjs');
  const manifest = await json('manifest');
  const { configuration } = request('deploy');
  for (const action of ['preview', 'destroy-preview']) {
    const f = fixture(action);
    const { accountId, worker } = configuration;
    const inventory = name => [{ accountId, kind: 'worker', key: 'worker', name, remoteId: name }];
    const base = { instanceId: 'dc-' + '7'.repeat(32), resultDigest: 'e'.repeat(64) };
    const resources = inventory('test-notterweb');
    f.request.environment = 'test';
    f.request.context = action === 'preview' ? {
      source: { ...base, ...f.request.previous, environment: 'prod', configuration, taskId: 'dc-' + '8'.repeat(32), resources: inventory(worker) },
      resources, urls: [],
    } : { ...base, previewTaskId: 'dc-' + '9'.repeat(32), resources };
    const result = await executeApplication({ manifest, request: f.request, adapter: f.adapter, environment: {} });
    assert.equal(result.status, 'failed');
    assert.equal(result.diagnostics.failedStep, `${action}-disabled`);
    assert.equal(result.diagnostics.effects, 'NONE');
    assert.deepEqual(f.log, []);
  }
  for (const [action, expected, effects, intercept] of [
    ['deploy', 'succeeded', 'COMMITTED'], ['update', 'succeeded', 'COMMITTED'], ['verify', 'succeeded', 'NONE'],
    ['repair', 'succeeded', 'COMMITTED'],
    ['deploy', 'failed', 'NONE', ({ path }) => path.startsWith('/zones?') ? new Response('', { status: 403 }) : null],
    ['deploy', 'unknown', 'POSSIBLE', ({ path }) => path.endsWith('deploy=true') ? new Response('mock', { status: 502 }) : null],
    ['update', 'unknown', 'POSSIBLE', ({ path, state, ok }) => state.versions.length === 3 && path.includes('/versions/latest?include') ? ok({}) : null],
    ['deploy', 'failed', 'COMMITTED', ({ path }) => path.endsWith('/health.json') ? new Response('', { status: 502 }) : null],
  ]) {
    const f = fixture(action, intercept), journal = [];
    const result = await executeApplication({ manifest, request: f.request, adapter: f.adapter,
      environment: action === 'verify' ? {} : { CLOUDFLARE_API_TOKEN: 'mock' }, checkpoint: event => journal.push(event) });
    assert.equal(result.status, expected, JSON.stringify(result));
    assert.equal(result.diagnostics.effects ?? journal.at(-1)?.effects, effects);
    assert.doesNotMatch(JSON.stringify([journal, result]), /mock|Bearer/);
    if (expected === 'succeeded' && action !== 'verify') {
      assert.deepEqual(journal.at(-1).resources.map(row => row.key), ['target-0', 'target-1']);
      assert.notDeepEqual(journal.at(-2).resources, journal.at(-1).resources);
    }
  }
});
