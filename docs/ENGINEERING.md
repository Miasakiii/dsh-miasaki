# dsh-miasaki 工程记录

> **本文是仓库的工程记录，不是项目介绍。**
> 2026-09-29 由根 `README.md` 迁出 —— 根 README 改为面向用户的插件目录页，
> 工程流水（线级现状长表、统一回归的全部历史基线、开发命令）原样保留在这里，逐字未删。
> **迁出原因**：项目进入插件对外分发阶段，根 README 的读者从维护者变成陌生用户；
> 维护者视角的工程流水继续由本文承载，两边职责分开，内容一份不丢。
>
> 找项目介绍与安装方式：见 [根 README](../README.md)。

## 九条线现状

| 线 | 目录 | 定位与现状 |
|---|---|---|
| 桌面端 | [`dsh-miasaki-desktop/`](../dsh-miasaki-desktop/) | Tauri 2 薄壳 + Win32 桌宠 + 三主题（pure / zafkiel / kurkuriel）+ Win11 Mica 一体；标题栏 v4 无壳裸键；四个 DSH profile 插件：桌宠面板、会话日志下载入口迁移（dsh-session-log-move）、模型连通性真实探测（dsh-model-probe，**2026-11-15 起 host + client 半**：client 注册官方 `settings.models.footer`「连通性测试」扩展区，取代退役的 settings-models 运行时补丁）、Computer Use GUI 工具（dsh-computer-use，桌宠 v4 能力底座）——**用量监控已于 2026-09-26 迁出本线（见第八线），免费模型池已于 2026-09-28 迁出并升级为多来源聚合器（见第九线）**。**桌宠 v3 M2「真实工作状态」已落地（2026-09-12）**：六态 `PetState`（Idle/Thinking/Waiting/Error/Done/FleetBlocked）以**官方契约为主信号、DOM 扫描降级兜底**，Done 庆祝与出错气泡；主题 CSS 拆 `*.skin.css` / `*.deco.css`（供外观线消费，零行为变更）。**2026-09-27/28 桌宠 v4–v5**：whale 图集接入（`cut-frames.mjs` 按主题行名表切 7 行，行号语义不跨主题共享）、反转狂三白军装重画（`inverse-states.mjs` 背景色四角采样，蓝底白底通吃）、`pet_native/xform.rs` 绘制变换层（逆向映射采样 + M1 呼吸 / M2 摇摆 / M3 挤压，cargo 100 例单测）。**不修改 DSH 本体**，令牌层覆盖实现，DSH 升级不受影响；唯一例外是 `patches/` 下的**九个**运行时补丁（规则 + 基线入库，可重建 / 校验 / 回退；**2026-11-15 起 settings-models 退役 ⇒ 在役 8 处**：7 件本体 + 1 件第三方，其中 sidebar 补丁编辑数 5 → 4）——最新一件是 **2026-09-30 的 `dsh-client-ui-workspace`**（会话浏览器「侧线会话不占列表」，让 `@miasaki/dsh-sidebar` 的辅助对话不进官方列表；判据是跨包 localStorage 声明，声明缺席即官方原状）。**2026-09-22 启动加载 2.0 设计定稿**：cmd 闪窗归因根治（绕开 cmd 直达 node，静默回落兜底）+ loading 页内嵌启动日志流与阶段进度，跨线契约见 `cross/boot-loading-2026-09-22.md`。**2026-10-05 启动片头 3.0 实施（S1–S3.5）**：`ui/intro/` 七段第三方 mp4（前四段 BSD-3 + 2026-10-08 第二批三段 MIT，SHA256 台账 + `extract-intro-clips.mjs` 可重放）+ loading 页 L2 视频层（叠在 S4a 纹章层之上，就绪即淡出 / 失败让路 / 播完回落 / 点击跳过；关闭·未知段·reduced-motion ⇒ 一层不建，L1 纹章层兼作降级层）+ `boot_intro.rs` 读 appearance config 的 `boot` 板块，设计见该线 `design/2026-10-04-boot-intro-video.md`（**2026-10-05 续清账：完整编译修复 4 处 E0133 + `cargo test` 147/147 全绿（口径 109 → 147）+ exe +9.0 MB 素材嵌入实锤 + 部署 10/10 + P9 闪窗取证 PASS（冷启动子树仅 webview2/node，5 次均 `phase:"up"`）；三主题目检与片头实播待用户**）。**2026-10-05 v5 M4 + M4.1 边缘状态落地**：M4 拖动尾随（临界阻尼弹簧 + R13 拖动合帧 `IDT_DRAG`）与 M4.1 屏幕边缘停靠探头（吸附 ≤18px 判边 + `pet.json` v2 落 `dock` 字段；peek 六态状态机——静置 5s 缩边露 0.55、点击/压上拉直 0.82、300/250/300ms，`IDT_PEEK` 边界轮询；**零绘制改动**——分层窗移出屏外自然不裁，动画只改 `pos` 由 ULW 落窗；气泡在场禁探头并同帧弹回吸附位；peek 不跨重启、启动按 dock 边复位吸附位）——真仓 `cargo test` **306 例**（2026-10-19 A 批后实跑；口径演进 109 → 147（片头）→ 155（M4.1）→ 164（混合 DPI）→ 169（R16）→ 172（轻量重启）→ 173（实机验收抓到的 `taskkill` 误判修复）→ 174（重启 404 / 片头 / 耗时三修）→ 178（同窗口其它批次）→ 187（退出与重启提速：`killtree.rs` 8 例 + 停机契约 1 例）→ 213（2026-10-17 拖动 R18）→ 222（R20 全屏 + 音效）→ 228（R20-c halo）→ 255（P0 互动/Emote/抛掷/心情）→ 276（P1 待机变体 + 表情标记）→ 289（P2 配色重着色 + 表情帧 8/8）→ 294（R20-c 重做：轮廓柔光 + halo 开关）→ 298（C 批时段感知）→ 306（A 批多形象））。**2026-10-12 桌宠拖动健壮性三修（R16，用户报「拖不动」）**：弹簧积分改**子步推进**（任何 dt 拆 ≤8ms）+ 拖动起手重置积分时钟 —— 原首拍必吃满 100ms、`ω·dt = 1.48 > 1` ⇒ 半隐式欧拉把窗口推到**目标位移的 2.2 倍**再飘回；补**显式鼠标捕获**（`WM_LBUTTONDOWN` 捕获 / UP 统一释放 / `WM_CAPTURECHANGED` 兜底 —— 全仓此前零 `SetCapture`，隐式捕获丢 UP 会让 `dragged` 卡 true：整块 286×390 变吃鼠标的挡板且位置永不落盘）；新增 `model::grab_hit` **±16px 抓取热区**（whale 逐像素可点区实测仅 110×180 = 窗口 **18%**，横向可抓带 110 → 142px，窗口外与留白深处恒穿透）。**2026-10-12 轻量重启「重启 DSH 服务」**：停后端 → **等端口真空** → 壳自己重拉 → 导航回 DSH，**窗口 / 标题栏 / 桌宠 / 托盘一律不动**（加载画面照走本地 loading 页、**片头照播**，跟随「设置 → 外观 → 启动」—— 2026-10-12 订正，见下方 ①）；三入口（托盘 / 桌宠右键 / 壳主题面板 `data-act="restart-host"` → 既有 hash 命令通道）；加载画面走本地 `ui/loading.html`（一行未改），失败有出口（端口真空 15s / 就绪 90s 超时 ⇒ 「重试 + 恢复选项」）+ 3s 防抖。实机走查归用户（判据：验收矩阵 §3.2.3 / **§3.2.4** + 台账 E18 / **E26** / **E27**）。**2026-10-12 实机验收**（用户「你执行」）：「轻量重启」真跑**第一次即失败**，四步取证抓到 `taskkill` 判据把**软杀无效**误判成**权限拒绝**（软杀不带 `/F` 对 node 返回退出码 128 +「can only be terminated forcefully」、进程仍活着 ⇒ 判 Denied ⇒ 阶梯在第一级放弃、永不进强杀；「关闭应用」同路径失败，只因 Job Object 兜底才没暴露）⇒ 判据抽成纯函数 `classify_taskkill`、`alive_after` 只对强杀生效 + 7 断言回归；修复后复验通过（`restart: 完成（耗时 7.9s）`、后端 pid 三换、主窗与桌宠**句柄与 rect 逐字段不变**、连点两次只重启一次）。**2026-10-12 用户复验再提三件，同批修完**：① **重启也播片头（跟随「启动」设置）** —— 删掉 `boot_intro_state` 里的 `RESTARTING` 门控（原「冷启动是仪式感、重启是罚站」的判断被用户否掉）；② **修「加载结束后报找不到页面、要手动刷新」** —— 等就绪判据从 `port_ready()`（TCP 端口）改回**应用层** `backend_http_ready()`（`GET /` 不再是 404），**这等于把 P10（2026-09-26）那次 404 事故原样复刻了一遍**（首启路径改了、重启路径漏了），并加**源码契约测试**钉死；**2026-10-13 桌宠「点一下就消失 / 拖到屏幕边缘也消失」—— 两缺陷叠加，一次报障两层**：
**E30（弹药）** `model::dock_push_out` 把**目标窗口位置**当**位移**叠加（`pos + dx`，而 `dx` 本身已是目标坐标），
三个调用点又全传**窗口局部矩形** ⇒ 吸附时窗口被多推一份「旧坐标」，Right 边横向飞出 ≈ 旧 x、Bottom 边纵向飞出 ≈ 旧 y
（`pet.log` 两例与公式逐像素吻合：松手 (2257,917) 判 Right ⇒ 落盘 (4513,917)）；四条新单测一律用**非零基准**
—— 旧四条全是 `pos=(0,0)`，该基准下「目标」与「位移」恒等 ⇒ **夹具喂饱了缺陷**。
**E31（扳机）** R16 的「捕获保险」**无条件**重复 `SetCapture(hwnd)`，而 Windows 对**已持有捕获**的同一窗口会
**重发 `WM_CAPTURECHANGED`**（本机消息级探针实测 + user32 `test_DoubleSetCapture` 既有行为）⇒ 起手分支的判据
`if dragged` **刚被上一行置成 true** ⇒ **起手瞬间自我收尾** ⇒ 每次移动 ≥5px 即中止，`dragged` 每次被清 ⇒
`WM_LBUTTONUP` 到达时恒为 false ⇒ **单击语义（撸一下 / 唤起主窗）一并被吞**。实机铁证：`drag start` 733 :
`drag end` **0** : `drag aborted (capture lost)` 733，且 `aborted` 行**恒排在**对应 `start` 行**之前**（同步重入的签名）。
修法：两处 `SetCapture` 加 `if GetCapture() != hwnd` 前缀 + 收尾判据改为「捕获确实不在本窗口」。
`cargo test` **187 → 193 例**（E30 四条非零基准 + E31 两条源码契约，后者经「注入旧缺陷 ⇒ 两条同时转红」反向验证）。
③ **压缩加载时间 9.0 → 7.0s**（`SOFT_GRACE` 1s → 300ms + 软杀档位 2 → 1 次，**强杀档位未动**；剩下 ~4s 是后端启动的硬成本）。 |
| Fleet | [`dsh-miasaki-fleet/`](../dsh-miasaki-fleet/) | 多 Agent CLI 编排（`package.json` 0.22.0）：一个总指挥 + N 个 worker CLI，以文件总线为唯一协调通道——F1 总线校验 / F2 计量全源覆盖 / F3 心跳判活（worker 崩溃后不残留「僵尸 running」）/ X1 脉冲发布（与桌宠 A×B 联动）/ G0–G4 图工程判定层（契约、图与就绪度、能力图、异构验证者选取）。**2026-10-19 P0（2026-10-20 两轮调整）**：新增 DSH 入口插件 `plugins/dsh-fleet-panel` —— **会话视图 tab「Fleet」（排在「用量」之后，每会话独立实例）原生渲染**直接看 fleet-monitor 面板（host 半自动探活/拉起 monitor、同源托管 `/dsh-fleet/panel` 与 `/dsh-fleet/api/*` 代理，三道围栏），不改数据层与判定口径。**2026-10-21 P0-A 类型闸门**：用户纠正「fleet 线，你要区分 CLI 工具和 agent 的区别，我要的是 coding agent」⇒ manifest 增 `kind`/`capability_boundary`/`model_info`/`invoke_contract`/`permissions`，8 档案迁移为 **6 coding-agent + 2 tool-cli**（gemini/opencode 未装 ⇒ `present=false`），派单器 `Test-AgentKindGate` 拒绝非 coding-agent（fail-closed），能力图/验证者按类型过滤，面板显示 kind 与模型来源；`agent-pick --kind` 可用；fleet 单测 **236 例**、`verify-all fleet` **25/25**。**2026-10-21 P0-B 模型真实值 + 只读配置漂移**：新增 `shared/agent-adapters.json`（每 agent 一条配置文件+模型字段规则）、`workers/discovery/scan-models.mjs`（只读探测 → bus-apply 写 `model_info`）、`workers/lib/config-drift.cjs` + `workers/discovery/agent-drift.mjs`（五态：match/replaced/missing/parse-error/unknown）、`fleet-monitor GET /api/drift`；本机落盘 claude `step-5-preview[1M]` / pi `deepseek-v4-flash` / mimo `mimo-v2.5-pro`，dsh/gemini missing、opencode unknown；`verifier-pick`/`agent-pick` 模型真值改读 `model_info.value`（G4 模型级异构首次有真数据）；只读纪律由单测钉住。fleet 单测 **252 例**、`verify-all fleet` **26/26**。**2026-10-21 P1-A/P1-B**：P1-A 新增 `workers/lib/failure-classify.cjs`（八态失败分类：timeout/rate_limit/quota/auth/unavailable/context_overflow/request_error/unknown；retryable 与 suggest_switch 语义分开）+ `workers/dispatch/classify-failure.mjs`，派单失败时 `status.failure` 与 `failure.detected` 事件增结构化字段（退出码/闸门不变，分类器缺失不阻断）；P1-B 给 `result.json` 增可选 `deliverables[]`（成品清单），`validate-bus` 逐条核对存在性与工作区包含性（与 artifacts 的 sha256 指纹互补）。顺延：权限闸门（需先校准 permissions.mode）、配额（无诚实读取源）、定时任务/UI/observed.json。fleet 单测 **269 例**、`verify-all fleet` **27/27**。**2026-10-21 P2-A 权限校准 + 信任闸门**：`permissions` 增 `calibration`/`evidence`（claude 唯一 verified —— t-0006 headless 写权限被拒；其余 unknown 不冒充）；派单器新增 `Test-TrustGate`（矛盾声明拒绝；unknown 按只读降级并告警，不静默授写权）；`validate-bus` 同步枚举与矛盾巡检。dispatch-gate 40→43、派单接线断言 42→47、fleet 单测 **272 例**、`verify-all fleet` **27/27**。顺延：observed.json 派生分离与 UI 收敛。**2026-10-21 P2-B observed.json 派生分离**：扫描/探测事实从 manifest 拆到 `agents/<id>/observed.json`，manifest 只留 Operator 字段；新增 `workers/lib/agent-facts.cjs` 合并视图（observed 覆盖 manifest，缺席回退），agent-pick/verifier-pick/fleet-monitor/派单器全部切换；扫描器一次超步 17 补丁（8 observed + 8 manifest + registry）；validate-bus 校验 observed 契约与合并语义。fleet 单测 **280 例**、`verify-all fleet` **28/28**、静态全量 **196 项**。**2026-10-21 P2-C UI 信息架构**：DSH Fleet tab 收敛为「概览 / Agents / Tasks / Verifiers / Events」五个 section（Schedule 需调度器本体，不放假入口）；概览保留 stats + 判定层四卡并新增「模型来源与漂移（P0-B）」卡（消费 `/api/drift`）；client 契约 7 例 + host 10 例。**2026-10-21 P2-D 定时任务**：新增 `state/schedules.json`（真相）+ `workers/scheduler/enqueue-due.mjs`（一次性触发器，无常驻 daemon；任务行与 next_fire_at 同超步 ⇒ 幂等；错过只补一次；事件 schedule.fired）+ DSH Fleet tab Schedule section（/api/schedules）；`validate-bus` 校验 schedules。fleet 单测 **289 例**、`verify-all fleet` **29/29**、静态全量 **197 项**。**2026-10-21 P2-E/F/G 规划项收口**：P2-E `schema_version` 与迁移（schema-version.cjs + migrate-schema.mjs；future 版本显式拒绝）；P2-F 可插拔选型策略（`shared/selection-policy.json` + `agent-pick --strategy/--list-strategies`，只排序不执行，未知策略 exit 2）；P2-G fleet profiles（`shared/profiles.json` + `apply-profile.mjs`，快照差分经 bus-apply 只写 control.enabled / limits.budget_per_day，未知 agent 显式失败）。fleet 单测 **302 例**、`verify-all fleet` **32/32**、静态全量 **200 项**。**2026-11-06 权限降级收紧**：`permissions.mode=unknown` 不再只打印「按只读降级」告警后放行，而是消费 `invoke_contract.permission_flags.readonly`，把已验证登记的只读参数注入 `Resolve-Argv` 的唯一 argv 链；缺参数/非法参数或 brief 使用 `cmd:` 裸命令时 exit 2，`-CheckOnly` 与 `-ShowCommand` 同判据。已校准 read-only/workspace-write 路径不变。dispatch-gate **45 → 49**（新增注入、fail-closed、裸命令、真实 argv 证据）、派单接线 **47 → 56**、fleet 单测 **326 → 330 例**、`verify-all fleet` **34/34**、版本 **0.21.0 → 0.22.0**。边界：CLI flag 权限模式不是 OS 沙箱；Pi/Mimo/DSH 等当前档案无可靠只读参数，故从旧「告警后放行」转为 fail-closed，需逐 CLI 校准或补齐真实 `permission_flags` 后恢复派单。 |
| Canvas | [`dsh-miasaki-canvas/`](../dsh-miasaki-canvas/) | DSH web 画布插件 `@miasaki/dsh-canvas`（v0.5.0-miasaki.7，fork dsh-synapse）：「会话布」——可浏览 / 可分支 / 可合并的视觉会话工作区，含血缘侧栏、小地图、桌面端窗控与三主题品牌色适配。**2026-09-12 视觉与交互精细化 V1–V4**：令牌化圆润化（卡圆角 16px / 三级阴影）、连线端点与语义色、LOD 三档（full/compact/mini）、状态徽标统一——纯表现层，零 schema 变更、零新依赖。 |
| Sidebar | [`dsh-miasaki-sidebar/`](../dsh-miasaki-sidebar/) | DSH web 侧边栏插件 `@miasaki/dsh-sidebar`（v0.11.0）：**接入官方右侧 Sidebar**，注册**一个** tab 类型（「辅助对话」，2026-09-28 落地；终端 tab 2026-09-25 退役、审查 tab 2026-11-15 退役，均由官方能力接替）。自研右栏壳已于 2026-09-10 退役、**2026-09-11 完成第二阶段清理**（壳代码删除）；**2026-09-25 右栏终端退役**——官方右栏已内置终端（多标签 / Shell 选择 / 刷新恢复），沿用官方策略不再自建，内嵌终端收敛为**底部面板单形态**（Ctrl+` / 标题栏按钮唤起，多标签多会话、node-pty 路线 B、一次性 token 闸门、回放环 + 背压淘汰，host 半与容器无关零改动）。**2026-11-15 右栏审查退役（用户拍板「用官方的」）**——官方 `changes-review`（`@deepseek-ai/dsh-client-ui-deliverables` 在 builtin 档注册、随 `dsh-web-app` 提供；会话末尾改动文件卡片点文件行 → `dsh-resource://changes-review/...`）接管改动对比；自研四视图审查 / 目录分组 / diff 阅读器 / 点名清单与 host 半全部 `/review/*` 数据面（git 调用、ChecklistStore）整体删除，`dataFile` 随之退役（插件从此不写盘），旧路由显式 404。单测 **85 例**、静态回归 **10/10**（2 语法 + 8 个测试文件，含 `review-retired.test.js` 4 例防回潮闸门）；**M2.1 辅助对话已落地（2026-09-28）**——右栏侧线（侧线 = `ctx.sessions.fork` 不传 `atSeq`，主会话运行中可开；嵌入式官方会话，零自研聊天 UI），实机验收 7/7，M2.2/M2.3 未做。**2026-09-30 回退「只带最近 3 轮」**：09-29 曾传 `atSeq` 截到倒数第 3 个 `turn/start`，但把方向读反了 —— `atSeq` 是**保留 `0..atSeq` 的头部前缀上界**（`dsh-session/lib/types/fork.js:19` 的 `events.slice(0, boundary + 1)`），**只能截尾、不能截头** ⇒ 「只带最近 N 轮」用 `fork` 做不到，真触发时反而丢最近的轮次、留更早的历史；侧线已回到官方默认的全文前缀（`client.js` 与测试 `git restore` 回 09-29 之前，单测 18 → **13** 例）。契约事实见该线设计文档 **C1b**、原因与 ZCode 官方复核见 `design/CHANGELOG.md` 2026-09-30 条。 |
| SSH | [`dsh-miasaki-ssh/`](../dsh-miasaki-ssh/) | DSH web SSH 插件 `@miasaki/dsh-ssh`（全新自研，2026-09-09 立项）：**会话头第一行**「SSH」段（与「对话 / 会话布」同一个胶囊，三段一体）+ **画布页面内部**那组按钮旁的「SSH」（走 canvas 的外部视图槽）+ 页面内交互式连接云服务器。**M1 代码完成，已 link 安装**；U0 可靠性闭环 + U1 统一工作区（2026-09-12）、A0 上下文桥（2026-09-14）、D1–D4 全屏浮层改造与**四轮真机验收**（2026-09-15）、**U2 主体落地**（2026-09-16：U2.1 多 shell / U2.3 工作区记忆 / U2.4 精确恢复）、**主页入口判据与落点收敛**（2026-09-25 B1/B2：只在主页 + 与会话头胶囊结构性互斥；2026-09-26 B3/B4：同排官方 chrome 实测让位 + 让位量的取数时机（过渡期逐帧跟随、安全线变化的同步重测），修与官方「▭」的按钮盒叠压）均已实施。**2026-09-26 对标 zcode（zai-org/ZCode）方案落地**（[对标调研与方案](../dsh-miasaki-ssh/design/2026-09-26-ssh-zcode-benchmark-plan.md)）：P0 三件套（keepalive 15s×3 + `buildConnectConfig()` 纯函数 + ssh2 `level` 错误词汇与私钥口令两码；`lib/exec.js` exec 前置；U2.2 SFTP 注入 zcode 降级链——sftp 视图无目录或会话打不开 ⇒ 零字节消耗直降 `mkdir -p && cat >`，mid-stream 失败记 `execOnlyUpload` 下次直走命令通道）+ P1-1 `~/.ssh/config` 别名导入（`ssh -G` 优先 + 自研解析回退，只导直连 alias）。单测 **310 例**、静态回归 **31/31**；**U3（跳板 / 本地转发）与 A1 工具面已于 2026-09-26 实施**（真协议探针 8/8，A1 工具面已实机验收）；**G1 SFTP 会话自愈 + G2 慢 viewer 背压暂停/恢复 2026-09-28 实机验收 23/23**（真 DSH 实例 × 真协议 sshd × 真实路由/票据/围栏，隔离 dataDir）。**仍待验**：真跳板建连 / 本地转发实机、真实云主机 SFTP 往返。 |
| 双模型 | [`dsh-miasaki-dual-model/`](../dsh-miasaki-dual-model/) | DSH web 双模型插件 `@miasaki/dsh-dual-model`（2026-09-10 立项）：会话级「主模型 + 辅助模型」，只要其一支持图片即可上传图片，输入框右下角（`conversation.input.right`）快速配置。**M1 实现完成，待实机验证**——M0 六项技术假设实测全部成立；准入走一行本体补丁（可选服务探测，未装插件零退化，规则 + 双基线入库并可离线自证）；单测 33 例、`verify-all dual-model` 12/12。设计文档与变更记录见其 `design/`。 |
| 外观 | [`dsh-miasaki-appearance/`](../dsh-miasaki-appearance/) | DSH web 外观插件 `@miasaki/dsh-appearance`（2026-09-11 立项）：设置里新增一栏**「外观」**，集中管理主题皮肤 / 壁纸 / 动效 / 会话效果。**M2 已收官（2026-09-12）**——M1 底座（设置栏 + 首帧注入 + 契约自检）实机六项全过后，S1–S6 依次落地 **皮肤层**（`derive-skins.mjs` 编译 105 token 表 + 首帧防闪色 boot style）、**壁纸与玻璃档位**（配置 v2、内置程序化渐变 + 本地图源、`color-mix` 表面透明度自动跟皮肤跟明暗）、**桌面壳让位协议**（`data-miasaki-theme-yield` 免刷新翻转、冲突自检）。走官方 `settings.section` 插槽 + `ctx.theme` 服务 + `webserver/index-inject`，**零 shell 改动、零第三方依赖**（配置自管 `~/.dsh/miasaki-appearance/config.json`）；总开关默认关闭、「关掉即原生」是硬契约。**2026-09-26 与官方「通用」设置页对照去重**：明暗偏好与正文字号是通用页 `AppearanceRow` / `FontSizeRow` 自己的行，外观页**不再做第二入口**，「主题」组只留官方没有的「皮肤」；`config.theme` 的 scheme / accent / fontSize 三个镜像字段同批删除（配置 v4），并立下「上新设项先过通用页对照」纪律（去重决策与 M3 → Boot Splash → M4 推进路线见该线 `design/2026-09-26-appearance-page-dedup-and-roadmap.md`）；同日 **V1 视觉统一**——单选控件全线换成官方「选择丸 + 下拉菜单」（`LanguageRow` 规格 + 官方 `Menu`），九宫格/表面旋钮/占位卡/运行信息同步对齐官方卡片与空态语言（见该线 `design/2026-09-26-appearance-visual-unification-and-roadmap.md`）；**2026-09-27 P1+P2 连续落地**——P2 Boot Splash 首帧启动画（`lib/splash.js` + `index-inject` 三行，首次启用官方 `html` 行 kind；配置 v5 `motion.bootSplash`；退场双信号 + 2.5s 兜底）、P1 M3 动效（纯 CSS 变量驱动层 + 三预设 + 强度倍率 + reduced-motion 降级），并加了「无可见效果」面板提示。单测 **120 例**、静态回归 **18/18**；M4 会话效果与恢复默认/导入导出待推。**2026-09-22 Boot Splash 首帧启动画设计定稿**（跨线新增项）：3080 首帧全屏启动画（三主题纹章动效 + 退场双信号 + 2.5s 超时兜底不挡错误页），与 desktop「Loading 2.0」契约见 `cross/boot-loading-2026-09-22.md`。**2026-10-05 新增「启动」设置栏（配置 v6 → v7）**：`boot` 板块（`intro` 片库枚举 + `audio` 音轨）集中管理 desktop 壳加载页的视频片头（`boot_intro_state` 命令读同一份配置，跨线契约与 avatar 同源：`lib/config.js` 的 `INTRO_CLIPS` ↔ `src-tauri/src/boot_intro.rs` 的 `INTRO_IDS` ↔ 提取脚本台账，三处新增一段须同改）；门控与 splash 同源（总开关关闭 ⇒ 壳侧一律不播）。**2026-10-08 应用图标预览化（随 2026-10-12 批提交）**：板块顶部「**当前生效**」64px 大预览块（预设 / 我的上传 / 出厂 / 文件失联四种来源分取口径，预览图 = 桌面壳读的同一个文件）+ 预设清单**三态显式区分**（加载中 = 骨架格 / 失败 = 原因 + 重试 / 空清单 = 未配置 dataDir 提示）+「我的上传」由选择丸**改回缩略图网格**（选择丸只显示文件名，而应用图标是**看图选**的东西）。顺带揪出并修掉**真 bug**：client 侧 `loadPresets` 存数组、渲染却按**响应对象形状**读（多套一层 `.presets`）⇒ `presetList` 恒为 null、「预设清单加载中…」**在任何环境下**都不消失（host 侧 `/presets` 一切正常）；**测试为何没抓到**——夹具当时注入的正是 `{ presets: [...] }` **响应形状**，恰好迎合错读的代码（**夹具把 bug 喂饱、实机全坏**，与「环境喂饱了闸门」同族）；三处收口 = 夹具改注入 state 真实形状 + **静态形状断言** + host 侧响应形状契约用例，A/B 对照改回错读当场 **5 条转红**。**2026-10-13 外观页控件规格对齐官方 + 图标预览二次收敛**（用户「外观页显示有问题，图标预览显示问题太大。设置页设计风格语言要统一」）：「太大」的根因是**两次收敛都只降像素、没改量级** —— 64 → 48px 仍高于官方设置页**任何**控件（选择丸/步进器 h36、`Button.sm` h28、Switch 36×20），在行里始终是唯一越级元素；本次改按**控件位口径**取 **32px**（< 行文本块 42px ⇒ 行高回到 76px，与官方行 75.5 重合）、格宽 `minmax(88 → 64px)`。同批订正三处「照官方抄了却改了一个值」的规格硬伤：选择丸 `r18` **胶囊** → 官方 `LanguageRow.selector` 的 `var(--dsw-radius-md)`（+ `padding 0 14px`）、步进器同样 `r18 → radius-md`、箭头 `3px → radius-xs`；图标格选中态由固定色阶 `neutral-bluish-400` 改走 alias 语义层（`Pill.active` 的 `button-ghost-active-*`，浅色 bluish-100/500、深色 bluish-750/600）。另修一处真「显示问题」：预设「默认」是深色底图标，深色主题下与面板底同色、只剩图形可见 ⇒ 预览图加 0.5px `border-l4` 描边。新增三条风格契约闸门（**圆角纯度** —— 每处 `border-radius` 必须是 `var(--dsw-radius-*)`；**配色纯度** —— 不得直引 `--dsw-static-*` 色阶原始值；尺寸 + 描边 + 格宽）。单测 **157 例**（2026-10-13 复跑；client 48 / config 36 / fence 6 / host 25 / icon-presets 8 / skins 7 / splash 8 / store 11 / avatar 8）/ 静态回归 18/18。**2026-10-14 真根因收口（推翻上一批的归因）**：用户三次报障（「图标预览显示问题太大」/「板块布局错乱」/「设置页设计风格语言要统一」）是**同一个底层缺陷** —— `PANEL_CSS` 模板字符串**内部**的一条注释把类名写成了 Markdown 行内码（一对反引号），JS 于是把它解析成「字符串属性访问 − 标签模板」：**合法 JS**，求值却是 **NaN** ⇒ `tag.textContent = NaN` ⇒ 注入的 style 只有 3 个字符、**0 条 CSS 规则** ⇒ 外观页自 2026-10-08「预览化」那批起**根本没有自己的 CSS**：图片按 PNG 原始尺寸 **512×512** 渲染（=「太大」）、九宫格退化成块级图片堆叠（=「错乱」）、只有本线 CSS 才有的选择丸/步进器/图标格/分隔线全缺（=「不像一家」；行式与标题**恰好**被 desktop 线 `dsh-pet-panel` 的同名 `.mia-*` 规则覆盖，两线共用类名是既定约定）。**四处检查全都没拦住**：`node --check`（是合法 JS）、静态风格契约正则（读的是源码**文本**，不是求值结果）、157 例单测（夹具只记录 createElement、没人读注入值）、以及**离线复刻渲染**（从源码文本截 `PANEL_CSS` 拼进 harness ⇒ 永远复刻出正常字符串 —— **复刻的是「我以为的代码」，不是「实际求值的代码」**）。**修法**：去掉那对反引号。**闸门**：新增**端到端**用例（真执行 factory、读注入元素的 `textContent`，断言是 string、长度 > 2000 且含 `.mia-iconImg`/`.mia-iconGrid`/`.mia-avatarPreview`/`.mia-select`/`.mia-stepper`；**A/B 对照**：注回反引号 ⇒ 当场转红报 `实得 number：NaN`，而 `node --check` 仍 exit 0，逐字复现「检查抓不到」的成因）。**真实实例验证**（临时 `dsh --profile miasaki --port 3099 --no-open` + Playwright 进「设置 → 外观」量盒子）：`.mia-iconImg` **512×512 → 32×32**、`.mia-iconGrid` **564×2086 `display:block` → 564×71 七列网格**、`.mia-iconCell` **554.7×521.5 → 73.7×71**、`.mia-select` **56.7×24 默认按钮/圆角 0 → 82×36/圆角 12px**、「应用图标」板块 **3354px → 554px**、面板总高 **5751px → 2950px**。全仓同类扫描（259 个 `.js`）：真实 CSS 模板常量共 3 个（本线 `PANEL_CSS`/`MOTION_CSS` + desktop 线 `dsh-pet-panel` 的 `PANEL_CSS`），修后全部完好。单测 **157 → 158 例**（client 48 → **49**）。**2026-10-14 续（另两件用户点名）**：① **「我的上传」加删除入口** —— 语义与「清除」划清（清除只回退出厂、文件一个字节不动；删除是**真删文件**、必须二次确认）；host 侧唯一出口判据 `isUserAvatarName`（同一条文件名白名单 + 不得是 `preset-*`，跨模块对账进测试：`ICON_PRESETS` 的每个预设名都必须命中白名单且被删除围栏拒绝）；删的若是当前选中项，host 顺带清空 `avatar.source`（复用同一条写盘链），写盘失败如实报 500。client 侧因 HTML 不允许 button 嵌套 button，格子外层换成定位容器 `.mia-uploadCell`（刻意的命名：`mia-iconCellWrap` 会以 `mia-iconCell` 开头、被「按前缀数格子」的既有断言多算一份）；删除按钮默认 `opacity:0 + pointer-events:none`、悬停或键盘聚焦才出现（与步进器箭头同款语汇）。**真实实例端到端验证**（临时 `dsh web` + Playwright 走完整 UI）：上传 → 格数 1→2；悬停 → `visible/opacity:1/pointer-events:auto`；**点删除 + 取消 ⇒ 文件仍在（一个字节没删）**；**确认 ⇒ 文件真消失、当前生效行自动回到「出厂图标」**；页面零错误。单测 **158 → 160 例**。② **桌面 / 开始菜单快捷方式图标跟随**（见桌面端线当日记录）：`launcher_icon` 只管运行中的窗口与托盘，`.lnk` 里那个 IconLocation 运行期改不到 —— 这才是用户「桌面启动图标没变」的真因（配置写入一直是好的）。新增 `src-tauri/src/shortcut_icon.rs`：PNG → 多尺寸 ICO（16/32/48/256，全 DIB 条目）→ 改写**只指向本程序**的 `.lnk` → `SHChangeNotify` 刷图标缓存；**手写 COM vtable**（`windows-sys` 只给 FFI，不做接口定义；加 `windows` crate 会引入一整棵生成代码，而这里只要两个接口的三个方法），两张表逐字段对照 `windows-0.58.0` 的官方生成代码，两个 IID 照抄。`cargo test` **193 → 199 例**（ICO 编码 5 + **临时 .lnk 的 vtable 端到端 1**：`SetPath`/`SetIconLocation` 写完再 `Load` 读回，覆盖索引 3/5/6/16/17/20 —— 手写 vtable 错一位不是编译错误而是 UB，这条用例把它按在测试里）。**已在真实壳里验证「清除回退出厂」路径**（`pet.log` 实证 `launcher-icon: 快捷方式图标已回退出厂态（1 个 .lnk）`）。**一处取证环境边界**（记下来）：受管子进程写**工作区外**被沙箱拒（`os error 5`，同一路径用 PowerShell 写却是通的）⇒ 「写 ICO」这一步本会话验不了，判据归用户实机（矩阵 **D19 / D20**）。**2026-10-19 M5「文字」板块（配置 v7 → v8）**：社区插件 `dsh-font-probe` 分析后拍板「合并进本线、不原样安装」——对照本机实装 0.2.1-rc.2 官方源码核实其 README 立论（「官方没有字体族选项」）已过时（`dsh-client-ui-theme` 0.2.1 起内置正文字体/代码字体/终端字体三行与正文字号/**代码字号**），故本板块**只做官方没有的**：界面/标题字重（300–900，选择丸）+ 排版四件套（字距/行距/段距/首行缩进，步进器；行距为叠加公式 `calc(24px + var(--dsh-content-font-delta) + Xpx)`）+ 吸底总预览与**草稿确认制**（复刻其验证过的交互：控件只改草稿、点「确认应用」才写盘）。实现：host 侧纯函数 `buildTextCss` 编译整段 CSS 随 `/state` 与 `/config` 响应下发（与 `wallpaperLayers` 同款「host 计算、client 注册」），client 写独立 style 标签（撤销 = 移除 = 官方恢复；不进 boot style——刷新后先原生后套上，同 M4 已知限制）；排版四项只作用于 `[class*="_markdown"]`（刻意不用全局 `p`）。单测 **165 → 179 例**（config +5 / client +7 / host +2）、静态 18/18；设计见该线 `design/2026-10-19-appearance-m5-text-typography-design.md`。 |
| 用量统计 | [`dsh-miasaki-usage/`](../dsh-miasaki-usage/) | DSH web 插件 `dsh-token-monitor`（v0.6.1，**2026-09-26 由桌面端线迁出、独立成第八线**）：会话「用量」Tab（纯当前会话视角 —— 上下文剩余 / 官方聚合 / 按会话过滤的实时明细 / 活跃时长）+ 侧栏脚部「用量统计」入口 → 全局浮窗（总览六卡 / 年热力图 / 使用趋势 / 模型用量 + 会话活跃分布 / 今日与限额）。**两条「干净」**：**① 接入干净** —— 本仓唯一「纯官方契约、零 miasaki 耦合」的插件（host 半只用官方 `webServer` / `llm/stream` / `tools/result` / `sessionProjections` / `tokenMeter` / `sessionQuery`，client 半只用官方三个槽位 `conversation.view` / `sidebar.footer.action` / `shell.overlay`），不碰主题、不碰补丁、不依赖其它 miasaki 包，因此可单独装进任意官方 DSH profile；**② 统计干净** —— **账本按 profile 分区**（`~/.dsh/plugins-data/dsh-token-monitor/<profile>/`），官方桌面端只记载官方自己这个实例的消耗，不再与自制壳（`miasaki`）/ 浏览器 GUI（`web`）混账；分区前的混合账一次性归位到 `miasaki/`，官方侧从零累计。2026-09-26 官方桌面端 profile 隔离为纯净官方版后**只挂回这一条**；装法由 `file:` 改 `link:`（消除副本漂移）。**2026-09-29（v0.6.1）修掉全局浮窗「打开慢」**：标题折叠加**负缓存**（账本里 69% 的会话日志已不存在，旧实现只在成功时写缓存 ⇒ 折叠路径永不收敛、每 5 秒轮询都重跑一遍并付两次全量 `persistence.list()`）+ **首屏不再为折叠排队**（折叠整读会话日志、4 并发独占事件循环 3.3–4.5 秒，任何"等一小段"的定时器都会被饿死）—— 端到端实测首屏 **2761ms → 2ms**、稳态每请求 **327ms → 0–1ms**。 |
| 免费模型 | [`dsh-miasaki-free-model/`](../dsh-miasaki-free-model/) | DSH web 插件 `@miasaki/dsh-free-model`（v0.4.0，**2026-09-28 由桌面端线迁出、独立成第九线** —— 原 `plugins/dsh-free-model-pool`，迁出同批更名并扩容职责）：**多来源免费模型聚合器**。**① 免 Key 车道（M1 已落地）**：经**官方 `llm` 契约**枚举本机所有已注册 provider 路由（`listProviders × listModels × resolveModelInfo`），`dsh-our-free-model` 这类免 Key 车道与自配平台进**同一张模型卡、同一套 verdict** —— 只读官方契约、零改第三方、对方零配合；三条纪律：逐 provider 隔离失败（一个平台挂了只进 `partial[]`）／逐调用超时与失败回落／**能力只到能被证明的程度**（适配器不声明工具参数就标"未声明·需实测"，不猜 false）；免费判定含 **L0 provider 级免 Key 车道**（`/free/i` 命中，刻意不硬编码插件名）。**② 本机自配平台**：扫 `llm-pi-ai.providers` 中带 baseURL 的路由，分层规则（`:free` / `-free` 后缀 · 定价全零 · 名称含「免费·free」）检出免费模型并标注命中依据，给出能力画像（工具调用、tool_choice、视觉、推理、编码、长上下文、**子代理可用性**）与决策摘要，可显式写入 provider models、切换子代理后端。**路由信任围栏**：composition 的 `connection` 准入优先且**逐请求读取**，缺席时结构层复刻；围栏**先于 method 检查与业务**（此前 4 条 `/freemodel-api/*` 路由裸奔，而 `/apply` 是写配置的动作）。**界面**：M2 曾往模型页挂过两个落点（`settings.models.footer` 与 `settings.models.provider-card`），**都已撤销** —— 前者是"塞在别人页面底部"的设计问题；后者是**风险**问题（官方模型页的编辑面板也会 dispatch 那个槽，occupant 一出问题就整树白屏；闸门见 `client-bundle.test.js`）。⚠️ 2026-09-28 那次「点供应商编辑白屏」经浏览器自动化复盘确认**真凶是 desktop 线 `patches/dsh-client-ui-settings-models` 在 0.2.0-rc.1 上的运行时补丁产物**（`ModelListEditor` 运行时报 `react_jsx_runtime.jsx is not a function`），与本线无关。当前形态见下条。**界面（续五修订）**：设置里那一栏「**免费模型**」就是上游插件 `dsh-our-free-model` 的设置页本身 —— 本线用 [`patches/dsh-our-free-model/`](../dsh-miasaki-free-model/patches/dsh-our-free-model/) 在它里面做**增量**（去掉公告分区与首启弹窗、左栏改名、模型清单后挂「本机自配平台」；**十二处**锚点改写本机安装副本，可重放 / 可自检 / 可回退，它自升级后重打即可 —— 2026-10-12 已对齐上游 **2.1.0**（一处 `apply-upgrade-long-timeout` 因上游自修而**退役**、公告中心两处**拆成两条**，净数仍十二处；`verify 12/12` + self-test 22 条全绿））。本线自己的 `settings.section` 改为**条件注册**：上游在场就让位（保证只有一个入口），它不在场时才顶上。**动作（M3）**：模型卡可「实测」（接 `dsh-model-probe` 的两段式探测，那个可选插件缺席时整块隐藏按钮）与「设为默认」（走**官方** `agentDefaultModel.saveSelection`，下一次会话立即生效）；**子代理指派的核实结论是"官方没有写路径"**（`subagentModelSelection` 只有只读 `current()`），故那条保留文件级改写并在 README 标注。闸门 `verify-all free-model` **15/15**（trust 15 / scan 15 / client-bundle **9** / default-model 7 / settings-read 10 / routes 6，合计 **62 例**；另含上游增量补丁的 3 件语法 + 1 件自证）。**2026-09-28 内核升到 `0.2.0-rc.1` 后复验**：契约面零适配（`settings.section` 与 `settings.models.provider-card` 逐字节未变、`llm` 五方法全在、`agentDefaultModel` 与 `connection.requestRejection` 未变），并起临时 host 打通三条业务路由；同批抓到并修掉一个真缺陷（webServer 的 exact 路由**按 path 去重**，同路径注册两条会让**整个插件不激活** —— 已加"路径唯一"闸门把该约束前移）。设计规划（M0–M4、来源取数与与第三方插件的边界）见 [`cross/free-model-unified-page-2026-09-28.md`](../dsh-miasaki-shared-docs/cross/free-model-unified-page-2026-09-28.md)。 |
| 共享参考 | [`dsh-miasaki-shared-docs/`](../dsh-miasaki-shared-docs/) | `cross/` 跨线设计契约（如 A×B 桌宠↔fleet 联动、sidebar 路线讨论）、`dsh-platform/` DSH 平台调研与升级回归记录。 |

九条线代码零耦合，仅共享 `dsh-miasaki-shared-docs/`；跨线引用使用 `../dsh-miasaki-shared-docs/…` 相对路径（同仓 clone 后不断）。

## 仓库结构

```
dsh-miasaki/
├─ dsh-miasaki-desktop/     # 桌面端线（design/ 在其内；patches/ 为 DSH 运行时补丁：规则 + 基线 + CLI）
├─ dsh-miasaki-fleet/       # Fleet 线（agents / state / tasks / workers / fleet-monitor / docs / design / tests）
├─ dsh-miasaki-canvas/      # Canvas 线（design/ 在其内）
├─ dsh-miasaki-sidebar/     # Sidebar 线（design/ 在其内：路线 D 总设计 / CHANGELOG）
├─ dsh-miasaki-ssh/         # SSH 线（index.js + lib/ + app.js + test/；design/ 在其内）
├─ dsh-miasaki-dual-model/  # 双模型线（index.js + client.js + lib/ + test/ + patches/；design/ 在其内）
├─ dsh-miasaki-appearance/  # 外观线（index.js + client.js + lib/ + test/；design/ 在其内）
├─ dsh-miasaki-usage/       # 用量统计线（`dsh-token-monitor` 插件本体：package.json + lib/ + scripts/ + cordis.patch.yml；design/ 在其内）
├─ dsh-miasaki-free-model/  # 免费模型线（`@miasaki/dsh-free-model` 插件本体：package.json + lib/ + test/ + cordis.patch.yml；design/ 在其内）
├─ dsh-miasaki-shared-docs/ # 跨线共享参考（含 cross/smoke-test-matrix.md 回归矩阵）
├─ scripts/verify-all.mjs   # 九线统一静态回归入口（L0 + L1）
└─ .gitignore               # _refs/ vendor/ dist/ .vs/ .workbuddy/ .learnings/ AGENTS.md 等均已忽略
```

## 统一回归（九线）

> 九线全部纳入统一回归；需要重启 host 或真机的实机项（插件加载 / 桌面壳冒烟 / 跨线联动）不在此脚本内。

**CI 已接入（2026-09-14）**：`.github/workflows/verify-all.yml` 在 `windows-latest` 上跑同一套回归
（push `main`/`master` + 任意 PR + 手动触发），使质量保证不再只依赖"维护者记得在本机跑一次"。
runner 自带 MSVC，因此本地 Git Bash 下 `cargo test` 的 `link.exe` 环境假阴性在 CI 中变成真信号。
CI 先装**三条有依赖的线**再跑闸门：sidebar 与 ssh 用 `pnpm install --frozen-lockfile`、
desktop 用 `npm ci --omit=dev`；canvas / fleet / dual-model / appearance / usage / free-model 已核实零依赖、无需安装。
（依赖缺失的实测后果、Node 22.19.0 与 pnpm 11 的版本取舍、45 分钟超时的理由，均写在该文件头部注释里。）

> **EOL 纪律（2026-09-14 起）**：仓库用 `.gitattributes`（`* -text`）禁止一切换行符转换。本仓多项检查做
> **逐字节比对**（desktop/dual-model 的 `patch verify` 比 SHA、appearance 的 `derive-skins --check` 重算 token 表），
> CI 首跑正是因 `windows-latest` 默认 `core.autocrlf=true` 把 LF 转成 CRLF 而失败 8 项。
> `-text` 规则优先于本机 `core.autocrlf`，因此任何机器 checkout 出的字节都一致 —— 编辑文件时请勿引入 CRLF。

```bash
node scripts/verify-all.mjs               # 九线 + 仓库级治理闸门（L0 静态检查 + L1 单线单测）
node scripts/verify-all.mjs usage         # 只跑一条线（sidebar / canvas / fleet / desktop / ssh / dual-model / appearance / usage / free-model / repo）
node scripts/verify-all.mjs --record      # 全量并把结果落账 _refs/regression-log.jsonl（归档区，不入库、不进 CI）
node scripts/verify-all.mjs --replay _refs/regression-log.jsonl   # 不回跑，只读历史记录做汇总 + 闸门项名集合对账
```

**结果落账与回放（2026-11-04，`scripts/verify-record.mjs`）**：布尔红绿会丢失「长的是用例还是闸门」的
趋势信息。`--record` 每次全量追加一行 JSONL（每项 exit code + 耗时 + git/Node 版本），并按四组统计：
**syntax**（`node --check`）/ **test**（单测与 `cargo test`）/ **contract**（源码契约、`--check` CLI、patch verify
等确定性闸门）/ **governance**（repo 七道）。`--replay` 不回跑任何检查：输出与当次同构的汇总、
**闸门项名集合对账**（新增/退役，防改名漂移——与 `doc-versions` 互补：后者盯版本号，本机制盯项名集合）、
逐项重判历史失败项（2026-11-06 收紧：`summary` / `byLine` 即使谎报全绿，也按逐项 `code` 重判并退出 1；自测锁死这条反向）。判据 4「记账不得挡回归」：写失败只警告、不影响退出码。**借鉴与改形边界**：
一手源是字节跳动《让改进有迹可循：Storage Agent Family Eval 工程实践》§2.2「运行与评分解耦、重评不重跑」——
文章保存可重评的运行轨迹，而本仓判定即运行（闸门当场扫当前代码并判退出码），对旧状态重放等于 checkout 旧代码，
故只做落账 + 对账、**不做重放判定**。设计提案（规划类，不入库）在
`_refs/internal-plans/article-borrow-2026-11-04-storage-agent-eval.md`。

仓库级治理闸门**七项**（`node scripts/verify-all.mjs repo` 一把跑）也可单独跑：`check-silent-guards.mjs`
（守卫必须显式失败）、`check-doc-versions.mjs`（版本台账）、**`check-message-sources.mjs`**（会话消息来源
—— DSH 0.1.7 起 v4 要求 producer-owned kind，禁止退役的 `{ kind: "plugin", … }`；同时体检本机已装插件）、
**`check-md-links.mjs`**（入库文档的相对链接必须解析到**已入库**目标）、**`check-lock-sync.mjs`**
（锁文件与 `package.json` 的直接依赖 specifier 必须一致 —— 把「CI 红在装依赖那一步」提前到推送前）、
**`check-style.mjs`**（**2026-09-30 新增**：入库文本的**文件形态**（LF / 无 BOM / 末行换行）与
**公开仓库脱敏**（`C:\Users\<真名>\…` 绝对路径）—— 这两条都是成文但此前无闸门的纪律；
存量 54 处冻结在 `scripts/style-baseline.json`，**脱敏类刻意无基线**（新增即失败）。
**`check-pulse-contract.mjs`**（**2026-10-05 新增**：fleet 脉冲的生产/消费字段集对账——防「publish-pulse
改字段名、桌宠静默读不到、该亮不亮且无红灯」的跨线漂移；生产集由闸门现跑入库发布器取得，
消费集从 `main.rs` 的 `parse_pulse_flag` 锚定抽取，抽不到即失败）。
会话日志取证用 **`inspect-session-sources.mjs`**（按帧解压多帧 zstd，报告每条 durable 消息的 `source.kind`；
会话日志逐帧追加，整文件解压只能读出第一帧）。

**2026-11-15 基线（全量 200 项检查，十类全 PASS；DSH 实装 0.2.2-rc.3 —— 跨 5 个发布的大版本升级）**：
sidebar **10/10**、canvas 15/15、fleet 34/34、desktop **46/46**、ssh 31/31、dual-model 16/16、appearance 18/18、
usage 7/7、free-model 16/16、repo 7/7（分母为检查项数；2026-11-15 晚 Node 22.19.0 全量实跑，与 CI 同版本）。
本日三段演进（同一天、逐段实跑）：升级前同环境 **202 项**（desktop 45）→ 第一段升级后 **201 项**（desktop 44：
**settings-models 补丁退役** —— 官方 0.2.2 重写模型设置页，`editing` 从 `Map<index>` 改单目标、
`reindexOnRemove` 删除、locale 扩到 8+ 种，补丁的 index 口径状态失效；按「宁可退役、不半改」处理，
`patch.mjs` 加 `RETIRED` 标记、`patch-live-audit` 自动跳过、其 `verify` 自证项从 `verify-all` 下线）
→ 第二段 model-probe **+2**、审查退役 **−3** ⇒ **200 项**（desktop **46** / sidebar **10**）。
**第二段（同日晚）**：`dsh-model-probe` 新增 client 半 —— 注册官方预留的 `settings.models.footer`
「连通性测试」扩展区（**不改官方文件 ⇒ 免疫后续升级**；首次实现误用 `settings.section` 另开一栏，
用户点名「为什么单列一个设置页」后当日订正）+ host `GET /model-probe-api/models` 枚举，
`verify-all desktop` +2（`client.js` 语法 + `test/models.test.js` 6 例）；dual-model 改为**会话级手动切换**
（0.2.2 的 `agent/request` 硬校验使「按图自动路由」必然抛错，旧实现退役）。
**审查退役（同日晚，用户拍板「用官方的」）**：Sidebar 审查 tab 整体退役 ⇒ `verify-all sidebar` 13 → **10/10**
（2 语法 + 8 测试文件；4 个审查测试文件删除、新增 `review-retired.test.js` 4 例防回潮，单测 104 → 85 例），
官方 `changes-review`（`@deepseek-ai/dsh-client-ui-deliverables`，随 `dsh-web-app` 提供）接替改动对比。
**本次升级的三条工程结论**：① **client 产物首次改为 minified**（chat 13,374 行 → 19 行），补丁锚点必须按
产物形态书写（无缩进、字符串多为反引号、`/* @__PURE__ */` 等注释被剥离）—— 12 件补丁中 2 件零适配
（attachment 的 CSS 串仍在；dual-model 的 host 侧产物未压缩）、6 件改写锚点、1 件退役、其余不适用；
② **单向门**：0.2.2 写 subagent catalog 载荷 v3，升级后建过 subagent 的 Session 无法降级 —— 升级前已备份
`~/.dsh/sessions`（391.6 MB / 461 文件）与 profile 配置；③ **registry 事故**：官方 registry 全局安装卡 34 分钟
（缓存已清空、CPU 空转），改用 `--registry https://registry.npmmirror.com` 5 分钟完成，**未改全局 registry 配置**。
profile 迁移与 preset 模板修复（workflow-ptc / list-agents 移除 / modelSelection+modelDiscovery / interrupt:false）
详见 desktop `design/CHANGELOG.md`「2026-11-15」与 `_refs/audit-0.2.2/` 三份审计。

