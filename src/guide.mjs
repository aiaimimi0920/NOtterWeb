import { docs, zip } from './content.mjs';
import { icon } from './graphics.mjs';
import { featureNames, groups, handbook, roles } from './handbook.mjs';
import { playlist, theater } from './demos.mjs';

const labels = [
  ['选个角色，看看 Otter 实际怎么用。', '你的角色', '操作演示', '相关功能', '下载与启动', '小提示', 'Otter 内测版 · 真实窗口画面', '搜索功能或快捷键，如「长截图」「Ctrl+4」', '清除', '没有找到匹配项，试试「取字」或「录屏」。', '项功能', '按使用场景查找操作步骤，也可以直接搜快捷键。'],
  ['Pick a role to see Otter in action.', 'Your role', 'Watch a demo', 'Related guides', 'Download and start', 'Tip', 'Otter preview build · Native window captures', 'Search features or shortcuts, e.g. OCR or Ctrl+4', 'Clear', 'No matches. Try OCR or video.', 'topics', 'Browse by topic or search for a shortcut.'],
];
const format = text => text.replace(/\b(?:(?:Ctrl|Alt|Shift)\+)+(?:Enter|Shift|[A-Z0-9])\b|\b(?:Esc|Tab|Enter|Delete|F[26])\b/g, '<kbd>$&</kbd>');
const instructions = ([,, steps, tip], words) => `<ol>${steps.map(step => `<li><span>${format(step)}</span></li>`).join('')}</ol>
  ${tip ? `<p class="tip"><strong>${words[5]}</strong>${format(tip)}</p>` : ''}`;

export function quickStart(t) {
  const k = Number(t.lang === 'en');
  const words = labels[k];
  return `<section id="start" class="wrap section" aria-labelledby="start-title">
    <div class="guide-head"><div><h2 id="start-title">${t.startTitle}</h2><p>${words[0]}</p></div>
      <a class="manual-link" href="#manual">${icon('book')}${t.links[2]}${icon('next')}</a></div>
    <div class="roles" role="group" aria-label="${words[1]}">${roles.map(([id, zh, en]) =>
      `<a href="#role-${id}" data-role="${id}" aria-controls="role-${id}">${icon(id)}${k ? en : zh}</a>`).join('')}</div>
    <div class="studio">${roles.map(([id, zh, en, ...ids]) => `<article class="route" id="role-${id}" aria-label="${k ? en : zh}">
      <div class="tasks"><h3>${words[2]}</h3>${playlist(id, k)}</div>
      <div class="related"><h3>${words[3]}</h3>${ids.map(key => `<a href="#help-${key}">${featureNames[key][k]}${icon('next')}</a>`).join('')}</div>
    </article>`).join('')}${theater(t, k)}</div>
    <div class="credits">${words[6]}<a href="#help-setup">${words[4]}${icon('next')}</a></div>
  </section>`;
}

export function manual(t, shortcuts) {
  const k = Number(t.lang === 'en');
  const words = labels[k];
  return `<section id="manual" class="wrap section" aria-labelledby="manual-title">
    <div class="guide-head"><div><h2 id="manual-title">${t.links[2]}</h2><p>${words[11]}</p></div>
      <div class="search" hidden>${icon('magnify')}<input type="search" aria-label="${words[7]}" placeholder="${words[7]}">
        <button hidden>${words[8]}</button></div></div>
    <div class="results" role="status" data-empty="${words[9]}" data-unit="${words[10]}"></div>
    <div class="chapters">${groups.map(([zh, en, ...ids]) => `<div class="chapter"><h3>${k ? en : zh}</h3>
      ${ids.map(id => {
        const entry = handbook[id][k];
        return `<details id="help-${id}" data-task-title="${entry[0]}"><summary id="task-${id}">${featureNames[id]?.[k] ?? entry[0]}${icon('plus')}</summary>
          <div class="answer"><p>${entry[1]}</p>${instructions(entry, words)}
          ${id === 'setup' ? `<div class="files"><a href="${zip}">${t.download} · ZIP</a><a href="${zip}.sha256">${t.checksum}</a></div>` : ''}</div></details>`;
      }).join('')}</div>`).join('')}
      <div class="chapter keys">${shortcuts}</div>
    </div>
    <div class="sources"><a class="text-link" href="${docs}/guide/${t.guideFile}">${t.guide}${icon('external')}</a>
      <a class="text-link" href="${docs}/FEATURES.md">${t.allFeatures}${icon('external')}</a></div>
  </section>`;
}
