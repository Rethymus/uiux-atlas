# uiux-atlas Round 25 交付报告（V13b：通用演示门禁、滑杆 11 条与参数面板 8 项升级）

- 日期：2026-12-03
- 仓库：`F:/ZCodeData/UIUX/uiux-atlas`
- HEAD（本会话 `git -C F:/ZCodeData/UIUX/uiux-atlas log --oneline -2` 实跑）：
  - `281a81a feat: V13b — 滑杆与拖拽控件 11 条(官方规格复刻)/参数面板全 8 项升级/check:demos 通用演示可用性门禁;README 校准`
  - `1cb4976 docs: V12 交付报告归档(round24)`
- 提交规模（本会话 `git show --stat 281a81a` 实核）：`256 files changed, 23524 insertions(+), 489 deletions(-)`；工作区写入本报告前 `git status -s` 为空（干净）。
- 素材口径说明：本报告严格区分**本会话实跑 / 源码实读**与**上游阶段备注转录（本会话未重跑）**。`node scripts/check-demos.mjs --all`（236 条全量，约 25–30 分钟）在本会话实际启动但于约 20 分钟单问超时窗口内未跑完，故**不计为本会话全量通过**，第五节如实记录中断进度、11 条新滑杆子集实跑输出以及 `281a81a` 入库摘要文件的核对结果。
- 本轮前置遗留收口摘要（`遗留收口` 阶段备注，已合入 `281a81a`）：① 核实条目页底 `.next-panel-link` 静息色 `var(--text)`（`src/styles/global.css:5364-5391`，前轮 `42809ad` 已落地，12 组合实测对比度 14.71:1 深 / 15.61:1 浅）；② 修正 `DemoControlBar` 触控热区（`src/lib/demo-kit/DemoControlBar.tsx:214-290`：纵向 `inset` 改 `-8px`、横向收为间距一半、行距 `8→16px`、`.dkc-seed` 补 `-7px 0` 扩边，实测纵向命中 `44.5px`、邻居误侵采样点归零）；③ 补齐 `toast` 触发钮 `≤899px` `min-height: 44px`（`src/styles/global.css:2622-2634`，零改动条目文件）；④ 增强 `scripts/lib/shot.mjs:256-314` 与 `scripts/shoot-audit.mjs:71-74,127-132` 的可选 `scrollY` 确定性滚动能力，并在 `scripts/audit-r5.manifest.json:48-56` 追加 9 条页底取证项（清单 46→55 条）。

---

## 一、通用演示门禁设计与全站基线（既有失败数与原因）

### 1.1 `check:demos` 架构与六项断言（本会话 `scripts/check-demos.mjs`、`package.json` 实读 + `演示门禁` 阶段备注）

- **交付物与接线**：新增 `scripts/check-demos.mjs`（1,548 行），零新增依赖——复用既有 `devDependencies` 中的 `puppeteer-core` 与 `pngjs`（`package.json:49-50`），并直接 `import` `scripts/lib/shot.mjs` 的 `launchEdge` / `startStaticServer` / `closeEdge` / `readConfigBase` / `comparePng` 及常量（`scripts/check-demos.mjs:130-140`）。`package.json:24` 新增 `"check:demos": "node scripts/check-demos.mjs --all"`，`package.json:26` 在 `check:all` 末尾追加 `&& pnpm run check:demos`。
- **运行范围与退出码**（`scripts/check-demos.mjs:3-17`）：默认检查 `zh` 条目页、桌面 `1440×900@1x`、`dark`、`prefers-reduced-motion: reduce`。逐条模式任一条失败即 `exit 1`；`--all` 模式对照 `out/demo-gate-baseline.json`，仅对「相对基线新增失败或新增原因码」`exit 1`（基线缺失时写出并 `exit 0`）；参数用法错误 `exit 2`；门禁自身仪器故障 `harness-error` 任何模式均 `exit 1` 且绝不写入基线。另提供 `--dist` / `--out` / `--baseline` / `--proof all` 可选旗标。
- **实测水合信号**（`scripts/check-demos.mjs:31-55`）：经 `MutationObserver` 对 4 条代表页逐事件实测，`.param-panel` 由 SSR 直出，而演示岛屿（`.demo-stage-wrap astro-island`，即 `DemoHost`）在懒加载 Demo 模块前为空壳；岛屿水合完成时执行 `removeAttribute("ssr")` 并派发 `astro:hydrate`，`.demo-stage` 在其后 27–73ms 挂载。门禁强制双信号缺一不可：(a) 岛屿移除 `ssr` 属性；(b) 演示岛屿内挂载 `.demo-stage`（面板岛屿亦等 `ssr` 移除，否则记 `panel-island-not-hydrated`），避免把「水合返回但 Demo 崩溃未挂载」（如 `type/tabular-numbers`）误判通过。
- **六项断言与测量仪器**（`scripts/check-demos.mjs:17-29, 57-105`）：
  1. **无运行时错误**：导航前即挂 `page.on("console")`（`type === "error"`）与 `page.on("pageerror")`，整会话收集；
  2. **岛屿水合完成**：满足上述双水合信号；
  3. **舞台非零存在**：`.demo-stage-wrap .demo-stage` ≥1 且布局盒宽高 > 0；
  4. **面板存在控件**：`.param-panel` 内 `input/select/textarea/button/summary/[tabindex]` ≥1；
  5. **交互响应 ≤600ms**：按 DOM 序取第一个 `input[type=range|number]` 置到离当前值更远的一端（原型 setter + `input`/`change` 事件）；对无滑杆/数值框的 48 条条目补全回退路径——点击首个未选中 `aria-pressed` 选项钮，再无则取色器改互补色（断言预算不放松）。判定采用 **CDP `Page.startScreencast` 合成器无损帧**（规避 `page.screenshot` 的 PNG 编码/重栅开销与 AA 抖动）：改值前须连续静止 `3.5s`（挡住装载后自播放演示），改值后以首个与参考帧有舞台像素差的上屏帧时间戳 `≤600ms` 判过；600ms 预算线与 `+650ms` 迟到线均以裁剪区外 `1px` 哨兵帧封口，区分 `capture-latency-exceeded` 与 `stage-no-change`。时钟/哨兵出现秒级异常时整条换页重测一次，仍异常记 `harness-error`；
  6. **键盘可达与可见焦点环**：从初始态按真实 `Tab` 进入 `.param-panel` 内交互控件（排除滚动容器自身），校验 `:focus-visible` 为真且落点周边出现与无焦点参考帧有像素差的上屏帧。

