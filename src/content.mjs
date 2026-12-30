// Keep downloads and documentation pinned to the same public desktop release.
export const origin = 'https://otter.aiaimimi.com';
export const repo = 'https://github.com/aiaimimi0920/Otter';
export const tag = 'v0.3.9';
export const release = `${repo}/releases/tag/${tag}`;
export const zip = `${repo}/releases/download/${tag}/Otter-native-${tag}-windows-x64.zip`;
export const docs = `${repo}/blob/${tag}/docs`;
export const checksum = 'deb649decbae0dcfe639a10be676af1b51e67d620ef255a7ebfcabd2970d04f6';

const zh = {
  lang: 'zh-CN', path: '/', alternate: '/en/', other: 'English', switchLanguage: '切换到英文版',
  title: 'Otter · Windows 截图、钉图与录屏工具',
  intro: 'Otter 是免费开源的 Windows 原生截图工具。滚动截长图、钉图标注、离线识字，还能录屏。',
  skip: '跳到主要内容', nav: '主导航', menu: '导航菜单',
  links: ['核心功能', '版本亮点', '快速上手', '常见问题'],
  announcement: `${tag} 现已发布`, heading: ['截下画面，', '钉在桌面。'],
  download: '下载 Windows 版', watch: '观看演示', portable: '便携版 ZIP',
  artwork: '截图交互示意：绿色选框框住雪山和北极光。选择下方工具可预览标注或钉图效果。',
  tools: ['区域截图', '矩形标注', '椭圆标注', '箭头标注', '画笔标注', '文字标注', '马赛克', '钉到桌面'],
  toolbox: '预览截图工具', annotation: '极光', pinLabel: '已钉到桌面',
  video: 'Otter 工作流演示', close: '关闭演示', silent: '无声演示 · 1 分 44 秒',
  videoText: '框选图片并钉在桌面，测量距离、遮挡文字。连接 Loom 后调整图像色彩，对比处理前后的画面，再向另一台设备投射。最后用放大镜修图，录制操作并导出。',
  loading: '正在加载演示…', videoError: '视频无法播放，请查看使用指南。',
  featuresTitle: '不止是截图', allFeatures: '完整功能与快捷键',
  features: [
    ['精准截图', '悬停吸附窗口控件，用方向键微调到像素。遇到长网页，边滚动边拼接。'],
    ['桌面钉图', '把参考图留在其他窗口上方，直接画箭头、加文字。也能钉住实时变化的画面。'],
    ['离线 OCR', '在静态钉图上识别并复制文字，二维码和部分条形码也能在本机读取。'],
    ['屏幕录制', '录下窗口或选定区域，选择是否收音。直存 MP4，或剪辑成 GIF 和动态 WebP。'],
  ],
  newTitle: '本次更新亮点', notes: '查看发布说明',
  highlights: [
    ['双向滚动，拼成全景', '除了上下滚动，还能横向移动。切到二维模式，宽表格和大画布也能拼成一张图。'],
    ['擦掉文字，就地改写', '用魔术橡皮擦去原文，再按原来的颜色、字号和基线补上新文字。'],
    ['把操作做成教程', '记录每次点击前的画面，重新排列步骤、遮挡敏感内容，再导出为长图、Markdown 或 HTML。'],
  ],
  startTitle: '快速上手', guide: '查看使用指南', guideFile: 'getting-started.zh-CN.md',
  steps: [
    ['下载并完整解压', '核对 ZIP 的 SHA-256 后解压全部文件。将 otter.exe 和 otter_live_hover_hook.dll 保留在同一目录，双击 otter.exe。'],
    ['框选，松手钉图', '按 Ctrl + 1，拖动鼠标框选区域，松手后图片默认钉在原处。只想复制？松手时按住 Ctrl。'],
    ['标注，复制或保存', '点一下钉图，按 Ctrl + E 展开编辑工具栏。完成后按 Ctrl + C 复制图片，或按 Ctrl + S 打开导出面板。'],
  ],
  checksum: '下载校验文件', keyTitle: '默认快捷键', global: '全局', focused: '选中静态钉图后',
  shortcuts: ['区域截图', '先冻结再选区', '实时钉图', '滚动长截图', '开关编辑工具栏', '识别并复制文字', '复制图片', '保存与美化导出'],
  faqTitle: '常见问题',
  faq: [
    ['Otter 免费吗？支持哪些系统？', 'Otter 桌面应用免费开源。这里提供 Windows 10 / 11 x64 便携版，无需安装。其他平台没有对应的下载包。'],
    ['为什么 Windows 提示发布者未知？', '当前便携版未做 Windows 代码签名。请从 Otter 的 GitHub Releases 获取压缩包，并在运行前核对 SHA-256。校验不一致时不要运行。'],
    ['截图会上传到云端吗？', '普通截图、钉图和编辑无需云账号，也不会自行上传截图。主动投射或调用 Loom 能力时，图像可能传给你授权的设备或服务。'],
    ['离线识字需要 Loom 吗？', '不需要。静态钉图上的基础 OCR 使用本机能力。若识别不出某种语言，请检查 Windows 对应的语言包。翻译和 Art 节点需要另行连接并授权 Loom。'],
    ['怎么录屏？一次可以录多久？', '右键系统托盘中的 Otter 图标，选择「区域录屏」，框选区域或窗口后开始录制。单次有效录制最长 3 分钟，暂存和输出各有 5 GiB 上限，可能提前达到。'],
  ],
  privacy: '隐私说明', issues: '反馈问题', credits: '素材声明', top: '回到顶部',
};