**2026-09-19 基线（全量 81 项检查，七线全 PASS）**：sidebar 10/10、canvas 11/11、fleet 15/15、desktop 11/11、ssh 12/12、dual-model 10/10、appearance 12/12
（**分母为检查项数**：syntax + 单测文件 + 补丁自证；如 ssh 的 12 项内含 113 例单测、canvas 的 11 项内含 89 例单测、appearance 的 12 项内含 60 例单测、sidebar 的 10 项内含 62 例单测）。

**2026-09-24 基线（全量 98 项检查，七线全 PASS；DSH 已实装 0.1.7-alpha.2，六个补丁全部重打、`EDITS` 零改）**：sidebar 10/10、canvas 11/11、fleet 15/15、desktop 22/22（含 6 个补丁自证 + 注入脚本语法闸门 + 鉴权 cookie 兜底链行为闸门 + 启动页 S4a 视觉层契约 + 桌宠资产链完整性闸门）、ssh 12/12、dual-model 12/12、appearance 16/16。
desktop 项含 `cargo test`（35 例 Rust 单测：launcher 图标白名单与方图缩放 6 例 + 桌宠状态机与持久化 16 例 + 启动链 pulse 陈旧语义 / backend backoff / netstat 解析 6 例 + 隐藏态主题头像悬浮球 `dot.rs` 7 例）与 `patch verify` ×6（六个运行时补丁由基线原始文件重建并与产物逐字节比对），
外加 `themes/src/*.js` 拼接产物 `injected/theme-init.js` 的语法闸门 1 项 + 鉴权 cookie 兜底链行为闸门 6 例（不覆写预置 cookie / 401 熔断上限）+ 启动页契约 11 例（S4a 视觉层 10 + S3 拖放安全网 1）+ 桌宠资产链完整性闸门 1 项（引用齐全 / 再生源在位 / 无孤儿派生）、`plugins/dsh-model-probe` 入口语法 **4 项**（2026-11-15 起含 client.js）+ 连通性判定表 20 例 + settings 读取双轨 12 例 + **模型清单枚举 6 例**（`test/models.test.js`，`listProbeModels`）、
`plugins/dsh-free-model-pool` 语法 2 项 + settings 双轨 10 例 + routes 5 例
——script 会在 `PATH` 外自动探测 `~/.cargo/bin/cargo`。dual-model 项含 33 例单测（含 client 契约 4 例）与 `patch verify`（图片准入补丁离线自证）。

