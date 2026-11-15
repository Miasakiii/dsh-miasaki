# DSH 设置页「模型能力增强」运行时补丁

> ## ⛔ 2026-11-15 起本补丁**已退役**（DSH 0.2.2-rc.3 升级）
>
> 官方在 0.2.2 重写了模型设置页，本补丁依赖的状态模型不再存在：
> `editing` 从 `Map<index>` 改为**单目标**（`useState(void 0)` + `setEditing(open ? void 0 : target)`）、
> `reindexOnRemove` 被删除、locale 字典从 2 种扩到 **8+ 种**、`textOf` 被 bundle 器改名 `textOf$1`。
> 「逐模型测试连通性」的整套 index 口径状态失效；重新实现（含新版 UI 集成与 8 语言词条）属独立任务。
> 按「宁可退役、不半改」原则先退役 —— 半改曾导致设置页整页白屏（见下方 v2.1 事故记录）。
>
> - `patch.mjs` 导出 `RETIRED = true` / `RETIRED_REASON`，`patch-live-audit` **自动跳过**本件；
> - `verify-all` 的「模型设置补丁可重建」自证项已下线（desktop 项数 45 → 44）；
> - 真机冒烟脚本 `smoke-model-page.mjs` 保留（语法闸门仍在跑），重设计时复用；
> - 设置页现在显示**官方原样**；`baseline/client.original.js` 已更新为 0.2.2-rc.3 官方产物，
>   作为未来重设计的起点。
>
> 退役决定与证据：desktop `design/CHANGELOG.md`「2026-11-15」、`_refs/audit-0.2.2/patch-audit.md`。
>
> 下方为退役前的完整历史记录（保留备查）。
---
>
> 给 DSH 官方设置页（`@deepseek-ai/dsh-client-ui-settings-models`）增量加入
> **模型级「思考强度」下拉**与**逐模型「测试连通性」按钮**。
> 2026-09-07 首次落地，2026-09-08 补丁规则与基线文件入版本控制（此前只存在于 `vendor/`，不入库）。
>
> **2026-09-19（v2）：「测试连通性」改为真正的可用性探测。** v1 的实现复用官方目录探测
> （`GET {baseURL}/v1/models`），问的是「网关能不能列出模型目录」——Step Plan 这类只兼容
> `POST /v1/messages` 的订阅网关会回 401，于是**能正常对话的模型被报成错误**。v2 让按钮优先
> 调用 host 插件 [`plugins/dsh-model-probe/`](../../plugins/dsh-model-probe/) 的同源路由：
> 先发零消耗握手（必然被参数校验拒绝的请求）判定鉴权，仅在鉴权通过后发 1-token 生成请求，
> 结果按六分类渲染；插件缺席时自动降级回 v1 的目录探测。设计见
> [`../../design/model-probe-v2.md`](../../design/model-probe-v2.md)。
>
> **2026-09-19（v2.1）：修掉一次「能通过 verify、却让整页插件全灭」的产物事故，并补上语法闸门。**
> v2 的 locale 字典在 en / zh 各漏一个尾逗号，产物在 `testProbeOk` 处语法错误。因为当时的
> `verify` 只做「重建 == baseline」逐字节比对（**可复现 ≠ 合法**），坏产物照样 PASS 并被打进
> 安装目录，症状是浏览器报 `failed to import loader entry … loaded without registering` ——
> **多包合并的 client bundle 里只要一个包语法坏了，整份 bundle 都不注册，页面里所有插件一起失效**。
> 现在 `applyPatch` 出口强制过 `vm.Script` 语法闸门。细节见下文「产物不变量」。产物
> `C6C1DCBC…` → `F1717A07…`（+2 字节 = 补回的两个逗号）。
>
> **2026-09-21（v2.2）：edit #5 升级为「双代变体」，补丁同时支持 `0.1.5-rc.x` 与 `0.1.6-alpha.2`。**
> 官方在 0.1.6-alpha.2 把 model row 抽成独立组件 `ModelRow.tsx`，容量字段的渲染随之搬进组件内部，
> 而 `testing` / `testResults` / `testModel` 这些状态留在 `ModelListEditor` —— 于是：
> ① 原锚点 `editCapacity(index, "maxTokens", event.target.value);`（回调吃**事件对象**）在新版变成
> `editCapacity(index, "maxTokens", text);`（回调吃**文本**）；② 原插入位置（内联 JSX 的 children 数组）
> 在新版已不存在——那里是**组件的 props 对象**。因此 edit #5 改为 `variants` + `probe` 两代分支：
> 新版走「Editor 侧把两块 UI 渲染成 ReactNode → 作为 `reasoningRow` prop 传给 ModelRow →
> ModelRow 把它摆到容量字段之后」，闭包仍在 Editor，跨组件的是**已渲染好的节点**而非状态函数。
> **两份 baseline 与三个常量均未变**（官方原版仍是 0.1.5-rc.1），legacy 分支逐字节不动，
> `verify` 三行 PASS 照旧。实测两代真实产物上 `apply` 均成功（`0.1.5-rc.2`、`0.1.6-alpha.2`）。
> （**2026-09-23 后续**：基线已随 0.1.7-alpha.2 重打，见「基线沿革」与文末实操记录。）