### 1.2 全站基线与既有失败统计（本会话实读 `out/demo-gate-baseline.json` 与 `out/demo-gate-proof/demo-gate-summary.json` + `演示门禁` 阶段备注）

- **基线与当前全站规模**：
  - `out/demo-gate-baseline.json`（`generatedAt: 2026-12-01T16:35:23.502Z`，建于 V13b 滑杆扩容前）：`entries: 225`，通过 `191`，既有失败 **`34`** 条（相对基线 0 回归基准）。
  - 滑杆 11 条接线及参数面板升级后，`281a81a` 入库的 `out/demo-gate-proof/demo-gate-summary.json`（`generatedAt: 2026-12-02T16:13:25.987Z`）记录：全站 **`236`** 条全检、通过 **`202`** 条、失败 **`34`** 条（100% 落在基线内，新增失败 `0`、`harnessErrors: 0`）；刺激分布 `slider: 187` / `option-button: 48`（`type/tabular-numbers` 在水合阶段即败）；202 条通过项的首变帧延迟实测 `min 8ms`、`p50 24ms`、`p95 64ms`、`max 136ms`（距 600ms 预算余量充足）。
- **34 条既有失败的原因码分布**（按条目计，一条条目可同时命中多码）：

| 原因码组合 | 条目数 | 涉及条目与成因摘要 |
|---|---:|---|
| 仅 `stage-no-change` | 31 | 见下方 5 类参数归因（`演示门禁` 阶段按首个值控件名推断，未逐条核源码） |
| `stage-no-change` + `tab-never-reached-panel` | 1 | `components/drawer`：默认收起态改厚度无可见变化；且关闭态仍渲染面板与未按 `open` 门控的困焦 `onKeyDown`（`Demo.tsx:101-122,143-155`），`Tab×200` 无法离开抽屉进入参数面板 |
| `stage-unstable` | 1 | `motion/smooth-craft`：舞台每约 3s 自播一对变化，25s 内无法满足 3.5s 静置窗 |
| `demo-island-not-hydrated` + `uncaught-exception` | 1 | `type/tabular-numbers`：`Demo.tsx:99-118` 的 `useLayoutEffect` 缺依赖数组导致每次渲染 `setProbe` 无限重渲染，触发 React #185，Demo 无法挂载 |

- **32 条 `stage-no-change`（含 `components/drawer`）归类**（`演示门禁` 阶段备注，按首个值控件参数名推断）：
  1. **时序类参数，RM 静止帧不可见（9 条）**：`components/ai-streaming-response`、`components/toast`、`motion/count-up`、`motion/flip-technique`、`motion/skeleton-loading`、`motion/theme-liquid-reveal`、`principles/doherty-threshold`、`materials/breathing-glow`、`components/ai-thinking-indicator`。
  2. **需交互触发或非默认态显现（14 条）**：`components/cascader`、`components/dropdown`、`components/tooltip`、`materials/m3-state-layers`、`motion/press-feedback`、`motion/inertia-gesture`、`motion/motion-spring`、`components/collapse-panel`、`components/modal`、`components/drawer`、`components/upload-states`、`materials/gel-material`、`principles/keyboard-navigation`、`principles/prefers-contrast`。
  3. **仅作用于装载后自播放阶段（1 条）**：`components/ai-streaming-table`（静置窗等播放结束后才改参）。
  4. **另一配色方案参数（1 条）**：`color/light-dark`（首控件为另一主题色板，门禁跑 `dark`）。
  5. **参数名看似具静态效果、待人工核查是否未接线（7 条）**：`color/color-psychology-ui`（色相 20→360）、`materials/clear-frost`（frost 0.25→1）、`styles/spatial-ui`（模糊 20→0）、`type/measure-line-length`（行长度 65→120）、`principles/millers-law`（小数位 10→4）、`type/text-wrap-balance`（宽度 30→90）、`materials/iridescent-glass`（漂移 6→0）。

---

## 二、滑杆 11 条与官方数值出处