**2026-09-26 增量（第八线接入）**：新增 `usage` 线 **3/3**（`lib/index.js` 与
`scripts/dedupe-usage-ledger.mjs` 语法闸门 + client bundle 装载契约自检 —— 后者把 client.js 当脚本
真实执行并喂 react stub，能抓出「CSS 模板字符串被反引号提前闭合」那类整包加载失败）。
该线由 desktop 线迁出，同批把跨会话账本改为**按 profile 分区**（官方桌面端只记载官方消耗），
设计与验证见 [`dsh-miasaki-usage/design/CHANGELOG.md`](../dsh-miasaki-usage/design/CHANGELOG.md)。

**2026-09-26 深夜基线（全量 113 项检查，八线全 PASS；同批完成仓库清仓）**：sidebar 10/10、canvas 12/12、
fleet 15/15、desktop 33/33（含 `cargo test` + 6 个补丁离线自证）、ssh 12/12、dual-model 12/12、appearance 16/16、usage 3/3。
本批把 09-14 → 09-26 积压十二天的改动（usage 线迁出、desktop P7/P9/P10、canvas 存储治理与 `sessions/sync` 恒 400 修复、
ssh B1–B4 让位修复、DSH 平台调研）与仓库清仓一并提交：**删除 7 条线的 25 项死代码/冗余**（其中 usage 的
`scanTemplateLiterals` 由死代码**接线为装载闸门的第 3 项防线**），并回收 25.9 MB 测试残留。
逐条清单（含「审计误判但复核后保留」的反例）见
`dsh-miasaki-shared-docs/repo-review-2026-09-26.md` §七（2026-10-08 移出公开仓 → 本地 `_refs/internal-plans/`），
各线变更记录见各自 `design/CHANGELOG.md`。
> ※ 审计纪律注记：本轮 15 名只读审计员给出的删除建议中，**有 4 条经 Lead 复核后推翻**（`mergePanelCard()`
> 实为活代码、`card-positions` 迁移代码非死代码、`states/idle.png` 归属看串行、`pet-hide/pet-show` 与
> `hide/show` 是两对值）——「零引用」结论必须写清判据，否则极易把迁移代码、兼容回退与活模板调用当垃圾清掉。

**同批修复与空间回收（2026-09-26 深夜·续）** `[实测]`：
① **appearance 配置写盘失败不再假报成功** —— 失败一律 `500 + error:'persist-failed' + changed:false` +
人类可读原因，`client.js` 文案优先级改 `message > error > HTTP <status>`；`lib/store.js` 的原子写临时名加
pid/时间戳（防多实例互踩半截 JSON）；新增 EEXIST 故障注入回归闸门 1 例（appearance 单测 95 → **98 例**、闸门 16/16）。
② **playwright 补丁基线常量对齐** —— `BASELINE_DSH_VERSION` 由 `0.1.7-alpha.2` 改为 `0.1.7-rc.2`，
此前它让 `scripts/patch-live-audit.mjs` 把本件的任何「未打上」都解释成版本漂移，`exit 1` 的真回归分支永不触发。
③ **回收 10.42 GB** 可回收空间（外部工具 tmp 缓存 / 探针项目 / 二进制与画布数据备份 / 参考克隆 / 外部会话目录）；
**刻意保留** `_refs/miasaki-codesign.pfx`（签名私钥）、`_refs/scripts-archive/`、`vendor/`（官方源码对照）、
`dsh-miasaki-desktop/dist/`（已签名发布产物）。修复后全量回归仍 **113/113 全 PASS**。

**2026-09-26 深夜·续二（全量 119 项检查，八线 + 仓库级全 PASS）** `[实测]` —— 治「逐例修不解决问题」的那一类：

- **新增仓库级治理闸门类别 `repo`（2 项，跨八线、不属于任何单线）**：
  - **`silent-guards`（守卫必须显式失败）** —— 四类形态：R1 静默跳过守卫 / R2 构建链静默吞错 /
    R3 静默回退读取 / R4 声明清单缺口。存量 **58 类冻结**在 `scripts/silent-guard-baseline.json`
    （**是债，不是背书**），**新增即失败**；确认刻意降级可在命中行或上一行写 `// guard-ok: <理由>` 就地豁免。
    扫描边界**刻意收窄**：只扫 host 半与构建链 —— 全仓空 catch 有 250+ 处，绝大多数是浏览器侧的正当降级
    （隐私模式 / 布局未定 / socket 已关），全判为问题会让闸门被自己的噪声淹没；本闸门**抓不到**的形态
    （写失败返回成功、运行时才成立的断链）已在脚本头部逐条写明。
    **闸门首跑即抓到真缺陷**：`appearance/package.json` 的 `files` 缺 `assets/`，而 `lib/icon-presets.js`
    引用 `assets/presets/*.png` ⇒ 位图预设会在安装时静默丢失（仓库里有、装完没有）。
    故障注入自证：无豁免注入 → `exit 1` 且点名位置；加 `guard-ok` → `exit 0`；清理后归零。
  - **`doc-versions`（版本台账 vs `package.json`）** —— 根 README 新增 `<!-- version-ledger -->` 台账块，
    与八线 `package.json` 逐字校验；故障注入（Fleet 改 `0.19.0`）→ `exit 1`，`--update` 精确修回。
- **fleet-monitor 补齐三道信任围栏** —— 它此前是全仓唯一「写接口零鉴权 + CORS 通配 `*`」的组合
  （`POST /api/toggle/:agentId` 直接落盘 `control.json`；**只绑 127.0.0.1 不构成鉴权**，浏览器可以代发跨站请求）。
  新增 `fleet-monitor/fence.cjs`（Host / `sec-fetch-site` / Origin 三道，与 appearance·ssh·sidebar 同构）
  + `tests/fleet-monitor.test.mjs` 11 例（围栏排在**所有**路由之前、403 不带任何 CORS 头、
  「过围栏才进业务分支」用不可写 agentId 反证），`server.js` 改为具名 `handleRequest` + `require.main` 守卫
  以便单测不起监听。**fleet 15 → 17 项**。
- **实机验收债务可度量** —— [回归矩阵 §3.0](../dsh-miasaki-shared-docs/cross/smoke-test-matrix.md)
  新增**可勾选台账 38 项**（此前该文件 checkbox 数为 **0**，「六条线实机验收全部积压」在文档里不可见、
  没有任何机制保证它会发生）；并补上矩阵里一直缺失的 **§3.10 双模型判据节**
  （2026-09-10 就完成 M1 却始终没有验收节 = 没有判据）。
- **治理层**：CI 注释「七线」→「八线」（5 处，依赖分布清单补 `usage`，删掉会先过期的 desktop 写死项数）；
  落地根 **`.editorconfig`**（默认 LF + UTF-8 无 BOM；例外只给会被外部工具写回 BOM 的 fleet 产物，
  存量 17 处 CRLF 不批量转换以免零语义 diff 淹没真实改动）。
- **仍缺**：`lint` / `format` 工具链（当前只有编辑器约定，没有 CI 级强制）；
  30+ 处文档「当前态失真」的逐条订正（版本台账闸门只覆盖版本号这一类）。

**2026-09-26 深夜·续三（外观线与官方「通用」设置页对照去重）** `[实测]`：用户「通用设置里有的，
外观设置就不需要有了」。逐行取证官方「通用」页（`settings.general.item` 槽 6 行：语言 /
外观(浅·深·跟随系统) / 字号 / 会话视图 / 回车行为 / 权限预设）后，外观页**移除明暗偏好与
正文字号两行**（M1 起的「同一 `ctx.theme` 偏好第二入口」，不做只读回显），「主题」组只留
官方三立方没有的「皮肤」；连带删除 `config.theme` 的 scheme / accent / fontSize 三个
镜像死字段（`accent` 从未接 UI）与无消费者的 `data-mia-scheme` 属性，配置 **v3 → v4**
（删字段无需搬运，sanitize 直接丢弃）。新增「与通用页不重复」回归闸门 1 例
（面板不渲染两行文本、无 `.mia-cube` 节点、无 `px` 单位节点），单测 **98 → 100 例**、
`appearance` 仍 **16/16**、`repo` **2/2**。去重决策（D1–D5）与持续推进路线
（M3 动效 → Boot Splash 实施 → M4 会话效果，及「上新设项先过通用页对照」纪律）见
[`dsh-miasaki-appearance/design/2026-09-26-appearance-page-dedup-and-roadmap.md`](../dsh-miasaki-appearance/design/2026-09-26-appearance-page-dedup-and-roadmap.md)；
回归矩阵 §3.5 判据改写 + §3.0 台账外观 6 → 7 项（新增 D7 去重复核）。**实机待用户重启
`dsh web` 后验收**。

**2026-09-26 深夜·续四（外观页 V1 视觉统一已实施）** `[实测]`：用户「不够美观、和 dsh 设置页
设计语言不够统一、功能也不完善」→ 拍板「只做 V1」。根因是**控件形态选错**：官方设置行的单选
标准控件是**选择丸 + 下拉菜单**（`LanguageRow`/`PermissionRow` 规格 + 官方 `Menu`），本线却用了
一排 Pill。四处单选（皮肤 / 壁纸图源 / 玻璃档位 / 我的上传）全换**官方选择丸 + Menu**；
九宫格换官方卡片语言（r16 + border-l4）；表面四旋钮换官方双列字段网格；M3/M4 占位换官方
dashed 卡；运行信息收敛为面板底部一行；Pill 整类退场。行为逻辑与配置**零改动**，单测
**100 → 101 例**（新增「选择丸 + Menu」控件闸门）、`appearance` 仍 **16/16**。功能路线
P1 M3 动效 → P2 Boot Splash 实施 → P3 M4 会话效果 → P4 恢复默认 → P5 导入导出 →
P6 壁纸双图/URL 源，见
[`dsh-miasaki-appearance/design/2026-09-26-appearance-visual-unification-and-roadmap.md`](../dsh-miasaki-appearance/design/2026-09-26-appearance-visual-unification-and-roadmap.md)。
**实机待用户重启 `dsh web` 后验收**（四个选择丸开合 / 菜单键盘 / dashed 占位 / 三主题）。

**2026-09-27（外观线 P2 Boot Splash 实施 + 「开启没效果」诊断）** `[实测]`：用户「p2 开工」并反馈
「外观设置开启了没什么效果」。诊断结论（不是失效，是默认配置下三层效果互相抵消）：皮肤停在
「纯净」= 原生配色（设计如此）；壁纸层被 **100% 不透明的官方表面**挡住（params 层全 100 ⇒
不注册半透明）；`mica` 档在 Win11 桌面壳下走系统云母、页面侧模糊被 W4.2 规则有意关掉 ⇒
可见变化趋近零。盘上配置经 `buildBootScript` / `buildBootStyle` 离线复算，`data-mia-*` 属性与
壁纸/玻璃 CSS 行**均在场**（注入没问题，是可见性条件没凑齐）。**见效方法**：换皮肤 / 玻璃换
frost·light / 表面不透明度降到 60–80（判据与复算证据记入回归矩阵 §3.5 诊断注记）。
P2 实施：新增 `lib/splash.js`（style/html/script 三纯函数 + 门控；颜色全部 var() 经 body 继承、
明暗跟随官方属性切换，纹章双环 zafkiel 顺 / kurkuriel 逆 / pure 静止，三点流动，reduced-motion
全静止，退场双信号 + 2.5s 超时 + 幂等）；`index.js` 既有 `index-inject` 订阅内追加三行（**首次启用官方 `html` 行 kind**）；
配置 **v4 → v5** `motion.bootSplash`；client `apply()` 调 `__miaSplashExit()`。S1 用 vendor
`injections.ts` 逐行取证 + 官方同款渲染逻辑离线端到端验证五行落点。单测 **101 → 111 例**
（splash 8 + host +2 + config 迁移断言）、`appearance` **16 → 18 项**、`repo` **2/2**。
**S5 实机待用户重启 `dsh web` 后验收**（启动画出现 / ≤400ms 淡出 / 401 硬用例 / 关掉即原生 diff=0）。

**2026-09-26 深夜·续五（ssh 对标 zcode 方案落地 + 静态闸门补强）** `[实测]`：用户对 ssh 线
[对标调研与方案](../dsh-miasaki-ssh/design/2026-09-26-ssh-zcode-benchmark-plan.md)（智谱
zai-org/ZCode v3.14.3）拍板「按建议开工」（D1② P0 三件套全做 / D5② 降级链并进 U2.2 /
D2① ssh config 只导直连 alias）。落地：① **P0-1 连接健壮性**——keepalive 15s×3（真协议
探针 6/6 PASS：吞掉服务端外发字节模拟静默断开，60043ms 收到 `Keepalive timeout` 归
`TIMEOUT`，对照组零错误）；`buildConnectConfig()` 纯函数化（握手预算/keepalive/agent
三条口径可单测）；`classifyError()` 新增 ssh2 `level` 分级与私钥口令两码。② **P0-3 exec
前置**（`lib/exec.js`）：POSIX `/bin/sh -c` 包装、close 收尾 + exit 码优先 + 50ms 排空、
banner/motd 跳过。③ **U2.2 SFTP**（`lib/paths.js` / `lib/sftp.js` / `lib/limits.js` +
8 个 REST 端点 + `sftp-ui.js` 右抽屉）：zcode 降级链（目录在 sftp 视图不存在 / 会话打不开
⇒ 零字节消耗直降 `mkdir -p && cat >`）；**偏离登记**：单次 HTTP 源流不可回放 ⇒ mid-stream
失败不就地降级，记 `execOnlyUpload` 下次直走命令通道。④ **P1-1 ssh config 导入**
（`lib/sshConfig.js`）：`ssh -G` 优先 + 自研解析回退，只导直连 alias（含 ProxyJump 的禁选
不静默丢）。单测 **153 → 225 例**。**闸门补强（本轮整理发现的口子）**：CHANGELOG 原写
「新模块进静态闸门」，但 `planSsh` 的语法检查清单**没有**这 6 个新模块（14→20 全靠新测试
文件）⇒ 补进 `verify-all.mjs`，`verify-all ssh` **14/14 → 26/26**；回归矩阵 §1/L1/§3.0/
§3.6 与根 README SSH 行同批订正（原「126 例 / 12/12 / U2.2 未动」为失真现状），§3.0 实机
台账 **39 → 43 项**（新增 A12–A15：SFTP 往返 / 降级实机 / 导入回填 / keepalive 长连接）。
**实机待用户重启 `dsh web` 后验收**。

> ※ **【2026-09-19 已修】** sidebar 的 `terminal-hub.test.js` 曾在受限沙箱下整片失败（2026-09-12 归因）：
> `resolvePtyBin` 用 `where.exe` 解析 shell 绝对路径并**捕获其输出**，而受限沙箱禁止管道捕获
> （`EPERM`）⇒ 落入 catch 后抛「未安装或找不到 powershell.exe」。根子是 `hub._pty` 注入了、
> `resolvePtyBin` 却还是模块级硬引用。**修法**：`TerminalHub` 构造函数新增可注入的 `resolveBin`
> （默认仍是 `resolvePtyBin`，生产行为不变），测试注入假路径 ⇒ 单测与宿主 shell 彻底解耦。
> **现状**：受限沙箱下直接 `node dsh-miasaki-sidebar/test/terminal-hub.test.js` → **15/15 全绿**，
> 无须再切普通终端。归因过程与判据见
> [回归矩阵 §1 的 ※※ 注记](../dsh-miasaki-shared-docs/cross/smoke-test-matrix.md)。

**2026-09-27（桌面端适配整改 A 批 + B 批 T7：契约 v1.2 与让位量归壳）** `[实测]`：上游是同日的
全线审查（`repo-review-2026-09-27.md`，八线对桌面端的适配现状）与
整改方案（`desktop-adaptation-plan-2026-09-27.md`）—— 两份均于 2026-10-08 移出公开仓（本地 `_refs/internal-plans/`）。
审查的核心判断：**壳与插件的契约面已从 1 项长到 12 项，只有 1 项被文档化，而恰恰是那一项零消费**；
真正在用的 8 项（`data-miasaki-theme`、`--ms-titlebar-reserve`、`.tb-group` …）全是隐式契约，
且「窗控组实宽」这**一个事实有三方各自取数**（sidebar 写死常量 / canvas 量 DOM / ssh 实测）。

- **T1 让位量归壳**（`themes/src/06-titlebar.js`）：`ResizeObserver` 观测 `.tb-group` 实宽，自动写
  `--ms-titlebar-reserve = 组宽 + 8 + 12`（108→128、136→156）⇒ **壳成为该变量唯一写者**，sidebar 两处硬编码写入删除。
  **同日续修（实机重叠事件）**：迁移的两半生效速度不同 —— 插件删写入**刷新即生效**，壳接写入要**重编 exe**
  （`include_str!` 内嵌），空档期变量无人写 ⇒ 回落到照「无终端键」定的静态兜底 `128px`、整整少让一格 28px，
  官方 ExpandButton 压住 sidebar 终端键（用户报障）。两处订正：兜底改按**注入形态上界**取 `156px`（`03-switcher.js`）；
  sidebar 改**能力门控兜底**（`chrome.bounds` 在位不写 / 缺席按 `.tb-group` 实宽补位）。**根因与换算取证见
  [desktop/design/CHANGELOG.md 当日续条](../dsh-miasaki-desktop/design/CHANGELOG.md)** 与
  [sidebar/design/CHANGELOG.md 同日条](../dsh-miasaki-sidebar/design/CHANGELOG.md)。
  `verify-themes` 新增 2 项端到端断言（注入一格按钮 ⇒ 自动 +28、移除 ⇒ 回落），**本轮实跑 23/23 PASS** —
  顺带解开该脚本在 P10（改走官方 token）之后的一个死结：未鉴权页面的 `localStorage` 访问被拒会**崩掉整个脚本**，
  改为该项 skip、其余照跑（此前它一项都验不到）。
- **T2 契约 v1.2**（`themes/src/10-contract.js`）：新增**只读** `chrome.bounds()` / `chrome.onChange()`
  （壳窗控组视口矩形 + 变更订阅）。**`protocolVersion` 仍为 1** —— 按契约 §4，增量能力只追加 `capabilities`；
  子 frame 仍只给空壳（canvas / ssh 都是主帧量、iframe 消费，无需开口子）。闸门 **15 → 19 例**，
  并补上「**未知命名空间即失败**」的守卫（原先对未知 ns 静默跳过，等于该纪律一直没有闸门）。
- **消费侧三处**：canvas 让位取数契约化 + 订阅（`verify-all canvas` **13/13**、单测 100 → 105）；
  ssh 口径①契约化、**口径② 与 `rootObserver` 不动**（`verify-all ssh` **31/31**、`client.test.js` 38 → 43 例，
  顺带修掉测试夹具一个**假阴性**：桩节点是纯对象、`instanceof HTMLElement` 恒 false ⇒ DOM 兜底路径从未真被执行过）；
  sidebar 让位量改**能力门控兜底**（见上 T1 续修；`verify-all sidebar` **11/11**、单测 62 → **66**）。
- **T7 fleet 联动**（`src-tauri/src/main.rs`）：`MIASAKI_FLEET_PULSE` 补**三级回退**（环境变量 →
  `%LOCALAPPDATA%\miasaki\config.json` 的 `fleetPulsePath` → 关闭）。此前只认环境变量，而全仓
  **没有任何脚本或安装步骤设置过它**（2026-09-27 实测：用户级/机器级/进程级全空）⇒ 脉冲文件每分钟都在更新、
  桌宠从来不读，这条联动等于不存在。同批订正 README 里**写反的优先级**（实为「等待审批 > fleet 告警」）。
  `cargo test` **86 例**。
- **同批落地**：`themes/src/10-contract.js` 头部纪律同步 v1.1/v1.2（此前仍写「只读 + 不提供写通道」，
  与同文件实现自相矛盾）；`design/desktop-contract.md` 补 v1.2 契约面与三条边界；回归矩阵 §3.1 新增
  「契约 v1.2 + 让位量归壳」判据行 + 台账 **E9**（台账总数 45 → 47 项，分母口径已在文件里写明）。
- **顺带修掉一处闸门假阳性**：`verify-themes.mjs` 的无头 Edge profile 原落在工作区
  `dsh-miasaki-desktop/.edge-test-profile/`（跑一次 747 文件 / 34MB），而 `check-silent-guards.mjs`
  按目录遍历、**不读 `.gitignore`** ⇒ 全量回归凭空报「190 处新增静默降级」。已把 profile 改到系统
  临时目录，并在 `SKIP_DIRS` 兜一道防历史残留（该目录 2026-09-26 清仓时删过一次，会反复长出来）。
- **仍待办**：① **T6 跨线契约闸门**（`check-pulse-contract`，B 批）未做 —— 本批只落了 T7；
  ② 实机项 E9 等（一次桌面壳重启 + 一次 `dsh web` 重启即可同批验 §3.0 的 D1+D2 共 25 项）。

**2026-09-27（仓库级第三道闸门：会话消息来源 · 平台兼容）** `[实测]`：用户截图报 miasaki 桌面端
「本轮运行失败 format v4 message requires a producer-owned source kind」。定位结论：**不是会话损坏、
不是模型问题**，而是第三方记忆插件 `@openviking/dsh-memory-plugin@0.2.1` 仍在用 **v3 的消息来源写法**
`{ kind: "plugin", plugin: … }`，被 DSH 0.1.7 的 **v4 准入**（`assertV4SourceRowAdmission`）在**落盘前**硬拒
—— 它挂在 `agent/pre-step`、**每轮**注入记忆召回消息，于是每轮必失败；而磁盘与 host 日志里查不到任何痕迹
（被拒的消息根本不落盘）。**两个排查坑已入纪律**：① 会话日志是**逐帧追加的 zstd**，
`zstdDecompressSync` 读整文件**只解得出第一帧**（就是 header 那一行，看起来"日志是空的"），必须按帧 magic 切分；
② 该错误不进 host 日志，只以 turn error 形式顶到 UI（`message.turnError`）。
**修复**：两个 profile（`miasaki` / `web`）该插件 `^0.2.1 → ^0.5.8`（0.5.8 改成 `plugin:openviking-memory`，
peer 已声明支持 `^0.1.7-rc.2`；0.2.1 的 peer 范围 `>=0.1.0-rc.6 <0.2.0` 把 0.1.7 判为兼容，**peer 不保证协议兼容**）。
离线验证：实装 0.5.8 + 插件真实 `pluginMessage()` 产出过 v4 编码器 + 入口模块可导入；
**待重启后端生效**（host 半只在启动时加载）。
**新增仓库级闸门第 3 项 `repo/message-sources`**：`scripts/check-message-sources.mjs`（扫仓库内源码 +
本机已装插件；**内置自证**正例必命中 / 反例必不误报；故障注入实测 `exit 1` 并点名文件:行；豁免 `// source-ok: <理由>`），
配 `scripts/inspect-session-sources.mjs`（多帧 zstd 会话日志取证，报告每条 durable 消息的 `source.kind`）
—— **闸门管写入方，工具管已落盘的数据**。`verify-all repo` **2 → 3 项**（**2026-09-27 全量实测 142 项**：sidebar 12 / canvas 13 / fleet 17 /
desktop 33 / ssh 31 / dual-model 12 / appearance 18 / usage 3 / repo 3）；
闸门首跑覆盖本机 6 个 profile / 11572 个源码文件，零命中。归档见
[`dsh-platform/dsh-0.1.7-session-v4-source-admission-2026-09-27.md`](../dsh-miasaki-shared-docs/dsh-platform/dsh-0.1.7-session-v4-source-admission-2026-09-27.md)，
回归矩阵新增 **§3.11** 与台账 **H1**。

**2026-09-28 基线（全量 150 项检查，八线 + 仓库级全 PASS）**`[实测]`：sidebar 13/13、canvas 13/13、fleet 17/17、
desktop **40/40**（含 `cargo test` **100 例** + 8 个运行时补丁离线自证 + computer-use 产物语法 5 项）、ssh 31/31、
dual-model 12/12、appearance 18/18、usage 3/3、repo 3/3。单测例数（本轮实跑）：sidebar **86**（81 过 / 5 环境跳过）、
canvas **105**、fleet **119**、ssh **310**、dual-model **33**、appearance **120**、desktop `cargo test` **100**。
**同批的两件仓库级事**：① `dsh-computer-use` 的产物（上游 orb 编译入库，本仓无源码、重生成会整体覆盖）接入
`desktop` 语法闸门 —— 它同时被 `check-silent-guards` 新增的 `SKIP_PATH_PREFIXES` 按目录排除，
**那几个语法项就是这次排除的替代检查**（排除而不加替代检查＝把风险藏起来）；② 静默守卫闸门的新增命中已就地闭环
（2 处 `rebuild-baseline.mjs` 的向上探测 catch 写 `guard-ok` 理由；2 处是 `uniqueDirectory()` 的**目标路径可用性探测**
被 R1 误判，随目录排除一并消失），命中 64 → 60、新增 0、可回收 0。

**2026-09-29（续）基线（全量 164 项检查，九线 + 仓库级全 PASS）**`[实测]`：sidebar 13/13、canvas 13/13、
fleet 17/17、desktop 36/36、ssh 31/31、**dual-model 15/15**（12 → 15：+2 语法 +1 测试）、
appearance 18/18、usage 3/3、free-model 15/15、repo 3/3。**本批只动 dual-model 一条线** ——
用户判断「先别急着分发，逐线完善」，查 [实机验收台账](../dsh-miasaki-shared-docs/cross/smoke-test-matrix.md)
得 **1 / 49 项已验**（48 项积压），而 dual-model 的 §3.10 里「纯文本主模型仍可传图」
是**唯一「功能性可能出错」**的一条，故从它开始。

**① 代码审计抓到一条全程零信号的静默丢图链**：准入侧（本体补丁 `for()`）只看
「是否启用 + 是否配置了辅助模型」，而路由侧（`decideRoute`）还要看 `hasImage`（`agent/pre-step` 实测）
—— **两段判据不同源**。于是 `attach()` 失败或 pre-step 判定抛错 ⇒ `hasImage=false` ⇒ 不切辅助模型
⇒ **图片交给不支持图的主模型，而用户以为发出去了**。四处静默点：`attach` 三条早退、
`pre-step` 的 `catch` 把失败当成"确实无图"、`agents.list()` 的 try 包住整个循环、`disposed` 不清通道标记。
**另有一处注释与实现不一致**：`lib/routing.js` 的 JSDoc 引用 `routeNeedsVision` —— 该函数**全仓不存在**。
**修法**：新增 `lib/admission.js` 的 `decideAdmission()` —— **只有图片执行通道确实建立时才接管控入**
（`channelReady` 集合，两个监听都挂上才算就绪）；通道没建好时不接管，本体走原生分支给出
**可见的**拒绝 —— *可见的失败优于静默的错误*。同批把判定失败改为**保守取 true** 并留痕、
`attach` 三条早退全部 `console.warn`、`agents.list()` 逐 agent 兜底、订正那句 JSDoc。

