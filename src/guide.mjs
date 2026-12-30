import { docs, zip } from './content.mjs';
import { icon } from './graphics.mjs';
import { featureNames, groups, handbook, roles } from './handbook.mjs';
import { playlist, playlists, theater, kind } from './demos.mjs';

const labels = [
  { role: '你的角色', short: ['办公', '学习', '设计', '开发'], tip: '小提示', category: '选择分类', search: '搜功能或快捷键，如 Ctrl+4', clear: '清除', empty: '没有找到匹配项，试试「取字」或「录屏」。', unit: '篇指南' },
  { role: 'Your role', short: ['Office', 'Study', 'Design', 'Dev'], tip: 'Tip', category: 'Choose category', search: 'Search tools or shortcuts', clear: 'Clear', empty: 'No matches. Try OCR or video.', unit: 'guides' },
];
const format = text => text.replace(/\b(?:(?:Ctrl|Alt|Shift)\+)+(?:Enter|Shift|[A-Z0-9])\b|\b(?:Esc|Tab|Enter|Delete|F[26])\b/g, '<kbd>$&</kbd>');
const instructions = ([,, steps, tip], words) => `<ol>${steps.map(step => `<li><span>${format(step)}</span></li>`).join('')}</ol>
  ${tip ? `<p class="tip"><strong>${words.tip}</strong>${format(tip)}</p>` : ''}`;

export function quickStart(t) {
  const k = Number(t.lang === 'en');
  const words = labels[k];
  return `<section id="start" class="section" aria-labelledby="start-title"><div class="wrap">
    <div class="studio"><div class="guide-head"><h2 id="start-title">${t.startTitle}</h2>
      <div class="roles" role="group" aria-label="${words.role}">${roles.map(([id, zh, en], i) =>
        `<a href="#role-${id}" data-role="${id}" aria-controls="role-${id}" title="${k ? en : zh}">${words.short[i]}</a>`).join('')}</div></div>
    <div class="switcher" hidden>
      <button class="step-task" aria-label="${k ? 'Previous task' : '上一个任务'}">${icon('next')}</button>
      <button class="pick-task" aria-expanded="false"><small></small><strong aria-live="polite"></strong>${icon('next')}</button>
      <button class="step-task" aria-label="${k ? 'Next task' : '下一个任务'}">${icon('next')}</button>
    </div>${roles.map(([id, zh, en]) => `<article class="route" id="role-${id}" aria-label="${k ? en : zh}">
      <div class="tasks"><h3>${k ? en : zh}</h3>${playlist(id, k)}</div>
    </article>`).join('')}${theater(t, k, 'clip')}</div>
  </div></section>`;
}

const terms = {
  reference: '贴图 置顶 浮窗 float always on top sticky', scroll: '截整页 滚屏 宽表 长网页 full page scrolling panorama',
  ocr: '识字 提取文字 图片转文字 extract text picture to text', cover: '打码 脱敏 隐私 redact censor hide sensitive',
  compare: '比稿 找不同 找差异 diff A/B before after', strip: '抠掉中间一块 删除中间 cut middle',
  contrast: '吸颜色 滴管 eyedropper color picker', palette: '吸颜色 取色 swatches', tutorial: '做SOP 步骤截图 写教程 how to guide',
  gif: '做GIF 制作动图 animated gif', live: '监控 实时贴图 monitor', eraser: '消除笔 去杂物 remove object',
};
const examples = { eraser: 'show-edit', simplify: 'demo-pen-diff', edit: 'demo-office-cover', studio: 'show-record',
  angle: 'demo-code-measure', reference: 'show-pins' };
for (const [role, tasks] of Object.entries(playlists)) {
  for (const [id,,, topic] of tasks) {
    if (kind(id) !== 'steps') examples[topic] ??= `demo-${role}-${id}`;
  }
}
function requirement(id, k) {
  if (id === 'freeze') return ['开发版说明 · 公开版待确认', 'Development guide · release unconfirmed'][k];
  if (['project', 'wall'].includes(id)) return ['Loom 与设备授权', 'Loom & device access'][k];
  if (['tables', 'translate', 'formula', 'art'].includes(id)) return ['需要 Loom 授权', 'Requires Loom access'][k];
  if (['ocr', 'silent'].includes(id)) return ['本机 Windows OCR', 'Local Windows OCR'][k];
  return '';
}

export function manual(t, shortcuts) {
  const k = Number(t.lang === 'en');
  const words = labels[k];
  const count = Object.keys(handbook).length;
  return `<section id="manual" class="wrap section reference-grid" aria-labelledby="manual-title">
    <div class="lookup"><h2 id="manual-title">${t.links[2]}</h2>
      <p>${groups.length} ${k ? 'categories' : '类'} · ${count} ${words.unit}</p>
      <div class="search" hidden>${icon('magnify')}<input type="search" aria-label="${words.search}" placeholder="${words.search}">
        <button hidden>${words.clear}</button></div>
      <select class="filters" aria-label="${words.category}" hidden>
        ${groups.map(([zh, en, ...ids], i) => `<option value="group-${i}">${k ? en : zh} (${ids.length})</option>`).join('')}
        <option value="all">${k ? 'All guides' : '全部指南'} (${count})</option>
      </select>
    </div>
    <div class="chapters"><div class="results" role="status" data-empty="${words.empty}" data-unit="${words.unit}"></div>
      ${groups.map(([zh, en, ...ids], i) => `<div class="chapter" id="group-${i}"><h3>${k ? en : zh}</h3>
      ${ids.map(id => {
        const entry = handbook[id][k];
        const badge = requirement(id, k);
        return `<details id="help-${id}" data-alias="${terms[id] ?? ''}" data-task-title="${entry[0]}"><summary id="task-${id}"><span>${featureNames[id]?.[k] ?? entry[0]}${badge ? `<small>${badge}</small>` : ''}</span>${icon('plus')}</summary>
          <div class="answer"><p>${entry[1]}</p>${instructions(entry, words)}
          ${examples[id] ? `<a class="text-link" href="#${examples[id]}">${k ? 'View example' : '查看示例'}${icon('next')}</a>` : ''}
          ${id === 'setup' ? `<div class="files"><a href="${zip}">${t.download} · ZIP</a><a href="${zip}.sha256">${t.checksum}</a></div>` : ''}</div></details>`;
      }).join('')}</div>`).join('')}
      <details class="keys"><summary>${t.keyTitle}${icon('plus')}</summary>${shortcuts}</details>
      <div class="sources"><a class="text-link" href="${docs}/guide/${t.guideFile}">${t.guide}${icon('external')}</a>
        <a class="text-link" href="${docs}/FEATURES.md">${t.allFeatures}${icon('external')}</a></div>
    </div>
  </section>`;
}
