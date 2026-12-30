import { checksum, docs, languages, origin, release, repo, tag, zip } from './content.mjs';
import { icon, preview } from './graphics.mjs';

const anchors = ['features', 'release', 'start', 'faq'];
const brand = `<span class="brand"><img src="/assets/otter.svg" width="52" height="52" alt="">Otter</span>`;
const link = (url, label) => `<a class="text-link" href="${url}">${label}${icon('external')}</a>`;

function header(t) {
  const other = languages.find(l => l.path === t.alternate);
  return `<a class="skip" href="#main">${t.skip}</a>
    <header id="top"><div class="wrap bar">
      <a href="#top" class="home">${brand}</a>
      <nav id="navigation" aria-label="${t.nav}">
        ${t.links.map((name, i) => `<a href="#${anchors[i]}">${name}</a>`).join('')}
      </nav>
      <div class="actions">
        <a class="language" href="${other.path}" hreflang="${other.lang}" title="${t.switchLanguage}">${icon('globe')}<span lang="${other.lang}">${t.other}</span></a>
        <a class="source" href="${repo}" aria-label="Otter · GitHub">${icon('github')}<span>GitHub</span>${icon('external')}</a>
        <button id="menu" type="button" aria-controls="navigation" aria-expanded="false" aria-label="${t.menu}" hidden>${icon('menu')}${icon('close')}</button>
      </div>
    </div></header>`;
}

function hero(t) {
  return `<div class="hero"><div class="wrap hero-layout">
    <div class="hero-copy">
      <a class="badge" href="#release"><span></span>${t.announcement}${icon('next')}</a>
      <h1>${t.heading[0]}<br><em>${t.heading[1]}</em></h1>
      <p>${t.intro}</p>
      <div class="buttons">
        <a class="button primary" href="${zip}">${icon('windows')}${t.download}</a>
        <a class="button demo" href="/assets/workflow.mp4">${icon('play')}${t.watch}</a>
      </div>
      <div class="platform">Windows 10 / 11 x64 <b>·</b> ${t.portable} <b>·</b> 11.7 MiB</div>
    </div>
    ${preview(t)}
  </div></div>`;
}

function features(t) {
  return `<section id="features" class="wrap section" aria-labelledby="features-title">
    <h2 id="features-title">${t.featuresTitle}</h2>
    <div class="features">
      ${t.features.map(([title, body], i) => `<article>
        <span class="symbol">${icon(['scan', 'pin', 'ocr', 'camera'][i])}</span>
        <h3>${title}</h3><p>${body}</p>
      </article>`).join('')}
    </div>
    ${link(`${docs}/FEATURES.md`, t.allFeatures)}
  </section>`;
}

function highlights(t) {
  return `<section id="release" class="wrap news" aria-labelledby="release-title">
    <div class="news-heading">
      <span class="version">Otter ${tag}</span>
      <h2 id="release-title">${t.newTitle}</h2>
      ${link(release, t.notes)}
    </div>
    <div class="changes">${t.highlights.map(([title, body], i) => `<article>
      ${icon(['expand', 'eraser', 'book'][i])}
      <div><h3>${title}</h3><p>${body}</p></div>
    </article>`).join('')}</div>
  </section>`;
}

function shortcuts(t) {
  const keys = ['1', 'Shift+1', '2', '3', 'E', '4', 'C', 'S'];
  return `<aside class="shortcuts" aria-labelledby="keys-title">
    <h3 id="keys-title">${icon('keyboard')}${t.keyTitle}</h3>
    ${[t.global, t.focused].map((context, idx) => `
      <h4>${context}</h4>
      <dl>${keys.slice(idx * 4, idx * 4 + 4).map((key, i) => `<div>
        <dt>${t.shortcuts[idx * 4 + i]}</dt>
        <dd>${['Ctrl', ...key.split('+')].map(k => `<kbd>${k}</kbd>`).join(' + ')}</dd>
      </div>`).join('')}</dl>`).join('')}
  </aside>`;
}

function start(t, guide) {
  return `<section id="start" class="wrap section start" aria-labelledby="start-title">
    <div><h2 id="start-title">${t.startTitle}</h2>
      <ol>${t.steps.map(([title, body], i) => `<li>
        <h3>${title}</h3><p>${body}</p>
        ${i === 0 ? `<div class="files">${link(zip,`${tag} ZIP`)}${link(`${zip}.sha256`, t.checksum)}</div>` : ''}
      </li>`).join('')}</ol>
      ${link(guide, t.guide)}
    </div>
    ${shortcuts(t)}
  </section>`;
}

function faq(t) {
  return `<section id="faq" class="section" aria-labelledby="faq-title">
    <div class="wrap"><h2 id="faq-title">${t.faqTitle}</h2>
      ${t.faq.map(([question, answer], i) => `<details>
        <summary>${question}${icon('plus')}</summary>
        <p>${answer}</p>
        ${i === 1 ? `<code>SHA-256: ${checksum}</code>` : ''}
      </details>`).join('')}
    </div>
  </section>`;
}

function video(t, guide) {
  return `<dialog aria-labelledby="video-title">
    <div class="video-bar"><h2 id="video-title">${t.video}</h2>
      <button type="button" aria-label="${t.close}" autofocus>${icon('close')}</button>
    </div>
    <div class="player">
      <video controls playsinline muted aria-labelledby="video-title" aria-describedby="description"></video>
      <span role="status">${t.loading}</span>
    </div>
    <p class="error" role="alert" hidden>${t.videoError} <a href="${guide}">${t.guide}</a></p>
    <p id="description"><strong>${t.silent}</strong> ${t.videoText}</p>
  </dialog>`;
}

export function render(t) {
  const guide = `${docs}/guide/${t.guideFile}`;
  return `<!doctype html>
<html lang="${t.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${t.title}</title>
  <meta name="description" content="${t.intro}">
  <link rel="canonical" href="${origin}${t.path}">
  ${languages.map(l => `<link rel="alternate" hreflang="${l.lang}" href="${origin}${l.path}">`).join('\n  ')}
  <link rel="alternate" hreflang="x-default" href="${origin}/">
  <link rel="icon" href="/assets/otter.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/assets/site.css">
  <script defer src="/assets/site.js"></script>
</head>
<body>
  ${header(t)}
  <main id="main">
    ${hero(t)}
    ${features(t)}
    ${highlights(t)}
    ${start(t, guide)}
    ${faq(t)}
  </main>
  <footer class="wrap">
    <a href="#top" aria-label="Otter · ${t.top}">${brand}</a>
    <div><a href="${repo}">GitHub</a><a href="${repo}/issues">${t.issues}</a>
      <a href="${docs}/security/PRIVACY_POLICY.md">${t.privacy}</a><a href="/assets/notice.txt">${t.credits}</a></div>
  </footer>
  ${video(t, guide)}
</body>
</html>\n`;
}

export const notFound = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>404 · Otter</title><link rel="stylesheet" href="/assets/site.css"><link rel="icon" href="/assets/otter.svg"></head>
<body><main class="missing wrap">${brand}<h1>404</h1><p>找不到页面 · <span lang="en">Page not found</span></p>
<a href="/">返回首页</a> · <a href="/en/" lang="en">Go home</a></main></body></html>\n`;
