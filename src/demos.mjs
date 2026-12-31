import { icon } from './graphics.mjs';
import { handbook, roles } from './handbook.mjs';

// Native clips use original sample data. The localized guidance is part of the video.
export const descriptions = {
  lake: ['矩形框住水獭娘挥动的手，再画一条引线。', 'A rectangle marks the waving hand, then a line points to it.'],
  chart: ['在钉图上框出两组数据。', 'Mark two figures on the pinned chart.'],
  feedback: ['在交付清单上框出待审状态，再用直线标注。', 'A box and line flag a pending review in the checklist.'],
  brush: ['用画笔在表格中两处文字下方划线。', 'The pen underlines two entries in a table.'],
  focus: ['聚光区域沿柱状图展开，周围的界面变暗。', 'A rectangular spotlight reveals the chart and dims its surroundings.'],
  ruler: ['在表格上拖动标尺，调整端点查看像素距离。', 'Moving the ruler endpoint updates the pixel distance across a table.'],
  circle: ['在样图中依次圈出咖啡杯和贴纸。', 'Two ellipses mark the coffee cup and the sticker.'],
  spot: ['椭圆聚光区域突出水獭娘，背景变暗。', 'An oval spotlight highlights the Otter mascot and dims the background.'],
  measure: ['沿图表对角线拖动标尺，查看横纵距离和角度。', 'A diagonal ruler displays horizontal and vertical distances and the angle.'],
  review: ['按 Ctrl+E 打开编辑栏，圈出待审项并划线。完成后按 Ctrl+C 复制。', 'Press Ctrl+E to edit. Circle and underline the pending item, then press Ctrl+C to copy.'],
  cover: ['为示例姓名和邮箱加上马赛克。敏感信息请用实心遮挡。', 'Mosaic covers a sample name and email. Use opaque redaction for sensitive data.'],
  stamp: ['在清单上依次放置 1、2、3 三个序号。', 'Numbered stamps mark three entries in order.'],
  sketch: ['在便签上划线，再圈出样张标记。', 'The pen marks the note, then an ellipse highlights the sample label.'],
};
const captured = new Set(['brush', 'ruler', 'stamp', 'focus']);
export function filmId(topic, task) {
  if (!Object.hasOwn(handbook, topic)) throw Error('Unknown video topic: ' + topic);
  if (Object.hasOwn(descriptions, task)) return 'clip-' + task;
  return captured.has(topic) ? 'clip-' + topic : topic;
}
export const filmURL = (id, k) => '/assets/film-' + id + (k ? '-en.mp4' : '-zh.mp4');
export const tourURL = k => k ? '/assets/tour-en.mp4' : '/assets/tour-zh.mp4';
export const films = [...new Set([...Object.keys(handbook).map(topic => filmId(topic)),
  ...Object.keys(descriptions).map(id => 'clip-' + id)])];
export const demoAssets = [0,1].flatMap(k => [tourURL(k), ...films.map(id => filmURL(id,k))].map(url => url.slice(8)));
export function filmType(id,k) {
  return id.startsWith('clip-') ? ['内测采集', 'Preview capture'][k] : ['操作示意', 'Illustrated demo'][k];
}

export const legacy = {
  office: [
    ['lake', '标出修改位置', 'Mark a detail'], ['chart', '框出关键数据', 'Flag key figures'],
    ['feedback', '指出待审项', 'Flag a review'], ['stamp', '给清单编号', 'Number a list'],
    ['focus', '突出汇报图表', 'Highlight a chart'], ['cover', '给信息打码', 'Apply mosaic'],
  ],
  study: [
    ['brush', '划出关键词', 'Underline terms'], ['focus', '聚焦图表', 'Focus on a chart'],
    ['stamp', '标出讲解顺序', 'Number steps'], ['chart', '对照两组数据', 'Compare figures'],
    ['spot', '突出示例主体', 'Spotlight a subject'], ['sketch', '圈画笔记', 'Mark up notes'],
  ],
  pen: [
    ['ruler', '量像素间距', 'Measure spacing'], ['circle', '圈选构图元素', 'Circle objects'],
    ['lake', '标注插画细节', 'Mark up artwork'], ['spot', '聚光突出主角', 'Spotlight a subject'],
    ['sketch', '批注样张', 'Mark up a draft'], ['measure', '查看尺寸角度', 'Check an angle'],
  ],
  code: [
    ['measure', '核对组件尺寸', 'Check dimensions'], ['review', '标记待查项', 'Flag an issue'],
    ['cover', '添加马赛克', 'Apply mosaic'], ['ruler', '检查列宽', 'Check column width'],
    ['brush', '标出关键字段', 'Underline fields'], ['stamp', '编号复查清单', 'Number checks'],
  ],
};