> **2026-09-22（v3）：模型页三件事——无 Key 引导 / 思考强度可读化 / 批量测试与能力徽标。**
> 用户报「配置模型会失败」。排查确认**官方写入链路本身是好的**（`settings.mutate` 整数组 set
> 实测 ok），真正的崩溃在 dual-model 控件（另线修复，见其 CHANGELOG）。顺着这条线索把模型页
> 本身的三处短板一并补上，全部走本补丁的既有形态（EDITS + 语法闸门 + 黄金产物）：
>
> | 新 edit | 内容 | 数据来自 |
> |---|---|---|
> | `no-key-row-hint` | 缺 key 行的小点 tooltip 点名环境变量（如 `OPENROUTER_API_KEY`） | 行上原有 `row.apiKeyEnv` |
> | `no-key-card-hint` | 编辑卡片密钥区下方一行可操作提示（点名 ref + 后果） | `keyState` / `keyRef` |
> | `reasoning-default-resolver` | `catalogProps` 增加 `reasoningDefaultOf(id)`：按 id 在**解析后**命名空间值里找同 id 条目 | `namespace.value` |
> | `reasoningInheritLabel`（edit #1 助手） | 「继承」选项显示**当前生效值**（未声明 / 具体等级） | 上述解析器 |
> | `capabilities-state` | 徽标 Map + `testingAll` 态 | — |
> | `capabilities-effect-and-testall` | 能力加载 effect（`POST /model-probe-api/capabilities`）+ `testAllModels` 顺序跑全部行 | model-probe 插件 v0.2.0 |
> | `test-all-button` | 模型列表头「获取可用模型」右侧「测试全部」按钮 | — |
> | edit #5 两代变体 | 容量区行首**能力徽标**（视觉 / 推理），inherit 选项改走助手 | 徽标走 `capabilities` Map |
>
> **徽标是可选依赖**：路由 404（插件未装 / host 未重启）时静默无徽标，与探测降级同构。
> **免费模型池合体（C 项）零补丁改动**：baseline 0.1.5-rc.1 的 models section 本就声明并渲染了
> `settings.models.footer` 列表槽，插件改为优先注册到那里、失败才回退自有 section
> （2026-09-28 起该插件已迁出本线更名 `@miasaki/dsh-free-model`，路径见
> [`../../../dsh-miasaki-free-model/lib/client.js`](../../../dsh-miasaki-free-model/lib/client.js)）。

> **2026-10-17（v4）：随 DSH 0.2.1-rc.2 升级「缩减重写」。** 官方 0.2.1 已原生内置
> 「推理等级编辑」（`ModelReasoningEfforts.tsx`：开关 + 逐级 level/value + 校验），
> 与本补丁的「思考强度下拉」意图重叠。按「官方吸收后不硬改锚点、避免双写」的既有范式：
> **退役**思考强度下拉（`REASONING_LEVELS` / `reasoningChoice` / `reasoningPatch` /
> `reasoningInheritLabel`）、继承值解析器（`reasoningDefaultOf`）与 4 条相关 locale 词条；
> **保留**逐模型「测试连通性」/「测试全部」/ 能力徽标 / 无 Key 引导。
> 编辑数 14 → 13 条（旧锚点 12/14 原样命中；`ModelInputTypes` 插入点因官方把
> `}, field)),` 与 `ModelInputTypes` 拆成两行而改用 `insertBefore`）。
> 产物 **223,216 B / `883942A3…`**；`verify` 三行 PASS、`apply` patched、语法合法。
> 实测：0.2.1 原版 211,258 B / `190498E1…`。

> **2026-10-20（v4.1）：用户报「模型设置页空白」，真机定位到一条编辑的作用域已失效。**
> 现象：设置 →「模型」右侧内容区**整块空白**（左侧导航正常），且是**永久的**——一旦触发，
> 切走再切回也不恢复，只能刷新页面。真机取证（headless Edge + CDP 连同一宿主）：
> ```
> ReferenceError: keyState is not defined
>     at curatedFields (…/dsh-client-ui-settings-models/client.js)
> slot entry crashed in 'settings.section'
> ```
> 触发点是**点开任一 provider 的「编辑」卡片**。根因：0.2.1 把「密钥失败提示」的渲染搬进了
> 辅助函数 `curatedFields(family)`，同时把「密钥是否已配置」的数据源从编辑卡片 state 换成了
> `props.credential` / `props.credentialChecks` —— **`keyState` 与 `keyRef` 在该作用域里已不存在**
> （`keyRef` 只剩 `deriveKeyRef` 那一侧的局部 const）。而 `no-key-card-hint` 的锚点
> `shownKeyFailure === void 0 ? null : …` 仍然存在、仍然唯一命中 ⇒ 补丁「成功」、语法闸门绿、
> `verify` 三行 PASS、`patch-live-audit` 也报 patched，**唯独运行时抛 ReferenceError**。
>
> **修法：退役 `no-key-card-hint`**（编辑数 13 → 12）。不是硬改锚点，理由与 v4 退役思考强度同源：
> 官方 0.2.1 已用 `credentialHint` 原生给出等价引导，且文案点名环境变量：
> ```
> 未检测到环境变量。请填写 API 密钥，或设置环境变量 OPENROUTER_API_KEY。
> ```
> `no-key-row-hint`（行级 tooltip 点名 env）保留 —— 官方没有等价物。
> 产物 **222,925 B / `AA1A51AD…`**；`verify` 三行 PASS（12 条编辑）→ `resync` 重打 →
> 真机逐个点开 7 个 provider 的「编辑」卡片：**0 异常、卡片全部正常渲染**。
>
> **教训（已写进「产物不变量」#6）**：**锚点命中 ≠ 作用域可用**。语法闸门、逐字节比对、锚点
> 唯一性全都对这类缺陷无感 —— 判据的真值只在真机点开编辑卡片时才出现。升级重打后必须跑
> `node smoke-model-page.mjs`（见「用法」）。

