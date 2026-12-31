// New reference articles follow the same shape as the original handbook.
const pair = (zh, en) => [zh, en].map(([title, goal, ...steps]) => [title, goal, steps]);
export const extra = {
  clean: pair(
    ['干净窗口与延迟截图', '去掉桌面干扰，保留窗口的自然边缘。', '在托盘中按需开启「截屏时隐藏桌面图标」。按 Ctrl+1，悬停并用滚轮选到整个窗口，再单击。', '要先打开菜单时，选择「延迟截图」，在倒计时期间准备画面。Windows 11 下请检查圆角和阴影，需透明背景时保存 PNG。'],
    ['Clean windows and delayed capture', 'Keep the window edges without desktop clutter.', 'Optionally hide desktop icons for captures in the tray. Press Ctrl+1, hover and scroll up to the whole window, then click.', 'For a menu, use delayed capture and prepare the view during the countdown. Check the corners and shadow on Windows 11. Save as PNG for transparency.']),
  repeat: pair(
    ['复用最近选区', '定期截取同一块报表。', '按 Ctrl+1，再按 R 或 Shift+R 前后切换最近的选区，最多可回看 12 个。', '检查窗口有没有移动，调整边界后按 Enter。需要旧图片而非重新截图时，按 Ctrl+H。'],
    ['Reuse a recent region', 'Capture the same part of a report again.', 'Press Ctrl+1, then R or Shift+R to cycle through up to 12 recent regions.', 'Check window positions, adjust the edges and press Enter. Use Ctrl+H for the old image instead.']),
  seams: pair(
    ['检查长图接缝与重复内容', '在保存之前发现漏行、固定栏和拼接偏移。', '用 Ctrl+3 尽量只框正文，慢慢滚动并保留重叠。固定栏过滤不能覆盖所有网页，注意检查重复表头。', '在小地图中按原尺寸检查接缝。对齐不确定时按提示保留已确认部分，或取消重截。长图可按住 Shift 点击对勾直接保存 PNG。'],
    ['Inspect joins and repeated headers', 'Catch missing rows and overlaps before saving.', 'Use Ctrl+3 around the content. Scroll slowly with overlap. Sticky header filtering is not perfect; check the repeated rows.', 'Inspect the overview at actual size. If alignment is uncertain, follow the prompt to keep the trusted part or cancel. Shift-click the check mark to save a PNG directly.']),
  shake: pair(
    ['抖动隐藏其他钉图', '桌面上摆满了参考图？暂时只看手里这一张。', '按住要保留的钉图，快速左右来回拖动几次。其他可见钉图会暂时隐藏。', '再左右抖一次即可恢复。也可以右键托盘图标，选择「恢复临时隐藏的贴图」。'],
    ['Shake to hide other pins', 'Focus on one reference without closing the others.', 'Grab the pin you want to keep and move it briskly left and right a few times. The other visible pins disappear temporarily.', 'Shake it again to bring them back, or right-click the tray icon and choose “Restore temporarily hidden pins”.']),
  edge: pair(
    ['贴边自动隐藏', '把常看的参考图收在屏幕边上。', '开启「贴边自动隐藏」，选好方向。快速拖动钉图，让指针碰到对应的屏幕外沿再松手。慢拖时要把图往屏幕外多拖一些。', '悬停在边条上临时查看，移开后自动收起。单击边条可取消贴边。', '多屏接缝有保护时，改用最外侧的屏幕边缘。'],
    ['Auto-hide at a screen edge', 'Keep a reference tucked away but within reach.', 'Enable edge auto-hide and choose an edge. Drag the pin briskly until the pointer hits that outer edge, then release. When dragging slowly, move more of the pin offscreen.', 'Hover over the tab to peek and move away to hide it again. Click the tab to undock.', 'If display seam protection is on, try an outside edge instead of the gap between monitors.']),
  arrange: pair(
    ['粘贴、分组与排列', '把多张参考图摆成一排。', '从剪贴板粘贴文字或图片为钉图。按住 Ctrl 选择多张，右键查看排列选项。', '按同一条边对齐，或选择等距、间隔和网格排列。托盘的贴图分组可帮你分开不同任务。'],
    ['Paste, group and arrange', 'Line up several references.', 'Paste text or images as pins. Hold Ctrl to select multiple pins and right-click for layout options.', 'Align edges, distribute, set gaps or make a grid. Use groups in the tray for separate projects.']),
  frames: pair(
    ['播放动图与抽帧', '只保留动画中有用的一帧。', '打开支持的 GIF、动态 WebP 或 APNG 钉图，在「动画」菜单控制播放。', '停到目标画面，选择「抽出当前帧为静态贴图」，再单独标注或保存。'],
    ['Play animations and extract a frame', 'Keep a single moment from a moving image.', 'Open a supported GIF, animated WebP or APNG as a pin. Use the Animation menu to control playback.', 'Pause at the desired moment and extract the current frame as a static pin to annotate or save.']),
  snapshot: pair(
    ['操作源窗口与保留当前帧', '只在需要时操作来源，再保留关键画面。', '在实时钉图菜单选择「控制源窗口」，仅兼容的窗口和输入方式可用。源窗口隐藏或最小化后可能只保留末帧。', '需要停止变化时，选择「转为静态贴图」，确认结果后按 Ctrl+S 保存。'],
    ['Control the source and keep a frame', 'Interact when supported, then freeze the result.', 'Choose Control source window in the Live menu. Input depends on the source. A hidden or minimized window may hold its last frame.', 'Convert to a static pin to stop updates. Check the frame and press Ctrl+S to save.']),
  present: pair(
    ['屏幕画板与激光指示', '讲解整个桌面，而不是改动某张图片。', '从托盘进入屏幕画板，用激光指示、画笔或箭头引导视线。', '只想在一个实时画面上画时选中实时钉图按 Alt+B；正在录制时用录屏画板。'],
    ['Screen board and laser pointer', 'Present your desktop without editing an image.', 'Open the screen board from the tray. Point with the laser, pen or arrows.', 'For one live view, focus its pin and press Alt+B. During recording, use the recording board instead.']),
  silent: pair(
    ['框选直接取字', '跳过钉图，直接把文本放到剪贴板。', '按 Ctrl+1 框住文字，在选区中按 Ctrl+T。', '查看角落提示，在目标文档粘贴。失败时可保留图片并检查 Windows OCR 语言包。'],
    ['Copy text without pinning', 'Send a region directly to the clipboard.', 'Press Ctrl+1 and frame the text. Press Ctrl+T while selecting.', 'Check the corner notification, then paste. If recognition fails, keep the image and check Windows OCR language packs.']),
  focus: pair(
    ['聚光灯与局部放大', '让读者先看图表中的重点。', '选中静态钉图按 Ctrl+E，选择聚光灯，在重点区域拖出矩形或椭圆。', '按 Tab 调整周围的暗度与虚化。小字可另用局部放大镜。聚光不是隐私遮挡。'],
    ['Spotlight and magnify', 'Draw attention to one figure in a chart.', 'Press Ctrl+E on a static pin. Choose Spotlight and drag a rectangle or ellipse over the subject.', 'Use Tab to adjust dimming and blur. Use a magnifier for fine print. Spotlight is not redaction.']),
  strip: pair(
    ['抽条切除与留白插条', '删掉截图中间多余的一段，或腾出地方写说明。', '按 Ctrl+E，从裁剪工具选择「抽条切除」，拖出要删的条带，预览两边的接缝。', '要增加空间则选「留白插条」。操作后检查上下文，按 Ctrl+Z 可以撤销。'],
    ['Cut or insert a strip', 'Remove a section in the middle or make room for a note.', 'Press Ctrl+E and select strip cut from Crop. Drag across the unwanted area and inspect the join.', 'Use strip insert for extra space. Check the context and undo with Ctrl+Z if necessary.']),
  eraser: pair(
    ['离线魔术橡皮擦', '去掉照片里的贴纸或表格里的多余标记。', '按 Ctrl+E 选择魔术橡皮擦，用画笔涂过不规则物体，或用矩形框住完整标记。', '放大检查纹理和细线。修补不是还原原始背景，也不能代替实心遮挡。'],
    ['Offline Magic Eraser', 'Remove a sticker or an unwanted mark.', 'Press Ctrl+E and choose Magic Eraser. Brush over an irregular object or draw a rectangle around a mark.', 'Zoom in to check textures and thin lines. Repair does not recover the original background or replace opaque redaction.']),
  compare: pair(
    ['两张钉图 A/B 对比', '找出设计稿和实际界面的细微差异。', '按住 Ctrl 选中两张静态钉图，从右键菜单打开像素对比。', '用 A 切换对齐方式，H / V 切换横纵卷帘，空格闪烁对比。', '滚轮放大查看边缘，必要时切到差异热力图。两张图的缩放比例不同会影响判断。'],
    ['Compare two pins side by side', 'Spot small differences between a design and its implementation.', 'Ctrl-select two static pins and open pixel comparison from the context menu.', 'Use A for alignment, H / V for horizontal or vertical wipes, and Space to blink.', 'Zoom with the wheel and inspect the difference heatmap when needed. Different image scales can skew the comparison.']),
  studio: pair(
    ['录屏工作室与自动放大', '让观众看清点击动作，缩短等待。', '录制前取消直接 MP4，停止后在工作室裁剪时间范围。', '按需对点击位置自动放大，开启光标平滑或加速空闲片段。预览时间线，调整背景、画幅、边距和圆角后导出。'],
    ['Recording studio and auto-zoom', 'Make clicks easier to follow and shorten waits.', 'Turn off direct MP4 before recording. Stop and trim the range in the studio.', 'Zoom into clicks, smooth the cursor or speed up idle sections. Preview the timeline and adjust the background, aspect ratio, margins and corners before exporting.']),
  camera: pair(
    ['按键提示与摄像头画中画', '让观众同时看到操作和讲解者。', '录制前检查鼠标点击、按键提示和摄像头画中画选项，调整人像位置。', '避免遮住目标按钮；放大时可缩小人像。录制前关掉私人通知，避免输入密码。'],
    ['Keystrokes and webcam overlay', 'Show your actions alongside the presenter.', 'Check click indicators, keystrokes and webcam picture-in-picture before recording. Position the camera view.', 'Keep buttons visible and shrink the overlay during zooms. Hide private notifications and avoid entering passwords.']),
  review: pair(
    ['整理、补拍与打码', '把跳转前后的页面都交代清楚。', '点击只记录之前的画面；跳转后点「补拍」。完成后重排步骤，检查编号、标题与备注。', '按步骤核对自动打码，手动补遮遗漏，必要时深度编辑。草稿中的遮挡可修改，分享前检查导出的文件。'],
    ['Review, add shots and mask', 'Show both sides of a page transition.', 'Clicks capture the preceding screen. Add a shot after navigation. Finish, reorder steps and check numbers, titles and notes.', 'Check automatic masks, add missing ones and edit individual images as needed. Draft masks are editable. Inspect exported files before sharing.']),
  publish: pair(
    ['导出教程与打印 PDF', '根据阅读方式选择五种输出之一。', '聊天分享用图文长图；只需要带标注的图片时选图内标注 PNG。', '写文档用 Markdown，浏览器阅读用单页 HTML，纸质资料用打印 / PDF。打开成品确认顺序与可读性后再关闭草稿。'],
    ['Export a tutorial or print to PDF', 'Choose from five outputs.', 'Use a long illustrated PNG for chat or inline annotated PNGs for individual images.', 'Use Markdown for docs, single-page HTML for browsers or Print / PDF for handouts. Check the exported sequence before closing the draft.']),
  quick: pair(
    ['快捷暂存卡片', '从屏幕角落选择下一步。', '使用快捷暂存后，在角落卡片上选择贴图、编辑、OCR、复制或快存。', '锁定需要保留的卡片；卡片栈收起后从边缘展开。重要文件请另行保存。'],
    ['Quick Access cards', 'Choose what to do next from the screen corner.', 'On a Quick Access card, pin, edit, recognize text, copy or quick-save the capture.', 'Lock cards you need. Expand the collapsed stack from the edge. Save important images separately.']),
  library: pair(
    ['收藏夹与回收站', '区分找回旧图和重新截取。', '在历史记录里筛选卡片，收藏常用图片。需要旧图时恢复贴图，需要新内容时重新截取原区域。', '从回收站检查移入的项目。历史中多选卡片可以直接拖出 PNG。'],
    ['Favorites and recycle bin', 'Restore an old image or capture fresh content.', 'Filter history and favorite frequently used images. Restore the old pin or recapture its original area.', 'Check the recycle bin for discarded items. Drag selected history cards out as PNG files.']),
  watermark: pair(
    ['图片格式与水印', '兼顾透明度、文件大小和署名。', '按 Ctrl+S 选择 PNG、JPEG 或 WebP。需要透明通道时避免 JPEG。', '在水印设置里配置可见水印，或为 PNG、无损 WebP 配置隐形水印。导出后检查结果，水印不能防止内容泄露。'],
    ['Image formats and watermarks', 'Choose transparency, size and attribution.', 'Press Ctrl+S for PNG, JPEG or WebP. Avoid JPEG if you need transparency.', 'Set a visible watermark or an invisible one for PNG or lossless WebP. Check the result. Watermarks do not protect confidential content.']),
  settings: pair(
    ['外观、快捷键与命名', '让常用操作符合自己的习惯。', '按需选择浅色、深色或跟随系统。在可用的快捷键设置中查看 Otter、Snipaste 或微信预设，切换后核对冲突。', '在命名设置里检查文件名模板和保存目录，再试存一张。实际键位以设备配置为准。'],
    ['Theme, shortcuts and filenames', 'Fit Otter to your routine.', 'Choose light, dark or system appearance. Where shortcut settings are available, review the Otter, Snipaste or WeChat presets and check for conflicts.', 'Check the filename template and save directory, then export a sample. Local bindings take precedence.']),
  tables: pair(
    ['提取结构化表格', '把图片里的行列交给表格工具。', '连接 Loom，确认设备已授权并启用了支持表格识别的能力包，选中表格钉图调用该能力。', '核对表头、合并单元格和数值，再按可用选项导出 CSV、TSV 或 Markdown。'],
    ['Extract a structured table', 'Bring rows and columns into a spreadsheet.', 'Connect to Loom and authorize a table recognition capability. Run it on a table pin.', 'Check headers, merged cells and values before exporting in an available format such as CSV, TSV or Markdown.']),
  formula: pair(
    ['识别数学公式', '把公式带入支持 LaTeX 的编辑器。', '连接并授权 Loom 的公式识别能力。截取完整公式并保留上下标。', '预览 LaTeX，检查根号、分数和上下标后再复制。普通离线取字并不提供这一能力。'],
    ['Recognize math formulas', 'Use an equation in a LaTeX editor.', 'Authorize a Loom formula capability. Capture the full equation including subscripts.', 'Preview the LaTeX. Check radicals, fractions and exponents before copying. This is not part of basic offline OCR.']),
};