// Topic, task label and matching media are separate: e.g. mosaic is not redaction.
const tasks = {
  office: [
    ['feedback', '指出清单待改项', 'Flag a checklist item'], ['lake', '在参考图上标注', 'Mark up a pinned image'],
    ['text', '从表格里复制文字', 'Copy text from a table'], ['long', '截取完整长文', 'Capture a long article'],
    ['redact', '遮住账号再分享', 'Redact account details'], ['stitch', '把多张凭证拼成一张', 'Combine receipts'],
  ],
  study: [
    ['tutorial', '把操作做成图文教程', 'Build an illustrated guide'], ['text', '把图片文字摘到笔记', 'Take notes from an image'],
    ['brush', '划出表格里的重点', 'Underline key terms'], ['stamp', '用序号讲解步骤', 'Number the steps'],
    ['focus', '聚焦一组数据', 'Spotlight a chart'], ['pages', '把长讲义切成单页', 'Split a long handout'],
  ],
  pen: [
    ['diff', '对比两版设计', 'Compare two versions'], ['ruler', '量出表格间距', 'Measure spacing'],
    ['palette', '提取配色与 CSS', 'Extract a CSS palette'], ['contrast', '检查文字对比度', 'Check text contrast'],
    ['refill', '擦除并补写文字', 'Erase and replace text'], ['style', '加磨砂背景导出', 'Export with a backdrop'],
  ],
  code: [
    ['studio', '把复现过程录成 GIF', 'Record a bug as a GIF'], ['live', '在代码旁观察日志', 'Watch a live log'],
    ['precision', '精确截取一个控件', 'Capture a single control'], ['review', '标出待审位置', 'Flag an issue'],
    ['measure', '核对距离与角度', 'Check lengths and angles'], ['path', '复制本地图片路径', 'Copy a local image path'],
  ],
};
export const playlists = Object.fromEntries(roles.map(([role,,, ...topics]) =>
  [role, tasks[role].map((item, i) => [...item, topics[i]])]));

export const sampleIds = ['long', 'text', 'erase', 'diff', 'refill', 'studio', 'tutorial'];
const oldTopic = { cover: 'edit', ruler: 'ruler', measure: 'angle', brush: 'brush', stamp: 'stamp', focus: 'focus', spot: 'focus' };
export function mediaAttrs(id, topic, k) {
  const film = filmId(topic, id);
  const description = descriptions[id]?.[k] ?? handbook[topic][k][1];
  return `data-task="${id}" data-topic="${topic}" data-source="${filmType(film,k)}" href="${filmURL(film,k)}" data-description="${description}"`;
}
export function playlist(role, k) {
  const current = playlists[role];
  const archive = legacy[role].filter(([id]) => !current.some(([key]) => key === id));
  return [...current, ...archive].map(([id, zh, en, topic], i) => {
    return `<a class="lesson" id="demo-${role}-${id}" ${i >= 6 ? 'data-legacy hidden' : ''}
      ${mediaAttrs(id, topic ?? oldTopic[id] ?? 'feedback', k)}><span class="num">${i < 6 ? '0' + (i + 1) : '+'}</span><span class="long-label">${k ? en : zh}</span>${icon('next')}</a>`;
  }).join('');
}

export function theater(t, k, name) {
  const stages = k ? ['Start', 'Action', 'Result'] : ['开始', '操作', '结果'];
  return `<div class="display" hidden><div class="sample" hidden></div><div class="theater" hidden>
    <div class="screen"><video muted playsinline loop preload="none" aria-describedby="${name}-description"></video>
      <p class="loading" hidden>${t.loading}</p>
      <p class="error" role="alert" hidden>${t.videoError} <a href="#manual">${t.links[2]}</a></p></div>
    <div class="transport">
      <button class="toggle" aria-label="${k ? 'Play' : '播放'}" data-pause="${k ? 'Pause' : '暂停'}">${icon('play')}${icon('pause')}</button>
      <button class="replay" aria-label="${k ? 'Replay' : '重播'}">${icon('replay')}</button>
      <input type="range" min="0" max="100" step="0.1" value="0" aria-label="${k ? 'Seek demo' : '演示进度'}">
      <span class="clock" aria-hidden="true">0:00</span>
      <button class="enlarge" aria-label="${k ? 'Fullscreen' : '全屏'}" data-exit="${k ? 'Exit fullscreen' : '退出全屏'}">${icon('expand')}${icon('close')}</button>
    </div>
    <div class="stages">${stages.map(stage => `<button>${stage}</button>`).join(icon('next'))}</div>
    <p class="clip-description" id="${name}-description" aria-live="polite"></p>
  </div><div class="display-footer"><span></span><button class="text-link sample-toggle" hidden></button><a class="text-link" href="#manual"><b></b>${icon('next')}</a></div></div>`;
}
