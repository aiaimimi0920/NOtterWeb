# NOtterWeb

Otter 的中英文落地页。唯一生产站点是 **`https://otter.aiaimimi.com`**，中文在 `/`，英文在 `/en/`。由 SpringBok 受管部署到 Cloudflare Workers Static Assets，不使用 Pages、独立后端、外部字体或第三方图床。

## 本地开发

使用 Node.js 22。构建、预览和基础测试只用内置模块，无需安装依赖或配置凭据。

```sh
npm run build
npm test
npm start
```

`npm start` 在 `http://127.0.0.1:4173/` 提供内存快照，修改后重启。`npm run build` 写入忽略的 `dist/`，如有未识别文件则停止，不清空目录。生产入口直接调用同一个构建函数，只上传明确列出的站点文件，不遍历工作区。`_headers` 是响应头规则，不是公开文件。`/health.json` 包含应用 ID、网站版本与源码提交（本地为 `local`）。

有相邻的 SpringBok 源码及现成 Playwright 和 Chrome 时，可在 PowerShell 执行：

```powershell
$env:SPRINGBOK_ROOT = (Resolve-Path ../SpringBok).Path
node ../SpringBok/pages/check-example.mjs .
npm test
node tests/browser.mjs ../Otter/node_modules/playwright
```

未设置 `SPRINGBOK_ROOT` 时跳过两项平台集成测试。设置后调用真实的计划输入校验、配置生成和应用 SDK；区域登记与 Cloudflare 响应使用本地测试数据。浏览器脚本参数是已有 Playwright 模块目录，不下载浏览器。默认使用临时回环端口；可设 `SCREENSHOT_DIR` 把截图写到仓库外的本地临时目录。

### 在本地 Workers 运行时复核

先构建，在本机临时目录写一个仅用于测试的 `wrangler.local.json`，将 `directory` 改成当前 `dist` 的绝对路径：

```json
{
  "name": "prod-notterweb",
  "compatibility_date": "2026-01-01",
  "workers_dev": false,
  "preview_urls": false,
  "assets": {
    "directory": "<absolute-path-to-dist>",
    "html_handling": "auto-trailing-slash",
    "not_found_handling": "404-page"
  }
}
```

在临时目录用已有的 Wrangler 运行 `wrangler dev --local --config wrangler.local.json --ip 127.0.0.1 --port 8798`。在项目终端设置 `$env:WORKERS_LOCAL_PORT = '8798'` 后运行上面的浏览器脚本。它先对照本次构建逐项校验状态码、响应头、MIME 和内容，再检查两种语言的布局、键盘、触控模拟、演示视频与无脚本降级。这不是生产部署命令。

## 内容与素材

