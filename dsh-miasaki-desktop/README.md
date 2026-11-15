# Miasaki Desktop

> Miasaki 专属 DSH 桌面端 — Tauri 2 薄壳 + 三主题（原版简约纯净 / 刻刻帝 / 狂狂帝）

双击 EXE → 自动拉起 `dsh --profile miasaki --no-open`（如未运行）→ 打开 DSH Web GUI，并注入三套原创主题皮肤与悬浮切换条。**不修改 DSH 本体**：主题以令牌层覆盖（`--dsw-static-*` 色阶）实现，DSH 升级不受影响。

> **与官方 dsh 的边界（2026-09-26 起）**：自制壳固定跑**专属 profile `miasaki`**
> （`%USERPROFILE%\.dsh\profiles\miasaki`），自制插件只装在这里。官方桌面端（Electron）独占的
> `desktop` profile 里的自制插件已全部清空，官方 dsh 回到纯净状态；`web` profile 按用户要求
> 保留自制插件（浏览器端调试用）。profile 名可用环境变量 `MIASAKI_PROFILE` 覆盖
> （自定义 profile / 多 profile 实验）。背景与验证见 `design/CHANGELOG.md` 2026-09-26 条。
>
> **会话记录同样按 profile 隔离（2026-09-26 中午起）**：官方 `dsh-base` 的默认会话 root 是
> `!!js dshHomePath('sessions')` —— 一个**与 profile 无关的全局目录**，三个 profile 的会话因此混在
> 一处。`miasaki` profile 现覆写为 `profiles/miasaki/sessions`：本壳新会话写这里，官方桌面端
> **看不到**，官方新会话本壳同样看不到（双向隔离；官方 `desktop` profile 配置**一个字节未动**）。
> 历史会话已整体复制一份进专属目录，本壳列表与 canvas 引用照常可用。会话 header
> 只有 `cwd`/`createdAt`/`agentPreset`、**没有来源标记**，历史无法事后分类，故只做「从现在开始隔离」。
>
> **分组账本同样已按 profile 隔离（2026-09-27 补齐，修「重启后会话整批掉进未分组」）**：
> 上面那次只隔离了**会话正文**，而侧边栏的**工作区分组账本**（`storage-json`，官方默认 root 是
> `!!js dshHomePath('storages')` → `~/.dsh/storages/workspace.json`）仍是 home 级共享、被三个实例同写一份。
> 归组要求「账本登记了该会话」**且**「本实例能读到它的 header 且 `cwd` 的 realpath 等于 `workspace.path`」
> （`dsh-workspace` 的 `sessionIds` getter 会实时过滤），于是**别的实例登记进来的会话在本 profile 读不到 header
> ⇒ 被过滤 ⇒ 掉进「未分组」**；又因账本 `initialized:true` 之后不再全量回填，跨 root 登记一旦发生就永久留痕
> （启动日志形态：`filtered session '<id>' from membership: session header is missing`）。
> 现把整个 storage root 也覆写为 `profiles/miasaki/storages`：本壳拥有自己的分组账本与会话投影缓存，
> 新账本从零按 `cwd` 全量回填 —— **实测 242 个会话归位 237 个**（dsh-miasaki 227 / <工作区-1> 7 / <工作区-2> 2 / <用户主目录> 1），
> 其余 5 个的 `cwd` 目录已不存在（官方本就不归组）。全局 `~/.dsh/storages/` 归 web 与官方桌面端继续共用，
> **两侧互不可见的分组各自正确**。回滚 = 删掉 `storage-json` 条目并删 `profiles/miasaki/storages/`。
>
> **⚠ 隔离的可见性边界（2026-09-27 实机排查后补）**：`web` profile 与本壳 profile 装的插件
> **完全相同**、界面几乎无法区分，但两者**各有一份会话库** ⇒ 在浏览器 GUI（`dsh web`，默认
> `127.0.0.1:19387`）里聊的会话，**在壳（`127.0.0.1:3080`）里看不到**，反之亦然。这正是用户
> 报「每次启动壳，会话记录都丢失」的物理原因（实机核对：壳库最近一条 09-26 23:49「报错什么原因」，
> 而同一时刻用户正在浏览器 GUI 里聊的「侧边栏按钮重叠和会话记录丢失」落在**全局库**）。
> **30 秒分辨当前窗口用的是哪份库**：
> - 看右上角有没有壳窗控三键（`－ □ ×`，其左是主题徽章）= **miasaki 壳** → 壳库；
>   没有 = 浏览器 GUI → 全局库。
> - 或跑一次两库对照（标题取自投影缓存，`<slug>` 即 `--C-Users-<用户名>-Desktop-dsh-miasaki--`）：
>   ```powershell
>   foreach ($r in 'sessions', 'profiles\miasaki\sessions') {
>     "=== $r ==="
>     Get-ChildItem "$env:USERPROFILE\.dsh\$r\<slug>" -Directory |
>       Sort-Object LastWriteTime -Descending | Select-Object -First 5 |
>       ForEach-Object { "{0:MM-dd HH:mm}  {1}" -f $_.LastWriteTime, $_.Name }
>   }
>   ```
> **要「两处都能看到」只有一条路：取消隔离**（删掉 `profiles/miasaki/cordis.patch.yml` 里
> `session-persistence-jsonl` 与 `storage-json` **两条** `root` 覆写，回到共用一份；两者的 `root` 都是单值，
> **没有"双 root"可配**）。**只删一条是错配** —— 会话正文在一个库、分组账本在另一个库，
> 那正是 2026-09-27「重启后会话没丢、却掉进未分组」的成因。
> 复制/镜像会造出同一 `sessionId` 的两份分叉记录，**不建议**。

## 快速开始

```bash
npm install                 # 安装 @tauri-apps/cli（本线以 npm 为准，见下方「包管理准则」）
npm run gen-init            # 内联主题 → src-tauri/injected/theme-init.js（含令牌完备性校验）
npm run tauri dev           # 开发运行
npm run tauri build         # 产出 Windows 安装包/EXE（src-tauri/target/release/）
```

> **包管理准则（2026-09-12 决议）**：本线自身依赖统一走 **npm**，`package-lock.json` 是**唯一锁文件**；
> `pnpm-lock.yaml` 已删除并在根 `.gitignore` 挡回。**成因**：历史上两套锁文件各自漂移——pnpm 侧早已解析到
> sharp 0.35.4，npm 侧仍锁 0.35.3，而 dependabot 只读 npm 侧，于是高危漏洞告警长期挂着。
> **注意区分**：文中多处提到的「profile 目录 `pnpm install`」指的是 **DSH profile 宿主侧**的
> `file:` 插件依赖安装（那是宿主生态的既定方式），与本线自身依赖无关，不受此决议影响。

静态回归（令牌完备性 + 令牌漂移 + 运行时补丁自证）已并入仓库级统一入口：

```bash
node ../scripts/verify-all.mjs desktop   # 43 项：gen-init / tokens:diff / 注入脚本语法 + cookie 兜底链 + hash 字段级读写 + hash 同步判重（2026-09-26 含命令保真复查）+ 启动页 S4a 视觉层契约 + 桌宠资产链完整性 / patch verify ×9（其中第 9 件为**上游社区插件** `dsh-browser-playwright` 的适配补丁，2026-10-17 迁入并首次入闸门）/ 程序化音效产物与合成器一致（`gen-sfx.mjs --check`，R20-b）/ 插件单测 + computer-use 产物语法 ×5（`node --check`，见「bundles」）/ cargo test（**306 例**，2026-10-19 A 批后实跑；旧记「294」「289」「228」「222」「213」「193」「174」「100」例是口径落后）
```

`npm run verify`（`scripts/verify-themes.mjs`）**不在该脚本内**——它需要附着运行中的
CDP target，属实机项；无 host 时会以 `CDP target not found` 失败。实机冒烟清单
（启动恢复 / 窗口 / 桌宠 / pulse 联动）见
[七线统一回归矩阵](../dsh-miasaki-shared-docs/cross/smoke-test-matrix.md) §3–§4。

> **沙箱注意**：无头 Edge 需要创建命名管道，在受限文件沙箱（`workspace-write`）下必然
> 以 `CDP target not found` 失败——用 `danger-full-access` 重跑**同一条命令**即可
> （2026-09-10 实测跑通；断言含第 6 节「右上角安全区」：窗控裸键组与官方右栏两处控件的
> 矩形交叠必须为 0，且垂直中心差 ≤ 2px）。

## 代码签名（本地自签，2026-09-23 落地）

`tauri.conf.json` 的 `bundle.windows` 已配 `certificateThumbprint` +
`digestAlgorithm: sha256`：**每次 `npm run tauri build` 自动签名**（tauri-bundler 调
signtool，主 exe 与 bundle 内一级二进制均签；构建日志出现 `Successfully signed: …`
即成功）。本机运行产物不再弹 SmartScreen「已保护你的电脑」，UAC 黄条显示发布者
**Miasaki Dev** 而非「未知」。

| 项 | 值 / 说明 |
|---|---|
| 证书 | 自签名代码签名证书 `CN=Miasaki Dev`（EKU 1.3.6.1.5.5.7.3.3 CodeSigning，SHA-256，RSA 2048，10 年期） |
| 指纹 | `9A849C22D97999A011E8D9863B005630E977DBD7`（填入 `tauri.conf.json` 的 `certificateThumbprint`） |
| 归档 | pfx/cer 存 `_refs/miasaki-codesign.pfx`（已 gitignore，**私钥不入库**） |
| 信任库 | `Cert:\CurrentUser\{My, Root, TrustedPublisher}`（本机已导入；换机/重装系统后需重新导入） |
| 将来换 OV 证书 | 只需替换 `certificateThumbprint` 并把新证书导入 `My` 存储，链路不变 |