const en = {
  lang: 'en', path: '/en/', alternate: '/', other: '简体中文', switchLanguage: 'Switch to Simplified Chinese',
  title: 'Otter · Screenshots, pins and screen recording for Windows',
  intro: 'Otter is a free, open-source screenshot tool for Windows. Capture scrolling pages, pin and annotate images, copy text offline, and record your screen.',
  skip: 'Skip to content', nav: 'Main navigation', menu: 'Navigation menu',
  links: ['Features', 'What’s new', 'Get started', 'FAQ'],
  announcement: `${tag} is here`, heading: ['Capture it.', 'Pin it.'],
  download: 'Download for Windows', watch: 'Watch demo', portable: 'Portable ZIP',
  artwork: 'Screenshot example: a green selection frames snowy mountains under the northern lights. Choose a tool below to preview annotations or pinning.',
  tools: ['Capture area', 'Rectangle', 'Ellipse', 'Arrow', 'Pen', 'Text', 'Mosaic', 'Pin to desktop'],
  toolbox: 'Preview screenshot tools', annotation: 'Aurora', pinLabel: 'Pinned to desktop',
  video: 'Otter in action', close: 'Close demo', silent: 'Silent demo · 1 min 44 sec',
  videoText: 'Select and pin an image, measure distances and cover text. Connect to Loom to adjust colors, compare the results and share a view with another device. Then retouch a detail under magnification, record your screen and export.',
  loading: 'Loading demo…', videoError: 'The video could not be played. See the written guide instead.',
  featuresTitle: 'More than screenshots', allFeatures: 'All features and shortcuts',
  features: [
    ['Precise capture', 'Snap to a control and fine-tune the edges one pixel at a time. Scroll to stitch together a long page.'],
    ['Desktop pins', 'Keep a reference above your windows, then add arrows or text. Use a live pin to watch a changing region.'],
    ['Offline OCR', 'Copy text from a static pin. Read QR codes and supported barcodes right on your PC.'],
    ['Screen recording', 'Record a window or an area, with optional audio. Save an MP4 or trim a clip into a GIF or animated WebP.'],
  ],
  newTitle: 'What’s new', notes: 'Read release notes',
  highlights: [
    ['Scroll in both directions', 'Switch to 2D capture and move across wide tables or large canvases to stitch them into a single image.'],
    ['Replace text in place', 'Use Magic Eraser to remove text, then match the original color, size and baseline as you type.'],
    ['Turn clicks into a tutorial', 'Capture the moment before each click. Reorder steps, mask details and export a long image, Markdown or HTML.'],
  ],
  startTitle: 'Get started', guide: 'Read the guide', guideFile: 'getting-started.md',
  steps: [
    ['Download and extract', 'Verify the ZIP’s SHA-256, then extract the entire archive. Keep otter.exe and otter_live_hover_hook.dll together. Double-click otter.exe.'],
    ['Drag and release to pin', 'Press Ctrl + 1 and drag to select an area. Release to pin it in place by default, or hold Ctrl as you release to copy instead.'],
    ['Mark up and share', 'Click the pin and press Ctrl + E to open the editing toolbar. Press Ctrl + C to copy the image or Ctrl + S to open the export panel.'],
  ],
  checksum: 'Download checksum', keyTitle: 'Default shortcuts', global: 'Global', focused: 'With a static pin focused',
  shortcuts: ['Capture area', 'Freeze before selecting', 'Live pin', 'Scrolling capture', 'Toggle editing toolbar', 'Recognize and copy text', 'Copy image', 'Save and style'],
  faqTitle: 'Frequently asked questions',
  faq: [
    ['Is Otter free? Which systems does it support?', 'The Otter desktop app is free and open source. This portable release runs on Windows 10 and 11 x64, with no installer. It does not include builds for other platforms.'],
    ['Why does Windows show an unknown publisher?', 'This portable build is not code-signed. Get the ZIP from Otter’s GitHub Releases and check the SHA-256 before running it. Do not run the app if the hashes differ.'],
    ['Are my screenshots uploaded?', 'Normal capture, pinning and editing need no cloud account and don’t upload your screenshots. Sharing or invoking a Loom capability can send images to devices or services you authorize.'],
    ['Do I need Loom to copy text offline?', 'No. Basic OCR on static pins runs locally. If a language isn’t recognized, check your Windows language packs. Translation and Art nodes need a separate authorized Loom connection.'],
    ['How do I record, and for how long?', 'Right-click the Otter tray icon, select Record region, choose an area or window and start recording. Active capture is limited to three minutes. Staging and output each have a 5 GiB limit that can be reached sooner.'],
  ],
  privacy: 'Privacy', issues: 'Report an issue', credits: 'Asset credits', top: 'Back to top',
};

export const languages = [zh, en];
