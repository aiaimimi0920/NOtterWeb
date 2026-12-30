// Task IDs are also stable anchors shared by the two languages and both entry points.
// Controls follow the desktop tag in content.mjs, not the development branch.
import { extra } from './topics.mjs';
export const roles = [
  ['office', '日常办公', 'Office', 'feedback', 'reference', 'ocr', 'scroll', 'cover', 'stitch'],
  ['study', '学习与教学', 'Study & teaching', 'tutorial', 'ocr', 'brush', 'stamp', 'focus', 'pages'],
  ['pen', '设计与创作', 'Design & creation', 'compare', 'ruler', 'palette', 'contrast', 'retouch', 'style'],
  ['code', '开发与测试', 'Dev & QA', 'gif', 'live', 'precision', 'feedback', 'angle', 'path'],
];

export const groups = [
  ['智能截图与选区', 'Smart capture', 'setup', 'region', 'precision', 'clean', 'repeat', 'freeze'],
  ['滚动截图与长图', 'Scrolling capture', 'scroll', 'seams', 'pages'],
  ['桌面钉图', 'Desktop pins', 'reference', 'edge', 'pass', 'arrange', 'frames'],
  ['实时观察与画板', 'Live pins & boards', 'live', 'snapshot', 'board', 'present'],
  ['离线取字与识码', 'Offline OCR & codes', 'ocr', 'silent', 'codes'],
  ['标注与讲解', 'Annotation', 'feedback', 'stamp', 'bubble', 'focus', 'brush', 'curve'],
  ['修图与隐私保护', 'Editing & privacy', 'cover', 'edit', 'strip', 'eraser', 'retouch', 'simplify'],
  ['测量、配色与对比', 'Measure & compare', 'compare', 'ruler', 'angle', 'palette', 'contrast'],
  ['录屏与动图', 'Recording & GIFs', 'record', 'audio', 'studio', 'gif', 'camera'],
  ['分步教程', 'Step-by-step guides', 'tutorial', 'review', 'publish'],
  ['整理、导出与设置', 'Organize & export', 'quick', 'history', 'library', 'stitch', 'style', 'watermark', 'save', 'vault', 'path', 'cli', 'settings'],
  ['Loom 扩展与协作', 'Loom & collaboration', 'translate', 'tables', 'formula', 'art', 'project', 'wall'],
];

// Show task names to new users but familiar feature names in the reference index.
export const featureNames = {
  feedback: ['箭头与文字标注', 'Arrows and text'], scroll: ['滚动长截图与二维拼接', 'Scrolling and 2D capture'],
  cover: ['实心遮挡与隐私打码', 'Opaque redaction'], ocr: ['离线 OCR 取字与复制', 'Offline OCR and text copy'],
  reference: ['桌面钉图与锁定', 'Pin and lock a reference'], pages: ['长图分页导出', 'Split long images into pages'],
  ruler: ['像素标尺与间距', 'Pixel ruler and spacing'], palette: ['提取主色与复制 CSS', 'Dominant colors and CSS'],
  contrast: ['放大镜取色与对比度', 'Magnifier and color contrast'], freeze: ['冻结截图', 'Freeze before capture'],
  record: ['区域与窗口录屏', 'Record a window or region'], live: ['实时钉图', 'Live pins'],
  tutorial: ['教程截图与分步导出', 'Tutorial capture and export'], bubble: ['引线气泡', 'Leader bubbles'],
  stamp: ['序号与审阅图章', 'Numbering and review stamps'], gif: ['视频裁剪与 GIF 导出', 'Trim video and export GIFs'],
  stitch: ['多图拼接', 'Stitch pins'], style: ['背景与美化导出', 'Backgrounds and export styling'],
};