本轮新增 `components/*` 滑杆与拖拽控件 11 条（批产 a/b/c 三组），全站 `components` 由 37 扩至 48 条，总条目由 225 扩至 236 条。下表所有出处均经本会话直接读取各条目 `schema.json` 与 `zh.mdx` 核实，并严格区分**官方一手规格**与**社区/演示基准（未证实官方硬数）**：

| 批次 | 条目 ID（中文名） | 体系 | 核心官方规范与数值出处（本会话 `schema.json` / `zh.mdx` 实读） | 演示基准 / 未证实边界标注 |
|---|---|---|---|---|
| a | `components/slider-fill`（原生滑杆·填充注入） | `web-std` | Material 3 `material-web` v0.192 `_md-comp-slider.scss`（轨 4px、拇指 20×20px、state-layer 40px、刻度 2px@0.38）；AntD v6.7.2（`railSize: 4`、`handleSize: 10/12`、`#1677ff`/`#91caff`、激活外环 20%）；CSS-Tricks 居中公式 `-(thumb−track)/2` 与供应商分写；Ana Tudor `--val` 单变量注入；MDN `accent-color`；APG Slider 键位（`schema.json:27`, `zh.mdx:89-93`） | `wave` 斜纹周期/角度与 `:hover` 16% 光环为演示值；44px 命中区系 WCAG 2.5.8 工程建议 |
| a | `components/thumb-value-bubble`（拇指跟随数值气泡） | `m3` | Material 3 v0.192 `_md-comp-slider.scss:66-69`（`label-container-height: 28px`、轨 4px、拇指 20px）；AntD v6.7.2（`tooltip.open` / `formatter`、`motionDurationMid: 0.2s`、`#1677ff`）；WinUI Slider 防手指遮挡动机；Ana Tudor 半拇指补偿公式；APG `aria-valuetext`（`schema.json:27`, `zh.mdx:68-72`） | 尖角 `10×6px`、`bottom` 变体与舞台默认 `visibility="always"` 为演示值；气泡底 `#1677ff` 压暗 18% 至 `#1262d1`（5.69:1）守 WCAG AA |
| a | `components/jelly-thumb`（果冻拇指） | `apple` | Apple HIG *Materials*（滑杆/开关激活态 Liquid Glass 语义、clear 变体叠 35% 暗色压暗层）；Motion `motion-dom@14.14.0 spring.mjs` 出厂弹簧 `k=100, c=10, m=1`（`ζ=0.5`, 过冲 16.3%），复用 `motion/spring-integrator` 4ms 半隐式欧拉（`schema.json:27`, `zh.mdx:66-68`） | `maxStretch: 0.15`、拇指 26px、轨 6px、`blur(8px) saturate(1.8)` 为社区/演示近似值；Apple 未公布像素常量，M3 Expressive 2025 未证实 |
| a | `components/tick-snap-slider`（刻度吸附/分段滑杆） | `fluent` | WinUI Slider 官方规则（末步对齐 `max`、`≤10` snap 点必显刻度、`≥4` 选项才用滑杆否则 Radio）；M3 v0.192 `_md-comp-slider.scss:104-116`（2px@0.38 刻度、4px 轨、20px 拇指）；AntD v6.7.2（`dotSize: 8`、`dots`、`step=null + marks`）；Apple HIG（macOS 刻度 / watchOS 分段）（`schema.json:28`, `zh.mdx:92-96`） | 吸附脉冲 `1.08× / 80ms`、分段间隙 `3px`（已收口同步）与段高 `8px` 为演示值 |
| b | `components/wheel-picker`（拾取轮 Wheel Picker） | `apple` | Apple HIG *Pickers* Wheels 样式（触摸+内外接键盘输入、分钟间隔整除 60 如 0/15/30/45、watchOS Digital Crown）；Web 佐证 `ncdai/react-wheel-picker`（785★）；APG Slider 键位（`schema.json:21`, `zh.mdx:73-76`） | 圆柱投影 `θ=(i−y)×20°`、`R=itemH/(2·tan 10°)`、行高 40px、5 行、遮罩 0.8、衰减 `τ=325ms` 为社区推导与演示基准；无原生 Core Haptics/Digital Crown |
| b | `components/multi-thumb-range`（双柄区间滑杆） | `web-std` | W3C APG Multi-Thumb Slider（Tab 序恒定、互不越过、动态互锁 `aria-valuemin/-max`、酒店价格题材）；M3 v0.192（轨 4px、拇指 20px、state-layer 40px、`with-overlap-handle-outline-width: 1px`）；AntD v6.7.2（`railSize: 4`、`#1677ff`、`0.2s`、`range.draggableTrack`）；Ana Tudor 双层 range 穿透配方（`schema.json:21`, `zh.mdx:105-108`） | 价格域 `¥100–¥1000`、步进 `¥10`、默认 `minGap: 40` 为演示基准；已说明原生 `min/max` 优先于 ARIA 边界并由 `aria-valuetext` 兜底 |
| b | `components/vertical-fader`（垂直推子） | `web-std` | MDN `<input type="range">` 现行标准 `writing-mode: vertical-lr`（替代废弃私有写法）；Apple HIG & WinUI 一致极性「顶大底小」（叠加 `direction: rtl`）及 WinUI 纵滚页手势冲突警示；M3/AntD 轨宽 4px；APG `aria-orientation="vertical"`（`schema.json:21`, `zh.mdx:78-81`） | 行程 `120–240px`（默认 180px）、分贝域 `−48..+6 dB`、推子帽 `28×16px` 为演示基准 |
| b | `components/arc-dial`（环形/弧形拨盘） | `apple` | Apple HIG *Sliders*（macOS circular sliders 用于 0–360° 循环/无限值）；Nest Learning Thermostat（2011-10-25 发布旋转环先例）；M3 v0.192 刻度 2px@0.38 与 20px 外径手柄；APG Slider 键位（`schema.json:21`, `zh.mdx:70-72`） | `270°` 开口角、`84px` 半径、`10px` 线宽、`15°` 步进为演示基准；Web 指针无法复刻实体转环阻尼 |
| c | `components/scrub-zoom`（拖拽数值放大） | `apple` | Apple HIG *Sliders* live feedback（Dock 图标随 Size 滑杆实时缩放）；WinUI *Slider* 触控手指遮挡提示；WCAG 2.5.8 ≥24px 工程建议（`schema.json:20`, `zh.mdx:68-70`） | `v = |Δval|/(Δt/50ms)`、`gain=0.25`、`maxScale=1.6×`、`settleMs=150ms` 为社区演示基准 |
| c | `components/haptic-click-slider`（触觉样脉冲与咔哒） | `web-std` | MDN `Navigator.vibrate`（sticky user activation、非 Baseline、BCD `safari=false`，承接 `motion/haptics-web` 原语）；WinUI *Slider*（Windows 音量 beep 先例、`≤10` 显刻度、`≥4` 选项阈值）（`schema.json:20`, `zh.mdx:57-59`） | `vibrateMs=5ms`、`pulseScale=1.08 / 80ms`、Web Audio `12ms` 短音为社区演示基准 |
| c | `components/m3-slider-spec`（M3 规格滑杆·逐值复刻） | `m3` | `material-web` v0.192 `_md-comp-slider.scss`（轨 4px、拇指 20×20px、state-layer 40px、label 28px `:66-69`、刻度 2px@0.38 `:104-116`、disabled 0.38/0.12/0.38）；AntD 6.7.2（`railSize: 4`、`railBg 0.04/0.06`、`handleSize: 10/12`、`dotSize: 8`、`motionDurationMid: 0.2s`）（`schema.json:21`, `zh.mdx:69-72`） | hover 8% / pressed·focus 12% 显式注明外推自 `md-sys-state`；M3 Expressive 2025 数值未证实且不引用 |