**② 顺带补两处闸门漏登记**（「清单与实现不一致」这一族，本项目已复发三次）：
`verify-all.mjs` 的 dual-model 语法清单只有 6 个文件，而 `package.json` 的 `build` 有 8 个 ——
**`lib/invalidation.js` 长期没进仓库级静态闸门**；新模块 `lib/admission.js` 同批进两处。

**③ 实机验收前置查明**：本体准入补丁**此前不在位**（`patch.mjs status` 报 `original`）——
即「任一支持图片即可发图」这条核心能力**当时是失效的**（准入走原生分支，主模型不支持图即拒绝），
这正是 §3.10 第 5 项「纯文本主模型仍可传图」从未闭环的原因。已应用（`status` → `patched`）；
DSH **0.2.0-rc.2** 的该包与基线版本（rc.1）**逐字节一致**（SHA 相同），锚点未漂移。

**2026-09-29 基线（全量 161 项检查，九线 + 仓库级全 PASS）**`[实测]`：sidebar 13/13、canvas 13/13、fleet 17/17、
desktop **36/36**（免费模型池迁出后 40 → 36 —— 那 4 项随插件迁入第九线）、ssh 31/31、dual-model 12/12、
appearance 18/18、usage 3/3、**free-model 15/15**（新线首次入账）、repo 3/3。
**本次收尾抓到两处真缺陷，同属「迁移时漏登记」这一族**：

① **两个仓库级闸门都漏了第九线** —— `check-silent-guards.mjs` 的 `LINES` 与 `check-message-sources.mjs` 的
`REPO_TARGETS` 在 2026-09-28 第九线迁出时都没补 `dsh-miasaki-free-model`，而前者的注释**已经写成「九线」**
（注释与实现不一致，正是这类缺口的典型签名）⇒ 整条线对两道闸门**不可见**；连带把基线里那条 free-model
条目报成「可回收」（判据是「当前命中里没有」，真相是「没去扫」）。
**纪律**：这类「可回收」预警**不能照着提示删基线**，要先核扫描清单 —— 删了就等于把不可见固化成干净。
修后复跑：`silent-guards` 扫描根 10 → **11**、命中 59、新增 0、可回收 0；`message-sources` 仓库内
198 → **215** 个源码文件、命中 0。

② **核销一条基线欠账** —— 上条 free-model 的 `if (!existsSync(p)) continue;`（三个 agent 预设各自独立安装，
跳过未装的那个是**业务判据本身**，不是「缺件静默降级」）就地写 `guard-ok` 豁免并从基线移除，
存量 **58 → 57 类**（这是债不是背书，核销才让基线将来真能抓住回归）。

③ **修掉自 2026-09-26 起持续的 CI 红** —— 本机 161 项全绿而 CI 每次 push 都红（Actions 日志需 admin，本机读不到）。
按「空 `DSH_HOME` → `git clone --local` 干净树 → **对齐 CI 的 Node 版本**」三步在本机复现，根因是
`ssh/test/tools.test.js` 踩了 **`unref()` 定时器 + Node 22 test runner** 的组合：`lib/exec.js` 的
`timeoutTimer.unref()` 是刻意设计（真实 host 常驻另有 ref 句柄），但**测试进程里它是唯一句柄** ⇒
事件循环立刻变空 ⇒ Node 22 判 `Promise resolution is still pending…` 且**不再等待**（用例 0.5ms 即报错、
不等满 1000ms），连累后续 13 例。**修在测试侧**（补一个 ref 保活句柄），产品的 `unref()` 不动。
Node **22.19.0** 与 **24.15.0** 各自 `tools.test.js` **31/31**、全量 **161 项全 PASS**。
**纪律**：CI 固定 Node **22.19.0** 而本机常是 24.x ——「**本机全绿 ≠ CI 绿**」，
改动后用 `npx -y node@22.19.0 scripts/verify-all.mjs` 复跑一次。

**2026-09-29（深夜）基线（全量 167 项检查，九线 + 仓库级；本机 166 PASS + 1 项沙箱阻塞）**`[实测]`：
sidebar 13/13、canvas 13/13、fleet 17/17、desktop **38/38**（含 `cargo test` **109 例**）、ssh 31/31、
dual-model 15/15、appearance 18/18、usage 3/3、free-model 15/15、**repo 4/4**。
唯一未执行项是 `repo/md-links`：它内部 `execFileSync('git')` 走默认管道 stdio，在本机 DSH 沙箱下
`EPERM`（沙箱边界，非缺陷）—— 已用**等价快照数据源喂真脚本**复核 **PASS**（184 个入库文档 / 426 个
相对链接全部解析到已入库目标），CI 侧可正常执行。**本批四线工作 + 两处闸门接线一并入账**：

① **DSH 0.2.0-rc.2 适配**（desktop）：七件补丁重打 —— attachment / brand-official / settings-models /
trajectory / api-session-controller 五件常量不变（rc.2 原版逐字节相同）、chat 与 conversation 换
baseline + 回填三常量、sidebar 删 1 条编辑（品牌区 Tooltip 已被官方移除，幂等标记同步换锚）；
`dsh-cordis-host-runner` **整件退役**（官方 rc.2 自行实现同一修复且更完整，本补丁 4 条编辑的锚点在
rc.2 上**全部命中 0 次**、在 rc.1 baseline 上 4/4）⇒ desktop **−1**，同时新增 `RETIRED` 标记供
`patch-live-audit` 跳过（否则「未重打」会被误报成待办）。

② **桌宠设置扩起 + 设置页视觉重做**（desktop）：设置项 2 → **12**（新增壳侧六项：动效强度 / 气泡时长 /
不透明度 / 宠物钉选 / 鼠标穿透 / 隐藏后形态；新增 `pet_native/settings.rs` 独立持久化 —— 刻意不塞进
`pet.json`，后者被拖动路径高频重写），`cargo test` 100 → **109**；设置页从裸 `div` + 内联样式改为
**官方 primitives + `.mia-*` 行式规格**（对齐官方「通用设置」页），并落 **风格契约 5 条闸门**。
**顺带补上一道漏掉的闸门**：`plugins/dsh-pet-panel/lib/client.js` 此前**不在任何闸门里**（只靠
`package.json` 的 build 脚本检查，回归里看不见）⇒ desktop **+3**。

③ **sidebar 侧线改为只带最近 3 轮**：原先 `fork` 不传 `atSeq`，而官方对「省略」的语义是
**继承主会话全部已完成轮次** ⇒ 用户看到的是「把主会话又复制一遍」。改为传 `atSeq` 截到倒数第 3 个
`turn/start`（`atSeq` 是 inclusive 前缀边界）；拿不到绑定或不足 3 轮时**退回全文 fork 并如实标注**
（侧线头显示「完整历史」vs「最近 3 轮」），不猜、不静默。单测 13 → **18 例**，并改掉两条与新语义
直接冲突的旧硬断言。

> **2026-09-30 订正 —— 本条已回退，勿当现状引用。** `atSeq` 被读反了：它是**保留 `0..atSeq` 的头部前缀上界**
> （`dsh-session/lib/types/fork.js:19` = `events.slice(0, boundary + 1)`），**只能截尾、不能截头** ⇒
> 「只带最近 N 轮」用 `fork` 实现不了；真触发时反而会把**最近的轮次丢掉、留下更早的历史**。
> `client.js` 与 `test/sidechat-registry.test.js` 已 `git restore` 回 `b064720^`（单测 18 → **13** 例），
> 侧线回到官方默认的全文前缀。契约事实见 `dsh-miasaki-sidebar/design/2026-09-27-sidebar-m2-sidechat-design.md` 的 **C1b**，
> 回退原因与实机证据见该线 `design/CHANGELOG.md` 2026-09-30 条；同日 ZCode 官方复核（该文 §5.1(D)）另行证明
> 「干净」靠**可见性**（模型可见 / UI 不画）而非少带上下文 —— DSH 侧三者（消息级可见性 / fork 边界注入 / child 不入列表）全部缺席。

④ **appearance M3.2 设置页动效统一**：动效层里设置面板那条挂在 `.mia-panel` —— 一个**各线各带一份
CSS 复制出来的面板类名**，实际只有 appearance 与 pet-panel 用 ⇒ 设置里**只有「外观」「桌宠」两页**
整块上浮、其余六页瞬切；而官方设置外壳本身零 `animation` / 零 `transition`，连 `reduced-motion`
分支也仍只剩那两页淡入。改为挂**官方设置面板容器**（`[role="presentation"] > [role="dialog"]
[aria-modal="true"][aria-labelledby]`，按 dsh 0.2.0-rc.2 **实际安装产物**取证：该组合在全量 client 包中
**全局唯一**，官方 Modal / 图片灯箱走 `aria-label`、usage 浮窗走 `aria-label`、ssh 面板 sheet 父级不是
`[role="presentation"]`，均不命中）⇒ 打开设置时整块入场一次，页签之间切换复用同一 DOM 节点**不重播**、
与官方瞬切一致。

**两处闸门接线（本批的真实发现）**：`md-links` 的脚本 `scripts/check-md-links.mjs` 已于 `5a1e91d`
入库、但 `verify-all.mjs` 里**没有挂载** —— 闸门存在却从不执行，正是本仓反复出现的
「**注释/说明声称覆盖、实现没覆盖**」形态（与第九线迁移时两道闸门漏登记同族）；
`dsh-pet-panel` 同理（见 ②）。两者本批都已接线。**取证纪律补一条**：锚点类改动必须按
**运行版**（本机实际安装产物）取证 —— vendor 开发版的 `SettingsRoot.tsx` 与 rc.2 实装产物有差异
（实装多一个 `data-shortcut-modal="settings"`），照源码猜会选错锚点。

**CI 自 09-29 20:44 起红已修（「本机绿 ≠ CI 绿」的第二个实例）**：`8181b89`（其后 `2ef10fa` 又动过同一批文件）
给各 web 插件补 `peerDependencies`（`@deepseek-ai/cordis`、`@deepseek-ai/dsh-host-webserver`）时只改了
`package.json`、没同步 `pnpm-lock.yaml` ⇒ CI 的 `pnpm install --frozen-lockfile` 以
`ERR_PNPM_OUTDATED_LOCKFILE` 失败（日志原文：`* 2 dependencies were added: @deepseek-ai/cordis@^4.0.2,
@deepseek-ai/dsh-host-webserver@>=0.1.2-rc.1 <0.3.0`），**后续步骤（安装 ssh 线依赖 / desktop 线依赖 /
运行 verify-all）全部被 skip —— 那 3 小时里一个测试都没跑**；连续 **11 次** push（`8181b89` … `f610ef3`）
都红，而本机每次都全绿（本地 `pnpm install` 不带 `--frozen-lockfile`，会**自动把 lock 补齐**
—— 越是顺手跑过 install 越看不见）。已用 `pnpm install --lockfile-only` 同步 sidebar / ssh 两条线
（pnpm 默认 `auto-install-peers`，故 peer 依赖记入 `dependencies` 并展开依赖树，与本仓 canvas 线既有
lock **逐字同格式**）；两条线 `pnpm install --frozen-lockfile` 各自 exit=0，推送后
**CI 转绿（3m27s，167 项全绿，desktop 38/38 含 `cargo test` 109 例）**。
**纪律**：CI 红的判据**先看红在哪一步**（`gh run view <id>` 直接给步骤名与注释）——
本次失败步骤是「安装 sidebar 线依赖」，一眼排除「Node 版本 / 测试挂起」那类成因；
另附一条认知纠正：`gh run view --log-failed` **本机可读**，此前记录的「Actions 日志 API 需 admin」不成立。

**2026-09-30 基线（全量 168 项，十类全 PASS）**`[实测]`：sidebar 13/13、canvas 13/13、fleet 17/17、
desktop **38/38**（含 `cargo test` 109 例）、ssh 31/31、dual-model 15/15、appearance 18/18、usage 3/3、
free-model 15/15、**repo 5/5**。口径变化：repo 4 → 5 = 新增 `lock-sync` 闸门（见下）；`repo/md-links`
在本轮 file policy（`danger-full-access`）下不再被沙箱阻塞 ⇒ 本机首次**无阻塞项**（受限沙箱下它仍会
因 `execFileSync('git')` 走管道 stdio 而 EPERM，那是沙箱边界不是缺陷）。

**同一基线的受限沙箱口径（提交前复核复跑）**`[实测]`：file policy = `workspace-write` 下全量
**167 PASS + 1 阻塞**（唯一阻塞仍是 `repo/md-links`，同上 EPERM），其余九类与 `repo` 其余四项全 PASS
—— **与 168/168 是同一棵树、同一判据，差异只来自沙箱能否 spawn `git`**。复核 sidebar 回退 +
`lock-sync` 接线这批改动时以此口径为准，别把沙箱边界误读成回归失败。

**新增闸门 `repo/lock-sync`（把上面那类红拦在推送前）**`[实测]`：判据是锁文件（`pnpm-lock.yaml` 的
`importers['.']` / `package-lock.json` 的 `packages['']`）里四个依赖段与 `package.json` 的直接依赖
specifier 逐项一致。**pnpm 侧刻意跨字段合并比对** —— `autoInstallPeers: true` 时 `package.json` 的
peerDependencies 在锁文件里登记进的是 `dependencies` 段（sidebar 实测：2 个 peer 落在 dependencies，
其余 4 个普通依赖也在同一段），按字段名逐段对齐会立刻误报。闸门**自带 fixture 正反例 + specifier 漂移
+ npm 侧共四项自证**并随每次运行执行 —— 防的是「解析器坏掉 ⇒ 永远绿」这个闸门最坏的失效形态
（首版 fixture 少写一个依赖，正是被自证当场抓出的）。**验证两条**：① 拿 `f610ef3` 的历史
`package.json` + `pnpm-lock.yaml` 放进临时目录用 `--root` 复现，报出的两条缺登记与 CI 日志**逐字相同**
（`@deepseek-ai/cordis@^4.0.2`、`@deepseek-ai/dsh-host-webserver@>=0.1.2-rc.1 <0.3.0`）；
② 当前树 4 个锁文件 / 19 条直接依赖登记全 PASS。**动态枚举的收益**：闸门扫 `dsh-miasaki-*` 下全部锁文件，
首次运行即发现 `dsh-miasaki-canvas/pnpm-lock.yaml` 同样在管 —— 照 CI 那三条线硬编码会漏掉它。

**2026-09-30（本轮）· 三处静默缺口收口 + 一道缺席围栏（K3/K4/K5/I5）**`[实测]`：触发是用户
「规划设计修复方案并开始修复」。方案（规划类，按入库边界落 `_refs/internal-plans/fix-plan-2026-09-30.md`，不推送）
**不新增判据**，只落地既有台账 —— 其中 K3 的判据来自**仓库自己的历史交付物**：
`tasks/t-0003/result.json` 早在 2026-09-11 就点名了 `validate-bus.mjs` L231 的静默放行，并给出不变式
「任何被标记为终态的对象都必须有一条反向存在性检查（done ⇒ result.json；accepted ⇒ verdict.json；
running ⇒ 心跳新鲜）」。**本批即该结论的落地**。

- **K3（fleet）终态必须有交付物**：`validate-bus.mjs` 对缺失 `result.json` 由 `continue` 改为
  **反向存在性检查**，且**驱动源是台账而非 `tasks/` 目录** —— 这是被测试用例驱动出的修正：
  原写法以目录为入口，「已验收、但连 `tasks/<id>/` 目录都不存在」这一同族形态仍会静默通过。
  **首跑即抓到存量 7/9 任务**（9 个任务全部 done+accepted，只有 t-0003 / t-0004 真有交付契约），
  「验收通过」当时确实是空的。7 份 `result.json` 按契约**补记**：evidence 指向原始 `result-*.md`
  或派单器代写的 `transcript.md`（t-0007 / t-0008 的交付形态就是 stdout），artifacts 带真实 sha256，
  conclusion 逐字摘自已交付材料并标注「契约补记 2026-09-30」。同批把 `tasks.jsonl` 的折叠口径
  **改为复用 `foldTasks`**（此前是本文件里的第二份重放实现）。闸门：`tests/bus-integration.test.mjs`
  **+4 例**（终态缺交付物必失败 / 有交付物通过 / 在途不报错 / done 未验收不越界）；实盘 33 文件 0 错误。
- **K4（fleet）自述受阻必须如实落账**：`dispatch-task.ps1` 过去把 `exit 0` 一律当「健康空闲」
  ⇒ 自述受阻的 worker 在面板与桌宠上照常显示正常。判据不引入新约定：受阻的载体就是**交付契约本身**
  （`tasks/<id>/result.json` 的 `status = blocked | failed`）。新增 `workers/dispatch/final-state.ps1`
  （判定**单点**、纯函数、`-OutFile` 可回读），派单器经它落终态，**退出码语义（§7.0 的 0/3/4）不动**；
  `tests/dispatch-state.test.mjs` **9 例**，含**两个 ps1 的语法闸门** —— PowerShell 侧此前没有任何
  自动化检查。**故障注入自证**：注入语法错误 ⇒ 闸门 exit 1 并点名 `dispatch-task.ps1:357`，还原后复跑通过。
  测试里记下一个环境事实（否则下次还会踩）：本机 `pwsh` 常不在 `PATH`、且默认执行策略会拒绝未签名脚本
  （`SecurityError`），故探测顺序为「PS7 已知路径 → PATH 的 pwsh → 5.1」并统一带 `-ExecutionPolicy Bypass`。
- **K5（fleet）厂商表不再是空宣称**：`verifier-pick.mjs` 的 `loadVendors()` 读 `shared/agent-vendors.json`，
  而该文件**从不存在**（v0.23 附注登记在案），读不到就静默回退内置表 —— 默认表与实际厂商归属不符时
  会给出**假异构**结论且无提示。处置选「**真读 + 显式告知**」而非「删宣称」（覆盖能力本身是设计意图）：
  新增真实文件 + `workers/lib/vendors.mjs`（缺失 / 结构非法两条回退路径都留痕）；测试 **+5 例**。
- **I5（usage）同源围栏**：本线此前是九线里**唯一没有围栏**的一条（2026-09-29 实测非环回 Host /
  跨站两轴均 **200**，而同批四线均 403，且 `POST /reset` 是清空账本的写操作）。新增 `lib/fence.js`
  （`structuralFence` + `trustFence` + `fenceHandler`），在 **register 一处**统一包装五条路由
  ⇒ 新增路由不会漏挂；`inject` 仍只有 `webServer`、`connection` 逐请求求值，**零 miasaki 耦合不变**。
  `test/fence.test.mjs` **13 例**，含「围栏先于业务」的顺序断言（跨站 POST 得 403 而非 405、handler 零调用）。
- **口径与收尾**：全量 **168 → 171**（fleet 17→18、usage 3→5），十类全 PASS；`silent-guards` 基线
  **核销 2 类（57 → 55）**、新增 0 —— 两条正是本批主动修掉的静默断链，核销前逐条复核
  「是修掉了，不是扫不到」（本仓曾把「没去扫」误读成「已干净」）。台账勾选 **4 → 6 / 102**；
  **未勾的实机项如实保留**：K4 端到端待一次真实派单、I5 待重启 `dsh web` 复验两轴 403。

**2026-09-30（续）·「只有注释、没有闸门」再收两处（I1 / J5）**`[实测]`：用户「继续」⇒ 按
「**静默失效优先于视觉确认**、可独立验证」的纪律继续推进。两项都不新增判据，只把矩阵里**已经写着**
的纪律变成机器判定 —— 它们的共同形态是「规则写在文档与注释里，但没有任何东西会拦下违反」。

- **I1 账本目录名（usage）**：矩阵原话「2026-09-29 已用 `LEDGER_DIR_NAME` 解耦但**无闸门**」。
  失效形态是「一次顺手统一命名 ⇒ 三个 profile 的历史账本全部失联」，而界面照常、数字归零、不报错。
  把目录名与解析抽成单点 `lib/ledger-dir.js`（`LEDGER_DIR_NAME` + `resolveDataDir`），
  `test/ledger-dir.test.mjs` **5 例**：目录名**冻结为历史值**（写死字面量断言）/ **目录身份与包身份无派生关系**
  （源码不得读 `package.json`、不得把插件名拼进路径；反向佐证：包名带 scope 而目录名不带）/
  宿主服务三形态（字符串 / `{resolve}` / `{dir}`）与优先级 / 异常回退不丢账本。`verify-all usage` **5 → 7 项**。
- **J5 上游补丁 live 审计（free-model）**：矩阵写着「常驻闸门」，但它**只在你记得手跑
  `patch.mjs status` 时才存在**；而上游的应用内升级**必覆盖**清单内文件 ⇒ 那栏悄悄退化成上游原样
  （公告中心与首启弹窗回来了），而本线不崩不报错、`verify-all` 照常全绿（离线 `verify` 只证「规则与基线自洽」）。
  三处接线：① 补丁导出 live 契约（`TARGET_PACKAGE` / `TARGET_RELATIVE` / `classify`，**刻意不导出
  `BASELINE_DSH_VERSION`** —— 它的基线是上游插件版本而非 DSH 版本）；② `patch-live-audit.mjs` 的
  `PATCH_ROOTS` 补该补丁目录、布局候选补 `~/.dsh/local-plugins`（不补这条，即使入册也会误报 `missing`）；
  ③ **drift 判定加「须有 DSH 基线」前提** —— 无基线者「未打上」判**真回归**而不是「升级待重打」
  （playwright 补丁当初的审计盲区正是此形态）。
  **故障注入自证**（用真实的上游原版备份 `client.js.ofm-patchbak` 造一个假 `local-plugins` 根）：
  上游原版 ⇒ `original` + exit 1；垃圾文本（锚点漂移）⇒ `unknown` + exit 1；真实安装 ⇒ `patched` + exit 0。
  **自证顺带抓到一处真缺陷**：审计侧原先 `const { state } = await target.classify(...)` ——
  **只取 `state`、丢掉 `detail`**，于是「上游原版」与「锚点漂移」在输出上完全一样，而两者的处置方式不同
  （**重打** vs **重新对齐锚点**）；已改为解构 `detail` 并显示。**该缺陷只在故障注入下暴露**（正常路径恒 `patched`）。
- **口径**：全量 **171 → 173**（usage 5 → 7）；live 审计 **10 → 11 个目标 / 10 件在册补丁**；
  台账勾选 **6 → 7 / 102**（J5 的判据「5/5 applied」已实测满足且已自动化；I1 的运行时部分仍待三 profile 重启）。

**2026-09-30（续二）· 静默失效 #18：拿不到 profile 名时不再假装隔离**`[实测]`：用户第二次「继续」⇒
按上一轮给出的排序取下一条（同域、成本低、可独立验证）。问题在 `resolveProfileName` 的**兜底档**：
三档（宿主 `profileContext` → 环境 `DSH_PROFILE` → 兜底）全空时它返回裸字符串 `'default'`，
账本落 `…/default/`，而页面照常宣称「本页只统计当前 profile（default）· 与其它 profile 的账本
**完全隔离**」—— 那句话是假的：这个桶是**共享兜底区**，宿主既没给 profileContext、环境也没有
DSH_PROFILE 时，**多个不同环境会写进同一个桶**。失效形态正是本仓最警惕的那类：
**不报错、界面正常、账在混**。

**修法（不假装，而不是换桶）**：目录名仍为 `default` —— 既有账本不能丢（换桶等于「搬家」，
与 I1 那条纪律同一个道理）；改的是**口径的如实性**：`resolveProfileKey(ctx, env)` 返回
`{ name, source }`（`source ∈ profileContext | env | unknown`），`unknown` 档随 `/global` 下发
`profileSource`，浮窗顶部口径与底部那段长说明**双双按 `source` 分支**
（unknown ⇒ 明确写「未识别当前 profile … 可能与其它环境混账，并非真隔离」）。
`resolveProfileName` / `safeProfileDir` 一并移入 `lib/ledger-dir.js`（与账本根目录名同属「账本身份」，
抽在一起才测得到）。

**闸门**：`test/ledger-dir.test.mjs` **5 → 9 例**（+4）：`profileContext` 优先且 trim / 环境变量档 /
**三档全空 ⇒ `unknown`**（四种输入形态，含服务抛错与非字符串 name）/
`safeProfileDir` 是**安全边界**（`@miasaki/dsh-x` ⇒ `_miasaki_dsh-x`、`../../etc` ⇒ `.._.._etc`）。

**台账补立 I6** —— 这条债务此前**在文档里没有编号**（无编号 = 不可见，与 09-29 补账的教训同源），
分母 **102 → 103**；勾选仍 **7 / 103**（I6 待实机看文案）。
**测试自身踩的一坑已写进注释**：`resolveProfileKey(ctx, undefined)` 会回落到 `process.env`
（这是生产路径的正确行为），而本机环境恰好带 `DSH_PROFILE` ⇒ 用例拿到 `'desktop'` 而失败；
测试里 env 一律**显式传表**。

**2026-09-30（续三）· 素材遮蔽链变成机器判据（静默失效 #20）**`[实测]`：用户第三次「继续」⇒
按建议排序取下一条。选它是因为**它有真实用户影响面** —— 2026-09-27/28 whale 图集与白军装反转狂三
**在实机上失效了一整天**，而代码、单测、资产闸门**全绿**，只有 `pet.log` 里一行 `whale_rows=7`
能戳破；根因是素材两层解析（EXE 旁磁盘 `ui/` 覆盖层优先、编译期内嵌兜底）下，
**磁盘上的旧素材静默遮蔽内嵌的新素材**。

**为什么此前加不了闸门**：判定逻辑写在 `build.rs` **生成的** `assets.rs` 里 —— 生成物不可单测，
于是它只以矩阵 §3.2.1 的**三行人工走查**存在（部署 SHA 一致 / exe 晚于素材 mtime / `whale_rows=7`）。

**改法**（判据搬到能跑测试的地方，生成物只留薄封装）：

- **手写** `src-tauri/src/asset_source.rs`：`Asset` / `Source` / `Resolved` / `Shadow` 类型 +
  `resolve()`（来源判定）+ `shadow_report()`（遮蔽报告）+ `shadow_summary()`（一行摘要）+ 逃生门
  `MIASAKI_ASSETS_SOURCE=embedded`（`OnceLock` 缓存 —— `read()` 会被每个素材各调一次）。
  **遮蔽的口径**：磁盘有 ∧ 内嵌有 ∧ **内容不同**；内容相同不算（同份副本），磁盘独有不算（那是新增）。
- **生成物** `src/assets.rs`：`pub use crate::asset_source::Asset;` + `read()`（**签名不变**，
  5 处调用点零改动）/ `read_with_source()` / `ui_dir()` / `disk_shadow_report()`。
- **`main.rs`**：asset-server 监听成功后打一行摘要；**无分裂则不写**（本仓有过 `pet.log` 1.32 行/秒
  持续 5 小时的教训，日志噪声本身就是问题）。
- **测试**：`cargo test` **109 → 117 例**（+8）。**测试自身踩的一坑已写进注释**：临时目录原用
  `std::env::temp_dir()`，**5 个用例一起挂在 `Os { code: 5, PermissionDenied }`**（该目录在本机
  cargo test 的运行环境里不可写）⇒ 改用在测试可执行文件所在目录（`target/**/deps/`，cargo 刚往那写产物）。

**当前实况（机器核对）**：部署目录 `C:\ProgramData\MiasakiApp\ui` 的 **139 个素材与仓库逐字节一致**
⇒ 新判据此刻应保持安静。矩阵 §3.2.1 新增第四行判据（「**有分裂必有行**」+ 反例验法），台账 E13 同步。