- 桌面版来源：[Otter v0.3.9](https://github.com/aiaimimi0920/Otter/releases/tag/v0.3.9)，提交 `bf9d416c53184310a42d45e956783bc65ceeb1fc`。下载指向该 Release 的 `Otter-native-v0.3.9-windows-x64.zip`（12,274,069 字节），附 `.sha256`。不镜像软件包，不在浏览器里请求 GitHub API。
- `src/content.mjs` 维护双语文案、固定版本链接和校验值，`src/page.mjs` 维护 HTML、平台信息和快捷键。换版时一起复核发布说明、附件名、大小、摘要、签名状态、同标签文档与源码默认键位；重新检查外链及两种语言。不要把未发布功能写成已上线。
- 首屏点击「看演示」才加载本语言的 60 秒总览（截图钉图、标注、取字、抖动、录屏）。只在快速上手播放器进入视口时加载选中的短片；开启减少动态效果时手动播放。无脚本时演示链接直接指向本语言 MP4。
- 「常用」依次为钉图、标注、取字、长图、打码、录屏。四类角色各 6 项；「小技巧」包括抖动隐藏、贴边、鼠标穿透、复用选区、直接取字和拖出 PNG。窄屏可展开目录或用两侧箭头切换。视频下方可以看步骤，有配套素材的任务还可切换到交互示例。手册和常见问题默认收起，深链接自动展开。
- 每篇手册都有独立演示。64 个主题与 9 个补充场景共 73 段短片，每段 12 秒，中文和英文分别编码，另有两份总览。画面内分三步提供本语言指引，无旁白，原始样图和采集画面里的文字保持原样。见 [素材声明](assets/notice.txt)。
- `src/demos.mjs` 将主题和场景映射到视频，保留 `#show-edit`、`#show-measure`、旧角色及短片链接。`#tip-shake` 和 `#tip-edge` 按 Otter `v0.3.9` 的 `pin_shake_gesture.rs`、`pin_shake_input.rs`、`pin_edge_hide.rs`、`tray_actions.rs` 和中英文菜单核对。
- `assets/sample-*.png` 使用本机 Otter `bilibili-promo-v039/real-ui/` 的原始测试素材。`long` 对应 `real_long_result`，`before/after` 对应 `real_magic_photo_before/after`，`report/simple` 对应 `real_simplify_before/invert`，`original/erased/refilled` 对应 `real_refill_before/erased/after`，`studio` 是 `real_record_studio_teal`，`tutorial` 是 `test-exports/sop-review-zh-light`。`table` 取自 `real_magic_table_before`，第一列摘录来自本机 `internal-0.3.9.13` 对这张图的 OCR 输出。滚动定位、对比滑杆、分帧切换和识别结果展开是网页控件，不是客户端录像或浏览器内 OCR。
- 每种语言的 13 段 `film-clip-*.mp4` 来自 Otter `internal-0.3.9.4` 独立桌面原生窗口逐帧采集，按相对位置合成钉图、工具栏和属性栏并重定时，非连续桌面录屏，可能与公开版不同。输入为 Otter `bilibili-promo-v039` 示例数据。其余 60 段为操作示意，使用图形动画或上面的真实样图说明步骤，不是客户端实录。
- 普通构建直接分发成片，不运行编码器。重制时可从提交 `f6462d7ef33f9b21a69e0ecb7a305b6e9789e419` 提取 `assets/demo-*.mp4` 到本机临时素材目录。使用已有 Chrome、FFmpeg、ffprobe 和 Playwright，运行 `node scripts/films/render.mjs <Playwright模块路径> <原始MP4所在目录> <临时输出目录>`，复核后再将成片放入 `assets/`。字幕脚本见 `scripts/films/lines.mjs`，示意动画见 `scripts/films/scenes.js`。
- `src/handbook.mjs` 的 `roles`、`groups` 和 `handbook` 与 `src/topics.mjs` 共用固定主题 ID。按下载标签的 `docs/guide/getting-started.zh-CN.md`、`docs/FEATURES.md`、`docs/features/` 和客户端核实操作。`#manual` 收录 12 类 64 篇指南，支持跨类别全文、别称及按键检索，`#help-ruler` 和旧链接 `#task-ruler` 均展开对应条目。无脚本时保留原生折叠目录。
- **NOtterWeb 自身许可证尚未确定。** 素材声明仅保留上游 Otter 素材的许可，不代表本站采用同一许可证。

## SpringBok 接入与发布边界

配置见 [manifest v3](.sba/manifest.json)、[deployment v2](.sba/deployment.json) 和 [SDK 入口](.sba/entry.mjs)。网站版本 `0.4.0` 独立于桌面版。构建及测试不会派发任务。公开推送、生产计划与提交均需先审阅目标和改动，得到相应授权。

| 项目 | 首次部署选择 |
| --- | --- |
| 来源 | `aiaimimi0920/NOtterWeb`，选择 `main` 上已审阅的完整 40 位提交 SHA，不传浮动分支 |
| 应用 / 目标 | `notterweb` / `cloudflare-workers`，单一 `runtime` 账户 |
| 环境 / Worker | 明确填 `prod`，由 `{instance}-notterweb` 生成 `prod-notterweb` |
| 域名 | 选择同一连接已登记的活跃 Zone `aiaimimi.com`，子域填 `otter`；结果必须是 `https://otter.aiaimimi.com` |
| 资源与权限 | 不创建 D1、KV、R2 或应用密钥；由受管执行器注入连接的 `CLOUDFLARE_API_TOKEN`，不写入站点、请求、仓库或日志 |

1. 先核对是否已有同一实例、连接的仓库访问权、账户和 Zone 归属、执行器及精确提交预检策略。若需要登记预检工作流、新凭据或扩大权限，先停止并单独确认，不绕过。提交生产计划前，用 SpringBok `src/sba/source.mjs` 的 `sourceWant`、`requestSource` 和 `decodeSourceResponse` 实测目标提交的 GitHub 浅克隆响应不超过 8 MiB。此限制针对整个提交的源码包，不是 `dist/`；不要保留废弃素材或提交本地配置、调试截图、构建输出和安装包。
2. 首装计划中 `environment` 为 `prod`，`values` 和 `resources` 均为 `{}`，不传 `instance`。`domains.origin` 使用 `{ resource: { id, revision }, subdomain: "otter" }`，引用来自平台当前登记，不能猜测，也不要同时填写 `values.origin`。`origin` 的模板刻意为 `null`，由平台核实 Zone 后生成。不要沿用随机环境名或默认子域。
3. 审阅计划只应看到上表的 Worker 和域名。入口拒绝其他仓库、环境、Worker 或域名。首次发布检查同名 Worker、DNS 记录、自定义域名和冲突路由；不接管既有资源，不启用 `workers.dev` 或预览 URL。清单不完整时停止，不能据此认定名称空闲。
4. 控制面的**只读计划预览**不同于创建预升级副本。为不创建第二个公开地址，当前不提供云端预升级环境；v3 必需的 `preview` / `destroy-preview` 生命周期动作会在任何写入前明确失败。若流程要求预升级，应先确认隔离方案。
5. 获得正式发布授权后才提交一次。核对原任务的认证回执、Worker 活跃版本、域名和 TLS，再做独立 `verify`。它不使用令牌，会逐项校验同源页面、健康信息、静态文件及 404。遇到 409、超时或写入结果不明，保留原任务并核对现场，不盲目重发或删除资源。
6. 若首装返回 `SDK_WRITE_UNCONFIRMED`，先核对原任务及云端现场。仅当同一 Worker 的唯一活跃版本与已认证父提交、版本标记和静态配置相符，旧版本仍能读取且目标域名尚未绑定时，才可通过 SpringBok 的 `finish-install` 修复计划发布更高版本并绑定域名。不得重跑首装或接管已绑定的域名。
   如果上述修复已完成绑定但返回 `SDK_VERIFICATION_FAILURE`，且已确认 HTML 被边缘改写，可用 `preserve-html` 修复。它要求旧版健康信息、版本和原响应头一致，使用现有域名，不写 DNS。`Cache-Control: no-cache, no-transform` 仅针对本站；仍严格核对全部公开文件的字节和 CSP。
7. 后续更新沿用原实例及配置，递增网站版本并选择不同 SHA。适配器核对旧版本和线上健康信息，保留不接流量的旧版副本再发布，复核旧版、副本和新站。无持久业务数据。实云权限、API 回执、备份与恢复仍须在获准的环境验证，离线测试不替代生产验收。
