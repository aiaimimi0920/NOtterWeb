import { icon } from './graphics.mjs';
import { featureNames, handbook } from './handbook.mjs';
import { mediaAttrs, theater } from './demos.mjs';

export const sampleAssets = ['long', 'before', 'after', 'report', 'simple', 'original', 'erased', 'refilled', 'table', 'studio', 'tutorial']
  .map(id => `sample-${id}.png`);

// Each feature leads with an actual example. The links beside it go to precise instructions.
export const explorer = [
  ['capture', 'scan', 'long', ['scroll', 'precision', 'clean', 'pages'],
    ['截图', '长网页，一张截完', '框住内容，边滚动边拼接。遇到宽表格，还可以横向滚动。'],
    ['Capture', 'Capture the whole page', 'Scroll down a long article or across a wide table. Save the entire selection as one image.']],
  ['pins', 'pin', 'lake', ['reference', 'edge', 'pass', 'live', 'arrange'],
    ['钉图', '把参考图钉在桌面', '松手钉住截图，边看边标注。用不到时，拖到屏幕边缘收起。'],
    ['Pin', 'Keep a reference in sight', 'Release to pin a capture, then mark it up. Tuck it at the screen edge when you need more space.']],
  ['ocr', 'ocr', 'text', ['ocr', 'silent', 'codes', 'translate', 'tables'],
    ['取字', '复制文字，不用重打', '用 Windows 本机 OCR 离线取字，也可以读取二维码和部分条形码。'],
    ['OCR', 'Skip the retyping', 'Copy text offline with Windows OCR. Read QR codes and supported barcodes, too.']],
  ['edit', 'pen', 'erase', ['eraser', 'retouch', 'cover', 'bubble', 'focus', 'simplify'],
    ['编辑', '擦掉干扰，标出重点', '用魔术橡皮擦去掉贴纸，再用气泡标出修改意见。隐私信息请用实心遮挡。'],
    ['Edit', 'Highlight what matters', 'Remove a sticker and add a callout. Use opaque redaction for private details before sharing.']],
  ['measure', 'ruler', 'ruler', ['ruler', 'compare', 'angle', 'palette', 'contrast'],
    ['测量', '差了几个像素？', '在原图上量距离、看角度。还可以叠两版设计找不同，从参考图里提取配色。'],
    ['Ruler', 'How many pixels off?', 'Measure distances and angles, compare two designs or take a palette from a reference.']],
  ['record', 'camera', 'studio', ['studio', 'record', 'audio', 'gif', 'tutorial', 'publish'],
    ['录屏', '录下操作，做成教程', '把操作剪成动图，或把点击整理成图文步骤。需要旁白时，打开麦克风录制 MP4。'],
    ['Record', 'Show how it works', 'Trim a recording into a GIF or turn clicks into an illustrated guide. For narration, enable your microphone and export MP4.']],
];

export function features(t) {
  const k = Number(t.lang === 'en');
  return `<section class="section" id="features" aria-label="${t.links[0]}"><div class="wrap">
    <div class="modes" role="group" aria-label="${t.links[0]}">${explorer.map(([id, symbol, sample, topics, ...copy]) =>
      `<a id="show-${id}" aria-controls="feature-${id}" ${mediaAttrs(sample, topics[0], k)}>${icon(symbol)}${copy[k][0]}</a>`).join('')}</div>
    <div class="explorer">${explorer.map(([id,,, topics, ...copy]) => `<article id="feature-${id}">
      <h2>${copy[k][1]}</h2><p>${copy[k][2]}</p>
      <div class="topics"><a class="text-link" href="#help-${topics[0]}">${k ? 'How it works' : '查看步骤'}${icon('next')}</a>
        <details><summary>${k ? 'Related guides' : '相关指南'}${icon('plus')}</summary>
          ${topics.slice(1).map(key => `<a href="#help-${key}">${featureNames[key]?.[k] ?? handbook[key][k][0]}</a>`).join('')}
        </details></div>
    </article>`).join('')}${theater(t, k, 'feature')}</div>
  </div></section>`;
}

export function samples(t) {
  const en = t.lang === 'en';
  const image = (id, zh, english) => `<img src="/assets/sample-${id}.png" alt="${en ? english : zh}">`;
  const example = (id, body, zh, english) => `<template id="sample-${id}"><figure class="example ${id}">${body}<figcaption>${en ? english : zh}</figcaption></figure></template>`;
  const compare = (a, b, percent) => `<div class="wipe">${a}${b}<i aria-hidden="true">↔</i>
    <span>${en ? 'Before' : '处理前'}</span><span>${en ? 'After' : '处理后'}</span>
    <input type="range" value="${percent}" aria-label="${en ? 'Reveal original image' : '原图显示比例'}"></div>`;
  const frames = (images, zh, english) => `<div class="frames">${images.map((id, i) => `<div ${i ? 'hidden' : ''}>${image(id, zh[i], english[i])}</div>`).join('')}</div>
    <div class="picks">${(en ? english : zh).map((label, i) => `<button aria-pressed="${i === 0}">${label}</button>`).join('')}</div>`;
  return [
    example('long', `<div class="pan"><div tabindex="0" role="region" aria-label="${en ? 'Scroll the capture' : '滚动查看长截图'}">${image('long', '长截图示例，正文共十二节', 'Long capture of a twelve-section article')}</div><div class="map" aria-hidden="true">${image('long', '', '')}<i></i></div></div>`,
      '滚动长图，右侧同步显示位置。', 'Scroll the capture to see your position on the right.'),
    example('text', `<div class="reading">${image('table', '产品功能交付清单，第一列为模块名', 'Sample delivery checklist with module names in the first column')}
      <details><summary>${en ? 'Reveal the OCR excerpt' : '查看第一列识别结果'}${icon('plus')}</summary><p lang="zh-CN">纯色卡片　复杂照片　表格细线　文字重排</p></details></div>`,
      '节选自 Otter 本机识别结果，可直接选中文字。', 'An excerpt from local Otter OCR. Select the recognized text directly.'),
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
