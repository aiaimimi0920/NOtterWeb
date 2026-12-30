import { icon } from './graphics.mjs';

// Each clip is retimed from native window frames. The final frame holds for 2.5 s.
const descriptions = {
  lake: ['矩形框住水獭娘挥动的手，再画一条引线。', 'A rectangle marks the waving hand, then a line points to it.'],
  chart: ['依次用矩形标出看板上的留存率和工单数。', 'Two boxes mark the retention rate and ticket count.'],
  feedback: ['在交付清单上框出待审状态，再用直线标注。', 'A box and line flag a pending review in the checklist.'],
  brush: ['用画笔在表格中两处文字下方划线。', 'The pen underlines two entries in a table.'],
  focus: ['聚光区域沿柱状图展开，周围的界面变暗。', 'A rectangular spotlight reveals the chart and dims its surroundings.'],
  ruler: ['在表格上拖动标尺，调整端点查看像素距离。', 'Moving the ruler endpoint updates the pixel distance across a table.'],
  circle: ['在样图中依次圈出咖啡杯和贴纸。', 'Two ellipses mark the coffee cup and the sticker.'],
  spot: ['椭圆聚光区域突出水獭娘，背景变暗。', 'An oval spotlight highlights the Otter mascot and dims the background.'],
  measure: ['沿图表对角线拖动标尺，查看横纵距离和角度。', 'A diagonal ruler displays horizontal and vertical distances and the angle.'],
  review: ['圈出待审状态，再给对应条目划线。', 'An ellipse marks the pending status, then the matching entry is underlined.'],
  cover: ['为示例姓名和邮箱加上马赛克。敏感信息请用实心遮挡。', 'Mosaic covers a sample name and email. Use opaque redaction for sensitive data.'],
  stamp: ['在清单上依次放置 1、2、3 三个序号。', 'Numbered stamps mark three entries in order.'],
  sketch: ['在便签上划线，再圈出样张标记。', 'The pen marks the note, then an ellipse highlights the sample label.'],
};
export const demoAssets = Object.keys(descriptions).map(id => `demo-${id}.mp4`);

export const playlists = {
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

export function playlist(role, k) {
  return playlists[role].map(([id, zh, en]) => `<a class="lesson" id="demo-${role}-${id}" data-task="${id}"
    href="/assets/demo-${id}.mp4" data-description="${descriptions[id][k]}">${icon('play')}${k ? en : zh}</a>`).join('');
}

export function theater(t, k) {
  const stages = k ? ['Original', 'In action', 'Result'] : ['原图', '操作过程', '效果'];
  return `<div class="theater" hidden>
    <div class="screen"><video muted playsinline loop preload="none" aria-describedby="clip-description"></video>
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
    <p id="clip-description" aria-live="polite"></p>
  </div>`;
}