## 为什么是「运行时补丁」而不是插件
官方设置页刻意不提供逐模型思考强度控件，也不做逐模型连通性测试——上游取向是
「effort 是 per-MODEL 能力，放在对话模型选择器里」。而本机没有 pnpm 全量重建链路
（npm registry HTTPS 不可达 / pnpm store 被沙箱锁死 / AppData 只读），
「fork 官方包 + 重建 dist」这条路走不通，因此**直接改写已安装包的编译产物**
`lib/client.js`（生产页面加载的就是它）。

**代价必须说清楚**：DSH 升级会覆盖该包，补丁随之消失，需要重新应用。
这就是本目录入库的原因——补丁规则 + 基线文件进版本控制后，升级后能**重建、能校验、能回退**，
而不是依赖某台机器上的一次性产物。

完整设计、源码位置核查与实施记录见
[模型设置工具包设计](../../../dsh-miasaki-shared-docs/cross/model-settings-toolkit-design-2026-09-07.md)。

## 目录内容

| 文件 | 作用 |
|---|---|
| `patch.mjs` | **补丁规范**：12 条锚点编辑规则 + CLI（verify / status / apply / resync / revert / rebuild）+ **语法闸门**（`applyPatch` 出口强制 `vm.Script` 解析） |
| `smoke-model-page.mjs` | **真机冒烟**（v4.1 新增）：headless Edge + CDP 连运行中的宿主，打开 设置 → 模型 → 逐个点开「编辑」卡片，抓 `slot entry crashed` / `ReferenceError`。**升级重打后必跑** |
| `rebuild-baseline.mjs` | **升级专用**：以当前安装的官方原版重建两份 baseline，并打印待同步进 `patch.mjs` 的三个常量（只写 baseline/，不改常量） |
| `baseline/client.original.js` | DSH **0.2.1-rc.2** 官方原版 client.js（211,258 B，SHA-256 `190498E1…`）。与安装目录的 `client.js.dsh-bak` 逐字节一致 |
| `baseline/client.patched.js` | 应用补丁后的产物（222,925 B，SHA-256 `AA1A51AD…`）。**黄金对照**：既是重建目标，也是下次升级后人工适配时的 diff 基准 |

> 两份 baseline 是第三方产物而非本项目源码，但它们是不可再生的重建依据
> （`vendor/` 不入库、安装目录会被升级覆盖），故随补丁规则一并版本化。
>
> **基线沿革**：`0.1.2-rc.1`（2026-09-08 入库，`7ACF9736…` / `18D114AC…`）
> → `0.1.5-rc.1`（2026-09-10 重打，`A60FD863…` / `E602C1F1…`）
> → `0.1.5-rc.1` + 连通性探测 v2（2026-09-19，规则升级，**官方原版未变**，产物 `C6C1DCBC…`
> ——**该产物语法非法，勿用**，仅作事故考古留档）
> → `0.1.5-rc.1` + v2.1 尾逗号修复（2026-09-19，**官方原版未变**，产物 `F1717A07…`）
> → `0.1.5-rc.1` + v3 模型页增强（2026-09-22，**官方原版未变**，13 条编辑，产物 `7D7D8494…`）。
> → `0.1.7-alpha.2`（2026-09-23 升级重打，`B2D7D445…` / `9F2F1EE8…`；`EDITS` 零改，
> 变体 probe 在 0.1.7 原版上自动选中 0.1.6+ 分支，legacy 分支退为历史形态）。
> → `0.2.0-rc.1`（2026-09-28 升级重打，`7674ED0B…` / `9AF06957…`；**`EDITS` 改了 1 处** ——
> 官方去掉了插入点的尾逗号，旧的 `insertAfterOffset` 踩了 ASI 陷阱，见下文「ASI 陷阱」）。
> → `0.2.1-rc.2`（2026-10-17 升级重打 + **缩减重写 v4**：`190498E1…` / `883942A3…`；
> 退役思考强度下拉与继承值解析器、删 inline 变体与 4 条 locale 词条；13 条编辑，
> `ModelInputTypes` 插入点改 `insertBefore`。**`EDITS` 语义变更见文首 v4 说明**）。
> → `0.2.1-rc.2` + **v4.1**（2026-10-20，官方原版未变：`190498E1…` / 产物 `AA1A51AD…`；
> 退役 `no-key-card-hint` —— 它的插入点 `curatedFields` 里 `keyState` / `keyRef` 已不存在，
> 真机点「编辑」即 `ReferenceError` ⇒ 整页空白。12 条编辑。**见文首 v4.1 说明**）。
> 旧基线见 git 历史。

## 用法

