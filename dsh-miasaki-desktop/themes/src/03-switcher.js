  /* ---------- 悬浮切换条（全部变量带回退色，样式层异常时仍可见可用） ---------- */
  /* ---------- 主题面板：右上角窗控头像的下拉菜单（2026-10-07） ----------
   * 由来：原「右下角主题悬浮球」（`#miasaki-switcher`：fixed right/bottom 16px 的 46px 圆
   * + `::after` 呼吸光圈）压在内容区右下角 —— 那正是「发送 / 确认 / 连接」键密集区，历史上
   * 造成事故三连（ssh 贴边抽屉的连接键被压、弹层被迫改居中悬浮窗、专门写一条「与球重叠为 0」
   * 的判据）。现把切换能力并入窗控组里那颗**同源**的主题头像按钮（`.tb-theme`，DOM 见
   * 06-titlebar.js `buildTitlebar()`），球整体退役。
   *
   * 几何（关键）：面板是 `.tb-group`（`position:fixed`）的**绝对定位子元素** ⇒ 脱离 flex 流，
   * 既不吃组宽、也不影响 `.tb-group` 的 `getBoundingClientRect()` —— `--ms-titlebar-reserve`
   * 的 ResizeObserver 与契约 `chrome.bounds()` 因此**零改动**自动正确。组下沿 37px（top 11 +
   * 键高 26）+ 呼吸 8px ⇒ 面板顶 45px；头像在窗口顶部，故面板**向下**展开（旧球在底部，向上）。
   * 面板右缘贴 `.tb-group` 右缘（距窗口右缘 8px），与旧球面板的观感一致。
   *
   * ⚠ 下方 `#miasaki-titlebar .tb-group` 与 `#miasaki-titlebar .tb-btn` 两条规则是
   * `themes/test/contract.test.js` 顶部安全区**算术闸门**的取数源（正则读本文件源码文本取
   * `top` / `height`），写法与取值**不得改动** —— 改几何必须同步配平那个闸门。 */
  var SWITCHER_CSS =
    '#miasaki-theme-menu{position:absolute;top:calc(100% + 8px);right:0;display:none;' +
    'flex-direction:column;gap:4px;padding:8px;border-radius:12px;min-width:176px;' +
    'background:var(--ms-panel,#1e1a27);border:1px solid var(--ms-accent,#d9b36a);color:var(--ms-text,#e4def0);' +
    'box-shadow:0 12px 30px rgba(0,0,0,.5);z-index:1;' +
    'font-family:"Segoe UI","Microsoft YaHei",system-ui,sans-serif;user-select:none;' +
    'direction:ltr;text-align:left;}' +
    '#miasaki-theme-menu.open{display:flex;}' +
    '#miasaki-theme-menu .ms-opt{display:flex;align-items:center;gap:10px;padding:7px 10px;' +
    'border-radius:8px;cursor:pointer;}' +
    '#miasaki-theme-menu .ms-opt:hover{background:var(--ms-hover,#2a2434);}' +
    '#miasaki-theme-menu .ms-opt.active{box-shadow:inset 0 0 0 1.5px var(--ms-accent,#d9b36a);}' +
    '#miasaki-theme-menu .ms-opt:focus-visible{outline:1.5px solid var(--ms-accent,#d9b36a);outline-offset:-1.5px;}' +
    '#miasaki-theme-menu .ms-glyph{width:30px;height:30px;flex:none;border-radius:50%;' +
    'display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;' +
    'border:1px solid var(--ms-accent,#d9b36a);color:var(--ms-accent,#d9b36a);background:transparent;}' +
    '#miasaki-theme-menu .ms-name{font-size:13px;font-weight:600;}' +
    '#miasaki-theme-menu .ms-sub{font-size:11px;opacity:.62;}' +
    '#miasaki-theme-menu .ms-tip{font-size:11px;opacity:.55;padding:3px 10px 1px;max-width:200px;}' +
    // 壳级操作行（2026-10-12「重启 DSH 服务」）：排版规格与 .ms-opt 同源（30px 图标位 +
    // 13/600 主行 + 11 副行），只多一条上分隔线把它与"选主题"区分开；配色一律走
    // var(--ms-*) 并带兜底值 —— 本面板在本地页（无 DSH 令牌的环境）也要显示得出来。
    '#miasaki-theme-menu .ms-act{display:flex;align-items:center;gap:10px;padding:7px 10px;' +
    'border-radius:8px;cursor:pointer;margin-top:6px;box-shadow:inset 0 1px 0 var(--ms-border,#3a3346);}' +
    '#miasaki-theme-menu .ms-act:hover{background:var(--ms-hover,#2a2434);}' +
    '#miasaki-theme-menu .ms-act:focus-visible{outline:1.5px solid var(--ms-accent,#d9b36a);outline-offset:-1.5px;}' +
    '#miasaki-theme-menu .ms-act .ma-ico{width:30px;height:30px;flex:none;display:flex;align-items:center;' +
    'justify-content:center;font-size:16px;line-height:1;opacity:.85;}' +
    '#miasaki-theme-menu .ms-act .ma-name{font-size:13px;font-weight:600;}' +
    '#miasaki-theme-menu .ms-act .ma-sub{font-size:11px;opacity:.62;}' +
    '#miasaki-overlay{position:fixed;inset:0;z-index:99999;pointer-events:none;opacity:0;}' +
    '#miasaki-overlay.run{animation:ms-sweep .4s ease forwards;}' +
    '@keyframes ms-sweep{0%{opacity:0}45%{opacity:.85}100%{opacity:0}}' +
    '@media (prefers-reduced-motion: reduce){' +
    '#miasaki-overlay.run{animation:ms-sweep .15s ease forwards;}}' +
    '#miasaki-theme-menu .ms-bright{display:none;align-items:center;gap:6px;padding:5px 10px 2px;' +
    'border-top:1px solid var(--ms-border,#3a3243);margin-top:4px;}' +
    '#miasaki-theme-menu .ms-bright .mb-label{font-size:11px;opacity:.6;margin-right:4px;}' +
    '#miasaki-theme-menu .ms-bright .mb{width:26px;height:26px;border-radius:50%;display:flex;' +
    'align-items:center;justify-content:center;cursor:pointer;font-size:13px;' +
    'border:1px solid transparent;opacity:.55;}' +
    '#miasaki-theme-menu .ms-bright .mb:hover{background:var(--ms-hover,#2a2434);opacity:.9;}' +
    '#miasaki-theme-menu .ms-bright .mb.on{border-color:var(--ms-accent,#d9b36a);opacity:1;}' +
    '#miasaki-theme-menu .ms-bright .mb:focus-visible{outline:1.5px solid var(--ms-accent,#d9b36a);outline-offset:1px;}' +
    // 标题栏 = 零占位叠加层(V4):对 DSH 页面零布局侵入——不设色带、不推挤页面(y=0 起,
    // 页面顶部控件与 web 端同位置)。窗控三键无壳裸排右上角(去胶囊:无底色/无边框/无毛
    // 玻璃/padding),hover 底色只落在单按钮上(Win11 原生标题栏同款);标题栏容器
    // pointer-events:none,仅按钮组内子元素接收事件;拖动由 06-titlebar.js 的 document
    // 级命中判定接管(空白拖动,可点击元素一律放行)。
    '#miasaki-titlebar{position:fixed;left:0;top:0;right:0;height:0;z-index:100000;' +
    'pointer-events:none;background:transparent;' +
    'color:var(--dsw-alias-label-primary,var(--ms-text,#e4def0));font-family:"Segoe UI","Microsoft YaHei",system-ui,sans-serif;' +
    'user-select:none;-webkit-user-select:none;cursor:default;}' +
    '#miasaki-titlebar>*{pointer-events:auto;}' +
    // 按钮组纵向位置:DSH 视图控件的垂直中心落在 24~25px(会话头 titleRow = header
    // padding-top 10px + 30px 行高内居中;dockkit strip = padding-top 10px + 28px 高),
    // 故 top:11px 使 26px 裸键组中心停在 24px,与官方「展开/收起」同一条水平线;
    // 旧值 5px 会让中心停在 18px,与官方控件错开 6~7px。
    '#miasaki-titlebar .tb-group{position:fixed;top:11px;right:8px;display:flex;align-items:center;gap:2px;}' +
    // 主题头像按钮（2026-10-07）：原为不可点的 16px 裸 img（`.tb-brand`，在组里占
    // 16 + margin 2×4 = 24px）。现复用 `.tb-btn` 规格给 26×26 热区、图标 16px 居中 ⇒
    // 组宽 108 → 110（装 sidebar 终端键 136 → 138），`--ms-titlebar-reserve` 由
    // ResizeObserver 自动跟随，公式与兜底常量都不用动。
    '#miasaki-titlebar .tb-theme-avatar{width:16px;height:16px;border-radius:50%;object-fit:cover;display:block;' +
    'box-shadow:0 0 5px var(--ms-glow,rgba(217,179,106,.35));}' +
    '#miasaki-titlebar .tb-btn{width:26px;height:26px;display:flex;align-items:center;justify-content:center;' +
    'cursor:pointer;font-size:13px;border-radius:7px;color:var(--dsw-alias-label-secondary,var(--ms-text,#e4def0));' +
    'opacity:.92;transition:background .15s ease,color .15s ease;}' +
    '#miasaki-titlebar .tb-btn:hover{background:var(--dsw-alias-interactive-bg-hover,var(--ms-hover,#2a2434));' +
    'color:var(--dsw-alias-label-primary,var(--ms-accent,#d9b36a));opacity:1;}' +
    '#miasaki-titlebar .tb-btn:active{transform:scale(.94);}' +
    // 按钮图标统一 SVG 线形：同一视口/描边/端帽，消除字符字形(–/□/✕)粗细基线不一
    '#miasaki-titlebar .tb-btn svg{width:11px;height:11px;display:block;fill:none;' +
    'stroke:currentColor;stroke-width:1;stroke-linecap:round;stroke-linejoin:round;}' +
    '#miasaki-titlebar .tb-btn.tb-close:hover{background:var(--ms-danger,#c23a2e);color:#fff;opacity:1;}' +
    // ---------- 右上角安全区:官方右栏两处控件的让位(DSH 0.1.5 起) ----------
    // 窗控裸键组实测宽 = 徽章(16+4×2=24) + 三键(26×3=78) + gap(2×3=6) = 108px,加
    // right:8px 后恒占「距窗口右缘 [8,116]px、高 [11,37]px」这一带。DSH 0.1.5 官方右栏
    // 有两个控件正好落在这里,且按钮尺寸(28px)/图标(15px)都比窗控大,叠压后双方都难点:
    //   ① 折叠态的「打开侧边栏」= conversation.session.header.corner 里的 ExpandButton
    //      (只在右栏折叠时渲染);官方自带 margin-right:-16px 会把按钮推进安全区。
    //   ② 展开态的面板 chrome = dockkit strip 末端的全屏/收起两键,该 strip 官方只有
    //      padding-right:6px,按钮右缘落在距窗口右缘 6px 处 —— 与窗控几乎完全重合。
    // 旧规则只认 [role="tablist"],而该行仅在 view tab 数 >1 时渲染(官方 tabs.length>1),
    // 单 tab 会话下整条让位静默失效;且 118px 未计入 corner 的 -16px,实际只让出 102px。
    // 现在按恒存锚点让位:corner 容器(条件属性但它恒在 DOM,仅 :empty 时 display:none)
    // 与 dockkit 的 data-dockkit-strip-chrome(恒存)。后者只在 chromePaneId(分栏时最右
    // 一格)渲染,故分栏左格天然不受影响。两条让位线都落在 --ms-titlebar-reserve 上,
    // 与官方控件保持 12px 呼吸位。选择器一律带 #root 提权,压过官方 CSS Module(注入
    // 时机晚于我们,同特异性会反超)。
    //
    // ⚠ 兜底取值口径（2026-09-27 实机事件后改，勿再按「无注入键」定值）：
    // 下面这个常量是**无人写 inline 时**的最后防线，必须按「**任何可能的注入形态**」取
    // 上界，而不是按当前观测到的那一种。128px 是照**无终端键**的组宽 108 算的
    // （108+8+12）；sidebar 线的终端键插进组首位后组宽变 136 ⇒ 安全线需 156
    // （136+8+12）。2026-09-27 用户报「右侧边栏按钮和终端按钮重叠」，实机测量：官方
    // ExpandButton 图标距右缘 134.5–149.5px、终端键图标 125.5–136.5px，两者相切 ——
    // 成因正是**两个写者同时撤出**（sidebar 删掉硬编码写入**当天立即生效**，壳的自动
    // 计算要重编 exe 才生效）⇒ 变量无人写 ⇒ 回落到 128 ⇒ 少让整整一格 28px。
    // 故兜底改 156：多让 28px 只是官方控件更靠左（无功能损失），少让则必然叠压。
    //
    // 注入方契约（跨线，两条线各守一半）：
    //   ① 壳在位且版本含 06-titlebar.js 的 `watchTitlebarReserve` ⇒ 壳观测 `.tb-group`
    //      实宽自动写，**注入方一律不写**（判据用契约能力 `chrome.bounds`，不猜版本号）；
    //   ② 旧壳（无该能力）⇒ 注入方按**同源公式**（组实宽 + 8 + 12）自行补位 ——
    //      sidebar 线的 `titlebarButton.writeReserve` 是唯一实现，闸门在
    //      `dsh-miasaki-sidebar/test/titlebar-button.test.js`。
    ':root{--ms-titlebar-reserve:156px;}' +
    '#root header:has([data-conversation-header-corner]){padding-right:var(--ms-titlebar-reserve);}' +
    // 展开(推挤)时**主动撤回**让位:收起态中栏延伸到窗口右缘,窗控会压住会话头右端的
    // 展开按钮;而推挤展开时(`data-sidebar-right-panel="push"` + 官方 panel 上的
    // `data-sidebar-right-open` —— panel 用 transform:translate(100%) 移出屏幕、并未卸载,
    // 故该属性才是可靠的开合判据)窗控压的是**右栏**头部,中栏右边界已退到分栏线内,
    // 会话头再留安全区就是白空。2026-09-10 实测:展开态 `⋯` 右边界距分栏线 144px
    // (= 128 让位 + 官方 28 padding)。
    //
    // ⚠ 必须写成**覆写**,而不是"给上面那条加 :not() 门控":已经发布出去的壳二进制里嵌着
    // 上面那条**无条件**规则(include_str! 编译期内嵌),源文件改了、页面上的旧规则也不会
    // 消失;门控版在展开态"不匹配",等于没人去覆盖它,让位照旧生效(这就是上一版失效的
    // 原因)。覆写靠特异性取胜:`#root:has([a][b]) header:has([c])` = (1,3,1) > 原规则 (1,1,1)。
    // 28px 是官方 header 的 padding-right(`.wSkVaW_header{padding:10px 28px 0 20px}`),
    // 官方若改需同步此处。
    // 已知限制:浮窗模式下 panel 仍带 push+open,会被判为已展开而撤回让位 ——
    // 浮窗不占布局、中栏满宽,严格说仍应让位。浮窗是低频用法,需要时再补判据。
    // 2026-11-15(DSH 0.2.2):官方已无 `data-sidebar-right-float-host` 属性(0 命中)——
    // 该名仅作概念保留;若将来要补,判据应从 0.2.2 的 `data-dockkit-float` /
    // `data-sidebar-right-session` 里找(需实机 DOM 确认)。
    // 同批核对:`data-dockkit-strip-chrome` 在 0.2.2 **仍存在**(前端壳 dist 里仍生成),
    // 下面第 145 行的让位选择器继续有效,无需改。
    '#root:has([data-sidebar-right-panel="push"][data-sidebar-right-open]) header:has([data-conversation-header-corner]){padding-right:28px}' +
    '#root [data-conversation-header-corner]{margin-right:0;}' +
    '#root [data-sidebar-right-panel] [data-dockkit-strip-chrome]{' +
    'margin-right:calc(var(--ms-titlebar-reserve) - 6px);}' +
    // ---------- 顶部安全区:官方「页面标题行」整行下移(2026-09-29 用户报障) ----------
    // 窗控组是**零占位浮层**,纵向占 [11,37]px(top:11 + 26 键高,见上方 .tb-group/.tb-btn)。
    // 官方有两处**页面级**标题行走「左标题 + 右动作」布局,动作区右上角正落在这一带:
    //   ① 插件页 `.X_2TxG_pageHead`(标题「插件」+ 右侧「刷新 / + 添加插件」)
    //   ② 日程页 `.t-XoWW_pageHeading`(标题 + 右侧「新建」)
    // 实测(用户截图 1972×1318 @2x ⇒ 986 CSS px)「+ 添加插件」胶囊 x[845,940] y[27,59],
    // 窗控组 x[869,977] y[11,37] ⇒ 重叠 10px 高 × 71px 宽,胶囊上沿被 min 键与主题徽记压住。
    // 官方本来就有这套让位,但只在 darwin 分支:
    //   `[data-platform=darwin] .X_2TxG_pageHead{padding-top:calc(28px + var(--dsh-frame-top-clearance,0px))}`
    // (`dsh-client-ui-primitives`:「marks <html> with data-platform="darwin"; plain web never
    // sets it」⇒ Windows 侧官方走**原生边框**(dsh-desk)或 `[data-windows-titlebar]` 的**整帧
    // padding-top**(UI 自带,同样不适用于本壳的零占位形态)⇒ 这一格只能由壳补。
    // 为什么纵向而不横向:页头是「左标题 + 右动作」的**一整行**,照会话头那样让出
    // var(--ms-titlebar-reserve)(156px)会在动作区右侧留一大块空白——页面级动作本该贴右缘;
    // 整体下移一格则标题与动作仍成一行、仍贴右缘,官方 darwin 分支也是同一手法(整行下移)。
    // 取值 = 窗控带下沿(11+26=37) + 呼吸位(12,与 TB_RESERVE_GAP 同源) − 官方 pageHead
    // 自有 padding-top(28) = 21 ⇒ 动作区上沿落到 49px,离窗控带 12px。
    // 用 margin-top 而**不**覆写 padding-top:那 28px 是官方的值,叠加式让位不必抄过来,
    // 官方调大调小都自动跟随;失败面退化为「多让一点」而不是「把官方 padding 顶掉」。
    // 选择器用 `_pageHead` 子串匹配:schema CSS Module 前缀(实测 X_2TxG_ / t-XoWW_)随版本变,
    // 类名后缀才是稳定面——与上方 `_headerActions` / `_headerCorner` 同一口径;
    // `_pageHead` 同时命中 `_pageHeading`(子串),两处官方页头一并覆盖。
    // ⚠ 两个耦合点写在这里:壳若改窗控几何(上方 top:11px / .tb-btn 26px)或官方改 pageHead
    // 的 padding-top,21 这个数要同改;判据在 themes/test/contract.test.js 的算术闸门。
    ':root{--ms-titlebar-clearance:21px;}' +
    '#root [class*="_pageHead"]{margin-top:var(--ms-titlebar-clearance);}' +
    // ---------- 基线同心:会话头控件与窗控/右栏 chrome 落在同一条中心线 ----------
    // 官方两处控件的垂直中心本来就不齐:会话头 titleRow = padding-top 10px + min-height
    // 30px,28px 控件居中 ⇒ 中心 25px;而 dockkit strip(10px + 28px)与窗控组(top:11px +
    // 26px)都是 24px。收起态多看 1px 偏差,展开态因为会话头里没有可比控件而看不出来。
    // 2026-09-10 像素实测(用户截图逐控件切分):展开态全部控件 cy=19.5~20.0(齐);
    // 收起态会话头控件 cy=21.5~22.0 而窗控 cy=17.5~18.0 —— 差的 4px 里 3px 来自
    // canvas 切换器把 titleRow 撑高到 36px(已在该线收敛到 30px),余下这 1px 是官方
    // 两处的固有差,在这里补齐。仅位移不改布局:top:-1px 不参与 flex 计算,控件仍在
    // header 的 padding 内,不会被裁。
    '#root [class*="_headerActions"],#root [class*="_headerUtilities"],' +
    '#root [class*="_headerCorner"]{position:relative;top:-1px;}' +
    'html,body{height:100%;overflow:hidden;}' +
    'html,body{height:100%;overflow:hidden;}' +
    '#miasaki-theme-menu .ms-glyph img{width:24px;height:24px;border-radius:50%;object-fit:cover;display:block;}' +
    '#miasaki-aurora{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;' +
    'transition:opacity .6s ease;}' +
    '#miasaki-aurora .aur-blob{position:absolute;border-radius:50%;filter:blur(90px);' +
    'opacity:0;transition:opacity 1.2s ease;}' +
    '#miasaki-aurora .aur-a{width:52vw;height:52vw;left:-14vw;top:-18vw;}' +
    '#miasaki-aurora .aur-b{width:44vw;height:44vw;right:-12vw;top:16vw;}' +
    '#miasaki-aurora .aur-c{width:38vw;height:38vw;left:28vw;bottom:-16vw;}' +
    '#miasaki-close-mask{position:fixed;inset:0;z-index:100001;background:rgba(6,5,10,.55);' +
    'opacity:0;pointer-events:none;transition:opacity .2s ease;}' +
    '#miasaki-close-mask.on{opacity:1;pointer-events:auto;}' +
    '#miasaki-close-dialog{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);' +
    'z-index:100002;display:none;min-width:320px;max-width:430px;border-radius:12px;' +
    'padding:18px 20px 16px;background:var(--ms-panel,#1e1a27);border:1px solid var(--ms-accent,#d9b36a);' +
    'color:var(--ms-text,#e4def0);font-family:"Segoe UI","Microsoft YaHei",system-ui,sans-serif;' +
    'box-shadow:0 18px 44px rgba(0,0,0,.55);}' +
    '#miasaki-close-dialog.on{display:block;}' +
    '#miasaki-close-dialog .mc-title{font-size:14.5px;font-weight:600;margin-bottom:6px;}' +
    '#miasaki-close-dialog .mc-body{font-size:12.5px;line-height:1.65;opacity:.82;}' +
    '#miasaki-close-dialog .mc-btns{display:flex;justify-content:flex-end;gap:8px;margin-top:14px;}' +
    '#miasaki-close-dialog .mc-btn{padding:6px 16px;font-size:12.5px;border-radius:6px;cursor:pointer;' +
    'border:1px solid var(--ms-border,#3a3243);background:transparent;color:var(--ms-text,#e4def0);' +
    'font-family:inherit;letter-spacing:.04em;}' +
    '#miasaki-close-dialog .mc-btn:hover{background:var(--ms-hover,#2a2434);}' +
    '#miasaki-close-dialog .mc-btn.mc-ok{background:var(--ms-danger,#c23a2e);' +
    'border-color:var(--ms-danger,#c23a2e);color:#fff;}' +
    '#miasaki-close-dialog .mc-btn.mc-ok:hover{filter:brightness(1.08);}'

  var themeMenu = null
  var overlay = null
  var THEME_MENU_ID = 'miasaki-theme-menu'
  var menuCloseTimer = null

  /** 主题按钮（窗控组里的 `.tb-theme`）。取得点唯一，避免各处重复写字面选择器。 */
  function themeButton() {
    try { return document.querySelector('#miasaki-titlebar .tb-theme') } catch (e) { return null }
  }

  /** 面板是否展开：**以 DOM 事实为准** —— 元素变量可能指向已被页面摘掉的旧节点。 */
  function themeMenuOpen() {
    return !!(themeMenu && themeMenu.parentNode && themeMenu.classList.contains('open'))
  }

  /** 按钮态：当前主题头像 + tooltip + aria-expanded（单一写者，替换原悬浮球的球面刷新）。 */
  function syncThemeButton() {
    var btn = themeButton()
    if (!btn) return
    var img = btn.querySelector('.tb-theme-avatar')
    if (img) {
      // 清理字形兜底残留（04-deco 的 __msGlyphFallback 隐藏 img 后挂 span[data-glyph]）
      img.style.display = ''
      var g = btn.querySelector('span[data-glyph="1"]')
      if (g && g.parentNode === btn) btn.removeChild(g)
      var next = ICON_BASE + META[current].icon
      if (img.getAttribute('src') !== next) img.setAttribute('src', next)
    }
    btn.setAttribute('title', '切换主题 · 当前：' + META[current].name)
    btn.setAttribute('aria-expanded', themeMenuOpen() ? 'true' : 'false')
  }

  /** 主题态收敛：按钮（图 / 提示 / aria）+ 面板（选中项 / 提示文案 / 明暗行）。 */
  function refreshThemeMenu() {
    syncThemeButton()
    if (!themeMenu) return
    var opts = themeMenu.querySelectorAll('.ms-opt')
    for (var i = 0; i < opts.length; i++) {
      var on = opts[i].getAttribute('data-theme') === current
      opts[i].classList.toggle('active', on)
      opts[i].setAttribute('aria-checked', on ? 'true' : 'false')
    }
    var tip = themeMenu.querySelector('.ms-tip')
    if (tip) tip.textContent = TIPS[current]
    var bright = themeMenu.querySelector('.ms-bright')
    if (bright) {
      bright.style.display = current === 'pure' ? 'flex' : 'none'
      var mbs = bright.querySelectorAll('.mb')
      for (var j = 0; j < mbs.length; j++) {
        mbs[j].classList.toggle('on', mbs[j].getAttribute('data-b') === BRIGHT)
      }
    }
  }

  function runOverlay(target) {
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced || !document.body) { apply(target); ensurePersonaSession(target); return }
    if (!overlay) {
      overlay = document.createElement('div')
      overlay.id = 'miasaki-overlay'
      document.body.appendChild(overlay)
    }
    overlay.style.background = (target === 'zafkiel')
      ? 'radial-gradient(circle at 50% 50%, rgba(217,179,106,.9) 0%, rgba(194,58,46,.55) 55%, rgba(12,11,17,0) 75%)'
      : (target === 'kurkuriel')
        ? 'linear-gradient(100deg, rgba(158,27,27,.85) 0%, rgba(36,31,34,.9) 45%, rgba(158,27,27,0) 75%)'
        : 'radial-gradient(circle, rgba(128,128,128,.35), rgba(128,128,128,0) 70%)'
    overlay.classList.remove('run')
    void overlay.offsetWidth
    overlay.classList.add('run')
    setTimeout(function () {
      apply(target)
      ensurePersonaSession(target)
      overlay.classList.remove('run')
    }, reduced ? 150 : 400)
  }

  /* ---------- 面板开合（2026-10-07：原「右下角悬浮球」的 hover 展开 → 点击展开） ----------
   * 为什么不再 hover 展开：头像在窗口**顶部**，鼠标去点最小化/关闭必然经过它；hover 展开会
   * 频繁弹出 176×210 的面板压住官方会话头右端。点击是确定性的；hover 语义改留给「鼠标离开
   * 面板 300ms 后自动关」这条宽限（保留旧切换条那次的修复意图：移开鼠标还能点到）。 */
  function setThemeMenuOpen(open) {
    if (menuCloseTimer) { clearTimeout(menuCloseTimer); menuCloseTimer = null }
    if (open) {
      if (!themeMenu || !themeMenu.parentNode) buildThemeMenu()
      if (themeMenu) themeMenu.classList.add('open')
    } else if (themeMenu) {
      themeMenu.classList.remove('open')
    }
    syncThemeButton()
    if (open && themeMenu) {
      var cur = themeMenu.querySelector('.ms-opt.active')
      if (cur && cur.focus) { try { cur.focus({ preventScroll: true }) } catch (e) { /* 焦点不可用不影响展开 */ } }
    }
  }

  function toggleThemeMenu() {
    setThemeMenuOpen(!themeMenuOpen())
  }

  /** 300ms 宽限关闭：鼠标从面板移向页面的路上不误关。 */
  function scheduleMenuClose() {
    if (menuCloseTimer) clearTimeout(menuCloseTimer)
    menuCloseTimer = setTimeout(function () { setThemeMenuOpen(false) }, 300)
  }

  /** 面板内点击：主题项 / 明暗档（分流逻辑与原悬浮球逐字一致）。 */
  function onThemeMenuClick(ev) {
    var opt = ev.target && ev.target.closest ? ev.target.closest('.ms-opt') : null
    if (opt) {
      var target = opt.getAttribute('data-theme')
      setThemeMenuOpen(false)
      // M2 S6 双入口：让位时本地 apply 已停用（styleFor 只出 deco），换肤改为写
      // 外观线配置；成功后自行同步 <html> 门控属性（与 appearance client 半 save()
      // 的同步逻辑同源、幂等）——appearance 的 yieldObserver 感知翻转；切回 pure
      // 会解除让位，desktop 自动恢复注入。桌宠人格随目标主题联动。
      if (appearanceYield()) {
        try {
          fetch('/appearance/api/state').then(function (s) { return s.json() }).then(function (st) {
            return fetch('/appearance/api/config', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ patch: { theme: { skin: target } }, expectedRevision: st.revision })
            })
          }).then(function (res) {
            if (!res.ok) return
            var root = document.documentElement
            root.setAttribute('data-mia-appearance', 'on')
            root.setAttribute('data-mia-skin', target)
            // W0-T0.3：原此处 try { notifyPet(target) } —— notifyPet 及其 set_pet_mode
            // invoke 已删除（命令从未注册）；桌宠联动由 hash `miasaki-theme` 统一驱动。
          }).catch(function () {})
        } catch (e) { /* fetch 不可用（本地页）时静默 */ }
        return
      }
      if (target !== current) runOverlay(target)
      return
    }
    var mb = ev.target && ev.target.closest ? ev.target.closest('.mb') : null
    if (mb) {
      BRIGHT = mb.getAttribute('data-b')
      try { localStorage.setItem('miasaki.bright', BRIGHT) } catch (e) { /* ignore */ }
      syncDark()
      refreshThemeMenu()
      return
    }
    // 壳级操作行（2026-10-12「重启 DSH 服务」）：走 hash 通道而不是 invoke ——
    // 本地页与远程页由此走同一条路，少一处「本地能点、远程点不动」的形态差异。
    var act = ev.target && ev.target.closest ? ev.target.closest('.ms-act') : null
    if (act) {
      var actName = act.getAttribute('data-act')
      if (actName) {
        setThemeMenuOpen(false)
        petHashCmd(actName)
      }
    }
  }

  /** 面板内键盘激活：项是 tabindex=0 的 div/span，Enter/Space 需自行翻译成 click。 */
  function onThemeMenuKeydown(ev) {
    var k = ev.key
    if (k !== 'Enter' && k !== ' ' && k !== 'Spacebar') return
    var t = ev.target
    if (!t || !t.closest) return
    var hit = t.closest('.ms-opt') || t.closest('.mb') || t.closest('.ms-act')
    if (!hit) return
    ev.preventDefault()
    hit.click()
  }

  /** 点面板外 / Esc 关闭。document 级监听只挂一次（面板可能被页面重渲染后重建多次）。 */
  function wireThemeMenuDismiss() {
    if (document.__msMenuDismissWired) return
    document.__msMenuDismissWired = true
    try {
      document.addEventListener('mousedown', function (ev) {
        if (!themeMenuOpen()) return
        var t = ev.target
        if (!t || !t.closest) return
        if (t.closest('#' + THEME_MENU_ID)) return
        if (t.closest('#miasaki-titlebar .tb-theme')) return
        setThemeMenuOpen(false)
      }, true)
      document.addEventListener('keydown', function (ev) {
        if (!themeMenuOpen()) return
        if (ev.key !== 'Escape' && ev.key !== 'Esc') return
        setThemeMenuOpen(false)
        var btn = themeButton()
        if (btn && btn.focus) { try { btn.focus({ preventScroll: true }) } catch (e) { /* ignore */ } }
      }, true)
    } catch (e) { /* 极端环境：少两条关闭路径，点击主题项仍可用 */ }
  }

  /** 构建 / 重建主题面板并挂到窗控组（幂等）。返回面板；本地页或无按钮组时返回 null。 */
  function buildThemeMenu() {
    if (!document.body || IS_LOCAL) return null
    var group = document.querySelector('#miasaki-titlebar .tb-group')
    if (!group) return null
    // 判据与旧切换条同款：只看**挂载事实**。元素被页面重渲染摘掉后 themeMenu 变量仍指向
    // 旧节点（parentNode=null），按变量非空判断会让 1s 巡检永远无法重建（点了没反应）。
    if (themeMenu && themeMenu.parentNode === group) return themeMenu
    var menu = document.createElement('div')
    menu.id = THEME_MENU_ID
    menu.className = 'ms-panel'
    menu.setAttribute('role', 'menu')
    var html = ''
    for (var i = 0; i < ORDER.length; i++) {
      var t = ORDER[i]
      html += '<div class="ms-opt" role="menuitemradio" tabindex="0" data-theme="' + t + '">' +
        '<div class="ms-glyph"><img src="' + ICON_BASE + META[t].icon + '" alt=""' +
        ' onerror="window.__msGlyphFallback && window.__msGlyphFallback(this, \'' + t + '\')"></div>' +
        '<div><div class="ms-name">' + META[t].name + '</div>' +
        '<div class="ms-sub">' + META[t].sub + '</div></div></div>'
    }
    // 原版主题明暗三档（仅纯色主题显示）
    html += '<div class="ms-bright"><span class="mb-label">明暗</span>' +
      '<span class="mb" tabindex="0" data-b="light" title="浅色">\u2600</span>' +
      '<span class="mb" tabindex="0" data-b="dark" title="深色">\u263E</span>' +
      '<span class="mb" tabindex="0" data-b="system" title="跟随系统">\u{1F5A5}</span></div>'
    // 壳级操作（2026-10-12）：官方插件管理器装完插件只说「更改将在下次启动生效」
    // （ui-plugin-manager 的 restartNotice）却从不给按钮 —— 这一行就是那个缺掉的按钮。
    // 走 hash 命令通道（petHashCmd）→ 壳的 restart_backend，与关闭弹窗同一条路。
    html += '<div class="ms-act" role="menuitem" tabindex="0" data-act="restart-host"' +
      ' title="停掉并重新拉起 DSH 服务：不关窗口，插件与设置改动即刻生效">' +
      '<span class="ma-ico" aria-hidden="true">\u21BB</span>' +
      '<div><div class="ma-name">重启 DSH 服务</div>' +
      '<div class="ma-sub">插件 / 设置改动即刻生效</div></div></div>'
    html += '<div class="ms-tip"></div>'
    menu.innerHTML = html
    var opts = menu.querySelectorAll('.ms-opt')
    for (var ki = 0; ki < opts.length; ki++) {
      var oo = opts[ki]
      var tt = oo.getAttribute('data-theme')
      oo.setAttribute('title', TIPS[tt] || (META[tt].name + ' · ' + META[tt].sub))
    }
    // 每项 hover 时把**该主题自己的**介绍写进底部提示（2026-08-29 修复：原实现三项都显示
    // 当前主题的介绍），移出后回到当前主题。
    ;(function bindTipHover() {
      try {
        var tip = menu.querySelector('.ms-tip')
        var opts2 = menu.querySelectorAll('.ms-opt')
        for (var k2 = 0; k2 < opts2.length; k2++) {
          (function (optEl) {
            var tt2 = optEl.getAttribute('data-theme')
            optEl.addEventListener('mouseenter', function () {
              if (tip && TIPS[tt2]) tip.textContent = TIPS[tt2]
            })
            optEl.addEventListener('mouseleave', function () {
              if (tip) tip.textContent = TIPS[current]
            })
          })(opts2[k2])
        }
      } catch (e) {}
    })()
    menu.addEventListener('click', onThemeMenuClick)
    menu.addEventListener('keydown', onThemeMenuKeydown)
    menu.addEventListener('mouseenter', function () {
      if (menuCloseTimer) { clearTimeout(menuCloseTimer); menuCloseTimer = null }
    })
    menu.addEventListener('mouseleave', scheduleMenuClose)
    if (themeMenu && themeMenu.parentNode) themeMenu.parentNode.removeChild(themeMenu)
    themeMenu = menu
    group.appendChild(menu)
    wireThemeMenuDismiss()
    refreshThemeMenu()
    return menu
  }
