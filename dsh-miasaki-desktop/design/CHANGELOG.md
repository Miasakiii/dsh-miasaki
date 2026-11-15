# Miasaki Desktop — 变更日志

> 按时间倒序。历史排查细节与决策见 `ARCHITECTURE.md`;待办见 `TODO.md`。

## 2026-11-15（第二段）· 模型连通性测试区（官方模型页 footer）+ dual-model 会话级切换

**触发**：用户「第二段」→ 拍板「B + 独立插件」（dual-model 走会话级手动切换；settings-models 功能以插件形式恢复）。
规划与设计见 `_refs/internal-plans/dsh-0.2.2-rc3-phase2-plan-2026-11-15.md`（规划类不入库）。

> **2026-11-15 晚订正**：首次实现把测试区做成了**独立 `settings.section` 页**，用户点名
> 「模型连通性为什么单列一个设置页了」。复核发现官方 0.2.2 的模型页本就预留
> `settings.models.footer` 扩展区（provider 行与「添加」控件之后、`replaceRisk: none`、
> 无 registrant 时整块不渲染）⇒ 已改为注册该 footer 槽，**不再多一栏**——仍在「设置 → 模型」页内，
> 且同样不触碰官方文件。不使用 `settings.models.provider-card`（逐卡片槽，occupant 出错会破坏卡片渲染，
> 本仓 free-model 线有整树白屏前车之鉴；且会 dispatch 到「添加草稿卡」，语义不对应）。

**① dsh-model-probe 新增 client 半：「模型」页底部「连通性测试」区域**
- 退役的 `settings-models` 补丁功能（逐模型连通性测试）以**不改官方文件**的形式回归：
  - host 新增 `GET /model-probe-api/models`（`listProbeModels`：官方 `llm` 的 `listProviders()` ×
    `listModels()` 枚举，`image` 只从 `inputModalities` 推导、缺省不猜 false；逐 provider 隔离失败）；
  - client 新增 `client.js`：注册 **`settings.models.footer`**（`id=model-connectivity`、order 100；
    首次实现误用 `settings.section`，当日订正），列出 provider × model + 看图徽标 +
    逐行「测试」/「全部测试」+ 六分类结果；区域标题「连通性测试」；
    控件用官方 `Button`，排版照官方设置页规格（组标题 16/24/500、行 0.5px 分隔线 + 16px 行距、
    说明 12/18），样式 `.mp-*` 前缀 + 只走 `--dsw-*` 令牌；加载/失败重试/空态三态显式区分；
  - `package.json`：`exports["./client"]`、`files` 加 `client.js`、`dsh.client = { platform: web, immediately: false }`；
    版本 `0.2.1 → 0.2.2`。
- **实机验证**：miasaki profile 启动、页面 HTTP 200、**93 client entries**（92 + 本插件）、
  `/model-probe-api/models` 返回 **58 个模型**（带会话 cookie，401 是预期的鉴权）、
  探测两条路径分类正确（`wxxcx` → `unauthorized`；`deepseek-official` → `no-endpoint`）。
- 单测新增 `test/models.test.js` **6 例**（无服务/枚举映射/image 三态/provider 隔离/空 id/缺 listModels）；
  `verify-all` desktop 项 +2（`client.js` 语法 + 模型清单枚举）。

**② dual-model 方案 B：自动按图路由退役，改为会话级手动切换**
- 根因：0.2.2 的 `agent/request` 硬校验 provider/model 必须等于本步 selection ⇒ 旧实现会抛错。
- host：删 `pre-step`/`request` 监听与 `imageContext`；`dualModelVisionRoute.for()` 改为
  「当前模型 = 辅助模型才接管准入」；新增 `POST /dual-model/api/switch`（调官方 `agent.model.select`）；
  `/state` 增加 `current`/`onAssist`/`canSwitch`。
- client：面板新增「本会话使用：主/辅」切换行；状态文案改为「先切后发」。
- 单测 **60 例全过**（routing 纯函数与测试保留）。
- 详见 `dsh-miasaki-dual-model/design/CHANGELOG.md` 2026-11-15 条。

**未做/下批**：`computer-use` 的实机桌面操作验证（插件为自包含 vendored CUA，预计零改）、
`browser-playwright` 的**实机浏览器操作验证**（启动已验证零 warning，见第三段规划
`_refs/internal-plans/dsh-0.2.2-rc3-phase3-plan-2026-11-15.md`）；实机 UI 走查归用户（矩阵 E59/E60）。

**第三段收尾（同日晚）**：用户拍板 **B1 —— `fs-observation-policy` 保持 DSH 0.2.2 官方默认**
（写前不再要求先读、外部修改防护关闭、沙箱与 Review 不变；也**不启用** `apply_patch`）。
若将来遇到「agent 覆盖外部修改」，profile 补丁加一行 `- id: fs-observation-policy` + `disabled: false`
即可回退（B2）。同批完成「browser-playwright 不兼容」结论订正（实为补丁重打前中间状态，已解决）
与 themes 的 `data-sidebar-right-float-host` 注释更新（属性已无、仅概念保留；
`data-dockkit-strip-chrome` 仍有效、选择器不改）。

## 2026-11-15 · DSH 本体升级 0.2.2-rc.3：大版本跨越（5 个发布）、6 件补丁改写锚点 + 1 件退役 + profile/preset 迁移

**触发**：用户「查看官方仓库，准备适配更新DSH本体」，调研后确认执行第一段（内核 + profile + 补丁 + preset + 回归；九线代码适配留第二段）。
规划与三路审计见 `_refs/internal-plans/dsh-0.2.2-rc3-upgrade-plan-2026-11-15.md`、`_refs/audit-0.2.2/{patch,plugin,shell-profile}-audit.md`（规划类不入库）。

**官方动向**：官方最新 `dsh-v0.2.2-rc.3`（2026-11-13，npm `next`；`latest` 仍是 rc.1）。**本次跨越 alpha.2 → alpha.3 → rc.1 → rc.2 → rc.3 五个发布**，与上次 rc.3→rc.5（13 commits）完全不是一个量级。官方桌面端（`F:\sud\dsh-desk`）已是 rc.3，作行为对照。

**升级**：`npm i -g @deepseek-ai/dsh@0.2.2-rc.3`（官方 registry 卡住 34 分钟后终止，改用 `--registry https://registry.npmmirror.com` 5 分钟完成，changed 672 packages；**registry 未改全局配置**）→ `dsh --version` = 0.2.2-rc.3。安装后 337 包（+dsh = 338），9 个补丁目标文件与官方包逐字节一致、无 `.dsh-bak` 残留。

**变更规模（实测）**：305 → 338 包（移除 8 / 新增 41）；cordis 4.0.5→4.1.0、loader/include 1.1.0。**★ client bundle 全部改为 minified 产物**（chat 13,374 行→19、conversation 20,276→26、settings-models 4,526→18、sidebar 663→2、brand-official 47→2、workspace 5,355→4、trajectory 8,246→26、attachment 928→2），新增 `client.js.map`（含源码）；host 侧 `lib/index.js` 未 minify（dual-model 补丁因此零适配）。

**补丁（12 目标 → 11 目标 / 10 件在册全 patched + 1 件退役）**：

- **零适配（2 件）**：attachment（CSS 锚点在 0.2.2 原样存在）、dual-model 的 `dsh-api-session-controller`（host 产物未压缩，锚点唯一命中）—— 仅换 baseline + 三常量。
- **改写锚点为 minified 形式（6 件）**：
  - chat / trajectory：原锚点 → `function isTokenDelta(chunk){` / `firstTokenTime:state.firstTokenTime??null,`；行为自证 8/8 通过；产物 chat 511,042B / `CBF953F1…`、trajectory 372,443B / `375C5137…`。
  - workspace：JSDoc 锚点消失 → `function sessionVisible(session,current,archived,archivedFilter){if(session.origin===\`subagent\`)return false;`；7 例行为自证通过；产物 206,723B / `27DFC04B…`。
  - brand-official：`#region` 注释消失 + 官方实现改为 `BrandWordmark` → 锚点改用 `function OfficialBrandMark({size}){` 与 `OfficialBrandName(){…BrandWordmark,{includeMark:false})}`；产物 12,780B / `66E6D316…`。
  - conversation：官方把 `.wSkVaW_headerActions` 的 `gap:8px` 改为 `gap:10px` → 锚点/替换同步为 10px；产物 704,373B / `B2CBA150…`。
  - sidebar：5 条 → **4 条**（官方已自带 `portal:drawer`，`sidebar-toggle-portal` 退役）；4 条锚点压缩化；产物 41,935B / `BBA08691…`。
- **退役（1 件）**：settings-models —— 官方 0.2.2 重写该页（`editing` 从 `Map<index>` 改单目标、`reindexOnRemove` 删除、locale 扩到 8+ 种、`textOf` 改名 `textOf$1`），「逐模型测试连通性」的 index 口径状态失效；按「宁可退役、不半改」（半改曾致设置页白屏）先退役，设置页恢复官方原样；`patch.mjs` 加 `RETIRED`/`RETIRED_REASON`，`verify-all` 对应自证项下线。
- `patch-live-audit`：**11 目标 / 10 件在册全 patched（0 未生效 / 0 未安装）**，另有 2 件已退役（settings-models、cordis-host-runner）。
- 全部补丁的 `BASELINE_DSH_VERSION` 统一抬到 `0.2.2-rc.3`（含此前登记落后于 live 的几件）。

**profile 迁移**：
- `miasaki` / `web`：删除 `@deepseek-ai/dsh-experimental-agent-team-profile`（0.2.2 已移除；team 能力内置于 `dsh-base` 与 `dsh-web-app` 的组合）；`tool-worktree` → `@deepseek-ai/dsh-experimental-forge-bundle`（官方 `archive-worktrees` 指南；两者同装会插重复 id）。
- `miasaki`：`@deepseek-ai/dsh-subagent-claude-code` `0.2.1-rc.5 → 0.2.2-rc.3`（精确 peer）；`compatibility.json` 把 `@yeesy369/dsh-tool-browser@0.7.0` 的 exact-version exemption 重授到 `0.2.2-rc.3`（两 profile）。
- 两 profile 均删 `node_modules` 后 `pnpm install` 重装（miasaki +115 包 / 2.7s，9 条 miasaki 线均为 Junction；web +若干 / 1.7s）。

**preset 模板修复（desktop preset-sources + 三个用户 preset：inverse/kurumi/whale）**：
- `@deepseek-ai/dsh-workflow-worker-thread`（包已移除）→ `@deepseek-ai/dsh-workflow-ptc`；
- 删除 `@deepseek-ai/dsh-tool-subagent-control/list-agents` 子路径行（0.2.2 移除该导出；list_agents 改由 `modelDiscovery` 从主入口注册）；
- `modelSelectionSettings: true` → `modelSelection: true` + `modelDiscovery: true`（键改名，不迁移会静默失效）；
- `tool-subagent-control` 补 `config: interrupt: false`（与官方 standard preset 一致）。
- 全部改回 LF（首次写入引入 CRLF 被 `repo/style` 闸门打红，已修复）。

**验证**：
- 全量 `node scripts/verify-all.mjs`：**201 项 / 十类全 PASS**（desktop 44/44，因 settings-models 退役项下线 45→44；其余九类同口径）。升级前基线 202 项（同环境实测）。
- web profile（CLI）：`dsh web:` 8s 就绪、页面 HTTP 200、boot payload `release=0.2.2-rc.3 commit=6b729fe`、**86 个 client entry**（rc.5 时 81）、七条 miasaki 线在 entries。
- miasaki profile（CLI）：8s 就绪、HTTP 200、**92 个 client entry**（rc.5 时 86）、九线 client 半 + 桌宠 + session-log-move + our-free-model 全部 LOADED；stderr 仅 2 条 warning。
- miasaki 桌面端（系统目录 `C:\ProgramData\MiasakiApp\Miasaki.exe`）：启动成功、3080 监听、**窗口 `Miasaki · DSH` + 桌宠窗口**、后端命令行 `node … bin.js --profile miasaki --no-open`。
- ~~已知不兼容（第三方，非本仓）~~ → **2026-11-15 订正：已解决**。第一段验证时曾观测到
  `@yeesy369/dsh-browser-playwright@0.8.1` 的 `settings.register is not a function`，但那是
  **profile 重装后、补丁重打前**的中间状态：本仓 `patches/dsh-browser-playwright/` 本就带
  「0.1.7+ 双世界」处理（`typeof settings.register === 'function'` 才走老路，否则
  `ctx.plugin(...)` + 可选 `settings.configure({auto:false})`）。补丁重打后，第二段启动
  miasaki 后端 **stderr 完全为空**（连「N entries did not activate」都没有）⇒
  browser-playwright 与 tool-browser 均正常激活。**剩余动作**：一次真实浏览器操作验证（归 E60）。

**待用户（实机 UI 走查，归 E58）**：设置页（含已退役的模型设置页恢复官方原样）、侧边栏 Tooltip portal 行为（4 处）、消息气泡/轨迹页首 token 计时恢复、品牌字标 MIASAKI、会话头窄宽溢出、工作区列表侧线隐藏、dual-model 图片路由、终端/用量/画布/SSH 各页面。

## 2026-11-01 · DSH 本体升级 0.2.1-rc.5：九件补丁重打（6 零适配 + 3 重建基线）+ 第三方插件适配

**触发**：用户「看看你的官方仓库，准备升级miasaki桌面端」。先做官方动向调研与两路并行审计
（补丁锚点实测 / 九线+第三方+壳适配），再经用户确认执行。规划与两份审计见
`_refs/internal-plans/dsh-0.2.1-rc5-upgrade-plan-2026-11-01.md`、`upgrade-rc5-patch-audit-2026-11-01.md`、
`upgrade-rc5-plugin-audit-2026-11-01.md`（规划类不入库）。

**升级**：`npm i -g @deepseek-ai/dsh@0.2.1-rc.5`（changed 614 packages / 2.2 分钟）→ `dsh --version` = 0.2.1-rc.5
（npm `latest` 与 `next` 均已指向 rc.5）。官方桌面端（`F:\sud\dsh-desk`）本就是 rc.5，可作为行为对照。
**变更规模为历次最小**：rc.3→rc.5 仅 13 commits；305 包中仅 17 包有字节差异、真实代码变更仅 4 包
（ui-chat reasoning 渲染 / ui-conversation View tab tooltip / mcp-client MCP resources 能力门 /
llm-deepseek-account 日志流），其余 288 包逐字节相同（含 profile 解析、会话格式 V4、host 服务面）。

**补丁**（9 件官方补丁，rc.5 锚点 **9/9 命中**，锚点改写 **0 件**）：

- **6 件零适配直接重打**（rc.5 目标文件与 baseline / rc.3 原版逐字节相同）：attachment / brand-official /
  settings-models / trajectory / workspace / api-session-controller（dual-model）。`verify` PASS + `apply` patched，
  产物 SHA 与记录一致。
- **3 件重建基线**（目标包被官方改动、锚点仍唯一命中）：
  - chat：原始 594,185 B → 595,524 B；产物 **597,388 B / `23EB6FB03A4BD981…`**（官方 reasoning 渲染重构，
    锚点距改动区 1334 行）
  - conversation：原始 782,288 B → 782,943 B；产物 **783,133 B / `50FADA81CDE6FBB1…`**（View tab tooltip，锚点距 696 行）
  - sidebar：原始 36,877 B → **36,877 B**（字节数不变！仅内嵌版本串 `0.2.1-rc.3-be72761` → `0.2.1-rc.5-d4db512`）；
    产物 **36,971 B / `418BAE060E7E0742…`** —— **只比 size 会误判零适配，判据必须是 SHA-256**
- `patch-live-audit`：**12 目标 / 11 件在册全 patched（0 未生效 / 0 未安装）**；`dsh-cordis-host-runner` 保持退役
  （rc.5 上 4/4 锚点仍 0 命中）。
- **升级后首检**（新增动作）：9 个目标文件 SHA 全部等于 rc.5 官方原版、**无陈旧 `.dsh-bak` 残留**
  （若有旧备份必须先删，否则 `revert` 会把 rc.5 回滚成 rc.3 文件）。

**第三方插件适配**：

- `@deepseek-ai/dsh-subagent-claude-code`：miasaki 侧 `0.2.1-rc.3 → 0.2.1-rc.5`（peer 为精确版本；npm `latest`
  tag 仍是 `0.0.1-rc.1`，**必须写精确版本**）；desktop profile 本就是 rc.5、无需动。
- `@yeesy369/dsh-tool-browser@0.7.0`：peer 上界 `<0.2.0` ⇒ miasaki / web 两 profile 的 exact-version exemption
  **重授到 `0.2.1-rc.5`**。
- openviking（暂停中、不在 bundles）/ browser-playwright（补丁留存、状态 PATCHED）无需动。

**验证**：

- 全量 `node scripts/verify-all.mjs`：**200 项 / 十类全 PASS**（升级前后同口径）。
- web 端（`dsh --profile web --no-open`）：页面 HTTP 200、boot payload `release=0.2.1-rc.5`、**81 个 client entry**、
  七条 miasaki 线 + browser-playwright 全在、**零 skip**。
- miasaki 桌面端（系统目录 `C:\ProgramData\MiasakiApp\Miasaki.exe`）：窗口标题 `Miasaki · DSH`、后端
  `node … bin.js --profile miasaki --no-open`、3080 监听、页面 HTTP 200、boot payload `release=0.2.1-rc.5`、
  **86 个 client entry**（九线 + 桌宠 + session-log-move + browser-playwright 全 LOADED）、`server.log` 零
  incompatible/denied、pet.log 桌宠 Idle + 页面加载正常。

**注意（行为变化，属预期）**：rc.5 起思考内容先剥 `<signature>…</signature>` 再显示，**纯签名的思考块整行不渲染**；
View 标签 Tooltip 只在标签超出 88px 时出现（「用量」/`Fleet` 不再有 tooltip），「更多会话视图」文案固定。判据见矩阵 E57。

## 2026-10-25 · DSH 本体升级 0.2.1-rc.3：九件补丁重打（3 件重建基线）+ 第三方插件适配

**触发**：用户「按规划设计更新miasaki桌面端dsh本体并进行插件适配吧」。规划与四路调研见
`_refs/internal-plans/dsh-0.2.1-rc3-upgrade-plan-2026-10-25.md`（规划类不入库；执行记录见该文件附录 C/D）。

**升级**：`npm i -g @deepseek-ai/dsh@0.2.1-rc.3`（changed 613 packages / 2 分钟）→ `dsh --version` = 0.2.1-rc.3
（npm `latest` 仍指 rc.2，升级必须钉版本）。官方 bundle 解析是 **installation-anchor-first** ⇒ 三个 profile 的官方
bundle 自动跟随新安装，**不需要逐 profile 重装**。

**补丁**（9 件官方补丁，rc.3 锚点 **9/9 命中**，锚点改写 **0 件**）：

- **6 件零适配直接重打**（rc.3 目标文件与 rc.2 逐字节相同）：attachment / brand-official / chat / trajectory /
  settings-models / api-session-controller（dual-model）。`verify` PASS + `apply` patched，产物 SHA 与记录一致。
- **3 件重建基线**（目标包被官方实质重写：会话头标签行重写 / 侧栏面板列表 + More / navigation 语义）：
  `rebuild-baseline.mjs` 用 rc.3 安装产物重写 `baseline/client.original.js` + 回填三常量 + `verify` 自证 + `apply`：
  - conversation：原始 782,288 B → 产物 **782,478 B / `EA4AC5C3B903ED43…`**
  - sidebar：原始 36,877 B → 产物 **36,971 B / `ADAA1D24D0EBF0EF…`**
  - workspace：原始 232,824 B → 产物 **234,535 B / `8AF41ABE55CC3869…`**
- `patch-live-audit`：**12 目标 / 11 件在册全 patched（0 未生效 / 0 未安装）**；`dsh-cordis-host-runner` 保持退役、
  在 rc.3 上 4 条锚点仍 0 命中（与退役结论一致），**不要适配**。

**第三方插件适配**（规划 §6）：

- `@deepseek-ai/dsh-subagent-claude-code`：miasaki 侧 `0.2.1-rc.2 → 0.2.1-rc.3`（peer 为精确版本，不升则 bundle 被跳过）；
  desktop profile 本来就是 rc.3、无需动。
- `@yeesy369/dsh-tool-browser@0.7.0`：peer 上界 `<0.2.0`（连 rc.2 也不覆盖，此前靠 exact-version exemption）⇒
  miasaki / web 两 profile 的豁免**重授到 `0.2.1-rc.3`**（`dsh plugin --profile <p> allow-version … --accept-risk`）。
- openviking（2026-10-22 起暂停、不在 bundles）/ browser-playwright（补丁留存、状态 PATCHED）无需动。

**验证**：

- 全量 `node scripts/verify-all.mjs`：**200 项 / 十类全 PASS**（desktop 45/45 含补丁离线自证）。
- web 端（`dsh web --no-open`）：页面 HTTP 200、九线插件特征齐全、**启动日志零 skip**。
- miasaki 桌面端（系统目录 `C:\ProgramData\MiasakiApp\Miasaki.exe`）：窗口标题 `Miasaki · DSH`、后端
  `node … bin.js --profile miasaki --no-open`（rc.3）、3080 监听、页面 HTTP 200、**12 个插件特征命中**、
  server.log 零 skip、pet.log 桌宠 Idle + 页面加载正常。
- **实机 UI 走查（设置页 / 右栏 / 会话布 / SSH / 用量 / 外观 / 桌宠交互）归用户**（矩阵 **E56**）。

**注意（本次实测再次印证）**：`src-tauri/target/release/miasaki.exe` 与 `dist\Miasaki.exe` 在用户目录运行会被系统
降权 ⇒ WebView2 初始化失败（「Miasaki · 启动失败」弹窗）；**实机入口必须是 `C:\ProgramData\MiasakiApp`**。

## 2026-10-20 · 模型设置页白屏修复（补丁 v4.1：退役 `no-key-card-hint`）

**现象**：用户截图报「模型设置页出问题了」—— 设置弹窗顶栏与左侧导航正常，右侧内容区**整块空白**，切 tab 不恢复，只有刷新页面才回来。

**取证（不打断宿主）**：宿主（`dsh --profile miasaki`，127.0.0.1:3080）正在给用户窗口服务，重启它等于杀掉用户会话载体。改用**系统 Edge `--headless=new` + CDP 连同一个宿主**（token 从 `%LOCALAPPDATA%\miasaki\server.log` 的 `dsh web: …/?token=` 行取，`GET /?token=` 换 cookie），复现路径与用户一致。`Runtime.exceptionThrown` 抓到：

```
ReferenceError: keyState is not defined
    at curatedFields (…/dsh-client-ui-settings-models/client.js)
slot entry crashed in 'settings.section'
```

触发点是**点开任一 provider 的「编辑」卡片**；不点则首屏正常 —— 这解释了为什么「看着能进、一操作就白」。崩溃是**粘性**的：section 一旦崩，切走再切回仍空白，刷新才恢复。

**根因（在运行时补丁、不在官方）**：DSH 0.2.1 把密钥失败提示的渲染搬进辅助函数 `curatedFields(family)`，同时把「密钥是否已配置」的数据源从编辑卡片 state 换成 `props.credential` / `props.credentialChecks` ⇒ 补丁 `no-key-card-hint`（v3 加的无 Key 卡片提示）插入的代码所引用的 `keyState` / `keyRef` **在该作用域里已不存在**（`keyRef` 只剩 `deriveKeyRef` 一侧的局部 const）。而它的锚点 `shownKeyFailure === void 0 ? null : …` 仍然存在、仍然唯一命中 ⇒ `apply` 成功、语法闸门绿、`verify` 三行 PASS、`patch-live-audit` 报 patched，**四道静态判据全部无感**。

**修法**：按仓库既有范式「官方吸收即退役」（同 v4 退役思考强度）—— 0.2.1 的 `credentialHint` 已原生给出等价引导且文案点名环境变量（「未检测到环境变量。请填写 API 密钥，或设置环境变量 OPENROUTER_API_KEY。」），不再双写 ⇒ **删除该编辑**，13 → 12 条。`no-key-row-hint`（行级 tooltip 点名 env）保留 —— 官方无等价物。产物 `883942A3…` → **`AA1A51AD…`（222,925 B）**，`verify` 三行 PASS → `resync` 重打安装目录。

**验证**：真机（同一宿主、独立客户端）逐个点开 6 张「编辑」卡片（DeepSeek / openai / opencode / xiaomi / 微信小程序大赛 / step；当时 OpenRouter（免费）行未出现在该客户端，随配置状态变化——脚本按实际找到的数量逐个点）—— **0 异常、全部正常渲染**；OpenRouter 卡片在修复前那次取证里显示官方原生无 Key 提示。`patch-live-audit` 12/12 patched；`verify-all desktop` **44 → 45**（新增 `smoke-model-page.mjs` 语法闸门），**全量 192 → 193**（各类实跑：sidebar 13 / canvas 15 / fleet 25 / ssh 31 / dual-model 16 / appearance 18 / usage 7 / free-model 16 / desktop 45 / repo **5/7** —— repo 的 2 红是**既存暂态**：`??` 未入库文档的 md-links 断链，与本批无关，随对应文件提交即绿）。

**同批**：
- 新增 `patches/dsh-client-ui-settings-models/smoke-model-page.mjs` —— 把这次的真机验收固化成脚本（headless Edge + CDP → 设置 → 模型 → 逐个点「编辑」→ 抓 `slot entry crashed`），**升级重打后必跑**；它不是 CI 闸门（依赖运行中的宿主），是人工验收步骤。
- 补丁 README 新增「产物不变量 #6」：**锚点命中 ≠ 作用域可用**；并把「编辑表」与实现重新对齐（v4 后表格仍残留已退役的思考强度 / `reasoningDefaultOf`，属文档失真，本次一并订正）。
- 验收矩阵补立 **E43**（台账分母 139 → 140，勾选仍 72：机器部分已过，待用户刷新目检签字）。

**教训（入纪律）**：这是「能全绿也可能是假绿」的又一形态 —— ASI 陷阱那次是「语法合法、运行时炸」，这次是「**锚点命中、作用域失效**」。静态闸门只能在「文本还在不在」这一层取证；对「它周围的变量还在不在」，唯一判据是真机把每个交互点开一遍。升级重打后的标准动作因此多一步：`node smoke-model-page.mjs`。

## 2026-10-20 · 安全修复批（monkeyscan 核实后修复：bca30 / 0c59d / ac466 / b3d0b / a859a / 61ed5 / cafdb + 注释订正）

**背景**：对 monkeyscan 36 份扫描报告逐条核实（`_refs/monkeyscan-2026-10-19/verify/SUMMARY-36.md`：18 确认存在 / 14 部分成立 / 3 误报 / 1 已修复），本批修复 desktop 线 7 条 + 2 处注释失真订正（其余误报/归上游项不动）。

### bca30（P1）model-probe 凭据外发边界 + 路由准入

**问题**：`POST /model-probe-api/probe` 的请求体 `baseURL` 不经任何校验直达 `fetch()`，省略 `apiKey` 时把已存凭据（credentials / 环境变量）附加到调用方指定目标；三条 `kind:'exact'` 路由绕过 composition 的 `/api` 准入链。

**修法**：① 新增纯函数 `sameOrigin(a,b)`（scheme+host+port，默认端口规范化；解析失败/非 http(s) 判不同源）——`probeModel()` 只在「未给 baseURL」或「baseURL 与 profile 同源」时复用已存凭据，否则必须显式 `apiKey`，缺失回 `{ok:false,kind:'no-credential'}` 且**不发请求、不读凭据**；不禁止回环/私有地址（本地模型探测是正当用例）。② 路由统一包装 `trustFence`：逐请求 `ctx.get('connection').requestRejection` 优先（401/403 原样、undefined 放行、抛错/未知值回落结构层）；结构围栏补 Origin 端口判据（`cross-port-origin`，Chromium 剥端口时保持兼容）。③ `fenceRequest` 保留为 `structuralFence` 旧名。回归：`test/probe.test.js` 20 → **45 例**（假 fetch / 假 webServer，不出网）。

### 0c59d（P1）computer-use 观测信封 XML 转义

**问题**：`formatForegroundEnvelope()` 把 OS 元数据（appName/windowTitle/finderFolder/focusNote）直接插进类 XML 标签，`envelopeValue()` 只折叠 CR/LF + trim、不转义 `< > &`。窗口标题由前台应用控制（Windows `GetWindowTextW`，浏览器页面 `document.title` 即可设置），系统提示又授权模型把标签当可信 OS 元数据 ⇒ 标题可提前闭合元素、伪造 `<frontmost_folder>`（策略可能把它当 `code_agent` 的 cwd）。

**修法**：`envelopeValue()` 改为「CR/LF 折叠 → XML 转义（先 `&→&amp;`，再 `<→&lt;`、`>→&gt;`）→ C0 控制字符替换空格 → trim」；四个字段统一经它插值，错误路径复用；导出 `envelopeValue` / `formatForegroundEnvelope`。回归：新增 `plugins/dsh-computer-use/test/envelope.test.js` **11 例**（修复前为红），并已并入 `verify-all desktop`（`test computer-use (观测信封转义)`）。该文件是入库编译产物：重建 orb bundle 后必须重新接线（测试会显式变红，不静默退化）；上游 `tool-computer-use` 的 `observe.ts` 同为未转义实现，建议回提。

### ac466 / b3d0b / a859a / 61ed5 / cafdb（安全与健壮性）

- **ac466（CWE-798 硬编码凭据）**：删除 `themes/src/00-boot.js` 与 `ui/loading.html` 中硬编码的 43 字符 `SECRET_B64`（历史 browser-session secret）及「无 cookie 时自签」回退。现约定：预置侧拿不到真 secret 就**跳过注入**，认证由官方 `GET /?token=…` 交换 + 服务端 `Set-Cookie` 兜底；00-boot 只保留「已有 cookie 按原值续写 Max-Age」与 401 跨文档熔断。行为闸门 `themes/test/auth-cookie.test.js` 重写为 7 例（含「无 cookie 零写入」与「SECRET_B64 不得回潮」源码断言）；README 新增「硬编码兜底 secret 移除」节并给出轮换步骤。**已提交 secret 视为泄漏，需用户轮换 `client-connection/browser-session.secret`（本仓不触碰 ~/.dsh）。**
- **b3d0b（UTF-8 截断 panic）**：`pet_native.rs` 新增 `truncate_utf8`（char boundary 回退），替换 `pettool=80` / `petkey=120` 两处 `String::truncate`；页面可控多字节串不再 panic（release 下 panic=abort = 整壳退出），+3 单测。
- **a859a（pet.log 日志注入）**：`pet_log_line` 与 `app_log_line` 统一经 `escape_log_controls` 转义 CR/LF/ESC 及其它控制字符（末尾换行保留为行终止符），伪造日志行不再可能，+3 单测。
- **61ed5（诊断产物泄漏 token）**：`tail_log`（`export_diagnostics` 与 `host_log_tail_public` 自动崩溃报告的唯一汇聚点）统一脱敏：`token=<值>` → `token=<redacted>`、`dsh web: http…` 整行 → `dsh web: <redacted-url>`；运行期日志写入不变。+2 单测（含接线断言）。
- **cafdb（素材服务无上限缓冲）**：`start_asset_server` 增加请求头/单连接总量 8 KiB 上限（超限 400 关闭）、整请求 8s 截止（慢速滴送直接关闭）、并发连接上限 32（RAII 归还名额）、`Host` 必须 `127.0.0.1`/`localhost`（防 DNS 重绑定，403）。抽 `asset_header_value` / `asset_host_allowed` / `asset_head_too_large` / `asset_path_from_head` 纯函数 + 4 单测。

### 注释订正（03e0c / 450ea，误报背后的文档失真）

`main.rs` 的 `diag_console` 文档与 `themes/src/11-console.js` 头注改为准确表述：remote origin 的应用命令需显式 ACL 授权，当前 `remote-dsh` capability 只授 `core:default` + `start-dragging`、未授权任何应用命令（本仓无应用 ACL 清单）⇒ 远程 3080 页的 `diag_console` 调用会被拒，该回传通道当前实际失效（不是安全漏洞，但注释不得声称相反）。

### 验证

`cargo test --bin miasaki` **317 passed / 0 failed / 1 ignored**（MSVC x64；基线 305+1，+12 例）；`themes/test/*.test.js` 9/9 文件全绿；`ui/test/loading-visual.test.js` 16 例全绿；`node scripts/build-init.mjs` 自校验通过；`node --check` 改动的 js/产物通过；`git grep SECRET_B64` 源码/测试零赋值（仅历史文档提及）。

### 遗留（归用户/后续）

- 需构建 exe 后实机验证冷启动无 401（判据：`pet.log` 出现 `navigate: 带官方 token 进入`）与桌宠日志；需一次性轮换 `client-connection/browser-session.secret`。
- `auth_secret()` 的手写解析只认顶格段，DSH 0.2.x `version:1 + records:` 嵌套格式下很可能恒返回 None（预置路径当前不生效，已由官方 token 通道兜底；解析器适配另案，勿顺手改）。
- 本批未做 bf421（Cookie HttpOnly 属服务端/设计变更）与 fbf73（主窗口 CSP 会与注入 inline script 冲突），已在核实报告中记为「不修/后续设计」。

## 2026-10-19（D 批）· 表情帧面区重合成 —— 修「变换表情脸上会有线」+ 补回 exDoubt 头顶问号

**触发**：用户「对桌宠线进行细节上的优化，现在变换表情脸上会有线，你看看，优化优化」。

**根因（实测，非猜）**：P2-b 的 8 张表情帧（2026-10-18）用**全图散点蒙版**合成——
「生成图 vs idle 原帧差异 >24 的逐像素 + 3×3 软边」。而 qwen-image 是**整体重绘**
（不是局部换脸）：实测差异像素 ≈50% 实心、包围盒几乎覆盖全身（diff.png 里散点遍布
头发/裙边/四肢，刘海垂落带连续成片）。散点蒙版把 AI 的全图细微重排逐像素贴回帧，
叠加处的混合缝在实机上读作「脸上的线/噪边」。**真正的表达差异只在脸部**
（眼/眉/嘴/腮红），身体那半边差异是噪声不是内容。

**修法（asset-only，Rust 零改动；脚本 `_refs/p2b-gen/recomposite-face.mjs`，判据全文
见设计文档 [`2026-10-18-pet-p2-recolor-and-expression-sheet.md`](2026-10-18-pet-p2-recolor-and-expression-sheet.md) §4）**：

1. 感知误差（sRGB 伽马² + 类红均值加权）> 7 → 膨胀 1px（只许进实心区）→ 最大
   4-连通块 = 脸（实测 2400–3000px，含刘海垂落带）；
2. 腐蚀 1px 取核心 → 包络 bbox 外扩（左2/右2/上4/下3）∩ 实心区 = **矩形面区**
   （袋帽下沿～颈部）。矩形是刻意的：AI 在脸周头发上有大面积 8–25 级轻微重排，
   凸边界必穿头发留线；矩形边界落在「逐像素 ≤7 级」的带上，3×3 两遍羽化后不可见；
3. `out = orig·(1−m) + gen·m`；**alpha 一律用原帧**（命中测试 / halo / 轮廓三链不变）。
   代价：脸周头发保留原图（AI 那侧 8–25 级的轻微重排被丢弃）——**它们本来就是噪声**。

**顺带补回一个从未真正交付的设计意图**：exDoubt 的「头顶问号」在生成图里是
「白底深色、原帧透明」像素，旧管线的差异判据（只比实心区）+ alpha 全取原帧 ⇒
问号**两张都过不了关**（首版成品里就没有，验收判据却写着有）。补回法 = 深色 ∧
原帧近透明 ∧ 头顶右侧区域的连通像素为核心，覆盖率 α=(255−lum)/160 **反预乘白底**
还原颜色，alpha 取覆盖率——全表唯一破例改 alpha 处（区域悬空、不触头发，命中测试
增量 ≈ 一个 16×19 符号，与 P1 几何符号同理）。alpha 契约口径从此写明：只有
「原帧透明 + 悬空新内容」才允许破例。

**回归**：8 张逐张目检（脸部新表情 / 面外与 r0c0 逐像素 ≤6 级 / 无残留散点缝；
exDoubt 问号 235px 在位）+ `check-pet-assets` 双向校验 PASS。**已镜像 dist/ 并刷新
安装目录 ui/**（运行时磁盘 ui/ 优先，重载即生效）；未重新构建签名（Rust 未动，
用户实机确认后如需随包发布再走外部终端 `npm run deploy`）。

**待实机（归用户，并入 E38）**：① 八连发表情脸上无线；② exDoubt 疑惑时头顶出现问号；
③ 面外（头发/身体/裙摆）与变脸前一模一样（变脸只动脸）。

## 2026-10-19（A 批）· 桌宠多形象架构（appearance）+ 顺带修掉 R20-c pshl 的 hash 重复键 bug

**触发**：用户「桌宠鲸鱼娘是不是可以有多个形象，把参考仓库纳进来？」讨论后的路线拍板 ——
**先 C（同日已落地）解决眼前单调，A（本批）作多形象的主干道**。
**参考仓库结论**（GitHub 浅克隆 + LICENSE + 默认配置实物核查）：`PC2005-cloud/dsh-pet`
的默认宠物正是这只鲸鱼娘（whisperPrompt「Q版蓝发小女仆」+ 27 张鲸鱼梗表情包），
素材 106 webm + 27 memes；**代码 MIT、素材禁止商用 + 二创须署名** ⇒ 维持「不引入其素材」
原决策（[`pet-reference-benchmark.md`](pet-reference-benchmark.md) §8），多形象走**自建素材链**
（源头 `TreapGoGo/deepseek-whale-girl` MIT 资产库）。**A-M1 只搭架构**——形象清单初始
只有「默认」，首个新形象素材走生成流程（runbook 见设计文档 §7）。

**架构七项**（设计 [`2026-10-19-pet-a-appearance.md`](2026-10-19-pet-a-appearance.md)）：

1. **schema 平铺前缀键**：`frames.json` 的 `whale` = default 形象（现状一字不动），
   `whale.<name>` = 新形象自包含条目（kind/rows/states 同 schema）；
2. **加载期烘焙**：`load_frames_for(color, appearance)` 把当前形象的行/states 装进
   **现有字段** ⇒ compose / `can_wander` / 回退链**零改动**；切换 = `(color, appearance)`
   加载键比对、整份重载（与 P2-a 配色同一条路径，百 ms 级只在切换时发生）；
3. **只对 whale 生效**（mode 门控，与配色先例同口径）；形象缺失/非法 ⇒ `pet.log`
   **留痕 + 回落 default**（宁可用旧形象，不空白；但不静默）；
4. **设置与通道**：`PetSettings.appearance` + `APPEARANCES` 白名单（字面量登记——
   面板契约测试要正则抓两侧清单做镜像）+ hash `psapr` + `push_pet_state` 回推
   （漏推 = 打开面板即重置，R20-c 同族陷阱）；
5. **面板**：「形象」行**条件渲染**（可选 ≤1 不放行——当前只有「默认」，不放
   speculative UI），`APPEARANCE_CHOICES` 与 Rust 白名单逐字镜像（闸门测试）；
6. **构建链**：`build.rs` 主题目录改**动态发现**（`^mode(\.name)?$`，新形象素材
   **零代码入链**；「静默回落」由 loader 留痕 + check-pet-assets 双向校验管）；
   `cut-frames.mjs` 按 `ATLAS_SPECS` 键自动切（加形象 = 加一行规格）；
7. **ambient 可用性过滤**：新形象缺的行永不上场（P1-a 空转槽纪律的推广——
   池空回落未过滤池，不回 blank）。

**顺带修掉一个真 bug（R20-c pshl，非本批引入）**：`pshl` 只加进 `02-core.js` 的
psSegs 计算、**漏加 keep 管理列表** ⇒ 当前 hash 里的旧 `pshl` 被 keepPart 原样保留，
与 psPart 的新值拼出**重复键**，Rust 侧 `split('&')` 顺序解析、后值覆盖前值
（keepPart 在 target 尾部）⇒ **用户切换柔光开关间歇性不生效**（E35⑦ 实机判据未验，
正会踩上）。修法 = keep 列表补 `pshl`；`hash-sync.test.js` 新增回归测
（「切换后 hash 里只许一个新值」）——该判据从此钉住**所有** ps* 管辖键，
新增字段漏登记 keep 列表会被这条测试抓住。

**回归**：`cargo test` 298 → **306 例**（305 passed + 1 ignored；A 新增 8：
settings 3 / image 1 / model 2 / window 契约 2）；`hash-sync` **17/17**（含 pshl 回归
+ psapr 三断言）；`panel-settings` **32/32**（A 契约组 5 断言）；`verify-all desktop`
**43/43**。**未构建部署**（部署纪律：外部终端执行）。

**待实机（归用户，矩阵 E42）**：① 三主题行为与升级前一致（appearance 默认 default
= 现有资产）；② 面板桌宠页**不出现**「形象」行（只有「默认」时条件渲染）；
③ `pet-settings.json` 含 `appearance:"default"`；④ 柔光开关（pshl）连续切来切回
**每次立即生效**（重复键 bug 修复的实机判据）；⑤ 首个新形象：按 §7 runbook 生成后
补视觉切换判据。

## 2026-10-19（C 批）· 时段感知 ambient 编排（零素材）

**触发**：用户「桌宠鲸鱼娘是不是可以有多个形象，把参考仓库纳进来？」讨论后的路线拍板 ——
**先 C（零素材）解决眼前单调，A（多形象架构）作主干道随后**。
参考仓库实物核查结论（GitHub 浅克隆 + LICENSE + 默认配置）：`PC2005-cloud/dsh-pet`
的默认宠物**正是这只鲸鱼娘**（config.jsonc 的 whisperPrompt「Q版蓝发小女仆」+ 27 张鲸鱼梗
表情包），素材 106 段 webm + 27 memes；许可 = 代码 MIT、**素材禁止商用 + 二创须署名**。
⇒ 维持「不引入其素材」原决策（[`pet-reference-benchmark.md`](pet-reference-benchmark.md) §8），
A 的多形象走自建素材链（源头 [TreapGoGo/deepseek-whale-girl](https://github.com/TreapGoGo/deepseek-whale-girl)
MIT 资产库）；**C 批零新素材**，只把已有的时段感知（`local_hour` + 睡眠段）引进 ambient 编排。

**三项改动**（设计 [`2026-10-19-pet-c-time-aware-ambient.md`](2026-10-19-pet-c-time-aware-ambient.md)）：

1. **时段档 `TimeBand`（Day/Evening/Night）纯函数**：边界对齐睡眠段（23–07 Night）、
   18 点起 Evening 渐静；越界小时按正午（与 `local_hour` 失败方向一致——误判深夜比误判正午代价大）。
2. **`row_weight` 时段修正**：深夜 `wave` 压到 1（High 的心情加成让位给时辰）、安静行
   （`wait`/`idle2`/`idle5`，2026-10-19 实图核验 + R21 逐行核验记录确认是站姿待机变体群中
   动静最低三档）抬到 2。**只改概率不改节目单**：任何行任何时段权重永不为 0。
3. **`ambient_wants_emote` 深夜不跳舞**：High 档在 Night 换张望（Look）——凌晨的活跃
   交给睡眠系统，醒着的片刻安静点；概率门不变（时段调节目不调节奏）。

**一项明确的「不做」**：表情帧（`ex*`）**不入 ambient 池**——图集分支 `calm = action.is_none()`，
带动作槽时呼吸/摇摆全关 ⇒ 单帧行入池 = 1.2–2.2s **完全定格**，正是 L1(v5) M1/M2 一直在消除的
「死图」（表情帧继续走 marks 的 1.4s 事件通道）。「节日切换」同批留到 A（whale 无节日行，切换无对象）。

**回归**：`cargo test` 294 → **298 例**（297 passed + 1 ignored；**新增 4 例**：时段边界 /
行权重两例（含「不为 0」全量扫描）/ 深夜不跳舞；3 个既有测随签名迁移，Day 档断言逐字不变）；
**反向验证**：`time_band` 越界分支首版漏写（`>= 23` 先命中 Night）⇒ 边界测试**当场转红**（实测）。
**未构建部署**（部署纪律：外部终端执行）。

**待实机（归用户，矩阵 E41）**：① 傍晚（18–23 点）静置 ⇒ 双手合十/双手交叠/尾翼弧度变多、
挥手变少；白天行为与升级前一致；② 深夜醒着时（免睡冷却内）⇒ 不跳舞、改演张望，wave 变少；
③ kurumi 主题行为不回退；④ 构建 + 签名 + 外部终端部署 + 重启走查。

## 2026-10-19（R20-c 重做）· 「白圈」→ 贴合轮廓的程序化柔光 + 柔光开关；开屏动画排查

**触发**：用户报**两件**——「开屏动画不见了，桌宠有时候会有一个白圈圈着」。两件都当批查清：
一件是**配置状态**（不是代码缺陷），一件是**首版功能在实机上的真实观感缺陷**（R20-c 重做）。

### ① 开屏动画不见了 —— 根因是外观总开关被关（配置状态，非代码缺陷）

**取证**：`%USERPROFILE%\.dsh\miasaki-appearance\config.json` 的顶层 `enabled = false`
（写于 2026-10-18 19:01，其余字段仍是用户自定义值：skin=pure / wallpaper=builtin:aurora /
glass=light / surface=80 / boot.intro=brand）。而 `boot_intro::decide` 的第一道门就是
**总开关**（`if !enabled { return off() }`，设计 §5-D3「关掉即原生」的同源纪律）⇒ 片头一律不播。
**恢复**：把 `enabled` 改回 `true`（片头 `brand` 与其它外观设置原样保留），下次启动桌面端即播。
**排查指引（入档，避免下次再绕）**：片头不播时**先读 config 的 `enabled`**，再看 `boot.intro`
是否落在七段白名单内；两处任一处不对都没日志（模块刻意「只读一次、任何失败都不播、不报错」，
见 `boot_intro.rs` 模块头「边界」节）。面板「启动」栏的说明行已写「总开关关闭时不播放」，
但用户不一定打开过面板 —— 本次就是「关总开关时没意识到会连带关片头」。
**未改代码**：这是运行环境状态，不构成缺陷；`dsh-miasaki-appearance` 本轮零改动。

### ② 「有时候会有一个白圈圈着」 —— R20-c 首版椭圆环在实机上的观感失败，重做为轮廓柔光

**根因（可复现的量化事实）**：首版是**构建期预渲染的径向环 PNG**，blit 时拉伸到
「角色包围盒 + 8px」——两个问题叠加：
1. **几何无关**：环是**椭圆**（包围盒宽高比≠1），与鲸鱼娘的裙摆/呆毛/双马尾轮廓没有关系 ⇒
   视觉上就是「一个套在角色外面的白圈」，不是设计想要的「反差光」；
2. **颜色无关**：whale 帧实心像素平均色 = **(100,123,165)**、Rec.601 亮度 **120 < 128** ⇒
   判据选 `Light` 浅环（RGB 235,235,245、峰值 alpha 96/255 ≈ 38%）⇒ 深色桌面上就是一圈**白**。
   用 Python 把「whale 帧 + 首版环 + 深色背景」按实机口径合成，复现了用户描述的一模一样。

**修法（重做 `backdrop.rs` 的绘制半边，判据半边不动）**：光晕**从本帧角色的 alpha 轮廓生成**，
不再是预渲染环：
- 形状：`buf` 里角色画完后取 alpha 通道 → **两趟可分离盒式模糊**（O(n)，与半径无关；
  `HALO_BLUR_PX=11` 逻辑像素 × dpr ≈ 125% 屏 14 物理像素）→ 模糊场 `ext = mask×(1-alpha)`
  只在角色**没盖住**的地方显形 ⇒ 贴合任何轮廓，角色内部一个像素都不染；
- 颜色：`glow_color(body)` 按身体明暗取**反差不刺眼**变体——深色身体向白提亮 78%
  （whale ⇒ ≈[221,226,235]，角色自身体系的浅色，不是中性白）、浅色身体压暗到 25%；
- 合成：预乘 `over`（光晕在下、角色在上）就地写 `buf`，`ga = 0.95 × ext^0.85`；
- 三个复用缓冲（`halo_mask` / `halo_tmp` / `halo_blur`），每帧零新分配、零新 GDI 对象；
- **退役**：`gen-halo.mjs`、`ui/pets/halo/*.png`、`build.rs` / `assets.rs` 登记、
  `image::Frames.halo_light/dark`、`window::blit_scaled`、`verify-all` 的 halo 产物闸门（44 → 43）。
- **新增开关**：`PetSettings.halo`（默认 true）+ hash `pshl` + 面板「外观与行为」→「背景反差光」。
  设计文档当初判断「审美类功能关它的需求强度不够」——实机证明这个判断错了，**审美类功能必须可关**。

**视觉验证**：改 Rust 前先用 Python 在真帧上做参数原型（249px 角色 / blur 14px / strength 0.95 /
gamma 0.85），深色与深蓝背景各出一张对照——光晕贴角色轮廓、像自身微光，无「圈」感；
Rust 实现按同一公式与参数落地。

**回归**：`cargo test` **289 → 294 例全绿**（backdrop 6 → 10：+模糊峰值摊开/合成不染角色/
空蒙版不画/亮度随 mask 单调；settings +1：halo 显式 false 往返；panel +1：默认值与 Rust 对齐 +
`!== false` 判定；hash-sync +1：`pshl=0` 必须上报、缺字段不写）；`verify-all desktop` **43/43**
（halo 产物闸门随素材退役移除，42 + sfx + 其余不变）；`repo` 仅 `md-links` 暂态断链（本轮文档
未提交前，随提交转绿）。**未构建部署**（部署纪律：外部终端执行）。

**待实机（归用户，并入矩阵 E35/E40）**：① 深色桌面静置 ⇒ 轮廓外出现**贴轮廓的柔光**
（不是几何圆环）；② 浅色桌面 / 距离远 ⇒ 不出现；③ 面板关「背景反差光」⇒ 立即不画、重启保持；
④ 拖动/peek/全屏隐藏期不画；⑤ 换主题（inverse 浅色身体）⇒ 柔光转深色；⑥ 性能无感。

## 2026-10-18（验收审查）· 桌宠五批的阻断缺陷修复 + 文档对账

**触发**：用户「桌宠线验收审查」。对 R20-c / R21 / P0 / P1 / P2 / R20-a 续三 / R22 整批做验收审查
（三路并行：Rust 深审 / 闸门实跑 / 文档·合规·设置链），实跑复核 `verify-all desktop` **44/44**、
`cargo test` **289 例**、appearance **18/18（165 例）**、素材双向一致；**抓出 6 处真缺陷并当批修掉**：

① **`push_pet_state` 漏推 `color`**（`main.rs`）：面板 state 以默认值兜底（color=0），收到缺
`color` 的回推后把 0 发布给壳 ⇒ **打开一次桌宠设置页/重启后已落盘的配色被重置成原色**（E38④ 必失败）。
修：回推串补 `color`（字段名 ↔ `psclr`）。
② **摸头命中误用穿透策略判据**（`window.rs`）：`is_transparent_at` 在「总是可点」档按策略早退返回
「不透明」⇒ 该档下任何屏幕坐标都算命中角色 ⇒ 桌宠每 400ms 自摸（点头 + pat 音 + `pet.log` 每 0.4s
一行）、60s 五下后咬手拽着光标跑。修：新增**几何判据** `is_on_character`（`grab_hit`，不看策略层）。
③ **摸头 hold 段在早退路径未清零**（`window.rs`）：拖动/滑停/飞行/隐藏/全屏隐藏期早退时不喂
`on_hit=false` ⇒ `hold_since` 冻结，恢复第一拍立刻补出 Stroke（拖完松手「吱」一声、显示后也触发）。
修：早退先调 `petting_tick(..., false, ...)`。
④ **瞌睡 Zzz 3s 节拍被 30s 睡眠检查门包住**（`window.rs`）：实际每 30s 才冒一次，E37②/E38⑤
「每 3s 浮动」不可达。修：Zzz 块移出 30s 门、每拍检查（只在确实处于 Sleep 槽时刷）。
⑤ **`backdrop::sample_avg` 在位图仍选中时调 `GetDIBits`**（`backdrop.rs`）：MSDN 明文要求
`hbm` 不得选入 DC，违规调用可能返回 0 且本路径失败静默 ⇒ **halo 可能静默永不出现**（单测全绿拦不住）。
修：`StretchBlt` 后先恢复 DC 旧位图再取像素 + `SelectObject` 失败分支清理返回。
⑥ **点击/抚摸叫不醒睡眠**（`window.rs`）：`WM_LBUTTONDOWN` 的 interrupt 清了 Sleep 槽，但
「瞌睡续觉」钩子下一拍又补回 ⇒ 点击即醒只醒来一拍（E36⑤ 不可达）。修：叫醒走 `wake_from_sleep`
（清夜间缓存 + 60s 免睡冷却，两处挂睡眠槽的门都过它）。

**次要修正（同批）**：⑦ 标记合成按预乘缓冲补 `×alpha`（否则淡入淡出期 RGB ≫ alpha，标记「瞬间
全彩出现/消失」）；⑧ 单帧绘制分支补记 `last_char_box`（否则 halo/标记定位沿用上一帧框）；⑨ halo
绘制补 `docked/fs_hidden` 闸（与采样侧口径对齐，E35④「静态期才画」）；⑩ 六态压制同时压 Emote 编舞
（原先只换行、变换照旧施加，与 §5.1「Emote 被状态压住」不符）。

**文档对账**：根 README 台账 **72/131 → 72/135**（E36–E39 未回填）；矩阵 §1 基线 **185 → 186**、
desktop **43 → 44**、清 2 个垂直制表符并修复被吞的「erify-all」；desktop README `cargo test 228 → 289`；
appearance README/CHANGELOG **164 → 165**（client +7）；**R21 重号 → 标题栏批改 R22**（6 文件 11 处）；
矩阵补立 **E39**（标题栏修复的实机验收载体，分母 134 → 135）；`docs/ENGINEERING.md` 线表例数与
R20-c 残留说法订正、补 10-18 桌宠五批记录。
**已知未修（记录在案）**：R20-a 边沿触发的「规则隐藏期手动显示」仍需先隐藏再显示才产生下降沿
（矩阵 E34④ 口径待实机确认）；`recolor` 整份重载的实测耗时（文档估「几十 ms」偏乐观，审查估算
0.2–0.5s）待实机；标记与气泡的纵向重叠（符号实心像素落在审批按钮间隙内，不挡按钮）待目检。

**回归（修后实跑）**：`cargo test` **289 例全绿**、`verify-all desktop` **44/44**；`repo` 仅 `md-links`
6 处暂态断链（3 份新设计文档尚未入库，随本批 `git add` 转绿）。

## 2026-10-18（R22）· 修「从其他窗口切到 miasaki、点一下上端就粘在鼠标上」

**触发**：用户报障「比如本页面不位于桌面顶端的时候，我点击桌面端上部分，拖至顶端时，
窗口会粘在鼠标上，要鼠标再点击一次才脱离」，复述为「**从其他窗口切换到 miasaki
桌面端才出现**：点一下上端会粘滞住鼠标，再次点击脱离」。

**根因（实机取证 + tao 0.35.3 源码双向坐实）**：`wireDragZone` 在 `mousedown` 时
**无条件** `invoke('plugin:window|start_dragging')` —— 连**纯单击**也触发。而 tao 的
`drag_window()`（`platform_impl/windows/window.rs:529-553`）= `ReleaseCapture()` +
**`PostMessageW`（异步投递）**`WM_NCLBUTTONDOWN/HTCAPTION` ⇒ 系统移动循环。
从其他窗口激活本窗时消息队列时序改变：那次真实的 `WM_LBUTTONUP` 可能**先于**异步
`WM_NCLBUTTONDOWN` 被处理掉（tao 的 `WM_LBUTTONUP` 分支 `result=0` 直接吞掉、不留给
系统）⇒ 循环启动后**永远等不到松手**，鼠标输入被循环持续消费（光标「粘住」），
直到**下一次点击的 UP** 到达才退出循环 —— 与用户体感逐条吻合。

**取证过程（四轮探针，留档 `_refs/scripts-archive/`）**：① `main-drag-probe` 抓到
`MiasakiPetWin` 但 `Get-Process.MainWindowHandle` 误取桌宠句柄（主窗 rect 缺失，
教训：Tauri 主窗类名是 `Tauri Window`，须 EnumWindows 按类名+进程取）；②
`main-drag-monitor`（修正版）抓到用户一次成功复现：粘滞 5s 期间 `hwndMoveSize=0`、
`cap=0`，且 `drag aborted (capture lost)` 与 `drag start` 在 pet.log 里交替出现；
③ `auto-repro/2` 从前台态模拟拖动**完全正常**（`cap/move=D0830` 跟随、松手即 Aero
Snap 最大化）—— 证明「前台拖动无障、跨窗口激活才触发」；④ `auto-repro3` 验证
「快速点击」假设时点击点被夸克/B 站窗口吞掉（`WindowFromPoint` 校验不可省）。

**修法（前端一行链，零 Rust 改动）**：`themes/src/06-titlebar.js` 的 `wireDragZone`
改为**阈值起手** —— mousedown 只记起手点并登记 document capture 级
mousemove/mouseup；**移动越过 `DRAG_THRESHOLD_PX`（4px，与系统 `SM_CXDRAG` 同量级）
才** `invoke start_dragging`（一次性，随即清理监听）；未越阈值的 mouseup = 单击，
**根本不进系统移动循环**；拖动（越阈值）时用户仍按住，UP 必在循环启动之后 ⇒
竞态消除。双击最大化（`detail===2` → `internal_toggle_maximize`）与 Aero Snap
（拖到顶端松手最大化）语义不变。

**闸门**：`themes/test/contract.test.js` 新增行为化测试 `★ R22`（vm 真实执行
`wireDragZone`，模拟 DOWN→小位移→越阈值→UP、完整单击、双击、按钮路径共 7 组断言，
外加「mousedown 分支不得出现 `start_dragging` 字面量」静态兜底防回退）——
契约测试 20 → **21 例**全绿。`theme-init.js` 已重建（13 片，147 KB，含阈值逻辑）。

**残余风险（已知边界，记录在案）**：start_dragging 经 IPC 异步到达，若「越阈值启动」
与「松手」间隔小于 IPC 延迟（极端快甩），理论竞态窗口仍在；单击场景（用户实报
场景）已根治。待实机复验（构建部署归用户）。

## 2026-10-18（P2）· 桌宠 P2-a：鲸鱼娘配色重着色 + P2-b 表情帧 8/8 入链（E38）

**触发**：用户对 P0–P3 批次规划「开工」⇒ 执行 P2 批，拆两半交付（设计与判据：
[`2026-10-18-pet-p2-recolor-and-expression-sheet.md`](2026-10-18-pet-p2-recolor-and-expression-sheet.md)）。

**P2-a 配色重着色（已落地）**：

- **六套配色**：原色 / 樱粉 / 青碧 / 紫萄 / 暖橘 / 霜白（`config::COLOR_PRESETS`）。
  面板「外观与行为」新增「配色」行（官方 SegmentedControl，`psclr=` 上报）。
- **加载期重着色，运行期零开销**：`image::recolor_pixel`（保亮度 hue 矩阵 +
  饱和插值纯函数）→ `recolor_image`（预乘往返）→ `recolor_frames`（**只动 whale**）。
  切设置时整份重载一次（百 ms 级，`pet.log` 留 `recolor -> N` 行）。
- **只对 whale 生效**（kurumi/inverse 角色设定色不动）；halo 环色判据采样最终
  画面，换色后自动跟随；alpha 轮廓不变 ⇒ 命中判定零改动。
- **实施期订正**：首版断言「保 Rec.601 亮度」错——经典 hue 矩阵保**等权均值**，
  Rec.601 对蓝色 palette 有 ≈1.4% 漂移；要精确守恒须绕亮度轴旋转，但那会让
  灰/白（女仆围裙大面积白）着色——**灰度免疫是更重要的观感性质**。

**P2-b 表情帧（5/6 入链；第 6 张因百炼账号欠费中断）**：

- **素材源定夺**：盘点四条路——garfield-whale 的 11 张状态图许可未核实（其 README
  自警）、自有 MIT 图集无表情行、whale-resources 的 chibi 设定图与 AATINF 93 张包
  实图核验都不是表情矩阵（分别是三视图与全身立绘）⇒ 用户拍板「不行就生成吧」，
  走 **bailian-gen**（qwen-image-3.0 图像编辑），以我们自己的 idle 帧 r0c0 为参考
  保姿势/服装，prompt 只改脸。
- **差异合成管线**（`_refs/p2b-gen/probe-align.mjs`，可复现）：生成图（512×555，
  关水印）缩到 192×208 与原帧比差，**差异 >24 的像素**（实测 ≈50%——qwen-image
  是整体重绘非局部换脸）经软边遮罩贴到**原帧**上、**alpha 保留原帧的** ⇒ 透明底
  192×208 PNG：身体结构与原图集一致，只有脸变（白底不泄漏——遮罩只在原帧实心
  区内取值）。
- **8 张全部入链**：`exHappy / exAngry / exSad / exSurprise / exStarry /
  exSleepy / exShy / exDoubt`（`ui/pets/whale/frames/` + frames.json whale 行登记）。
  **渲染路由**：`marks::expression_row_for` 纯映射 → **whale 模式**播 `ex*` 图集行
  （`Action::Ambient` 槽，1.4s，继承到期即清与六态压制），其余主题落 P1 几何符号；
  表情与符号二选一；反应后置于姿态槽之后（单槽互斥）。
- **exSleepy（犯困）当晚补入链**（账号充值后，模型 qwen-image-3.0 = `bl image edit`
  默认档）：半闭眼 + 哈欠嘴 + 放松脸红。**瞌睡改两段式**——入睡演一次犯困表情帧
  （`Mark::Sleepy`），演完（表情走 Ambient 槽会把 Sleep 慢呼吸槽换掉，单槽互斥）
  由**瞌睡续觉钩子**（`sleep_night` 缓存 + 每拍 `action.is_none()` 补回 Sleep 槽）
  续上；周期性浮动仍是 Zzz 符号（不占槽）。没有续觉钩子 = 「犯困脸闪一下就精神了」。
- **exShy（害羞）与 exDoubt（疑惑）为用户追加的两张**（用户「可以」）：垂眼微笑 +
  两团腮红；一高一低眉 + 侧视 + 头顶问号。**两个新触发点**：双击挥手 ⇒ 害羞
  （被热情打招呼逗羞）、散步撞墙 ⇒ 疑惑（问号脸，whale 上覆盖 Look 姿态槽，
  其余主题 Look 照演 + 头顶飘问号符号）。符号形状：腮红 = 左右两团椭圆；
  问号 = 弧钩（解析式环段 + atan2 ±π 折叠修正）+ 竖笔 + 圆点。
- **符号形状两处测试自身写错的订正**：新符号（Shy/Doubt）几何中心天然留空，
  「中心在内」测试的白名单 2 → 4 个并加形内锚点断言；问号弧最左端踩 atan2 的
  ±π 折叠，不折会让最左端缺一个像素。

**验证**：`cargo test` **P1 收线时 276 → 289 例全绿**（P2 新增 13：P2-a 8 +
P2-b 5）；`verify-all desktop` **44/44**（含 `check-pet-assets` 对 ex* 行的
双向校验）。**反向验证八类全转红**：recolor 多加 kurumi（换色窜主题）/ 重载后
不对齐 loaded_color（每拍重载卡死）/ 表情路径去模式判断（三主题串味）/ 反应
提前于姿态（表情被 Nod 覆盖）/ 入睡改回符号 + 续觉钩子失效（犯困脸闪完就精神）/
挥手与撞墙触发被注掉（那个互动没表情）。
**待实机（归用户，E38 七条）**：六档换色 / 切主题不换色 / halo 跟随 / 落盘保持 /
表情八连发 / 其余主题不播表情帧 / 工程链。**未构建部署**（部署纪律：外部终端执行）。

## 2026-10-18（续三）· R20-a 实机抓到的全屏闪烁修复（判据抽纯函数 + 4 例单测）

**事故**：用户实机使用 2.3 小时后 `pet.log` 刷出 **2991 条 `fullscreen: auto-hidden`、
0 条 `restored`**——全屏应用下桌宠每 ~250ms 眨一次（compose 显示、fs_poll 藏），
且退出全屏后永远看不到 `restored` 行。

**根因**：R20-a 的 compose 显隐分支为「用户手动显示不被规则吞掉」补的条件
`fs_hidden && !want_hide` 是**电平触发**——规则藏着桌宠时用户常驻意图 `want_hide`
恒为 `false` ⇒ 该条件恒真 ⇒ compose 每拍执行「SW_SHOW + 清 `fs_hidden`」，
`fs_poll`（250ms）下一拍再藏 ⇒ 两个所有者互相拆台的闪烁环。
`restored` 永不出现的派生原因：`fs_hidden` 每拍就被 compose 清掉，fs_poll 的恢复分支
（`!cover || !shown`）永远等不到「自己还藏着」的那一刻。

**修复**：逃逸改**边沿触发**——条件抽成纯函数 `model::show_branch_should_run`
（`want_hide == shown || (fs_hidden && want_hide_falling_edge)`），
`want_hide` 出现 true→false 下降沿（用户主动取消隐藏）才放行一次；
`PetWin` 增 `last_want_hide` 影子、每拍无条件更新（分支外——只在分支里更新会漏拍，
沿检测随即失灵）。逃逸后规则按既定语义下一拍重新生效（Coopanion 同口径），但不再循环。

**验证**：新增 **4 例**单测（R20a-F1..F4：稳态静默 / 影子分歧执行 /
**常驻意图+规则隐藏不得执行（闪烁根因的回归防线，连跑 8 拍）** / 下降沿恰好放行一次）；
**反向验证**：把纯函数改回电平触发 ⇒ F3/F4 精确转红，恢复后复绿。
矩阵 E34 判据①同步补强（原文「有 auto-hidden/restored 成对行」抓不到刷屏）：
**「全屏期间 auto-hidden 只出现一次、退出时恰好一条 restored——重复刷屏即红」**。

**教训（与「判据的真值只在真机上」同族）**：验收判据写「有某日志行」是不够的，
对**状态机类**行为要写「**不得出现什么**」（刷屏、抖动、永不恢复）——本次的闪烁
完美满足原判据的字面要求（auto-hidden 行确实存在），只有「不重复/必恢复」能抓住它。

## 2026-10-18（P1）· 桌宠 P1：whale 待机变体入池 + 程序化表情标记（E37）

**触发**：用户对 P0–P3 批次规划「继续推进」⇒ 执行 P1 批（设计与判据：
[`2026-10-18-pet-p1-idle-variants-and-marks.md`](2026-10-18-pet-p1-idle-variants-and-marks.md)）。
**同样全部零素材**：待机变体是 R21 已切好的帧（只接线），表情标记是 Rust 程序化绘制。

- **P1-a 待机不重样**（`model::ambient_pool(mode)` + `row_weight`）：whale 的 ambient
  行池从 `[wave, review, wait]` 扩为 `[wave, wait, idle2–idle5]`——review 对 whale
  **不存在**（旧池里它踩 fallback 落 idle = 空转槽，R21 批的发现），idle2–idle5 是
  R21 切好的 28 帧站姿待机变体；kurumi 池不变。选择器从定长 3 槽泛化为**变长加权**
  （`pick_ambient_pool_index_weighted(&[u32])`），权重从「按档位一张表」改为
  「按行名 × 档位」（`row_weight`）——行池变长后「第 i 门」没有稳定含义，行名才有。
  心情只调节奏（High 偏 wave、Low 偏 wait），待机变体恒中性不被挤掉。
- **P1-b 程序化表情标记**（新模块 `pet_native/marks.rs`，零资产零字体）：六种标记
  Heart/Star/Tear/Anger/Zzz/Bang 全部用隐式曲线 + 线段距离场判定（心形
  `(x²+y²−1)³−x²y³≤0`、五角星极坐标边界、泪滴圆∪三角、怒纹四段斜线、Zzz 三递减、
  感叹条+点），先例是悬浮球的程序化球面渲染（`dot.rs`）。演出 = 0.4→1.15→1.0
  弹出过冲 + 3px 浮动 + 两端淡入淡出，1.4s 即逝；定位复用 `last_char_box`
  （halo 的角色框，不新算几何），画在气泡之后。触发映射抽成**纯函数**
  （`mark_for_pet_event`/`mark_for_alert_priority`/`mark_for_done`）：摸头→爱心、
  咬手→怒纹、完成→星星、审批→感叹、fleet 告警→怒纹、深夜 Zzz 每 3s 浮动、
  ambient 时 High 冒爱心 / Low 冒泪滴。
- **两条实施期决策**：① 心形采样映射**不能统一缩放**——隐式心形 extent 非对称
  （x ±1.13、y 上 1.3 下 1.0），按 y 缩裁瓣、按 x 缩裁尖，必须各轴缩放 + 居中
  （首版统一 0.77 被单测当场抓住）；② **事件→参数的映射一律过纯函数**（本仓第二条
  纪律实例）——首版内联 `show_mark(Mark::Heart)`，反向验证时注掉它，源码契约
  **全绿**（文本还在），与 P0 `throw_triggered` 同款教训。

**验证**：`cargo test` **P0 收线时 255 → 276 全绿**（P1 新增 17：marks 12 /
model 3 / window 契约 2；净差 21 中另 4 例为并行批次 `show_branch_*` 入账）；
`verify-all desktop` **44/44**。**反向验证**五类注入全部精确转红（心形映射改错
⇒ 三测同红 / Stroke 错映射成 Tear / 审批分支置空 / ……）。
**待实机（归用户，E37 六条）**：whale 待机变体轮换 / 六标记逐个触发 / 心情面上表达 /
不遮挡审批按钮 / 三主题全覆盖 / 工程链。**未构建部署**（部署纪律：外部终端执行）。

## 2026-10-18（续二）· 桌宠 P0：互动分级 + Emote 动作族 + 甩出抛掷 + 心情系统（E36）

**触发**：用户放入三个参考仓库（`_refs/coopanion/` Coopanion、`_refs/garfield-whale/`
小鲸鱼看板娘、`_refs/whale-resources/` 鲸鱼娘素材库）后要求「桌宠我想要一些新功能，
动作表情什么的……你有什么建议和想法」⇒ 对标后提出 P0–P3 四批建议，用户拍板先做 P0
四件套。设计与判据：[`2026-10-18-pet-p0-interaction-emote.md`](2026-10-18-pet-p0-interaction-emote.md)。

**P0 全部零素材**：不出一张图、不录一个音频文件，靠绘制层编舞（`xform.rs` 纯函数）、
程序化音效（`gen-sfx.mjs` 参数表 +5）与窗口层状态机（既有定时器节拍）实现。

- **F1 互动分级 + 摸头咬手**（`model::Petting`/`petting_tick` 纯函数 + `window.rs`
  搭 `IDT_HIT` 10ms 轮询）：光标在角色上连续停留 400ms = 摸一下（点头 + `pat` 吱 +
  心情+10）；60s 内连摸 5 次 ⇒ **咬手**——桌宠咬住光标跟随 1.2s（颤抖 + `chomp` 两声
  咬合 + 心情−20），松口后 60s 冷却。判据只有「连续命中」一条：设计稿的位移上限
  被删除（来回划正是抚摸；且静止手的抖动会让累计位移顶到上限，判据边界抽风）。
  咬合 = 一次「迷你拖动收尾」（停靠判定 + 落盘）；按下即松口；飞行/拖动/滑停期不判定。
- **F2 Emote 动作族**（`xform::emote_xform` 七种编舞 + `Action::Emote` 新槽位）：
  Nod 点头 / Shake 摇头 / **Turn 转身**（中点横向蓄力 + blit 镜像翻转）/ Shiver 发抖 /
  Dance 跳舞 / Look 张望 / Sleep 睡觉（23:00–07:00 深慢呼吸 + 哈欠，点击叫醒）。
  走既有动作槽 ⇒ 免费继承「到期即清」与六态压制；命中判定零改动（查最终合成缓冲）。
  **「转圈」（360°）经几何核算不做**：角色 270px 高、pivot 在底边中心，旋转 θ 的
  水平伸出 = `w/2·cosθ + h·sinθ`，窗口半宽仅 143px ⇒ 旋转上限 ≈3.7°（这正是 SWAY
  取 2°、DRAG_LEAN 取 2.5° 的根因）；完整旋转需缩到 ~50% 才不裁。旋转类 emote 一律
  ≤3.0°，单测逐 DPI 钉死「最坏情况不越窗」。触发源全本地事件：摸头→点头、咬手→
  发抖、撞墙→张望、深夜→睡觉、ambient 按心情加权抽 emote。
- **F3 甩出抛掷**（`xform::FlyState`/`fly_step` + `model::throw_triggered` 纯函数门）：
  松手速度 ≥600px/s ⇒ 重力飞行 + 边缘反弹（恢复系数 0.55，3–4 次内停稳）+ 撞边
  挤压脉冲与 `bounce` 嘭声；慢放仍走 R18 滑停（行为零变化）。飞行是位移源 ⇒ wander
  守卫与点击穿透早退同步加闸；飞行中按下 = 伸手接住。`throw_triggered` 抽成纯函数
  是因为源码契约抓不到「门被 `false &&` 掉」——反向验证当场证明过。
- **F4 心情值**（`model::mood_apply`/`mood_band`，会话级不落盘）：7 类事件
  （摸+10 / 咬−20 / 甩−6 / 点+4 / 挥+3 / 完成+6 / 冷落−4 每 10min）；作用面 =
  ambient 行池加权（Low 多「双手合十」/ High 多「挥手」）与 emote 概率
  （High 25% 跳舞 / Low 发抖张望 / Mid 转身摇头）。加权版取代均匀版
  `pick_ambient_row`（`[1,1,1]` 同口径，E5 三例测试迁移）；重抽按权重公平抽——
  「取第一个 ≠ 上次的门」会把权重吸向低索引（wait 档 60%→40%，测试当场抓住）。
- **音效 +5**（`gen-sfx.mjs` 参数表，零音频资产）：pat 橡胶鸭吱 / chomp 两声咬合 /
  whoosh 甩出上行风 / bounce 撞边弹 / yawn 哈欠。`SFX_NAMES` 8→13，
  `build.rs` 显式登记 +5，`--check` 闸门 13/13。

**验证**：`cargo test` **228 → 255 例全绿**（新增 27：model 11 / xform 11 / window
源码契约 5）；`verify-all desktop` **44/44**（`gen-sfx --check` 13 个一致）。
**反向验证**（三类注入全部精确转红后恢复）：速度门禁用 ⇒ `throw_triggered_*` 红；
interrupt 去 Emote ⇒ `button_down_*` 红；`DANCE_DEG` 调 6° ⇒ 旋转余量测试**与**
逐 DPI 几何测试**双红**。
**待实机（归用户，E36 六条）**：摸头点头 / 五连咬手跟随+冷却 / 快甩抛掷弹跳 /
撞墙张望 / 深夜瞌睡 / 六态不回退。**未构建部署**（部署纪律：外部终端执行）。

**与 R21 批的协调（同会话并行，已错开）**：R21 把 whale r7–r10 切成 `idle2`–`idle5`
并退役 `states/work.png`（资产侧，零 Rust 改动），其**池接线**（把 idle2–idle5 扩进
whale 的 ambient 池）按约定留到本批落地后补做——本批的 `pick_ambient_choice` 已就位，
届时只需扩 `POOL`/行名表并补实机判据。另注意 R21 退役 `states/work.png` 后，
`Petting`/emote 路径不读 states 三态（只读图集行），无牵连。

## 2026-10-18（续）· 桌宠 R21（一期）：whale 待机变体切图登记 + 死素材退役 —— ambient 池接线顺延

**触发**：用户对 v5-motion-plan §6 三条待拍板「按你建议继续推进」⇒
① 退役 whale `states.work`（我的建议：真死素材，留 idle 兜底）② r7–r10 进 ambient 池
（我的建议：做）④ 形变开关接 intensity（我的建议：**不做**，语义耦合错，motion 滑杆已覆盖）。

**已落地（资产侧，零 Rust 改动）**：

- **r7–r10 切入并登记**：`cut-frames.mjs` 的 whale 行表从 r0–r6 扩到 **r0–r10**，
  新切 28 帧（r7–r10 = 6/6/8/8 帧）以 `idle2`–`idle5` 登记进 Rust 行空间。
  **接入前按 v5 L0 纪律做了逐行视觉核验**（本会话直接看图）：四行均为女仆装**站姿待机**
  变体（双手交叠 / 侧身发 sweeps / 微张双臂 / 尾翼弧度差异），与切图脚本旧注释的
  「站姿待机变体群」判断一致——不是「行号相等即语义相等」的想眼目。
  重跑切图后 `git status` 证实**既有帧零改动**（再生确定性成立）。
- **退役 `states/work.png`**（567KB）：代码路径核查确认 whale 走图集分支、
  `whale_states` 仅在 deep 覆盖分支被读且 key 恒为 `deep`（compose 分支条件决定），
  work 是死素材；`states/idle*.png`（6 帧）保留作 deep 缺失时的 `states.get("idle")` 兜底。
  同步：`cut-frames.mjs` 立绘循环、`check-pet-assets.mjs` 的 `MANUAL_ASSETS`、
  `frames.json`（重生成）。
- **闸门**：`check-pet-assets.mjs` PASS（whale 11 行在位；`idle2–idle5` 刻意不进
  `ACTION_ROWS` 跨主题覆盖分母——kurumi 没这些行，进了只会报噪声缺口；它们的登记由
  frames.json ↔ 盘上文件双向校验管）。`cargo test` 我方相关 33/33 绿。

**§6-2 池接线：已闭环（2026-10-18 当日，由并行会话的 P1-a 落地）**。其在 `model::ambient_pool(mode)` 实现了主题分流池——whale 池正是本批设计的口径 `[wave, wait, idle2, idle3, idle4, idle5]`（`review` 槽对 whale 是 fallback 空转，换成四个真待机变体），kurumi 池 `[wave, review, wait]` 不动；`row_weight` 让待机变体权重恒 1（「待机不重样」不该被心情权重挤掉——其注释引用了本批的发现）。⇒ **R21 的资产侧（切图+登记）与接线侧（池分流）合起来全环完成**，「待机不重样」第一次对 whale 成立；实机判据归入 P0 批的 E36（idle 期观察：whale 静置时待机姿态不重样）。

**§6-4 形变开关接 intensity：关题（不做）**。理由：语义耦合是错的——模型推理档
（idle/work/deep）不该决定宠物动效；用户要「少动」有 `motion` 滑杆（E2 已放到 0.0，
0 = 关全部形变、帧动画照常）。写入 `pet-v5-motion-plan.md` §6 销项。

## 2026-10-18 · 桌宠 R20-c：背景对比 halo —— 深色身体不再融进深色桌面（E35）

**触发**：用户对 R20 剩余候选项「都做，编排一下」⇒ R20-c 从候选转正
（设计判据：`2026-10-17-pet-fullscreen-sfx-sprint.md` §4）。

**改动**：

- **采样**（`pet_native/backdrop.rs`）：`GetDC(NULL)` + 24×24 `CreateCompatibleBitmap` +
  `StretchBlt` 降采样 + `GetDIBits` 平均（FFI 新增 gdi32 四件套 + `ReleaseDC`——采样路径
  失败也清理对象，「GDI 对象数不增」铁律）。**采样带在上一帧角色框左右各一条**
  （框外 ⇒ 采到的是桌面/窗内留白，不是桌宠自己；带宽自适应框宽 1/3，窄角色
  （inverse ≈150px）自动收窄）。出屏闸门（`strips_inside` 纯函数）：贴边/peek 时
  两条带不完整落进工作区就**不采**——采到黑屏会把判据拉失真（深身 vs 黑 = 永不翻动）。
- **判据**（同模块）：Rec.601 加权 RGB 距离 + **回差**（`HALO_DIST_ON=36` / `OFF=56`，
  防临界桌面 2s 一闪）；环色按身体明暗选反差（深身浅环 / 浅身深环，`HaloKind` 三态）。
  身体平均色从**上一帧**合成缓冲的角色带算（alpha ≥ 200 的实心像素——排掉边缘
  抗锯齿的混合色），一帧滞后对 2s 节拍无感，省掉「先采样再重画」的顺序死结。
- **绘制**：`scripts/gen-halo.mjs` 构建期生成两枚 256² 柔环 PNG（径向 alpha 渐变，
  ~8.9KB/枚，确定性 ⇒ `--check` 即闸门）；新原语 `window.rs::blit_scaled`（显式目标
  尺寸——`blit_img`/`blit_center_bottom` 都推导不出「角色框 + 外扩」，而环要贴任意
  轮廓：whale 249 宽 / inverse 150 宽都服）；`blit_center_bottom` 现回报画出的角色框
  （`last_char_box`），halo 画在角色**背后**（清 buf 后、角色分支前）——不透明处被
  角色盖住，只有轮廓外透明区显出 ⇒ 贴着轮廓的一圈反差光。
- **节拍与闸门**：compose 内 2s 一拍（`next_backdrop`，不新开定时器）；**静态期才采/画**
  （拖动/滑停/全屏隐藏/停靠期全闸——「在手上」的桌宠没有融进桌面这个问题）。
  规避参考实现的 GPU 教训（Coopanion 的 halo 用 CSS filter 整窗模糊，其注释记录
  Mac 上常开 GPU 60–90%）：我方是预渲染环 + 单次 blit，零滤镜零表面。
- **无设置开关**：这是「自动美化」不是行为改变，关它的需求强度不够；将来要关就加
  `pshl`（模式同 `psfs`/`psnd`）。记录在设计文档 §4 决策 2。

**验证**：`cargo test` **222 → 228 例全绿**（backdrop 6：同色开环选色 / 差距大不开 /
**回差防抖** / 环色随明暗重选 / 采样带出屏闸门 / 退化矩形）；三类缺陷反向验证精确转红
（去回差 / 环色反转 / 闸门恒真）；`verify-all desktop` **43 → 44/44**（+halo 闸门）。
**待实机（归用户，E35 五条）**：深色桌面出环 / 边界不闪 / 换主题环色翻 / 拖动中不画 /
贴边不采。**阈值 36/56 是纸面推的**，实机不满意调 `config.rs` 两个数即可。

## 2026-10-17（续三）· 桌宠专项 R20：全屏自动隐藏 + 程序化音效（E34）

**触发**：用户对四个参考仓库（Coopanion / GarfieldZhung / fornarwhal / TreapGoGo，
浅克隆留档 `_refs/`）问「还有其他好的可借鉴的点吗」→ 对标后拍板「按你建议，先把计划定下来」。
设计与判据：[`2026-10-17-pet-fullscreen-sfx-sprint.md`](2026-10-17-pet-fullscreen-sfx-sprint.md)。

**R20-a 全屏自动隐藏**（桌宠线此前完全没有的能力）：

- 判据照搬 Coopanion 已验证的五条（`electron-main.cjs:184-219`，快照 `_refs/coopanion/`），
  抽成纯函数 `model::foreground_is_fullscreen_cover`（6 例单测，含**逐条件 load-bearing
  反例**）：前台有效非自己 / **无标题栏**（`WS_CAPTION`——最大化浏览器不算全屏，
  这条是防误判的核心）/ 非桌面本身（Progman/WorkerW）/ 与桌宠同显示器 / 四边覆盖 rcMonitor。
- 窗口层：`IDT_FULLSCREEN` 250ms 轮询 + `fs_hidden` 瞬态（**不落盘、不碰 `shared.hide`**）
  + 日志 `fullscreen: auto-hidden` / `restored` 成对；`update_click_through` 隐藏期早退。
- 一个实施期发现的真问题：规则隐藏期 `shown` 影子状态仍为 true，compose 显隐分支的
  `want_hide == shown` 判据会把用户的「显示」**吞掉**（面板点了没反应）⇒ 分支条件补
  `fs_hidden && !want_hide`；用户手动显示后规则下一拍重新生效（Coopanion 同口径，
  逃逸出口 = 面板开关）。
- 设置：`fs_hide`（默认 true，`psfs` hash + 面板「全屏时隐藏」switch）。**关闭路径是硬契约**。

**R20-b 程序化音效**（桌宠此前完全没声音）：

- `scripts/gen-sfx.mjs` 构建期合成 8 个 WAV（振荡器+噪声+包络+颤音+双二阶滤波，
  种子 PRNG 保证确定性；共 ~53KB）：jump/land/wave/grab/drop/alert/done/tick。
  **零音频资产**——调音只改参数表；`--check` 模式内存重建逐字节比对（生成器即台账，
  不外抄 SHA 表——与 intro-clips 的「上游快照」形态区别，两头都写了注释防混淆）。
- 播放：`pet_native/sfx.rs` + winmm `PlaySoundW(SND_MEMORY|SND_ASYNC)`；
  缓冲区是 `assets::find()` 的 `&'static [u8]`，异步播放无悬挂指针；未知名/缺素材静默
  + 首缺留痕；连打后响替换前响不叠音。
- 8 个触发点：jump（单击跳）/ land（落地定格）/ wave（双击挥）/ grab×2（主窗+悬浮球
  拎起）/ drop×2（两处收尾）/ alert（审批·告警出现）/ done（完成庆祝）/
  tick（审批按钮点击确认——设计稿的「备用」位，实施时落到 `decide_approval`）。
- 设置：`sound` 总开关（默认 true，`psnd` hash + 面板「音效」switch）。
- 闸门：`verify-all.mjs` desktop 类新增 `sfx` 项（`gen-sfx.mjs --check`）；
  Rust 侧 `SFX_NAMES ↔ build.rs` 登记契约由 sfx.rs 单测钉住（漏登记 = 那个音效永远不响，
  而功能测试抓不到——这类「静默失踪」正是闸门存在的理由）。

**R20-c 背景对比 halo**：**未做**（候选位，视觉调参不确定；若用户实机后觉得「宠物融进
桌面」再立项，路径已探明：GDI StretchBlt 采样 + 预渲染环 PNG + 单次 blit）。

**验证**：`cargo test` **213 → 222 例全绿**（fullscreen 6 + settings 1 + sfx 2）；
三类判据缺陷反向验证精确转红（去 caption / 去桌面类名 / 覆盖「与」改「或」——
后者三条测试同时红）；`verify-all desktop` **43/43**（含新 sfx 闸门）。
**待用户**：外部终端构建 + 部署 + 实机走查（矩阵 E34 十二条判据）。

## 2026-10-17（续二）· 上游社区插件适配补丁迁入本线并首次入回归（browser-playwright）

**触发**：用户报「HARNESS / Failed to load plugins / `@deepseek-ai/dsh-experimental-client-ui-cot-translation` /
web boot: 1 entry did not activate」，随后拍板「实在不行我们可以脱离上游自己适配」。

**① 报错来源与 cot 残留清理（profile 侧，不在本仓代码）**：报错来自 miasaki 桌面端 21:47 的启动
（`~/.dsh/profiles/miasaki` 的 `bundles` 仍声明 `@deepseek-ai/dsh-experimental-cot-translation-bundle`；
官方桌面端 profile 在 18:18 的 cotclean 已清干净，miasaki 是漏网）。已备份并移除该条目，
`dsh --profile miasaki --dump-config` 复核组合树无 cot / translation。顺带排除两类误判：
旧 `~/.dsh/logs`/`server.log` 里 9 月的 `settings.register is not a function`、`openviking 0.5.8 不兼容`
都是**历史记录**——当前 `browser-playwright` 已在 2026-09-23 打过双轨适配补丁、`openviking` 实际装的是
0.5.26（兼容 0.2.1-rc.2）；临时启动 miasaki 后端 22 秒复核：stdout 仅 inspector + web URL、stderr 空、
**零「entries did not activate」警告**（宿主机上两份安装副本 `miasaki` / `web` 均 `patched`）。

**② `dsh-browser-playwright` 适配补丁迁入 `patches/` 并首次进离线回归**：该补丁此前固化在
`dsh-miasaki-shared-docs/dsh-platform/patches/`（2026-09-23 落地、09-26 补「遍历所有 profile」探测），
但**没有离线闸门**（只有 `patch-live-audit.mjs` 的 live 审计，离线 `verify` 恒绿而 live `unknown` 的盲区
仍在）。本批整体迁移到 `dsh-miasaki-desktop/patches/dsh-browser-playwright/`（`patch.mjs` 40 KB +
`baseline/` 四文件，**字节与 SHA 常量未变**），`node patch.mjs verify` 的 **32 项双世界断言**全绿；
`verify-all.mjs` 新增一项 `patch verify (上游 browser-playwright 适配)`（desktop **41 → 42**）。
配套改动：`patch-live-audit.mjs` 退役 shared-docs 专用根（由 desktop 根自动发现，12 目标 / 11 件在册补丁
全 patched）、`style-baseline.json` 两条 noEof 路径与 `silent-guard-baseline.json` 四条 key 同步更新
（reason 一并具化）、旧目录保留迁移说明 README 作历史入口。

**验证**：`verify-all desktop 42/42 PASS`（`cargo test` **213 例**）、`verify-all repo 7/7 PASS`
（style 54 条基线 / md-links 189 文档 419 链接全通）、`patch-live-audit.mjs` 全 patched。

**边界**：本补丁作用于 profile 里安装的上游插件（硬链），重装/升级该插件会冲掉，需
`node patch.mjs apply` 重打；上游发兼容版后整件退役（README 已写退役流程）。

**2026-10-18 CI 首跑抓红并修复（这批改动第一次进 CI 就红了）**：run `39050012898` 上
`[desktop] patch verify (上游 browser-playwright 适配)` exit 1 —— 根因是 `verify` 的 host
双世界行为自证要 import 本机 profile 里的**真实** `@deepseek-ai/schemastery` 与
`@yeesy369/dsh-browser`（stub 就失去「Config 打标 / BrowserRuntime 基类是真的」这层自证价值），
而干净 checkout（CI）没有 `~/.dsh/profiles` ⇒ `smokeHost` 直接抛「需要可探测的 profile 安装目录」。
**这正是 2026-10-05 记下的纪律「闸门只能依赖入库事实」的同族**：本机（有 profile）假绿、CI 恒红。
修法 = 无 profile 时**显式跳过** host 自证组（打印 `⏭` 与原因，不静默、不失败，与
`repo/message-sources` 的「本机体检在 CI 跳过」同口径）；离线断言（两半 baseline 重建 SHA +
ESM 语法 + client 侧 19 例纯离线行为断言）在每个环境照常全跑。**判据**：本机（有 profile）
输出不得出现 `⏭`；本地双向实测——本机 32 项全绿、模拟无 profile（`USERPROFILE` 指空目录）
`⏭ [host] 双世界行为自证` + `VERIFY PASS` exit 0。补丁 README 与 `verify-all.mjs` 注释同步记下边界。

## 2026-10-17（续）· 桌面端拖动直跟手（R19）：修「拖拽还是有点粘滞感」

**触发**：用户「另外，拖拽桌宠还是有点粘滞感」（R18 已实装：19:36 构建的 exe 含悬浮球拖动 + 反馈 + 滑停）。

**根因（不是 bug，是 M4 的弹簧设计）**：主窗拖动走临界阻尼弹簧尾随（`DRAG_SPRING_K = 220`，
ω ≈ 14.8 rad/s）。临界阻尼二阶系统对**匀速斜坡输入**的稳态滞后 = `2ζ/ω·v ≈ 0.135 s · v`：
慢拖 300 px/s 落后 **40 px**、中速 800 px/s 落后 **108 px**、快速甩 2000 px/s 落后 **270 px**。
R18 的松手滑停又把这截滞后「补滑」出去（弹簧追目标 250ms），二次放大粘滞感。
参考实现（Coopanion / GarfieldZhung）主进程拖动均为直跟手；R18 的悬浮球也刻意直跟手
（设计文档 §2.3 明写「球是功能入口，弹簧滞后读作发飘」）。

**改动（R19）**：`window.rs::flush_drag_target` 增加**拖动期直跟手分支**（排在弹簧到位早退之前）：
拖动中窗口位置 = 最新目标（`MoveWindow` 1:1），弹簧状态同步为「已在目标、速度 0」；
松手后 `drag_settle_tick` 首拍即判到位并收尾 ⇒ **松手即停，不再补滑**。
拖动反馈（R18 倾斜/拉伸）的速度输入改由「光标位移/拍」一阶平滑估计（直跟手时窗口速度 = 光标速度）。
弹簧实现**保留**给滑停/异常收敛路径（`config.rs` 注释已标明 k 不再影响拖动跟手度）。
源码契约测试 `drag_follows_cursor_directly_without_spring_lag` 钉住「分支存在 + 直接 MoveWindow +
排在弹簧早退之前」。

**取舍**：放弃 M4「被拽着走」的物理尾随感，换拖动 1:1 跟手 + 松手即停。若之后更想要尾随感，
可把该分支关掉恢复（弹簧路径完整保留）。

**待实机**：`cargo test` 通过后需构建 + 部署（部署必须在 miasaki 之外执行）+ 用户实测手感；
矩阵 E33 判据补一条「拖动 1:1 跟手、松手即停」。

## 2026-10-17 · 部署脚本自宿主防护：修「莫名闪退两次 + 部署始终未生效」

**触发**：用户「miasaki 桌面端莫名其妙闪退两次」。实机取证确认**不是壳自身崩溃**。

**根因（工具链自杀）**：miasaki 里那个开发会话的 agent 在 **19:39:40** 与 **19:58:09** 两次执行
`deploy-local.ps1 -Force` 部署新构建。脚本的 `Stop-Process` 结束「正跑着目标 exe 的实例」——
当时正在运行的就是 **miasaki 宿主壳本身**；壳的 `KILL_ON_JOB_CLOSE` Job 立刻回收后端与
**部署脚本自身** ⇒ 复制永远执行不到。用户看到两次窗口瞬间消失，安装目录 exe 至今仍是
10-14 旧版（两次部署都没生效）。**无 WER / 无 panic 报告 / 无正常退出日志**——`Stop-Process`
是静默 `TerminateProcess`，这正是「莫名其妙」的来源。

**证据链**：`pet.log` 两次启动段均无 `shutdown` 记录；miasaki profile 会话
`session-bc0a4eb5` 的 job 注册时间（19:39:40 / 19:58:09）与两次进程消失精确对应；
`dist\Miasaki.exe` 的 LastAccessTime 19:57:04 与会话内检查命令时间戳逐毫秒吻合；
EBWebView 19:58:11 清理写盘 = 壳在第二次部署中被杀。

**改动**：

| 文件 | 内容 |
|---|---|
| `scripts/deploy-local.ps1` | 新增**自宿主防护**：占用判定提前，`Get-AncestorPids` 探测本进程祖先链并与 `$blocking` 求交；命中则**在 Stop-Process 之前** abort 并指路外部终端。新增 `-ProbeOnly` 诊断（只判定、零改动：SAFE = exit 0 / SELF-HOST = exit 1）。 |
| `scripts/check-deploy-guard.mjs`（新增） | 源码契约闸门：钉住「探测 / 交集 / 探针 / 拦截先于 Stop-Process」四项结构 + 两条顺序契约，防防护被顺手删或挪成死代码。 |
| `scripts/verify-all.mjs` | desktop 线新增 `deploy guard` 一项（**40 → 41**）。 |
| `README.md` | 「构建后必做」段补事故警示与正确部署姿势（外部终端 / 先托盘退出）。 |

**验证**：`check-deploy-guard.mjs` PASS；`-ProbeOnly` 在外部终端 → SAFE / exit 0；
用 cmd.exe 副本冒充 Miasaki 构造真实进程树 → `-ProbeOnly` 与**真实 `-Force`** 均返回
SELF-HOST / exit 1 且**宿主未被杀**（行为自证，复现方式见脚本注释）。`node scripts/verify-all.mjs desktop`
→ **41/41 PASS**（新增项计入分母）。

**关联**：同日桌宠拖动专项（R18）的「待构建部署 + 用户实机走查」两次卡在部署环节；
本修复落地后，新版仍需**从外部终端**部署一次（`npm run deploy` 或直接跑脚本）。

## 2026-10-17 · 桌宠拖动专项：悬浮球拖动从 0 到 1 + 拖动反馈与松手滑停（R18）

**触发**：用户「桌宠拖动和悬浮球拖动是最近发现的明显问题」+ 四个参考仓库
（Coopanion / GarfieldZhung 鲸鱼娘 / fornarwhal 图标 / TreapGoGo 素材库，浅克隆留档 `_refs/`）。
设计与判据：[`2026-10-17-pet-drag-sprint.md`](2026-10-17-pet-drag-sprint.md)。

**诊断先行（两条链路的状态完全不同，不能一起修）**：

- **悬浮球拖动是硬断链**：`dot_proc` 此前只处理 `WM_LBUTTONUP`（恢复桌宠）与 `IDT_HIT`
  （悬停/穿透轮询）——没有任何拖动代码、没有独立位置。用户按住球拖 ⇒ 球不动；松手 ⇒
  桌宠在**原位**弹出。本轮从 0 到 1 补上。
- **桌宠主窗拖动的崩溃类缺陷已全部修复且有日志证据**（R13 合帧 / M4 弹簧 / R16 三修 /
  R17 捕获判据 / E30+E31 推出量；10-14 部署版 `pet.log` 最近 10 次拖动全部
  `drag start`→`drag end` 成对、733 次 `aborted` 全部停留在 R17 修复前的历史段）。
  本轮**不重工**，只补反馈空白与手感：拖动时姿态零变化（参考实现都有专属拖动态）、
  松手瞬间前跳（`end_drag` 直接对齐目标，快速甩动后弹簧残余滞后被一步抹掉）。

**改动（R18，六个文件）**：

| 项 | 内容 |
|---|---|
| 悬浮球拖动 | `dot_proc` 六个消息分支（DOWN 捕获 / 阈值起手 6px / 8ms 合帧直跟手**无弹簧** / UP 分流 / CAPTURECHANGED 兜底）；UP 分流契约 = **拖过留在新点并落盘、没拖过才恢复桌宠**（用户拍板）；`update_dot_hit` 拖动闸；`dot drag start/end` 日志 |
| 球位置持久化 | `persist.rs` 存/恢复两侧切换为**球心锚点**（球会被拖到角色矩形放不下的屏幕底角；不切则重启时球被搬回默认位——E30 一族「位置丢失」的新形态）；`ball_pos_visible`（球心在工作区内即可见）；出屏兜底回默认位（球是隐藏态唯一入口，没有托盘/面板兜底） |
| 拖动反馈 | `xform::drag_lean`（新纯函数）：窗口速度 → 向运动方向倾斜 ≤2.5° + 沿运动方向拉伸/压缩 + 拎起微抬升 6px；`compose` 两处 xf 站点接入，lean **顶替**摇摆（叠加会越窗，有单测钉住）；`drag_vel` 字段由 `flush_drag_target` 每拍写入 |
| 松手滑停 | `release_drag` / `finish_drag_settle` / `drag_settle_tick`：松手不 snap、不当拍落盘，`IDT_DRAG` 续跑到弹簧双轴到位才收尾（≤300ms 残余 <1px）；新不变量「落盘 = 用户看到的停止位置」；捕获丢失兜底路径保持立即收尾（R16 语义不动） |
| 连带闸门 | wander 触发补 `!self.drag_settling`（滑停 300ms 内 `dragged` 已清零，不补则两个位移源抢 `self.pos`——R16 同型）；`update_click_through` 滑停早退 |
| 常量 | `DRAG_THRESHOLD`(4) / `DOT_DRAG_THRESHOLD`(6) / `IDT_DOT_DRAG` / `DRAG_LEAN_*` / `DRAG_LIFT_PX`；拖动起手的魔数 `4` 抽常量（注释早已引用一个不存在的同名常量——漂移订正） |

**验证**：

- `cargo test --bin miasaki`：**203 → 212 例全绿**（`drag_lean` 4 + `drag_should_start` 2 +
  源码契约 3；契约含逐 DPI「最坏情况不越窗」）。
- **反向验证**：注入三类旧缺陷（去 dot 捕获判据 / 收尾只凭 `dot_dragged` / 倾斜角放到 8°）
  ⇒ 三条判据精确转红、其余 209 例不受影响。
- `node scripts/verify-all.mjs desktop`：**40/40 PASS**。
- 实机走查判据（11 条）已入设计文档 §4，**待构建部署后归用户**（矩阵 E33）。

**两条实施教训**（详见设计文档 §7）：

1. **判据要形态无关**：第一版契约把 needle 写死成 `SetCapture(dot_hwnd)`，而 `dot_proc`
   实际写窗口过程形参 `SetCapture(hwnd)`（语义正确）⇒ 0 命中被自己的契约抓红。判据写窄了
   比没有判据更危险（虚假安全感）。
2. **提前清 `dragged` 的改动要复查 R16 那批闸门**：滑停让 `dragged` 提前清零，wander 的
   `!self.dragged` 闸在同区间失效——补 `drag_settling` 时才想清楚。

## 2026-10-17 · DSH 本体升级 0.2.1-rc.2：8 件补丁重打 + 预设退役键迁移

**触发**：用户「开始升级」。全局 `@deepseek-ai/dsh` `0.2.0-rc.2` → **`0.2.1-rc.2`**
（2026-10-17 16:54 npm 发布收尾后安装；此前 16:46 首试因官方**分批发布** ETARGET 失败，
且失败未破坏安装 —— 详见 `_refs/upgrade-prep-0.2.1/logs/stage1-20261017.md`）。

**本体与补丁**：

- 全局安装：0.2.1-rc.2（`added 99 / removed 25 / changed 514`，1 分钟；304 个子包）。
- **8 件零适配补丁全部重打**（`verify` 三行 PASS + `apply` patched + 语法合法；产物 SHA 与
  rc.1 产物干跑一致）：
  brand-official `250CAF78…` / chat `7C933AB6…` / conversation `5C481C82…` /
  sidebar `01D016C2…` / trajectory `E9439E5A…` / workspace `3A26910C…` /
  attachment `446D73B6…` / session-controller `8A97C9BE…`。
  其中 6 件用 `rebuild-baseline.mjs`（新增辅助脚本 `_refs/upgrade-prep-0.2.1/refit-patch.mjs`
  做「重建 → 回填三常量 → verify → apply」流水）；attachment 与 session-controller 无该脚本，
  按 README 手动换 `baseline/*.original.js` + `rebuild`/`seal` 后回填。
- `settings-models` 补丁**已缩减重写**（用户拍板）：官方 0.2.1 原生内置推理等级编辑
  （`ModelReasoningEfforts`），故退役思考强度下拉 / 继承值解析器 / 4 条 locale 词条与 inline 变体，
  保留「测试连通性 / 测试全部 / 能力徽标 / 无 Key 引导」；编辑 14 → 13 条，产物
  `883942A3…`（223,216 B）；`verify` 三行 PASS + `apply` patched + 产物自查
  （`REASONING_LEVELS` / `reasoningChoice` / `modelReasoningEffort` 全部 0 命中）。
- `dsh-cordis-host-runner` 已退役，不重打。

**预设迁移（0.2.1 硬性要求）**：

- `preset-sources/agent.base.cordis.yml` 删除 `backgroundMode` **4 行**
  （`tool-subagent` / `tool-subagent-fork` 的 `continuable`，`tool-subagent-codex` /
  `tool-subagent-claude-code` 的 `one-shot`）。依据官方迁移指南
  `v0.2.1-alpha.1/subagent-activations`：`dsh-tool-subagent` 删除该键，保留即 fail-loud。
- `preset-sources/verify-presets.cjs` 新增 **8 条判据**（4 行 × `backgroundMode` /
  `enableRunInBackground` 两个退役键），防止回退；`apply-presets.ps1` 重跑三套预设
  （whale / kurumi / inverse），`verify-presets` 全部通过。

**验证**：

- `node scripts/verify-all.mjs`：**182 项 / 十类全 PASS**（desktop 40/40，含 8 件 patch verify 离线自证）。
- `node scripts/patch-live-audit.mjs`：**12 patched / 0 未生效 / 0 未安装**（settings-models 重写后）。
- web 端（`dsh --profile web --no-open`）冒烟：页面 HTTP 200、83 个插件 bundle 可获取、
  brand 补丁特征 `MIASAKI` 出现在线上 bundle、九线无 loader/槽位错误。

**第三方插件处置（用户拍板「升级 + 豁免」）**：

- `@openviking/dsh-memory-plugin`：web 与 miasaki profile 均升级 `0.5.8 → 0.5.26`
  （上游 peer 已放宽到 `>=0.1.0-rc.6 <1.0.0-0`，兼容 0.2.1）。
- `@yeesy369/dsh-tool-browser@0.7.0`：上游未更新（peer 上界仍 `<0.2.0`），按官方新机制加
  **exact-version exemption**（`dsh plugin --profile <p> allow-version … --dsh-version 0.2.1-rc.2 --accept-risk`），
  web 与 miasaki 各一条。
- 重启后两个插件**均正常加载**、启动日志无 `skipping` 告警。

**启动验证**：

- web 端：页面 HTTP 200、83 个插件 bundle、settings-models 补丁特征在线、无 skip。
- miasaki 桌面端：`Miasaki.exe` 启动 → 后端 `node … bin.js --profile miasaki --no-open`（0.2.1-rc.2）、
  3080 监听、页面 HTTP 200、**88 个插件 bundle**、尾部 skip 0。
- **实机 UI 走查（设置页模型区 / 右栏 tab / 会话布 / SSH / 用量 / 外观）仍归用户** ——
  本批只做机器可验部分。

**已知遗留（非阻塞）**：

1. `@deepseek-ai/dsh-settings` 在 0.2.1 中**不再导出 `settingsNamespace`** —— web profile 里有一个
   **历史残留**插件 `@yeesy369/dsh-web-permission`（不在 package.json 依赖/bundles 中、不会加载）
   会因此失败；若以后要装它，需等上游适配。
2. 官方桌面端（0.2.1-rc.1，独立 runtime，nightly 通道）未动，作为观察窗口。

## 2026-10-14（续二）· 启动误报「WebView2 初始化失败」—— 判据是 2.6s 一次性快照，而主线程被快捷方式图标改写堵了 3~7 秒

**触发**：用户贴两张弹窗截图报障（「修复问题」）—— ① `Miasaki · 启动失败：主界面无法创建：
WebView2 初始化失败`；② 紧随其后的 `Miasaki · 主界面无响应`（重启 / 退出 / 停用第三方插件三按钮）。
**而主界面其实正常出来了**：两个弹窗都在说谎。

**现场取证**（`%LOCALAPPDATA%\miasaki\pet.log` 161534 行 + 三份 `crash-*-web-boot.log`）：
三次故障（10-13 01:44 / 10-13 01:54 / 10-14 19:56，`判定 WebView2 初始化失败` 全文件仅 **3** 次）
**完全同构**：

* `[Ts] boot: 800ms 窗口仍不可见（on_page_load 未触发？）→ 兜底 show()` 与
  `[Ts] boot: 主窗 2.6s 后仍不可见 → 判定 WebView2 初始化失败` **打印在同一个秒** `Ts` 里 ——
  可这两个定时器相隔 1.8 秒，只有「两次调用一起被卡住」才会同秒落盘；
* 同一秒还有 `doc-boot #1 http://tauri.localhost/loading.html` —— **WebView2 已经把加载页跑完了**；
* 紧接着 `page-load #1/#2 http://127.0.0.1:3080/`、后端 pid 正常拉起 —— 整条链**没有一处失败**；
* `[native-pet] window created` 出现在判定失败**之后**（主线程到那时才腾出手）。

⇒ **「WebView2 初始化失败」是误报**，WebView2 全程正常。用户侧的真实体验是：
界面稍后其实出来了，人却被两个弹窗按在「重启 / 退出 / 停用插件」的三选一里反复重启 ——
而每次重启都会再撞一遍同一条路（三次故障正是这样首尾相接）。

**根因（两条叠加，缺一不可）**：

① **判据的形态错了**：`is_visible()` / `show()` 都不是直读窗口状态，而是走
   `WindowMessage` 通道**同步请求主线程**（`tauri-runtime-wry` 的 `window_getter!`）。
   主线程一被占住，800ms 与 2600ms 两个定时器就**一起卡在通道上**，等主线程空闲后同时返回、
   且都读到「还没 show」—— 判据拿到的是一份**陈旧快照**，而它被当成了事实。

② **谁在占主线程**：`setup` 是**同步**的，其中 `launcher_icon::apply` 一旦真动手，就会
   生成 ICO → 改写桌面 `.lnk`（COM）→ `SHChangeNotify(SHCNE_ASSOCCHANGED | SHCNF_FLUSH)`，
   **实测 3 / 3 / 7 秒**。三条独立证据指认它：
   * `pet.log` 里 `launcher-icon:` 日志**全文件只有 3 行**，与三次误报一一对应；
   * `launcher-icon.ico` 的 mtime 正是 `2026-10-14 19:56:52`（那次启动的时刻）；
   * 三次的 `asset-server → launcher-icon` 间隔 = **3 / 3 / 7 秒**。

**上一批那条「幂等」结论被实测推翻**（见下一条 CHANGELOG 的「幂等」要目，已就地订正）：

> 幂等：不做去重，只在图标内容真的变化时被调用（`launcher_icon` 的 `LAST_APPLIED` 把关）

`LAST_APPLIED` 是**进程内** `Mutex<Option<String>>`（`launcher_icon.rs:49`），新进程必然为
`None` ⇒ 只要配置了头像（本机 `avatar.source = preset-portrait.png`），**每次启动**都会走到
`shortcut_icon::apply`：无条件写 ICO + COM 改写所有匹配 `.lnk` + 通知 shell 刷图标缓存。
「把关」只在**同一进程内**成立，跨进程等于没有 —— 这才是「每次启动白干 1~7 秒」的来源，
也是三次误报为什么只在「耗时越过 2.6s」时暴露（其余启动同样慢，只是没越线）。

**三处修复**：

1. **可见性判定：一次性快照 → 轮询 + 多判据**（新纯函数 `boot_visible_verdict`）
   * 轮询间隔 `BOOT_VISIBLE_POLL_MS = 250ms`、预算 `BOOT_VISIBLE_BUDGET_MS = 12s`
     （= 实测最坏 7s + 70% 余量）；等待期间**每轮**补一次幂等 `show()`；
   * 两条与可见性**正交**的事实接管判定：`WEBVIEW_ALIVE`（`on_page_load` 触发过，
     **任何 URL 都算** —— 本地 loading 页恰恰是后端还没起来时唯一的健康证据）⇒ 此后
     **永不**判「初始化失败」；`hwnd()` 可用性 ⇒ WebView2 环境创建失败的**确定性判据**
     （`build()` 仍返回 Ok 但句柄被回收），见到即判、不耗预算；
   * 判失败前**再复查一次**可见性：消掉「弹窗说失败、界面其实已经出来」这最后一类误报；
   * 失败分**两类**：`FailedNoWebview`（沿用原「初始化失败」弹窗 + 恢复对话框）与
     `FailedInvisible`（WebView2 明明在工作、只是窗口没露出来）—— 后者不再冒充初始化失败，
     改为一条信息提示 + 指向托盘「显示 / 隐藏主窗口」。两者的处置方向本就不同，
     不该把用户往「换启动位置 / 加白名单」支；
   * `on_page_load` 回调**第一行**置位 `WEBVIEW_ALIVE`（在 `show()` 与 URL 分流之前）。
2. **`launcher_icon::apply` 移出启动关键路径**：整段延后到「主窗可见之后」再执行
   （上限同 12s，超时也照做；用 `run_on_main_thread` 回主线程调 Tauri 窗口/托盘 API）。
   用户先看到界面、图标随后到位 —— 正常启动窗口 1 秒内可见，感知上只是「图标晚半拍」。
3. **`shortcut_icon::apply` 加幂等闸门**：ICO 字节与现有文件一致 ⇒ **整体跳过**
   （不写盘、不改 `.lnk`、不通知 shell）。判据取内容而非时间戳：ICO 由头像像素唯一决定，
   一致即「结果已经是想要的样子」。
   * 已知边界（刻意接受）：用户手工改掉 `.lnk` 的图标位置时不再自动纠正（原实现每次启动都纠正）；
     恢复方式是在外观面板重新选一次头像。
4. **建窗看门狗（同一批的另一半，收尾时补上）**：上面三处都默认「`build()` 会返回」——
   而失败注入实测（把 `WEBVIEW2_USER_DATA_FOLDER` 指到不可写路径）发现它**可能 200+ 秒不返回**：
   主线程卡在建窗里，桌宠不做、主窗不做，`pet.log` 只剩运行期看门狗的 `hash poll url() failed xN`
   在涨，**用户侧零提示** —— 正是 2026-09-25「启动失败可见化」要消灭的「双击后什么都没有」，
   当时只覆盖了「`build()` 返回 Ok 但句柄被回收」那一半，卡在半路的另一半一直没人管。
   现于**建窗之前**架一个 20s 看门狗（正常建窗 < 1 秒，宽裕到不会误报），
   判据取 **`BOOT_VISIBILITY_WATCH_ARMED`**（`build()` 返回后、轮询上岗前一刻置位）——
   这条直接回答「接管逻辑上岗了没有」。
   **中途踩到一个判据缝隙（已修，值得记）**：第一版判据用「窗口对象是否存在」
   （`get_webview_window("main")`），注入实测它**返回 Some** —— 窗口对象在建环境**之前**
   就注册好了 ⇒ 看门狗以为一切正常而退场、可见性轮询又还没上岗 ⇒ **依旧哑巴失败**。
   换成上岗标志后两条判据严丝合缝（不存在中间态）。

**闸门（`cargo test` 200 → 204 例，+4；desktop 静态回归 40/40 不动）**：
* `boot_visibility_verdict_never_mistakes_slow_start_for_a_dead_webview`：判定矩阵六格
  （可见即成功 / 2.6s 不可见必须仍是「继续等」/ 句柄回收立刻判 / 预算耗尽按有无加载事实分流 /
  边界取 `<`）；
* `boot_visibility_probe_is_wired_and_launcher_icon_stays_off_the_boot_path`：**源码契约** ——
  判据接线（`boot_visible_verdict` / 轮询间隔常量 / `WEBVIEW_ALIVE` 入参 / 统一收尾）、
  `on_page_load` 无条件置位、`launcher_icon::apply` 不得回到同步路径。防的是「纯函数单测全绿、
  整条链却没接线」；
* `apply_skips_everything_when_the_ico_is_unchanged`：幂等**双向** —— 同一像素第二次调用
  必须一个字节都不写（判据取 mtime 不变），像素真变了必须重写（闸门不得吞掉真实变更）；
* `window_build_watchdog_runs_before_the_window_is_built`：**源码契约** —— 看门狗必须在建窗
  **之前**架好、判据只能是「轮询上岗了没有」（显式断言**不得**退回 `get_webview_window` 与
  `is_visible()`：前者有上述缝隙，后者走的正是被卡死的那条通道）、上岗标志必须在 `build()`
  **之后**才置位（否则看门狗永远退不了场、每次正常启动都误报）；
* **双向注入验证**（照本线纪律「缺陷要能被打红」）：把预算判据改回 `2_600` ⇒ 矩阵测试红；
  把轮询间隔改成 `2600` ⇒ 契约测试红。两条都能精确打红，随后复原。

**顺带记录（本批未改）**：`pet.log` 每条启动都有
`[native-pet] SetProcessDpiAwarenessContext(PMv2) 返回 0：进程已有窗口或已被设过 awareness，
本次调用未生效（桌宠尺寸将偏小）` —— 调用点在主窗/桌宠窗口创建**之后**，这次调用必然无效。
桌宠尺寸的实际口径由 tao 在主窗创建时设的 awareness 决定。本批不动它：涉及全局 DPI 语义
（主窗与桌宠的坐标换算共用），需单独评估 + 实机走查，不与本次修复混批。

**会话内实机验证已完成（2026-10-14；判据入矩阵 E32）**：构建 → 签名（`CN=Miasaki Dev`，
签名 Valid）→ 部署（`deploy-local.ps1` **10/10**，安装目录 exe 21:22 / 21:58 两次）、
并用**字符串常量**核对产物（6 条新日志文案在位、2 条旧文案 `boot: 800ms …` / `boot: 主窗 2.6s …`
已不存在），随后在本机真跑三轮：

* **正常启动**：主窗 **361ms** 可见 —— `boot: 主窗已可见（等待 361ms，兜底 show() 1 次）→ 正常启动`；
  全程**无弹窗**、无新增 crash 报告；Win32 窗口枚举确认 `Miasaki · DSH`（1296×809）
  `IsWindowVisible = True`（截图留档 `_refs/verify-20261014/`）；
* **幂等闸门**：`launcher-icon.ico` 的 mtime 在启动前后**一字未动**（19:56:52 → 19:56:52），
  日志为 `launcher-icon: 应用 preset-portrait.png（256px）；快捷方式改写 0 个` —— 不再每次启动
  重写 ICO + 改 `.lnk` + 让资源管理器刷图标缓存；
* **真故障（刻意注入，两次形态各触发一条判据）**：
  ① `build()` 返回但窗口始终不可见 ⇒ 可见性轮询判失败，报告
  `reason = WebView2 初始化失败（主窗超时仍不可见且无加载事实）`；
  ② `build()` 卡死不返回 ⇒ 看门狗在 **20s** 准点报出（`建窗 20000ms 后
  WebviewWindowBuilder::build() 仍未返回…`），报告 `reason = WebView2 初始化失败（建窗未返回）`；
  两种形态都弹出「Miasaki · 启动失败」错误框，**关掉后正确接上**「Miasaki · 主界面无响应」
  三按钮恢复对话框（实测用 `WM_CLOSE` 关错误框 → 恢复框即出现）—— 即用户截图里的那两个框，
  只是这次是**真故障**、它们说的是实话。
  注入产生的 4 份 `crash-2026-10-14T13-*` 报告已清理；用户的历史故障报告
  （10-12 ×3 watchdog / 10-13 ×2、10-14 ×1 web-boot）**原样保留**。
  注入现场（`WEBVIEW2_USER_DATA_FOLDER` 指向不可写路径）已复原，无残留进程、3080 无监听。

**仍需你过一眼的**：日常使用体感（启动是否顺畅、桌面快捷方式图标是否**只在换头像时**更新）；
以及 E32 里需要长期观察的两条（误报签名不再出现 / 不再产生 `crash-*-web-boot.log`）。
判据正文在矩阵 **E32**（**编号注意：E31 已被同日的「桌宠拖动起手自失」占用**，不可复用 ——
这是 2026-10-12 立下的规矩）。

## 2026-10-14 · 桌面 / 开始菜单快捷方式图标跟随（`shortcut_icon.rs`）—— 用户「选择后桌面启动图标没变」

**触发**：用户在外观页选完图标后报「桌面启动图标没变」，追问确认指的是**桌面快捷方式**，
并明确「要，做成跟随」。

**先划清此前的边界**：`launcher_icon` 改的是**运行中的**主窗口与托盘（任务栏 / 窗口左上角 /
托盘随之更新）；**快捷方式自己的图标**是 `.lnk` 里的一个字段（`IShellLinkW::SetIconLocation`），
运行期改窗口图标动不到它 —— 这才是「没变」的原因，与「配置没写进去」无关
（实机核对：用户选的 `preset-portrait` 已正确落在 `config.json` 的 `avatar.source`）。

**新增 `src/shortcut_icon.rs`**：头像变化时把 PNG 包成 **ICO** 写到
`<dshHome>/miasaki-appearance/launcher-icon.ico`，再改写**所有指向本程序**的 `.lnk` 的
图标位置，最后 `SHChangeNotify(SHCNE_ASSOCCHANGED | SHCNF_FLUSH)` 让 shell 刷图标缓存。

* **只动指向本程序的快捷方式**：逐个 `GetPath`（`SLGP_RAWPATH`）取真实目标、与
  `current_exe()` **大小写不敏感**比对；别人的快捷方式一个都不碰。
* **枚举四个位置**：用户桌面 / 公共桌面 / 用户开始菜单 / 全局开始菜单（递归限 4 层）。
* **ICO 全部用 BMP/DIB 条目**（不是 PNG-in-ICO）：16 / 32 / 48 / 256 四档，小尺寸在资源
  管理器、任务栏、开始菜单各处的兼容性最好。DIB 自下而上 + BGRA 重排，复用
  `launcher_icon::downsample_box`（改成 `pub(crate)`，两处各写一份必然漂移）。
* **失败只让这一步退化**：COM 起不来 / 权限不足 / 文件被占 ⇒ 返回 0 + 一行日志，
  快捷方式保持原样，**头像本身照常生效**（与「坏头像绝不拖住启动」同一条纪律）。
* **可撤销**：「清除」按钮 ⇒ `shortcut_icon::clear()` 把图标位置清空（回退到目标程序自身图标）。
* **幂等**：~~不做去重，只在图标内容真的变化时被调用（`launcher_icon` 的 `LAST_APPLIED` 把关），
  不会每 1.5 秒重写磁盘。~~
  **⚠ 2026-10-14 订正（同日续二实测推翻）**：`LAST_APPLIED` 是 `launcher_icon.rs` 里的
  **进程内** `Mutex<Option<String>>`，跨进程无效 —— 只要配置了头像，**每次启动**都会真的
  重做一遍（写 ICO + COM 改写 `.lnk` + 通知 shell，实测 1~7 秒），「把关」只对同一进程内的
  巡检（每 1.5s）成立。这正是同日「启动误报 WebView2 初始化失败」的根因之一，
  内容级幂等闸门见下一条 CHANGELOG。

**为什么手写 COM vtable（而不是加 `windows` crate）**：本仓 desktop 线用 `windows-sys`
（纯 FFI），它只给常量与函数、**不提供接口定义**；加 `windows` 会引入一整棵生成代码
（编译时间与产物体积都涨），而这里只要**两个接口的三个方法**。按官方生成代码
（`windows-0.58.0` 的 `IShellLinkW_Vtbl` / `IPersistFile_Vtbl`）逐字段对照后手写，
两个 IID 也照抄（`IShellLinkW = 000214f9-…`、`IPersistFile = 0000010b-…`）。
⚠ 模块头部写明了「**改这两张表前必须重新对照一次官方生成代码** —— 顺序错一位不是编译错误，
是 UB」。

**闸门（`cargo test` 193 → 199 例，+6）**：
* ICO 编码 5 例纯函数（头字段 / 四档尺寸与偏移不重叠不越界 / DIB 高度 = 2×边长 /
  **像素确认是自下而上的 BGRA** / 空输入拒绝）；
* **1 例端到端 vtable 校验**（`shortcut_round_trip_on_temporary_file`）：在 `target/test-tmp/`
  造一张指向 notepad 的**临时** `.lnk`（不碰用户任何快捷方式），`SetPath` + `SetIconLocation`
  写一遍、新建对象 `Load` 读回 —— 索引 3 / 5 / 6 / 16 / 17 / 20 全部被覆盖，
  **任何一位错都会在这里崩溃或断言失败，而不是等到实机**。

**一处环境坑（记下来）**：临时文件原本落在 `%TEMP%`，Rust 侧写它会 `os error 5（拒绝访问）`，
而**同一个路径用 PowerShell 写是通的** ⇒ 是进程级限制而非权限问题；改到 `target/test-tmp/`
（cargo 自己的地盘）后正常。

**待用户实机**：重启桌面端 ⇒ 外观页选一张图 ⇒ 桌面与开始菜单的 Miasaki 快捷方式图标
应在 1.5 秒内跟随；点「清除」⇒ 跟随回退出厂图标。（本轮已构建 + 部署，判据入矩阵 **D20**。）

## 2026-10-13（续）· 桌宠「点一下就消失」—— R16 的捕获保险自伤：同一窗口重复 `SetCapture` 触发系统重发 `WM_CAPTURECHANGED`

**触发**：用户报障「桌宠点一下就消失了，拖到屏幕边缘也消失了」。**与同日 E30 是同一次报障的两层**
—— E30（`dock_push_out` 推出量）是**弹药**，本条是**扳机**：只修 E30，拖动仍然不可用
（每次起手都被中止，窗口只是不再飞出去而已）。

**实机日志三组铁证**（`%LOCALAPPDATA%\miasaki\pet.log`：`drag end ->` **0 次** /
`drag aborted (capture lost)` **733 次**，且与 `drag start` **严格 1:1**）：

| 证据 | 观测 | 含义 |
|---|---|---|
| ① 比例 | `drag start` 733 : `drag end` **0** : `drag aborted` 733 | 正常松手路径**从未走到**；每次起手都被中止 |
| ② 顺序 | `aborted` 行**恒排在**对应 `drag start` 行**之前**（`pet_log_line` 是同步 append，顺序即调用顺序） | 中止发生在起手分支**内部**（同步重入），不是"稍后丢了捕获" |
| ③ 落点 | 起手 `start win=(2073,1050) target=(2077,1049)` ⇒ `aborted -> (2077,2081)`；而 `2081 = 1049 + 1032` | 收尾用的正是**起手那一拍刚设的 `drag_target`**；`1032` 是 E30 旧公式的 Bottom 推出量 |

**根因**：起手分支里 R16 的「捕获保险」**无条件**调 `SetCapture(hwnd)`，而该窗口**已经持有捕获**
（`WM_LBUTTONDOWN` 已捕）⇒ **Windows 会向同一窗口重发 `WM_CAPTURECHANGED`** ⇒ 该分支的判据
`if (*pet).dragged` **此刻刚被上一行置成 true** ⇒ 误判为「捕获被外部夺走」⇒ 起手瞬间自我收尾
（`end_drag` + `apply_dock` + 落盘）。用户每移动 ≥5px 就重复一次 ⇒ **拖动完全无法进行**；
`dragged` 每次都在起手瞬间被清 ⇒ `WM_LBUTTONUP` 到达时恒为 false ⇒ **单击语义（撸一下 / 唤起主窗）
一并被吞**。用户感知到的「点一下就消失」= 点击时手抖越过 4px 拖动阈值 ⇒ 起手 ⇒ 收尾 ⇒
（角色恰在边缘 18px 吸附带内时）被 E30 的旧公式推出屏外。

**机制取证（本机实测，不留猜测）**：探针留档
`_refs/scripts-archive/pet-capture-probe-2026-10-13/`（纯消息级、**不注入鼠标输入**）三组对照，
与 user32 一致性测试 `test_DoubleSetCapture` 的既有行为一致：

| 场景 | 重发 `WM_CAPTURECHANGED` | 收到时 `GetCapture()` |
|---|---|---|
| 首次 `SetCapture` | +0 | — |
| **同一窗口重复 `SetCapture`** | **+1** | **本窗口**（= 自我重发，**不是**丢失） |
| `SetCapture` 到另一窗口（真被夺走） | +1 | 另一窗口 |

（外部旁证：真实 Windows「重捕获同一窗口仍重发 `WM_CAPTURECHANGED`」是 Wine 需要专门
加兼容开关才能跳过的行为 —— [MR11578](https://list.winehq.org/hyperkitty/list/wine-gitlab@list.winehq.org/thread/F2AXYBG6KIONPOYWT3ZNG6JFFMAQB4HJ/?noscript)。）

**修复（两处判据化 + 一条收尾判据）**：

① `WM_LBUTTONDOWN` 与拖动起手两处 `SetCapture` 全部加 `if GetCapture() != hwnd` 前缀
   —— 从源头不再产生冗余重发；
② `WM_CAPTURECHANGED` 的收尾判据由 `if (*pet).dragged` 改为
   `if (*pet).dragged && GetCapture() != hwnd` —— 探针上表证明该判据**双向有效**
   （自我重发 ⇒ `== hwnd` ⇒ 忽略；真被夺走 ⇒ `!= hwnd` ⇒ 按原语义收尾），
   **R16 的兜底语义原样保留**（真丢 UP 时仍能收尾，不至于退回「卡在 dragged=true」）。

**判据与回归**：`cargo test` **191 → 193 例**（`window.rs` 新增 `#[cfg(test)] mod tests`，
两条**源码契约**：「每处 `SetCapture(hwnd)` 前 240 字符内必须有 `GetCapture() != hwnd` 判据」
+「收尾判据必须同时含 `dragged` 与捕获归属」；写法照 `main.rs` 的既有先例）。
**反向验证**：把旧缺陷原样注入（两处判据去掉）⇒ 两条契约**同时转红**（191 passed / 2 failed），
确认判据真的在测这个语义。**契约第一次运行就红过一次** —— 它命中了测试自身里的 `needle`
字面量，已按 `#[cfg(test)]` 切分排除（「自匹配」教训入注释）。

**下次报「桌宠拖不动 / 点一下就没了」先读它**：修复后 `pet.log` 里**应出现 `drag end ->` 行**；
若仍只见 `drag aborted (capture lost)`，说明还有第三条夺走捕获的来路（本批只堵了已知的那条）。

**同批订正**：E30 条目日期由 `2026-10-14` 订正为 **`2026-10-13`**（该批与本条同在本日；
`pet.log` 的 Unix 时间戳与系统日期互证），代码注释与验收矩阵同步。

## 2026-10-13 · 桌宠「一碰屏幕边缘就消失、回不来」—— `dock_push_out` 把目标位置当位移叠加

**触发**：用户报障「桌宠好像是接触屏幕边缘就消失了，回不来，查查具体原因」。

**根因（`pet.log` 实机两例与公式逐像素吻合）**：`model::dock_push_out` 算出的 `dx/dy`
本身就是**目标窗口坐标**，返回值却写成 `pos + dx`（把目标当位移叠加）；三个调用点
（`window.rs::apply_dock`、`persist.rs` 恢复路径两处）又全把返回值当目标位置、并传入
**窗口局部矩形**。净效果：**吸附时窗口被多推一份「旧坐标」** —— Right 边横向飞出 ≈ 旧 x、
Bottom 边纵向飞出 ≈ 旧 y。实机日志（工作区 2560×1440、窗 286×390）：

| 松手点（判边） | 推出量 | 落盘位置 | 后果 |
|---|---|---|---|
| (2257,917)，角色右边距右缘 17px ≤18 ⇒ Right | `2560−18−286 = 2256` | **(4513,917)** | 飞出主屏右侧 1953px |
| (2241,1036)，角色底距底缘 14px ≤18 ⇒ Bottom | `1440−18−390 = 1032` | **(2241,2068)** | 窗顶 2068 > 工作区底 1440，**整窗出屏** |

两行日志原文：`drag aborted (capture lost) -> (4513,917) dock=Some(Right)`、
`drag aborted (capture lost) -> (2241,2068) dock=Some(Bottom)`。出屏后光标够不着、点不到、
拖不回 —— 日志尾部留下用户在 (2244,2120)→(2217,1995) 区间 **100+ 次 5px 步进微拖**的挣扎全程；
`pet.json` 也留下过完全出屏的落盘值 `(2217,1995)`（`ry=1.0` 为 clamp 顶格）。**「回不来」的成因**：
运行中没有任何把出屏桌宠拉回的兜底（`pos_visible` 只在启动时跑），托盘菜单与显隐切换都不重置位置。

**为什么单测全绿**：四条 `dock_push_out` 单测**一律用 `pos = (0,0)`** —— 该基准下
「目标位置」与「位移」恒等，夹具把缺陷喂饱了全部绿灯（与 appearance 线「夹具喂饱了 bug」同族）。

**修复（三处调用点 + 纯函数，契约统一为「role = 绝对矩形、返回目标窗口位置」）**：

① `model.rs::dock_push_out`：`role` 改绝对矩形口径（减出窗内偏移再据边求目标），
   返回值直接给目标位置，不再 `pos +`；交集检查随之恢复「完全出屏不推」的保护意义。
② `window.rs::apply_dock`：传绝对 `role`（原传局部 `local`）；**None 分支新增完全出屏兜底** ——
   角色与所有工作区交集 <25%（`pos_visible`，与 R3 启动兜底同口径）⇒ 拉回默认位置并落盘。
   这同时覆盖「捕获拖动中 `GetCursorPos` 越界把桌宠带出屏」这条独立来路。
③ `persist.rs` 两处恢复路径：传 `character_global_rect(...)`（原传局部 `c`）——
   旧 bug 在重启路径再犯一次：推出去后 `pos_visible` 失败 ⇒ 桌宠回默认位置且**停靠记忆丢失**。

**判据与回归**：`cargo test` **187 → 191 例**（新增 E30-1..4 四条**非零基准**用例：
Right/Bottom/Left 三条边各一 + 全四边不变量「推出后角色与边缘距离恰为 margin 且不出屏」）。
**反向验证**：把旧缺陷原样注入（局部口径 + `pos +` 叠加）⇒ 8 条 `dock_push_*` 中 **7 条转红**
（4 条新用例全红 + 3 条旧用例），确认新判据真的在测这个语义。**教训**：几何类纯函数的单测
**必须用非零基准** —— `pos=(0,0)` 会让「目标 vs 位移」两种语义恒等，是这类缺陷的专属盲区。

## 2026-10-12（续三）· 退出与重启提速 —— 慢在「两次 taskkill」，不在后端启动

**触发**：用户「退出和重启都有点慢」。

**先量化再动手**（`pet.log` 实测）：
- 「退出」：`shutdown confirmed` → 后端确认死亡 **2–3s**（点确认后窗口迟迟不消失）；
- 「轻量重启」：`restart: 完成（耗时 …）` 最近三次 **5.8 / 6.5 / 7.0s**。

**根因（硬数据；探针与壳内同一调用方式 `std::process::Command::output()`，本机 2026-10-12）**：

| 动作 | 耗时 |
|---|---|
| `cmd /C exit`（纯进程创建基线） | **13 ms** |
| `taskkill /PID <node> /T`（软杀，结局必然是 `can only be terminated forcefully`） | **630–780 ms** |
| `taskkill /PID <node> /T /F`（强杀） | **540–800 ms** |
| `netstat -ano`（关闭前的外部客户端探测） | 20 ms |

停机阶梯要发**两次** `taskkill` ⇒ 光"杀进程"就 **1.2–1.6s**；再叠加三处固定睡眠
（软杀后 300ms + `SOFT_GRACE` 300ms + 强杀后 300ms）= **0.9s** —— 两项相加正是用户感知的
2–3s。**不是后端启动慢，也不是机器慢**：同机 `cmd /C exit` 只要 13ms。

**三处改动**：

① **新模块 `src-tauri/src/killtree.rs`**：Toolhelp 快照（实测 **9ms** / 367 进程）→ 按 `ppid` 闭包推子树
   → **叶到根**逐个 `TerminateProcess`（实测 2 进程树 **208µs**，同树 `taskkill /T /F` 680ms）。
   与 `taskkill /F` 是**同一个内核动作** —— 现状真正生效的本来就是强杀（软杀对控制台进程必然无效，
   这条早已写在 `stop_backend_tiered` 的注释里），所以这不是"用更粗暴的方式换速度"，
   而是同一条路径换一个更小的代价。**被系统拒绝时回落 `taskkill /T /F`**，最坏不劣化。
② **软杀档改判据驱动**：`taskkill` 不带 `/F` 等价于发 `WM_CLOSE`，只有**带顶层窗口**的进程收得到。
   新判据 `pid_has_top_level_window`（`EnumWindows` + `GetWindowThreadProcessId`），本机实测两例：
   与壳内同样以 `CREATE_NO_WINDOW`（`spawn_dsh` 两条路径都用它）起的 `node.exe` → **0 个顶层窗口**
   （判据为假 ⇒ 整档跳过）；对照组（带隐藏控制台窗口的进程）→ **1 个**（判据为真 ⇒ 保留软杀档）。
   接入方式是 `ShutdownMachine::new(u32::from(soft_stage))` —— **状态机一个字没改**，
   只是软杀档次数由判据给（0 = 整档跳过）。后端将来变成 GUI 进程，软杀档自动回来。
③ **观察窗从固定睡眠改为轮询**（`wait_process_gone`，10ms 步长）：`TerminateProcess` 返回时目标已不再
   存活（实测 `try_wait` 立即为真，0–3µs）⇒ 首次检查即命中、**常见路径零等待**；那段睡眠买不到任何东西。
   顺带把 `RESTART_POLL_MS` 由 200 → **100ms**（重启时用户盯着加载画面，每一百毫秒都看得见）。

**可观测性（下次报"慢"时先读它）**：`run_restart` 新增一行阶段分解
`restart: 阶段耗时 —— 停机 …ms / 端口真空 …ms / 后端起 …ms / 导航 …ms`；停机新增
`停机 pid …：目标无顶层窗口 → 跳过软杀档`、`强杀 pid …：Win32 树终止 N/M 个进程（…ms，根进程已终止）`
与 `已退出（软杀 x 次 / 强杀 y 次，停机共 …ms）`。

**保留项（刻意，别在后续清理里当冗余删掉）**：`ShutdownMachine` 的两档语义与 `GiveUp` 判据、
`classify_taskkill`（2026-10-12 实机验收抓到的真缺陷修复）、`taskkill` 回落、
Job Object 的 `KILL_ON_JOB_CLOSE` 兜底、关闭前的「外部客户端」探测（2026-09-23 断线事故修复）。
另有两处顺手去重：`backend_process_alive` 转发到 `killtree::process_alive`（判据从此只有一份实现，
停机轮询 / 看门狗 / 诊断快照共用），`our_process_tree` 复用 `killtree::snapshot_process_pairs`
（Toolhelp 文本处理不再有两份）。

**判据与回归**：`cargo test` **187 例全绿**（较改动前 +9：`killtree` 8 例 + 停机契约 1 例）。
契约测试 `shutdown_is_fast_but_never_loses_its_fallback` 钉死四件事 —— 软杀档必须由判据给、
强杀必须先走 Win32 快路径、`taskkill(pid, true)` 的回落必须在、观察窗不得回潮成固定 `sleep`。
`killtree` 的纯函数（`descendants_of` / `terminate_order` / 根终止判据）与真机杀子进程各有一组单测，
含自环 / 假环等脏快照输入。`verify-all desktop` **40/40**。

**待实机（归用户）**：重建并重启桌面端后，退出与轻量重启各跑一次，对照 `pet.log` 的
「停机共 …ms」与「阶段耗时」两行 —— 预期停机 ~0.1s、重启总计 ~3.5s（余下几乎全是 DSH 后端
启动硬成本：Host + 插件树 ≈3s，不属本线）。

**同批订正 —— 「片头不重放」旧口径的四处残留**：2026-10-12 用户否掉「重启不播片头」之后，
上一次订正只覆盖了根 `README.md` 与验收矩阵；本轮收尾复查又抓到**同一族遗漏四处**，
其中**两处是用户可见的**：

| 位置 | 原文（失真） | 订正为 |
|---|---|---|
| `themes/src/03-switcher.js`（主题面板「重启 DSH 服务」行 **tooltip，用户可见**） | 「不关窗口、**不重放片头**，插件与设置改动即刻生效」 | 「不关窗口，插件与设置改动即刻生效」 |
| `src-tauri/src/main.rs`（托盘菜单分支注释） | 「窗口不重建、**片头不重放**」 | 「窗口不重建；加载画面照走本地 loading 页、片头跟随设置（原判断已被用户否掉）」 |
| `docs/ENGINEERING.md` §桌面端线表 | 「窗口 / 标题栏 / 桌宠 / 托盘一律不动、**启动片头不重放**」 | 「……一律不动」（片头照播、跟随设置，见同段 ①） |
| `docs/ENGINEERING.md` §轻量重启实现记录 | 「**重启不重放片头**（`boot_intro_state` 在 `RESTARTING` 期间直接返回 `intro:"off"`）」 | 「**重启照播片头**……那条门控已被用户否掉并删除」 |

**教训（与「迁移漏登记」同族）**：一条口径被推翻时，残留会散在**文档、注释、用户可见文案**三层，
而 `grep` 一次就能收齐 —— 上次只改了两处文档就收工，等于把「已订正」写成了「全面订正」。
**推翻了行为就全文搜一遍旧口径的措辞再收工**（本次的搜索词：`片头不重放` / `不重放片头`）。
tooltip 那处要**重建壳 + 重新部署**才在实机生效（`build-init` → `cargo build --release` →
`deploy-local.ps1`）；它不影响任何测试判据（无断言引用该文案），属纯文案订正。

## 2026-10-12（续二）· 左上角定为「DSH 字标 + 黑胶囊 MIASAKI」（品牌补丁第三版）

**触发**：上一版把品牌名区做成整块「DSH」后，那个黑胶囊就没了；用户说
「右上角黑色胶囊MIASAKI不要删了」（随后更正位置为左上角），澄清后给出目标形态：
**「DSH字标加黑胶囊MIASAKI」**。

**形态**：`DSH` 字标（沿用上一版几何）+ **官方 HARNESS 徽标的黑胶囊原样回来**
（rect 52×14、y 5.5、rx 2、fill `currentColor`、内文反色 token），胶囊里写 **MIASAKI**。

**排布复刻官方**：官方 `BrandWordmark{includeMark:false}` = `width size*156/24` +
`viewBox "26 0 156 24"`；字标 ink 右 **121.517** → 胶囊左 **129.348**，间距 **7.831**，
viewBox 右缘余量 **0.652**。⇒ 胶囊左 = DSH ink 右 39.957 + 7.831 = **47.788**，
viewBox 宽 **100.44**，胶囊中心 **73.788**。

**一处刻意改进**：胶囊内 MIASAKI 改用 `text-anchor:middle` 落在胶囊中心，**不再依赖
字体 advance 的估算**。旧版是固定 `x = 胶囊左 + 7.152`（对齐官方 HARNESS 的起始内边距），
但 HARNESS 是 7 个转曲 path（≈38 单位宽）、MIASAKI 是 `<text>`（7.4px 下 ≈33.5）⇒ 逐字
对齐会让文字视觉偏左。居中后由渲染器按 advance 完成，`letterSpacing 0.2` 带来的重心偏移
0.1 单位（≈0.1px）可忽略。

**实现**（`patches/dsh-client-ui-brand-official/patch.mjs`）：编辑 1 重写；组件名
`DshBrandName` → `DshMiasakiBrandName`；`LEGACY_PATCH_MARKERS` 扩成**两个历史形态**
（`const MIASAKI_WORDMARK_LETTERS = [` = 09-28 版；`const DSH_BRAND_VIEWBOX_WIDTH` = 10-12 版），
两者都能 `apply` 直接升级。`apply` 顺带补一档留档：`legacy-bak` 已存在时把当前目标另存
`<client.js>.dsh-prev-bak` —— 三版产物在磁盘上各留一份（官方原版 `.dsh-bak`、
最老形态 `.dsh-legacy-bak`、上一形态 `.dsh-prev-bak`），`revert` 仍回官方原版。

**度量与自证**（本会话**无头浏览器被环境拦**：`msedge.exe` / `chrome.exe` 均无输出、
`--dump-dom` 得到空文件 —— 与本仓既有的「`cmd.exe` 被会话环境拒绝 spawn」同族，属环境边界，
不是缺陷）：改用 **Pillow + `segoeuib.ttf`** 交叉验证 —— DSH @20px advance **41.000**
（浏览器实测 41.279，两套光栅器差 0.7%，同档）；MIASAKI 在 8px / 7px 上下界 advance
**36.2 / 31.2** ⇒ 按 7.4px 约 **33.5** ⇒ 胶囊 52 宽居中后左右各余 **≈9.3 单位**
（不贴边、不裁切）；另生成浅 / 深底近似效果图目视复核（比例、间距、反色 token 均正常）。
**浏览器渲染自证缺席**，留给实机：刷页面即见。

**产物与回归**：`3,927 B / 250CAF785F449B9C…`（上一版 3,314 B / `6E9FFF1B…`；
最老版 8,286 B / `821DD9B3…`）。`verify` PASS（2 条编辑 + 两侧语法闸门）、实机 `apply` 后
`status=patched`（升级路径实测走通 legacy 识别）、幂等复跑跳过。

## 2026-10-12（续）· 失败页可一键安装 DSH 本体 —— 带版本护栏，缺 Node 如实报出

**触发**：用户「要加一个小功能，桌面端应该要检测宿主机是否有 DSH 本体，没有就装一个适合的」。

**先说清既有能力**：检测那一半**早就有了** —— `dsh_available()`（node 直启入口存在 或 `where dsh`
命中）+ `dsh_env_facts()` 四项环境自证（2026-09-25），失败页也一直写着「未检测到 dsh，请安装
DeepSeek Harness（详见 README）」。缺的只是**「装」这一步**：用户得自己去 npm 装。本轮补上，
并把「适合的」从一句话变成机器判据。

**三条边界（用户拍板）**：① **点了才装** —— 不在启动路径上静默安装（往用户机器装全局 npm 包
是有副作用的动作）；② **不装 Node** —— 缺运行时如实报出并引导手动装，壳不替用户装运行时
（那是比装插件重得多的动作）；③ **带版本护栏**。

**「适合的」= 版本区间 `[0.1.7, 0.3.0)`**，取两处声明的交集：各线插件 `peerDependencies` 要求
`dsh-host-webserver >=0.1.2-rc.1 <0.3.0`，根 README 写「0.1.7 及以上」支持、`0.1.5/0.1.6` 为历史版本。
`npm` 的 `latest` 在区间内就直接装（当前 `latest = 0.2.0-rc.2`，正合适）；越界则退回**区间内最高版**；
区间内一个都没有则**明确拒绝** —— 宁可不装，也不装一个让所有插件 peer 不满足的版本。
**版本比较刻意忽略预发布标签**：严格 semver 规定预发布版小于同号正式版 ⇒ `0.1.7-rc.2 < 0.1.7`
⇒ **现役版本会被自己的护栏拒装**（本仓实装长期停在 rc 上）。

**实现**（`src-tauri/src/main.rs` + `ui/loading.html`）：

| 处 | 做法 |
|---|---|
| `dsh_probe` 命令 | 结构化判定，verdict ∈ `ok` / `missing` / `unsupported` / `no-node` / `no-npm`；命令与安装流程**共用同一份 `dsh_probe_now()`**，避免两条路径给出不同结论 |
| `install_dsh` 命令 | `std::thread::spawn` 后台跑、**立即返回**；进度经 `window.__installState({phase,message})` 推给唤醒页，完整 npm 输出落 `pet.log`（与「轻量重启」同款长任务处理） |
| 纯函数 | `parse_version3` / `version_supported` / `pick_install_target` —— 决策与 IO 分离，单测覆盖 |
| 唤醒页 | 动作组加「安装 DSH」（`missing`）/「装合适版本（当前 X）」（`unsupported`）；`__setRetry(true)` 时自动探测；页面初始化时对 `unsupported` **主动揭示** —— 版本越界不会让启动失败，没有失败页可依托，不揭示就只剩「插件莫名其妙不工作」 |

**一处环境事实推翻了想当然**：npm **不该**走 `npm.cmd`。① Windows 的 `CreateProcess` **不能**执行
`.cmd`（它不是可执行映像），经 `cmd.exe /C` 又要面对含空格路径的引号转义；② 更关键的是
**`%APPDATA%\npm` 里根本没有 `npm.cmd`** —— 那里只是**全局包**的落点，npm 程序本身在
`<node 安装目录>\node_modules\npm\bin\npm-cli.js`（本机实测 `C:\Program Files\nodejs\`）。
最终沿用本仓既有的「node 直启」思路（同 `dsh_entry_js()`）：零 cmd 依赖，也不吃 PATH 是否含 npm 目录。

**顺带修正一处误判**：复检判据最初写成 `after.installed && after.supported` —— 装在非默认 prefix 时
读不到版本号（`version = None`）⇒ `supported = false` ⇒ **一次成功的安装会被报成失败**。改用
`verdict != "unsupported"`（读不到版本按「可用」处理，与探测口径一致）。

**验证**：`cargo check --bin miasaki --tests` 通过（仅一处既有 `dead_code` 警告）；
单测 **174 → 178 例** —— `version3_ignores_prerelease_and_build_metadata` /
`supported_range_is_half_open_and_accepts_rc_versions` /
`install_target_prefers_latest_then_falls_back_inside_range` /
`dsh_install_is_never_called_from_the_launch_path`。末条用源码断言钉住「启动路径不得调用安装」——
否则日后一次「顺手加上自动安装」就悄悄改了这个副作用边界。

**实机待验**（矩阵台账 E28）：① 未装 DSH 时失败页出现「安装 DSH」且点击后能真装上；
② 装完自动继续启动、不必再点「重试」；③ 缺 Node 时报出的是「缺 Node」而不是笼统的「安装失败」；
④ 版本越界时按钮文案为「装合适版本（当前 X）」且装的是区间内最高版。

## 2026-10-12 · 侧边栏左上角品牌名改「DSH」（品牌补丁改版，第八处本体补丁）

**触发**：用户贴出左上角现状截图（鲸鱼 + deepseek 字标 + 黑胶囊「MIASAKI」）
要求「左上角改为 DSH」。

**形态先问后做**：「改为 DSH」有三种合理读法（只换胶囊内文字 / 整块品牌名换掉 /
连鲸鱼一起换，后者要动 `sidebar.brand.mark` 的官方 FishLogo，改动面更大）。
用户选择 **「保留鲸鱼，整块品牌名换成 DSH」** ⇒ 左上角读作「鲸鱼 + DSH」。
这也贴合官方原意：那一行本来就是「deepseek 字标 + HARNESS 胶囊 = DeepSeek Harness」，
用户要的是这行读作 **DSH**（其缩写），而不是把胶囊里的词换掉。

**实现**（`patches/dsh-client-ui-brand-official/patch.mjs`）：编辑 1 整块重写 ——
删掉「复刻 8 条官方字标 path + 黑胶囊 rect + 胶囊内 `<text>`」那套 ~5 KB 产物，
改为一个 24 单位高的 SVG 内含单个 `<text>DSH</text>`；组件名
`MiasakiBrandName` → `DshBrandName`（幂等标记同步换）。**字号/字重/字距/颜色
一律写成 SVG 呈现属性**（`20` / `700` / `0` / `currentColor`）—— 呈现属性优先于
继承值，`.brandName` 的 `font-size:18px;font-weight:600;letter-spacing:.04em`
不会串味（一旦串味，下面按 20px 推的几何全部不成立）。鲸鱼 mark 不动。
产物 **8,286 B / `821DD9B3…` → 3,314 B / `6E9FFF1B…`**。

**尺寸不是估的，是量的**：官方字标 ink `y 4.628→18.622`（高 **13.99**）、相对
viewBox 左缘偏移 **0.95**。Edge 无头 canvas `measureText` 量 Segoe UI 700/20px 的
「DSH」：advance **41.279**、ink `1.000→39.957`、cap 高 **14.000** ⇒ `fontSize=20`
（cap 高与官方字标逐值同档）、基线 `18.62`、`viewBox="0 0 41.5 24"`。
**渲染自证**（从产物抽组件代码 + stub jsx 求值 + 官方品牌行 CSS 原文，Edge 渲染）：
排版宽 41.281 ↔ canvas 41.279 两套测量吻合；ink 右 39.957 < 41.5 **不裁切**；
鲸鱼 ink 右 → D ink 左 **9.84 px**（官方同口径 9.79 px）；计算样式
20px/700/`normal`/`rgb(26,26,26)` 证明继承值被正确覆盖；浅/深色主题均随
`currentColor`，无硬编码色。

**踩到并修掉一个真缺陷（apply 的 legacy 路径）**：`classify` 新增 `legacy`
（识别 2026-09-28 版胶囊产物）后，`apply` 最初仍是「对目标就地打补丁」⇒ 对旧产物
**必然锚点 0 命中**而失败（`dsh-brand-name-usage: 锚点必须唯一，实际命中 0 次`）：
旧产物的 `OfficialBrandName` 已指向 `MiasakiBrandName`，与官方原版锚点不同。
**修法**：`apply` 一律改写「由仓库 baseline 重建 + 两侧 SHA 自证」的产物，不再
对目标就地匹配锚点 —— 写的是逐字节确定的内容，比原来更强，且顺带消掉「目标被
第三方手改过」的风险（`original` 状态下目标与 baseline 逐字节相同，产物一致）。
旧产物升级前另存 `<client.js>.dsh-legacy-bak` 留档；`revert` 仍回官方原版。

**一次探针自伤（记录以免再犯）**：渲染探针第一版把 SVG 的 `viewBox` 按通用
camelCase→kebab 写成 `view-box` ⇒ 浏览器不认、脚本读属性得 `null` 抛错、
测量输出停在 `pending`。**React 的 SVG 属性名有特例**（`viewBox` /
`preserveAspectRatio` 等保持原样），不能一律 kebab 化。

**回归**：`verify` PASS（2 条编辑、两侧语法闸门）、`apply` 后 `status=patched`
且幂等复跑跳过；本件在 `verify-all.mjs desktop` 的闸门只跑离线 `verify`。
文档同步：补丁 `README.md` 重写（沿革表 / 尺寸依据 / apply 路线决策 / 复现命令）、
`design/2026-09-28-miasaki-brand-wordmark.md` 追加「2026-10-12 改版」节、
`desktop/README.md` 补丁表与历史段、`verify-all.mjs` 该项注释与名称。

**待用户验收**：刷新页面看左上角（client 侧补丁，刷页面即生效、无需重启 host）。

## 2026-10-12 · 用户复验提三件：重启也播片头（跟随设置）+ 修「找不到页面要手动刷新」+ 压缩加载时间

**触发**：用户用过重启后反馈「重启有点小问题，另外加载画面用已有的区别启动的动画」，
澄清后是三件 —— ① **加载时间长**；② **加载结束后报「找不到页面」，要手动刷新**；
③ **重启动画跟随「启动动画」设置**（即重启也播片头）。

**② 是真缺陷，而且是 P10 那次 404 事故的复刻**：`run_restart` 第 ⑥ 步等就绪用的是
`while !port_ready()` —— **只等 TCP 端口**；而 DSH 的 webserver **激活即监听、路由晚注册** ⇒
第 ⑦ 步导航时路由还没上 ⇒ WebView2 直接显示**「找不到此 127.0.0.1 页 / HTTP ERROR 404」**，
用户只能手动刷新。**首次启动路径早在 P10（2026-09-26 404 事故）就把判据改成了应用层**
（`backend_http_ready()`：`GET /` 不再是 404），注释里还留着那次事故的原话 —— **重启路径漏改，
等于把同一个坑又踩了一遍**。真机取证对照（同机同入口）：

| | 修复前 | 修复后 |
|---|---|---|
| `page-load` | **三次**（`#3`/`#4` 都带 `?token=`，撞 fallback 404） | **一次**干净 `http://127.0.0.1:3080/` |
| URL | 残留 `?token=`（404 页没机会消费它） | token 被正常消费、直接进 DSH |

**修复**：⑥ 的判据换成 `backend_http_ready()`（与首次启动同口径）；⑦ 导航后补挂
`schedule_renavigate_when_ready()` 兜底 —— 后端仍可能在**导航之后**才注册路由，那时文档停在 404，
而 `on_page_load` 命中 3080 会把 `PAGE_UP` 置真、运行期看门狗那条「从未就绪 → 重新导航」因此**不再触发**。

**① 加载时间长**：拆成「停机 + 后端启动」两段看，本轮压的是停机段（后端启动 ~4s 是硬成本）：
- `SOFT_GRACE` **1s → 300ms** —— 软杀对控制台进程**必然无效**（`taskkill /T` 不带 `/F` 只发 WM_CLOSE，
  而 `node.exe` 没有消息循环），等久了纯属白等；
- `ShutdownMachine::new(2)` → **`new(1)`** —— 软杀档位由 2 次减到 1 次（第 2 次只是把同一个无效动作
  再做一遍，净代价 ~1s）。**强杀档位仍是 2 次，一个字没动**；保留 1 次软杀是为表意完整
  （与官方 `SIGTERM→SIGKILL` 阶梯同构、给正在写盘的进程一次自我了断的机会、后端将来若变 GUI 进程即自动生效）。

实测：**9.0s → 7.8s → 7.0s**（停机 5s → 4s → 3s；就绪 ~4s 不动 —— 那是 DSH 后端启动时间，不是本壳的账）。

**③ 重启也播片头（跟随「启动」设置）**：删掉 `boot_intro_state` 里的 `RESTARTING` 门控。
原实现刻意在重启期间返 `intro:"off"`，理由是「冷启动放片头是仪式感，重启放片头是罚站」——
**用户否掉了这条判断**：重启的加载画面**就该与冷启动长得一样**（同一套设置驱动），
两个不同的加载画面反而让人分不清当前是什么状态。代价可控：片头**点击可跳过**、「已就绪」即淡出。
**`ui/loading.html` 仍一行未改** —— 门控本来就在壳侧，这次只是取值跟着设置走。

**闸门**：`cargo test` **173 → 174 例**，新增
`restart_waits_for_application_level_readiness_and_keeps_intro` ——**源码契约测试**（照仓库既有口径），
把三条口径钉死：⑥ 必须是 `while !backend_http_ready()`、不得回潮成 `while !port_ready()`；
⑦ 必须挂 `schedule_renavigate_when_ready`；`boot_intro_state` 函数体内不得再出现 `RESTARTING.load`。
**为什么用源码断言**：这类「同一口径、两条路径只改了一条」的缺口，人工 review 抓不住 ——
P10 改了首启、漏了重启，就是活证据。

**实机复验（页面入口，同机）**：

    [+0.4s] loading 页 → ★ 片头层在场
             video.src = http://tauri.localhost/intro/intro-brand.mp4
    [1791798971s] restart: 分级停机 pid 49108
    [1791798974s] 后端 pid 49108 已响应强杀信号
    [1791798978s] restart: 完成（来源 页面，耗时 7.0s）
    [1791798978s] page-load #3 (+19256ms) http://127.0.0.1:3080/

片头由 CDP 探针在 `loading.html` 上实测（`★ 片头层在场`、`video.src = intro-brand.mp4`，
跟随配置 `boot.intro = "brand"`）；探针留档 `_refs/scripts-archive/restart-acceptance-2026-10-12/intro-probe.mjs`。

**同批订正**：上一批写下的设计说明「**重启不重放片头**（`boot_intro_state` 在 `RESTARTING` 期间直接返
`intro:"off"`）」**作废** —— 本条即订正记录。

**仍未验（归用户）**：托盘菜单入口；失败出口的「重试 / 恢复选项」按钮截图；
「关闭应用保留外部客户端后端」与重启的语义差别。

## 2026-10-12 · 实机验收抓到真缺陷：轻量重启必然失败（`taskkill` 把「软杀无效」误判成权限拒绝）

**触发**：用户「你执行」—— 按上一批的待验清单实机走查 **E27**（轻量重启八行）。

**现象（第一次真跑就失败）**：经页面入口下发 `restart-host` 后，日志留下

    restart: 轻量重启开始（来源 页面）—— 停后端后重拉，不重建窗口
    restart: 分级停机 pid 32000
    停机被系统拒绝：无权终止 pid 32000（Access denied）→ 记录未退出 PID 并放弃（Job Object 会在壳退出时兜底回收）
    restart: 失败（来源 页面）：端口 3080 在 15s 内未释放（另有进程占着它）

**取证链（四步，每步可复核）**：

| 步 | 判据 | 结论 |
|---|---|---|
| ① 日志 | `停机被系统拒绝 …（Access denied）` | 表面指向权限 |
| ② 代码 | `stop_backend_tiered` → `taskkill(pid, force)` → `Denied` ⇒ **当场放弃**（注释：「继续走完阶梯也只是白等」） | 在壳看来无可为 |
| ③ 权限实测 | 壳 **Medium** / 后端 **Medium**（`node … --profile miasaki`，父进程 = 壳）；同会话对同一 pid 的 `OpenProcess(PROCESS_TERMINATE)` 与 `taskkill /T /F` **均成功** | **根本不是权限问题** |
| ④ 复现软杀 | `taskkill /PID <后端> /T`（不带 `/F`）⇒ 退出码 **128** +「This process can only be terminated forcefully (with /F option)」，进程仍活着 | 命中判据 ③ ⇒ 误判 Denied ⇒ 放弃 |

**真根因**：`taskkill` 判据 ③ 是「非零退出 **且目标仍存活** ⇒ `Denied`」，而**软杀（不带 `/F`）对控制台进程本就无效**
—— 这一点同一份代码的注释里写得清清楚楚（「软杀阶段对后端实际是『尽力而为、大概率无效』，**真正生效的是强杀**」）。
两条自相矛盾：软杀必然失败 ⇒ 必然判 `Denied` ⇒ **阶梯在第一级就放弃、永远到不了强杀**。

**为什么藏了这么久**：「关闭应用」走同一条停机路径、**同样失败**，但壳退出时 **Job Object 的 `KILL_ON_JOB_CLOSE`**
兜底回收了后端 ⇒ 用户无感（`pet.log` 里那句 Access denied 一直都在，只是没人看）。
**轻量重启没有这个兜底**（壳不退出，Job 不关），于是它成了唯一的暴露面 —— 这也是「实机验收」的价值实证：
单测 172 例全绿拦不住这条，因为判据的真值只在真机上才出现。

**修复**：判据抽成纯函数 `classify_taskkill(success, text_lower, force, alive_after)`，`alive_after` **只对强杀生效**：

    if force && alive_after { TaskkillOutcome::Denied } else { TaskkillOutcome::Ok }

软杀「发出请求即算成功」（这也正是原注释里「①结构上与官方阶梯同构」的本意）。搬进纯函数是为了**可离线单测**
——真跑 `taskkill` 的结果受环境与时刻影响，测不稳定。

**闸门**：`cargo test` **172 → 173 例**，新增 `soft_kill_failure_is_not_a_permission_denial`（7 条断言：软杀失败+存活 ⇒ Ok /
强杀失败+存活 ⇒ Denied / 强杀后已死 ⇒ Ok / 文本命中 `access is denied` ⇒ Denied / 中文「拒绝访问」⇒ Denied /
用法错误 ⇒ Failed / 退出码 0 ⇒ Ok）。既有 `taskkill_reports_ok_denied_or_failure_but_never_silently` 只断言「≠ Failed」，不受影响。

**修复后实机复验（同日、同机、同入口）**：

    restart: 轻量重启开始（来源 页面）
    restart: 分级停机 pid 40616
    spawn-dsh: node 直启后端（绕开 cmd.exe）pid 46120
    restart: 完成（来源 页面，耗时 7.9s）

- **② 窗口不重建**：重启前后主窗 `hwnd=331204 / (192,278,1296x809)`、桌宠 `hwnd=461978 / (2274,936,286x390)`
  **逐字段一致**（采样器每 1s 取一次窗口表）；
- **⑤ 防抖**：页面内连点两次（间隔 600ms）⇒ 日志只有一条 `hash-cmd restart-host` + 一条「轻量重启开始」，
  只重启一次（耗时 8.4s）；
- 后端 pid 三次更换（40616 → 46120 → 50820），每次页面都自行回到 DSH（`doc-boot` + `hash-cmd want-max`），
  其中一次还留下 `http-ready: 后端路由已注册 → 重新导航（首屏曾撞 404）`（新后端起得比导航慢时的重试路径）。

**仍未验（归用户）**：① 三入口中的**托盘**与**桌宠右键**（本次只走页面入口，另两个需真实点击）；
③ 片头不重放（本机 appearance 配置未启用 `boot` 板块 ⇒ 壳侧本就不播，无区分度）；
⑦ 「关闭应用保留外部客户端后端」与重启的语义差别；⑥ 失败出口只取到日志级证据
（`restart: 失败：端口 3080 在 15s 内未释放` + 导航到 `loading.html`），**加载页上的「重试 / 恢复选项」按钮未截图确认**。

**同批副产物（环境边界，非缺陷，已留档）**：从 DSH 会话用 `Start-Process` 启动的壳，可通过
`WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=<n>` 打开 CDP —— 本次验收即经它下发 hash 命令
（与页面内 `petHashCmd` **同一条通道**，不是绕过壳的旁路）；PS 5.1 向原生程序传含双引号的参数会破坏 JS 表达式
（实测 `SyntaxError: Unexpected token '&'`），改为**从文件读表达式**（`cdp-eval.mjs eval-file`）。
探针留档 `_refs/scripts-archive/restart-acceptance-2026-10-12/`。

## 2026-10-12 · 轻量重启「重启 DSH 服务」：停后端重拉、窗口不重建（三入口 + 加载画面）

**触发**：用户「我觉得应该加一个重启功能，你有什么想法和建议」。调研后的结论是——
**缺的不是"重启能力"，是"入口"与"分级"**：能力侧早已齐备（见下），入口却只藏在崩溃恢复
对话框里。三条外部事实坐实了这个缺口不是本壳独有：

| 事实 | 位置 | 含义 |
|---|---|---|
| 插件管理器装完只说「更改将在下次启动生效」 | `packages/client/ui-plugin-manager/src/client/locales.ts:15`（`restartNotice`） | 官方**只有提示、没有按钮** |
| 设置项带 `applies: 'live' \| 'restart'` 语义 | `packages/settings/settings/src/types.ts:45` | 官方明知有些改动要重启 |
| 官方桌面端只在两处重启 | `apps/desktop/src/main.ts:61`（`app.relaunch(); app.quit()`） | 仅 fatal-recovery 与更新安装；CLI **无** restart/reload 命令 |

**改之前就有的资产（本轮零重造）**：`restart_app(disable_plugins)`（完整重启，含单实例锁
交接顺序）、`stop_backend_tiered`（软杀→强杀→重试分级停机）、`start_backend_watchdog`
（后端意外死亡自动重拉 + 页面靠持久 cookie 自行重连）、恢复对话框三选项。

**用户拍板**：粒度 = **轻量重启 Host 优先**；入口 = 托盘 + 页内一键 + 桌宠右键菜单；
附加要求 = **重启要有加载画面**。

**改法**（`src-tauri/src/main.rs` / `pet_native/ffi.rs` / `pet_native/window.rs` /
`themes/src/03-switcher.js`）：

1. **`restart_backend(app, trigger)`** —— 停后端 → 等端口真空 → 自己 `spawn_dsh()` 等就绪 →
   导航回 DSH。**窗口、标题栏、桌宠、托盘一律不动**；跑在独立线程（全程阻塞轮询，放 UI 线程
   会把窗口冻住，那"加载画面"就成了静止画面）。
2. **刻意不复用 `kill_spawned_dsh`** —— 它的 `Retain` 语义在「浏览器等外部客户端还连着 3080」时
   保留后端不杀：那是"关应用"的正确行为，用在重启上就是**「点了没反应且不报错」**，
   属最难查的一类。重启走独立的 `stop_backend_tiered` 路径。
3. **看门狗让路用 `continue` 而非 `return`**（`RESTARTING`）—— 避免与重启流程双份 spawn
   撞端口；重启结束后必须继续守着后端。重启失败也不怕没人管：`RESTARTING` 无论成败都在
   `restart_backend` 里清掉，下一轮看门狗就接管兜底。
4. **必须等端口真空** —— 看门狗的重拉判据是「pid 已死 **且** `port_ready()` 为假」；
   端口还听着时它判成「3080 已被其他实例接管 → 转为采用」，**重启就此静默失效**。
5. **加载画面 = 本地 `loading.html`**（与后端无关，后端全死也显示得出来）：URL 由
   `on_page_load` 首次记录（**刻意不硬编码 `tauri.localhost`** —— dev 与生产模式本地源不同）；
   阶段文案存 `RESTART_STATUS`、页面落地后补发（**导航途中 `set_status` 的 eval 是发给旧文档的，
   随导航一起丢弃** —— 这条不处理，用户就只看到一张没有文案的空画面）。
6. **重启不重放片头** —— `boot_intro_state` 在 `RESTARTING` 期间直接返回 `intro:"off"`。
   门控放壳侧，`ui/loading.html` **一行未改**（沿用"壳说事实、页面照做"的既有分工，
   同 `12-material.js` 口径）。冷启动放片头是仪式感，重启放片头是罚站。
7. **失败必须有出口** —— 超时（端口真空 15s / 就绪 90s）→ 失败文案 + `__setRetry(true)`，
   把加载页现成的「重试」与「恢复选项」放出来。**没有回退的重启功能会把"能用的应用"
   变成"打不开的应用"**，这是本功能最需要守住的一条。
8. **防抖 3s**（三个入口可能被连点；边界值算"可再点"，否则用户以为按钮坏了）+
   **外部后端兜底**（`DSH_PID` 为 None 时经新增的 `parse_backend_listener_pid` 向 netstat 要
   3080 占用者；找不到就如实报告，**绝不假装重启成功**）。
9. **三个入口** —— 托盘「重启 DSH 服务」、桌宠右键菜单同名项、壳主题面板新增一行
   （`data-act="restart-host"` → `petHashCmd` → 既有 hash 命令通道；本地页与远程页由此走
   同一条路，少一处"本地能点、远程点不动"的形态差异）。文案一律点明"服务"二字，
   避免被误当成退出应用。

**闸门**：`cargo test` 新增 **3 例** —— `restart_debounce_accepts_first_and_rejects_immediate_repeat`
（防抖边界：恰好等于窗口长度必须放行）、`parse_backend_listener_pid_only_accepts_listening_rows`
（只认 `LISTENING`；`30801` 端口前缀误伤、ESTABLISHED 客户端行、UDP 行三种反例都钉住）、
`restart_host_command_survives_parsing_and_heartbeat_clear`（重启命令必须活过心跳清理 ——
命令是事件，被心跳吞掉就永久丢失）。前端注入产物经 `node scripts/build-init.mjs` 重建
（13 片、令牌校验通过）。

**回归实跑**：`cargo test` **172 例全绿**（R16 基线 169 + 本轮 3）；
`verify-all desktop` **40/40**、`verify-all repo` **7/7**（md-links 185 文档 / 402 链接全解析，
style 54 条基线无新增）。

**范围声明**：完整重启（`restart_app`）本轮**一行未动** —— 它仍是崩溃恢复对话框的唯一出口。
本轮只新增"轻量"这一档，两档分工写在 `restart_backend` 的文档注释里。

**实机待验（归用户）**：① 三处入口各点一次 —— 都应出现加载画面、几秒后回到 DSH；
② 重启期间**不得**重放启动片头（appearance 开着片头时才有区分度）；
③ 改一个 host 半插件后点重启 → 改动生效且窗口未被重建（会话列表仍在）；
④ 连点两次只应重启一次；⑤ 把插件改坏到 Host 起不来 → 应停在加载页并给出「重试 / 恢复选项」
（**这条最该验**：它就是"重启把应用搞成打不开"的防线）。

## 2026-10-12 · 桌宠拖动三修（R16）：起手过冲 / 丢 UP 卡死 / 抓取热区 —— 用户报「拖不动」

**触发**：用户「桌宠很难拖动是怎么回事」，澄清后为「**拖不动**」。

**诊断**（实机取证 + 真源码数值验证；探针留档 `_refs/scripts-archive/pet-drag-r16-probe-2026-10-12/`）：

| 现象 | 判据 | 量化 |
|---|---|---|
| 一拖就窜 | `flush_drag_target` 的 `self.last_drag_tick.elapsed().min(100)`，而 `last_drag_tick` **只在 flush 内更新**、拖动起手不重置 ⇒ 起手首拍**必然**吃满 100ms | `ω·dt = 14.83 × 0.1 = 1.48 > 1` ⇒ 首拍跳到**目标位移的 2.20 倍**、峰值 2.43 倍，0.53–0.75s 才飘回（真源码 `spring_step` 数值） |
| 抓不住 | 网格扫描读窗口 `WS_EX_TRANSPARENT` 位：whale 主题下 286×390 里可点区仅 **110×180（18%）** | 左右各 ~55px 留白 + 角色上方/底部，一点就穿透到桌面 |
| 拖完不落盘 / 整块挡鼠标 | 实机读到 `EXSTYLE=0x8080088`（**无** `WS_EX_TRANSPARENT`）而光标在窗口外 ⇒ 只可能走了 `update_click_through` 的 `!shown \|\| dragged` 提前返回 ⇒ **`dragged` 卡 true**；`pet.json` 自 10-07 20:10 到 10-12 15:33 **未更新**，而窗口已从启动点 (1200,500) 挪到 (2250,991) | 全 `src-tauri/src` **零 `SetCapture`** ⇒ 隐式捕获丢 UP 后状态机永不复位 |
| 位置记不住 | `pet.json` 存 `x=5269 / work=3200×2000`，当前工作区 2560×1440（本机 3 个虚拟显示适配器 + 混合分辨率） | 每次启动 `pos not visible -> default pos`（旧拓扑遗留，非本批引入） |

**改法（全部落在 `pet_native/`，零 UI、零 schema 变更）**：

1. **首拍不再过冲**（`window.rs` / `config.rs`）：拖动起手显式重置 `last_drag_tick`；
   `flush_drag_target` 把任何 dt 拆成 ≤ `DRAG_SPRING_MAX_SUBSTEP_MS`(8ms) 的子步再逐段积分；
   裸 `100` 提为具名 `DRAG_TICK_MAX_MS`（上限保留，但**不再一次积完**）。
2. **丢 UP 兜底**（`ffi.rs` / `window.rs`）：`WM_LBUTTONDOWN` 即 `SetCapture`；
   `WM_LBUTTONUP` 改成**标签块 + 末尾统一 `ReleaseCapture`**（漏一处 = 桌宠永久持有全系统鼠标）；
   新增 `WM_CAPTURECHANGED` 处理「捕获被外部夺走 ⇒ UP 永不到达」这条路径，就地收尾并落盘。
3. **抓取热区**（`model.rs` / `window.rs`）：新增纯函数 `grab_hit`（`±pad` 邻域内存在
   `alpha ≥ CLICK_THROUGH_ALPHA` 的像素即可点），主窗命中改用它，pad = `CLICK_GRAB_PAD_PX`(16px)
   按 DPI 换算 ⇒ 横向可抓带 110 → 142px；**窗口外恒穿透**、远离角色的角落仍穿透
   （不新增大块隐形挡板）。
4. **散步闸**（`window.rs`）：wander 触发补 `!self.dragged` —— 原先只闸 `docked_edge`，
   拖动跨过 45–120s 的散步时点会与拖动抢 `pos.0`（R14 教训②的同族缺口）。
5. **现场诊断**：拖动起手 / 结束 / 中止各一行 `pet.log`（含窗口与目标坐标、dock）；
   `SetTimer(IDT_DRAG)` 失败、首次 `SetCapture` 未生效各写一次（「拖不动」下次可直接定位）。

**闸门**：`cargo test` 新增 **4 例**，共 **169 例全绿** —— `xform` 的
`single_100ms_step_overshoots_so_it_must_be_substepped`（**反例**：钉住「100ms 单步必然 >2× 目标」，
任何把大 dt 一次积完的写法都会在这里变红）+ `substepped_100ms_never_overshoots_target`（**正例**：拆子步后不过冲）；
`model` 的 `grab_hit_expands_around_solid_pixels_only` + `grab_pad_matches_measured_whale_hit_area`
（用实测可点区做回归：pad 内可点、pad 外与留白深处仍穿透）。

**口径说明**：本仓文档里 desktop `cargo test` 的最新记录是 10-05 的 **155**，落后于实际
（本轮实跑 **169**）—— 沿用「以实跑为准」的既有纪律。

**实机待验（归用户）**：① 慢拖 / 快拖各一次 —— **不得**出现「一按下去先窜出去再飘回来」；
② 抓角色轮廓 ±16px 内按下应能抓住（原先穿透到桌面）；
③ 拖动中把鼠标甩到别的窗口/任务栏上松手 ⇒ 桌宠**就地收尾**（不再卡成挡板、位置正常落盘）；
④ `pet.log` 出现成对的 `drag start` / `drag end`（或 `drag aborted (capture lost)`）即链路完整；
⑤ 装「总是可点」档（`through=always`）时整窗可拖的既有行为不受影响。

## 2026-10-08 · 启动片头第二批素材入库：dreamsea / lagoon / bubbles（4 → 7 段）

**触发**：用户分享上游插件 [lxj5820/dsh-boot-animation](https://github.com/lxj5820/dsh-boot-animation)
（v0.2.0，MIT）称「启动动画可以拿来用」。澄清后意图 = **不装插件、只取素材**，让「设置 → 外观 →
启动」的片头选择丸多三个选项（详见设计文档 §11）。

**决策：只取素材不装插件**（与 §2.3 同纪律）。本机 DSH 正是 `0.2.0-rc.2`（与该插件实测版本吻合），
但它替换的是 3080 侧内核启动页，与壳级 L2 视频层叠加 = 双重片头；且装它要改用户运行环境
（profile junction + `cordis.patch.yml`）。素材路线复用全部既有机制：白名单 / 枚举 / `IDS` /
部署清单 / 提取闸门，零新代码路径。

**素材实测**（box walk + SHA256，内容经多模态逐段辨认）：深海环境蓝发女仆装动漫少女 + 气泡与
水面光束，梦幻唯美、无文字水印，1280×720 H.264+AAC、moov 均已前置：

| 上游 | id / label | 大小 (B) | 时长 | SHA256 前 16 位 |
|---|---|---|---|---|
| `1.mp4` | `dreamsea` / 深海绮梦 | 8,391,471 | 8.06s | `970afeb9b8a981de` |
| `2.mp4` | `lagoon` / 碧海清凉 | 11,065,265 | 15.10s | `95794b99c3ae4c36` |
| `3.mp4` | `bubbles` / 泡沫光束 | 5,195,581 | 12.42s | `585143d714778d48` |

**授权**：上游 LICENSE 原文明示三段为作者自制动画、按同仓 MIT 分发 ⇒ 可再分发；
`ui/intro/THIRD-PARTY-NOTICE.md` 重写为**两批两许可**（前四段 BSD-3 + 后三段 MIT）结构。
**SHA 口径与第一批不同**：上游无官方 `clips.meta.js`，台账值 = 发布包字节实测。

**接线（七处同改）**：`extract-intro-clips.mjs` 台账 +3 且 `readClip` 支持 **per-clip 上游**
（repo/tag/dir，第一批常量回落为默认值）；`boot_intro.rs` `INTRO_IDS` `[&str;4] → [&str;7]`；
`ui/loading.html` `IDS` +3；`deploy-local.ps1` `$introClips` +3（含「7 段」两处计数文案）；
appearance `lib/config.js` `INTRO_CLIPS` 与 `client.js` `INTRO_OPTIONS` 同步；`ui/intro/` 产物 +3。

**闸门**：① `intro-clips --check` **7/7 绿**；② `boot_intro.rs` 新增
`intro_ids_pin_cross_line_contract`（`INTRO_IDS.len()==7` + 三段在位——加段不同改即红）；
③ `loading-visual.test.js` **15 → 16 例**（新段 id 直译 `intro/intro-<id>.mp4` 路径）；
④ appearance `client.test.js` 值域断言同步为八项（off + 七段），本线单测仍 **153/153**。

**代价**：`ui/` 资产 **+23.5 MB**（第一批 +9.1 MB）⇒ exe 嵌入后再涨约 24 MB；**不重编码**
（本机无 H.264 编码器，且「字节级与上游一致」正是闸门判据）。`lagoon` 段 15.10s 是全部七段里
最长的——就绪慢时等得最久，但「就绪即切 / 点击跳过」既有行为不受影响。

**实机待验（归用户）**：新三段在桌面壳加载页实播（WebView2 muted autoplay）；面板依次选七段
各播一次；`deploy-local.ps1` 10/10（需先 `cargo build --release` 重编壳）。

## 2026-10-07 · 桌宠设置页分组标题提档（与外观页同一份规格：14px/22/500 → 16px/24/500）

**触发**：用户「我加的设置页，分栏设置标题与内容字体大小粗细都一样，改一下，适当区分标题」
—— 点名的是**分组标题**（「显示与位置 / 外观与行为 / 状态呈现 / 主题联动」这种小节标题）。

**问题**：`.mia-groupTitle` 与行标题 `.mia-title` **同为 14px**，字重只差一档（500 vs 400）
⇒ 分组边界看不出来（该面板 4 个分组、共 20+ 行，只能靠 24px 组间距辨认）。

**改法**：分组标题取官方 `ui-settings-models` `.title` 的 **16px/24/500**
（`vendor/deepseek-harness/packages/client/ui-settings-models/src/client/ModelsSection.module.css:14`）。
行标题 / 说明 / 控件 / 行距 / 组间距**一字未动**，字重也不动（500 是 16px 档的官方取值）。

**两线同规格**：`dsh-miasaki-appearance/client.js` 与 `plugins/dsh-pet-panel/lib/client.js`
各带一份 `PANEL_CSS`（九线零耦合、允许复制），**类名与取值刻意保持一致** ——
改一处必须同改另一处，否则两页会漂成两种观感。

**闸门**：`plugins/dsh-pet-panel/test/panel-settings.test.js` 的「风格契约：行式排版走 .mia-* 类」
新增两条 —— ① 逐字断言 `16px/24/500`；② 解析 `font-size` / `font-weight` 断言分组标题
**必须大于**行标题。**A/B 对照**：外观线同款断言已实测（退回旧值当场转红）。

**口径**：`panel-settings.test.js` 仍 **29 例**（新增断言并入既有用例，不新增 `test()`）。

## 2026-10-07 · 右下角主题悬浮球退役：切换能力并入右上角窗控头像按钮

**触发**：用户「右下角的主题悬浮球有点碍事，把他的功能集成到右上角窗控小头像那里，做成一个按钮」。

**性质**：不是「删一个 div」，而是**搬一个功能 + 退役一条跨线几何协议 + 迁移一个诊断位**。
右下角那颗 46px 圆是内容区「发送 / 确认 / 连接」键密集区上的常驻浮层，历史事故三连都源于它
（ssh 贴边抽屉的连接键被压 2026-09-26 → 弹层改居中悬浮窗 → 专门写一条「与球重叠为 0」的判据）。

| 面 | 前 | 后 |
|---|---|---|
| 入口 | `#miasaki-switcher`：**右下角** 46px 悬浮圆 + `::after` 6px 呼吸光圈（`ms-ping`），hover 展开，z-index 99990 | **右上角窗控组里的主题头像按钮** `.tb-theme`（`.tb-btn` 家族：26×26 热区 + 16px 徽章图标），**点击**展开 |
| 面板 | `.ms-panel` 挂在球内，`right:0; bottom:62px` **向上**展开 | `#miasaki-theme-menu` 挂 `.tb-group` 内（绝对定位子元素），`top:calc(100% + 8px); right:0` **向下**展开 |
| 功能 | 三主题切换 / pure 明暗三档 / 提示文案 / 400ms 扫光 / localStorage / 桌宠人格联动 / appearance 让位双入口 | **逐字搬运**（分流逻辑一行未改） |
| 关闭 | 鼠标移出 300ms 宽限 | 点面板外 / `Esc` / 选中后自动关，**并与**鼠标移出 300ms 宽限 |
| 键盘 | 无（裸 `div`） | 按钮 `Enter`/`Space`/`ArrowDown`；面板项 `tabindex=0` + `Enter`；`role=menu` / `menuitemradio` / `aria-expanded` 同步 |
| 形状 | `.tb-brand` 16px 静态徽章（`margin:0 4px`，只有 title 提示） | 升格为按钮 ⇒ **组宽 108 → 110px**（装 sidebar 终端键 136 → 138） |

**四个设计决策**：
1. **面板是 `.tb-group` 的绝对定位子元素**（不是按钮的子元素）—— 脱离 flex 流 ⇒ 不吃组宽，
   `--ms-titlebar-reserve` 的 `ResizeObserver` 与契约 `chrome.bounds()` **零改动**自动正确；
   若挂在按钮内部，面板右缘会被三键推开 86px、观感"悬空"。
2. **点击展开而非 hover** —— 头像在窗口顶部，鼠标去点最小化/关闭必经此处；hover 会频繁弹出
   176×210 面板压住官方会话头右端（官方控件让位带只有 `reserve` 130/158px）。hover 语义改留给
   「鼠标移出面板 300ms 宽限关闭」。
3. **容器 id 改 `#miasaki-theme-menu`** —— 语义正确，且让存量消费者（ssh 的 `measureShellFab()`）
   **自然失效**（查不到 → `null` → 安全线归零，`computeFabSafeRight` 本就处理 null），
   使"删球"与"跨线清理"可解耦。
4. **`updateTitlebar()` 收窄为只兜底最大化键** —— 主题按钮的 `src`/`title`/`aria-expanded`
   单一写者收口到 `03-switcher.js` 的 `syncThemeButton()`（原 `.tb-brand` 的写点在 06；
   升级成按钮后两处各写一遍就是漂移源）。

**连带改动（必改，非可选）**：
- `05-sensors.js` 4 处排除集 `closest('#miasaki-switcher')` → `closest('#miasaki-titlebar')`。
  **不改会误判**：面板里的 `.ms-name`/`.ms-sub`/`明暗`/`☀` 都是 `span`，会被 `scanEffort()`
  当成页面的强度标签扫到（桌宠强度错乱）。
- `02-core.js` diag 4 位（第 4/7/9/10 位 `sw`/`swTop`/`eSw`/`swCss`）改量 `.tb-theme`：
  **位数与顺序不变**，保住「壳的主题入口是否在位 / 可点」这个远程排障信号（Rust 侧只整串比对
  并落 `hash-diag` 日志、不解析语义，已核 `main.rs`）。同批把注入样式元素 id
  `miasaki-switcher-css` → `miasaki-theme-css`（全仓唯一引用点就在这里）。
- `08-ready.js`：删 `buildSwitcher()` 调用（面板随 `buildTitlebar()` 挂载）、1s 巡检改判
  `#miasaki-theme-menu`、`refreshSwitcher()` → `refreshThemeMenu()`。
- `verify-themes.mjs`：三处 `.ms-opt` 点击改为「先点头像开面板、再点项」的真实路径（`pickTheme()`），
  存在性判据换新容器，**新增 6 项**主题入口用例（按钮在组内 / `role`+`tabindex`+`aria` /
  面板默认收起 / **球与 `.ms-btn` 一个都不剩** / 点击展开 / `Esc` 收起）。

**回归（本机实跑）**：`verify-all desktop` **40/40 全 PASS**（含 `cargo test` 164 例、注入脚本语法
闸门、gen-init 三道自校验、patch verify ×6）；`themes/test/*.test.js` **9 文件 90 例全绿**
（`contract.test.js` 20/20 —— 算术闸门正则未失配，`--ms-titlebar-reserve` 自动跟随未受影响）；
`build-init` 三道自校验通过（13 片）。

**实机待验**（需 MSVC 重编壳 + `deploy-local.ps1` + 重启；判据见
[`../../dsh-miasaki-shared-docs/cross/smoke-test-matrix.md`](../../dsh-miasaki-shared-docs/cross/smoke-test-matrix.md)
§3.1 同名行「E24 主题入口改版」）：右上角头像可点 → 面板向下展开
且**不覆盖**三键 → 三主题逐一切换（含桌宠联动与 appearance 让位双入口）→ pure 明暗三档 →
点外部 /`Esc` 关闭 → **右下角无球** → 画布与 SSH 视图内面板仍可开（`IS_TOP` 守卫）→
sidebar 终端键仍在组首位。

## 2026-10-05（续五）· 混合 DPI 修复补记：真仓编译暴露 7 个错误 —— 「harness 绿」在这类改动上是无效证据

**这条既是补记，也是一次假绿复盘。** 同日稍早把混合 DPI 修复写进 `model.rs` / `window.rs` /
`ffi.rs` 后，只在 `_refs/rust-harness/`（**`model.rs` 的摘取副本**）上跑出 **51 passed**，
并如实登记了「`window.rs` / `ffi.rs` 从未被编译过」。本轮回到真仓跑
`cargo test --bin miasaki`，**7 个错误一次暴露**：

| 位置 | 错误 | 性质 |
|---|---|---|
| `window.rs:385` | E0308：`peek_advance` 的 `margin: i32` 收到 `f32` | 新写的多余 `as f32` |
| `window.rs:1528` | E0425 ×2：`ww` / `wh` 未定义（`MoveWindow`） | 改 `apply_dock` 时丢了尺寸来源 |
| `window.rs:2158` | E0425 ×2：`pw` 未定义（应为 `bw`） | 笔误 |
| `persist.rs:249 / :275` | E0061 ×2：`dock_push_out` 缺第 5 参 `margin` | **调用方漏改 —— `persist.rs` 从未进过改动清单** |

**根因（入纪律）**：harness 只摘 `model.rs` 的**纯函数段**，不含 `window.rs` 的 Win32 接线、
不含 `persist.rs` 调用方 ⇒ 纯函数层全绿，而**签名变更后的调用点不匹配，它一个都照不到**。
「摘取副本绿」在跨文件签名变更的场景下不是弱证据，是**无效证据** —— 与「能全绿也可能是假绿」
同族：摘出来的那一段没有调用方，等于没验证接线。

**修法**：

- `window.rs:385` 去掉 `as f32`（`dock_margin()` 本就是 `i32`，与 `peek_advance` 同型）。
- `window.rs:1528` 补 `let (ww, wh) = self.win_size();` —— 复用**唯一尺寸换算入口**
  （`MoveWindow` / DIB / `Size` 三处必须同源，混用会触发 ULW 静默拉伸）。
- `window.rs:2158` `pw` → `bw`（建窗时 `scaled_window_size(WIN_W, WIN_H, boot_dpi)` 的产物，
  与 `create_present_surface` 的语义一致）。
- `persist.rs` 两处补 **`DOCK_MARGIN_PX`（基准口径）**，理由写进代码注释：那里的 `role` 是
  `character_local_rect()`（基准 96 DPI 口径），而 `dock_push_out` / `peek_advance` 的注释
  都要求 **margin 必须与 role 同源**（混轴会让吸附留白错一倍）；恢复期拿不到 hwnd
  （`GetDpiForWindow` 需要它），**物理口径的校准交给建窗后的 `apply_dock()`**
  （它取 `role_local_phys()` + `dock_margin()`）。
- 顺带清掉 2 个 warning：`ffi.rs` 的 `extern` 块上误用 `///`（rustdoc 不为 extern 块生成文档，
  已改 `//` 并注明原因）、`window.rs` 索引表达式多余括号。

**验收**：`cargo test --bin miasaki` **164 passed / 0 failed**（口径 155 → **164**，新增 9 条 =
DPI 判据层；`verify-all desktop` 由 39/40 回到 **40/40**）。
**实机项仍归用户**：单屏 200% 目检、125%/150% 副屏混合、跨屏拖动、M4.1 验收⑤「混合 DPI 下吸附不偏移」。

## 2026-10-05（续四）· T6 跨线契约闸门落地：fleet 脉冲字段对账 + 计数缺键从「按 0 容忍」翻转为「拒绝整份」

**要防的事**（desktop-adaptation-plan-2026-09-27 §3.1 的原始案例，当日定了 T6 但一直未做）：
把 fleet 侧 `publish-pulse.mjs` 的 `running` 改名成 `active`，两侧回归**全绿**，
桌面端 `unwrap_or(0)` 静默按 0 ⇒ 桌宠 fleet 指示「该亮不亮」，没有任何红灯 —— 跨线字段漂移没有自动断言。

**落地三件**：

1. **`scripts/check-pulse-contract.mjs`（仓库级闸门，repo 段 6 → 7 项）**：判据 =
   消费集 ⊆ 生产集 + 协议字段 `v`/`ts` 两侧同现 + 协议版本一致。**生产集由闸门现跑入库的
   `publish-pulse.mjs` 解析其 stdout** —— 刻意不复用已 publish 的 `state/fleet-pulse.json`，
   那是未跟踪产物，依赖它就犯了 intro-clips（续三）同族的「闸门依赖本地事实 ⇒ 本机假绿 / CI 恒红」；
   发布器所有读取都带降级，干净 checkout 必然可跑。**消费集**锚定 `fn parse_pulse_flag`
   函数体抽取（不写死行号），两类字面量：`.get("…")` 顶层字段 + 计数闭包绑定形态
   `let N = |k: &str| f.get(k)` 后的 `N("…")` 调用 —— **任何一类抽不到即 exit 1**
   （抽取正则失效后的假绿比红更危险），消费集不足 7 项同样 exit 1。
   内置自证：比较逻辑每次运行先跑五组正反例（漂移 / 缺协议字段 / 版本漂移 / 多消费）。
2. **`main.rs` `parse_pulse_flag` 计数缺键 → 拒绝整份**：发布器是唯一契约写者且恒写全部五个
   计数字段，缺键只可能是生产漂移；拒绝后走 watchdog 既有 None 分支留日志（`[pulse]
   fleet-pulse.json 存在但不可用 → fleet 指示关闭`）。闭包 `n` → `count` 并去掉 `unwrap_or(0)`。
3. **一处口径翻转（如实登记）**：`malformed_pulse_degrades_to_none` 末尾原断言
   「计数字段缺失按 0 处理，不因单字段缺失丢掉整份 pulse」—— 那是 T7 纯函数化时对**旧现状**的固化，
   与 T6 设计稿「缺键即拒绝整份」是同一契约点的相反决定。按 T6 实施：缺键断言翻转为 `None`，
   并新增 `fleet:{}`（五计数全缺）同判 `None` 的用例，注释写明翻转理由。

**验收**：① 故障注入 —— 生产端 `running`→`active`，闸门 `exit 1` 并点名 `fleet.running`，还原即绿；
② `cargo test` **155/155**（MSVC 环境；新增的是既有测试函数内的断言，用例数不变）；
③ `verify-all repo` **7/7**。**实现与原设计稿的三处差异**（均按现场代码）已写进闸门头注释：
抽取正则按现形态、锚点用函数名而非行号、生产集现跑而非复用文件。

## 2026-10-05（续三）· 修掉新闸门自己犯的「本机假绿、CI 恒红」：intro-clips 的判据依赖了未入库的源副本

**触发**：本批五项提交推送后，CI（run `37273958300`）**唯一红** = `[desktop] intro-clips → exit 1`，
而本机全量 `verify-all` 是 **180 项十类全 PASS** —— 又一次「本机全绿 ≠ CI 绿」，
**且这次犯错的是刚加进闸门的那段判据本身**。

**根因**（`scripts/extract-intro-clips.mjs` 的控制流）：`--check` 的设计意图是「只校验已入库产物」
（脚本头注释与 check 分支都这么写），但循环里**先无条件调 `readClip()` 去取「源」** ——
源优先 `_refs/boot-intro-clips/`，而 `_refs/` 是**不入库**的本地归档区 ⇒ 源缺席时 `verify()` 判
「源文件缺失」，并在**到达 check 分支之前**就 `continue` 了。于是：

| 环境 | `_refs/` 取证副本 | 结果 |
|---|---|---|
| 本机 | 在（探针留档） | **假绿** —— 判据根本没被执行到 |
| CI（干净 checkout） | 不在，也不带 `--fetch` | **恒红** —— `✗ 源文件缺失` ×4 |

判据一旦依赖未入库的本地状态，这个闸门就**只在作者机器上成立**：绿也不可信、红也不可信。
与「迁移漏登记」（2026-09-29）同族 —— 差别只在那次是「没去扫」，这次是「扫了个不存在的前提」。

**修法**：把 `check` 与 `extract` 的**前置拆开** —— `check` 分支提到 `readClip()` **之前**，
判据只有「入库产物 vs 内嵌台账（字节数 + SHA256 前 16 位）」，不读源、不写盘；
源（本地副本 / `--fetch` 上游下载）只在 `extract`（写盘）模式是前置。脚本头注释同步写明这条边界。
**判据强度不降**：缺产物、字节数不符、SHA 不符仍然逐段显式失败（无静默跳过）。

**验证（四路，含负向）**：① 本机 `--check` **4/4 绿**；② **负向** —— 把 `intro-brand.mp4` 改
一个字节 ⇒ 闸门**红**并报出精确差异（`SHA256[0..16] bee4eca9f6ca5f4c ≠ 台账 b22de4810e195b50`）
⇒ 证明它不是空跑、有区分力；③ 恢复后复绿且 `git status` 干净（产物字节未变）；
④ `git clone --local` **干净树**（没有 `_refs/`）复现 CI 场景 ⇒ 绿 —— 这才是 CI 上会走的路径。

**教训入册（可复用的自查问句）**：给闸门写判据前先问一句「**它依赖的东西入库了吗**」——
闸门只能依赖**入库事实**（入库产物 / 内嵌台账 / 代码本身），不得依赖本地缓存、探针留档、
未跟踪目录或本机环境变量。**附带结论**：本仓既有「沙箱假红」一族（EPERM / EBUSY / os error 5）
是环境拦住闸门，这次是**环境喂饱了闸门** —— 同一枚硬币的两面，判据必须对两者都免疫。

## 2026-10-05（续二）· M4.1 边缘停靠探头落地：peek 状态机 + `IDT_PEEK` + 启动按 dock 边吸附复位

v3 roadmap §M4.1 / benchmark R14 的「边缘探头」收官（吸附前半 —— ≤18px 判边、`dock_push_out`、
`pet.json` 落 `dock` 字段 —— 上一轮已铺）。**零绘制改动**成立：分层窗移出屏外的部分自然不绘制，
peek 动画只改 `self.pos`，由 `present()` 的 ULW 按新位置落窗。口径照 R14 采纳参考实现：
静置 5s 进入 / 常驻露出 0.55 / 点击拉直 0.82 / 进入·拉直·退回 = 300·250·300ms，
状态机六态逐字对齐（`OFF/ENTERING/PEEKING/STRAIGHTENING/STRAIGHTENED/RETURNING`），
露出分母复用 `character_local_rect()` 口径。

- **纯逻辑层（`model.rs`）**：`PeekPhase` + `PeekState{phase, slide, from, elapsed}` +
  `peek_advance`（smoothstep、真实 dt ⇒ 隐藏/挂起不吃进度）/ 三个 kick / `peek_reset` /
  `peek_slide_target`（含 +`DOCK_MARGIN_PX` 预留项推导）/ `peek_window_pos`（四边方向）。
  **8 例单测**（定义式 / 四边方向 / 三段时长与落点 / 中途打断连续性 / 单调有界 / 相位守卫 /
  与 R3 可见性判据不打架）。
- **窗口层（`window.rs`）**：compose 节拍推进 + **气泡在场即同帧弹回吸附位**（气泡随窗口平移，
  探头会把它裁出屏外 —— 审批按钮不可点 = 功能回归）；`IDT_PEEK`（250ms）做边界检测
  （静置到期 / 光标压上，感应区口径与 R2 穿透判定同源）；**缩边态点击 = 拉直**（不吃「撸一下」）；
  R14 教训②照抄 —— wander 触发加 `docked_edge` 闸、拖动开始即脱停靠 + 探头归零；
  隐藏 / 位置重置回吸附位（悬浮球定位不被 peek 外移量带偏）。
- **持久化（`persist.rs`）**：`initial_pet_state` 返回落盘的 `dock` 边并**按边推回吸附位**——
  peek 是瞬态不跨重启，启动恒全可见（气泡 / 菜单可用），静置 5s 后自然再探头；
  绝不触发「位置不可见 → 回默认」回归。
- **回归**：真仓 `cargo test`（MSVC link 环境）**155 passed / 0 failed** —— 相对 HEAD 净增 31 条
  （model 21 / xform 6 / settings 2 / persist 2，其中本条 peek 8 条）；
  上会话「19 条待确认」口径已含其中并全部复绿。实机走查判据入验收矩阵 §3.2.3 + 台账 E18，
  归用户侧（吸附 / 缩边 / 拉直 / 退回 / 重启 / 气泡共存 / 副屏 DPI）。

### 清单收口（历史「仍未处置」留档现在只剩三项）

2026-10-04 条目与三条 10-05 批次条目末尾各留了一份「仍未处置」清单，**按原样留档不改**，
但读者不该再照它排期 —— 其中 **多轮任务重复庆祝 / ambient 池去重**已由（第一批）清账，
**L1 M4 拖动尾随 / M4.1 边缘停靠**已由（第三批）（第四批）与本条清账。
**当前真正剩下的三项**（均为「待出图能力」或「待拍板」，不是漏做）：
inverse 三态仍各 1 帧；whale r7–r10 四行未接（+1.33 MB，v5 §6 待拍板第 2 条）；
whale `states.idle` / `states.work` 死素材去留（同第 1 条）。
另：既有环境噪声（`cargo` 增量编译锁文件 `os error 5`）不属欠账。

## 2026-10-05（续）· 启动片头 3.0 完整构建清账：4 处 E0133 + 测试样本修复 + 部署 10/10 + P9 闪窗取证 PASS

启动片头（[`2026-10-04-boot-intro-video.md`](2026-10-04-boot-intro-video.md)）上轮因沙箱拦截
从未过完整编译，本轮在普通终端实跑清账（证据细节见该文档 §10.8）：

- **4 个 E0133**：v5 M4 弹簧拖拽三个新函数（`flush_drag_target` / `end_drag` / `apply_dock`）
  脱离 unsafe 上下文直调 FFI（`MoveWindow` ×3 / `KillTimer` ×1），按 `show_menu` 先例局部
  `unsafe {}` 包裹（`window.rs`）；另修 `model.rs` 的 `thread_local!` 上的 unused doc comment。
- **`cargo test --release` 147/147 全绿**（口径 109 → 147）：抓出并修复 1 个**测试自身写坏**
  ——`zero_motion_survives_round_trip` ②③ 段拿「缺字段对照样本」（motion=1.0）冒充
  「显式 0 样本」过 normalize，断言恒红；normalize 实现无缺陷。与设计文档 §10.6 同族：
  「测试写坏 + 从未真跑过」双重叠加。
- **构建 + 部署全链**：release 构建 23.64s，exe **+9.0 MB**（36.6 → 45.7 MB，片头素材嵌入
  体积实锤）；signtool 签名 Valid；`ui/` → `dist/ui/` 镜像（补 §10.5 部署闸门的源头）；
  `deploy-local.ps1` **10/10 PASS**（片头素材部署前后双验）。
- **P9 闪窗验收 PASS（三重证据）**：冷启动子树正查只有 `msedgewebview2.exe` + `node.exe`
  （`pet.log` 同证 node 直启）；空跑对照证明宽口径监控的 12 命中为环境噪声；5 次冷启动
  应用健康（`phase:"up"`）。探针留档 `_refs/tmp-build-bootintro/`（不入库）。
- **片头不播 = 预期**：本机 appearance config 停在 v6（无 `boot` 板块）⇒ 壳侧判定不播；
  待 appearance 新版跑一次迁移 + 面板选段后重启生效。三主题目检与设置链路仍归用户侧。

## 2026-10-04 · 桌宠线三项修正：error 态永久挂起（真 bug）/ 动效可完全关闭 / 补「已提交未起跑」空窗

**触发**：上游 `PC2005-cloud/dsh-pet` 增量对标（HEAD `fc843cc`，`dsh-pet@0.3.5`）——
发现其「事件驱动 vs 我方快照驱动」的架构差异暴露了我方一处**独有且抄不来的真实 bug**。
完整对标见 [`pet-reference-benchmark.md`](pet-reference-benchmark.md) §8。

### 一、P0 · `error` 态会永久挂起（本批唯一的 bug 修复）

**取证**（官方实现，实测 `vendor/_probe-0172/…/dsh-api-session-controller/lib/client.js`）：

| 行号 | 动作 |
|---|---|
| `:2001` | `handleAgentError(message)` → `this.lastAgentError = message` |
| `:1697` | `prompt()` 开头才清 `null` |
| `:1586` | `reset()` 才清 |

⇒ **写入后无任何自动清除路径**（官方类型 `snapshot.d.ts:75` 亦无时间戳 / 已消费标记）。

**我方旧实现因此是错的**：`client.js:603-608` 的 `else if (agg.agentError) state = "error"`
只看「字段非空」，且 `error` 排在 `running` **之前**。而 `readRunningAggregate` 是**跨会话聚合**（R0 口径）
⇒ 任何一次偶发 agent 错误会让桌宠一直停在「出错了」，直到用户恰好在**那个会话**里再发一条消息；
历史里任一会话挂账即全局生效。

**为什么上游没这个问题**：它走**事件驱动**（`agent/error` 只写一次性通知帧，档位由 `turn/end`
的 `reason.kind` 结算，回合结束即归位）⇒ **天然无粘滞，抄不来**。

**处置**：`makeFreshError()` 工厂 + 指纹化老化窗口 `ERROR_STALE_MS = 30000`（20 个心跳）。
三条纪律：① 只在**同一错误指纹**上老化，换错误立即重新计时；
② **重复观测不得顺延计时**（每 1.5s 刷一次就永不复位 —— 该逻辑最容易写坏处）；
③ 官方清空时状态一并复位。
独立成工厂函数而非内联在 tick 里有两个理由：状态不该每次心跳重建；它是**可被行为测试直接求值**的纯逻辑。

### 二、E2 · 动效强度可完全关闭（下限 0.5 → 0.0）

`settings.rs` 的 `MOTION_MIN` 此前是 `0.5` ⇒ 用户拉到最低仍有半强度摇摆与呼吸，
「减少动效」在数值上**无法真正落地**。已放行到 `0.0`，并同步了**第二处下限**（面板 stepper 的 `min`）
—— Rust 改了面板没改是这类改动的典型漏半边，本批用测试钉住两处必须同步。
对照上游的 `prefers-reduced-motion`（`pet.ts:1079` 直接 return 跳过 Q 弹、`:102` 用 CSS 关过渡）。

**0.0 的语义边界**：`motion` 只乘在 `breath_offset` / `sway_angle` / `squash_scales` 三个形变函数上
（`window.rs` 四路调用点）⇒ 置 0 = 关掉**形变**，**帧动画本身照常播放**。
这是有意为之：关的是「动效」不是「动画」，与上游「关 Q 弹但留待机呼吸」同构。
另注：`sway_layout_margin` 按 `MOTION_MAX`（1.6）而非本下限算余量，故本变更不影响底部留白。

### 三、E3 · 补「已提交但 turn 未到」的空窗

`readRunningAggregate` 新增 `starting`：读官方 `SessionSnapshot.awaitingFirstTurn`
（`snapshot.d.ts:80`「The first accepted prompt has not reached a durable `turn/start` event」），
并入 `thinking` 判定。旧实现这段一律报 idle，用户体感是「我发了消息，桌宠却没反应」。
**注意**：`list` 的 row 只有 `running`，该字段必须经 `ctx.sessions.get(id).getSnapshot()` 读
（与 `lastAgentError` 同一条探测路径）。

### 验证

- **`cargo test --bin miasaki` 无法在本会话内执行** —— 记忆 §3.1 记录的沙箱边界
  （cargo 派生的 `build-script-build` 读 `tauri.conf.json` 报 `os error 5` / `FormatMessageW() 15100`），
  且 `serde` 自己的 build script 同样被拦。**需用户在普通终端跑一次确认。**
- 替代验证：摘出 `config.rs` / `xform.rs` / `settings.rs`（三者均无 tauri 依赖）搭最小 harness，
  `rustc --test` 直编绕开 build script ⇒ **15 passed / 0 failed**。
  harness 与生成脚本在 `_refs/rust-harness/`（已 ignore、不入库）。
- **负向验证（本批的关键动作，四项全部精确捕获后还原）**：
  ① `MOTION_MIN` 改回 `0.5` ⇒ 新测试 FAILED；
  ② `normalize` 改成 truthy 陷阱（`if motion == 0.0 { motion = 1.0 }`）⇒ FAILED；
  ③ E1 老化改成「每次观测重置计时」⇒ 3 条转红；
  ④ 面板 stepper `min` 改回 `0.5`、以及摘掉 E3 的 `|| agg.starting` ⇒ 各 1 条转红。
  **其中 ① 首次跑是全绿的** —— 初版 `zero_motion_yields_neutral_transforms` 直接把 `0.0` 喂给形变函数、
  压根没经过 `normalize()`，测的是 xform 的性质而非 E2 的主张。已改为
  `zero_motion_survives_normalize_and_yields_neutral_transforms`（过 normalize 后再喂形变）才真正钉住。
  **教训：能跑通、能全绿、能编译的测试仍可能是假绿；反向验证是唯一能证伪的手段。**
- `plugins/dsh-pet-panel/test/panel-settings.test.js`：**21 passed / 0 failed**（原 14 + 新增 7）。
- `node scripts/verify-all.mjs` 全量：sidebar 13 / canvas 14 / fleet 21 / **desktop 38/39** /
  ssh 31 / dual-model 15 / appearance 18 / usage 7 / free-model 15 / repo 4/6。
  三处失败全为环境边界、非本批引入：`cargo test`（见上）、`repo/md-links`（`spawnSync git EBUSY`）、
  `repo/style`（`check-style.mjs` 走 `walkFiles()` 全工作区 fallback 把 ignored 的 `agents/*`、
  `gen/` 也扫了 → 25 条假阳性；**已逐个核实本批改动的 5 个文件 BOM/CRLF/末行换行/脱敏四项全合规**）。

### 仍未处置（留档，见 benchmark §8.7）

- **多轮任务重复庆祝**（真缺口，需 `update_goal` 工具事件做回合边界）；
- ambient 池去重（`model.rs:180` 是 `rand % 3`，连续同动作概率 1/3）；
- inverse 三态仍各 1 帧；whale r7–r10 四行未接；L1 M4 拖动尾随；M4.1 边缘停靠。

## 2026-10-05（第四批）· M4.1 边缘停靠（第一阶段：只吸附，不缩边）

**触发**：用户「继续推进」。用户拍板两处决策：**① 缩边口径 = 只吸附不缩边**（缩边/探出留后续）；
**② 停靠状态用现 `pet.json` 加 `dock` 字段，不升 v3**。

### ★ 本轮最大的收获：v5-roadmap 的一条判断是错的（省掉一轮高风险实现）

`pet-v5-motion-plan.md` §3.4 写：

> 「需要新增『按边缘裁剪的 blit』（现有 `blit_center_bottom` 不做裁剪）」

**这条判断有误**。实测：`blit_center_bottom` 一直在做**窗口边界**裁剪
（`window.rs:651/655`：`dy < 0 || dy >= WIN_H` / `dx < 0 || dx >= WIN_W` 就 `continue`），
而窗口是**分层窗**（`WS_EX_LAYERED`，`window.rs:1657`）⇒ **把窗口移到屏外，超出部分自然不绘制**。

**缩边 / 吸附因此零绘制改动。** 若照 roadmap 估计去写裁剪 blit，会白花一轮，
且引入一个高风险点：裁剪逻辑一旦与 `xform` 的逆变换采样不一致，就会出现
「看得见的像素点不到、看不见的地方反而点到」——正是 `pet-reference-benchmark.md` §2.3
警告的那类缺陷。已在 `window.rs::apply_dock` 的注释里记录这条订正。

### 判据：角色可见区域，不是窗口原点

`DOCK_MARGIN_PX = 18` —— 恰好等于角色帧在窗口内的**单侧留白**
（实测渲染宽 249 / 窗口宽 286 ⇒ 每侧约 18.5px）。
若按「窗口原点距边缘 ≤ 18px」判，那 18px 留白会被算进距离，**角色本体永远贴不到边**。
故判定与推出都用 `character_local_rect()`（已排除气泡带与左右留白，见 `persist.rs:118`）。

### 落盘：`pet.json` 加 `dock` 字段，**不升 v3**

停靠状态**完全可由落盘位置反推**（角色区域贴着哪条边就是哪条），落盘它只是为了
「重启后不必重新判定」与「将来做缩边时有地方存 peek 状态」，**不引入新语义** ⇒ 不必升版本
（升 v3 要写 v1/v2→v3 迁移，旧文件兼容一破就出问题）。
字段带 `#[serde(default)]` ⇒ **M4.1 之前的 `pet.json` 缺该字段时回 `None`，不报错**
（已写成闸门 `v2_json_without_dock_parses_as_none`——升级后老用户位置重置是最容易被忽略的回归）。

序列化形态是**字符串**（`"left"` / `"right"` / …）而非枚举序号：可读、可手改、不受枚举序号变动影响。

### 接线

- `model.rs` 新增 `DockEdge`（派生 serde）+ `DOCK_MARGIN_PX` + `pick_dock_edge()` + `dock_push_out()`
  —— **纯逻辑**（`Rect` 是 `#[repr(C)]` 四整数、无 Win32 符号，可 `rustc --test` 直编）；
- `window.rs` 新增 `apply_dock()`（松手时判定 + 推出）与 `docked_edge` 字段；
  **三处 `save_pet_pos` 调用点**分别传：位置重置 → `None`（不是拖动）、显隐切换 → `self.docked_edge`
  （位置未变，**必须保留**否则清成 None）、拖动松手 → 判定结果；
- `ffi.rs` 的 `Rect` 加 `#[derive(Clone, Copy)]` —— M4.1 的判定要按值复用同一个 `work`
  （不加则报 `use of moved value`，**该错误在 harness 里先暴露，属本轮第二个编译期收获**）。

### 验证

- harness（`rustc --test` 直编）：**34 passed / 0 failed**
  （settings 3 + xform 18 + ambient 3 + drag 4 + **dock 6**）。
- **负向验证两项均精确捕获后还原**：① 右/下推出方向写反 ⇒ 1 条转红；
  ② 完全出屏时也判吸附（与 `pos_visible` 打架）⇒ 1 条转红。
- `verify-all desktop`：**39/40**（唯一失败仍是 `cargo test`，沙箱边界）。

### 留档：缩边 / 探出（本轮**不做**）

用户拍板只做吸附。若后续要做，`DOCK_MARGIN_PX` 与 `character_local_rect` 的口径可直接复用，
**且零绘制改动**（见上文架构红利）——只需加一个 peek 状态机 + 一个定时器。

## 2026-10-05（第三批）· M4 拖动尾随：窗口不再死板粘在光标上

**触发**：用户「继续」。R13 落地后 M4 的前置已清，直接开工。

### 做什么

把 R13 的「直接跳到最新目标」升级为**临界阻尼弹簧追目标**：拖动时桌宠「被拽着走」，
松手自然减速，而不是硬贴光标。

- `xform.rs` 新增 `DragSpring { pos, vel }` + `spring_step()` + `spring_at_target()`
  （**纯逻辑、无 Win32 依赖**，与 `model.rs` 同分层，可 `rustc --test` 直编单测）；
- `window.rs` 的 `flush_drag_target()` 改为按 `last_drag_tick` 的**真实经过时间**积分
  （写死 8ms 会让刚度随负载漂移，且无法单测 dt 参数正确性）；
- **松手强制对齐**（`end_drag` 直接落到目标 + 速度清零）：临界阻尼理论上永远不到达目标
  （渐近逼近），而落盘位置必须**精确等于**用户看到的目标，否则下次启动位置就偏了。

### 参数与理由（集中成常量，由单测钉住行为）

| 常量 | 值 | 口径 |
|---|---|---|
| `DRAG_SPRING_K` | 220（ω≈14.8 rad/s，周期≈0.42s） | 肉眼看是「被拽着走、有一点延迟」但松手前基本追得上；再大像贴手指（无尾随感），再小像掉队 |
| 阻尼 | `c = 2√k`（**临界**） | **不过冲**——过冲的观感是「弹过头再回来」= 抽搐，不是跟手 |
| `DRAG_SPRING_SETTLE_PX` | 0.5 px | 小于半像素肉眼不可见；但不设阈值则弹簧永在追 ⇒ 拖动后永久微抖、`IDT_DRAG` 永不停止 |
| `DRAG_SPRING_SETTLE_VEL` | 2 px/s | 位置到了但速度大 ⇒ 还会过冲，必须继续积分 |

**积分格式**：半隐式欧拉（先更新速度、再用新速度更新位置）。显式欧拉在这种刚度下会
「越追越抖」（能量注入）。

### 验证

- harness（`rustc --test` 直编）：**28 passed / 0 failed**
  （settings 3 + xform **18** + ambient 3 + drag 4）。新增 6 条 M4 单测。
- **负向验证三项均精确捕获后还原**：
  ① 删掉阻尼项（欠阻尼）⇒ **3 条转红**（含过冲、速度变号、收敛三条）；
  ② 去掉 `dt` 的 clamp ⇒ 1 条转红；
  ③ 正常版 28/28 全绿。
- `verify-all desktop`：**39/40**（唯一失败仍是 `cargo test`，沙箱边界）。

### ★ 又一次「测试自身写坏」（本族第六次），且这次是**假绿**

`spring_step_is_safe_at_dt_extremes` 初版只调**一次**超大 `dt` ⇒ 负向验证时
「去掉 clamp」竟然**全绿**。诊断后发现：大 `dt` 要**多步**积分才发散（单步可能还有限）。
另外我先把它改成「`dt=0` 时位置不变」也是错的 —— `clamp(1,100)` 会把 0 夹成 **1ms**
（这正是 clamp 的目的：防止 `elapsed()` 取整到 0 时拖动卡住），所以 0 时位置**会动**。
最终断言改为「夹到下限后仍在缓慢推进、且位移很小」。
⇒ **纪律：负向验证「没转红」时先怀疑测试，而不是先怀疑被测代码。**

## 2026-10-05 · R13 拖动合帧：M4 拖动尾随的硬前置

**触发**：用户「继续推荐，补缺口」。缺口重新核实后**推荐先做 R13** —— 它是 M4「拖动尾随」的
**硬前置**（v5-motion-plan §3.5 明写：逐事件 MoveWindow 上直接叠弹簧尾随，
「同一帧的重复样本会污染滞后估计」），且本身有独立价值。

### 缺陷本体

`window.rs:1269 WM_MOUSEMOVE` 原本**逐事件** `MoveWindow` ⇒ 1000Hz 鼠标 = 每秒千次窗口重定位。

### 改造（参考实现同款口径）

① `WM_MOUSEMOVE` 只**记最新目标**（`drag_target`），不移动窗口；
② `IDT_DRAG`（**8ms** ≈125Hz）消费最新目标，同节拍内多个事件只算一次；
③ **松手强制 flush**（否则最后一拍没消费，窗口停在旧位置 —— 快甩时必现）；
④ `WM_LBUTTONDOWN` 也调 `end_drag()`，清掉异常路径的残留目标；
⑤ `WM_DESTROY` 停表（销毁时可能仍挂着）。

### ★ 一个必须记录的 bug：合帧让「增量基准」失效

第一版直接保留原逻辑（`press_pt` 不再推进、增量仍以 `GetWindowRect()` 为基准），
**这是错的**：合帧下 `pos` 滞后于事件流 ⇒ 基准每次都取「已消费到的位置」，
**被 flush 走的那段位移就丢了**（实测只走一半：应 100px 实得 50px）。

最终口径抽成纯函数 `model::advance_drag_target(prev_target, cur, delta)`：
**基准是「上一个逻辑目标」**（`prev_target` 优先、为 `None` 才回落窗口实际位置）——
既不能用 `GetWindowRect`（滞后 ⇒ 丢位移），也不能用按下点（⇒ 累计位移飞掉）。

**为什么抽纯函数**：递推的正确性无法靠肉眼核对（本仓第一版就写错了），
而 `window.rs` 有 Win32 依赖没法单测 ⇒ 逻辑下沉到 `model.rs`（对齐「纯逻辑层」的既有分层）。

### 验证

- harness（`rustc --test` 直编）：**22 passed / 0 failed**
  （settings 3 + xform 12 + ambient 3 + **drag 4**）。
- **负向验证两项均精确捕获后还原**：① 基准改用 `cur` ⇒ 2 条转红；
  ② 无视 `prev_target` ⇒ 2 条转红。
- `verify-all desktop`：**39/40**（唯一失败仍是 `cargo test`，沙箱边界）。
- **本轮又踩了一次「负向验证残留」**：上轮负向验证改坏的 `ambient.rs` 没还原就跑了下一轮，
  导致 4 条一起红，一度误判成「R13 实现有 bug」（实际 R13 全对，是残留）。
  已补 `_refs/rust-harness/regen.cjs`：**每次验证前先重生成副本**，
  并内建两条自检 ——「0 条单测拒绝放行」+「摘出的段不得定义别的模块的函数」。

### 顺带修正

- `regen.cjs` 的摘取边界：E5 段曾吞掉 R13 的单测（报 `cannot find function advance_drag_target`，
  看起来像缺函数、实为摘取越界）⇒ 结束边界改用「下一段的起始标记」并加交叉污染检查。
- `model.rs` 一处被误删的换行（`fn ambient_pool_never_repeats_previous() {` 与 `for` 挤成一行）已修。

## 2026-10-05（第一批）· 桌宠线补缺口：ambient 池去重（E5）+ 多轮任务庆祝冷却（G2）

**触发**：用户拍板「补缺口」。G2 与 E5 两项，均零素材、零新依赖。

### 一、E5 · ambient 池不连播同一条（v3 roadmap M5 列过、一直没做）

`model.rs:180 pick_ambient_row()` 原实现是 `rand % 3` 均匀随机 ⇒ **连续两次选到同一行的概率是 1/3**。
而 idle 态下 ambient 是唯一动作来源，等于每三次就有一次「刚才好像没动」。
对齐上游 dsh-pet 的「档内轮换、避免连播同一段」。

**修法是重抽一次、不是重排权重**（后者会改动 `AMBIENT_JUMP_PCT` 的既有意图）。
实现上抽成两个层次：`pick_ambient_pool_index(rnd, last)` 是**纯函数**（可注入随机数与上次索引），
`pick_ambient_row()` 只做粘合（取随机数、调用纯函数、记状态）。
**为什么必须抽纯函数**：`rand_u32()` 走 Win32 FFI、**不可注入种子** ⇒ 单元测试无法验证
「确实避开了上次」这种时序性质。记忆状态用 `thread_local! { Cell<Option<usize>> }`
而非 `static mut`（后者是待裁剪的 UB 来源）；33ms 主路径写入是一次整数写、**零分配**。
实测分布：每个 `last` 下另两行各占一半，无退化。

### 二、G2 · 多轮任务不再连着放烟花（**冷却窗口，近似而非真解**）

**先说清一个实测出来的硬限制**（这条决定了这个缺口只能近似处理）：
官方 `SessionSnapshot`（`snapshot.d.ts:56-90`）**共 12 个字段** ——
`sessionId / pendingSubmissions / running / subagent / removed / openState / openError /
hasMore / loadingOlder / promptError / blank / lastAgentError / promptAttempted / awaitingFirstTurn`
—— **没有任何 goal 状态、没有 turnId、没有回合边界**。
上游那套「goal 续跑轮中间轮 → `result`、收尾轮才 `success`」判据来自
`turn/end` 的 `reason.kind` + `update_goal` 工具调用，即**回合边界** ⇒ 快照驱动下**没有数据源**。
本仓能观测到的只有 `running` 布尔，它在多轮任务期间 true→false→true 抖动，每次都被当成「一轮结束」。

**故处置为冷却窗口（`DONE_COOLDOWN_MS = 45_000`）**，三条如实记录的行为边界：
- ✅ 做到的：连续庆祝被拉开到 ≥45s，不再出现「连着放两次烟花」；
- ❌ 没做到的：45s 内跑完的多轮任务**仍会各庆祝一次**（间隔被拉开，不是被消除）。
- 真解需要 DSH 侧暴露回合边界或 goal 状态，属**上游依赖**而非本仓可补 ⇒ 留档见 benchmark §8.7。

45s 的由来：`DONE_HOLD_MS`（10s 气泡驻留）× 4 + 余量 5s，即「至少让前一次的气泡自然消失」。
不取更短是因为 10s 气泡期内重复庆祝会让气泡文字互相顶掉（正是 R4 提醒队列要防的事）。
初值 `lastDoneAt = 0` ⇒ **首次庆祝不受冷却限制**（`Date.now()` 远大于任何窗口），已用测试钉住。

### 验证

- `plugins/dsh-pet-panel/test/panel-settings.test.js`：**29 passed / 0 failed\**（21 → 29，新增 8 条：G2 三条源码契约 + 四条行为 + 一条防漂移）。
  G2 特意做了**双向反证**：把冷却置 0 时第二次庆祝**必须**被放行（证明「挡住第二拍」确实是冷却干的）。
  另加**防漂移断言**：行为测试重演的条件串必须与源码逐字对应，否则它会「绿着一件已不存在的事」。
- E5 三条单测（`model.rs`）：正常版 18/18 全绿；抹掉去重偏移后 **2 条转红**。
- **负向验证时踩了两个坑，都是「测试自身写坏」**（第三次栽在同一族问题上）：
  ① 对照序列 `0..3000` 递增 ⇒ `rnd % 3` 严格循环、**连播数恒 0** ⇒ 对照组彻底失效；
     换「互质步长」也不行（`i*7+1`、`i*5+2`、`i*11+3` 对 3 取模仍严格循环）。
     最终用**乘法散列** `(i * 2_654_435_761) >> 0`（实测连播 ≈1030/3000），纯位运算、零依赖。
  ② G2 行为测试初版写 `dt=10_000`（两轮间隔 30s）却断言「已超 45s 冷却」——
     **实现是对的、前提算错了**。已把「间隔 > 冷却」写成前置断言，让这个坑不再犯第二次。
- `verify-all desktop`：**39/40**（分母 +1 = E5 的 Rust 单测被计入）。
  唯一失败仍是 `cargo test`（沙箱边界，见 2026-10-04 条目）。
- `rustc --test` harness 侧：settings 3 条 + xform 12 条 + ambient 3 条 = **18 passed / 0 failed**。
  本轮新增 `_refs/rust-harness/src/pet_native/ambient.rs`（只摘纯函数与单测，不摘依赖 FFI 的粘合层）。

### 仍未处置（留档）

inverse 三态仍各 1 帧（需出图能力）；whale r7–r10 四行未接（+1.33 MB，v5 §6 待拍板第 2 条）；
whale `states.idle` / `states.work` 死素材去留（同上第 1 条）；L1 M4 拖动尾随；M4.1 边缘停靠。

## 2026-09-30 · 新增本体补丁 `dsh-client-ui-workspace`：会话浏览器「侧线会话不占列表」

**触发**：`@miasaki/dsh-sidebar` 的「辅助对话」是官方 `sessions.fork` 出的**真会话** —— 继承上下文、
可继续对话，但因此以普通会话身份出现在左侧列表与会话搜索里。用户原话：「辅助对话怎么还是有记录，
会上会话记录，我要干净的侧边会话页，有一定的上下文但是不显示」。

**为什么只能改壳（三条源码级事实）**：

1. **唯一生效的过滤点**在客户端壳里 —— `dsh-client-ui-workspace/lib/client.js` 的 `sessionVisible()`。
   Host 侧（`dsh-session-query` 的 `listSessions`、会话目录投影）**完全不过滤** origin，
   只跳过「冷会话且无 cwd」。
2. **官方已经会隐藏一类会话**：`if (session.origin === "subagent") return false;` —— 但 `origin`
   是宿主写入的持久 header 字段（合法取值只有 `'subagent'`，写入者只有 `dsh-subagent` 的
   `childSessionMeta`，其注释写明 `Navigation classification only`），而 `sessions.create` /
   `sessions.fork` 的入参**都没有** origin；`fork` 实现里 meta 是硬编码字面量（官方注释：
   「A fork shares the lineage field **without** the origin」）。
3. **归档（archive）不可用**：`ArchivedSessionGate` 无条件装载 ⇒ 归档会话执行任何模型步都被
   `agent/pre-step` 拒绝 —— **藏得住，聊不了**。插槽层同样无解：与会话行相关的 5 个插槽里，
   `list` 类只能**加**装饰/菜单/按钮，`single` 类要替换**整块**（分组 + 搜索 + 拖拽）。

**补丁内容**（1 条编辑，锚点唯一）：在 `sessionVisible()` 的 origin 判定之后追加一条「插件声明的
侧线不显示」，判据是一份**跨包声明** —— `localStorage` 键 `miasaki-sidebar:sidechat:hidden:v1`
（JSON 字符串数组，由 sidebar 插件在登记表每次变更后全量重写）。`sessionVisible()` 是分组列表、
扁平列表、会话搜索**共用的唯一判据**，一处判定覆盖三条路径。

**失败语义（关键）**：声明缺失、键不存在、JSON 坏、元素不是字符串 —— 一律按「没有侧线」处理，
官方列表行为一字不变 ⇒ **插件没装时本补丁等于空操作**，不可能把任何会话挡在列表外。

**为什么不是插件侧**：插件既没有「不进列表」的官方接口，也写不了会话元数据；这条能力是官方
**留给自己的**（subagent 会话就是「建了但不进列表」）。补丁把同一个开口借给声明方，
代价与其余补丁同：DSH 升级覆盖、需重打（规则 + 基线 + CLI 已入库）。

**验证** `[实测]`：`node patch.mjs verify` PASS（由 baseline 重建 == 记录 SHA `511E7A12…` +
`vm.Script` 语法闸门）；`apply` 已落到运行环境（`status: patched`，`.dsh-bak` 备份在场）；
`verify-all desktop` **38 → 39**（新增该补丁的离线自证项）；`verify-all repo` 6/6。
**实机待验**：刷新 miasaki 桌面端 → 左侧列表与会话搜索里不再出现侧线（含此前的历史侧线）。

## 2026-09-30 · 素材遮蔽链：让「旧素材静默遮蔽新素材」变得可见

**问题（静默失效 #20）**：素材解析有两层 —— EXE 旁的磁盘 `ui/`（覆盖层）与编译期内嵌（兜底），
磁盘优先是刻意设计（dist 布局 / 开发覆盖 / 单文件拷贝回退）。但它的失效形态极隐蔽：
**磁盘上的旧素材会静默遮蔽内嵌的新素材** —— 改了源码、重编了 EXE，界面还是旧的，全程不报错。
2026-09-27/28 实际失效过**一整天**，最后靠人肉比对 SHA256 才发现。

**为什么此前无法加闸门**：判定逻辑原本写在 `build.rs` **生成的** `assets.rs` 里 ——
生成物不可单测，判据只能靠人跑（矩阵 §3.2.1 / 台账 E13 那三行人工走查正是因此存在）。

**改法**：判据搬到**手写模块** `dsh-miasaki-desktop/src-tauri/src/asset_source.rs`（与本次改动同批入库；
此处刻意写成**代码路径而非相对链接** —— 该文件此刻尚未入库，做链接会被 `md-links` 闸门判「clone 后必断」），
生成物只留薄封装。

| 层 | 内容 |
|---|---|
| 手写 `src/asset_source.rs` | `Asset` / `Source` / `Resolved` / `Shadow` 类型 + `resolve()`（来源判定）+ `shadow_report()`（遮蔽报告）+ `shadow_summary()`（一行摘要）；**8 例单测** |
| 生成物 `src/assets.rs`（build.rs） | `pub use crate::asset_source::Asset;` + `read()`（**签名不变**）/ `read_with_source()` / `ui_dir()` / `disk_shadow_report()` —— 全是转发 |
| `main.rs` | asset-server 监听成功后打一行**来源摘要**；**无分裂则不写**（不制造日志噪声 —— 本仓有过 `pet.log` 1.32 行/秒的教训） |

**「遮蔽」的判定口径**：磁盘有 ∧ 内嵌也有 ∧ **内容不同** ⇒ 算遮蔽（版本分裂）；
内容相同 ⇒ 不算（同份素材的副本）；磁盘有而内嵌没有 ⇒ 不算（那是**新增**，不是遮蔽）。

**逃生门**：`MIASAKI_ASSETS_SOURCE=embedded` ⇒ 忽略磁盘覆盖层、一律用内嵌素材。
这是磁盘上是旧素材时**不改部署目录就能立刻用上新素材**的唯一手段，生效时在 `pet.log` 留痕。

**测试**：`cargo test` **109 → 117 例**（+8：磁盘优先 / 磁盘缺失回退内嵌 / 逃生门压过磁盘层 /
两层皆无 ⇒ `None` / 遮蔽只认内容不同（三种形态一例全验）/ 无分裂不产生日志 / 摘要点名与逃生门提示 /
逃生门生效留痕）。

> **测试自身踩的一坑（已写进注释）**：临时目录原本用 `std::env::temp_dir()`，**5 个用例一起挂在**
> `Os { code: 5, PermissionDenied }` —— 本机 `cargo test` 的运行环境里那个目录不可写。
> 改用在**测试可执行文件所在目录**（`target/**/deps/`：cargo 刚往那里写产物 ⇒ 必可写）。

**当前实况（机器核对，2026-09-30）**：部署目录 `C:\ProgramData\MiasakiApp\ui` 的 **139 个素材与
仓库 `ui/` 逐字节一致**（内容不同 0 / 仅磁盘有 0）⇒ 新判据此刻**应保持安静**（与设计一致）。

**实机待验**（矩阵 §3.2.1 已补判据行）：重编 + `npm run deploy` 后，把部署目录的 `pets/frames.json`
换成旧版 → 重启壳 ⇒ `pet.log` 出现 `[assets] 磁盘 ui/ 与内嵌素材有 N 处内容不同…`；
再设 `MIASAKI_ASSETS_SOURCE=embedded` 启动 ⇒ 出现「忽略磁盘 ui/ 覆盖层」行且界面用新素材。

## 2026-09-29（续五）· 桌宠设置页视觉重做：对齐官方「通用设置」页设计语言

**用户原话**：「桌宠设置页太丑了，与其他设置页设计语言要统一，搞美观点，**不要功能没问题了就好了**」。

**根因**：第一批做设置页时用的是**裸 `div` + 内联样式**（自己编了 `sectionTitle` / `rowStyle` / `dim` / `checkLabel`
四个内联对象），字号/行距/边距/控件形态全都与官方设置页对不上 —— 功能全对，但一眼看去不属于这个家族。
**这类问题功能测试一条都抓不到**，所以本轮除改代码外，把「必须复用官方原语 + 官方行式规格」写成了闸门。

### 改为：官方原语 + 官方行式规格

**① 交互控件全部换用官方 primitives**（`@deepseek-ai/dsh-client-ui-primitives`，与前端壳 seed 模块同源）：

| 场景 | 之前 | 现在 |
|---|---|---|
| 布尔开关（显示桌宠 / 六态 / 主题跟随） | 原生 `<input type=checkbox>` | 官方 **`Switch`** |
| 多选一（宠物角色 / 鼠标穿透 / 隐藏后） | 原生 `<select>` | 官方 **`SegmentedControl`** |
| 数值（动效强度 / 气泡时长 / 不透明度） | 原生 `<input type=range>`（滑块） | 官方**步进器**规格（悬停露出上下箭头，同「通用设置」页的 FontSizeRow.stepper） |
| 动作（重置位置） | 原生 `<button>` | 官方 **`Button`** |

取值出处逐条对照：行 = `FontSizeRow.row`（**0.5px 分隔线 + 16px 行距**）、标题/说明 = `row.title` / `row.desc`、
组 = 官方组标题（14px/22/500）。**token 全部走 `--dsw-*`**，跟着皮肤与明暗自动解析，不自己维护配色。

**② 排版改为 `.mia-*` 行式 CSS**（与 `dsh-miasaki-appearance` 同一套规格，两线代码零耦合、各带一份 CSS，
但**类名与取值刻意保持一致** —— 视觉上必须是同一个设置页家族）。面板结构变成四组：

```
显示与位置   显示桌宠 · 重置位置
外观与行为   动效强度 · 气泡时长 · 不透明度 · 宠物角色 · 鼠标穿透 · 隐藏后
状态呈现     思考中 · 等待审批 · 出错了 · 完成了
主题联动     跟随主题切换角色
```

**③ 原语缺席时降级但留痕**：`require` 失败 ⇒ `console.warn` + 回原生元素。
面板是设置入口，不能因为原语缺席整页白屏；但也**绝不静默**降级（与 `check-silent-guards` 同口径）。

**④ 顺带修掉两处界面文案问题**：先前文案里写了 `**不显示**` / `**已经建好的会话不会删除**`，
而设置页是**纯文本渲染** ⇒ 用户看到的是字面星号。已全部改为普通文字（并加了闸门防复发）。

### 新增闸门：风格契约 5 条

写在 `plugins/dsh-pet-panel/test/panel-settings.test.js`（照 `dsh-miasaki-appearance/test/client.test.js` 的
「风格契约」口径）：① 必须 require 官方 primitives 且名字与 seed 导出表一致（2026-09-23 事故教训）、
② 行式排版必须走 `.mia-*` 且分隔线/行距/字号对齐官方取值、③ **配色只走 `--dsw-*`**（禁硬编码 hex 与 rgba，
词法级检查）、④ 样式按 `data-plugin-css` 去重注入、⑤ 界面文案不得漏出 `**`（**先剥注释再查** —— 首版没剥，
被 JSDoc 的 `/**` 误报了一次，测试自身的假阳性比漏报更耗时间）。

**测试**：面板 9 → **14 例**。

**本轮不需要重编 exe**：`lib/client.js` 是运行时加载的 client bundle（`link:` 装的），重启壳即生效；
只有 `themes/src/02-core.js`（`include_str!` 编进 exe）才需要重编 —— 那个在续四已经编过了。

## 2026-09-29（续四）· 桌宠设置第二批：壳侧六项落地（含设置持久化与 hash 协议扩展）

承接续三（当时只做了「不需要改 Rust」的两项，并在结尾列了后续批次）。本批把**壳侧六项**做完：
**动效强度 / 气泡时长 / 不透明度 / 宠物钉选 / 鼠标穿透 / 隐藏后形态**。

### 新增 `pet_native/settings.rs`（独立文件，刻意不塞进 `pet.json`）

**为什么独立**：`pet.json` 由 `persist::save_pet_pos()` 在**拖动时高频重写**。设置混进去有两个真实后果：
① 拖动路径写的是内存里的整份结构 ⇒ **刚在面板改的值被旧快照盖掉**；
② `PetStateV2` 是严格反序列化的，加字段漏一个默认值 ⇒ 旧文件解析失败 ⇒ **位置静默回默认**。

**兼容策略**：结构体带 `#[serde(default)]` ⇒ 「旧文件 + 新字段」与「新文件缺字段」都能读，**不需要迁移代码**；
版本不认识（0/99）按损坏处理：回默认 + **留痕**（`pet.log`），不猜、不静默。
**值的可信度**：两个来源（面板 / hash 字段）都不可信，一律过 `normalize()` 夹取 —— 与既有
`set_theme` 白名单、`set_activity` 归一化同一口径（**hash 是输入，不是真相**）。
`motion` 额外先判 `is_finite`：`f32::clamp` 遇 NaN 会原样返回 NaN，会一路传到绘制。

### hash 协议扩展：`ps*` 六字段

`parse_fragment` 加 `psmo` / `psalpha` / `psbubble` / `pspet` / `psthrough` / `pstray`
（`ps` 前缀与既有 `pet`/`pettool`/`petkey`/`petts` 不冲突）。解析层**只搬运**，合法性全交给 `normalize()`。

**一个容易写错的地方**：消费时**以「当前设置」为底再覆盖出现的字段**，不是从默认值构造新对象。
hash 是**增量上报**（页面只带变化的那一项），以默认值为底会把用户没提到的项全部重置
（典型症状「改 A 结果 B 也回到默认」）。

### 六项的接线点

| 项 | 接线 | 说明 |
|---|---|---|
| **动效强度** | `xform.rs` 三个相位函数加 `scale` 参数 | `sway_layout_margin` **按 `MOTION_MAX` 算**而不是当前值 —— 与「取最大角而非当前角」同一条理由：布局余量必须覆盖整个可设范围，否则满强度时底边被旋转吃掉，而这种 bug 只在极端档位出现、极难复现 |
| **气泡时长** | `window.rs` 两处 `Alert::timed(..., QUOTE_MS)` → `settings.bubble_ms` | 顺手在既有 `lock()` 作用域里取，不多加一次加锁 |
| **不透明度** | `present()` 的 `BlendFn.src_alpha` | 用 `SourceConstantAlpha` 让系统合成，**不逐像素乘**（后者要在每帧遍历 11 万像素）；取不到锁按 100%——读不到设置不该让桌宠变半透明 |
| **宠物钉选** | `pet_mode_for` 之上加覆盖 | **优先级：手动钉选 > 跟随主题**；设置变更时**立即重算 mode**（不等下一次主题上报），清空钉选则当场换回主题角色 |
| **鼠标穿透** | `is_transparent_at` 首行的策略判断 | 放在几何判断**之前**（策略层先于几何层）；主窗与悬浮球共用本函数 ⇒ 两处行为天然一致 |
| **隐藏后形态** | 显隐切换 + **每帧对齐** | `tray=dot|both` 显示悬浮球、`tray=tray` 只留托盘。**每帧对齐是必需的**：档位可能在「桌宠已隐藏」时被改，那条路径不经过显隐切换；用影子字段 `dot_shown` 避免每帧调 `IsWindowVisible` |

**共同的失败口径**：每个 setter 的「读不到锁」都有明确兜底，且**兜底方向一律选「保持既有行为」**——
读不到设置不该让桌宠变半透明、突然挡住整屏点击、或让用户**失去找回桌宠的入口**。

### 面板

`PetPanel` 从 6 项扩到 **12 项**，分四区：显示与位置 / **外观与行为**（本批新增六项）/ 状态呈现 / 主题联动。
**两套设置的权威来源刻意分开**：客户端两项（六态/主题跟随）权威在 localStorage；壳侧六项权威在
`pet-settings.json`，面板经 `pet-state` 回推拿到、**不回存**（两边都存会漂移，而壳才是真正生效的那一边）。
`push_pet_state` 相应扩展为同时回推 `settings`（字段名与 hash 的 `ps*` 一一对应，**改一处要同改两处**）。

### 测试

`cargo test` **100 → 109**：设置模块 7 例（默认值在区间 / 缺字段回默认 / 越界夹取 / 未知枚举回默认 /
幂等 / **NaN 回落** / 往返）+ 动效强度 2 例（三函数线性缩放 / **布局余量覆盖最大强度**）。
面板侧 9 例（续三新增）不变。

### 验证

`verify-all desktop` **38/38**（含 `cargo test` 109/109）；`client.js` 与 `02-core.js` 语法自检通过。
**必须重编 exe**：`themes/src/02-core.js` 是 `include_str!` 编进 exe 的注入脚本，改它不重编 = 零效果且零报错。

### 已知未做

**大小 / 缩放**：`WIN_W`/`WIN_H`/`CELL_H` 是编译常量，被 `character_local_rect()`、`pos_visible()`、
命中测试、气泡锚点同时依赖，缩放要连带重算位置比例化与 clamp。按计划**单列一批**。

## 2026-09-29（续三）· 桌宠设置扩起（第一批：客户端两项）+ 补一道漏掉的闸门

**用户原话**：「桌宠设置里面太简单太空了」。核实属实 —— `plugins/dsh-pet-panel/lib/client.js`
的 `PetPanel()` **只有两个控件**（显示/隐藏、位置重置）。

**这一批先做「不需要改 Rust、不需要重编 exe」的两项**，把面板从 2 项扩到 6 项：

| 项 | 归属 | 说明 |
|---|---|---|
| **六态开关**（思考中 / 等待审批 / 出错了 / 完成庆祝） | **纯客户端** | 关掉的态对外降级为 `idle`，`idle` 恒开 |
| **主题跟随开关** | **纯客户端** | 关掉后不建人格会话、不随主题换角色 |
| 显示/隐藏、位置重置 | 既有 | 面板重排为「显示与位置」区 |
| 拖动 + 位置记忆、位置重置 | 既有 | 文案补上「跨分辨率按比例还原」（`persist.rs` 早就是比例化持久化） |

**关键设计（三条都不许走捷径）**：

1. **心跳过滤放在最后一步**：`petPanel.state` 才做过滤，`lastRunning` / `doneHoldUntil`
   已在上面更新完 —— 否则关掉某态再打开会卡在旧值上。同时保留 `petPanel.rawState`（真态），
   面板据此显示「当前真态 X（被你隐藏）」。
2. **心跳照常发**：过滤只改**对外呈现**。若连心跳一起停，注入运行时 5s 判官方通道静默、
   回落 DOM 兜底扫描 —— 那是功能回归，不是「少显示一个态」。
3. **写盘失败如实说**：私密模式下 `writePanelSettings` 返回 `false`，面板明写
   「设置已生效，但没能保存」——**不假装保存成功**（与 appearance 线 `500 + changed:false` 同口径）。

**存储位置刻意分开**：这两项存 `localStorage`（`miasaki.petPanel.settings.v1`），
**不塞进 `pet.json`**。理由：`pet.json` 由 `save_pet_pos()` 在**拖动时高频重写**，
混在一起会有「拖动覆盖刚改的设置」的窗口；而壳侧绘制参数（大小/透明度/穿透/动效/气泡）
将来存独立的 `pet-settings.json`，同样不走这里。

**顺带补一道漏掉的闸门（本次的真实发现）**：`plugins/dsh-pet-panel/lib/client.js`
**此前不在任何闸门里** —— 而它承载三条真实链路（六态上报 / 人格联动 / R5 内联审批回写），
且是「设置 → 桌宠」的唯一实现。形态与 `dsh-model-probe` 当年一模一样：
**只靠 `package.json` 的 build 脚本检查，回归里看不见**（AGENTS.md 记的复发形态）。
已补进 `verify-all`：2 项语法 + 1 项测试。

**测试**：新增 `plugins/dsh-pet-panel/test/panel-settings.test.js` **9 例** ——
覆盖「无存储全默认 / 坏 JSON 不抛 / 逐字段合并 / 非布尔不当 false / 写失败如实返回 false /
reload 刷新缓存」六条数据路径，加三条**源码契约**（心跳过滤存在、真态保留、
`followTheme` 门只在创建路径、apply 初始化而非心跳读盘）。

**验证**：`verify-all desktop` **35 → 38/38 PASS**（+2 语法 +1 测试；`cargo test` 100/100）。

**本批未做（需改 Rust + 重编 exe，按计划属后续批次）**：大小/缩放、透明度、动效速度/强度、
气泡时长与位置、切换宠物、鼠标穿透开关、隐藏时托盘行为。其中**缩放影响面最大**
（`WIN_W`/`WIN_H`/`CELL_H` 是编译常量，被 `character_local_rect()`、`pos_visible()`、
命中测试、气泡锚点同时依赖），计划里单列一批。

## 2026-09-29（续二）· DSH 本体升到 0.2.0-rc.2：七件重打 + cordis 退役 + 全量回归 163/163

**执行**（承接同日预检，见下方续条）：本机全局 DSH `0.2.0-rc.1` → **`0.2.0-rc.2`**
（`npm i -g @deepseek-ai/dsh@0.2.0-rc.2`，**耗时 606.8s、无死锁** —— 升级前实测 20 个原生文件零锁定；
09-28 的死锁是因为宿主进程加载了 `libvips-42.dll`）。升级后复检：287 个子包、
`@img/sharp-win32-x64` 真调用出图 OK（libvips 8.18.7）、`libreoffice-kit-win32-x64` 为 `built`。

| 补丁 | 处置 | 结果 |
|---|---|---|
| attachment / brand-official / settings-models / trajectory | 常量不变（rc.2 原版逐字节相同） | verify PASS + apply |
| api-session-controller（dual-model 线） | 同上 | verify PASS + apply |
| chat | 换 baseline + 回填三常量 | verify PASS（含 8 条行为断言 + ESM 语法）+ apply |
| conversation | 换 baseline + 回填三常量 | verify PASS + apply |
| sidebar | **删 1 条编辑**（品牌区 Tooltip 已被官方移除；幂等标记同步换到 6 制表符那条） | verify PASS（5 条）+ apply |
| cordis-host-runner | **整件退役**（官方 rc.2 自行实现同一修复且更完整） | 从回归清单与 README 补丁表移除；新增 `RETIRED` 标记供 live 审计跳过 |

**预检方法得到二次验证** `[实测]`：预检算出的回填值在升级后被 `rebuild-baseline.mjs`
**逐字节复现** —— chat `575DE080…`/`C41AC671…`、conversation `8D5C8223…`/`A393013F…`、
sidebar `88D7E6D2…`/`0347DB5D…`。

**回归**：`verify-all` **163 项全 PASS**（desktop **35/35**，较上次 36 少 1 项 = cordis 退役的
**口径变化、不是退化**）；`patch-live-audit`：**10 个目标 patched / 未生效 0**。

**下一步（用户执行）**：重启 miasaki 桌面壳 / `dsh web` 使 client 侧生效（本轮无 host 侧补丁）；
按 [`smoke-test-matrix.md`](../../dsh-miasaki-shared-docs/cross/smoke-test-matrix.md) 走查 ——
① 侧边栏悬浮提示（5 处）② 品牌字标 ③ 消息气泡/轨迹页 TTFT 计时 ④ 多图比例
⑤ 模型设置页「思考强度 + 测试连通性」（官方本轮给模型选择器**加了搜索**，注意叠压）
⑥ **pi-ai 0.87.1 模型 ID 变更**（部分旧 ID 被移除，已保存的模型选择可能需要重选）。

## 2026-09-29（续）· DSH 0.2.0-rc.2 升级预检：七件零适配、一件退役、一件删条目

**背景**：官方 `next` 轨发布 `0.2.0-rc.2`（`2026-09-29T09:42:36Z`，tag `dsh-v0.2.0-rc.2`），
本机现行 `0.2.0-rc.1`（09-28 升）。本轮**只做升级准备 —— 未升级、未改任何补丁文件、未动本机生产文件**。
完整证据、常量回填对照表与执行清单见
[`dsh-0.2.0-rc2-upgrade-assessment-2026-09-29.md`](../../dsh-miasaki-shared-docs/dsh-platform/dsh-0.2.0-rc2-upgrade-assessment-2026-09-29.md)。

**预检**（9 件补丁 × rc.2 真实 npm 产物，`--target` 隔离副本干跑）：

| 结论 | 件数 | 补丁 |
|---|---|---|
| 零适配，产物 SHA 与现有常量一致（目标文件逐字节未变） | 5 | attachment / brand-official / settings-models / trajectory / api-session-controller |
| 零适配，需回填常量 | 2 | chat（`C41AC671…`）/ conversation（`A393013F…`） |
| 删 1 条编辑 | 1 | sidebar：`sidebar-brand-portal` 命中 0 次（官方删掉品牌区 Tooltip 包装）；余 5 条全命中，跳过该条后产物 `0347DB5D…`（32,091 B）、语法闸门 PASS |
| 整件退役 | 1 | cordis-host-runner：4/4 锚点失效 —— 官方在 rc.2 自行实现了同一修复，且更完整 |

**`cordis-host-runner` 退役判据**（官方 rc.2 实现 vs 本补丁四条编辑）：`pending.failure ??=` 记拒因、
`clientQueryTimeoutMs` 可配超时、`finally { clearTimeout(timer) }` 清理、外加本补丁没有的
「无活动页面时立刻失败」守卫 —— 补丁意图**全部被上游吸收**，硬改锚点只会与官方重复记录（`??=` 幂等语义退化）。

**隔离保证** `[实测]`：live 安装目录 9 个目标文件预检前后 SHA **漂移 0**（全部仍等于各自 `PATCHED_SHA256`）。

**另核**（同批，均 `[实测]`）：① 会话格式未变 —— `docs/session-format-status.zh.md` 在两 tag 逐字一致
（仍 `latestFinalizedVersion: 4` / `latestReleasedVersion: 3`），**升级不会作废会话**；
② 自制插件 peer 约束 `>=0.1.2-rc.1 <0.3.0` 对 `0.2.0-rc.2` **全部放行**，无需版本豁免；
③ 全局 dsh 的 20 个原生文件**当前零锁定** ⇒ 升级窗口可行（09-28 的 npm 死锁事故已写入评估文档 §4.2 前置条件）。

**下一步（用户执行）**：退出所有 DSH 进程 → `npm i -g @deepseek-ai/dsh@0.2.0-rc.2` → 按评估文档 §4.2 逐件重打。

## 2026-09-29 · 插件页右上角叠压修复：顶部安全区让位（`--ms-titlebar-clearance`）

**现象**（用户截图报障「优化 miasaki 插件页右上角，有一点重叠」）：插件页页面标题行右侧的
「⟳ 刷新 / ＋ 添加插件」落在窗口右上角**窗控三键 + 主题徽记**底下 —— 胶囊上沿被压住一截。

**实测**（截图 1972×1318 = 986 CSS px @2x，连通域量取）：

| 元素 | 矩形（CSS px） |
|---|---|
| 窗控组 `.tb-group`（徽记 16 + 三键 26×3 + gap 2） | `x[869,977] y[11,37]` |
| 官方「＋ 添加插件」胶囊 | `x[845,940] y[27,59]` |
| ⇒ 重叠 | **10px 高 × 71px 宽**（胶囊上沿比窗控带下沿深 10px） |

**根因**：窗控组是**零占位浮层**（V3 起，`#miasaki-titlebar{height:0}`，只有按钮组本身
`top:11px` + 26px 键高），而官方有**两处页面级标题行**走「左标题 + 右动作」布局，动作区
右上角正落在这一带：

- 插件页 `dsh-client-ui-plugin-manager` 的 `.X_2TxG_pageHead`（`padding-top:28px`）；
- 日程页 `dsh-client-ui-schedule` 的 `.t-XoWW_pageHeading`（同 28px）。

官方**本来就有**这套让位，但只写在 darwin 分支：
`[data-platform=darwin] .X_2TxG_pageHead{padding-top:calc(28px + var(--dsh-frame-top-clearance,0px))}`
（`dsh-client-ui-primitives` 注释：「marks `<html>` with `data-platform="darwin"`; plain web never
sets it」）。Windows 侧官方只有两条路：**原生边框**（官方 dsh-desk）或
`[data-windows-titlebar]` 的**整帧 `padding-top`** —— 都不适用于本壳的零占位形态，于是这一格
一直没人补。

| 项 | 内容 |
|---|---|
| 做法 | `03-switcher.js` 的注入样式串新增 `:root{--ms-titlebar-clearance:21px;}` 与 `#root [class*="_pageHead"]{margin-top:var(--ms-titlebar-clearance);}`（与既有横向让位 `--ms-titlebar-reserve` 并列，不新增分片） |
| 取值 | = 窗控带下沿 `11+26=37` + 呼吸位 `12`（与 `TB_RESERVE_GAP` 同源）− 官方页头自有 `padding-top 28` = **21** ⇒ 动作区上沿落到 49px，离窗控带 12px |
| 为什么**纵向**而不是横向 | 页头是「左标题 + 右动作」的**一整行**：照会话头那样让出 `--ms-titlebar-reserve`（156px）会在动作区右侧留一大块空白 —— 页面级动作本该贴右缘。整行下移一格后标题与动作仍成一行、仍贴右缘，官方 darwin 分支也是同一手法 |
| 为什么用 `margin-top` 而不覆写 `padding-top` | 那 28px 是**官方的**值，叠加式让位不必抄过来；官方调大调小都自动跟随，失败面退化为「多让一点」而不是「把官方 padding 顶掉」 |
| 选择器口径 | 用 `_pageHead` **子串**匹配（CSS Module 前缀实测 `X_2TxG_` / `t-XoWW_` 随版本变，类名后缀才稳）；`_pageHead` 同时命中 `_pageHeading`，两处官方页头一并覆盖 —— 与既有 `_headerActions` / `_headerCorner` 同一口径 |
| 无壳环境 | 规则只随壳的注入脚本存在；浏览器直开 `http://127.0.0.1:3080` 时 `--ms-titlebar-clearance` 不存在 ⇒ `margin-top` 不生效，页面与官方**逐像素一致**（降级 = 不干预） |
| 耦合点（写在此处，防失真） | ① 壳改窗控几何（`top:11px` / 键高 26px）② 官方改页头 `padding-top` ③ 官方改 CSS Module 类名 —— 三者任一变动，21 这个数或选择器就要同改；①② 已被 `contract.test.js` 的算术闸门盯住，③ 由 `verify-themes.mjs` §6.6 的「找不到即显式 skip」兜住 |

**验证**：

- 新增算术闸门 `themes/test/contract.test.js`「★ 顶部安全区：官方页面标题行（`_pageHead`）不得落进窗控带」：
  规则必须在**注入的样式串**里、且 `让位量 + 官方 padding-top ≥ 窗控带下沿 + 呼吸位`
  （上界同时卡住「多让 > 12px」）。**负向自证**：把 21 改成 5 → 该例立刻失败并报出
  `官方页头上沿 33px < 窗控带下沿 37px + 呼吸位 12px`；还原后 20/20 通过。
- `verify-themes.mjs` 新增 **§6.6**（3 项）：真实页面上打开插件页，断言「页头可见内容 /
  动作区 / 末键」与窗控组重叠面积均为 0、且动作区退到窗控带之下（≥8px）。
- `node scripts/verify-all.mjs desktop` → **36/36 PASS**（含 `cargo test` 100 例、8 件补丁离线自证）；
  `verify-all repo` → **3/3 PASS**。
- **实机自证**（另起一次性 `dsh --profile web --port 3099` 实例，`DSH_HOME` 指到临时目录，
  全程不碰用户 profile；探针与截图归档 `_refs/scripts-archive/pagehead-clearance-2026-09-29/`）：

  | | 动作区 × 窗控组重叠 | 动作区上沿 − 窗控带下沿 | `--ms-titlebar-clearance` |
  |---|---|---|---|
  | 修复前（旧注入产物） | **701.1 px²** | −9 px | 空（变量不存在） |
  | 修复后（新注入产物） | **0 px²** | +12 px | 21px |

  用户截图（986 CSS px @2x）反推的重叠 10×71 ≈ 710 px² 与探针 701.1 px² 同口径吻合。
  `verify-themes`：旧产物 **22/27**（§6.6 三项如实失败，证明判据有区分力），新产物 + 干净
  profile **27/27**。
- **一条判据教训（已写进 §6.6 注释）**：首版判据量的是**页头容器**，而 `.X_2TxG_pageHead` 是
  **全宽 flex 行**（border box 从 y=0 起算）——下移后它与窗控带仍有 16px 的**矩形相交**
  （1088 px²），但那是空白 padding 区、肉眼零叠压 ⇒ 判据恒假失败。**必须量内容**
  （标题块 / 动作区 / 末键），不能量容器。

**下一步（用户执行）**：`npm run deploy`（或 `npm run build`）**重编 exe** —— 注入脚本是
`include_str!` 编译期内嵌（`main.rs:22`），不重编则新规则不会进入页面；重启桌面端后打开插件页
目检（判据见 `smoke-test-matrix.md` §3.1 同名行 / E10）。

## 2026-09-28（续九）· DSH 本体升到 0.2.0-rc.1：八件补丁重打实测 + 一次 npm 中断事故

**背景**：官方 `next` 轨发布 `0.2.0-rc.1`（2026-09-28，复查见
[`dsh-official-repo-review-2026-09-28.md`](../../dsh-miasaki-shared-docs/dsh-platform/dsh-official-repo-review-2026-09-28.md)）。
本轮把全局 npm 实装（`%APPDATA%\npm\node_modules\@deepseek-ai\dsh`，亦即
`~/.dsh/profiles/node_modules/@deepseek-ai/dsh` 这个 **Junction 的目标**）由 `0.1.7-rc.2` 升到 `0.2.0-rc.1`，
并按既定纪律重打本线八件本体补丁（另加 dual-model 一件）。

### 一、补丁重打：`EDITS` 零改动 `[实测]`

判据：由新版官方原版重建 baseline → 同步三常量 → `patch.mjs verify` 逐件自证 →
`apply` 落盘 → `patch-live-audit.mjs` 复核。

| 补丁 | 0.2.0-rc.1 原版 SHA（前 8） | 产物 SHA（前 8） | 目标文件较 0.1.7-rc.2 |
|---|---|---|---|
| `attachment` | `538711EF` | `DDDBFA94` | **逐字节未变** |
| `brand-official` | `22BB7E18` | `821DD9B3` | **逐字节未变** |
| `trajectory` | `71FA00F0` | `2BBC3E66` | **逐字节未变** |
| `cordis-host-runner` | `AC73F866` | `D3126110` | **逐字节未变** |
| `chat` | `09AE7BFE` | `3D6074A2` | 有改动，锚点仍全部唯一命中 |
| `conversation` | `6A9CBE7C` | `20F93977` | 有改动，锚点仍全部命中 |
| `settings-models` | `7674ED0B` | `950BE235` | 有改动，锚点仍全部命中 |
| `sidebar` | `57C5C6AC` | `CE314B96` | 有改动，锚点仍全部命中 |

跨线一件：`dual-model` 的 `dsh-api-session-controller`（`FB0F7B96` → `40A032EF`，**未变**）。
第三方 `@yeesy369/dsh-browser-playwright` 双半**无需重打**——其目标属第三方包，且 live 审计仍为 `patched`。

**复核** `[实测]`：`patch-live-audit.mjs` → **11 个目标 / 10 件补丁，patched 11 / 未生效 0 / 未安装 0**；
`verify-all` 全量 **153 项 PASS**（desktop **36/36**，含 `cargo test` 100 例）。

### 二、⚠️ 事故：在 DSH 运行时升级 DSH，npm 会死锁在一处文件锁上

**现象**：`npm i -g @deepseek-ai/dsh@0.2.0-rc.1` 在 `reify` 阶段**静默僵死 15 分钟**（日志零增量、CPU 零增量），
停在 `reify mark deleted [...\@img\sharp-win32-x64]`。根因是 `libvips-42.dll` 等 `.node` 正被运行中的
`DeepSeek Harness.exe` 加载并锁定，Windows 不允许覆盖。

**中断后遗症**（三处，均已修复）：

| 症状 | 修复 |
|---|---|
| `dsh` 命令消失（旧的 bin shim 已删、新的未写） | 调 npm 内置 `cmd-shim` 重建 `dsh` / `dsh.cmd` / `dsh.ps1`，`dsh --version` → `0.2.0-rc.1` ✓ |
| `@img/sharp-win32-x64` 缺 `package.json` | 由 `npm pack` 取回权威 package.json 写回；sharp 真调用复测（JPEG 输出、libvips 8.18.7）✓ |
| `@deepseek-ai/libreoffice-kit-win32-x64` 半解包（缺 `package.json` 与 `prebuilds.json`） | 见下节 |

**教训（应写入升级手册）**：**升级 DSH 本体前必须先退出正在运行的 DSH 进程**；
`npm i -g` 在宿主存活时可能死锁，且中断会留下半安装状态。历史升级未撞上属运气。

### 三、`libreoffice-kit` 引擎包：主包判定为 incompatible 的完整条件

主包 `lib/index.js:1267-1302` 的判据是**两道**：① `require.resolve('<引擎包>/package.json')` 成功；
② 读 `prebuilds.json` 后校验 `manifest.version === pkg.version`、`schemaVersion === 1`、
`status === 'built'`、`platform === 'win32-x64'`，且 `pkg.version` 必须等于 `ENGINE_VERSIONS['win32-x64']`
（当前 **0.1.2**）。实测 `discoverRuntime()` / `createConverter()` 均以
`Installed LibreOfficeKit package is incomplete: @deepseek-ai/libreoffice-kit-win32-x64` 拒绝
⇒ **Office 转换（office-docx/pptx/xlsx 技能依赖）在本包修好前不可用**。
缓存里只有 **0.1.1** 的 tarball（版本不符，用不上），须取 0.1.2 完整包。
> 说明：`@deepseek-ai/libreoffice-kit` 的 Node API 版本与各平台引擎版本**独立**——0.1.2 的 API 配 Windows 引擎 0.1.2。

### 四、影响边界（澄清一个易误判的点）

官方桌面端 `<官方桌面端安装目录>` **自带独立运行时**：`resources/app.asar` 内 `dsh/package.json` =
`@deepseek-ai/dsh-desktop-runtime`，且 `dsh/node_modules/` 有 14,999 个文件。
**它不经过全局 npm**，因此本次升级不影响官方桌面端，也不影响当时正在运行的会话。
另注：官方桌面端自身在同期经 `nightly` 通道自动更新到了 `0.2.0-rc.1`
（`resources/runtime/primary-runtime/runtime.json` 实测），与本次升级版本一致。
**受影响的边界是 `dsh web` 与 miasaki 桌面壳**（二者加载全局实装）。

### 五、待办

1. **重启生效**：`dsh-cordis-host-runner` 与 `dsh-api-session-controller` 属 host 半，不重启不加载新 bundle；
   client 半刷页面即可（或由 client-hmr 热推）。
2. **实机验收**：桌面壳浮层/tooltip 定位（官方本轮修了一批 Windows 标题栏与浮层间隙）、品牌字标、
   九件补丁的可见效果；按 [`smoke-test-matrix.md`](../../dsh-miasaki-shared-docs/cross/smoke-test-matrix.md) §3.0 台账走。
3. **行为面收尾**（官方 0.2.0 侧）：Schedule 已转 opt-in bundle（如依赖自动化任务需显式启用）、
   desktop profile 新增 OTLP 上报路径（General 设置里确认偏好）、首启「预览版说明」弹窗会再弹一次。

## 2026-09-28（续八）· 修复 brand-official 补丁的 `--target` / `--yes` 解析缺陷（0.2.0-rc.1 预检连带）

**起因**：0.2.0-rc.1 升级预检（[`dsh-0.2.0-rc1-upgrade-assessment-2026-09-28.md`](../../dsh-miasaki-shared-docs/dsh-platform/dsh-0.2.0-rc1-upgrade-assessment-2026-09-28.md)）
对九件补丁逐个跑 `apply --target <副本>` 时，**本件报「已应用，跳过（幂等）」而副本始终未变**，
其余八件同命令同顺序均正常应用。

**根因** `[实测]`：`patches/dsh-client-ui-brand-official/patch.mjs:203-210` 的 `parseArgs` 拿
`args[i]` 去比 `--yes` / `--target` —— `args` 是**结果对象**，`args[i]` 恒为 `undefined`，
两个分支永不进入 ⇒ `args.target` 恒 `null`（回落 `defaultTarget()` = live 安装目录）、
`args.yes` 恒 `false`。**全仓九件补丁里只有本件这么写**，其余八件均为 `argv[i]`。

**影响**（两条）：

1. 任何以 `--target` 做隔离验证的流程（含本仓既有升级评估惯例）对本件**静默失真** ——
   live 已打过补丁时报「幂等跳过」，**看似通过而实际根本没验证**。属静默回退读取形态，
   与 `scripts/check-silent-guards.mjs` 的 R3 类同源，但藏在补丁工具里、闸门扫不到；
2. `--yes` 失效使 `unknown` 状态无法强制应用（方向安全，不会误写，但文档承诺的能力不存在）。

`patch.mjs` 头部注释（第 30 行）与 `README.md`（第 84 行）**都声明了** `--target` 支持 ——
属「文档承诺、实现失效」，故一并补注。

**修复**：两处 `args[i]` → `argv[i]`（单行 ×2）。**`EDITS` 与 baseline 零改动**。

**验证** `[实测]`：把 `baseline/client.original.js` 复制到 `_refs/` 作隔离副本，
① `status --target <副本>` 的「目标」栏由 live 路径变为**副本路径**；
② `apply --target <副本> --yes` 真正写入副本（1,863 → 8,286 B，SHA-256 `821DD9B3…` **与记录一致**）；
③ live 安装目录 SHA-256 前后一致，**未被误写**。

**连带订正**：2026-09-25 那份升级评估用的是同一方法，其对本件的「预检通过」证据同样不可信
（**最终 live 状态无误** —— 该件在 rc.2 上确已 apply 成功；存疑的是当时的验证链）。

## 2026-09-28（续七）· 免费模型池迁出本线 → 独立第九线（更名 + 信任围栏）

**本线插件数 5 → 4**：`plugins/dsh-free-model-pool/` 整体 `git mv` 到
[`../../dsh-miasaki-free-model/`](../../dsh-miasaki-free-model/)（**9 个文件全部被 git 识别为重命名**），
独立成第九线并在同批更名 `dsh-free-model-pool` → `@miasaki/dsh-free-model`（路由前缀
`/freepool-api/*` → `/freemodel-api/*`，槽 id `free-model-pool` → `free-model`）。

**迁出理由**（三条撞在同一个判断上）：① 它做的事（免费模型发现 / 能力画像 / 显式写入配置）
与桌面壳无关 —— 与用量统计 2026-09-26 迁出的处境同构；② 名字装不下新定位（目标从"扫自配平台"
扩到"多来源聚合"，要收编免 Key 车道）；③ **一条真实安全债**：4 条 exact 路由不经过内核
`/api` 准入链，而 `/apply` 是写配置动作 —— 迁出同批用 `lib/trust.js` 补上围栏。

**本线侧的同步改动**（迁出的连带面，逐条）：

| 位置 | 改动 |
|---|---|
| `README.md` 的池章节 | 改为「**已迁出本线**（2026-09-28）」指路页；旧安装说明划删除线并指向新线 |
| `README.md` 目录树 | 删掉 `plugins/dsh-free-model-pool/` 一行（插件数 5 → 4） |
| `plugins/dsh-model-probe/README.md` | "与 `dsh-free-model-pool` 的 apply 有本质区别" → `@miasaki/dsh-free-model` |
| `plugins/dsh-model-probe/lib/index.js` | 注释里的路径 `plugins/dsh-free-model-pool` → `dsh-miasaki-free-model` |
| `plugins/dsh-model-probe/test/settings-read.test.js` | 同上（注释） |
| `patches/dsh-client-ui-settings-models/README.md` | 指向 `lib/client.js` 的路径更新为新线 |

**本仓库级同步**（不属本线但同批）：`verify-all.mjs` 的 `LINES` 加 `free-model`、原 desktop 类的
4 个免费模型池检查项迁入 `planFreeModel()`（连同新增的 trust / client-bundle 两项共 **7 项**；同日晚 M1 起为 **10 项**）；`check-doc-versions.mjs` 台账加第九线；
`silent-guard-baseline.json` 的冻结项路径同步；根 `README.md` 八线 → 九线。

**验证** `[实测]`：`verify-all free-model` **7/7 PASS**（含同批新增的 client-bundle 4 例）、`verify-all repo` **3/3 PASS**；
新线单测 trust 15 例 + routes 5 例 + settings-read 10 例全绿。完整记录见
[`../../dsh-miasaki-free-model/design/CHANGELOG.md`](../../dsh-miasaki-free-model/design/CHANGELOG.md)。

## 2026-09-28（续六）· 入库整理：产物闸门接入 + 当前态台账订正

**本条不含功能改动**——是这批积压改动的收尾整理（用户指令「更新文档，整理文件，提交推送」）。

### 一、`dsh-computer-use` 产物接入语法闸门（desktop 35 → **40** 项）

`plugins/dsh-computer-use/lib/*.js` 是上游 orb 工具链的 tsdown 产物（本仓无源码，见该目录
README），此前**没有任何闸门**——它是唯一无闸门的已装机插件，而产物损坏在实机上的表现
只是「工具不见了」。现按 `dsh-model-probe` 同形补 5 条 `node --check`。

**动态枚举而非硬编码文件名**：chunk 名带内容 hash（`backend-DNT4VCU7.js` 之类），重新编译即变，
硬编码＝静默断链（本仓 2026-09-10 教训）；目录缺失时该检查**显式失败**，不静默跳过。

### 二、静默守卫闸门：本批新增命中就地闭环（命中 64 → 60，新增 0）

`check-silent-guards` 在本批改动上判红 4 处，逐条处置：

| 命中 | 判定 | 处置 |
|---|---|---|
| `patches/dsh-client-ui-{sidebar,brand-official}/rebuild-baseline.mjs` 的 `catch { /* 继续向上找 */ }` | **探测逻辑**，非吞错：逐级向上（≤8 层）找 `@deepseek-ai/dsh` 安装位置，全找不到时返回 null，调用方**显式打印**「未能从安装目录读出，请手动填写」 | 就地写 `// guard-ok: <理由>`（与既有 5 个同构文件的区别：那 5 个是基线存量，本轮**新建**的应就地决策而非进基线） |
| `plugins/dsh-computer-use/lib/code-agent.js` 两处 `if (!existsSync(base)) return base` | **R1 规则局限下的误报**：那是 `uniqueDirectory()` 的「目标目录名可用性探测」——`existsSync` 为假即「名字可用」，是函数核心语义，与「输入缺件却继续跑」不同族 | 闸门新增 `SKIP_PATH_PREFIXES`（按目录排除**外部编译产物**），该目录同时以上面的语法闸门作**替代检查**——排除而不加替代检查＝把风险藏起来 |

`SKIP_PATH_PREFIXES` 是新机制（此前只有按目录名的 `SKIP_DIRS` 与按文件的 `SELF_SKIP`）：
它排除的是「本仓无源码、由外部工具链产出、重新生成会整体覆盖」的产物——就地写豁免会被下次
编译冲掉，属可预测的复发。**新增排除项必须同时给出替代检查**，这条写进了闸门注释。

### 三、当前态台账订正（本条最琐碎但最该做）

| 位置 | 原值（失真） | 实际（本轮实跑） |
|---|---|---|
| `README.md` 静态回归行 | 35 项 / `patch verify` ×7 / `cargo test` 90 例 | **40 项** / ×8 / **100 例** |
| `design/ARCHITECTURE.md` 构建链 | `cut-frames.mjs` 只写「whale 拆 idle.gif」；`inverse-states.mjs` 写「需 `raw/blue-*.png`」 | whale **图集切 7 行** + 立绘帧序列；源为 **`raw/canon-*.png`**（背景色四角采样） |
| `README.md` 目录树 | 缺 `plugins/dsh-computer-use/` 与 `src-tauri/src/pet_native/xform.rs` | 均补 |
| `README.md` 补丁脚本说明（两处） | 「`rebuild-baseline.mjs` 仅存在于部分补丁目录」 | 8 个补丁目录里**只有 `dsh-client-ui-attachment` 没有**（其重建在 `patch.mjs rebuild` 子命令里，功能不缺） |

> **`raw/blue-*.png` 的删除**：活脚本零引用（`inverse-states.mjs` 已改指 `canon-*`），旧源
> 12 MB 归档在 `_refs/pet-asset-audit-2026-09-28/legacy-raw/`（gitignore 区，不入库）。
> `canon-*.png` 是**构建链输入**（`cutout()` 的唯一输入 + `check-pet-assets.mjs` 登记的再生源），
> 入库；`whale/frames/` 46 帧是切图产物，按 `kurumi/frames/`（57 帧已入库）的既有约定同样入库。

**验证**：`node scripts/verify-all.mjs desktop` = **40/40 PASS**（`cargo test` 100 passed / 0 warning）；
`node scripts/check-silent-guards.mjs` = 新增 0 / 可回收 0；全量 `verify-all` 见根 README 的 2026-09-28 基线。

**顺带记两条实机提示（未处理，如实登记）**：① `check-pet-assets` 对 kurumi 与 whale 各报一条
「源 `spritesheet.png` 比派生帧新」——但两个图集的内容与 HEAD 一致（`git status` 无 M），
判定是 mtime 噪声、非断链，故**未重跑切片**（重跑有制造无关二进制 diff 的风险）；若实机见帧
不匹配，重跑 `node scripts/cut-frames.mjs` 即可。② 部署目录 `C:\ProgramData\MiasakiApp\`
的新鲜度判据（exe 时间戳 / `pet.log` 的 `whale_rows=7`）已入回归矩阵 §3.2.1。


## 2026-09-28（续五）· L1 绘制层动效落地（呼吸 / 摇摆 / 挤压）+「昨天的新素材没上屏」根因

**本条两件事：一件是用户点名要的动效，一件是它的前提——素材根本没送到屏幕上。**

### 一、先修前提：昨天的新素材一个都没生效（部署目录的陈旧外置素材把内嵌新素材遮蔽了）

**现象**：9-27 接入的 whale 图集（46 帧）、9-28 重画的反转狂三白军装三态，
以及 9-27 的 L0-1「散步按方向选行」/L0-2「r7 坐姿工作态」，在实机桌宠上**全部不可见**。

**根因（两条叠加，缺一不成灾）**：

1. `assets.rs::read()` 的策略是「**磁盘 `ui/`（EXE 旁）优先，编译期内嵌兜底**」；
2. 部署目录 `C:\ProgramData\MiasakiApp\ui\pets\` 停留在 **8-31**（`frames.json` 1920B，
   无 whale 行集；`inverse\states\*.png` 是黑裙旧造型；`whale\frames\` 根本不存在），
   而 `dist\` 从未在 9-27/9-28 的素材改动之后重新构建过（exe 停在 **9-26 12:47**）。

于是**磁盘的旧 `frames.json` 赢了内嵌的新版**：`load_frames` 里 `whale.rows` 取不到 ⇒
`whale_rows` 为空 ⇒ whale 回落三态立绘（L0-3 整条链接不上）；inverse 继续读旧立绘。
这**不是**构建脚本的锅——`deploy-local.ps1` 用的是 `robocopy /MIR`（镜像，含删除多余文件），
问题在于**源 `dist/` 本身没更新**。

**修复**：`npm run build` → `npm run deploy`（部署时 `-Force` 结束占用实例）。

**教训（写进纪律）**：**「磁盘优先」策略要求部署目录与源码同批刷新**。
素材改完只跑切片脚本、不重建不部署，等于没改——
这条与 2026-09-28（续三）的「素材派生物要顺着构建链一起重跑」是同一族的两个面：
那次漏的是**同一条链的下游**（徽章），这次漏的是**整条链的末端**（部署目录）。
自查判据：`Get-Item C:\ProgramData\MiasakiApp\Miasaki.exe` 的时间戳必须晚于最后一次素材改动。

### 二、L1 绘制层动效落地（M1 呼吸 / M2 摇摆 / M3 挤压脉冲）

设计见 [`pet-v5-motion-plan.md`](pet-v5-motion-plan.md) §3，用户本次拍板范围为 **M1–M3（不含 M4 拖动尾随）**。

| 项 | 内容 | 宿主 |
|---|---|---|
| **M1 呼吸** | ±2px（图集行）/ ±3px（立绘），周期 3.2s | **全部静止姿态**（此前仅 `idle`/`wait`） |
| **M2 摇摆** | 绕底边中心 ±2°，周期 5.6s、与呼吸错相 | `idle`（长静置）/ `run`（打字起伏）；inverse 的 `idle`/`work` 立绘 |
| **M3 挤压** | 220ms 单脉冲，`sx=1+0.10·sin(πp)`、`sy=1−0.15·sin(πp)` | Done 庆祝、jump 落地 |

**新增 `src-tauri/src/pet_native/xform.rs`**（纯逻辑，无 Win32 依赖，10 例单测）：
变换数学（`DrawXform` 正向/逆向/包围盒）+ 动效相位（`breath_offset`/`sway_angle`/`squash_scales`）。
`blit_center_bottom` 改为**逆向映射采样**：目标像素 → 相对底边中心 pivot 的偏移 → 逆变换 →
未变换框内坐标 → 源图双线性采样（逆向映射从结构上消除旋转空洞）。

**三处设计判断（都写进了代码注释，避免后人重推）**：

1. **motion-plan §3.3 的「命中判定必须与绘制同批改造」在本仓不成立**（订正）。
   那条约束是参考实现的前提——它为每种元素单独维护 mask，旋转后 mask 与画面脱钩。
   我方 R2 的 `is_transparent_at` 查的是**最终合成缓冲** `buf`，变换在写入时就已完成，
   命中天然跟随绘制。**本轮对命中路径零改动**，这是架构红利不是遗漏。
2. **摇摆的布局余量按「最大角」而非「当前角」预留**。若按当前角补偿 pivot，
   底边基线会随相位上下浮动，摇摆就变成「边弹边摆」；固定余量 ⇒ 只有姿态在摇。
3. **挤压期间强制关摇摆**。两者叠加是横向最坏情况（包围盒 282px vs `WIN_W` 286，仅余 4px），
   几何上放得下但余量太薄，且观感是「歪着压扁」——取保守口径，单测钉住这条依据。

**首版缺陷与纠正（值得记）**：包围盒最初写成**对称**解析式（`±(sx·w/2·cosθ + sy·h·sinθ)`），
被新单测当场证伪——**横向是不对称的**：底边只随旋转平移 `±sx·w/2·cosθ`，
而顶边（相对 pivot 的 y=−h）整体还横移 `sy·h·sinθ`，正角右移、负角左移。
同一轮还纠正了另一个误判：**包围盒不必包含未变换的原框**（`sy<1` 压缩时顶边下移是对的），
真正的硬判据是「**不裁内容**」（框内任意点的正向变换都落在包围盒内）。
现实现改为逐角求解（每帧一次，不在像素循环里），单测同时验「不裁内容」与「最小性」。

**验证**：`cargo test --bin miasaki` = **100 passed / 0 warning**（原 90，新增 10）；
`node scripts/verify-all.mjs desktop` = **35/35 PASS**；构建链零新增 GDI 对象、采样就地写 `buf`。

## 2026-09-28（续四）· 顶栏「后台任务」展开栏点不开 —— headerActions 把自己的弹层裁掉了

**事件**：用户报「miasaki 桌面端顶栏的后台运行项目展开栏打不开」——点任务控件没任何反应。

**归因（逐环实测，非推测）**：

1. DSH 0.1.7 新增的「后台任务」列表来自 `@deepseek-ai/dsh-client-ui-jobs`，它把触发器与弹层注册到
   `conversation.session.header.actions` 槽（`order: 20`）；
2. 官方会话头把槽内容**直接**渲染进 `headerActions` div（`children: renderSlot(...)`）——**没有 portal**；
3. 该弹层是普通绝对定位子元素：`.QsffPG_root{position:relative}` +
   `ul.QsffPG_menu{position:absolute;top:calc(100% + 5px);z-index:100}`；
4. 而本项目 2026-09-10 的会话头补丁给同一个容器加了 `overflow-x:auto; overflow-y:hidden`
   —— 非 `visible` 的 overflow **必然裁剪后代**（绝对定位后代照样裁）。

于是点击后 `aria-expanded` 变 `true`、DOM 里确有那个 `<ul>`，屏幕上却是空的。
**这是两条既有决策的相撞**：补丁假设「headerActions 里只有内联控件」，0.1.7 的 jobs 包假设
「headerActions 不裁剪」——两条假设各自都合理，撞在一起就是「点了没反应」。

**修复**（`patches/dsh-client-ui-conversation/patch.mjs`，唯一一次 `EDITS` 非零改）：补一条
`.wSkVaW_headerActions:has([aria-expanded=true]){overflow:visible}` —— **仅在控件展开期间放行溢出**，
其余时刻照旧裁剪。不选「把 jobs 弹层 portal 化」的理由：那是改官方包、每版重打，且只修好这一个控件；
`:has()` 是面向**全部插件**的一次性兜底。

**实测证据**（真实 miasaki 实例 3080 + 真实会话头 `wSkVaW_headerActions`，弹层 CSS/DOM 取自 jobs 产物原文）：

| 状态 | 容器 overflow | 弹层可见比例 | 命中测试 |
|---|---|---|---|
| 修复前 | `auto/hidden` | **0**（119px 全被裁） | false |
| 修复后·展开 | `visible/visible` | **1** | true |
| 修复后·收起 | `auto/hidden` | — | — |

另记一条**反直觉的部署事实**：DSH host **不缓存**前端 bundle（改完 `lib/client.js` 后新开的页面
直接拿到新字节，`&rev=` 随之变化）⇒ **client 侧补丁刷新页面即生效，无需重启后端**；
host 侧补丁（cordis-host-runner、图片准入）仍需重启。

**事故与加固（本条最该记住的部分）**：首版把规则写成 `[aria-expanded="true"]` ——
本包的 CSS 常量是**双引号字符串**（`const css$4 = ".wSkVaW_root{…}"`），裸双引号**提前终止了字符串
字面量**，整个 `client.js` 变成语法错误。后果是 host 立刻向所有客户端下发坏 bundle，页面
`Failed to load plugins` 全量白屏；而 `node patch.mjs verify` **照样 PASS** —— 因为它的 SHA 自证只回答
「重建产物 == 记录产物」，对「产物是否还是合法 JS」一言不发。约 3 分钟内定位并 `revert` 恢复，
再以无引号写法（`[aria-expanded=true]`，CSS 对合法标识符值允许不加引号）重打。

**新增守卫**：`patch.mjs` 的 `verify` 与 `apply` 均调用 `assertParsable()`（`new Function(产物)`），
语法错误在**写盘前**显式失败。反向测试已做：换回含引号写法 → `verify` 以
`产物语法校验失败：Unexpected string` 退出码 1 失败。跨补丁审计：其余 8 个本体补丁（含 dual-model 的
图片准入）产物语法均 OK、状态均 patched、`EDITS` 内无裸引号，本事故仅此一处。

**验证**：`node scripts/verify-all.mjs desktop` → **35/35 PASS**（patch verify 已并入）；
补丁 `verify`/`status` 均 PASS，安装目录 SHA-256 `668FD5F0…` 与记录一致。
实机端到端由一次性 CDP 脚本闭环（规则判据 + 真实会话头三态：未展开 `auto/hidden` → 展开
`visible/visible`+弹层完整可见 → 收起复原），探针脚本用完已删（`_refs/probe-jobs-popover/`）。

**影响面**：补丁打在全局安装的 DSH 上，**本壳与浏览器 GUI、官方桌面端同时受益**；
用户侧只需刷新页面（桌面壳重启非必需）。

## 2026-09-28（续三）· 反转狂三：deep 刀尖收进画面 + 主题徽章同步重出

**背景**：续二留了两项「已知未修」——① deep 态军刀刀尖切到画面右上边缘；② `ui/icons/theme-inverse.png`
主题徽章仍是旧造型。本条把两项一并核销。

**① deep 重画**：前两次在 prompt 里明写「禁止刀尖出画」均告失败——模型画「举剑」有把剑身顶出画布的
固有倾向。本次改为**改持刀方向**：军刀不再举向斜上方，改为斜向下垂在身侧、刀尖指向画面内下方。
四边留白实测（`_refs/scripts-archive/check-edge.mjs`）：右侧 **18px → 55px**，四周不再有任何一边
贴到 2px 以内。`states/deep.png` 由 397×540 变 386×540，spritesheet 由 1054×540 变 1043×540。

**② 徽章重出**：徽章不是单独画的——它的源就是 `ui/pets/inverse/states/idle.png`，由
`scripts/make-icons.mjs` 的自适应头部定位裁切而成。续二换了 idle 却没重跑该脚本，所以徽章停在旧造型。
重跑后 `theme-inverse.png` 由「旧黑裙造型」变为「白军帽 + 金冠 + 左红右蓝异色瞳 + 破碎血红环」；
同批输出的 `theme-pure.png` / `theme-zafkiel.png` / `app.png` 三张 hash 未变，确认脚本幂等、无误伤。

**教训**：**素材派生物要顺着构建链一起重跑**。`states/idle.png` 是「三态立绘」与「主题徽章」两条链的
共同输入，换素材时只重跑前者就会漏掉后者——这是 2026-09-10「删素材前必查脚本输入」那条纪律的延伸。

**验证**：`node scripts/check-pet-assets.mjs` → PASS（警告 0 条）；三态铺浅蓝底逐张目检，无白边残留，
异色瞳方向三态一致（画面左红、画面右蓝）。

## 2026-09-28（续二）· 反转狂三立绘按原作造型重画（白军装三态）

**事件**：用户指出「现在的反转狂三完全不还原」。逐张读图 + 联网核对原作设定后确认：
`ui/pets/inverse/` 的素材其实是「**只把发色改白的正常狂三**」——黑色哥特萝莉裙、金色
钟表眼、金齿轮配饰全部保留，而这三样恰是反转形态该换掉的特征（原作反转形态为**白色军装 +
军帽／王冠 + 左蓝右红异色瞳 + 短枪与军刀**）。素材本身没被处理链画歪：`raw/blue-*.png`
与 `states/*.png` 逐张一致，问题在造型设定。

**修复**：以旧 `states/idle.png` 作**身份锚点**（只保脸型 / 头身比 / 绘画语言），走 `image_edit`
图生图重画三态；先出定妆图确认造型，再批量出 idle / work / deep。源图更名
`raw/canon-{idle,work,deep}.png`（白底，替代蓝底 `blue-*.png`；旧源归档
`_refs/pet-asset-audit-2026-09-28/legacy-raw/`，12 MB → 1.2 MB）。`pet.json` 描述同步改写为
「纯白长发、白色军装,左蓝右红异色瞳;一手短枪一手军刀」。

**顺带修掉的既有不一致**：

- `scripts/inverse-states.mjs` 的背景识别原写死「深蓝纯色（B 显著占优）」。换白底后**一个背景
  像素都认不出**，flood-fill 无种子、bbox 退化成整张画布，输出带底白图 → 改为**四角 12×12
  采样取中位数 + 通道差容差（BG_TOL=8）**，深蓝底 / 纯白底都能吃；与背景同色的前景（白军装、
  白发）靠轮廓描边 + flood-fill 连通性隔离，实测未漏吃。
- `scripts/check-pet-assets.mjs` 的再生源清单仍写 `raw/blue-*.png`，素材改名后误报 3 项 FAIL
  （「删改素材必须同步脚本输入」那条 2026-09-10 教训的同型复发）→ 同步为 `raw/canon-*.png`，
  并在该处加交叉引用注释。
- `spritesheet.png` 停留在 396×208 旧版（states 已升到 540 高，属 v1 遗留断层）→ 重拼为 1054×540。

**验证**：`node scripts/check-pet-assets.mjs` → **PASS**（三态在位、警告 0 条）；三态铺浅蓝底
逐张目视，**无白边残留**、异色瞳方向三态一致（画面左红、画面右蓝）。

**已知未修**：① deep 态军刀刀尖切到画面右上边缘——模型画「举剑」的固有倾向，连续两次 prompt
明确禁止仍复现；② `ui/icons/theme-inverse.png` 主题徽章仍是旧造型，未同步重出。

## 2026-09-28（续）· 品牌徽标 HARNESS → miasaki 部署名补丁（第八处本体补丁）

**事件**：用户对侧边栏左上角品牌行（鲸鱼 + deepseek 字标 + 黑胶囊
「HARNESS」）提出「把这个改成 Miasaki 怎么样」——只替换胶囊徽标文字。

**归因**：`sidebar.brand.name` slot 的官方 occupant（brand-official）渲染
`BrandWordmark{includeMark:false}`（primitives 唯一实现，纯 SVG：8 字标
path + 胶囊 rect + 7 个 HARNESS 转曲字母）。single slot 后注册者胜出，官方
预留了部署替换通道。

**修复**：新增运行时补丁 `patches/dsh-client-ui-brand-official/` —— 2 条
锚点编辑：插入 `MiasakiBrandName`（字标 8 path 与官方**逐字节一致**，胶囊
rect 几何不变，徽标 HARNESS → MIASAKI 用 SVG `<text>` + 官方同款反色
token）+ `OfficialBrandName` 改渲染它。鲸鱼 mark 不动。选补丁而非新插件：
生效链路短（client-hmr/刷页面）、复用既有补丁基建、无需宿主重载 profile。

**验证**：`patch.mjs verify` PASS（1863 B → 8286 B，SHA `821DD9B3…`）；
已 apply（`.dsh-bak` 备份就位）；verify-all desktop 35/35 PASS；用户实机
截图确认生效。字标保真经 Edge 无头双 svg 对照证明（「deepse」与「k」
之间的间隙是官方 wordmark 原几何，非补丁引入）。教训：8 个 path 曾人工
转写静默错 2 处，改为程序化提取 + 逐字节 diff 后才放行。设计文档
`2026-09-28-miasaki-brand-wordmark.md`。

## 2026-09-28 · 侧边栏头部悬浮提示 portal 化补丁（第七处本体补丁）

**事件**：用户实机报告「鼠标悬浮在左上角时，悬浮提示会被遮盖」+ 两张截图。
截图实测：侧边栏头部 brand 行右侧的「新建会话」tooltip（side 默认 right）
从侧边栏列探入中栏时被后绘制的中间列内容盖住/裁掉（仅余 3px 弧条）。

**归因**：SidebarRoot 头部 6 处 Tooltip 均不带 `portal`，内联渲染在 logoRow
（overflow:hidden）里；侧边栏子树整体早于中间列入栈，中栏会话头的
`container-type:inline-size`（titleRow）/`z-index:1`（tabs）等叠加上下文
把 z-index:100 的内联气泡压在下面。web profile 五个社区插件、官方常驻
z-index 层级、0.1.6 源码回归比对均已排除。

**修复**：新增运行时补丁 `patches/dsh-client-ui-sidebar/` —— 6 处 Tooltip
各加 `portal: true,`（官方逃生通道：气泡改挂 body，z 1100），几何与交互零
变化；`patch.mjs verify` PASS（SHA `655ED7D5…`，+116 B，语法闸门过），已
apply 到全局安装（0.1.7-rc.2，status=patched，刷页面即生效）。设计文档
`2026-09-28-sidebar-tooltip-portal.md`；verify-all desktop 线 +1 项。

## 2026-09-27（续五）· Computer Use 正式装入 miyasaki profile（五点拍板全确认）

- **拍板（用户「五点全是」）**：触发器三件套（长按主+右键+热键 Ctrl+Alt+D）；展示态 dot 不常显；
  ask_user 气泡按钮+抽屉卡片并存；截图缩略图首版不渲染；梯 1 先落地。已记录入设计文档 §6
- **正式装机**（环境文件 `~/.dsh/profiles/miasaki/`）：`install.ps1 -Profile miasaki` 建 9 组 junctions
  （插件 link + 依赖直链）；manifest `dependencies`（`link:`）+ `dsh.profile.bundles`（末位）登记
- **零重启静态验证**：`dsh --profile miasaki --dump-config` → bundle 层 `# == @miasaki/dsh-computer-use`、
  preset insert **一次无重复**、零 error（对比 cu-test 期 --patch 双份 insert 的教训：正式化走 bundles 单通道）
- **生效条件**：patch 层启动时读取 ⇒ **用户重启壳后生效**；L3 实机验收清单（7 步，只读→写入→背景轨）
  已写入插件 README。HID 输入类工具在 L3 前保持未触发态（普通会话无 GUI 工具，preset 隔离）

## 2026-09-27（续四）· Computer Use 地基验证（L1+L2 全绿）+ v4 设计文档立档

**事件**：调研 [deepseek-harness-orb](https://github.com/mini-yifan/deepseek-harness-orb)（dsh 0.1.7 非官方
fork，Electron 悬浮球产品）→ 用户拍板**「集成到桌宠、不另做球」**→ 落 v4 设计文档
（`2026-09-27-pet-v4-computer-use.md`，三梯度：①遥控器+状态镜 ②任务抽屉（WebView2 小窗挂在桌宠上）
③搁置的气泡动态文本；五拍板点待用户）→ 地基验证实测收官。

**新增自制插件 `plugins/dsh-computer-use/`**（`@miasaki/dsh-computer-use`，host-only）：

- 上游 `packages/experimental/tool-computer-use`（lock commit `72f1d73`，npm 不发布、官方 rc.2 不带）
  源码构建落 lib：`_refs/orb-computer-use/orb` 全量 checkout + toolchain（_refs，不进仓）；
  tsc（paths 映射零 install，TS6059 rootDir 噪音不阻断 emit）→ tsdown 三 entry bundle
- patch 唯一相对上游改动：tool 条目 name 改指本插件（`./code-agent` 子路径经 exports）
- **解析链实证（本轮最实的坑）**：bundle 的 bare import 解析基点是 **lib 的 realpath**（仓内插件目录），
  profile junctions 不生效 ⇒ `install.ps1` 在**插件自身 node_modules** 建 junctions 直链全局 dsh 树
  （单实例；pnpm 副本双实例风险规避）。probe（createRequire 锚定 profile）复现并验证

**验证（隔离 profile `cu-test`，sessions/storages root 隔离，bundles=base+web-app+本插件）**：

| 层 | 结果 |
|---|---|
| dump-config preset insert | ✅ plugins 列表齐（tool-todo/present 为 preset 默认工具集自动补齐） |
| probe-import | ✅ 117ms 加载，`name/inject/apply` 契约齐，koffi 原生加载过 |
| cu-test web boot | ✅ 19388 起停正常、日志零 error（preset-registry eager register，失败仅 log） |
| probe-backend | ✅ GDI 截屏 838KB PNG（2166×1322 实图核对）、inspectForeground 前台抓取正确 |

**遗留**：HID 输入类工具（click/input_text/hotkey…）待 L3 实机会话验收；正式 `miasaki` profile
未装（五拍板点：触发器/dot 常显/作答面/缩略图/梯 1 先行）。探针脚本 `_refs/orb-computer-use/probe-*.mjs`。

## 2026-09-27（续三）· 桌宠 L0 接线：散步按方向选行 · r7 改派工作态 · whale 图集接入

**事件**：桌宠线规划评审（L0「零素材接线」/ L1「绘制层动效」两层）。侦察确认四条接线缺口，
**均属「已切好的素材没接上线 / 已上线的不动」，不是素材缺失**——这也是本轮全部改动零新增美术的原因。

**一手证据**（含本次逐行视觉核验，非推断）：

| 事实 | 位置 |
|---|---|
| `Action::Wander { dx }` 的 `dx` 在行选择处被丢弃、恒返 `"run"` ⇒ `runRight`/`runLeft` **16 帧**（早已切好并登记在清单里）**从未播放** | `pet_native/model.rs::slot_row` |
| kurumi `r7`（行名 `run`）= **坐姿敲笔记本**；而 `Thinking` 态播 `idle`（"静默守候"）⇒ 工作态与待机视觉无差别 | `ui/pets/kurumi/frames/r7c*.png`、`model.rs::pick_state_row` |
| whale `spritesheet.png` = **8 列 × 11 行**（79 格非空）完整图集，而 `cut-frames.mjs` **只拆了 `idle.gif`** ⇒ 图集零使用 | `ui/pets/whale/`、`scripts/cut-frames.mjs` |
| 闸门把 `runRight`/`runLeft` 声明为"Rust 侧可产出"（与代码不符），且拿同一份行名去比对 states 型主题（两套行名空间不同源，报出来的全是噪声） | `scripts/check-pet-assets.mjs` |

**一处必须先建立的新认知**：**图集行号是生成模板的约定，不是跨主题语义契约**。逐行核验实证——
kurumi `r7` = 坐姿打字，whale `r7` = 站姿待机；whale `r8` 是待机而非 kurumi 的 `review`；
连 r0 的帧数都不同（7 vs 6）。故 `cut-frames.mjs` 里原来的全局 `ROW_NAMES` **只对 kurumi 成立**。

**实施（四条，全部零素材）**：

1. **L0-1 散步按方向选行**：`slot_row` 依 `dx` 返 `runRight`/`runLeft`；挂槽时复位 `frame_idx`
   （否则左右反转时相位延续，回头瞬间步态错位）。新增单测 `wander_picks_row_by_direction`。
2. **L0-2 r7 改派工作态**：`pick_state_row(Thinking)` 由 `idle` 改 `run`。v3 当时取 idle 是
   「无可用素材」的妥协，现按语义直译（Thinking 的来源正是官方 `running` = agent 真在干活）；
   同时 `run` 行**不再**被散步占用（L0-1 已把散步移走），一行两义的问题一并消除。
   既有单测 `busy_beats_gesture_and_ambient` 期望值随之变更（**契约变更，非回归**）。
3. **L0-3 whale 图集接入**：`cut-frames.mjs` 引入**每主题行名表** `ATLAS_SPECS`，whale 切
   **r0–r6 共 7 行 46 帧**（实测 2.31 MB；r7–r10 是待机变体群，留 L2）；`frames.json` 里 whale
   变 `kind: atlas` 的 **rows + states 并存**形态（图集行 + `deep` 强度立绘）；`build.rs` 补上
   **`pets/whale/frames` 内嵌通道**（此前只内嵌 `states/`，图集切了也进不了 EXE = 静默断链）；
   `image.rs` 把回退链抽为 `Frames::atlas_row`（kurumi/whale 共用），`window.rs` 绘制分流为
   「whale 有行集 ⇒ 走行选择；`intensity == deep` ⇒ 保留立绘覆盖；inverse ⇒ 维持三态立绘」；
   **散步准入同时放宽**——由「`mode == "kurumi"` 专属」改为 `Frames::can_wander(mode)`
   （该主题是否具备 `runRight`+`runLeft`），whale 因此**第一次可以散步**，inverse 恒 false
   （否则会"平移但只能播 idle"的滑步假位移）；
   `pet.log` 首帧自证新增 `whale_rows=`（0 = 图集未内嵌，运行时回落立绘，实机判据）。
4. **L0-4 闸门订正**：`RUST_ROWS` 拆为 `STATE_ROWS`（pick_state_row）+ `ACTION_ROWS`（slot_row
   ∪ ambient 池）；`references()` 支持 rows 与 states 并存；states 型主题不再做行名比对（改为如实
   说明"行名空间不同源"）；whale 的 `spritesheet.png` 登记为再生源。

**实测差异（预期，非缺陷，单测钉住）**：whale 图集无 `run`/`review` 行 ⇒ 它的 `Thinking` 落到
`idle`（r7 是站姿待机，没有"坐姿工作"这一姿态）、`Done` 庆祝落到 `idle`（回退链序 idle → wave）；
Done 的可见信号由 10s 完成气泡承担，真正的庆祝表达留给 L1 的挤压脉冲（零素材）。

**构建链安全（先验证再动）**：`cut-frames.mjs` 是全量重生成，落地前实测**重跑后 kurumi 57 帧 +
whale idle 6 帧 + frames.json 共 66 个文件逐字节一致**（幂等）⇒ 本次只产生"新增 `whale/frames/`
+ `frames.json` 增量"，未波及任何既有素材。

**验证（本机）**：`cargo test --bin miasaki` = **90 passed**（原 88：新增 4、合并 2）；
`node scripts/verify-all.mjs desktop` = **33/33 PASS**（含资产链闸门，警告 0）。
实机走查项（散步朝向 / 工作态坐姿 / whale 六态）见设计文档 §7。

**设计文档**：[`design/pet-v5-motion-plan.md`](pet-v5-motion-plan.md)——含 L1 绘制层动效
（呼吸 / 摇摆 / 挤压拉伸 / 拖动尾随）的完整设计与**「命中判定必须与绘制同批改造」**这条硬约束。

## 2026-09-27（续二）· 分组账本按 profile 隔离 —— 修「重启后会话没丢、却整批掉进未分组」

**事件**：用户报「重启后虽然会话没丢失，但是分类错了，自动丢到未分组里面去了」，并追问隔离到底是怎么做的。

**根因：9-26 那次隔离只做了一半。** 会话**正文**换到了 `profiles/miasaki/sessions`，但侧边栏的
**工作区分组账本**属于另一个子系统 `storage-json`，官方默认 root 是 `!!js dshHomePath('storages')`
⇒ `~/.dsh/storages/workspace.json` —— **仍是 home 级共享、被三个实例同写一份**。而 `dsh-workspace`
的归组判据是三条同时成立：①账本登记了该会话；②本实例能读到它的 header；③`realpath(header.cwd)`
等于 `workspace.path`。其中 `sessionIds` 是**实时过滤**的 getter（`lib/types/entity.js:51`），
于是别的实例登记进来的会话在本 profile 读不到 header ⇒ 被过滤 ⇒ **掉进「未分组」**。更麻烦的是
账本 `initialized:true` 之后**不再全量回填**（`lib/index.js:385-388`），跨 root 登记一旦发生就永久留痕。
日志形态：`filtered session '<id>' from membership: session header is missing`（本机
`~/.dsh/logs/startup-2026-09-26T03-24-03.308Z-*.log:297` 即有此例）。

**修复前的账本状态（实测）**：

| 事实 | 数值 |
|---|---|
| `profiles/miasaki/sessions` / `~/.dsh/sessions` | 242 / 272 个会话（交集 231、仅 profile 11、仅全局 41） |
| 全局账本实际登记 | **仅 6 条**（dsh-miasaki 5 + <工作区-1> 1） |
| 其中只在全局 root 的 | `session-97e73994…`（21:26 正在写）、`session-b689020a…` —— 在本壳里必然 header missing |
| ⇒ 本壳修复前的可见分组 | dsh-miasaki 仅 3 条、<工作区-1> 1 条，**其余 238 条全落「未分组」** |

**实施**（只加一处配置；官方 `desktop` profile 与 `web` profile 零改动）：

- `~/.dsh/profiles/miasaki/cordis.patch.yml` 追加 `storage-json` 条目：
  `config.root: !!js dshHomePath('profiles', 'miasaki', 'storages')` —— 本壳自此拥有自己的
  分组账本与会话投影缓存。**新账本不存在 ⇒ `initialized:false` ⇒ 启动时 `replaceHeaderIndex` +
  `bootstrap` 按会话 cwd 全量回填**，分类自动恢复（无需任何手工整理）；
- **归档/置顶意图迁移**：全局账本 11 条 `archivedSessionIds`（核对 11/11 在本 profile 存在）合并进
  新账本，`--merge-intent` 幂等去重，`initialized` / `workspaceIds` / `tables` 原样保留；
- 备份：`_refs/audit-2026-09-27/backup/`（patch + 全局账本 + projcache，带时间戳）。

**验证（实机，非推演）**：

| 项 | 判据 | 实测 |
|---|---|---|
| 配置生效 | 新 root 是否生成自己的账本 | ✅ 改配置 **21:43:44** → 账本 **21:43:47** 出现（运行中的壳热重载该配置，3 秒内生效） |
| 全量回填 | 242 个会话按 cwd 归组 | ✅ 归位 **237**：dsh-miasaki **227** / <工作区-1> 7 / <工作区-2> 2 / <用户主目录> 1 |
| 余 5 个未归组 | 其 `cwd` 目录是否还在 | ✅ **全部已不存在**（Prism / 新建文件夹 / 正大 / 临时目录）——官方按 `realpath(cwd)` 归组，目录没了本就不归组 |
| 归档迁移 | 合并后账本字段 | ✅ `archived 0 → 11`，`initialized=true` 与 4 个工作区原样保留；脚本写后读回、schema 校验 PASS |
| 隔离对侧 | 全局账本是否还被本壳写 | ✅ mtime 停在 **21:26:24**（本壳新 root 建立后零改动） |
| 双份分叉 | 231 个同 id 会话逐字节比对 | ✅ 完全一致 **228**、已分叉 **3**（均全局侧更全，清单见下） |

**副产品 · 双份分叉清单**：`_refs/audit-2026-09-27/session-fork-report.md`（工具
`scripts/compare-session-roots.mjs` 可复跑；分层判据 L1 文件体积 → L2 SHA-256 → L3 帧级事件数）。
3 个已分叉会话：`session-35eacfb0…`（profile 277 / 全局 575 事件）、`session-c108c947…`（802 / 988）、
`session-96cea0dd…`（630 / 666）——都在 dsh-miasaki 项目，**全局侧更全**（浏览器 GUI 里续聊过）。
两份是同一会话的两条时间线，**不能自动合并**；以哪边为准由用户决定。

**工具与踩坑（写进纪律）**：

- 迁移脚本 `migrate-storages.mjs` **不手写 JSON**，直接用官方 `JsonStorageBackend` +
  `descriptorOf(workspaceDomainSpec)` 生成并写回 —— 产出必然是官方 single-unit 格式，
  不存在「手写偏移 ⇒ 账本打不开 ⇒ 整个侧边栏出错」的风险；
- **脚本自证抓到自己一个 bug**：`['--check','--write','--merge-intent'].find(f => argv.includes(f))`
  返回的是**带 `--` 前缀**的元素，而分支比较用的是不带前缀的字符串 ⇒ 落进 else 分支并主动抛
  「归档条目数少于源账本」。**账本一个字没动**（写前写后 mtime 相同即证据）。⇒ 两条纪律：
  ① 模式开关解析必须比较**同一个字符串**；② **写入类脚本必须有写后读回校验**（这次正是它兜住的）；
- **storage-json 的内存态是权威**（single unit 的原文注释）：运行中的实例写一次文件就会覆盖外部
  改动 ⇒ `--merge-intent` 的执行纪律是「**目标实例关闭时执行**」。本次在实例运行中执行后，
  连续观察确认未被覆盖（读回 archived 仍为 11）。

**隔离语义边界（已同步进 README）**：会话正文 + 分组账本 + 投影缓存三者自此**同源同隔离**；
`web` 与官方 `desktop` 继续共用全局 `~/.dsh/sessions` 与 `~/.dsh/storages`，**两者之间仍互相可见**
（它们本就同源）。回滚 = 删掉 `storage-json` 条目并删 `profiles/miasaki/storages/`。

**全局侧也已重置（同日 21:53，待 web host 重启生效）**：全局 `~/.dsh/storages/workspace.json` 本身
同样卡在「`initialized:true` + 只登记 6 条」，因此 **web GUI 与官方桌面端的列表里有同样的大批
「未分组」**。已用同一脚本 `--write` 把它重置为 `initialized:false`：`archivedSessionIds` 11 条保留、
`tables` 里原有 2 条 workspace 记录**保留**（bootstrap 会按 `path` **复用**它们并把该 cwd 下的会话补进
`sessionIds`，不是重建 id，所以归档/引用关系不散）；写后读回 schema 校验 PASS，**60 秒观察确认未被
运行中的 web 实例覆盖**。

⚠ **这一半要等 web host 重启才生效**：storage-json 的内存态是权威，运行中的实例下次写账本会把重置
覆盖回去 ⇒ **重启前不要在浏览器 GUI 的侧边栏做新建 / 拖拽 / 归档 / 置顶**。
**生效判据（已离线推演，重启后照此对照）**：重启后全局账本 `workspaceIds` 由 `0` 变回 `2`、
`initialized` 回到 `true`，分组变为 **dsh-miasaki 257 / <工作区-1> 7 / <工作区-2> 2 / <用户主目录> 1**
（另 5 个会话的 `cwd` 目录已不存在，官方同样归不了组）。**这套推演判据可信**：同一脚本算 miasaki
root 得 227/7/2/1，与自制壳侧账本的**实测值逐条吻合**。报告：
`_refs/audit-2026-09-27/global-regroup-preview.md`（对照 `miasaki-regroup-preview.md`）。
**离线预检**（不改数据）：

```powershell
$tmp = "$env:USERPROFILE\.dsh\profiles\_migrate-tmp"
New-Item -ItemType Directory -Force -Path $tmp | Out-Null
Copy-Item '%USERPROFILE%\Desktop\dsh-miasaki\_refs\scripts-archive\migrate-storages.mjs' $tmp
node "$tmp\migrate-storages.mjs" "$env:USERPROFILE\.dsh\storages\workspace.json" "$env:USERPROFILE\.dsh\storages" --check
Remove-Item $tmp -Recurse -Force
```

（脚本**必须**放在 `~/.dsh/profiles/` 下执行 —— 走裸说明符 import；直接在工作区跑会
`ERR_MODULE_NOT_FOUND`。）

## 2026-09-27（续）· 让位量兜底改按「注入形态上界」——实机重叠事件订正 T1

**事件**：用户报「右侧边栏按钮和终端按钮重叠」，附壳截图。**根因不是公式错，而是变量在运行期无人写**：
T1 的迁移只完成了一半，两半的生效速度差**一个构建周期** ——

- sidebar 删写入（`link:` 安装 + `exports["./client"]` 直指源码）⇒ **刷新即生效**；
- 壳接写入（`06-titlebar.js` 的 `watchTitlebarReserve`）经 `include_str!` **编译期内嵌 exe**
  ⇒ 运行中的壳是 **9-26 12:47** 构建的，**未生效**。

⇒ 变量回落到 `03-switcher.js:89` 的静态兜底 `128px`，而那是照「**无终端键**」的组宽 108 算的
（108+8+12），sidebar 的终端键（26 + gap 2）让组宽变 136 ⇒ **安全线整整少让一格**。
换算取证（截图 2296×1416 @2× ⇒ CSS 1148×708；窗控三键中心距 56 物理 = 28 CSS = 26+2 ⇒ 2× 成立）：
官方 ExpandButton 图标距右缘实测 **134.5–149.5**，正是 `128` 兜底下的理论值（逐字吻合）；
终端键图标 125.5–136.5 ⇒ 两者相切叠压。

| 项 | 内容 |
|---|---|
| 改法 | `03-switcher.js:89` 静态兜底 `128px` → **`156px`**（覆盖「终端键已插」的形态）；公式与 `watchTitlebarReserve` 一字不动 —— 兜底是「无人写」时的最后防线，须按**注入形态上界**取值：多让 28px 只是官方控件更靠左（无功能损失），少让则必然叠压 |
| 跨线契约（写进注释） | ① 壳在位且含 `watchTitlebarReserve` ⇒ 壳观测实宽自动写，**注入方一律不写**（判据用契约能力 `chrome.bounds`）；② 旧壳无该能力 ⇒ 注入方按**同源公式**（组实宽 + 8 + 12）补位 |
| 同批跨线 | sidebar 线把「删写入」改为**能力门控兜底**（`titlebarButton.writeReserve` / `watchReserve`，闸门 `test/titlebar-button.test.js` 2 → 4 项），使空档期内也有正确让位量 |
| 产物 | `node scripts/build-init.mjs` 重建 `src-tauri/injected/theme-init.js`（13 片，令牌校验 + 自校验通过） |
| 验收 | `node scripts/verify-all.mjs` 全量 **140 项 PASS**（desktop 33/33、sidebar 11/11、repo 2/2）；**实机项待验**：需重编 exe（`npm run build`）后重启壳，`npm run verify` 的「折叠态：窗控组与「打开右侧边栏」不叠压」应转绿 |

**教训（可复用）**：跨线迁移里「**谁写、谁不写**」的交接，必须按**生效延迟最慢的一方**排期 ——
插件是源码直发（秒级），壳是编译期内嵌（构建周期级）。交接窗口内两边都不写的空档，只能靠
**兜底值取上界**顶住，不能靠"配对关系"的乐观假设。

## 2026-09-27 · 桌面端适配整改 A 批 + B 批 T7：契约 v1.2（chrome 几何）· 让位量归壳 · fleet 配置回退

上游：全线审查报告（`repo-review-2026-09-27.md`）与整改方案（`desktop-adaptation-plan-2026-09-27.md`）
—— 两份均于 2026-10-08 移出公开仓（本地 `_refs/internal-plans/`）。
审查的核心判断：**壳与插件的契约面已从 1 项长到 12 项，只有 1 项被文档化，而恰恰是那一项零消费**；
真正在用的 8 项（`data-miasaki-theme`、`--ms-titlebar-reserve`、`.tb-group` …）全是隐式契约，
且「窗控组实宽」这**一个事实有三方各自取数**（sidebar 写死常量 / canvas 量 DOM / ssh 实测）。

### T1 · 壳成为 `--ms-titlebar-reserve` 的唯一写者

| 项 | 内容 |
|---|---|
| 问题 | 该变量此前由 **sidebar 线硬编码写 156px**（它往 `.tb-group` 插了一个终端键）。`03-switcher.js` 的注释早已写明「其他注入方都往 brand 紧前插」⇒ 每多一个注入方，那个常量就失真一次（它已经改过一次：118 → 156） |
| 做法 | `06-titlebar.js` 的 `buildTitlebar()` 末尾挂 `ResizeObserver` 观测 `.tb-group` 实宽，回调写 `--ms-titlebar-reserve = 组宽 + right(8) + 呼吸(12)`；`syncTitlebarReserve()` / `watchTitlebarReserve()` 新增于分片尾部（**寄生分片内，不新增分片**） |
| 为什么公式可信 | 双向反推：组宽 108 → 128（与 `03-switcher.js` 的静态兜底逐字一致）、组宽 136 → 156（与 sidebar 插键后的历史值逐字吻合） |
| 兜底 | 量不到 / `ResizeObserver` 不可用 ⇒ 本函数不动，`:root{--ms-titlebar-reserve:156px}` 仍在（inline 才覆盖它）。**该值于同日续条由 128 改为 156**（兜底须覆盖注入形态，见上） |
| 验收 | `verify-themes` 新增 2 项：注入一格 `.tb-btn` ⇒ reserve 自动跟随到「新组宽 + 20」；移除后回落 |

### T2 · 契约 v1.2：壳 chrome 几何（只读 + 订阅）

`10-contract.js` 新增 `chrome.bounds()` → `{left,top,right,bottom,width,height} | null`（视口坐标，量 `.tb-group`）
与 `chrome.onChange(cb)`（`ResizeObserver` 驱动）；能力表 +2 条。**`protocolVersion` 仍为 1** ——
按 `desktop-contract.md` §4，增量能力只追加 `capabilities`，不提升版本。

- **边界**：只给矩形、不给「你该让多少」（各插件呼吸位不同：canvas 6px、ssh 6+8px）；
  **不代理官方 DSH chrome 的位置**（那是官方资产，ssh 自己量）；子 frame 仍只给空壳（纪律③），
  因为 canvas / ssh 都是**主帧量、iframe 消费**。
- **已知限制**（如实记录）：订阅那一刻 `.tb-group` 必须已存在 —— **不能改观察 `#miasaki-titlebar`**，
  它 `height:0` 且全宽，尺寸不随按钮增减变化（`ResizeObserver` 只报观察元素自身的盒子）。
  实机路径成立：壳的 `buildTitlebar()` 在 `onReady()`（DOMContentLoaded）跑，插件 client 装载更晚；
  且消费侧两侧都有重量兜底（canvas 在 `open` / `onFrameLoad` / `showMapOverlay` 重量，ssh 另有 `rootObserver`）。
- **顺带修**：`10-contract.js` 头部纪律同步 v1.1/v1.2 —— 此前仍写「只读 + 不提供写通道」，
  与同文件 v1.1 的 `theme.set` / `window.controls` 自相矛盾（审查 §4-⑦）。
- **闸门**：`contract.test.js` **15 → 19 例**；其中「能力表与暴露面一致」补上
  **未知命名空间即失败**的守卫（原先对未知 ns **静默跳过**，等于该纪律一直没有闸门）。

### T7 · `MIASAKI_FLEET_PULSE` 三级回退（B 批）

| 项 | 内容 |
|---|---|
| 问题 | 桌宠 fleet 指示器只认环境变量，而**全仓没有任何脚本/安装步骤设置过它**；2026-09-27 实测用户级/机器级/进程级全为空 ⇒ `fleet-pulse.json` 每分钟都在更新，桌宠从来不读，联动等于不存在（本文件早有「从未启动」记录） |
| 做法 | `pulse_path()` 三级：环境变量（非空）→ `%LOCALAPPDATA%\miasaki\config.json` 的 `fleetPulsePath` → `None`（静默关闭）。拆出纯函数 `resolve_pulse_path()` 以便单测，BOM 容错 |
| 为什么不放 `~/.dsh/` | 壳自己的 marker 已在 `%LOCALAPPDATA%\miasaki\`（W3 的 `background-close-confirmed`），配置与它同目录；且不建目录（该函数在 2s 轮询路径上被调用） |
| 文档 | `README.md` 的 Fleet 指示器段补两种开启方式，并**订正写反的优先级**：原写「fleet 告警 > DSH 等待审批」，与 `pet_native/window.rs:157` 的 `st != Waiting` 守卫相反，实为**等待审批优先** |
| 验收 | `cargo test` 新增 `pulse_path_falls_back_to_shell_config`（环境变量优先 / 空串回落 / 配置读取 / 六种坏输入安全 None / BOM） |

**同批跨线改动**（各线自查并已各自回写）：canvas `client.js` 让位取数契约化 + 退订
（`verify-all canvas` 13/13、单测 100 → 105 例）；sidebar 让位量改**能力门控兜底**
（`verify-all sidebar` 11/11、单测 62 → **66** 例；当日续条订正，见上）；ssh 口径①契约化（口径② 与 `rootObserver` 不动）。



仓库级死代码审计（覆盖 `src-tauri/` `themes/` `ui/` `scripts/` `preset-sources/` `plugins/` `patches/` `design/`）
后的清理。验证：`node scripts/verify-all.mjs desktop` **33/33 PASS**（含 `cargo test` 与 6 个补丁离线自证）。

| 项 | 位置 | 判定证据 |
|---|---|---|
| 桌宠孤儿派生帧 `whale/states/idle.png`（859,782 B） | `ui/pets/whale/states/` | `frames.json:5-12` 的 whale `states.idle` 是六帧数组（`idle-00…05.png`），全文不含 `states/idle.png`；盘上 9 个 PNG 只被引用 8 个（kurumi 57/57、inverse 3/3 零孤儿，同法核出唯一孤儿）。**注意 `frames.json:100` 的 `"states/idle.png"` 属于 `inverse` 宠物**（其 `states/` 目录下同名文件仍在位），审计初判时极易看串行。删除后 `scripts/check-pet-assets.mjs` 的孤儿 WARN 归零、闸门 PASS |
| 零引用类型声明文件 `lib/types/detect.d.ts`（42 行） | `plugins/dsh-free-model-pool/lib/types/` | 全仓唯一命中在历史 CHANGELOG；其 `FreeModelEntry/Summary/Profile` 与 `lib/index.d.ts` 逐字重复；`package.json` 的三处 `types` 只指向 `lib/index.d.ts` 与 `lib/types/client/index.d.ts`，该文件不在 exports 映射面 |
| `SettingsSectionPanelProps` 接口 | `.../lib/types/client/index.d.ts:3-5` | 全仓 1 命中＝定义本身（client.js 是手写 `__ModuleLoader__` bundle，无 import 该类型） |
| `declare const __devOnly: unique symbol;` ×2 | `lib/index.d.ts:83`、`lib/types/client/index.d.ts:15` | 两处逐字相同、均无 export、全仓零引用（同一次模板复制的残留） |
| hash 命令 `"hide"` / `"show"` 两个 match 臂 | `src-tauri/src/main.rs:2148-2154` | `cmd=hide` / `cmd=show` 全仓零写者：`petHashCmd()` 的实参穷举为 `want-max/min/max/close/shutdown`（themes 侧 4 处 + runtime.js 5 处），pet-panel 走的是**另一对** `cmd=pet-show` / `cmd=pet-hide`（`main.rs:2169/2173` 有专属臂，未动）。主窗口显隐由托盘 `toggle` 直接完成 ⇒ 无功能丢失 |
| Tauri 命令 `pet_log` + 其 `generate_handler!` 注册项 | `src-tauri/src/main.rs` | `invoke('pet_log'` 全仓零命中；13 个 `#[tauri::command]` 中 11 个有调用点。易混淆项：`pet_native/window.rs` 的 `pet_log_line()` 是 Rust 内部写 pet.log 的函数（20+ 处调用），与命令无关，未动。页面侧写壳日志的能力已由 `diag_console` 覆盖 |

**刻意保留（防误删，均已核实）**：`ui/pets/inverse/raw/*.png`（12 MB，`inverse-states.mjs` 的唯一输入 +
`check-pet-assets.mjs` 登记的再生源）、两张 `spritesheet.webp`（`build-init.mjs` 的 webp→png 转换**带
`existsSync` 守卫**，源缺失会静默跳过 —— 正是 2026-09-10 的断链教训）、`whale/idle.gif`（`cut-frames.mjs`
生成六帧的唯一源）、`themes/test/package.json` 与 `ui/test/package.json`（ESM 类型标记，删了这两目录的
测试会以 CJS 解析失败）、`patches/*/baseline/*`（8 份，补丁自证闸门的唯一输入）。

**留待决议**：`ui/icons/app.png`（43 KB）零消费者（启动页徽记是 `loading.html` 的内联 SVG，标题栏取
`theme-*.png`），但删除须同批改 `build.rs:21` 的内嵌清单与 `make-icons.mjs:136-145` 的生成点，涉及构建链三处，
按「删素材前必查脚本输入」纪律不在本次动；`themes/runtime.js`（1130 行 legacy 回退源）唯一引用是不可达的回退
分支且仍带已移除的 `set_pet_mode` invoke，属需产品决策的删除面。

## 2026-09-26（深夜）· P10：401 无限刷新 + 404 首屏 —— 鉴权改走官方 token，就绪判据改看应用层

**这一轮的起点是两张开机截图**：① `找不到此 127.0.0.1 页 / HTTP ERROR 404`；
② 用户复述「还是重复刷新」。**P9 本身是成功的** —— `pet.log` 里明确有
`spawn-dsh: node 直启后端（绕开 cmd.exe）pid 40440`（740 已绕过），问题出在**后面两步**。

### 一、404 首屏：壳在「webserver 已监听、路由还没注册」的窗口里导航

`pet.log` 实测时序：`spawn-dsh`（1790397567）→ `page-load #1`（1790397570）——**相隔 3 秒**，
而 DSH 冷启动要 3–6s。DSH 的 webserver **激活即监听**，路由晚注册，此间的请求**一律 404**
（`dsh-host-webserver` 注释原文：*the fallback handler answers anything not yet claimed during
startup with 404 until its owner registers*）⇒ WebView2 直接显示那个 404 页。
更糟的是 `on_page_load` 命中 3080 就把 `PAGE_UP` 置真 —— **404 文档也被当成"加载成功"**，
于是运行期看门狗的「文档从未就绪 → 重新导航」兜底**永远不会触发**，页面永久停住。

### 二、无限刷新：401 → `location.reload()` 环（决定性实测）

| 实测 | 结果 |
|---|---|
| `GET http://127.0.0.1:3080/`（不带 cookie） | **401** `text/plain`：`dsh web authentication required; reopen the URL printed by dsh web.` |
| 该正文与 `themes/src/00-boot.js::is401()` 的检测串 | **逐字吻合** ⇒ 401 兜底链每轮 `location.reload()` |
| `~/.dsh/.credentials.yaml`（1141B，09-25 21:23） | **没有** `client-connection/browser-session` 段（只有 `version`/`refs`/`records`）⇒ `auth_secret()` 返回 `None` |
| 于是 loading 页… | 回落到**硬编码兜底 secret**（`00-boot.js` 的 `SECRET_B64`）签 cookie ⇒ **后端不认** ⇒ 恒 401 |
| `GET /?token=<后端打印的 token>` | **303** + `Set-Cookie: dsh-auth-…=v1.…; HttpOnly; SameSite=Strict; Max-Age=2592000` |

**结论**：壳的「预置 cookie」路线（`design/auth-cookie-prepinject.md`）**依赖 credentials 里一个
本机并不存在的段**；而官方桌面端 / CLI 走的是**另一条**：打开 `/?token=…` → 后端签发 cookie。
前者坏掉时，后者一直可用 —— 这也解释了为什么官方桌面端（desktop profile）始终正常。

### 三、处置（P10）

- **鉴权改走官方 token**（`main.rs`）：新增 `latest_web_token()` / `parse_web_token_line()`
  —— 从壳自己重定向的 `%LOCALAPPDATA%\miasaki\server.log` 里取**最新**的
  `dsh web: http://127.0.0.1:3080/?token=…`（只认本端口：该文件是 append，历史行来自别的实例），
  `navigate_main()` 现在带 token 导航（`/?token=…` → 303 → 持久 cookie 落地），
  取不到才回落裸 URL（最坏不劣化）。⭐ 这条**不依赖 `credentials.yaml`**。
- **就绪判据从 TCP 升到应用层**：新增 `backend_http_status()` / `backend_http_ready()`
  （零 crate 的极简 HTTP GET，判据 = **状态码不是 404**；401 也算就绪，因为那说明路由已接管），
  `start_launch_sequence` 用它替代 `port_ready()`。
- **404 兜底重导航**：新增 `schedule_renavigate_when_ready()` —— `on_page_load` 命中 3080 时调用，
  若此刻 `GET /` 仍是 404，就等（最多 60s、全程只允许一个任务、关闭时退出），一旦路由就绪
  **重新导航一次**。补上「`PAGE_UP` 被 404 页置真 ⇒ watchdog 不再兜底」这个缺口。
- **P7 判据去污染（P9.1）**：`doc-boot` 打点新增 `top` 字段，壳侧**只对顶层 frame**计
  `doc-boot`；子 frame（画布 / SSH 预览等 iframe 的 `about:blank`）另计 `frame-boot`（前 3 次 + 每 100 次）。
  起因：`initialization_script` 注入**每个 frame**，实测 6 秒冒出 15 次 `doc-boot #N about:blank`，
  把「文档级重载」判据整个污染 —— **上一轮 P7 留下的判据缺陷，本轮修正**。

### 四、验证与产物

- `cargo test --bin miasaki` **85 passed / 0 failed**（新增 `web_token_line_parses_only_this_port`：
  本端口识别、`\r` 与尾随参数截断、别的端口拒绝、畸形行不 panic）；release 构建**零 warning**
  （上一轮曾因「函数写了没接线」留 5 条 dead_code —— 本轮把 `backend_http_ready` 与
  `schedule_renavigate_when_ready` 真正接进调用链后清零）。
- 部署 `C:\ProgramData\MiasakiApp\Miasaki.exe` = **2026-09-26 12:47:17 / SHA256 `5DDD2E41F1212FA2`**，
  binary 内自证含 P7/P9/P10 三批特征串。

### 五、用户下一步

重开 `miasaki.exe`。判据（全在 `%LOCALAPPDATA%\miasaki\pet.log`）：
① `spawn-dsh: node 直启后端（绕开 cmd.exe）pid …`（P9）；
② `navigate: 带官方 token 进入（len …）`（P10 —— **不再出现 401 兜底链**）；
③ `doc-boot #N` 停在个位数、**没有** `about:blank` 的顶层 doc-boot；
④ 页面不再 404、也不再自己刷新。

**边界**：`latest_web_token()` 依赖后端把 `dsh web: …?token=…` 打到 stdout（壳已重定向到
`server.log`），若将来该输出格式变化，会自动回落裸 URL —— 那时 `00-boot.js` 的 401 兜底链
仍会生效（含熔断），但会退回「要点一次刷新」的老体验。这条已写进 `docs/` 之外的代码注释。

## 2026-09-26（晚）· P9：壳不再依赖 `cmd.exe` —— 「一打开找不到页面」的真因是 os error 740

**现象**（用户截图 + `pet.log`，两者逐字一致）：

```
未检测到 dsh，请安装 DeepSeek Harness …    未找到 dsh（不在 PATH）(dsh --version 执行失败)
—— 环境自证 ——
cmd.exe：无法启动（请求的操作需要提升。(os error 740)；os error Some(740)）
PATH 含 %USERPROFILE%\AppData\Roaming\npm：是
%USERPROFILE%\AppData\Roaming\npm\dsh.cmd：存在
当前目录：C:\ProgramData\MiasakiApp
```

`pet.log` 同步落两行：`spawn-dsh: 拉起后端失败：启动 dsh 失败: 请求的操作需要提升。 (os error 740)`。

**它不是「dsh 没装」**（`dsh.cmd` 在、PATH 也在）—— **是壳连 `cmd.exe` 都起不来**，于是
`where dsh`（探测）、`echo ok`（自证）、`cmd /C dsh …`（拉起后端）**三条路同时断**，
用户侧就是「一打开就是找不到页面 / 停在启动页」。2026-09-25 埋的四项环境自证在此**正是**
把「以为没装」与「命令解释器起不来」当场分开的那一步 —— 这次是它救了排查。

**排查（四步，全部本机实测）**：

| 检查 | 结果 |
|---|---|
| 本会话（Medium 完整性）跑 `cmd /c echo ok` | **成功** ⇒ 不是系统级封禁 |
| `C:\ProgramData\MiasakiApp` 内容 / `where cmd` / cmd.exe 签名 | 目录只有 exe + ui；`cmd` 解析到 System32；cmd.exe **微软签名有效** |
| `HKCU\…\AppCompatFlags\Layers` | **`c:\windows\system32\cmd.exe = RUNASADMIN`**（即"cmd 以管理员身份运行"；该键 09-21 写入，同键另两条是下载的安装包与腾讯应用宝）。**但它不解释本次复发**：11:29 那次 `spawn_dsh` 是**成功**的（pet.log 有 pid 23176），同一标记当时已在 |
| Rust 复现壳的调用（`_refs` 一次性探针，已删） | `Command::new("cmd")` / `+CREATE_NO_WINDOW` / `cmd.exe` / 绝对路径 / `COMSPEC` —— **五种全部成功** |

**顺带发现**：PATH 的 `%APPDATA%\npm` 下存在**名为 `cmd` 的 npm 包装**
（`command-code@1.47.0` 注册的 `bin.cmd` → `cmd` / `cmd.cmd` / `cmd.ps1`）。壳此前用**裸名**
`cmd`，等于把「跑的是哪个 cmd」交给 CreateProcess 去搜（应用目录 → 当前目录 → System32 →
PATH）—— 事故现场因此不可判读。**无论根因是否在此，壳都不该让系统去猜。**

**处置（P9，三处）**：

1. **绝对路径**（`main.rs::cmd_exe()`）：`%SystemRoot%\System32\cmd.exe` → 回落 `%COMSPEC%`
   → 最后才回落裸名；四处调用（`cmd_capture` / 环境自证 / `spawn_dsh` 回落 / `open_terminal`）
   全部改用它。
2. **node 直启（主路径，绕开 cmd.exe）**：`spawn_dsh` 优先执行
   `node "%APPDATA%\npm\node_modules\@deepseek-ai\dsh\lib\bin.js" --profile <名> --no-open`
   —— node 与入口脚本都是**普通文件**，不经过命令解释器。新增两个探测纯函数
   `node_exe()`（按 PATH 找 `node.exe`）与 `dsh_entry_js()`（npm 全局安装位置）；任一缺失或
   spawn 失败 → 回落 `cmd /C dsh …`，且错误信息带上直启失败原因（最坏不劣化）。
3. **探活与自证不再误报**：`dsh_available()` 先看 `dsh_entry_js()` 在不在（与 PATH、与
   cmd.exe **都无关**）；失败页自证新增两行 —— **cmd.exe 绝对路径**与**node 直启可用性**。

**验证**：`cargo test --bin miasaki` **84 passed / 0 failed**（新增
`cmd_exe_is_absolute_and_exists` 钉死「不得再用裸名」、
`direct_launch_probes_only_return_existing_files` 钉死探测只返回真实存在的文件）；
release 构建零 warning。

**用户下一步**：重开 `miasaki.exe`。判据：① 启动页不再出现「未检测到 dsh」；
② `pet.log` 出现 `spawn-dsh: node 直启后端（绕开 cmd.exe）pid …`；
③ 进去后 `page-load` / `doc-boot` 都停在个位数（P7 的判据）。

**边界（诚实标注）**：第四条实验说明「740 只在壳进程里发生」**尚未收敛到机制**（同机同用户的
复现全部成功），本轮是**绕过它**而不是解释它。若 node 直启同样失败，说明限制比 cmd 更宽
（子进程创建被整体约束），届时应转向「外部启动后端 + 壳采用」的形态。另外那条
`cmd.exe = RUNASADMIN` 是**用户的异常配置**（cmd 不需要管理员），清不清除由用户决定 ——
不在本轮改动范围内。

## 2026-09-26（下午·续）· P7：心跳不再驱动 URL —— 「进去后一直刷新」修掉（一打开找不到页面那条未修，现场备查）

**现象**（用户原话）：「miasaki 一打开就是找不到页面，刷新后进去就开始无限刷新了」。
**两条独立成因**，本次只落地第二条：

| 症状 | 现场证据（全部本机实测量） | 结论 |
|---|---|---|
| 一打开找不到页面 | `%LOCALAPPDATA%\miasaki\server.log` 有 `failed to parse overlay …\profiles\miasaki\cordis.patch.yml: YAMLException (626:1)`（中午那次 PS here-string 事故的崩溃现场）；`~/.dsh/logs/startup-…11-24-03….log`：`webserver` 因 `EADDRINUSE 127.0.0.1:3099` **启动失败**（3099 是中午验证用的临时后端）；pet.log 11:29:42 启动 → 11:30:25 用户关闭，**42 秒零 `page-load`**（后端始终没就绪） | 后端没起来；而壳的「就绪」判据只有 `TCP connect 3080`，分不清「健康 / 僵死 / 别人的实例」。**本次未修**，写入待办 |
| 刷新后一直刷新 | WebView2 History 库 `urls` **79250** / `visits` **88629** / 文件 **87MB**；11:10–11:32 与前一晚 23:53 全程 **1.2–1.5s 一轮 URL 变更**；`RELOAD` 仅 102 条（99.6% 是同文档 hash 抖动） | **P7 修掉** |

**根因（P3 的判据本身没写错，是它漏了心跳这一路）**：

1. `05-sensors.petEvalIntensity` 每 **1500ms** 调一次 `syncHash`，而目标 hash 里的 `petts` 是
   pet-panel 每 1500ms 推进一次的心跳 ⇒ **P3 的顺序无关字段集合判重对心跳永远不成立**
   ⇒ 每 1.5s 一次 `replaceState` ⇒ WebView2 每次都留一条记录。用户看到的就是「一直在刷新」。
2. `on_page_load` 里那句无条件的 `eval(INIT_SCRIPT)`（**120KB**）：`page-load` 对**同文档
   导航同样触发** ⇒ 上一条的每一次 URL 变更都换来一次整脚本重解析（渲染主线程白烧）。
   **P6 留下的判据——「文档级重载会让 `page-load` 快速增长，同文档导航不会」——由此被实测
   证伪**：11:32 那次 `page-load` 11 秒涨到 #20，而 History 里并无对应的文档级加载。

**落地（P7，三处，判据与注释都留在代码里）**：

- **注入层**（`themes/src/02-core.js`，`@slice:hash-sync` 段内）：新增
  `withoutHeartbeatValues` / `sameFragmentExceptHeartbeat` / `emitToShell` / `pushPetHeartbeat`。
  三态契约：① 除心跳外一切相同 → **URL 一个字节都不动**，心跳改经事件通道；
  ② 实质状态变化 → 照旧写 URL（新心跳随这次写入一起带上）；③ 交不出事件（无 IPC / emit 被拒）
  → **回落写 URL**，行为与历史一致（浏览器/预览走的就是这条，功能不降级）。
- **页面 → 壳事件通道**（`themes/src/08-ready.js` 打点 + `src-tauri/src/main.rs` 的
  `app.listen`）：`miasaki-pet-heartbeat`（六态心跳，替代 `petts` 走 URL）与 `miasaki-boot`
  （**每次文档 boot 打一次点**）。权限来自既有 `capabilities/remote-dsh.json` 的
  `core:default`（其 `core:event:default` 已含 `allow-emit`），与标题栏 `start_dragging`
  同一条链路 —— **capability 文件一个字节未改**。`set_official_state` 仍是唯一入口
  （白名单归一 + 截断不在这里复制一份规则）。
- **壳侧注入收敛**（`main.rs`）：新增纯函数 `should_inject_init(url)` —— 只在**文档级导航**
  （URL 不带 fragment）补注入主题脚本；F5 刷新虽保留 fragment，但新文档本就执行过
  `initialization_script`，跳过无损失。hash 抖动不再是「每 1.5s 重解析 120KB」。

**取证判据升级（README 同步）**：`page-load #N` 只说明「导航事件有多少次」（同文档导航也
触发），**`doc-boot #N`（本次新增）才是「文档级重载」的判据** —— 它涨 = 页面真被重载；
它不涨而 `page-load` 在涨 = 只是 URL 在变。这正是上一轮缺的那块拼图。

**验证**：

- `themes/test/*.test.js` 九个文件全绿，**85 例**（`hash-sync` 14 例：P7 新增 4 条 ——
  桌面端心跳不写 URL 且 emit 载荷逐字段核对 / emit 被拒回落写 URL / 实质变化照写 /
  无 IPC 环境行为不劣化；原「心跳推进必须照写」按新契约改写）；
- `cargo test --bin miasaki` **82 passed / 0 failed**（新增
  `init_injection_only_on_document_navigation`：裸文档 URL 才注入，带 fragment 一律跳过）；
- `npm run gen-init` 重建注入产物（13 片、令牌完备性 + 自校验通过）。

**用户下一步**：重开 `miasaki.exe`。判据：① 稳定态下 hash 不再自己变化（History 库不再长）；
② `pet.log` 里 `doc-boot #N` 与 `page-load #N` 都停在个位数；③ 桌宠六态照常（心跳走事件
通道，`set_official_state` 仍被驱动）。

**仍未做（留给下一条）**：壳的「后端就绪」判据（TCP 通 ≠ 健康且是本 profile 的实例）、
上次未退出后端的启动期清理、启动页显示后端失败的具体原因 —— 对应上表「一打开找不到页面」。

## 2026-09-26（中午·续）· 会话记录按 profile 隔离 —— miasaki 壳与官方桌面端各记各的会话

**诉求**（用户原话）：「如果不能实现之前的会话分类，至少现在开始 miasaki 和 dsh 的会话得隔离开吧」。

**为什么「分类」做不到**（实测量）：会话文件 `session.v4.jsonl.zstd` 的 header 只有
`type/version/id/createdAt/cwd/isSeeded/delegationDepth/agentPreset` —— **没有任何「哪个 profile 跑的」标记**。
`~/.dsh/sessions/` 下 231 个会话（`--C-Users-<用户名>-Desktop-dsh-miasaki--` 占 216 个）物理上无从判别来源，
把历史分回各自 profile 没有可实现的路径；能做的只有**从现在开始隔离**。

**隔离点**：官方 `dsh-base/cordis.patch.yml` 写着 `root: !!js dshHomePath('sessions')` ——
一个**与 profile 无关的全局目录**，这就是三个 profile 会话混在一处的物理原因。`root` 是**单值**
（`Config` 只有 `root` + 可选 `compression`），会话列表直接枚举该 root ⇒「换 root」即「换可见集合」，且天然双向。

**落地**（只改一处，官方侧零改动）：

- `~/.dsh/profiles/miasaki/cordis.patch.yml` 追加（profile 层优先级高于 bundle 层）：
  `- id: session-persistence-jsonl` / `config.root: !!js dshHomePath('profiles', 'miasaki', 'sessions')`。
  **表达式刻意不依赖任何服务**（不用 `ctx.get('profileContext')`）——上午那次 `sessionController`
  不可用的根因正是无可选链的服务访问在重载求值时抛 `TypeError`；写死 profile 名把这条风险降为零；
- **官方 `desktop` profile 一个字节未动**（前后哈希一致：`cordis.patch.yml` `8948F53D…` /
  `package.json` `963CB662…`）——不在用户正在使用的 profile 上做结构性改动，是上午那次事故的直接教训；
- **历史整体复制一份**进 `profiles/miasaki/sessions`（8 个项目目录 / 231 个会话 / 约 220 MB）：
  本壳列表与 canvas 里引用过的历史会话照常可用，官方侧那份原样保留；
- 备份 `cordis.patch.yml.bak-20260926-112206-before-sessionsplit`（回滚 = 覆盖回去 + 重启 host）。

**验证（实机，两条独立证据链）**：

| 侧 | 判据 | 实测 |
|---|---|---|
| 读取 | 无头 Edge 实载 `dsh --profile miasaki --no-open --port 31877`，捕获全部会话载荷 | 180 个会话 id 中 **179 个落在新 root**；唯一「只存在于全局 root」的 `session-1ccce120…` 经上下文核对出自 **canvas 工作区数据**（`sessionIds` + `pinnedSessionIds`），不是会话列表 |
| 写入 | 后端运行期间新建的会话落在哪个 root | 11:27:16 新建 `session-0cfe7de0…` **落在新 root**；同一时段全局 root **零新增**（最新会话仍停在 11:17:28） |
| 启动 | 插件树 | 无 `did not activate` / `pending`，无启动屏报错，控制台零错误 |
| 边界 | 官方侧 | 两处配置哈希与改动前**逐字节一致** |

**本次踩到的坑（写进纪律）**：第一次追加用了 PowerShell **双引号 here-string**，而反引号在 PS 里是转义符 ——
注释里的 `` `root: `` 被解释成 `` `r ``（回车）+ `oot:`，`root:` 被劈成两行、YAML 解析失败
（`failed to parse overlay … (626:1)`）。**离线 YAML 校验没抓住它**（CR 之后仍落在同一注释行内，标准解析器视为合法注释），
是 `dsh --profile miasaki --dump-config`（DSH 自己的解析器）报出来的。⇒ 纪律三条：
① **不要用 PowerShell here-string 拼含反引号的 YAML**（改用文件写入工具，或 `@'…'@` 单引号 here-string）；
② 补丁层改动的验收必须走 `--dump-config`，它是语法权威闸门；
③ **`--dump-config` 会重写 profile 的 `cordis.yml`（`prepareProfile` 里有 `writeFileSync`），不是只读操作** —— 沙箱下需要写权限。

**用户下一步**：重启 `miasaki.exe`（会话 root 在后端启动时读取，不重启不生效）。官方桌面端无需任何操作。

**遗留（本次未做）**：官方侧仍能看到 miasaki 跑过的**历史**会话（无来源标记，物理上消不掉）；
`profiles/desktop/node_modules` 里 10 个自制包的孤儿目录同样仍在（对加载无影响）。

## 2026-09-26（下午）· `dsh-session-log-move`：删掉注定失败的 slot 死路（并查明 0.1.7 已无头部胶囊可隐藏）

**症状**：桌面端每次页面加载，console 都有一条
`dsh-session-log-move: header register failed - slot "conversation.session.header.utilities" is not declared`
（非阻断，但属于"看得见的错误"——2026-09-26 与 canvas 的 400 一并处理）。

**查证（三层，逐层排除）**：
1. **不是"忘了声明 inject"**：给 `package.json` 的 `dsh.client` 补上
   `inject: ["@deepseek-ai/dsh-client-ui-conversation"]` 后，抓页面 `window.__DSH_BOOT__` 确认
   该声明**已被 boot graph 接受**（该行 inject 逐字在场），但警告**照旧** ⇒ `dsh.client.inject`
   只保证**模块加载顺序**（`dsh-client-modules` 的 `arriveGraphRow` 先到依赖），而槽的*声明*
   是**多级异步链**：`conversation` 自己那个
   `register({ name: "conversation.session.header", children: { … } })` 也在等父槽（layout 等）
   声明 —— 插件 `apply` 时的同步 register **必然抢跑**；
2. **就算等到也不算赢**：该 cell 的 `id: "session-log-download"` 自 DSH 0.1.5-rc.1 起由官方
   `@deepseek-ai/dsh-session-log-export` 先行注册，同 id 注册**永远冲突**
   （`already has an entry with id …`）——"同 id 替换"两头都是死；
3. **对象本身已消失**：0.1.7-rc.2 里官方把入口改成会话头「**更多操作 ⋯**」菜单
   （`SessionLogDownloadHeaderAction` 渲染 `Menu` + `aria-label="更多操作"`，菜单内
   「下载 Session 日志」/「反馈」）⇒ 头部**不再有**「Session 日志」胶囊，插件用来隐藏它的
   `[class*="sessionLogButton"]` 锚点在 0.1.7 安装目录**零命中**（全库 grep 无此标识）。

**处置（v0.1.2）**：删掉整条注定失败的路线 —— `tryHideHeader` / `headerRegistered` /
`headerPermanentlyBlocked` / `headerErrorLogged` 与 `ctx.slots.inject(...)` 全部移除，
`inject` 由 `["slots","timer","sessions"]` 收为 `["timer","sessions"]`，`dsh.client.inject`
回退（不再注册槽就不该声明跨 entry 依赖）；DOM 隐藏成为**唯一**且无害的兜底（旧版 DSH 仍有
对象），重试窗口的收手条件从「替换成功」改为「自有按钮已挂」（旧条件恒 false ⇒ 每次都把 30s
窗口跑满）。新增 `test/contract.test.js`（4 例：不再依赖槽声明 / DOM 路径完整 / 下载链路优先
官方服务并降级端点 / 清单不含多余 inject），并入 `verify-all` → desktop **30 → 33 项**
（两入口语法 + 该测试）。

**验证**：契约测试 4/4、两入口 `node --check` 通过、`verify-all desktop` **33/33**（含
`cargo test` 81 例）；临时后端 + 无头 Edge ⇒ **console 错误 0、4xx 0**、启动屏正常。
三个文件（`package.json` / `lib/client.js` / `cordis.patch.yml`）已同步到 `miasaki` 与 `web`
两个 profile 的 `file:` 安装副本并逐一核对哈希（`file:` 是快照复制，不跟源码走）。

**遗留（待用户决策）**：插件「把入口搬到轨迹页」的目标里，"搬走"这一半已被官方演进自然满足
（入口不再占头部、进了 ⋯ 菜单）；剩下"轨迹页搜索栏左侧按钮"**未做端到端确认**——无头探针靠
文本猜 DOM 不稳（两次运行结果不一致），未采信。要收口就在真机上打开任一会话 →「轨迹」tab
目检一次；若确认不再需要，可从 `miasaki` / `web` 两个 profile 卸载本插件。

## 2026-09-26（中午）· 桌面端停在启动屏：`dsh-browser-playwright` 补丁在 `miasaki` profile 被重装冲掉

**现象**：`miasaki.exe` 一打开就停在启动屏，文案与 2026-09-23 那次 0.1.7 升级事故**逐字相同**：

```
HARNESS
Failed to load plugins
web boot: 1 entry did not activate
@yeesy369/dsh-browser-playwright: pending (waiting for service: settingsScope)
```

**根因（同症状、不同成因）**：壳拉起的后端是 `dsh --profile miasaki`（`backend_profile_name`），
而 `@yeesy369/dsh-browser-playwright@0.8.1` 的双半兼容补丁在 **2026-09-26 10:43 该 profile
重装依赖时被覆盖**（`lib/*.js` 是安装产物，pnpm 硬链把原版重新落位）。两半哈希回到 baseline 原版
—— `client.js 0DA733A8…` / `index.js 3FDFD5BB…` ⇒ client 半 `inject` 里的 `settingsScope` 在
0.1.7 早已移除，cordis 纤维永远 pending，而 web 前端 boot loader 对任何非 active 的 client 条目
**直接抛错**停启动屏（host 侧同款审计只 warning）。`web` profile 的补丁仍在场
（`AC63F3AD…` / `B859A6C3…`）—— 这解释了「官方桌面端与浏览器 GUI 都正常、只有 miasaki 桌面端打不开」。

**结构性原因**：该补丁工具 `patch.mjs` 的自动探测**只认 `web` 一个 profile**，
所以 `miasaki` 掉队后既没人打、也没人发现（live 审计会报，但那是单独一条命令）。

**处置**：
1. 给 `miasaki` profile 重打两半补丁
   （`dsh-miasaki-shared-docs/dsh-platform/patches/dsh-browser-playwright/` 的 `patch.mjs apply`）；
2. **工具加固**：`patch.mjs` 改为遍历 `~/.dsh/profiles/*` 中**所有装了本插件**的 profile，
   `status` / `apply` / `revert` / `rebuild-baseline` 全覆盖，`--target-dir` 退化为单目标覆盖；
3. 文档：补丁 README 增「多 profile 语义」与二次复发记录；
   `dsh-miasaki-shared-docs/cross/smoke-test-matrix.md` 补本行。

**验证（本机实测）**：`patch.mjs verify` **VERIFY PASS（27 项）**；`status` 两 profile 双半
**PATCHED**；`apply --yes` 幂等（两 profile 全跳过）；`scripts/patch-live-audit.mjs` →
**9 个目标 / 8 件补丁全 patched**；另起临时后端 `dsh --profile miasaki --no-open --port 3099`
+ 无头 Edge 实载 ⇒ 启动屏消失，会话列表 / 插件入口 / SSH 胶囊 / 模型选择正常渲染
（证据 `_refs/scripts-archive/bootcheck-miasaki-20260926/boot.png`）。

**用户下一步**：重开 `miasaki.exe`（插件文件是后端启动时读入的，必须重启后端才生效）。
**纪律**：任一次 profile 依赖重装之后，必须重跑 `node patch.mjs apply --yes` 与
`node scripts/patch-live-audit.mjs`——前者补，后者验。

## 2026-09-26（上午）· 复查：「刷新后又开始无限刷新」—— 命令通道被状态通道踩掉 + 无上限重试

**现象**：用户在 Miasaki 里按 F5（或右键重载）之后，界面内容「反复闪动、停不下来」，
10:34:33 被壳以 `quit repeated (frontend unresponsive?) → force exit, backend kept` 强制退出。
**与凌晨那次（P1–P3）不是同一条链** —— 本次实测日志里 `set_mode`/`set_intensity` 只被调用
3 次 / 2 次（凌晨那次的洪流是 1.32 行/秒），说明 P1 去重是有效的。

**现场证据**（全部为本机实测量，非推测）：

| 事实 | 数据 |
|---|---|
| WebView2 History 库 | `urls` **79170** 条 / `visits` **88520** 条 / 文件 **87,359,488 字节**（10:34:33 仍在写） |
| F5 之后（10:34:13–10:34:33） | 每约 **1.19s** 一轮，每轮 **3 条 URL 变更**：基础 hash → `cmd=want-max&seq=<ms>` → 基础 hash（相隔 26ms / 1ms） |
| 整个 10:29–10:34 窗口 | transition 里只有 **1 条 RELOAD**（就是用户那次 F5），其余全是同文档导航 |
| 壳侧 pet.log | 该会话全程 32 行，**从头到尾没有一条 `hash-cmd want-max`** |
| exe 版本 | `C:\ProgramData\MiasakiApp\Miasaki.exe` = 09:41:57 那份；**二进制内逐一自证**含 P1/P2/P3（P3 判重、`_lastMaxReqAt` 10s 节流、401 熔断键均在） |

**根因（三处叠加，缺一不成立）**：

1. **命令通道被状态通道踩掉**（`themes/src/02-core.js`）：`syncHash` 从零构造 target，
   而 `05-sensors.petHashCmd` 刚写入的 `cmd/seq` 不在其中 ⇒ 每次状态同步都会把命令**原样抹掉**。
   实测：命令写入后约 **1ms** 就出现一次「基础 hash」写回 —— 存活窗口远短于壳侧 33ms 轮询周期
   ⇒ **命令几乎必然丢失**（与 pet.log 里从来没有命令记录完全吻合）；
2. **命令被心跳清洗**（`src-tauri/src/main.rs`）：`heartbeat_only`（仅 `petts` 变化）分支把
   `cmd` 与 theme/int/act/wait/bg 一起清掉。命令是**事件**（靠 `seq` 去重，重复处理无害），
   心跳是**状态**（同值无意义）—— 两者语义不同，不能共用一条清洗规则；
3. **重试没有上限**（`themes/src/06-titlebar.js`）：`want-max` 只有 10s 节流、没有次数上限，
   且 `MAX_STATE` / `_lastMaxReqAt` 只活在**单份脚本实例**里（不跨实例共享）⇒ 只要推送没到，
   就会永远重问 —— 用户侧看到的就是「停不下来」。

**落地（P4–P6 + 一条诊断）**：

- **P4**（`themes/src/02-core.js`）：`syncHash` **保留一切非自己管辖的字段**（`cmd`/`seq` 及未来
  新增字段），只在自己管辖的 10 个键上取权威；判等改为**顺序无关**的字段集合比较
  （pet-panel 经 `URLSearchParams` 重写会改变字段顺序，逐字节判等会退化成「每轮都写」）；
- **P5**（`src-tauri/src/main.rs`）：心跳清洗抽成纯函数 `clear_redraw_fields`，
  **`cmd` 与 `seq` 永不清除**（新增单测钉死这一条）；
- **P6**（main.rs + 06-titlebar.js）：`on_page_load` 之后 **600ms / 2.5s / 6s 三次**重推 max 状态
  （DSH 是重前端，页面 `wireMaxState()` 注册可能晚于原来那一次 600ms 推送）；
  `MAX_STATE` 与自动请求计数改挂 `window`（**跨实例共享**）并加**双熔断**：
  10 秒窗口内 ≤3 次、总量 ≤8 次；
- **诊断**（main.rs）：新增 `page-load #N (+gapms) <url>` 日志（前 5 次全记 / 每 20 次一条 /
  间隔 > 2s 必记）。这是上一轮唯一无法从静态代码判定的空白：**文档级重载会让它快速增长，
  同文档导航不会** —— 下次复现时它能直接指出「是不是真的有东西在重载页面」。

**验证**：

- `themes` 单测 **82 passed / 0 failed**（`hash-sync.test.js` 新增 4 例：命令保真 ×2 /
  判等顺序无关 / 未知字段一并保真）；
- `cargo test --bin miasaki` **81 passed / 0 failed**（新增
  `heartbeat_only_clears_state_but_never_commands`：命令与官方四通道必须保留、重绘类状态必须清空）；
- `node scripts/build-init.mjs` 重建注入产物（13 片、令牌完备性与自校验通过）。

**待用户实机验收（判据明确）**：

1. 按 F5 后应「最多几次 `want-max` 就收敛」，**不再出现每秒数次的 URL 变更**；
2. pet.log 里应出现 `hash-cmd want-max` 记录（证明命令通道恢复），且**只出现有限次**；
3. 若界面仍闪，看 pet.log 里 `page-load #N` 的增长速率 —— 若它快速增长，说明确有东西在
   重载页面，该日志的间隔会直接指出节奏（这是本次留下的取证入口）。

## 2026-09-26 · 用量统计迁出本线 → 独立第八线 `dsh-miasaki-usage`（隔离的唯一例外项）

**依据**（用户原话，两条，第二条是主线）：

1. 「关于 miasaki 的用量统计可以干净的移植到官方 dsh 这来」；
2. 澄清：「**干净接入是指统计要干净，官方桌面端统计只记载官方消耗**」。

上一条隔离把官方桌面端 profile 清成 4 个官方 bundle。本批插件里 `dsh-token-monitor` 是唯一
**零 miasaki 耦合**的一个（host 半只用官方 `webServer` / `llm/stream` / `tools/result` /
`sessionProjections` / `tokenMeter` / `sessionQuery`，client 半只用官方三个槽位），所以它能作为
唯一例外挂回隔离后的官方桌面端。但**接入干净 ≠ 统计干净**：账本原先落在全局单文件
`~/.dsh/plugins-data/dsh-token-monitor/usage-log.jsonl`，desktop / miasaki / web 三个 profile
混写同一本账 —— 官方侧「今日用量 / 热力图 / 趋势 / 模型占比」里一直掺着自制环境的消耗。
**本次把账本一并改成按 profile 分区**，官方桌面端从此只记载官方消耗（细节与验证见该线
`design/CHANGELOG.md`）。

**落地**：

- `git mv dsh-miasaki-desktop/plugins/dsh-token-monitor/ → dsh-miasaki-usage/`（独立第八线，线根即包根，
  9 个文件全部识别为 R 重命名；本线插件数 5 → 4）；
- 设计文档 `design/usage-stats-redesign.md` 随迁，**本线原路径留转发页**（该文档在本 CHANGELOG
  历史条目里的既有引用仍可解析，历史条目按当时状态保留、不改写）；
- **账本按 profile 分区**（该线 v0.5.2 → v0.6.0）：落 `<dataDir>/<profile>/`，profile 名取宿主
  `profileContext.name`（回落 `DSH_PROFILE`，再回落 `default`）；分区前的混合账**一次性归位**到
  `miasaki/`，官方桌面端从零累计 —— 「只记官方消耗」物理上没有别的实现方式；
- **包名保持 `dsh-token-monitor` 不改**：该字符串同时是插件 id / client bundle entry id / HTTP 路由
  前缀 / 数据目录名 ——改名等于历史账本搬家；
- **profile 装法 `file:` → `link:`**（官方 `desktop` / `web` / `miasaki` 三处同改）：本次实测安装副本的
  `client.js` 已落后源码 262 字节（file: 拷贝 + `pnpm install` no-op 的必然结果）；`link:` 后源码即真源；
- `scripts/verify-client-bundle.mjs` 的 `--sync` 由「拷贝到 web profile 副本」改为**逐个 profile 核对安装点**；
- 官方 `desktop` profile 加回**仅此一条**（`dependencies` + `dsh.profile.bundles`），其余插件维持隔离；
- 统一回归 `scripts/verify-all.mjs` 接入第八线 `usage`（语法 + client bundle 自检）。

**为什么它可以例外**：接入侧它不碰主题、不碰本线 `patches/`、不 import 任何 miasaki 包，用的全是官方
契约与官方 `--dsw-alias-*` 令牌；统计侧分区后官方与自制各记各的账，官方口径不再被污染。
细节见该线 `README.md` 与 [`../dsh-miasaki-usage/design/CHANGELOG.md`](../../dsh-miasaki-usage/design/CHANGELOG.md)。

## 2026-09-26 · 隔离：自制壳改用专属 profile `miasaki`，官方 dsh 恢复纯净

**诉求**（用户原话）：「我想把自己做的 dsh 桌面端和我安装的官方 dsh 区分开，我做的插件不用装到
官方 dsh 上，官方的 dsh 我要纯净的官方版」。

**查明的事实**（实测量，非推测）：

| 项 | 位置 | 隔离前状态 |
|---|---|---|
| 官方桌面端（Electron，`DeepSeek Harness.exe`） | `%USERPROFILE%\.dsh\profiles\desktop` | **被 10 个自制插件占用** |
| 该 profile 的管理权 | `dsh --profile desktop` 直接报错 | `profile "desktop" is managed exclusively by the Electron application` —— 官方 CLI 不许碰 |
| 自制壳 | `main.rs` 拉起 `dsh web --no-open` → `profiles\web` | 自制插件在此，**用户拍板继续保留** |
| 自制桌面端的 6 个本体补丁 | `%APPDATA%\npm\node_modules\@deepseek-ai\dsh\node_modules\...` | 只影响官方 CLI；官方桌面端用自带 asar 副本，**不受影响** |

**落地**：

- **新增专属 profile `miasaki`**（`%USERPROFILE%\.dsh\profiles\miasaki`）：从 `web` 复制
  `cordis.patch.yml` / `cordis.yml` / `pnpm-workspace.yaml` / `pnpm-lock.yaml` 与 `package.json`
  （`name` 改为 `dsh-profile-miasaki`），经 `dsh plugin --profile miasaki install` 装齐 14 个包
  （676ms，全部命中本地 store）；
- **`recovery.rs`**：新增 `DEFAULT_PROFILE = "miasaki"` 与 `backend_profile_name()`
  （`MIASAKI_PROFILE` 覆盖，非法名忽略）——**启动口径的唯一来源**，`spawn_dsh` 与 `profile_dir()`
  必须同源，否则会出现「后端跑 A、恢复功能改 B」的分裂；`PROFILE_CANDIDATES` 改为
  `["miasaki","web","desktop","tui","headless"]`；`profile_dir()` 改为启动口径优先，
  `DSH_PROFILE` 降为次选（壳若从外部 dsh 会话继承了它，那个值并不代表本壳启动的 profile）；
- **`main.rs`**：`spawn_dsh` 由 `cmd /C dsh web --no-open` 改为
  `cmd /C dsh --profile <名> --no-open`；「打开终端」提示同步；看门狗日志文案
  「自动重拉 dsh web」→「自动重拉 dsh 后端」；
- **清理官方 `desktop` profile**：备份为 `package.json.bak-20260926-isolation` 后，
  `dependencies` 清空、`bundles` 只留 4 项官方包（`dsh-base` / `dsh-web-app` /
  `dsh-experimental-agent-team-profile` / `dsh-experimental-auto-review`）。

**验证**（离线可复现，探针用后即删）：

- 探针 profile `deskcheck`（复制 desktop 的清单 + junction 复用其 `node_modules`）跑
  `dsh deskcheck --dump-config`：**1287 行输出里 `@miasaki` / pet-panel / token-monitor /
  model-probe / free-model-pool / session-log-move / yeesy369 / openviking 计数全为 0**
  —— 坐实「bundles 不含即不加载」，`node_modules` 里的历史残留不构成加载风险；
- `miasaki` 端到端：`dsh --profile miasaki --no-open` 冷启动 **3080 端口 1s 内就绪**；
  `--dump-config` 1941 行含全部 12 个插件（5×`@miasaki/*` + 5×`dsh-*` + 2×第三方）；
- `cargo check --bin miasaki --tests`：**Finished**（10.51s，无错误）。

**未做（用户明确保留）**：`profiles\web\package.json` 原样不动（「web 端可以保留我的插件」）；
`desktop\node_modules` 里 10 个自制包孤儿目录未删（对加载无影响，删/留等价）。

## 2026-09-26（凌晨）· 排查：桌面端「一直在刷新，停不下来」—— 1.5s 心跳环被「同值重设」放大

**现象**：用户在 Miasaki 里点了一下刷新之后，界面「一直刷新、停不下来」，最终 **01:44:05**
被壳自身以 `quit repeated (frontend unresponsive?) → force exit, backend kept` 强制退出。

**现场证据**（均为实测量，非推测）：

| 事实 | 数据 |
|---|---|
| `%LOCALAPPDATA%\miasaki\pet.log` 规模 | **156945 行 / 4.7MB**，最后写入 01:44:05 |
| 桌宠状态重设速率 | 5070 行 / 3839 秒 = **1.32 行/秒**，与 1500ms 心跳周期严丝合缝 |
| 壳轮询主线程阻塞 | `[00:36:41] hash poll slow 492ms → backoff 3000ms`（慢判定阈值 250ms） |
| 注入层 hash 写入 | `syncHash` 由 `setInterval(petEvalIntensity, 1500)` 驱动且**无条件** `replaceState` |

**根因链（三处叠加，缺一不成环）**：

1. `plugins/dsh-pet-panel/lib/client.js`（`PET_HB_MS = 1500`）每轮把 `petPanel.ts = Date.now()`
   写进 `window.__miasakiPetPanel` —— **时间戳每轮必变**；
2. `themes/src/02-core.js` 的 `syncHash` 把它并入 URL hash（`&petts=`）⇒ **hash 每轮必变**；
3. `src-tauri/src/main.rs` 的 hash watchdog 见 fragment 变化就对**同值**重设 `pet.set_mode()` +
   `pet.set_intensity()` —— 这两个恰是全文件仅有的两个**没有内部去重**的 setter
   （`set_theme` / `set_activity` / `set_waiting_approval` / `set_official_state` / `set_fleet`
   都已有去重）。

于是每 1.5s：桌宠被重设并重绘一次、写 2 行日志。**点「刷新」刷不掉它** —— 刷新只会把注入层与
pet-panel 心跳一起重启，环立刻重建；这正是「停不下来」的直接解释。

**落地**（三处，各带行为闸门）：

- **P1 壳侧值去重**（`src-tauri/src/pet_native.rs`）：`set_mode` / `set_intensity` 改为与
  `set_theme` / `set_activity` 同构 —— 同值不写日志、不赋值。**断环的关键一处**；
- **P2 壳侧区分「整份状态变了」与「只有心跳变了」**（`src-tauri/src/main.rs` 新增
  `fragment_signature`）：仅 `petts` 变化时清掉重绘类字段（theme / int / act / wait / cmd /
  bg / move），**但官方六态心跳照常推进**。此处刻意**不**写成「签名相同就 `continue`」——
  那会让 `set_official_state` 不再被调用、`official_at` 不刷新，5s 后通道判静默、桌宠整体
  回落 DOM 兜底，那是**功能回归而不是优化**（设计时自查拦下，已写进代码注释与闸门）；
- **P3 注入层写入判重**（`themes/src/02-core.js`，新增 `@slice:hash-sync` 切片标记）：目标 hash
  与当前**逐字节一致**时不发 `replaceState`；任何字段真的变了（含心跳推进）仍照写。

**验证**：

- `themes` 单测 **78 passed / 0 failed**（新增 `themes/test/hash-sync.test.js` 7 例，钉住判重
  **两侧**：逐字节一致 → 一次都不写 / 任何真字段变化 → 必须写，另含心跳同值重发不写入）；
- `cargo test --bin miasaki` **79 passed / 0 failed**（新增
  `fragment_signature_ignores_heartbeat_only_change`：8 类真变化不得被吞 + petts 首/中/尾剔除
  + 不误伤 `pettool` / `petkey`）；
- `node ../scripts/verify-all.mjs`（MSVC 环境 + cargo 入 PATH）**全绿**：desktop **30/30**、
  七线合计 106 项；该闸门清单已登记新增的 `test hash-sync (syncHash 写入判重)`；
- `node scripts/build-init.mjs` 重建 `src-tauri/injected/theme-init.js`（13 片、令牌完备性校验通过）。
- `npm run verify`（headless Edge 视觉闸门）本次**未跑**：需创建命名管道 / GUI 子进程，在
  `workspace-write` 沙箱下必然失败（脚本自身已在报错文案里注明），属环境边界而非代码问题。

**旁支发现（本次未处理，另行立项）**：

- `~/.dsh/miasaki-canvas/workspaces.json` 已膨胀到 **84,193,161 字节**（内容含历史会话消息
  全文），且策略是「任一会话事件即整体重写」—— 采样时每 3 秒仍在写；`server.log` 另有
  `canvas: workspaces.json 已被另一个 dsh web 实例修改` 的实例争抢警告；
- `server.log` 记录到后端曾因第三方插件 `@yeesy369/dsh-web-permission` 导入
  `@deepseek-ai/dsh-settings` 中不存在的 `settingsNamespace` **启动即崩**，被 backend-watchdog
  反复重拉（日志里 63 行带不同 token 的启动记录）。该插件目录现已不存在，属历史故障，但同类
  不兼容插件仍可能再次触发同一形态的「重拉—再崩」循环。

**结案（2026-09-26 09:52 实测）**：用户复现仍为「闪」—— 排查发现**部署的 exe 仍是 9/25 22:58 的旧版**
（`C:\ProgramData\MiasakiApp\Miasaki.exe` 与 `dist\Miasaki.exe` 时间戳一致，都早于本次源码改动），
即上列三处修复**从未被编译进去**。重新 `npm run build`（exe 环节成功并自动签名；MSI 环节
`light.exe` 失败 —— 按 README「exe 与 MSI 环节分离」该失败不影响入口）→ 覆盖 `dist\Miasaki.exe`
→ `npm run deploy`（8 项校验全 PASS、哈希一致）后实测对照：

| 指标 | 旧 exe | 新 exe（启动后 75 秒） |
|---|---|---|
| `set_mode` 写入 | 随每次 hash 变化，持续 **1.33 行/秒**（5 小时 156945 行） | **0 次** |
| `set_intensity` 写入 | 与 `set_mode` 成对 | **1 次**（启动初值） |
| `pet.log` 增量 | 约 80 行/分钟 | 75 秒 **15 行** |

用户确认「界面持续闪烁、反复重绘」已消失，新版本（哈希 `C91494F30AC0A69D`）连续 75 秒无一次
同值重设。

**教训（本次真正踩到的坑）**：修复只落到**源码**不算完成 —— `themes/src/*.js` 的注入产物与 Rust 侧
**都编译进 exe**，只重开应用会继续跑旧行为，且界面表现与修复前**逐帧一致**，极易误判为「修了没用」。
自查判据：`Get-Item C:\ProgramData\MiasakiApp\Miasaki.exe | Select LastWriteTime` 必须**晚于**
最后一次源码改动时间（本次即 09:41:57 > 01:51:30）；改完先构建再让人验证。

## 2026-09-25（深夜）· 排查：失败页误报「未检测到 dsh」＋ 失败现场自证落地

**现象**：从桌面快捷方式（`C:\ProgramData\MiasakiApp\Miasaki.exe`，Medium IL —— WebView2 正常、
`pet.log` 有 `mica backdrop applied`）启动，主界面停在唤醒页提示「未检测到 dsh，请安装 DeepSeek
Harness」，点「检查 dsh」返回 `未找到 dsh（不在 PATH）` + `（dsh --version 执行失败）`。
而**实测 dsh 装得好好的**：`%USERPROFILE%\AppData\Roaming\npm\dsh.cmd` 存在、
`dsh --version` = `0.1.7-rc.2`、`where dsh` 在正常会话里能找到 —— 失败页把用户引向了
「去重装 DSH」这个**错误方向**。

**已定位的失败路径**（两条硬证据）：① `pet.log` 本次启动**没有** `shutting down dsh backend pid …`
⇒ `DSH_PID` 从未写入 ⇒ `spawn_dsh()` 返回 Err；② `server.log` 自 22:33 之后**一行未增**
⇒ `cmd.exe` 从未真正执行到 `dsh web`。界面那句文案只可能出自 `start_launch_sequence` 的
`Err(e)` + `!dsh_ok` 分支，与两条证据互相印证。

**为什么事后回溯不出根因**（三处吞错，本次一并修掉）：

1. `cmd_capture` 用 `.ok()?` 把「cmd 根本起不来」与「cmd 跑了但找不到 dsh」压成同一个 `None`；
2. `spawn_dsh` 失败只 `set_status`，**不落日志、不生成诊断报告**；
3. `bootstrap.json` 的 `detail` 先被 waiting 心跳（`update_bootstrap_attempt("waiting", None, None)`）
   覆盖，再被下次启动的 `bootstrap` 重置 —— 唤醒页那条「上次启动未正常完成：<detail>」因此**永远读不到**。

**落地**（`src-tauri/src/main.rs`，纯增强，不改动拉起/探测行为）：

- 新增 `dsh_env_facts()`：失败页「检查 dsh」现在附带四项环境事实 —— ① `cmd.exe` 能否执行
  （**带 os error 码**：267 = 当前目录无效、5 = 拒绝访问）；② PATH 里有没有 npm 全局目录
  （explorer 环境陈旧时的典型缺失）；③ `dsh.cmd` 在不在（在即证明「装好了」，与 PATH 无关）；
  ④ 当前工作目录是否有效（子进程默认继承它）；
- `spawn_dsh` 失败时落 `pet.log`（含错误原文），不再只留在状态栏；
- 新增 `heartbeat_bootstrap()`：心跳只推进 `at`，**保留** phase/detail/dshAvailable；
  `update_bootstrap_attempt` 在 phase=`bootstrap` 时保留上一轮 detail ⇒ 失败原因能活到下一次启动的唤醒页上。

**验证**：`cargo check --bin miasaki` 通过（10.14s，无错误无警告）；`cargo test` **78 passed / 0 failed**；
`scripts/`、`ui/test/` 中无 `dsh_check` / `bootstrap_state` 引用 ⇒ 未触及闸门语义。

**结案（2026-09-26 00:23 抓到现场）**：同一个 exe（部署目录 mtime 仍是 22:58:20）在 **23:50:19** 再次启动
即**完全正常** —— 台后监控抓到完整序列：`bootstrap`(23:50:19.532) → `waiting` + **`dshAvailable: true`**
(23:50:20.043) → `waiting`(23:50:23.005) → **`up`**(23:50:23.474)，3080 与 39800 均在监听。
`dshAvailable: true` 直接证明那一刻 `cmd /C where dsh` **成功执行**（且 PATH 里能找到 dsh）
⇒ **23:26 是瞬时报障，不是稳定的环境缺陷**（同一 exe、同一机器、同一启动入口）。
最符合的解释：22:58 刚构建 + `npm run deploy` 的 exe 在 **23:26 是首次运行**，安全软件对
「新程序首次创建子进程」的实时拦截与三个观测点（cmd 起不来 / 探测失败 / 日志一行未增）全部吻合；
21:40、22:33 两次成功跑的都是更早的构建，不构成反例。判据：若「重新构建 + 部署后的首次启动」
再次复发即坐实该路径 —— 届时自证版本会直接给出 os error 码。

**随之排除的候选**：explorer 环境的 PATH 陈旧（`dshAvailable: true` 证明该环境下 `where dsh` 可用；
本机 `HKCU\Environment` 最后写入 2026-09-23 23:03:51 亦无冲突）、以及父进程工作目录失效
（快捷方式 `WorkingDirectory` = `C:\ProgramData\MiasakiApp`，有效）。旁证一条：本机存在 `<本机用户组>\CodexSandboxUsers` 组
（注释 `Codex sandbox internal group (managed)`，成员 `CodexSandboxOffline` / `CodexSandboxOnline`），
`%LOCALAPPDATA%\miasaki\*` 已被打上该组 `ReadAndExecute` 的 ACL ⇒ 本机确有沙箱机制在介入进程/权限；
但**尚无证据**表明它拦截了 Miasaki 的 `cmd.exe`（`server.log` 里那条
`/usr/bin/bash: … /c/Windows/system32/cmd: Permission denied` 出自另一个 bash 工具上下文）。

## 2026-09-25（晚）· 排查：MSI 打包失败（结论＝会话环境限制，非项目配置）

**现象**：`npm run build` 的 exe 环节成功、MSI 环节失败，而 tauri 只给出一句
`failed to run …\light.exe` —— **light 的 stderr 没有被转发**，这就是此前只能"挂账"的原因。

**排查**：改用 `npx tauri build --verbose`（会打印被调用的完整命令行与子进程输出），
两层报错先后暴露：

1. `LGHT0001 … 对路径"%LOCALAPPDATA%\Temp\xxxx.tmp"的访问被拒绝`（`UnauthorizedAccessException`，
   调用栈含 `TempFileCollection.EnsureTempNameCreated`）—— light 需要一个**可写的 `%TEMP%`**；
2. 把 `TEMP`/`TMP` 指到 `target/tmp` 后，立刻撞上 `LGHT0217 : Error executing ICE action 'ICE01' …
   The Windows Installer Service could not be accessed` —— 而当时 **`msiserver` 实为 `Running`**。

**结论**：两层都是**执行会话的环境限制**（受限令牌 / 沙箱挡住了 `%TEMP%` 写入与服务访问），
**与项目配置无关**。三条取证：① 手动给 light 加 `-sval`（跳过 ICE）后**成功产出 37.62 MiB MSI**；
② `bundle/msi/` 里那份 **2026-09-04** 的 MSI 证明这条链在正常桌面会话里是通的；
③ 先做过"旧 MSI 被占用"的假设检验 —— 独占读写试开通过，**已排除**。

**同一根因的既有影响**（当时误判为 cargo 特有）：受限会话里 `cargo test` 的测试进程写系统
`%TEMP%` 得到 os error 5（10 例假红）。当时的处置是把测试临时目录统一改到 `target/test-tmp/`
—— 那是本项目侧的**真实改进**（测试不再依赖系统 TEMP），与本次排查结论互相印证。

**落地**：排查路径 + 两条变通写进 `README.md` 新增的「打包（MSI）失败排查」章节。
**未改任何构建配置** —— 不为环境问题给项目加复杂度；发布用 MSI 仍应在正常桌面会话里走完整 ICE 校验。

## 2026-09-25（晚）· 契约 v1.1：受控写能力（事件驱动，不新增 hash 写者）

**新增**：`window.miasakiDesktop` 加 `theme.set(name)` 与 `window.controls.{minimize,maximize,close}`。

**关键设计：契约自己不写 hash**。契约分片是独立 IIFE，拿不到寄生 IIFE 里的 `apply` / `petHashCmd`；若在那里直接实现写通道，会立刻造出**第三个 hash 写者**（正是 W0-T0.2 刚修掉的竞态）。因此写能力一律**派发内部事件**：

- `theme.set` → `miasaki-theme-set` → `02-core.js`（寄生）执行 `apply()`；
- `window.controls.*` → `miasaki-window-command` → `06-titlebar.js`（寄生）映射为 `petHashCmd('min'|'max'|'close')` —— **复用唯一写者**，写者数量不变。

**两条纪律**：

1. **双向校验**：契约侧白名单（且只暴露 `minimize`/`maximize`/`close` 这些人话名，内部协议名 `min`/`max` **不透出**），执行侧（寄生分片）**再校验一次** —— 事件可被任意页面脚本派发，不能只靠发起方自觉；
2. **返回值语义写清**：`true` = 已派发，**不代表已生效**（Rust 侧 33ms 轮询消费并按 `seq` 去重）；需要回执请订阅既有通道（如 `window.onMaxStateChange`）。

**同批修正文档的一处不一致**：原文写"新增能力要提升 `protocolVersion`"，但那与 `has()` 探测机制重叠。现明确：`protocolVersion` **只在破坏性变更时提升**，增量能力只追加 `capabilities` 条目 —— 旧插件完全不受影响。本次 v1.1 **`protocolVersion` 仍为 1**。

**验证**：契约闸门 11 → **15 例**（新增：派发与白名单拒绝 / 人话名不透内部协议名 / 只派发不写 hash / 寄生侧监听的静态断言）；`verify-all` 七线全绿、desktop 29/29；`cargo test` 78 例。已构建部署（exe 哈希 `1C4D41812F1D4A45`）。

**待实机验收**：DevTools 里执行 `window.miasakiDesktop.theme.set('kurkuriel')` 应切主题；`window.miasakiDesktop.window.controls.minimize()` 应最小化窗口；`theme.set('bogus')` 应返回 `false` 且无任何副作用。

## 2026-09-25（晚）· W5 自更新降级方案：只查、只提示、只打开下载页

**边界写死**：真正的自更新需要三样本项目目前没有的东西 —— **签名密钥的保管链**、**CI 产线**、**安装前的任务准入**（官方 Electron 用 `update-tasks lock` 排空在途请求才敢 `quitAndInstall`；本项目的停机准入在 `recovery.rs::stop_decision`）。缺这些还做静默安装，风险很直接：**更新到一半打断用户正在跑的会话**。所以 `src-tauri/src/update.rs` 的边界是：**能查、能提示、能打开下载页，绝不自己下载或安装**。

**更新源由用户自管**（不猜默认值）：`%LOCALAPPDATA%\miasaki\update-source.json`（与 `server.log`、诊断报告同目录，点「打开日志目录」即可见）

```json
{ "feed": "https://example.com/miasaki/version.txt", "page": "https://example.com/miasaki/" }
```

- `feed` 返回**纯文本版本号**（如 `0.2.0`）—— 刻意不用 JSON 响应：少一层解析就少一类失败面，用户自己维护时也更容易写对；
- 缺文件 / 缺键 / 非 http(s) URL ⇒ **明确的中文错误（含路径）**，不猜、不回落默认源（一个假的默认源比没有更糟）；
- 非 http(s) scheme 一律拒绝（这两个值分别交给 `curl` 与系统浏览器，放行 `file:`/`javascript:` 没有正当用途）。

**零新依赖**：用系统 `curl.exe`（Win10 1803+ 随系统提供，本机实测 8.21.0）而不是引入 HTTP 客户端（ureq + rustls ≈ +1.5 MB 与一段编译时间）；打开下载页用 `ShellExecuteW`（比 `cmd /C start` 少一次 shell 解析链）；`windows-sys` 加 `Win32_UI_Shell` 特性。

**交互**：托盘「检查更新」→ **后台线程**跑（curl 最长 15s，绝不阻塞托盘菜单处理线程）→ 原生对话框：有新版本则问「现在打开下载页吗」（Yes/No），文案显式写明「本应用不会自动下载或安装」；已最新给一句确认；失败给可读原因 + 配置文件路径。

**版本比较**（纯函数，单测覆盖）：允许 `v` 前缀；截断预发布/构建元数据（`0.2.0-rc.1` → `0.2.0`）；按段比较且补零（`0.2.1 > 0.2`、`10.0.0 > 9.9.9` 不按字符串比）；**任一侧无法解析 ⇒ 一律不报新版**（宁可漏报 —— 一个假的新版本提示会把用户推去装不该装的包）。

**验证**：`cargo test` **78 passed / 0 failed**（update 模块 5 例）；`verify-all` 七线全绿、desktop 29/29。已构建部署（exe 哈希 `2EAF2F8FEEF9D376`）。

**待实机验收**：① 未配置更新源时点「检查更新」→ 提示配置路径（不发网络请求）；② 配一个真实 `feed`（内容版本号大于 0.1.0）→ 弹「发现新版本」并可打开下载页；③ `feed` 内容改成 `0.1.0` → 提示已是最新；④ 断网 → 可读的失败提示（不是静默、不是假装已最新）。

## 2026-09-25（晚）· W4.2 材质分层：壳说事实、页面选分支（消除双层模糊）

**问题**（跨线评审实测）：外观线的玻璃档位 `mica` 语义是「**用系统云母**」，但实现是页面侧 `backdrop-filter: blur(40px) saturate(1.6)`。Win11 上原生 Mica 同时生效 ⇒ Chromium 的模糊叠在 DWM 材质之上 = **两层模糊**：更糊、更耗电，而且与档位语义自相矛盾（外观线自己文档里标注的"web 近似、非 Win11 真 Mica"正是这个矛盾的注脚）。且 `data-mia-glass` 与 `MIASAKI_NO_MICA` 此前**互不知情**。

**分工**（本次定的契约）：**壳负责说事实，页面负责选分支**。

- 壳：`initialization_script` 前缀注入**预判值** `window.__MIA_NATIVE_MICA__`（Win11 = 系统 build ≥ 22000 且未设 `MIASAKI_NO_MICA`）；页面就绪后（600ms）用 DWM 的**实际结果**广播 `miasaki-native-material`（`push_native_material`，与 `push_max_state` 同构）；
- 注入层：`themes/src/12-material.js`（新分片，独立 IIFE）把事实落到 `html[data-mia-native-mica="on|off"]`；
- 外观线：`mica` 档的玻璃规则改挂 `:not([data-mia-native-mica="on"])` —— 原生生效时**不加**页面侧模糊，只留 alpha tint。

**为什么首帧就是对的**：外观线的 boot style 写在 index.html 文本里（**解析期**生效），而 `12-material.js` 在 `document_start` 就跑（`initialization_script`）——**比解析期更早**。因此那条 `:not(...)` 选择器首帧即命中正确分支，不存在"先叠一层再撤"的闪烁。预判只在 DWM 实际拒绝材质时失准，由 600ms 的广播修正。

**边界**：`light` / `frost` 是「页面自己做玻璃」的独立档位，与原生材质叠加属用户选择，**不掺入**该条件（测试钉死）；注入层**只搬运事实、不做决策**（不读外观线配置、不读 `data-mia-glass`），拿不到预判一律按 `off`（保守 —— 宁可让页面侧玻璃兜住视觉，也不要"以为有原生材质、结果什么都没有"的裸窗口）。

**改动面**：`main.rs`（`native_mica_expected` + `push_native_material` + init 前缀）· `diag.rs`（抽出 `windows_build_number()` 供预判复用）· `themes/src/12-material.js`（新）· `appearance/lib/config.js`（`buildGlassBootCss` 条件化）· 两侧各加闸门。

**验证**：`cargo test` 73 例全过；`verify-all` 七线全绿、**desktop 29/29**（新增 material 闸门 8 例）；appearance 16/16（`config.test.js` 加 W4.2 断言）。已构建部署（exe 哈希 `5DBF81ED812E1177`）。

**待实机验收**：① Win11 下选 `mica` 档 → 侧栏 / 对话 / 右栏**只有一层模糊**（与 `frost` 档对比质感，不应更糊）；② `MIASAKI_NO_MICA=1` 启动 → `mica` 档回落到页面侧模糊（此时它是唯一模糊来源）；③ DevTools 里 `document.documentElement.getAttribute('data-mia-native-mica')` 与环境变量设置一致；④ 切 `light` / `frost` 不受影响。

## 2026-09-25（晚）· W2 取证与可靠性 + W3 关闭语义 + W4 表现层（官方桌面端借鉴第二批）

**背景**：同 `official-desktop-adoption-plan-2026-09-25.md` 的 W2–W4（2026-10-08 移出公开仓 → 本地 `_refs/internal-plans/`）。
Rust 侧（W2）由子代理实施、Lead 复核并修正两处判据；全部经 `cargo test` 与七线回归验证。

### W2 · 取证与可靠性（对症 P0「偶发全黑无响应」）

| 模块 | 内容 |
|---|---|
| `src-tauri/src/diag.rs`（新增 ~1160 行） | **诊断报告**：事实头（时间/版本/平台/WebView2 版本读注册表/locale）+ `--- error ---` + `--- renderer console (error level, oldest first) ---`（64 KiB 最近优先）+ `--- host tail ---`；文件名 `crash-<ISO8601>-<source>.log`（source ∈ main/host/renderer/web-boot/watchdog），**保留最近 10 份**且只删匹配自身模式的文件（`server.log`/`pet.log` 永不误伤）。**`panic = "abort"` 下走 `std::panic::set_hook`** —— 该配置 `catch_unwind` 抓不到任何东西，panic 点即唯一取证点。<br>**进程内看门狗**：独立 OS 线程 500ms 一拍，读**主窗 UI 线程**心跳（`wv.url()` 是派发到主线程的同步 COM 调用，返回即证明主窗消息泵在转）；5s 无心跳 → 落盘现场（缺失时长 + 最后 hash + 关键状态 + 后端存活性 + server.log 尾），30s 才请求恢复对话框；恢复后落 `recovered` 并重置。**桌宠线程自持 `GetMessageW` 消息泵，不属本判据、也不背锅**。 |
| `src-tauri/src/recovery.rs`（新增 ~680 行） | **原生恢复对话框**（Win32 `MessageBoxW`，不依赖 WebView2 健康度）：退出 / 重启 / **停用第三方插件后重启**。「停用」= 备份 `cordis.patch.yml` 为同目录 `.bak-<unix_ms>`（冲突追加序号、**绝不覆盖既有备份**）+ 把 `package.json` 的 `dsh.profile.bundles` 重置为基线（**失败即中止、原文件逐字保留**）；profile 名有路径穿越硬闸门。端口占用降级两按钮。<br>**分级停机状态机** + `stop_backend_tiered`（软杀 → 等 → 强杀 → 等 → 再强杀 → 记录未退出 PID）。 |
| `main.rs` | **Job Object**（`KILL_ON_JOB_CLOSE`）把自拉后端纳入 Job，壳崩溃时由 OS 回收整棵进程树。**停机判据一行未动** —— 「3080 上仍有本进程树外的客户端 → 保留后端」（2026-09-23 断线事故修复）原样保留并配断言单测。 |

**两处必须记住的事实**：

1. **Job 与「保留后端」的冲突及取舍**（Lead 复核结论）：判定 Retain 时 `retain_job_until_exit()` 把 Job 句柄永久摘除（等价于「本进程没有 Job」），代价是此后壳崩溃**不再回收那个后端**。**认账**：该场景下它本就有别的用户在用，按既有语义不该被杀 —— **保「外部客户端不断连」优先于「崩溃时回收」**。
2. **`taskkill` 不带 `/F` 杀不掉控制台进程**（只发 WM_CLOSE，而 `cmd.exe`/`node.exe` 没有消息循环）⇒ 软杀阶段对后端注定白等，真正生效的是强杀。已钉进注释与回归测试，**防止后人误以为「软杀成功了」而裁掉强杀级**。

### W3 · 关闭语义改为「关闭 = 隐藏到托盘」（对齐官方）

- `CloseRequested`（含 Alt+F4 / 任务栏关闭）与标题栏 ×（hash `cmd=close`）**不再退出**，统一走 `hide_to_tray()`：首次弹**一次性原生确认**，确认后写 marker（`%LOCALAPPDATA%\miasaki\background-close-confirmed`）；取消则窗口保持可见、下次仍会问。marker 让交互**可重放、可测试**（删文件即回到首次态）。
- **真退出只经托盘「退出」/ 桌宠「退出应用」** → 前端确认弹窗 → `cmd=shutdown` → 分级停机停后端。5s 内重复请求仍是「强制退出（不杀后端）」兜底。
- `ui/loading.html` 失败页加「恢复选项」按钮，把 W2 的原生三按钮暴露到页面侧。

### W4 · 表现层

- **W4.1**（appearance 线，另见该线 CHANGELOG）：首帧注入行加官方六种 kind 白名单 —— 前端对未知 kind 是**启动期抛错**（整页起不来），产出侧必须自证每一行都合法。
- **W4.3 窗口底色回传**：`02-core.js` 新增 `resolveNativeBg()`（半透明底与 `html` 底合成到不透明；**拿不到不透明底就如实放弃上报**，绝不猜颜色），经 hash `bg=RRGGBB` 回传；Rust 侧 `parse_fragment` 校验 6 位十六进制（脏值不透传）、`apply_window_bg` 消费 —— **仅 Mica 未生效时**（`MICA_ACTIVE`），否则会盖掉系统材质。窗口底至此不再只是「创建时算一次的硬编码两档」。
- **W2 收尾 · 渲染层 console 旁路**（`themes/src/11-console.js`，新增）：诊断报告的 `--- renderer console ---` 段此前**恒为空**（Rust 侧 `diag_console`/`push_console_line` 早已就位但无写者），而挂起类 P0 的线索恰在渲染层。旁路 `console.error` + `error`/`unhandledrejection`，环形缓冲（50 条 / 16 KiB，丢最旧）+ 2s 批量 `invoke('diag_console')`；**只旁路不改变**（原生调用照常、记录失败不影响原调用）、**只顶层 frame**（避免 iframe 重复灌）。

### 同批修正（复核子代理产物时发现）

- **`taskkill` 结局判据**：Windows 控制台程序的错误串是**系统 OEM 代码页**（简体中文 GBK），`from_utf8_lossy` 后中文成 U+FFFD ⇒ 原「文本匹配 `denied`/`拒绝访问`」判据把**权限拒绝误判成 `Failed`**（回归假红）。改为：用法错误（ASCII）→ `Failed`；否则以**目标进程是否仍存活**为准（活着 = 系统拒绝；已死 = 其实成功）。
- **测试临时目录**：`diag`/`recovery` 的 4 处测试原用 `std::env::temp_dir()`，本机受限环境下 `create_dir_all` 返回 os error 5 ⇒ 统一改为 `target/test-tmp/`（cargo 自己可写，测试产物不再进系统 TEMP）。

### 追加防御：隐藏/最小化时放宽看门狗阈值（同日复核）

`wv.url()` 虽是 Rust 侧发起的同步 COM 调用，但 WebView2/Windows 对**不可见宿主**存在节流与遮挡（occlusion）处理的可能 —— 若此时仍按 5s 判据，会把「节流导致的调用变慢」**误报成挂起**。**假报告比漏报更伤诊断的可信度**（报告的价值全在信得过）。

处置：主窗 UI 线程喂心跳时一并上报 `is_visible() && !is_minimized()`，看门狗按可见性选阈值 —— 可见 **5s**（快速取证）/ 不可见 **90s**（容忍节流）。**放宽不是取消**：隐藏态真挂死仍在 90s 后落盘（用户此时看不到窗口，晚一点取证可接受）。可见性原子量默认 `true`（判据未就绪时按最严格阈值走，宁可多报不可漏报）。

单测覆盖三条：同一 gap 可见报 / 不可见不报；阈值收紧立即生效（窗口被重新打开）；隐藏态超 90s 仍报。

### 手动生成诊断报告（托盘入口，同日）

托盘菜单新增「生成诊断报告」：与自动路径**同一套** `collect_facts` + `format_report` + `write_report`（含轮转），仅来源标记为 `Source::Manual`、原因写"用户手动触发"。点击后原生信息框回显**完整路径**（成功与失败都回显 —— 取证模块的唯一价值就是"可诊断"，静默成功或静默失败都会毁掉它）。

为什么要它：取证链路此前只能在崩溃 / 挂起时被触发，用户想验证"它到底工作不工作"得人为阻塞消息泵，日常怀疑卡顿时更是无门。这个入口把诊断从"出事才跑"变成"随手可跑"。

配套三处：`Source::Manual` 同时进 `as_str` / `parse` / **`is_report_file_name` 白名单**（漏最后一处会让手动报告**永远轮转不掉**、点几次堆一堆）；`recovery::show_info` 用 Win32 `MessageBoxW`，与恢复对话框同一条纪律 —— 不依赖 WebView2 健康度；单测覆盖「命名与轮转识别成对」+「manual 与其它来源共享配额且不误伤 `server.log`/`pet.log`」。

**验证**：`cargo test` **73 passed / 0 failed**（含 3 例真机进程级测试）；`node scripts/verify-all.mjs` 七线全绿、**desktop 28/28**（W1 后 26 → W4.3 后 27 → console 钩子后 28）。

**待实机验收**：① 人为阻塞主窗消息泵 → 5s 内生成 `crash-*-watchdog.log`；② 隐藏/最小化到托盘静置 2 分钟**不应**产生报告（已加阈值防御，此条转为「确认防御生效」）；③ release（`panic="abort"`）下人为 panic 是否真落盘；④ 关闭 → 隐藏 → 托盘召回全链路 + 首次确认与 marker 重放；⑤ `MIASAKI_NO_MICA=1`（Win10 等价）下切主题窗口底色跟随。

## 2026-09-25（晚）· 红条过滤 ResizeObserver 调度产物（注入层缺陷误报修复）

**起因**：用户实机截图，桌面壳注入层红条常亮
`MIASAKI-ERR[1]: ResizeObserver loop completed with undelivered notifications.`，
`@` 后跟的既非脚本路径而是**文档 URL（含 hash）**（红条文案把 `e.filename` 末段
+ `e.lineno` 拼在消息后；该事件无脚本来源，filename 落回页面 URL）。
实机 hash 快照同时用于交叉验证：`pet=thinking&pettool=&petts=…&petkey=&diag=603.1.1.1.0.1.727.793.DIV.fixed%2F9999…`——
hash 字段本身拼装正确（`pettool=` 为空即无工具名），非格式缺陷。

**根因判定**（环不在注入层，修不了也不该我们修）：Chrome/WebView2 在 RO 回调引发
观察元素尺寸反复变化、超过单帧派发上限时抛此 ErrorEvent（Firefox 措辞为
`ResizeObserver loop limit exceeded`）。逐处核查四条 RO 链：
① 注入层唯一自建 RO（`runtime.js` 侧栏几何 `watchSidebarEl`）——回调只读布局、
只写 `position:fixed` 的 `#miasaki-titlebar`（`--ms-sidebar-w` / `--ms-details-left`），
**结构上不可能自反馈**；② DSH 本体 `conversation` 的 `seatResizeRef`（观察 scroller
却往 scroller 写 `--dsh-composer-height` / `--dsh-conversation-viewport-height`）——
两变量唯一消费方是 chat 包两个浮层（`contain:layout` + absolute/sticky，不回流尺寸），
收敛；③ chat `follow.bind` 流式跟滚 / 虚拟列表、attachment `updateEdges`、
trajectory `measure`——均无「观察即写自身尺寸」模式。结论：触发者是宿主页自身
观察器（流式输出 / 布局过渡期间的经典 Chrome 行为），误报会让红条与 `ERR_COUNT`
（hash diag `errCount` → Rust 日志）长期「狼来了」。

**实施**：`themes/src/00-boot.js` + legacy 回退 `themes/runtime.js` 的 error trap
新增 `isBrowserArtifactError(e)` 双重判据过滤——消息必须命中
`ResizeObserver loop (completed with undelivered notifications.|limit exceeded.)`
两个浏览器既有变体之一，**且** `e.lineno` 为 0/缺失（真实脚本异常必有行号）。
过滤事件不进红条、不计入 `ERR_COUNT`；其余行为（单例红条 / `[N]` 计数 /
parentNode 判空重建）不变。

**验证**：过滤判据单测 11 例 + vm harness 行为验证 8 例（产物两措辞均不渲染；
真实异常仍进红条且计数从 1 起；单例与重建语义不回退）全 PASS；`npm run gen-init`
重建通过（10 片、令牌校验 + 三道自校验）。**注意**：`main.rs:19` 以
`include_str!` 把 `src-tauri/injected/theme-init.js` 编译进二进制，须重新
`npm run tauri build`（或 dev）后重启桌面壳生效，热刷新不够。

- 触摸点：`themes/src/00-boot.js`、`themes/runtime.js`、本文件。
  构建产物 `src-tauri/injected/theme-init.js` 已随 gen-init 更新（gitignore 覆盖）。
- 用户待执行：重新构建并启动桌面端（`npm run tauri dev` 或 `build`），复现场景
  （agent 流式输出期间）红条不再出现；若仍有红条，按消息文本定位真实脚本异常。

### 实机验收（2026-09-25 22:16–22:30 · 上文「用户待执行」的闭环）

- **构建/部署**：`npm run build`（MSVC x64 开发者环境 + cargo 1.95）→ exe 编译与本地证书
  签名成功（SHA256 `AF14DA12…`），复制到 `dist/` 后 `npm run deploy` →
  `C:\ProgramData\MiasakiApp`（8/8 PASS，两端哈希一致）。**MSI 打包未过**：`light.exe` 报
  `LGHT0001`「访问路径 `%LOCALAPPDATA%\Temp\*.tmp` 被拒绝」，把 TEMP/TMP 指向可写目录后
  **仍复现** ⇒ 本机 WiX 环境限制（非代码问题，见 README §构建环境三件套的新补注）；
  exe 本体已产出，安装包可在普通终端重跑 `npm run tauri build` 补齐。
- **二进制自证（"刷新页面不够"的闭环）**：直接在 exe 内检索到 `isBrowserArtifactError`、
  `MIASAKI-ERR[` 与 RO 产物判据注释段 —— `include_str!` 内嵌的注入脚本确已随二进制更新。
- **验证①·受控真实触发（真实 WebView2，11/11 PASS）**：壳以 `MIASAKI_REMOTE` 指向本地探针页
  （`_refs/scripts-archive/redbar-probe.mjs`）：真实 RO 调度产物被**真实抛出**（独立监听器
  见证 `lineno=0`、filename 落文档 URL —— 与实机红条截图的 `@` 后缀同形），红条全程 `null`、
  diag `errCount` 恒 0；期间累计 8690 条 error 事件（绝大多数是 RO 产物）无一污染红条/计数；
  随后注入真实未捕获异常 ⇒ 红条 `MIASAKI-ERR[1]: Uncaught Error: …` 亮起、errCount=1
  （**防过滤过度**）、单例语义不回退；142 段落 / 6s 流式渲染压力期间红条文本逐字节不变。
- **验证②·真实 DSH 页面 + 真实模型流式输出（5/5 PASS）**：无头 Edge + CDP 打开
  `127.0.0.1:3080`（注入**同一份** `theme-init.js` + 壳同款鉴权 cookie），真发一条消息 ⇒
  流式 20 次 DOM 增长（630 → 1366 字符）+ 视口每 1.5s 抖动强制重排，红条全程 `null`、
  `errCount ∈ [0,0]`。**诚实注记**：该场景本次**未自然触发** RO 产物（监听器计数 0），
  故它证明的是「真实流式期无红条 / 无虚增」；**过滤生效的直接证据来自验证①**。
- **验证③·壳内真实页面交叉印证**：正常模式壳的 `hash-diag`（变化才落盘）在真实 DSH 页面
  窗口内 errCount 恒 0；同一份日志里探针注入真实异常的两次运行精确落盘 errCount=1。
- **复跑**：首次验证在 11 片产物（`EDD01B15…`）上完成；部署**含并行新增 `11-console.js`
  的 12 片产物**（`AF14DA12…`）后同样 **11/11 PASS**。
- 截图证据（`_refs/scripts-archive/redbar-probe-20260925/`，已 gitignore；2026-09-27 归档时与本批探针同目录）：
  `shot-A-ro-loop-filtered.png`（产物期无红条）、
  `shot-B-real-exception.png`（真实异常红条）、`shot-C-real-dsh-page.png` 与
  `shot-D-final-normal-mode.png`（真实 DSH 页面无红条）。
- 遗留：验证在 3080 后端留下 2 个探针会话（"数到 60"、"雨夜的图书馆"短文），可在侧栏删除。
- **观察（未定因、非本次改动引入，记录备查）**：其中一次正常模式启动（22:30:31）出现
  「主窗空白 + 期间无任何 hash 上报（`pet.log` 无 `hash-diag`/`set_mode` 行）」；同一产物
  重启后恢复正常（启动 5s 即落盘 `hash-diag`、3080 两条持久连接、errCount=0）。
  与红条修复无因果关系，未复现，暂不作为缺陷立案。

## 2026-09-25 · W0 顺手修复 + W1 桌面契约 v1（官方桌面端借鉴第一批）

**背景**：官方桌面端（Electron，0.1.7-rc.2）实测分析 → 跨线落地规划，见
`official-desktop-adoption-plan-2026-09-25.md`（2026-10-08 移出公开仓 → 本地 `_refs/internal-plans/`）。
本轮落地 **W0（既有缺陷修复）** 与 **W1（契约层）**；Rust 侧 W2/W3 另行。

### W0 · 四处既有缺陷修复（零风险，先做）

| # | 问题（实测） | 处置 | 闸门 |
|---|---|---|---|
| T0.1 | 壳注入 `window.__MIA_THEME__`（`main.rs:1647-1649`），但 `themes/src` **全片零读取** ⇒ 本地唤醒页（`tauri.localhost`，localStorage 为空）主题退化成 `pure`，而该页 `:root` 默认色板是 zafkiel ⇒ **启动闪窗** | `02-core.js` 主题来源新增最高优先级 `__MIA_THEME__`（`> URL 参数 > localStorage > pure`） | `themes/test/theme-source.test.js`（8 例） |
| T0.2 | `05-sensors.petHashCmd` 写入时**从零构造 hash**、1600ms 后又**整体清空** ⇒ 抹掉 `02-core.syncHash` 与 pet-panel 并发写入的字段（"hash 单写者"约定实际不成立） | 改为**字段级精确增删**（`hashPairs`/`readHashField`/`setHashFields`）；保留其它字段**原始编码**（不用 `URLSearchParams.toString()`，避免 `%20`→`+` 打乱 Rust percent-decode 口径）；TTL 清理加 **seq 覆盖保护** | `themes/test/hash-fields.test.js`（8 例） |
| T0.3 | ① `notifyPet` invoke 的 `set_pet_mode` **命令从未注册**（注册表 `main.rs:1607-1618` 仅 10 个），恒失败并被 `.catch()` 静默吞掉；② 仅供它使用的 `PET_MODES` 与 Rust `main.rs:947 pet_mode_for` 重复定义 | 删除 `notifyPet` + 3 个调用点（`02-core` / `08-ready` / `03-switcher`）+ `PET_MODES`。桌宠联动本来就走 hash `miasaki-theme` → `main.rs:1191-1204` | 语法闸门 + 全量回归 |
| T0.4 | `build-init` 产物（JSON 字面量 + JS 分片拼接）**无自校验**；官方同类 manifest 恰是"尾部 `}` 被截断仍被打包" | 三道自校验：样式 JSON 可解析且键集 == THEMES、**目录下 `.js` 必须全部登记进 `MANIFEST.order`**（漏登记＝静默不打包）、写盘字节一致 | `build-init.mjs` 自证 + 全量回归 |

同批：`themes/src/MANIFEST.json` 删除已过期的 `slices` 行段（与 legacy `runtime.js` 早已非逐字节一致）。

### W1 · 桌面壳 ↔ 渲染层契约 v1

新增独立分片 `themes/src/10-contract.js`，暴露 `window.miasakiDesktop`：
`protocolVersion: 1` / `isDesktop` / `isLocalPage` / `capabilities` + `has()` /
`theme.current|onChange` / `window.onMaxStateChange` / `assets.baseUrl`。

三条纪律（闸门逐条钉死）：**只暴露确实实现的能力**、**只读 + 订阅、不开写通道**
（否则立刻造出第三个 hash 写者——正是 T0.2 刚修掉的竞态）、**子 frame 只给空壳**
（`initialization_script` 注入每个文档，`08-ready.js:3-8` 有"iframe 里浮出两套假窗控"的实机教训）。

设计文档：[`design/desktop-contract.md`](desktop-contract.md)。

**T1.1 结论（推翻规划初稿）**：官方后端 `dsh-host-webserver` 在 index.html 末尾注入
`(globalThis.__DSH_BOOT_READY__ ??= Promise.withResolvers()).resolve()` —— 它**复用我们的 deferred
后立刻 resolve**，故壳无法把 DSH 前端挡在 `onReady()` 之后；首帧就位的正确通道是
`webserver/index-inject`（appearance 线既有做法）。

**验证**：`node scripts/verify-all.mjs desktop` = **26/26 PASS**（W0 前 23 → W0 后 25 → W1 后 26），含 `cargo test` 35 例。
**待实机验收**：① loading 页与 DSH 页主题一致（无闪窗）；② 连续点窗控 / 切主题 / 桌宠上报互不干扰；③ 页面内 `window.miasakiDesktop` 可探测。

## 2026-09-25 · 三个插件的 dsh peer 上界放宽（拆掉 0.2.0 定时炸弹）

**起因**：官方 0.1.7-rc.1 引入**插件 peer 兼容性硬闸门**
（`packages/boot/app-boot/src/plugin-compatibility.ts`）：只校验 `peerDependencies` 中
`@deepseek-ai/dsh` / `@deepseek-ai/dsh-*` 的条目，按 `semver.satisfies(本体版本, 范围, { includePrerelease: true })`
判定，不满足即**拒绝加载**（需 `dsh plugin allow-version` 做精确版本豁免）。

**问题**：`dsh-pet-panel` / `dsh-model-probe` / `dsh-free-model-pool` 声明的是 `^0.1.2-rc.1`，
其隐含上界为 `<0.2.0` —— 即 **dsh 一进入 0.2.0，这三个插件就会被直接拒载**（当前 0.1.7-rc.2 尚在范围内，属定时炸弹）。

**处置**：5 处范围改为 `>=0.1.2-rc.1 <0.3.0` —— 覆盖 0.1.x / 0.2.x，同时保留 0.3.0 的挡板。

| 文件 | 行 | 字段 |
|---|---|---|
| `plugins/dsh-pet-panel/package.json` | 26 | `@deepseek-ai/dsh-settings` |
| `plugins/dsh-model-probe/package.json` | 28–29 | `dsh-settings` + `dsh-host-webserver` |
| `plugins/dsh-free-model-pool/package.json` | 26–27 | `dsh-settings` + `dsh-host-webserver` |

`@deepseek-ai/cordis: ^4.0.2` **不动** —— 不以 `@deepseek-ai/dsh` 开头，**不进闸门检查**。

**验证**（逐字复刻闸门逻辑后跑**真实 package.json**）：

| 插件 | 0.1.5-rc.3 | 0.1.7-alpha.2 | 0.1.7-rc.2 | 0.2.0 | 0.2.5-rc.1 | 0.3.0 |
|---|---|---|---|---|---|---|
| dsh-pet-panel | PASS | PASS | PASS | **PASS** | PASS | DENIED |
| dsh-model-probe | PASS | PASS | PASS | **PASS** | PASS | DENIED |
| dsh-free-model-pool | PASS | PASS | PASS | **PASS** | PASS | DENIED |
| dsh-token-monitor（对照，未改） | PASS | PASS | PASS | PASS | PASS | PASS |

（PASS = 闸门放行；DENIED = 拒载。`dsh-token-monitor` 只声明 `@deepseek-ai/cordis`，不进检查故全 PASS。）

**回归**：`plugins/dsh-model-probe` 单测 **12 例全过**，其中含 `probeModel resolves the stored profile on ≤0.1.6 (get world)`
与 `… on 0.1.7 (describe world)` 两条 —— 正是 0.1.7 设置机制重写后的双轨用例。

**依据**：`dsh-0.1.7-rc2-upgrade-and-refit-plan-2026-09-25.md` §3（W2）（2026-10-08 移出公开仓 → 本地 `_refs/internal-plans/`）
与 [`dsh-official-repo-review-2026-09-25.md`](../../dsh-miasaki-shared-docs/dsh-platform/dsh-official-repo-review-2026-09-25.md) §4。

## 2026-09-24（三轮复审）· 文档基线归位 + 两处 P3 断言修复 + live 审计补第八件

**起因**：第三轮独立复审（纯审查、未改文件）复跑出实测基线 **98 项 / desktop 22/22 /
`cargo test` 35 例**，与文档口径（96 / 20 / 28）矛盾且与同文件历史记录行自相矛盾。
逐条核实后：**P2 一处 + P3 两处全部属实**，本轮修完；观察项两条一并收口。

| 编号 | 问题 | 处置 |
|---|---|---|
| P2 | 基线数字过时（根 `README.md` 最新基线块、`smoke-test-matrix.md` 表头与 desktop 行、本线 `README.md` 命令注释、本文件 09-24 条）：S4a 视觉闸门 + 桌宠资产闸门（+2 项）与 `dot.rs`（+7 例）未回写 | 四处同步为 **98 项 / desktop 22 / cargo 35**；`smoke-test-matrix.md` 的 §0 L1 行（双模型 24→**33**、外观 91→**95**、Desktop 18+25→**63 项 + cargo 35 例**）同批校正。**历史条目里的旧数字不改写**（那是当时快照），改为加括注指向现行基线——文档要能区分「当时」与「现在」 |
| P3 | `ui/loading.html` 就绪正则首分支码位写错：`\u5c31\u7ed3`（就**结**）是永不命中的死分支，真实文案靠第二分支「正在进入」侥幸兜住；测试字符串又把「就绪」写成 `\u5c31\u7ed2`（就**绒**）——同样靠第二分支通过，断言无区分力 | 正则改 `\u5c31\u7eea`（就绪）；测试三处字符串同步；新增「**仅**『已就绪』（不带第二分支）」用例单独钉第一分支 |
| P3 | `ui/test/loading-visual.test.js` 性能预算只截到首个 `}`——CSS `@keyframes` 是嵌套花括号，第二个及以后 stop 里写 `width:` 之类布局属性不会被抓 | 抽出 `blockBody()` 按花括号深度配平取**整块**；把「breathe 的 50% 分支（`scale(1.09)`）必须落在被检查的正文里」钉在 `body` 上（不另取一次）；reduced-motion 段改用同一 helper 去重 |

**区分力双向验证**（`_refs/` 下变异副本，跑完即删）：① 把正则码位回退成 `\u5c31\u7ed3`
→ 「仅『已就绪』」用例红（`fail 1`）；② 把截取回退成「首个 `}`」→ 性能预算用例红
（`fail 1`）；还原 → **10/10 绿**。

**观察项收口**：
- `scripts/patch-live-audit.mjs` 只审计 desktop 六件 + dual-model 一件，`shared-docs` 的
  第八件（`@yeesy369/dsh-browser-playwright` 双半补丁）在审计之外——而它被打回原版会让
  **web UI 连启动屏都过不去**，属真实盲区。本轮：审计工具支持补丁自报 `LIVE_TARGETS`
  （多目标，每半一行）+ 补 `shared-docs` 补丁根 + profile 布局探测扩到每个
  `~/.dsh/profiles/<name>/node_modules`；该补丁补 `LIVE_TARGETS` 导出与 **CLI 守卫**
  （此前 import 它会以调用方 argv 误跑 CLI，与 09-23 修掉的 attachment 同类）。
  判据自证：假 profile 根注入 `client.js` 原版 → 报 `original … 回归！` + 退出码 1，
  `host` 半仍 `patched`。顺带把该补丁 `verify` 里 `spawn EPERM` 的**环境假阴性**从
  「语法校验失败」改成诚实 ⚠（shell 层 `node --check` 双半 exit 0 实测通过）。
- 00-boot 兜底链依赖 `dsh-auth-*` cookie **非 HttpOnly**（靠 JS 可读来区分「已有 cookie
  只续期」）：已在 `design/auth-cookie-prepinject.md` §3 钉为显式契约——预置侧一旦加
  `HttpOnly`，`readAuthCookie()` 恒空 ⇒ 每文档重签兜底值 ⇒ secret 漂移 401 循环回归。

**并行会话协作（同一工作区，如实记录）**：本轮执行期间**另一个会话**正在落 S3「拖放安全网」
（新分片 `themes/src/09-dropguard.js` + 重生成 `injected/theme-init.js`，并在 `ui/loading.html`
与 `ui/test/loading-visual.test.js` 同步补第 11 例），两次与本轮验证发生竞态：
① 该分片末尾 `;((function () { … })()` **少一个 `)`** ⇒ 拼接产物在末尾 `Unexpected end of input`
⇒ verify-all 的注入语法闸门红（闸门按设计拦住，判据：分片 `parens diff = +1`）——已补为
`})())` 并复跑转绿，**该分片的归属与设计记录仍在原会话**（`design/drag-drop-attachment-upload.md`）；
② 其 `loading.html` / 测试文件的中间态一度让 loading 项红，落定后 **11/11**。若两条线并行编辑
同一批文件，请以本条为界：本轮只碰了 `09-dropguard.js` 的**那一个字符**与 loading 测试的
三处字符串 + 两处断言。

**验证**：`node scripts/verify-all.mjs` 七线 **98 项全过**（desktop 22/22，含启动页契约 11 例）、
`cargo test` **35/35**、`node scripts/patch-live-audit.mjs` **9 个目标全 patched**、
第八件补丁 `verify` PASS（语法项因沙箱 EPERM 降级为 ⚠，已 shell 层人工复核）。
**实机项不变**：appearance 图标名、S4a 启动页视觉、`SameSite=Strict` 首载、悬浮球三主题目视、
`verify-themes`（需普通终端）。

## 2026-09-24 · 故障定位：桌面端「打不开」= WebView2 运行时被系统更新打断（非本线代码）

**现象**：双击 `Miasaki-dsh.lnk`（或任何入口）只出现桌宠（`MiasakiPetWin`）+ 托盘，**主窗口
永不出现**；`pet.log`/`bootstrap.json` 无新写入（setup 走到 pet spawn，webview 早已失败）。

**根因（探针实测，非推测）**：`WebviewWindowBuilder::build()` 内部 `create_controller`
（`CreateCoreWebView2ControllerWithOptions`）失败 → **WebView2 浏览器进程
（`msedgewebview2.exe` 153.0.4234.48）启动即以 `STATUS_BREAKPOINT`（0x80000003）崩在
`msedge.dll+0x3806213`**（WER Report.wer 实锤，fault bucket `e728eff3…`）。已逐项排除：
配置文件（全新 UDD 同样崩）、沙箱（计划任务无沙箱同样崩）、GPU（`--disable-gpu` 同样崩）、
磁盘空间（清出 5GB 同样崩）、运行应用内上下文（独立 Rust 探针同样崩）。**环境创建
（`CreateCoreWebView2EnvironmentWithOptions`）是好的，坏的只是控制器/浏览器进程**；
机器在 21:19 有 Windows 更新暂存、21:48 因此重启，19:55 之前本功能正常——断点即该更新之后。

**已做**：重装 WebView2 运行时（UAC 修复安装 exit 0）——**无效**；本线代码零改动。
部署侧已把**签名版**产物覆盖为 `dist/Miasaki.exe`（旧未签名版备份
`_refs/bin-archive/`），桌面快捷方式随之获得 Authenticode 签名（`CN=Miasaki Dev`）。

**待办（需用户侧执行/观察）**：①再重启一次（更新批处理未完全收尾，尚有 40 条
`PendingFileRenameOperations`）；②仍不行则回滚 9/23 这台机器的 Windows 更新，或改用
**固定版（Fixed Version）运行时**挂 HKCU（免管理员）；③持续则向 WebView2Feedback 提
issue（附 WER bucket `e728eff3e06d4f6d5d9e3d4f6593c497`）。诊断脚本与输出归档：
`_refs/scripts-archive/2026-09-23-webview2-breakpoint-diagnosis.log`、`_refs/wv2-probe/`。

## 2026-09-24 · 隐藏态恢复入口：硬编码紫点 → 主题头像悬浮球

**起因**：桌宠隐藏后只剩一个硬编码紫色实心圆（`0xB36AD9`，`DOT_SIZE = 30`）——与三主题毫无
关联，且小到看不清。改为**当前主题的头像悬浮球**。

**视觉规格**（`pet_native/dot.rs`，纯 CPU 逐像素**预乘**合成，零 GDI 绘图/字体调用，与桌宠
合成同一纪律）：

| 元素 | 取值 |
|---|---|
| 窗口 / 球面 | 56px 方窗，球面半径 19（直径 38），球心恒在窗口中心 |
| 球面素材 | `ui/icons/theme-*.png` 三张 96px 徽章（与设置「主题」选择器**同一批图**，编译期内嵌）；再放大 `DOT_AVATAR_ZOOM = 1.09` —— 1:1 映射时素材自带的环落在球面内侧，与我们画的主题色环之间留一圈暗缝（读作「甜甜圈」）；放大后该环正好被球缘裁掉，球面内只剩头像本体 |
| 主题色环 | 球缘外 2px 描边，色取自各主题徽章环：pure 银 `#A6A0B2` / zafkiel 鎏金 `#D9B36A` / kurkuriel 破血红 `#C23A2E`（徽章原色 `#9E1B1B` 作发光过暗，提亮） |
| 外发光 | 环外 4px 二次衰减，峰值 alpha 96 |
| 球面高光 | 左上 45°，半径系数 0.52，峰值 alpha 34（玻璃球质感；46 在 38px 球上压脸） |
| 底部落影 | 圆心下移 1.8px，**只作用球体下半个环带**（上半权重 0）——上半加灰会把发光读成脏雾 |
| 悬停态 | 整体 ×1.08、发光与高光 ×1.45；**离散两态，不做插值动画** |

**接线**：
- `PetShared.theme` + `NativePet::set_theme`（白名单 `pure/zafkiel/kurkuriel`，hash 字段不可信）；
  `main.rs` 的 `miasaki-theme=` 分支在 `set_mode` 之外再喂一次主题。`spawn` 直接用
  `load_prefs()`（该函数提为 `pub(crate)`）——**冷启动恢复隐藏态时第一帧就是正确球面**，
  不必等页面 hash 上报，否则肉眼可见一次「换脸」。
- 窗口线程在 `compose` 里比对 `dot_theme`：变化且球可见（= 桌宠隐藏）时立即重绘；球不可见时
  只更新字段，交给显隐切换那次渲染带上新主题（省一次不可见的 ULW）。
- `draw_dot(hwnd, pos)` 自由函数 → `PetWin::render_dot()` 方法：渲染结果留在 `dot_buf`，
  **画面与命中共据同源**（球面即 mask，与 R2 主窗「查最终合成缓冲」同一范式）。
- 尺寸 30 → 56（`DOT_SIZE`），`CreateWindowExW` 与 ULW 尺寸常量同源，无第二处硬编码。

**为什么必须配穿透（「隐形挡板」）**：球从 30px 涨到 38px 后，方窗四角约占 26% 面积、发光外沿
一圈半透明。照收鼠标的话，隐藏态会在桌面上多出一片**看不见却吃点击**的区域。故复刻 R2 范式
给 dot 窗口配**自己的 10ms 命中轮询**（`dot_proc` 的 `IDT_HIT` → `update_dot_hit`）：查
`dot_buf` 的 alpha（阈值 16，与主窗同常量）决定 `WS_EX_TRANSPARENT`，**同一命中**同时驱动悬停
放大——用户看到能点的地方就有放大反馈，反之亦然；球隐藏时恒不穿透并清悬停态。

**兜底与不变量**：
- 素材缺失 / 主题未知 → 主题色实心球（`avatar_key` / `palette` 未知一律按 pure），**绝不空白、
  更不回退成紫点**；
- **位置语义不变**：dot 窗口仍以 `pos`（桌宠窗口左上角）定位，不补偿尺寸差 —— 补偿虽能让球心
  与旧圆心重合，但贴边时会因窗口出屏把球裁角，收益不足 9px；M1.4 的四处同步点（显隐切换 /
  散步自然结束 / 散步撞墙 / 拖动结束）全部改调 `render_dot()`；
- 单测 7 例钉死不变量：主题→素材键映射（**`kurkuriel` 用 `theme-inverse.png`** 的命名陷阱）、
  配色兜底、球心不透明 + 四角全透、**悬停放大后发光半径不越窗口**（越界即被方窗硬裁出直边）、
  球缘抗锯齿存在半透明过渡、环色随主题变化、素材缺失兜底。

**验证**：`cargo test` **35/35**（新增 7 例：`dot.rs` 渲染契约）、`node scripts/verify-all.mjs` **98 项全过**
（desktop 22/22）。离线目视：`dot::render` 三主题 × 常态/悬停输出 1×（桌面实尺寸观感）与 4×
（像素细节）预览图，核对球面 / 色环 / 发光 / 落影 / 悬停放大（临时预览测试**跑完即删**，不入库；
预览图落 `_refs/` 后清理）。**实机待验**：隐藏桌宠出现主题头像球、悬停放大、点击恢复、
主题切换即时换面、球外区域点击穿透到下层窗口。

## 2026-09-23（二轮复审）· 注入链 cookie 契约与 401 熔断 + 三项 P3 收口

**起因**：第二轮独立复审在工作区 4 文件之外再扫近 15 个已提交提交，报出 2 项 P2 回归 + 3 项 P3
瑕疵（dual-model 触发钮死件归 dual-model 线处理）。逐条核实**全部属实**，本轮修完。

| 编号 | 问题 | 处置 |
|---|---|---|
| P2-B | `themes/src/00-boot.js` 每次 3080 文档加载都用**硬编码 secret 无条件覆写** `dsh-auth-*` cookie。预置注入（9-22 主修）签入的是 `credentials.yaml` 里的**真** secret，两者一旦漂移就被兜底值盖掉：首次导航成功 → 下次整页导航 401 → reload → 新文档再签错 → **无限 reload**（四轮检查只管单文档内停检，跨文档无次数上限） | ① 已有 `dsh-auth-*` 时**只按原值续写** `Max-Age`（保留「session → 持久 cookie」升级意图，值一个字节不动），无 cookie 才走兜底签名；② 401 → reload 加 `sessionStorage` 跨文档熔断（上限 3 次；到上限前清一次已失效 cookie，给兜底签名最后自愈机会），超限停止重载并在页面显示可见提示；计数只在确认到达非 401 文档时复位（document_start 时 `is401()` 恒 false，据此复位等于无熔断） |
| P3 | 可见性兜底日志把 `is_visible()` 的 `Err`（窗口已销毁）与 `Ok(false)`（真不可见）混为一谈：用户 800ms 内关窗会留下「on_page_load 未触发？」的误导归因 | `match` 三态分明：`Ok(true)` 不动作 / `Ok(false)` 记「仍不可见」+ `show()` / `Err(e)` 记「可见性查询失败（e）」+ 仍尝试 `show()`（兜底目的与幂等性不变） |
| P3 | token-monitor 全局浮窗刷新钮把 `setLastAt` 放在 `finally`：刷新失败也推进「更新于」时间戳，谎称刚更新过（`refreshBus.fire()` 会如实 reject，无内部吞错） | 改为**成功才推进**（`fire()` 的 resolve 分支），失败保留上一次成功时刻；≥0.5s 旋转反馈不变 |

**回归闸门（desktop 项 18 → 20）**：

1. `syntax injected/theme-init.js` —— `themes/src/*.js` 是 WebView2 **每个文档**都跑的注入
   脚本，分片不是独立语法单元（IIFE 跨片闭合），而 `gen-init` 只验令牌完备性、不验语法；
   注入脚本语法错＝实机整屏黑，这是最廉价的前置闸门；
2. `themes/test/auth-cookie.test.js` **6 例行为闸门** —— 从 `themes/src/00-boot.js` 的
   `@slice:auth-cookie` 标记段截出 IIFE，在 VM 里用假浏览器（cookie jar / sessionStorage /
   真 `crypto.subtle` / `location.reload`）驱动，钉死本轮两条新契约与一条时序契约：
   已有 cookie 只按原值续期、无 cookie 才兜底签名、401 未超限 reload 一次、超限停止并显示
   可见提示、正常文档复位计数、**document_start（body 未解析）不得误清计数**。
   区分力双向验证：回退「不覆写」判据 → 用例 1 红；把上限改 999 → 用例 4 红；还原 → 6/6 绿
   （连跑 5 次稳定）。`themes/test/package.json` 只为 Node 声明 ESM（与 `plugins/*/test` 同约定）。

**验证**：`cargo check --bin miasaki --tests` 通过、无 warning；`node scripts/verify-all.mjs`
七线 **96 项全过**（sidebar 10 / canvas 11 / fleet 15 / desktop **20** / ssh 12 /
dual-model **12** / appearance 16），desktop 内含 `cargo test` 28 例与 6 个补丁自证。
（※ 上列数字是该批次运行时的快照，**不随基线推进改写**；09-24 起现行基线为全量 **98 项**、
desktop **22/22**、`cargo test` **35 例**——见本文件顶部 09-24 各条。）
实机项：熔断行为与兜底日志语义见 `design/auth-cookie-prepinject.md` §5 验收第 6 条。

## 2026-09-23 · 启动链容错加固（可见性兜底转正 + 导航失败可见化）

**起因**：一轮「主窗口不显示 / 黑屏」排查在 `main.rs` 留下 22 处 `[PROBE] eprintln!` 探针 +
一处 800ms 强制 `show()` 兜底。代码审查判定「探针不得入库」，并指出兜底判据用错变量。本轮
逐条核实审查结论（**全部属实**）后收口：探针全清、有价值的一处转正、顺带修掉三处容错缺口。

**核实与处置**：

| 审查结论 | 核实 | 处置 |
|---|---|---|
| 兜底判据借用 `PAGE_UP`，口径错误 | 属实：`PAGE_UP` 语义是「3080 文档加载成功」（`on_page_load` 命中远程 URL 才置位），后端冷启动 3~6s → 800ms 时必为 false，每次启动都误入「强制 show」分支、观测数据失真 | 判据改为 `!is_visible().unwrap_or(false)`（审查建议的字面写法 `!is_visible()` 不成立：该方法返回 `Result`）；触发时写一行 `pet.log` |
| `eprintln!` 在 release 无控制台，探针整体不可见 | 属实：`#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]` | 随探针删除消解；转正后的兜底改走 `app_log_line`（`pet.log`），release 亦可观测 |
| 22 处探针不可入库 | 属实 | 全删；含 WebView2 运行时探测（手写 `extern` 声明 + 返回串未 `CoTaskMemFree`） |
| `port_ready()` 落在 setup 同步路径 | 属实：探针在 `start_launch_sequence` 的 spawn 之前同步调用，最坏给启动加 300ms | 随探针删除消解 |
| 导航处 `.expect` × `panic = "abort"` 可杀整个进程 | 属实：`MIASAKI_REMOTE` 非法 → release 直接 abort；同文件后端看门狗却是 `if let Ok(url)` | 抽出 `navigate_main() -> Result<(), String>`；失败 → 落盘 + 状态栏反馈 + `__setRetry(true)` |
| `navigate` 结果仅记日志，失败无反馈 | 属实：失败后界面永远停在「已就绪，正在进入…」 | 同上，纳入 `navigate_main()` 的错误分支 |
| 90s 超时文案把「进程秒退」误归因为端口占用 | 属实：`spawn_dsh` 成功 ≠ 进程存活，而该阶段只试拉一次 | 文案与 `bootstrap.json` detail 并列补上「或 dsh 拉起后立即退出」 |

**转正项**：主窗口可见性兜底（建窗后 800ms 判 `is_visible()`）。其余排查物一律不留——
`run_on_main_thread` 事件循环存活探针、`bootstrap.json` 落盘探针、WebView2 运行时探测等。

**验证**：`[PROBE]` / `eprintln!` 在 `main.rs` 中已归零；`cargo check --bin miasaki --tests`
（MSVC x64 环境）通过，无 warning。实机验收（正常启动窗口显示、`MIASAKI_REMOTE` 非法值不崩、
失败时「重试」按钮可见）待用户执行。

**归档**：探针批次完整差异留在 `_refs/_probe/main-rs-probe-batch-2026-09-23.patch`
（`_refs/` 已 ignore，不入库）；如需继续采样 `git apply` 即复原。

## 2026-09-23 · 构建产物接入代码签名（本地自签 `CN=Miasaki Dev`，SmartScreen 不再拦本机运行）

**起因**：用户双击 `dist/Miasaki.exe` 被 Windows Defender SmartScreen 拦下
（「已保护你的电脑 … 应用: Miasaki.exe 发行者: 发布者未知」），诉求「给 exe 签名」。

**路线决策**（依据微软[代码签名选项对比](https://learn.microsoft.com/zh-cn/windows/apps/package-and-deploy/code-signing-options)
2026-09 版 + Tauri 官方 [Windows 代码签名文档](https://v2.tauri.app/distribute/sign/windows/)）：

- OV 证书 ¥1000–2200/年、EV ¥3000+/年但 **2024 年起 EV 不再即时免 SmartScreen**
  （与 OV 同走发布者信誉积累，EV 溢价失去意义）；
- Azure Artifact Signing（~$9.99/月）**个人账号仅限美/加**，本机用户在国内，不可行；
- Microsoft Store MSIX 是唯一零警告路线，但桌宠常驻壳不适合上架；
- SignPath Foundation 免费需开源项目审核（备选，未申请）。

→ **先落地本地自签名**：免费、当天生效、签名链路与将来换 OV 证书完全通用
（只换 `certificateThumbprint` 一个字段）。

**实施**：

1. 生成自签名代码签名证书 `CN=Miasaki Dev`（.NET `CertificateRequest`，EKU CodeSigning
   `1.3.6.1.5.5.7.3.3`、SHA-256、RSA 2048、10 年期）。本机 `New-SelfSignCertificate`
   不可用（pwsh 7 无 PKI 模块；Windows PowerShell 5.1 亦未装该 cmdlet）→ 改走 .NET API；
2. 证书导入 `Cert:\CurrentUser\{My, Root, TrustedPublisher}`；pfx/cer 归档
   `_refs/miasaki-codesign.pfx`（.cer 同目录；根 `.gitignore` 的 `_refs/` 覆盖，
   **私钥不入库**）；
3. `src-tauri/tauri.conf.json` 的 `bundle.windows` 增加
   `certificateThumbprint: 9A849C22D97999A011E8D9863B005630E977DBD7` +
   `digestAlgorithm: sha256`。tauri-bundler 据此对**每个构建产物**调 signtool
   （`/fd sha256 /sha1 <指纹> /d Miasaki`）：主 exe 与 bundle 内一级 DLL 都签。

**踩坑（均为环境层，非本线代码）**：

- 沙箱 `workspace-write` 下一切证书私钥存储访问被拦（`0x80090010` /
  `Store::ImportCertObject() failed`）——生成 pfx 落盘不受影响，但只要触私钥
  （导入存储、signtool /f、构造带私钥证书对象）即失败；会话提升到
  `danger-full-access` 后全部一次通过；
- `cargo` 不在本会话 PATH（rustup 装在 `%USERPROFILE%\.cargo\bin`）；
- Rust release 编译需 MSVC `link.exe` → 须在 VS 2022 `vcvars64.bat` 环境执行；
- WiX 3.14.1 `light.exe`（.NET）写系统 `%TEMP%` 被沙箱拒
  （`UnauthorizedAccessException`）→ `TEMP/TMP` 指到工作区可写目录可解；
  且 **vcvars 的 `&&` 链里后置 `set TEMP` 会被 setlocal 作用域吞掉**
  （`echo %TEMP%` 实证仍为系统 Temp），须用 bat 文件逐行 `call` 才生效；
- tauri-bundler 找 signtool 走注册表 `Windows Kits\Installed Roots`（本机
  `10.0.26100.0`），也可用环境变量 `TAURI_WINDOWS_SIGNTOOL_PATH` 显式指定。

**验证**：`npm run tauri build`（vcvars64 环境）日志出现
`Signing … with identity "9A849C22…"` → `Successfully signed:
…target\release\miasaki.exe`（WixUtilExtension.dll / WixUIExtension.dll 同签）；
`signtool verify /pa`：签名链 `Issued to: Miasaki Dev / Issued by: Miasaki Dev`，
`File is not timestamped`（自签无 TSA）、`Successfully verified`。

**能力边界（已同步 README「代码签名」节）**：自签只覆盖**本机**。经 IM/浏览器下载
（带 Mark-of-the-Web）的文件在他人机器上首次运行仍可能弹一次 SmartScreen（措辞会变为
显示发布者名）。彻底免提示 = Store MSIX 或 OV 证书 + 积累发布者信誉。

- 触摸点：`src-tauri/tauri.conf.json`（bundle.windows 新增两字段）、`README.md`
  （新增「代码签名（本地自签，2026-09-23 落地）」节，含重新生成证书的 PowerShell）、
  本文件；`_refs/miasaki-codesign.{pfx,cer}`（私钥材料，gitignore）。
- 用户待执行：无（本机已生效）。之后每次 `npm run tauri build` 自动带签。

## 2026-09-23 · 修复图片显示问题：消息画廊多图 tile 宽高比保持（attachment 补丁）+ 桌宠红条只留最新一条

**起因**：用户「看看你现在的情况，修复图片显示的问题」，随三张实机截图：
①桌面壳注入层左上角红条 `MIASAKI-ERR: ResizeObserver loop completed with undelivered
notifications.`；②③消息区多图缩略图变成 62×62 方块（截图现场两幅）。排查结论：

- **图②③不是图标裂了**：那两幅里的空心方框是桌面壳标题栏的「最大化」窗控按钮
  （`themes/runtime.js` 的 `TB_ICONS.max`，10×10 空心矩形 SVG），属正常 UI；
- **真正的图片显示缺陷在 DSH 本体**：`@deepseek-ai/dsh-client-ui-attachment` 的
  MessageImage 画廊把**多图**场景的每张图渲染成固定 `64×64` + `object-fit:cover`
  的方片。宽高比偏离 1:1 的图被裁得只剩一小块——用户实发的 716×34 红条截图只剩
  原图 1/21 被放大显示，完全无法辨认；84×32 / 70×36 小截图同样面目全非。单图场景
  官方本就有 `singleFit`（长边 240 + 比例 clamp），问题只在多图 tile 这一路；
- **红条暴露的是注入层缺陷**：全局 error trap 每次 error 都 `appendChild` 一个**新**
  div、从不清理，反复触发时红条沿屏幕向下堆叠盖住页面（`ERR_COUNT` 已有 hash 诊断位，
  堆叠 div 纯属视觉事故）。

**实施（两处，互不相干）**：

1. **新建第六件本体补丁** [`patches/dsh-client-ui-attachment/`](../patches/dsh-client-ui-attachment/README.md)
   （基线 DSH **0.1.7-alpha.2**，原版 SHA-256 `397B4947…`，产物 `381D2676…`）。
   **纯 CSS 两条唯一子串替换**：tile 定宽 64 → `width:auto;min-width:44px;max-width:220px`
   （高仍 64）；tile 内 img `cover/100%/100%` → 追加 `.R_Yw7q_frame[data-variant=tile] img
   {object-fit:contain;width:auto;height:100%;max-width:220px}`。常规横图 contain 与 cover
   等价（无留白），超宽图完整可见（红条 220×10.5 居中），竖图 clamp 在 min-width 内。
   单图 / 缩略图 / 点开原图三条路均不碰；
2. **桌宠红条单例化**（`themes/src/00-boot.js` + legacy 回退 `themes/runtime.js` 同步）：
   error trap 改为复用同一个 div 更新文本（重入场景由 `parentNode` 判空兜底重建），
   次数随文本 `MIASAKI-ERR[N]:` 暴露。构建产物已由 `npm run gen-init` 重建。

**验证**：补丁 `verify` 三行 PASS（重建逐字节一致 + 语法闸门 + 常量自洽）；`apply` 后
playwright 实机（桌面壳同源 127.0.0.1:3080，带自签 session cookie）复测：三张实测图
tile 由 62×62 分别变为 **220×64 / 165×64 / 123×64**，`object-fit` 全部 `contain`，
无新增 console / page 错误。

- 触摸点：`patches/dsh-client-ui-attachment/{patch.mjs,README.md,baseline/(新两文件)}`、
  `themes/src/00-boot.js`、`themes/runtime.js`（legacy 同步）、`README.md`（补丁总表
  五处 → 六处）、本文件。构建产物 `src-tauri/injected/theme-init.js` 已随 gen-init 更新
  （gitignore 覆盖）。
- 用户待执行：**刷新页面**即生效（client-hmr 500ms 热推或下次加载）；DSH 升级后按
  attachment 补丁 README「DSH 升级后怎么办」重打（`status` → rebuild-baseline → 常量 → verify → apply）。

## 2026-09-23（晚）· DSH 0.1.7-alpha.2 实装后：六个补丁全量重打（EDITS 零改）

**背景**：核查「各条线适配状况」时发现——本机全局 DSH 已实装 **0.1.7-alpha.2**
（`dsh --version` 实测；评估文档触发的「等 0.1.7-rc.*」条件被跳过，直接升了 alpha），
而六个补丁（desktop 五件 + dual-model 图片准入一件）的 baseline 仍是 0.1.5-rc.1，
live 安装目录里它们全部处于 `unknown`（升级覆盖、从未重打）——除 09-23 新生的
attachment 外，其余补丁的修复在运行宿主上实际不在场。按各补丁 README 的升级流程
逐个 `rebuild-baseline` → 同步三常量 → `verify` → `apply`：

| 补丁 | 原版（0.1.7-alpha.2） | 产物 | 锚点 |
|---|---|---|---|
| settings-models | `B2D7D445…`（184,096 B） | `9F2F1EE8…`（199,566 B） | 13 条编辑零改；变体 probe 自动选中 0.1.6+ 分支 |
| conversation | `38326414…`（701,296 B） | `59A185B9…` | 1 条唯一命中 |
| trajectory | `E64C3D03…`（417,494 B） | `4B577822…` | 2 条唯一命中 |
| chat | `CCC14F1E…`（514,483 B） | `1594AC3C…` | 2 条唯一命中 |
| cordis-host-runner | `AC73F866…`（102,835 B） | `D3126110…` | 4 条唯一命中 |
| 图片准入（dual-model 线） | `05DAAAF8…` | `450C25A2…` | 1 条唯一命中（`:780`，`expect` 两行逐字未变；走 `seal` 流程） |

**验证**：六个 `verify` 全 PASS（行为断言含 chat/trajectory 8/8、host-runner 两组反例）；
`apply` 后 `status` 全部 `patched`（`.dsh-bak` 留 0.1.7 原版可回退）；
`node scripts/verify-all.mjs` 全量 **93 项全过**（desktop 17 → 18：attachment 补丁
此前未纳入统一回归，本次补位）。

**生效面**：client 侧四个（settings-models / conversation / trajectory / chat）
**刷新页面即生效**；host 侧两个（cordis-host-runner + 图片准入）**需重启 `dsh web`**
（Node 已加载的模块不热更新；注意重启会断开当前 harness 会话）。

- 触摸点：六个补丁各自的 `patch.mjs`（三常量）+ `baseline/`（0.1.5-rc.1 → 0.1.7-alpha.2）
  + README 基线段、`README.md` 补丁总表基线段、`scripts/verify-all.mjs`（+1 项）、
  根 `README.md` 93 项基线、本文件。
- 遗留实机项：刷页面目检「思考强度 / 测试全部」两控件；重启 `dsh web` 后验证
  dual-model 带图发送放行（union 语义）与 cordis 查询不再挂起；desktop 三插件
  设置注入（免费模型池面板 / 已保存行测试连通性）目检。

## 2026-09-23 · 修复设置页（模型栏）设置：settings 读取双轨适配 DSH 0.1.7（free-model-pool v0.3.1 / model-probe v0.2.1）

**起因**：用户「修复设置页的设置」。本机全局 DSH 已升 **0.1.7-alpha.2**，web profile 正跑该版本；
0.1.7 重写设置机制后设置页模型栏两处坏死，线上实证：

- **免费模型池面板整块报错**：`GET /freepool-api/status` 原样返回
  `{"ok":false,"error":"ctx.settings.get is not a function"}`——0.1.7 把
  `ctx.settings.get(ns)` 在全树移除（0.1.6 有 19 处 → 0.1.7 零处），服务本身
  （`SettingsForms`）还在、`inject: ['settings']` 仍过得去，但读 API 变了；
- **「测试连通性」对已保存行静默退化**：`resolveProfile` 的 `ctx.settings.get(NS)`
  被 try/catch 吞掉 → 存储档案读不到 → `no-credential` / `no-endpoint`。
   Models 页请求体只带草稿值，已保存行的 baseURL / api / apiKeyEnv 全靠这次读。

**实施（两个插件同一破绽、同一修法，各自独立打包故各自一份 helper）**：

- 各新增 `lib/settings-read.js`：`readSettingsSection(ctx, ns)` 按
  `typeof settings.get === 'function'` 探针分轨——≤0.1.6 走 `get(ns)`（已注册命名空间，
  与旧代码逐字同路，含抛错 posture），0.1.7+ 走 `describe().find(d => d.ns === ns).value`
  （profile 条目 Config 投影；`llm-pi-ai` 条目的 `providers` 正是 volatile 字段，
  已核对 0.1.7 快照 `packages/llm/llm-pi-ai/src/config.ts`）；
- `dsh-free-model-pool/lib/index.js`：`listPlatforms` 与 `/apply` 两处读取换_helper；
  写路径 `ctx.settings.update(NS, {providers})` 两代同名同义（0.1.7 深合并进条目 Config
  用户层，只受理 volatile 字段），原样保留；
- `dsh-model-probe/lib/index.js`：`resolveProfile` 换_helper（外层 try/catch 保留——
  设置抖动只许退化探测、不许抛）；
- 版本 bump：free-model-pool 0.3.0 → 0.3.1、model-probe 0.2.0 → 0.2.1（health 路由
  `version` 同步）。

**为什么双轨而不是按版本探测**：与 dual-model 失效信号双轨（`a956776`）同款依据——
cordis 上 `typeof` 一个不存在的方法是 `undefined`，两代宿主各自命中；无条件回退
≤0.1.6 也保住回退路径可测。peerDeps `^0.1.2-rc.1` 的声明债维持 §7.10 既有结论
（`link:`/`file:` 安装不触发 peer 校验），不本次扩范围。

**验证**：新增单测 **27 例**——free-model-pool `test/settings-read.test.js` 10 例
（helper 契约：老路优先 / 未注册 null / 抛错透传 / 新路投影 / ns 缺席 / 服务缺席 /
属性代理抛错）+ `test/routes.test.js` 5 例（fetch 打桩驱动真实 `/status` 与
`/apply` 路由，双世界各一遍，锁定写入形状）；model-probe `test/settings-read.test.js`
12 例（helper 契约 10 + probeModel 存储档案解析接线 2：老路/新路都解析出 profile 的
`api` → `unsupported` 早退不发网）。`node scripts/verify-all.mjs desktop` **11 → 17 项
全过**（新增 6 项检查已并入；cargo test 28/28 同过）。修复前线上实证见上；**实机待
用户重启桌面端后验收**。

- 触摸点：`plugins/dsh-free-model-pool/{lib/settings-read.js(新),lib/index.js,package.json,
  test/(新两文件)}`、`plugins/dsh-model-probe/{lib/settings-read.js(新),lib/index.js,
  package.json,test/settings-read.test.js(新)}`、`scripts/verify-all.mjs`（desktop 段
  +6 检查）、`README.md`（两插件小节）、本文件；
  `../dsh-miasaki-shared-docs/dsh-platform/dsh-0.1.7-upgrade-assessment-2026-09-23.md`
  §7.4 / §10 第 8 项闭环。
- 用户待执行：**重启桌面端（Miasaki.exe）**（或重拉 `dsh web`）使新 host 代码生效。
  本次修复已把 `lib/index.js` / `lib/settings-read.js` / `package.json` 同步进 profile
  顶层 `node_modules` 的 file: 拷贝（哈希已核对一致，file: 拷贝不随工作区自动更新），
  **重启即可、无需重跑 pnpm install**。重启后打开 设置 → 模型：① 页面底部「免费模型池」
  面板应列出已配置平台（不再出现 `ctx.settings.get is not a function`）；② 对任一已保存行
  点「测试连通性」应走出真实探测结果而非 `no-credential` / `no-endpoint`。

## 2026-09-23 · 后端断连自愈：存活看门狗自动重拉 + 关闭时外部客户端保留（**已实施**）

**起因**：用户「刚刚桌面端突然断连了，查查原因；然后断连重连的机制要优化一下」。

**事故复盘（三份日志 + 进程现状坐实，根因不是后端崩溃）**：`pet.log` / `server.log` /
`bootstrap.json` 时间线——11:49:32 桌面端 A 启动并拉起后端 pid 32136；12:06:44 用户在
Quark 浏览器打开 DSH 页面，连的正是这个后端；12:14:52 关闭桌面端 A → `taskkill` 杀死
32136 → 浏览器页面断连；12:14:56 桌面端 B 重启拉起新后端 7208（浏览器自动重连）；
12:15:37 再关 B → 再杀 7208 → 浏览器再次断连；12:15:52 用户手动 `dsh web`（pid 10688，
即当前服务）才恢复。server.log 74 次启动记录中**没有一次运行中崩溃**——断连全部由桌面端
既定契约「关闭应用 = taskkill 停掉本应用拉起的后端」造成，而该后端是**共享服务**，
浏览器等其他客户端正在用。次要缺口：运行期后端一旦因任何原因死亡，此前**无任何恢复手段**
（webview 停在死后端，只能重启整个应用）——2026-09-08 条目已列为「待用户拍板」。

**实施（`src-tauri/src/main.rs` + `Cargo.toml`，默认行为不劣化）**：

- **运行期后端存活看门狗 `start_backend_watchdog`**（启动序列导航成功后与 hash/pulse
  看门狗同批启动）：2s 探测 = 自拉后端进程存活（`OpenProcess(PROCESS_QUERY_LIMITED_
  INFORMATION)` + `GetExitCodeProcess == STILL_ACTIVE`，零子进程开销）+ 3080 TCP 连通。
  恢复两路：自拉后端进程退出且端口无监听 → 自动重拉 `dsh web`（等端口就绪 90s 上限）；
  自拉后端已退出但端口被别的实例接管 → 转「采用」不重拉；采用的外部后端消失 → 接管重拉。
  连续失败退避 2s→4s→8s→16s→30s 封顶；「进程活着但端口没起来」（启动中/僵死）不重复
  spawn（EADDRINUSE 只会让新进程秒退），降频记录。**活页面无需 reload**：DSH 前端自带
  500ms→10s 指数退避重连，鉴权走持久化 HMAC cookie（secret 来自 credentials，后端重启
  不变，RPC/WS 均同源携带）→ 服务器回来后页面自行恢复。仅「文档从未加载成功」
  （`PAGE_UP` 未置位：启动撞上正在退出的旧服务 / 导航中途后端死亡，WebView2 错误页不会
  自行重试）时，重拉成功后补一次重新导航。主动关闭流程（`SHUTTING_DOWN` 置位）看门狗即退。
- **关闭前外部客户端探测 `external_backend_clients`**：`kill_spawned_dsh` 停止后端前，
  用 Toolhelp32 取本应用进程树（自身 + 全部后代，含 WebView2 子进程），`netstat -ano`
  解析**对端端口 3080** 的 ESTABLISHED 连接归属 PID（DSH 页面持有到网关的持久 WebSocket，
  客户端行对端正是 3080；服务端 accepted 行本地才是 3080，不计入——否则判据恒真），
  剔除进程树后仍有剩余 → **保留后端不杀**并落日志；无人用 → 照旧 taskkill。探测失败
  （netstat 起不来）→ false 回落历史语义，最坏不劣化。
- **可观测**：pet.log 新增 `backend-watchdog:` / `close: 后端 pid … 仍有外部客户端 …
  → 保留不停止` 两类日志行，断连事故下次可直接从日志复盘。

**验证**：`cargo test --bin miasaki` **28/28**（新增 3 项：netstat 对端端口解析——
服务端 accepted 行排除 / 客户端行去重保序 / IPv6 与无关端口；进程树过滤；退避封顶）；
`node scripts/verify-all.mjs desktop` **11/11**（含 cargo test）；真实 `netstat` 输出
端到端模拟——当前机器正确识别出 Quark 浏览器（pid 38120）为外部客户端。release 构建与
实机验收待用户（杀后端自愈 / 带浏览器关闭保留后端 / 冷启动 5 连发零回归）。

- 触摸点：`src-tauri/src/main.rs`（新增约 300 行：常量/静态/判活/进程树/netstat 解析/
  看门狗/关闭保留 + 3 项单测；`kill_spawned_dsh`、`shutdown_app`、`port_ready`、启动序列、
  `on_page_load` 改动）、`src-tauri/Cargo.toml`（windows-sys 增 `Win32_System_Threading` /
  `Win32_System_Diagnostics_ToolHelp` 两特性）、`README.md`、`design/ARCHITECTURE.md`
  （§1 树 + §2 决策两行）、`design/themes.md` §3、`design/TODO.md`、本文件。
- 用户待执行：`cargo build --release` 后用 `src-tauri/target/release/miasaki.exe` 替换
  `dist/Miasaki.exe`（用户快捷方式目标），重启桌面壳。验证点：①终端 `taskkill /PID <后端pid>`
  后桌面端应在数秒内自愈、页面自动重连（pet.log 见 `backend-watchdog: 后端已恢复`）；
  ②浏览器开着 DSH 页面时关闭桌面端 → 后端保留、浏览器不断连（pet.log 见「保留不停止」）；
  ③无浏览器时关闭 → 后端照常停止。

## 2026-09-23 · token-monitor v0.5.2:全局浮窗头部新增「刷新」钮

依据:用户「总用量统计页这里,右上角退出图标右边加一个刷新图标,点击可刷新总用量统计页面」。

- **位置与形态**:全局浮窗头部在**关闭钮左侧**新增 30px 圆形图标钮(`.tokmn-iconbtn`,
  与关闭钮同款 hover/圆角),14px 旋转箭头 SVG(270° 圆弧 + 上指箭头,
  `stroke: currentColor`),`aria-label` / `title` 均为「刷新」;关闭钮仍居最右。
  **位置修正**(交付后用户实测反馈「放反了」):初版按「退出图标右边」字面放在关闭钮
  右侧,不符合「关闭居最右」的常规收尾布局,已对调为刷新在左、关闭在右。
- **位置再修正**(第二轮实测「位置放退出按钮旁边」):`margin-left:auto` 当时挂在
  关闭钮上 —— flex 把剩余空间加在关闭钮**之前**,刷新钮连同标题一起留在左端、
  两钮被隔开。已把 auto margin 挪到**刷新钮**:视觉
  `[标题][meta] ………… [刷新][关闭]`,两钮紧挨、关闭居最右。
  **教训:flex 里 `margin-left:auto` 挂谁,谁及其后续元素才被推向右端。**
- **刷新反馈**(第二轮实测「刷新按钮没反应」):并非逻辑失效 —— 数据本就有 5s 自动
  轮询,手动重拉视觉上零差异,且本地请求毫秒级完成、旋转一闪而过,用户感知不到
  「点了有反应」。两处强反馈:①点击后图标保证 ≥0.5s 旋转
  (`Promise.all([fire(), minSpin])`,旋转时长不依赖请求耗时);②头部 meta 追加
  「更新于 HH:MM:SS」(点击完成即记,`toLocaleTimeString` 对齐会话 Tab 口径)。
  失败路径同样复位、同样记时,不吞错。
- **行为**:点击立即重拉 `/dsh-token-monitor/global` 与 `/dsh-token-monitor/heatmap`
  两个数据源,不必等 5s / 60s 轮询周期;两条轮询本身不变(刷新只是提前),浮窗关闭
  (组件卸载)即停的契约不变。
- **实现**(零新依赖,沿用 `overlayStore` 的模块级极简发布订阅风格):新增
  `refreshBus`(`fire()` 汇合各订阅方返回的 Promise,`subscribe()` 返回退订函数);
  `GlobalStatsContent` 订阅后调用 `loadGlobalRef.current()` + `loadHeatmapRef.current()`
  并返回 `Promise.allSettled`,驱动头部按钮的 `refreshing` 态;图标加
  `.tokmn-spin`(`@keyframes` 纯 transform 旋转,请求失败也一并复位)。订阅随
  `useEffect` 清理自动退订,浮窗关闭时数据组件卸载、订阅即失效,无泄漏。
- **边界**:刷新纯客户端行为,不改任何 host 侧路由/账本口径;`Promise.allSettled`
  兜底单源失败不影响另一源。
- 触摸点:`plugins/dsh-token-monitor/lib/client.js`、`package.json`(0.5.1 → 0.5.2)、
  `README.md`、`cordis.patch.yml`(注释)、本文件。验证:
  `node plugins/dsh-token-monitor/scripts/verify-client-bundle.mjs
  plugins/dsh-token-monitor/lib/client.js --sync` 全部通过(语法 + react stub
  factory 执行 + profile 安装副本同步);client 半按请求读盘,**刷新页面即生效**。

## 2026-09-22 · 拖拽上传附件到会话（Tauri 默认拖放处理器拦截，设计定稿，未实施）

- **起因**：用户「桌面端现在缺少拖拽上传附件到会话」。
- **定性**：不是缺功能——官方 Web 端早有完整拖放上传（`dsh-client-ui-attachment`
  的 document 级 `dragenter/dragover/dragleave/drop` + `DropOverlay` 全屏遮罩，
  `intakeFiles` 与纸夹按钮同路做限额预检，`dsh-client-file-upload` 流式上传）。
  桌面端拖文件进主窗口**静默无效果**（光标显示 copy、松手无反应）。
- **根因**（查 registry 源码逐层坐实，tauri 2.11.5 / tauri-runtime-wry 2.11.4 /
  wry 0.55.1）：`drag_drop_handler_enabled` 默认 true → wry 注册 handler 时先
  `SetAllowExternalDrop(false)` 关掉 WebView2 自身外部拖放、再
  `RegisterDragDrop`（OLE `IDropTarget` 挂上 WebView2 子 HWND）→ 页面级 HTML5
  DnD 被整体拦成 `tauri://drag-drop` 窗口事件；本壳零监听（全仓 grep 零命中）→
  drop 静默丢失。
- **修法（主）**：`main.rs` 主窗 builder 加 `.disable_drag_drop_handler()`——tauri
  官方注释原话 *"required to use HTML5 drag and drop APIs on the frontend on
  Windows"*。之后 WebView2 原生拖放直达页面，官方链路全量复用（零补丁、零
  capability、DSH 升级无忧）。
- **配套（必做）**：官方 document 级监听只活在对话视图（composer 挂载期间）；
  其他页面（轨迹/用量/设置/启动页）drop 落空会触发浏览器默认 `file://` 导航、
  **炸掉整个 SPA**。故加注入层安全网 `themes/src/09-dropguard.js`（新片进
  `MANIFEST.json` order）：只拦文件拖放、`defaultPrevented` 判据精准让位官方、
  `dragover` 必阻止（否则 drop 不触发）、非文件拖放完全不碰；`ui/loading.html`
  加最小防默认。
- **验收**：实机十项（对话页拖图端到端 / 混合多文件 / busy 拒绝态 / 子代理拒绝 /
  非文件拖放无反应 / 轨迹等页 SPA 不被导航走 / loading 页无副作用 / 超限 toast /
  窗口拖动与主题回归 / verify-all + smoke §0b）。
- 触摸点（预期）：`src-tauri/src/main.rs`、`themes/src/09-dropguard.js`（新）+
  `themes/src/MANIFEST.json` + `npm run gen-init`、`ui/loading.html`、
  `design/drag-drop-attachment-upload.md`（新）、`design/TODO.md`（P2 新条目）、
  README、本文件。设计：`design/drag-drop-attachment-upload.md`。

## 2026-09-22 · 鉴权 cookie 预置注入（401 恢复链失效修复，**已实施**）

**起因**：用户「启动后总出错，要点一下刷新才能正常使用」。错误长相确认为**「浏览器样式的
页面」**= 401 纯文本页（`text/plain`：`dsh web authentication required; reopen the URL printed
by dsh web.`）在深色窗口里的裸露渲染。**实测坐实**：① 无 cookie 请求 3080 必然 401；② 硬编码
secret 与 `~/.dsh/.credentials.yaml` 仍一致（所以手动刷新即好）；③ 9-05「401 检测→自动
reload」恢复链对 text/plain 文档的 `body.innerText` 检测无保证 + 只查两次，漏检即永久停住。

**实施（三处，与设计 `auth-cookie-prepinject.md` 逐条对应）**：

- **主修 · 预置注入（`ui/loading.html` + `main.rs`）**：cookie 签名从「3080 页面加载后」提前到
  **navigate 之前**——loading 页 DOMContentLoaded 起 Web Crypto 签名（secret 经
  `invoke('auth_secret')` 从 `credentials.yaml` 动态读，手写 yaml 行解析，失败回落硬编码
  b64url 兜底），`invoke('set_auth_cookie')` 交 Rust 用 Tauri 2 `WebviewWindow::set_cookie`
  写入 WebView2 cookie jar（domain 127.0.0.1 / Path / SameSite=Strict，session cookie；
  3080 文档内 00-boot.js 同名写入会把它升级为 30 天持久 cookie）。`port_ready()` 后 navigate
  前 `wait_auth_cookie(3s)`（50ms 轮询，超时放行 fail-open）。两个 invoke 均为 **async 命令**
  （Webview2 cookie API 在同步命令里死锁，wry#583）。效果：首次 `GET /` 即带有效 cookie，
  401 不发生。
- **兜底加固（`themes/src/00-boot.js`）**：三级文本兜底（`body.innerText` → `body.textContent`
  → `documentElement.textContent`）+ 四轮检查（立即/100/400/1200ms）+ 文案加宽
  （`authentication required` / `reopen the URL printed`）。预置生效时此链不触发。
- **顺手清掉 TODO P1「secret 动态化」遗留项**：轮换后不再要改源码重编译（已并入本链路）。

**验证**：`node --check` + gen-init 重生成（79KB，9 片，令牌校验通过）；`verify-all desktop`
**11/11 EXIT=0**（含 cargo test 25/25）；`cargo check --bin miasaki --tests` 干净通过（0 警告——
cookie 0.18 的 `finish()`→`build()` 顺手修正）。**实机项待用户验收**（冷启动 5 连发无 401 /
secret 改文件后仍免 401 / credentials 缺失不劣化 / 注掉预置后兜底链 ≤1.2s 自愈）。
**部署**：`cargo build --release` 后 `target/release/miasaki.exe` → 替换 `dist/Miasaki.exe`
（用户快捷方式目标），同 9-05 修复流程。

- 触摸点：`src-tauri/src/main.rs`（`auth_secret` / `set_auth_cookie` 命令、`AUTH_COOKIE_READY`
  原子位、navigate 前等待、invoke_handler 注册）、`ui/loading.html`（预置签名 IIFE）、
  `themes/src/00-boot.js`（兜底加固）+ `src-tauri/injected/theme-init.js`（gen-init 重生成）、
  `design/TODO.md`、`README.md`、本文件；设计：`design/auth-cookie-prepinject.md`。

## 2026-09-22 · 鉴权 cookie 预置注入（设计定稿）——同日已实施，见上一条

- **起因**：用户「启动后总出错，要点一下刷新才能正常使用」。错误长相确认为**「浏览器样式的
  页面」**= 401 纯文本页在深色窗口里的裸露渲染。**实测坐实**：无 cookie 请求 3080 必然 401
  （`text/plain`，body = `dsh web authentication required; reopen the URL printed by dsh web.`），
  硬编码 secret 与 `~/.dsh/.credentials.yaml` 仍一致（所以刷新即好）。
- **根因**：9-05「401 检测→自动 reload」恢复链治「401 之后」，当前失效于两个脆弱点——
  text/plain 文档的 `body.innerText` 检测无保证 + 只查两次（漏检即永久停住）。
- **主修（根治）**：cookie 签名与写入**提前到 navigate 之前**——loading 页用 Web Crypto 签名 →
  `invoke('set_auth_cookie')` → Rust 经 Tauri 2 cookie API 写入 3080 域；`port_ready()` 后
  navigate 前等待置位（50ms 轮询 / 3s 超时放行，**fail-open 不劣化**）。首次 `GET /` 即带
  有效 cookie，401 不发生。Rust 不实现签名算法（零新 crate / 零 FFI），name/value 由 JS 算。
- **合并 P1 待办「secret 动态化」**：`invoke('auth_secret')` 由 Rust 手写 yaml 行解析读
  `credentials.yaml`（失败返 null 回落硬编码），secret 轮换后不再需要改源码重编译。
- **兜底加固**（`00-boot.js`）：检测文本三级兜底（body.innerText → body.textContent →
  documentElement.textContent）、检查四轮（立即/100/400/1200ms）、文案匹配加宽。
- **验收**：冷启动 5 连发无 401 / secret 改文件后仍免 401 / credentials.yaml 缺失不劣化 /
  预置注掉后兜底链 ≤1.2s 自愈 / smoke §0b 与 verify-all desktop 回归。
- 触摸点（预期）：`ui/loading.html`、`src-tauri/src/main.rs`（两 invoke + 原子位 + navigate 前等待
  + cookies API）、`themes/src/00-boot.js`（+gen-init 重生成）、`design/TODO.md`、`README.md`、本文件；
  落地需 `cargo build --release` 替换 `dist/Miasaki.exe`。设计：`design/auth-cookie-prepinject.md`。

## 2026-09-22 · 启动加载 2.0 + cmd 闪窗根治（设计定稿，未实施）

- **起因**：用户「现在的启动加载界面太简单不符合本项目」「每次启动都会闪过终端窗口」
  「我觉得加载页直接把这个启动终端代码内置，弄酷炫一点」。同一需求的 appearance 半
  （DSH 首帧启动画）见 appearance 线 `design/2026-09-22-appearance-boot-splash-design.md`；
  两线契约见 `../dsh-miasaki-shared-docs/cross/boot-loading-2026-09-22.md`。
- **闪窗先归因再修**（不拍脑袋）：嫌疑矩阵四条——S1 cmd 自身控制台分配（CREATE_NO_WINDOW
  理论已治）/ S2 dsh.cmd 批处理链 / **S3 dsh 本体孙进程（最可能，CREATE_NO_WINDOW 不遗传）** /
  S4 WebView2 GPU 进程创建视觉误判。验证法 = Process Monitor 抓 Process/Thread 创建链
  （conhost 创建者 + 时间戳）。修法首选 **F1：解析 npm shim 直达 `node <@deepseek-ai/dsh/lib/bin.js>
  web --no-open`**，绕开 cmd 整层（本机实测 shim 形态已记录）；F2 孙进程级修复需动 dsh 本体，
  单独拍板不预支；**F3：解析失败静默回落现行 cmd 链，零回归**。
- **「启动终端代码内置」= stdout tee**：`spawn_dsh()` 的 stdout 从「直接重定向 server.log 文件句柄」
  改为 piped + 行泵（每行一份 append 落盘、一份 eval 推页 `window.__appendLog`），页面侧内嵌
  终端风日志流（环形缓冲 500 行 / 自动滚动 / 三级着色 / 默认折叠计数徽标，失败自动展开）
  + 四阶段进度（探活→拉起→等待→就绪）。新钩子只增不改：`__appendLog` / `__setPhase`，
  `__setStatus` / `__setRetry` 契约冻结。安全：行内容 JSON 转义后 eval（禁拼接防注入）。
- **视觉**：延续三主题纹章 DNA + Mica 策略，新增纹章旋转/扫描线/打字机光标/节点脉冲
  （全部 transform/opacity 纯 CSS，reduced-motion 全降级）；与 bootstrap-reliability 的
  失败卡片/诊断按钮/落盘链路零改动（日志流只做失败现场的补充入口）。
- **实施顺序**：S1 归因 → S2 F1 修法 + F3 兜底 → S3 tee 管道 → S4 loading.html 2.0 → S5 实机
  验收七项（闪窗 5 连发 / 日志流 / 失败零回归 / 兜底回退 / 性能 / 降级 / smoke 回归）。
- 触摸点（预期）：`src-tauri/src/main.rs`（`spawn_dsh` + 行泵 task + `__appendLog`/`__setPhase`）、
  `ui/loading.html`（日志流 / 阶段进度 / 动效）、`design/boot-loading-terminal.md`（新）、
  `design/TODO.md`（P2 新条目）、`README.md`、本文件、cross 契约（新）。

## 2026-09-22 · 设置页「模型」增强三件套 + 免费模型池合体（补丁 v3 / 插件 v0.2.0 / v0.3.0）

**起因**：用户「设置页里的模型页优化一下，还有功能加强一下，现在配置模型会失败，查查原因」。

**「配置模型失败」根因不在模型页**：经 `/api` RPC 直连实测，官方写入链路完全正常
（`settings.mutate` 整数组 set ok、思考强度字段过 schema、目录探测 ok）。真正的崩溃是
`@miasaki/dsh-dual-model` 控件：`props.useInput()` **无 selector 调用**触发
`TypeError: l is not a function`（bundle 11727 行 = `useSyncExternalStoreWithSelector`
内的 `selector(...)`；runner 的 `bindSnapshotSelector` 无 identity 兜底）。
修复与实测见 dual-model 线 CHANGELOG 同日条目；输入状态字段名同步由 `imageIds`
更正为 `attachmentIds`。

**模型页本体三处增强**（`patches/dsh-client-ui-settings-models/`，EDITS 7 → 13 条）：

| 项 | 内容 |
|---|---|
| 无 Key 引导 | 缺 key 行的小点 tooltip 与环境变量名（`API 密钥缺失（OPENROUTER_API_KEY）`）；编辑卡片密钥区下方一行可操作提示（点名 ref + 后果）。针对实测短板：openrouter 配了 21 个模型但 `OPENROUTER_API_KEY` 未配置，此前整页只有一个灰点 |
| 思考强度可读化 | 「继承提供方默认」选项显示**当前生效值**（未声明 / 具体等级）——`catalogProps` 新增 `reasoningDefaultOf(id)` 解析器（按 id 查解析后命名空间值的同 id 条目），标签由模块级 `reasoningInheritLabel()` 生成。不猜用户看不见的默认值 |
| 批量测试 + 能力徽标 | 模型列表头「获取可用模型」右侧新增「测试全部」（顺序跑探针，逐行出结果）；容量区行首渲染**视觉 / 推理**徽标。徽标数据来自 model-probe 插件新路由 `POST /model-probe-api/capabilities`（v0.2.0，读 `llm.resolveModelInfo`，零提供商请求、免凭据、缺元数据不猜），路由 404 时静默无徽标 |

**免费模型池合体（C 项，零补丁改动）**：baseline 0.1.5-rc.1 的 models section 本就声明并渲染
`settings.models.footer` 列表槽 —— `dsh-free-model-pool`（v0.3.0）改为**优先注册到那里**
（与模型页合体、少一个设置栏），footer 注册失败（补丁缺席）才回退自有 `settings.section`；
两目标互斥、失败日志只记一次。

**踩坑记录**（都被工具链当场拦住）：① 字典新增词条后，原末行缺尾逗号、且新行的逗号必须写在
**字符串内部**（`assertDictionaryContinued` 两连拦）；② 密钥失败段是 children 数组最后一个
元素（无尾逗号），不能简单后插——改插它前面（`vm.Script` 语法闸门拦下 `Unexpected identifier`）；
③ 误用 replace_all 改 options 行差点删掉整个等級数组，且留下 `',,` 稀疏空洞
（`applyPatch` 的稀疏守卫会炸）。**教训：EDITS 的多行改动优先用「拆首行 / 插前面」，
不要整句 replace_all。**

**验证**：`node patch.mjs verify` 三行 PASS（13 条编辑，golden `7D7D8494…` 154,284 B）；
`resync` 落安装目录后首页 bundle（rev `77f6f2945c12`）九项新功能字符串全量命中；
`verify-all.mjs desktop` 11/11 PASS（model-probe 单测 18 → 20 例，新增 capabilityFlags 两例）。
**待用户执行**：刷新页面（client 半 HMR 已推）；**重启 `dsh web`** 后 capabilities 路由激活、
徽标开始显示（重启前按钮/提示/思考强度均已可用，徽标静默缺席属预期降级）。

触摸点：`patches/dsh-client-ui-settings-models/{patch.mjs,README.md,baseline/client.patched.js}`、
`plugins/dsh-model-probe/{lib/index.js,test/probe.test.js,README.md,package.json}`（v0.2.0）、
`plugins/dsh-free-model-pool/{lib/client.js,package.json}`（v0.3.0）、`README.md`、本文件。
另见 dual-model 线同日条目（「配置模型失败」的真正根因）。

## 2026-09-22 · session-log-move v0.1.1：官方接管后停止注册冲突刷屏

**起因**：排查「设置 → 模型」相关故障时发现控制台被 `dsh-session-log-move:
header register failed` 刷屏（每次页面加载约 25+ 条，持续 30s 重试窗口）。

**根因**：DSH 0.1.5-rc.1 起官方自带 `@deepseek-ai/dsh-session-log-export`（bundle 内 id `Z8`），
已自行注册 `conversation.session.header.utilities` 的 `session-log-download` 条目——
本插件「同 id 替换隐藏官方按钮」的做法从此**永远冲突**（`already has an entry …
registered by Z8`）。旧代码把每次失败都 `console.error`，叠加 60 次 × 500ms 重试，
刷屏掩盖真正的问题。

**修复**（`plugins/dsh-session-log-move/lib/client.js`，v0.1.1）：
- 「重复 id」判定为**永久失败**：`headerPermanentlyBlocked` 后不再重试；
- 失败日志整个 fiber **只记一次**（`headerErrorLogged`），slot 未声明的短暂窗口仍允许重试；
- 轨迹页 DOM 注入（MutationObserver + 重试）逻辑不变；官方按钮可见性随官方包，
  本插件不再试图隐藏（也隐藏不了）。

**验证**：真实 GUI 重载后该插件的错误从 ~25 条/次降至 0–1 条；bundle 内容核对
（`headerPermanentlyBlocked` 在场）确认 host 吐出的已是新版。
同步方式：file: 依赖在 profile 顶层是普通拷贝——已 `cp` 覆盖
`%USERPROFILE%\.dsh\profiles\web\node_modules\dsh-session-log-move/lib/client.js`。

## 2026-09-21 · 软件头像 → 启动器图标（appearance 线跨线消费）

**起因**：用户「外观设置里要可以设置软件头像，比如这个」（附图），澄清后落点是**桌面壳的启动器图标**
（任务栏 / 窗口 / 托盘那一处）。上传与存储由 appearance 线负责（见该线 CHANGELOG 同日 M2.5 条目），
本文是消费端 —— 这也是 desktop 线第一次**读别的线的配置**。

- **新增 `src-tauri/src/launcher_icon.rs`**（含 6 例单测）
  - **契约解析**：dshHome（非空白 `$DSH_HOME` 优先 → `%USERPROFILE%\.dsh`，与官方
    `dsh-home-paths` 同口径）→ `<dshHome>/miasaki-appearance/config.json` 的 `avatar.source`
    → 白名单文件名（复刻 JS 侧 `^[\w][\w.-]{0,80}\.png$` + percent 解码 + 单段路径）。
  - **图片**：`png` crate 解码（**零新依赖** —— 桌宠图集本就在用）→ 中心裁方（图标必须是方的，
    非方图会被系统拉伸）→ 超过 256px 时盒式降采样 → `Image::new_owned`。
  - **应用**：`window.set_icon` + `app.tray_by_id("main-tray")` 取回句柄后 `set_icon`
    （任务栏图标跟窗口图标走）。
  - **跟随**：1.5s 巡检（与既有 pulse / hash 巡检同范式），幂等键 = 文件名 + mtime + 大小；
    选轮询而非页面推 hash，是因为头像本质是**文件态**（用户可能直接换 `avatars/` 里的文件，
    页面没开着也要生效）。
  - **失败姿态**：配置损坏 / 文件缺失 / 解码失败 → 一行日志 + 回退出厂图标，**绝不阻断启动**。
- **接线**：`main.rs` 的 setup 中，托盘 build 之后 `apply()` 一次（首次生效不等巡检）+
  `spawn_watcher()`。出厂未设置时是 no-op（回退默认图标并去重），对既有外观零影响。
- **验证**：`cargo check --bin miasaki --tests` 通过；`cargo test --bin miasaki`
  **25 例全过**（新增 6：白名单一致性、百分号解码与坏转义不 panic、中心裁方取中、
  降采样尺寸与颜色、坏 PNG 报错不 panic、源串解析）。**实机（上传 → 任务栏图标跟随）
  待重启桌面壳后验收**。
- **边界（明确不做）**：EXE 内嵌图标与桌面 / 开始菜单快捷方式的静态图标是构建期资源
  （`make-icons.mjs` + `npx tauri icon`），运行时改不了；本模块改的是运行中的窗口与托盘图标。
  该边界已写进 DSH 面板文案，避免用户误判成 bug。
- 触摸点：`src-tauri/src/launcher_icon.rs`（新）、`src-tauri/src/main.rs`、`README.md`、
  `../dsh-miasaki-shared-docs/cross/appearance-launcher-icon-2026-09-21.md`、本文件。

## 2026-09-21 · 模型设置补丁 v2.2：双代变体（同时支持 0.1.5-rc.x 与 0.1.6-alpha.2）

**起因**：官方仓库增量复查发现 `0.1.6-alpha.2` 上 `patches/dsh-client-ui-settings-models/` 的
第 5 条编辑锚点失效 —— `editCapacity(index, "maxTokens", event.target.value);` 命中 0 次。
根因是官方把 model row 抽成了独立组件 `ModelRow.tsx`（该文件 `0.1.6-alpha.2` 才有、alpha.1 还没有），
容量字段的渲染随之搬进组件内部，回调签名也从 `(event) => event.target.value` 改成 `(text) => text`。

- **难点是跨作用域，不是找新锚点**：`testing` / `testResults` / `testModel` / `patch` / `t` / `disabled`
  全在 `ModelListEditor` 里，而渲染位置在 `ModelRow` 内部、props 契约是官方的。
- **解法**：`EDITS` 支持**变体**（`variants` + `probe`），edit #5 分两代分支。新版走
  「Editor 侧把两块 UI 渲染成一个 `Fragment`（闭包仍在 Editor）→ 作为 `reasoningRow` prop 传给
  `ModelRow` → `ModelRow` 把它摆到容量字段之后」。跨组件传的是**已渲染好的节点**，不是状态函数。
- **`patch.mjs` 的改动**：拆出 `resolveEdits()`（选变体）与 `applyOne()`（施加单条编辑），
  `applyPatch` 对单条/变体两种形态统一处理；入口守卫（稀疏数组、字典尾逗号）递归覆盖子编辑。
  **单条形态完全向后兼容**，其余 6 条编辑与另外 4 个补丁一字未动。
- **零回归**：两份 baseline 与三个常量均未变（官方原版仍是 0.1.5-rc.1），legacy 分支逐字节不动，
  `verify` 三行 PASS 照旧（`F1717A07…`）；`verify-all.mjs desktop` **11/11**。
- **实测覆盖两代**：`0.1.5-rc.2`（当前 `latest`）与 `0.1.6-alpha.2` 的真实 npm 产物上 `apply` 均成功；
  alpha.2 产物 140,442 → 150,544 B，`reasoningRow` 落在 props（L889）与渲染槽位（L266，
  容量字段 map 与 `ModelInputTypes` 之间），7 条编辑的注入件全部到位。
- **两条踩坑记录**（都撞在 `applyPatch` 出口的语法闸门上）：① 锚点不能选 `onFieldChange` ——
  `ModelRow` 被两个编辑器共用，该锚点在 bundle 里命中 2 次；② `}, field)), (0, jsx)(ModelInputTypes, {`
  这行插不进独立行（行内同时装着上一项的收尾与下一项的开头），必须用 `replaceLine` 整行重写。
  详见补丁 README 的「双代变体」节。
- 触摸点：`patches/dsh-client-ui-settings-models/patch.mjs`、该目录 `README.md`、本文件。

## 2026-09-19 · 模型连通性探测 v2（「测试连通性」改问对的问题）

**起因**：用户在设置 → 模型里对 `step/step-5-preview`（StepFun Step Plan）点「测试连通性」，
得到 `https://api.stepfun.com/step_plan/v1/models?limit=1000 answered 401; check the API key`，
但同一模型的对话完全正常。根因不是 key：v1 按钮复用官方**目录探测**
（`GET {baseURL}/v1/models`），问的是「网关能不能列出模型目录」，而按钮语义是
「这个模型能不能用」——Step Plan 只兼容 `POST /v1/messages`，对 `/v1/models` 回 401。
v1 设计稿 §6.2 早已写明「不能因 A 档失败就认为不通」，但 B 档与六分类当时未落地。

- **新增 host 插件 `plugins/dsh-model-probe/`**（host only，无 client 半侧、不注册 slot）
  - 路由：`POST /model-probe-api/probe`、`GET /model-probe-api/health`，
    经 `ctx.webServer.register` + `ctx.effect` 注册；`inject: ['settings', 'webServer']`。
  - **两段式探测**：① 握手档发必然被参数校验拒绝的请求（空 `messages` / 空 `input`）——
    401/403 = key 坏则**当场结束、零 token 消耗**；400 = 鉴权已通过、端点存在；
    ② 仅在鉴权通过后发 `max_tokens: 1` 的生成请求确认端到端可用。
  - **结果类别**：`ok`（附耗时）/ `unauthorized` / `model-missing` / `quota` /
    `rate-limited` / `timeout` / `unreachable` / `bad-request` / `server-error` /
    `unknown` / `unsupported` / `no-credential` / `no-endpoint` / `no-model`。
    host 只回稳定 `kind`，**文案在客户端本地化**（中英各一份），两语言不会漂移。
  - **协议**：`anthropic-messages` 用 `POST {root}/v1/messages`（`root` 去尾 `/v1`，
    与 `dsh-llm-pi-ai` 的 `listingUrl()` 同规则——探测路径必须与真实对话路径一致）；
    `openai-completions` → `/chat/completions`；`openai-responses` → `/responses`；
    其余协议回 `unsupported` 且不发请求。
  - **凭据**：表单临时 key → `credentials.resolve(apiKeyEnv)`（`.credentials.yaml`，
    Models 页写入处）→ 进程环境变量。注意 v1 的 `process.env` 单路径在本机**本来就取不到
    step 的 key**（它存在 `.credentials.yaml`），这也是新插件必须接 credentials 服务的原因。
  - **安全**：Host/Origin/`sec-fetch-site` 三层信任栅栏（与 sidebar、canvas 同构）；
    响应 `detail` 两遍脱敏（精确 key + `sk-`/长串通配）；无副作用（不改配置、不写文件）。
  - **快照式设计**：`lib/probe.js` 承载全部纯逻辑（URL/请求体构造、状态分类、脱敏、截断），
    `lib/index.js` 只做装配 —— 于是判定表能被 18 例单测完整覆盖而不碰网络。
- **补丁升级 `patches/dsh-client-ui-settings-models/`**（仍是 7 条编辑，内容变化）
  - edit #1 追加 `describeProbe()`（结果类别 → 本地化文案）与 `probeViaHost()`
    （调 host 路由；非 200 / 非 JSON / 网络失败一律返回 null）。
  - edit #3 `testModel()` 改为**先** `probeViaHost`、返回 null 时**降级** `discoverModels`，
    降级文案尾附「探测服务未就绪，已回退目录探测」——因此插件是补丁的**可选**依赖。
  - edit #6/#7 词条 7 → 22（新增 13 条类别文案 + 降级提示）。
  - 产物 `144,576 B / E602C1F1…` → `148,922 B / C6C1DCBC…` → **`148,924 B / F1717A07…`**
    （中间那一版语法非法、曾导致整页插件不注册，见下方「同日补记」；**当前生效的是最后一个**）；
    官方原版未变
    （`138,937 B / A60FD863…`），故只换 `PATCHED_SHA256` 与 baseline 产物。
  - `patch.mjs` 新增**稀疏数组守卫**：编辑规则里的 `[a,,b]` 语法合法却会留 `undefined` 空洞，
    随后在几百行之外以 `Cannot read properties of undefined (reading 'trim')` 炸开
    （本次实际踩到，`node --check` 放行）。现在当场报出可读错误。
- **验证**：插件单测 18/18；`node patch.mjs verify` PASS（由官方原版重建逐字节一致）；
  `node scripts/verify-all.mjs desktop` **11/11**（新增插件语法 2 项 + 判定表 1 项 + cargo 19 例）。
- **待办（实机项）**：profile 安装插件 + host 重启后，`step/step-5-preview` 应显示绿色
  「可用 · Nms」；错 key 应显示「认证失败」且零消耗；错模型 ID 应显示「模型 ID 未注册」；
  停用插件应看到降级文案。设计见 [`model-probe-v2.md`](model-probe-v2.md)。

### 同日补记 · 补丁产物语法事故与**语法闸门**（v2 → v2.1）

**现场**：浏览器 `Failed to load plugins`，`@deepseek-ai/dsh-client-*` 全系 + 5 个自研插件
一起 `loaded without registering`；控制台 `Unexpected identifier 'testProbeOk'`。
**不是崩溃而是"整页插件全灭"** —— 这是多包合并 client bundle 的失效形态。

**根因**：v2 的 locale 字典（edit #6/#7）在 en / zh 各漏一个**尾逗号**。注意本补丁的写法约定：
发出的逗号写在**字符串内部**（`'\t\t\tkey: "value",'`），行尾那个逗号只是数组元素分隔符 ——
少写"内部那个"，产出就是缺分隔符的 JS：`testReachableNotListed: "…"` 紧跟 `testProbeOk: "…"`。

**为什么规则错了却没被拦住**（这条比事故本身更重要）：当时的 `verify` 只做
「由 original 重建 == baseline 产物」的逐字节比对，它证明的是**可复现**、不是**合法**。
规则错、产物错、golden 也错，三者一致 ⇒ `verify` 照常 PASS、`apply` 照常写入。
`node --check` 当时也不会被想起——它对**另一个**包（cordis）才有。

**修复与补强**（`patches/dsh-client-ui-settings-models/`）：
- 补回两个逗号；产物 `148,922 B / C6C1DCBC…` → **`148,924 B / F1717A07…`**（官方原版未变）。
- **语法闸门**：`applyPatch` **出口**强制 `vm.Script` 解析（按经典脚本目标，与该 bundle
  `window.__ModuleLoader__.load({…})` 的真实加载路径一致，报出的行号可直接对回文件）。
  放在纯函数出口 ⇒ `verify` / `apply` / `rebuild` 三条路径自动继承，无第二条路能把非法产物写进安装目录。
- **字典结构不变量**：`replaceLine`（一行 → 多行字典展开）除末行外每行必须有尾逗号，
  在入口当场点名「哪条编辑的第几行缺尾逗号」——语法闸门能兜住，但 V8 报的是几百行外的裸标识符，极具误导性。
- **`verify` 增加常量自洽校验**：产物 SHA 必须等于 `PATCHED_SHA256`，堵住「改了 EDITS +
  重生成 golden 却忘了同步常量」的静默漂移（本补丁历史上吃过同类亏）。
- **`status` 增加"语法状态"维度**，独立于补丁状态：文件可以 `patched`、SHA 与常量一致、
  产物却是坏的 —— 本次正是如此。发现该状态时给出一条明确处置路径。
- **新增 `resync` 模式**：`apply` 对带标记的文件幂等跳过 ⇒ **规则修好后无法直接重打**，
  必须先 `revert` 再 `apply`。这条操作坑真踩到了，固化成命令；它只接受 SHA 等于已知官方原版的 backup。
- **新增 `rebuild` 模式**：改过 `EDITS` 后由 original 重建 golden 并打印新常量（只写 `baseline/`，不改常量）。

**排查方法可复用**（三条独立证据链对齐，任一单独都不足以定性）：
① `status` 报「语法 非法（第 2923 行）」；② 安装文件与 `baseline/client.patched.js` SHA 相同
（`C6C1DCBC…`）⇒ 线上跑的就是入库产物、没被外部改坏；③ `applyPatch(original)` 重建结果**逐字节等于**
该产物 ⇒ 反证"规则本身产出了坏 JS"。

**验证**：`node patch.mjs verify` 三行 PASS；全量复扫 15 个 client/host bundle
（4 个本体补丁目标 + 10 个自研插件）语法 **0 例同类**；`verify-all.mjs desktop` **11/11**。

## 2026-09-16 · 桌宠第二批落地（R4/R5/R7：提醒模型 + **桌宠内联审批**）

按 [`pet-reference-benchmark.md`](pet-reference-benchmark.md) §4 第二批实施。
新增一张**构建期**位图；运行时仍是零依赖、零 GDI 字体调用、零新增 IPC。

- **R4 · 提醒（气泡）模型**（`pet_native/model.rs::Alert` + `window.rs` 合流段）
  - 单槽 `Option<(usize, Instant)>` → `Alert { id, frame, priority, sticky, until }`，优先级
    **审批(0) > 告警(1) > 状态(2) > 台词(3)**；**同 id 就地更新**（帧变了才换、不重置计时 →
    状态抖动不再闪气泡）；**按 id 精确移除**（`resolve_alert`）；限时项显式 `until`
    （取代原先「状态帧不参与 3s 过期」的散列判定）。
  - id 语义：审批 = `approval:<官方 PendingApproval.key>`；状态 = `state:*`；台词 = `quote` / `quote:click`。
  - 单击「撸一下」的台词按**告警档(1)**展示（用户主动交互可短暂压过状态气泡），
    但**压不过审批(0)**——审批气泡必须常驻到 resolved（v3 M3 硬约束）。
  - **未采纳**参考实现的「被抢占项回队首、稍后恢复」：我方同时只展示一个气泡，
    被抢占的低优先级项要么是台词（可丢弃）、要么是状态派生项（状态仍在，下一轮自然回来）。
- **R7 · 气泡最小驻留**（按我方实际情况**重塑**，非照搬 30s 节流）
  - 参考实现的「跨检测器 30s 节流」作用于**事件型告警源**（stuck/pattern/exploration 三检测器）；
    我方状态均为快照派生、**没有事件型检测器**，直接搬会把状态变化一并吞掉。
  - 故只取其**防抖内核**：同优先级新项在 `ALERT_MIN_DWELL_MS=900ms` 内不替换当前项，
    而**审批(0)/告警(1) 恒可立即抢占**（可读性优先，与 v3 M1「审批 ≤2s 切过去」一致）。
- **R5 · 桌宠内联审批（M3.2）**
  - **新增位图** `ui/pets/approval.png`（240×84：提问文案 +「拒绝 / 允许一次」两按钮），
    由 `scripts/gen-bubbles.ps1` 一并生成（构建期 System.Drawing 出图、运行时零字体调用）；
    两按钮之间留 **8px 间隙**防误触（roadmap M3.2 红线）。
    `build.rs` 需**显式登记**该素材——该函数是显式清单、不扫 `pets/` 根目录，
    漏登记会让单文件分发时内嵌兜底缺图。
  - **hash 身份通路**：`client.js` 把官方 `PendingApproval.key` 写进 `window.__miasakiPetPanel.key`
    → 注入运行时 `syncHash` 合并 `petkey=`（仍由注入运行时单写 hash）→ `main.rs` `parse_fragment`
    解析（percent-decode）→ `set_official_state(ts, state, tool, key)` → `PetShared.official_key`。
  - **Rust 侧**：`approval_hit()` 固定矩形命中判定（不新增 GDI 对象）→ `decide_approval()`：
    ① **乐观收起**该审批气泡；② 记单调 `seq`；③ 经 `wv.eval` 派发 CustomEvent
    `miasaki-approval-decision`（detail: `key`/`decision`/`seq`，key 经 `serde_json` 转义防注入）。
    日志**不打 key 明文**（含 sessionId），只记长度与决策。
  - **插件侧**（`dsh-pet-panel` 0.1.0 → **0.2.0**）：监听该事件 → 在**跨会话** `pendingInteractions`
    中按 key 找到待审批项 → 调用官方 `PendingApproval.answer('allowed-once' | 'rejected')`。
    **红线**：只接受这两个枚举（协议收窄）；按 seq 去重（用集合而非单调比较——壳重启会重置 seq）；
    先本地收起再异步确认，**失败不假装成功**（写 `decisionError`）。
  - **失败回落**：点击后 `DECISION_FALLBACK_MS=3000ms` 内该审批**仍在** → 桌宠改显
    `BUBBLE_NEED_APPROVE`（"需要你的批准"）提示去 DSH 界面处理——**绝不显示"已处理"**。
  - **身份门禁**（R0 起延续）：拿不到官方 `key` 的审批**不挂可交互气泡**（只作普通 waiting 呈现），
    杜绝「挂出一个永远等不到 resolved、也点不动的气泡」（参考实现同款教训）。
- **R6 · 等待态语义补全（本轮为结论，无代码）**
  - 官方 `SessionPendingInteractionMap` **当前只有 `approval` 域**
    （`dsh-client-ui-approval/lib/types/client/contract/slots.d.ts:6-11`）⇒
    **提问等待（`ask_user_question`）不在该通道**，走 `dsh-client-ui-user-questions`，
    属**新增通道**而非改映射（未做，已记入 TODO）。
  - **cordis 动态插件运行审批是否落在 `approval` 域：本轮未能运行时验证**——客户端插件包的激活
    需要用户批准，而本会话审批已禁用（探针插件无法激活）。已记入实机验收项：
    跑一个动态 Cordis 插件，观察桌宠是否出现审批气泡。
  - 代码侧防御：R5 只处理 `kind === "approval"`，其余 kind 一律忽略（未来出现新域时需显式扩展）。
- **验证**：`cargo check` 零警告；`cargo test` **19/19**（新增 3 例 Alert 单测：优先级次序 /
  同 id 就地更新 / 只有限时项过期）；`verify-all desktop` **8/8**；`node --check` 通过；
  `gen-bubbles.ps1` 重跑后 `bubbles.png` **逐字节未变**（生成链确定性），`approval.png` 240×84 已入册。
- **实机验收清单（待用户）**：
  1. 触发一次工具审批 → 桌宠显示含「拒绝 / 允许一次」的审批气泡；
  2. 点「允许一次」→ 会话继续、气泡收起、DSH 界面审批消失；
  3. 点「拒绝」→ 工具被拒、会话继续；
  4. 让插件不可用（无插件宿主）后点按钮 → 3s 后出现「需要你的批准」回落提示（**不假装成功**）；
  5. 审批期间点角色本体 → 仍唤起主窗口（审批语义优先）；点气泡外空白 → 正常「撸一下」；
  6. `pet.log` 出现 `approval decision sent -> allowed-once seq=…`（无 key 明文）。
- 触摸点：`src-tauri/build.rs`、`src-tauri/src/pet_native.rs`、
  `src-tauri/src/pet_native/{model,window,image,config}.rs`、`plugins/dsh-pet-panel/lib/client.js`、
  `plugins/dsh-pet-panel/package.json`、`themes/src/02-core.js`、`scripts/gen-bubbles.ps1`、
  新增 `ui/pets/approval.png`、`README.md`、本文件。
  **需重编壳；插件已同步 profile（0.2.0，哈希核对一致），重启 DSH host 后生效。**

## 2026-09-16 · 桌宠第一批改进落地（R0–R3：跨会话审批 / 不夺焦点 / 透明穿透 / 位置 v2）

按 [`pet-reference-benchmark.md`](pet-reference-benchmark.md) §4 第一批（用户拍板）实施——
**零素材、零新增依赖、不动状态机与 hash 协议**。

- **R0 · 跨会话聚合待审批 + 审批身份门禁**（`plugins/dsh-pet-panel/lib/client.js`）
  - 旧实现只读 `sessions.list.current`：用户切走会话后，别的会话正在等待的审批**完全不可见**——
    而「快捷提权」的价值前提正是「不用切窗口」。深挖 A 判定这是当前最大的一处漏报面。
  - 改为遍历 `ctx.uiSession.pendingInteractions`（本就是 `ReadonlyMap<SessionId, PendingApproval>`）
    找审批、遍历 `list.ids`/`byId` 判 running（**任一非子代理会话 running = 忙**，
    修掉「先完成的会话把仍在干活的顶成 idle」）；M2.3 子代理排除保留。
  - **身份透出**：`sessionId` + `reason`（截断 160 字符）随态写入 `window.__miasakiPetPanel`
    （非审批态清空），供 M3 决策链路使用；不进 hash ⇒ **Rust 零改动**。
  - **插件版本 0.1.0 → 0.2.0**（行为与语义变更；同时便于 profile 侧 `pnpm install` 识别
    `file:` 依赖变化——同版本号时 pnpm 可能跳过拷贝，这是本线已知的 store 缓存滞后问题）。
  - **身份门禁**：拿不到任何稳定身份（条目 `sessionId` 或 map key）的审批**一律不显示**——
    宁可不报，也不挂一个永远等不到 resolved 的常驻态（参考实现踩坑：`agent_link.py:3190-3194`）。
- **R1 · 点击桌宠不夺前台**（`pet_native/window.rs` 窗口样式 + `ffi.rs` 常量）
  - 扩展样式补 `WS_EX_NOACTIVATE`：此前点击桌宠会把前台与键盘焦点夺走，用户在原应用的
    Ctrl+C/V 会落到桌宠窗口（参考实现 issue #98 的「整机复制粘贴失效」观感）。
  - 只改样式位、**不重建原生窗口**；鼠标/键盘消息照常送达（点击、拖动、双击不受影响）。
  - **右键菜单兼容（必做，否则是回归）**：`TrackPopupMenu` 要求 owner 窗口是**前台窗口**，
    否则「点击菜单外不关闭」；而 `WS_EX_NOACTIVATE` 会让 `SetForegroundWindow` 失效。
    故 `show_menu` 改为：弹菜单前用 `GetForegroundWindow` 记下原前台 → **临时摘掉该样式位** →
    `SetForegroundWindow` 自身 → 弹菜单 → 按 MSDN 建议补 `PostMessageW(WM_NULL)` 确保菜单消失 →
    **恢复样式位并把前台归还原窗口**（用完不留前台占用）。
- **R2 · 透明区域逐像素鼠标穿透**（`pet_native/window.rs` + `config.rs` + `ffi.rs`）
  - 新增 **10ms 光标轮询定时器**（`IDT_HIT`），按光标位置查**当前合成缓冲 `buf` 的 alpha**——
    `buf` 已是「立绘 + 气泡」逐像素 over 之后的最终结果，故**无需为每种元素单独维护 mask**
    （比参考实现的 Qt mask 路径更省）；阈值 `CLICK_THROUGH_ALPHA = 16`（参考实机值）。
  - 命中透明像素 → 置位 `WS_EX_TRANSPARENT`（鼠标穿透到下层窗口），否则清除。
    **必须轮询**：置位后本窗口收不到鼠标消息，「何时恢复可点击」无从由事件得知。
  - 隐藏 / 拖拽中恒不穿透；只改扩展样式位、**不重建窗口**（重建会造成可见闪烁）；
    切换日志按 `CLICK_THROUGH_LOG_EVERY=500` 节流（鼠标扫过轮廓会频繁切换，不能每切必写盘）。
- **R3 · 位置持久化 v2 + 可见性判据修正**（`pet_native/persist.rs` + `pet_native.rs`）
  - `pet.json` 升 **v2**：`rx`/`ry`（**角色可见区域中心**相对所在显示器工作区的比例）
    + `work`（该工作区几何，作为「屏幕身份」）+ 绝对坐标兜底 + `hide`。
    **v1 文件可无缝读取**（按 `version` 字段分流解析），读后下次保存即自动升级为 v2。
  - 恢复顺序：工作区几何**完全一致** → 按比例还原并 clamp 回工作区（分辨率/缩放变化安全）；
    几何已变 → 绝对坐标 + 可见性校验；都不可见 → 默认位置（保留 `hide`）。
  - **可见性判据由「窗口中心点」改为「角色可见区域 ∩ 工作区的面积占比 ≥ 25%」**：
    角色区域 = 底部 `CELL_H` 高的一条带（与 `blit_center_bottom` 的几何一致），
    排除了窗口上方的气泡带与左右留白。**这是 M4.1（peek 缩边）的前置**——
    peek 时窗口中心会落在屏外，旧判据会误判「不可见」并把桌宠拉回默认位置（「桌宠丢了」回归）；
    参考实现同款结论见 `pet/window_placement.py:183-200`（以角色 alpha 轮廓为可见性口径）。
- **验证**：`cargo check --offline` 零警告；`cargo test --offline` **16/16**
  （新增 6 例 `persist` 单测：相交面积 / 角色带几何 / 全局矩形偏移 / v1 解析 /
  v2 往返 / 未知版本拒绝）；`node --check plugins/dsh-pet-panel/lib/client.js` 通过。
- **实机验收清单（待用户，需提权 + 真实 DSH 页）**：
  1. 会话 A 触发审批 → **切到会话 B** → 桌宠仍显示「等待审批」（R0 核心）；
  2. 点击桌宠后，在记事本里 Ctrl+C/Ctrl+V 仍作用于记事本（R1）；
  3. 点击桌宠**透明区域**（角色身旁空白）→ 命中下层窗口；点击角色本体 → 照常跳跃/拖动（R2）；
  4. 拖动桌宠到屏幕边缘并重启 → 位置保持（R3）；改分辨率/缩放后重启 → 位置按比例合理落位；
  5. `pet.log` 出现 `pet.json v2 restored by ratio …` 或 `workarea changed ->`；
     无新增 `ULW failed`，GDI 对象数不增。
- 触摸点：`plugins/dsh-pet-panel/lib/client.js`、`src-tauri/src/pet_native/{window.rs,persist.rs,config.rs,ffi.rs}`、
  `src-tauri/src/pet_native.rs`、`README.md`、本文件。**Rust 需重编壳**（`npm run tauri build`）。

## 2026-09-16 · 桌宠参考实现对标评估（**仅调研，代码零改动**）

- **来源**：用户给定第三方参考 `MerZlin/dsh-pet-indesktop`（上游 `PC2005-cloud/dsh-pet` 的跨平台
  移植 fork，Python + PySide6，自述 v4.2.0）。源码经 **GitHub API 快照**归档于
  `_refs/dsh-pet-indesktop/`（本机 `git clone` 因 schannel 凭证不可用，`gh api` 通道可用；
  归档为会话期临时档案，已 ignore、不入库）。
- **产出**：新增 [`pet-reference-benchmark.md`](pet-reference-benchmark.md)——评估范围与许可边界、
  参考实现全景（DSH 联动/审批、提醒队列、窗口层、边缘探头、位置持久化、工程门禁）、
  16 项可迁移性分级、建议落地清单 R0–R10、明确不采纳清单、待拍板 8 项、证据索引。
  另有三路并行深挖报告（`_refs/pet-analysis/A-dsh-link.md` 等，临时档案）。
- **对标结论（要点）**：
  - **新查出我方一处真实漏报面**：桌宠只读**当前选中会话**（`plugins/dsh-pet-panel/lib/client.js:216-232`
    写死 `ls.current`），用户切走会话后**看不到其他会话的待审批**；而官方
    `ctx.uiSession.pendingInteractions` 本就是 `ReadonlyMap<SessionId,…>`，改为遍历即可
    （建议 R0：`client.js` ~25 行、**Rust 零改动**）。
  - **两处窗口层缺口**：① 无透明区域逐像素穿透（`grep WS_EX_TRANSPARENT|NCHITTEST|SetWindowRgn`
    零命中 ⇒ 现为整窗矩形吃鼠标）；② 窗口样式缺 `WS_EX_NOACTIVATE`
    （`pet_native/window.rs:998`），点击桌宠会夺前台——参考项目记录该缺陷会造成
    「整机 Ctrl+C/V 失效」的观感（其 issue #98）。
  - **一处结构缺口**：气泡为单槽 `Option<(usize, Instant)>`（`window.rs:31`）；M3 审批气泡
    常驻后需要「带 id/优先级的提醒队列 + 精确移除 + 恢复防抖」，参考项目
    `pet/window_alerts.py:68-160` 有完整先例与踩坑记录。
  - **一条改变 M5 顺序的发现**：参考实现**三处独立写明**「旋转/形变在绘制层完成、**不依赖素材**、
    不改动帧缓存/解码链」⇒ 用户抱怨的「动作太少」里有**一大块不需要出图**（黄金回旋 / Q 弹挤压 /
    甩出 / 探头倾斜都是纯绘制变换）；真正要补的是 **whale `work`/`deep` 与 inverse 三态目前各只有
    1 帧**（`frames.json` 已核实）——这是「非 idle 态完全静止」的最强来源。M5 顺序因此改为
    **先建变换管线 → 再补单帧 → 最后才谈新动作素材**（R11–R15）。
  - **一处确定性体验缺陷**：拖动为 `WM_MOUSEMOVE` 逐事件 `MoveWindow`（`window.rs:736-754`，
    1000Hz 鼠标即每秒千次窗口移动）；参考侧为此专门做了 8ms 合帧 + 回归测试
    （R13，也是「甩出物理」的必要前置）。
  - **窗口层另两处可抄语义**：位置持久化用「中心相对**工作区**比例 + 屏幕名」、可见性判据用
    **角色轮廓而非窗口矩形**（`window_placement.py:183-263`，正对 M4.1 的 peek 误判坑，R3）；
    边缘探头露出量必须以**旋转后投影 bbox** 为分母、且 `pause/resume` 要平移过渡起点（R14）。
  - **订正历史记录**：`pet-v3-roadmap.md:100`「审批只有通知」针对的是其**上游 Electron 版**，
    **不适用本 fork**——本 fork 已有完整可点击审批（同意/拒绝 + 回写），是我方 M3.2 的直接参照。
  - **无借鉴价值项（重要）**：参考实现**没有**「GUI 事件循环心跳超时 → 落盘线程栈/自愈」类
    进程内看门狗（其 6 类 heartbeat/watchdog 全部是业务级；`faulthandler` / `sys._current_frames` /
    `MiniDumpWriteDump` 在 `pet/` 全目录零命中）⇒ 我方 P0「偶发全黑无响应」**无法从它抄现成方案**。
    深挖 C 另给出**三条可执行机制建议**（评估文档 §4 第六批）：P0-1 独立 OS 线程心跳看门狗 +
    自检 + dump（心跳用既有 `AtomicU32`，零分配；A 层文本 marker 必须先 fsync）、
    P0-2 外部 `SendMessageTimeoutW(SMTO_ABORTIFHUNG)` 探测 + **外部进程**抓 dump、
    P0-3 把「关不掉」从症状里摘出去（独立线程强制退出通道 + 给 `wv.url()` 慢调用设硬阈值出口）。
  - **素材许可**：其角色动画为 CC BY-NC-SA 类条款（仅个人非商业、须署名）⇒
    **不引入任何素材与代码**，只吸收机制与教训。
- 触摸点：新增 `design/pet-reference-benchmark.md`；`design/pet-v3-roadmap.md`（§1.6 补订正与指向）、
  本文件。**代码零改动，无需重编。**
- **待用户拍板**：见评估文档 §6（10 项）——R0–R3 是否立即落地、跨会话审批提示的语义边界、
  M3.2 一键审批、穿透阈值、是否补「等待回答」态、`pet.json` 是否升 v2、设置准入线、
  「通道死亡」实机探针、第三批（玩法与物理）如何排期、P0 三项是否立项及顺序。

## 2026-09-12 · 依赖安全：sharp 升级 0.35.4（修复 libheif 高危漏洞）

- **来源**：GitHub dependabot alert #2（severity **high**，`GHSA-rgj7-g3m4-5g8c`）——
  `sharp < 0.35.4` 受 libheif 两个漏洞影响（`GHSA-g89c-p67h-r497` / `GHSA-2jg2-4ch7-h545`），
  清单为 `dsh-miasaki-desktop/package-lock.json`。
- **处置**：采纳 dependabot PR #1 的改动——`sharp` 0.35.3 → **0.35.4**、`@img/sharp-*` 平台包
  0.35.3 → 0.35.4、`@img/sharp-libvips-*` 1.3.2 → 1.3.3，`package.json` 下限 `^0.35.3` → `^0.35.4`。
  **逐条目审计**（node 解析两版 lock 逐包比对）：46 个包条目数量一致、无增删，28 处差异
  全部落在 sharp 家族，其余依赖与 `lockfileVersion` 零变动——确认采纳无副作用。
- **附带修正**：`pnpm-lock.yaml` 的 importer `specifier` 由 `^0.35.3` 同步为 `^0.35.4`
  （其解析版本本就已是 0.35.4），使两套锁文件与 `package.json` 自洽，
  `pnpm install --frozen-lockfile` 不再判定锁文件过期。
- **验证**：`verify-all desktop` **8/8**（`build-init` 实际经 sharp 处理 whale / kurumi 图集，
  78 KB 产物令牌校验通过）。GitHub 侧 alert 已转 `fixed`（`fixed_at` 2026-09-12T14:32:03Z），无 open alert。
- **背景**：sharp 仅用于**构建链脚本**（`cut-frames` / `inverse-states` / `make-icons` /
  `make-inverse-sheet` / `build-init`），不进运行时；本地 `node_modules` 此前已解析到 0.35.4，
  本次修的是**锁文件记录**（npm 侧此前仍锁 0.35.3，dependabot 读的正是它）。
- **决议与收口（同日，用户拍板「以 npm 为准则」）**：本线自身依赖统一走 **npm**，
  `package-lock.json` 为**唯一锁文件**——`pnpm-lock.yaml` **已 `git rm` 删除**，并在根 `.gitignore`
  加条目挡回（防再次生成后误提交）。**成因回顾**：正是两套锁文件各自漂移，才造成「pnpm 侧早已是
  0.35.4、npm 侧仍锁 0.35.3」的分裂，而 dependabot 只读 npm 侧 ⇒ 高危告警长期挂着。
  **注意区分**：本 README/CHANGELOG 多处提到的「profile 目录 `pnpm install`」指的是 **DSH profile
  宿主侧** `file:` 插件依赖的安装方式（宿主生态既定），与本线自身依赖无关，不受此决议影响。
- **一致性校验**（删锁文件前做的最后核验）：`package-lock.json` 与 `package.json` 的
  dependencies / devDependencies / 包名版本**逐字段一致**，三个声明依赖（sharp / ws / @tauri-apps/cli）
  均有 lock 条目且带 `resolved` + `integrity`（`lockfileVersion` 3）⇒ `npm ci` 前置检查可通过。
- **待用户执行**：本地 `node_modules` 目前仍是 **pnpm 结构**（存在 `.pnpm/`）。依赖不进运行时、
  不影响壳，故非阻塞；但建议在普通终端执行 `Remove-Item -Recurse -Force node_modules; npm install`
  使其与 npm 锁文件对齐（受限沙箱内 npm 缓存写入被拒，无法代跑）。
- 触摸点：`package.json`、`package-lock.json`、`pnpm-lock.yaml`（**已删除**）、`README.md`（新增包管理准则段）、
  根 `.gitignore`、本文件。**无需重编壳**（依赖不进运行时）。

## 2026-09-12 · 桌宠 v3 M2 真实工作状态（**官方契约为主信号,DOM 降级兜底**）

按 [`pet-v3-roadmap.md`](pet-v3-roadmap.md) M2 执行,含 M0 探针(跑完即删)。**官方契约通道
实机探针全部实证**(临时探针插件 + pet-panel 调试段,验证后已删净):

- **M0 探针结论**(S2/S4):
  - `ctx.uiSession.pendingInteractions` 可达:形状 `ReadonlyMap<SessionId, PendingApproval>`,
    同步读 `getSnapshot()`、订阅 `subscribe()`;条目含 `toolName`/`reason`/`answer()`。
    **cordis ctx 属性访问受 inject 白名单保护**——'uiSession' 不声明在 inject 里直接抛
    `cannot get property "uiSession" without inject`(实证)。
  - `ctx.sessions.list.getSnapshot()` 形状 `{ids, byId(普通对象), current, phase,
    subagentsByParent, jobsBySession, currentAddress}`,**row 自带 `running`**;
    `sessions.get()` 仅对 materialize 过的会话返回 SessionFace(否则 null)→ running 必须从
    list row 读。
  - S4:`PendingApproval.answer('allowed-once')` 链路可达(钩子就绪;真实审批端到端
    留桌面壳验收)。
- **M2.1 六态模型**:Rust `PetState`(Idle/Thinking/Waiting/Error/Done/FleetBlocked,
  `pet_native.rs`)成为行选择唯一口径,替换 activity+waiting 松散组合。compose 六态合成:
  **官方契约(5s 心跳内) > DOM 扫描兜底(通道静默时) > fleet 叠加**(M1.2 次序保留:
  Waiting > FleetBlocked)。
- **M2.2 信号通道**:hash 新增 `pet=<六态>`/`pettool=<工具名>`/`petts=<心跳 ms>`
  (`main.rs` parse_fragment 结构体化 + percent_decode);心跳 1.5s,同 petts 去重,
  白名单外归一化回 idle(防篡改)。**hash 单写者仍是注入运行时**:pet-panel 只更新
  `window.__miasakiPetPanel`,`themes/src/02-core.js` syncHash 合并进 hash;
  `themes/src/05-sensors.js` 按心跳探活,**官方通道活着时完全关闭 act/wait DOM 扫描**
  (roadmap:不是双源并存),通道静默自动回落。
- **M2.3 会话口径**:只读 `list.current`;`projectionValues.subagent` 非空的会话不计入主态。
- **Done 庆祝**:`running` true→false 边沿 → 一次性 review 槽(DONE_REVIEW_MS 1.5s,不循环)
  + 「完成了」气泡(JS 侧 doneHold 10s 后归 idle 收尾)。
- **气泡精灵表 20→22 帧**(`gen-bubbles.ps1` +「出错了」+「完成了」;`BUBBLE_ERROR`=20/
  `BUBBLE_DONE`=21),六态→气泡映射进 compose 状态段。
- **交互一致性**:`pick_state_row` 签名改六态(单测 5 项);单击/双击唤起判定改
  `effective_waiting()`(DOM waiting_approval 或官方 Waiting 5s 内)。
- whale/inverse 三态立绘:Waiting/Error/Done/FleetBlocked → work;Thinking → intensity
  (idle 升 work);Idle → intensity(fleet_running 例外升 work)。

验证:`cargo check` 零警告;**MSVC `cargo test` 10/10**(新增 Done 让位槽用例);浏览器实机
探针(S2 事实全实证、心跳 state=idle 正确);探针代码已从 pet-panel 删净。
**待桌面壳实机验收**:发消息 → ≤1.5s thinking;完成 → done → idle;审批 → waiting+工具名;
hash `pet=` 字段落盘;`pet.log` 出现 `official state ->` 行。

## 2026-09-12 · 让位协议落地（M2 S6，appearance 线接管主题时本壳停注配色）

S2 已把主题拆为 `*.skin.css`（配色）/ `*.deco.css`（装饰）两层；本轮接入让位判定——
appearance 线（DSH web 外观插件）接管主题时，桌面壳**停注入配色并交还明暗所有权**，
装饰层与窗口能力恒保留。设计依据
[`../dsh-miasaki-appearance/design/2026-09-12-appearance-m2-design.md`](../../dsh-miasaki-appearance/design/2026-09-12-appearance-m2-design.md) §4。

- **判定**：`appearanceYield()` = `html[data-mia-appearance="on"]` 且 `data-mia-skin ≠ pure`
  （两属性由 appearance 的 boot script 写在 `<html>` 上）。默认不让位——appearance 未安装 /
  未启用 / 纯净皮肤时，本壳行为与之前**逐字节一致**（零回归）。
- **`themes/src/00-boot.js`**：`styleFor(t)` 按让位挑层——让位只注入 deco，否则 deco + skin。
- **`themes/src/02-core.js`**：
  - `syncDark()` 让位时 return（`FORCE_DARK` 锁定停用，明暗归官方 presenter；残留锁定由
    presenter 的全量 apply 修正）；
  - `setAttr()` 置 **`data-miasaki-theme-yield="skin"`** 双向保险标记——appearance 线据此判定
    「桌面壳在位却未让位」的唯一不可接受冲突（`override-conflict`）；未让位时移除标记；
  - 新增 `yieldObserver`（监听 `<html>` 的 `data-mia-appearance` / `-skin` / `-wallpaper`）：
    appearance 属性翻转即 `apply(current)` 重跑——**让位与恢复都无需刷新页面**（时序补偿：
    appearance 的 boot script 晚于本 init script 的首次判定，§4.1 设计约束 2）。
- **`themes/src/03-switcher.js`**：切换条**第二入口**——让位态点皮肤不再本地 `apply`，改为
  `GET /appearance/api/state` + `POST /appearance/api/config`（带 expectedRevision），成功后
  自行同步 `<html>` 门控属性（与 appearance client 半 save() 同源幂等）；桌宠人格随目标
  主题联动（`notifyPet(forTheme)` 增参数）。切回 pure 即解除让位，本壳自动恢复注入。
- **`themes/src/04-deco.js`**：`buildAurora()` 在 `data-mia-wallpaper="on"` 时把光晕层
  `opacity: 0`——壁纸与桌面光晕两层氛围不打架（appearance M2 §5.1）；壁纸关闭后经
  `updateAurora()` 重建恢复。
- **`themes/src/08-ready.js`**：`onReady()` 挂 `startYieldObserver()`。
- **`scripts/verify-themes.mjs`**：新增 **§4.5 让位往返 4 项**自动化（模拟 appearance 门控
  属性 → 断言 skin 停注入 + yield 标记 + `data-miasaki-theme` 保留 → 解除后 skin 回注 +
  标记移除）；setup 增「先经 appearance API 关总开关并二次导航」（本脚本验证 desktop 独立
  行为，需 appearance 处于 off 基线——裸 API 写入不唤醒其 client 半，必须让首帧重读）。
  首轮跑出的 12 项 FAIL 正是让位协议真实工作的证据（appearance 残留 enabled 配置下本壳
  正确让位，测试前提失效），非回归。

验证：`verify-themes` **22/22**（含让位往返）；`verify-all desktop` **8/8**。
**实机项**（桌面壳 + appearance 插件同页）：切换条双入口换肤、aurora × 壁纸叠加、
关总开关即时恢复接管——见 `dsh-miasaki-shared-docs/cross/smoke-test-matrix.md` §3.5/§4。

## 2026-09-12 · 桌宠 v3 M1 状态机修复（**纯代码,零素材,零依赖**）

按 [`pet-v3-roadmap.md`](pet-v3-roadmap.md) M1 执行,铲除四个确定性缺陷(D1/D3/D4/D5/D6),
对应 §3 M1 验收 + §8 回归用例 1-3/6:

- **D1 根治 · 单一动作槽**(M1.1):`hop_until`/`hop_hold_until`/`wave_until`/`ambient`/`wander`
  五个独立 `Option` 统一为 `ActionSlot { action, started, duration }`(`model.rs`)。
  旧 `hop_until` 只有写入没有复位路径——单击一次后 compose 的 hop 分支恒真,每帧重挂 hold,
  **永久 `jump`**,且 `wander`/`ambient` 触发门以 `hop_until.is_none()` 为前提、行选择链把
  waiting/fleet_alert 排在 hop 之后 → 「动作太少」「不反映工作状态」两症状同一根因。
  新 compose **每轮先「到期即清」再行选择**(Jump 到期自动转 `JumpHold` 落地定格,保留 v2 无硬切观感),
  「忘记清理」一类缺陷从结构上不再可能。
- **D3 修复 · 优先级重排**(M1.2):行选择收进纯函数 `pick_state_row`,新优先级
  **waiting(审批) > fleet_alert > busy(静默守候) > 手势/环境动作 > idle**——审批与告警姿态
  不再被单击手势遮蔽(刚点过桌宠也 ≤2s 切审批姿态)。busy 工作态站定:散步/ambient 触发门
  同步排除 busy(触发必能播,不挂空槽)。4 个单测钉死优先级表(`model.rs::tests`)。
- **D4 修复 · 双击挥手可达**(M1.3):窗口类补注册 `CS_DBLCLKS`(`ffi.rs` 新常量)——此前
  `WM_LBUTTONDBLCLK` 永不到达,`do_wave` 是死代码,双击只会「再跳一次」。
- **D5 修复 · 单击不抢焦点**(M1.3):单击改为「撸一下」(jump+气泡,不 `focus_main`);
  **等待审批或主窗口最小化/隐藏**时单击/双击仍立即唤起主窗口。单击与双击去抖区分:
  `WM_LBUTTONUP` 后 `SetTimer` 250ms(`IDT_SINGLE_CLICK`)判定是否第二击,双击序列的
  第二次 UP 被吞(防「跳一次+挥一次」);新按压序列(DOWN)取消挂起去抖,拖动不受影响。
- **D6 修复 · 圆点跟随**(M1.4):圆点位置在四处同步——拖动结束、散步结束(自然到期/撞墙)、
  显隐切换、位置重置(原有)——隐藏态恢复入口不再与桌宠位置脱节。
- 行为变更三点:① 单击不再唤起主窗口(除审批等待/主窗不可见);② busy 时散步与环境小动作停触发;
  ③ 双击 = 挥手一次(不再是跳两次)。另:`Wander`/`Ambient` 旧结构删除,`HOP_MS`/
  `SINGLE_CLICK_DEBOUNCE_MS`/`IDT_COMPOSE`/`IDT_SINGLE_CLICK` 常量化(`config.rs`),
  `ffi.rs` 补 `KillTimer` 声明。

验证:`cargo check --bin miasaki --tests` 零警告;**MSVC 环境 `cargo test` 9/9**
(新增 4 项:优先级抢占 ×2、动作行映射、槽到期;既有 5 项不回归)。
实机验收待用户:roadmap §3 M1 验收 ①-⑤(单击 1.5s 回基线 / 连点 20 次不卡 / 审批 ≤2s 抢占 /
双击挥手 / `pet.log` 无新增 `ULW failed`)。

## 2026-09-12 · 主题 CSS 拆分 skin/deco（M2 S2，**零行为变更**）

为 appearance 线 M2 的「desktop 注入层让位协议」做前置拆分（设计见
[`../dsh-miasaki-appearance/design/2026-09-12-appearance-m2-design.md`](../../dsh-miasaki-appearance/design/2026-09-12-appearance-m2-design.md)
§4）：非 pure 主题一分为二——

- **`themes/{zafkiel,kurkuriel}.skin.css`（配色层）**：73 个 `--dsw-static-*` 色阶 + 品牌 alias
  重定向 + 杂项/JSON 树/代码高亮令牌 + 6 个半透明 alias（面板半透明化）。让位协议落地后
  （appearance 线 S6）外观线接管主题时**本层停注入**。
- **`themes/{zafkiel,kurkuriel}.deco.css`（装饰层）**：`--ms-*`（切换条/标题栏/关闭弹窗自有
  配色）+ `::selection` / 光晕 / caret / 标题字族 / 水印。**恒注入**——桌面壳专属视觉与
  自有命名空间，与 DSH 主题无耦合。
- 原 `themes/{zafkiel,kurkuriel}.css` 删除（拆分前内容 = deco + skin 级联等价，
  无同选择器同属性冲突）；`pure.css` 语义不变（不覆盖任何 token，无 skin 层）。

配套同步：

- `scripts/build-init.mjs`：产物改为 `__MIASAKI_STYLES__[t] = { skin, deco }`；**令牌完备性
  校验只作用于 `*.skin.css`**（deco 不含色阶）。
- `scripts/diff-tokens.mjs`：只扫 `*.skin.css`（缺失 0 / 死覆盖 0，与拆分前一致）。
- `themes/src/00-boot.js` 新增 `styleFor(t)`（deco + skin 恒拼接，级联等价于拆分前；
  让位判定在 appearance S6 接入时改为按判定挑选层）；`02-core.js` / `08-ready.js` /
  legacy `runtime.js` 的全部 `STYLES[t]` 消费点改走 `styleFor`。
- `scripts/verify-themes.mjs` **无改动**：端到端断言的是注入后的运行时行为，结构变化透明。

验证：`build-init` 重建通过（73 KB，令牌校验过）；`verify-themes` 18/18
（首轮 22/24 的两个 FAIL 为测试环境残留——上轮 headless Edge 进程未死透 + 测试 profile
复用导致首载读到 zafkiel，清理 `.edge-test-profile` 与残留进程后全绿；非拆分引入）；
`verify-all desktop` **8/8**（含 cargo test 10 例：pulse stale 语义 + 立绘回落链）。

## 2026-09-12 · 桌宠 v3 专项规划设计（**仅设计，代码零改动**）

依据:用户反馈「桌宠立绘不准确、动作太少、不能反应工作状态、不能快捷审查提权」,并新增诉求
「边缘状态」(扒屏幕边缘露头 / 爬窗口边缘)。本轮只做调研与设计,产出
[`pet-v3-roadmap.md`](pet-v3-roadmap.md)。

### 一、关键结论:四项抱怨中三项的主因是代码缺陷,不是素材不足

**同一处缺陷同时造成「动作太少」与「不反映工作状态」两个症状。**

1. **`hop_until` 泄漏(确定性缺陷)**:`src-tauri/src/pet_native/window.rs:555` 由 `do_hop` 写入,
   全仓唯一复位点是构造处的 `:867`,运行期无任何清理路径。于是 `compose` 的行选择链
   `:253` 分支恒真,每轮重新挂上 `hop_hold_until`(`:258-262`)→ **单击一次后桌宠永久播 `jump`**。
2. **连带禁掉散步与环境编排**:`:109`(wander 门)与 `:129`(ambient 门)都以 `hop_until.is_none()`
   为前提 → 单击一次后 ambient / wander **永不再触发**。这是「动作太少」的直接主因。
3. **连带遮蔽状态姿态**:行选择链把 `waiting`(`:288`)与 `fleet_alert`(`:291`)排在 `hop`(`:253`)
   **之后** → 审批与告警姿态永远轮不到。这是「不能反应工作状态」的直接主因。
4. **双击挥手是死代码**:窗口类 `style: CS_HREDRAW | CS_VREDRAW`(`:892`)未注册 `CS_DBLCLKS`,
   `WM_LBUTTONDBLCLK` 处理器(`:702`)**永不可达**;双击的第二击只会再走一次 `WM_LBUTTONUP`
   (`:686`)。→ `TODO.md` P2「桌宠双击 = 唤起/聚焦主窗口(已实现,待用户验证)」应修正为「待修」。
5. 另两处交互缺陷:单击无条件 `focus_main()`(`:694`);隐藏后恢复用的圆点不跟随拖动
   (`:67`/`:698`/`:952`)。

### 二、状态信号源错位(非崩溃,但语义错误)

现役实现是整页 DOM 扫描(`themes/src/05-sensors.js:67-98`),不绑定任何会话。官方已提供权威契约,
本项目此前未使用:`SessionSnapshot.running` / `lastAgentError` / `queue` / `subagent`
(`@deepseek-ai/dsh-api-session-controller` 的 `client/contract/snapshot.d.ts:71-94`);
`ctx.uiSession.pendingInteractions` + `registerPendingInteraction`
(`@deepseek-ai/dsh-client-ui-session` 的 `client/index.d.ts:96,117`);`PendingApproval` 与
`ApprovalDecision = 'allowed-once' | 'rejected'`(`@deepseek-ai/dsh-client-ui-approval` 的
`client/contract/slots.d.ts`,该包 README 明确「transient decisions only」,持久策略归 Host);
审查跳转 `ctx.sidebarRight.openTab(kind)` / `toggleExpanded()`
(`@deepseek-ai/dsh-client-ui-sidebar-right` 的 `client/service.d.ts`)。

### 三、边缘 / 多屏 / DPI 现状

- 可复用基础:`pet_native/persist.rs:52-78`(`monitor_workspaces`)与 `:82-93`(`pos_visible`)。
- **主屏钳制**:`pet_native/ffi.rs:181-183` 的 `screen_size()` 取 `SM_CXSCREEN/CYSCREEN`,
  被 `window.rs:157-163` 用于 wander 边界 → **副屏不可达,会被拉回主屏**。
- **DPI**:`window.rs:855` 一次性声明 per-monitor-v2,全仓无 `WM_DPICHANGED` 处理 →
  混合 DPI 跨屏拖动会坐标/尺寸错。
- **M4.1 必测坑**:缩边(peek)状态下窗口中心点落在工作区外,现行 `pos_visible` 会判「不可见」
  → 重启后把桌宠拉回默认坐标(即「桌宠丢了」回归)。

### 四、一处「看着像 bug 但不是」的项(记录以免误改)

`window.rs:529` / `:785` 的 `BlendFn { blend_op: 1, … }`:按 Win32 规范 `BlendOp` 应为
`AC_SRC_OVER`(`0x00`,`wingdi.h:4821`),此处传 `1` 属**规范偏差**。但
`%LOCALAPPDATA%\miasaki\pet.log` 中 `ULW failed` 出现 **0 次**,首帧 `buf_nonzero=26419`、
`first compose done` 正常 → **本机实际渲染成功,本轮不动它**;未来若改必须加日志断言。

### 五、素材侧事实(与「立绘不准确」相关)

- `ui/pets/frames.json`:kurumi 9 行 57 帧已切全;**`runRight` / `runLeft` 已切但运行时未使用**
  (只用 `run`,`window.rs:273`)。
- **语义错配**:`r7` 行(名为 `run`)实为「坐姿用电脑」画面,却被当作「散步」播放。
- **inverse 不是滤镜**:三张独立原图经 `scripts/inverse-states.mjs:159-174` 生成;
  README 中「同狂三图集 + CSS 反转滤镜」表述与实现不符,且原图
  `ui/pets/inverse/raw/blue-idle.png` 与 `blue-deep.png` 的**金钟眼左右已互换**。

### 六、参考仓库评估(PC2005-cloud/dsh-pet)

固定提交 `814b0e4`(2026-09-11 10:44:24Z),经 GitHub API + README 核实(未拉源码)。架构为
DSH web 插件 + Electron 透明局部窗 + VP9-Alpha `.webm` 素材。**已有**:会话事件驱动的档位化
工作状态(思考/工作/整理/等待/成功/出错)+ 常驻气泡、权重化动画调度、多宠物实例、多屏 DPI 处理。
**未证明**:宠物内直接审批(仅有窗口失焦的系统 toast 通知)、检测并攀爬其他应用窗口边缘
(其边缘能力止于屏幕/工作区边界)。许可:代码 MIT,但**动画/提示词/源视频禁止商用,二创须署名**。
→ 只借鉴机制(档位化状态、权重调度、交叉淡入、多屏 DPI 经验、降级开关),**不引入其素材、不换架构**。

### 七、方案里程碑

M0 探针(S1–S4)→ **M1 状态机修复**(一次性动作统一为带到期时间的槽位;优先级改为
「审批 > 告警 > 工作 > 用户手势 > 散步 > 环境」;补 `CS_DBLCLKS` + 单击/双击去抖;圆点跟随)
→ M2 官方契约六态(idle/thinking/waiting/error/fleet-blocked/done,DOM 扫描降为兜底)
→ M3 审批闭环与审查跳转 → M4 边缘(先屏幕边缘,后本应用主窗口,第三方窗口降为可选)
→ M5 素材与立绘。**M1 是一切前置**:不修 `hop_until`,后续新增的动作与状态姿态都会被 `jump` 吃掉。

红线:桌宠**永不自动决策**审批,只允许 `allowed-once` / `rejected`,不写持久策略,不触碰 OS UAC;
零新依赖;33ms 主路径零新增分配;不新增 GDI 对象(考虑到 `TODO.md` P0 仍有未收敛的偶发挂起)。

## 2026-09-10(深夜,续三) · `cordis_inspect_query`(client) 永久挂起:根因查明 + 本体补丁(第五例)

依据:用户报告「`cordis_inspect_query` · client 这个工具好像总是卡住,看看什么原因」。

### 一、结论

不是「慢」,是**失败即永久挂起**:同一次会话里,查 client 平台不带 input 的目录查询**秒回**,
带 input 的精确查询**挂了 18.6 分钟**直到用户中断。三重原因叠加:

1. Host 侧 `CordisInspectRegistryService.resolveClientQuery` 只接受**成功**的页面应答——
   `if (!resolution.ok) return { accepted: false }` 把错误应答**静默丢弃**,既不 settle 也不清理
   pending;输出 schema 校验失败的 catch 分支同样丢弃。
2. 浏览器侧 `ClientCordisInspectRegistry.query()` 对一次广播**只回一次**,不重试,回执也无人检查——
   于是「客户端拒绝了这次查询」这个信息在链路上被彻底吞掉。
3. `cordis_inspect_query` 未声明 `timeoutMs`,而 `dsh-tool-call-timeout-policy` 对未声明者直接
   `return next()`——没有兜底 deadline。唯一结束路径只剩 `exec.signal` 被中断,也就是人来按 Esc。

触发条件已精确到可预测:客户端 Service 目录只有 8 个 key(`layout` `locale` `sessions` `slots`
`theme` `timer` `uiWorkspace` `workspaces`),查这 8 个以外的 key 会抛
`no catalogued Service named "X"` → 必挂。而 `conversation.*` 是 **Slot** 命名空间,与 Service key
形似,极易混淆——这就是「总是」踩到的原因。同一类错误在 **host 平台会立刻返回**,所以表象是
「host 好好的,client 总卡」。

### 二、实测(逐帧解压 127 个会话日志,13460 条工具结果)

`cordis_inspect_query` 共 163 次调用,其中 client 查询 96 次。key 存在则秒回
(`timer` 0s、`sessions` 1s、`Slots.listSubTree` 各种 root 0–4s),key 不存在则永久挂起:
`conversation` 挂 **1116 秒**、`sessionLogDownload` 挂 **13420 / 3325 / 572 / 407 秒**——
共 7 次真挂死,最长 **3 小时 43 分**,全部以 `Client inspect query … was cancelled` 收场。

> 取证方法备记:DSH 会话日志是 append-only 的**多帧 zstd**,Node 的解压 API 只返回第一帧;
> 需扫描帧魔数 `28 B5 2F FD` 逐帧解压。另:`tool/result` 事件的 callId 在
> `data.message.source.callId`,不在 `data.callId`。

### 三、修复:新增第五个本体补丁

| 补丁 | 目标包 | 改动 |
|---|---|---|
| [`patches/dsh-cordis-host-runner/`](../patches/dsh-cordis-host-runner/README.md) | 官方 host 侧 Cordis runner(`lib/index.js`) | 4 条锚点编辑:失败应答记入 `pending.lastFailure`(仍不 settle,保住多标签页抢答语义)+ 每次查询挂 15s 兜底定时器,到期结算为**带真实拒绝原因**的 `timeout` 错误 + `finally` 清理定时器 |

**不采用「第一个失败就 settle」**:多标签页会同时收到广播,某页没有该 provider 不代表别页也没有,
先到先得只对**成功**应答成立。失败仍不抢答、只记录,由超时兜底收场——「永久挂起」退化为
「15 秒后带准确原因的报错」,多页面语义原样保留。

**本补丁与其他四个的差别**:它改的是 **host 侧 Node 包**(其余四个是浏览器 bundle),
因此**生效必须重启 DSH host 进程**,刷新页面不够。

### 四、自证与验收

`verify` 四项全绿(比 CSS 类补丁多两道,因为注入的是代码):baseline 重建后 SHA 比对 +
重建产物 `node --check` + **拒绝应答行为断言**(把重建产物里真实的 `resolveClientQuery` 抠出来用
最小假 registry 跑,并对 baseline 原版跑反例以证明断言有区分力)+ **超时兜底行为断言**
(注入假 `setTimeout` 手动触发,不真等 15 秒)。已接入 `verify-all.mjs desktop`
(desktop 由 7 项增至 **8 项**,全 PASS)。安装目录已 apply:`58EF79A0…` → `8B81500A…`,
留有 `index.js.dsh-bak` 备份可回退。

用户需执行:**重启 DSH host 进程**(Node 已加载模块不会热更新;重启前查询仍会挂起)→ 复现原用例
(`client/Service/listService` + 不存在的 key,如 `conversation`),预期 **15 秒内**返回
`Error: … timed out after 15000ms … (the client refused it: no catalogued Service named "conversation")`。

### 五、触摸点

`patches/dsh-cordis-host-runner/`(新增 patch.mjs / rebuild-baseline.mjs / README.md /
baseline/index.original.js)、`scripts/verify-all.mjs`(desktop +1 项)、`README.md`
(补丁表「四处」→「五处」+ host/client 生效方式差异说明)、本文件。

## 2026-09-10(深夜,续二) · 轨迹页「首 token 时间不可用」:根因查明 + 两个本体补丁(轨迹/聊天)

依据:用户贴出轨迹页计时面板截图,三行值全是「首 token 时间不可用」,问「轨迹里计时不可用
是怎么回事」。

### 一、结论(先排除环境因素)

三行不是三个故障 —— `ttft()` / `generationTime()` / `throughput()` 共用同一个前置条件
`firstTokenTime`,三行同句只可能是这一个字段为 null(反证:`stepStartTime` 或用量若缺,
它们会先报各自那句)。根因在官方客户端:`firstTokenTime` **只在实时流式 chunk**
(`assistant/live-chunk`)折叠时写入,而该事件是浏览器端 session controller 合成的 transient
事件、**从不落盘**;窗口重建(刷新 / 重开会话 / 切走再切回)后,已结束的步骤只剩 durable
事件,而 `settleMessage()` 不恢复这个字段 → 永久 null。

### 二、实测(数据一直都在)

逐帧解压本会话日志:155 条事件里 `assistant/live-chunk` = **0 条**;23 条 `assistant/message`
每条都带紧凑流 `data.stream`,用官方 `assistantStreamFirstTokenTime` 逐步算得出首 token 时间
(1/1 = 6.70s,其余 0.69–1.49s,均值约 1.1s)。官方 host 侧统计投影 `dsh-session-stats` 走的
正是这条路 —— 所以「统计」对话框里的平均 TTFT 一直正常,只有轨迹/气泡面板没做恢复。

### 三、修复:新增两个本体补丁(本体例外第三、四例)

| 补丁 | 目标包 | 改动 |
|---|---|---|
| [`patches/dsh-client-ui-trajectory/`](../patches/dsh-client-ui-trajectory/README.md) | 官方轨迹页 | 注入 `dshPatchedFirstTokenTime` + timing 回退 → 三行计时恢复 |
| [`patches/dsh-client-ui-chat/`](../patches/dsh-client-ui-chat/README.md) | 官方聊天区 | 同一注入与回退 → 消息气泡 TTFT 与窗口口径兜底统计恢复 |

各 2 条锚点编辑;实时值优先(流式过程行为不变);紧凑流里确实没有 token 时仍返回 null ——
**不编造数字**。

### 四、自证与验收

`verify` 三层(比既有两个补丁多两道,因为注入的是代码而非 CSS):baseline 重建后 SHA 比对 +
**从重建产物里抠出注入函数跑 8 条 fixture 行为断言** + 重建产物 `node --check`。已接入
`verify-all.mjs desktop`(desktop 由 4 项增至 6 项)。安装目录已 apply:轨迹
`73A878B4…` → `C3485ADF…`、chat `4F9CFFF8…` → `BE4C68D5…`,各自留有 `.dsh-bak` 备份可回退。

用户需执行:刷新 DSH Web 页面 → 打开任一**已结束**步骤的计时面板(首 token 延迟 / 生成 /
吞吐量应为数字)→ 悬停消息耗时面板(应出现「首 token 用时(TTFT)」,与轨迹页同一步一致)。

### 五、触摸点

`patches/dsh-client-ui-trajectory/`(新增 patch.mjs / rebuild-baseline.mjs / README.md /
baseline/client.original.js)、`patches/dsh-client-ui-chat/`(同 4 文件)、`scripts/verify-all.mjs`
(desktop +2 项)、`README.md`(补丁表「两处」→「四处」+ 基线与流程说明)、
`design/trajectory-ttft-restore.md`(新增:归因链、方案对比、自证设计)、本文件。

## 2026-09-10(深夜,续) · 展开右栏时让位安全区白空 144px

依据:用户指出「左边的外部按钮和三点扩展按钮位置离展开的右侧边栏太远」。像素实测:展开态
会话头最右控件 `⋯` 的右边界 x=**89**、右栏分栏线 x=**233** —— 中间**空 144px**,正是
2026-09-10(晚) 那条让位规则 `padding-right:var(--ms-titlebar-reserve)`(128px) 加上官方
header 自带 `padding-right:28px` 的残留。

### 一、根因(让位无条件生效,而展开态并不需要)

让位是给**桌面壳窗控**留安全区:收起态中栏延伸到窗口右缘,窗控(占距右缘 [8,116]px)会压住
会话头右端的展开按钮。但**推挤展开时**中栏右边界已退到分栏线内、窗控压的是**右栏**头部,
会话头不该再留那 128px。

判据是关键:**官方右栏 panel 用 `transform:translate(100%)` 移出屏幕、并未卸载** —— 所以
不能用"元素是否存在"判断开合;`data-sidebar-right-open`(与 `data-sidebar-right-panel="push"`
挂在**同一元素**、条件挂载)才是可靠信号。

### 二、修复(第一次尝试失效,第二次才对)

❌ **门控方案(失效)** —— 给让位规则加
`:not(:has([data-sidebar-right-panel="push"][data-sidebar-right-open]))` 门控,指望
"展开态不覆盖 → 官方 28px 自然生效"。**实测无效**:用户回报「还是这样」,像素复测空隙仍是
**144px**(`⋯` 右边界 105、分栏线 249)。原因:注入脚本是 `include_str!` **编译期内嵌**,
**已经发布出去的壳二进制里那份无条件 128px 规则仍在页面上生效**;门控版在展开态"不匹配",
等于**没人去覆盖它**。

✅ **覆写方案(有效)** —— 主动写一条**特异性更高**的规则撤回让位:

    #root:has([data-sidebar-right-panel="push"][data-sidebar-right-open])
      header:has([data-conversation-header-corner]){padding-right:28px}

`#root:has([a][b]) header:has([c])` = (1,3,1) > 原规则 (1,1,1)。28px 即官方 header 的
padding-right(`.wSkVaW_header{padding:10px 28px 0 20px}`),官方若改需同步。canvas 线在
页面级注入里放了**逐字同一条**(热更,刷新即生效),测试用同一条正则同时断言两处。

> **教训**:撤销一条已经"发布"出去的 CSS 规则,**不能靠改原规则** —— 宿主的注入产物可能是
> 编译期内嵌的,运行中那份不会跟着源文件变。要么覆写(特异性取胜),要么请用户重建宿主。
> 这条同样写进了 canvas 线的 CHANGELOG。

### 三、已知限制

浮窗模式(`data-sidebar-right-float-host`)下 panel 仍带 `push`+`open`,会被判为"已展开"而
撤销让位 —— 浮窗不占布局、中栏满宽,严格说仍应让位。浮窗是低频用法,留待需要时补
float-host 判据。

### 四、触摸点

`themes/src/03-switcher.js`(本线)、`src-tauri/injected/theme-init.js`(重建产物)、
canvas 线 `client.js` + `test/header-adaptive.test.js`、本文件。

## 2026-09-10(深夜) · 会话头控件与窗控不在同一水平线(4px 偏差)

依据:用户两张截图 +「展开右侧边栏是对齐的,收起时不在同一水平线」。对两张 PNG 逐控件做
像素切分(连通列分组 + y 范围)量出垂直中心:

| 状态 | 会话头侧控件 | 窗控组 |
|---|---|---|
| 收起(图一) | open-in-app 胶囊 cy=**21.5** / 日志菜单 **22.0** / 右栏展开钮 **22.0** | 徽章 **17.5** / 最小化 **18.0** / 最大化 **18.0** / 关闭 **18.0** |
| 展开(图二) | 全屏 **20.0** / 收起 **20.0** | 徽章 **19.5** / 三键 **20.0** |

即**展开态全部落在 19.5~20.0(齐),收起态分成 22 与 18 两组,相差 4px** —— 用户描述得到量化证实。

### 一、根因(两段:3px + 1px)

1. **3px 来自 titleRow 被撑高**:canvas 线的「对话/会话布」切换器 = `padding:3px×2 +
   border:1px×2 + 按钮 28px` = **36px**,而官方 `titleRow` 的 `min-height` 只有 30px ——
   被撑到 36px 后,行内**所有**控件(含官方的 open-in-app、日志菜单、右栏展开按钮)居中下移
   (36−28)/2 = 4px;窗控是 `position:fixed`,不跟着动,于是分成两组。这一截由 canvas 线
   收敛(总高 36 → 30px),本项目内不重复实现。
2. **1px 是官方两处的固有差**:会话头 `padding-top:10px + min-height:30px`、28px 控件居中
   ⇒ 中心 **25px**;而 dockkit strip(10px + 28px)与窗控组(`top:11px` + 26px)都是 **24px**。
   展开态因为会话头侧没有可比控件(该行只有右栏自己的 chrome)而看不出来。

### 二、修复(本线一处)

`themes/src/03-switcher.js` 常驻 CSS 增一条,把会话头三个容器整体上移 1px:

    #root [class*="_headerActions"],#root [class*="_headerUtilities"],
    #root [class*="_headerCorner"]{position:relative;top:-1px;}

选择器用 `[class*="_xxx"]` 子串锚点(hash 前缀随版本变,后缀稳定),与本线已有的
`[class*="sessionLogButton"]` 同一套稳健做法。**只位移不改布局**:`top:-1px` 不参与 flex
计算,控件仍在 header 的 padding 内,不会被裁。

### 三、验收

- canvas 侧:`node --check client.js` 通过,全量单测 **84 项全绿**(含新增的高度契约 1 项);
- 本线:`build-init.mjs` 重建注入产物(68 KB,令牌校验通过);
- `verify-all.mjs canvas desktop` **10/10 + 5/5**;
- **用户待执行**:重启 `dsh web`(canvas 侧的 client bundle)+ 重启桌面壳(主题注入生效)。
- **复验点**:收起态下 `⋯`、右栏展开钮与窗控三键落在同一水平线(预期全部 cy≈24)。

### 四、触摸点

`themes/src/03-switcher.js`、`src-tauri/injected/theme-init.js`(重建产物)、本文件。

### 五、生效链路(本次踩到的坑,后续改动同理)

> 附:那条 1px 基线补偿**已经生效** —— 走的是 canvas 的页面级注入(热更通道),用户刷新页面后
> 实测左 `[📁⌄]` cy=21.5 / `⋯` 22.0、右 `⊙` 21.5 / `[ ]`·`□|` 22.0 / 窗控 22.0,全部落在
> 21.5~22.0。本文件里的同源规则等下次重建壳时自然一致。

`src-tauri/src/main.rs` 用 `include_str!("../injected/theme-init.js")` 把注入脚本**编译期内嵌**
进 EXE —— 所以改 `themes/src/*` 并跑过 `build-init.mjs` 之后,**还必须重新构建壳再启动**,
否则新规则只躺在源文件里。本次实测证据:壳(pid 26840,`dist/Miasaki.exe`)启动于 21:01、
注入产物重建于 21:41、release 二进制却是 19:17 构建的 —— 用户随后量到的仍是未补偿的 1px,
即"规则没进二进制"的直接证据。

> 这条链路对 1px 级别的调整代价过高,而"会话头控件与右栏 dockkit chrome 差 1px"在**纯浏览器**
> 下同样存在(右侧没有窗控做参照也一样差)。因此 canvas 线已在**页面级注入**里加了同源规则
> (支持 client-hmr,刷新即生效)。**两处值必须一致** —— canvas 的
> `test/header-adaptive.test.js` 会同时断言本文件里的 `top:-1px` 仍在,防止只改一处。
> 本文件里的那条**保留**:它是"桌面壳让位"系列的正式归属,不依赖 canvas 插件是否加载。

## 2026-09-10(晚,续) · 会话头窄宽度溢出保护:第二个本体补丁

依据:用户报告「展开右侧边栏会挤压」+ 截图 —— 会话头里 canvas 的「对话/会话布」切换器被
右侧图标按钮压住、会话标题消失。归因与方案见 canvas 线
`design/2026-09-10-conversation-header-crowding-fix.md`。

### 一、根因(官方会话头缺溢出保护)

官方把会话头一行分成:titleCluster(`flex:1; min-width:0`,可被一路压到 0)、
headerUtilities / headerCorner(均 `flex:none`,不收缩),而 titleCluster 内部的
`headerActions` 同样是 `flex:none`。中栏被右栏推窄到「固定项之和」以下时,titleCluster
被压到 0,其内部 flex:none 的 actions 无处安放 → **溢出**,并与同样从 x≈0 起画的
utilities 重叠(DOM 靠后者在上层);标题被 `crumbs` 的 `overflow:hidden` 先裁没,是同一
机制的自证。固定项合计 ≈411px(内边距 48 + 创造模式 95 + 后台任务 32 + canvas 切换器 116
+ gap 16 + utilities 84 + corner 20)⇒ 中栏窄于 ≈410px 必然重叠。现场佐证:用户拉宽
窗口后重叠消失、标题回归。

### 二、修复:新增 `patches/dsh-client-ui-conversation/`(本体例外第二例)

一条 CSS 片段替换(锚点唯一,不唯一即报错,宁可失败不瞎改):

    -.wSkVaW_headerActions{flex:none;align-items:center;gap:8px;display:flex}
    +.wSkVaW_headerActions{flex:0 1 auto;min-width:0;align-items:center;gap:8px;display:flex;overflow-x:auto;overflow-y:hidden;scrollbar-width:none}
    +.wSkVaW_headerActions::-webkit-scrollbar{display:none}

溢出从「压叠」退化为「可横向滚动」,控件始终可达。补丁规则 + baseline(官方原版 647,101 B,
SHA `81314DFD…`)+ CLI(verify/status/apply/revert)+ `rebuild-baseline.mjs` 一并入库。

> 与 settings-models 补丁的差别:**不存 patched 全文**(目标 632KB,再存一份不划算),
> 产物以 `PATCHED_SHA256`(`D9A841DE…`)记录,verify 用「重建后 SHA 是否等于该常量」自证
> —— SHA 相等即逐字节相等,锚点失配时仍会响亮报错。
>
> 代价:DSH 升级覆盖该包后需 `rebuild-baseline.mjs` 重建基线并重打(流程见补丁 README)。

### 三、配套(canvas 线,同日)

canvas 的 `ViewSwitch` 增加运行时自适应:`ResizeObserver` 观察 `closest('header')`
(不能观察自身 —— 自身是 `flex:none`,被挤压时宽度不变,观察自身检测不到溢出),留给标题的
余量不足时收成图标形态(≈116 → ≈64px),进入 120 / 退出 200 的滞回避免抖动,图标形态下
`aria-label` / `title` 保留可访问名;新增 `test/header-adaptive.test.js` 4 项。
**canvas 侧保住可用性,本补丁保证任何插件 / 任何窄窗口都不再压叠**,两者独立、任一单独生效
都有明显改善。

### 四、验收

- `node patch.mjs verify` PASS(1 条编辑,产物 SHA 与记录一致);
- `node patch.mjs apply` 成功(647,226 B,安装目录已 `patched`,备份 `client.js.dsh-bak` 已建);
- `verify-all.mjs desktop` **5/5 通过**(新增该项离线自证);canvas 全量单测 83/83。
- **用户待执行**:刷新页面即生效(host 启动早于本次写入,`client-hmr` 会热推 rebuilt 帧);
  canvas 侧的自适应需重启 `dsh web`(client bundle 在启动时载入内存)。

### 五、触摸点

`patches/dsh-client-ui-conversation/{patch.mjs,rebuild-baseline.mjs,README.md,baseline/client.original.js}`(新)、
`README.md`(补丁章节由「唯一一处」改「两处」+ 对照表)、
`patches/dsh-client-ui-settings-models/README.md`(「唯一例外」表述改为并列)、
`scripts/verify-all.mjs`(desktop 增第 5 项)、本文件。

## 2026-09-10(晚) · 窗控 × 官方右栏:右上角安全区让位(V4 让位规则重写)

依据:用户升级到 DSH 0.1.5-rc.1 后的两张截图 —— 折叠态下官方「打开右侧边栏」按钮被窗控
徽章压住,展开态下官方面板的「全屏/收起」两键与窗控的最小化/最大化/关闭几乎完全重合,
即「窗控与新右侧边栏的关闭与展开都不适配」。

### 一、根因(两处让位全部失效,且是两条独立的失效路径)

DSH 0.1.5 的官方右栏(`ui-sidebar-right`)把两个控件放在了桌面壳窗控的必经之路上。窗控裸键
组实测宽 = 徽章(16+4×2) + 三键(26×3) + gap(2×3) = **108px**,加 `right:8px` 后恒占
**距窗口右缘 [8,116]px** 这一带;而 v4 时代留下的让位规则
`#root header:has([role="tablist"]){padding-right:118px}` 同时踩了两个坑:

| # | 位置 | 官方几何 | 与窗控的实际交叠 |
|---|---|---|---|
| ① | 折叠态:`conversation.session.header.corner` 的 ExpandButton(`data-sidebar-right-expand`) | 官方给 corner 挂 `margin-right:-16px`,118px 让位实际只让出 **102px** | **14px 硬叠压**;更糟的是 `[role="tablist"]` 那一行官方只在 view tab 数 >1 时渲染(`tabs.length>1`),单 tab 会话下**整条规则静默失效**,corner 回到距右缘 12px → 叠压 32px |
| ② | 展开态:dockkit strip 末端的 PanelChrome(`data-dockkit-strip-chrome`:全屏 + 收起) | 该 strip 官方只有 `padding-right:6px`,两个 28px 按钮占距右缘 **[6,70]px** | 与窗控 close[8,34] / max[36,62] **几乎完全重合** —— 旧规则压根不覆盖这一处 |

叠加顺序上窗控 `z-index:100000` 远高于官方 UI,因此表现是「官方按钮被盖住、双方都难点」。

### 二、修复(`themes/src/03-switcher.js` 常驻 CSS)

1. **让位锚点换成恒存属性**(不再依赖 `role=tablist`):
   - `#root header:has([data-conversation-header-corner]){padding-right:var(--ms-titlebar-reserve)}`
     —— corner 容器在任意活跃会话下都恒在 DOM(`:empty` 时仅 `display:none`),选择器不再随 tab 数抖动;
   - `#root [data-conversation-header-corner]{margin-right:0}` —— 抵消官方的 -16px 负边距,否则
     按钮会反向探入安全区 16px;
   - `#root [data-sidebar-right-panel] [data-dockkit-strip-chrome]{margin-right:calc(var(--ms-titlebar-reserve) - 6px)}`
     —— 直接作用在 chrome 容器上。dockkit 只在 `chromePaneId`(分栏时的**最右一格**)渲染该容器
     (`data-dockkit-strip-chrome` 为恒存属性),因此分栏左格天然不受影响;`-6px` 是补掉 strip 自带的
     `padding-right`,使 ② 与 ① 落在同一条安全线上。浮窗(`[data-sidebar-right-float-host]`)不在
     `[data-sidebar-right-panel]` 内,不受此规则影响。
2. **安全区变量化**:`:root{--ms-titlebar-reserve:128px}`(= 窗控组 116px + 12px 呼吸位)。
   变量名与 sidebar 线 `design/2026-09-09-sidebar-launcher-design.md` §5 的规划一致 —— 该线若将来
   用 `measureChromeReserve()` 量测 `.tb-group` 宽度写 `documentElement.style`,inline 变量会**自动
   覆盖**这里的默认值,两侧无需再改选择器。
3. **垂直对齐(优化项)**:`.tb-group` 的 `top:5px` → `top:11px`。官方视图控件的垂直中心落在
   24~25px(会话头 titleRow = header `padding-top:10px` + 30px 行高内居中;dockkit strip =
   `padding-top:10px` + 28px 高),旧值让窗控中心停在 18px,比官方低 6~7px;改后中心 24px 与之齐平。

选择器一律带 `#root` 提权:官方 CSS Module 是运行时插到 head 末尾的,注入时机晚于我们,
同特异性会被反超。

### 三、验证(`npm run verify`,无头 Edge + 真实 DSH 页面,视口 1280)

`scripts/verify-themes.mjs` 新增第 6 节「右上角安全区」,在真实页面上量矩形(该脚本会把完整
注入层 `Page.addScriptToEvaluateOnNewDocument`,因此页面上同时存在窗控按钮组与官方右栏):

| 断言 | 实测 |
|---|---|
| 安全区变量覆盖窗控组 | `--ms-titlebar-reserve=128px`,窗控组宽 108px |
| 折叠态:窗控组 × 「打开右侧边栏」 | overlap **0px²** —— 窗控[1140..1248] / 官方[1100..1128],间隔 12px |
| 展开态:窗控组 × 面板 chrome | overlap **0px²** —— chrome[1064..1128] |
| 展开态:窗控组 × 「收起」/「全屏」 | 各 **0px²**,收起键[1100..1128] / 全屏键[1064..1092] |
| 与官方控件同一水平线 | 中心差 **Δ=0px** |

同轮 22/24 项通过;两项 FAIL(`pure: html[data-miasaki-theme]` 得到 `zafkiel`、`pure: 无水印`)
是 `.edge-test-profile` 里 localStorage 的**上次运行残留**(第 4/5 节持久化断言本轮 PASS),
与本轮改动无关 —— 需要干净基线时删掉该 profile 目录重跑即可(需重新登录 DSH)。

### 四、变更文件

| 文件 | 改动 |
|---|---|
| `themes/src/03-switcher.js` | 让位规则重写 + `--ms-titlebar-reserve` + `.tb-group` top 11px |
| `scripts/verify-themes.mjs` | 新增第 6 节安全区断言;`--window-size=1280,860`(让视口贴近桌面壳) |
| `src-tauri/injected/theme-init.js` | `npm run gen-init` 重新生成(构建产物,不入库) |

**待用户执行**:`cd dsh-miasaki-desktop && npm run gen-init && npm run tauri dev`(或重打 release)
后重启桌面壳;人工目检项:三主题下右上角无叠压、窗控与官方展开/收起键同高。

## 2026-09-10(深夜) · token-monitor v0.5.1:span 快照重复回写修复 + 分布显示优化

依据:v0.5.0 重启后用户实测截图(主问题已解决 —— 会话列全是可读中文标题),
反馈「优化显示」;同时本轮排查发现账本长期膨胀。

### 一、span 快照重复回写(账本 19% 是纯冗余)

**根因**:`loadLedger()` 载入 `type:'span'` 行时经 `touchSpan` 把这些键**重新标脏**,
而 `process.on('exit')` 的 `flushLedger(true)` 是**强制写**(刻意绕过节流判断),
于是每次 host 正常退出都把全部存量快照重写一遍。

**对照实测**(真实退出路径 `process.exit` → exit 钩子;合成账本含 45 个 span 存量):

| 版本 | 退出前 | 退出后 | 增量 |
|---|---|---|---|
| 未修复 | 46 行 | 92 行 | **+46**(45 行存量重复 + 1 行真实推进) |
| 已修复 | 46 行 | 47 行 | **+1**(仅本次真实推进的那个会话) |

**影响面(本机真实账本)**:4884 行中 span 行 998、去重后仅 51 个唯一
`(date|sessionId)` —— **947 行为纯冗余(19%)**,单键最多重复 82 次(≈ 重启 82 回)。
幂等快照不改统计结果(载入即 min/max 合并),但文件不可逆地膨胀。

**修复**:`touchSpan(date, sessionId, ts, dirty)` 增 `dirty` 形参,载入路径传 `false`
(存量已在磁盘上,不再标脏);本次真实推进的会话**照常**在退出时落盘(实测 +1 行,功能未削弱)。

**存量清理**:新增 `plugins/dsh-token-monitor/scripts/dedupe-usage-ledger.mjs`
(默认预演,`--apply` 才写,`--file` 可指定),按 `(date, sessionId)` **无损合并**为一行
(取 min first / max last,与载入语义完全一致),写盘前做**语义等价校验**
(用量聚合 + span 合并摘要比对),不一致直接拒绝写入;执行前自动备份 `.bak-<时间戳>`。
实测:4884 → 3937 行、1.13 MB → 983 KB(**省 148 KB**),语义校验一致。

### 二、分布显示优化(用户截图反馈)

| 截图里的问题 | 改法 | 依据 |
|---|---|---|
| 条带渲染成"一整条灰带 + 右侧一个深块" | 改**底部对齐的迷你柱**:空日只留 3px 基线、有量给 5–18px 高柱(高度 + 透明度双编码) | 实测按会话维度填充率仅 4%,等高画法必然满屏灰且看不出趋势 |
| `近 7 日` 挂在「使用分布」区头部 | **口径错位** —— 它只作用于模型环形图,会话分布固定近 30 日;移到模型卡标题旁 | `models` 由 `trend.slice(-range)` 得出,列表则固定 30 日 |
| `298 轮消息` 占宽 | 压成 `298 轮`;占比列 120 → 96px、数值列 78 → 84px,宽度让给条带 | — |
| 10 行两行式文本连排容易串行 | 行间加极细分隔线(`.tokmn-sess-row + .tokmn-sess-row`) | 对齐参考图的行间细线 |
| 默认 Top 10 却要滚动才看全 | 列表限高 376 → **420px**,默认档恰好一屏放满 | 行高约 42px × 10 |

**形态实测**(真实账本 + ASCII 化,`·` = 空日基线):

```
会话维度   97768382   7%  ························▆█····
目录维度   552890592  20%  ························▅▄▃▄▃█   ← 同项目多会话叠加后成形
```

### 三、二轮回修(交付后第二轮用户截图)

用户刷新后再截图,暴露四处**布局溢出** —— 其中第一处是本轮改动**引入的回归**,
另三处是既有问题(超长模型名 + 缺收缩约束):

| 现象 | 根因 | 修法 |
|---|---|---|
| 模型列表的百分比跑到卡片外、叠到右列卡片上 | 上一轮把 `.tokmn-dist` 左列收窄成 `minmax(300px, 380px)`;`.tokmn-donut` 的 `1fr` 与 `.tokmn-dist` 两列都受 grid 项默认 `min-width: auto` 约束 → 列被撑到 min-content,`.tokmn-pct` 的 `margin-left: auto` 被推出卡片 | 三处 `minmax(0, …)`(`.tokmn-dist` 两列 + `.tokmn-donut` 列表列)+ `.tokmn-pct { flex: none }`;左列改比例 `minmax(0,1fr) minmax(0,1.15fr)`,不再定宽挤压 |
| 趋势图悬浮提示被面板右边界裁掉、数字看不见 | `.tokmn-tip { white-space: nowrap }` 遇超长模型名(`deepseek-v4.1-flash-expires-on-0910`)把提示框撑宽,而定位仍按硬编码 `chartWpx - 190` 留位 | 提示框 `max-width: 340px; overflow: hidden`;模型名走 `.tokmn-tip-name`(flex + ellipsis)、数值 `.tokmn-tip-val { flex: none }`;定位改按实际上限留位(`- 366`);热力图 tooltip 的硬编码 `cr.width - 170` 同步改 `- 366` |
| 悬浮提示列出 8 个模型、其中 7 个当日为 0 | `hoverRows` 对 `visibleModels` 只做 map + sort,未过滤 | 加 `.filter((r) => r.v > 0)` —— hover 明细回答的是"这天用了什么" |
| 卡头 meta「近 30 日 · 共 3 个工作目录」被卡片边界裁掉 | 标题区 div 是 flex item 却缺 `min-width: 0`,不可收缩 | 新增 `.tokmn-sess-head-l`(flex + `min-width: 0`):标题 `flex: none`、meta `flex: 0 1 auto` + ellipsis |

**验证边界(如实记录)**:JS 侧(过滤逻辑、类名、定位数值)已静态复核 + 语法检查通过;
**CSS 布局效果无法在本机自动验证**(浏览器工具屏蔽本地地址),需刷新页面目检 ——
四处都属"约束缺失"类问题,修法是 CSS 布局的确定性规则(`minmax(0,…)` 允许收缩、
`flex: none` 防压缩),但视觉效果以实际渲染为准。

**同批(用户点名)**:「模型用量」的悬浮信息补全。`models` 此前只有 `label`(显示名,同名
跨供应商时带 provider 前缀)与 `provider`,列表 hover 给的是 `title: m.provider` —— 悬浮
只看到供应商名,而窄列**必然**把模型名截断(`deepseek-v4.1-flash-exp…`),等于没给。补
`model: nm` 字段后,三处 hover 统一改为给出完整模型名:

| 位置 | 改动 |
|---|---|
| 模型列表名称 | `title: m.model + " · " + m.provider`(原为只给 `m.provider`) |
| 趋势图图例 chip | 同上 + `" · 点击显示/隐藏"` |
| 环形图扇区 | **新增** SVG 原生 `<title>`:`模型名 · 用量 · 占比` —— 扇区此前 hover 不出任何信息(只有颜色,无图例对应关系) |

### 四、用户需执行

`lib/client.js`、`lib/index.js`、`package.json` 覆盖为仓库最新 → **刷新页面**
(client 半按请求读盘);界面未变再重启 host。本次未改协议,`usage-log.jsonl`
与 `config.json` 格式不变(清理只删重复行,未动任何用量行)。

## 2026-09-10(深夜·续) · hash 同步通道节流:33ms → 基准 150ms + 自适应退避

依据:本轮对 09-01 → 09-04 改动的审查。**未在该区间找到直接致命改动**,但发现一条**长期存在**
的结构性风险链路,本次予以削弱。

### 一、审查结论(09-01 → 09-04 逐项核查)

| 改动 | 结论 |
|---|---|
| `pet_native.rs` 1433 行 → 拆 6 模块 | 纯重构;`Arc<Mutex<PetShared>>` 语义与锁范围未变 |
| 注入层 `themes/runtime.js` → 拆 9 文件 | 纯重构;**定时器周期完全一致**(旧版亦为 `PET_TIER_MS = 1500`,1s 自愈巡检同样存在) |
| `main.rs` +57 行 Fleet 脉冲看门狗 | **从未启动** —— `MIASAKI_FLEET_PULSE` 未设,函数首行即 `return`;pet.log 无任何 `[pulse]` 行 |
| GDI 兜底(ULW 失败计数 / 表面重建) | **从未触发** —— pet.log 中 `ULW failed` 计数为 0 |

→ 区间内无「冒烟的枪」;**嫌疑未能在该区间收口**。

### 二、发现的结构性风险(非 9/4 引入)

`start_hash_watchdog` 每 **33ms** 调用一次 `wv.url()`。在 Tauri 2.11.5 中该路径为:
tokio 线程 → `run_on_main_thread` → **无超时阻塞等待**(`rx.recv()`)→ 主线程执行 WebView2
`ICoreWebView2::get_Source()` **同步 COM 调用**。而注入层每 **1.5s** 才 `replaceState` 一次
—— **45 倍冗余轮询**。一旦渲染侧无响应,这条 30 次/秒的同步链路会把「局部卡顿」放大为
「整个 UI 冻结」(黑屏 + 托盘无响应 + 关闭失效,与四次挂起现象吻合)。

**推理修正**:pet.log 停写**不等同于** tokio 线程卡住 —— 更可能是渲染进程先停摆,注入层
`setInterval` 不再执行、hash 不再变化,于是 watchdog 每轮走 `continue`(该分支不写日志)。
即:**渲染侧压力是因,33ms 同步轮询是放大器。**

### 三、改动(`src-tauri/src/main.rs`,一处函数 + 一处拖窗分支)

- 新增常量:`HASH_POLL_MS = 150` / `HASH_POLL_FAST_MS = 33` / `HASH_SLOW_MS = 250` /
  `HASH_BACKOFF_MS = 1000` / `HASH_BACKOFF_HOLD_MS = 3000` / `HASH_DRAG_HOLD_MS = 400`。
- 轮询间隔由固定 33ms 改为**三档决策**(优先级:退避 > 拖窗提速 > 基准):
  ①**基准 150ms**;②**拖窗期间保持 33ms**(`move=` 出现即置 `drag_until`,松开 400ms 后回落
  —— **不牺牲拖动跟手**);③单次 `url()` 耗时 ≥250ms,或连续失败 ≥3 次 → **退避 3s 内用 1000ms**。
- 新增诊断日志(便于下次挂起时判读):`hash poll slow {n}ms → backoff 3000ms`(前 5 次 +
  每 50 次)、`hash poll url() failed x{n}`(首次 + 每 20 次)。
- **净效果**:主线程上的 WebView2 COM 调用由 **30 次/秒 → 6.7 次/秒(-78%)**,
  异常时自动降至 **1 次/秒**;卡顿撞上轮询的概率同步下降。

### 四、验证

- `cargo build --release` 通过(**31.30s,无编译错误**)。
- 产物 `target/release/miasaki.exe`:PE 时间戳 **`6aa28262`**(2026-09-10 18:11:46),24.5 MB;
  二进制串校验 `hash poll slow` / `hash poll url() failed` / `MIASAKI_NO_MICA` /
  `mica skipped (MIASAKI_NO_MICA)` **均存在**。
- **体积较上一版小 16.3 MB 属预期,已核实非缺件**:工作区删除了 5 个**切帧用源素材**
  (`pets/{kurumi,whale}/spritesheet.webp`、`pets/inverse/raw/blue-{deep,idle,work}.png`,
  合计 16.3 MB,与差值精确吻合);逐条核验 `assets.rs` 的 **75 条内嵌引用零缺失**,且
  **不引用**上述任何文件(运行时只读切好的 `frames/` 与 `states/`)→ 产物功能完整。

- **修订(收尾整理):上述 5 个文件**全部恢复入库**(合计 16.3 MB)。**
  原核验只覆盖了**运行时**(那部分结论依然成立:`assets.rs` 不引用它们,只读切好的
  `frames/` 与 `states/`),**漏核了构建链** —— 逐条查证后,5 个文件各有脚本消费,删掉即断链:

  | 文件 | 消费者(脚本内的真实读取点) |
  |---|---|
  | `pets/kurumi/spritesheet.webp` | `scripts/build-init.mjs:15`(webp→png 图集转换,产物即被追踪的 `spritesheet.png`)、`scripts/make-icons.mjs:14`(图标裁切源) |
  | `pets/whale/spritesheet.webp` | `scripts/build-init.mjs:15`(同上转换) |
  | `pets/inverse/raw/blue-{deep,idle,work}.png` | `scripts/inverse-states.mjs:30,48`(`RAW` 是其唯一输入,抠出 `states/*.png`) |

  另:`ui/pets/{whale,kurumi,inverse}/pet.json` 的 `spritesheetPath` 均指向 `spritesheet.webp`。
  **为什么删了却没被发现**:`build-init.mjs` 的转换带 `existsSync(src)` 守卫,源缺失即**静默跳过**
  —— 删掉 webp 后 `verify-all` 的 `gen-init` 仍 PASS(用旧的 `spritesheet.png` 顶替),
  断链不会自己暴露。**教训:大素材的"能不能删"必须核对脚本输入,而非只核对运行时引用。**
  **结论:本次瘦身全部回退,仓库体积与上一版持平;运行时产物不受影响(删或恢复均不进
  `assets.rs`)。**

- **触摸点**:`src-tauri/src/main.rs`;`README.md`(§桌宠设置面板 通信段);本文件。
  新增 `_refs/scripts-archive/deploy-miasaki.ps1`(部署脚本,自动等待进程退出 + SHA256 校验)。
- **验证点(用户执行)**:先**退出桌面端**(运行中会锁定 `dist/Miasaki.exe`),再运行
  `deploy-miasaki.ps1` 完成部署;启动后**拖动窗口应仍跟手**(拖窗档 33ms),常态下 pet.log
  仅在异常时出现 `hash poll slow` —— 若长期无该行,即说明 UI 线程未再被同步调用拖住。

## 2026-09-10(升级会话) · DSH 0.1.5-rc.1:persona 拆分致三个 preset 失效,改为模板生成

**现象**:DSH 全局升级到 `0.1.5-rc.1` 后,`whale` / `kurumi` / `inverse` 三个 agent preset 全部失效。

**根因**(已核实,非推测):`@deepseek-ai/dsh-persona` 的 Config schema 在 0.1.5 由单字段改为前后缀:

```js
// node_modules/@deepseek-ai/dsh-persona/lib/index.js
prefix: z.string().required(),        // ← 必填
suffix: z.string().default(""),       // 缺省为空,且**缺省即遮蔽部署级后缀**(不继承)
complete: z.boolean().default(false),
includeRuntimeContext: z.boolean().default(true),
```

旧字段 `config.text` **已不存在**,而三个 preset 里写的仍是 `text:` → schema 校验必然失败,preset 无法加载。这正是 0.1.5 release note 所说「自定义 persona 配置拆分为前缀和后缀」。

**底座差异**:把用户侧 `whale/agent.cordis.yml` 与 0.1.5 的 `dsh-agent-presets/presets/standard/agent.cordis.yml` 逐行 diff,共 6 处:

| 处 | 0.1.5 底座 | 本仓库自定义 | 处置 |
|---|---|---|---|
| persona 行 | `suffix` + `prefix` 两字段 | 原 `text`(自包含 model 与 cwd) | 映射到 `prefix`,**不设 suffix** |
| goals 段 | 新增 `command-goal` 行 | — | 采用底座 |
| delegation 注释 | 删去 tool-subagent-report 段 | — | 采用底座 |
| tool-subagent | 新增 `modelSelectionSettings: true` | `agentOptions` → openrouter / z-ai/glm-5.2:free / 32768 | **两者都保留** |
| tool-subagent-fork | 删去 `agentOptions`(注释说明:fork 继承父模型才能复用 KV Cache) | 同上 `agentOptions` | **保留自定义**(放弃该优化换子 agent 免费) |
| tool-web | `fetch: true` | `fetch: false` | **保留自定义** |
| 文件末尾 | 新增 `present` 行(`@deepseek-ai/dsh-tool-present`) | — | 采用底座 |

**改动**:

1. **新增 `preset-sources/agent.base.cordis.yml`** —— 0.1.5 `standard` 底座全文,persona 行改为占位符 `__PERSONA__`,本仓库三处自定义已就地合并并加注释标注。
2. **`apply-presets.ps1` 重写** —— 从"在已安装底座上做 persona 文本锚点替换"改为**读模板整体生成**。旧做法的 `$oldText` 锚点是 0.1.2 的模板措辞,底座一变就 `throw "persona anchor not found"`;新做法幂等、不依赖底座措辞,覆盖前留 `.bak`。
3. **新增 `preset-sources/verify-presets.cjs`** —— 校验产物:persona 字段形状、自定义项是否保留、0.1.5 新增行是否就位。自带 `!!js` 标签 schema(preset 里的 `disabled: !!js process.platform === 'win32'` 会让标准 js-yaml 报 unknown tag)。
4. **用户侧 `~/.dsh/.agent-presets/<id>/` 从此是生成产物** —— 不再手改,改动一律进 `preset-sources/`。

**验证**:以 `$env:USERPROFILE` 指向临时目录干跑脚本,三个 preset × 12 项检查全部通过(prefix 存在、text 已移除、suffix 未设、含 `{{model}}`/`{{cwd}}`、多行块、两处 agentOptions 保留、fetch=false 保留、command-goal 与 present 就位)。

**补丁重打(同日完成)**:`patches/dsh-client-ui-settings-models` 被本次升级覆盖(`status` 报 `unknown`,`.dsh-bak` 丢失)。核对结果:**7 个锚点在新版 client.js 中全部唯一命中**(新版 138,937 B,比 0.1.2 多 1,236 B),`insertAfterOffset` 的期望值检查也全部通过 —— 因此**未改动任何 EDITS**,只换了两份 baseline 并更新三个常量(`BASELINE_DSH_VERSION` → `0.1.5-rc.1`、`ORIGINAL_SHA256` → `A60FD863…`、`PATCHED_SHA256` → `E602C1F1…`)。`verify` PASS(7 条编辑逐字节一致),`apply` 成功(144,576 B,安装目录已 `patched`,备份 `client.js.dsh-bak` 重建),`verify-all.mjs desktop` **4/4 通过**。基线沿革已记入补丁 README。

## 2026-09-10(深夜) · 【重大更正】Mica 假设被推翻:首挂早于 Mica 上线 4h44m

依据:对上方 WER 取证结果的交叉验证。**本轮推翻 2026-09-09 条目的核心论断**,无代码改动,
只更正认知并重定向排查方向。

### 一、Mica 假设不成立(三重独立证据)

2026-09-09 条目称「挂起首次出现在 9/05,与当日「标题栏与主界面融为一体(Mica)」同日 →
时间拐点指向 Mica」。该推断**只比对了日期,未核实 9/05 当天的先后顺序** —— 而首挂其实
**早于** Mica:

| # | 证据类型 | 内容 |
|---|---|---|
| 1 | 运行时 | pet.log 中 `mica backdrop applied` **首次**出现在 **09-05 22:43:28**;此前每次会话(含 17:57:23 启动、17:59:27 挂起的那次)启动段**全无 mica 行**,亦无 `mica unavailable` |
| 2 | 二进制 | 首挂 WER `P3=6a9a7b15` = **09-04 16:02:29** 构建的产物(对照:旧 dist 备份为 `6aa0269d`/09-08 23:15,系**另一次**构建) |
| 3 | 提交 | Mica 改动(`DWMWA_SYSTEMBACKDROP_TYPE` 与 `.shadow(true)`)由提交 **8f48216(09-06 01:26)** 引入 `main.rs` |

→ **首挂(09-05 17:59:27)比 Mica 首次运行早 4 小时 44 分、比其提交早约 7.5 小时**,
因果方向不成立。

### 二、新证据:挂起签名跨产物恒定

| 次序 | 时刻 | P3(产物) | 构建时间 | 含 Mica | P4(HangSig) | P5(HangType) |
|---|---|---|---|---|---|---|
| 1 | 09-05 17:59:27 | `6a9a7b15` | 09-04 16:02 | 否 | `c27d` | `67246080` |
| 2 | 09-09 00:52:37 | `6aa0269d` | 09-08 23:15 | 是 | `c27d` | `67246080` |
| 3 | 09-09 01:09:02 | `6aa0269d` | 09-08 23:15 | 是 | `c27d` | `67246080` |
| 4 | 09-10 17:01:07 | `6aa0269d` | 09-08 23:15 | 是 | `c27d` | `67246080` |

- **P4/P5 四次完全相同** → 同一挂起模式,不是随机噪声(也与「首挂与后三次成因可能不同」的
  猜想相左:签名一致,更像**同一成因**、只是首挂那次 fault bucket 归并不同)。
- **产物跨越两次构建**(且首挂那次**不含 Mica**) → **排除「某一次构建引入的缺陷」**,
  指向长期存在的代码路径或环境侧因素。
- **嫌疑区间收窄**:产物 `6a968676`(09-01 16:01,即根 `dist/Miasaki.exe`)在 9/1~9/4 支撑
  多次会话且**零挂起** → 引入区间锁定在 **09-01 16:01 → 09-04 16:02**,对应 CHANGELOG
  2026-09-04 条目所载「运行时拆分 / 桌宠模块化 / GDI 兜底 / 令牌漂移 / Fleet 指示器」。

### 三、跨进程挂起已排除(更正上方条目的疑点)

上方条目注意到 `ConsentKey=AppHangXProcB1`。经查**该字段不表示实际跨进程**:真正的
`AppHangXProcB1` 在**事件日志 `Event Name`** 处即写作 `AppHangXProcB1`,且问题签名
**`P6` = 被等待的进程名**(实例见 Microsoft Q&A:`P1: explorer.exe … P5: HangType
P6: svchost.exe`)。本机四次事件的 **`Event Name` 均为 `AppHangB1`、`P6` 均为空**
→ **非跨进程挂起**。

### 四、新增(未确证)线索:WebView2 更新节奏

`EdgeWebView\Application\SetupMetrics` 记录的更新活动:09-02 13:32、09-03 11:54、
**09-05 00:00:26**、**09-06 22:59:41**(后者与 WebView2 目录 `152.0.4191.66` 的创建时间
09-06 22:59:36 吻合);首挂在 09-05 00:00 那次更新后约 18 小时。**反向证据**:事件日志自
7/23 起**只有 Miasaki 挂起**,本机其他 WebView2 应用(微信等)均无记录 → 若为运行时通用
缺陷应波及他者,故更像 Miasaki 特有路径。**列为待验假设,不作结论。**

### 五、A/B 的价值重估

Mica 既已排除,`MIASAKI_NO_MICA` 关闭组由「主验证」降为「最终确认」(成本低,可继续跑,
但已不在关键路径上)。**真正的瓶颈仍是缺挂起瞬间的线程栈**:WER 无 dump、`LoadedModule`
为 0,含栈定位不可得。

- **触摸点**:本文件;`design/TODO.md`。**无代码改动**。
  (`_refs/scripts-archive/read-wer-hang.ps1` 本轮升级:导出完整 Report.wer 供离线分析)

## 2026-09-10(晚·续) · token-monitor v0.5.0:**会话活跃分布** + 会话身份折叠

依据:用户实测反馈 —— 「用量统计里的**会话用量不清晰**」,进一步澄清为
「**显示的是一串内部编号,不清楚是哪个会话,这才是问题所在**」;同时给出一张
「工作空间活跃分布」参考图(名称 | 数值 | 占比·会话数 | 行内迷你分布条 +
排序键/搜索/条数三组控件)作为设计路径。

### 一、根因(先查清楚再动手)

1. 账本 `usage-log.jsonl` 按 `sessionId` 聚合,**本身不含标题**;
2. 旧实现唯一标题来源是 `ctx.sessions.get(id)` —— 那是**内存 store**,只认当前
   活着的会话,已归档会话一律 `undefined` → 降级成截断 ID。实测账本 45 个会话中
   绝大多数属第二类,于是整列编号。

### 二、方案与实测依据(不靠猜 API)

- 用 Inspect 查 `Service.listService` 后锁定 `ctx.sessionQuery`:
  `readTitleSnapshots(ids[])` —— 批量、**支持已持久化(非内存)会话**、按会话隔离
  失败,返回 `{session: SessionHeader, title?}`,header 带 `cwd`/`createdAt`/
  `origin`/`agentPreset`。
- **临时 host 探针插件实测**(`tprobe-1`,用完即删):10 个真实历史会话 **10/10**
  取到标题(来源 `provider`/`fallback`),带回工作目录与 `origin=subagent`;
  **冷读 2.8s / 10 会话** —— 该数字决定了缓存与预热是必需项而非优化项。

### 三、改动

- **lib/index.js**:新增「会话身份折叠」通道 —— TTL 缓存(有标题 30min / 无标题
  2min 重试)+ 单飞任务 + 启动预热(账本载入后 1.5s 起跑)+ 首屏等待上限 2.5s
  (超时用 ID 兜底、后台补完,下一轮轮询即有);降级链 缓存 → 内存 store → 截断 ID,
  **绝不编造名字**。`sessionRanking` 增出 `dates[]`/`rows[].daily[]` 与
  `totalAll`/`callsAll`/`matched` 三个口径字段;下发上限 `SESSION_TOPN` 10 → 50
  (排序键切换与搜索若在截断后的 Top 10 上做,结果会错)。
- **lib/client.js**:「会话用量 Top N」→「**会话活跃分布**」:名称列两行(标题 +
  `工作目录 · 最后活跃日`,子会话标签,hover 给完整 ID/cwd/预设)、数值列、
  `占比% · N 轮消息`(分母 = 窗口内**全部**会话)、**近 30 日逐日分布格**(空日极淡、
  有量按**该行自身峰值** 4 档提亮)、**四组控件**(维度 / 排序键 / 搜索标题·ID·目录 /
  条数 Top 10–50,全部本地即时生效);「使用分布」两列改为 `minmax(300,380) 1fr`,
  把宽度让给排行。
- **维度切换是实测逼出来的,不是照抄参考图**:第一版只有「按会话」,真实账本回放
  直接证伪 —— 45 个会话 / 1350 格**只有 50 格非零(4%)**,单行最多活跃 2 天,条带
  几乎全空。单会话时间跨度天生短(多在当天活跃),须按工作目录叠加才成形:补
  `cwdRanking` 后 4 个目录 / 120 格 **21 格非零(18%)**、单行最多活跃 6 天。
  聚合入参用**全量**会话行(截断后聚合会随口径漂移);未解析出目录的会话计入
  `unresolved` 如实提示,**不塞进"未知目录"假分组**。
- **会话「用量」Tab 一行未动**(用户明确要求只改「用量统计」全局浮窗这一处)。

### 四、验证

- 源码级探针(host 真跑 `apply` + 真调 `/global`;client 从 `client.js` 原文截取
  组件函数体渲染):**61/61 通过** —— 两个维度的聚合与渲染、逐日分布、分母口径、
  标题折叠、子会话标记、三个降级场景(无 `sessionQuery` / 单会话失败 / 整批抛错)、
  四组控件交互全覆盖。
- 真实账本回放(副本,不碰原账本):45 会话 / 4 目录,确认上述填充率对比;首屏
  2ms 返回(命中预热缓存),折叠按全量 45 个 id 单飞一次,第二轮不再触发。
- 目检待办:host 重启后确认整列显示中文标题、身份行目录/日期正确、分布条形态可读。

### 五、附带发现 → **已由 v0.5.1 修复**(见上方条目)

`flushLedger(true)` 在 `process.on('exit')` 触发时,**强制**写出所有 `spanDirty`
条目,而 `loadLedger()` 载入 span 行时经 `touchSpan` 把这些键重新标脏 —— 于是
**每次 host 正常退出都会向 `usage-log.jsonl` 追加一批重复的 span 快照行**
(本机 45 个会话 ≈ 45 行 / 次)。追加的是幂等快照,不改统计结果,只是账本缓慢膨胀。
实测本机账本因此积了 **947 行纯冗余(占 19%)**;修复、存量清理与对照实验见上方
v0.5.1 条目。

### 六、用户需执行

`%USERPROFILE%\.dsh\profiles\web\node_modules\dsh-token-monitor\lib\` 覆盖为仓库
最新两文件 → **重启 host** → 刷新页面 → 侧栏「用量统计」。

## 2026-09-10(晚) · WER 提权取证完成:**确认无 dump** + **A/B 正式开跑**

> ⚠️ **2026-09-10(深夜) 补正两处**:①`Sig[4]=67246080` 的十六进制应为 **`0x04021800`**
> (非 `0x04020000`);②`ConsentKey=AppHangXProcB1` **不代表跨进程挂起** —— 判定依据是事件
> `Event Name` 与签名 `P6`,本机为 `AppHangB1` 且 `P6` 空。详见上方 2026-09-10(深夜) 条目。

依据:用户以管理员身份运行 `read-wer-hang.ps1`,并用 `miasaki-mica-off.cmd` 启动。
原始报告落盘 `_refs/scripts-archive/wer-hang-report-20260910-173656.txt`(14,320 B)。

### 一、WER 提权读取结论(admin: True)

- **Miasaki 报告目录仅 1 个** —— `Critical_Miasaki.exe_5f97eb7b…`(modified 2026-09-10
  17:01:10),目录内含**唯一文件 `Report.wer`(56,346 B)**。
- **`>>> no dump in this report`** —— 四次挂起**全部无 dump**,与既有判断一致。
  `LoadedModule entries: 0`:报告未记录任何已加载模块 → **「hung module」这一路彻底走不通**。
  根因仍只能靠排除法,含栈定位不可得。
- **`Sig[4]` 实测已取到**(此前判断「需提权才能拿」正确,但**取值与预期不同**):

  | 字段 | 值 |
  |---|---|
  | `EventType` | `AppHangB1` |
  | `ConsentKey` | `AppHangXProcB1` |
  | `FriendlyEventName` | `Stopped responding and was closed` |
  | `Sig[3]`(Hang Signature) | `c27d` |
  | **`Sig[4]`(Hang Type)** | **`67246080`** |
  | `DynamicSig[22..28]` | `c27d7f28a4f1ea1f22a0d6d606cd5fc8` / `3f2f` / `3f2fe0835551d23dfc45a490bcc50b94` |

  **重要更正**:`Sig[4]` 的值是十进制整数 `67246080`(即 `0x04020000`),**并非**此前设想的
  可读字符串 `Top level window is idle`。后者是**事件日志** `1002` 的 `HangType` 字段语义,
  两套通道字段名撞车但取值格式不同 —— 后续取证勿再混淆。
- **Fault bucket 序列(9/05 与 9/09/9/10 不同)**:
  - 9/05 17:59:31 → `1181927956033363949`(**孤例**)
  - 9/09 00:52:42 / 01:09:05 / 9/10 17:01:10 → **`2204849698794992458`**(连续三次**相同**)
  - 即**首挂与后三次成因可能不同**;后三次已构成稳定的可比基线。
- 每次挂起伴随 `1001`(Windows Error Reporting)紧邻 `1002`,时间戳一一对应。
- `OsInfo[39].servicinginprogress = 1` —— 留意:挂起期间系统有 servicing 在挂起态,
  属环境噪声,不足以解释(9/05 首挂未标注)。

### 二、A/B 正式开跑(硬证据)

`MIASAKI_NO_MICA` 部署修复**已实证生效**,pet.log 第 2497 行:

```
[1789033056s] mica skipped (MIASAKI_NO_MICA) → opaque background
```

- 时间 **2026-09-10 17:37:36**,`mica skipped` 计数 = **1**(历史首次出现)。
- 该行**直接跟在** `asset-server listening :39800` 之后、`window created` 之前 ——
  与 `main.rs` 的设计一致:窗口**从创建起**即用实色底,不存在「先透明后补实色」的中间态。
- 对照:此前 28 次启动(pet.log 第 1524~2477 行)**全部**为
  `mica backdrop applied (window transparent)`,`mica skipped` 出现次数为 **0**。
- **A/B 自此正式开始,观察起点 = 2026-09-10 17:37:36。**

### 三、本轮方法学修正(写入长期记忆)

- `read-wer-hang.ps1` 的 dump 判定**需提权**(`ReportArchive\*` 内容受 ACL 保护,实测
  所有 WER 报告目录一致,非 Miasaki 特有);但 **`HangType` / `ReportId` / `ProcessId` /
  `ExeFileName` 等字段可经 `wevtutil qe Application /f:xml` 免提权取得**,
  足以覆盖事件通道诉求。
- **进程级提权在助手侧不可用**:`Start-Process -Verb RunAs` 与
  `[Diagnostics.Process]::Start` 均被安全策略拦截 → 需 UAC 的动作**只能由用户手动执行**。

## 2026-09-10 · 「全黑无响应」第 4 次复现,并查明诊断开关从未部署(A/B 实际未开始)

依据:用户「刚刚突然又全黑屏关不掉了」。

- **事件定性(第 4 次)**:今天 17:01:07 `Application Hang`(Id 1002 / `AppHangB1`),WER fault
  bucket `2204849698794992458` —— 与 9/09 两次**完全相同** → 同一成因。四次记录:9/05 17:59:27、
  9/09 00:52:37、9/09 01:09:02、9/10 17:01:07。
- **本次为「全进程冻结」而非仅窗口无响应**:pet.log 最后写入 16:55:19,此后连桌宠线程也不再
  有任何输出(该文件由桌宠窗口线程与 hash 看门狗共同写入)。
- **【决定性发现】`MIASAKI_NO_MICA` 诊断开关从未部署到用户实际运行路径**:
  1. 带开关的构建产物是 `src-tauri/target/release/miasaki.exe`(2026-09-09 01:23:53,二进制串
     校验含 `MIASAKI_NO_MICA` / `mica skipped (MIASAKI_NO_MICA)`);
  2. 但桌面快捷方式 `Miasaki-dsh.lnk` 与 `_refs/scripts-archive/miasaki-mica-{on,off}.cmd`
     **全部指向** `dsh-miasaki-desktop/dist/Miasaki.exe`(2026-09-09 00:07:59),该产物
     **不含**上述字符串;
  3. 即 9/09 那次「构建通过」后**遗漏了 dist 同步**,`miasaki-mica-off.cmd` 设的环境变量被旧
     exe 完全忽略。硬证据:pet.log 全程只有 `mica backdrop applied (window transparent)`,
     **从未出现** `mica skipped (MIASAKI_NO_MICA) → opaque background`。
  - **结论:至今 4 次挂起全部发生在 Mica 模式下,Mica 假设既未被证实也未被排除;
    9/09 计划的 A/B 对比实际从未开始。**
- **本轮新排除**:
  ①**WebView2/Edge 版本更新** —— `EBWebView.bak/Last Version` = `152.0.4191.62`(首挂 9/05 时),
  今天为 `152.0.4191.66`,**两个版本均挂起**;
  ②**WebView2 侧崩溃** —— `Local State` 的 `system_crash_count: 0`、`Crashpad/reports` 为空、
  `exited_cleanly: true`,即 WebView2 未崩溃,是挂起。
- **「黑屏」与「关不掉」的机制(对既有现象的补充解释)**:Mica 模式窗口底色为 `RGBA(0,0,0,0)`
  (全透明),画面完全依赖 DWM 合成 + WebView2 提交帧,窗口挂起后无内容可合成 → 纯黑(区别于
  普通窗口挂起会保留最后一帧);「关不掉」是因为 `main.rs` 对 `CloseRequested` 调
  `api.prevent_close()` 并把关闭交给**前端弹窗**确认,前端已挂起则弹窗不出现,而兜底(5s 内二次)
  只认 Alt+F4 系统路径,**消息循环停摆时连 `WM_CLOSE` 都无法分发** → 只能任务管理器。
- **改动**:
  1. **部署修复** —— 将 `target/release/miasaki.exe` 复制为 `dist/Miasaki.exe`(SHA256
     `CBA9F54B94A5AF46313995CFC85A2A178EE1382F7DD7156E2F900CB21E3D0EE3`,与源逐字节一致);
     旧产物备份至 `_refs/bin-archive/Miasaki.exe.20260909-0007.bak`。至此 `MIASAKI_NO_MICA`
     才真正可用。
  2. 新增取证脚本 `_refs/scripts-archive/read-wer-hang.ps1`(自提权):列出 Miasaki 的全部 WER
     报告目录与文件、抽取 `Report.wer` 关键字段与 LoadedModule 尾段、**并重点报告是否存在
     dump**(有 dump 即可读全线程栈直接定位根因)。
- **验证**:`dist/Miasaki.exe` 与 `target/release/miasaki.exe` SHA256 一致;二进制串校验
  `MIASAKI_NO_MICA` / `mica skipped (MIASAKI_NO_MICA)` / `mica backdrop applied` /
  `mica unavailable` 四项均存在;`read-wer-hang.ps1` 通过 PowerShell AST 语法检查,其事件筛选
  段在非提权下实测命中 12 条记录。
- **触摸点**:`dsh-miasaki-desktop/dist/Miasaki.exe`(产物,已 gitignore);本文件;`design/TODO.md`;
  新增 `_refs/scripts-archive/read-wer-hang.ps1` 与 `_refs/bin-archive/`。
- **验证点(用户执行)**:①以**管理员身份**运行 `read-wer-hang.ps1`,看是否存在 dump 与 hung
  module;②用 `miasaki-mica-off.cmd` 启动,pet.log 应出现
  `mica skipped (MIASAKI_NO_MICA) → opaque background` —— 出现即证明开关生效、A/B 正式开始。

## 2026-09-09 · 偶发「全黑无响应」取证:新增 MIASAKI_NO_MICA 诊断开关

依据:用户「桌面端会突然全黑屏无法操作，必须通过任务管理器才能终止程序」。本轮**只做取证与
可回退实验**，不改默认行为。

- **现象定性**:Windows 事件日志为 `Application Hang`(Id 1002) + WER `Critical_Miasaki.exe_*`，
  **不是崩溃**。三次记录:2026-09-05 17:59:27、2026-09-09 00:52:37、01:09:02；后两次
  fault bucket 相同(`2204849698794992458`) → 同一成因、可复现。窗口纯黑且连托盘都无响应，
  说明主窗口消息循环整体停摆、WebView2 侧已无内容——区别于「渲染冻结」（那会保留最后一帧）。
- **时间拐点（本次关键证据）**:事件日志覆盖 7/23 起，Miasaki 记录只有两类——8/21~8/22 五次
  `Application Error`（即 TODO 的「闪退」，第六轮 GDI 修复后彻底消失）与 9/5 起三次
  `Application Hang`。**挂起首次出现在 2026-09-05，与该日「标题栏与主界面融为一体
  (Win11 Mica + 圆角 + 零分界)」同日**（那次引入 `.background_color(0,0,0,0)` +
  `apply_mica()` + `.shadow(true)`，窗口自此不再自绘底色，画面完全依赖 DWM 合成 +
  WebView2 提交帧）。
- **已排除**:①401 cookie 黑屏——`.credentials.yaml` 的 `client-connection/browser-session`
  secret 与 `themes/src/00-boot.js` 硬编码值 SHA-256 一致(`8712c86000fec812…`)，注入仍有效；
  ②后端——dsh web 进程 `Responding=True`、CPU 约 23% 单核；③GPU 驱动超时/硬件错误——近 6 天
  `System` 日志无 TDR(4101)/WHEA/BugCheck；④待机冻结——Modern Standby 仅 9/7、9/8 22:05~22:31，
  两次挂起不在窗口内；⑤桌宠渲染——pet.log 中 `ULW failed`/`surface rebuilt` 兜底路径从未触发。
- **改动**（`src-tauri/src/main.rs`，三处，默认行为不变）:
  1. 新增 `no_mica_requested()`:`MIASAKI_NO_MICA=1`（或 `true`）时启用；
  2. `apply_mica()` 顶部短路:跳过 DWM Mica、直接 `set_background_color(fallback_bg)`，
     并落盘 `mica skipped (MIASAKI_NO_MICA) → opaque background`；
  3. 窗口创建处 `.background_color(window_bg)`:`no_mica` 时从建窗起就用实色主题底，
     避免「先透明后补实色」闪一下。
- **验证**:`cargo build --release` 通过（36.53s，产物 `target/release/miasaki.exe`，
  42,797,056 B）；产物内嵌字符串 `MIASAKI_NO_MICA` / `mica skipped` 已确认存在。
- **触摸点**:`src-tauri/src/main.rs`；本文件；`design/TODO.md`。
- **验证点（用户执行）**:A/B 对比——「开 Mica」（不设变量）与「关 Mica」各跑几天，比较挂起频率；
  关 Mica 时 `%LOCALAPPDATA%\miasaki\pet.log` 应出现
  `mica skipped (MIASAKI_NO_MICA) → opaque background`。若关 Mica 后不再挂起，即坐实
  「透明窗口 + Mica 合成」成因，再定正式修复方案。
- **取证工具**（一次性，归档未入库）:`_refs/scripts-archive/watch-miasaki-hang.ps1`
  （后台常驻，检测到 `Responding=False` 自动抓 CPU 采样 / 逐线程 state-wait / WebView2 子进程 /
  日志尾部 / 前台窗口）、`_refs/scripts-archive/diag-miasaki-hang.ps1`（手动单次快照）。

## 2026-09-08(晚) · 注入层状态扫描性能收敛:去掉每轮强制同步布局

依据:用户报告桌面端「有时断连」。实机问诊后现象为**界面还在但消息发不出、输出卡住不动**
(而非 DSH 的「连接异常,点击立即重连」)。排查出两条叠加因素,本次只动桌面端那一侧:

- **机制层(DSH 本体,未改)**:事件流走 WebSocket mux,服务端 `websocketHeartbeatIntervalMs`
  默认 **2000ms**、`MAX_MISSED_HEARTBEATS = 2`——连续 2 次收不到 pong(约 4~6s)即
  `socket.terminate()`;断后前端才走指数退避重连(500ms→10s),该窗口内界面无任何更新。
  即:任何 ≥4s 的进程冻结/主线程卡顿都会被放大成「断连 + 静默期」。
- **桌面端特有(本次修)**:注入层每 1.5s 的状态扫描链路里含多次**强制同步布局**调用。

- **`02-core.js`:`syncHash` 拆出 `computeDiag`,diag 段按 10s 节流重算 + 缓存**:
  diag 里的 `getBoundingClientRect()`(×2)、`document.elementFromPoint()`、
  `getComputedStyle()` 都是强制同步布局;而 `syncHash` 由状态扫描每 1.5s 触发一次,
  在长会话 + 流式输出(DOM 持续变化)时每轮都要重算一次完整布局。
  新增 `DIAG_MIN_INTERVAL_MS = 10000` 与 `DIAG_CACHE`/`DIAG_AT`;`syncHash(force)` 在
  主题切换(`apply`)与启动首帧(`08-ready`)传 `true` 立即重算,常规同步只写
  `theme/int/act/wait` + 缓存 diag(字段格式与取值语义不变,Rust 侧 `hash-diag` 落盘逻辑零改动)。
- **`05-sensors.js`:`scanActivity` 把廉价判断前置**:
  原实现对**每个** button 求 `el.offsetParent`(强制布局)后才做文本匹配;改为先
  `isBtnTextMatch(textContent)`(不碰布局),命中后才做 `closest`/可见性判断——
  常规轮次对绝大多数按钮零布局开销。
- **`05-sensors.js`:`petEvalIntensity` 扫描节奏分级**:
  `activity` 每轮(只查 button,廉价);`effort`/`approval` 属重量级全量查询
  (遍历整棵 DOM,approval 还带 `[class*="modal" i]` 属性选择器)降到每
  `PET_HEAVY_EVERY = 2` 轮(3s)一次;`document.visibilityState === 'hidden'` 时整体降到每
  `PET_HIDDEN_EVERY = 4` 轮(6s)一次(此时 Chromium 本就节流页面,实时性收益极低)。
- **可感知的行为变化(折中,已评估可接受)**:思考强度/等待审批的检测间隔 1.5s→3s;
  审批气泡消失确认窗口 3s→6s(防抖更强);忙碌指示保持 1.5s 不变;主窗口隐藏时扫描
  1.5s→6s;hash diag 段 1.5s→10s 重算(主题切换/启动仍即时)。
- **实机实测依据**(2026-09-08 21:5x~22:4x,当前 pure 主题,工具
  `_refs/scripts-archive/measure-render-cpu.ps1`):
  - 渲染进程:平均 **3.9~4.2% 单核**,每 ~1.5s 出现一次 **15~47ms** 尖峰,节奏与
    `PET_TIER_MS` 完全吻合(长会话 + 流式输出时尖峰更高)。
  - GPU 进程(加载 `d3d11/dxgi/nvldumdx`):**39~58% 单核持续占用**(随页面活动波动,
    流式输出时接近满载)——pure 主题无光斑仍如此,故主因是「透明窗口 + Mica + 流式重绘」的
    合成开销,**不是**主题装饰;本次不动,已列为后续候选。
  - DSH 主机 HTTP 延迟中位 1ms / P90 2ms(健康);仅在跑构建 / `cargo test` 期间出现
    348~597ms 尖峰,说明主机响应对同机系统负载敏感。
  - **边界(诚实说明)**:本次优化去掉的是渲染主线程每轮的强制同步布局,收益在长会话 +
    高输出场景下更明显;它**不能单独解释**「断连」——DSH 心跳 4~6s 窗口、Modern Standby
    冻结、GPU 持续高占用仍是并列候选,需复现取证才能定论。
  - 系统事件日志另有 9/7 多次 Modern Standby 进出与 9/5 一次 `Miasaki.exe` AppHang 记录。
- **未改动(待用户拍板)**:WebView2 后台节流参数(`additionalBrowserArgs`)、运行期后端
  存活监控 + 自动重启、DSH 侧心跳间隔调大(经 `cordis.patch.yml` 覆盖)。
- **部署复核(2026-09-09)**:`dist/Miasaki.exe` 与 `src-tauri/target/release/miasaki.exe`
  哈希一致(`983382110f870e6a15265cc5ed756724`,42851840 B,9/8 23:15 构建,含本次收敛)——
  重新复制落盘并重启桌面壳(新进程主窗口 `Miasaki · DSH` 正常、DSH host 复用),
  本次优化已进入用户实际使用的二进制;端到端目检仍待用户实操。
- **遗留提示**:`themes/runtime.js`(legacy 回退源)早于本次改动即与 `themes/src/` 拼接结果
  不一致(1101 行 vs 1042 行),构建链路以 `MANIFEST.json` 为准,未同步;若日后要复活回退
  路径需先重新拼接。另:`ARCHITECTURE.md` §3.3 关于「思考强度」的描述(MutationObserver
  计数 / 2.5s 分级)与实现(`scanEffort` 读模型选择器推理等级)不符,属历史遗留,待后续核对。
- 触摸点:`themes/src/02-core.js`、`themes/src/05-sensors.js`、`themes/src/08-ready.js`、
  `src-tauri/injected/theme-init.js`(构建产物)、`design/ARCHITECTURE.md` §3.4、本文件。
- 验证:`npm run gen-init`(令牌完备性通过,产物 65 KB);`node --check` 产物语法通过;
  `node ../scripts/verify-all.mjs desktop` **4/4 通过**;另用 `vm` 抽取改动后的真源码
  (02-core + 05-sensors)做逻辑验证 **14/14 通过**——diag 节流(force 后重算 1 次 / 3s 内
  两次常规同步不重算 / 超 10s 重算 1 次)、`scanActivity` 判定语义逐分支未变(可见→busy、
  `offsetParent` 空且 visibility=hidden→idle、注入层内→idle),且 5 个文本不匹配的按钮
  `offsetParent` 读取 **0 次**(原实现为 5 次)。脚本归档
  `_refs/scripts-archive/verify-inject-scan-logic.mjs`(仓库根运行,可复跑)。
- 排查工具(一次性,归档未入库,均从仓库根运行):
  - `_refs/scripts-archive/diag-desktop-conn.ps1`——卡住瞬间跑一次,抓齐主机 HTTP 延迟 /
    3080 连接与 TIME_WAIT / 各 WebView2 子进程角色与负载 / 三份日志时间线 / 会话日志活性,
    用于区分「主机卡」「连接被掐」「前端卡」三种成因;
  - `_refs/scripts-archive/measure-render-cpu.ps1`——按角色(GPU/渲染/网络)采 CPU 与尖峰,
    优化前后对比用(注意:同机常有其他 `msedgewebview2` 宿主,脚本按进程树/启动时间筛 Miasaki 的);
  - `_refs/scripts-archive/verify-inject-scan-logic.mjs`——注入层扫描逻辑回归(14 项)。
- 用户待执行:**重启 Miasaki** 使注入层新代码生效(`src-tauri/injected/theme-init.js` 已重新生成)。
  验证点:①桌宠思考强度跟随模型选择器仍正确(最多延迟 3s);②等待审批气泡仍及时出现;
  ③长会话流式输出时输入/滚动不再发涩;④`%LOCALAPPDATA%\miasaki\pet.log` 的 `hash-diag` 行
  频率应明显下降(原每 1.5s 变化即落盘);⑤重启后跑
  `pwsh -File _refs/scripts-archive/measure-render-cpu.ps1` 复采一次,与本次基线对比
  「渲染进程」的 >50ms 次数与平均值。

## 2026-09-08 · 模型设置运行时补丁入库（本体例外 · 可重建可回退）

依据:状态盘点发现「设置页模型能力增强」补丁此前**只存在于 `vendor/runtime-bundle/`（gitignore，不入库）**,
而 `vendor/` 丢失或换机即无法重建;同时该目录里的 `patch-runtime.mjs` **已损坏**
（第 93 行 `probe.pруютсяrovider` 混入乱码、第 167-169 行 `if (next === Nt)', => {` 是无效语法、
`replaceAtShift` 未定义,`node --check` 直接报 SyntaxError),其第 5 步块内容与实际产物也不一致
（脚本写 `jsx`/`lv`/`orphan`,产物是 `jsxs`/`level`）。即:唯一的重建脚本既跑不起来,也不忠实。

- **新建 `patches/dsh-client-ui-settings-models/`**:补丁规则 + 基线 + CLI 一体入库。
  - `patch.mjs`——**7 条锚点编辑规则**(5 处插入 + 2 处字典替换),锚点按 trim 全等匹配、
    要求唯一(不唯一即报错);`reasoning-ui` 一条用「锚点 +2 行」并断言目标行内容,避免改版后插错层级。
    CLI 四模式:`verify`(离线自证)/ `status`(状态判定 original/patched/unknown)/ `apply`(备份+幂等应用)/ `revert`。
  - `baseline/client.original.js`——DSH **0.1.2-rc.1** 官方原版(137,701 B,SHA-256 `7ACF9736…`),
    与安装目录 `client.js.dsh-bak` **逐字节一致**(独立副本交叉验证过)。
  - `baseline/client.patched.js`——补丁产物(143,340 B,SHA-256 `18D114AC…`),兼作黄金对照与升级后 diff 基准。
- **重建闭环已自证**:`node patch.mjs verify` 由 baseline 原始文件重建,与 baseline 产物
  **逐字节一致**(非仅哈希;7 条编辑、SHA-256 `18D114AC19CC2C9E…`)。
  途中修正两处自身缺陷:探测路径把已含 scope 的包名重复拼了一层(导致 `status` 找不到安装目录)、
  字节数报的是字符数而非 UTF-8 字节。
- **实机验证**(不碰安装目录):`status` 自动探测到运行中的安装目录并判定 `patched`;
  对副本 `apply` 幂等跳过、对原始副本 `apply` 产出与 baseline 一致的哈希、`revert` 还原成功。
- **接入统一回归**:`scripts/verify-all.mjs` desktop 线新增 `patch verify`(纯离线、不依赖安装目录),
  desktop 3/3 → **4/4**。注意它证明的是「补丁规则与基线自洽」,不是「补丁此刻在安装目录里」——
  DSH 升级覆盖补丁后该项仍应 PASS,而 `status` 会显示 `unknown`。
- **边界**:这是本项目「不修改 DSH 本体」原则的**唯一例外**,代价(升级覆盖、需重打)已在
  `patches/…/README.md` 写清;补丁只改该包 client 产物,不动 DSH 源码与其他包。
- 触摸点:`patches/dsh-client-ui-settings-models/{README.md,patch.mjs,baseline/*}`(新)、
  `README.md`(本线)、`../scripts/verify-all.mjs`、`../dsh-miasaki-shared-docs/cross/{model-settings-toolkit-design-2026-09-07.md,smoke-test-matrix.md}`、根 `../README.md`、本文件。
- 用户待执行:无(补丁已在安装目录中生效);DSH 升级后按 `patches/…/README.md`「升级后怎么办」重打。

## 2026-09-07(晚) · Fleet 脉冲 stale 语义 + Rust 单测首建

依据:桌宠 Fleet 指示器此前不检查 `fleet-pulse.json` 的 `ts` 时效——发布器（常驻
`--interval-ms`）一旦崩溃或被杀,文件仍留在盘上、内容仍是合法 v2 JSON,桌宠会永远停在
「忙碌中…」/「需要你的批准」,且无任何告警(陈旧数据比没有数据更危险)。

- **`read_pulse_flag` 改为 `parse_pulse_flag(txt, now_ms)` + 阈值 `PULSE_STALE_SECS = 30`**:
  龄期 > 30s(发布器建议间隔 5s 的 6 倍)即 stale,等同不可用 → 桌宠 fleet 指示关闭;
  `ts` 缺失/不可解析、未来时间戳(超前>30s,时钟回拨或跨机复制的文件)同判不可信;
  `v != 2`/缺 `fleet`/非 JSON 仍按不可用。
- **新增 `parse_iso8601_ms()`**:极简 ISO-8601 UTC 解析(带小数秒 / `+00:00` 等价形式),
  非 UTC 偏移拒绝;不引第三方时间库。
- **看门狗日志区分三类不可用**:`文件不存在` / `存在但不可用（stale/格式错误)` /
  `未配置 MIASAKI_FLEET_PULSE`——排查时能立刻分清「发布器死了」与「没配变量」。
- **首建 Rust 单测**(`src/main.rs` `#[cfg(test)] mod tests`, 4 项)+ 既有
  `pet_native::image::tests` 共 5 项:`iso8601_parses_utc_forms_and_rejects_offsets`、
  `fresh_pulse_maps_counts_to_running_and_alert`、`stale_pulse_is_rejected_so_the_pet_cannot_freeze_on_busy`(29s 边界有效/31s 已 stale)、
  `malformed_pulse_degrades_to_none`(BOM 前缀容错、单字段缺失按 0 处理)。
- 触摸点:`src-tauri/src/main.rs`(改)、`design/CHANGELOG.md`(本条目)、
  `../dsh-miasaki-shared-docs/cross/ab-linkage-pulse-v2-2026-09-04.md`(时效语义补记)、
  `../scripts/verify-all.mjs`(desktop 线新增 `cargo test`)。
- 验证:`cargo test --bin miasaki` 5/5 通过;`node scripts/verify-all.mjs desktop` 3/3 通过。
- 用户待执行:cargo 在 `~/.cargo/bin` 不在 PATH,`verify-all.mjs` 已自动探测;
  若本机另装 rustup 到别处,`cargo test --bin miasaki --quiet` 手动跑亦可。

## 2026-09-07 · 会话日志下载入口迁移:主界面 → 轨迹页搜索栏左侧（新 bundle dsh-session-log-move）

依据:用户要求「Session 日志」下载按钮不在主界面,改放轨迹页搜索栏左边;
规划设计见 `design/session-log-download-relocate.md`（方案 A 动态插件验证 → B 固化 bundle,
C 改平台源码不采纳——安装目录升级即覆盖）。

- **方案 A 验证（动态 cordis 插件 `slogm-1`,v3 验收通过）**:
  - v1 用 `slots.inject` 隐藏官方按钮无效 —— 动态插件晚于页面激活,`inject` 只对
    “未来声明”的 slot 触发回应,已命名的 slot 被错过;改 `slots.register` 直接替换即生效
    （occupants 由官方 H5 → `dyn/slogm-1` active,官方条目 active:false）;
  - 轨迹页 toolbar 无官方 slot（全树核对 `conversation.view`/`trajectory.images` 均非
    toolbar 挂点）,采用 DOM 注入:`[role=toolbar]` 内 `input[type=search]` 容器左侧
    `insertBefore`,MutationObserver + 500ms 重试兜底（约 30s）,React 重渲染冲掉自动补挂;
  - 下载复用官方 client 服务 `sessionLogDownload.download()`（缺失降级 `<a download>`
    直触 `/api/session.export`）,按钮内联文案反馈并自动复位;
  - client 闭包环境遮蔽 `fetch/timers`（`new Function` 参数梯形成了教学错误）,对
    `document/MutationObserver` 则未遮蔽可直接用——降级路径因此不能走 `fetch`。
- **B 固化**:新增 `plugins/dsh-session-log-move/`（纯 client bundle,host 空壳）:
  `package.json`（dsh.bundle.patch + dsh.client web + peer cordis ^4.0.2）、
  `cordis.patch.yml`（insert id）、`lib/client.js`（替换+注入+下载+反馈,逻辑与验证版
  同源）、`lib/index.js`/`lib/index.d.ts`、`lib/types/client/index.d.ts`、`README.md`。
- 触摸点:`plugins/dsh-session-log-move/`（新增）、`README.md`（目录树 + 插件专节）、
  本文件、`design/session-log-download-relocate.md`（新）。
- 用户待执行:profile `%USERPROFILE%\.dsh\profiles\web\package.json` 挂 file: 依赖
  `dsh-session-log-move` + `dsh.profile.bundles`,profile 目录 install 后 host 重启生效;
  动态插件验证版随时可 `cordis_stop` 停用（可逆）。

## 2026-09-06 · 标题栏 v4:窗控去胶囊化——无壳裸键（阶段 A）+ 真机验收收官

依据:用户对 v3 悬浮胶囊「外壳感」的观感反馈;规划设计见 `design/titlebar-v4-embed.md`
（路线 A 无壳裸键 → A+ 几何嵌入 → B 官方 Slot 真嵌入,B 留 roadmap 待评估）。

- **去胶囊壳**:`.tb-capsule` → `.tb-group`（`03-switcher.js` 删半透明底/边框/圆角/
  backdrop-filter/box-shadow/padding 整段壳样式;`06-titlebar.js` DOM 类名同步）,
  三键以裸键形态直接落右上角,hover 底色只落单按钮（Win11 原生标题栏同款,零新增样式,
  关闭键 hover 红底不变）。
- **徽章保留**:16px 主题小圆留在按钮组左侧（原 18px）,为启动页唯一主题标识
  ——用户拍板 2026-09-06。
- **让位收窄**:132px → 118px（裸键组 ≈108px + 余量）;真机三主题 × 最小宽度 960
  复核「Session 日志/工具」无叠压（v3 初版 104px 叠压教训未复发）。
- **零行为变更回归全过**:hash 命令链（min/max/close/want-max）、关闭确认弹窗、
  36px 空白拖动 + 按钮区不拖、双击标题栏、Win+↑ 系统路径图标同步（≤1.5s 巡检）、
  重开窗口状态恢复、非 DSH 页（404/loading 同注入路径）窗控同形态可用;
  `npm run gen-init` + `npm run verify` 18/18 无告警。
- 触摸点:`themes/src/03-switcher.js`、`themes/src/06-titlebar.js`、本文件、
  `README.md`（标题栏段 v3→v4）、`design/titlebar-v4-embed.md`（新,方案 + 验收记录）。

## 2026-09-06 · 「用量」页重构:会话/全局一刀切 + 侧栏「用量统计」浮窗（token-monitor v0.4.0）

依据:用户对 v0.3.3「用量」Tab 两条诉求——会话页只统计当前会话（与「轨迹」页同口径）、
总量统计整体收口到侧栏独立入口;规划设计见 `design/usage-stats-redesign.md`（四决策点
已拍板:D1 浮窗 / D2 日限额迁全局页 / D3 模型+会话 Top N / D4 加会话活跃时长卡）。

- **host 拆路由（旧 `/summary` 退役）**:`/session?sessionId=…` 只回官方聚合 + 按
  `sessionId` 过滤的实时明细（载荷瘦身）;`/global` 承接跨会话账本统计 + 新增
  **会话 Top N 聚合**（近 30 日按账本 sessionId 聚合 tokens/calls/活跃跨度,Top 10,
  会话标题经 `sessions.get` 尽力解析、失败降级 ID）。`heatmap`/`config`/`reset` 不变,
  账本写入路径零改动,历史统计零迁移。
- **顺带修复现存缺陷**:v0.3.3 `buildSummary` 把 `live.calls`/`live.tools` 全量返回、
  未按 sessionId 过滤,会话页混入了同进程其他会话的数据——现按会话过滤后再下发。
- **会话 Tab 精简**:保留上下文剩余 hero / 会话用量总览卡组（新增「会话活跃时长」卡,
  实时口径）/ 按模型明细（仅本会话）/ 工具调用 / 性能 / 会话口径脚注;迁出总览五卡、
  热力图、近 7/30 日趋势、模型环形图、今日用量、日限额、重置账本。
- **全局浮窗**:client 半新增 `sidebar.footer.action`（id `usage-stats`,设置按钮旁,
  展开态全宽钮/收起态 36px 圆图标钮）+ `shell.overlay`（id `usage-stats-overlay`,
  全帧背板 + 居中面板,Esc/关闭钮/点背板收起）两个槽位条目,开合经模块级
  useSyncExternalStore store 共享;开启期间 `/global` 5s + `/heatmap` 60s 轮询,
  关闭即停。模块序按用户点名:总览六卡 → 热力图 → 使用趋势 → 使用分布（模型环形 +
  会话 Top N）→ 今日与限额（含重置账本）→ 全局口径脚注。图表组件原样复用,
  `--tokmn-*` 中性色作用域扩展到 `.tokmn-ov`。
- 触摸点:`plugins/dsh-token-monitor/{lib/index.js,lib/client.js,package.json,
  cordis.patch.yml,README.md}`、`README.md`（目录树）、本文件、
  `design/usage-stats-redesign.md`（规划稿→定稿）。
- 验证:node --check 双半通过;临时 mock 验证（stub React 渲染 + stub host 路由）覆盖
  会话过滤（s1/s2 不串扰）、Top N 聚合与标题降级、限额读写、重置归零、存量载入不翻倍、
  浮窗开合与空/有数据两态渲染,全绿后脚本已删。机上验证:profile 目录 `pnpm install`
  → 重启 host → 目检会话 Tab 数字随会话切换、浮窗与切会话解耦、重置后热力图归零。
- **目检修复（同日第二轮,用户报告三处问题）**:
  1. 侧栏「用量统计」按钮不谐入（浏览器默认样式边框）+ 浮窗整体无样式堆叠在左上角
     ——同一根因:`UsageStatsButton` 里 `return createElement(style), createElement(div)`
     **逗号表达式**只返回后者,`<style>` 被求值后丢弃,CSS 从未挂载。改为返回
     `[style, …]` 数组,浮窗根组件也自持一份 `<style>`（三个槽位条目独立挂载点,
     样式各自成立）;按钮形态对齐宿主设置触发钮实测 CSS（42px/12px 圆角/透明底/
     hover 同令牌/行高 22px,展开态 `flex:1` 撑满 footerActions,收起态 36px 圆钮）。
  2. 浮窗报「Failed to execute 'json' on 'Response': Unexpected end of JSON」——
     `api()` 未检查 `res.ok`,404 空响应直接 `res.json()` 炸出裸解析错。抽出
     `readJSON` 统一解包（先查状态码,404 给出「host 路由未注册」可读提示）,
     `fetchSession` 一并收编。
  3. 会话页 404「host 路由未注册」——机上状态问题:host 进程 14:36 boot 早于
     profile 拷贝完成（14:38）,跑的是旧 host 半（无 `/session`/`/global`）而 client
     按请求读盘已是新码,新旧混搭。重启 host 后路由全部就位（curl 实测 `/session`
     `/global` 200、旧 `/summary` 按设计 404 退役）。教训落进插件 README:同步必须
     「拷贝完全落盘 → 再重启 host」。
  修复后探针回归（stub React 渲染断言三槽位组件树,归档
  `_refs/scripts-archive/test-token-monitor-v040-fix.cjs`）ALL-PASS;浏览器实机目检:
  按钮与「设置」同构、会话 Tab 真实数据（90% 剩余/2.5M 累计）、浮窗居中背板 +
  六卡/热力图/趋势/Top N/限额全量渲染、Esc 与关闭钮收起均通过。
- **目检修复（同日第三轮,浮窗版式两处）**:
  1. 热力图/趋势图右侧大片空白——热力图网格固定 52 周×14px≈730px 而卡片全宽,
     改 max-content 水平居中;趋势图 `chartW` 的 ResizeObserver 挂在 `[]` 依赖上,
     首挂时数据未到、图表容器未渲染,测量落空后宽度永远回退 640px——改为趋势容器
     无条件渲染（空态文案也放进容器）,observer 首挂即测得真宽,SVG 随面板伸缩。
  2. 每周/累计两模式图表一样「没变化」——账本现只有 2026-09-05/06 两天、同属一周,
     逐周聚合与逐周累计在数学上就是同一根柱,属数据形态而非代码缺陷;仍做形态优化:
     两模式由「整条柱同色分档」改为**变高柱**（柱高 ∝ 值,零周 3px 空柱做基线,
     底部对齐）,并给三模式各配口径脚注（峰值周 X / 累计 X·截至 Y / 活跃日 N）,
     数据跨多周后累计模式自然呈爬坡形态与每周分化。
  验证:node --check + 探针回归 ALL-PASS;仅 client 半变更,`cp` 覆盖 profile 后页面
  刷新生效（host 半零改动无需重启）;浏览器目检每日格点/每周柱/累计柱三态脚注、
  热力图居中与趋势图全宽均通过。

## 2026-09-06 · 人格会话联动改道（修复「人格会话创建失败:not found」）

依据:用户报告切换主题时 toast「人格会话创建失败:Unexpected token 'o', "not found"
is not valid JSON」。实测复现:`POST /api/session.create` → HTTP 404 `not found`。

- **根因**:注入层 `01-persona.js` 自研 RPC(`fetch('/api/'+method)` + client-request
  信封)在 dsh 0.1.2-rc.1 已失效——该版本 RPC 走 WebSocket mux(`/api/remote.mux`,
  见 `dsh-api-gateway` `registerUpgrade`),HTTP `/api/*` 路由不存在 → 404;
  官方客户端经生成的 `ctx.remote.session.*` 代理调用(实测
  `dsh-client-ui-model-selection`: `ctx.remote.session.modelCatalog()`)。
- **修复(职责迁移,版本自适应)**:注入层不再自行 RPC——`01-persona.js` 改为派发
  `miasaki-persona-request` CustomEvent(detail.theme);`plugins/dsh-pet-panel/lib/client.js`
  (桌面插件,官方客户端上下文)监听事件,经 `ctx.remote.session.create({agentPreset,
  workspaceId?})` 创建,保留 localStorage(`miasaki.petSessions`)去重与主题化 toast
  (DSH 令牌配色);`inject` 增加 `remote.session`/`workspaces`。
- 触摸点:`themes/src/01-persona.js`、`plugins/dsh-pet-panel/{lib/client.js}`(已同步
  profile `node_modules`,哈希核对一致)、`README.md`、`injected/theme-init.js`(重生成
  64KB,令牌校验 + node --check 通过)。
- 验证:release 构建通过;验证点——切换主题后 toast 不再报错,「已创建『狂三』人格
  会话」;若插件升级缺失则静默降级(无 toast、无创建),不阻断主题切换。

## 2026-09-05 深夜 · 标题栏 v3:零占位叠加 + 窗控胶囊(修复「顶部切换按钮位置/被遮」)

依据:用户连续三轮反馈「窗口栏把对话会话布局切换按钮遮住了」「最主要的问题是按钮的
位置而不是整个窗口的风格」——v1 色带/v2.1 卡片式都对页面有 32px 布局侵入,把 DSH
会话头整行(标题行 + `role=tablist` 页签「对话/轨迹/用量」)压到顶带下方,按钮位置与
web 端不一致。本轮先做**布局取证**再动手(用户要求「先定位再改」):

- **取证结论**(读 `@deepseek-ai/dsh-client-ui-conversation` 包源码):会话头 =
  `<header>`(ConversationSessionHeader,`.header{padding:12px 28px 0 20px}`)→
  `titleRow`(`titleCluster`(flex:1:面包屑 + `conversation.session.header.actions`
  槽(后台任务等)) + `headerUtilities`(`conversation.session.header.utilities` 槽,
  Session 日志等))→ `tabs`(`role="tablist"`:对话/轨迹/用量)。全部为文档流定位;
  web 端 tabs 位于 y≈46,桌面端被 32px 下推后到 y≈78——位置被顶带挤掉。
- **v3 设计(用户批准)**:
  1. **零占位叠加**:删除 32px 顶带/卡片/#root 下推与 transform——页面回到 y=0,
     所有顶部控件与 web 端同位置(视觉与交互零侵入);
  2. **窗控胶囊**:右上角悬浮胶囊(主题徽章 + 最小化/最大化/关闭,半透明 +
     `backdrop-filter` 毛玻璃,悬停变实色),胶囊外 `pointer-events:none`,不挡页面;
  3. **顶行让位**:`#root header:has([role="tablist"]){padding-right:132px}`——
     会话头右侧(headerUtilities)为胶囊预留宽度(实测胶囊 ≈114px + 余量),
     Session 日志等左移,不再与悬浮胶囊叠压(与 VSCode 等自绘标题栏应用同款让位;
     初版 104px 不足,真机叠压后加宽至 132px;选择器锚定 `role=tablist`,
     DSH 升级时随 verify-themes 复核);
  4. **空白拖动**:document 级捕获 mousedown(y<36 且事件路径无交互元素——复用
     tauri 内置 drag-region 判定口径:可点击标签/contenteditable/tabindex/交互 role)
     → `plugin:window|start_dragging`;双击 → `internal_toggle_maximize`。
     页面按钮/页签/输入框照常点击,空白处拖窗;
  5. 主题标识移入胶囊(顶部左侧不再放任何东西,不碰侧栏 logo);右下角悬浮切换条保留。
- **清理**:删除各主题 `--ms-titlebar-bg`(+ fallback/@supports)与
  `#miasaki-titlebar` 顶缘高光规则;`prefers-reduced-motion` 去掉 tb-theme 引用;
  `06-titlebar.js` 重写为胶囊 + wireDragZone;`08-ready.js` 接线 wireDragZone。
- 触摸点:`themes/src/{03,06,08}`、`themes/{pure,zafkiel,kurkuriel}.css`、
  `src-tauri/injected/theme-init.js`(重生成 67KB,令牌校验 + node --check 通过)。
- 验证:release 构建(`tauri build --no-bundle`)通过;目检点——重启后「对话/轨迹/用量」
  页签回到 web 端位置、右上角胶囊不遮任何页面按钮、顶部空白可拖窗/双击最大化、
  三主题配色正确。

## 2026-09-05 深夜 · 用量页网格/区块边界可见性修复（token-monitor v0.3.3）

依据:用户截图反馈「用量界面的网格状不明显,各个区块的边界线不清晰」。取证 host
主题令牌:浅色模式下 `--dsw-alias-border-l1` 仅 `#0000000a`(4% 黑)、
`--dsw-alias-bg-layer-2` 与 layer-1 同为 `neutral-bluish-00`(纯白)——凡以这两个
令牌做「结构线/空格底」的地方在浅色主题下全部隐形:

- **区块边界**:卡片/总览五卡/hero/悬浮提示/按钮/输入框/chip 的 1px 边框(4% 黑
  肉眼不可见)→ 换插件内自派生 `--tokmn-border`(label-secondary 34% color-mix);
  模型列表/行分隔线 → `--tokmn-hairline`(20%,弱于区块边框一档)。
- **热力图网格**:空格与未来格底色原为 layer-2(白上白,整片空白仅右端有数据格
  可见)→ `--tokmn-cell-empty`(15%,GitHub 热力图空格观感),CSS 类与 `heatStyle`
  内联双处同步。
- **同类隐形顺手修**:趋势图横向网格线(零基线用 border 档、其余虚线用 hairline
  档)、环形图底环、上下文/限额进度条轨道、分段切换轨道、「未使用」图例 dot 的
  inset 描边,均从 layer-2/border-l1 换到对应派生档。
- 派生令牌挂在 `.tokmn-pane` 作用域,基于 `label-secondary` color-mix,深色主题
  (zafkiel/kurkuriel)下同样自适应可见;`color-mix` 需 Chromium 111+,WebView2 满足。
- 触摸点:`plugins/dsh-token-monitor/{lib/client.js, package.json}`。
- 验证:`node --check` 通过;目检点——浅色主题下五卡/各区块有清晰边线,Token 活动
  空格呈浅灰网格,趋势图有横向网格线与零基线,深色主题回归不变。
- 2026-09-06 实机目检通过(profile 重装 + host 重启后,playwright 无头 Edge 取证):
  浅色下五卡/卡片/hero/按钮/chip 边线清晰(`--tokmn-border` 34% 档像素级可见),Token
  活动空格呈浅灰网格(`--tokmn-cell-empty` 15%,371 格全着底),趋势图零基线 34% 实线
  + 25M/50M/75M 20% 虚线网格线可见,环形图底环/进度条轨道/分段切换轨道同步自适;
  深色下同档派生自 label-secondary 亮色、观感与改动前一致。附带实测:`var()`
  写入 SVG 呈现属性经 Chromium 152 正确解析(computed stroke 返回实际颜色)。

## 2026-09-05 深夜 · 标题栏 v2.1:内嵌卡片式(修复「顶带遮住页面顶部控件」)

依据:用户反馈「窗口栏把对话会话布局切换按钮遮住了」「窗口栏顶栏会遮住按钮」——
v2 的固定 32px 顶带 + `margin-top:32px` 推挤方案下,DSH 页面顶部控件(会话头部行/
切换类按钮,部分为脱离文档流的 fixed/sticky 定位)会被顶带压住或紧贴带底边被裁切;
同一页面在 web 端(无顶带)顶部控件位于页面自然顶部。v2.1 改为参考图中 MiniMax 的
「chrome 面 + 内容卡片」结构,从根上消除交叠:

- **chrome 面**:`body` 底色 = `--ms-titlebar-bg`(与顶带同色,见 v2)——顶带与四周
  留边是同一张表面,带与页面无第二层覆盖关系,页面永远在带的下方。
- **内容卡片**:`body #root{margin:38px 8px 10px;border-radius:12px;overflow:hidden;
  background-color:var(--dsw-alias-bg-base);box-shadow;transform:translateZ(0)}`:
  DSH 整体作为圆角白色卡片浮在 chrome 面上(侧栏/详情面板一并入卡),页面顶部控件
  在卡片内保持 web 端的自然位置与间距。
- **fixed/sticky 隔离**:`transform:translateZ(0)` 使 `#root` 成为其内部
  fixed/绝对定位后代的包含块——页面内任何脱离文档流的控件(含用户反馈的切换按钮)
  都会被定位到卡片内,结构上不可能出现在顶带下方;popover/菜单在卡片内照常工作
  (edges 处轻微裁切,可接受)。
- **顶带**:仍为 chrome 表面的一部分(左侧主题标识 + 右侧窗控),但不再与页面内容
  有任何上下层交叠——即使 DSH 升级引入新的 fixed 顶部元素,也无法越过卡片边界。
- 触摸点:`themes/src/03-switcher.js`(SWITCHER_CSS 的 body/#root/带规则)、
  `src-tauri/injected/theme-init.js`(重生成,68KB,令牌校验 + node --check 通过)。
- 验证:release 构建(`tauri build --no-bundle`)通过;目检点——三主题下顶部为
  灰 chrome 色带 + 圆角白色内容卡片,「对话/轨迹/用量」页签与头部控件在卡片内
  完整可见可点,web 端与桌面端顶部布局一致;窗控/拖动/关闭确认行为不变。

## 2026-09-05 晚 · 标题栏 v2:应用化「色带」(对齐 MiniMax Design 参考)

依据:用户给出 MiniMax Design 截图,要求「窗口栏能自然融合到主页面,像第二张图一样
差不多的效果,现在我们的桌面端还不行」。对照参考图像素取证:顶部菜单区采样 `#EFEFF2`、
页面底 `#FAFAFA` —— 参考实现是**全宽约 32px 的统一色带**(与页面同色系、略深一线),
菜单在带内左侧、窗控在带内右侧,带与页面零分界。v1 做法(色带 = DSH 基底令牌,与页面
零色差 + `::before/::after` 侧栏色块/详情分隔线模拟)在纯色/侧栏收起态下带完全隐形,
窗控像浮在页面上的裸图标,观感未达参考。v2 按参考重做:

- **标题带 = 应用 chrome 表面**(`themes/src/03-switcher.js` SWITCHER_CSS):
  `--ms-titlebar-bg` 由各主题定义,三主题均用 `color-mix` 以页面基底混少量分色
  (pure:`label-secondary`;kurkuriel:枪铁 `#6a6159`;zafkiel:蓝灰 `#d6cfe4`)→
  亮色主题略深一线、暗色主题略亮一线(≈12~16% 分量);`@supports` 守卫 + 各主题
  显式 fallback 色,保证 color-mix 不可用的环境回退到近似旧观感而非透明。
  移除 `::before`(侧栏色块)/`::after`(详情分隔线)与 `data-details-open`/`data-local`
  规则——不再依赖 DSH DOM 网格几何(见 ARCHITECTURE 契约废弃)。
- **主题文字常显**:左侧品牌徽 + 主题名/副标题即「应用级内容」(对齐 MiniMax 菜单位),
  不再随侧栏收起淡出;收起态规则与 `data-sidebar-collapsed` 删除。
- **窗控升级**:SVG 10px→12px,按钮 28px 命中区、hover 圆角 999px→8px(Win11/Fluent
  手感,原圆形贴角偏「浮空」);关闭 hover 红色保持;拖动/双击最大化/最大化图标同步
  行为不变。
- **清理与结构性变更**:
  - `themes/src/06-titlebar.js`:删除 `data-local` 标记与 `syncTitlebarGeometry()` 调用;
  - `themes/src/07-dialog-geom.js`:删除几何同步块(ResizeObserver、多信号收起判定、
    诊断写 diag 尾两位),文件名改 `07-dialog.js`(职责=关闭确认弹窗);
  - `themes/src/02-core.js`:hash `diag` 尾两位固定 `.0.0`,注释同步;
  - `themes/src/08-ready.js`:巡检去掉 `syncTitlebarGeometry()` 调用;
  - `themes/src/MANIFEST.json`:order 更新(07-dialog.js),note 标注 slices 行段为
    legacy 切分参考(运行时与 legacy runtime.js 已非逐字节一致);
  - `themes/{pure,zafkiel,kurkuriel}.css`:新增 `--ms-titlebar-bg`(+ fallback);
  - 重生成 `src-tauri/injected/theme-init.js`(68KB):`npm run gen-init` 令牌校验通过、
    `node --check` 语法通过、grep 无残留旧符号。
- 触摸点:`themes/src/{02,03,06,07-dialog.js,08}`、`themes/{pure,zafkiel,kurkuriel}.css`、
  `themes/src/MANIFEST.json`、`design/ARCHITECTURE.md`、`README.md`。
- 验证:沙箱内无页面渲染手段(无头 Edge 被命名管道限制,同 verify-themes TODO)→
  release 构建经 `tauri build --no-bundle`(产物 `target/release/miasaki.exe`);
  视觉验证点:重启桌面端后三主题顶部均为与页面同色系的 32px 色带,左侧主题标识常显、
  右侧窗控 8px 圆角 hover;拖动/双击最大化/窗控按钮/关闭确认弹窗/最大化图标同步
  与 v1 行为一致。

## 2026-09-05 · 标题栏与主界面融为一体（Win11 Mica + 圆角 + 零分界）

依据:用户「怎么把桌面端窗口栏和主界面融为一体做到一块」。

- **架构确认**（只读盘点，无改动）:窗口已 `decorations(false)` 无边框;自绘 32px
  `#miasaki-titlebar`（`themes/src/06-titlebar.js`）与 DSH 主界面的融合此前靠令牌对齐
  （背景 `--dsw-alias-bg-base`、`::before` 侧栏色块 `--dsw-specific-sidebar-fill`、
  `::after` 详情分隔线 `--ms-details-left` + ResizeObserver 帧级几何同步,
  `themes/src/07-dialog-geom.js`）。剩余缺口:直角窗口、标题栏独立色带/装饰底线分界、
  无材质纵深。
- **窗口层**（`src-tauri/src/main.rs` + `Cargo.toml`）:
  1. `.shadow(true)`:Win11 无边框窗口恢复 DWM 圆角 + 阴影 + 1px 描边（tauri 官方文档确认
     `set_shadow` 行为——注明:对接验证过本地 tauri 2.11.5 源码,shadow 语义与 2.9.5
     文档一致）;
  2. `.background_color(0,0,0,0)`:WebView2 默认背景透明（loading.html 自带实色渐变,
     无加载期白闪）;
  3. 新增 `apply_mica()`:直调 DWM `DwmSetWindowAttribute(DWMWA_SYSTEMBACKDROP_TYPE=38,
     DWMSBT_MAINWINDOW=2)`（windows-sys 0.59 已确认常量;hwnd 经 tauri `hwnd()` 字段
     访问,零新增依赖）。**不用 tauri `set_effects` 的原因**:其内部把 window-vibrancy
     错误吞掉（`let _ =`）,无法探测 Win10 回退;DWM 直调按 HRESULT 判定——失败时
     `set_background_color` 回退主题实色底,避免页面半透明处露出 tao 默认白底。
- **主题层**（`themes/{zafkiel,kurkuriel,pure}.css`,经 `build-init.mjs` 重生成
  `src-tauri/injected/theme-init.js`）:
  - zafkiel:`--dsw-alias-bg-base` .86→.8,新增 `--dsw-specific-sidebar-fill:
    rgba(18,16,25,.8)`(此前侧栏实色,不透 Mica);
  - kurkuriel:bg-base .88→.93(亮主题防系统暗色 Mica 偏灰),新增 sidebar-fill
    rgba(252,250,248,.93);
  - 三主题删除 `--ms-deco-line`(标题栏装饰底线)→ 标题栏与主界面零分界;
    zafkiel/kurkuriel 的 `box-shadow` 底部内线去掉,仅留窗口顶缘 1px 高光;
  - pure 保持原版实色(不覆盖 DSH 令牌的设计原则),Mica 仅 zafkiel/kurkuriel 透出。
- **验证**:`cargo check` 通过;`npm run gen-init` 令牌校验通过(73KB);`npm run verify`
  需 CDP 运行时(target 未启动,留给 `tauri dev` 后执行)。
- 触摸点:`src-tauri/src/main.rs`（shadow/Mica/透明底）、`src-tauri/Cargo.toml`
  （Win32_Graphics_Dwm feature）、`themes/*.css` + `src-tauri/injected/theme-init.js`。
- 验证点:用户 `npm run tauri dev` 后——Win11 窗口有圆角/阴影;zafkiel 下标题栏与
  主界面无分界线,窗口边缘透出系统 Mica 材质(主题色盖在其上);切换 kurkuriel 观感
  一致(略实);pure 保持原版。Win10 用户:无圆角/Mica,回退实色底,功能不受影响。

## 2026-09-05 · 修复:「桌面端黑屏」——dsh web 鉴权 cookie 失效自动恢复

依据:用户「桌面端打不开了」，排查确认主窗口黑屏（进程/桌宠/素材服务均正常）。

- **根因链**（全程证据见 `_refs/scripts-archive/diag-2026-09-05-black-screen.md`）:
  1. 今日 dsh 平台适配 0.1.2-rc.1 期间多次重启（17:39/20:43/21:31），17:54
     升级重写了 `~/.dsh/.credentials.yaml` 里 `client-connection/browser-session`
     的签名 secret；
  2. dsh web 鉴权 = 进程级 launchToken 换**secret 签名 cookie**（`dsh-auth-*`，
     `dsh-client-connection` BrowserAuth）。secret 轮换后桌面端 WebView2 里的旧
     cookie 全部失效；
  3. 桌面端再启动 → `GET /` 401（`dsh web authentication required`）→ 纯文本
     错误页在深色窗口背景下呈现为**黑屏**（仅注入标题栏/水印可见），且 loading
     流程对 401 无任何恢复分支；
  4. 排查中一度被 DSH 沙箱文件系统视图误导（Program Files 下 WebView2 目录对
     沙箱不可见），最终经 UAC 管理员视角与 WebView2 对照实验（MIASAKI_REMOTE 指向
     microsoft.com 渲染正常）排除 WebView2/驱动问题。
- **修复**（`themes/src/00-boot.js`，D1 运行时新增职责「鉴权 cookie 注入」）:
  3080 页面加载时用持久 secret（硬编码于注入脚本，见 TODO 的自动化改进项）经
  Web Crypto 动态签 30 天 `dsh-auth-*` cookie（v1.HMAC-SHA256 格式与
  dsh-client-connection 一致），检测到 401 纯文本页后延迟 `location.reload()`
  （延迟 400ms 因 init script 运行于 document_start、body 未就绪）。
- **验证**:debug 版经 UAC 启动实测——注入前窗口区域亮像素 4.4%（黑屏），注入后
  58.1%（DSH 界面正常）；窗口内容经 MiMo 视觉模型确认恢复会话视图。
- **触摸点**:`themes/src/00-boot.js`（运行时新增分片逻辑，经 build-init 重生成
  `src-tauri/injected/theme-init.js`）；`src-tauri` 需 `cargo build --release` 并
  用 `target/release/miasaki.exe` 替换 `dist/Miasaki.exe`（用户快捷方式目标）。
- **验证点**:双击 `Miasaki-dsh` 快捷方式 → 主窗口显示 DSH 会话页（无黑屏）；
  `pet.log` 出现 `asset-server listening` + `hash-diag`。

## 2026-09-05 · 修复:用量 Tab 映射对话页列宽调节（token-monitor v0.3.2）

依据:用户「用量界面会映射对话页面的对话框大小调节」。

- **根因**（查 DSH `dsh-client-ui-conversation` bundle 确认）:会话页两侧列宽拖拽
  手柄（`[data-width-handle]`，调对话页内容列 + 输入框宽度，持久化
  `localStorage dsh.conversation.contentWidth`，实测用户已拖到 760）与底部输入框
  都挂在 `ConversationRoot` / 滚动容器层——**视图区之外**，三个 Tab 共享；输入框
  卡片 `max-width` 派生自 `--dsh-chat-content-width`（= 拖拽偏好经
  `resolveContentWidth` 夹紧）。于是对话页拖宽 → 用量页输入框跟着变（映射），
  用量页两侧的隐形 `col-resize` 条误拖也会改写对话页列宽。
- **修复**（纯 client 半 CSS，v0.3.2）:用量 Tab 激活期间
  `[data-phase]:has(.tokmn-pane) [data-width-handle] { display:none }` 隐藏两侧
  手柄；`[data-conversation-scroll]:has(.tokmn-pane)` 重声明
  `--dsh-chat-content-width` / `--dsh-composer-card-max-width` 回 DSH 默认档
  `clamp(680px, 64% 列宽, 920px)`（表达式须与 ConversationRoot 回退值一致），
  输入框不再跟随拖拽偏好。style 随用量视图挂载/卸载，切走即整体恢复。
- **验证**:DevTools 实测注入——注入前 `contentW: 640px / composerMax:
  calc(640px+32px) / handles: 2`，注入后 `handles: ["none","none"] / cardW: 680`
  （默认档），选择器与变量链路全部生效；临时注入即删，未留残留。
- 触摸点:`plugins/dsh-token-monitor/{lib/client.js, package.json, README.md}`。
- 验证点:`node --check` 通过;Windows 机需 profile 目录重跑 `pnpm install`（或
  等价拷贝）+ 重启 host 后目检:用量 Tab 两侧拖拽条消失、输入框宽度不随对话页调节。

## 2026-09-05 · 官方 dsh 0.1.2-rc.1 适配（三插件 + canvas 盘点）

依据：官方 dsh 升至 0.1.2-rc.1（npm latest，本机 host 已更新），用户要求评估插件适配面。

- **逐项 API 对照结论（全部兼容，无需改代码）**：profile bundles / `dsh.bundle.patch`
  （insert 格式）、`dsh.client.platform: "web"` + `exports["./client"]`、
  `window.__ModuleLoader__.load`、`settings.get(ns)/update(ns, patch)`（新增可选
  `expectedRevision`）、`webServer.register({kind, path, handler})`、`sessions.get`、
  `sessionProjections.snapshot`（tokenUsage/contextPressure/contextBreakdown/sessionStats
  字段名逐一对上）、`tokenMeter.measure`、`llm/stream`（usage 字段）、`tools/result`、
  `~/.dsh/.agent-presets/*/agent.cordis.yml` 的 `agentOptions` 三行结构。
- **实测**：`/dsh-token-monitor/heatmap` 与 `/canvas/` 在 0.1.2 host 上 200 正常；
  `/freepool-api/status` 曾返回空平台列表，根因是 `llm-pi-ai` settings 节整体
  校验失败（0.1.2 `assertServiceable` 拒绝 catalog 不认识的模型 id 且路由未声明
  `api`/`baseURL`，opencode 平台首当其冲）→ llm-pi-ai 注册 fiber failed →
  `settings.get('llm-pi-ai')` 无记录。`settings.yaml` 中 opencode 已补
  `api: openai-completions` + `baseURL`，官方 schema 校验全绿；**host 重启后
  llm-pi-ai 重新挂载、免费模型池平台列表恢复**（watcher 不复活 failed fiber）。
- **变更**：三个插件 `peerDependencies` 对齐 `@deepseek-ai/cordis ^4.0.2`、
  `dsh-settings/dsh-host-webserver ^0.1.2-rc.1`；`@miasaki/dsh-canvas` 删除
  `dsh.client.inject: ["@deepseek-ai/dsh-client-runtime"]`（0.1.2 已无此包，幽灵依赖）。
- **诊断脚本**（用后即删，未归档）：`_refs/scripts-archive/diagnose-llm-pi-ai-schema.mjs`、
  `repro-llm-pi-ai-mount.mjs`、`migrate-settings-llm-pi-ai.mjs` —— 用官方
  `llm-pi-ai` Config/apply 复现校验报错（opencode 模型缺 api/baseURL）。
- 验证点：profile 目录重跑 `pnpm install` + **重启 host** 后，GUI「设置 → 免费模型池」
  平台列表恢复 6 平台；「用量」Tab 与桌宠面板目检正常。

## 2026-09-05 · 修复:账本重启翻倍污染 + 账本重置（token-monitor v0.3.1）

依据:用户「用量显示有问题，数据失真」。

- **根因（唯一）**:`loadLedger()` 复用 `addToLedger()`，把磁盘载入的历史存量
  也塞进 `pending` 落盘队列，5s flush 后原样追加回 `usage-log.jsonl` ——
  **每重启一次 host，账本精确翻倍**（`addToLedger` 增 `toPending` 参数，
  载入路径传 `false` 只进内存聚合）。文件证据:全部 session 行呈精确 ×2ᵏ
  几何序列（如 55944→111888→223776→447552），与用户当天反复重启 host 的
  节奏吻合;旧会话行达千亿级即多次重启的指数重放。
- **排除项（查 dsh 源码确认，不改）**:`llm/stream` waterfall 下 DeepSeek 适配器
  的 `usage` chunk 在 `[DONE]` 哨兵处仅 yield 一次（每请求全量口径，`pendingUsage`
  覆盖式暂存），流式逐 chunk 累加语义无误;`TokenUsage` 各字段互斥
  （inputTokens=未缓存输入，billed input=三段之和），账本四段累加无双计。
- **配套**：新增 `POST /dsh-token-monitor/reset` 清空账本（内存 + 文件，
  限额保留）;UI「今日用量」卡标题行加「重置账本」按钮（confirm 确认，
  成功后立即刷 summary + heatmap）;热力图轮询 load 挂 ref 供重置后即时刷新。
- **数据修复**：被污染的 `usage-log.jsonl` 已删除（真实值不可恢复，
  config.json 不存在无损失）;重启 host 后从零重计。
- 触摸点:`plugins/dsh-token-monitor/{lib/index.js, lib/client.js,
  cordis.patch.yml, package.json, README.md}`;验证脚本同步扩展并归档
  `_refs/scripts-archive/test-token-monitor-v030.mjs`。
- 验证点:`node --check` 通过;mock 测试 33 项全过（新增「载入不回写：重启后
  文件行数稳定」与 reset 全链路「归零→保留限额→文件删除→从零重计」）;
  Windows 机需 profile 目录重跑 `pnpm install` + 重启 host 后目检数字回归合理。

## 2026-09-05 · 「用量」Tab 补全可视化（总览五卡 / 年热力图 / 每日趋势 / 模型用量占比，token-monitor v0.3.0）

依据：用户「热力图、趋势图、用量图什么的也都要有」（继续对照 ZCode 用量面板三截图）。

- **总览五卡**（ZCode 头部统计行同构）：累计 Token 数 / 峰值 Token 数（单日）/
  最长聊天时长 / 当前连续天数 / 最长连续天数；大数中文单位（7亿 / 3.3亿）。
- **Token 活动年热力图**（GitHub 风格，周一对齐 ~52 周、月标签在底部）：每日 /
  每周 / 累计三态切换（周/累计为客户端从每日数据推导的整周高格），品牌色分档
  深浅，悬浮富提示（日期 + tokens + 轮消息）。
- **时间范围（近 7 日 / 近 30 日，趋势与占比共用）**：每日 Token 趋势图为按模型
  多序列平滑曲线（Catmull-Rom→贝塞尔手写 SVG，图例点选显隐、悬浮十字 + 当日各
  模型明细，配色按 30 天总量排名分配、切范围颜色稳定）；模型用量环形图（中心
  范围总量 + 右侧模型列表 tokens/百分比）。全部纯 SVG/CSS，无新依赖。
- **账本扩展（host 数据面）**：保留窗 8 天 → 380 天（撑热力图年视图）、尾部解析
  4MB → 8MB；条目增 `calls`（当日实报次数 ≈ 轮消息）与 `type:'span'` 会话活跃
  跨度快照（min/max 合并、推进 ≥60s 才落盘 → 支撑「最长聊天时长」）；`/summary`
  增 `stats`（累计/峰值/跨度/连续天数），`trend` 扩为 30 天且每日带按模型明细
  （趋势图与环形图共用）；新路由 `GET /dsh-token-monitor/heatmap` 稀疏每日账单
  （client 60s 轮询，不拖累 3s 主轮询）。
- 原「近 7 天迷你柱图」移除（被大趋势图取代）；今日用量卡保留并加轮消息分项；
  上下文剩余 hero 与既有明细区顺延至可视化区块之后。
- 触摸点：`plugins/dsh-token-monitor/{lib/index.js, lib/client.js, package.json,
  README.md}`、`README.md`；一次性验证脚本归档
  `_refs/scripts-archive/test-token-monitor-v030.mjs`。
- 验证点：`node --check` 两文件通过；mock 测试 25 项全过（host 账本聚合 / 统计 /
  三路由 / 5s 节流落盘跨重启持久化 + client shim 空数据与造数两遍渲染）；Windows
  机需 profile 目录重跑 `pnpm install` + 重启 host 后目检三块新可视化。

## 2026-09-04 · 双线优化 P0–P2（运行时拆分 / 桌宠模块化 / Fleet 指示器）

依据：双线并进 + 中度重构 + 桌宠恢复 Fleet 指示器。

- **D1 注入运行时拆分**：`themes/runtime.js` 1100 行按序切 9 片
  `themes/src/{00-boot,01-persona,02-core,03-switcher,04-deco,05-sensors,06-titlebar,07-dialog-geom,08-ready}.js`
 （拼接与 legacy 逐字节一致）+ `src/README.md` 分片说明；
  `scripts/build-init.mjs` 按 `src/MANIFEST.json` 拼接，缺 src 时回退 legacy；
  `npm run gen-init` 与令牌校验已验证通过，产物语法 `node --check` 通过。
- **D2 桌宠模块化 + fallback**：`src-tauri/src/pet_native.rs` 转 facade，
  实现入 `src-tauri/src/pet_native/{config,ffi,image,model,persist,window}.rs`
 （`#[path]` 子模块，`main.rs` 零改动）；stub harness `cargo check` 零错误；
  新增 `Frames::kurumi_row` 回退链（请求行→idle→wave→jump→run→首个可用，
  修复旧代码回退后用请求行名重查致空白）+ whale/inverse 缺行回退 idle；
  单测 `fallback_chain` 通过。Windows 机仍需 `npm run tauri build` 终验（链接）。
- **D3 GDI 兜底 + smoke 三用例**：`present()` 改 `&mut`，ULW 连续失败计数
  （首失败 + 每 300 次日志，10 连败销毁表面）+ 表面无效每 ~30 compose 重试重建
  （`create/destroy_present_surface`，创建期复用同一函数）；`scripts/smoke-test.ps1`
  新增 §0b 三用例 WARN 预检（dsh 未安装/3080 被非 DSH 占用/单实例冲突，跨平台探针）。
- **D4 令牌漂移报告**：`scripts/diff-tokens.mjs`（`npm run tokens:diff`），
  缺失复述 + static 死覆盖告警（alias 融合引用单列忽略）；现况零缺失零死覆盖。
- **X2 Fleet 指示器**：`PetShared` 增 `fleet_running/fleet_alert` + `set_fleet`；
  `main.rs` 脉冲看门狗（环境变量 `MIASAKI_FLEET_PULSE`，2s 轮询 pulse v2，
  未设静默关闭）；compose 优先级 fleet 告警 > waiting > fleet 运行中 > busy > intensity
 （告警=failed 行 + NEED_APPROVE 常驻气泡，运行中=work 立绘 + BUSY 常驻气泡，
  kurumi 不原地跑步；指示期间禁散步）。联动契约见
  `dsh-miasaki-shared-docs/cross/ab-linkage-pulse-v2-2026-09-04.md`。
- 触摸点：`themes/src/`、`scripts/build-init.mjs`、`scripts/diff-tokens.mjs`、
  `scripts/smoke-test.ps1`、`src-tauri/src/pet_native.rs`、`src-tauri/src/pet_native/`、
  `src-tauri/src/main.rs`、`package.json`、`README.md`。
- 验证点：`npm run gen-init` + `node --check` 注入产物；harness `cargo check`
  零错误 + `cargo test fallback_chain` 通过；`npm run tokens:diff` 无漂移；
  fleet `node workers/validate-bus.mjs --strict` 通过；Windows 机补
  `npm run tauri build` + smoke 全绿 + 设变量后跑 pulse 看桌宠切换。

## 2026-09-03 · 优化:「用量」Tab 参照 ZCode 用量面板重构(UI + 数据面)

依据:用户「优化本项目'用量'页面,参考 zcode 的用量页面设计面板」。

- **设计语言对齐(ZCode 用量面板)**:由"已用视角"翻转为**剩余视角优先**——
  1. 上下文剩余 hero(大字号剩余% + 全宽分段条**分母 = contextWindow**(原实现
     以已用和为分母,看不到未使用段)+ 未使用图例;已用超窗时以已用和为分母、
     剩余归零);2. 阈值 45/75/95% 三档变色(success→brand→warn→error,ZCode 分档
     惯例);3. "更新于 HH:MM:SS" as-of 时间戳替代静态刷新文案。
- **数据面新增跨会话账本**(DSH 走 API Key 无配额接口,ZCode 的限额视角只能
  本地建账):host 半在 `llm/stream` 累计处双写——`ledgerDays`(内存聚合权威,
  仅最近 8 天)+ `pending`(增量);5s 节流追加写 `usage-log.jsonl`,`process.on('exit')`
  同步 flush 兜底;启动载入最近 8 天(文件 >4MB 只解析尾部、丢弃不完整首行)。
  账本与实时明细**同口径**(同为 chunk.usage 增量累计,不引入新偏差)。
- **限额配置**:`config.json`(`{dailyTokenLimit: number|null}`),新路由
  `GET|POST /dsh-token-monitor/config`(`{ok, error}` 包装对齐 dsh-free-model-pool);
  summary 路由向后兼容扩展 `ledger{today,trend,since}` + `config` 字段。
  数据目录优先宿主插件数据服务,否则 `~/.dsh/plugins-data/dsh-token-monitor/`。
- **UI 重构**(client 半,`tokmn-*` 令牌化):上下文剩余 hero → 今日用量卡
  (账本累计大数字 + 限额进度条/就地设置(K/M 单位) + 近 7 天纯 CSS 柱图,今日柱
  品牌色)→ 统计卡组 → 性能小卡(TTFT/解码耗时/解码速度 tok·s⁻¹/模型与工具耗时,
  由原独立小卡降级合并)→ 按模型明细/工具徽章(结构保留)→ 三通道口径脚注。
  舍弃成本估算(定价表易过时,用户确认不做)。
- 触摸点:`plugins/dsh-token-monitor/lib/index.js`、`lib/client.js`、
  `package.json`(v0.2.0)、`README.md`(插件+desktop 目录树注释)。
- 验证点:profile 目录重跑 `pnpm install`(file: 依赖不自动跟随源码)并重启
  host 后——hero 阈值色分档;发起对话 3s 内今日累计增长;设置/清除限额生效;
  `usage-log.jsonl` 行合法;**重启 host 后今日累计仍在**;趋势图 7 柱含今日;
  三主题 × 明暗无样式破损。

## 2026-09-01 · 修复:启动页左上角闪烁黑块

依据:用户反馈「启动页左上角闪烁黑块」。

- **根因**:标题栏 `::before` 模拟侧栏色块的回退色为深色 `#1e1a27`
  (`background:var(--dsw-specific-sidebar-fill,var(--dsw-alias-bg-base,#1e1a27))`)。
  `--dsw-specific-sidebar-fill` 是 DSH 页面自身的令牌,DSH 样式加载完成前无值 →
  色块按回退色渲染成 280px×32px 深色块,悬在左上角;DSH 渲染完成后令牌生效变
  主题色 → 视觉上"闪烁黑块"(亮色主题尤其明显)。
- **修复**:
  - `themes/runtime.js`:`::before` 回退色改 `transparent`——DSH 令牌未就绪时
    不显示色块,DSH 渲染完成后色块与侧栏同时出现,无缝衔接;
  - `src-tauri/src/main.rs`:主窗口 `background_color` 随主题设置(kurkuriel 浅色
    #f7f4f1 / 其余深色 #0c0b11),页面加载期(loading → DSH 渲染完成前)底色不再
    是默认白底,消除深色注入层悬在白色页面上的反差闪烁。
- 触摸点:`themes/runtime.js`、`src-tauri/src/main.rs`、
  `src-tauri/injected/theme-init.js`(build-init 重新生成)。
- 验证点:重启桌面端(深/浅主题各试一次)——启动到 DSH 渲染完成的整个过程,
  左上角不再出现深色块闪烁,页面加载期无白底反差。

## 2026-09-01 · 修复:启动界面画面不统一（IS_LOCAL 判定回归）

依据:用户反馈「启动界面又出了小问题」。

- **根因**:`IS_LOCAL` 判定回归——2026-08-29 曾修复(Windows 上 Tauri 2 本地页
  协议为 `http://tauri.localhost`,单协议判定 `location.protocol === 'tauri:'`
  恒 false → 本地页出现重复标题栏 + 切换条,即当时的「画面不统一」),后于重构
  中丢失。回归后果:启动页被当作远程页,右下角主题切换条、主题水印、光晕、
  标题栏左侧 280px 模拟侧栏色块全部出现在启动画面。
- **修复**(`themes/runtime.js`):
  - `IS_LOCAL` 恢复 protocol + hostname 双重判定(`tauri:` / `tauri.localhost`);
  - `buildTitlebar` 不再因 IS_LOCAL 跳过(本地页同样需要拖动区与窗口按钮),
    本地页构建时打 `data-local` 标记,CSS 隐藏模拟侧栏/详情分隔线
    (`::before/::after`),标题栏保持纯净;
  - `buildSwitcher` 加 IS_LOCAL 拦截,巡检同步加条件(本地页无切换条);
  - 水印/光晕原有 IS_LOCAL 拦截恢复生效;`wireMaxState`/`requestMaxState`
    移出 `!IS_LOCAL` 块(本地页窗口按钮状态同样需要同步)。
- 触摸点:`themes/runtime.js`、`src-tauri/injected/theme-init.js`(build-init 重新生成)。
- 验证点:重启桌面端——启动画面仅标题栏(左侧无侧栏色块/分隔线)+ 居中纹章,
  无右下角切换条、无水印/光晕;标题栏三按钮同 SVG 线形、最大/还原同步;
  进入 DSH 页后装饰层完整(切换条/水印/光晕/侧栏色块)不受影响。

## 2026-09-01 · 修复:侧栏收起/展开时标题栏切换不连贯（帧级同步 + 过渡动画）

依据:用户反馈「左上角切换不连贯、视觉不统一」。根因:DSH 侧栏收起/展开是 CSS
动画,而标题栏几何此前靠 1s 巡检 + `display:none` 瞬间切换——动画播完文字才
突然消失/出现,节奏滞后且生硬。

- **ResizeObserver 帧级同步**:`syncTitlebarGeometry` 找到布局容器后,对首列元素
  (sidebarCol)挂 ResizeObserver——收起/展开动画期间轨道宽逐帧变化,RO 每帧驱动
  标题栏几何(`--ms-sidebar-w`/`--ms-details-left`/文字状态),与 DSH 动画完全
  同步;容器缓存(`_frameCache`,isConnected 失效重扫)避免动画期间每帧全量
  querySelector;1s 巡检降级为兜底(重建/重绑定/RO 不可用环境)。
- **文字过渡动画**:`#tb-theme`/`.tb-sub` 的收起态由 `display:none` 改为
  `opacity/max-width/margin` 过渡淡出(0.18s),原 `.tb-title` 的 flex gap 改为
  子元素 margin 承担(收起态 margin 归零,无残留空隙);prefers-reduced-motion
  下禁用过渡。
- **收起判定方向驱动**:RO 逐帧采样下,收窄方向第一帧即置 `data-sidebar-collapsed`
  (文字随收起动画同步淡出)、展开方向立即恢复(文字随展开动画同步淡入);无方向
  变化时按隐藏/归零/窄于 100px 稳态兜底。
- 触摸点:`themes/runtime.js`、`src-tauri/injected/theme-init.js`(build-init 重新生成)。
- 验证点:真机验证——收起侧栏时标题栏文字与侧栏动画同步淡出、展开同步淡入,
  色块分隔线逐帧贴合,无滞后跳变。

## 2026-09-01 · 修复:窗口按钮统一 SVG 化 + 最大化状态同步 + 侧栏收起判定加固

依据:用户反馈「左上角问题依旧」(排查为只重启旧 EXE——注入脚本编译期嵌入二进制,
未重建即不生效);另三个窗口按钮(–/□/✕ 字符)大小不一、视觉不统一。

- **按钮 SVG 化落地**:`TB_ICONS` 四枚 10×10 视口内联 SVG(stroke-width 1、
  currentColor、圆头端帽、Fluent 线形)——最小化=横线、最大化=圆角方框、还原=错位
  双框、关闭=对角叉;CSS 统一 `.tb-btn svg` 描边样式,三按钮视觉重量一致。
  2026-08-29 记录的「SVG 化」从未真正落地(远程页无 IPC 权限,wireMaxState 架构
  上走不通),本次按新通道重做。
- **最大化↔还原同步(新通道)**:远程页 capability 只授 start-dragging → 不走
  `__TAURI__` IPC,改 Rust eval 派发 CustomEvent `miasaki-max-state`(与桌宠状态
  推送同构):main.rs 新增 `push_max_state` + on_window_event Resized 150ms 防抖 +
  页面 load 后延迟推 + hash cmd=want-max 请求重推;runtime.js 监听事件切换图标,
  标题栏被重渲染重建/推送丢失时 10s 间隔请求兜底;非 Tauri 浏览器预览点击本地翻转。
- **侧栏收起判定加固(多信号)**:信号 A grid 轨道声明 / B 首列实测宽 / C
  `[class*="sidebar"]` 元素可见性,宽度采用 B>A>C(实测优先,含 0);收起判定 =
  C 隐藏或零宽 / 实测或轨道归零 / 窄于 100px(DSH 展开态侧栏 ≥100,固定阈值
  优于相对基线——用户拖窄侧栏不误判)。比单一轨道解析抗 DSH 布局演进。
- **可观测闭环**:hash diag 尾追加 `sidebarW.collapsed`,Rust watchdog diag 变化
  时落一行 `hash-diag` 日志 → 托盘「导出诊断」可见,同类问题可远程定位不再靠猜。
- 触摸点:`themes/runtime.js`、`src-tauri/src/main.rs`、
  `src-tauri/injected/theme-init.js`(build-init 重新生成)。
- 验证点:cargo check/build --release 通过;真机验证——三按钮同尺寸同粗细;最大化
  (点击/Win+↑/双击标题栏)后按钮变「还原」;收起侧栏左上角只留图标且色块对齐。

## 2026-09-01 · 修复:侧栏收起后标题栏主题文字与窗口栏不协调

依据:用户反馈 DSH 左侧边栏收起后,自绘标题栏左上角的主题名/副标题文字仍
横跨在窗口栏上,与收窄的侧栏区错位、观感不协调。

- **收起态藏字**:`syncTitlebarGeometry` 解析到侧栏轨道宽为 0 或窄于 120px
  (展开态默认 280px)时,给标题栏打 `data-sidebar-collapsed`,CSS 隐藏
  `#tb-theme`/`.tb-sub`,仅留 20px 主题图标;`::before` 模拟侧栏分隔线同步
  透明,与收起后的页面布局对齐。
- **几何残留修复**:轨道声明值解析去掉 `>0` 过滤(0px 直接应用)——此前侧栏
  收起为 0px 时 `--ms-sidebar-w` 残留旧宽 280px,标题栏侧栏色块与页面错位;
  首列实测兜底同样直接采用含 0 值。
- **图标悬浮提示**:标题栏徽记加 `title`(主题名 · 副标题),收起态文字隐藏后
  悬停图标即可知当前主题。
- 触摸点:`themes/runtime.js`、`src-tauri/injected/theme-init.js`(build-init 重新生成)。
- 验证点:桌面端重启后收起/展开左侧边栏——收起态左上角仅主题图标(悬浮见提示),
  展开态文字恢复;标题栏侧栏色块与页面侧栏始终对齐。

## 2026-08-30 · 新增:DSH 会话视图「用量」Tab(dsh-token-monitor 部署级插件)

依据:用户要求 DSH Web GUI 在「对话/轨迹」旁新增 token 监控入口(工具/模型/用量)。

- **动态插件探针 → 部署级插件落地**:先以动态 Cordis 插件(probe pkg-1..5,正式器
  pkg-6/7 UI)探明:① `llm/stream` options 含 sessionId/provider/model,chunk
  `{type,usage}` 实报 `inputTokens/outputTokens/cacheReadTokens/reasoningTokens`;
  ② `tools/result` exec.name/agent.id;③ 官方 `sessionProjections` 已有
  `tokenUsage/contextPressure/contextBreakdown/sessionStats` + `tokenMeter.measure`
  总口径(全历史、跨重启)。因 **dynamic list 槽条目 priority 由宿主强制分配且
  恒低于内置**(`allocatePriority: --nextPriority`,非 chain 槽不可覆盖),动态
  `conversation.view` Tab 恒排最左、无法经 order 置于轨迹右侧 → 定稿为
  **profile bundle 部署级插件**(与 ui-trajectory 同层,bundle 插件 priority 正常,
  order 15 生效于轨迹右侧)。
- **产物**:`plugins/dsh-token-monitor/` —— package.json(dsh.bundle.patch +
  dsh.client web)、cordis.patch.yml(insert)、host `lib/index.js`(llm/stream
  waterfall 透传包装 + tools/result + webServer 精确路由
  `GET /dsh-token-monitor/summary?sessionId=…` 返回官方聚合+实时明细)、
  client `lib/client.js`(手写 `window.__ModuleLoader__.load` bundle,主题令牌
  化 UI,3 秒轮询)。
- **接线**:`%USERPROFILE%\.dsh\profiles\web\package.json` dependencies+bundles 加
  `dsh-token-monitor`(file:),profile 目录 `pnpm install` 完成;**需 host 重启(重建
  web bundle 图)后生效**。
- **清理**:动态插件 `tokmn-1`(pkg-1..7)已 `cordis_stop`(定义保留以备回滚);与
  部署版同 id `token-monitor` 的重复注册冲突已消除。
- 触摸点:`plugins/dsh-token-monitor/`(新增)、
  `%USERPROFILE%\.dsh\profiles\web\package.json`、README.md(目录树+插件章节)。

## 2026-08-30 · 优化:桌宠边缘噪点修复 + 总指挥工作动态 + 权限申请提示

依据:用户「桌宠边缘有噪点,也不显示工作状态或提示权限申请」。

- **噪点根因**(已核实源码,见 `dsh-miasaki-shared-docs/cross/ab-linkage-pet-fleet-status-2026-08-18.md` 现状盘点):
  1. 运行时 `pet_native.rs` 对像素**零过滤**(`a>0` 即上屏,`load_png` 整数预乘截断 ≤1 级偏暗);
  2. 素材端清理粗糙:`cut-frames.mjs` kurumi 切格完全不清理、whale `stripGreenEdge`
     只杀绿色主导像素(非绿色半透明光晕满 alpha 残留);
  3. `inverse-states.mjs` 人造 2px alpha=150 环带且颜色是残留底色(噪点本体);
  4. 叠加 `blit_center_bottom` 非整数最近邻缩放(208→270 ×1.298)把单点杂色撕成锯齿簇,
     inverse 540→270 隔行丢弃破坏抗锯齿。
- **修复**:
  - 素材端治本(`scripts/cut-frames.mjs` + `scripts/inverse-states.mjs`):新增共用
    `despeckle(buf)` —— `a<24` 阈值 + `0<a<128` 像素 8 邻域无强前景(a≥128)→ 0
    (杀散点本体+半透明光晕浮雾);kurumi/whale 接入 despeckle(whale 串在
    `stripGreenEdge` 之后);inverse 环带 2px→1px、颜色取邻近前景均值替代残留底色,
    despeckle 兜底。重跑 `node scripts/cut-frames.mjs` + `node scripts/inverse-states.mjs`。
  - 运行时保险(`src-tauri/src/pet_native.rs`):`load_png` 加 `a<8 → 0` 兜底,
    预乘改四舍五入 `(c*a+127)/255` 消除 ≤1 级偏暗;`blit_center_bottom`
    最近邻→**预乘空间双线性采样**(中心对齐源坐标,4 邻域按权重混合预乘值,数学上
    正确且 ULW 兼容),对 kurumi/whale ×1.298 放大起平滑、对 inverse 540→270
    等效 2×2 均值下采样保住边缘抗锯齿。
  - **总指挥工作动态 + 权限申请提示**:
    - 范围:桌宠**只反映 DeepSeek 总指挥(主会话)** 的工作动态,agent 员工状态
      后续归 `dsh-miasaki-fleet/fleet-monitor/` 工作面板。
    - `themes/runtime.js`:新增 `scanActivity()`(查找"停止生成"按钮 → 'busy')和
      `scanApproval()`(在 dialog/modal/approve 容器内同时存在"允许"+"拒绝"类
      按钮 → true);act 防抖 2 次连续确认、wait 出现立即上报/消失 2 次确认;
      `syncHash` 拼 `&act=Z&wait=0|1` 字段;**临时探针** `window.__miasakiProbe()`
      输出当前候选按钮文本便于 Operator 校准选择器。
    - `scripts/gen-bubbles.ps1`:台词池尾部追加 3 帧状态文案("忙碌中…"/"等待审批"/
      "需要你的批准"),`bubbles.png` 17→20 帧。
    - `src-tauri/src/pet_native.rs`:`PetShared` 增 `activity`/`waiting_approval` 字段;
      `NativePet` 增 `set_activity()`/`set_waiting_approval()`;`compose` 映射优先级
      **waiting > busy > intensity** —— waiting 强制 kurumi `wait` 行 / whale·inverse
      `work` 立绘 + **常驻"等待审批"气泡**(状态帧跳过 3s 过期),禁止 ambient/wander;
      waiting 中单击桌宠 = 唤起主窗口(跳过 hop,免破坏等待观感)。
    - `src-tauri/main.rs`:`parse_fragment` 增 `act=`/`wait=` 解析;
      `start_hash_watchdog` 分发到 `set_activity`/`set_waiting_approval`。
- **构建验证**:`cargo build --release --offline` 27.52s 通过,启动 Miasaki 8s
  验证进程存活 + 桌宠窗口创建 + 帧加载(`whale_states=3, kurumi_rows=6`),
  hash 通道 `set_mode whale` + `set_intensity idle` 正常;runtime.js 解析+执行验证通过。
- **待真会话校准**(用户/Operator 跑时):console 执行 `__miasakiProbe()` 看
  `act=`/`wait=` 候选按钮文本是否匹配,按需微调 `ACT_BTN_TEXT` / `APPROVE_TEXT` /
  `DENY_TEXT` / `APPROVE_CONTAINER_SEL` 常量(集中在 runtime.js 顶部)。
- 触摸点:`scripts/cut-frames.mjs`、`scripts/inverse-states.mjs`、
  `scripts/gen-bubbles.ps1`、`ui/pets/**`(重生成产物)、`themes/runtime.js`、
  `src-tauri/src/pet_native.rs`、`src-tauri/src/main.rs`。
- 后续阶段:桌宠内一键审批(Rust→JS eval 点页面"允许"按钮,通道现成;依赖
  当前校准的选择器) + 员工状态监控(fleet-monitor 工作面板增强),本期仅留接口。

## 2026-08-30 · 修饰:软件图标倒角改圆润（直角 → 圆角矩形）

依据:用户「把软件图标倒角改圆润点」。

- **根因**:`scripts/make-icons.mjs` 的应用图标段(icon-new.png → app-icon-source.png /
  app.png)只有 resize,无任何圆角处理——全套图标(icon.png 512 实测四角 alpha 全 255)
  为纯直角方形,Windows 任务栏/桌面呈现生硬。
- **修复**(`scripts/make-icons.mjs`):新增 `roundedRectMaskSvg(size, ratio)` 圆角矩形
  蒙版(默认半径 24% 边长,≈ Windows 11 风格更圆润,可调),应用图标两处输出
  (1024 `app-icon-source.png`、128 `ui/icons/app.png`)均经 `dest-in` 蒙版合成,
  四角透明;主题徽章(pure/zafkiel/inverse)本就是圆形裁切,不受影响。
- **全链路重生成**:`node scripts/make-icons.mjs` → `npx tauri icon
  src-tauri/app-icon-source.png` 重生成全套(`icon.ico`/`icon.icns`/32-256 png/
  StoreLogo/Square*/ios/android)。
- 触摸点:`scripts/make-icons.mjs`、`src-tauri/app-icon-source.png`、
  `src-tauri/icons/*`(全套)、`ui/icons/app.png`。
- 验证点:四角 alpha 校验通过(icon.png/128/32/app.png center=255、corners=0);
  重新 `npm run tauri build` 后 EXE/安装包/加载页图标均为圆角。

## 2026-08-29 · 修复:右上角关闭按钮无反应（cmd 名不匹配 + 关闭弹窗模块丢失）

依据:用户「桌面端右上角关闭没反应」。

- **根因(双断点)**:
  1. `themes/runtime.js` 标题栏关闭按钮发送 `cmd=exit`,而 Rust 侧
     `start_hash_watchdog` 的 match 只有 `"close" => request_close` 分支,
     `exit` 落入 `_ => {}` → 无任何反应;
  2. 前端关闭确认弹窗模块(`buildCloseDialog` + `window.__miasakiOpenCloseDialog`)
     在 11:33→14:04 的重构中整体丢失——Rust `request_close` 经
     `eval("window.__miasakiOpenCloseDialog && ...()")` 唤起弹窗,函数不存在 → 弹窗不出。
     现状为"点 X 完全静默"。
- **修复**(`themes/runtime.js`):
  - 标题栏按钮 `petHashCmd('exit')` → `petHashCmd('close')`(与 Rust match 对齐);
  - 从 debug EXE(11:33 构建版)提取并恢复完整弹窗实现:弹窗 CSS
    (`#miasaki-close-mask`/`#miasaki-close-dialog` 主题自绘)、
    `buildCloseDialog()`(取消/确认按钮、mask 点击关闭)、
    `window.__miasakiOpenCloseDialog` 导出(本地页确认走 invoke `shutdown`,
    失败回退 hash 通道;远程页走 hash `cmd=shutdown`);
  - onReady 无条件构建弹窗(本地唤醒页 Alt+F4 同样可用),1s 巡检补
     `#miasaki-close-dialog` 重建。
- 触摸点:`themes/runtime.js`(→ `npm run gen-init` 后 `src-tauri/injected/theme-init.js`,
  → 重编 EXE 并同步 `dist/Miasaki.exe`)。
- 验证点:重启桌面端后点右上角 X → 弹出「关闭 Miasaki?」弹窗(随主题配色)→
  取消仍在运行 / 确认后 DSH 停止 + 应用退出;Alt+F4 与托盘退出同路径。

## 2026-08-29 · 修复:反转狂三主题图标裁切失真（立绘换版后固定窗口失效）

依据:用户「dist 下 exe 打开的反转狂三图标有问题」。

- **根因**:`scripts/make-icons.mjs` 的 inverse 图标按旧立绘尺寸假设取
  「中上部 92×92」固定窗口;8-23 反转狂三立绘换成 332×540 的 Q 版全身构图后
  窗口失效,图标只裁到脸的中上一条(缺头顶/下巴/肩部),13:16 生成起即失真。
- **修复**(`scripts/make-icons.mjs`):自适应头部定位两代迭代——
  初版按全图亮区(lum>90)bbox 定位,但被衣服高光拉满整幅
  (side clamp 成全宽、top=97 → 头顶整段被切,用户复报);
  最终版改为**仅在立绘顶部 35% 高度内统计 alpha bbox 与最大行宽**——
  方形窗口以该 bbox 居中、顶边取内容起始(留 1% 余量)、宽含发梢
  (本次实测:窗口 left=56 top=1 side=228 → 头顶/双眼/下巴/肩部完整入徽章);
  检测失败时显式抛错(不产出静默坏图)。
- 触摸点:`scripts/make-icons.mjs` → `ui/icons/theme-inverse.png`(已同步
  `dist/ui/icons/theme-inverse.png`;图标经素材服务读磁盘/内嵌,无需重编桌面端)。
- 验证点:重启桌面端后切换狂狂帝,右下角按钮与面板图标显示完整头部徽章;
  pure/zafkiel 图标不受影响(其源图尺寸未变)。

## 2026-08-29 · 素材内嵌:图标与桌宠帧编译期打进 EXE（无需再外置 ui/）

依据:用户「这些图标素材必须外置吗」。

- **改造**:素材读取从「仅磁盘 ui/(EXE 旁)」改为**磁盘优先 + 内嵌兜底**——
  - `build.rs`:构建时扫描 `ui/` 生成 `src/assets.rs`(build.rs 产物,gitignore),
    以 `include_bytes!` 内嵌运行时素材全套:icons(pure/zafkiel/inverse/app)、
    `pets/frames.json`、`pets/bubbles.png`、kurumi 63 帧、whale/inverse 立绘 11 帧
    (共 76 项,EXE 增加约 6MB);
  - `main.rs` 素材服务(39800)与 `pet_native.rs` 的桌宠帧加载统一走
    `assets::read()`:先读 EXE 旁 `ui/`,无则回退内嵌;
  - dist/NSIS 安装布局(EXE + ui/)不受影响(磁盘仍在;单文件拷贝 EXE
    图标/桌宠素材完整,不再强制外置)。
- 触摸点:`src-tauri/build.rs`、`src-tauri/src/main.rs`、`src-tauri/src/pet_native.rs`、
  `.gitignore`(ignore `src-tauri/src/assets.rs`);产物 `dist/Miasaki.exe` 已更新。
- 验证点:单拷 `dist/Miasaki.exe` 到任意空目录启动——主题按钮图标、标题栏徽记、
  桌宠三形态帧与气泡全部正常(此前图标/桌宠素材 404 全部缺失)。

## 2026-08-29 · 修复:主题切换条巡检重建死锁（按钮消失后无法自愈）

依据:用户「桌面端右下角主题切换按钮到底怎么回事」。排查确认用户当日实际运行的是
11:33 构建的 debug EXE,其内嵌脚本仍是「title 内嵌」坏版(HTML 字符串拼接 `title="…"`
属性,在真实 Chromium 中使 `switcher.innerHTML = html` 抛
`TypeError: html is not a function`,被 onReady 的 try/catch 吞掉后切换条整体消失,
该坏版已由 14:04 修复产物 + 14:05 release EXE 取代,但用户尚未验证新 EXE)。

- **根因(本次修复)**:`buildSwitcher()` 开头 `if (switcher || !document.body) return`。
  switcher 元素一旦被页面重渲染移除(或构建中途抛错、元素未挂载),`switcher` 变量
  仍非空 → 1s 巡检发现 DOM 无 `#miasaki-switcher` 调 `buildSwitcher()` 时直接 return,
  **永远无法重建**,按钮永久消失直到页面刷新。
- **修复**(`themes/runtime.js`):判断标准从「变量非空」改为「真实挂载」——
  `if (switcher && switcher.parentNode) return`。元素被移除后 parentNode=null,
  巡检下一轮即可重建;构建中途抛错时(新元素未挂载)同样可重试,不再死锁。
- 触摸点:`themes/runtime.js`(→ `npm run gen-init` 后 `src-tauri/injected/theme-init.js`)。
- 验证点:`gen-init` 令牌校验通过;需重新构建 EXE(`npx tauri build --bundles nsis` 或
  `cargo build --release`)后验证:DSH 页右下角按钮出现;若页面重渲染移除按钮元素,
  1s 巡检应自动重建(此前为永久消失)。

## 2026-08-29 · 标题栏窗口控制按钮图标优化（SVG 化 + 最大化状态同步）

依据:用户「优化一下桌面端右上角最小化最大化关闭图标」。

- **根因(旧实现)**:三个按钮用 Unicode 字符(– / □ / ✕)当图标——en-dash 偏细偏短、
  `□` 实心方块块面感过强、`✕` 笔画粗细不可控,三者字形基线不一致、风格不统一;
  且最大化按钮无状态区分,窗口最大化后仍显示「最大化」方框。
- **修复**(`themes/runtime.js`):
  - 新增 `TB_ICONS` 常量:四枚内联 SVG(16×16 视口,`currentColor` 描边、圆头端帽,
    Windows 11 Fluent 线形)——最小化=水平短线、最大化=矩形+加粗顶边、
    还原=双框错位(右上后框+左下前框)、关闭=X 交叉线;按钮 hover 变色自动跟随主题。
  - **最大化↔还原状态同步**:`wireMaxState()` 经 `window.__TAURI__.window.getCurrentWindow()`
    的 `onResized`(120ms 防抖)+ `isMaximized()` 驱动图标切换——双击标题栏、
    Win+↑ 等系统路径改变窗口状态同样同步,而非仅凭自己的点击;监听仅注册一次,
    标题栏被页面重渲染重建(1s 巡检)后 `syncMaxBtn()` 立即补查真实状态,图标不丢失。
  - 非 Tauri 环境(普通浏览器调试预览)点击最大化按钮时本地翻转图标兜底。
- 触摸点:`themes/runtime.js`(→ `npm run gen-init` 后 `src-tauri/injected/theme-init.js`)。
- 验证点:`node scripts/build-init.mjs` 令牌校验通过;sharp 渲染四态图标(常规/hover/
  close-hover)目检线条粗细一致、还原图标错位形态正确;构建 EXE 后窗口最大化时
  按钮显示「还原」图标,还原后回「最大化」。

## 2026-08-29 · 软件图标更换:DeepSeek 娘(用户提供图)

依据:用户「用这个做软件图标」+ 附 DeepSeek 娘立绘(960x960,底部黑底
「DeepSeek」文字条),选择「裁掉文字条,聚焦人物」方案。

- **源图处理**(一次性,`_refs/prepare-icon.mjs`):黑条从 y~808 起 → 裁
  `(left:154, top:0, 806x806)` 方形主体(内容中心 570 / 方形中心 557,构图
  基本居中;比耶手势右缘 941 完整保留),lanczos3 放大 1024x1024 写入
  `src-tauri/icon-new.png`(旧「时钟蔷薇」艺术图仍在 git 历史,可回退)。
- **全链路重生成**:`node scripts/make-icons.mjs`(icon-new.png →
  `app-icon-source.png` + `ui/icons/app.png` 128 加载页图标)→
  `npx tauri icon src-tauri/app-icon-source.png` 重生成全套
  (`icon.ico`/`icon.icns`/32-256 png/StoreLogo/Square*/ios/android)。
- **安装包图标**:`tauri.conf.json` 新增 `bundle.windows.nsis.installerIcon`/
  `uninstallerIcon`(均指向 `icons/icon.ico`)——原先 NSIS 安装包默认用
  NSIS 自带图标,首轮构建验证时发现后补齐。
- 触摸点:`src-tauri/icon-new.png`、`src-tauri/app-icon-source.png`、
  `src-tauri/icons/*`(全套)、`src-tauri/tauri.conf.json`、`ui/icons/app.png`。
- 构建说明:本机 MSI 打包(light.exe)因 Windows Installer 服务访问受限失败,
  改用 `npx tauri build --bundles nsis` 产出安装包(已验证)。
- 验证点:重新 `npm run tauri build` 后,EXE/安装包/加载页标题栏图标均为
  DeepSeek 娘;小尺寸(32px)下人物聚焦、无文字黑带残留。

## 2026-08-29 · 桌面端:修复右下角主题切换条悬浮介绍全部相同

依据:用户「右下角选择主题模式鼠标悬浮介绍都是鲸鱼娘主题的介绍」。

- **根因**:`themes/runtime.js` 的 `buildSwitcher()` 为每个主题选项 `.ms-opt` 渲染
  名称/副标题,但未设置各自 `title` 属性;而 `refreshSwitcher()` 给整个
  `#miasaki-switcher` 设置 `title = TIPS[current]`(当前主题提示)。浏览器 hover
  无 `title` 的子元素时向上取最近祖先前缀 → 三个主题选项悬浮提示全部显示
  **当前主题**(如 pure/鲸鱼娘)的一句文案,看起来"都是鲸鱼娘主题的介绍"。
  **注意**:曾尝试在 HTML 字符串内嵌 `title` 属性,但在完整内联主题 STYLES
  环境下会使 `switcher.innerHTML = html` 抛 `TypeError: html is not a function`
  (真实 Chromium 复现;构建失败被 try/catch 吞掉,1s 巡检因 `switcher` 变量
  已占位无法重建 → 切换条整体消失)。最终实现改在 DOM 构建后 `setAttribute` 设置。
- **修复**:
  - 每个 `.ms-opt` 在 `switcher.innerHTML` 赋值后经 `setAttribute('title', …)`
    设置独立提示(缺失回退 `META[t].name · META[t].sub`),
    hover 选项时原生悬浮提示显示该主题自己的介绍;
  - 面板底部 `.ms-tip` 增加 hover 联动:`mouseenter` 显示对应主题提示、
    `mouseleave` 恢复当前主题提示(`TIPS[current]`);
  - 切换条整体 `title`(按钮/空白区)仍为当前主题提示,行为不变。
- 触摸点:`themes/runtime.js`(→ `npm run gen-init` 后 `src-tauri/injected/theme-init.js`)。
- 验证点:真实 Chromium(Edge 151 headless)加载构建产物,`#miasaki-switcher`
  构建成功且三选项 `title` 分别为「原版 DSH · 简约纯净」/
  「ふふふ,今晚的时间也属于我呢」/「选好了吗?我讨厌犹豫的人」,
  不再全部是当前主题的介绍;桌面端 EXE 构建部署后同效。

## 2026-08-29 · 修复:桌宠显隐切换条件反转（边缘杂色跳动 + 日志刷屏）

依据:用户现场「桌宠边缘有杂色跳动」。

- **根因**:显示/隐藏切换比较条件写反 —— `want_hide != self.shown` 应为
  `want_hide == self.shown`。初始态(want_hide=false 想显示 / shown=true 已显示)
  语义一致但布尔不等 → 进入分支,每 33ms tick 重复执行 ShowWindow +
  UpdateLayeredWindow(dirty 置位) + pet.json 原子写 → 分层窗口高频重提交,
  合成器边缘出现杂色抖动;pet.log 同步刷屏(每秒 ~30 行「shown (hide persisted)」)。
  切换后的 `self.shown = !want_hide` 幂等(不再变化),故日志只有 show 无 hide,
  无用户操作也持续触发。
- **修复**:条件改为 `want_hide == self.shown`(目标隐藏态==实际显示态才需切换,
  含 (true,true)=想藏但已显、(false,false)=想显但已藏 两种)。
  JS 状态机模拟验证:修复前 10/10 tick 触发,修复后稳定 0 触发;隐藏操作只切 1 次且结果正确。
- 触摸点:`src-tauri/src/pet_native.rs`(compose 命令消费块)。

## 2026-08-29 · 桌面端:桌宠位置屏外修复 + 设置面板(设置 → 桌宠)

依据:用户「桌宠没启动,而且应该在设置里有桌宠设置选项」。

- **「桌宠没启动」根因定位**:桌宠窗口实际随应用正常创建(pet.log
  `window created at 2902,930`),但位置保存在 `pet.json` → 屏幕 2560×1440 下
  (2902,930) 完全位于屏幕外(显示器布局变化/历史遗留坐标),用户看不到。
- **位置可见性校验**(`pet_native.rs`):新增 `EnumDisplayMonitors` +
  `GetMonitorInfoW` FFI 枚举全部显示器工作区;`initial_pet_state()` 要求位置
  中心点落在任一工作区,否则回默认 (1200,500) 并保留隐藏设置,pet.log 记录回退。
- **pet.json 版本化 v1**:`{version:1, x, y, hide}` + 原子写(temp+rename);
  损坏/版本不符 → 全部默认重建(不静默零值,兑现 bootstrap-reliability.md §4.1
  遗留项);`hide` 持久化,重启保持隐藏状态,恢复时圆点可见、可点击显示。
- **显隐/重置命令统一到窗口线程**:右键菜单「隐藏桌宠」与面板命令只写
  `PetShared` 标志,UI 切换 + pet.json 落盘由 compose(窗口线程)消费执行,
  避免多线程 user32 调用;`PetWin` 增加 `shown` 镜像字段。
- **hash 通道扩展**(`main.rs`):`cmd=pet-show/pet-hide/pet-reset/pet-state`;
  新增 `push_pet_state()` 经 eval 下发 `miasaki-pet-state` CustomEvent(状态回显)。
- **新增 DSH bundle `plugins/dsh-pet-panel/`(桌面端设置面板)**:
  settings.section「桌宠」(order 26,client bundle 手写 `__ModuleLoader__` 格式):
  显示/隐藏开关、位置重置、状态回显;非桌面端(无 `window.__MIASAKI_BOOTED__`)
  降级提示。host 侧空壳(职责全在 hash 通道);安装入
  `%USERPROFILE%\.dsh\profiles\web\package.json`(dependencies + bundles)。
- 触摸点:`src-tauri/src/pet_native.rs`、`src-tauri/src/main.rs`、
  `plugins/dsh-pet-panel/`(新增)、`%USERPROFILE%\.dsh\profiles\web\package.json`、
  `README.md`、`design/TODO.md`。
- 验证点:重启桌面端后桌宠出现在默认位置(而非屏外空窗);设置 → 桌宠
  (host 重启后生效):开关隐藏/显示(重启保持)、位置重置回到 (1200,500)、
  右键菜单显隐与面板状态一致;桌宠拖到屏外后重启自动回默认。

## 2026-08-29 · 桌面端:关闭确认弹窗 + 启动画面主题统一

依据:用户「桌面端启动画面需要优化,画面不统一」「关闭桌面端应弹窗提醒是否关闭应用,选择关闭应用
应该同步关闭后端」。

- **关闭确认弹窗(主题自绘,所有关闭入口收敛)**:标题栏 X / 系统关闭(Alt+F4)/ 托盘「退出」/
  桌宠右键「退出应用」统一走 `request_close` → 唤起主窗口并显示确认弹窗(`runtime.js` 注入
  `#miasaki-close-dialog`,色板随三主题 `--ms-*` 变量)。「关闭应用」→ hash `cmd=shutdown`
  → `shutdown_app`:**停止由桌面端拉起的 DSH 后端**(按 spawn 时记录的 PID `taskkill /T /F`
  杀进程树)再退出;「取消」仅收起弹窗。非本应用拉起的后端(用户手动 `dsh web` / 端口已在运行
  时接入)不触碰。兜底:仅 Alt+F4 连击(5s 内二次系统关闭,前端无响应)强制退出(不杀后端,服务保持)。
- **启动画面统一**:
  - `loading.html` 移除自带标题栏(`.tb`),统一由 `runtime.js` 构建 `#miasaki-titlebar`
    (本地唤醒页与 DSH 页同款画面);本地页不再构建切换条/水印/光晕,保持启动画面简洁。
  - 修复 `IS_LOCAL` 判定:Windows 上 Tauri 2 协议为 `http://tauri.localhost`,
    原 `location.protocol === 'tauri:'` 恒 false → 本地页出现重复标题栏 + 切换条
    (这正是「画面不统一」);现以 protocol + hostname + pathname 三重判定,并修正巡检
    在本地页重建切换条的问题。
  - 启动画面随主题换肤:主题偏好由 DSH 页 hash 通道同步 Rust 落盘
    `%APPDATA%\com.miasaki.desktop\prefs.json`(原子写),启动时经 `__MIA_THEME__` 注入
    initial script;`loading.html` 按 `html[data-miasaki-theme]` 渲染三套色板 + 主题纹章
    (刻刻帝钟面 / 狂狂帝破裂表盘 / 原版简约环)。
- **命令收敛**:移除 `exit_app` / `minimize_main`(标题栏按钮改走 hash `cmd=close` / `min`);
  hash `cmd=exit`(直接退出)移除,防绕过确认。
- **素材服务提前**:`start_asset_server` 移至 setup 开头(启动页标题栏图标同源加载,防 404 竞态)。
- 触摸点:`themes/runtime.js`、`ui/loading.html`、`src-tauri/src/main.rs`、
  `src-tauri/src/pet_native.rs`、`src-tauri/injected/theme-init.js`(构建产物)、
  `README.md`、`design/themes.md`。
- 验证点:标题栏 X → 弹窗(随三主题配色)→ 取消仍在运行 / 确认后 DSH 停止 + 应用退出;
  DSH 页切换主题后重启桌面端,启动画面同主题;托盘、桌宠退出弹窗同路径;本地页无切换条。

## 2026-08-24 · 启动可靠性(Bootstrap Reliability)第 1 部分

依据:`design/bootstrap-reliability.md`(设计定稿,借鉴 deepseek-harness-desktop 的
启动恢复/健康标记/可靠性矩阵思路)。

- **bootstrap.json 健康标记(v1)**:`%LOCALAPPDATA%\miasaki\bootstrap.json`,记录每次启动的
  `lastAttempt{at,phase,detail,dshAvailable}` 与 `lastOk`;阶段流水
  bootstrap → spawn(失败,语义化错误) → waiting(3s 低频心跳) → up(3080 页面加载成功);
  90s 未就绪仅提示一次(端口占用排查指引)。损坏/版本不符 → 删除重建默认(不猜不静默)。
- **失败恢复页(loading.html)**:失败时显示恢复动作组——检查 dsh / 打开终端 / 打开日志目录 /
  导出诊断;页面初始化读取上次启动状态,上次失败(spawn/waiting)会提前提示且不阻塞本次启动;
  上次成功显示「已进入」时间。恢复动作仅本地页可 invoke(远程 3080 页受 remote-dsh.json 限制,不暴露)。
- **dsh 安装检测**:spawn 前 `where dsh` 探测 → 未安装时提示安装指引(而非笼统的"启动失败")。
- **重试换代修复(既有 bug)**:原「重试」按钮在 spawn 失败后实际无效(LAUNCHING 已置位且旧循环
  不再 spawn);引入 `BOOTSTRAP_GEN` 代际计数,retry 时换代,旧序列检测到代际变化退出,
  新序列完整重跑(bootstrap/spawn/探活)。
- **导出诊断**:聚合 server.log/pet.log 尾部(各 ≤512KB)+ bootstrap.json + window.json + pet.json
  + OS 信息 → `%APPDATA%\com.miasaki.desktop\diagnostics-<ts>.txt`(只读副本,不触碰原日志)。
- **原子写铁律落地**:bootstrap.json 与 window.json 均改为 temp+rename(原 window.json 直接
  `fs::write`,崩溃/断电可半写)。
- 触摸点:`src-tauri/src/main.rs`、`ui/loading.html`、`design/bootstrap-reliability.md`(新增)、
  `design/TODO.md`、`README.md`。
- 验证:`cargo check --offline` 通过;`gen-init` 令牌校验通过;loading.html 内嵌 JS 语法检查通过。
  真机待验:三条失败用例 + 正常启动回归(见设计文档 §6 验收标准)。

## 2026-08-22 · DSH 插件:免费模型池(Free Model Pool) v0.2 — 多平台扫描 + 能力画像

依据:用户要求「以后可能不仅 OpenRouter,其他平台也会有」+「边界明确:这些模型能干什么、
适合干什么,都要快速分析决策怎么使用」。

- **多平台化**:扫描对象从写死 OpenRouter 改为 `llm-pi-ai.providers` 中**所有带 baseURL 的
  OpenAI 兼容平台路由**;detect/apply/subagent 全部带 `platform` 参数,新平台配置后自动出现,
  零插件改动。status 返回平台列表(displayName/endpoint/apiKeyEnv/configuredCount)。
- **免费判定分层**:`:free` 后缀 → pricing 全零 → 名称含 免费/free;三层任一命中即收录,
  避免单规则漏检(真实 OpenRouter 列表:17 个 `:free` + 零定价预览 2 + `openrouter/free`
  特殊路由 1 = 21)。实测无误报付费模型。
- **能力画像 `analyzeModel`**:从端点自述提取 工具调用/tool_choice/推理/编码/视觉/结构化输出/
  超长上下文/预览标记,产出三档 verdict:
  `首选(复杂|编码|多模态)子代理` / `可用:通用子代理` / `仅问答、批处理(无工具调用)` /
  `需实测验证(有 tools 无 tool_choice)`;warnings 标出 缺 tool_choice/预览模型/输出上限低/上下文小。
  子代理门槛 = tools + tool_choice(DSH agent loop 依赖工具循环)。
- **决策摘要 summary**:bestAgent(评分排序首位)/codingAgent/longContextAgent/visionAgent
  (仅子代理可用者计)/agentCount/qaOnly;面板顶部直接呈现,子代理切换默认推荐最佳。
- 判定原则:画像从端点自述而非 benchmark ELO,无自述者标「元数据缺失」而非猜测。
- **持久化机制修正**:pnpm `file:` 依赖按包版本缓存 store 副本,改源码后 `pnpm install`
  不会刷新(实测 DIFF);需 `--force` 或直接复制 `lib/*` 到 node_modules 并核对哈希;
  本版随功能升 0.2.0 并同步部署副本。
- 验证:离线冒烟(fake hub:三免费标记、付费不误报、canAgent/code/vision/tools-only 四类画像、
  排序与摘要语义)全 PASS;真实 OpenRouter 审计 21 模型 verdict/warnings 全部一致,无误报。
- 触摸点:`plugins/dsh-free-model-pool/lib/index.js`(analyzeModel + 多平台路由)、
  `lib/client.js`(平台选择器 + 画像行 + 摘要块)、`lib/index.d.ts`/`lib/types/detect.d.ts`、
  `package.json`(0.2.0)、`README.md`。

## 2026-08-22 · DSH 插件:免费模型池(Free Model Pool)

依据:用户在 DSH web 会话「配置聚合平台API检测免费模型」需求——从聚合平台(OpenRouter)
检测免费模型并用于子代理,首轮手工落地(settings.yaml 注册 openrouter 路由 + 预设
agentOptions),本轮把该能力固化为可重复使用的 DSH web profile bundle。

- **`plugins/dsh-free-model-pool/`(新增)**:host 插件 + 手写 client bundle 的 DSH bundle 包。
  - 面板:DSH「设置 → 免费模型池」(settings.section, order 25),
    检测结果列表(含 ctx/maxTokens)、写入全部/单个模型、一键切换子代理后端。
  - host 路由(webServer 注册,client 浏览器同源 fetch):
    `GET /freepool-api/status`(读 llm-pi-ai openrouter 配置)、
    `GET /freepool-api/detect`(拉 OpenRouter /v1/models,`:free` 后缀 + pricing 全零判定)、
    `POST /freepool-api/apply`(settings.update 深合并,保留其他 provider/字段,写入 openrouter.models)、
    `POST /freepool-api/subagent`(重写三预设 tool-subagent/tool-subagent-fork 的 agentOptions)。
  - 通信选型:client bundle 无动态 runner 的 `host.call`,故 host 侧走 `webServer.register`
    同源 JSON 路由(与官方 client-connection 的浏览器 fetch 一致);
    host 为普通 ESM(Node 全局 fetch 可用),不受动态插件 fetch 陷阱约束。
  - client bundle 为手写 `window.__ModuleLoader__.load({id, factory})` 格式(本机无 tsdown),
    遵循官方产物同构:`inject` 数组 + `apply` + `module.exports`;
    面板纯 `React.createElement`,无 JSX/import。
- **安装**:`%USERPROFILE%\.dsh\profiles\web\package.json` 以 `file:` 依赖引入并加入
  `dsh.profile.bundles`;pnpm install 后需重启 host 生效;改源码后重跑 pnpm install 同步。
- **验证**:离线冒烟(status/detect/apply/subagent 四路由,真 http 服务 + 假 settings/
  假预设目录副本)全 PASS;detect 命中 17 个 `:free` 模型;apply 保留 xiaomi 等其他 provider;
  subagent 正确更新 kurumi/whale/inverse 三预设。真机验证点:重启后面板渲染、写入后模型选择器出现、
  子代理实际切换模型。
- 触摸点:`plugins/dsh-free-model-pool/*`(新增)、
  `%USERPROFILE%\.dsh\profiles\web\package.json`(bundle 注册)、`README.md`。

## 2026-08-23 · 标题栏 × DSW 布局融合 + 主题装饰

- **标题栏与 DSH 页面融合**：背景/文字改走 DSH 本体令牌（`--dsw-alias-bg-base` / `--dsw-alias-label-*`），
  按钮 28px 圆形 + 圆底 hover，对齐 DSW 原生 UI 手感；新增 `syncTitlebarGeometry()` 模拟
  「侧栏色块向上延伸 + 详情面板分隔线向上延伸」，制造标题栏是页面一部分的错觉；loading.html 同步同款样式。
- **逐条对照 DSH 本体源码验证**（0.1.1-rc.1 前端包）：`--dsw-specific-sidebar-fill` 为 DSH 官方令牌
  （`dsh-client-ui-theme`，明暗双值 = sidebarCol 背景色），三主题经 `--dsw-static-*` 覆盖自动跟随；
  几何探测目标 = `dsh-client-ui-layout` AppFrame 的内联网格
  （`"${cols.sidebar}px minmax(0,1fr) ${cols.details}px"`），首列=侧栏/末列=详情/折叠=0px 全部吻合；
  全 DSH 前端仅此一处内联 `gridTemplateColumns`，首个命中无歧义；
  `::before/::after` 复用的 `--dsw-alias-border-l1/-l2` 与 DSH `sidebarCol`/`detailsCol` 的分隔线令牌同源。
- **P1 修复（1px 对齐）**：`::before` 加 `box-sizing:border-box`——grid item 默认 stretch 下
  border-box 宽 == 轨道宽，DSH 的 `sidebarCol` 分隔线画在轨道右缘**内侧 1px**，而原 `::before`
  为 content-box 时 border 画在轨道右缘外侧 1px → 双线错位 2px；改 border-box 后逐像素重合。
- **探测防御**：`--ms-details-left` 末列仅在网格声明 ≥2 列时取（防未来两列结构把侧栏宽误判为
  详情宽）；轨道 px 声明值优先、实测列宽降级为兜底（二者在 stretch 语义下相等）。
- **契约记档**：对 DSH 内部 DOM 的依赖（AppFrame 内联网格/首末列语义/折叠 0px）为隐性契约，
  上升为 `design/ARCHITECTURE.md` 已知约束（DSH 升级时需复核）。
- **标题栏装饰（用户需求「美化」）**：左端主题徽记（复用主题图标 20px 圆 + `--ms-glow` 主题光晕 +
  3.2s 呼吸，`prefers-reduced-motion` 禁用）+ 主题副标（`Zafkiel · XII` 等）；底部 1px 主题渐变底线
  （`--ms-deco-line` 独立声明 + 逐层回退，装饰失效不拖垮基底）：zafkiel 金→暗红檐线 + 金表圈内高光
  （inset）、kurkuriel 右重血红渐变 + 上下血红内线、pure 跟随 `--ms-border` 弱线保持极简。
  徽记清理链：加载失败字形兜底按 `data-glyph` 定位清除、onerror 用 JS 挂载（切主题后始终引用最新
  `current`）。
- 触摸点：`themes/runtime.js`（CSS + `syncTitlebarGeometry` + buildTitlebar/updateTitlebar）、
  `ui/loading.html`、`themes/{pure,zafkiel,kurkuriel}.css`、`README.md`。
- 验证：`build-init.mjs` 通过（令牌校验 + 53KB theme-init.js 产出，js 语法检查通过）；
  几何同步与装饰待真机验收（三主题切换 + 拖拽详情分隔线 + 侧栏折叠 + 窗口 resize + 徽记呼吸/底线观感）。

## 2026-08-22 · 桌宠 v2 阶段 A：动作丰富化（针对「动作少、僵硬」整改）

- 规划链路：学习 OpenDesign 宠物体系 → `design/pet-v2-roadmap.md`（总览+诊断+决策）→
  `design/pet-v2-phase-a-execution.md`（可开工执行方案）。僵硬诊断七条根因详见 roadmap §3.5。
- **反转狂三立绘清晰化（用户反馈「不像」）**：形象核查（高清源 1728×2368：银发、金钟眼 12:05、
  红瞳尖线、黑金哥特裙、血红内衬——形象本身正确）；根因是素材链退化 + v1 遗留断层：
  `inverse-states.mjs` 输出名为 `blue-*.png` 与 frames.json 引用的 `states/{idle,work,deep}.png` 错位，
  桌宠一直渲染 8/21 产的 128×208 旧图（钟眼糊成色块、形象沦为普通异色瞳少女）。
  修复：输出名统一 `{idle,work,deep}.png` + 输出档位 208 → 540 高（渲染 270 的 2 倍超采样）。
  三态现为 332/313/381 × 540，钟眼可辨认。
- **whale 帧拆分 bug（真机「缩放跳动」修复）**：`sharp(gif, {animated:true, page:p})` 的语义
  是「输出从第 p 页起的堆叠塔」而非单帧——拆出帧尺寸为 192×1248/1040/832/624/416/208，
  渲染按各帧宽高比缩放 → 每帧忽大忽小（真机截图可见「微型三连叠影」）。修复：整动画图
  用 `extract` 逐段切（顶部=帧 0），全部帧固定 192×208。教训：sharp animated 输出为垂直堆叠图，
  `page` 与 `animated` 组合语义反直觉，帧序列务必校验输出尺寸（`ui/pets/whale/states/idle-*.png` 已验）。
- **whale 绿色描边净化（真机反馈「绿边不好看」）**：`idle.gif` 为「透明替代色残留」型 GIF——
  制图用纯绿（0,254,0 / 0,126,0 等）当透明区而未标 alpha，帧边缘呈绿色系实色描边。
  新增 `stripGreenEdge()` 后处理（绿色主导像素 → alpha 0）接入 whale 拆帧链路，
  复检剩余绿色像素 0。素材审计原图/像素抽样两步确认非渲染 halo（半透明像素 0）。
- **专注态语义修正（真机反馈「狂三一直跳动」）**：强度分级实为 DSH 页面模型标签解析
  （`Max→deep / High→work`，runtime.js `CUR_INT`），页面常驻时 intensity 长期非 idle；
  v2 初版把思考中映射到 wait 行 + 4fps 慢放，wait 帧组帧间起伏（眨眼/下沉）被慢放放大 →
  观感「一停一顿的跳动」。修正：思考中=静默守候（idle 姿态，ambient 仅在 idle 强度触发自动安静），
  wait 行专属阶段 B 审批等待。决策 3 修订记录于 `design/pet-v2-roadmap.md` §7。
- 用户机体验反馈触点：真机验收发现跳动 → 截图取证（角色区/背景区对照差分 + 肉眼核查）→
  定位 whale 帧尺寸不一 → 修复后三张抽查帧尺寸一致，动画闭环正常。
- **素材全行切出（A0）**：`cut-frames.mjs` 的 `NEEDED` 4 行 → 全 9 行（idle/runRight/runLeft/wave/jump/failed/wait/run/review），
  kurumi 帧组 21 → 57 帧；wait/review/failed 行此前躺在 spritesheet 中未用（僵硬 #1）。
- **whale 帧序列（A6）**：`idle.gif`（192×1248 六帧条）拆为 `states/idle-00~05.png`；
  `frames.json` 三态值支持「帧组数组 | 单帧字符串」双形态；渲染侧统一为帧组（`Frames.states: HashMap<String, Vec<Image>>`），
  帧组 6fps 循环 + bob，单帧行为与历史一致。
- **修复 wave 不可达（A1）**：双击此前永远 `do_hop+focus_main`（README 声称的「双击=挥手」实为漂移）；
  现按决策改为：主窗最小化/隐藏 → 唤起，否则 → `do_wave()`（wave 行 1300ms）。
- **强度语义修正（A2）**：work/deep 不再原地播 run（僵硬 #3），改 `wait` 行守候（慢放 4fps），
  run 行只归属有位移的 wander——「移动才有跑步」。
- **呼吸与过渡（A3/A4）**：kurumi 基线（idle/wait 且无行动）加 ±2px 3200ms 呼吸 bob；
  跳跃落地加 200ms 末帧定格（`hop_hold_until`），消除硬切。
- **环境编排 + 滑步修正（A5）**：idle 基线低频随机小动作（池 wave/review/wait，jump 15% 偶发；
  表演 1.2~2.2s / 休息 8~18s / 首演 5.5s；指针按下即打断）；wander 滑步修正：位移从「每 tick 3px」
  改为「每帧 9px」（帧同步，90px/s 速度不变）；wander 改为 kurumi 专属（whale/inverse 不再无声滑行）。
- 触摸点：`src-tauri/src/pet_native.rs`（常量表/PetWin 字段/compose 状态机/FFI 交互）、
  `scripts/cut-frames.mjs`、`ui/pets/frames.json`、`ui/pets/kurumi/frames/`（+34 帧）、
  `ui/pets/whale/states/idle-*.png`（+6 帧）。
- 验证：`cargo check --offline` 通过；沙箱内冒烟通过——进程存活、`MiasakiPetWin` 286×390 物理尺寸正确、
  金点窗/托盘/单实例窗齐备；角色区像素活性对照差分成立（角色区 23K~32K px 变化 vs 背景区 0~5.4K，
  9/9 帧对变化，`_refs/scripts-archive/pet-pixdiff*.ps1` 可复用）。用户机验收清单见执行方案 §验证。

## 2026-08-22 · monorepo 重组（仓库结构）

- 仓库重组为三文件夹 monorepo（umbrella `dsh-miasaki` 仍是唯一 git 仓）：本目录 `dsh-miasaki-desktop/`（原 `desktop/` + `design/` 内移）、`dsh-miasaki-fleet/`（编排线）、`dsh-miasaki-shared-docs/`（跨线/DSH 平台参考）。
- `design/` 从仓库根移入本目录内部 → `build-init.mjs` 令牌面路径由 `join(root,'..','design',...)` 改 `join(root,'design',...)`（gen-init 验证通过，令牌校验 + 46KB theme-init.js 产出）。
- `README.md` 设计规范引用 `../design/` → `design/`；`.gitignore` 锚定路径前缀 `desktop/`→`dsh-miasaki-desktop/`。
- 安全网：tag `pre-reorg-2026-08-22` @ `10f8baa`；era tag `0.1.1-rc.1-era` 落在重组+修复后的 `bee066d`。

## 2026-08-22 · m36 冒烟收尾（工程）

- **`verify-themes.mjs` 断言修正**：`kurkuriel: 骨白基底令牌` 原检查 `--dsw-static-neutral-bluish-950 === '#e9e5e1'`，
  但 `kurkuriel.css` 自初版（4f07bd9）起该令牌即声明为 `#0f0d0b`——骨白实际走「DSH 亮色语义」亮端令牌
  （`--dsw-static-neutral-bluish-50=#fcfaf8`）+ `--dsw-alias-bg-base=rgba(247,244,241,.88)`。
  该断言从首次提交即不可满足，因 `verify-themes` 此前从未在真机跑通而潜伏。
  改为：亮端令牌 + alias 基底含 `247, 244, 241`，并新增「深端令牌同步覆盖 = `#0f0d0b`」佐证覆盖链路健康。
  真机首次完整跑通 **18/18**（0.1.1-rc.1 全局 CLI）。属测试断言修复，非主题代码回归。
- **m36 回归冒烟**：详见 `docs/m36-rc8-regression-smoke-2026-08-22.md`——m3-test/rc7-test 混装 profile
  `--dump-config` 双双 exit 0，rc7-test 插件树与 M3.5 基线 313 行字节一致，三主题端到端通过。

## 2026-08-22 · v0.1.4(第七轮)

- **桌宠 Agent 预设(三个)**:standard 底座复制 + 中文 persona。
  人设按桌宠贴合成角色(鲸鱼娘/狂三/反转狂三),调用偏好区分:鲸鱼娘先本地后网页、
  狂三复杂任务先规划后动手、反转狂三默认直接动手改动面大才计划;
  每条 persona 带硬性「入戏边界」——工具调用、错误报告、审批/凭证一律标准语气(中档扮演)。
  三个预设经 `standingKeyFor` 挂载校验通过;RPC 通道经真实创建验证。
- **主题→人格会话联动**:切换主题自动用对应桌宠的 Agent 预设开启新会话
  (官方 RPC `session.create` 的 `agentPreset`;优先挂当前 workspace)。
  每主题仅自动创建一次(localStorage 去重),RPC 失败静默降级不阻断切换。
- **三桌宠灵魂文件(pet.json)补全**:whale/kurumi/inverse 三份中文人设
  (inverse 新增 manifest + spritesheet.png/webp 图集,由 `scripts/make-inverse-sheet.mjs` 生成)。

## 2026-08-21 · v0.1.3(第六轮)

- **闪退根治(关键)**:GDI 高频创建改为**持久 DC/DIB 表面**(创建一次终身复用);
  气泡文本渲染从 33ms 心跳降到帧更新时;BmiHeader `biSize` 44 → 40 标准值。
  此前 gdi32full+0x2ae13 固定偏移崩溃连续出现 5 次(22:16/22:25/22:47/23:16…)。
- **主窗口位置/大小持久化**:关闭时保存 `%APPDATA%\com.miasaki.desktop\window.json`(物理坐标),启动时恢复(负坐标/过小尺寸防御)。
- **托盘菜单**:显示/隐藏主窗口、退出(`tray-icon` feature;左键点击不弹菜单)。
- **冒烟测试脚本**:`desktop/scripts/smoke-test.ps1`(交付物完整性 / 进程存活 / 桌宠窗口 / 素材加载 tick0)。

## 2026-08-21 · v0.1.2(第五轮)

- **GDI 句柄泄漏修复**:`present()`/`draw_text()`/`draw_dot()` 的 `SelectObject` 后未恢复原对象即 `DeleteObject`,
  33ms 高频下句柄耗尽 → gdi32full 崩溃;全部改为先恢复再删除,DC/DIB 创建失败提前返回。
- **防复发**:compose 加脏标记,静止时 `present` 频率 33ms → ≥125ms。
- **桌宠放大**:窗口 220×300 → 286×390,角色 208 → 270 高;气泡 170×36 → 210×48;金点 26 → 30;散步 2 → 3px。
- **拖窗跟手**:JS 发「按下起点累计物理增量(×DPR)」+ Rust 差值应用 + `move=reset` + 轮询 100ms → 33ms + pointercancel。

## 2026-08-21 · v0.1.1(第四轮)

- **桌宠动画循环真相**:`WM_CREATE` 期间 `GWLP_USERDATA` 未设置 → `wnd_proc` 的 `SetTimer` 从未执行
  → 桌宠自 v0.1 起只画一帧、永不刷新;修复:USERDATA 就位后显式 `SetTimer`。
- 二次根因:`compose` 每 33ms 清空 buf 但帧更新间隔 ≥125ms → 空帧闪烁;修复:清空移入帧更新分支。
- 明暗锁定修复:pure/system 切换时移除残留 `data-ds-dark-theme`(切回原版不再残留暗色)。
- 标题栏 36→32px 低调化、去阴影;切换条 hover 展开 + 300ms 延迟关闭 + 面板 hover 保活。
- `set_mode`/`set_intensity` 日志埋点。

## 2026-08-21 · v0.1.0 增补(第三轮)

- **apply() 核心同步优先**:syncHash/refreshSwitcher/updateTitlebar 提到装饰层之前并 try-catch,
  消除"装饰层异常 → 图标不换+桌宠不切换"连锁失败;自愈巡检 5s → 1s。
- 切换条交互重做(见上);标题栏按钮 `--ms-danger` 主题化。
- **软件图标重设计**:百炼生成「暗夜紫 + 鎏金时钟 10:10 + 绯红蔷薇」艺术图(icon-new.png),
  `npx tauri icon` 重生成全套;make-icons.mjs 换源并修复 inverse 徽章引用。
- set_mode 日志埋点;启动器 `--no-open`(rc.8 双窗口问题)。

## 2026-08-21 · 第二轮

- 桌宠待机随机行为(18-42s 气泡 / 22-50s 散步 + 贴边吸附)。
- **反转狂三全新立绘**:qwen-image-3.0 生成 3 态 + 深蓝背景 flood-fill 抠图(`scripts/inverse-states.mjs`);
  inverse 从「kurumi 重着色 atlas」改为立绘三态。
- 滚动锁死(`html,body overflow:hidden` + `#root calc(100% - 32px)`);aurora 光晕层 + 面板半透明化;水印增强。
- 清理:pet_native.rs 死代码、50+ 诊断截图、测试 profile、旧状态帧/inverse 图集。
- `inputModalities` 修复使 read_image 可用;百炼 skills 刷新 1.17.0。

## 2026-08-21 · 第一轮(rc.8 适配)

- 启动器加 `--no-open`(rc.8 起 `dsh web` 自动开浏览器 → 双窗口)。
- runtime.js 内页宠物死代码清理(-426 行,注入包 56KB → 38KB);删除 ui/pet.html/css/js。
- rc.8 令牌面核对:`--dsw-static-*` 73 个与 token-surface.txt 一致;`--json-tree-*` 等 8 个失效(死覆盖,无害)。

## 2026-08-17 · v0.1.0 初始

- Tauri 2 薄壳 + 三主题(纯色/刻刻帝/狂狂帝)+ 原生 Win32 分层窗桌宠(鲸鱼娘/狂三/反转狂三)。
- 用户验收通过("好了")。

## 2026-09-24 · 拖拽上传附件到会话 S1–S3 落地（design/drag-drop-attachment-upload.md 实施）

**起因**：用户点名「桌面端现在缺少拖拽上传附件到会话」。核查结论（设计 2026-09-22 定稿）：
不是缺功能，是壳把官能入口关在门外——tauri-runtime-wry 默认 drag-drop handler 在
WebView2 上 `SetAllowExternalDrop(false)` + `RegisterDragDrop`，页面级 HTML5 拖放被
整体拦成无人监听的 `tauri://drag-drop`（本壳零监听）→ drop 静默丢失。

**实施**（壳侧零业务逻辑，官方链路全量复用）：

- **S1** `main.rs` 主窗 builder 追加 `.disable_drag_drop_handler()`——wry 不再注册
  `IDropTarget`、不再关 `AllowExternalDrop` → WebView2 原生拖放直达页面。`cargo check
  --bin miasaki` 通过（与并行会话同文件的在途工作未冲突，其探针已还原）。
- **S2** 注入层安全网 `themes/src/09-dropguard.js`（自包含 IIFE，拼在 08-ready.js
  闭合大 IIFE 之后）+ MANIFEST.order 登记 + `npm run gen-init`（10 片、87KB、令牌
  校验过）。三判据：dragover 一律阻止（否则 drop 不触发）/ drop 只认 Files（文本链接
  不干预，与官方同判据）/ `defaultPrevented` 放行（官方已消费的精准让位）。
- **S3** `ui/loading.html` 独立第二道最小防默认（注入层本就走 initialization_script
  覆盖启动页，S3 让本地页不依赖注入链；两处判据逐条一致）。

**回归**：新增 `themes/test/dropguard.test.js` 4 例（order 登记 / 生成产物含片 /
三判据 / 自包含无常驻状态）；`ui/test/loading-visual.test.js` 10 → 11 例（S3 行为：
文件拖放阻止 / 官方已消费放行 / 文本链接不碰 / dragover 阻止）；`node scripts/verify-all.mjs`
**99/99**（desktop 23/23，含 cargo 35 例）。**实机验收十项待用户重启桌面壳**
（§3.1 新行：对话页拖图全链路 / 生成中拒绝态 / 轨迹设置页不炸 SPA / loading 无导航 /
超大图官方 toast / 窗口手势与桌宠回归）。

## 2026-09-24 · 启动加载 S4a-2 启动计时（诚实的「已等待」读数）

**起因**：S4a 视觉层落地后复查启动体验——Rust 阶段词汇齐（正在唤醒/正在拉起/仍在等待/已就绪），
但冷启动 3~6s、重拉等待最坏 90s 期间页面只有一行静止文案，用户对「卡了还是在走」没有判断依据。

**实施**（`ui/loading.html`，纯页面侧零 Rust 依赖）：`#boot-timer` 读数——250ms tick、
`tabular-nums` 等宽防跳动、小于 10s 给一位小数；**就绪即停并隐藏**（马上退场）；
失败路径继续走表（超时文案旁挂着的耗时就是排查线索）。**纪律**：只读 elapsed，
不出假百分比（§4.1「不假装」同款）；纯文本读数无动效，reduced-motion 零影响。
不抢占 S4b（日志流 / 阶段进度仍随 S3 stdout tee 钩子落地）。

**回归**：`ui/test/loading-visual.test.js` 8 → 10 例（计时即时读数 / 250ms 推进 /
就绪停表且读数冻结 / 无百分比形态 / 无动画）；VM 上下文注入 `setInterval/clearInterval`
（vm 不继承 Node 全局，缺了整段页面脚本会求值崩）。`verify-all` desktop 22/22 不变
（同一测试文件扩例，不增检查位）。

## 2026-09-24 · 启动加载 S4a 视觉层（boot-loading-terminal §4.2 无 Rust 依赖部分）

**起因**：用户点名启动加载界面「太简单不符合本项目……加载页弄酷炫一点」。设计 2026-09-22
已定稿（`design/boot-loading-terminal.md`），其 S4 页面半依赖 S3 的 stdout tee 钩子
（`__appendLog` / `__setPhase`，Rust 半未做）；本轮先落地**不需要数据钩子**的视觉层，
日志流与四阶段进度（S4b）留待 S3 同批接。

**实施**（全部在 `ui/loading.html`，纯 CSS transform/opacity、零 JS 动画循环、零新增色）：

- 纹章外环缓旋 24s + 呼吸光晕 3s（三枚主题纹章 SVG 各加 `mia-boot-halo` 圆——
  `fill: var(--mia-accent)` 跟主题换色，blur 静态施加、动画只碰 opacity/scale；
  外环组装进 `<g class="mia-boot-ring">`，`transform-box: fill-box` 绕自身中心）；
- 舞台扫描线：88px 窄带 4s 自上而下，opacity .06（design 上限），pointer-events:none；
- 就绪纹章回弹 1.06/600ms：`__setStatus` 按就绪文案派生触发（Rust 侧 `__setPhase('ready')`
  落地后改显式钩子，`__setReady` 已预留且幂等）；
- `prefers-reduced-motion: reduce` 全量静止（设计 §6-6 降级项）。

**回归**：新增 `ui/test/loading-visual.test.js`（8 例 ESM，`ui/test/package.json` 指定模块类型）——
动画属性白名单（只准 transform/opacity）/ 扫描线上限 / 零字面量新色 / reduced-motion 全覆盖 /
`.mia-boot-*` 类名纪律 / 标记结构（三 halo + 三旋转组 + SVG 组配平）/ VM 驱动就绪触发与幂等；
接入 `verify-all` desktop 线（20 → 21 项）。`node scripts/verify-all.mjs desktop` 21/21 PASS
（含并行会话 dot.rs 重构后的 cargo 35 例）。

**待实机验收**：冷启动三主题目检（亮主题 kurkuriel 扫描线对比度重点）/ 就绪回弹 /
减少动画效果降级 / 失败路径零回归。S1–S3（闪窗根治 + stdout tee）未动，见 TODO 同项拆分。

## 2026-09-25 · 启动失败可见化（「桌宠出来了、主界面一直不出来」根治性定位）

**起因**：用户报「桌面端还是打不开」——现象是**桌宠正常出现、主界面窗口永不出现**，且全程无任何提示。

**定位过程（现场实测，非推断）**：

1. **主窗确实被创建过，但句柄随即消失**。在 `setup` 逐点埋桩得到：
   `setup: main window built` → `hwnd 获取失败: the underlying handle is not available`
   —— `WebviewWindowBuilder::build()` **返回 Ok 且不 panic**，但窗口 HWND 已被回收，
   于是主窗不显示、`on_page_load` 的 `show()` 与 800ms 兜底 `show()` 全部静默失败。
   桌宠是原生 Win32 分层窗（纯 GDI、不依赖 WebView2）→ 照常显示，形成「只剩桌宠」的现象。
2. **上游诱因：进程写不了用户数据目录**。同一进程里埋点能写工作区文件，
   但写 `%LOCALAPPDATA%\miasaki\*` 与 `%LOCALAPPDATA%\com.miasaki.desktop\EBWebView\*`
   一律 `os error 5（拒绝访问）` → WebView2 环境创建失败 → 主窗报废。
3. **决定性判据：进程完整性级别**（`TokenIntegrityLevel`，同一二进制换位置对比）：

   | 位置 | 完整性 | 结果 |
   |---|---|---|
   | `…\dsh-miasaki-desktop\dist\Miasaki.exe`（用户目录） | `0x1000` = **Low** | 写不了 `%LOCALAPPDATA%` → 主窗不出 |
   | `C:\ProgramData\MiasakiApp\Miasaki.exe` | `0x2000` = Medium | **正常打开（`bootstrap.phase=up`）** |
   | `C:\MiasakiApp\Miasaki.exe` | `0x2000` = Medium | 同上 |

   同一份 `node.exe` 复制进用户目录也变 Low、放回 `C:\Program Files` 即 Medium
   —— 证明**降权由路径（用户可写目录）触发，与文件名、签名、二进制内容都无关**。
   本机 `HKCU\…\AppCompatFlags\Layers` 与 IFEO 均无 miasaki 条目、`__COMPAT_LAYER` 为空，
   排除兼容性层；低完整性进程无权写 Medium 完整性的用户目录，这就是「打不开」的机理。

**实施（`src-tauri/src/main.rs`，只增不改语义）**：

- 新增 `show_native_error()` —— 用 `MessageBoxW` 弹原生框，**刻意不依赖 WebView2**
  （调用场景正是 WebView2 起不来，用页面弹提示等于让哑巴喊话）；
- 兜底 `show()` 之后再复查一次（2.6s）：窗口仍不可见即判定 WebView2 初始化失败 →
  写 `pet.log` + 弹原生框，给出「加白名单 / 结束残留进程 / 日志路径」三条排查指引。
  **正常路径不受影响**（窗口已可见 → 直接 return，幂等）。

**规避与交付**：可用版本已部署到 `C:\ProgramData\MiasakiApp\Miasaki.exe`（系统目录，逃脱降权），
桌面生成 `Miasaki 桌面端.lnk` 指向它；原 `Miasaki-dsh.lnk` 仍指向用户目录下的
`dist\Miasaki.exe`，**本机上该位置必然被降权，不要再作入口**。

**回归**：`cargo check --release` 通过；实机以系统目录版本启动 → 主窗
`class='Tauri Window' title='Miasaki · DSH'` 可见 + `bootstrap.json` 写入 `phase=up`。
**注**：本机 `cargo build --release` 偶发 rustc `0xc0000409 / 0xc0000005`（重跑即过，
与本次代码无关，疑似环境侧干扰），遇到时重跑即可。

## 2026-09-25 · 启动失败复发的防呆加固（构建产物 → 系统目录一键同步）

**起因**：21:22 用户再报同一个弹窗。现场取证确认是**当日已定位问题的复发**，不是新故障：

| 证据 | 观察 |
|---|---|
| 启动路径 | `…\dsh-miasaki-desktop\dist\Miasaki.exe`（用户可写目录 → 本机必降权） |
| `pet.log` | 停在 20:20:40，21:22 之后**一行未增**（低权写不进 `%LOCALAPPDATA%\miasaki`） |
| `EBWebView` | 20:20:41 之后零文件变更；21:22 实例未拉起任何新的 `msedgewebview2` |
| 窗口枚举 | 该进程只有 `MiasakiPetWin` / `MiasakiPetDot` / 托盘窗口，**无** `Tauri Window` |
| 对照 | dist 与 `C:\ProgramData\MiasakiApp\Miasaki.exe` **SHA256 相同**（`DDA711…57CD`），差别只在目录 |

顺带排除两个误判方向：18:47/19:02 启动的 3 个孤儿 `msedgewebview2`（20:05 那次成功运行时它们已在跑，
且本轮未触碰 `EBWebView`）与 C 盘剩余 5.5 GB，均非诱因。

**根因（工程侧而非代码侧）**：`Miasaki-dsh.lnk`（2026-09-06 建立）仍指向 `dist\Miasaki.exe`，
而构建产物没有任何落地环节——「构建完顺手双击 dist」必然踩降权陷阱，这就是复发路径。

**实施**：

- **新增 `scripts/deploy-local.ps1`**：把 `dist\{Miasaki.exe, ui\}` 同步到系统目录
  （默认 `C:\ProgramData\MiasakiApp`；`ui` 走 `robocopy /MIR` 防旧帧残留），带 exe 占用检测
  （`-Force` 自动结束运行中实例）、SHA256 一致性校验、`-FixShortcuts` 修正桌面仍指向用户目录的
  旧快捷方式；`package.json` 增 `npm run deploy`。
- **弹窗文案分流**（`main.rs`「启动失败可见化」段，仅改失败分支文案）：按启动位置判断，exe 在
  `%USERPROFILE%` 之下时直接点名「改用 `C:\ProgramData\MiasakiApp\Miasaki.exe`」并说明
  「加白名单 / 换文件名 / 换副本皆无效」；非用户目录时保留原安全软件排查方向。文案新增
  **启动位置**一栏与「被降权时日志写不进去」的说明。
- **README §启动失败排查**增「构建后必做」小节。

**自检（临时目标目录，不碰在用实例）**：以 `-Target $env:TEMP\…` 跑完整流程 8 项 PASS、退出码 0；
重复跑第二遍（robocopy 无变化）仍 `8 通过 / 0 失败`、退出码 0；目标不可写时给出
`FAIL 目标目录可写` + `abort`、退出码 1。自检暴露并修掉两处问题：
① robocopy 退出码 1（=有文件被复制，属成功语义）会**泄漏成脚本退出码**，使成功部署返回 1 —— 已显式
归零并在成功末尾 `exit 0`；② 占用判据从「有 Miasaki 在跑」收紧为「**跑的就是目标 exe**」，
避免跑在别处的实例无谓挡住部署。