**接线与就地修复摘要**（`接线` 阶段备注 + 本会话实核 `src/data/relations.ts:16-18`）：
- 清单与注册表同步扩容：`scripts/verify-entries.mjs`、`scripts/verify-dist.mjs` 纳入全部 11 条，`scripts/generate-registry.mjs` 与 `scripts/verify-registry.mjs` 同步至 48 条并重生成 `public/registry/*.json`。
- 关系网络并入：`src/data/relations.ts:16-18` 引入 `part-slider-a/b/c.ts`（`enforceEvidence: true`），并在 `part-slider-c.ts` 补齐族内有向环边，确保全部 11 条新条目在 `dist/registry/graph.json` 均达 3 条可用推荐（0 稀疏）。
- 构建与门禁就地修复：转义 MDX 中裸 `<数字`（`tick-snap-slider/zh.mdx:116,125` 与 `scrub-zoom/zh.mdx:90`）；为 `components/scrub-zoom/demo/Demo.tsx` 新增静态速度-倍率响应折线 SVG 与参数标尺（`aria-hidden="true"`、无动画、RM 安全），消除首次 `check-demos` 的 `stage-no-change` 失败，复跑 11/11 通过。

---

## 三、参数面板 8 项升级

对应设计调研 `23a-slider-effects.md §4`，仅改动 `src/components/ParamPanel.tsx` 与 `src/styles/global.css`，零新增依赖，不改动 `src/lib/store.ts`、`src/lib/prompt.ts` 及任何既有条目文件（本会话已核对下述关键代码行，Edge 交互探针数据源自 `面板升级` 阶段备注）：