**2026-09-30（续四）· M4 锚点失配提示（静默失效 #10，appearance）**`[实测]`：用户第四次「继续」⇒
按建议排序取下一条。M4 的密度 / 最大宽度落在**官方内部 DOM 与 CSS 变量**上
（`[data-chat-flow]` / `--dsh-chat-content-width` / `--dsh-chat-flow-gap`）—— 官方升级改了锚点名时，
本插件**不报错、面板照常可点、保存也成功，但设置毫无效果**：用户只能说「开了没用」，
而面板看起来一切正常。

**判据只在能确定时说话**（把「会话还没有消息」误判成失配，是这类自检最常见的翻车方式）：
未开启依赖该锚点的项 ⇒ `idle`；会话页或 `[data-chat-flow]` 不在 ⇒ `unknown`；
锚点在、但**读不到我们写进去的覆盖值** ⇒ `mismatch` ⇒ 面板显式提示并点名。

**实现**：`probeConversationAnchors()` 纯读 DOM、**不引入 state**（面板 state 数不变，既有
「队列长度 = 8」的断言不受影响）；「会话效果」组的行数组提取为 `convRows` 后条件追加提示行，并
**保留 `conversation === null` 的短路语义** —— 这一点是刻意的：改成无条件数组字面量后，配置未加载时
会去读 `conversation.density` 而抛错、整面板空白（与 2026-09-12 那次空白面板事故同型）。
流式光标（`[data-streaming]` 仅生成中存在）与引用 / 代码块（原生标签）**不做静态自检**，文案里已说明。

**闸门**：`test/client.test.js` **23 → 27 例**（+4 覆盖三态）；夹具 `capture()` 增加**可选**的
`querySelector` / `getComputedStyle` 注入，默认行为不变（既有一律 `null` / 空串）⇒ 既有用例零改动。
`appearance` 仍 **18/18**。台账 D8 补「锚点失配提示」判据，§3.5 新增一行判据。

**2026-09-30（续五）·「无可见效果」补全为全量判定（静默失效 #8，appearance）**`[实测]`：
用户第五次「继续」⇒ 按建议排序取下一条。2026-09-27 那条提示只覆盖**一种**形状
（纯净皮 + 壁纸 + 表面全不透明 ⇒ 三层互相抵消），而有一条更常见的形态当时没覆盖：
**总开关开着、所有项都停在原生档** —— 页面上同样是零变化，却没有提示，用户只能以为功能坏了。

**判据从「某几项开着」换成「本线会不会产生任何可见变化」**：皮肤非纯净 / 壁纸源非空**且**至少一处
表面不透明度 < 100（否则被不透光表面盖住）/ 动效开着 / 会话效果有非默认档，任一成立即有变化；
否则按成因分两种文案（`native` 什么都没配 / `covered` 配了壁纸却看不见）。**玻璃档位不再参与判定** ——
它只改变壁纸的模糊观感，而壁纸不可见时它本身也不可见；首版把它算进去是把*解释性细节*与*判据*混在了一起，
同批移除对 `data-mia-native-mica` 广播的依赖。

**顺带修掉一处旧 host 白屏隐患（本次用例照出）**：会话效果组原本只判 `conversation === null`，
而旧 host（v5 前配置没有这个板块）给的是 `undefined` ⇒ 走进渲染后读 `conversation.density`
⇒ 整面板空白 —— 与 2026-09-12 空白面板事故**同族**，此前没有任何用例覆盖 undefined 形态。
现改为「**非对象即不在场**」（null / undefined / 坏值一律走提示分支），提示文案同时说明
「或宿主版本较旧（本板块需要 v6 配置）——重启宿主后重试」。

**闸门**：`test/client.test.js` **27 → 32 例**（+5），`appearance` 仍 **18/18**；
§3.05 的「遗留产品改进」注记同批核销，§3.5 新增判据行、台账 D2 / D8 补记。

**2026-09-30（续六）· 决策⑥落地：侧线创建后清掉继承来的 goal（sidebar，S9）**`[实测]`：用户第六次
「继续」⇒ 取下一条。这条在 M2 设计文档 §8 / S9 取证里早写了「建议做最小补偿」，**但一直没落地**
（内部计划的说法是「已拍板未落地」）。`fork` 是**零类型过滤**的日志前缀拷贝（官方 `buildForkSeed`），
goal / plan / todo / preset 全部带进 child（官方测试逐字断言
`inherits the completed-turn goal prefix through SessionStore.fork`）；不补偿的后果一是
**侧线显示并携带父目标**（用户以为侧线是干净新线，模型也可能接着做父任务的活 —— 正是 S8 复现的温床），
二是侧线内 `create_goal` 会因 `GOAL_ALREADY_EXISTS` 失败。

**实现**（`clearInheritedGoal(ctx, childId)`，决策放在**模块级**而非 apply 闭包 —— 判据必须可测）：官方 API
同款调用 `ctx.remote.goals.get(childId)` → `goals.clear(childId, { id, revision })`；**不 await**（补偿是附带
动作，绝不拖慢/拖死「新建侧线」，`childId` 原样返回）；**失败两档**：服务缺席 = 正常形态，静默返回；
服务在场而调用失败 ⇒ `console.warn` 留痕但**不外抛**。代价如实记账：child 日志留一条
`goal/change{operation:'clear'}` tombstone。**做不到的如实写明**：`plan` / `todo` 没有客户端 API
（内部计划原文即如此），写进注释与已知限制，不做假承诺。

**闸门**：`test/sidechat-registry.test.js` **13 → 19 例**（+6：调 clear 且参数含 id+revision /
child 无 goal 不调（含「有 revision 无 id」的残缺形态）/ 两种失败只留痕不外抛 / 服务缺席零告警 /
源码契约「不 await、不污染返回链路、必须是模块级函数」/ plan·todo 限制写明）。
`verify-all sidebar` 仍 **13/13**，**11 个测试文件合计 92 例全绿**（§1 表同步更新）。
台账补立 **C10**（此前「goals.clear 该调没调」在台账里没有编号）⇒ 分母 **103 → 104**。

**2026-09-30（续七）· P4 每板块「恢复默认」（appearance）**`[实测]`：用户第七次「继续」⇒ 取下一条。
路线里 P4 早就定形（官方 models `.linkButton` 形态、按板块重置），代码零命中。此前配置改乱了
只能手动逐项改回。

**默认值只有 host 一份**：`/state` 响应新增 `defaults`（= `lib/config.js` 的 `DEFAULT_CONFIG`）。
客户端**不另存一份** —— 两份默认值必然漂移，而漂移的后果恰恰是「恢复默认」把配置恢复成**旧版**默认值，
比不提供恢复更糟（用户以为回到了出厂态）。反向闸门直接钉在源码上：client.js 不得出现自造的
`DEFAULT_CONFIG` 形态，且必须读 `state.defaults`。

**三条路径**：板块已是默认 ⇒ 不渲染按钮；旧 host 不下发 defaults ⇒ 渲染「重启宿主后即可用」提示
（与 M2.7「host 未下发 avatar 字段给重启提示」同一处理，而不是静默失效）；其余 ⇒ 官方 `Button`
（ghost 次操作变体）走**既有 save 路径**（`POST /config` + `expectedRevision`）。语义上等价于
**整板块重置**：host 侧 `mergeConfig` 是板块级浅合并 + `sanitizeConfig` 收窄 ⇒ 旧版本残留字段被丢弃。

**过程中的两处自纠**（都写进注释，都是这类改动的典型坑）：
① `masterLive` / `resetRow` 首版定义在各组**之后**，而「主题」组先用到 ⇒ **TDZ 崩溃**（`node --check`
照出 `Identifier 'masterLive' has already been declared` —— 我移动定义时忘了删旧的那份）；
② 测试夹具 `nativeConfig` 的 `bootSplash: 'off'` 与出厂值 `'auto'` 不一致 ⇒「全原生档」被 P4 判成
非默认，**两个夹具就此不自洽**。

**闸门**：`test/client.test.js` **32 → 36 例**（+4：非默认必给入口且点击发出的是 host 下发的默认值 /
全默认时零按钮 / 旧 host 给提示 / 客户端不得硬编码默认值）。`appearance` 仍 **18/18**（host 测试
未被 `/state` 新字段破坏）。台账补立 **D15** ⇒ 分母 **104 → 105**，§1 用例数 132 → **136**。

**2026-09-30（续八）· P5 配置导入 / 导出（appearance）**`[实测]`：用户第八次「继续」⇒ 取下一条。
路线原文：「一段 JSON 下载/上传，sanitize 全量收窄后**整体替换**，导入前**二次确认**」。

**关键设计**：导入是**整体替换**而不是合并 —— 文件里没写的板块回到出厂默认。用 merge 的话，
「导入一份只写了主题的 JSON」会变成「只改主题」，与「导入配置」这个词的预期不符。host 侧
`POST /config` 新增 `replace: true` ⇒ `sanitizeConfig(raw)`；**非对象一律 400 显式拒绝**，
而不是让 sanitize 把它当空对象 ⇒ 静默清空配置。

**其余四条**：① 导出带自描述包装（`kind` / `version` / `exportedAt` / `config`，文件名带版本）；
② **二次确认**写明「没写的板块会回出厂默认」，**无法弹确认框时取消导入**（不静默继续）；
③ 四类坏输入（非 JSON / 顶层非对象 / 找不到配置对象 / 无法确认）一律**人话错误 + 零写入**；
④ 兼容**裸配置对象**（手写 JSON 可用）。导入复用既有 `save()`（只多一个 `replace: true` 报文位），
所以属性同步 / override 重算 / 三层应用等后处理完全共用，乐观并发同样生效。

**闸门**：`host.test.js` **18 → 24 例**（`defaults` 与 `config` 同源下发 / 整体替换确实打回出厂 /
非对象 400 且配置不动 / 409 冲突不写盘 / 内容等价 ⇒ `changed:false` / 越界与未知字段被收窄），
`client.test.js` **36 → 41 例**（导出报文与文件名 / 导入走 `replace:true` / **取消·无法确认·坏文件
三种零写入** / 四类人话错误 / 裸配置对象兼容）。`appearance` 仍 **18/18**。
台账补立 **D16** ⇒ 分母 **105 → 106**，§1 用例数 136 → **143**。

**过程中的一处自纠（值得记）**：我用 PowerShell 的 `Set-Content -Encoding UTF8` 改了两处文本，
**Windows PowerShell 5.1 会写 BOM** —— 立刻按字节复验才发现（`EF BB BF`），已用
`UTF8Encoding($false)` 写回。**结论**：改入库文本一律走编辑工具；非要用 shell，必须按字节验 BOM 与行尾。

**2026-09-30（续九）· 仓库级第 6 道闸门 `check-style.mjs`（文件形态 + 公开仓库脱敏）**`[实测]`：
用户第九次「继续」⇒ 治理层的最后一个大口子（`lint`/`format` 工具链缺失）。

**为什么不是 ESLint / Prettier**：本仓的硬约束是**零第三方依赖** + 插件零 shell 改动，引入格式化器
既加依赖、又会产生**巨量零语义 diff**（本仓明确记着「存量 17 处 CRLF 不批量转换，以免零语义 diff
淹没真实改动」）。所以落点是**一个仓库级闸门**，判据只取**能客观判定、且假阳性可控**的几条。

**判据四类**：① 无 BOM；② 只有 LF（无 CRLF）；③ 末行有换行；④ **脱敏** —— 两种形态：
**路径形态** `C:\Users\<段>\…`（含正斜杠）里必须是占位写法（`<…>` / `%…%` / `...` / `…`），
以及**裸词形态**（词表来自 `_refs/identity-terms.txt`，**本地、不入库**，`#` 注释；CI 没有该文件时
**显式打印「跳过裸词检查」**而不是静默）。**刻意不把维护者名字写进脚本本身** —— 那本身就违反脱敏纪律。
1–3 类**存量冻结**（BOM 10 / CRLF 17 / 无末行换行 27，共 54 条进 `scripts/style-baseline.json`，
条目消失报「可回收」）；**脱敏类刻意没有基线** —— 用户名泄漏不该有「存量」这一说，上线即零命中、
新增即失败。

**上线过程本身值两笔记录**：