// Title, short goal, steps, contextual note. Short references have one instruction.
export const handbook = {
  ...extra,
  pass: [
    ['透明度和鼠标穿透', '让钉图不挡住下面的窗口', ['在钉图上按住 Alt 滚动滚轮调节透明度。需要点击下方窗口时，结束编辑后从钉图右键菜单开启鼠标穿透。', '按 Ctrl+Alt+4 恢复鼠标输入。只想防止误移动时，用 L 锁定即可。']],
    ['Opacity and click-through', 'Work in a window underneath a pin', ['Hold Alt and scroll over a pin to change its opacity. Finish editing, then enable click-through in the pin menu to interact with the window underneath.', 'Press Ctrl+Alt+4 to restore input. To prevent accidental movement, use L to lock instead.']],
  ],
  simplify: [
    ['极简块化与界面简化', '把无关的界面细节变成色块', ['选中钉图按 Ctrl+E，选「极简块化」。用「框选区域简化」处理局部，或选「保留焦点·周边一键块化」后框住要保留的内容。', '调整配色和合并粒度，检查效果。敏感信息请另用实心遮挡。']],
    ['Simplify UI', 'Turn distracting details into blocks', ['Press Ctrl+E on a pin and choose Simplify. Select an area to simplify, or keep the focus region and simplify its surroundings.', 'Adjust the palette and granularity. For sensitive details, use opaque redaction separately.']],
  ],
  angle: [
    ['角度标尺与辅助线', '切换角度测量，查看同色区域尺寸', ['选中本机静态钉图，按 Alt+R，在二级工具栏切换线段或角度。悬停可查看连续同色区域的宽、高与边距。', '辅助线和未完成的标尺不会导出。普通剪贴板图片也不包含已完成的标尺。']],
    ['Angles and hover guides', 'Switch measurement modes and inspect color runs', ['Press Alt+R on a local static pin. Select line or angle in the secondary toolbar. Hover to inspect the width, height and margins of continuous color runs.', 'Hover guides and unfinished rulers are not exported. Clipboard images also exclude finished rulers.']],
  ],
  brush: [
    ['铅笔、毛笔和高亮', '选择固定粗细或随速度变化的笔迹', ['按 Ctrl+E，在铅笔按钮的下拉菜单里选画笔。铅笔粗细固定，可开启高亮；毛笔随运笔速度改变粗细。', '拖动画线，按住 Shift 画直线。调整平滑度只影响之后的笔迹。']],
    ['Pencil, brush and highlighter', 'Choose fixed or variable stroke width', ['Press Ctrl+E and open the pencil dropdown. Pencil has a fixed width and a highlight toggle. Brush width varies with speed.', 'Drag to draw. Hold Shift to draw a straight line. Smoothing changes affect only new strokes.']],
  ],
  curve: [
    ['贝塞尔曲线', '用控制点微调弧线', ['按 Ctrl+E，从直线工具的下拉菜单选择贝塞尔曲线，拖出起点和终点。', '拖黄色控制点改变曲率，双击曲线中段增加节点。从端点旁的 + 向外拖动可延长曲线。']],
    ['Bezier curves', 'Fine-tune an arc with handles', ['Press Ctrl+E, choose Bezier Curve from the line dropdown and drag between endpoints.', 'Move yellow handles to adjust curvature. Double-click the curve to add a node or drag the + beside an endpoint to extend it.']],
  ],
  audio: [
    ['录屏帧率、麦克风与系统声音', '区分旁白和电脑播放的声音', ['开始区域录屏前选择 15、30 或 60 fps。默认静音，需要时分别开启麦克风或系统声音。系统声音包含其他应用的声音。', '保存为 MP4 可保留音轨。暂存和输出各有 5 GiB 上限，可能在 3 分钟前达到上限。']],
    ['Frame rate, microphone and system audio', 'Choose narration or computer sound', ['Choose 15, 30 or 60 fps before recording. Audio is off by default. Enable microphone and system audio separately. System audio includes other apps.', 'Export MP4 to keep audio. Staging and output each have a 5 GiB limit, which can be reached before three minutes.']],
  ],
  board: [
    ['实时画板标注', '在实时钉图上边讲边画', ['按 Ctrl+2 选中要讲解的区域，点击实时钉图使其获得焦点。', '按 Alt+B 打开实时画板标注。只需在一张静止画面上批注时，请用 Ctrl+1 截图后按 Ctrl+E。']],
    ['Live drawing board', 'Draw while presenting a live region', ['Use Ctrl+2 to select the area, then focus the live pin.', 'Press Alt+B for live annotation. For a still image, capture with Ctrl+1 and edit the pin with Ctrl+E instead.']],
  ],
  vault: [
    ['Vault 与 Markdown 链接', '保存图片并插入笔记', ['在命名设置中指定本地 Vault 目录和 Markdown 模板。', '右键钉图或快速访问卡片，选择保存到 Vault 并复制链接，再粘贴到笔记里。']],
    ['Vault and Markdown links', 'Save images into a notes library', ['Choose a local Vault folder and a Markdown template in naming settings.', 'Right-click a pin or Quick Access card to save to the Vault and copy its link. Paste it into your note.']],
  ],
  cli: [
    ['命令行 OCR', '从本地图片读取文字', ['先在同一 Windows 会话中运行 Otter。在程序目录打开 PowerShell，把示例路径换成你的图片绝对路径。', '.\\otter.exe ocr "C:\\Images\\shot.png" --json']],
    ['Command-line OCR', 'Read text from a local file', ['Start Otter in the same Windows session. Open PowerShell in the app folder and substitute your absolute image path.', '.\\otter.exe ocr "C:\\Images\\shot.png" --json']],
  ],
  precision: [
    ['吸附控件与精细选区', '像素微调、挖空和追加', ['进入 Ctrl+1 选区后悬停控件，滚轮上下切换父子层级，单击确认。手动拖选时停住鼠标，用方向键逐像素微调。', '起笔前或拖选中按 Tab 进入精调，按住 Alt 在选区内拖动挖空，在外部拖动追加。G 切换空隙填充，Enter 钉图或 Ctrl+C 复制。']],
    ['Snap and refine a selection', 'Controls, pixels and cutouts', ['After Ctrl+1, hover over a control, scroll between parent and child and click to accept. Pause during a drag and use arrows to adjust by a pixel.', 'Press Tab before or during selection. Alt-drag inside to subtract or outside to add. G cycles gap fills. Enter pins; Ctrl+C copies.']],
  ],
  history: [
    ['找回历史截图', '筛选、重新钉出与重截', ['按 Ctrl+H 打开历史记录，用日期或尺寸筛选。选中卡片按 Enter 重新钉出，多选后按 Ctrl+Enter 批量钉出。', '普通选区中按 R 或 Shift+R 可轮换最近的区域。右键托盘选择「清空钉图」会立即关掉全部钉图，但不会删除历史。']],
    ['Recover a previous capture', 'History and recapture', ['Press Ctrl+H, filter by date or dimensions and press Enter on a card. Use Ctrl+Enter to restore multiple selections.', 'In region capture use R or Shift+R to cycle recent areas. Clearing all pins from the tray closes them immediately but retains history.']],
  ],
  codes: [
    ['识别二维码和条形码', '离线扫码，复制结果', ['用 Ctrl+1 框住清晰完整的码，选中静态钉图按 Ctrl+4。二维码和支持的条形码会随文字一起识别，不会自动打开网址。', '只想取字时，可在区域选择中按 Ctrl+T，直接把识别结果复制到剪贴板。']],
    ['Read QR codes and barcodes', 'Decode and copy offline', ['Capture the whole symbol with Ctrl+1. Focus the static pin and press Ctrl+4. Supported codes are recognized with text. Links do not open automatically.', 'For text without a pin, press Ctrl+T during region selection to copy local OCR results.']],
  ],
  edit: [
    ['裁剪、扩图与标注', '画笔、形状、聚光灯和参数', ['点钉图按 Ctrl+E 打开编辑栏。用裁剪手柄调整画布，或选择画笔、形状、文字、聚光灯、模糊或马赛克。旋转和翻转在钉图设置中。', '按 Tab 开参数面板。Delete 删除选中标注，Ctrl+Z 撤销，Ctrl+Y 重做。Esc 先结束当前操作，钉图空闲时才关闭。']],
    ['Crop, expand and annotate', 'Drawing, spotlight and settings', ['Click a pin and press Ctrl+E. Use crop handles to resize the canvas or choose brushes, shapes, text, spotlight, blur or mosaic. Rotate and flip in pin settings.', 'Tab opens parameters. Delete removes selected marks. Ctrl+Z undoes; Ctrl+Y redoes. Esc cancels the current action before closing an idle pin.']],
  ],
  retouch: [
    ['魔术橡皮擦与智能补字', '修掉多余内容，原位替换文字', ['选中钉图按 Ctrl+E，用魔术橡皮擦框住多余内容。要替换文字时先开启「擦除后自动补字」，擦掉原文后在原位置输入。', '对照相邻文字检查字号、颜色和基线。背景复杂时先检查填补效果，不满意可按 Ctrl+Z 撤销。']],
    ['Magic Eraser and smart refill', 'Erase and replace text', ['Press Ctrl+E on a pin and select the unwanted area with Magic Eraser. To replace text, enable Type after erasing and type in place.', 'Check font size, color and baseline against nearby text. Inspect busy backgrounds and undo with Ctrl+Z if needed.']],
  ],
  save: [
    ['复制、快存和批量拖出', '剪贴板与 PNG 文件', ['选中静态钉图后，Ctrl+C 复制图片，Ctrl+S 打开导出面板。在区域选取中按 Ctrl+S 则直接快存 PNG。', '在浏览或平移状态下，按住 Shift 拖到资源管理器导出 PNG 副本。用 Ctrl 多选 2–32 张静态钉图后，可成组拖出。']],
    ['Copy, quick-save and drag out', 'Clipboard and PNG files', ['On a static pin, Ctrl+C copies the image and Ctrl+S opens export. During region selection, Ctrl+S quick-saves a PNG instead.', 'In browse or pan mode, Shift-drag to File Explorer for a PNG copy. Ctrl-select 2–32 static pins to drag out a group.']],
  ],
  path: [
    ['给本地 AI 工具传图片路径', '复制扁平 PNG 路径', ['完成遮挡和批注后，右键静态钉图，选「复制扁平 PNG 路径供 AI 使用」。只复制本机缓存路径，不会自动发送图片。', '路径不是永久存档。交给其他软件前检查最终画面，以及该软件会把文件发往哪里。']],
    ['Copy an image path for AI', 'Flattened local PNG', ['Finish redaction and notes, then right-click a static pin and choose Copy flattened PNG path for AI. Only the local cache path is copied. No image is sent.', 'The path is temporary. Review the image and the receiving app’s sharing behavior before handing it off.']],
  ],
  translate: [
    ['翻译图片中的文字', '需要 Loom 翻译能力', ['先连接 Loom，安装、启用并授权所需能力包。选中钉图按 Ctrl+5 翻译，没有 OCR 结果时会先识别。', '按 Alt+5 切换翻译结果。仅复制原文请用 Ctrl+4，本机取字不依赖翻译服务。']],
    ['Translate image text', 'Requires Loom translation', ['Connect Loom, install, enable and authorize the required capability. Press Ctrl+5 on a pin to translate, running OCR first if needed.', 'Alt+5 toggles translation. For the original text only, Ctrl+4 uses local OCR without translation.']],
  ],
  art: [
    ['串联 Art 节点', '需要 Loom 能力包和授权', ['连接 Loom 并启用授权的能力包。选中钉图按 Shift+1 打开 Art 菜单，按可用目录添加节点。', 'F6 进入或离开端点栏，用 Tab 或方向键移动，Ctrl+Enter 连接有效端点，F2 定位公开参数。']],
    ['Connect Art nodes', 'Requires authorized Loom capabilities', ['Connect Loom and enable an authorized capability package. On a pin, press Shift+1 to choose available Art nodes.', 'F6 toggles endpoint navigation. Use Tab or arrow keys, Ctrl+Enter to connect valid endpoints and F2 to focus the public parameter.']],
  ],
  project: [
    ['跨设备投射钉图', '授权、接收和停止同步', ['两端连接同一 Loom，完成配对和审批，接收端启用接收。选中钉图按 Ctrl+E，打开「钉图设置 → 投射」，勾选设备并确认。', '在接收端核对画面。关闭面板不会停止同步，需取消勾选并确认。二维码或链接邀请可从托盘「接收投射」导入。']],
    ['Project a pin to another device', 'Pair, receive and stop syncing', ['Pair and approve both devices on the same Loom. Enable receiving. Focus the pin, press Ctrl+E and open Pin settings → Projection. Choose a device and confirm.', 'Verify the receiving screen. Deselect and confirm to stop syncing; closing the panel does not stop it. Import QR or link invites from Receive projection in the tray.']],
  ],
  wall: [
    ['实时观看与 Tile 墙面', '区分实时画面、图片投射与独立墙面', ['要看动态画面，从实时钉图发布到 Loom，在已授权的接收端选择 LiveRelay 会话加入观看。加入观看不会获得输入控制权。', 'Tile 是独立墙面模式。先在 Loom 配置墙面和授权，再在 Otter 设备选择输出显示器。它不是普通钉图工作区。']],
    ['Live viewing and Tile walls', 'Choose the right display mode', ['Publish a live pin to Loom and join the LiveRelay session from an authorized viewer. Watching does not grant input control.', 'Tile is a separate wall terminal. Configure and authorize the wall in Loom, then select an output display on the Otter device. It is not a normal pin workspace.']],
  ],
  setup: [
    ['第一次运行 Otter', '启动 Windows 便携版', ['从本页下载 ZIP，核对 SHA-256 后完整解压。', '保留同一目录下的 otter.exe 和 otter_live_hover_hook.dll，双击 otter.exe。', '右键托盘里的 Otter 图标，从「Language / 语言」切换界面语言。'], '如果快捷键和这里不同，请检查自定义键位、当前选中的窗口和输入框。'],
    ['Run Otter for the first time', 'Start the portable Windows app', ['Download the ZIP, verify its SHA-256 and extract the entire archive.', 'Keep otter.exe and otter_live_hover_hook.dll together. Double-click otter.exe.', 'Right-click Otter in the system tray and open Language / 语言 to change languages.'], 'If a key behaves differently, check custom bindings and which window or text field has focus.'],
  ],
  region: [
    ['截一块屏幕', '钉住、复制或直接导出', ['按 Ctrl+1，拖动框选，松开鼠标默认钉在原处。', '只要图片时，在松手时按住 Ctrl，然后到目标窗口粘贴。', '松手时按住 Alt 可钉图并编辑，按住 Ctrl+Shift 则直接打开导出面板。'], '拖动时按住空格平移选框，按住 Shift 锁定正方形。'],
    ['Capture a region', 'Pin, copy or export', ['Press Ctrl+1, drag a rectangle and release to pin it in place.', 'Hold Ctrl as you release to copy instead. Paste into the destination.', 'Hold Alt on release to pin and edit, or Ctrl+Shift to go straight to export.'], 'While dragging, hold Space to move the selection or Shift to keep it square.'],
  ],
  feedback: [
    ['给同事标出修改位置', '在截图上指出哪一处要改，再发到聊天窗口。', ['按 Ctrl+1 框住需要修改的区域，松手后截图会钉在桌面。', '点一下钉图，按 Ctrl+E 展开编辑栏。用箭头指向问题，再用文字写下修改意见。', '结束文字输入，选中钉图按 Ctrl+C，到聊天窗口粘贴图片。'], '画错了？按 Ctrl+Z 撤销上一步，按 Ctrl+Y 重做。'],
    ['Mark up a change request', 'Show a colleague exactly where to make a change.', ['Press Ctrl+1, drag around the relevant area and release to pin it.', 'Click the pin and press Ctrl+E. Point to the issue with an arrow and add a text note.', 'Finish typing, focus the pin and press Ctrl+C. Paste the image into your chat.'], 'Use Ctrl+Z to undo and Ctrl+Y to redo.'],
  ],
  scroll: [
    ['截完整的网页或表格', '用滚动长截图把一屏放不下的内容拼成一张图。', ['按 Ctrl+3，框住网页正文或表格的可滚动区域。', '在原窗口慢慢滚动，观察拼接预览。宽表格需要横竖移动时，先切到二维模式。', '检查接缝，按 Enter 完成。要直接存为新 PNG，按住 Shift 点击对勾。'], '每次滚动至少保留约 35% 的重叠内容。预览出现 ! 时，慢慢滚回去补齐。'],
    ['Capture a long page or table', 'Fit more than one screen into a single image.', ['Press Ctrl+3 and select the scrolling part of the page or table.', 'Scroll slowly in the source. For a wide table, select 2D before moving across and down.', 'Check the seams and press Enter to finish. Shift-click the check mark to save a new PNG directly.'], 'Keep at least 35% overlap. Scroll slowly back over any area marked !.'],
  ],
  cover: [
    ['发图前遮住个人信息', '分享订单或表单前，挡住姓名、电话和地址。', ['按 Ctrl+1 截取表单，松手钉图，选中后按 Ctrl+E。', '在效果菜单选「实心遮挡」，开启「矩形区域」后框住每段敏感内容。', '逐处检查边缘和遗漏，按 Ctrl+S 导出图片，核对成图后再发送。'], '需要完全遮住文字时，用不透明的实心遮挡，不要只做模糊处理。'],
    ['Hide private details', 'Cover names, addresses and phone numbers before sharing.', ['Capture the form with Ctrl+1. Click the pin and press Ctrl+E.', 'Choose opaque redaction in the effects menu. Enable rectangle mode and cover each private field.', 'Check the edges and missed fields. Export with Ctrl+S and review the saved image before sharing.'], 'Use opaque redaction instead of blur when text must be fully covered.'],
  ],
  ocr: [
    ['把课件里的字复制到笔记', '用本机 OCR 提取图片或扫描页里的文字，省去手打。', ['按 Ctrl+1，只框住要摘录的段落，松开鼠标生成静态钉图。', '点一下钉图，按 Ctrl+4 识别并复制文字。', '到笔记中粘贴，对照原图核对数字、单位和专有名词。'], '按 Alt+4 可查看或隐藏识别结果。本机取字不需要 Loom；识别失败时检查 Windows OCR 语言包。'],
    ['Copy slide text into notes', 'Extract text from an image or scan with local OCR.', ['Press Ctrl+1, select just the paragraph and release to create a static pin.', 'Click the pin and press Ctrl+4 to recognize and copy the text.', 'Paste into your notes. Check figures, units and names against the original.'], 'Alt+4 toggles results. Local OCR needs no Loom connection. Check the Windows OCR language pack if recognition fails.'],
  ],
  reference: [
    ['把参考图留在手边', '一边读图表，一边写报告，不用来回切窗口。', ['按 Ctrl+1 框选图表，松手后把钉图拖到文档旁边。', '选中钉图，在浏览状态按 L 锁定位置和尺寸。', '回到文档继续写。用完后点钉图，按 L 解锁，再在空闲状态按 Esc 关闭。'], '锁定不等于鼠标穿透。仍可以右键打开菜单或复制图片。'],
    ['Keep a reference in view', 'Read a chart while writing without switching windows.', ['Drag with Ctrl+1 to select the chart. Release and move the pin beside your document.', 'Focus the pin in browse mode and press L to lock its position and size.', 'Write in your document. When done, focus the pin, press L to unlock, then Esc while idle to close.'], 'A lock is not click-through. You can still right-click or copy the image.'],
  ],
  pages: [
    ['把长图拆成 A4 分页', '把很长的资料分成更容易阅读的几页。', ['用 Ctrl+3 选中正文，滚动后按 Enter 完成，选中生成的长钉图。', '按 Ctrl+S，选择 PNG。如果长边超过 2400 像素，选择 A4 分片。', '导出后按编号检查每一页的接缝，再整理进学习资料。'], '也可以选择 16:9 或自定义分片长度。保留「单个文件」就不会切分。'],
    ['Split a long image into A4 pages', 'Break a long reference into readable pages.', ['Use Ctrl+3 to select the text. Scroll, press Enter and focus the resulting long pin.', 'Press Ctrl+S and select PNG. If the long edge exceeds 2400 pixels, choose A4 pages.', 'Export and check the numbered pages at each join before adding them to your notes.'], 'You can also use 16:9, a custom pixel length or a single file.'],
  ],
  ruler: [
    ['量出控件之间的间距', '在截图上读出两个元素相隔多少像素。', ['按 Ctrl+1 截下两个控件，松手后点一下静态钉图。', '按 Alt+R 开启像素标尺，从一个控件的边缘拖到另一个边缘。', '松手读取源图像素距离，按 Esc 退出测量。'], '标尺默认不导出。若要把完成的标尺放进文件，先选「显示与导出 → 允许导出」，再导出图片。'],
    ['Measure spacing between controls', 'Check the gap between two elements in source pixels.', ['Use Ctrl+1 to capture both controls. Release and click the static pin.', 'Press Alt+R for the pixel ruler. Drag from one edge to the other.', 'Release to read the distance in source pixels. Press Esc to exit measurement.'], 'Rulers are excluded by default. Enable export under Display & export before exporting a file with finished rulers.'],
  ],
  palette: [
    ['提取参考图的配色', '从一张图中找出主色，复制给设计或前端同事。', ['按 Ctrl+1 框住参考图，松手生成静态钉图。', '右键钉图，选择提取主色。悬停色块，检查它在图中的位置。', '点击色块复制单个颜色，或选择复制 CSS 带走整组配色。'], '保持源钉图焦点，把鼠标放在色块上按 Tab 可切换颜色格式。'],
    ['Extract a color palette', 'Share the dominant colors of a reference with your team.', ['Select a reference with Ctrl+1 and release to pin it.', 'Right-click the static pin and extract dominant colors. Hover over a swatch to see where it appears.', 'Click a swatch to copy one color or choose Copy CSS for the palette.'], 'Keep the source pin focused and press Tab over a swatch to cycle color formats.'],
  ],
  contrast: [
    ['检查文字和背景的对比度', '取两个颜色，给评审意见附上对比报告。', ['按 Ctrl+1 进入区域截图，按 Z 打开放大镜，指向文字内部。', '按 W 锁定第一个颜色，再指向背景。', '按 Shift+C 复制对比报告，按 Esc 退出选区，然后粘贴到评审记录。'], '只需要当前颜色时按 C。要换掉第一个取色点，按 Shift+W。'],
    ['Compare text and background', 'Sample two colors for a contrast report.', ['Press Ctrl+1, open the magnifier with Z and point inside a letter.', 'Press W to lock the first color. Point at the background.', 'Press Shift+C to copy the report. Press Esc to leave capture and paste it into your review.'], 'C copies just the current color. Shift+W replaces the first sample.'],
  ],
  freeze: [
    ['截下转瞬即逝的报错', '先冻结桌面，再慢慢框选悬浮提示或菜单。', ['让报错提示出现，按 Ctrl+Shift+1，在选区前冻结桌面。', '框住提示和必要的上下文，松手钉图。', '点钉图按 Ctrl+E，遮住账号等信息，再按 Ctrl+C 复制图片贴进问题单。'], '如果提示消失得太早，按 Esc 取消本次选区，重新触发提示后再试。'],
    ['Catch a disappearing error', 'Freeze a tooltip or menu before you select it.', ['Trigger the message and press Ctrl+Shift+1 to freeze the desktop before selecting.', 'Select the message and nearby context, then release to pin it.', 'Click the pin and press Ctrl+E. Cover account details, then copy with Ctrl+C and paste into the issue.'], 'If the message has already disappeared, cancel with Esc and trigger it again.'],
  ],
  record: [
    ['录下问题复现过程', '把触发条件和出错结果放进同一个 MP4。', ['右键托盘 Otter 图标，选「区域录屏」，框选问题窗口或区域。', '保留直接 MP4 模式，确认收音设置后开始录制，重复触发问题。', '停止录制，在默认保存目录找到 MP4，回看并检查隐私信息后再附到问题单。'], '默认静音。系统声音会录入其他应用的播放声音，单次有效录制最长 3 分钟。'],
    ['Record a bug reproduction', 'Capture the trigger and the failure in one MP4.', ['Right-click Otter in the tray, choose Record region and select the affected window or area.', 'Keep direct MP4 on, check audio settings and start recording. Reproduce the issue.', 'Stop and review the MP4 in the default save folder. Check for private details before attaching it.'], 'Recording starts muted by default. System audio includes other apps. Active recording is limited to three minutes.'],
  ],
  live: [
    ['盯住实时日志窗口', '运行测试时把变化中的日志留在编辑器旁边。', ['按 Ctrl+2，在日志窗口内部框选需要观察的几行。', '拖动实时钉图的黄色角标，把它放到编辑器旁边。', '触发一次测试，核对钉图是否跟随源窗口更新，再继续操作。'], '实时钉图不同于静态截图。能否持续刷新或转发输入，取决于源程序和当前窗口状态。'],
    ['Watch a live log window', 'Keep changing logs beside the editor during tests.', ['Press Ctrl+2 and select a few lines entirely inside the log window.', 'Drag a yellow corner of the live pin to place it beside the editor.', 'Trigger a test and verify that the pin updates with the source before continuing.'], 'Unlike a static pin, refresh and input support depend on the source app and window state.'],
  ],
  tutorial: [
    ['把点击步骤做成教程', '边操作边留图，整理成学生能照着做的分步说明。', ['右键托盘图标，选「更多截图 → 教程截图」，双击窗口或拖出区域。', '等工具条显示「录制中」再点击。记录的是点击前的画面，页面跳转后可点「补拍」。', '点「完成」，整理顺序、添加说明并检查打码，再导出长图、Markdown 或 HTML。'], '关窗会丢弃临时草稿，请先导出。自动打码默认关闭，开启后也需要检查遗漏。'],
    ['Turn clicks into a tutorial', 'Capture steps as you work and turn them into a lesson.', ['From the tray, choose More captures → Tutorial capture. Double-click a window or drag a region.', 'Wait for recording to start. Each click captures the view before the click. Take an extra shot after navigation.', 'Finish, reorder steps, add notes and check masks. Export a long image, Markdown or HTML.'], 'Export before closing: the draft is temporary. Automatic masking is off by default and can miss details.'],
  ],
  bubble: [
    ['给重点加引线气泡', '让说明文字指向要讲的按钮，又不挡住按钮本身。', ['按 Ctrl+1 截图，点钉图按 Ctrl+E，按 X 选择文字工具。', '开启「引线气泡」，在空白处按下，拖到目标按钮再松手。', '输入讲解内容，结束输入后按 Ctrl+S 导出。'], '拖气泡中心只移动文字框，拖尖端可以重新指定目标。'],
    ['Point with callouts', 'Label a button without covering it.', ['Capture with Ctrl+1. Click the pin, press Ctrl+E and choose text with X.', 'Enable a leader bubble. Press in a blank space and drag to the button, then release.', 'Type your explanation. Finish editing and export with Ctrl+S.'], 'Drag the center to move the box or drag the tip to retarget it.'],
  ],
  stamp: [
    ['用序号和图章批改', '把讲解顺序和对错标记放在同一张图上。', ['用 Ctrl+1 截下内容，选中钉图按 Ctrl+E，再按 N 选择序号工具。', '按讲解顺序点击标号。用徽章按钮的小箭头切换到 ✓、✗、! 或 ?。', '单击盖章或向外拖动改变大小，检查后按 Ctrl+C 复制图片。'], '图章不会占用下一个序号，按 Ctrl+Z 可以撤销。'],
    ['Number and stamp feedback', 'Combine numbered instructions with review marks.', ['Capture with Ctrl+1, focus the pin, press Ctrl+E and select the number tool with N.', 'Click to number items. Use the badge dropdown to switch to ✓, ✗, ! or ?.', 'Click to stamp or drag outward to size the mark. Press Ctrl+C to copy the result.'], 'Stamps do not advance the numbering. Ctrl+Z undoes a mark.'],
  ],
  gif: [
    ['把一段操作做成 GIF', '截取演示里最关键的几秒，放进文章或帖子。', ['右键托盘图标，选「区域录屏」，框选要演示的内容。', '开始前取消直接 MP4 模式，开始录制并完成演示。', '停止后裁剪片段，选择 GIF 或动态 WebP，指定目录导出。'], 'GIF、动态 WebP 和 APNG 不含音轨。需要旁白时先开启麦克风，再导出为 MP4。'],
    ['Make a GIF from a demo', 'Keep just the important seconds for a post.', ['Right-click the tray icon, choose Record region and select the demo area.', 'Turn off direct MP4 before starting. Record the demonstration.', 'Stop, trim the clip, choose GIF or animated WebP and export to your folder.'], 'GIF, animated WebP and APNG are silent. For narration, enable the microphone first and export MP4.'],
  ],
  stitch: [
    ['把多张截图拼成一张', '给文章做一张横向对比图或纵向步骤图。', ['用 Ctrl+1 分别截取素材，按住 Ctrl 选中 2–16 张静态钉图。', '右键其中一张，选择横向、纵向或网格拼接。需要留白时选「配置拼接」。', '检查新生成的钉图，按 Ctrl+S 导出；原来的钉图仍可编辑。'], 'PNG 中图块之间的空隙是透明的。配置拼接时也能直接导出新 PNG。'],
    ['Stitch several screenshots', 'Make a comparison strip or a vertical sequence.', ['Capture images with Ctrl+1, then hold Ctrl and select 2–16 static pins.', 'Right-click a selection and choose horizontal, vertical or grid stitching. Configure stitch to set spacing.', 'Check the new pin and export with Ctrl+S. The source pins remain editable.'], 'PNG gaps stay transparent. You can also export a new PNG directly from stitch settings.'],
  ],
  style: [
    ['给配图加背景和留白', '让截图放进文章时和正文分得更清楚。', ['用 Ctrl+1 框住主体，松手后选中静态钉图。', '按 Ctrl+S 打开导出面板，试试自适应磨砂背景、渐变或纯色边框。', '切换「处理前」和「处理后」检查边缘，确认后再导出。'], '美化样式只用于这次导出。预览不能反映最终文件大小。'],
    ['Frame an image for a post', 'Separate a screenshot from the surrounding article.', ['Use Ctrl+1 to capture the subject. Release and select the static pin.', 'Press Ctrl+S to preview a frosted backdrop, gradient or solid frame.', 'Compare the before and after views. Check the edges and export.'], 'Styling applies to this export only. The preview does not predict final file size.'],
  ],
};