| # | 升级项 | 代码落点（本会话源码实读） | 数值/规范出处 | 实测结论（`面板升级` 阶段备注） |
|---|---|---|---|---|
| 1 | **填充注入 + M3 v0.192 轨道/拇指** | `ParamPanel.tsx:43-52`（`normVal`/`rangeVars` 注入 `--val` 与 `--fill-percent`）；`global.css:3124-3130`（M3 token）、`:3562-3594`（WebKit `linear-gradient` + `margin-top: -8px` 与 Firefox `::-moz-range-progress` 独立分写） | `m3-slider-spec` / `_md-comp-slider.scss` v0.192（轨 4px、拇指 20px、elevation level1 阴影、disabled 0.38/0.12/0.38）；CSS-Tricks 居中与分写纪律 | `m3-slider-spec` 读得 7 项 `--pp-*` token 逐值命中；`slider-fill` 同步写入 `--val` 与 `--fill-percent` |
| 2 | **`accent-color` 一行换肤** | `ParamPanel.tsx:59-115,520-529`（`resolveEntryAccent` 按语义优先级定位 color 参数，OKLCH 过滤 `α<0.7` / `c<0.04` / `l<0.25` / `l>0.88`，按相对亮度 `L>0.19` 算 `--pp-on-accent`）；`global.css:3540` | MDN `accent-color`；各条目自有 `color` 参数默认值 | `m3-slider-spec` 命中 `#6750a4` + `#ffffff`；`slider-fill` `accentColor=rgb(22,119,255)`；`glassmorphism` 半透明白正确跳过回退 `--accent` |
| 3 | **`step` 可视化（刻度点 + 吸附）** | `ParamPanel.tsx:118-132,969-981`（`WINUI_TICK_THRESHOLD = 10`、`calcSnapPoints` 2≤N≤10 且末点对齐 `max`、当前点 `data-current` 隐去，滑杆/NumberBox/ScrubName 三路 `snapToStep` + `data-snap-pulse`） | WinUI Slider `≤10` 显刻度与末步对齐 `max`；M3 v0.192 刻度 `2px@0.38` | 全站 420 个数值参数命中 71 个；`slider-fill` 渲染 8 / 10 个 `.pp-tick`，`stepper` `current` 渲染 4 个、`progress` 渲染 0 个 |
| 4 | **触屏目标补足与 `:focus-visible`** | `global.css:3537-3557`（主滑杆 `height: 44px; margin: -6px 0; padding: 10px 0; touch-action: pan-y`；紧凑多轴 40px；保留元素级 `:focus-visible` outline + 拇指 40px@12% state layer） | WCAG 2.2 2.5.8（≥24px）/ 2.5.5（44px）；M3 `state-layer-size: 40px` | 主滑杆实高 `44px`、oklch 四轴与双柄 `40px`；全站 236 条 ⑥ 焦点环校验 0 新增失败 |
| 5 | **`aria-valuetext` 自动生成 + APG 大步进** | `ParamPanel.tsx:135-159,886,942-950`（`extractEffectLead` 剥离「JS 型参数」前缀、`paramAriaValueText` 拼单位值与首句摘要；同步补齐 Oklch/Shadow/DualParamFilter；`PageUp/PageDown` 大步进） | WAI-ARIA APG Slider 模式 | `slider-fill` 输出 `"4px（轨道视觉高度）"`，按 `PageUp` 实时更新为 `"6px（轨道视觉高度）"`；`glassmorphism` L 轴输出 `"100.0%（明度）"` |
| 6 | **拖拽数值放大（28px 气泡 + Scrub Zoom）** | `ParamPanel.tsx:890-939,984-997`（`<output className="pp-bubble" aria-hidden="true">` 拖拽/聚焦显现，按归一化速率算 `--pp-zoom = 1 + min(speed×0.25, 0.6)` 上限 1.6×，150ms 回弹 1×） | M3 v0.192 `label-container-height: 28px`；23a 候选 10（1.6× 上限、`tabular-nums`、150ms 回弹） | `.pp-bubble` 实高 `28px`；聚焦即显当前值；快速拖拽时 `data-zooming="true"`、`--pp-zoom="1.6"` |
| 7 | **`prefers-reduced-motion: reduce` 降级** | `ParamPanel.tsx:162-189,593,609,929`（动效参数行标 `data-motion-param="true"`、RM 下锁 `--pp-zoom=1`）；`global.css:6073-6100`（同特异性靠后源序、WebKit/Firefox 分写，去缩放改透明度 0.82 / 0.65） | MDN `prefers-reduced-motion` 覆写范式；`m3-slider-spec/zh.mdx:58-64` | `motion/motion-spring` 5 行全标 `data-motion-param="true"`，聚焦后 `--pp-zoom="1"`、`transform` 仅水平居中无缩放 |
| 8 | **`params ≥ 6` 双柄过滤浏览模式** | `ParamPanel.tsx:192,544-572,671-793`（`DUAL_FILTER_THRESHOLD = 6`；WAI-ARIA Disclosure `aria-expanded` 折叠钮，展开渲染 `DualParamFilter`：DOM/Tab 序恒定、两柄不互越、动态同步 `aria-valuemin/-max`、交叠 `data-overlap` 1px 描边 + 右端防死锁 `data-top`，仅过滤显示不改 store） | WAI-ARIA APG Multi-Thumb Slider；M3 v0.192 `with-overlap-handle-outline-width: 1px` | 全站命中 10 条条目；`aurora-gradient`（6 参）默认折叠、展开双柄高 40px、收窄 `[2,4]` 显示 3 行且动态同步边界、重合 `[4,4]` 触发 `data-overlap="true"` |

---

## 四、独立评审结论

1. **滑杆 11 条批产独立评审与尾项收口**（`评审存疑` + `接线` 阶段备注，本会话源码实核）：
   - 批产 11 条中 10 条直接通过，仅 `components/tick-snap-slider` 在上轮 5 类核心功能/CSS/无障碍问题修复后遗留 2 处文档/schema 内部一致性尾项（`verdict: fix`）：
     1. 数值出处段分段间隙与代码块矛盾（`Demo.tsx:105`、`zh.mdx:64` 为 `gap: 3px`，原 `zh.mdx:96` / `en.mdx:96` 仍写 `4px`）；
     2. `schema.json:97,217` 中文写「等宽独立色块/等宽独立块」，与英文「discrete blocks」及 `marks` 模式按跨度比例分配（`15fr 20fr 30fr 35fr`）矛盾。
   - **收口核验**：本会话实读确认 `src/content/entries/components/tick-snap-slider/zh.mdx:96` 已同步为「分段间隙 `3px`」，`src/content/entries/components/tick-snap-slider/schema.json:97` 已同步为「独立色块（等距 dots 等宽、非等距 marks 按档位跨度比例分配）」，两项存疑均已闭环。