- **闸门自身的假阳性**：首跑把桌面端 README 里的 `C:\Users\…\` 报成泄漏 —— 那是**合法占位**
  （Unicode 省略号 U+2026 表示「某个用户」），是我的占位判据只认 ASCII 的 `...`。已补齐四种占位形态。
  **闸门的假阳性比漏报更危险**：它让人把闸门关掉。
- **我先前的一个错误判断被自证纠正**：`grep` 扫到 fleet 归档 transcript 里 3 处 `C:\Users\<用户名>\…`，
  我一度判断为「脱敏那轮漏掉的入库文件」。**故障注入反而暴露了真相** —— 注入到那两个文件后闸门毫无反应，
  查 `.gitignore:98` 才知道它们**根本没入库**（是运行时产物），`grep` 扫的是工作区、不是入库集。
  所以：**入库文件零违规**；那 3 处与派单器的落盘脱敏仍做了（工作区产物顺手清理 + 生成器补口子，
  防的是「哪天有人把它们 un-ignore 或提交」）。

**故障注入自证**：往**入库**文件 `dispatch-task.ps1` 注入一行 `C:\Users\<探针名>\…` ⇒ 闸门 `exit 1`
并点名该文件；还原后复跑 PASS。另有脚本内的四类 fixture 自证 + 占位反例（不许误报）。

> **同日第三次自纠（这一笔最能说明闸门为什么值得有）**：写上面这段说明时，我**把真实用户名与探针名
> 原样写进了 `docs/ENGINEERING.md` 与回归矩阵** —— 闸门随即在**全量回归**里把这两处报了出来。
> 也就是说：**我在给「不许泄漏用户名」写文档时泄漏了用户名**，而机器在我提交前抓住了它。
> 教训两条：① 写「脱敏」相关说明时，示例一律用占位；② 这类检查必须**扫文档**，不能只扫代码。

**接线与基线**：`verify-all repo` **5 → 6 项**，全量 **173 → 174**。同批补上派单器的 transcript
脱敏（worker stdout 常带本机绝对路径，落盘前统一换 `%USERPROFILE%`）——否则下次派单就会写回来
（与 `scan-agents.ps1` 的 binPath 脱敏同一教训）。

**2026-09-30（fleet）· 派单器接线：把「已落地但停在可查询」的判定层接进在役执行路径**`[实测]`：
fleet 的四层判定里**只有 G2 能力闸门**（2026-09-11）真正接在 `dispatch-task.ps1` 上 ——
G0 写入入口、G1 任务图、G4 验证器都停在「Commander 可手工查询」。本轮接 G1 与 G0：

- **G1 可派闸门**：新增 `Test-DispatchableGate`，复用 `workers/graph/task-ready.mjs --explain <id> --json`
  （不重复实现）；`ready=false` → 打印**全部** reasons → 拒绝派单 exit 2；纳入 `-CheckOnly`。
  派单器此前**只判「档案 / 开关 / 预算 / 能力」，不判任务本身该不该派** —— 状态不是 queued、
  依赖未满足，两种情况都能一路派下去，且全程无提示。
- **assignee 一致性**：`-Agent` ≠ 台账 `assignee` → 拒绝并指向 `reassign` 补丁。G1 判的是**台账**里的
  assignee，而 `-Agent` 是另一个独立输入 —— 二者不等会「闸门通过、却派给了另一个人」。
- **G0 事件留痕**：`task.started`（CLI 启动**前** —— 进程崩了也留痕）+ 终态 `task.completed` /
  `failure.detected`（判据与 `final-state.ps1` 同源），经 `bus-apply` 唯一入口。
  **事件是审计不是闸门**（applier 报错只告警）。根治 `events.jsonl` 长期只有人工里程碑的一端。
- **冷启动降级**：`status.json` 是运行时产物（已 ignore），从未跑过的 agent 必然没有它
  ⇒ F3 判活给 `no-status` / `alive=false` ⇒ 照判会**硬拒首跑**（新 agent 永远派不出去）。
  故降级为告警放行；`running` 但心跳过龄仍是僵尸、照旧硬拒。两者靠 `--explain --json` 新增的
  结构化字段 `agent` 区分，**不靠 reasons 的字符串匹配**（v1 丢弃哪条仍按文案，已如实标注并成对钉住）。
- **`$env:BUS_ROOT = $Workspace`**：判定器与 applier 默认按自身文件位置推导根，与 `-Workspace`
  不一致时会出现「派单器读 A 工作区、判定器读 B 工作区」的静默错位；该对齐同时让夹具测试成为可能。

**真实闭环与独立复核（一个交付物同时承载两件事）**：派了真实任务 `t-0010`，任务内容**就是**
「由一个异构 agent 复核本次接线」（对抗立场 / 只读 / 每条结论必须带 `文件:行号`）。
首派 `claude` 失败 —— **不是 fleet 侧问题**：该 CLI 经 **ccswitch** 做模型路由，当时 ccswitch 未启动 ⇒
默认模型解析成不可用的 `step-5-preview[1m]`，接口返 404（`unrecognized_model`）；ccswitch 启动后**已实测恢复**
（`claude-sonnet-5[1M]`、exit 0）。这轮失败**恰好实证了失败分支**：
事件流 `task.started` → `failure.detected`、`status.json` 如实落 `error`；经 `reassign` 补丁改派 `pi` 后
exit 0 → `task.completed`，交付契约与台账终态**同一超步**（总线 v11）。`pi` 产出 **6 条 findings、无阻断级**：

| finding | 处置 |
|---|---|
| F2 CLI 起不来时 `$LASTEXITCODE` 滞留 0 ⇒ **假成功写进事件流** | ✅ 当批修复：spawn 前 `Get-Command $exe` 预检（记 127） |
| F3 只钉函数定义 ⇒ 删掉派单**主路径**调用点，全仓不会变红 | ✅ 当批修复：断言补**两处调用点**，并改为按文件精确匹配 |
| F4 注释/文档写「不靠字符串匹配」而实现按文案丢弃 | ✅ 当批修复：如实描述 v1 边界 + 两侧文案**成对**钉进闸门 |
| F1 崩溃残留 `status.json` ⇒ 永久硬拒该 agent 且无重置入口 | ⏸️ 待 Operator 裁决（既有缺口，本轮把它从显示问题升级为派单闸门输入） |
| F5 口径分歧只比 `enabled` / F6 台账坏行静默跳过 + stderr 被吞 | ⏸️ 下一批 |

**顺带暴露一处空文**：`tasks/<id>/result.json` 虽在 applier 白名单内，但**历史超步的 `paths` 里从未出现过它**
（t-0003 / t-0004 的契约都是直接写盘）⇒ 该路径的「唯一入口」纪律一直没被真跑过；t-0010 首次让它经唯一入口落盘。

**同日第二批 · 复核 findings 全部收口**：上面那次独立复核给出的 6 条 findings + 1 条附带发现（F7）已全部处置 ——
F2 / F3 / F4 第一批修复；第二批修的是 F1（新增 `-ResetStatus`：崩溃残留的 `status.json` 此前会让闸门**永久硬拒**
该 agent，而全仓没有任何恢复入口 —— 该开关**删除**残留而非写 `stopped`（判活对 `stopped` 同样给 `alive=false`），
且**心跳新鲜时拒绝执行**以免误删可能正在跑的档案，并在拒绝文案里给出可复制的命令）、
F5（预算那对双实现 `Get-DayCost` ↔ `dayCost` 此前完全没有纳入分歧比对）、
F6（台账坏行此前**静默跳过** ⇒ 判定可能建立在残缺台账上；现 `--explain --json` 带出 `bus_bad_lines`，
**有坏行即拒绝**并指向 `validate-bus`；判定器 stderr 仍被 `2>$null` 吞是**有意保留**——输出不可解析本身已判拒绝）、
F7（`final-state.ps1` 调用失败时此前回退成 `exitCode==0→idle`，会把一份 `status=blocked` 的契约记成
「健康空闲 + `task.completed`」；现保守记 `error`，且不复制判定逻辑以保持单点）。
夹具 **10 → 17 例**（含 `-ResetStatus` 六态：空操作 / 清残留 / 清除后闭环放行 / 心跳新鲜拒绝 / **`error` 不影响派单故拒绝清除** / `stopped` 允许清除）、接线断言 **12 → 20 项**。
**一处实现陷阱值得记**：判定「心跳新鲜」时，PS7 的 `ConvertFrom-Json` 会把 ISO-8601 字符串**自动转成 `[datetime]`**，
再 `[string]` 转换后 `[datetime]::Parse` 会按当前文化解析该字符串表示（本机 zh-CN 下实测把新鲜心跳判成「不新鲜」，
于是**误删了正在用的档案**）；修法是两条分支各取正确口径（已是 `DateTime` 直接转 UTC；字符串用
`DateTimeStyles::RoundtripKind` 按 ISO 解析）。
**对 B3 的重新判断**：`result.json` 的交付期**硬校验在派单器侧不成立** —— worker 在 headless 下不落盘、
交付契约由 Commander / 派单器**事后代写**，故「派单刚结束时没有 `result.json`」是**正常形态**；
K3 的台账驱动巡检已经是正确落点，派单器侧至多适合做提示 ⇒ **B3 建议降级或取消**。

**同日第三批 · G4 验证器挂载（判定层 → 派单路径）**：G4 的异构验证者选取此前只是 Commander「可查询」，
**高风险任务应挂而未挂时没有任何告警**（判定层落地时自陈的边界）。本批把它接进派单路径：
brief 声明 `risk:` / `需要验证：`（或 `-Risk`）即要求**可用**的异构验证者
（`verifier-pick --for --min-level --json`），**无可用候选直接拒绝派单**（比原计划的「告警」更强 ——
派单前判定本就是闸门位）；值非法即拒绝（**不猜**，`none` 自验属禁止项）；**未声明即跳过**（零行为变更）。
派单后生成 `tasks/<id>/verify-brief.md`（**不自动派发**验证任务 —— 那会引入新的任务生命周期，属独立议题）。
**两处判据细节值得记**：① 闸门判据是**可用候选数**而不是 `--for` 的退出码（`--all` 语义下候选可能全不可用）；
② **写用例时发现一处判定层不一致** —— G4 的可用性判据把 `alive=false` 判**不可用**，而「无 `status.json`」
在 `liveness.cjs` 里正是 `alive=false` ⇒ **从未运行过的 agent 不能被选为验证者**（与 G1 那次
「新 agent 永远派不出去」**同族**，只是换了判定层；G1 对同一形态是**降级放行**的）。本批边界是
「只接线、不动判定层」，故夹具里给同侪 agent 补心跳隔离它。
实测 `--for pi --min-level vendor` → bl / opencode 两个 vendor 级可用候选。夹具 17 → **23 例**（G4 六态）、
接线断言 20 → **26 项**。

**同日第四批 · 两层判活口径统一（「首跑豁免」收敛为单点）**：上一批写用例时实测发现一处
**同族形态复发** —— 「从未运行过（无 `status.json`）不算僵尸」这条口径，两个消费方**各自实现**且结论相反：
派单闸门（`dispatch-task.ps1` 冷启动降级）**放行**，验证者选取（`verifier.cjs` 的 `available` 看 `alive`）
**判不可用** ⇒ **从未运行过的 agent 永远当不了验证者**（与「新 agent 永远派不出去」同族，换了判定层）。
收敛方式：口径单点落在 `liveness.cjs` 的 `FIRST_RUN_STATE` + `isFirstRun`；
`verifier-pick.mjs` 的 agent meta 增 `firstRun` / `livenessState` —— **刻意不把 `alive` 折算成可用**
（那会让「alive」这个字段名说谎），由消费方显式看标记；`verifier.cjs` 的可用性判据加首跑豁免；
派单器以 `state -eq 'no-status'` 消费**同一状态字面量**。
**豁免刻意不外溢**：`unknown`（真僵尸）、开关未开启、`firstRun` 字段缺席（保守按非首跑）照旧不可用 ——
豁免必须是**显式事实**，不能靠默认。测试 `liveness` 7 → **9 例**、`verifier` 25 → **29 例**（+4 覆盖豁免与三条边界），
`verify-all` 加 **5 项口径断言**（单点函数 / 状态字面量 / 两个消费方 / 派单器同口径）。
**实测**：`--for pi --min-level vendor` 的候选由 2 个 → **3 个**（`claude` 因首跑标记被正确纳入）。

**接线与基线（第四批结束时）**：`verify-all fleet` **18 → 20 项**（+`dispatch 可派闸门接线` 纯文本断言
**26 项**、+`tests/dispatch-gate.test.mjs` 夹具 **23 例**）；全量 **178 项、十类全 PASS**。
用法与设计决策见 fleet README 与 `dsh-miasaki-fleet/docs/multi-agent-cli-orchestrator-design.md`（v0.25）；
规划与分档依据在 `_refs/fleet-dispatch-wiring-plan-2026-09-30.md`（规划类，按仓库纪律不入库）。

**同日第五批 · 判定层上屏（P1）**`[实测]`：总控制面板（`fleet-monitor/`）此前只有「在线数 / 任务数 / 成本」，
而判定层的事实**一条都没上屏** —— 尽管派单器早已按这些口径在判定。补三个**只读**端点 + 页面一块：

| 端点 | 内容 | 口径来源 |
|---|---|---|
| `GET /api/dispatchable` | 可派集 + **不可派原因** + 终态 | `task-ready.mjs --dispatchable --json` |
| `GET /api/gaps` | 能力断层（哪些能力只有归档 agent 提供） | `agent-pick.mjs --gaps --json` |
| `GET /api/events?limit=N` | 机器事件流尾部 | `state/graph-events.jsonl` |

**设计要点是「spawn 现成 CLI，不重复实现判定」** —— 面板显示什么，派单器就按什么判定（口径同源）；
端点是面板显示层的第三份消费者，另写一份判定必然漂移。两处判据细节：① 判定层 CLI 的**非零退出是正常语义**
（无可派任务时 exit 1，stdout 仍是合法 JSON）⇒ **先取 stdout 再解析**，不能拿退出码当失败；
② 判定层不可用时端点返回 `ok:false` 而**不让面板整页 500**。闸门 `fleet-monitor 判定层区块 (P1)` **7 项**
（区块 + 三个端点 + `runJudgement` 口径同源）。**尚未做**（P2 候选）：`/api/verifiers` 与设计 §8.4 的四条
告警规则（心跳丢失 / 预算 ≥80% / 任务硬超时 / 开关与进程不一致）—— **面板不告警就只是图表页**。
K1 的实机判据同日补立（回归矩阵 §3 K1）。

**同日第六批 · 写入收敛（B5）+ 二次独立复核（t-0011 / t-0012）**`[实测]`：口径从笼统的
「所有文件经唯一入口」改为**可判定的一条** ——「**真相进总线，派生态明确豁免**」：

- **`agents/<id>/usage.jsonl`（成本唯一原始来源）本批改经 applier**（白名单登记，仅允许 `append`），
  t-0011 实测在其 superstep 的 `paths` 里命中（总线 v20）。
- **失败语义「数据不丢优先」**：applier 失败 ⇒ 回退直写 + 告警（行内标 `[BUS_BYPASS]`、落
  `agents/<id>/logs/dispatch.log`，可 grep）；**但 partial 失败不回退** —— partial 意味「补丁可能已落盘」，
  再写一遍就是**成本双计**（这条由复核指出，属阻断级）。
- **`status.json` 明确豁免**，理由写进契约：真值在 `result.json` + 事件流；写频 **2 次/派单**、全仓无周期性
  心跳写者；归因收益低。**原「心跳风暴」论据经复核证伪后已撤回**并如实标注「事件流覆盖是有条件的
  （事件发射 best-effort）」—— 把推断当成现状写进契约，是这次复核抓到的最典型一处。
- **台账写者归属统一**：设计文档 **§4.5 的权责表为唯一定义**，消除 §2 / §5 / §7.0 的**四说**。

**复核产出与处置（t-0011，异构 agent / 对抗立场 / 只读）**：**2 条阻断 + 4 条建议全部当批处置** ——
阻断① **失败轮零计量**（usage 此前只在 `exitCode -eq 0` 时解析 ⇒ 失败轮「跑过但不记账」，与主协议 §9
「usage 是成本唯一原始来源」直接冲突）；阻断② **partial 失败回退 ⇒ 重复计量**（见上）。
建议里落地的是：终态事件补 `state`（否则 `blocked` 与 `error` 在事件流里不可分）、`-ResetStatus` 补
`agent.status.reset` 事件（**新增事件类型**，同步扩 `EVENT_TYPES` 与 schema enum）、「回退直写」的告警
不再只走控制台（此前 `logs/` 里查不到任何 `[usage]` 行 ⇒ 缺口的唯一记录不持久）。
**另修两个同族命令构造缺陷**：prompt 里的引号泄漏成 CLI 参数（实测 CLI 收到 `-A` / `20` 直接报错）；
`cmd:` 行的**成对引号**未剥离（缺它会把 `"process.exit(3)"` 字面量传给 node，JS 视其为合法字符串表达式
⇒ 命令**静默 exit 0 被记成成功**）。新增 `-ShowCommand`（打印将要执行的 argv，不派单不写盘），
与真实执行**共用** `Resolve-Argv`（各写一份必然漂移）。
**已知未收敛（登记在册，勿当成已完成）**：`agents/<id>/control.json`（fleet-monitor 的 `POST /api/toggle`
直写 —— 派单许可是**输入**不是派生态）、`agents/<id>/manifest.json` 与 `agents/registry.json`
（`scan-agents.ps1` 直写 —— 能力闸门的**实际输入**）；另 `capability.json` 虽在白名单内但**全仓零写者**。
**验收载体 t-0012**：用 `cmd:` 造一条**零成本必然失败**的轮次（`node -e "process.exit(3)"`，不调用任何模型），
验三条 —— 失败轮**仍新增一行**显式未计量行（`note` 注明本轮失败）/ 事件流 `failure.detected` 带
`state=error` / 派单器退出码为 3。可随时重跑。回归：`bus-contract` **23 → 26 例**、
`dispatch-gate` 夹具 **23 → 26 例**，可派闸门接线断言 **26 → 37 项**。

**当日最终基线（2026-09-30 收工）**`[实测]`：全量 **179 项、十类全 PASS** —— sidebar 13 / canvas 14 /
**fleet 21** / desktop 39 / ssh 31 / dual-model 15 / appearance 18 / usage 7 / free-model 15 / repo 6。
**Node v24.15.0 与 v22.19.0（CI 版本）各自实跑 179/179**，两条版本口径一致 ⇒ CI 应绿。
fleet **20 → 21**（+P1 面板判定层区块断言）；对照上一条「178 项」的差额即此项。

**同日第七件 · 口径对账（文档失真逐条订正）**：本轮收工前把「文档写的」与「实跑出来的」逐项对齐，
订正的**都不是本轮新引入的**，而是历史时点数字长期未跟上的形态（本仓最警惕的那类：注释/文档与实现不一致）：
可派闸门接线断言 **37 项**（文档曾写 12 / 20 / 26 / 31 四个值）、`dispatch-gate` 夹具 **26 例**（曾写 23）、
`bus-contract` **26 例**（曾写 23）、`bus-integration` **17 例**（曾写 13）、`fleet-monitor` **16 例**（曾写 11）、
fleet 全线用例 **177 例**（曾写 119 / 161）、dispatch 能力闸门断言 **7 项**（曾写 8 —— 实际脚本里就是 7 条，
写 8 从落地起就不成立）。根 README 的静态回归 **173 → 179**、回归矩阵 §3.0 分母 **106 → 109**
（C11 / C12 / F5 三项补立后未同步分母）。**教训与「迁移漏登记」同族**：数字类失真不会自己暴露，
**唯一可靠的订正方式是把每处数字重新实跑一遍**，而不是按上一次的记录顺手 +1。

**同日第八件 · 修掉一处「钦定复跑方式假红」**`[实测]`：用 `npx -y node@22.19.0 scripts/verify-all.mjs`
（CI 注释与本文档都推荐的「对齐 CI Node 版本」复跑方式）时，`fleet` **20/21** —— 唯一红的
`tests/dispatch-gate.test.mjs` 里全部「放行」用例挂在「判定器输出无法解析」。**根因不在 Node 版本**：
npx 的 `.bin` 目录里**只有 `node`（sh 脚本）/ `node.cmd` / `node.ps1`，没有 `node.exe`**，pwsh 的
`& node <判定器>` 命中 `node.ps1`，而该 shim 调向 `../node/bin/node`（Windows 下无扩展名、不是可执行文件）
⇒ **零输出** ⇒ 派单器（正确地）判「无法解析」并拒绝派单。修法是**测试侧**把 `process.execPath` 所在目录
**前置进子进程 PATH**（不改产品：生产环境 PATH 里是真 `node.exe`）。**CI 本身不会红**（`setup-node` 安装的
node 目录里是真 `node.exe`），但**这条要修的理由不是 CI**：一个「钦定的复跑方式」会稳定假红，下一步就是
**真红被当成假红略过** —— 那正是本仓 2026-09-26「CI 红 11 次没人看」的同族形态。

**同日第九件 · 提交后闸门抓到一处形态漏网 —— 并补上闸门自己的覆盖边界**`[实测]`：三个提交落地后复跑全量，
`repo/style` **当场报红**：`[crlf] dsh-miasaki-fleet/tasks/t-0011/verify-brief.md`。两侧都值得记：

- **产物侧**：该文件由派单器的 `Write-VerifyBrief` 写盘，此前是
  `($parsed.brief + "`n") | Set-Content -Encoding UTF8` —— `-Encoding UTF8` 在 PS7 是 no-BOM（这点没问题），
  但 **PowerShell 会为它写出的那一行补平台换行 `\r\n`**，而内容里其余换行是 `verifier-pick` 给的 LF
  ⇒ 产物成了「47 个 LF + **1 个 CRLF**」的**混合行尾**（诊断方式是逐字节数 `\r\n`，比肉眼可靠）。
  改为**按字节写**（`[System.IO.File]::WriteAllText` + `UTF8Encoding($false)` + 显式补末行 `\n`），
  **不依赖任何 cmdlet 的隐式行为**；并把这条钉进接线断言（可派闸门断言 36 → **37 项**）。
  `usage.jsonl` 的回退直写仍是 `Add-Content`（同为 CRLF）—— 那是**运行时产物**（`.gitignore` 挡在入库之外、
  JSONL 解析容忍行尾 `\r`），刻意不在本形态契约范围内，注释里写明了这个边界。
- **闸门侧（这次的真正收获）**：`check-style.mjs` 的扫描集此前是 `git ls-files`（= **索引**）⇒
  **尚未 `git add` 的新文件根本不在扫描范围内**。形态问题的正确发现时机是**提交前**，而「新写的文件」
  恰恰是形态问题的高发处（这一次就是）。改口径为
  `git ls-files --cached --others --exclude-standard`（= 索引 + 未跟踪但未被忽略 = **将要入库的全集**）。
  **CI 口径不变**（干净 checkout、全部文件都已追踪），只是**本地更严**：工作区里形态不合规的散落文件
  会当场报出来 —— 这正是本仓「不留散落文件」纪律想要的。**这条修正的价值高于那次修复本身**：
  它把「提交后才发现」提前到了「提交前」。

**当前基线（2026-10-05 提交后）**`[实测]`：全量 **180 项、十类全 PASS** —— sidebar 13 / canvas 14 /
fleet 21 / desktop **40** / ssh 31 / dual-model 15 / appearance 18 / usage 7 / free-model 15 / repo 6。
本批为**启动片头 3.0 + 桌宠 v5 M4/M4.1**（六项提交 `584cc1b` / `e9d77da` / `588369d` / `4e6549b` /
`0d5ffed` / `a902f2d`）：
desktop 新增 `intro-clips` 闸门（`ui/intro/` 四段第三方 mp4 的字节数 + SHA256 前 16 位逐段比对台账）；
`ui/test/loading-visual.test.js` **11 → 15 例**（L2 片头层：布局 / 门控矩阵 / 正常路径 / 退场四路）；
appearance 单测 **120 → 153 例**（配置 v7 `boot` 板块 + `loadWithMigration` 落盘 7 → 11 例）；
desktop `cargo test` **147 → 155 例**（M4.1 peek 8 例及各批）。
**本批没有任何环境阻塞**：上一轮需要在受限沙箱里绕行的 `cargo test` 与 `repo/md-links` 这次都直过 ——
`md-links` 当时报的唯一断链（`design/CHANGELOG.md` 指向未跟踪的 `2026-10-04-boot-intro-video.md`）
正是「本批未提交」的暂态红，随本批提交自动转绿，实测了一次「闸门能在提交前抓到它」。
**文档对账（本批顺手订正的五处数字失真）**：根 README 静态回归 179 → **180**；回归矩阵 §3.0 分母
**109 → 114**、已验 7 → **9**（K2a / K2b-1 两个子项漏计）；appearance 单测 149 → **153**；
sidebar 单测 86 → **104** —— 五处都是「历史时点数字没跟上」，**没有一处是本批引入的**
（与同日第七件同族：数字类失真不会自己暴露，唯一可靠订正方式是把每处数字重新实跑一遍）。

**同日补记 · 本机全绿被 CI 打脸一次（本批唯一一次，已修）**`[实测]`：六项提交推送后，CI
（run `37273958300`）**唯一红 = `[desktop] intro-clips → exit 1`** —— 新加的这道闸门**判据依赖了
未入库的 `_refs/boot-intro-clips/` 源副本**：`--check` 先取源、后校验产物，源缺席就在到达产物分支
**之前**失败 ⇒ 本机（`_refs/` 恰好留着取证副本）**假绿**、CI（干净 checkout，也不带 `--fetch`）**恒红**。
**修法**：`check` 的判据收窄成「**入库产物 vs 内嵌台账**」，源只在写盘（extract）模式是前置；
判据强度不降（缺产物 / 字节不符 / SHA 不符仍逐段显式失败）。
**A/B 对照取证**：同一棵干净 `git clone --local`（无 `_refs/`）上，旧脚本 **exit 1**（逐字复现 CI 的红）、
新脚本 **exit 0**；另加**负向验证**（把 `intro-brand.mp4` 改一个字节 ⇒ 闸门红并报出精确 SHA 差
`bee4eca9f6ca5f4c ≠ 台账值 b22de4810e195b50`）⇒ 证明它不是空跑。修复提交后 CI `37274555317`
**全绿（4m54s）**。
**纪律入册**：闸门只能依赖**入库事实**（入库产物 / 内嵌台账 / 代码本身），**不得依赖本地缓存、
探针留档、未跟踪目录或环境变量** —— 本仓既有的 EPERM / EBUSY / `os error 5` 一族是「环境拦住闸门」，
这次是**「环境喂饱了闸门」**：同一枚硬币的两面，判据要对两者都免疫。

**2026-10-05（续二）· 治理收尾批：T6 契约闸门 + fleet 写入收敛第二批 + lint/format 口径分层 + 四项裁决**`[实测]`：
用户点名四项待办（lint/format CI 强制、T6 契约闸门、fleet 三处直写、F1 崩溃残留裁决），核查后
**两项信息过时、两项属实** —— ① F1 崩溃残留**已于 2026-09-30 第二批收口**（`-ResetStatus` + 六态夹具），
「⏸️ 待裁决」是 t-0010 首批表格的历史行没回填，本批把 wiring plan §8 一并回填（_refs 本地规划档）；
② lint/format 的「无 CI 强制」**口径过时**（`repo/style` 自 09-30 起随 verify-all 进 CI），
真缺口只剩 CI 裸词脱敏。四项裁决（Operator 拍板）：**D2 取 A 档**（`-RequireContract` 默认关，待实施）、
**notes.md 指纹取契约显式豁免**（evidence[] 口径已实转四轮，分片收益不成比例）、
**notes.md 行数取「每次追加后总量 ≤10 行」**、**control.json 收敛取「失败 500 不回退」**。

**批次一 · T6（repo 第 7 道闸门 `check-pulse-contract.mjs`）**：判据 = 消费集 ⊆ 生产集 +
`v`/`ts` 两侧同现 + 协议版本一致。**生产集由闸门现跑入库的 `publish-pulse.mjs` 解析 stdout**——
刻意不复用已 publish 的 `state/fleet-pulse.json`（未跟踪产物，正是 intro-clips 事故的「依赖本地事实」；
发布器全部读取带降级，干净 checkout 可跑且字段集完整）；**消费集锚定 `fn parse_pulse_flag` 函数体**
（行号会漂移，函数名是锚），抽 `.get("…")` 顶层字段 + 计数闭包**绑定形态** `let N = |k: &str| f.get(k)`
后的 `N("…")` 调用，任何一类抽不到即 exit 1，消费集不足 7 项同判。比较逻辑内置自证五组正反例。
**配套翻转一处口径（如实登记）**：`main.rs` 计数闭包 `unwrap_or(0)` → 缺键 `?` 拒绝整份 ——
原单测固化的是「缺键按 0 容忍」（T7 纯函数化时的旧现状），与 T6 设计稿相反，按 T6 实施并注明翻转理由。
验收：故障注入 `running`→`active` 必红并点名 / 干净 `git clone --local` 树 exit 0 / `cargo test` **155/155**（MSVC）/
`repo` **7/7**（全量 180 → **181**）。

**批次二 · fleet 写入收敛第二批（v0.28）**：v0.26 登记的三处输入类直写全部收口 ——
白名单 +3 条 `set` 规则；monitor toggle 组 `set` 补丁（author=operator，`expected_version=-1` 占位由
CLI 层填当前值）经 applier，**失败 500 / exit 3→409，绝不回退直写**（交互式操作可重试，回退 = 复活
静默绕行；与 usage 的「数据不丢优先」刻意不同），可注入 `__setBusApplier`；`scan-agents.ps1` 改组
N+1 个 set 补丁**一次超步**提交（原子），失败 exit 1 重跑即重试。**三个 PS 5.1 实测坑（可复用）**：
① payload 必须 `ConvertTo-Json -InputObject` 形态 —— **管道形态对多元素数组本来就输出 `[...]`**，
再手工包一层就是 `[[...]]` ⇒ applier 报「补丁[0]: 补丁应为 object」（与 dispatch-task 记的
`-AsArray` 单元素坑**同族不同根**）；② 脚本头部 `$ErrorActionPreference='SilentlyContinue'` 会把
`2>&1` 合并进来的 stderr ErrorRecord **静默吞掉** ⇒ bus-apply 必须带 `--json` 把契约错误打到 stdout
（排查时 exit 2 的原因一行都看不见，白花一轮才定位到）；③ 探针里 `$env:TEMP\scan-payload.json`
写成 `$env:TEMPscan-payload.json` 时，PS 把 `TEMPscan-payload` 解析成**空环境变量**，
产物落在 CWD 变成 `-payload.json` —— 探针路径必须用显式绝对路径（该游离文件已按「来历不明文件」
纪律查明并删除）。顺带修掉 `Set-Content -Encoding UTF8` 在 PS 5.1 下写 BOM 的隐性缺陷
（applier 落盘恒为无 BOM UTF-8）。实弹：临时工作区 7 补丁一次超步（paths 全登记、无 BOM）；
monitor 真 applier 链路 toggle → HTTP 200 + 事件流 paths 命中 `agents/claude/control.json`
（t-0011 复核指出的「开关变更零机器事件」就此兑现）。回归：fleet-monitor **15 → 19 例**、
`bus-apply` +1 例、`bus-contract` 反例订正（manifest.json 由「未登记反例」转正，换入刻意不存在的
`state/bus-version.json`），`verify-all fleet` **21/21**。回归矩阵台账行**未入** ——
该文件有并行会话未提交的 I5 复验记录，为避免混提本批把实机判据记在 fleet README 与设计文档 v0.28。

**批次三 · lint/format 口径分层 + CI 裸词补口**：AGENTS「仍未修 ③」订正为分层口径（见上）；
`check-style.mjs` 词表路径支持环境变量 `IDENTITY_TERMS_PATH` 优先（`resolve` 而非 `join` ——
join 对 Windows 盘符绝对路径不折叠，报错路径会双重拼接），**指了路径但词表为空 ⇒ exit 1**
（配置失误不允许无声退化成永远绿）；verify-all.yml 新增 secret 注入步骤
（`IDENTITY_TERMS` → `$RUNNER_TEMP` 临时文件 → 环境变量，secret 自动掩码、词表本体仍不入库；
secret 未配置时保持显式跳过的旧形态）。语义 lint 层维持 2026-09-30 的不引入决策，等真实事故催生。

**CI 裸词脱敏仍未闭环（如实登记）**：仓库 `gh secret list` 当前为**空**（ADMIN 视角，权威）
⇒ 批次三新加的 `IDENTITY_TERMS` 注入通道在 CI 上**恒走「secret 未配置 ⇒ 显式跳过」分支** ——
**通道已就位，缺的是 secret 本体**；配上之前，CI 与本地对这条检查的实际覆盖度都只是路径形态。

**同日补记 · 推送后 CI 红在 workflow 自身（同日第二次「本机全绿 ≠ CI 绿」，已修）**`[实测]`：
6 个提交推送后 CI（run `37306252341`）红，**红的不是任何测试** ——「注入身份词表」步骤报
`ParserError: Missing '(' after 'if'`：该步骤 2026-10-05 随 `8f891c7` 落地，脚本体是 **bash 语法**，
而 windows-latest 的**默认 shell 是 pwsh** ⇒ `if [ -n "$X" ]; then` 被当 PowerShell 语句解析
⇒ 步骤 exit 1、**后续「运行 verify-all」被 skip** ⇒ 十类回归整轮没跑、CI 却已经红了。
**事故窗口**：该步骤落地后四个提交一直没推（「本地提交 ≠ CI 验证过」），直到本批推送才第一次
真正执行 —— 所以本机 181/181 与 CI 的差别**不在环境**，而在**这段代码从未在 CI 上跑过**。
**修法**：显式声明 `shell: bash`（windows runner 自带 Git Bash），并在 workflow 里写明
「为什么必须显式写」；本地用同款 `bash.exe` 干跑两分支自证（未配置 ⇒ 打印跳过 exit 0；
已配置 ⇒ 注入并报词数 exit 0）。
**纪律入册**：**改 workflow 的提交在推送前无法被 CI 验证** —— 通道类改动要么当批推送后立刻看 CI，
要么本地先用同款 shell 干跑一遍。这与 intro-clips 那次的区别值得分清：那次是**判据依赖了本地事实**
（环境喂饱了闸门），这次是**新代码没进过 CI**（环境从未见过它）。

**2026-10-05（续五）· 混合 DPI 真仓编译收口：7 个错误一次暴露 —— 「摘取副本绿」被证为无效证据**`[实测]`：
混合 DPI 修复（原判据被实测推翻后改判的那一项）此前只在 `_refs/rust-harness/` 的
**`model.rs` 摘取副本**上跑过（**51 passed**），窗口侧接线与调用方从未编译。本轮回到真仓跑
`cargo test --bin miasaki`，**7 个错误一次暴露**：`window.rs:385`（`peek_advance` 的 `margin: i32`
收到 `f32`）、`window.rs:1528`（`ww`/`wh` 未定义，`MoveWindow`）、`window.rs:2158`（`pw` 应为 `bw`）、
`persist.rs:249/:275`（`dock_push_out` 缺第 5 参 `margin` —— **调用方漏改，`persist.rs` 从未进过
本批改动清单**）。**根因入纪律**：harness 只摘纯函数段，**不含 `window.rs` 的 Win32 接线、
不含 `persist.rs` 调用方** ⇒ 跨文件签名变更时，摘取副本的全绿**不是弱证据，是无效证据**
（被摘出来的那段没有调用方，接线错误一个都照不到）—— 与「闸门只能依赖入库事实」同族，
只是这次骗过闸门的是「只编译了一半」。
**修法**：`apply_dock` 补 `let (ww, wh) = self.win_size();`（复用唯一尺寸换算入口，`MoveWindow` /
DIB / `Size` 三处必须同源，混用会触发 ULW 静默拉伸）；`pw` → `bw`（与 `create_present_surface`
语义一致）；去掉多余的 `as f32`；`persist.rs` 两处补 **基准口径 `DOCK_MARGIN_PX`** 并在代码注释写明
理由（那里 `role` 是 `character_local_rect()` 基准 96 DPI 口径，而 `dock_push_out` / `peek_advance`
的契约都要求 **margin 必须与 role 同源**，混轴会让吸附留白错一倍；恢复期拿不到 hwnd，**物理口径
校准交建窗后的 `apply_dock()`**）。顺带清 2 个 warning（`extern` 块上误用 `///`、索引表达式多余括号）。
**验收**：`cargo test` **155 → 164 例全绿**、`verify-all desktop` **39/40 → 40/40**、
**全量 181/181 十类全 PASS**（本批无环境阻塞，cargo 在普通 pwsh 下直过）。
**同批文档同步四处**：desktop `design/CHANGELOG.md` 补记（含假绿复盘）；fleet `README.md` 的
「**尚未做** `/api/verifiers`」订正为已落地（G4 第四块 + 闸门 `need` 7 → 10 项且加数量自检
`EXPECTED=10`）；回归矩阵 H1 上误塞的 I5 复验详情下移 §3.0；未跟踪的规划文档
`unimplemented-backlog-plan-2026-10-05.md` 按「规划类不入库」移入 `_refs/internal-plans/`。

**2026-10-08 · 复核上一轮结论：四项「失败」全是策略边界，三处数字失真已订正，`repo/style` 改判**`[实测]`：
对上一会话（`workspace-write` 策略）留下的分析逐条复核，**先复跑、后引用** —— 本轮策略为
`danger-full-access`，`node scripts/verify-all.mjs` **182/182 十类全 PASS**（exit 0）：上一轮报的
「全量 174/178 + 四项失败（`desktop cargo test` / `md-links` / `pulse-contract` / `style`）」
**一条都不复现**。四项均为 `workspace-write` 边界（`cargo` build script 读 `tauri.conf.json` 被拒
`os error 5` / `spawnSync git` EBUSY），**换策略即消失**，与代码无关。分母也不是 178：
181（HEAD 实测）→ **182**，增量来自本批未入库的 `patches/dsh-our-free-model/inject/update-notice.js`
进 free-model 语法闸门（free-model 15 → **16**）。
**四处数字失真（均在本批未入库文档里，已订正）**：① 根 README「静态回归 180 项」→ **182**
（真实演进 179 → 180 → 181 → 182）；② 入库文件 785 → **806**、代码约 15 万 → **16.1 万**行、
desktop 占比 61% → **57%**；③ 启动片头七段合计 **33.72 MB**（后三段新增 24.65 MB、前四段 8.65 MB）
—— 上一轮「七段共 24.6 MB」把新增量当成了总量（只播用户选中的一段，不是全量加载）；
④ **实机验收台账的分母与已验数** —— 根 README 与矩阵 §3.0 都停在「**114 项 / 已验 9 项**」，
按「行首恰为 `- [ ]` / `- [x]`」逐条数实测为 **118 项 / 已验 18 项**（118 条全部是真实判据：
A1–A24 / B1–B8 / C1–C12 / D1–D17 / E1–E25 / F1–F5 / G1–G3 / H1 / I1–I6 / J1–J6 / K1–K5 与
K2a/K2b-1/K2b-2 / M1–M3，无一条是说明行误计）—— **分母差额 4 恰好是 2026-10-07 新增的 4 项判据
（D17 / E24 / E25 / J6）没进分母**，已验数则停在 2026-10-05 第二次对账的时点。两处均按实测订正
（与 §3.0 自己写的「分母口径 = §3.0 台账里的 checkbox 总数」同一口径，只是数字没跟上）。
**台账重复已修**：回归矩阵 J6 判据⑥**整段出现两遍**（抄判据时的粘贴事故，**闸门查不出重复**），已删重复段。
**闸门口径修正（本轮唯一代码改动）**：`scripts/check-style.mjs` 在 git 不可用时改为
**拒绝判定 + exit 1**，删掉 `walkFiles()` 近似回退。判据来自实测取证：把 git 摘出 `PATH` 后，
同一条命令扫 620 个文本文件、命中 **79** 处、判「新增 **25**」—— 那 25 条**全部**是被 `.gitignore`
覆盖的运行时产物（`dsh-miasaki-fleet/agents/**` 的 inbox / status / transcript、根级 `IDENTITY.md` /
`USER.md`、`config/mcporter.json`、`src-tauri/gen/schemas/*.json`），**纯假阳性**；而**闸门假阳性
比漏报更危险**（它让人把闸门关掉）。新行为与 `md-links` / `pulse-contract` 在 git 不可用时同口径，
并附带堵住一类风险：`--update` 不再有机会在口径不明的全集上重写冻结台账。
自证两种情形：git 可用 ⇒ `591 文件 / 命中 54 / 新增 0 / PASS`；git 摘出 ⇒ **exit 1**，
只打印「✗ 无法判定：git 不可用」一条原因（不再有 25 条假 FAIL）。
**一处表述失准（未改代码）**：`scripts/patch-live-audit.mjs` **没有**内建三态故障注入自证
（只有 `--json`）；台账 J5 记的「原版 / 漂移 / 真实安装」三态是当时的一次性取证实验，不是常驻能力。
**同批归档**：按「规划类文档不入库」口径把 **11 份**排期 / 评审 / 台账类文档移出公开仓
（`desktop/design/TODO.md`、`shared-docs/repo-review-*.md` ×5、
`cross/{desktop-adaptation,official-desktop-adoption,sidebar}-plan-*.md` ×3、
`dsh-platform/dsh-0.1.{5-rc1,7-rc2}-upgrade*plan` ×2），留档 `_refs/internal-plans/`。
**入库文档里的 17 处 markdown 相对链接**按 `md-links` 给出的修法（「目标本就不入库 ⇒ 改成反引号
代码路径，别做链接」）改写为纯代码路径并标注去向，另 4 处反引号路径提及同步标注；各线
`design/*-plan.md` **刻意保留** —— 它们承载设计决策与验收判据（属应入库四类），不是排期。
判据：`repo/md-links` 由 **17 处断链** → PASS（185 个入库文档 / 400 个相对链接）。