```powershell
cd dsh-miasaki-desktop/patches/dsh-client-ui-settings-models

node patch.mjs verify            # 离线自检：baseline 原始 → 重建 → 逐字节比对 + 语法闸门 + 常量自洽
node patch.mjs status            # 检查已安装 bundle 的补丁状态与语法状态
node patch.mjs apply             # 备份 + 应用（幂等：已打过则跳过；**打坏时拒绝静默跳过**）
node patch.mjs resync            # 由 backup 重打（apply 幂等跳过时的正确重打姿势）
node patch.mjs revert            # 从 .dsh-bak 还原
node patch.mjs rebuild           # 改过 EDITS 后：由 baseline 原始文件重建 golden 产物并打印新常量
node rebuild-baseline.mjs        # 升级后：用当前安装的官方原版重建 baseline（见下）
node smoke-model-page.mjs        # **真机冒烟（升级重打后必跑）**：设置→模型→逐个点开编辑卡片，抓 slot entry crashed

# 通用参数：--target <client.js 路径> 覆盖自动探测（默认探测 %APPDATA%\npm 全局安装）
```

> **改了 `EDITS` 之后的标准动作**：`node patch.mjs rebuild` → 把打印出的 `PATCHED_SHA256`
> 写回 `patch.mjs` → `node patch.mjs verify`（三行 PASS 才算数）→ `node patch.mjs resync`。
> `rebuild` 只写 `baseline/`、不改常量，与 `rebuild-baseline.mjs` 同一约定：改常量是有语义的决策。
>
> **`resync` 为何必要**：`apply` 对带补丁标记的文件是幂等跳过的，于是**规则修好后无法直接重打**
> ——必须先 `revert` 再 `apply`。这条操作坑在 2026-09-19 修语法错误时实打实踩到，故固化成命令。
> 它只接受 SHA 等于已知官方原版的 backup，否则拒绝（那种情况该走 `rebuild-baseline` 重新适配锚点）。

> **`rebuild-baseline.mjs` 的正确时机**：DSH 升级后、**尚未重打之前**。此时安装目录是
> 新的官方原版，脚本会用它重建两份 baseline。**对已打补丁的文件跑会被拒绝**
> （`applyPatch` 见到补丁标记即报错），这是刻意的保护。脚本不改 `patch.mjs` 的常量，
> 请按它打印的值手动同步 —— 改常量是有语义的决策。
>
> 本次（2026-09-10）以 `.dsh-bak` 反向自测：脚本打印的三个值与 `patch.mjs` 里已写入的
> 完全一致，`verify` 仍 PASS。

`verify` 是纯离线检查，不碰安装目录，已接入仓库级统一回归：

```powershell
node ..\..\..\scripts\verify-all.mjs desktop
```

## 补丁做了什么

12 条编辑，全部按「锚点唯一」定位（不唯一即报错，宁可失败也不瞎改）。**v4 起「思考强度
下拉 / 继承值解析」已随官方 `ModelReasoningEfforts` 退役**，下表为 v4.1 之后的真实构成：

| # | id | 位置 | 内容 |
|---|---|---|---|
| 1 | `reasoning-helpers` | 模块级（`textOf` 前） | `testResultClass()`（成功/错误色调）/ `describeProbe()`（host 稳定 `kind` → 本地化文案，只附真实测得的耗时）/ `probeViaHost()`（调 host 探测路由；路由缺席返回 null 以触发降级） |
| 2 | `test-state` | `ModelListEditor` state 区 | `testing` / `testResults` 两个 useState |
| 3 | `test-model` | `askable` 前 | `testModel()`——**先** `probeViaHost`（真实可用性，六分类）；返回 null（插件未就绪）时**降级**为 `operations.discoverModels`（目录探测），并在文案尾附「探测服务未就绪」 |
| 4 | `reindex-test-state` | 删除模型行处 | `testing` / `testResults` 的行号重排（防幽灵按钮） |
| 5 | `reasoning-ui`（变体） | 高级编辑区 | **能力徽标（视觉/推理）+ 逐行「测试连通性」按钮与结果文案**。两代变体：`0.1.6-alpha.2` 起为「Editor 侧渲染 `testRow` → 作为 prop 传给 `ModelRow` → `ModelRow` 摆到容量字段之后」；0.2.1 把收尾与 `ModelInputTypes` 拆成两行后，摆位改 `insertBefore` |
| 6/7 | `locale-en` / `locale-zh` | en / zh 字典 | 测试相关词条：测试连通性 / 测试中… / 测试全部 / 可达·已列出 / 可达·未列出 / 视觉 / 推理 + 13 条探测类别文案 + 无 Key 行提示两条（`credentialMissingHint` / `Tail`） |
| 8 | `no-key-row-hint` | 缺 key 行小点 | tooltip 点名环境变量：`API 密钥缺失（OPENROUTER_API_KEY）` |
| 9 | `capabilities-state` | state 区（锚 edit #2 产物） | `capabilities` Map / `testingAll` 态 |
| 10 | `capabilities-effect-and-testall` | `askable` 前（锚 edit #3 之后） | 能力加载 effect（`POST /model-probe-api/capabilities`，404 静默）+ `testAllModels`（顺序跑全部行） |
| 11 | `test-all-button-comma` | 模型列表头（补分隔符） | 0.2.0 起「获取可用模型」是该 children 数组的**最后一项且无尾逗号** ⇒ 先把 `})` 改回 `}),`，否则下一条插入会踩 ASI 陷阱 |
| 12 | `test-all-button` | 模型列表头 | 「测试全部」按钮（获取可用模型右侧） |