2. **参数面板 8 项升级独立评审**（`面板评审` 阶段备注转录）：
   - 结论：**独立评审通过（8/8 ok，0 退化）**。
   - 评审过程核对了 `ParamPanel.tsx` 与 `global.css` 全量 diff，实跑 `pnpm run check`（0 errors）、`check-a11y-static.mjs`（533 页 0 违规）、`check-theme-contrast.mjs`（12/12 PASS），并在无头 Edge 对 `m3-slider-spec`、`slider-fill`、`glassmorphism`、`motion-spring`（RM reduce）、`aurora-gradient`（双柄过滤）5 页完成键盘路径、焦点环、读屏取值、触屏命中区与 RM 降级复测，全部达标。
3. **V12 遗留收口核验**（`遗留收口` 阶段备注转录）：
   - `.next-panel-link` 对比度 12 组合全部达标；`DemoControlBar` 四视口实测纵向命中 `44.5px`、邻居侵入采样点 0；`toast` `≤899px` 实高 `44px` 且无横向溢出；9 条页底 `scrollY` 截图 5 次独立运行逐字节一致。

---

## 五、门禁实测

### 5.1 本会话直接实跑与产物核验

**1. `git -C F:/ZCodeData/UIUX/uiux-atlas log --oneline -2`（exit 0）**

```text
281a81a feat: V13b — 滑杆与拖拽控件 11 条(官方规格复刻)/参数面板全 8 项升级/check:demos 通用演示可用性门禁;README 校准
1cb4976 docs: V12 交付报告归档(round24)
```

**2. `cd F:/ZCodeData/UIUX/uiux-atlas && node scripts/verify-entries.mjs`（exit 0，PASS）**

```text
  ok: entry inventory matches expected 236 entries
  ok: techniques vocabulary: 196 ids parsed from src/data/techniques.ts (closed 100–200, uniqueness enforced)
  ok: components: 48/48 entries present (missing-check enforced)
  ok: icons: 12/12, dataviz: 12/12 entries present (missing-check enforced)
  ok: principles: 19/19 entries present (missing-check enforced)
{"expected":236,"found":236,"techniquesVocab":196,"problems":0,"notices":102}
... (102 pilot-period notices, informational, not failures) ...
verify-entries: PASS
```

**3. `cd F:/ZCodeData/UIUX/uiux-atlas && node scripts/check-demos.mjs --all`（本会话实跑中断，未计为本会话全量通过）**

- 本会话实际启动了全量 `node scripts/check-demos.mjs --all`（236 条，单条平均 ~6.5–7.5s，全量约 25–30 分钟）。运行至 10 分钟时已推进至 `[97/236]`（覆盖全部 `color/`、`components/`、`dataviz/`、`icons/` 及部分 `layout/`，其中 11 条新滑杆全部 PASS、既有失败均命中基线）；约 20 分钟时推进至 `motion/` 段触发单问执行超时被系统终止，未能覆盖 `principles/`、`styles/`、`type/`。
- 中断后已执行 `git -C F:/ZCodeData/UIUX/uiux-atlas checkout -- out/demo-gate-proof` 恢复被跟踪产物。**因此全量 `--all` 在本撰稿会话按「尝试执行但因超时未完成」如实记录，不冒充本会话通过。**

**4. 11 条新滑杆逐条子集实跑（明确系 11 条子集，非全量 `--all`；exit 0，11/11 PASS）**

命令：`cd F:/ZCodeData/UIUX/uiux-atlas && node scripts/check-demos.mjs --out C:/Users/92813/AppData/Local/Temp/uiux-r25-slider-check components/slider-fill components/thumb-value-bubble components/jelly-thumb components/tick-snap-slider components/wheel-picker components/multi-thumb-range components/vertical-fader components/arc-dial components/scrub-zoom components/haptic-click-slider components/m3-slider-spec`