**2026-10-12 · 桌宠拖动三修（R16）+ 轻量重启「重启 DSH 服务」+ 应用图标预览化**`[实测]`：
本批三件**都源自用户的直接报障或点名，没有一件是自查出来的** —— 这正是矩阵 §3.0 那本
119 项实机台账存在的理由。**① 桌宠拖动三修（R16，用户「桌宠很难拖动」→ 澄清为「拖不动」）**：
三条各自独立的取证 ——（a）**一拖就窜**：`flush_drag_target` 用 `elapsed().min(100)` **一次积完**，
而 `last_drag_tick` 只在 flush 内更新、拖动起手不重置 ⇒ 首拍**必然**吃满 100ms，
`ω·dt = 14.83 × 0.1 = 1.48 > 1` ⇒ 半隐式欧拉把窗口推到**目标位移的 2.2 倍**（峰值 2.43×）再飘回；
修法 = 起手重置积分时钟 + 任何 dt 拆 ≤ `DRAG_SPRING_MAX_SUBSTEP_MS`(8ms) 子步逐段推进。
（b）**丢 UP 卡死**：实机读到 `EXSTYLE=0x8080088`（**无** `WS_EX_TRANSPARENT`）而光标在窗口外 ⇒
只可能走了 `update_click_through` 的 `!shown || dragged` 提前返回 ⇒ `dragged` 卡 true ——
**全 `src-tauri/src` 零 `SetCapture`**，隐式捕获丢 UP 后状态机永不复位（后果两条：整块 286×390
变成吃鼠标的挡板 + 位置永不落盘；`pet.json` 自 10-07 20:10 到 10-12 15:33 未更新，而窗口已从
(1200,500) 挪到 (2250,991)）；修法 = DOWN 即捕获 / UP **标签块 + 末尾统一释放**（漏一处 =
桌宠永久持有全系统鼠标）/ `WM_CAPTURECHANGED` 兜底收尾。（c）**抓不住**：网格扫描逐像素读
`WS_EX_TRANSPARENT`，whale 主题下 286×390 里可点区仅 **110×180（18%）**，左右各 ~55px 留白
一点就穿透到桌面；修法 = 新增纯函数 `model::grab_hit`（`±CLICK_GRAB_PAD_PX`(16px) 邻域内存在
不透明像素即可点，按 DPI 换算），横向可抓带 110 → **142px**，**窗口外与远离角色的角落恒穿透**
（不新增大块隐形挡板）。附带第四修：wander 触发补 `!dragged`（原先只闸 `docked_edge`——拖动跨过
45–120s 的散步时点会与拖动抢 `pos.0`，R14 教训②的同族缺口）。探针留档
`_refs/scripts-archive/pet-drag-r16-probe-2026-10-12/`；判据入矩阵 **§3.2.4**、台账 **E26**。
**② 轻量重启「重启 DSH 服务」（用户「我觉得应该加一个重启功能」）**：调研结论是
**缺的不是能力、是入口与分级** —— 能力侧早已齐备（`restart_app` / `stop_backend_tiered` /
`start_backend_watchdog` / 恢复对话框三选项），入口却只藏在崩溃恢复对话框里；三条外部事实坐实
这不是本壳独有：官方插件管理器装完**只说「更改将在下次启动生效」而没有按钮**
（`packages/client/ui-plugin-manager/src/client/locales.ts:15` 的 `restartNotice`）、设置项本身带
`applies: 'live' | 'restart'` 语义（`packages/settings/settings/src/types.ts:45`）、官方桌面端只在
fatal-recovery 与更新安装两处重启（`apps/desktop/src/main.ts:61`）且 CLI **无** restart 命令。
新档 `restart_backend(app, trigger)` = 停后端 → **等端口真空** → 壳自己 `spawn_dsh()` 等就绪 →
导航回 DSH：**窗口 / 标题栏 / 桌宠 / 托盘一律不动**，跑独立线程（放 UI 线程会把窗口冻住，
那「加载画面」就成了静止画面）。四个必须守住的判据：**①刻意不复用 `kill_spawned_dsh`** ——
它的 `Retain` 语义在「浏览器等外部客户端还连着 3080」时保留后端不杀，那是"关应用"的正确行为，
用在重启上就是**「点了没反应且不报错」**；**②看门狗让路用 `continue` 而非 `return`**
（`RESTARTING`，避免与重启流程双份 spawn 撞端口，且重启结束后必须继续守着后端）；
**③必须等端口真空** —— 看门狗的重拉判据是「pid 已死 **且** `port_ready()` 为假」，端口还听着时
它判成「3080 已被其他实例接管 → 转为采用」，**重启就此静默失效**；**④失败必须有出口**
（端口真空 15s / 就绪 90s 超时 ⇒ 失败文案 + 放出加载页现成的「重试 / 恢复选项」）——
**没有回退的重启功能会把"能用的应用"变成"打不开的应用"**，这是本功能最该守住的一条。
加载画面走本地 `ui/loading.html`（**一行未改**）：URL 由 `on_page_load` 首次记录（**刻意不硬编码
`tauri.localhost`**——dev 与生产模式本地源不同），阶段文案存 `RESTART_STATUS` 并在**页面落地后补发**
（导航途中 `set_status` 的 eval 发给的是旧文档、随导航一起丢弃——不处理，用户就只看到一张
没有文案的空画面）；**重启照播片头**（跟随「设置 → 外观 → 启动」那一段；2026-10-12 订正 ——
原先 `boot_intro_state` 在 `RESTARTING` 期间直接返回 `intro:"off"`，那条门控**已被用户否掉并删除**：
两个不同的加载画面反而让人分不清状态）；3s 防抖（边界值算"可再点"）+ `DSH_PID` 缺席时经新增 `parse_backend_listener_pid`
向 netstat 要 3080 占用者（找不到就**如实报告，绝不假装重启成功**）。三入口 = 托盘 / 桌宠右键 /
壳主题面板（`data-act="restart-host"` → 既有 `petHashCmd` hash 命令通道 ⇒ 本地页与远程页走同一条路，
少一处"本地能点、远程点不动"的形态差异）；文案一律点明"服务"二字，避免被误当成退出应用。
判据入矩阵台账 **E27（八行）**，其中第⑥条（制造"后端起不来"⇒ 必须停在加载页并给出「重试 /
恢复选项」）标注为**最该验的那条**。
**③ 应用图标预览化（外观线，用户贴截图「外观设置这里应该要有预览图标」）** —— 顺带揪出
「**预设清单永远加载中**」的**真根因**（这不是观感问题，是真失效）：client 侧 `loadPresets` 存的是
**数组**（`setPresets(result.presets)`），而渲染读的是**响应对象的形状**（`Array.isArray(presets.presets)`）
⇒ 数组的 `.presets` 是 `undefined` ⇒ `presetList` **恒为 null** ⇒ 永远走「预设清单加载中…」分支；
同组另两个 state（`wallpapers` / `avatars`）存的都是**整个响应**、读数分别是 `.local` ——
三处只有 `presets` 这一处错位（host 侧 `GET /appearance/api/presets` 一切正常）。
**为什么测试没抓到（这才是要沉淀的部分）**：夹具当时注入的是 `{ presets: [...] }` ——
**响应形状**，恰好迎合了错读的代码 ⇒ **夹具把 bug 喂饱、实机全坏**；同类假绿的形态是
「**夹具形状 ≠ state 形状**」，与既有的「环境喂饱了闸门」（2026-10-05 `intro-clips` 判据依赖未入库的
`_refs/` 源副本 ⇒ 本机假绿、CI 恒红）同族：**闸门的输入必须等于运行时的输入**。
三处收口：① 夹具一律改注入 state 的真实形状；② 新增**静态形状断言**（`setPresets(list)` 与
`Array.isArray(presets)` 必须配对，且源码里不得再出现 `presets.presets`）—— 夹具写错只能靠人，
**源码写错必须自己红**；③ host 侧新增响应形状契约用例（恰好三键 + `presets` 是数组 + 每项四键）。
观感落成用户要的样子：「**当前生效**」64px 大预览块（预设用 label / 上传用文件名 / 出厂借"现行"
同款艺术图并给文字占位 / 文件失联额外说明）+ 预设清单**三态显式区分**（加载中 = 四枚骨架格、
失败 = 原因 + 重试并点明是哪条路由、空清单 = 明说「未配置 dataDir，落不了盘」）+「我的上传」
由官方选择丸**改回缩略图网格**（形态回退，理由留档：V1 以"文件可能很多"为由换成选择丸，但选择丸
**只显示文件名**，而应用图标是**看图选**的东西 —— 上传两张以上就分不清哪张是哪张）。
**A/B 对照**：把渲染侧改回 `presets.presets` ⇒ **5 条用例当场转红**（`pass 43 / fail 5`，含两条
既有渲染冒烟用例 —— 夹具改成真实形状后它们也能抓住这个 bug 了），改回复绿。
**实跑**：`cargo test` **169 → 172 例**（R16 +4 / 轻量重启 +3）、appearance 单测 **153 → 157 例**
（client 45 → 48 / host 24 → 25）；**全量 `node scripts/verify-all.mjs` = 182 项、十类全 PASS**
（sidebar 13 / canvas 14 / fleet 21 / desktop **40** / ssh 31 / dual-model 15 / appearance 18 /
usage 7 / free-model 16 / repo **7**），本机 Node v24.15.0、`danger-full-access` 下**无任何环境阻塞**
（`cargo test` / `md-links` / `pulse-contract` / `style` 四条边界只在 `workspace-write` 下出现）。
**矩阵同步**：§1 项数列订正（desktop 39 → **40** / repo 6 → **7** —— 存量失真，落后于 2026-10-08
基线）、基线块改为 2026-10-12 实测 **182 项**、§3.0 台账分母 **118 → 119**（E26/E27，勾选数不变
**54/119**）。**待实机（归用户）**：R16 六行 + E27 八行。

**2026-10-12（续）· 实机验收执行：轻量重启真跑第一次就失败 → 抓到并修掉一条真缺陷**`[实测]`：
用户「你执行」⇒ 按 E27 清单实机走查。**第一次触发「重启 DSH 服务」就失败**：
`restart: 失败（来源 页面）：端口 3080 在 15s 内未释放（另有进程占着它）`，前一行是
`停机被系统拒绝：无权终止 pid 32000（Access denied）`。**四步取证**（每步可复核）：
① 日志指向权限；② 代码里 `stop_backend_tiered → taskkill(pid, force) → Denied` ⇒ **当场放弃**
（注释：「继续走完阶梯也只是白等」）；③ **权限实测推翻它** —— 壳与后端同为 **Medium** 完整性
（后端 `node … --profile miasaki`、父进程就是壳），同会话对同一 pid 做 `OpenProcess(PROCESS_TERMINATE)`
与 `taskkill /T /F` **均成功**；④ 复现软杀：`taskkill /PID <后端> /T`（不带 `/F`）⇒ 退出码 **128** +
「This process can only be terminated forcefully (with /F option)」、进程仍活着 ⇒ 命中判据 ③ ⇒ 误判 `Denied`。
**真根因**：判据 ③ 是「非零退出 **且目标仍存活** ⇒ Denied」，而**软杀对控制台进程本就无效** ——
同一份代码的注释正写着「软杀阶段对后端实际是『尽力而为、大概率无效』、**真正生效的是强杀**」，
两条自相矛盾 ⇒ 软杀必然失败 ⇒ 必然判 Denied ⇒ **阶梯在第一级就放弃、永远到不了强杀**。
**为什么藏了这么久**：「关闭应用」走同一条停机路径、同样失败，但壳退出时 Job Object 的
`KILL_ON_JOB_CLOSE` 兜底回收了后端 ⇒ 用户无感（`pet.log` 里那句 Access denied 一直都在）；
**轻量重启没有这个兜底**（壳不退出，Job 不关），于是成了唯一暴露面 —— **单测 172 例全绿拦不住它，
因为判据的真值只在真机上才出现**（本批最该记的一句）。
**修复**：判据抽成纯函数 `classify_taskkill(success, text_lower, force, alive_after)`，
`alive_after` **只对强杀生效**（软杀「发出请求即算成功」，正是原注释里「与官方阶梯同构」的本意）；
`cargo test` **172 → 173 例**（新增 7 断言的 `soft_kill_failure_is_not_a_permission_denial`）。
**修复后同机复验（页面入口）**：`restart: 轻量重启开始` → `分级停机 pid 40616` →
`spawn-dsh … pid 46120` → `restart: 完成（耗时 7.9s）`；主窗 `hwnd=331204 / (192,278,1296x809)` 与
桌宠 `hwnd=461978 / (2274,936,286x390)` **重启前后逐字段一致**（窗口与桌宠未重建）；页面内连点两次
（间隔 600ms）只重启一次（耗时 8.4s）；后端 pid 三次更换（40616 → 46120 → 50820），每次页面自行回到
DSH，其中一次留下 `http-ready: 后端路由已注册 → 重新导航（首屏曾撞 404）`（新后端起得慢于导航时的重试路径）。
E27 行已标注**已验子项**；①③⑦ 与失败出口的按钮截图仍未验（归用户）。
**环境边界（非缺陷，已留档）**：从 DSH 会话 `Start-Process` 启动的壳可用
`WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=<n>` 开 CDP，本次验收即经它下发 hash 命令
（与页面内 `petHashCmd` 同一条通道）；PS 5.1 向原生程序传含双引号的参数会破坏 JS 表达式，改为从文件读
（`cdp-eval.mjs eval-file`）。探针留档 `_refs/scripts-archive/restart-acceptance-2026-10-12/`。

**2026-10-12（续二）· 用户复验提三件 → 全部修完（重启 404 / 片头 / 耗时）**`[实测]`：
用户用过重启后反馈「重启有点小问题，另外加载画面用已有的区别启动的动画」，澄清后是三件 ——
① 加载时间长；② **加载结束后报「找不到页面」，要手动刷新**；③ 重启动画跟随「启动动画」设置。
**② 最值得记：它是 P10 那次 404 事故的复刻。** `run_restart` 第 ⑥ 步等就绪用的是
`while !port_ready()`（**只等 TCP 端口**），而 DSH 的 webserver **激活即监听、路由晚注册** ⇒
第 ⑦ 步导航时路由还没上 ⇒ WebView2 显示**「找不到此 127.0.0.1 页 / HTTP ERROR 404」**。
**首启路径早在 P10（2026-09-26）就把判据改成了应用层**（`backend_http_ready()`：`GET /` 不再是 404），
注释里还留着那次事故的原话 —— **同一个坑，两条路径只改了一条**。真机对照（同机同入口）：
修复前 `page-load` **三次**（`#3`/`#4` 都带 `?token=`、撞 fallback）；修复后**一次**干净
`http://127.0.0.1:3080/`。修复 = ⑥ 换判据 + ⑦ 补挂 `schedule_renavigate_when_ready()` 兜底
（后端仍可能在**导航之后**才注册路由，届时文档停在 404，而 `on_page_load` 命中 3080 会把 `PAGE_UP`
置真 ⇒ 运行期看门狗那条「从未就绪 → 重新导航」因此不再触发）。
**闸门用源码契约测试** `restart_waits_for_application_level_readiness_and_keeps_intro`：
断言 ⑥ 必须是 `while !backend_http_ready()`、不得回潮成 `while !port_ready()`、⑦ 必须挂兜底重导航、
`boot_intro_state` 函数体内不得再出现 `RESTARTING.load`（本批 `cargo test` 173 → **174 例**）。
**为什么用源码断言**：这类「同一口径、两条路径只改了一条」的缺口人工 review 抓不住 —— P10 就是活证据。
**① 耗时**：拆成「停机 + 后端启动」两段，压的是停机段 —— `SOFT_GRACE` 1s → **300ms**
（软杀对控制台进程必然无效，等久了纯属白等）、`ShutdownMachine::new(2)` → **`new(1)`**
（软杀 2 次减到 1 次：第 2 次只是把同一个无效动作再做一遍；**强杀档位仍是 2 次，一个字未动**）。
实测 **9.0s → 7.8s → 7.0s**（停机 5s → 3s；剩下的 ~4s 就绪等待是 DSH 后端启动的硬成本，不是本壳的账）
—— **注意这是提速前口径**：同日晚「续三」把停机段从 2–3s 再压到 **~0.1s**、重启总计 **~3.5s**
（根因是两次 `taskkill` + 三处固定睡眠，与后端启动无关；见本文件线表与 desktop `CHANGELOG.md` 当日条）。
**③ 片头**：删 `boot_intro_state` 的 `RESTARTING` 门控 ⇒ 重启的加载画面与冷启动**同源**、
跟随「设置 → 外观 → 启动」选的那一段；`ui/loading.html` **一行未改**（门控本来就在壳侧）。
CDP 探针在 `loading.html` 上实测到 `★ 片头层在场` + `video.src = intro-brand.mp4`（跟随配置）。
**一句方法论（本批两次都栽在同一处）**：taskkill 判据、就绪判据 —— 两处都是**同一条链的冷启动 /
重启两个分支**，都只在一处改对了。**凡「只在一处改对」的修复，都该顺手问一句「另一条路径呢」**。

**2026-10-14 · 外观 M2.8 + 桌面/开始菜单快捷方式图标跟随 + 启动误报「WebView2 初始化失败」修复**`[实测]`：
用户三件报障：「可以添加也应该有删除选项」「选择后桌面启动图标没变（要，做成跟随）」与两次「WebView2 初始化失败」弹窗。
① **外观 M2.8**：「我的上传」悬停出现删除入口；同批修掉真根因 —— `PANEL_CSS` 模板字符串被注释里的反引号提前闭合、
整套样式注入成 `NaN`（外观页控件规格与图标预览按控件位口径收敛到 32px）；appearance 单测 **155 例**、静态 18/18。
② **快捷方式图标跟随**：新增 `src-tauri/src/shortcut_icon.rs`（手写 COM vtable 改写桌面/开始菜单 `.lnk`，零新依赖；
ICO 内容级幂等闸门），用户选中头像后由 `launcher_icon` 巡检跟随。③ **E32 启动误报**：旧判据是 2.6s **一次性快照**
（`is_visible()` 走 `WindowMessage` 同步问主线程，而启动期主线程被 ICO 生成 + 快捷方式改写占住 3~7 秒 ⇒ 快照读到「还没 show」）；
修复 = 轮询 + 多判据纯函数 `boot_visible_verdict` / `launcher_icon::apply` 延后到主窗可见之后 / `shortcut_icon` 幂等 /
建窗看门狗（`build()` 失败注入实测 200+ 秒不返回）。`cargo test` 200 → **204 例**。台账新增 **D18/D19/D20/E32**（分母 125 → 128）。

**2026-10-17 · DSH 本体升级 0.2.1-rc.2（九件补丁重打/重写）+ 桌宠拖动 R18 + 部署脚本自宿主防护**`[实测]`：
本机内核 **0.2.0-rc.2 → 0.2.1-rc.2**（npm `next` 已指向 rc.2；变更量 1925 commits / 36 条迁移指南）。
① **九件在役补丁全部重打**（desktop 8 + dual-model 1）：8 件锚点零适配；`dsh-client-ui-settings-models` **缩减重写 v4** ——
官方 0.2.1 原生内置推理等级编辑（`ModelReasoningEfforts.tsx`），按「官方吸收后不硬改锚点、避免双写」范式**退役思考强度下拉与
继承值解析器**，保留测试连通性 / 能力徽标 / 无 Key 引导，编辑 14 → 13 条、产物 223,216 B；9 件 `patch.mjs verify` 全 PASS、
`patch-live-audit` **12 目标 / 11 件在册全 patched（0 未生效 / 0 未安装）**。② **预设 `backgroundMode` 退役键迁移**（0.2.1 必删）：
`agent.base.cordis.yml` 删 4 行（`tool-subagent` / `-fork` / `-codex` / `-claude-code`），`verify-presets.cjs` 补两条/行判据。
③ **桌宠拖动 R18**（E33）：悬浮球 `dot_proc` 此前零拖动代码（硬断链：按住拖球不动、松手桌宠在原位弹出）⇒ 补齐悬浮球拖动 +
拖动反馈（姿态随速度/方向变化）+ 松手滑停；桌宠主窗拖动不重工（R16/R17/E30/E31 已修且 10-14 部署版日志证明可用）。
④ **部署防呆**（用户报「莫名闪退两次」）：根因是在 miasaki 会话里跑 `deploy-local.ps1 -Force` —— `Stop-Process` 杀掉
「正跑着目标 exe 的实例」即宿主壳，壳的 `KILL_ON_JOB_CLOSE` Job 连带回收后端与部署脚本自身（19:39 / 19:58 两次，复制永不执行）；
修复 = 自宿主防护（祖先链 ∩ 占用实例 ⇒ 在任何 `Stop-Process` 之前 abort）+ `-ProbeOnly` + `check-deploy-guard.mjs` 源码契约闸门
（verify-all desktop 40 → **41**，全量 182 → **183**）。**回归**：全量 **183 项**（desktop 41；其余不变），`cargo test` **212 例**，
矩阵台账分母 **128 → 129**（E33，勾选 72/129）；`repo/md-links` 3 处暂态断链（未入库的 `2026-10-17-pet-drag-sprint.md`）随本批提交转绿。
**待实机**：E33 拖动判据、0.2.1 升级后九线页面走查（设置页模型区 / 右栏 tab / 辅助对话 / 会话布 / SSH / 运维浮窗 / 外观）。

**2026-10-17（续）· Fleet 调度级生命周期落地（gap 文档 §4② P1）**`[实测]`：
`manifest.limits` 的 `timeout_ms` / `max_concurrent_tasks` / `max_tokens_per_task` 此前是纸面字段
（8 个 agent 档案里齐全、零消费点）。本批把三个字段变成 `dispatch-task.ps1` 的执行点：
① 硬超时（`-TimeoutMs` 优先级 manifest > brief「超时：M 分钟」）—— 执行改用
`ProcessStartInfo.ArgumentList`（PS7 逐参数传递，prompt 引号不二次切分），超时
`Kill(entireProcessTree)`，**只在超时重试一次**（普通失败不重试）；② 并发上限
（`running`/`draining` + 心跳新鲜 3×`heartbeat_ms` ⇒ exit 2，心跳过龄僵尸交给 G1）；
③ 任务级 token 预算（brief 预算 > manifest 上限；派单前累计历史 usage 达上限 exit 4，
运行后超限仅告警）。**踩坑入注释**：PS7 `ConvertFrom-Json` 把 ISO 时间转成 Kind=Local
且数值不变 ⇒ `ToUniversalTime()` 再减本地偏移，新鲜心跳误判 stale；改为原始 JSON 文本 +
`DateTimeOffset.Parse`。**判据**：`dispatch-gate` 26 → **35 例**（超时 kill / 超时重试成功 /
普通失败不重试 / 并发拒绝 / 僵尸不由并发拒 / 任务预算熔断 / brief 解析 / manifest 优先级），
fleet 全线 **197 例**全绿、`verify-all fleet` 21/21。**未做**：进程托管器、自动重启、面板告警。

**2026-10-17（续二）· 桌宠主窗拖动改直跟手（R19，用户报「拖拽还是有点粘滞感」）**`[实测]`：
根因不是 bug 而是 M4 设计——主窗拖动走临界阻尼弹簧尾随（k=220，ω≈14.8），对匀速斜坡输入的
稳态滞后 `2ζ/ω·v ≈ 0.135 s × 光标速度`（慢拖 40px / 中速 108px / 快甩 270px），R18 的松手滑停
再「补滑」这段滞后。改法：`window.rs::flush_drag_target` 加拖动期直跟手分支（排在弹簧到位早退之前）——
拖动中 `MoveWindow(target)` 1:1 跟手，弹簧状态同步为「已在目标、速度 0」，松手首拍收尾即停（不再补滑）；
弹簧实现完整保留给滑停/异常收敛路径。拖动反馈速度输入改为光标速度一阶平滑。
**判据**：源码契约 `drag_follows_cursor_directly_without_spring_lag`（+1 例），`cargo test` **212 → 213 例**全绿。
**待实机**：构建 + 部署（外部终端）+ E33 判据⑦–⑨ 手感走查。

**2026-10-17（续三）· cot 残留清理 + 上游社区插件适配补丁迁入并首次入闸门**`[实测]`：
用户报 miasaki 启动 `Failed to load plugins / @deepseek-ai/dsh-experimental-client-ui-cot-translation`
（`web boot: 1 entry did not activate`），随后「实在不行我们可以脱离上游自己适配」。两件事：
① **cot 残留**（profile 侧，不属于本仓代码）：报错来自 miasaki 桌面端 21:47 的启动 ——
`~/.dsh/profiles/miasaki` 的 `bundles` 仍声明 `@deepseek-ai/dsh-experimental-cot-translation-bundle`
（官方桌面端 profile 在 18:18 的 cotclean 已清干净，miasaki 是漏网）；已备份并移除，
`dsh --profile miasaki --dump-config` 复核组合树无 cot / translation 条目。
② **`@yeesy369/dsh-browser-playwright` 双半适配补丁迁入 `dsh-miasaki-desktop/patches/`**（用户拍板
「固化到 desktop/patches」）：该补丁 2026-09-23 落地时放在 `dsh-miasaki-shared-docs/dsh-platform/patches/`，
只有 `patch-live-audit.mjs` 的 live 审计、**没有离线闸门**（离线 verify 恒绿而 live unknown 的盲区）。
本批整体迁移（`patch.mjs` 40 KB + `baseline/` 四文件，**字节与 SHA 常量未变**），并在
`verify-all desktop` 新增 `patch verify (上游 browser-playwright 适配)` ⇒ **desktop 41 → 42、全量 183 → 184**；
`patch-live-audit.mjs` 退役 shared-docs 专用根（由 desktop 根自动发现）、`style-baseline.json` 两条 noEof
与 `silent-guard-baseline.json` 四条 key 路径同步、旧目录保留迁移说明 README 作历史入口。
**回归**：全量 **184 项**（desktop **42/42** / repo **7/7**），`cargo test` **213 例**，
`patch-live-audit` 12 目标 / 11 件在册补丁全 patched。顺带排除两处「旧日志误判」：
`server.log` 里的 `settings.register is not a function` 与 `openviking 0.5.8 不兼容` 都是 9 月记录 ——
当前 browser-playwright 已打双轨补丁、openviking 实际为 0.5.26（兼容 0.2.1-rc.2）；临时启动 miasaki
后端 22 秒复核实测**零「entries did not activate」警告**。**待用户**：重启 miasaki 确认 cot 报错消失。

**2026-10-18 · 本批 CI 首跑抓红并修复（闸门依赖了本机环境）**`[实测]`：push 后 CI run
`39050012898` 唯一红 = `[desktop] patch verify (上游 browser-playwright 适配)` exit 1 ——
该补丁 `verify` 的 host 双世界行为自证要 import 本机 profile 里的真实
`@deepseek-ai/schemastery` / `@yeesy369/dsh-browser`（stub 就没有自证价值），干净 checkout
没有 `~/.dsh/profiles` ⇒ `smokeHost` 抛「需要可探测的 profile 安装目录」。**与 2026-10-05
`intro-clips` 事故同族：闸门依赖了未入库事实（本机 profile），本机假绿、CI 恒红。**
修法：无 profile 时**显式跳过** host 自证组（`⏭` + 原因，不静默、不失败——与
`repo/message-sources` 的「本机体检在 CI 跳过」同口径），离线断言（两半 SHA 重建 + ESM 语法 +
client 侧 19 例）照常全跑。**双向自证**：本机 32 项全绿无 `⏭`；`USERPROFILE` 指空目录模拟
CI ⇒ `⏭ [host] 双世界行为自证` + `VERIFY PASS` exit 0。补丁 README / `verify-all.mjs` 注释 /
desktop CHANGELOG 同步记录。**

