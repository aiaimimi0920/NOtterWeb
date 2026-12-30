import { createHash } from 'node:crypto';
import { worker, origin, requireThat, prepare, upload, previousHealth, verifySite } from './assets.mjs';
import { production, client, findZone, unused, domain, inspectWorker, active, version, message, publish, attach } from './cloudflare.mjs';

function resources(account, zone, id, live, binding, backup) {
  return [[account, worker, id, live?.deployment, live?.version, backup], [zone, origin, binding]].map((entry, i) => ({
    key: `target-${i}`, versionDigest: createHash('sha256').update(JSON.stringify(entry)).digest('hex'),
  }));
}

function application(action, build, fetch, wait) {
  const updating = action === 'update';
  const repairing = action === 'repair';
  let bound = updating;
  let site, api, zone, id, binding, old, oldHeaders, backup, backupNote, written;
  const checks = [];

  async function guard() {
    const row = await inspectWorker(api);
    requireThat(row.id === id && (old || row.deployed_on == null) &&
      await domain(api, zone, bound) === binding, 'TARGET_CHANGED');
    if (old) {
      const current = await active(api);
      requireThat(current.deployment === old.deployment && current.version === old.version, 'DEPLOYMENT_CHANGED');
    }
  }

  async function probe(ctx) {
    const { configuration: { accountId }, previous } = ctx.request;
    if (!written) {
      api = client(ctx, fetch);
      zone = await findZone(api, accountId);
      bound = updating || (repairing && ctx.request.context.repairId === 'preserve-html');
      binding = await domain(api, zone, bound);
      if (updating || repairing) {
        id = (await inspectWorker(api)).id;
        old = await active(api);
        oldHeaders = await version(api, id, old.version, message(previous), true);
        if (repairing && bound) {
          // Only change cache directives on the authenticated, already-bound installation.
          const before = Buffer.from(site.modules[0].content_base64, 'base64').toString()
            .replace('Cache-Control: no-cache, no-transform\n', 'Cache-Control: no-cache\n');
          requireThat(ctx.request.context.errorCode === 'SDK_VERIFICATION_FAILURE' &&
            oldHeaders !== site.modules[0].content_base64 && oldHeaders === Buffer.from(before).toString('base64'),
          'UNEXPECTED_BOUND_INSTALL');
          await previousHealth(fetch, ctx.signal, previous);
        } else if (repairing) {
          // The authenticated deploy parent published its first static version but never bound a hostname.
          requireThat(ctx.request.context.repairId === 'finish-install' &&
            ctx.request.context.errorCode === 'SDK_WRITE_UNCONFIRMED' &&
            oldHeaders === site.modules[0].content_base64, 'UNEXPECTED_INSTALL');
        } else await previousHealth(fetch, ctx.signal, previous);
      } else {
        await unused(api);
      }
      return resources(accountId, zone, id, old, binding);
    }

    const live = await active(api);
    requireThat(live.version === written && live.deployment !== old?.deployment &&
      (await inspectWorker(api)).id === id && await domain(api, zone, true) === binding, 'PUBLICATION_UNCONFIRMED');
    const headers = await version(api, id, written, message(ctx.request), true);
    requireThat(headers === site.modules[0].content_base64, 'HEADERS_MISMATCH');
    if (updating) {
      // A static release has no mutable storage. Require both immutable copies to remain readable.
      const copy = await version(api, id, backup, backupNote);
      const original = await version(api, id, old.version, message(previous));
      requireThat(copy === oldHeaders && original === oldHeaders, 'PRESERVATION_UNCONFIRMED');
      checks.push({ id: 'backup-created', passed: copy === oldHeaders }, { id: 'data-preserved', passed: original === oldHeaders });
    }
    if (repairing) {
      const original = await version(api, id, old.version, message(ctx.request.previous));
      requireThat(original === oldHeaders && binding && written !== old.version, 'REPAIR_UNCONFIRMED');
      checks.push({ id: 'repair-completed', passed: true },
        { id: 'data-preserved', passed: original === oldHeaders },
        { id: 'unchanged-resources-verified', passed: !!binding && live.version === written });
    }
    return resources(accountId, zone, id, live, binding, backup);
  }

  async function run(ctx) {
    if (!old) {
      // POST creates a new Worker. Never upsert a pre-existing script by name.
      await domain(api, zone, false);
      id = (await inspectWorker(api, true)).id;
    }
    await guard();
    const assets = await upload(api, site);
    await guard();
    const { previous } = ctx.request;
    if (old) {
      requireThat(await version(api, id, old.version, message(previous), true) === oldHeaders, 'OLD_VERSION_CHANGED');
    }
    if (updating) {
      // Merge only an annotation: keep the previous asset set and configuration, without routing traffic to it.
      backupNote = `notterweb-backup:${old.version}:${previous.sourceSha}`;
      backup = await publish(api, id, backupNote);
      requireThat(backup !== old.version && await version(api, id, backup, backupNote, true) === oldHeaders, 'BACKUP_UNCONFIRMED');
      await guard();
    }
    written = await publish(api, id, message(ctx.request), {
      assets, modules: site.modules, bindings: [], compatibility_date: '2026-01-01',
    });
    requireThat(written !== old?.version && written !== backup, 'INVALID_NEW_VERSION');
    if (!bound) {
      requireThat((await inspectWorker(api)).id === id && (await active(api)).version === written, 'WORKER_CHANGED');
      requireThat(await version(api, id, written, message(ctx.request), true) === site.modules[0].content_base64, 'HEADERS_MISMATCH');
      binding = await attach(api, zone);
    }
  }

  const steps = [
    { id: 'production-only', readOnly: true, run: ctx => production(ctx.request) },
    { id: 'build-site', readOnly: true, async run({ request }) {
      site = prepare(await build({ revision: request.sourceSha }), request);
    } },
  ];
  if (action !== 'verify') steps.push({ id: 'publish-site', probe, run });
  return { steps, async verify(ctx) { return { checks: [...checks, await verifySite(fetch, ctx, site, wait)] }; } };
}

function disabled(id) {
  const reject = () => { throw new Error('NOTTERWEB_PRODUCTION_ONLY'); };
  return { steps: [{ id, readOnly: true, run: reject }], verify: reject };
}

// One instance per SDK invocation; no secrets or mutable provider state shared between tasks.
export function adapters(build, fetch = globalThis.fetch, wait) {
  return {
    deploy: application('deploy', build, fetch, wait), update: application('update', build, fetch, wait),
    repair: application('repair', build, fetch, wait),
    verify: application('verify', build, fetch, wait), preview: disabled('preview-disabled'),
    'destroy-preview': disabled('destroy-preview-disabled'),
  };
}