```text
check-demos:Edge = C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe
check-demos:dist 静态伺服 http://127.0.0.1:53805/uiux-atlas/(模式:逐条 11 条;dark;prefers-reduced-motion:reduce;证据目录 C:\Users\92813\AppData\Local\Temp\uiux-r25-slider-check)
  [ 1/11] PASS components/slider-fill · 水合 3ms · 舞台 842×561 · 面板控件 20 · 滑杆「trackHeight」4→16 · 静置 4202ms/相邻帧差 0 · 舞台 +4576px · 首变 @28ms(帧时间戳) · Tab×21→button.param-reset is-dirty · 焦点环 diff 613px(帧)
  [ 2/11] PASS components/thumb-value-bubble · 水合 2ms · 舞台 842×561 · 面板控件 20 · 滑杆「bubbleHeight」28→36 · 静置 3591ms/相邻帧差 0 · 舞台 +1448px · 首变 @16ms(帧时间戳) · Tab×21→button.param-reset is-dirty · 焦点环 diff 613px(帧)
  [ 3/11] PASS components/jelly-thumb · 水合 2ms · 舞台 842×561 · 面板控件 11 · 滑杆「maxStretch」0.15→0.25 · 静置 3551ms/相邻帧差 0 · 舞台 +84px · 首变 @26ms(帧时间戳) · Tab×22→button.param-reset is-dirty · 焦点环 diff 613px(帧)
  [ 4/11] PASS components/tick-snap-slider · 水合 2ms · 舞台 842×561 · 面板控件 14 · 滑杆「步数 steps」6→20 · 静置 3545ms/相邻帧差 0 · 舞台 +34941px · 首变 @19ms(帧时间戳) · Tab×21→button.param-reset is-dirty · 焦点环 diff 613px(帧)
  [ 5/11] PASS components/wheel-picker · 水合 1ms · 舞台 842×561 · 面板控件 15 · 滑杆「itemHeight」40→32 · 静置 3707ms/相邻帧差 0 · 舞台 +3635px · 首变 @18ms(帧时间戳) · Tab×21→button.param-reset is-dirty · 焦点环 diff 613px(帧)
  [ 6/11] PASS components/multi-thumb-range · 水合 1ms · 舞台 842×561 · 面板控件 13 · 滑杆「trackHeight」4→12 · 静置 3553ms/相邻帧差 0 · 舞台 +2744px · 首变 @136ms(帧时间戳) · Tab×22→button.param-reset is-dirty · 焦点环 diff 613px(帧)
  [ 7/11] PASS components/vertical-fader · 水合 3ms · 舞台 842×561 · 面板控件 14 · 滑杆「faderLength」180→120 · 静置 3544ms/相邻帧差 0 · 舞台 +59013px · 首变 @120ms(帧时间戳) · Tab×23→button.param-reset is-dirty · 焦点环 diff 613px(帧)
  [ 8/11] PASS components/arc-dial · 水合 2ms · 舞台 842×561 · 面板控件 14 · 滑杆「圆角 radius」88→64 · 静置 3563ms/相邻帧差 0 · 舞台 +11769px · 首变 @20ms(帧时间戳) · Tab×21→button.param-reset is-dirty · 焦点环 diff 613px(帧)
  [ 9/11] PASS components/scrub-zoom · 水合 2ms · 舞台 842×561 · 面板控件 11 · 滑杆「gain」0.25→0.8 · 静置 3557ms/相邻帧差 0 · 舞台 +507px · 首变 @24ms(帧时间戳) · Tab×21→button.param-reset is-dirty · 焦点环 diff 613px(帧)
  [10/11] PASS components/haptic-click-slider · 水合 2ms · 舞台 842×561 · 面板控件 11 · 滑杆「步数 steps」10→4 · 静置 3556ms/相邻帧差 0 · 舞台 +1493px · 首变 @17ms(帧时间戳) · Tab×21→button.param-reset is-dirty · 焦点环 diff 613px(帧)
  [11/11] PASS components/m3-slider-spec · 水合 1ms · 舞台 842×561 · 面板控件 15 · option-button「Ant Design 6.7.2」 false→true · 静置 3610ms/相邻帧差 0 · 舞台 +8021px · 首变 @30ms(帧时间戳) · Tab×21→button.param-reset is-dirty · 焦点环 diff 613px(帧)
check-demos:汇总 — 共 11 条 · 通过 11 · 失败 0(其中 harness-error 0)
check-demos:⑤ 刺激类型 — slider ×10, option-button ×1
check-demos:PASS — 11 条全部通过六项断言
```

**5. 已入库 `281a81a` 全量摘要文件核对（本会话直接解析 JSON）**

- `out/demo-gate-proof/demo-gate-summary.json`（`generatedAt: 2026-12-02T16:13:25.987Z`）：`entries: 236, checked: 236, passed: 202, failed: 34, harnessErrors: 0`；`reasonCounts`: `stage-no-change: 32`, `demo-island-not-hydrated: 1`, `stage-unstable: 1`, `tab-never-reached-panel: 1`, `uncaught-exception: 1`；`instrument`: `tapInvalid: 0, sentinelMiss: 0, ackFailures: 0, focusFallbackScroll: 2, focusFallbackDegraded: 0, retried: 0`；202 条通过项首变延迟 `min 8ms / p50 24ms / p95 64ms / max 136ms`，11 条新滑杆全为 `ok: true`。

### 5.2 上游阶段门禁记录（阶段备注转录，**本会话未重跑**）

- **面板升级阶段（最终 533 页构建）**：
  - `pnpm -C F:/ZCodeData/UIUX/uiux-atlas run check`（`astro check`）：`exit 0`，0 errors；
  - `pnpm -C F:/ZCodeData/UIUX/uiux-atlas run build`：`exit 0`，`533 page(s) built in 49.77s`；
  - `node scripts/check-a11y-static.mjs`：`exit 0`，审计 533 页，0 违规；
  - `node scripts/check-theme-contrast.mjs`：`exit 0`，12/12 配对达标；
  - `node scripts/check-layout.mjs`：`exit 0`，51/51 达标；
  - `node scripts/verify-dist.mjs`：`exit 0`，`checked: 532 / missing: 0 / contentFails: 0`，27,552 处站内地址均带 `/uiux-atlas/` 前缀；
  - `node scripts/check-demos.mjs --all`：`exit 0`，236 条 · 通过 202 · 失败 34（均为基线内既有失败，新增 0，harness-error 0）。