**2026-10-17（续四）· 桌宠专项 R20：全屏自动隐藏 + 程序化音效**`[实测]`：
用户对四个参考仓库（Coopanion / GarfieldZhung / fornarwhal / TreapGoGo，浅克隆留档 `_refs/`）问
「这几个仓库还有其他好的可借鉴的点吗」→ 对标后拍板「按你建议，先把计划定下来」。
**① R20-a 全屏自动隐藏**（桌宠线此前完全没有）：判据照搬 Coopanion `electron-main.cjs:184-219`
已验证的五条（前台有效非自己 / **无标题栏**——`GWL_STYLE & WS_CAPTION == 0`，最大化的浏览器不算全屏、
这是防误判核心 / 类名非 Progman·WorkerW / 同显示器 / 四边覆盖 rcMonitor），抽成纯函数
`model::foreground_is_fullscreen_cover`（6 例，含**逐条件 load-bearing 反例**——每条判据打穿都必须观察到
false，参考实现本身没有这层保护）。窗口层：`IDT_FULLSCREEN` 250ms 轮询 + `fs_hidden` **瞬态**
（不落盘、不碰 `shared.hide`，否则退出全屏会停在用户没要的隐藏态）+ 日志
`fullscreen: auto-hidden` / `restored` 成对 + `update_click_through` 隐藏期早退。**实施期抓到真问题**：
规则隐藏期 `shown` 影子状态仍为 true，compose 显隐分支的 `want_hide == shown` 判据会把用户的「显示」
**吞掉**（面板点了没反应）⇒ 分支条件补 `fs_hidden && !want_hide`；用户手动显示后规则下一拍重新生效
（与参考实现同口径，逃逸出口 = 设置开关，**关闭路径是硬契约**）。
**② R20-b 程序化音效**（桌宠此前完全没声音）：`scripts/gen-sfx.mjs` 构建期合成 8 个 WAV
（振荡器+噪声+包络+颤音+双二阶滤波，种子 PRNG 保证确定性，共 ~53KB）——零音频资产、调音只改参数表；
`--check` 内存重建**逐字节比对**（生成器即台账，与 intro-clips 的「上游快照需 SHA 台账」是两种形态，
两头注释互注防混淆）。播放 `pet_native/sfx.rs` + winmm `PlaySoundW(SND_MEMORY|SND_ASYNC)`，
缓冲区是 `assets::find()` 的 `&'static [u8]` ⇒ 异步播放无悬挂指针；连打后响替换前响不叠音。
8 个触发点：jump（单击跳）/ land（落地定格）/ wave（双击挥）/ grab×2（主窗+悬浮球拎起）/
drop×2（两处收尾）/ alert（审批·告警出现）/ done（完成庆祝）/ tick（审批按钮点击——设计稿的「备用」位，
实施时落到 `decide_approval`）。设置：`fs_hide` / `sound` 两字段（默认 true，`psfs` / `psnd` hash +
面板两行 switch），**两个关闭路径都是硬契约**（关不掉比没有更糟）。
**③ R20-c 背景对比 halo**（2026-10-18 已实施，判据矩阵 E35）：`backdrop.rs` 2s 一拍
`StretchBlt` 降采样 + Rec.601 色距 + 回差防抖（36/56）+ 采样带出屏闸门（GDI 对象全路径成对释放）；
`gen-halo.mjs` 构建期生成两枚 256² 柔环（深身浅环 / 浅身深环）画在角色背后，零滤镜零表面
（规避参考实现「CSS filter 整窗模糊占 60–90% GPU」的教训）。`verify-all desktop` 新增 halo 闸门
（43 → 44 项）。设计见 `design/2026-10-17-pet-fullscreen-sfx-sprint.md` §4。
**判据**：`cargo test` **213 → 222 例全绿**（fullscreen 6 + settings 1 + sfx 2，其余为在役文件内增量）；
`verify-all desktop` 新增 `sfx` 闸门（`gen-sfx.mjs --check`）⇒ **42 → 43/43**、全量 **184 → 185**；
三类判据缺陷反向验证精确转红（去 `WS_CAPTION` / 去桌面类名 / 覆盖「与」改「或」——后者三条同时红）。
**文档**：设计 `2026-10-17-pet-fullscreen-sfx-sprint.md`、desktop CHANGELOG（续三）、根 README 桌宠段、
矩阵 **E34**（分母 129 → 130）、`pet-reference-benchmark.md` §10（参考证据与「明确不采纳」清单）。
**待用户**：MSVC 构建 + 签名 + **外部终端** `deploy-local.ps1 -Force` + 重启后按 E34 十二条判据实机走查。

**2026-10-18 桌宠线五批（R20-c / R21 / P0 / P1 / P2）+ 标题栏拖动修复（R22）**：
① **R20-c 背景对比 halo**：`backdrop.rs`（2s 一拍 StretchBlt 降采样 + Rec.601 色距 + 回差防抖 + 出屏闸门，GDI 对象全路径成对释放）+ `gen-halo.mjs` 构建期生成两枚 256² 柔环（深身浅环 / 浅身深环）+ `verify-all desktop` 新增 halo 闸门（43 → 44 项）。
② **R21 whale 待机变体切图**：`cut-frames.mjs` whale 行表 r0–r6 → r0–r10（新切 28 帧，行名 `idle2`–`idle5`，逐行视觉核验为站姿待机变体）；退役死素材 `states/work.png`（567KB，代码路径核查确认 whale 走图集分支）。
③ **P0 互动分级 + Emote + 抛掷 + 心情**（零素材）：`petting_tick` 悬停 400ms 摸头 / 60s 内 5 次咬手（窗口跟光标 1.2s + 60s 冷却）；`emote_xform` 七种编舞（旋转恒 ≤ 布局余量 3.2°，逐 DPI 单测钉死）；`fly_step` 抛掷物理（重力 2600 / 反弹 0.55 / 2.5s 兜底）；`mood_apply/mood_band` 驱动 ambient 加权；音效 +5（`SFX_NAMES` 8 → 13）。
④ **P1 待机变体入池 + 程序化表情标记**：`ambient_pool(mode)` 主题分流（whale `[wave, wait, idle2–idle5]`）+ 变长加权选择器（行名 × 心情档）；`marks.rs` 九种隐式曲线符号（心/星/泪/怒/Zzz/犯困/感叹/腮红/问号），事件→标记映射为纯函数。
⑤ **P2 配色重着色 + 表情帧 8/8**：`image::recolor_*` 加载期 hue 旋转 + 饱和度插值（**只动 whale**，运行期零开销），面板新增「配色」六档（`psclr` 全链）；8 张 AI 生成表情帧（bailian-gen + 差异合成保原透明底）入链，whale 模式表情帧 / 其余主题几何符号两条渲染路径。
⑥ **R20-a 续三全屏闪烁修复**：`show_branch_should_run` 改**边沿触发**（实机 2991 条 auto-hidden / 0 条 restored 的闪烁环；四例单测防线）。
⑦ **R22 标题栏拖动修复**（用户报障「跨窗口激活后单击上端粘滞」）：`wireDragZone` 改阈值起手（4px），单击不进系统移动循环（tao 异步 `WM_NCLBUTTONDOWN` 与真实 UP 的竞态）；契约测试 `★ R22` 行为化执行 21 例。
**回归**：`cargo test` 213 → **289 例**（五批新增 76）；`verify-all desktop` 41 → **44/44**（+sfx +halo 闸门）；全量 **186 项**；台账 E35（R20-c）/ E36（P0）/ E37（P1）/ E38（P2）/ **E39（R22，验收审查时补立）**，分母 129 → **135**。
**验收审查（同日，Lead + 三路并行）**：实跑复核 desktop 44/44、cargo 289 例、appearance 18/18（165 例）、素材双向一致；**抓出并修掉 6 处真缺陷**（`push_pet_state` 漏推 `color` ⇒ 打开面板/重启配色被重置；摸头命中误用穿透策略判据 ⇒ `through=always` 档自摸；摸头 hold 在早退路径未清零 ⇒ 松手补出 Stroke；Zzz 3s 节拍被 30s 门包住；`GetDIBits` 在位图选中态调用违反 MSDN ⇒ halo 可能静默永不出现；点击叫醒被续觉钩子立刻复活）+ 4 处次要不一致（标记预乘合成 / 单帧漏记角色框 / halo 绘制缺 docked 闸 / 六态压制未压编舞），并订正文档失真（台账 72/135、desktop 289 例、矩阵 185→186 / desktop 43→44、appearance 165、R21 重号 → R22、矩阵 2 个垂直制表符）；`repo/md-links` 6 处暂态断链 = 3 份新设计文档未入库（随本批提交转绿）。

**2026-10-19 桌宠 R20-c 重做（椭圆环 → 程序化轮廓柔光）+ 开屏动画排查**：
**触发**：用户报「开屏动画不见了，桌宠有时候会有一个白圈圈着」——一件配置状态、一件首版绘制形态的实机缺陷。
① **开屏动画**：根因是 appearance 配置 `enabled=false`（外观总开关 = `boot_intro::decide` 的第一道门，写于 10-18 19:01，其余外观字段仍是用户自定义值）⇒ 片头一律不播；恢复配置即好，**非代码缺陷**。排查指引（先读 `enabled` 与 `boot.intro`，两处异常都静默不播）写入 desktop README「启动片头」表与 CHANGELOG。
② **R20-c 重做**：首版预渲染径向环拉伸到角色包围盒 = 与轮廓无关的椭圆环；whale 帧实心像素平均色 **(100,123,165)**、亮度 **120 < 128** ⇒ 判据选浅环（235,235,245 / 峰值 alpha 96）⇒ 深色桌面上就是一圈白（用户报障的精确复现）。重做为**从本帧角色 alpha 轮廓生成的程序化柔光**：两趟可分离盒式模糊（`HALO_BLUR_PX=11` 逻辑 px × dpr）→ `ext = mask×(1-alpha)` 只在角色外显形 → 预乘 over 合成到角色下层；颜色取身体色的反差不刺眼变体（深身提亮 78% / 浅身压暗 25%）；零素材、零新 GDI 对象、零滤镜。**素材链退役**：`gen-halo.mjs` / `ui/pets/halo/` / build·assets·image 三处登记 / `window::blit_scaled` 全删，`verify-all desktop` 的 halo 产物闸门移除（**44 → 43**）。**新增开关**：`PetSettings.halo`（默认 true）+ hash `pshl` + 面板「外观与行为 → 背景反差光」（审美类功能必须可关——首版「自动美化不必可关」的判断被实机推翻）。
**回归**：`cargo test` 289 → **294 例**（backdrop 6 → 10：模糊峰值摊开/均值守恒、合成不染不透明角色、空蒙版不画、亮度随 mask 单调；settings/panel/hash-sync 各 +1）；`verify-all desktop` **43/43**；视觉实现前先用 Python 在真帧上做参数原型核对。
**待用户**：MSVC 构建 + 签名 + **外部终端**部署 + 重启后按矩阵 **E35**（重做判据）与 **E40**（片头恢复 + 柔光开关）实机走查。
**文档**：desktop CHANGELOG（2026-10-19 条）、设计 `2026-10-17-pet-fullscreen-sfx-sprint.md` §9-1、desktop README、矩阵 E35 改写 + E40 新立（分母 135 → 136）。

**2026-10-19 桌宠 C 批（时段感知 ambient 编排，零素材）**：
用户「桌宠鲸鱼娘是不是可以有多个形象，把参考仓库纳进来？」讨论后拍板「**先 C（零素材）解决眼前单调，A（多形象架构）作主干道**」。参考仓库实物核查（`PC2005-cloud/dsh-pet`：默认宠物正是这只鲸鱼娘、106 段 webm + 27 张梗图、**代码 MIT / 素材禁止商用 + 二创须署名**）⇒ 维持「不引入其素材」原决策，多形象走自建素材链（源头 `TreapGoGo/deepseek-whale-girl` MIT）。**C 批三项**：① `TimeBand`（Day/Evening/Night，边界对齐睡眠段 23–07、18 点起渐静，越界小时按正午 —— 误判深夜比误判正午代价大）；② `row_weight` 时段修正（深夜 `wave` 压 1、安静行 `wait`/`idle2`/`idle5` 抬 2，任何行任何时段**权重永不为 0**）；③ `ambient_wants_emote` 深夜不跳舞（High → Look）。**明确不做**：表情帧不入 ambient 池（单帧行入池 = 1.2–2.2s 完全定格 = L1 一直在消除的死图；表情帧继续走 marks 的 1.4s 事件通道）。**回归**：`cargo test` 294 → **298 例**（**新增 4 例**：时段边界 / 行权重两例 / 深夜不跳舞；3 个既有测随签名迁移不增例；`time_band` 越界分支首版漏写被边界测试当场打红）。**待实机（矩阵 E41，分母 136 → 137）**：傍晚渐静 / 深夜不跳舞 / kurumi 不回退 / 六态不变。
**2026-10-19 桌宠 A 批（多形象架构 + `pshl` 重复键真 bug）**：
A-M1 **只搭架构**，形象清单初始仅「默认」（首个新形象素材另走生成 runbook，设计文档 §7）。**架构七项**：`frames.json` 平铺前缀键（`whale` = default 现状不动、`whale.<name>` 自包含）/ `load_frames_for(color, appearance)` 加载期烘焙（compose / `can_wander` / 回退链**零改动**，切形象 = 整份重载一次）/ 只对 whale 生效 + 缺失回落 default 且**留痕不静默** / `PetSettings.appearance` + `APPEARANCES` 字面量白名单 + hash `psapr` + `push_pet_state` 回推 / 面板「形象」行**条件渲染**（可选 ≤1 不放行，`APPEARANCE_CHOICES` 与 Rust 白名单逐字镜像）/ `build.rs` 主题目录**动态发现**（新形象素材零代码入链）+ `cut-frames.mjs` 按 `ATLAS_SPECS` 自动切 / ambient 可用性过滤（缺行永不上场，池空回落未过滤池）。**顺带修掉真 bug**（非本批引入）：R20-c 的 `pshl` 只进 `02-core.js` 的 psSegs、**漏加 keep 列表** ⇒ 旧 hash 值被 keepPart 原样保留、与新值拼出**重复键**、Rust 后值覆盖 ⇒ **柔光开关间歇性不生效**（E35⑦ 正会踩上）；keep 补 `pshl` + `hash-sync` 回归测钉住**所有** `ps*` 管辖键。**回归**：`cargo test` 298 → **306 例**（305 passed + 1 ignored；A 新增 8）；`hash-sync` **17/17**、`panel-settings` **32/32**；`verify-all desktop` **43/43**；全量 **185 项**（R20-c 重做退役 halo 产物闸门，186 → 185）。**待实机（矩阵 E42，分母 137 → 138）**：三主题行为与升级前一致 / 面板不出现「形象」行 / `pet-settings.json` 含 `appearance:"default"` / `pshl` 连切即时生效 / 首个新形象另立验收。
**文档（2026-10-19 收尾）**：desktop README 补 C/A 批功能条目与 `cargo test` 306 例；矩阵 E41 / E42 新立；根 README 静态回归 **189 项**、台账 **72 / 138**。

**2026-10-19 fleet 面板 DSH 入口插件（P0「看得见」）**：
用户「主要是没面板，我看不到情况」。现状核对：面板早已存在（`fleet-monitor` 127.0.0.1:39801，P1 判定层 + 三道围栏均验收），缺的是**常驻 + 入口**。P0 新增 `dsh-miasaki-fleet/plugins/dsh-fleet-panel`（DSH web 插件）：**会话视图 tab「Fleet」**（`conversation.view`，order 16，排在「用量」之后；每会话独立视图实例）→ **原生渲染**（统计 6 卡 / 判定层 4 卡 / Agent 卡片，官方 `--dsw` 令牌，内容区可滚动；2026-10-20 第二轮由 iframe 改来，同时移除桌面壳里无效的 `window.open` 按钮）。**2026-10-20 按用户反馈调整形态**：第一版是「侧栏脚部按钮（`sidebar.footer.action`）+ 全局浮窗（`shell.overlay`）」，实测挤占侧栏「用量统计」，已删除对应槽位、改为会话级 tab（client 测试有防回退断言）。host 半以**应用层判据**探活 `127.0.0.1:39801/api/fleet`、不在跑则隐藏窗口拉起 `fleet-monitor/server.js`（**只回收自己拉起的实例**），并注册 `/dsh-fleet/panel`（改写 panel.html 的 API_BASE 锚点，**锚点缺失显式 500**）+ `prefix /dsh-fleet/api`（代理到 monitor）+ `/dsh-fleet/health`（探活/重试），三条路由均过同构三道信任围栏（跨站 403）。**不重写判定**（数据仍由 monitor 口径单点给出）。**回归**：新增 host 10 + client 7 = **17 例**；`verify-all fleet` **21 → 25 项**、fleet 用例 **197 → 214 例**、全量 **185 → 189 项**；集成探针实跑：真实拉起 monitor（health `ok:true, reused:false`）、面板改写命中、代理 `/api/fleet` 200、跨站 403、非法路径 404、停止后 39801 无监听。**安装**：miasaki profile `link:` + `pnpm install`（junction 已建）+ 重启宿主生效。**待实机（矩阵 §3.13 P0 行）**：会话 tab 出现且位于「用量」后 / 每会话可独立打开 / **内容区可滚动** / **主题跟随三主题** / **判定层四块有数据（不再 SyntaxError「不可用」）** / 自动拉起 / 退出无残留 / 侧栏无按钮 / **无「在浏览器打开」按钮** / 跨站 403。**P2 未做**：四条告警；完整报表仍在 monitor 页（浏览器开 39801）；**per-session fleet 数据隔离**另立设计（当前 fleet 仍是全局单例）。

**2026-11-01 · DSH 本体升级 0.2.1-rc.5（九件补丁重打：6 零适配 + 3 重建基线）+ 第三方插件适配**`[实测]`：
本机内核 **0.2.1-rc.3 → 0.2.1-rc.5**（npm `latest` / `next` 双轨均指向 rc.5；rc.4 10-28 发布、rc.5 10-30 发布）。
规划与两路调研见 `_refs/internal-plans/dsh-0.2.1-rc5-upgrade-plan-2026-11-01.md`（规划类不入库）。
① **变更规模为历次最小**：rc.3→rc.5 仅 **13 commits**；**305 个 `@deepseek-ai` 包中仅 17 个有字节差异，真实代码变更仅 4 个包**
（`dsh-client-ui-chat` reasoning 渲染重构 +1,339 B / `dsh-client-ui-conversation` View tab tooltip +655 B /
`dsh-mcp-client` MCP resources 能力门 +148 B / `dsh-llm-deepseek-account` `console.info→console.error` +1 B），
其余 288 包逐字节相同（含 `dsh-app-boot` profile 解析、`dsh-session-format` 会话 V4、`dsh-host-webserver`、`dsh-llm`、`dsh-tools`）。
② **契约面唯一变化**：`conversation.chat.reasoning.body` 槽 owner props 由 `{text,running}` → **`{rawText,text,running}`**
（`text` 改为显示就绪文本、新增 `rawText` 原始输出；新增 `reasoningText()` 剥离 `<signature>…</signature>`；
纯签名的思考块整行不渲染）；槽位总数不变（103）、会话格式仍 V4 ⇒ **九线业务代码 0 行改动**
（全仓该槽仅 6 处命中、全在 desktop 补丁 baseline 的官方副本；themes 思考块零锚点）。官方升级指南：
`docs/upgrade-guide/v0.2.1-rc.4/reasoning-body-props/`。
③ **九件在役官方补丁全部重打**：锚点 **9/9 全部唯一命中、需改写锚点 0 件**；**6 件零适配**（attachment / brand-official /
settings-models / trajectory / workspace / api-session-controller —— rc.5 目标文件与 baseline 逐字节相同，重打产物 SHA 与记录一致）；
**3 件 `rebuild-baseline`**（chat `23EB6FB0…` 597,388 B / conversation `50FADA81…` 783,133 B / sidebar `418BAE06…` 36,971 B ——
目标包被官方改动、锚点仍命中，重建 baseline + 回填三常量 + `verify` 自证 + `apply`）；`patch-live-audit` **12/12 patched**；
`dsh-cordis-host-runner` 保持退役。**踩坑（判据教训）**：sidebar 的 rc.5 变更**字节数相同**（36,877 B，只换内嵌版本串
`0.2.1-rc.3-be72761`→`0.2.1-rc.5-d4db512`）—— 只比 size 会误判零适配，**判据必须是 SHA-256**。
④ **第三方插件适配**：`@deepseek-ai/dsh-subagent-claude-code` miasaki 侧 `0.2.1-rc.3 → 0.2.1-rc.5`（peer 为精确版本；
注意 npm `latest` tag 仍是 `0.0.1-rc.1`，必须写精确版本）；`@yeesy369/dsh-tool-browser@0.7.0` peer 上界 `<0.2.0` ⇒
miasaki / web 两 profile **exact-version exemption 重授到 rc.5**；browser-playwright / openviking 无需动。
⑤ **验证**：全量 `verify-all` **200 项 / 十类全 PASS**（分母口径不变）；web 端（`dsh --profile web --no-open`）页面 HTTP 200、
boot payload `release=0.2.1-rc.5`、**81 个 client entry**、七条 miasaki 线 + browser-playwright 全在、**零 skip**；
**miasaki 桌面端**（系统目录 `C:\ProgramData\MiasakiApp\Miasaki.exe`）启动成功 —— 窗口标题 `Miasaki · DSH`、
后端 `node … bin.js --profile miasaki --no-open`、3080 监听、页面 HTTP 200、boot payload `release=0.2.1-rc.5`、
**86 个 client entry**（九线 + 桌宠 + session-log-move + browser-playwright 全 LOADED）、`server.log` 零 incompatible/denied、
`pet.log` 桌宠 Idle + 页面加载正常。升级后首检：9 个补丁目标文件 SHA 全等于 rc.5 原版、**无陈旧 `.dsh-bak` 残留**。
⑥ **附带订正（上轮口径）**：rc.3 审计曾把 ssh 列为「View 折叠受影响者」—— ssh 自 2026-09-15 D3 起已删除 `conversation.view`
注册、入口走会话头 `header.actions` 胶囊，**不受 View 折叠/tooltip 影响**；其 host 侧 `dsh-mcp-client` 的 rc.5 变化实为
**MCP resources 能力门**（服务端未声明 `resources` 能力时直接返空页，非破坏、方向更宽容），非「ACP 专属」。
**待用户（矩阵 E57）**：升级后实机走查（思考块 A1–A3 / View tab B1–B3 / 第三方 C1–C3 / 壳 D1–D2 见升级方案 §8.3）。
**文档**：desktop CHANGELOG、根 README 兼容性表、矩阵内核基线与 E57（分母 153 → 154）。

**2026-10-25 · DSH 本体升级 0.2.1-rc.3（九件补丁重打 + 三件重建基线）+ 第三方插件适配**`[实测]`：
本机内核 **0.2.1-rc.2 → 0.2.1-rc.3**（npm `next` 轨；tag `dsh-v0.2.1-rc.3` = `1f81c047`，npm 10-23 发布）。
规划与四路调研见 `_refs/internal-plans/dsh-0.2.1-rc3-upgrade-plan-2026-10-25.md`（规划类不入库）。
① **九件在役官方补丁全部重打**：**6 件零适配**（attachment / brand-official / chat / trajectory / settings-models / api-session-controller ——
rc.3 目标文件与 rc.2 **逐字节相同**，`verify` PASS + `apply` patched）；**3 件重建基线**（conversation `EA4AC5C3…` 782,478 B /
sidebar `ADAA1D24…` 36,971 B / workspace `8AF41ABE…` 234,535 B —— 目标包被官方实质重写、锚点仍唯一命中，
`rebuild-baseline.mjs` 重建 `baseline/client.original.js` + 回填三常量 + `verify` 自证 + `apply`）；
`patch-live-audit` **12 目标 / 11 件在册全 patched（0 未生效 / 0 未安装）**；`dsh-cordis-host-runner` 保持退役、不适配。
② **契约面零破坏**：槽位 100 → 103（仅新增 3 个 list/root，0 删 0 改名）、15 个 host 关键包源文件逐字节未变、会话格式仍 **V4**；
九线业务代码 **0 行改动**（逐线契约清单见 `_refs/internal-plans/upgrade-rc3-plugin-audit-2026-10-25.md`）。
③ **第三方插件适配**：`@deepseek-ai/dsh-subagent-claude-code` miasaki 侧 `0.2.1-rc.2 → 0.2.1-rc.3`（peer 为精确版本，不升则 bundle 被跳过）；
`@yeesy369/dsh-tool-browser@0.7.0` peer 上界 `<0.2.0` ⇒ miasaki / web 两 profile **exact-version exemption 重授到 rc.3**
（重启后日志零 `skipping`）；openviking（暂停中）/ browser-playwright 无需动。
④ **验证**：全量 `verify-all` **200 项 / 十类全 PASS**（sidebar 13 / canvas 15 / fleet 32 / desktop 45 / ssh 31 /
dual-model 16 / appearance 18 / usage 7 / free-model 16 / repo 7）；web 端（`dsh web --no-open`）页面 HTTP 200、
九线插件特征齐全、零 skip；**miasaki 桌面端**（系统目录 `C:\ProgramData\MiasakiApp\Miasaki.exe`）启动成功 ——
窗口标题 `Miasaki · DSH`、后端 `node … bin.js --profile miasaki --no-open`（rc.3）、3080 监听、页面 HTTP 200、
12 个插件特征命中、server.log 零 skip、pet.log 桌宠 Idle/页面加载正常。
**注意**：`src-tauri/target/release/miasaki.exe` 与 `dist\Miasaki.exe` 在用户目录运行会被系统降权 ⇒ WebView2 初始化失败
（「Miasaki · 启动失败」），实机入口必须是 `C:\ProgramData\MiasakiApp`（既有纪律）。
**待用户（矩阵 E56）**：升级后九线页面实机走查（设置页 / 右栏 / 会话布 / SSH / 用量 / 外观 / 桌宠交互）。
**文档**：desktop CHANGELOG、根 README 兼容性表、矩阵内核基线与 E56（分母 152 → 153）。

历史基线：2026-09-23（全量 96 项、desktop 20/20、`cargo test` 28 例——09-24 的 S4a 视觉闸门、桌宠资产闸门与 `dot.rs` 尚未入账）；2026-09-10（DSH 0.1.5-rc.1 / Node v24.15.0）sidebar 8/8、canvas 11/11、fleet 14/14、desktop 4/4、ssh 9/9、dual-model 10/10；2026-09-11 新增外观线 `appearance` 9/9（首次实机启动即暴露 `module is not defined` 整包加载失败，已修并补 client 半装载契约测试）。
需要真机或运行中 host 的实机项（插件加载 / 桌面壳冒烟 / 跨线联动）
不在脚本内，清单见 [统一回归矩阵](../dsh-miasaki-shared-docs/cross/smoke-test-matrix.md)。

## 快速开始

### 桌面端

```bash
cd dsh-miasaki-desktop
npm install          # 安装 @tauri-apps/cli
npm run gen-init     # 内联主题 → src-tauri/injected/theme-init.js（含令牌完备性校验）
npm run tauri dev    # 开发运行
npm run tauri build  # 产出 Windows 安装包/EXE（src-tauri/target/release/）
```

### Fleet

```bash
cd dsh-miasaki-fleet
node workers/validate-bus.mjs            # 文件总线全量校验（零依赖）
node workers/validate-bus.mjs --strict   # 额外要求 fleet-pulse.json 存在
node workers/pulse/publish-pulse.mjs     # 发布 fleet-pulse.json v2（A×B 联动契约）
```

### Canvas

```bash
cd dsh-miasaki-canvas
pnpm install
pnpm run build   # node --check 三个入口文件
pnpm test        # 89 项回归测试（8 个测试文件）
# 开发模式：DSH profile 以 link 方式指向本目录，重启 dsh web + 刷新页面生效
```

### Sidebar

```bash
cd dsh-miasaki-sidebar
pnpm install
pnpm run build   # node --check 两个入口文件（index.js / client.js）
pnpm test        # 104 例（11 个测试文件，2026-09-30 实测；辅助对话登记表 31 例含不占列表 / 继承段 / 折叠契约，明细见 dsh-miasaki-sidebar/README.md）
# 开发模式：DSH profile 以 link 方式指向本目录，重启 dsh web + 刷新页面生效（client bundle 重启 host 生效）
```

## 文档

- 各线设计决策与变更记录：`dsh-miasaki-desktop/design/`、`dsh-miasaki-canvas/design/`、`dsh-miasaki-sidebar/design/`、`dsh-miasaki-appearance/design/`、`dsh-miasaki-usage/design/`、`dsh-miasaki-fleet/docs/`
- 跨线契约：`dsh-miasaki-shared-docs/cross/`；DSH 平台调研：`dsh-miasaki-shared-docs/dsh-platform/`
- 工作区纪律（缓存卫生 / 目录职责 / 提交纪律 / 会话收尾清单）由维护者以**本地 `AGENTS.md`** 维护，
  **不入库、不随 clone 分发**（已在 `.gitignore` 挡回）；仓库内可见的纪律以本文档与各线 README / `design/` 为准。

归档与外部产物（`_refs/`、`vendor/`、`dist/`、`.vs/` 等）已 gitignore，不入库。