**能力边界（必读）**：自签只覆盖**本机**。经 IM/浏览器下载（带 Mark-of-the-Web）的文件
在**别人**机器上首次运行仍可能弹一次 SmartScreen（措辞会变为显示发布者名）。彻底免提示
只有两条路：① Microsoft Store MSIX（免费，官方重签）；② OV/EV CA 证书（约
¥1000–3000/年，**2024 年起 EV 不再即时免提示**，均需积累发布者信誉）。另注：Azure
Artifact Signing 个人账号仅限美/加地区，OV 溢价换 SmartScreen 的路线已废止——详见微软
[代码签名选项对比](https://learn.microsoft.com/zh-cn/windows/apps/package-and-deploy/code-signing-options)。

**重新生成本地证书**（`_refs/miasaki-codesign.pfx` 丢失或 10 年到期后）：

```powershell
$rsa = [System.Security.Cryptography.RSA]::Create(2048)
$dn  = New-Object System.Security.Cryptography.X509Certificates.X500DistinguishedName("CN=Miasaki Dev")
$req = New-Object System.Security.Cryptography.X509Certificates.CertificateRequest($dn, $rsa,
        [System.Security.Cryptography.HashAlgorithmName]::SHA256,
        [System.Security.Cryptography.RSASignaturePadding]::Pkcs1)
$usage = New-Object System.Security.Cryptography.OidCollection
$usage.Add("1.3.6.1.5.5.7.3.3") | Out-Null
$req.CertificateExtensions.Add((New-Object System.Security.Cryptography.X509Certificates.X509EnhancedKeyUsageExtension($usage, $false)))
$req.CertificateExtensions.Add((New-Object System.Security.Cryptography.X509Certificates.X509KeyUsageExtension([System.Security.Cryptography.X509Certificates.X509KeyUsageFlags]::DigitalSignature, $false)))
$cert = $req.CreateSelfSigned([System.DateTimeOffset]::Now.AddDays(-1), [System.DateTimeOffset]::Now.AddYears(10))
$pwd  = ConvertTo-SecureString -String "<导出密码>" -Force -AsPlainText
[System.IO.File]::WriteAllBytes("$PWD\miasaki-codesign.pfx", $cert.Export([System.Security.Cryptography.X509Certificates.X509ContentType]::Pfx, $pwd))
# 导入信任库（My/Root/TrustedPublisher 三处）后用 certmgr.msc 取新指纹更新 tauri.conf.json
```

**构建环境三件套**（2026-09-23 实测，受限终端/沙箱里跑 `npm run tauri build` 必看）：

1. `cargo` 可能不在 PATH——rustup 实际装在 `%USERPROFILE%\.cargo\bin`，先补上：
   `$env:PATH = "$env:USERPROFILE\.cargo\bin;$env:PATH"`。
   **不补的后果（2026-10-07 实跑踩到）**：`npm run build` 立刻以
   `failed to run 'cargo metadata' … program not found` 秒退，**`dist/` 一个字节都不动** ——
   于是紧接着的 `npm run deploy` 会因 `dist/ui/intro/` 停在旧素材而 abort。两个红其实是同一个根因；
2. Rust release 编译要 MSVC `link.exe`——没有的终端先执行
   `"C:\Program Files\Microsoft Visual Studio\2022\Community\VC\Auxiliary\Build\vcvars64.bat"`
   （`where.exe link` 可自检）；
3. `%TEMP%` 不可写时 WiX `light.exe` 会以 `failed to run` 失败（蹭不上证书链路）——
   构建前把 TEMP/TMP 指到可写目录（注意：`cmd /c "vcvars && set TEMP=…"` 的 `&&` 链里
   后置 `set` 会被 setlocal 作用域吞掉，pwsh 里直接 `$env:TEMP=…` 或用 bat 逐行 call）。
   > **2026-09-25 补注（不要把这条当成"改 TEMP 就能过"）**：本轮在 DSH 会话里把 TEMP/TMP
   > 显式指到可写目录后**仍在同一处失败**，且 `light.exe` 单独跑会打印更精确的原因——
   > `error LGHT0001: 对路径"C:\Users\<用户>\AppData\Local\Temp\*.tmp"的访问被拒绝`
   > （`UnauthorizedAccessException`），即失败点不是 TEMP 变量、而是**受限会话里 WiX 拿不到
   > 用户临时目录**（同一会话里 pwsh 自己写该目录是成功的）。现象是：`Running light to
   > produce …msi` → `failed to bundle project`，**exe 编译与签名早已成功**。
   > 处置：需要 MSI/NSIS 安装包时在**普通终端**（非 DSH 会话）重跑 `npm run tauri build`，
   > 或先 `npm run build -- --no-bundle` 拿到已签名 exe 再手工分发（`npm run deploy`）。

## 启动失败排查（「桌宠出来了、主界面一直不出来」）

**现象**：双击后桌宠（悬浮球 / 立绘）正常出现，主界面窗口始终不出现，且全程没有提示。

**机理**：主窗以 `visible(false)` 建出，靠页面加载回调 `show()` 显示；而 WebView2 的环境创建
必须能写 `%LOCALAPPDATA%\com.miasaki.desktop\EBWebView` 这个用户数据目录。一旦进程写不了它
（最常见的原因是**程序被以低完整性级别运行**：本机实测「用户可写目录下的 exe」会以
`0x1000 = Low` 启动，而同一条命令下 `C:\Program Files`、`C:\ProgramData` 下的 exe 是
`0x2000 = Medium`），WebView2 就起不来——此时 `WebviewWindowBuilder::build()` **仍返回 Ok**，
只是窗口句柄随即被回收，于是主窗既不显示、`show()` 也静默失败。桌宠是原生 Win32 窗口、
不依赖 WebView2，照常显示，最终表现就是「只剩桌宠」。

**处置顺序**：

1. **换到非用户目录运行**（本机已实测可解）：把 exe 放到 `C:\ProgramData\<目录>\` 或
   `C:\Program Files\` 下再双击。桌面 / 文档 / `%LOCALAPPDATA%` 等**用户可写目录**下的 exe
   在本机一律被降权，换名字、换签名、换副本都没用。
2. **先结束所有残留 Miasaki 进程**：它持有单实例锁，会让新实例**静默退出**——表现同样是
   「双击没反应」。任务管理器里搜 `Miasaki` 全部结束即可。
3. **看弹窗与日志**：**判据 2026-10-14 改版** —— 主窗不可见时不再「2.6 秒一票判死」，改为
   **轮询等待**（每 250ms 复查、预算 12s，期间每轮补一次 `show()`）。只有两种情况才判失败并弹
   原生「Miasaki · 启动失败」：① 窗口句柄被回收（WebView2 环境创建失败的实测特征，见到即判）；
   ② 预算耗尽**且从未观察到任何页面加载**。若 WebView2 已被确认工作过（页面加载过）而窗口仍
   没露出来，弹的是一条**信息提示**（指向托盘「显示 / 隐藏主窗口」）—— 不再冒充「初始化失败」。
   日志在 `%LOCALAPPDATA%\miasaki\pet.log`：等待与成功各有一行
   （`boot: …ms 主窗仍不可见…→ 每 250ms 复查并补 show()` / `boot: 主窗已可见（等待 …ms…）→ 正常启动`）；
   `bootstrap.json` 的 `phase` 为 `up` 表示页面已成功加载。
   > **为什么改**：旧的一次性快照会误报 —— `is_visible()` 走 `WindowMessage` 通道**同步问主线程**，
   > 而启动期主线程可能正被 ICO 生成 + 快捷方式改写占住 3~7 秒，快照于是拿到「还没 show」的旧值。
   > 三次误报的现场与根因见 `design/CHANGELOG.md` 2026-10-14（续二）。
   >
   > **建窗看门狗兜另一半**：`WebviewWindowBuilder::build()` 在 WebView2 建环境受阻时可能
   > **长时间不返回**（本机失败注入实测 200+ 秒 —— 那时主线程卡死，连桌宠都不出现），
   > 上面那套轮询**还没上岗**、等于没有判据。看门狗在建窗**之前**架好，**20s** 后按
   > 「可见性轮询上岗了没有」判定，报出 `boot: 建窗 20000ms 后 WebviewWindowBuilder::build()
   > 仍未返回…` 并弹同样的失败框。两条判据互斥（不存在 vs 存在且不可见）、都不要求主线程空闲。

> 判据速查：任务管理器「详细信息」标签页加一列**「完整性级别」**——显示`低`即命中本问题；
> 正常应为`中`。

**构建后必做（2026-09-25 21:22 复发教训）**：`dist\Miasaki.exe` 是本机必被降权的构建产物，
**不要双击它**——哪怕它与系统目录里的版本 SHA256 逐字节相同，决定完整性级别的是**路径**而非内容。
每次构建后跑一次同步：

```powershell
npm run deploy                                                                   # → C:\ProgramData\MiasakiApp
powershell -ExecutionPolicy Bypass -File scripts\deploy-local.ps1 -FixShortcuts   # 顺带修正桌面旧快捷方式
```

> **2026-10-17 事故：部署命令必须在 miasaki「之外」执行**。`deploy-local.ps1 -Force` 会
> `Stop-Process` 结束「正跑着目标 exe 的实例」——如果这条命令是从 miasaki 桌面端
> **自己的会话**里发出的（agent 在 miasaki 里执行 `npm run deploy` 或直接调脚本），被杀的就是
> **宿主壳本身**；壳的 `KILL_ON_JOB_CLOSE` Job 随即回收后端与**部署脚本自身**，复制永远不执行。
> 用户看到「窗口莫名闪退」，而安装目录的 exe 还是旧版（两次都如此）。脚本现已加**自宿主防护**
> （命中即在 `Stop-Process` 之前 abort；`-ProbeOnly` 可先判定、零改动），但**正确姿势仍是**：
> 在外部终端（Windows Terminal / VSCode / 官方 DSH 桌面端）跑部署，或先托盘退出 Miasaki。
> 在 miasaki 会话里让 agent 重试部署属于已知自伤路径，不要做。

> **改完源码必须重新构建（2026-09-26 实测教训）**：`themes/src/*.js` 的注入产物与 Rust 侧
> **都编译进 exe** —— 只重开应用会继续跑旧行为，界面表现与修复前**逐帧一致**，极易误判成
> 「改了没用」。部署后先自查时间戳再让人验证：
>
> ```powershell
> Get-Item C:\ProgramData\MiasakiApp\Miasaki.exe | Select-Object LastWriteTime
> # 必须晚于最后一次源码改动时间；否则跑的还是上一版
> ```

**改完素材也必须走同一趟（2026-09-28 实测教训）**：`assets.rs::read()` 是
「**磁盘 `ui/`（EXE 旁）优先，内嵌兜底**」—— 部署目录里的旧素材会**遮蔽**新编译进去的新素材。
2026-09-27/28 接入的 whale 图集与重画的反转狂三，就因为只跑了切片脚本、没重建没部署，
在实机上**一个都没生效**（部署目录的 `frames.json` 停在 8-31、`whale\frames\` 根本不存在）。

素材改完的自查判据两条，缺一不可：

```powershell
# ① 部署目录的素材与仓库逐字节一致（robocopy /MIR 保证「该删的也会删」）
(Get-FileHash C:\ProgramData\MiasakiApp\ui\pets\frames.json).Hash -eq (Get-FileHash ui\pets\frames.json).Hash
# ② 部署 exe 的时间戳晚于最后一次素材改动
Get-Item C:\ProgramData\MiasakiApp\Miasaki.exe | Select-Object LastWriteTime
```

**`dist\` 是手工组装的分发目录（没有生成脚本）**，`npm run build` 并不直接产出它：

```powershell
npm run build                                                    # → src-tauri\target\release\miasaki.exe
Copy-Item src-tauri\target\release\miasaki.exe dist\Miasaki.exe -Force
robocopy ui dist\ui /MIR /R:1 /W:1 /NJH /NJS /NDL /NP            # 素材镜像（含删除陈旧文件）
npm run deploy                                                   # → C:\ProgramData\MiasakiApp
```

> MSI 环节失败（受限会话里 WiX `light.exe` 拿不到临时目录，见 §打包（MSI）失败排查）
> **不影响 exe** —— exe 的编译与签名在该环节之前就已完成，照上面的路径分发即可。

再用桌面「Miasaki 桌面端」快捷方式验证。失败弹窗自本次起按启动位置**分流**：exe 在
`%USERPROFILE%` 之下时直接点名「改用 `C:\ProgramData\MiasakiApp\Miasaki.exe`」，不再给
「加安全软件白名单」这类无效建议；同时打印**启动位置**，并说明低权进程连 `pet.log` 都写不进去
（21:22 那场复发的日志一行未增，正是判据而非异常）。

## 另一类失败：唤醒页停在「未检测到 dsh」（2026-09-25 深夜排查）

**现象**：主界面正常出现（WebView2 无问题、`pet.log` 有 `mica backdrop applied`），但唤醒页提示
「未检测到 dsh，请安装 DeepSeek Harness」，点「检查 dsh」得到 `未找到 dsh（不在 PATH）`。

**先别照字面重装 DSH** —— 这条提示说明的是**「拉起 dsh 后端这一步失败了」**，
而失败页当时把两类完全不同的原因（① `cmd.exe` 根本起不来；② cmd 正常但 PATH 里找不到 dsh）
压成了同一句话，把人引向错误方向。

**2026-09-25 起「检查 dsh」附带四项环境自证**：`cmd.exe` 能否执行（**带 os error 码**）、
PATH 里有没有 `%APPDATA%\npm`、`dsh.cmd` 在不在（在即「装好了」，与 PATH 无关）、
当前工作目录是否有效；`spawn_dsh` 失败也会落一行到 `pet.log`（含错误原文），
且失败原因**不再被心跳覆盖**，会保留到下一次启动的唤醒页上。

| 自证结果 | 含义 | 处置 |
|---|---|---|
| `cmd.exe：可执行`、`dsh.cmd：存在`、`PATH 含 …\npm：否` | explorer 环境的 PATH 陈旧（npm 目录没进去） | 重启 explorer 或注销重登；可临时用绝对路径验证 |
| `cmd.exe：无法启动（… os error 5）` | 子进程创建被拦（安全软件 / 沙箱策略） | 给 `Miasaki.exe` 加白名单，并确认作用域内没有沙箱工具 |
| `cmd.exe：无法启动（… os error 267）` | 当前工作目录失效（目录被删 / 网络盘卸载） | 从 `C:\ProgramData\MiasakiApp` 起步的快捷方式启动 |
| `cmd.exe：无法启动（… os error 740）` | 系统拒绝创建命令解释器（`ERROR_ELEVATION_REQUIRED`）。**2026-09-26（晚）起壳已不再依赖 cmd.exe**：拉起后端走 node 直启（见下），探测也不再只看 PATH | 看 `pet.log` 是否出现 `spawn-dsh: node 直启后端（绕开 cmd.exe）pid …`；失败页自证新增的「node 直启：可用（node → dsh 入口）」一行会直接给出可用性。仍不行就手工在终端跑 `dsh --profile miasaki --no-open`，再回壳点「重试」（壳会采用外部后端、退出时不杀它） |
| `dsh.cmd：不存在` | 确实没装 | 这时才需要装 DeepSeek Harness —— 2026-10-12 起**失败页可直接装**：点「安装 DSH」（见下） |

### 失败页一键安装 DSH（2026-10-12）

失败页的动作组里多了一个**「安装 DSH」**按钮，只在探测到 DSH 不可用时出现：

| 探测结果 | 按钮 | 说明 |
|---|---|---|
| 未安装 | 「安装 DSH」 | 走 `npm install -g @deepseek-ai/dsh`（**用户级** `%APPDATA%\npm`，不需要管理员） |
| 已装但版本越界 | 「装合适版本（当前 X）」 | 支持区间 **`[0.1.7, 0.3.0)`**，见下 |
| 宿主机没有 Node | 仍显示「安装 DSH」 | 点了会**如实报出缺什么**并引导手动装 Node —— 壳**不替用户装运行时** |
| 一切正常 | 不显示 | 「关掉即原生」 |

**版本护栏**：区间取两处声明的交集 —— 各线插件 `peerDependencies` 要求
`dsh-host-webserver >=0.1.2-rc.1 <0.3.0`，根 README 写「0.1.7 及以上」支持、`0.1.5/0.1.6` 为历史版本。
`npm` 的 `latest` 落在区间内就直接装（当前 `latest = 0.2.0-rc.2`，正合适）；**越界则退回区间内最高版**
并在日志里写明原因；区间内一个都没有则**明确拒绝** —— 宁可不装，也不装一个让所有插件 peer 不满足的版本。
版本比较**刻意忽略预发布标签**（`0.1.7-rc.2` 按 `0.1.7` 算）：严格 semver 会把现役的 rc 版本判成
低于下界而拒装。

**三条边界**（用户 2026-10-12 拍板）：**点了才装**（不在启动路径上静默装全局 npm 包）、
**不装 Node**（缺运行时如实报出、给出手动安装指引）、**装完自动继续启动**（不必再点一次「重试」）。
安装是分钟级长任务：命令立即返回，进度与结果经 `window.__installState` 推给唤醒页，完整输出落 `pet.log`。

> 实测口径：`npm` 走 **node 直启** `node_modules\npm\bin\npm-cli.js`（与 `dsh_entry_js()` 同款思路）——
> Windows 的 `CreateProcess` 不能执行 `.cmd`，经 `cmd.exe /C` 又要面对含空格路径的引号转义。
> 注意 `%APPDATA%\npm` 是**全局包**的位置，npm 程序本身跟 `node.exe` 同目录（实测本机
> `%APPDATA%\npm` 里并没有 `npm.cmd`）。

**又一类「进不去」：首屏 404 / 进去后一直刷新（2026-09-26 深夜，P10）**

| 现象 | 成因与判据 |
|---|---|
| WebView2 显示 `找不到此 127.0.0.1 页 / HTTP ERROR 404` | 壳在「webserver 已监听、**路由还没注册**」的窗口里导航了 —— DSH 的 fallback 在此期间对**任何**请求返回 404。现就绪判据已从「TCP 可连」升为**应用层**（`GET /` 状态码 ≠ 404），撞上也还有一次**自动重导航**（`schedule_renavigate_when_ready`，等路由就绪后重导） |
| 页面反复刷新、停不下来 | `GET /` 返回 **401**（正文 `dsh web authentication required; reopen the URL printed by dsh web.`）⇒ 注入层的 401 兜底链每轮 `location.reload()`。根因：壳「预置 cookie」路线要用 `~/.dsh/.credentials.yaml` 的 `client-connection/browser-session.secret` 自己签名，**本机该段不存在**（只有 `version`/`refs`/`records`）⇒ 回落硬编码兜底 secret ⇒ 后端不认。现改为**官方 token 通道**：`GET /?token=…` → `303` + `Set-Cookie`（HttpOnly / SameSite=Strict / 30 天）。判据：`pet.log` 出现 `navigate: 带官方 token 进入（len …）`；若出现 `未取到 token` 则说明后端没把 `dsh web: …?token=…` 打进 `server.log`，此时会退回裸 URL（最坏是「要点一次刷新」的老体验）。**2026-10-20 已删除该硬编码兜底常量**（理由与轮换建议见下文「硬编码兜底 secret 移除」） |

> 诊断口径：`doc-boot #N` 只统计**顶层** frame（`top:true`），是「页面是否被重载」的判据；
> 子 frame 的 `about:blank` 重建另计 `frame-boot #M`（画布/SSH 预览 iframe 的正常/异常活动）。

## 打包（MSI）失败排查

`npm run build` 里 **exe 环节与 MSI 环节是分开的**：exe 成功、MSI 失败时，入口（exe）不受影响，
`npm run deploy` 照常可用。MSI 失败多数是**执行环境**问题，不是项目配置。

`light.exe`（WiX 3.14，.NET Framework）的报错会**被 tauri 的输出截断**（只留一句
`failed to run …light.exe`）。要看完整信息必须用 `npx tauri build --verbose` —— 它会打印
light 的完整命令行与 stderr。

| 报错 | 含义 | 处置 |
|---|---|---|
| `LGHT0001 … 对路径"C:\Users\…\AppData\Local\Temp\xxxx.tmp"的访问被拒绝`（`UnauthorizedAccessException`，调用栈含 `TempFileCollection.EnsureTempNameCreated`） | light 需要**一个可写的 `%TEMP%`** 放中间文件 | 把 `TEMP`/`TMP` 指到工作区内可写目录再构建：`$env:TEMP="$PWD\src-tauri\target\tmp"; $env:TMP=$env:TEMP; npm run build` |
| `LGHT0217 : Error executing ICE action 'ICE01' … The Windows Installer Service could not be accessed` | light 的 ICE 校验要连 **Windows Installer 服务**（`msiserver`） | 先确认：`Get-Service msiserver`。服务显示 `Running` 却仍报此错 ⇒ 当前会话（沙箱 / 受限令牌）挡住了服务访问，换普通桌面会话构建，或临时加 `-sval` 跳过 ICE |

**关于 `-sval`（跳过 ICE）**：ICE 是安装包的**最佳实践校验**（组件引用、升级路径等），
不是编译必需。跳过它能出包，但**发布用的安装包不该跳过** —— 除非已确认失败只是"连不上服务"，
而非真正的 ICE 违规。

> 2026-09-25 实测（受限会话内）：两类报错**先后**出现 —— 绕过 TEMP 后撞 ICE；再加 `-sval`
> 手动跑 light 产出 37.62 MiB 的 MSI，而当时 `msiserver` 是 `Running`。故两者都是**会话环境
> 限制**，与项目配置无关；`bundle/msi/` 里那份 2026-09-04 的 MSI 即证明这条链在正常桌面会话里
> 是通的。同一限制也体现在 `cargo test`：受限会话里测试进程写系统 `%TEMP%` 会得到 os error 5，
> 故测试临时目录统一改用 `target/test-tmp/`。

## DSH 运行时补丁（本体例外）

`patches/` 存放**九处**「修改已安装包产物」的补丁——其中**八处是 DSH 本体**（改写官方包编译产物），
**第九处是上游社区插件**（`@yeesy369/dsh-browser-playwright`，改写 profile 里安装的第三方包）。
两者共同点：**包里更新/重装会被覆盖、需重新应用**；补丁规则与基线文件均已入库，可重建/可校验/可回退。

> **2026-11-15（DSH 0.2.2-rc.3）后实际在役：7 件本体 + 1 件第三方**。本体里
> **`dsh-client-ui-settings-models` 退役**（官方重写模型设置页，`editing` 从 `Map<index>` 改单目标、
> `reindexOnRemove` 删除，旧 index 口径状态失效；按「宁可退役、不半改」处理，设置页恢复官方原样，
> 「逐模型测试连通性」改由 `plugins/dsh-model-probe` 注册官方 `settings.models.footer` 扩展区恢复）、
> **`dsh-cordis-host-runner`** 更早已退役；两件均在 `patch.mjs` 标 `RETIRED`、`patch-live-audit` 自动跳过。

| 补丁 | 目标包 | 做什么 |
|---|---|---|
| ~~[`dsh-client-ui-settings-models`](patches/dsh-client-ui-settings-models/README.md)~~ | 官方设置页 | **⛔ 2026-11-15 退役**（原：逐模型「思考强度」下拉 + 「测试连通性」按钮；官方 0.2.2 重写该页后状态口径失效。测试连通性已由 `dsh-model-probe` 的 `settings.models.footer` 扩展区接替） |
| [`dsh-client-ui-conversation`](patches/dsh-client-ui-conversation/README.md) | 官方会话头 | 窄宽度溢出保护：`headerActions` 改可收缩 + 横向可滚，消除右栏展开时的控件压叠；**展开态放行溢出**，修 0.1.7「后台任务展开栏点不开」（浮层被 `overflow:hidden` 裁掉，2026-09-28） |
| [`dsh-client-ui-trajectory`](patches/dsh-client-ui-trajectory/README.md) | 官方轨迹页 | 首 token 计时可恢复：实时 chunk 缺位时从 `assistant/message` 紧凑流恢复，修掉「首 token 时间不可用」 |
| [`dsh-client-ui-chat`](patches/dsh-client-ui-chat/README.md) | 官方聊天区 | 同上，作用于消息气泡的「首 token 用时（TTFT）」与窗口口径兜底统计 |
| [`dsh-client-ui-attachment`](patches/dsh-client-ui-attachment/README.md) | 官方消息图片画廊 | 多图 tile 宽高比保持：64×64 定宽 cover 方块改为按原始比例自适应（44–220）+ contain 完整显示，修「截图被裁成方块」 |
| [`dsh-client-ui-sidebar`](patches/dsh-client-ui-sidebar/README.md) | 官方侧边栏 | 头部悬浮提示 portal 化：**4 处** Tooltip 加 `portal: true`（2026-09-29 随 rc.2 退役品牌区那条；**2026-11-15 再退役 `sidebar-toggle-portal`** —— 官方 0.2.2 已自带 `portal:drawer`），气泡改挂 body（z 1100），修左上角悬停提示被中栏盖住/裁掉 |
| [`dsh-client-ui-brand-official`](patches/dsh-client-ui-brand-official/README.md) | 官方品牌徽标 | 侧边栏品牌名 **「DSH」字标 + 黑胶囊「MIASAKI」**：`sidebar.brand.name` occupant 换成部署实现，字标 cap 高与官方字标 ink 逐值等高，胶囊取官方 HARNESS 几何（内文 MIASAKI 居中），左上角读作「鲸鱼 + DSH + MIASAKI 徽标」；**2026-10-12 两次改版**（白天曾整块「DSH」，更早为 deepseek 字标 + 胶囊「MIASAKI」） |
| [`dsh-client-ui-workspace`](patches/dsh-client-ui-workspace/README.md) | 官方会话浏览器 | **侧线会话不占列表**：`sessionVisible()` 的 origin 判定后追加一条「插件声明的侧线不显示」，判据是跨包声明（localStorage `miasaki-sidebar:sidechat:hidden:v1`，由 sidebar 插件写）。官方**已有**「建了但不进列表」形态（`origin === 'subagent'`）却没向插件开口，本补丁把同一个开口借给声明方；**声明缺席即官方原状**（fail-safe，2026-09-30） |
| [`dsh-browser-playwright`](patches/dsh-browser-playwright/README.md) | **上游社区插件** `@yeesy369/dsh-browser-playwright` 0.8.1（host + client 双半） | **脱离上游自己适配**（2026-09-23 首次手改、2026-10-17 从 `dsh-miasaki-shared-docs/dsh-platform/patches/` 迁入本目录并首次入回归）：上游未跟进 DSH 0.1.7+ 的设置契约 ⇒ 原版在 0.2.1-rc.2 下启动即 `TypeError: settings.register is not a function`、整条不激活、浏览器工具全灭。补丁把 host `apply()` 与 client 设置卡片都改成**双轨**（新 `configForms`/`plugins.item` 优先、旧 `settingsScope` 回退，缺服务安静降级）；`patch.mjs verify` 含 **32 项双世界断言** + SHA 重建 + ESM 语法闸门 |

> **八件本体补丁全部作用于浏览器 bundle**，改完**刷新页面**即生效。
> 第九件（`dsh-browser-playwright`）改的是 **profile 里安装的上游插件**（host + client 双半）：
> 每个装了该插件的 profile 各有一份安装副本（本机 `miasaki` 与 `web` 两份），
> `apply` 默认遍历全部 profile、`--target-dir` 可锁单个；改完需**重启 dsh 后端 + 刷新页面**。
> 该插件的 `lib/*.js` 与 npm/pnpm store 是**硬链**：重装/升级该插件会冲掉补丁，
> 用 `node patch.mjs status` 复核（`patch-live-audit.mjs` 的 live 审计也会逐半判回归）。
> 原第八件 [`dsh-cordis-host-runner`](patches/dsh-cordis-host-runner/README.md)（本线唯一的 host 侧补丁）
> **已于 2026-09-29 退役**：官方 `0.2.0-rc.2` 自行实现了同一修复且更完整（`pending.failure ??=`
> 记录拒绝原因、`clientQueryTimeoutMs` 可配超时、无活动页面时立刻失败），本补丁 4 条锚点在 rc.2 上
> 全部命中 0 次。目录与设计记录保留为历史，不再 apply ——
> 判据见 [升级评估](../dsh-miasaki-shared-docs/dsh-platform/dsh-0.2.0-rc2-upgrade-assessment-2026-09-29.md) §3.1。
> 另有一件作用于 **host 侧**的图片准入补丁属 dual-model 线（`../dsh-miasaki-dual-model/patches/`），
> 改完需**重启 dsh 后端**才生效（Node 已加载的模块不会热更新）。

```powershell
cd patches/<补丁目录>
node patch.mjs verify       # 离线自证（已并入 verify-all）
node patch.mjs status       # 检查安装目录状态
node patch.mjs apply        # 备份 + 应用（幂等）
node patch.mjs revert       # 还原
node patch.mjs rebuild      # A 类：同步 baseline 原版 + ORIGINAL_SHA256 后重建 golden
node patch.mjs seal         # 同上（api-session-controller 的该命令名为 seal）
```

> **当前基线：DSH `0.2.2-rc.3`（2026-11-15 升级重打）**。本机全局 DSH 已实装
> `0.2.2-rc.3`（npm `next` tag；`latest` 仍是 rc.1）。本次跨越 5 个发布（alpha.2→rc.3），
> **client 产物首次改为 minified**（chat 13,374 行 → 19 行），因此补丁锚点全面重写：
> **2 件零适配**（attachment 的 CSS 串仍在；dual-model 的 `api-session-controller` 在 host 侧、
> 产物未压缩）；**6 件改写锚点**（chat / trajectory / workspace / brand-official / conversation /
> sidebar，其中 conversation 是官方把 `gap:8px` 改成 `gap:10px`、brand-official 的实现改为
> `BrandWordmark`）；**sidebar 5 条 → 4 条**（官方已自带 `portal:drawer`，1 条退役）；
> **settings-models 整件退役**（官方重写该页：`editing` 从 `Map<index>` 改单目标、`reindexOnRemove`
> 删除、locale 扩到 8+ 种 —— 「逐模型测试连通性」的 index 口径状态失效；按「宁可退役、不半改」处理，
> 设置页恢复官方原样；**同日晚已由 `plugins/dsh-model-probe` 注册官方 `settings.models.footer`
> 扩展区恢复「连通性测试」**，不改官方文件 ⇒ 免疫后续升级）；**`cordis-host-runner`** 保持退役。
> `patch-live-audit`：**11 目标 / 10 件在册全 patched**（0 未生效 / 0 未安装）。
> **判据教训（新增）**：minified 产物下「锚点原文」不再稳定 —— 锚点必须按**产物形态**书写
> （无缩进、字符串多为反引号、`/* @__PURE__ */` 等注释被剥离），且仍需 SHA-256 判据（只比 size 会误判）。
> 逐件处置与验证见 desktop `design/CHANGELOG.md`「2026-11-15」与
> `_refs/audit-0.2.2/patch-audit.md`（规划类不入库）。
>
> 历史基线记录（DSH `0.2.1-rc.5`，2026-11-01 升级重打：6 件零适配 + chat / conversation / sidebar 换基线）。
>
> 历史基线记录（DSH `0.2.0-rc.2`，2026-09-29 升级重打）。七件本体补丁当日全部重打：
> **5 件**目标文件逐字节未变（常量零改）、**chat / conversation** 换基线并回填常量、
> **sidebar** 删 1 条编辑（官方移除了品牌区那个 Tooltip）；**`cordis-host-runner` 整件退役**
> （官方 rc.2 自行实现了同一修复且更完整）。逐件处置、回归结果与「预检值被重建逐字节复现」的
> 二次印证见 desktop `design/CHANGELOG.md`「2026-09-29（续二）」；完整证据（预检方法、
> 常量回填对照表、两处失效的根因）见
> [`dsh-0.2.0-rc2-upgrade-assessment-2026-09-29.md`](../dsh-miasaki-shared-docs/dsh-platform/dsh-0.2.0-rc2-upgrade-assessment-2026-09-29.md)。
>
> 历史基线记录（DSH `0.2.0-rc.1`，2026-09-28 升级重打，`EDITS` 零改）。八件本体补丁当日
> 全部重打，逐件原版/产物 SHA 与那次 npm 死锁事故的经过见 desktop `design/CHANGELOG.md`
> 「2026-09-28（续九）」。
>
> 历史基线记录（DSH `0.1.7-rc.2`，2026-09-25 升级重打，`EDITS` 零改）。八个本体补丁当日全部重打，
> **7/7 增量与升级评估文档给出的预期值逐字节一致**，是锚点未漂移的强证据：
> attachment `45064→45175`（+111）、chat `530699→532563`（+1864）、
> conversation `712829→712954`（+125）、settings-models `186454→201924`（+15470）、
> trajectory `421649→423513`（+1864）、cordis-host-runner `102835→103592`（+757；**其 rc.2
> 原版与 alpha.2 逐字节相同**，故常量未变）、图片准入 `124151→124896`（+745，
> 见 `../dsh-miasaki-dual-model/patches/`）。
> **2026-09-28 例外（唯一一次 EDITS 非零改）**：conversation 补丁增补第二条规则修
> 「后台任务展开栏打不开」，产物由 `712954 / 727C86DD…` 变为 **`713019 / 668FD5F0…`**（+65）；
> 基线原版未动（仍 `712829 / 40EF6D13…`）。同日起 `verify`/`apply` 增加 **产物语法守卫**
> `assertParsable()` —— 起因是一次真实事故：替换文本里的裸引号截断了目标文件的字符串字面量，
> SHA 自证照样 PASS、页面却全量白屏（详见该补丁 README「引号纪律与语法守卫」）。
> **两个计时补丁要一起重打**才完整（同一个 `firstTokenTime` 的两处显示）。
> cordis-host-runner 是本目录里**唯一作用于 host 侧 Node 包**的补丁（其余都是浏览器 bundle）
> ——host 侧两个补丁（它 + 图片准入）**需重启 dsh 后端生效**，client 侧刷页面即生效。
>
> **升级重打的实际流程（与下方历史记录里的表述不同，已按实测修正）**：
> ① `status` 报 `unknown`（新版覆盖）→ ② 把安装目录的新版原版复制为 `baseline/*.original.js`
> 并同步 `ORIGINAL_SHA256` + `BASELINE_DSH_VERSION` → ③ `rebuild`（A 类）或 `seal`
> （api-session-controller）重建 golden 产物并回填 `PATCHED_SHA256`；B 类补丁（chat /
> conversation / trajectory / cordis-host-runner / sidebar / brand-official）**不存 patched
> 全文**，其 `verify` 在常量未同步时会以 FAIL **打印**重建 SHA，据此回填即可 → ④ `verify`
> （须 PASS）→ ⑤ `apply`。
> **`rebuild-baseline.mjs` 除 `dsh-client-ui-attachment` 外各补丁目录都有**（chat / conversation /
> settings-models / trajectory / cordis-host-runner / sidebar / brand-official；attachment 的重建
> 做在 `patch.mjs rebuild` 子命令里——功能不缺、只缺同形脚本。8 个目录 2026-09-28 实测）。旧文档中
> 「本目录不存在该命令」的表述作废——2026-09-28 起多数补丁已改用该脚本重建 baseline）。
>
> **2026-09-28 新增第七处补丁 `dsh-client-ui-sidebar`**（侧边栏头部悬浮提示 portal 化，
> 修左上角悬停提示被中栏盖住；基线即 0.1.7-rc.2，`32052→32168`（+116，6 条 JS 编辑各插一行
> `portal: true,`），产物 `655ED7D5…`；2026-09-28 已 apply 到全局安装，status=patched。
> 目录带 `rebuild-baseline.mjs`（与 chat / conversation 等兄弟补丁同型）。
>
> **2026-09-28 新增第八处补丁 `dsh-client-ui-brand-official`**（品牌徽标 HARNESS→MIASAKI，
> 客户要求「把这个改成 Miasaki」；基线即 0.1.7-rc.2，`1863→8286`（+6423，2 条 JS 编辑：
> 插入 MiasakiBrandName 组件 + 改 OfficialBrandName 返回），产物 `821DD9B3…`；
> 2026-09-28 已 apply 到全局安装，status=patched，用户实机截图确认生效。
> 目录带 `rebuild-baseline.mjs`；字标 8 path 为软依赖 primitives `BrandWordmark`
> data，升级后需按 README 第 2 步重新提取校验）。
>
> **2026-10-12 本件两次改版（品牌名区形态定稿）**：① 白天按用户「左上角改为 DSH」，
> 形态拍板为「保留鲸鱼、整块品牌名换成 DSH」—— 组件 `MiasakiBrandName` → `DshBrandName`
> （不再复刻字标与胶囊），产物 `8286→3314`、`821DD9B3…` → `6E9FFF1B…`；
> ② 当日晚用户点名「DSH字标加黑胶囊MIASAKI」（那个黑胶囊不能删）⇒ **第三版**：
> `DSH` 字标 + 官方 HARNESS 徽标的黑胶囊（内文 MIASAKI 居中），组件名
> `DshMiasakiBrandName`，产物 `3314→3927`、`6E9FFF1B…` → `250CAF78…`。
> 字标字号/基线仍按 Segoe UI 700/20px 的 cap 高 14.00 与官方字标 ink 13.99 等高推得
> （渲染自证：排版宽 41.281 ↔ 实测 41.279、ink 右 39.957 < viewBox 41.5、鲸鱼→D 间距
> 9.84 vs 官方 9.79 px）；胶囊几何取官方原样（52×14 / y 5.5 / rx 2），横向间距复刻官方
> 「字标 ink 右 → 胶囊左」7.831 ⇒ 胶囊左 47.788、viewBox 宽 100.44、胶囊中心 73.788。
> **两个历史形态**都识别为 `legacy`，`apply` 可**直接原地升级**（最老形态留档
> `.dsh-legacy-bak`、上一形态留档 `.dsh-prev-bak`）—— 该路径顺带修掉一个真缺陷：
> 对旧产物就地匹配原版锚点必然 0 命中，现改为「baseline 重建 + 两侧 SHA 自证」写入。
> 本次无头浏览器被会话环境拦（`msedge` / `chrome` 均无输出），渲染自证改用 Pillow 度量
> 交叉验证，浏览器侧留给实机刷页面确认；详见补丁 README 与设计文档。
>
> 历史基线记录（0.1.7-alpha.2 时期，2026-09-23 全量重打）：六个补丁（含 dual-model 线的图片准入
> 补丁）当日全部重打、`EDITS` 零改：settings-models（`B2D7D445…` → `9F2F1EE8…`，probe 自动选中
> 0.1.6+ 变体分支）、conversation（`38326414…` → `59A185B9…`）、trajectory / chat
> （`E64C3D03…` → `4B577822…`、`CCC14F1E…` → `1594AC3C…`）、cordis-host-runner
> （`AC73F866…` → `D3126110…`；图片准入补丁 `05DAAAF8…` → `450C25A2…`）。
> attachment 于 2026-09-23 新建并应用（`397B4947…` → `381D2676…`，2 条锚点唯一命中；
> 纯 CSS，修多图 tile 64×64 cover 方块 → 比例自适应 + contain）。
>
> 历史基线记录（0.1.5-rc.1 时期）：settings-models 于 2026-09-10 重打（`A60FD863…` → `E602C1F1…`）；
> conversation 于 2026-09-10 新建（`81314DFD…` → `D9A841DE…`）；
> trajectory / chat 于 2026-09-10 新建（`73A878B4…` → `C3485ADF…`、`4F9CFFF8…` → `BE4C68D5…`）；
> cordis-host-runner 于 2026-09-21 新建（`58EF79A0…` → `8B81500A…`）。
> 下次升级的流程（各补丁**各自独立**）：`status` 报 `unknown` → 用新版原版刷新
> `baseline/*.original.js` 与 `ORIGINAL_SHA256` → `rebuild`／`seal`（或
> `rebuild-baseline.mjs`）重建产物并按打印值回填
> `PATCHED_SHA256` → `verify` → `apply`。**注意：`rebuild-baseline.mjs` 只 `dsh-client-ui-attachment`
> 没有**——它的重建在 `patch.mjs rebuild` 子命令里（2026-09-28 逐目录实测修正；其余 7 个目录均有该脚本）。

详见各补丁各自的 README，以及
[模型设置工具包设计](../dsh-miasaki-shared-docs/cross/model-settings-toolkit-design-2026-09-07.md)、
[会话头部挤压修复设计](../dsh-miasaki-canvas/design/2026-09-10-conversation-header-crowding-fix.md)
与[首 token 计时恢复设计](design/trajectory-ttft-restore.md)。
除这些补丁外，本线对 DSH 的一切改动都在令牌层，DSH 升级不受影响。

## 三个主题

| 主题 | 概念 | 说明 |
|---|---|---|
| `pure` | 原版简约纯净 | 零覆盖，DSH 原生样貌透传（兜底主题） |
| `zafkiel` | 刻刻帝 · 永夜钟阁 | 暗夜基底 · 绯红交互 · 鎏金装饰 · 表盘水印 · 金色光标 |
| `kurkuriel` | 狂狂帝 · 白夜逆钟 | 骨白基底 · 血绯交互 · 枪铁装饰 · 破裂表盘 · 星座母题 |

切换（**2026-10-07 改版**）：**右上角窗控组里的主题头像按钮**（`.tb-theme`）→ 点击展开三主题面板
（面板向下展开、右缘与窗控组对齐）；每个主题悬浮显示各自的介绍文案（不再全部是当前主题的提示），
选择持久化于 localStorage，重启保持。面板支持点外部 / `Esc` 关闭；键盘 `Enter`/`Space` 开合、
面板内 `Enter` 选中（`aria-expanded` 同步）。

> 原先是**右下角**那颗 46px 主题悬浮球（hover 展开、带呼吸光圈）。它压住内容区右下角 —— 那正是
> 「发送 / 确认 / 连接」键的密集区，历史事故三连（ssh 抽屉确认键被压 → 弹层改居中悬浮窗 →
> 专门写一条「与球重叠为 0」的判据）。**整体退役**，切换能力并入窗控组里那颗**同源**的
> 16px 主题徽章（升格为 26px 按钮）。详见 `design/CHANGELOG.md` 2026-10-07 条。

## 应用图标（启动器图标）

**在 DSH 页面的「设置 → 外观 → 应用图标」里换掉本应用在任务栏 / 窗口 / 托盘 /
桌面与开始菜单快捷方式上的图标**，无需重建 EXE（2026-09-21 落地窗口与托盘；
**2026-10-14 起快捷方式也跟随**，appearance 线跨线消费端）。

| 项 | 说明 |
|---|---|
| 入口 | DSH 页面 设置 → **外观** → 「应用图标」→ 上传图片 / 从清单里选 / 删除 / 清除（appearance 线提供） |
| 存储 | 图片归一化成 **PNG** 落在 `~/.dsh/miasaki-appearance/avatars/`，配置记在 `~/.dsh/miasaki-appearance/config.json` 的 `avatar.source` |
| 生效面 | ① 主窗口图标（**任务栏**随之）+ **托盘**图标；② **桌面 / 开始菜单快捷方式**的图标（写 ICO + 改写 `.lnk` 的 IconLocation + 通知 shell 刷缓存）；改完 1.5s 巡检内跟随 |
| 实现 | ① `src-tauri/src/launcher_icon.rs` —— 读配置 → PNG 解码（`png` crate，零新依赖）→ 中心裁方 + 盒式降采样（≤256px）→ `window.set_icon` + `tray.set_icon`；② `src-tauri/src/shortcut_icon.rs` —— 同一份像素包成多尺寸 ICO → 改写**只指向本程序**的 `.lnk` → `SHChangeNotify` |
| 失败姿态 | 配置损坏 / 文件缺失 / 解码失败 → 一行日志 + 回退出厂图标，不阻断启动；快捷方式那一步失败**只让这一步退化**（头像与窗口/托盘照常） |
| **不含** | EXE 内嵌图标（构建期资源，只有重跑 `make-icons.mjs` + `npx tauri icon` 才能改）、页面 favicon |

契约（配置路径 / 文件名白名单 / 目录）见
[`../dsh-miasaki-shared-docs/cross/appearance-launcher-icon-2026-09-21.md`](../dsh-miasaki-shared-docs/cross/appearance-launcher-icon-2026-09-21.md)；
改契约必须同时改 appearance 线的 `lib/avatar.js`（两侧各有单测钉同一组样本）。

## 启动片头（启动视频，2026-10-05）

**在 DSH 页面的「设置 → 外观 → 启动」里选一段视频片头，桌面壳的加载页会全屏播放它** ——
这是「启动加载 2.0」纹章动效层（S4a）之上新增的视频层（L2），与软件头像同源：读同一份
appearance 配置。

| 项 | 说明 |
|---|---|
| 入口 | DSH 页面 设置 → **外观** → 「启动」→ 启动片头（选择丸）/ 片头声音（开关） |
| 片库 | 七段：**品牌**（出厂）/ 赛博朋克 / 数字角色苏醒 / 启动问题 / 深海绮梦 / 碧海清凉 / 泡沫光束 —— 视频元素叠加信息层，`object-fit: cover` 铺满 + 上下遮罩渐变过渡到主题底色 |
| 声音 | **出厂静音**；静音同时是 WebView2 autoplay 放行的前提，出声是显式选择 |
| 生效时机 | **下次启动应用时生效** —— 加载页只活在启动头几秒，刻意不做热重载 |
| 时序 | 后端就绪 ⇒ 300ms 淡出 → 进 DSH（「就绪即切」）；等待期视频播完 ⇒ 停尾帧 2s 后回落纹章层；**点击 / 任意键可跳过**（只切视频层，不干扰就绪链路） |
| 失败让路 | 启动失败 / 超时 ⇒ 视频层 ≤200ms 淡出，失败卡片优先于观感 |
| 降级链 | 系统开「减少动画效果」/ 视频解码失败 / 素材缺失 / 配置缺失或损坏 ⇒ **一层都不建**，回落既有纹章层，启动照常且不报错 |
| 「关闭」 | 与原生一致（L2 整层不注入，行为等于 2.0 现状） |
| 实现 | `src-tauri/src/boot_intro.rs` —— 启动最早瞬间读一次 `config.json` 的 `boot` 板块（**先于宿主**，故本机旧配置需由 appearance 新版迁移落盘一次）；`ui/loading.html` 的 L2 层负责播放与退场 |
| 素材 | `ui/intro/` 七段 mp4（**两种第三方许可**：前四段 BSD-3-Clause，后三段 MIT，**署名义务见 [`ui/intro/THIRD-PARTY-NOTICE.md`](ui/intro/THIRD-PARTY-NOTICE.md)**）；`scripts/extract-intro-clips.mjs --check` 按「字节数 + SHA256 前 16 位」逐段比对台账，是 `verify-all desktop` 的一项 |
| **不播排查** | 片头**没有日志**（`boot_intro.rs` 刻意「只读一次、任何失败都不播、不 panic」），只能读配置：`%USERPROFILE%\.dsh\miasaki-appearance\config.json` 的 ① **顶层 `enabled` 必须为 `true`**（外观总开关 = 第一道门，2026-10-19 用户「开屏动画不见了」即此因：开关被关、`boot.intro` 仍是 `brand`）、② `boot.intro` 必须落在七段白名单内。任一处不对都静默不播 |
| **不含** | 3080 侧 appearance「首帧启动画」（`motion.bootSplash`，独立一层，行为未变）、片头与 splash 的接力让位（实测双重片头观感后再定） |

设计与决策全文（含素材授权、就绪赛跑方案对比、验收矩阵）：[`design/2026-10-04-boot-intro-video.md`](design/2026-10-04-boot-intro-video.md)；
设置面板一侧见 [`../dsh-miasaki-appearance/README.md`](../dsh-miasaki-appearance/README.md)「启动片头（桌面壳）」。
跨线同步点（**加一段须七处同改，2026-10-08 起七处都已有测试/闸门钉住**）：appearance
`lib/config.js` 的 `INTRO_CLIPS` ↔ `client.js` 的 `INTRO_OPTIONS` ↔ `boot_intro.rs` 的 `INTRO_IDS`
↔ `ui/loading.html` 的 `IDS` ↔ `deploy-local.ps1` 的 `$introClips` ↔ 提取脚本台账（`scripts/extract-intro-clips.mjs`）
↔ `ui/intro/intro-<id>.mp4` 产物本身。

## Q 版桌宠（Codex 风格）

透明置顶小窗桌宠，随主题自动换角色：

| 主题 | 桌宠 | 素材 |
|---|---|---|
| `pure` | DS 鲸鱼娘 | `ui/pets/whale/`（deepseek-whale-pet，MIT） |
| `zafkiel` | 狂三（Q 版） | `ui/pets/kurumi/`（hatch-pet-kurumi，作者自产） |
| `kurkuriel` | 反转狂三 | `ui/pets/inverse/`（**三态立绘** idle/work/deep，不走图集；**2026-09-28 按原作造型重画**：纯白长发 + 白色军装 + 军帽金冠 + 左蓝右红异色瞳 + 右手短枪 / 左手军刀） |

- 图集兼容 Codex 宠物 V1/V2 格式（8 列 192×208，自动探测每行非空帧）；kurumi 已切全 9 行语义帧
  （idle/runRight/runLeft/wave/jump/failed/wait/run/review）。
  **whale 也接了图集（2026-09-27，v5 L0-3）**：它的 `spritesheet.png` 实测 **8 列 × 11 行**，
  此前只拆了 `idle.gif`、11 行图集**零使用**（接线缺失，不是素材缺失）；现切 **r0–r6 共 7 行 46 帧**
  （idle/runRight/runLeft/wave/jump/failed/wait，实测内嵌 +2.31 MB），whale 与 kurumi 走同一条
  行选择 / 回退链，六态姿态与散步第一次对它也可读（`deep` 强度档仍保留立绘覆盖）。
  **注意：行号是生成模板的约定、不是跨主题语义**——kurumi `r7` 是坐姿打字，whale `r7` 是站姿待机，
  连 r0 帧数都不同（6 vs 7）；故切片脚本改用**每主题行名表**（`cut-frames.mjs` 的 `ATLAS_SPECS`），
  详见 [design/pet-v5-motion-plan.md](design/pet-v5-motion-plan.md) §2.3
- **设置面板（2026-09-29 扩为 12 项；2026-10-18 ~ 10-19 续增到 16 项）**：DSH「设置 → 桌宠」，**与官方「通用设置」页同一套设计语言**
  （复用官方 UI 原语 `Switch` / `SegmentedControl` / `Button` + 官方行式规格：0.5px 分隔线 / 16px 行距 /
  14·22 标题 / 12·18 说明；配色只走 `--dsw-*` 令牌，跟着皮肤与明暗自动解析）。四组：
  · **显示与位置** —— 显示/隐藏、重置位置（也可直接拖动，位置**比例化**记忆，跨分辨率还原）；
  · **外观与行为** —— 动效强度（0.5–1.6×，统一作用于呼吸/摇摆/挤压）、气泡时长（1–10 秒）、
    不透明度（30–100%）、宠物角色（跟随主题 或 钉死某只）、鼠标穿透（自动 / 总是可点）、隐藏后（悬浮球 / 托盘 / 两者）、
    全屏时隐藏（R20-a）、音效（R20-b）、配色（P2-a，只对鲸鱼娘）、背景反差光（R20-c 重做，2026-10-19）；
  · **状态呈现** —— 六态里哪些要显示（关掉只是不呈现，桌宠停待机；心跳照常，不影响 DSH 运行）；
  · **主题联动** —— 是否随主题换角色并自动建人格会话（关掉**不删**已建会话）。
  壳侧设置存 `%APPDATA%\com.miasaki.desktop\pet-settings.json`（与 `pet.json` **刻意分开**——
  后者在拖动时高频重写，混在一起会互相覆盖）；面板改动经 hash `ps*` 字段实时传给壳。
- 交互（v3 M1，2026-09-12 重排；**R1/R2 于 2026-09-16 补窗口层**）：**拖动**移动 / **单击**「撸一下」
  跳跃+气泡（**不抢焦点**——窗口已带 `WS_EX_NOACTIVATE`，点击不会夺走前台与键盘焦点，
  在被遮挡的应用里 Ctrl+C/V 照常可用；等待审批或主窗口最小化/隐藏时单击为**唤起主窗口**）/
  **双击**挥手（250ms 去抖与单击区分；等待审批或主窗口最小化/隐藏时双击为**唤起主窗口**）/
  **右键**菜单（显示主窗口、隐藏桌宠、最小化主窗口、退出）
- **透明区域鼠标穿透**（R2，2026-09-16）：角色轮廓以外的透明像素不再拦截鼠标——10ms 轮询光标位置，
  查**当前合成缓冲**的 alpha（阈值 16，与显示逐像素一致），命中透明像素即置位 `WS_EX_TRANSPARENT`
  把点击交给下层窗口，光标回到角色本体立即恢复可点；隐藏 / 拖拽中恒不穿透（保证跟手）。
  只改扩展样式位、不重建窗口（无闪烁）；切换日志按 500 次节流。
  **抓取热区（R16，2026-10-12）**：判定外面再套一层 ±16px 膨胀（`model::grab_hit`，按 DPI 换算）——
  实机网格扫描实测：whale 主题下逐像素可点区只有 **110×180**（窗口 286×390 的 **18%**），
  抓着轮廓边上一按就**穿透到桌面**（用户报「拖不动」的直接来源之一）；膨胀后横向可抓带 110 → **142px**，
  而**窗口外与远离角色的角落仍然穿透**（不新增大块隐形挡板）。
- **隐藏态恢复入口 = 主题头像悬浮球**（2026-09-24，取代原 30px 硬编码紫圆）：桌宠隐藏后显示的是
  **当前主题的头像徽章**（`ui/icons/theme-pure|zafkiel|inverse.png`，与设置「主题」选择器同一批素材，
  编译期内嵌；**素材名 ≠ 主题名**——`kurkuriel` 用 `theme-inverse.png`）+ 主题色环（银 / 鎏金 / 破血红）
  + 外发光 + 球面左上高光 + 底部落影，56px 方窗内球面直径 38。**主题切换即换面**
  （`set_theme` → compose 比对 `dot_theme` 后重绘；冷启动直接用 `prefs.json` 里的主题，无「换脸」帧）；
  光标**悬停整体放大 1.08 并增强光晕**（离散两态，无插值动画）。
  命中判据 = 球面合成缓冲的 alpha（阈值 16，与 R2 同范式，独立 10ms 轮询）——方窗四角与发光外沿
  照样穿透，球放大后不会长出一片「隐形挡板」；`hide` 仍持久化于 `pet.json`，位置仍随桌宠拖动同步
  （M1.4 不变）。素材缺失 / 主题未知 → 回落为主题色实心球，绝不空白
- **悬浮球可拖动（R18，2026-10-17）**：按住球拖过 6px 阈值 ⇒ 球跟手移动（8ms 合帧、**直跟手无弹簧**——
  56px 入口要指哪打哪；参考实现 GarfieldZhung 同款直设位置），松手后球**留在新点**并落盘
  （`pet.json` 隐藏态改按**球心**存比例，球拖到屏幕底角重启也不搬位）；**单击（不拖）仍是恢复桌宠**，
  桌宠直接出现在球的当前位置。拖出工作区有兜底（回默认位并落盘——球是隐藏态唯一入口，
  没有托盘/面板兜底它）。捕获 / 收尾判据与主窗 R16/R17 完全同构，`pet.log` 有
  `dot drag start/end` 成对行。设计见 [design/2026-10-17-pet-drag-sprint.md](design/2026-10-17-pet-drag-sprint.md)
- **全屏自动隐藏（R20-a，2026-10-17）**：游戏 / 视频 / 演示**真全屏**盖住桌宠所在显示器时，
  桌宠自动藏起来，退出全屏回原位置出现（`pet.log` 有 `fullscreen: auto-hidden` /
  `restored` 成对行）。判据五条（`model::foreground_is_fullscreen_cover`，照搬 Coopanion
  已验证口径）：前台有效非自己、**无标题栏**（最大化的浏览器不算——防误判的核心）、
  非桌面本身（Progman/WorkerW）、同显示器、四边覆盖。瞬态规则：**不落盘、不碰 hide 标志**，
  全屏期间手动隐藏/显示以用户为准（手动显示后规则下一拍重新生效，逃逸出口 = 设置面板
  「全屏时隐藏」开关，默认开）。
- **程序化音效（R20-b，2026-10-17；P0 扩为 13 个，2026-10-18）**：音效全部由 `scripts/gen-sfx.mjs`
  在**构建期合成**（振荡器 + 噪声 + 包络 + 颤音 + 双二阶滤波，种子 PRNG 确定性，**零音频资产**——
  调音只改参数表），编译期内嵌、winmm `PlaySound(SND_MEMORY|ASYNC)` 播放。触发点：
  单击跳（jump/land 成对）、双击挥（wave）、拎起/放下（grab/drop 成对，主窗与悬浮球各有）、
  审批到来（alert 叮咚）、任务完成（done 琶音）、审批按钮点击（tick 确认）；
  **P0 新增**：摸头（pat 吱）、咬手（chomp 两声咬合）、甩出（whoosh）、撞边弹跳（bounce）、
  打哈欠（yawn）。连打后响替换前响不叠音；总开关在设置面板「音效」（默认开）。产物一致性由
  `gen-sfx.mjs --check` 进静态回归，`SFX_NAMES ↔ build.rs` 登记契约由单测钉住。设计见
  [design/2026-10-17-pet-fullscreen-sfx-sprint.md](design/2026-10-17-pet-fullscreen-sfx-sprint.md)
- **互动分级与表演动作（P0，2026-10-18）**：全部**零素材**（绘制层编舞 + 程序化音效），
  设计见 [design/2026-10-18-pet-p0-interaction-emote.md](design/2026-10-18-pet-p0-interaction-emote.md)：
  · **摸头**：光标在角色上停留约 0.5s ⇒ 点头一下 + 吱一声；
  · **咬手彩蛋**：60s 内连摸 5 次 ⇒ 桌宠**咬住光标**跟着手跑 1.2s（颤抖 + 咬合声），
    松口后 60s 冷却（摸着不放就会激发——garfield-whale 同款玩法）；
  · **Emote 动作族**：点头 / 摇头 / **转身**（镜像翻转）/ 发抖 / 跳舞 / 张望 / **睡觉**
    （23:00–07:00 深慢呼吸 + 哈欠，点击叫醒）。触发源全是本地事件：摸头→点头、咬手→发抖、
    散步撞墙→回头张望、深夜→瞌睡。**「转圈」经几何核算不做**（角色 270px 高 + 底边 pivot
    ⇒ 旋转上限 ≈3.7°，完整旋转要缩一半——旋转类动作一律 ≤3.0°，逐 DPI 单测钉死不越窗）；
  · **甩出抛掷**：快速甩动（≥600px/s）松手 ⇒ 重力飞行 + 撞边弹跳（3–4 次内停稳）；
    慢拖慢放仍走原来的松手滑停（行为不变）；飞行中按下 = 伸手接住；
  · **心情值**（会话级，不落盘）：摸+咬−甩−点+完成+、被冷落也会减——作用在
    ambient 小动作的加权（心情好多挥手、心情差多「双手合十」）与 emote 概率上。
  六态优先级不被破坏（审批/告警在场时表演让位）；命中判定零改动（查最终合成缓冲）。
- **待机变体与表情标记（P1，2026-10-18）**：同样零素材（设计见
  [design/2026-10-18-pet-p1-idle-variants-and-marks.md](design/2026-10-18-pet-p1-idle-variants-and-marks.md)）：
  · **whale 待机不重样**：ambient 行池从 `[wave, review, wait]` 扩为
    `[wave, wait, idle2–idle5]`——review 对 whale 不存在（旧池里是空转槽），
    四行站姿待机变体（双手交叠/侧身/微张双臂/尾翼差异）入池后 whale 的 idle
    小动作第一次不重样；kurumi 池不变；
  · **表情标记**：六种程序化绘制的小符号（爱心/星星/泪滴/怒纹/Zzz/感叹）浮在角色
    头顶——摸头冒爱心、五连咬手冒怒纹、任务完成冒星星、审批到来冒感叹、fleet 告警
    冒怒纹、深夜瞌睡冒 Zzz（每 3s 浮动）、心情好时 ambient 偶尔冒爱心、心情差冒泪滴。
    形状全是隐式曲线判定（心形/五角星/泪滴/斜线/线段），**零图片零字体**，弹出过冲 +
    浮动 + 淡出约 1.4s 消失；事件→标记的映射是纯函数（单测钉死「谁配谁」）。
- **鲸鱼娘配色（P2-a，2026-10-18）**：设置「外观与行为」新增**配色**行——原色 /
  樱粉 / 青碧 / 紫萄 / 暖橘 / 霜白六档（设计见
  [design/2026-10-18-pet-p2-recolor-and-expression-sheet.md](design/2026-10-18-pet-p2-recolor-and-expression-sheet.md)）。
  重着色在**加载期**做（保亮度 hue 矩阵 + 饱和度插值，预乘像素反预乘→旋转→预乘），
  运行期零开销；切设置时整份重载一次（百 ms 级，`pet.log` 留 `recolor -> N` 行）。
  **只对鲸鱼娘生效**——狂三/反转狂三的发色瞳色是角色设定，不参与换色；背景柔光的
  颜色判据采样最终画面，换色后自动跟随。表情精灵表（P2-b）**8/8 全部交付**：
  **exHappy / exAngry / exSad / exSurprise / exStarry / exSleepy / exShy / exDoubt
  八张表情帧**（bailian-gen 以我们自己的 idle 帧为参考生成 + 差异合成保留原透明底），
  whale 模式下摸头→开心笑脸、五连咬手→生气、任务完成→星星眼、审批到来→惊讶、
  心情差→难过、入睡→犯困哈欠（演完自动接回慢呼吸瞌睡）、双击挥手→害羞腮红、
  散步撞墙→疑惑问号脸，各演 1.4s；kurumi/inverse 仍落 P1 的几何符号。生成管线已
  脚本化（设计文档 §4；生成与对齐脚本留档在本地 `_refs/p2b-gen/`、**不入库**，干净 clone 不能直接重跑），
  补新表情 = 一次生成 + 一次合成 + frames.json 一行 + 映射一行。
- **背景对比柔光（R20-c，2026-10-18；2026-10-19 重做）**：桌宠颜色与身后桌面接近时（深色 whale
  配深色桌面最常见），轮廓外自动加一圈**反差光**——深色身体配浅光、浅色身体配深光。2s 一拍
  采样桌面（`backdrop.rs`：StretchBlt 降采样 + GetDIBits 平均，采样带取角色框**两侧**
  ⇒ 采到的是桌面不是桌宠自己），判据是 Rec.601 加权色距 + **回差**（防临界桌面 2s 一闪）。
  **2026-10-19 重做**（用户报「有时候会有一个白圈圈着」）：首版是预渲染的径向环 PNG 拉伸到
  角色包围盒 ⇒ 与轮廓无关的椭圆白圈；现改为**从本帧角色 alpha 轮廓生成的程序化柔光**
  （两趟可分离盒式模糊 → `ext = mask×(1-alpha)` 只在角色外显形 → 预乘 over 合成到角色下层），
  颜色取身体色的反差不刺眼变体（深身提亮 78% / 浅身压暗 25%），**零素材、零新 GDI 对象**；
  参考实现的 GPU 教训（Coopanion 用 CSS filter 整窗模糊，Mac 上常开 GPU 60–90%）同样规避。
  静态期才采/画（拖动/滑停/停靠/全屏隐藏期不画）；贴边时采样带出屏 ⇒ 不采（不猜）。
  **开关**：设置面板「外观与行为」→「背景反差光」（默认开；`PetSettings.halo` / hash `pshl`）
  ——审美类功能必须可关，这是 2026-10-19 实机报障的教训。设计见
  [design/2026-10-17-pet-fullscreen-sfx-sprint.md](design/2026-10-17-pet-fullscreen-sfx-sprint.md) §4 / §9-1
- **时段感知小动作（C，2026-10-19）**：小动作编排认**时辰**（零素材；实现为 `TimeBand`
  （Day/Evening/Night）+ `row_weight` 时段修正，设计见
  [design/2026-10-19-pet-c-time-aware-ambient.md](design/2026-10-19-pet-c-time-aware-ambient.md)）——
  白天的权重零修正（行为与升级前一字不差）；**18 点起渐静**（`wait` / `idle2` / `idle5` 这三条
  安静站姿的出现概率抬高、挥手压低）；**23:00–07:00 深夜不跳舞**（High 档改演张望），
  深夜的活跃交给睡眠系统。只改概率不改节目单：任何小动作在任何时段权重**永不为 0**
  （不会「某个时段只剩一种动作」）。表情帧刻意不入小动作池（单帧 = 完全定格，正是动效层
  在消除的死图）；「节日切换」留到后续形象批次（A 只搭架构、未实现节日；whale 无节日行，切换无对象）。
- **多形象架构（A，2026-10-19，主干道就位）**：为「鲸鱼娘换形象/换装」铺好管线，**本批只搭架构**
  （实现为 `frames.json` 前缀键 + `APPEARANCES` 字面量白名单 + hash `psapr`，设计见
  [design/2026-10-19-pet-a-appearance.md](design/2026-10-19-pet-a-appearance.md)）：
  形象清单初始只有「默认」（= 现有资产，一字不动），**首个新形象素材走生成流程**（runbook 见
  设计文档 §7）。实现要点：`frames.json` 平铺前缀键（`whale` = 默认、`whale.<name>` = 新形象
  自包含条目）+ **加载期烘焙**（切形象 = 整份重载一次，compose / 散步 / 回退链零改动）+
  只对鲸鱼娘生效 + 形象缺失/非法时**留痕并回落默认**（不空白、也不静默）+ 构建链动态发现
  （新形象素材零代码入链）。面板「形象」行**条件渲染**：只有「默认」一个选项时**不显示**
  （不做 speculative UI；做出新形象后自动出现）。设置落 `pet-settings.json` 的 `appearance`
  字段（缺字段的旧文件按默认读）。**同批修掉一个真 bug**：背景反差光的 hash 键 `pshl`
  漏登记 keep 列表 ⇒ 旧值残留拼出重复键 ⇒ **连续切换开关有时不生效**（修后每次立即生效，
  `hash-sync` 回归测钉住所有 `ps*` 管辖键）。
- **桌宠内联审批（R5 / M3.2，2026-09-16）**：审批等待时气泡升级为**含「拒绝 / 允许一次」两个按钮**
  的交互气泡（`ui/pets/approval.png`，240×84，构建期 `gen-bubbles.ps1` 出图、运行时零字体调用；
  两按钮间留 8px 间隙防误触）。点按钮 → 桌面端记单调 `seq` 并经 `eval` 派发
  `miasaki-approval-decision` → `dsh-pet-panel` 调用官方 `PendingApproval.answer('allowed-once'|'rejected')`。
  **红线**：只在用户显式点击时决策、只发这两个枚举、不做「全部允许 / 记住选择」；
  点完**先本地收起**，若 3s 内该审批仍在（未生效）则回显「需要你的批准」提示去 DSH 界面处理，
  **绝不假装成功**。拿不到官方 `key` 的审批不挂可交互气泡（身份门禁）
- **绘制层动效（L1，2026-09-28）**：呼吸 / 摇摆 / 挤压脉冲，全部在**绘制层**用变换完成、**零新素材**
  （设计见 [design/pet-v5-motion-plan.md](design/pet-v5-motion-plan.md) §3）：
  **呼吸**覆盖**全部静止姿态**（图集行 ±2px、三态立绘 ±3px，周期 3.2s；此前只有 `idle`/`wait` 会呼吸，
  其余姿态是彻底静止的死图）；**摇摆**绕**底边中心** pivot ±2°（周期 5.6s，与呼吸**错相**），
  宿主为 `idle` 与工作态 `run`，inverse 的 `idle`/`work` 立绘同样受益——
  **反转狂三此前三态全是不会动的画**；**挤压脉冲**（220ms，横向 +10% / 纵向 −15%）在 Done 庆祝
  与单击跳跃落地时各触发一次（whale 图集无 `review` 行，Done 原本只落回 idle，
  挤压正是它的零素材庆祝表达）。
  实现：`src-tauri/src/pet_native/xform.rs`（纯逻辑、无 Win32 依赖、可单测）承载变换与相位；
  `blit_center_bottom` 改为**逆向映射采样**（目标像素 → 逆变换 → 源图双线性），遍历范围取变换后的
  **外接包围盒**，基准位置按**最大**摇摆角预留余量——否则摇摆会退化成「边弹边摆」，
  且最低点会被窗口下沿切掉脚尖。
  **命中判定零改动**：R2 查的是最终合成缓冲，旋转/形变天然跟随
  （motion-plan §3.3 原列的「命中必须与绘制同批改造」是参考实现的前提，对我方**不成立**）。
  挤压期间**强制关摇摆**：两者叠加是横向最坏情况（包围盒 282px vs `WIN_W` 286，仅余 4px）。
- 自主动作（环境编排）：静止且空闲时低频随机小动作（挥手/检查/等待，偶发跳跃——表演 1.2~2.2s、
  休息 8~18s、首次 5.5s 延迟；指针按下即打断）；定时散步**按方向选行**（2026-09-27 v5 L0-1：
  向右走播 `runRight`、向左走播 `runLeft`——这 16 帧早已切好，却因 `slot_row` 丢掉 `dx` 而从未上场）；
  等待审批 / fleet 指示 / busy 工作态期间散步与小动作**停触发**（工作姿态可读，不被环境动作打断）
- **工作动态 + 权限申请提示**（v3 M2 2026-09-12 重做；**R0 2026-09-16 改为跨会话聚合**）：
  桌宠反映六态 `idle / thinking / waiting / error / done / fleet-blocked`（**thinking 于 2026-09-27
  v5 L0-2 改播 r7「坐姿敲键盘」**——此前与 idle 同姿态，「在干活」在画面上读不出来；
  该行原名为 `run`、曾被当散步播，现专属于工作态，散步改用 runRight/runLeft）
  ——**主信号 = DSH 官方契约**：
  `dsh-pet-panel` 插件读官方 `ctx.sessions`（**跨会话聚合**：任一非子代理会话 `running` = 忙，
  修掉「先完成的会话把仍在干活的顶成 idle」）+ `ctx.uiSession.pendingInteractions`
  （**遍历全部会话**找审批——切走会话后仍能看到后台会话的待审批，这是「快捷提权」的价值前提；
  随态带出工具名 + `sessionId` + 原因（截断 160 字符）+ **官方 `key`**（经 hash `petkey=` 上报，
  用于内联审批的幂等身份），并落地**身份门禁**：拿不到稳定身份的审批一律不显示，
  宁可不报也不挂一个永远等不到 resolved 的常驻态），
  1.5s 心跳写 `window.__miasakiPetPanel`。**心跳通道（P7，2026-09-26 下午）**：桌面端改经
  Tauri 事件 `miasaki-pet-heartbeat`（`plugin:event|emit`，权限来自 `core:default` 里的
  `core:event:default`，与标题栏 `start_dragging` 同一条链路）直达壳，**不再进 URL hash**
  —— 旧路径让 `petts` 每 1.5s 写一次 hash，而注入层判重对心跳永远不成立，于是 URL 每秒变
  1–2 次、WebView2 History 库涨到 **87MB / 88629 条 visits**、壳侧每 1.5s 重复注入 120KB
  脚本，用户观感就是「一直在刷新、停不下来」。浏览器/预览（无 IPC）或 emit 被拒时
  **回落写 hash**，行为与历史一致。**心跳去重（2026-09-26）**：
  `petts` 每 1.5s 必变，故壳侧按「剔除 `petts` 后的签名」区分「整份状态变了」与「只有心跳
  变了」—— 后者只刷新官方通道、跳过全部重绘类 setter（`set_mode`/`set_intensity` 自身也做
  值去重）；注入层判重同样把 `petts` 的值归一化，**只有实质状态变化才写 URL**。旧实现的
  无条件同值重设曾让 `pet.log` 涨到 **1.32 行/秒**（5 小时 156945 行），详见
  [design/CHANGELOG.md](design/CHANGELOG.md) 2026-09-26 条。**命令通道保真（同日复查 P4–P6）**：
  上一条的「心跳签名」曾把页面下发的 `cmd` 一并清掉，而 `syncHash` 从零构造 hash 也会把
  `petHashCmd` 刚写的 `cmd/seq` 在约 1ms 后抹掉 —— 命令存活窗口短于壳侧 33ms 轮询周期，
  于是「最大化状态永远未知 ⇒ 无限重问」（实测 WebView2 History 库 79170 条 URL / 87MB、
  每 1.19s 一轮三条 URL 变更，而 pet.log 里从未出现 `hash-cmd want-max`）。现在：
  `syncHash` **保真一切非自己管辖的字段**且判等顺序无关、心跳清洗**永不动 `cmd`/`seq`**、
  `want-max` 走 **window 级共享状态 + 双熔断**（10s ≤3 次 / 总量 ≤8 次），
  `on_page_load` 后 600ms/2.5s/6s 三次重推 max 状态。**复现时的取证入口是两条日志**：
  `page-load #N` 说明「导航事件有多少次」（**同文档导航也触发**，P7 实测证伪了旧的
  「只它增长 = 文档级重载」判据），`doc-boot #N` 才是「文档级重载」的判据 —— 由注入层
  `08-ready.js` 在每次文档 boot 时经事件通道打点、壳侧计数落盘，两者一起看即可区分
  「页面真被重载」与「只是 URL 在变」。此外 `on_page_load` 只在**文档级导航**（URL 不带
  fragment）时才补注入主题脚本，不再每次 hash 变化都重解析一遍 120KB。Rust `compose` 合成六态并按
  **Waiting(审批) > FleetBlocked(告警) > Error > Done > Thinking(静默守候) > Idle** 优先级
  映射立绘/气泡（`pick_state_row` 单测钉死）：waiting 强制 kurumi `wait` 行 /
  whale·inverse `work` 立绘 + **常驻"等待审批"气泡**；done 播 review 庆祝一次（气泡 10s）；
  error/告警播 `failed` 行；waiting 中**单击/双击桌宠 = 唤起主窗口**。**DOM 扫描仅为兜底**：
  官方通道 5s 无心跳（非桌面端 / 插件缺失 / 崩溃）才启用 `act=/wait=` 扫描（选择器
  `themes/src/05-sensors.js` 顶部常量区，校准 `__miasakiProbe()`）。agent 员工状态
  后续归 `dsh-miasaki-fleet/fleet-monitor/` 工作面板，不进桌宠。
- **Fleet 指示器（v2026-09-04，可选联动；2026-09-27 补配置回退）**：两种开启方式 ——
  ① 环境变量 `MIASAKI_FLEET_PULSE`；② `%LOCALAPPDATA%\miasaki\config.json` 里写
  `{"fleetPulsePath":"<绝对路径>"}`（**从开始菜单 / 资源管理器启动也生效**）。
  此前只有 ①，而它从未被任何脚本或安装步骤设置过 ⇒ 脉冲文件每分钟都在更新、桌宠却从来不读，
  这条联动等于不存在（2026-09-27 实测：用户级 / 机器级 / 进程级环境变量全为空）。两者都指向
  `dsh-miasaki-fleet/state/fleet-pulse.json`（由 fleet 侧
  `node workers/pulse/publish-pulse.mjs` 发布，契约见
  `dsh-miasaki-shared-docs/cross/ab-linkage-pulse-v2-2026-09-04.md`），桌面端
  脉冲看门狗 2s 轮询；**缺键即拒绝整份**（发布器恒写全部计数，缺键 = 生产漂移 ⇒ 指示关闭 + 日志，
  2026-10-05 起由仓库级闸门 `repo/pulse-contract` 对账两侧字段集），桌宠按 **fleet 告警(blocked/error，failed 行 + 常驻
  “需要你的批准”气泡）> DSH 等待审批 > fleet 运行中（work 立绘 + 常驻“忙碌中…”）
  > busy > intensity** 映射（**2026-09-27 订正**：本行原写「fleet 告警 > DSH 等待审批」，
  与 `pet_native/window.rs:157` 的 `st != Waiting` 守卫相反 —— 实为**等待审批优先**）；
  两处都未配置时联动静默关闭。
- 位置与角色持久化到 `%APPDATA%\com.miasaki.desktop\pet.json`（**v2，2026-09-16**：
  「**角色可见区域**中心」相对所在显示器工作区的比例 `rx/ry` + 工作区几何（作为屏幕身份）
  + 绝对坐标兜底 + 隐藏状态，原子写；**v1 文件自动读取并在下次保存时升级**）。
  恢复顺序：工作区几何完全一致 → 按比例还原并 clamp 回工作区（**分辨率/缩放变化后位置仍成立**）；
  几何已变 → 绝对坐标 + 可见性校验；都不可见 → 回默认 (1200,500)（保留隐藏设置）。
  可见性判据为「**角色可见区域 ∩ 工作区的面积占比 ≥ 25%**」——半出屏/贴边保留，完全出屏才回默认；
  旧的「窗口中心点」判据已废弃，它是 M4.1（peek 缩边）的必然坑：peek 时窗口中心在屏外，
  会被误判「不可见」而把桌宠拉回默认位置（即「桌宠丢了」回归）
- **边缘吸附与探头（v5 M4.1，2026-10-05）**：拖到屏幕边缘松手（角色可见区域距工作区边 ≤18px）
  自动吸附并保持角色距边恰 18px，停靠边记入 `pet.json`（`dock` 字段，重启即恢复吸附位）；
  吸附后静置 5 秒自动**缩边探头**（300ms 缓动滑出、常驻露出约 55% 角色宽度），
  鼠标压上或点击会**拉直**（250ms 滑出到约 82%，点击在缩边态下就是「出来」而非「撸一下」），
  光标离开再次静置则退回常驻档；探头期间有气泡（审批/告警/台词）会立即弹回吸附位、气泡完整可点；
  拖动即脱离停靠。**零绘制改动**：分层窗移出屏外的部分自然不绘制，动画只改窗口位置。
  拖动全程另有弹簧尾随（M4）：桌宠「被拽着走」、松手自然减速。实机走查判据见
  `dsh-miasaki-shared-docs/cross/smoke-test-matrix.md` §3.2.3。
  **拖动健壮性三修（R16，2026-10-12）**：① 弹簧积分改**子步推进**（任何 dt 拆 ≤8ms）+ 拖动起手重置积分时钟
  —— 原实现首拍 dt 必被夹到 100ms，`ω·dt = 1.48 > 1` ⇒ 半隐式欧拉把窗口推到目标位移的 **2.2 倍**再飘回
  （用户报的「一拖就窜」）；② 拖动补**显式鼠标捕获**（`WM_LBUTTONDOWN` 捕获 / `WM_LBUTTONUP` 统一释放 /
  `WM_CAPTURECHANGED` 兜底）—— 此前全仓零 `SetCapture`，隐式捕获丢 UP 会让 `dragged` 卡 true
  （整块矩形变成吃鼠标的挡板 + 位置永不落盘）；③ 散步触发补 `!dragged` 闸（原先只闸 `docked_edge`）。
  拖动起手 / 结束 / 中止各写一行 `pet.log`，偶发故障可现场定位。判据见 §3.2.4。
  **同批两处实机障故修复（2026-10-13，用户报「点一下就消失了，拖到屏幕边缘也消失了」）**：
  ① **边缘推飞**（E30）—— `model::dock_push_out` 原把**目标窗口位置**当**位移**叠加（`pos + dx`，
  而 `dx` 本身已是目标坐标）、且三处调用点全传**窗口局部矩形** ⇒ 吸附时窗口被多推一份「旧坐标」
  （Right 边飞出 ≈ 旧 x、Bottom 边 ≈ 旧 y，实测松手 (2241,1036) ⇒ 落盘 (2241,2068) 整窗出屏），
  现已统一为「`role` = 绝对矩形、返回目标窗口位置」，四条单测改用**非零基准**（旧四条全 `pos=(0,0)`，
  该基准下「目标」与「位移」恒等 ⇒ 夹具喂饱了缺陷），并新增「完全拖出所有工作区 ⇒ 拉回默认位置」兜底；
  ② **起手自失**（E31）—— R16 的「捕获保险」无条件重复 `SetCapture(hwnd)`，而 Windows 对**已持有捕获**
  的同一窗口会**重发 `WM_CAPTURECHANGED`** ⇒ 收尾判据 `if dragged` 刚被置 true ⇒ 起手瞬间自我收尾
  （实测 `drag aborted` 733 次 / `drag end` **0** 次，拖动实际不可用）。现两处 `SetCapture` 均加
  `GetCapture() != hwnd` 判据、收尾判据改为 `dragged && GetCapture() != hwnd`（探针实测该判据双向有效）。
- **设置入口**：DSH「设置 → 桌宠」面板（`plugins/dsh-pet-panel/`）提供：
  显示/隐藏开关、位置重置（屏幕外找回）、状态回显（面板挂载时经
  `cmd=pet-state` 请求，桌面端 eval `miasaki-pet-state` 事件回推）。
  命令走主窗口 URL hash 通道（`cmd=pet-show/pet-hide/pet-reset`），与主题联动同链路；
  非桌面端（普通浏览器打开 DSH）面板显示降级提示。
- **人格会话联动**：主题切换时自动用对应桌宠的 Agent 预设开启新会话。注入层切换
  主题时派发 `miasaki-persona-request` CustomEvent，由 `dsh-pet-panel` 插件客户端
  经官方 `ctx.remote.session.create`（0.1.2-rc.1 的 WebSocket mux 通道，2026-09-06
  从注入层 fetch 迁移）创建：映射 `pure→whale`（鲸鱼娘）/`zafkiel→kurumi`（狂三）/
  `kurkuriel→inverse`（反转狂三）；每个主题仅自动创建一次，结果记于 localStorage
  （`miasaki.petSessions`），切换回来时只提示「已建立」；新会话优先挂到当前
  workspace；RPC 不可用或预设缺失时静默降级，不影响主题切换。
  三个预设定义在 `%USERPROFILE%\.dsh\.agent-presets\{whale,kurumi,inverse}\`
  （standard 底座 + 桌宠中文人设，persona 含「入戏边界」：工具/错误/审批一律标准语气）。
  **用户侧是生成产物，不要手改**；维护材料全部在 `preset-sources/`：
  `agent.base.cordis.yml`（DSH 0.1.5 `standard` 底座全文 + 本仓库自定义，persona 行为
  `__PERSONA__` 占位符）、`*.persona.txt` / `*.preset.yml`（人设与预设元数据）、
  `apply-presets.ps1`（读模板整体生成，覆盖前留 `.bak`）、`verify-presets.cjs`
  （校验产物字段与自定义项，自带 `!!js` 标签 schema）。改人设或换底座后重跑脚本并复验。
  注：DSH 0.1.5 起 persona 拆为 `prefix`（必填）+ `suffix`（缺省即遮蔽部署级后缀），
  旧 `text` 字段已不存在。
- 悬浮主题条切换时，主窗口通过 `set_pet_mode` 命令联动宠物角色
- **主窗口拖动（V3 空白拖动）**：窗口零占位叠加后没有自绘拖动条——注入运行时在
  document 级捕获 mousedown：落在顶部 36px 内且事件路径上无「可交互元素」（复用
  Tauri 内置 drag-region 判定口径：可点击标签/contenteditable/tabindex/交互 role）
  时调 Tauri 原生 `start_dragging`（OS 级，完全跟手），双击 = 最大化/还原；
  页面按钮/页签/输入框照常点击不受影响。远程页面（http://127.0.0.1:3080）的子
  capability `remote-dsh.json` 必须授予 `core:window:allow-start-dragging`（已授），
  否则拖动手势会被插件 ACL 拒绝且无任何提示。
- **窗口控制按钮**：右上角**无壳裸键组**内最小化/最大化/关闭为统一内联 SVG 线图标（10×10 视口、
  `stroke-width 1`、`currentColor` 描边、圆头端帽 Fluent 风格，三按钮视觉重量一致；
  v4 起无底色/无边框/无毛玻璃，hover 底色只落单按钮——Win11 原生同款），
  最大化后按钮自动切换为「还原」错位双框图标——远程页无 IPC 权限，状态由 Rust 侧
  `on_window_event`（Resized，150ms 防抖）经 eval 派发 `miasaki-max-state` CustomEvent
  驱动，页面加载后延迟补推、页面经 hash `cmd=want-max` 可请求重推；双击顶部空白 /
  Win+↑ 等系统路径同样同步；非 Tauri 环境（浏览器调试预览）点击时本地翻转兜底。
- **标题栏 × 主界面一体化（v3 零占位叠加 → v4 去胶囊 · 无壳裸键）**：系统标题栏移除
  （`decorations(false)`）后，桌面壳对 DSH 页面**零布局侵入**——无 32px 顶带、无下推、
  无卡片，页面从 y=0 起渲染，顶部控件（会话头「对话/轨迹/用量」页签、Session 日志等）
  位置与 web 端完全一致；窗控三键以**无壳裸键**直接落在右上角（v3 的悬浮胶囊外壳已删：
  无底色/无边框/无毛玻璃/padding，观感接近标准无边框应用；**主题头像按钮**（2026-10-07 由 16px
  静态徽章 `.tb-brand` 升格：26×26 热区、点击开合主题面板，见上节「三个主题」；仍是启动页
  唯一主题标识 —— 徽章形态由用户 2026-09-06 拍板）在按钮组里、终端键右侧），hover 底色只落在单按钮上
  （Win11 原生同款，关闭键 hover 红底）。**唯一页面级调整 = 右上角安全区让位**（2026-09-10
  晚重写；**2026-09-27 实机重叠事件后订正取值口径**）：裸键组实测宽 **110px**（2026-10-07 起 —
  主题按钮 26 + 三键 26×3 + gap 2×3；此前的 16px 徽章形态是 108），加 `right:8px` 后恒占
  距窗口右缘 `[8,118]px`；sidebar 线的终端键插进组首位后组宽 **138px** ⇒ 占 `[8,146]px`。
  让位量 `--ms-titlebar-reserve` 自 2026-09-27 起由壳的 `ResizeObserver` 观测 `.tb-group` 实宽
  **自动计算**（组宽 + 8 + 12），静态兜底取**注入形态上界** `156px` —— 兜底是「无人写」时的最后
  防线，**宁多勿少**：按「无终端键」取 128px 时，sidebar 插键后安全线整整少让一格（28px），官方
  「打开右侧边栏」ExpandButton 会压住终端键（2026-09-27 用户报障的实机现象）。让位按**恒存锚点**：
  折叠态的「打开右侧边栏」（`[data-conversation-header-corner]`，其官方
  `margin-right:-16px` 需归零）与展开态的面板 chrome 全屏/收起两键
  （`[data-dockkit-strip-chrome]`，只在分栏最右一格渲染）；裸键组 `top:11px` 使其中心与官方
  控件同落在 24px 水平线上。旧规则 `header:has([role="tablist"]){padding-right:118px}` 已废
  （依赖仅在多 view tab 时才渲染的 `role=tablist`，单 tab 会话下整条失效）。命令链/拖动/
  最大化同步与 v3 相同：hash `cmd=min/max/close`
  → Rust watchdog；双击顶部空白 / Win+↑ 等系统路径同样同步；裸键组仍在
  `#miasaki-titlebar` 内，拖动排除自动生效。底座仍为
  **Win11 Mica**（DWM 直调 `DWMWA_SYSTEMBACKDROP_TYPE`，窗口底透明），`.shadow(true)`
  恢复圆角/阴影/描边；Mica 不可用（Win10）时回退主题实色底，pure 保持原版实色。
- **顶部安全区让位（2026-09-29）**：让位到此分**两个方向** —— 横向
  `--ms-titlebar-reserve`（官方会话头 / dockkit strip 让开窗控组，见上），纵向
  `--ms-titlebar-clearance`（官方**页面级**标题行**整行下移一格**）。后者由来：插件页
  `.X_2TxG_pageHead`（「＋ 添加插件」）与日程页 `.t-XoWW_pageHeading` 的右侧动作区落在窗控带
  `y[11,37]` 里，实测与窗控组重叠 **10px 高 × 71px 宽**（2026-09-29 用户截图报障）。
  取值 = 窗控带下沿（11+26=37）+ 呼吸位 12 − 官方页头自有 `padding-top` 28 = **21px**，用
  `margin-top` **叠加**下发（不覆写官方 padding：官方调值自动跟随，失败面只是「多让一点」）。
  官方对这两处本来就有让位，但只写在 `[data-platform=darwin]` 分支，Windows 侧官方走原生边框
  或 `[data-windows-titlebar]` 的整帧 `padding-top` —— 零占位壳都不适用，故由壳补这一格。
  选择器用 `_pageHead` **子串**（CSS Module 前缀随版本变、后缀才稳，与 `_headerActions`
  同口径；`_pageHead` 同时命中 `_pageHeading`）。无壳直开页面时该变量不存在 ⇒ 规则不生效，
  与官方逐像素一致。算术闸门见 `themes/test/contract.test.js`，实机判据见
  `scripts/verify-themes.mjs` §6.6 与 `dsh-miasaki-shared-docs/cross/smoke-test-matrix.md` §3.1 / E10。
- 气泡台词为**构建期预渲染**的位图帧（`ui/pets/bubbles.png`，20 帧：17 台词 + 3 状态帧
  「忙碌中…/等待审批/需要你的批准」），运行时零 GDI 字体调用：
  Windows 11 的 GDI 字体在多线程（WebView2 + 桌宠线程）并发使用时存在已知堆损坏，`CreateFontW`
  会确定性崩溃（gdi32full!CreateFontW+0xA3 / 0xC0000005）。**修改台词池（`src/pet_native.rs`
  的 `quote_pool`）后必须重新生成**：`powershell -File scripts/gen-bubbles.ps1`（无 PowerShell 5
  时用 `pwsh`）

## 拖拽上传附件到会话（2026-09-22 定稿，已实施）

- **症状**：桌面端把文件拖进主窗口**静默无效果**（光标显示 copy、松手无反应）——
  同一 DSH 在普通浏览器里打开则一切正常（官方本就有拖放上传）。
- **根因**：Tauri（tauri-runtime-wry）**默认注册 drag-drop handler**，在 Windows 上先
  `SetAllowExternalDrop(false)` 关掉 WebView2 自身外部拖放、再 `RegisterDragDrop`
  把文件拖放拦进 OLE 层、转成 `tauri://drag-drop` 窗口事件；本壳无人监听 ⇒ drop
  静默丢失。官方 Web 侧的拖放上传链路（`dsh-client-ui-attachment` 的 document 级
  DnD + `DropOverlay` 遮罩 + `dsh-client-file-upload` 流式上传）毫发无损——只是
  **被拦在壳外**，碰不到。
- **修法**：主窗 builder 一行 `.disable_drag_drop_handler()`（tauri 官方注释：
  Windows 上用 HTML5 DnD 的必要条件）让拖放直达页面，官方链路全量复用；**配套
  注入层安全网** `themes/src/09-dropguard.js`——官方监听只活在对话视图，其余页面
  （轨迹 / 用量 / 设置 / 启动页）drop 落空会触发浏览器默认 `file://` 导航炸掉 SPA，
  安全网只拦文件拖放、官方已消费（`defaultPrevented`）的 drop 精准让位。
- **不含**：loading 页拖文件排队自动附、自建限额判定（单一事实源在官方
  `intakeFiles`）、Rust 侧 OLE 事件桥（仅作实机失败时的退路）。

**现状（2026-10-05 复核）**：修法与安全网**均已落地** —— 窗口 builder 带
`.disable_drag_drop_handler()`（`src-tauri/src/main.rs`），`themes/src/09-dropguard.js` 已在
`MANIFEST.json` 的 order 内并随 `build-init.mjs` 进 `injected/theme-init.js`（`verify-all desktop`
的 `test dropguard` 四项钉住形态与三判据）。**实机验收十项仍未走查**（判据见
`design/drag-drop-attachment-upload.md` §6 与验收矩阵 E15）。

设计：`design/drag-drop-attachment-upload.md`（根因证据链 / 方案选型 / 行为规格 /
实机验收十项）。

## 目录

```
desktop/
├─ ui/loading.html           # 本地唤醒页（探活/拉起状态 + 重试 + 随主题换肤/统一标题栏）
├─ ui/intro/                 # 视频片头素材：七段 mp4（前四段 BSD-3 / 后三段 MIT，署名见
│                            #   THIRD-PARTY-NOTICE.md；台账闸门 = extract-intro-clips.mjs --check）
├─ themes/                   # 主题源（原创设计）
│  ├─ pure.css / zafkiel.css / kurkuriel.css
│  ├─ src/                   # 注入运行时分片（9 片，按 MANIFEST.json 拼接；改这里）
│  │                         #   （00-boot.js 含 DSH 鉴权 cookie 注入：dsh 后端重启后
│  │                         #    旧 cookie 失效黑屏时自动重签并重载，见 CHANGELOG 2026-09-05）
│  └─ runtime.js             # legacy 回退源（build-init 缺 src/ 时使用）
├─ plugins/dsh-pet-panel/        # DSH web profile bundle：桌宠设置面板（设置 → 桌宠）
├─ plugins/dsh-session-log-move/ # DSH web profile bundle：会话日志下载入口迁移（主界面 → 轨迹页搜索栏左侧，见下）
├─ plugins/dsh-model-probe/      # DSH web profile bundle：模型连通性真实探测（host + client 半，官方「模型」页底部 `settings.models.footer`「连通性测试」扩展区，见下）
├─ plugins/dsh-computer-use/     # DSH profile bundle：Computer Use GUI 工具（桌宠 v4 能力底座；上游 orb 移植 + 本地重构建，产物入库，见该目录 README）
├─ scripts/build-init.mjs    # 打包内联 + 令牌完备性强制校验
├─ scripts/diff-tokens.mjs   # 令牌漂移报告（`npm run tokens:diff`，只告警不阻塞）
├─ scripts/smoke-test.ps1    # 冒烟测试（§0b 启动失败三用例预检：dsh 未安装/端口占用/单实例）
├─ scripts/deploy-local.ps1  # 构建产物同步到系统目录（`npm run deploy`；用户目录下的 exe 在本机必被降权）
├─ scripts/check-deploy-guard.mjs # 部署脚本自宿主防护契约闸门（2026-10-17 两次闪退事故；verify-all desktop 项）
├─ scripts/extract-intro-clips.mjs # 片头素材提取与台账校验（`--check` = 字节数 + SHA256 前 16 位逐段比对）
├─ scripts/make-icons.mjs    # 主题徽章 + 应用图标生成（app 图标为圆角 24% 边长，重生成后跑 `npx tauri icon src-tauri/app-icon-source.png`）
├─ scripts/gen-bubbles.ps1   # 气泡位图：台词精灵表 `bubbles.png` + 审批气泡 `approval.png`（预渲染，规避 GDI 字体崩溃）
└─ src-tauri/
   ├─ src/main.rs            # 启动器：单实例/探活 3080/拉起 dsh 后端（专属 profile miasaki）/导航 + 后端存活看门狗 + fleet 脉冲看门狗
   ├─ src/launcher_icon.rs   # 应用图标 → 窗口/托盘图标（读 appearance 线配置，1.5s 巡检跟随）
   ├─ src/shortcut_icon.rs   # 应用图标 → 桌面/开始菜单快捷方式（ICO + 改写 .lnk + 通知 shell，2026-10-14）
   ├─ src/boot_intro.rs      # 启动片头 → 加载页 L2 层（同读 appearance 配置 `boot` 板块，启动最早读一次、不轮询）
   ├─ src/pet_native.rs      # 桌宠 facade（共享类型 + NativePet API；实现见 pet_native/ 子模块）
   ├─ src/pet_native/backdrop.rs # 桌面背景采样 + 轮廓柔光（R20-c；2s 一拍、失败即清理 GDI 对象）
   ├─ src/pet_native/marks.rs # 表情标记程序化绘制（P1；隐式曲线符号，零图片零字体）
   ├─ src/pet_native/xform.rs # 绘制变换与动效相位（纯逻辑、无 Win32 依赖；pet-v5 M1–M3 的数学层）
   ├─ injected/theme-init.js # 构建产物（include_str! 注入，勿手改）
   └─ capabilities/          # 最小权限（core:default）
```

> **用量统计已迁出本线（2026-09-26）**：`dsh-token-monitor`（会话「用量」Tab + 侧栏脚部
> 「用量统计」→ 全局浮窗）原为本线内置插件，现独立成第八线
> [`../dsh-miasaki-usage/`](../dsh-miasaki-usage/)。它是**纯官方契约、零 miasaki 耦合**的
> 插件（host 半只用官方 `webServer` / `llm/stream` / `tools/result` / `sessionProjections` /
> `tokenMeter` / `sessionQuery`，client 半只用官方三个槽位），因此能单独装进隔离后的官方
> 桌面端 profile —— 官方桌面端现在只挂这一条，即可获得完整用量统计。搬迁理由、装法
> （`link:`）与验证见该线 `README.md` 与 `design/CHANGELOG.md`。

## DSH 插件：免费模型池 → **已迁出本线**（2026-09-28）

> **本插件已于 2026-09-28 迁出桌面端线，独立成第九线 [`../dsh-miasaki-free-model/`](../dsh-miasaki-free-model/)**，
> 同批**更名**（`dsh-free-model-pool` → `@miasaki/dsh-free-model`、路由前缀 `/freepool-api/*` →
> `/freemodel-api/*`、槽 id `free-model-pool` → `free-model`）并**补上路由信任围栏**（`lib/trust.js`）。
> 本线插件数 5 → 4。理由（职责不属于桌面壳 + 名字装不下"多来源"新定位 + 一条真实安全债）与完整
> 变更记录见 [`../dsh-miasaki-free-model/design/CHANGELOG.md`](../dsh-miasaki-free-model/design/CHANGELOG.md)；
> 后续路线（M1–M4）见跨线规划
> [`../dsh-miasaki-shared-docs/cross/free-model-unified-page-2026-09-28.md`](../dsh-miasaki-shared-docs/cross/free-model-unified-page-2026-09-28.md)。
>
> 以下保留迁出前的行为要点，供本线历史记录对照 —— **这些描述自 2026-09-28 起由新线维护**：

> **官方 dsh 0.1.2-rc.1 适配（2026-09-05）**：四个插件与 `@miasaki/dsh-canvas` 已核对
> 并跟进官方 0.1.2 插件 API（peerDeps 对齐 `^0.1.2-rc.1`，canvas 清理已消失的
> `dsh-client-runtime` 依赖声明）。注意 0.1.2 的 `llm-pi-ai` 配置校验收紧：
> `settings.yaml` 里模型 id 不在官方 catalog 的平台必须显式声明 `api` 与 `baseURL`
> 才能整节通过校验（否则整节失效、免费模型池平台列表为空）。适配细节与排查记录见
> `design/CHANGELOG.md`。
>
> 检出免费模型并给出能力画像与适用性决策。**2026-09-22 起面板挂「设置 → 模型」页底部**
> （`settings.models.footer`，id `free-model`；该槽经 2026-09-28 核查为**官方原生**、并非
> 模型页补丁所造 —— 迁出前的注释把它归因给补丁，是错的）；该槽尚未声明时回退自有
> `settings.section` 栏，两个目标互斥、失败日志只记一次（v0.3.0）：

以下为**迁出前的原文照录**（2026-09-28 之前的状态，最新描述在新线 README）：

- **多平台扫描**：扫描 `llm-pi-ai.providers` 中**带 baseURL 的全部 OpenAI 兼容平台**（OpenRouter、
  自建网关、微信 chatapi 等），一个面板统一管理；新增平台只需在设置 → 模型页配置，
  面板自动出现，零插件改动。
- **免费判定（分层）**：`:free` 后缀 → 定价字段全零 → 名称含「免费/free」；三者任一命中即收录，
  每个模型标注命中依据与警告（预览模型随时下线、缺 tool_choice 需实测等）。
- **能力画像**：从端点自述（`supported_parameters` / `architecture.modality` / `reasoning` /
  上下文 / 输出上限）判定 工具调用、tool_choice、推理、编码、视觉、结构化输出、超长上下文、
  子代理可用性（门槛 = tools + tool_choice），产出「子代理可用 / 仅问答、批处理、需实测」三档 verdict。
- **决策摘要**：面板顶部给出 最佳子代理 / 编码类 / 超长上下文 / 多模态 四个快捷决策，
  子代理后端切换按钮直接使用最佳推荐。
- **写入配置**：`ctx.settings.update('llm-pi-ai', …)` 深合并写入目标平台 `models`
  （保留其他 provider 与字段），DSH 设置系统校验 schema；`/freepool-api/subagent` 重写三预设
  `tool-subagent` / `tool-subagent-fork` 的 `agentOptions`（provider 必须是已登记路由键）。
- **settings 读取双轨（v0.3.1，2026-09-23）**：DSH 0.1.7 重写设置机制，`ctx.settings.get(ns)`
  在全树移除（服务还在、`inject: ['settings']` 仍过得去），读取改走 `describe()`
  （profile 条目 Config 投影，`ns` = 条目 id）。`lib/settings-read.js` 按 `typeof get`
  探针双轨：≤0.1.6 走 `get`、0.1.7+ 走 `describe`，写路径两代同名同义（`update` 深合并，
  0.1.7 只受理 volatile 字段——`providers` 正是）。不双轨时 0.1.7 上面板整块报
  `ctx.settings.get is not a function`（线上实测）；配套评估见 shared-docs
  `dsh-0.1.7-upgrade-assessment-2026-09-23.md` §7.4。

~~安装（host 重启后生效）：`plugins/dsh-free-model-pool` 为 `file:` 依赖，被
`%USERPROFILE%\.dsh\profiles\web\package.json` 的 `dsh.profile.bundles` 引用；修改源码后需在
profile 目录 `pnpm install` 并把 `lib/*` 同步到 `node_modules`（pnpm file: store 缓存会滞后，
务必核对文件哈希）。client bundle 为手写 `window.__ModuleLoader__.load` 格式（本机无 tsdown），
勿用 JSX；面板经同源 `/freepool-api/*` JSON 路由与 host 通信（client bundle 无 `host.call`）。~~
**安装方式已随迁线改变**：新线包名 `@miasaki/dsh-free-model`、装法 `file:` → `link:`，
见 [`../dsh-miasaki-free-model/README.md`](../dsh-miasaki-free-model/README.md) §安装。
（client bundle 仍是手写 `window.__ModuleLoader__.load`、勿用 JSX 的约束不变。）

## DSH 插件：桌宠设置面板（`plugins/dsh-pet-panel/`）

桌宠的配置入口，挂在 DSH「设置 → 桌宠」（`settings.section`，order 26）：

- **显示 / 隐藏开关**：桌面端原生分层窗口的显隐控制，状态持久化（pet.json `hide`），
  重启保持；隐藏后以**主题头像悬浮球**（当前主题头像 + 主题色环/外发光，悬停放大）作为恢复入口，
  点击即显示。
- **位置重置**：一键回到默认位置 (1200, 500) —— 桌宠被拖丢到屏幕外 / 拔掉副屏后找回。
- **状态回显**：面板挂载时发 `cmd=pet-state`，桌面端 eval `miasaki-pet-state`
  CustomEvent 回推当前 `hidden`，与显示/隐藏联动保持同步。
- **通信（零 host 职责）**：面板命令经主窗口 URL hash 通道
  （`#…&cmd=pet-show|pet-hide|pet-reset|pet-state&seq=…`，`history.replaceState`
  不触发刷新），由桌面端 hash watchdog 轮询执行（**基准 150ms**；拖窗期间自动提速至 33ms
  保证跟手；单次取用 ≥250ms 或连续失败则退避至 1000ms —— 见 CHANGELOG 2026-09-10(深夜·续)）；
  host 侧 `lib/index.js` 为空壳。
- **降级**：非桌面端（普通浏览器打开 DSH，无 `window.__MIASAKI_BOOTED__`）面板提示
  命令不会生效，不阻断设置页。
- **排版**：整页照官方「通用设置」页规格 —— 行 = `FontSizeRow.row`（0.5px 分隔线 + 16px 行距）、
  行标题 14/22/400、说明 12/18；**分组标题（显示与位置 / 外观与行为 / 状态呈现 / 主题联动）
  16/24/500**（官方 models `.title` 取值；2026-10-07 由 14/22/500 提档 —— 与行标题同字号时
  整页看不出分组）。控件一律走官方 primitives（`Switch` / `SegmentedControl` / `Button`），
  配色只走 `--dsw-*` 令牌。

安装：同免费模型池 —— profile `package.json` 的 `dependencies` + `dsh.profile.bundles`
加 `dsh-pet-panel`（**`link:` 依赖，不是 `file:`** —— 2026-09-29 实测：`file:` 装的是快照，
改源码后重启也不生效且不报错），profile 目录 `pnpm install` 后核对
`(Get-Item <profile>\node_modules\dsh-pet-panel).LinkType` 为 `Junction`；host 重启后生效。

## DSH 插件：会话日志下载入口迁移（`plugins/dsh-session-log-move/`）

把「Session 日志」下载按钮从**主界面会话头部**迁移到**轨迹页工具栏搜索栏左侧**：

- **主界面隐藏**：DOM 层 `display:none`（`[class*="sessionLogButton"]` 子串锚点，卸载时
  还原 display）。**2026-09-26 起 slot 路线已删**：向
  `conversation.session.header.utilities` 注册同 id（`session-log-download`）做替换，
  自 DSH 0.1.5-rc.1 起**永远冲突**（官方 `@deepseek-ai/dsh-session-log-export` 已自行注册
  该 id），且 0.1.7 的槽声明是**多级异步链**（`conversation` 自己也在等父槽），插件 apply
  时的同步 register 必然抢跑 —— 两者叠加只会留下 `slot … is not declared` 的启动噪声
  （v0.1.2 删掉该死路；含 `dsh.client.inject` 的弯路一并回退）。
  **另注（0.1.7-rc.2 实测）**：官方已把该入口收进会话头「**更多操作 ⋯**」菜单
  （`aria-label="更多操作"` 的 Menu 锚点，菜单内「下载 Session 日志」），头部不再有胶囊
  —— `[class*="sessionLogButton"]` 在 0.1.7 全库零命中。故 DOM 隐藏保留为**无害兜底**
  （旧版 DSH 仍有对象），本插件当前的有效职责是**轨迹页注入**；
- **轨迹页注入**：`[role=toolbar]` 内搜索框容器左侧插入同功能按钮（toolbar 无官方 slot，
  DOM 注入 + MutationObserver + 500ms 重试兜底约 30s，重渲染冲掉自动补挂）；
- **下载链路**：复用官方 `sessionLogDownload` 服务（缺失降级 `<a download>` 触发
  `/api/session.export?sessionId=…&includeDescendants=true` 流式下载）；
- **反馈**：按钮内联文案（准备中 / 已开始下载 / 下载失败，重试）自动复位；
- 全部副作用挂 `ctx.effect` disposer，停用即完全复原。host 半空壳无职责。

先行动态插件验证（2026-09-07）通过后按此形态固化；设计见
`design/session-log-download-relocate.md`，安装同 token-monitor profile bundle。
**注意（2026-09-26 教训 → 2026-10-05 更新）**：本插件此前在 profile 里是 `file:` 依赖（快照复制，
**不会自动跟随源码**）——当时改完源码要手工同步 `~/.dsh/profiles/<名>/node_modules/dsh-session-log-move/`
下的副本。**现已全线改 `link:`（2026-09-29）**：`miasaki` 与 `web` 两个 profile 实测该目录
`LinkType=Junction` → 指向仓内源码 ⇒ **改完源码只需重启 host，不要再手工同步**。
回归：`verify-all desktop` 新增 3 项（两入口语法 + `test/contract.test.js` 4 例，
钉住「不再依赖槽声明 + DOM 路径完整」）。

## DSH 插件：模型连通性探测（`plugins/dsh-model-probe/`）

模型连通性的**真实可用性探测**（host + client 半）。client 半注册官方 `settings.models.footer`
扩展区（官方「模型」页底部、provider 行与「添加」控件之后；`replaceRisk: none`、无 registrant 时整块不渲染），
列出 provider × model 并逐行/全部测试。**原 `patches/dsh-client-ui-settings-models/` 已于 2026-11-15 退役**
（官方 0.2.2 重写模型页），本插件因此成为唯一入口，且不改官方文件。本插件负责「问对的问题」。设计见 `design/model-probe-v2.md`。

**解决什么**：v1 的按钮复用官方目录探测（`GET {baseURL}/v1/models`），问的是
「网关能不能列出模型目录」，而按钮语义是「这个模型能不能用」。StepFun Step Plan
这类只兼容 `POST /v1/messages` 的订阅网关对 `/v1/models` 回 401 —— 于是**能正常对话的
模型被报成认证失败**。v2 改为发真实对话请求。

- **两段式，默认零消耗**：① 握手档发一个必然被参数校验拒绝的请求（空 `messages`），
  401/403 = key 坏（**到此结束，不产生任何生成**）；400 = 鉴权已通过。
  ② 仅在鉴权通过后才发 `max_tokens: 1` 的生成请求确认端到端可用。
- **结果六分类**：`ok`（附耗时）/ `unauthorized` / `model-missing` / `quota` /
  `rate-limited` / `timeout` / `unreachable` / `bad-request` / `server-error` /
  `unknown` / `unsupported` / `no-credential` / `no-endpoint` / `no-model`。
  host 只回稳定 `kind`，文案在客户端本地化（中英各一份）。
- **协议覆盖**：`anthropic-messages`（`POST {root}/v1/messages`，与对话路径同规则）、
  `openai-completions`、`openai-responses`；其余协议明确回 `unsupported`。
- **凭据边界（2026-10-20 安全批，monkeyscan bca30）**：表单临时 key →
  `credentials.resolve(apiKeyEnv)` → 进程环境变量；**key 永不回传**（`detail` 两遍脱敏）。
  **已存凭据只发给与 profile 同源的端点**：请求体自定义 `baseURL` 时必须显式提供 key，
  否则回 `no-credential` 且不发请求（防止把已存 key 外发到任意 URL）。
- **settings 读取双轨（v0.2.1，2026-09-23）**：已保存行的 `baseURL` / `api` /
  `apiKeyEnv` 从 `llm-pi-ai` 配置解析（请求体只带草稿值）。DSH 0.1.7 移除
  `ctx.settings.get(ns)` 后改走 `describe()`（profile 条目 Config 投影）；
  `lib/settings-read.js` 按 `typeof get` 探针双轨（≤0.1.6 走 `get`、0.1.7+ 走
  `describe`）。不双轨时 0.1.7 上已保存行的探测静默退化成 no-credential /
  no-endpoint（线上实测）；配套评估见 shared-docs
  `dsh-0.1.7-upgrade-assessment-2026-09-23.md` §7.4。
- **信任栅栏（2026-10-20 安全批）**：两层 —— ① `connection.requestRejection` 逐请求准入
  （与内核 `/api` 同级，401/403 直接拒、connection 缺失时回落结构层）；② 结构层
  Host / Origin / `sec-fetch-site` 三层 + **Origin 显式端口必须等于 Host 端口**
  （`cross-port-origin`；Chromium 剥端口场景按 hostname 判定保持兼容）。
- **无副作用**：除一次极小模型调用外不改配置、不写文件。
- **降级（2026-11-15 起）**：本插件是测试区**唯一入口**（旧 settings-models 补丁已退役）。
  host 半未装或 host 未重启时，client 半的 `GET /model-probe-api/models` 404 ⇒ 测试区显示
  **可读失败 + 重试**（不是空白、也不是静默消失）；`llm` 服务缺失时枚举为空并显式提示「未配置平台」。

路由：`POST /model-probe-api/probe`、`GET /model-probe-api/health`、`GET /model-probe-api/models`
（2026-11-15 新增：provider × model 枚举，数据源为官方 `llm` 的 `listProviders()` × `listModels()`）、
`POST /model-probe-api/capabilities`（v0.2.0 批量能力查询：读 `llm.resolveModelInfo`，
零提供商请求、不需要凭据，供模型页能力徽标；`llm` 缺失或 404 时徽标静默缺席）。

安装：同其它 profile bundle —— `%USERPROFILE%\.dsh\profiles\web\package.json` 的
`dependencies` + `dsh.profile.bundles` 加 `dsh-model-probe`（本地源码用 `link:` 依赖；
`file:` 会复制快照、不跟源码，见 2026-09-29 纪律），profile 目录 `pnpm install`，
**host 重启**后生效。

自证：`node plugins/dsh-model-probe/test/probe.test.js`（45 例：判定表单测 + 凭据边界 +
结构围栏 + connection 两层 + 路由端到端，假 fetch 不出网）+
`node plugins/dsh-model-probe/test/settings-read.test.js`（12 例：双轨 helper 契约 10 +
probeModel 存储档案解析接线 2），已并入 `node scripts/verify-all.mjs desktop`。

## 设计规范

- 总体设计与三主题规范：`design/themes.md`
- DSH 令牌面（构建校验依据）：`design/token-surface.txt`
- 启动可靠性（失败恢复页/健康标记）：`design/bootstrap-reliability.md`
- 启动加载 2.0（闪窗根治 + 内嵌启动终端日志流，2026-09-22 定稿）：`design/boot-loading-terminal.md`
- 模型连通性探测 v2（两段式探测 / 分类表 / 降级策略）：`design/model-probe-v2.md`
- 拖拽上传附件到会话（Tauri 默认拖放拦截根因 / 一行修复 + 注入层安全网，2026-09-22 定稿）：`design/drag-drop-attachment-upload.md`

## 行为约定

- 关闭窗口 → 弹窗确认（标题栏 X / Alt+F4 / 托盘「退出」/ 桌宠「退出应用」统一入口，弹窗为三主题自绘）；
  选择「关闭应用」会**停止由桌面端拉起的 DSH 服务**（下次双击自动重新拉起）；「取消」仅收起弹窗。
  用户**手动启动**、或端口已就绪时接入的 DSH 服务不会被停止（非本应用 spawn 的后端不触碰）。
  重复触发关闭请求仅重新显示确认弹窗；仅 Alt+F4 连击（前端无响应）时兜底强制退出、后端保持运行。
- **轻量重启「重启 DSH 服务」（2026-10-12）**：停掉 DSH 后端并由壳重新拉起 ——
  **窗口不重建、标题栏/桌宠/托盘不动**，几秒后自动回到 DSH 界面。
  **耗时（2026-10-12 晚提速后）**：停机段 **约 0.1s**（提速前 2–3s）、总计 **约 3.5s**
  （提速前实测 5.8 / 6.5 / 7.0s）；剩下的**几乎全是 DSH 后端的启动硬成本**（Host + 插件树 ≈3s，
  不属本线）。每段的真实耗时都落进 `%LOCALAPPDATA%\miasaki\pet.log` 的一行
  `restart: 阶段耗时 —— 停机 … / 端口真空 … / 后端起 … / 导航 …`，下次报"慢"时先看它。
  **「退出」走同一条停机阶梯、同样受益**：点确认到窗口消失由 2–3s 降到**一瞬**。
  提速**没有拿掉任何一层保险**：软杀档不是被删掉，而是改由「目标有没有顶层窗口」这条判据决定
  （`taskkill` 不带 `/F` 就是发 `WM_CLOSE`，只有带顶层窗口的进程收得到；后端是
  `CREATE_NO_WINDOW` 起的 `node.exe`，实测 **0 个顶层窗口** ⇒ 发了也收不到、白等 1s）；
  强杀改走 **Win32 快照 + 逐进程 `TerminateProcess`**（与 `taskkill /F` 是同一个内核动作，
  实测树终止 208µs vs 同树 `taskkill /T /F` 680ms），**被系统拒绝时仍回落 `taskkill /T /F`**，
  Job Object 的兜底回收一字未动。根因取证与逐项实测见 `design/CHANGELOG.md` 2026-10-12（续三）。
  **加载画面与冷启动同源**：一样走本地 loading 页，**片头动画跟随「设置 → 外观 → 启动」里选的那一段**
  （2026-10-12 订正 —— 原先刻意在重启时不播片头，用户否掉了那条判断：两个不同的加载画面反而分不清状态；
  片头点击可跳过、「已就绪」即淡出）。
  三个入口：系统托盘菜单、桌宠右键菜单、壳主题面板（标题栏主题头像弹出的那一栏）里的同名项。
  覆盖日常改动：插件 host 半修改、profile 依赖增删、设置里标"重启后生效"的项、
  MCP 工具面重建（OpenViking 那类「服务恢复了还得新开会话」的坑，重启后端即治）。
  **不覆盖**壳自身（Rust）代码的改动 —— 那需要退出重开，或走崩溃恢复对话框里的「重启」。
  重启失败（典型成因：插件让 Host 启动失败）会停在加载页并放出「重试 / 恢复选项」，
  不会把应用卡成打不开的状态；连点只生效一次（3s 防抖）。
  **不会撞「找不到页面」**：等就绪的判据是**应用层**的（`GET /` 不再是 404 = 路由已注册），
  不是「TCP 端口可连」—— DSH 的 webserver 激活即监听、路由晚注册，只看端口会在导航时撞进
  fallback 的 404（2026-10-12 用户实测「加载结束后报找不到页面，要手动刷新」即此，已修并加回归）。
  **代价说清楚**：重启会中断**正在跑的那一轮**（流式输出 / 工具调用 / 终端进程随后端一起断）——
  会话历史与已完成轮次都在，重连后照常继续，但没跑完的那一轮需要重发。所以别在关键任务
  跑到一半时点它。
  **与「关闭应用」刻意不同**：关闭时若浏览器等外部客户端仍连着后端则保留后端不杀，
  而重启一律重启（这是"重启"二字的字面意思，也是它和关闭唯一的语义差别）。
- **后端断连自愈（2026-09-23）**：页面就绪后常驻「后端存活看门狗」（2s 探测：自拉后端进程
  存活 + 3080 端口监听）。后端意外死亡（被外部杀掉 / 撞上正在退出的旧服务 / 采用的外部后端
  退出）时自动重拉 dsh 后端，失败按 2s→30s 退避重试；文档从未加载成功过（错误页）时重拉后
  补一次重新导航，活页面则由 DSH 前端自带重连静默恢复（鉴权 cookie 持久有效，无需刷新）。
  关闭前的保险：若 3080 上仍有**本应用进程树之外的客户端**（浏览器等）连接着后端，
  关闭应用时**保留后端不杀**（探测失败按旧语义照停，最坏不劣化）——共享后端不应被
  「关桌面端」拖走，曾致浏览器页面断连（事故复盘见 CHANGELOG 2026-09-23）。
- **启动画面与 DSH 页画面统一**：loading 页与 DSH 页共用同一主题标题栏（本地页不出现主题切换条/水印），
  配色与纹章随上次选择主题（pure/zafkiel/kurkuriel）；主题偏好由 DSH 页同步持久化
  `%APPDATA%\com.miasaki.desktop\prefs.json`，下次启动注入启动画面。
- DSH 启动日志：`%LOCALAPPDATA%\miasaki\server.log`。
- 主题为「明暗锁定」：刻刻帝强制暗色、狂狂帝强制亮色、原版跟随 DSH 自身设置。
- 二次启动由单实例锁接管，只唤起已有窗口。

## 启动故障恢复

启动失败（dsh 未安装 / 端口被占用 / DSH 拉起异常）时，加载页会显示恢复动作组：

- **检查 dsh** — `where dsh` + `dsh --version` 探测结果；
- **打开终端** — 独立 cmd 窗口（可手动运行 `dsh --profile miasaki --no-open` / `netstat` 排查）；
- **打开日志目录** — `%LOCALAPPDATA%\miasaki\`（server.log / pet.log / bootstrap.json）；
- **导出诊断** — 聚合日志尾部与状态文件到 `%APPDATA%\com.miasaki.desktop\diagnostics-<ts>.txt`。

每次启动的进度落盘于 `%LOCALAPPDATA%\miasaki\bootstrap.json`（启动尝试阶段/失败原因/上次成功时间），
下次启动若上次失败会提前提示。设计：`design/bootstrap-reliability.md`（借鉴
deepseek-harness-desktop 启动恢复 + 健康标记 + 可靠性矩阵思路）。

**启动链容错加固（2026-09-23）**：

- **主窗口可见性等待与失败判定**（**2026-10-14 改版**）：窗口以 `visible(false)` 建出、由
  `on_page_load` 回调 `show()` 显示；若 WebView2 对不可见宿主的加载优化导致回调始终不触发，
  窗口将永不显示。原实现「建窗后 800ms 补一次 `show()` + 2.6s 复查判失败」**已被真机推翻**：
  两次快照都走 `is_visible()`（走 `WindowMessage` 通道**同步问主线程**），主线程一忙
  （启动期 ICO 生成 + 桌面 `.lnk` 改写，实测 3~7 秒）就双双拿到陈旧值，把正常启动判成
  「WebView2 初始化失败」并弹出恢复对话框（2026-10-13/14 共三次）。现在改为**轮询**：
  每 250ms 复查、预算 12s、每轮补一次幂等 `show()`；判失败只看两条**确定性**事实 ——
  窗口句柄被回收，或预算耗尽**且从未观察到任何页面加载**（`WEBVIEW_ALIVE`，任何 URL 都算）；
  判定前再复查一次可见性，撤销「快照早于 `show()` 生效」的最后这类误判；
- **导航失败不再静默**：`MIASAKI_REMOTE` 非法或 WebView 拒绝导航时，原实现（`expect` / `let _ =`）
  会让 release 直接 abort（`Cargo.toml` 的 `panic = "abort"`）、或让加载页永远停在
  「已就绪，正在进入…」。现统一走容错分支：落盘 + 状态栏可见反馈 + 放出「重试」按钮
  （与后端看门狗 `if let Ok(url)` 同一口径）；
- **90s 未就绪提示**：文案不再只归因端口占用，并列提示「dsh 拉起后立即退出」
  （spawn 成功 ≠ 进程存活）。

**第二轮复审修复（2026-09-23，P2-B + 三项 P3）**：

- **兜底链不再覆写预置 cookie**：`themes/src/00-boot.js` 原实现每次文档加载都用硬编码 secret
  重签 `dsh-auth-*`，会把 loading 页用 `credentials.yaml` 真 secret 预置的有效 cookie 换成
  无效值（secret 漂移时）⇒ 401 → reload → 新文档再签错 → **无限刷新**。现在：已有 cookie 则
  **按原值续写 `Max-Age`**（保留「session → 持久 cookie」升级，值一字节不动），无 cookie 时
  才用兜底 secret 签名；
- **401 熔断**：`sessionStorage` 跨文档计数，最多 reload 3 次，超限**停止重载**并在页面上
  显示可见提示（原因 + 处理指引）；到上限前先清掉已失效的 cookie，给兜底签名最后一次
  自愈机会；计数只在确认到达非 401 文档时复位；
- **兜底日志三态**：`is_visible()` 的 `Err`（窗口已销毁）与 `Ok(false)`（真不可见）不再混为一谈
  —— 2026-10-14 起 `Err` 以 `None` 进入判定（`boot_visible_verdict`），「窗口已销毁」与
  「窗口还没显示」各自处置，消除误导归因；
- **token-monitor 刷新时间戳**：全局浮窗「更新于」只在刷新**成功**后推进（失败不再谎称
  刚更新过）；
- **新增语法闸门**：`verify-all desktop` 现含 `syntax injected/theme-init.js`（注入脚本是
  每个文档都跑的代码，语法错＝实机整屏黑；分片跨片闭合，只有拼接产物能整体解析）；
- **新增行为闸门**：`themes/test/auth-cookie.test.js` 7 例 —— 从 `themes/src/00-boot.js` 的
  `@slice:auth-cookie` 段截出 IIFE，在 VM 里用假浏览器（cookie jar / sessionStorage /
  `location.reload`）驱动，钉死「已有 cookie 只按原值续期、绝不覆写」「无 cookie 不再自签
  （2026-10-20 删除兜底 secret 后）」「401 reload 有跨文档上限、超限停止并显示提示」
  「document_start 不误清计数」四条契约，另加一条源码断言防 `SECRET_B64` 回潮
  （实机复现要造 secret 漂移 + 预置失败，成本高且危险）。**区分力已双向验证**：回退覆写判据
  → 用例 1 红；把上限改成 999 → 用例 4 红；还原 → 全绿。

设计与验收见 `design/auth-cookie-prepinject.md` §2.4 / §3 / §5 第 6 条，变更记录见
`design/CHANGELOG.md` 同日「二轮复审」条。

### 鉴权 cookie 预置注入（2026-09-22 **已实施**，实机验收待用户）

**症状**：「启动后总出错，点一下刷新才能正常」——错误页是 401 纯文本页（`dsh web
authentication required; reopen the URL printed by dsh web.`）在深色窗口里的裸露渲染。
dsh 后端每次重启都有新签名 cookie，首次 `GET /` 必然 401；9-05 的「进 401 页后自动 reload」
恢复链对 `text/plain` 文档的文本检测无保证，漏检即停住。

**修法（已落地）**：cookie 签名与写入**提前到 navigate 之前**（loading 页 Web Crypto 签名 →
invoke → Rust 经 Tauri 2 cookie API 写入 3080 域，navigate 前 3s 超时等待、fail-open），
首次 `GET /` 即带有效 cookie，401 不发生；00-boot.js 的检测→reload 链降级为加固兜底
（三级文本兜底 + 四轮检查 + 跨文档熔断，且**不再覆写**预置 cookie）。secret 从
`~/.dsh/.credentials.yaml` 动态读；**2026-10-20 起删除硬编码兜底 secret：取不到 secret 就跳过
预置**（认证由官方 `/?token=` 交换兜底，见下一节）。已随 release 构建（47.8s 干净通过）替换
`dist/Miasaki.exe`。
设计与变更记录：`design/auth-cookie-prepinject.md`；验收清单见 `design/CHANGELOG.md` 同日条目。

### 硬编码兜底 secret 移除（2026-10-20，安全加固）

**背景**：`themes/src/00-boot.js` 与 `ui/loading.html` 曾各硬编码同一个 43 字符 HMAC secret
（历史运行期确为 `client-connection/browser-session.secret` 的值，且随仓库提交），用于
「没有 cookie 时自己签一枚 `dsh-auth-*`」的兜底。该值后来已与后端 secret 漂移（签出的 cookie
被 401 拒绝），但代码层面仍属 **CWE-798 硬编码凭据**：即便当前不可利用，也应按泄漏凭证处理。

**本次改动**：
- `themes/src/00-boot.js`：删除 `SECRET_B64`、`b64url`/`fromB64url`、`signFallback`；无 cookie 时
  **不再写任何 cookie**；保留「已有 cookie 按原值续写 `Max-Age`」与 401 跨文档熔断。
- `ui/loading.html`：删除 `SECRET_B64` 与回退签名；`auth_secret` IPC 返回空/失败时**跳过预置**，
  认证由 `GET /?token=…` 交换 + 服务端 `Set-Cookie`（`HttpOnly; SameSite=Strict; Max-Age=2592000`）负责。
- 行为闸门 `themes/test/auth-cookie.test.js` 同步改写，并加源码断言防 `SECRET_B64` 回潮。

**用户建议执行一次（轮换凭据，本仓库不会自动改 `~/.dsh/`）**：已提交过的 secret 视为泄漏，
建议轮换 DSH 的 `client-connection/browser-session.secret` —— 关闭桌面端后，从
`~/.dsh/.credentials.yaml` 的 `records:` 段删除 `client-connection/browser-session` 这一条
（**不要删整个文件**，那会连 LLM 凭据一起丢），DSH 下次启动会自动重新生成；或用官方 CLI 的
凭据管理入口清除该记录。轮换不影响本桌面端启动（它走官方 token 通道）；若轮换后仍遇 401，
重启桌面端并清除 `127.0.0.1:3080` 的站点 cookie 即可。

## 启动加载 2.0 · 内嵌启动终端与闪窗根治（2026-09-22 定稿：闪窗根治与视觉层已实施，日志流待 S3）

- **根治启动闪窗**：`cmd /C dsh web` 链路闪窗先归因（嫌疑矩阵 + Process Monitor 验证法），
  首选**绕开 cmd 直达 `node <bin.js> web --no-open`**（npm shim 入口解析），解析失败静默回落
  现行 cmd 链——零回归兜底；
- **启动终端内置**：dsh stdout 从「只写 server.log」改为 tee，实时进加载页——终端风日志流
  （默认折叠计数徽标 / 失败自动展开 / 环形缓冲）+ 探活→拉起→等待→就绪四阶段进度；
- **视觉升级**：三主题纹章旋转、扫描线、打字机光标（reduced-motion 全降级）；
  与失败恢复卡片 / 诊断按钮并存（日志流即失败现场）。

**现状（2026-10-05 复核）**：三项**不是同一进度**，别把整节读成待办 ——
① **闪窗根治已落地**（P9，2026-09-26：`node <bin.js> web --no-open` 直启 + `CREATE_NO_WINDOW`，
解析失败回落 cmd 链；冷启动子树取证 PASS，空跑对照排除环境噪声）；
③ **视觉层已落地**（S4a 纹章层 2026-09-24 + S4a-2 诚实计时 250ms 推进，以及 2026-10-05 的
**L2 视频片头层**，见上文「启动片头」一节）；
② **启动终端（stdout tee 日志流 + 四阶段进度）是本节唯一未实施项**（S3）—— 在它落地前，
加载页没有内嵌日志流，「失败现场即日志」这条还不成立。

设计：`design/boot-loading-terminal.md`。与之配套的 appearance 线「DSH 首帧启动画」
（3080 首帧全屏 splash，2.5s 超时兜底不挡错误页）与两线契约见
`../dsh-miasaki-shared-docs/cross/boot-loading-2026-09-22.md`。
