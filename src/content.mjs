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
  links: ['功能', '快速上手', '使用手册', '常见问题'],
  heading: ['截下画面', '钉在手边'],
  pitch: '免费开源的 Windows 截图工具。<br>截长图、离线取字，也能录屏做教程。',
  download: '下载 Windows 版', watch: '观看演示', portable: '便携版 ZIP',
  artwork: 'Otter 水獭娘在湖边挥手',
  video: 'Otter 产品介绍动画', close: '关闭演示', silent: '无声动画 · 1 分 44 秒',
  videoText: '框选图片并钉在桌面，测量距离、遮挡文字。连接 Loom 后调整图像色彩，对比处理前后的画面，再向另一台设备投射。最后用放大镜修图，录制操作并导出。',
  loading: '正在加载演示…', videoError: '视频无法播放，请查看使用指南。',
  allFeatures: '完整功能与快捷键',
  notes: '发布说明',
  startTitle: '快速上手', guide: '查看使用指南', guideFile: 'getting-started.zh-CN.md',
  checksum: '下载校验文件', keyTitle: '默认快捷键', global: '全局', focused: '选中静态钉图后',
  shortcuts: ['区域截图', '历史记录', '实时钉图', '滚动长截图', '开关编辑工具栏', '识别并复制文字', '复制图片', '保存与美化导出'],
  faqTitle: '常见问题',
  faq: [
    ['Otter 免费吗？支持哪些系统？', 'Otter 桌面应用免费开源。这里提供 Windows 10 / 11 x64 便携版，无需安装。其他平台没有对应的下载包。'],
    ['为什么 Windows 提示发布者未知？', '当前便携版未做 Windows 代码签名。请从 Otter 的 GitHub Releases 获取压缩包，并在运行前核对 SHA-256。校验不一致时不要运行。'],
    ['截图会上传到云端吗？', '普通截图、钉图和编辑无需云账号，也不会自行上传截图。主动投射或调用 Loom 能力时，图像可能传给你授权的设备或服务。'],
    ['离线识字需要 Loom 吗？', '不需要。静态钉图上的基础 OCR 使用本机能力。若识别不出某种语言，请检查 Windows 对应的语言包。翻译和 Art 节点需要另行连接并授权 Loom。'],
    ['发图前怎样遮住敏感信息？', '在编辑栏选择不透明的实心遮挡，逐处挡住内容。打开导出的扁平图片检查边缘和遗漏，再分享成图。不要只用模糊、马赛克，也不要发送可编辑草稿或原图。'],
    ['为什么录屏没有声音？能录多久？', '录屏默认静音。开始前可分别开启麦克风和系统声音，后者会录入其他应用的声音。需要音轨时用 MP4。单次有效录制最长 3 分钟，暂存和输出各有 5 GiB 上限，可能提前达到。'],
    ['哪些功能需要连接 Loom？', '截图、钉图、标注、录屏、教程截图和本机取字都可以独立使用。翻译、结构化表格、公式和 Art 节点需要相应能力包与授权；跨设备投射还需要接收端配对。'],
  ],
  privacy: '隐私说明', issues: '反馈问题', credits: '素材声明', top: '回到顶部',
};

const en = {
  lang: 'en', path: '/en/', alternate: '/', other: '简体中文', switchLanguage: 'Switch to Simplified Chinese',
  title: 'Otter · Screenshots, pins and screen recording for Windows',
  intro: 'Otter is a free, open-source screenshot tool for Windows. Capture scrolling pages, pin and annotate images, copy text offline, and record your screen.',
  skip: 'Skip to content', nav: 'Main navigation', menu: 'Navigation menu',
  links: ['Features', 'Get started', 'User manual', 'FAQ'],
  heading: ['Capture it.', 'Pin it.'],
  pitch: 'Free, open-source screen capture for Windows. Copy text offline or record a walkthrough.',
  download: 'Download for Windows', watch: 'Watch tour', portable: 'Portable ZIP',
  artwork: 'Otter’s mascot waving by the lake',
  video: 'Otter product animation', close: 'Close demo', silent: 'Silent animation · 1 min 44 sec',
  videoText: 'Select and pin an image, measure distances and cover text. Connect to Loom to adjust colors, compare the results and share a view with another device. Then retouch a detail under magnification, record your screen and export.',
  loading: 'Loading demo…', videoError: 'The video could not be played. See the written guide instead.',
  allFeatures: 'All features and shortcuts',
  notes: 'Release notes',
  startTitle: 'Get started', guide: 'Read the guide', guideFile: 'getting-started.md',
  checksum: 'Download checksum', keyTitle: 'Default shortcuts', global: 'Global', focused: 'With a static pin focused',
  shortcuts: ['Capture area', 'History', 'Live pin', 'Scrolling capture', 'Toggle editing toolbar', 'Recognize and copy text', 'Copy image', 'Save and style'],
  faqTitle: 'Frequently asked questions',
  faq: [
    ['Is Otter free? Which systems does it support?', 'The Otter desktop app is free and open source. This portable release runs on Windows 10 and 11 x64, with no installer. It does not include builds for other platforms.'],
    ['Why does Windows show an unknown publisher?', 'This portable build is not code-signed. Get the ZIP from Otter’s GitHub Releases and check the SHA-256 before running it. Do not run the app if the hashes differ.'],
    ['Are my screenshots uploaded?', 'Normal capture, pinning and editing need no cloud account and don’t upload your screenshots. Sharing or invoking a Loom capability can send images to devices or services you authorize.'],
    ['Do I need Loom to copy text offline?', 'No. Basic OCR on static pins runs locally. If a language isn’t recognized, check your Windows language packs. Translation and Art nodes need a separate authorized Loom connection.'],
    ['How do I hide sensitive details?', 'Use opaque redaction. Check the edges and any missed areas in the flattened export, then share only that file. Do not rely on blur or mosaic, or send editable drafts or originals.'],
    ['Why is my recording silent? How long can I record?', 'Audio is off by default. Enable the microphone or system audio before recording and use MP4 for sound. System audio includes other apps. Active capture is limited to three minutes. Staging and output each have a 5 GiB limit that can be reached sooner.'],
    ['Which tools require Loom?', 'Capture, pins, annotation, recording, tutorials and local OCR work independently. Translation, structured tables, formulas and Art require authorized capabilities. Projection also requires a paired receiver.'],
  ],
  privacy: 'Privacy', issues: 'Report an issue', credits: 'Asset credits', top: 'Back to top',
};

export const languages = [zh, en];
