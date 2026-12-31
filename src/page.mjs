import { checksum, docs, languages, origin, release, repo, tag, zip } from './content.mjs';
import { icon } from './graphics.mjs';
import { quickStart, manual } from './guide.mjs';
import { samples } from './explore.mjs';
import { tourURL } from './demos.mjs';

const anchors = ['start', 'manual', 'faq'];
const brand = `<span class="brand"><img src="/assets/otter.svg" width="52" height="52" alt="">Otter</span>`;

function header(t) {
  const other = languages.find(l => l.path === t.alternate);
  return `<a class="skip" href="#main">${t.skip}</a>
    <header id="top"><div class="wrap bar">
      <a href="#top" class="home">${brand}</a>
      <nav id="navigation" aria-label="${t.nav}">
        ${anchors.map((id, i) => `<a href="#${id}">${t.links[i + 1]}</a>`).join('')}
      </nav>
      <div class="actions">
        <a class="language" href="${other.path}" hreflang="${other.lang}" title="${t.switchLanguage}">${icon('globe')}<span lang="${other.lang}">${t.other}</span></a>
        <a class="source" href="${repo}" aria-label="Otter · GitHub">${icon('github')}</a>
        <button id="menu" type="button" aria-controls="navigation" aria-expanded="false" aria-label="${t.menu}" hidden>${icon('menu')}${icon('close')}</button>
      </div>
    </div></header>`;
}

function hero(t) {
  return `<div class="hero">
    <svg class="tide" aria-hidden="true" viewBox="0 0 1440 300" preserveAspectRatio="none">
      <path fill="#91d8b8" opacity=".32" d="M0 40C200 53 241 205 545 235C877 270 1210 94 1440 105V300H0Z"/>
      <path fill="#64c7af" opacity=".24" d="M0 126C225 91 368 280 760 255C1100 236 1182 60 1440 26V300H0Z"/>
      <path fill="none" stroke="#ffffff" stroke-width="2" opacity=".72" d="M0 108C270 96 347 284 798 247C1070 225 1260 23 1440 12"/>
      <path fill="currentColor" d="M0 170C315 189 350 282 724 279S1178 151 1440 142V300H0Z"/>
    </svg>
    <div class="wrap hero-copy">
      <h1><span>${t.heading[0]}</span>${t.lang === 'en' ? ' ' : ''}<em>${t.heading[1]}</em></h1>
      <p>${t.pitch}</p>
      <div class="buttons">
        <a class="button primary" href="${zip}">${icon('windows')}${t.download}</a>
        <a class="button demo" href="${tourURL(t.lang === 'en')}" aria-label="${t.watch}" aria-describedby="duration">${icon('play')}${t.watch}<small id="duration">1:00</small></a>
      </div>
      <div class="platform">${t.portable}<span aria-hidden="true"> · </span><span>Windows 10 / 11 x64</span></div>
    </div>
  </div>`;
}

function shortcuts(t) {
  const keys = ['1', 'H', '2', '3', 'E', '4', 'C', 'S'];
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

function faq(t) {
  return `<details id="faq" class="resource">
    <summary><h2>${icon('question')}${t.faqTitle}</h2>${icon('plus')}</summary><div class="questions">
      ${t.faq.map(([question, answer], i) => `<details>
        <summary>${question}${icon('plus')}</summary>
        <p>${answer}</p>
        ${i === 1 ? `<a class="text-link" href="${zip}.sha256">${t.checksum}</a><code>SHA-256: ${checksum}</code>` : ''}
      </details>`).join('')}
    </div>
  </details>`;
}

function video(t, guide) {
  return `<dialog id="tour" aria-labelledby="video-title">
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
    ${quickStart(t)}
    <div class="wrap resources">${manual(t, shortcuts(t))}${faq(t)}</div>
  </main>
  <footer class="wrap">
    <a href="#top" aria-label="Otter · ${t.top}">${brand}</a>
    <div><a href="${release}">${t.notes} · ${tag}</a><a href="${repo}/issues">${t.issues}</a>
      <a href="${docs}/security/PRIVACY_POLICY.md">${t.privacy}</a><a href="/assets/notice.txt">${t.credits}</a></div>
  </footer>
  ${video(t, guide)}
  <dialog id="steps" aria-labelledby="steps-title">
    <div class="steps-bar"><span></span><button type="button" aria-label="${t.lang === 'en' ? 'Close guide' : '关闭指南'}" autofocus>${icon('close')}</button></div>
    <h2 id="steps-title"></h2>
    <div class="answer"></div>
    <a class="text-link" href="#manual">${t.lang === 'en' ? 'Open in manual' : '在手册中打开'}${icon('next')}</a>
  </dialog>
  ${samples(t)}
</body>
</html>\n`;
}

export const notFound = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>404 · Otter</title><link rel="stylesheet" href="/assets/site.css"><link rel="icon" href="/assets/otter.svg"></head>
<body><main class="missing wrap">${brand}<h1>404</h1><p>找不到页面 · <span lang="en">Page not found</span></p>
<a href="/">返回首页</a> · <a href="/en/" lang="en">Go home</a></main></body></html>\n`;