- **接线阶段**：`pnpm run generate:registry`（48 items / 48 index）、`pnpm run verify:registry`（`expected: 48, items: 48, problems: 0`）、`node scripts/check-relations.mjs`（236 张条目页含面板、推荐总数 708 条、稀疏 0 条、`graph.json` 593,094B）。
- **演示门禁阶段**：自反夹具测试 17 个原因码 + 基线语义全部符合预期；8 条真实条目 × 8 轮并发压力循环结果一致；dist 扫描确认「复制复刻 Prompt」225/225（zh）与「Copy replication prompt」225/225（en）逐字保留（当时条目数 225）。
- **遗留收口阶段**：在 511 页构建上实跑 `check-demo-kit`（18/18 PASS、双会话逐帧 diff=0）、`check-visual`（11/11、0 变化像素）、`check:readme-shots`（9/9、0 变化像素）、`check-perf`（PASS）、`shoot-audit` 55 项（PASS，9 张页底图 5 次独立运行逐字节相同）。

---

## 六、无法机器验证项

1. **全量 `check-demos.mjs --all` 本会话未跑完与未覆盖矩阵**：全量 236 条耗时约 25–30 分钟超出本撰稿会话单问时间上限，本会话仅跑通 11 条新滑杆子集与 `verify-entries`；此外 `check:demos` 仅覆盖 `zh`、`dark`、`1440×900`、`prefers-reduced-motion: reduce`，未覆盖 `en` 页、`light` 主题与移动端视口，完整 `pnpm run check:all` 链亦未在本会话串跑。
2. **真机触控、硬件触觉与平台原生体验边界**：`DemoControlBar` 播放/回到起点与 `1×/2×` 横向命中宽受既有 8px/4px 间距限制分别为 40px / 42px（未凑 44px），真机拇指容错需实测；`haptic-click-slider` 的 Android `navigator.vibrate(5)` 马达触感与 Web Audio 12ms 短音听感无法在无头 Edge（及不支持 vibrate 的 iOS Safari）验证；`jelly-thumb` 的 Liquid Glass 仅 Web 模糊近似、`wheel-picker` 无 Core Haptics / Digital Crown、`arc-dial` 无实体转环阻尼。
3. **减动效静态首帧下的动态与交互态盲区**：`check:demos` 在 `prefers-reduced-motion: reduce` 下检测，9 条时序类参数、14 条交互触发类参数无法靠改首控件看静态帧变化，自变化周期 >3.5s 的自播放演示仍可能漏过 3.5s 静置窗；7 条看似静态却报 `stage-no-change` 的既有条目尚未逐条人工排查是否未接线。
4. **真实读屏器播报与跨浏览器渲染差异**：NVDA / JAWS / VoiceOver 对 `ParamPanel` 自动生成的 `aria-valuetext` 及双柄滑杆 `aria-valuemin/-max`（尤其原生 `<input type="range">` 宿主 `min/max` 优先于 ARIA 边界的 HTML-AAM 行为）的实际朗读体验，以及 Firefox 原生 `::-moz-range-progress` 真实渲染效果，均无法由 Chromium 无头环境替代验证。
5. **未覆盖分支与低频遗留点**：`ATLAS_ALLOW_NO_BROWSER=1` 放行分支与 `check-demos` 6 个低频原因码（`stage-missing`、`slider-range-invalid`、`value-not-applied`、`focus-not-visible`、`focus-target-not-visible`、`load-failed`）未做夹具实跑；`docs/screenshots/audit-r5-after/` 46 张未随遗留收口重拍（其中 `entry-toast-dark-360` 存在按钮 44px 真实变化）；`scripts/check-demo-kit.mjs:385-389` 与 `scripts/check-demo-tour.mjs:275-282` 疑似将视口坐标当 `page.screenshot` 文档坐标 `clip` 传入，尚未核实其证据帧。

---

## 七、后续建议（3 条）

1. **优先修复 `check:demos` 暴露的 3 条真缺陷并排查 7 条疑似未接线条目**：在允许改动条目文件的专项轮次中，修复 `type/tabular-numbers/demo/Demo.tsx:99-118`（为 `useLayoutEffect` 补齐依赖消除 React #185）、`components/drawer/demo/Demo.tsx:101-122,143-155`（关闭态按 `open` 门控困焦处理器，恢复 Tab 可达参数面板）与 `motion/smooth-craft`（RM reduce 下停 3s 自播循环），并人工排查 7 条静态类 `stage-no-change` 条目；修复后删除 `out/demo-gate-baseline.json` 重跑 `--all` 收缩基线。
2. **缩短 `check:demos --all` 全量耗时并优化 `check:all` 分层**：当前 236 条串行含每条 3.5s 静置窗耗时 25–30 分钟，既拉长 `pnpm run check:all` 也易撞工具/CI 超时；建议为 `scripts/check-demos.mjs` 评估多页受控并发或将 `--all` 与日常 `check:all` 解耦（日常改动走变更条目逐条模式，发版/夜间跑全量 `--all`）。
3. **复核旧截图门禁 `clip` 坐标并完成 Firefox/真机人工验收**：核实 `scripts/check-demo-kit.mjs:385-389` 与 `scripts/check-demo-tour.mjs:275-282` 在 `scrollY > 0` 时的 `clip` 坐标系是否发生截断；同时在 Firefox 与真机触屏/读屏环境下，对参数面板 8 项升级（`::-moz-range-progress`、双柄过滤、44px 热区与 `aria-valuetext`）及 11 条滑杆做一次跨引擎手工抽检。