> 已退役（历史）：`no-key-card-hint`（v4.1，作用域失效）、`reasoning-ui` 的思考强度部分、
> `reasoning-default-resolver`（v4，官方内置推理等级编辑）。**退役项不保留死规则**——
> 作用域或语义已变的插入类编辑一律删除，不硬改锚点。

**连通性结果语义（v2）**：host 返回稳定的 `kind`（不是句子），文案在客户端本地化，
两语言不会各说各话。类别：`ok`（附耗时）/ `unauthorized` / `model-missing` /
`quota` / `rate-limited` / `timeout` / `unreachable` / `bad-request` /
`server-error` / `unknown` / `unsupported` / `no-credential` / `no-endpoint` / `no-model`。
v1 的「原样回显错误串」已不再出现——那条路径只在降级时保留。

## 双代变体（edit #5 如何跨两代 DSH 结构）

`EDITS` 的项有两种形态：**单条**（`{ id, mode, anchor, lines }`，自身即一次编辑）与
**变体**（`{ id, variants: [{ probe, edits: [...] }] }`）。`probe` 是一行源码文本，trim 后全等且在
源文件里出现即选中该变体；**没有任何 probe 命中就报错** —— 「两个已知版本都不匹配」必须响亮失败，
因为静默跳过会让补丁「成功」而 UI 不在位，那要等用户打开设置页才发现。

edit #5（能力徽标 + 测试按钮）是唯一用到变体的。v4 已删除 0.1.5 的 `inline-jsx` 历史分支
（当前运行内核是 0.2.1），只剩一对成对生效的子编辑：

| 子编辑 | probe（选中条件） | 模式 | 插到哪里 |
|---|---|---|---|
| `reasoning-ui@model-row-prop` | `editCapacity(index, "maxTokens", text);` | `insertBefore` | Editor 的 `<ModelRow>` props：插一个 `testRow`（已渲染好的 `Fragment`） |
| `reasoning-ui@model-row-slot` | 同上 | `insertBefore` | `ModelRow` 内部：把 `props.testRow` 摆到容量字段 map 收尾行之后、`ModelInputTypes` 之前（0.2.1 把收尾与下一项拆成两行，故不再需要 `replaceLine`） |

**为什么跨组件传节点，而不是把状态搬进组件**：`testing` / `testResults` / `testModel` 以及
`patch`、`t`、`disabled`、`model`、`index` 全在 `ModelListEditor` 作用域里，而 `ModelRow` 是官方组件、
props 契约固定。所以让**闭包留在 Editor**，跨组件传递的是**已渲染好的 ReactNode** ——
`ModelRow` 只负责摆位置。另一处 `ModelRow` 调用点（`DeepSeekModelsEditor`）不传 `testRow`，
值为 `undefined`，React 对 undefined 子节点不渲染任何东西，**安全且无需改动它**。

> **两条实测踩过的坑**（都撞在 `applyPatch` 出口的语法闸门上，值得记下）：
> ① **锚点不能选 `onFieldChange`** —— `ModelRow` 被**两个编辑器**共用，那个锚点在 bundle 里命中 2 次，
> 撞 `findUnique` 的唯一性要求；`inputLoading` 里的 `catalogProvider` 只有本编辑器有，实测唯一命中。
> ② **`}, field)), (0, react_jsx_runtime.jsx)(ModelInputTypes, {` 这一行插不进独立行**（0.2.0 及以前）——
> 它**行内**同时装着上一项的收尾（`.map(...)` 的 `)`）与下一项的开头：在它之前插入会落进
> `.map()` 的参数里，在它之后插入会落进 `ModelInputTypes` 的 props 里。当时改用 `replaceLine` 整行重写。
> **0.2.1 已把这两者拆成独立两行** ⇒ 现在直接 `insertBefore` 即可（规则见上表）。
> ③（v4.1 新增教训）**锚点命中不代表插入点的作用域可用**：0.2.1 把某段渲染搬进辅助函数后，
> 锚点仍在但变量没了（`keyState`）⇒ 见「产物不变量」#6 与文首 v4.1 记录。

**legacy 分支逐字节不变**：0.1.5 走的分支与改造前完全一致，两份 baseline 与三个常量都未动，
`verify` 仍报同一条 `F1717A07…`。因此这次改造**不影响当前运行环境**，只增加了一条未来路径。

## 产物不变量（六条，缺一不可）

`verify` 的 PASS 只说明这些不变量当前成立；任一条破了都必须先修再重打。

