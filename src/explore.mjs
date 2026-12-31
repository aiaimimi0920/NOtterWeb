import { icon } from './graphics.mjs';
import { mediaAttrs } from './demos.mjs';

export const sampleAssets = ['long', 'before', 'after', 'report', 'simple', 'original', 'erased', 'refilled', 'table', 'studio', 'tutorial']
  .map(id => `sample-${id}.png`);

// Start with the everyday capture workflow. Keep older bookmarks and handbook examples below.
export const explorer = [
  ['pins', 'pin', 'region', 'region', ['钉图', '截图钉在桌面，随时对照'], ['Pin', 'Capture and pin a reference']],
  ['mark', 'pen', 'review', 'feedback', ['标注', '圈出重点，复制发给同事'], ['Mark', 'Mark up and copy a screenshot']],
  ['ocr', 'ocr', 'text', 'ocr', ['取字', '离线复制图片里的文字'], ['OCR', 'Copy text from an image offline']],
  ['capture', 'scroll', 'long', 'scroll', ['长图', '把整篇文章截成一张图'], ['Scroll', 'Capture a full page']],
  ['mask', 'mosaic', 'cover', 'edit', ['打码', '分享前给截图打码'], ['Mask', 'Mask details before sharing']],
  ['record', 'camera', 'studio', 'studio', ['录屏', '录下操作，导出 GIF 或 MP4'], ['Video', 'Record and export GIF or MP4']],
];
export const archivedFeatures = [
  ['edit', 'eraser', 'erase', 'eraser', ['编辑', '擦掉画面里的杂物'], ['Edit', 'Erase a distraction']],
  ['measure', 'ruler', 'ruler', 'ruler', ['测量', '量出两个元素间的距离'], ['Ruler', 'Measure pixel spacing']],
];

export function features(t, k) {
  return `<article class="route modes" id="features" aria-label="${t.links[0]}">
    <h3>${t.links[0]}</h3>${[...explorer, ...archivedFeatures].map(([id, symbol, sample, topic, ...copy], i) =>
      `<a class="lesson" id="show-${id}" ${i >= explorer.length ? 'data-legacy hidden' : ''} aria-label="${copy[k][1]}" ${mediaAttrs(sample, topic, k)}>
        ${icon(symbol)}<span class="long-label">${copy[k][1]}</span><span class="short-label">${copy[k][0]}</span>${icon('next')}</a>`).join('')}
  </article>`;
}

export function samples(t) {
  const en = t.lang === 'en';
  const image = (id, zh, english) => `<img src="/assets/sample-${id}.png" alt="${en ? english : zh}">`;
  const example = (id, body, zh, english, original) => {
    const fullSize = original ? ` <a class="text-link" href="/assets/sample-${original}.png">${en ? 'View full size' : '查看原图'}</a>` : '';
    return `<template id="sample-${id}"><figure class="example ${id}">${body}<figcaption>${en ? english : zh}${fullSize}</figcaption></figure></template>`;
  };
  const compare = (a, b, percent) => `<div class="wipe">${a}${b}<i aria-hidden="true">↔</i>
    <span>${en ? 'Before' : '处理前'}</span><span>${en ? 'After' : '处理后'}</span>
    <input type="range" value="${percent}" aria-label="${en ? 'Reveal original image' : '原图显示比例'}"></div>`;
  const frames = (images, zh, english) => `<div class="frames">${images.map((id, i) => `<div ${i ? 'hidden' : ''}>${image(id, zh[i], english[i])}</div>`).join('')}</div>
    <div class="picks">${(en ? english : zh).map((label, i) => `<button aria-pressed="${i === 0}">${label}</button>`).join('')}</div>`;
  return [
    example('long', `<div class="pan"><div tabindex="0" role="region" aria-label="${en ? 'Scroll the capture' : '滚动查看长截图'}">${image('long', '长截图示例，正文共十二节', 'Long capture of a twelve-section article')}</div><div class="map" aria-hidden="true">${image('long', '', '')}<i></i></div></div>`,
      '滚动长图，右侧同步显示位置。', 'Scroll the capture to see your position on the right.', 'long'),
    example('text', `<div class="reading">${image('table', '产品功能交付清单，第一列为模块名', 'Sample delivery checklist with module names in the first column')}
      <details><summary>${en ? 'Reveal the OCR excerpt' : '查看第一列识别结果'}${icon('plus')}</summary><p lang="zh-CN">纯色卡片　复杂照片　表格细线　文字重排</p></details></div>`,
      '节选自 Otter 本机识别结果，可直接选中文字。', 'An excerpt from local Otter OCR. Select the recognized text directly.', 'table'),
    example('erase', compare(image('after', '已擦除桌上的红色贴纸', 'Desk with the red sticker removed'), image('before', '杯子右下方有红色贴纸', 'A red sticker next to a cup'), 82),
      '拖动分隔线，对比红色贴纸擦除前后。', 'Drag across the red sticker to see the Magic Eraser result.'),
    example('diff', compare(image('simple', '保留图表，其他区域简化', 'Simplified dashboard with chart intact'), image('report', '原始数据看板', 'Original sample dashboard'), 47),
      '拖动对比界面简化前后。这里展示两张成图，不是客户端操作录像。', 'Drag to compare two real Simplify outputs. This is a web comparison, not a recording.'),
    example('refill', frames(['original', 'erased', 'refilled'], ['原始标题', '擦除文字', '原位补字'], ['Original title', 'Erased', 'Refilled']),
      '切换三张成图，观察标题的字号、颜色和基线。', 'Compare the size, color and baseline of the title across three images.'),
    example('studio', `<a href="/assets/sample-studio.png">${image('studio', '录屏工作室的时间线、背景与导出格式', 'Recording studio timeline, background and export choices')}</a>`,
      '点击查看录屏工作室原图', 'Open the full recording studio screenshot'),
    example('tutorial', `<a href="/assets/sample-tutorial.png">${image('tutorial', '教程编辑器的步骤列表、打码、备注与五种导出方式', 'Tutorial editor with steps, masks, notes and five export options')}</a>`,
      '点击查看教程编辑器原图', 'Open the full tutorial editor screenshot'),
  ].join('');
}
