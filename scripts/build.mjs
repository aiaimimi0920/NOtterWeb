import { lstat, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { languages } from '../src/content.mjs';
import { demoAssets } from '../src/demos.mjs';
import { sampleAssets } from '../src/explore.mjs';
import { notFound, render } from '../src/page.mjs';

const project = fileURLToPath(new URL('../', import.meta.url));
const assets = ['otter.svg', 'lakeside.png', 'workflow.mp4', 'site.js', 'notice.txt', ...demoAssets, ...sampleAssets];
const css = ['base', 'hero', 'sections', 'explore', 'guide', 'theater'];
export const headers = {
  'Content-Security-Policy': "default-src 'none'; img-src 'self'; style-src 'self'; media-src 'self' blob:; connect-src 'self'; script-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Cache-Control': 'no-cache, no-transform',
};

// Only regular files from the explicit source list can become public assets.
async function source(path) {
  const filename = resolve(project, path);
  const info = await lstat(filename);
  if (!info.isFile() || !info.size || info.size > 6 * 1024 * 1024) throw Error(`Invalid input: ${path}`);
  return readFile(filename);
}

export async function build({ revision = 'local' } = {}) {
  if (typeof revision !== 'string' || !/^(?:local|[0-9a-f]{40})$/.test(revision)) throw Error('Invalid revision');
  const { id: service, version } = JSON.parse(await source('.sba/manifest.json'));
  const files = new Map();
  for (const locale of languages) files.set(`${locale.path}index.html`, Buffer.from(render(locale)));
  files.set('/404.html', Buffer.from(notFound));
  files.set('/health.json', Buffer.from(JSON.stringify({ service, revision, version }) + '\n'));
  const rules = Object.entries(headers).map(([name, value]) => `  ${name}: ${value}`).join('\n');
  files.set('/_headers', Buffer.from(`/*\n${rules}\n`));
  const styles = await Promise.all(css.map(name => source(`src/${name}.css`)));
  files.set('/assets/site.css', Buffer.from(styles.join('\n')));
  for (const file of assets) files.set(`/assets/${file}`, await source(`assets/${file}`));
  return files;
}

// Never recursively clear a directory or publish stale content from a previous build.
async function writeDist(files) {
  const dist = resolve(project, 'dist');
  for (const dir of ['', 'assets', 'en']) {
    const path = resolve(dist, dir);
    await mkdir(path, { recursive: true });
    if (!(await lstat(path)).isDirectory()) throw Error(`Not a build directory: ${path}`);
  }
  for (const item of await readdir(dist, { recursive: true })) {
    const key = '/' + item.replaceAll('\\', '/');
    if (key === '/en' || key === '/assets') continue;
    const stat = await lstat(resolve(dist, item));
    if (!files.has(key) || !stat.isFile() || stat.nlink !== 1) throw Error(`Unexpected item in dist: ${item}`);
  }
  for (const [path, data] of files) await writeFile(resolve(dist, path.slice(1)), data);
  console.log(`Built ${files.size} files (${[...files.values()].reduce((n, f) => n + f.length, 0)} bytes) in dist/`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await writeDist(await build());
