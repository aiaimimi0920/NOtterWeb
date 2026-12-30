import { createHash } from 'node:crypto';
import { extname } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

export const worker = 'prod-notterweb';
export const origin = 'https://otter.aiaimimi.com';
export const routing = { html_handling: 'auto-trailing-slash', not_found_handling: '404-page' };
const types = {
  '.html': 'text/html', '.json': 'application/json', '.txt': 'text/plain', '.css': 'text/css',
  '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp4': 'video/mp4',
};
const pages = { '/index.html': '/', '/en/index.html': '/en/', '/404.html': '/notterweb-sba-missing' };

export function requireThat(ok, code) {
  if (!ok) throw new Error(code);
}

export async function readBytes(response, limit) {
  const parts = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.byteLength;
    requireThat(size <= limit, 'RESPONSE_TOO_LARGE');
    parts.push(chunk);
  }
  return Buffer.concat(parts);
}

function checkHealth(bytes, release) {
  const data = JSON.parse(bytes);
  requireThat(data?.service === 'notterweb' && data.revision === release.sourceSha &&
    data.version === release.applicationVersion && Object.keys(data).length === 3, 'WRONG_RELEASE');
}

export function prepare(files, release) {
  const required = [...Object.keys(pages), '/health.json', '/_headers'];
  requireThat(files instanceof Map && required.every(path => files.has(path)), 'INCOMPLETE_BUILD');
  const manifest = {}, assets = new Map();
  for (const [path, bytes] of files) {
    requireThat(Buffer.isBuffer(bytes) && bytes.length > 0 && bytes.length <= 25 * 1024 ** 2, 'INVALID_ASSET_SIZE');
    if (path === '/_headers') continue;
    const type = types[extname(path)];
    requireThat(type && (required.includes(path) || /^\/assets\/[a-zA-Z0-9_-]+\.[a-z0-9]+$/.test(path)), 'INVALID_ASSET_PATH');
    const hash = createHash('sha256').update(type).update('\0').update(bytes).digest('hex').slice(0, 32);
    manifest[path] = { hash, size: bytes.length };
    assets.set(hash, { bytes, type });
  }
  checkHealth(files.get('/health.json'), release);
  // _headers is a version module, never a publicly addressable asset.
  const headers = files.get('/_headers');
  const [group, ...rules] = headers.toString().trimEnd().split(/\r?\n/);
  requireThat(group === '/*' && rules.length && rules.every(rule => /^\s+[\w-]+: .+$/.test(rule)), 'INVALID_HEADERS');
  const expectedHeaders = new Headers(rules.map(rule => {
    const colon = rule.indexOf(':');
    return [rule.slice(0, colon).trim(), rule.slice(colon + 1)];
  }));
  const modules = [{ name: '_headers', content_type: 'text/plain', content_base64: headers.toString('base64') }];
  return { manifest, assets, modules, expectedHeaders };
}

export async function upload(api, { manifest, assets }) {
  const { jwt, buckets } = await api(`/scripts/${worker}/assets-upload-session`, 'POST', { manifest });
  requireThat(typeof jwt === 'string' && jwt.length && Array.isArray(buckets), 'INVALID_UPLOAD_SESSION');
  const seen = new Set();
  let completion = buckets.length ? null : jwt;
  for (const bucket of buckets) {
    requireThat(Array.isArray(bucket) && bucket.length > 0, 'INVALID_UPLOAD_BUCKET');
    const form = new FormData();
    for (const hash of bucket) {
      requireThat(assets.has(hash) && !seen.has(hash), 'INVALID_UPLOAD_HASH');
      const { bytes, type } = assets.get(hash);
      form.append(hash, new Blob([bytes.toString('base64')], { type }), hash);
      seen.add(hash);
    }
    const reply = await api('/assets/upload?base64=true', 'POST', form, jwt);
    completion = reply?.jwt;
  }
  requireThat(typeof completion === 'string' && completion.length, 'MISSING_UPLOAD_RECEIPT');
  return { jwt: completion, config: routing };
}

// The public client has no access to a provider token and never follows redirects.
async function get(fetch, signal, path, type, status, limit, expectedHeaders = []) {
  const response = await fetch(origin + path, {
    method: 'GET', redirect: 'error', cache: 'no-store', signal: AbortSignal.any([signal, AbortSignal.timeout(12000)]),
  });
  requireThat(response.status === status && response.headers.get('content-type')?.split(';')[0] === type, 'PUBLIC_RESPONSE_MISMATCH');
  for (const [key, value] of expectedHeaders) {
    requireThat(response.headers.get(key) === value, 'PUBLIC_HEADER_MISMATCH');
  }
  return readBytes(response, limit);
}

export async function previousHealth(fetch, signal, previous) {
  checkHealth(await get(fetch, signal, '/health.json', types['.json'], 200, 1024), previous);
}

export async function verifySite(fetch, ctx, { manifest, assets, expectedHeaders }, wait = delay) {
  for (let attempt = 0; ; attempt++) {
    try {
      for (const path of ['/health.json', ...Object.keys(manifest).filter(p => p !== '/health.json')]) {
        const { bytes, type } = assets.get(manifest[path].hash);
        const response = await get(fetch, ctx.signal, pages[path] ?? path, type, path === '/404.html' ? 404 : 200, bytes.length, expectedHeaders);
        requireThat(response.equals(bytes), 'PUBLIC_ASSET_MISMATCH');
      }
      return { id: 'service-ready', passed: true };
    } catch (error) {
      // Only repeat public reads while a freshly published version propagates.
      if (ctx.request.action === 'verify' || attempt >= 5 || ctx.remainingMs() < 30000 || ctx.signal.aborted) throw error;
      await wait(1000 * 2 ** attempt, undefined, { signal: ctx.signal });
    }
  }
}