| # | 不变量 | 落地位置 | 不成立时 |
|---|---|---|---|
| 1 | 锚点唯一命中，`insertAfterOffset` 的期望行相符 | `findUnique` / `applyPatch` | 直接抛错，不瞎改 |
| 2 | 编辑规则的 `lines` 无稀疏空洞；`replaceLine`（字典展开）除末行外每行都有尾逗号 | `applyPatch` 入口守卫 | 当场报出「哪条编辑的第几行缺尾逗号」 |
| 3 | **产物是可解析的经典脚本** | `applyPatch` 出口 `assertParses`（`vm.Script`） | 语法闸门抛错；`status` 单独报「语法 非法」 |
| 4 | **变体探测命中**：至少要有一个 `probe` 在源文件里 trim 后整行全等 | `resolveEdits` | 抛出「没有任何变体的探测锚点命中」并列出试过的 probe —— **不静默跳过** |
| 5 | **插入点不得踩 ASI 陷阱**：插入的第一行若以 (/[/`  ` 等开头，则其前一行必须以 ,/;/{/[ 等分隔符结尾 | —— （2026-09-28 事故后立的规矩：见下文「ASI 陷阱」） | 语法闸门**查不出来**（jsx(...)(jsx(...)) 是合法语法），只能在浏览器里运行时炸 |
| 6 | **插入代码引用的每个自由变量在插入点作用域内可解析** —— 锚点命中只说明「这段文本还在」，不说明「它周围的变量还在」（v4.1 事故：`keyState` / `keyRef` 已被官方重构掉） | **无法静态验证**（本机无 JS 解析器，且作用域跨越 bundle 的压缩函数）；只能靠 `node smoke-model-page.mjs` 真机点开编辑卡片 | 运行时 `ReferenceError: xxx is not defined` ⇒ `slot entry crashed in 'settings.section'` ⇒ 该 section 内容区**永久空白**（刷新才恢复）。**语法闸门、逐字节比对、锚点唯一性、`patch-live-audit` 全绿都拦不住** |

### 为什么「逐字节一致」不够（2026-09-19 事故复盘）

出事那一版的 `verify` 只有「由 original 重建 == baseline 产物」这一条比对。它证明的是
**可复现**，不是**合法** —— 规则写错、产物跟着错、baseline 也跟着错，三者一致，PASS 照旧。
v2 的 locale 字典就漏了两个尾逗号（en / zh 各一处）：

```js
testReachableNotListed: "Reachable, but not listed in catalog"   // ← 缺逗号
testProbeOk: "Reachable",
```

产物于是在 `testProbeOk` 处报 `SyntaxError: Unexpected identifier`。而 client bundle 是
**多包合并**产物：一个包语法坏了会让整份 bundle 不注册，浏览器直接报
`failed to import loader entry <hash> (<name>): … loaded without registering`，
**页面上所有插件一起失效** —— 不是「少一个按钮」的量级。

现在闸门加在 `applyPatch` 出口，`verify` / `apply` / `rebuild` 三条路径自动继承，
没有第二条路能把非法产物写进安装目录。`status` 另把「语法状态」作为**独立于补丁状态的一维**
报出来：文件完全可以「打过了」却依然语法错误 —— 这次正是如此（状态 `patched`、
SHA 与常量一致、产物却是坏的）。`verify` 同时校验 `PATCHED_SHA256` 常量本身，
避免「改了 EDITS + 重生成 golden，却忘了同步常量」的静默漂移。

### 写编辑规则时最容易踩的两处

1. **发出的逗号写在字符串内部**：`'\t\t\tkey: "value",'` 里的逗号在**单引号之内**；
   行尾那个逗号只是数组元素分隔符。少写「内部那个」就产出缺分隔符的 JS ——
   两种写法在阅读工具里肉眼几乎相同，别靠看，靠语法闸门。
2. **`[a,,b]` 稀疏数组**：语法合法，但在 `lines` 里留 `undefined` 空洞，
   随后在几百行之外以 `Cannot read properties of undefined (reading 'trim')` 炸开。已在入口拦住。

## DSH 升级后怎么办

1. `node patch.mjs status` —— 若显示 `unknown`，说明安装的是新版本，补丁已被覆盖；
2. 用 `baseline/client.original.js` ↔ 新版 client.js 做 diff，核对 7 个锚点是否仍在
   （`patch.mjs` 会在锚点缺失或不唯一时明确报错，不会静默改错）；
3. 锚点漂移则更新 `EDITS` 与两份 baseline，再跑 `node patch.mjs verify` 自证；
4. `node patch.mjs apply` 重新应用，刷新页面生效。
   若它报「已应用但产物语法非法」，说明安装目录里躺着旧规则的坏产物 —— 用
   `node patch.mjs resync` 由 backup 重打。
5. **真机冒烟（v4.1 起必做，不可省）**：`node smoke-model-page.mjs` —— 自动打开
   设置 →「模型」→ 逐个点开每个 provider 的「编辑」卡片。**锚点命中不代表插入点的作用域可用**
   （不变量 #6），语法闸门 / 逐字节比对 / 锚点唯一性 / `patch-live-audit` 对这类缺陷全部无感。
   前置条件：miasaki 桌面端在跑（默认探测 `127.0.0.1:3080` 与 `%LOCALAPPDATA%\miasaki\server.log`
   里的 token）；脚本**不是** CI 闸门，是升级后的人工验收步骤。

> **实操记录（2026-09-10，0.1.2-rc.1 → 0.1.5-rc.1）**：7 个锚点在新版 client.js 中
> **全部唯一命中**（新版 138,937 B，比 0.1.2 多 1,236 B），`insertAfterOffset` 的期望值检查
> 也全部通过 —— 因此**未改动任何 EDITS**，只换了两份 baseline 并更新三个常量
> （`BASELINE_DSH_VERSION` / `ORIGINAL_SHA256` / `PATCHED_SHA256`）。
> 重建与重打各一次成功，`verify-all.mjs desktop` 4/4 通过。

> **实操记录（2026-09-21，前瞻适配 0.1.6-alpha.2）**：在 alpha.2 的真实 npm 产物上，
> 第 5 条编辑锚点**失效**（命中 0 次），其余 6 条**全部唯一命中**。按上文「双代变体」改造后，
> 两代产物上 `apply` 均成功（`0.1.5-rc.2` 与 `0.1.6-alpha.2`）。
> **本轮刻意不换 baseline** —— 当前运行环境仍是 0.1.5-rc.1，换掉会让补丁打不上当前环境；
> 变体机制的意义正是「先把未来的路铺好，而不动脚下」。
> **真正升到 0.1.6 时的动作**：`node rebuild-baseline.mjs` 重建两份 baseline → 同步三个常量 →
> `verify` → `apply`；**`EDITS` 无需再改**（变体已覆盖两代）。

> **实操记录（2026-09-23，实装 0.1.7-alpha.2 后重打）**：本机全局 DSH 已升 0.1.7-alpha.2，
> `status` 报 `unknown`。按上述动作执行：`rebuild-baseline.mjs`（原版 184,096 B，
> probe 自动选中 0.1.6+ 变体）→ 同步三个常量 → `verify` 三行 PASS → `apply` 成功
> （199,566 B，`9F2F1EE8…`）。**`EDITS` 13 条零改**——双代变体的前瞻适配在此兑现；
> legacy（0.1.5 内联 JSX）分支保留在规则中，回退到 0.1.5 时换回旧 baseline 即可再用。
> 实机待验：刷页面确认「思考强度」「获取可用模型/测试全部」两控件在位。

> **事故记录（2026-09-19，v2 → v2.1）**：不是 DSH 升级，而是 v2 的编辑规则本身有缺陷。
> 现场表现是浏览器 `Failed to load plugins` + 整串 `@deepseek-ai/dsh-client-*` 及自研插件
> 全部 `loaded without registering`，控制台另有 `Unexpected identifier 'testProbeOk'`。
> 排查靠三条独立证据链对齐：① `status` 报「语法 非法（第 2923 行）」；
> ② 安装文件与 `baseline/client.patched.js` 的 SHA 均为 `C6C1DCBC…`（即线上跑的就是入库产物）；
> ③ `applyPatch(original)` 重建结果逐字节等于该产物 —— 反证「规则本身产出了坏 JS」，
> 而非文件被外部改坏。修法：补两个逗号 → `rebuild` → 同步常量 → `verify` 三行 PASS →
> `resync` 重打。全量复扫 15 个 client/host bundle（4 个本体补丁目标 + 10 个自研插件）语法，**0 例同类**。
> `verify-all.mjs desktop` **11/11**。

> **实操记录（2026-09-28，实装 0.2.0-rc.1 后重打）**：先用 `rebuild-baseline.mjs` 更新两份 baseline
> 与三个常量（`BASELINE_DSH_VERSION` → `0.2.0-rc.1`、`ORIGINAL_SHA256 7674ED0B…`），`status` 报
> `patched`、`verify` 三行 PASS、**语法合法** —— 但真机点平台型供应商（`opencode` 等）的「编辑」
> **整页白屏**：
>
> ```
> TypeError: (0 , react_jsx_runtime.jsx)(...) is not a function
>     at ModelListEditor (…/dsh-client-ui-settings-models/client.js)
> slot entry crashed in 'settings.section'
> ```
>
> **根因**：`edit #13`（「测试全部」按钮）的 `insertAfterOffset` 落在 `})` 之后，而 0.2.0 上官方
> **去掉了那一行的尾逗号**（该按钮成了 children 数组的最后一项）⇒ ASI 陷阱（见下一节）。0.1.7 上
> 那行是 `}),`，所以旧规则一直没暴露。
>
> **修法**：拆成两条编辑 —— `test-all-button-comma`（`replaceLine` + `offset: 1`：把 `})` 改回 `}),`）
> ＋ `test-all-button`（`insertAfterOffset`，`expect: '}),'`）；并给 `replaceLine` 加了可选 `offset`
> （默认 0，老用法不受影响）。
>
> **验证**：`verify` 三行 PASS（14 条编辑，产物 **202,112 B / `9AF06957…`**）→ `apply` 成功 →
> 临时 host + playwright 实机点「编辑」：**面板正常打开、无 pageerror**，「测试全部」按钮在位，
> `ModelListEditor` 正常渲染（「添加模型」「模型目录」「恢复默认模型」都在）。
>
> **一条待办（未动，属产品决策）**：`思考强度` / `测试连通性` 挂在**模型行**的容量区里，而现有
> provider 都走「模型目录」模式（`models` 数组为空）⇒ 这两项控件**在用户当前配置下看不到**。

> **实操记录（2026-10-17，实装 0.2.1-rc.2 后重打 + 缩减重写 v4）**：官方 0.2.1 把模型行
> 结构大改（新增 `ModelReasoningEfforts` / `ApiKeyInput` / `CustomProviderCard` 等），旧锚点
> `}, field)), (0, react_jsx_runtime.jsx)(ModelInputTypes, {` **0 命中**（官方已拆成两行）。
> 逐锚点探测结果：14 条旧锚点中 **12 条仍唯一命中**（含 `editCapacity(index, "maxTokens", text)`、
> `inputLoading: catalogProvider…`、locale 字典、`askable` 等）。按用户拍板的**缩减方案**重写：
> 删除思考强度下拉相关 helpers / 解析器 / 词条、删除 inline 变体（0.1.5 历史路径），
> `model-row-prop` 的 `reasoningRow` 改为 `testRow`（只含能力徽标 + 测试按钮），
> `model-row-slot` 改 `insertBefore '(0, react_jsx_runtime.jsx)(ModelInputTypes, {'`。
> `rebuild` → 产物 223,216 B / `883942A3…` → 回填常量 → `verify` 三行 PASS →
> `apply` 成功（语法合法）→ `patch-live-audit` 12/12 patched。产物自查：
> `testRow`/`testModel`/`testResults`/`capabilities` 均在位，`REASONING_LEVELS`/`reasoningChoice`/
> `modelReasoningEffort` **全部 0 命中**（退役干净）。

> **实操记录（2026-10-20，用户报障「模型设置页空白」→ v4.1 修复）**：用户截图 = 设置遮罩正常、
> 左侧导航正常、**右侧内容区整块空白**，且切 tab 不恢复。取证走**独立客户端**而不是打断宿主：
> 用系统 Edge `--headless=new` + CDP 连**同一个** 3080 宿主（`GET /?token=…` 换 cookie），
> 复现路径与用户一致；`Runtime.exceptionThrown` 抓到
> `ReferenceError: keyState is not defined at curatedFields` + `slot entry crashed in 'settings.section'`。
> 触发点是**点开任一 provider 的「编辑」卡片**（不点不炸，所以首屏看着正常）。
>
> 根因与修法：0.2.1 把密钥失败提示的渲染搬进 `curatedFields(family)`、数据源换成
> `props.credential` ⇒ `keyState` / `keyRef` 不在作用域；而锚点仍在 ⇒ 静态闸门全绿。
> 官方 `credentialHint` 已原生给出等价引导 ⇒ **退役该编辑**（13 → 12 条）。`rebuild` →
> 产物 222,925 B / `AA1A51AD…` → 回填常量 → `verify` 三行 PASS → `resync` →
> 真机点开 7 个 provider 的「编辑」卡片：**0 异常**，OpenRouter 卡片显示官方文案
> 「未检测到环境变量。请填写 API 密钥，或设置环境变量 OPENROUTER_API_KEY。」
>
> 同轮新增：`smoke-model-page.mjs`（把上述真机验收固化，升级重打后必跑）、
> 不变量 #6（锚点命中 ≠ 作用域可用）、本 README 的「编辑表」与实现重新对齐
> （v4 后表格仍残留思考强度/`reasoningDefaultOf` 等已退役项，本次一并订正）。
> **未做**：没有把作用域检查做成静态闸门 —— 本机无 JS 解析器，且压缩 bundle 的作用域
> 无法可靠重建；真机冒烟是当前唯一能抓住这类缺陷的判据。

### ASI 陷阱（写插入类编辑必读）

**插入的第一行以 `(` / `[` / `` ` `` / `+` / `-` / `/` 开头时，前一行必须以 `,` / `;` / `{` / `[` 结尾。**
否则 JS 的 ASI *不会*补分号，两行连成一个表达式：

```js
})                                     // ← 没有逗号
(0, react_jsx_runtime.jsx)("button",  // ← 被解析成"上一行返回值的调用"
```

产物**语法完全合法**，`vm.Script` 闸门、`verify`、`status` 全绿，只有浏览器里跑起来才炸
（`TypeError: (0 , react_jsx_runtime.jsx)(...) is not a function`）。V8 的报错形态可用来辨认：
`(0 , o.f) is not a function` 是**属性不是函数**，而 `(0 , o.f)(...) is not a function` 是
**返回值又被调用**（`f(...)(...)`）—— 后者就是 ASI 症状。

**防呆**：`insertAfterOffset` 的 `expect` 断言就是为此存在的 —— 它会核对锚点 +offset 行的实际内容。
但 `expect: '})'` 只保证"见到了 `})`"，**不保证它带逗号**。新写插入类编辑时，要么把
`expect` 写成带分隔符的形态（如 `'}),'`），要么先补一条 `replaceLine` 把分隔符补上。

> 生效机制：`dsh-client-modules` 以 `/plugins/??<id>/client.js&rev=<hash>` 提供该文件，
> `client-hmr` 每 500ms stat 一次，命中变化即经 SSE 推 rebuilt 帧热更；
> 若 host 启动晚于补丁写入，则启动快照即补丁，无需热更。

## 边界（勿越线）

- 补丁只改 `dsh-client-ui-settings-models` 这一个包的 client 产物，**不动 DSH 源码、不动其他包**；
- 与本项目另一个本体补丁（[`../dsh-client-ui-conversation`](../dsh-client-ui-conversation/README.md)，
  会话头窄宽度溢出保护）同属「不修改 DSH 本体」原则的**例外**，代价同样明确（升级覆盖、需重打）；
- 两个补丁各自独立：各自的锚点、baseline、CLI 与 `verify` 互不依赖，升级后分别重打即可；
- **v2 起补丁会 `fetch('/model-probe-api/probe')`**（同源、只读语义：不改配置、不写文件）。
  该路由由 [`plugins/dsh-model-probe/`](../../plugins/dsh-model-probe/) 提供，是补丁的**可选**依赖——
  路由 404 时按钮自动降级回目录探测，因此插件未装/未重启不会让功能缺失。
  插件的凭据解析、脱敏与信任栅栏都在 host 侧，补丁本身不接触 API Key 的存储。
