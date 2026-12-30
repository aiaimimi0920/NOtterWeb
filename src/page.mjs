import { checksum, docs, languages, origin, release, repo, tag, zip } from './content.mjs';
import { icon } from './graphics.mjs';
import { quickStart, manual } from './guide.mjs';
import { features, samples } from './explore.mjs';

const anchors = ['features', 'start', 'manual', 'faq'];
const brand = `<span class="brand"><img src="/assets/otter.svg" width="52" height="52" alt="">Otter</span>`;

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
        <a class="source" href="${repo}" aria-label="Otter · GitHub">${icon('github')}</a>
        <button id="menu" type="button" aria-controls="navigation" aria-expanded="false" aria-label="${t.menu}" hidden>${icon('menu')}${icon('close')}</button>
      </div>
    </div></header>`;
}

function hero(t) {
  return `<div class="hero wrap">
    <div class="hero-copy">
      <h1>${t.heading[0]}<br><em>${t.heading[1]}</em></h1>
      <p>${t.pitch}</p>
      <div class="buttons">
        <a class="button primary" href="${zip}">${icon('windows')}${t.download}</a>
        <a class="button secondary" href="#start">${t.startTitle}${icon('arrow')}</a>
      </div>
      <div class="platform">Windows 10 / 11 x64 · ${t.portable} · <a href="${zip}.sha256">SHA-256</a></div>
    </div>
    <a class="capture-frame demo" href="/assets/workflow.mp4" aria-label="${t.watch}" aria-describedby="duration">
      <img class="lake" src="/assets/lakeside.png" width="1920" height="1200" alt="${t.artwork}" fetchpriority="high">
      <span aria-hidden="true"><i></i><i></i><i></i><i></i></span>
      <span class="tour-label">${icon('play')}<b>${t.watch}</b><small id="duration">1:44</small></span>
    </a>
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
  return `<section id="faq" class="section" aria-labelledby="faq-title">
    <div class="wrap reference-grid"><h2 id="faq-title">${t.faqTitle}</h2><div>
      ${t.faq.map(([question, answer], i) => `<details>
        <summary>${question}${icon('plus')}</summary>
        <p>${answer}</p>
        ${i === 1 ? `<code>SHA-256: ${checksum}</code>` : ''}
      </details>`).join('')}
    </div></div>
  </section>`;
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
    ${features(t)}
    ${quickStart(t)}
    ${manual(t, shortcuts(t))}
    ${faq(t)}
    <section class="download-cta wrap"><div><h2>${t.lang === 'en' ? 'Take your first capture' : '从第一张截图开始'}</h2>
      <p>Windows 10 / 11 x64 · ${tag} · ${t.portable}</p></div>
      <div><a class="button primary" href="${zip}">${icon('windows')}${t.download}</a>
      <a class="text-link" href="#help-setup">${t.lang === 'en' ? 'Setup guide' : '启动指南'}${icon('next')}</a></div></section>
  </main>
  <footer class="wrap">
    <a href="#top" aria-label="Otter · ${t.top}">${brand}</a>
    <div><a href="${release}">${t.notes} · ${tag}</a><a href="${repo}">GitHub</a><a href="${repo}/issues">${t.issues}</a>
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
