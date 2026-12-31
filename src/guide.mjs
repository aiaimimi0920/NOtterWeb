import { docs, zip } from './content.mjs';
import { icon } from './graphics.mjs';
import { featureNames, groups, handbook, roles } from './handbook.mjs';
import { playlist, theater, filmId, filmType, filmURL, mediaAttrs } from './demos.mjs';
import { features } from './explore.mjs';

const labels = [
  { short: ['办公', '学习', '设计', '开发'], tip: '小提示', category: '选择分类', search: '搜功能或快捷键，如 Ctrl+4', clear: '清除', empty: '没有找到匹配项，试试「取字」或「录屏」。', unit: '篇指南' },
  { short: ['Office', 'Study', 'Design', 'Dev'], tip: 'Tip', category: 'Choose category', search: 'Search tools or shortcuts', clear: 'Clear', empty: 'No matches. Try OCR or video.', unit: 'guides' },
];
const format = text => text.replace(/\b(?:(?:Ctrl|Alt|Shift)\+)+(?:Enter|Shift|[A-Z0-9])\b|\b(?:Esc|Tab|Enter|Delete|F[26])\b/g, '<kbd>$&</kbd>');
const instructions = ([,, steps, tip], words) => `<ol>${steps.map(step => `<li><span>${format(step)}</span></li>`).join('')}</ol>
  ${tip ? `<p class="tip"><strong>${words.tip}</strong>${format(tip)}</p>` : ''}`;

// Short reminders, not simulated client screenshots. Steps come from the same manual as search.
export const tips = [
  ['shake', ['抖一抖，只留当前钉图', 'Shake to focus on one pin'], ['按住鼠标左键', 'Hold left mouse button']],
  ['edge', ['贴边收起，悬停查看', 'Tuck a pin away'], ['贴边 → 悬停 → 单击', 'Dock → Hover → Click']],
  ['pass', ['穿透钉图，点击下方窗口', 'Click through a pin'], ['恢复鼠标：Ctrl+Alt+4', 'Restore input: Ctrl+Alt+4']],
  ['repeat', ['重截上次选中的区域', 'Recapture the same area'], ['Ctrl+1 → R', 'Ctrl+1 → R']],
  ['silent', ['不生成钉图，直接取字', 'Copy text without pinning'], ['Ctrl+1 → Ctrl+T', 'Ctrl+1 → Ctrl+T']],
  ['save', ['拖到文件夹，存成 PNG', 'Drag to save a PNG'], ['Shift + 拖动', 'Shift + Drag']],
];

function shortcutsPanel(k, title) {
  return `<article class="route" id="tips" aria-label="${title}"><h3>${title}</h3>
    ${tips.map(([id, label, cue], i) => `<a class="lesson" id="tip-${id}" ${mediaAttrs(id, id, k)} data-cue="${cue[k]}">
      <span class="num">0${i + 1}</span><span class="long-label">${label[k]}</span>${icon('next')}</a>`).join('')}
  </article>`;
}

export function quickStart(t) {
  const k = Number(t.lang === 'en');
  const words = labels[k];
  const tipTitle = k ? 'Tips' : '小技巧';
  return `<section id="start" class="wrap" aria-labelledby="start-title">
    <div class="guide-head"><h2 id="start-title">${t.startTitle}</h2>
      <div class="roles" role="group" aria-label="${words.category}">
        <a href="#features" data-role="features" aria-controls="features">${icon('stack')}${t.links[0]}</a>
        ${roles.map(([id, zh, en], i) => `<a href="#role-${id}" data-role="${id}" aria-controls="role-${id}" title="${k ? en : zh}">${icon(id)}${words.short[i]}</a>`).join('')}
        <a href="#tips" data-role="tips" aria-controls="tips">${icon('bulb')}${tipTitle}</a>
      </div></div>
    <div class="studio">
      <div class="switcher" hidden>
        <button class="step-task" aria-label="${k ? 'Previous task' : '上一个任务'}">${icon('next')}</button>
        <button class="pick-task" aria-expanded="false"><small></small><strong aria-live="polite"></strong>${icon('next')}</button>
        <button class="step-task" aria-label="${k ? 'Next task' : '下一个任务'}">${icon('next')}</button>
      </div>${features(t, k)}${roles.map(([id, zh, en]) => `<article class="route" id="role-${id}" aria-label="${k ? en : zh}">
        <div class="tasks"><h3>${k ? en : zh}</h3>${playlist(id, k)}</div>
      </article>`).join('')}${shortcutsPanel(k, tipTitle)}${theater(t, k, 'clip')}
    </div>
  </section>`;
}

const terms = {
  shake: '抖一抖 摇晃 晃动 临时隐藏 恢复 其他贴图 shake hide restore', edge: '靠边 收起 悬停 边条 贴边逻辑 dock hover peek',
  reference: '贴图 置顶 浮窗 float always on top sticky', scroll: '截整页 滚屏 宽表 长网页 full page scrolling panorama',
  ocr: '识字 提取文字 图片转文字 extract text picture to text', cover: '打码 脱敏 隐私 redact censor hide sensitive',
  compare: '比稿 找不同 找差异 diff A/B before after', strip: '抠掉中间一块 删除中间 cut middle',
  contrast: '吸颜色 滴管 eyedropper color picker', palette: '吸颜色 取色 swatches', tutorial: '做SOP 步骤截图 写教程 how to guide',
  gif: '做GIF 制作动图 animated gif', live: '监控 实时贴图 monitor', eraser: '消除笔 去杂物 remove object',
};
// Offer a second link only for a different illustration, capture or interactive example.
const examples = {
  eraser: 'show-edit', simplify: 'demo-pen-diff', edit: 'show-mask', studio: 'show-record',
  angle: 'demo-code-measure', ruler: 'show-measure', feedback: 'show-mark', ocr: 'show-ocr',
  scroll: 'show-capture', retouch: 'demo-pen-refill', tutorial: 'demo-study-tutorial',
};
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
  return `<details id="manual" class="resource">
    <summary><h2>${icon('book')}${t.links[2]}</h2>${icon('plus')}</summary>
    <div class="reference-grid"><div class="lookup">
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
        const film = filmId(id);
        return `<details id="help-${id}" data-alias="${terms[id] ?? ''}" data-task-title="${entry[0]}"><summary id="task-${id}"><span>${featureNames[id]?.[k] ?? entry[0]}${badge ? `<small>${badge}</small>` : ''}</span>${icon('plus')}</summary>
          <div class="answer"><a class="text-link watch-topic" href="${filmURL(film,k)}" data-source="${filmType(film,k)}" aria-describedby="task-${id}">${icon('play')}${k ? 'Watch demo' : '观看演示'} · ${filmType(film,k)}</a>
          <p>${entry[1]}</p>${instructions(entry, words)}
          ${examples[id] ? `<a class="text-link" href="#${examples[id]}">${k ? 'Explore example' : '查看配套示例'}${icon('next')}</a>` : ''}
          ${id === 'setup' ? `<div class="files"><a href="${zip}">${t.download} · ZIP</a><a href="${zip}.sha256">${t.checksum}</a></div>` : ''}</div></details>`;
      }).join('')}</div>`).join('')}
      <details class="keys"><summary>${t.keyTitle}${icon('plus')}</summary>${shortcuts}</details>
      <div class="sources"><a class="text-link" href="${docs}/guide/${t.guideFile}">${t.guide}${icon('external')}</a>
        <a class="text-link" href="${docs}/FEATURES.md">${t.allFeatures}${icon('external')}</a></div>
    </div></div>
  </details>`;
}
