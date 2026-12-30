import { origin, worker, routing, readBytes, requireThat } from './assets.mjs';

const host = new URL(origin).hostname;
const zoneName = 'aiaimimi.com';
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;
const identifier = /^[a-f0-9]{32}$/;
const validId = (id, pattern = identifier) => typeof id === 'string' && pattern.test(id);
const empty = rows => Array.isArray(rows) && rows.length === 0;
const exposure = { enabled: false, previews_enabled: false };

export function production(request) {
  const config = request.configuration;
  requireThat(request.repository.toLowerCase() === 'aiaimimi0920/notterweb' && request.applicationId === 'notterweb' &&
    request.environment === 'prod' && config.worker === worker && config.origin === origin && Object.keys(config).length === 3 &&
    validId(config.accountId), 'NOTTERWEB_PRODUCTION_ONLY');
}

export function client(ctx, fetch) {
  const token = ctx.secret('CLOUDFLARE_API_TOKEN');
  const { accountId } = ctx.request.configuration;
  return async (path, method = 'GET', body, bearer = token) => {
    const prefix = path.startsWith('/zones') ? '' : `/accounts/${accountId}/workers`;
    const headers = { authorization: `Bearer ${bearer}` };
    if (body && !(body instanceof FormData)) {
      headers['content-type'] = method === 'PATCH' ? 'application/merge-patch+json' : 'application/json';
      body = JSON.stringify(body);
    }
    const response = await fetch(`https://api.cloudflare.com/client/v4${prefix}${path}`, {
      method, headers, body, redirect: 'error', signal: AbortSignal.any([ctx.signal, AbortSignal.timeout(30000)]),
    });
    requireThat(response.ok, 'CLOUDFLARE_HTTP_ERROR');
    const { result, errors, success, result_info: info } = JSON.parse(await readBytes(response, 1024 ** 2));
    requireThat(success === true && (errors == null || empty(errors)), 'CLOUDFLARE_API_ERROR');
    // Never interpret a truncated list as proof of absence or exclusive ownership.
    if (info && Array.isArray(result)) requireThat((info.total_count == null || info.total_count === result.length) &&
      (info.total_pages == null || info.total_pages <= 1) && (info.page == null || info.page === 1), 'INCOMPLETE_INVENTORY');
    return result;
  };
}

export async function findZone(api, accountId) {
  const zones = await api(`/zones?name=${zoneName}&account.id=${accountId}`);
  const zone = zones?.[0];
  requireThat(Array.isArray(zones) && zones.length === 1 && zone.name === zoneName && zone.status === 'active' &&
    zone.account?.id === accountId && validId(zone.id), 'INVALID_ZONE');
  return zone.id;
}

export async function domain(api, zone, bound) {
  const [names, services, routes] = await Promise.all([
    api(`/domains?hostname=${host}`), api(`/domains?service=${worker}`), api(`/zones/${zone}/workers/routes`),
  ]);
  // A route on this zone can intercept a custom domain, even when DNS is unused.
  requireThat(Array.isArray(routes) && routes.every(route => {
    const name = route.pattern.toLowerCase().replace(/^https?:\/\//, '').split('/')[0];
    return route.script !== worker && name && !(name.startsWith('*') ? host.endsWith(name.slice(1)) : name === host);
  }), 'ROUTE_CONFLICT');
  if (!bound) {
    requireThat(empty(names) && empty(services), 'DOMAIN_IN_USE');
    requireThat(empty(await api(`/zones/${zone}/dns_records?name=${host}`)), 'DNS_IN_USE');
    return null;
  }
  for (const rows of [names, services]) {
    const row = rows?.[0];
    requireThat(Array.isArray(rows) && rows.length === 1 && row.hostname === host && row.zone_id === zone &&
      row.environment === 'production' && row.service === worker && validId(row.id, /^[a-f0-9]{32}(?:[a-f0-9]{8})?$/) &&
      row.id === names[0].id && row.enabled === true && row.previews_enabled === false, 'DOMAIN_MISMATCH');
  }
  return names[0].id;
}

export async function attach(api, zone) {
  await domain(api, zone, false);
  // Use the guarded Workers domain operation, never replace DNS or other origins.
  await api(`/scripts/${worker}/domains/records`, 'PUT', {
    origins: [{ hostname: host, enabled: true, previews_enabled: false }],
    override_scope: false, override_existing_origin: false, override_existing_dns_record: false,
  });
  return domain(api, zone, true);
}

export async function unused(api) {
  const rows = await api('/workers?per_page=100');
  requireThat(Array.isArray(rows) && rows.length < 100 && rows.every(row =>
    typeof row.name === 'string' && row.name.toLowerCase() !== worker), 'WORKER_IN_USE_OR_INCOMPLETE');
}

export async function inspectWorker(api, create = false) {
  const row = create ? await api('/workers', 'POST', { name: worker, subdomain: exposure }) : await api(`/workers/${worker}`);
  requireThat(row.name === worker && validId(row.id) && row.subdomain?.enabled === false &&
    row.subdomain.previews_enabled === false && (!create || row.deployed_on == null), 'WORKER_MISMATCH');
  return row;
}

export async function active(api) {
  const { deployments } = await api(`/scripts/${worker}/deployments`);
  const head = deployments?.[0];
  const live = head?.versions?.[0];
  requireThat(Array.isArray(deployments) && validId(head?.id, uuid) && Array.isArray(head.versions) &&
    head.versions.length === 1 && live.percentage === 100 && validId(live.version_id, uuid), 'AMBIGUOUS_DEPLOYMENT');
  return { deployment: head.id, version: live.version_id };
}

export const message = release => `notterweb@${release.applicationVersion}:${release.sourceSha}`;

export async function version(api, id, expected, note, latest = false) {
  const data = await api(`/workers/${id}/versions/${latest ? 'latest' : expected}?include=modules`);
  const module = data.modules?.[0];
  const config = data.assets?.config;
  requireThat(data.id === expected && data.annotations?.['workers/message'] === note &&
    // Cloudflare omits an empty bindings list for assets-only versions.
    (!Object.hasOwn(data, 'bindings') || empty(data.bindings)) && (config?.run_worker_first === undefined || config.run_worker_first === false) &&
    !data.main_module && empty(data.urls) && !Object.keys(data.env ?? {}).length && !Object.keys(data.exports ?? {}).length &&
    Array.isArray(data.modules) && data.modules.length === 1 &&
    module.name === '_headers' && module.content_type === 'text/plain' && typeof module.content_base64 === 'string' &&
    module.content_base64.length && config?.html_handling === routing.html_handling &&
    config.not_found_handling === routing.not_found_handling && (config.base_path ?? '/') === '/', 'STATIC_VERSION_MISMATCH');
  return module.content_base64;
}

export async function publish(api, id, note, content) {
  const backup = !content;
  const result = await api(`/workers/${id}/versions${backup ? '/latest?deploy=false' : '?deploy=true'}`,
    backup ? 'PATCH' : 'POST', { annotations: { 'workers/message': note }, ...content });
  requireThat(validId(result.id, uuid), 'INVALID_VERSION_RECEIPT');
  return result.id;
}
