[English](README.en.md) | 简体中文

<div align="center">

# uiux-atlas · UI/UX 设计全解图集

**面向 AI Coding 用户 · 现代 UI/UX 设计全解图集 · Astro+React 参数化 Playground · 结构化复刻 Prompt**

[![在线站点](https://img.shields.io/badge/%E5%9C%A8%E7%BA%BF%E7%AB%99%E7%82%B9-rethymus.github.io%2Fuiux--atlas%2F-22c55e?logo=githubpages&logoColor=white)](https://rethymus.github.io/uiux-atlas/)
[![astro](https://img.shields.io/badge/astro-%5E5.7-ff5d01?logo=astro&logoColor=white)](#-技术栈)
[![条目 274 · 分类 10](https://img.shields.io/badge/%E6%9D%A1%E7%9B%AE-274%20%C2%B7%20%E5%88%86%E7%B1%BB%2010-3CD3FE)](#-项目是什么)
[![license](https://img.shields.io/badge/license-MIT%20%C2%B7%20CC%20BY--NC%204.0-6db2ff)](#-许可)

> 灵感与设计语言源自五路设计研究(Apple HIG / TDesign / 字节 Arco+Semi / 画廊趋势 / 可复用代码),完整取舍记录见 [docs/design-spec.md](docs/design-spec.md)。

</div>

> [!IMPORTANT]
> 这是**设计学习图集**,不是组件库,也不提供生产级组件源码。每个条目的 demo 是**教学实现**:为讲清原理做了简化,不应原样搬进生产项目。

> [!WARNING]
> 平台专有材质——Fluent Acrylic / Fluent Mica / Liquid Glass / SwiftUI 材质等——在 Web demo 中是**近似复现**。官方不公布(或只公布部分)的数值,条目内均以「社区近似」如实标注,见 `materials/fluent-acrylic`、`materials/liquid-glass`、`materials/swiftui-materials` 等对应条目。

> [!CAUTION]
> 条目中的官方数值与浏览器支持状态核验于 **2026-11-20/21 调研时点**。规范与平台文档会漂移,使用前请以各官方文档站为准;每条条目的 `schema.json` 均附一手来源 URL(`sources` 字段)。来源地址本身是否还在,由 `pnpm run check:sources` 审计(2026-12-26:535 个去重来源,失效 0、跳转 0、不可达 1、测不成 3;基线 `out/source-freshness/baseline.json`)。

> [!NOTE]
> 纯静态站点:无后端、无账户体系、无追踪、无数据上传。所有交互(参数调节、prompt 生成、主题切换)均在浏览器本地完成。

## 📖 项目是什么

uiux-atlas 把现代前端的 UI/UX 设计知识点拆成 **274 个条目 × 10 大分类**(styles 20 / materials 28 / motion 49 / color 20 / type 17 / layout 19 / components 75 / icons 12 / dataviz 14 / principles 20;参数化星级分布 3★ 181 / 2★ 91 / 1★ 2)。当前规模由 `node scripts/verify-entries.mjs` 实跑锁定:`{"expected":274,"found":274,"techniquesVocab":200,"problems":0,"notices":5}`(2026-12-26 实跑,exit 0;notices 5 = `promptTemplate.scene.zh` 字数提示,信息级);较 236 条的 +11(至 247)= V13c 导航与标签指示器域 9 条 + V14 角色登录与指针向导 2 条,其后 +25 至 272(components 54→75、layout 16→17、dataviz 12→14、principles 19→20);再后 +2 至 274 = V28 地基层(layout 17→19:`layout/spacing-scale` 间距刻度与 `layout/breakpoints` 断点对照,调研 `out/design-study/v28-foundation/research.md`)。每条目由四要素构成:**① 可交互实例**、**② 双语代码拆解**、**③ 参数实时调节**、**④ 结构化复刻 Prompt**。

条目数据模型是三件套,放在 `src/content/entries/{category}/{slug}/` 下:

| 文件 | 内容 |
|---|---|
| `schema.json` | 元数据 + 参数契约:名称(含中文 `nameZh`)、分类、来源体系、参数化星级(1–3★)、params(6 种类型)、场景/避免、a11y、浏览器支持、回退、`sources` 一手来源、`promptTemplate` |
| `zh.mdx` / `en.mdx` | 双语正文,按四段 h2 拆解,渲染进条目页 |
| `demo/Demo.tsx` | 可交互演示(React 岛屿),与参数面板共享同一 store |

## 📸 效果演示

**以下九张均为真实运行画面,非设计稿**:2026-11-30 按**确定性截图配方**全量重拍(与 `check:visual` 基线门禁同一共享实现 `scripts/lib/shot.mjs`:**固定视口** 桌面 1440×900 / 移动端 360×740 @1x、**字体就绪** `document.fonts.ready` + 固定 settle、**动效冻结** `prefers-reduced-motion: reduce`,同构建双跑逐字节一致,详见 `scripts/check-visual.mjs` 头注),并在 V13b 随参数面板滑杆升级与条目扩容同步重拍受影响的 4 张(首页深浅 + 毛玻璃条目深浅),来源是本地 `pnpm run build` 产物的本地伺服(部署子路径 `/uiux-atlas/` 下);首拍为 2026-11-23(当时全集 186 条目、10 分类)。门禁 **`check:readme-shots`**(`node scripts/check-visual.mjs --readme`,见「快速开始」命令表)逐像素保证「**README 截图 = 当前构建**」(阈值 0.1%;V12 归档报告 `out/round24-report.md` 实跑 9/9 PASS;V14 已按当前构建重跑并双跑 9/9 sha256 一致,`check:readme-shots` 9/9 PASS、变化像素 0.000000%)。表中「在线地址」即线上站点的对应页面,可直接打开对照;本地复现:`pnpm dev` 后访问 `http://localhost:4321/uiux-atlas/…`——把在线地址里的 `https://rethymus.github.io` 换成 `http://localhost:4321`,即是同一页面。注:首拍之后公式与算法域 8 条(186 → 194,2026-11-24)与 AI 界面子分组 6 条、设计配方层 `/recipes/`(194 → 200,公式批之后入库)、V7 前沿材质域 10 条(200 → 210)、V8 前沿材质二批 4 条(210 → 214)、V11 液态主题切换动效域 10 条(214 → 224)、机制批吃狗粮条目 motion/demo-clock(224 → 225,demo-kit 载体)与 V13b 滑杆与拖拽控件域 11 条(225 → 236)陆续落地,重拍已把当前构建一并定格进九张画面,截图与构建的一致性由 `check:readme-shots` 门禁持续守护;交接收口轮随页脚契约 li 与条目页瘦身同步重拍受影响 3 张(首页浅色 / 条目页浅色 / 资源页浅色),2026-12-09 收口实跑 `check:readme-shots` 9/9、变化像素 0.000000%。

| 主题 | 页面 | 截图 | 在线地址 |
|---|---|---|---|
| 深色 | 首页(紧凑定位 Hero + 十分类 bento) | ![深色首页](docs/screenshots/home-dark-1440.png) | `https://rethymus.github.io/uiux-atlas/` |
| 浅色 | 首页 | ![浅色首页](docs/screenshots/home-light-1440.png) | `https://rethymus.github.io/uiux-atlas/`(切浅色主题) |
| 深色 | 条目页 styles/glassmorphism(demo + 参数面板) | ![深色条目页](docs/screenshots/entry-glassmorphism-dark-1440.png) | `https://rethymus.github.io/uiux-atlas/styles/glassmorphism/` |
| 浅色 | 条目页 styles/glassmorphism | ![浅色条目页](docs/screenshots/entry-glassmorphism-light-1440.png) | `https://rethymus.github.io/uiux-atlas/styles/glassmorphism/`(切浅色主题) |
| 深色 | 条目页 components/nav-menu(顶部导航 + 头像 hover 菜单) | ![导航菜单条目页](docs/screenshots/nav-menu-dark-1440.png) | `https://rethymus.github.io/uiux-atlas/components/nav-menu/` |
| 浅色 | 资源导航页(30 条 × 五组) | ![浅色资源页](docs/screenshots/resources-light-1440.png) | `https://rethymus.github.io/uiux-atlas/resources/` |
| 深色 | 趋势追踪页(兴起/退潮 + 口径标注) | ![趋势追踪页](docs/screenshots/trends-dark-1440.png) | `https://rethymus.github.io/uiux-atlas/trends/` |
| 深色 | 条目页 dataviz/dataviz-colorblind-safe(色盲安全四视图模拟) | ![色盲安全条目页](docs/screenshots/dataviz-colorblind-dark-1440.png) | `https://rethymus.github.io/uiux-atlas/dataviz/dataviz-colorblind-safe/` |
| 深色 | 条目页移动端 360px(demo 先行、面板紧随) | ![移动端条目页](docs/screenshots/entry-glassmorphism-dark-360.png) | `https://rethymus.github.io/uiux-atlas/styles/glassmorphism/`(360px 视口) |

## ✨ 功能特性

| 功能 | 状态 | 说明 |
|---|---|---|
| V28 地基层:间距刻度 + 断点对照(2 条,layout 17 → 19) | ✅ | 新增 `layout/spacing-scale`(四家官方间距刻度对照:IBM Carbon 13 档 2–160px、Microsoft Fluent 2 17 档 0–56px、Atlassian 14 档 0–80px、Ant Design 8 档 4–48px;四家交集 4/8/12/16/24/32/48 由四张表求交算出;Apple HIG 与 M3 未公布离散刻度,如实标注、不进刻度表)与 `layout/breakpoints`(六家官方断点对照 + 各档栅格数值,只有 Carbon 与 Atlassian 公布全;同一宽度六家给出不同答案,两套体系的断点不能混用)。数值逐条取自官方页(2026-12-25 抓取;底稿 `out/design-study/v28-foundation/research.md`,决策日志同目录 `decisions.tsv`;M3 与 Apple 为纯 JS 渲染页,经无头 Edge 渲染后取文)。两条各附「落到 DESIGN.md」一节(Google Labs DESIGN.md 格式,alpha:令牌表有 `spacing` 段、无断点段)。关系分片 `part-foundation.ts` 新增 12 条精选关系(逐字 evidence);计数钉同步 272 → 274(check-contracts / test-mcp-server / test-palette-search / verify-entries / verify-dist)。实跑(2026-12-26):`verify-entries` `{"expected":274,"found":274,"techniquesVocab":200,"problems":0,"notices":5}`、build 615 页、`verify-dist` `{"checked":612,"missing":0,"contentFails":0}`、`verify:agent-surface` 4,313 项、`check:contracts` 35/35(274 = 5 已签审 + 269 派生待审)、`check:relations` 稀疏 0、`check:demos` 两条六项断言通过、`check:axe --only` 两页 10 次 0 违规、`check:reduced-motion --only` 两条通过;参考图两条双跑逐字节一致入库。同波另落两件事:①来源新鲜度审计(见 `check:sources` 行)——全站 539 个去重来源逐条请求,更正跳转 93 条、死链 2 条,共 109 个文件 168 处;②移动端补修——两条演示声明画布下限 560px + 单栏档舞台最小高 500px(360 / 640 / 900 三档 0 溢出,桌面逐字节未变)。全量读数见 `check:all` 行;档案 `out/design-study/v28-foundation/research.md`,决策日志同目录 `decisions.tsv`。 |
| 十分类 274 条目双语站点 | ✅ | 274 条目 × 中英双语 = 548 篇 MDX 正文;`astro build` 产出 615 页,verify-dist 覆盖 612 页(另 3 页为 404 与 `/contracts/` 交互契约工作台双语两页)。条目规模以本行与 `verify-entries` 实测为权威口径。 |
| 导航与标签指示器域(V13c,9 条) | ✅ | `components/dock-magnify`、`gooey-tabs`、`m3-navigation-pill`、`magic-line`、`pill-morph-tabs` 与 `motion/scroll-aware-nav`、`stretchy-indicator`、`tab-panel-shift`、`underline-draw` 已并入清单、关系、registry 与页面集合守卫。 |
| Selection Lab 站点标本与导航/指针表达(V14) | ✅ | 首页顺序为紧凑 Hero → 十分类 bento → Selection Lab 实验室附录;静态 Astro + 原生 TypeScript,不新增 island。12.0s / 60fps / 720 帧确定性时间轴,APG Tabs + Range/Number 同步、播放/暂停/复位、reduced-motion 与无 JS 降级;顶栏 11 链接不变,新增 220ms 装饰指示条;指针 guide 仅 `?guide=1` 启用,粗指针/reduced-motion/forced-colors/rec 关闭,主题快照期间冻结。 |
| V14 前沿角色条目(2 条) | ✅ | 新增 `components/login-form-mascot`(原创 Moth Courier 几何角色登录)与 `motion/pointer-guide-expression`(不拦截输入的指针向导)。两者均带 Prompt v2、DTCG 与确定性 recorder 契约。 |
| Prompt v2 与 Agent 消费面 | ✅ | v2 增加创意方向、参考层级、反默认、动效编排、角色表演、验收证据与 recorder;站内/MCP 共用零依赖 `src/lib/prompt-v2.mjs`。每条目提供 `tokens.json` DTCG 2025.10 风格导出;Agent Skill 位于 `skills/uiux-atlas/SKILL.md` 并由 `/skills/uiux-atlas/SKILL.md` 静态发布。 |
| 滑杆与拖拽控件域(11 条,components 37 → 48,全 3★,含 M3 逐值复刻 / 双柄区间 / 拾取轮 / 弧形拨盘 / Scrub Zoom) | ✅ | components 新增 11 条滑杆与拖拽控件条目(v13b-slider-a/b/c,均属 `subgroup="form"`,全部 3★):`slider-fill`(原生滑杆·填充注入)/ `thumb-value-bubble`(拇指跟随数值气泡)/ `jelly-thumb`(果冻拇指·拖拽形变+弹簧回弹)/ `tick-snap-slider`(刻度吸附/分段滑杆)/ `wheel-picker`(拾取轮 Wheel Picker)/ `multi-thumb-range`(双柄区间滑杆)/ `vertical-fader`(垂直推子)/ `arc-dial`(环形/弧形拨盘)/ `scrub-zoom`(拖拽数值放大 Scrub Zoom)/ `haptic-click-slider`(触觉样脉冲与咔哒)/ `m3-slider-spec`(M3 规格滑杆·逐值复刻)。全部并入 `verify-entries` / `verify-dist` 缺失强制校验(该批次实跑 `components 48/48`、`expected: 236`)与 shadcn registry(`verify:registry` 该批次实跑 `48/48`);每条 `schema.json` 均附一手 `sources`(共 51 则:7/6/6/6/4/4/4/5/3/3/3,全部 http(s))、四层 Prompt 的 `interface` 与 `visualChecks`,且为全站首批落入条目级 `techniques` 封闭词表的 11 条(`components` 分类页「按技法」过滤维随之激活);关系层经 `src/data/relations.parts/part-slider-{a,b,c}.ts` 补 33 条逐字引文精选关系(12/12/9),11 条面板全满 3 条不稀疏;演示可用性门禁 `check:demos` 汇总(`out/demo-gate-proof/demo-gate-summary.json`)记录 11/11 全通过 |
| 液态主题切换动效域(10 条,motion 33 → 43,含波浪涌入 / 湍流液缘 / 揭示转场族 / 切换钮液态变形 / 元素级翻转换肤) | ✅ | motion 新增 10 条液态主题切换条目(b35-theme-liquid 批,调研 `out/design-study/20-theme-liquid-transitions.md` 背书):`theme-wave-flood`(波浪涌入,3★)/ `theme-turbulence-edge`(湍流液缘,2★)/ `theme-reveal-wipes`(揭示转场族,2★)/ `theme-flip-stagger`(元素级翻转换肤,2★)/ `theme-toggle-morph`(切换钮液态变形,2★)/ `theme-metaball-bridge`(液滴连接桥,3★)/ `theme-goo-filter`(Gooey alpha 阈值滤镜,3★)/ `theme-css-blobbing`(纯 CSS 形状融合,3★)/ `theme-water-fill`(注水指示,3★)/ `theme-liquid-reveal`(液体主题切换,3★;即本表下一行 Liquid Theme Reveal 的条目本体)。全部并入 `verify-entries` 缺失强制校验(该批次实跑 `{"expected":236,"found":236,"techniquesVocab":196,"problems":0,"notices":102}`,motion 44/44);每条 `schema.json` 带 `sources`(共 31 则,5/4/3/4/5/2/1/1/3/3 则)与 demo 级 `data-fx-stage` / `data-fx-toggle` / `data-fx-duration` 演示契约;动效真画出由 `check:theme-fx` 门禁逐条实拍断言(见「快速开始」命令表),`astro check` 该批次实测 362 files,0 errors / 0 warnings + 25 hints(逐条口径见命令表行) |
| Liquid Theme Reveal:站点明暗切换采用液体揭示与同步音效 | ✅ | 页头主题切换钮升级为液体揭示(可复用模块 `src/lib/liquid-theme/`,零依赖:reveal / sound / useLiquidTheme 三层;技术依据 `out/design-study/20a-theme-liquid-spike.md` 无头 Edge spike S1–S10):**四阶段液体动画** pour(点击手势内同步发出)→ splash(液柱落底)→ rise(液面上涨)→ finish(完成),视图过渡真快照双层(旧主题垫底 + 新主题动态 SVG clipPath 揭示层,两层逐像素对齐、表单值保留)、时长 1600ms、液体自按钮实际中心流出覆盖视口;**同步音效**(站点首个音效系统,接入前站内无音效,如实说明)四阶段本地合成(流出滴落 / 落底水花 / 上涨流水 / 完成短钟,切深 ×0.78 偏低沉、切浅 ×1.26 偏清亮),**音效默认关闭**,页脚「切换音效」区可开启、调音量与四阶段试听,设置持久化 `localStorage("atlas-sound")`;**reduced-motion 与不支持时直切**——`prefers-reduced-motion: reduce` 或无 `document.startViewTransition` 时时长视作 0、只发 finish 直切(音效开时只给简短反馈),语义零回归(防闪烁 BeforePaint 脚本、持久化键、aria-pressed、theme-color 双 meta、键盘操作全部保留);模块动态 `await import()` 懒加载,重复点击「先 skip 再启动」不锁死,resize / 进后台即时收尾,音频不可用时静默降级、切换不受影响;完整接入说明见 [docs/liquid-theme.md](docs/liquid-theme.md)(含本地运行方式)。门禁:`check:theme-fx` 的模块级断言组 M1–M3 与「站点液体切换」断言组 S1–S15(见「快速开始」命令表,该批次实跑全部 PASS);接入使站点页高变化,light 两页视觉基线(home-light / en-home-light)按「双跑 diff=0」纪律重建,`check:visual` 该批次实跑 11/11 PASS |
| 公式与算法域(8 条,全部含零依赖 JS 实现) | ✅ | 全集 186 → 194 的 +8:`type/modular-scale-math`(模数倍率公式)/ `type/rhythm-formula`(行高韵律公式)/ `color/oklch-conversion`(OKLCH 转换公式)/ `principles/contrast-ratio-formula`(对比度比值公式)/ `layout/grid-math`(网格数学)/ `dataviz/scale-functions`(标度函数)/ `motion/spring-integrator`(弹簧积分器)/ `motion/easing-math`(缓动函数数学);每条 = 公式拆解 + 可调参数 + **零依赖 JS 参考实现**(demo 内联原生实现,不引第三方库);分域落点 type 15 → 17 / color 19 → 20 / layout 15 → 16 / motion 31 → 33 / dataviz 11 → 12 / principles 18 → 19,全部并入 `verify-entries` / `verify-dist` 强制缺失校验(该批次实跑 `{"expected":236,"found":236,"techniquesVocab":196,"problems":0,"notices":102}`、verify-dist `{"checked":532,"missing":0,"contentFails":0}`) |
| 设计配方层(`/recipes/`,9 份,组合条目 + 复合复刻 Prompt) | ✅ | 9 份 = `glass-card-pro` / `dashboard-tile` / `segmented-form-flow` / `command-surface` / `media-hero` / `notification-stack` / `onboarding-journey` / `analytics-table` / `selection-lab`。构建期产生 20 个双语配方页;复合 Prompt 复用各条目参数序列化,Selection Lab 配方额外消费 v2 场景、接口、动效与角色字段。 |
| 学习路径层(`/paths/`,6 条) | ✅ | 6 条双语学习路径,含 audience/outcome、有序 steps、whyNow 与自测清单;构建期 14 页,`dist/llms.txt` 346 行含 paths 节(2026-12-26 实跑)。 |
| 关系图谱与下一步推荐 | ✅ | `src/data/relations.ts` + 16 个 `relations.parts/` 分文件共 624 条精选关系,覆盖 274 条目;推荐面板 822 条、稀疏 0。`dist/registry/graph.json` 为 289 节点 / 690 边(recipe 32、path 34、pairs-with 407、extends 39、contrasts 141、requires 37;2026-12-26 实跑)。所有新增 part 关系须带逐字 `evidence`,构建期校验。 |
| 交互法则域(第十分类 `principles`,15 + 3 + 1 条) | ✅ | `fitts-law` / `hick-law` / `millers-law` / `jakobs-law` / `peak-end-rule` / `doherty-threshold`(交互节奏 <400ms)/ `teslers-law` / `gestalt-proximity` / `gestalt-similarity-closure` / `serial-position` / `von-restorff` / `apg-patterns`(W3C ARIA APG)/ `wcag-checklist` / `prefers-contrast` / `keyboard-navigation`;来源以 W3C(APG / WCAG 2.2)与 Laws of UX 为主,逐条见各 `schema.json` 的 `sources` 字段;verify-entries 本次实跑 principles 19/19;二批 +3(`aesthetic-usability` / `goal-gradient` / `pareto-principle`,调研 12§14)见「全量扩编九批」行,公式批 +1(`contrast-ratio-formula`)见「公式与算法域」行;分类色 token `--cat-principles` 已补(见「设计体系」要点 2 注,原缺注已销) |
| 全量补全(97 → 142 条,九分类 → 十分类) | ✅ | 布局 +8(`anchor-positioning` / `subgrid` / `masonry-columns` / `grid-lanes` / `holy-grail` / `auto-fit-minmax` / `position-sticky` / `safe-area`)/ 排版 +6(`cjk-typography` / `text-wrap-balance` / `measure-line-length` / `wcag-text-spacing` / `font-display-strategy` / `drop-cap-initial`)/ 色彩与主题 +5(`p3-wide-gamut` / `semantic-token-layers` / `m3-tone-surfaces` / `color-psychology-ui` / `theme-transition`)/ 风格史 +3(`maximalism` / `classic-brutalism` / `spatial-ui`)/ 动效 +6(`m3-duration-tokens` / `easing-pairs` / `choreography` / `parallax` / `haptics-web` / `page-transitions`)/ dataviz +2(`dataviz-chart-selection` / `dataviz-color-ordering`),合计 45 条,与交互法则域 15 条共同收口全量;调研背书 `out/design-study/11-modern-completion.md`(「现代新概念补研(全量补全)」,2026-11-22,BCD 一手口径;§1 锚点定位 / §2 text-wrap balance / §4 瀑布流与 Grid Lanes / §5–§7 spatial-ui·经典粗野主义·极繁主义 / §8 主题切换过渡),其余条目逐条溯源各 `schema.json` `sources`;verify-entries 该批次实跑 `{"expected":236,"found":236,"techniquesVocab":196,"problems":0,"notices":102}`(全集口径,含本批与后续批次),build 该批次实测 533 页 |
| Apple 材质层(参数化:中性色阶/采样模糊/叠色/内高光/细边框/焦点环统一参数) | ✅ | spec v2.6 §2.8:三档材质 token(`--mat-thin/regular/thick-*`:blur 12/20/28px × 叠色 tint α × 内高光 × 细边框 × 阴影,深浅两态)+ Apple 中性阶梯 `--ios-*`(systemGray 六阶等,官方值溯源 `out/design-study/09-apple-materials.md` §2)+ `.material` 工具类五面语义接入(站点 header / 过滤栏 / 参数面板 / 演示面板 / Prompt 导出框)+ 按压对 `--press-scale: 0.96` + 焦点环统一 `--focus-ring-*`(2px accent + offset 1px,apple.com 生产 CSS 逐字规格);落点 `src/styles/global.css`,`@supports` 门控回退,官方未公布量级如实标注;`check:contrast` 本次复跑 12/12 |
| 微交互域(按压反馈对/卡槽弹簧/浮层入场/指数衰减 shake/Toast 弹簧/阻尼感/丝滑工艺/滚动溢出) | ✅ | motion 分类 11 → 19:新增 8 条工艺/行为条目 `press-feedback`(按压反馈对)/ `slot-spring`(卡槽弹簧)/ `overlay-entrance`(浮层入场)/ `shake-decay`(错误抖动·指数衰减)/ `toast-spring`(Toast 弹簧入场)/ `damping-craft`(阻尼感设计)/ `smooth-craft`(丝滑工艺)/ `scroll-overflow`(滚动溢出行为),均带参数契约与 `prefers-reduced-motion` 降级;同批 styles 域 7 → 15(8 个风格史条目),另升级两条既有条目(toast 弹簧参数化、liquid-glass 折射/morph 参数化,见路线图 V3);verify-entries 该批次实跑 236/236(全集口径)、build 该批次实测 533 页 |
| 全量扩编九批(142 → 185 条,+43) | ✅ | 九批新条目,与既有全集并入同一 `verify-entries` / `verify-dist` 强制缺失校验:布局二批 b16 +6(`split-view` / `aspect-ratio` / `responsive-images` / `logical-properties` / `writing-modes` / `custom-scrollbar`)/ 排版二批 b17 +6(`tabular-numbers` / `baseline-grid` / `font-pairing` / `small-caps-features` / `vertical-rhythm` / `display-typography`)/ 色彩二批 b18 +5(`brand-color-system` / `dark-mode-patterns` / `status-color-system` / `color-functions` / `multi-theme-tokens`)/ 动效二批 b19 +6(`flip-technique` / `scroll-snap` / `magnetic-hover` / `kinetic-typography` / `progress-motion` / `handoff-curves`)/ 部件二批 +6(`cascader` / `collapse-panel` / `rate-score` / `stepper` / `timeline` / `upload-states`,components 24 → 30)/ 材质二批 b21 +4(`contact-shadows` / `specular-highlight` / `dimming-layer` / `depth-of-field`,materials 12 → 16)/ 图标二批 b22 +4(`icon-font-vs-svg` / `icon-button` / `favicon-stack` / `icon-system-design`,icons 8 → 12)/ dataviz 扩编 b23 +3(`small-multiples` / `chart-animation` / `chart-accessibility`,dataviz 8 → 11)/ principles 二批 b24 +3(`aesthetic-usability` / `goal-gradient` / `pareto-principle`,principles 15 → 18),合计 43 条;调研背书 `out/design-study/12-expansion.md`(「全量扩编所需新概念补研」,2026-11-22,MDN / web.dev / W3C(WAI-APG)/ Laws of UX / Ant Design 等一手抓取),43 条 `schema.json` `sources` 逐条 http(s)(verify-entries 逐条校验通过,该批次实扫 43/43 无缺源);verify-entries 该批次实跑 `{"expected":236,"found":236,"techniquesVocab":196,"problems":0,"notices":102}`,build 该批次实测 533 页(全集 236 = 九批 43 + command-palette 1 条,见下方命令面板行 + 公式与算法域 8 条,见上方公式域行 + AI 界面子分组 6 条 + V7 前沿材质域 10 条,见路线图「全量条目」行与「已知局限」+ V8 前沿材质二批 4 条,见路线图「全量条目」行 + V11 液态主题切换域 10 条,见上方「液态主题切换动效域」行 + 机制批 demo-clock 1 条,见下方「demo-kit 确定性演示基建」行 + V13b 滑杆与拖拽控件域 11 条,见上方「滑杆与拖拽控件域」行) |
| Ctrl+K 命令面板与站内搜索 | ✅ | 全站双语模糊搜索覆盖 274 条目、18 个目的地与 2 个动作;native `<dialog>` + APG Combobox/Listbox、focus trap、焦点归还、加载/空态/失败重试与 live status。 |
| demo-kit 确定性演示基建 | ✅ | `useDemoClock` 固定步长 + `mulberry32(seed)` + `DemoControlBar` + canvas→webm 录制;`check:demo-kit` 18 项证明同 seed 逐帧 exact=0、seed 敏感性与真实 UI 交互。V14 另加 `deterministic-recorder.ts` 服务两条新条目。 |
| V15 演示真实性与交互门禁收口 | ✅ | 修复 8 处真实 demo/文档缺陷;新增 `scripts/lib/demo-recipes.mjs` 的 16 个逐条目交互配方,只操作真实 UI/store 且保留六项通用断言。全量 247 条中 238 通过 / 9 条已审计 dynamic-only 基线失败 / 0 新增 / 0 harnessErrors;基线由 31 条收缩为 9 条,未把动态参数伪装成静态像素通过。 |
| V16 Precision Slider Lab 与动态演示清零 | ✅ | 原生 range + Number 的 Direct/Detent/Spring 实验室;目标/响应双标记、刻度滞回带与读屏文本等价让三种策略可见。9 条动态演示改为 normal-motion/phase-aware recipe,全量 **247/247 通过、0 失败、0 harnessErrors**,演示基线重建为空。 |
| V17 Specimen Bench Lite 与目录优先首页 | ✅ | 命令面板升级为决策界面:搜索 → 显式预览四个策展标本 → 最多固定 3 个 → 共享时长对比 → 打开相关配方/路径或复制确定性 Prompt。native dialog、版本化索引、 clipboard 失败文本兜底、`?paletteRec=1` recorder;首页恢复「紧凑 Hero → bento → 实验室附录」,保持 11 链接与 1 island。 |
| 闲置自动导览(条目页共享机制 `src/lib/demo-tour.ts`) | ✅ | 条目页挂载后无任何交互闲置 `TOUR_IDLE_MS` 4s(4–6s 带内取下沿)→ 参数面板开始缓慢巡游:逐个滑杆型参数沿「官方默认(或分享链接恢复值)→ 预设点位(量程 75%)→ 回位」滑行,写值一律经 store.set(与手动拖杆完全同通道,面板滑杆/数值框同步动),绝不模拟鼠标指针;enum/color/cubicBezier/shadow 非滑杆型不参与;**任何 pointerdown / keydown / focus(document capture)立即停、且本页不再自启**(直到刷新),巡游中用户手动调参同样击杀、绝不覆盖用户调出的值;演示区滚出视口即停;`prefers-reduced-motion` 全停——RM 说明行「自动导览已在减少动态效果下停用」由 ParamPanel 直出 + global.css `@media (prefers-reduced-motion: reduce)` 显隐(零 JS 依赖,禁 JS 也显示,SSR 直出)。巡游是单程(全部参数走一遍即 done),不做无限循环。**行为门禁 `check:demo-tour`(13 项断言)**:覆盖 6s 导览态、参数真实变动、pointerdown/keydown 立即停且回位、reduce 8.5s 永不启动与 SSR 直出文案(证据落 `out/demo-tour-proof/proof-summary.json`,见「快速开始」命令表)。零依赖、零测试后门,无 JS 时机制整体不存在 |
| 封闭技法词表与「按技法」过滤(22 条落入) | ✅ | `TECHNIQUES` 封闭词表 200 条;23/274 条目已声明 `techniques`(V13b 11 + V13c 9 + V14 2 + V28 1)。词表是 schema、FilterBar、Prompt 技法清单与 llms.txt 的共同事实源。 |
| 参数皮肤预设机制(机制就绪,条目数据填充延后——如实标注) | ✅ | `src/lib/presets.ts` 消费条目级可选 `presets`,整组应用与按预设产出 Prompt 均走既有 store 通道。当前 274 条中仍为 0 条声明,chip 行与按预设产出不渲染、不报错。 |
| 列表搜索与排序(FilterBar 关键词 × 排序 + 卡片微元数据徽章) | ✅ | 分类列表页过滤条升级为「关键词 × 来源体系 × 参数化星级 × 按技法」四维 AND 组合 + 排序下拉(`src/components/FilterBar.tsx`):关键词搜索匹配 id / 双语名(name + nameZh)/ `aliases` / tagline(双语),子串、大小写不敏感,命中层级 名称·id(3)> 别名(2)> 简介(1);排序三档——相关度(默认;无关键词 = 站内策展序,有关键词 = 命中层级降序、同层策展序)/ 名称(本站语言 `localeCompare` 字典序)/ 星级(3→1 降序),同值回退策展序;DOM 重排逐 `.entry-grid` 容器进行(components 分组页 = 组内排序、分组结构不动),默认态零 DOM 操作,被过滤隐藏的卡同步参与排序;过滤态持久化 URL query(`?system=&star=&technique=&q=&sort=`,replaceState 不入历史栈)+ sessionStorage 按路径回退(水合前恒默认态);结果计数行 `aria-live="polite"`。另:列表卡 EntryCard 自本批渲染「N 参数 · N 预设 · 验证态」微元数据徽章(`src/lib/metas.ts` 构建期内联:paramCount/presetCount 同源直算、验证态与条目页三态徽章同源读 `out/prompt-test/report.json`,未跑如实显示未验证,见「一键复刻 Prompt」行) |
| 返回与上下条分页 | ✅ | 条目页紧凑头「← {分类名}」显式返回链接(`src/components/EntryDetail.astro`:分类语义色 `--cat`、命中区 ≥44px):`src/layouts/Base.astro` 全站脚本对 `[data-back]` 接管点击——referrer 同源且 `history.length > 1` 时 `history.back()`(保留列表页滚动位置与过滤态),直链/外站/新标签走原生 href 兜底;另显式声明 `history.scrollRestoration = "auto"` 防回归(无 ClientRouter 的 MPA,列表页全高直出即正确)。条目页底部同分类「上一条 / 下一条」分页器(`EntryDetail.astro`,`getStaticPaths` 按分类列表同序计算;首/尾条目相应半格禁用;`aria-label` =「上一条/下一条:{显示名}」)。本次实测 `dist/styles/glassmorphism/index.html`:back-link `href="/styles/"`、`aria-label="上一条:极繁主义"` 与 `aria-label="下一条:孟菲斯设计"` 标记齐全 |
| 键盘前后条导航(←/→ 方向键) | ✅ | 同分类上一条/下一条导航,焦点在输入框、Tabs、命令面板等场景让位;触发前经 `role=status` 播报目标。544 个双语条目页均包含标记。 |
| 调色盘预设 | ✅ | color 型参数(含 shadow 逐层 color)控件底部一排预设色板 swatch(`src/components/ParamPanel.tsx` `colorPresets` + `SwatchRow`):色板两级来源——**schema 逐条目声明 `presets` 语义优先**(`src/lib/schema.ts` zod 显式收编该字段;本次实扫 14 条目 16 处参数级声明——最初 4 条 `styles/glassmorphism` 霜面 α 阶与深色玻璃 / `materials/dimming-layer` 25% scrim 阶 / `layout/custom-scrollbar` 滚槽 scrim / `styles/spatial-ui` shadow 取 spec §2.5 阶梯,后随公式批、前沿材质批与 V13b 滑杆域新增 `color/oklch-conversion` / `principles/contrast-ratio-formula` / `materials/breathing-glow` / `gel-material` / `inner-glow-panel` / `mist-glass` / `smoked-glass` / `components/m3-slider-spec` / `slider-fill` / `thumb-value-bubble`;注意这是参数级 `ColorParam.presets`,与「参数皮肤预设机制」行的条目级 `presets` 是两个字段),**未声明时按该参数默认值程序化派生**(站点推导,如实标注:默认值明度 L∈0.05–0.95 → L 阶 −0.15/默认/+0.10;半透明(α∈(0,1))→ α 阶 ×0.5/默认/×2 封顶 1;纯黑纯白等派生无意义处如实为空;只动 L/α、不引入新色相,输出与参数 format 同形)。swatch 交互复用 `.enum-seg` 的 `aria-pressed` 选中语义、透明色以 checkerboard 井格衬底、`aria-label`/`title` = 预设色值串本身(读屏可读);样式落点 `src/styles/global.css`(`.swatch-row`,本次实跑随构建 CSS 下发);决策记录见 design-spec v2.6 §3 ①「预设色板」 |
| 代码复制钮与 OG meta | ✅ | **①正文代码块复制**:`src/layouts/Base.astro` 客户端增强——为每个 Shiki 代码块(`.prose pre.astro-code`)右上角注入「复制代码 / Copy code」小钮:navigator.clipboard 优先、非安全上下文 `execCommand` 兜底(与 PromptExport.writeClipboard 同源),成功回执「已复制 ✓ / Copied ✓」+ 微脉冲,全站一个 `role="status"` 活跃区供读屏播报;注入幂等,无 JS 时代码照常可读、可手动选择。产物核验:复制钮脚本随 `dist/_astro/Base.astro_*_lang.*.js` 全站下发、`.code-copy` 样式在构建 CSS。**②OG / Twitter meta**:同文件全站注入 canonical + hreflang 双语互指(zh-CN / en / x-default=zh)+ og:site_name / type / title / description / url / image / locale(:alternate)+ twitter:card summary_large_image 全套;条目页 og:type=article;og:image 条目页 = 该条参考图(V22,见「条目参考图」行),其余页默认站点级分享图 `/photos/glass-alps.jpg`(public 既有素材)。本次实测 `dist/styles/glassmorphism/index.html` og:* / twitter:* / canonical / hreflang 全部落盘。绝对 URL 派生自 `astro.config.mjs` 的 `site` + `base`,已是真实域名:同一文件的 canonical 为 `https://rethymus.github.io/uiux-atlas/styles/glassmorphism/`,og:image 为 `https://rethymus.github.io/uiux-atlas/photos/glass-alps.jpg` |
| 参数面板(V13b 全 8 项滑杆与无障碍升级) | ✅ | 由条目 `schema.json` 的 params 契约自动生成控件(滑杆 / OKLCH 四轴 / 贝塞尔曲线编辑器 / 分段按钮 / 阴影逐层,附「复位官方默认」与单参数 ↺ 复位),V13b 对 `.param-panel` 内滑杆实施**全 8 项升级**(`src/components/ParamPanel.tsx` + `src/styles/global.css:3119-3941, 6073-6100`;作用范围严限 `.param-panel` 内,全站其余滑杆 `DemoControlBar`/页脚音量零回归)。**数值出处**:M3 v0.192 官方滑杆 token(`components/m3-slider-spec`,溯源 `material-web/tokens/versions/v0_192/_md-comp-slider.scss`,Apache-2.0:轨道 `4px` / 拇指 `20×20px` / state-layer `40px`(hover `8%`、active·focus `12%`)/ value label `28px` / 刻度 `2px @ 0.38` / 交叠描边 `1px`)、WinUI 官方刻度阈值(`≤10` snap 点显刻度)、Scrub Zoom(`1–1.6×` 速度缩放、`150ms` 弹回)、WAI-ARIA APG Slider / Multi-Thumb Slider / Disclosure 与 WCAG 2.5.5(`44px`)/ WCAG 2.5.8(`24px`)/ WCAG 2.5.3(Label-in-Name)。**全 8 项升级**:**① `--val` / `--fill-percent` 归一化填充注入**(React 内联注入,WebKit 走 `linear-gradient` / Firefox 走 `::-moz-range-progress`,供应商伪元素分块书写,Reset 程序化改值即时刷新);**② `accent-color` 跟随条目主色**(零 schema 改动,按主色优先级解析 color 参数并经 `parseColorInput` + `srgbToOklch` 复核 α≥0.7 / c≥0.04 / 0.25≤L≤0.88,合格注入 `--pp-accent`/`--pp-on-accent`,无主色或低对比回退全站 `var(--accent)`);**③ step 刻度点**(WinUI ≤10 snap 点渲染 M3 `2px @ 0.38` 刻度并末点对齐 max,`NumberBox` 键入亦统一 `snapToStep` 吸附);**④ 触屏目标补足**(主行滑杆 `height: 44px; margin: -6px 0` 对齐 WCAG 2.5.5 44px 且布局占位维持 32px,色轴与阴影轴 `height: 40px` 对齐 M3 state-layer ≥ WCAG 2.5.8 24px、行距 8px 零重叠);**⑤ 无障碍增强**(`paramAriaValueText` 由 `serializeParamValue` 带单位值 + `param.effect` 首句自动生成 `aria-valuetext`,双语 `aria-label` 满足 WCAG 2.5.3 Label-in-Name,并支持 APG `PageUp`/`PageDown` 约 10% 量程对齐 step 大步进);**⑥ 拖拽数值放大**(拖拽/聚焦显 M3 `28px` 数值气泡 `.pp-bubble` + `tabular-nums`,拖拽速度驱动 `1–1.6×` Scrub Zoom、松手/停顿 `150ms` 弹回);**⑦ `prefers-reduced-motion: reduce` 前庭安全降级**(MDN 同特异性靠后源序规则,取消拇指缩放/刻度脉冲/气泡放大缩放,改为 `opacity: 0.82` / `0.65` 透明度反馈);**⑧ `params ≥ 6` 可选双柄范围过滤**(面板头 WAI-ARIA Disclosure 钮 `aria-expanded`/`aria-controls` 默认关闭,展开 `DualParamFilter` 按 APG Multi-Thumb Slider 规范实现:两柄 DOM/Tab 序恒定、互不越过、`aria-valuemin`/`aria-valuemax` 动态同步、交叠显 M3 `1px` 描边且最右端重叠提 min 柄 z-index 防死锁,仅过滤浏览视图不改 store 值) |
| 一键复刻 Prompt | ✅ | 按签审状态路由:仅 5 条已签审契约(`components/login-form-mascot`、`motion/pointer-guide-expression`、`components/ai-streaming-response`、`components/blocking-loading`、`motion/view-transitions`)输出 Prompt v2(`schemaVersion: 2`,含创意方向、参考层级、反默认、动效编排、角色表演、验收证据与确定性 recorder);其余 269 条未签审契约**不改变面向用户的输出**——保持四层 Scene/Spec/Checks/Interface,站点与 MCP 输出逐字节等于旧版。`verify:prompt-v2` 4,061 项断言(双语段落、站内/MCP 精确 parity、相对旧版字节一致、行为契约段整块入档;旧版基准固定提交 f9f7338);`verify-prompt-test` 四夹具 4/4 满分,274 条中 4 verified / 270 unverified。 |
| 行为契约与打断门禁(V20) | ✅ | 条目可携带 `schema.behavior`(状态 / 打断矩阵 / 不变量 / 状态时间轴 / 实测曲线),DemoStage 渲染状态时间轴,一键复刻 Prompt 整块携带。三条已签审种子:`components/blocking-loading`(JS 时钟——时钟冻结态注入)、`motion/view-transitions`(文档时间线——scrub 轨)与 `components/ai-streaming-response`(JS 时钟——周期节拍,期限直读页面定时器表);`check:behavior` 逐行对拍矩阵、计时器恰在期限那一毫秒触发、每步核不变量,变异测试 15 个变异逮住 14 个(余 1 个为等价变异体)。**盲复刻**(`check:replication`):复刻代理只凭简报(= 一键复刻 Prompt)重建的复刻件,须过与原件同一套判定,并与原件的状态时间线逐采样同态——三颗种子全部落地(门禁 70 项:阻断式 14 + 流式落字 25 + 视图过渡 30 + 登记检查 1;变异测试 18 个变异逮住 18 个);口径是「同代理复刻」:复刻者见过原实现,但只对照简报落笔。打断门禁逮住并修掉的真 bug:视图过渡在返回途中再点同一张卡片时,被顶掉的旧过渡把新过渡的名字摘掉、丢失 morph 组。其余 271 条无 `behavior`,如实跳过。 |
| 行为层感知实验与行为族词表(V20 阶段 4–5) | ✅ | **感知实验**(方法预注册于 `out/design-study/v20/phase0-感知实验设计.md`;原始数据、分析脚本入库):实验 4 盲复刻前后测——「无词表 Prompt」(V20 之前的渲染器 `1390c3f` + 回填前的 schema `9650d19c`)对「带词表 Prompt」(当前简报),原件 / 前测 / 后测三条件 × 三种子 × 双跑,判定器与词表无关(只取两版简报共有的行为与接口,读数只看在场量)。结果如实:名称无关判定清单通过率 100% → 100%、在场量时间线与原件逐采样一致率 97.8% → 100%,**差 2.2 个百分点,未过预注册的 15 个百分点判定线**——三颗种子的散文体交互契约已写全这些规则;词表的增量在时间线(流多长、第几拍落什么态)与「只有词表给出的验收接口才驱动得了」的矩阵行(三颗种子 44 行里 18 行),不在两版简报共有的行为上。执行方 N=1、条目 N=3,标「试点,不进结论」;判定器见到首版数据后修订 4 处,逐条写在报告里(`out/design-study/v20/perception/report.md`)。实验 1–3(因果读感 / 时长判别阈 / 可打断偏好)须真人被试:采集台 `scripts/perception/lab/index.html` 与统计脚本 `scripts/perception/analyze.mjs`(Fisher 精确、二项精确、Mann-Whitney)已备并冒烟通过,**数据未采集**,不以机器代理顶替。**行为族词表**(`check:vocabulary` 50 → 68 项):家族八「行为」20 格(时间 / 状态 / 流 / 输入 / 环境 × 启动 / 进行 / 打断 / 收束;14 收录 / 4 待提取 / 1 有据不适用 / 1 cross-ref),由阶段 0 候选模式清单经 `scripts/vocabulary/build-behavior-family.mjs` 生成、不手改;SKOS 另存分片 `data/vocabulary/concepts-behavior.json`(头概念 + 16 收录词;不重写 V19 的 `concepts.json`,门禁两片合并校验,共 143 概念);方言 38 条只收机器面核得到的——XState 5.33.5 / Motion 15.0.3 取自 npm 类型声明(25 条声明逐条核对,tarball 摘要三对照),Radix / Ant Design / TDesign / Chakra 取自 V19 冻结语料的 props 面;六家实收条数记在 `families/behavior.json` 的 `vendors` 台账(XState 5 / Motion 11 / Radix 2 / Ant Design 1 / TDesign 1 / Chakra 0——其冻结语料里没有对应词形,如实记零)。覆盖率报告(`out/design-study/v20/coverage/`,`pnpm run vocab:coverage`):Material 转场模式 12 项(已收录 1,适用项覆盖 8%)、Apple HIG Motion 16 项(3,43%)、WAAPI 特性 32 项(17,57%),合计 60 项适用项覆盖 43%(已收录 21 / 待收录 28 / 有据不收录 11);每条带源笔记锚点,数据改了报告没重生成即 FAIL。 |
| 条目参考图(V22) | ✅ | 每个条目一张演示舞台的确定性截图,入库 `public/references/`(构建原样进 dist):274 条 ×(842×560 WebP + 421×280 缩略图),合计 5.7MB + 1.6MB。**采集配方**(`scripts/shoot-references.mjs`;证据 `out/reference-proof/summary.json`):`shot.mjs` 六项确定性配方之上另加——就绪(水合 → 舞台内图片 complete → 网络空闲 → 分片字体二次就绪)、钉拍(导航前装时钟垫片 + rAF 时间戳垫片,虚拟时间推进到 1000ms;文档时间线上的 CSS / WAAPI 动画统一暂停并钉到同一时刻;动画 / 过渡 delay 归零)、定格确认(连拍两张字节相同才截)。**为什么要钉**:不钉时钟时,按时间走的演示截不稳——自播放状态机、rAF 推进的进度、流式落字与光标(首轮 16 条样本里 7 条两次加载截不一致;逐条根因见 `out/design-study/v22/条目参考图-采集台架与普查.md`)。普查另有一个方法教训:整幅像素漂移不能当「演示在动」的证据——减动效下先定格、再隔 2.5 秒重拍,272 条里 151 条舞台像素仍在变,但其中只有 28 条在取样时刻有文档动画在跑(取样紧跟在截图之后,混入了截图触发的重跑;不截图的纯 DOM 复测只剩 2 条,见下一行),排在最前的是玻璃 / 模糊 / 纯文字类静态演示(光栅质量随时间精化的伪影,推断);减动效纪律已在 V23 裁决并落成门禁(见下一行);`out/design-study/v22/减动效审计底稿.md` 留作历史记录。**落盘纪律**:写入模式(`pnpm run references:update`)每条两次加载各截一张,逐字节一致(或只剩抗锯齿级容差)才入库;前两轮分别被拦下 4 条与 3 条,逐条查明根因(原生 CSS `random()` / 缩略图单独截图不稳 / rAF 回调时间戳未被虚拟时钟接管 / 分片字体晚到 / 错峰 delay 仍按真实时间排队)后改配方重拍,最终 272/272 逐字节一致;`layout/css-random`(原生 CSS `random()`)每次加载坐标都不同,按「随机样张」如实标注、不做像素比对。**消费面**:条目页演示面板头「参考图 ↗」(新窗口打开)+ 该页 `og:image`;`index.md` 增「参考图 / Reference image」地址行;`llms.txt` 一行路径规律;MCP `get_entry` 返回参考图地址;Agent Skill 文档;Studio 条目库每行缩略图(懒加载)。**门禁**:`check:references`(第 33 道)对全部条目重截比对入库图,过期 / 缺失 / 静止不下来 / 截不成即 FAIL(2026-12-21 实跑 272/272:271 条逐字节一致 + 1 条随机样张,0 过期 0 缺失);`verify-dist` 断言 zh / en 条目页都带参考图链接且 `og:image` 指向同一张图;`verify-agent-surface` 4,283 项(新增:参考图地址行 + 原图 / 缩略图在 dist + RIFF/WEBP 文件头 + 体积上下限 + llms 路径规律行);`test:mcp` 50/50(新增参考图地址断言);`check:studio` 运行时 15 → 16(缩略图断言)。**口径(如实)**:站内演示舞台的自摄定格,不是任何官方产品的截图;默认参数 / 深色主题 / zh 页 / 减动效——图里没有动效(时序与打断由 `schema.behavior` 与复刻 Prompt 承载),演示里的减动效标记也会被拍进去。台架:gate-kit 新增 `pool`(独立 Edge 实例数;同一实例开多页时软件光栅串行,实测 4 页共用一实例比单页还慢)。 |
| 减动效静置态门禁(V23) | ✅ | 站点纪律「减动效去掉位移、循环、过冲、视差与平滑滚动,不是缩短」此前没有全站门禁。**先裁决**:`check:demos` 虽在减动效下逐条加载,但断言的是可用性;V22 普查按像素与截图后取样判出的「28 条有动画在跑」是伪影——不截图、不装时钟垫片的纯 DOM 复测(水合后第 1 / 3 / 6 / 9 秒各取样一次 `document.getAnimations()`),272 条里静置态有动画在跑的只有 **2 条**,均合规:`motion/scroll-driven-animations` 的进度条绑定 `scroll()` 滚动时间线(`currentTime` 只随用户滚动变),`motion/progress-motion` 的进度条宽度与百分比由 rAF 单次推进(信息型,到点自停)。复测另逮到一处终态缺陷:`progress-motion` 的循环扫光段在减动效下只写了 `animation: none`,滑块停在关键帧起点、被 overflow 裁掉,整段是空轨道(V22 参考图里拍到的就是空轨道)——改为停在轨道中央的静止滑块,参考图重拍。**门禁**:`check:reduced-motion`(第 34 道,`scripts/check-reduced-motion.mjs`)对全部条目在减动效下静置 6 秒,水合后第 1.0 / 2.5 / 4.0 / 6.0 秒各取样一次——① `playState === "running"` 的文档动画并集必须为空;② 全文档不许有 computed `scroll-behavior: smooth`;③ 越过导览阈值(4 秒)后不许有 `data-tour-active`。**豁免按签名绑定**:上面 2 条登记在 `EXEMPT` 里并写明理由,签名(类型:名称→目标[属性]@时间线)逐字匹配才放行,条目多出任何一条没登记的动画照常 FAIL。**瞬时过渡的读法**:全局规则把 `transition-duration` 压到 0.01ms,任何一次样式变化都会生成一条只活一帧的过渡——单次取样撞上不算违规(流式文本追加列表项就会撞上),连续两次取样都在场才算(= 元素正被逐帧写样式);非瞬时动画一次在场就算。**变异自测** 5/5 逮住(WAAPI 循环 / rAF 逐帧写 transform / CSS 平滑滚动 / 带 `!important` 的 CSS 循环 / 豁免条目多出的动画)+ 1 组对照(不带 `!important` 的 CSS 循环不报:全局规则已压停)。**范围(如实)**:静置档只测静置态;交互触发的位移已在 V24 用通用刺激裁决并门禁化(见下一行),第 6 秒之后才启动的动画、定时器触发的单次瞬跳仍测不到。单条 50 秒看门狗(交互档条目更长):页面挂死即判「测不成」并记下卡在哪一步,连续 12 条测不成即中止(首次全站实跑卡死过一次,未复现,根因未明)。链内实跑 272/272(豁免命中 2、违规 0、测不成 0),墙钟 460 秒(5 实例);链外 6 实例 345 秒。证据 `out/reduced-motion-proof/summary.json`,裁决记录 `out/design-study/v23/减动效静置态裁决与门禁.md`。 |
| 减动效交互档(V24) | ✅ | V23 留下的最大缺口是交互触发的位移。**先造仪器再裁决**:对每条条目页施加通用刺激(舞台内前 6 个可交互元素各悬停 + 点击、舞台拖拽、滚轮、键盘、参数面板前两个滑杆),刺激后每 50ms 取样 `document.getAnimations()`,只看 DOM。判据被数据改了三次——时长要读有效时长(`endTime` 含错峰 delay,会把 0.01ms 的瞬现读成「160ms 动画」);「瞬时过渡连续在场」还要加上「位移 / 几何属性取值在变」(错峰 delay 让同一签名的不同动画对象依次出现);键盘要按控件类型限键(`←` / `→` 是站点级的条目翻页快捷键,首轮把页面导走了;Space / 方向键落在滚动容器上会触发浏览器自身的平滑滚动,`components/minimap` 的滚动指示器因此被误判)。**普查(实测)**:两轮全站 272/272、测不成 0;首轮 7 条候选,修订判据后在修复后的构建上复跑剩 4 条,全部合规。裁决:1 条违规——`motion/toast-spring` 在减动效下只把 transition 换成 200ms 线性,变体里的 `y` / `scale` 原样保留,toast 照样被补间位移(文档写的是「纯 fade」);改为减动效下三个变体只留 `opacity`。1 条信息丢失——`motion/haptics-web` 的节拍圆点靠 scale 1 → 1.9,被全局规则压到 0.01ms 后直接落到末帧,圆点毫无变化,而条目承诺「视觉脉冲任何环境都播」;改为减动效下换一组只动透明度与颜色的关键帧(`!important` 把时长按回模式总长),节拍保留、缩放去掉。其余 5 条合规:纯淡入(`motion/stagger-orchestration`)、滚动时间线进度条(豁免沿用)、条目自身的站内覆盖播放教学设计(`principles/reduced-motion-final-state`)、错峰依次瞬现(`motion/choreography`)、滚动跟随指示(`components/minimap`)。**门禁**:`check:reduced-motion` 在静置档之后对信号条目(demo 源码命中 rAF / WAAPI / motion 库 / 滚动时间线,共 61 条)在同一页面接着做一轮交互——非瞬时动画里位移 / 几何属性取值在变、或瞬时过渡连续 ≥3 次取样在场且取值在变,即违规(豁免按签名沿用);只有透明度 / 颜色在变的允许;任一刺激施加失败即判败。**变异自测** 4/4 逮住(点击后 WAAPI 位移 / rAF 逐帧写 transform / 带 `!important` 的 CSS 缩放 / 豁免条目多出的位移)+ 1 组对照(点击后 300ms 纯淡入不报)。**范围(如实)**:通用刺激不是条目专属手势;「信息消失」类缺陷仪器看不见;交互档只跑信号条目(纯 CSS 的交互动画已被全局规则压停);浏览器自身的滚动动画不在站点控制内。链内实跑 272/272,交互档 61 条 / 763 次刺激、位移 0,墙钟 436 秒(5 实例)。证据 `out/reduced-motion-proof/summary.json`,裁决记录 `out/design-study/v24/减动效交互普查与门禁.md`。 |
| axe 实机无障碍门禁(V25) | ✅ | 路线图 V2 留白项落地:此前只有静态四项与 8 个页面的 V14 浏览器检查,全站从未跑过 axe-core 规则集。**先普查再修**:axe-core 4.14.1(开发依赖,版本钉死)注入 dist 全部页面跑全规则——611 页 × 桌面深色 + 浅色 + 移动端深色 = 1833 次,16 条规则、9,100 个违规节点、涉及 565 页(实测;提交前在修前提交的临时检出上按现行配方重测留档 `out/design-study/v25/census-before-fix.json`)。最大一类是代码高亮的注释色(3.05:1,约 3,000 个节点)、舞台铭牌的半透明底(100)与演示里零散的对比度;其余是可访问名、地标唯一性、ARIA 角色误用。**修复**:全局 10 类一处修全站(自带 Shiki 主题只换注释色、铭牌改不透明、星级药丸 `role="img"`、地标加标签、正文链接加下划线、v0 链接的可访问名以可见文案开头、可聚焦元素补角色、可滚动区域可聚焦等);演示内 101 个文件逐条修——对比度按类型:白卡上的字继承站点主题色(深色主题下不可读)、色样墨色按阈值一刀切(改为按亮度取对比度更大的一侧)、自选灰字 / 状态色不达 AA、降透明度把达标色拉到线下;可访问名 / ARIA 角色误用逐条改,正文代码块同步。**豁免三类**(规则 × 页面 × 选择器三元绑定,只放行命中节点):舞台内的标题层级跳级;第三方官方默认色(AntD / Radix / Apple,11 个条目的 a11y 字段补「实测多少、不达 AA、产品里请加深」);演示的受测对象与纯装饰(对比度工作台的试样、HCT tone 50、水印)。**配方被数据改了四次**:不带减动效会把揭示到一半的卡片判成违规;JS 驱动的有限动画要等它收尾;6 个 Edge 实例把本机虚拟内存耗尽、进程被系统杀掉(系统日志事件 2004),默认 4 个;取样前要先滚到演示、等它水合(两轮全量的豁免命中数差 2——整个演示还没挂载就取了样;补上之后连跑两轮 1228 次逐条相同)。**门禁** `check:axe`(第 35 道):每个「页面 × 条件」一条断言,未豁免违规 = 0 才 PASS;瞬时性失败自动重测一次,单条 60 秒看门狗;另有一条站内补充检查 `aria-hidden-focusable`(axe 的 `aria-hidden-focus` 在页面有可见 dialog 时直接放行,补充检查不看 modal);变异自测 7/7 逮住 + 对照 1。链外全量复测(含移动端:611 页 / 1833 次,4 实例):第 5 轮 1750 通过 / 83 失败——其中 72 次是门禁自己的错(豁免范围按 zh 路径登记,英文页没命中),其余 11 次、8 处真残余逐条修;第 6 轮 1832 / 1833(豁免命中 528,测不成 0,重测 0,墙钟 922 秒),唯一失败是流式响应滚动区的时序相关溢出,补 `tabIndex` 后定向复测 6 / 6。**提交前另做四路只读审查**(门禁脚本 / 站点代码 / 97 个演示修复文件逐行 / 档案对证据),读源码核实为真的全部修掉:批量修复脚本重跑时叠加出来的重复声明(6 个文件);`icon-color-states` 被一并加深的回归(图标还原 Carbon Cyan 50——条目的立论是图标按 WCAG 1.4.11 只需 3:1;标签文字单独取色,正文补「过图标 3:1 不等于过文字 4.5:1」);6 个 AI 组件演示里不存在的 token `--text-1` 共 53 处映射到 `--text`(其中「思考中」微光文字、骨架屏微光、拒答卡左边框因声明整条失效,此前从未显示过);`overlay-entrance` 减动效下打开的面板停在入场起点;`check:axe` 的四处盲区(水合超时不重测、补充检查漏「aria-hidden 元素自身可聚焦」、`--only` 空参、演示页计数)与 overlay recipe 的空等待。**门禁自己也被读了两遍**:默认移动端的英文首页路径键写错(`en/index.html`,归一后是 `en/`,少跑一页),改正后同一产物复跑 1232 次,逮住 `motion/overlay-entrance` 关闭态的两个按钮仍在 Tab 序(`aria-hidden` 不改可聚焦性;此前没报,是被该 demo 减动效下「关着却不透明」的终态缺陷和 axe 的 `isModalOpen()` 放行掩盖)——补 `inert`、修减动效终态、正文同步、参考图重拍;修掉终态缺陷后全站演示门禁露出它一直靠这个缺陷才通过(改参数看不见舞台变化)——补 normal-motion recipe(读入场动画首 / 末帧关键帧,变异自测 1/1)。**顺带修掉一个隐患(视觉门禁拦下的)**:7 张视觉基线未过,根因不是铭牌改不透明,而是本波改了 `astro.config.mjs` → Astro 清空内容数据仓 →「策展序」整站重排(此前并无定义,实为数据仓的 Map 插入序;272 条里只有 2 条还在原位);旧序从线上 sitemap 取回,钉死为 `src/data/curation-order.mjs`(`listEntries()` 单一入口、13 处调用全改走它,`verify-entries` 断言与条目目录一一对应,变异自测 1/1),重建后逐位还原 272 / 272。证据 `out/axe-proof/summary.json`,裁决记录 `out/design-study/v25/axe-实机验收与门禁.md`。Lighthouse 一次性实测(只记数、不做门禁):首页 performance 72 / accessibility 100 / best-practices 100 / seo 100(FCP 2.4s、LCP 2.6s、TBT 0、CLS ≈ 0),components 分类页 69 / 96,button 条目页 72 / 97,Studio 58 / 92,学习路径页 77 / 96;本机无 GPU、软件光栅,performance 只作量级参考,完整数字在 `out/design-study/v25/lighthouse.json`。Studio 的 CLS 0.207 随后修掉(白板是 client:only 岛屿,页面侧在桌面档占住就绪态的高度;同配方复测 0.010);`target-size` 不改——白板上摆的是等比缩放的交互标本,默认板在「适应画布」下有小于 24px 的目标(WCAG 2.5.8),记入已知局限。 |
| 舞台可读性与版面(V26) | ✅ | 参考图逐张目检(272 张)露出的三类问题:舞台内文字看不清 45 条、版面 22 条(内容压在左上角铭牌下 / 被舞台边缘裁掉 / 芯片叠印)、调参数等于没调 20 条——既有门禁一条都没管到(axe 的 `color-contrast` 对底色牵涉舞台的文字记 incomplete;没有门禁看内容在舞台里的位置)。**先普查再修**:自写探针(字色经 1×1 canvas 转 sRGB、底色链自下而上合成、按 WCAG 算对比度并归因到具体规则)全站 544 条任务,修前 95 条 / 671 个节点;探针自身被数据改了七次(最大的一次:合成时 alpha 固定成 1,「浅字浅底」整类漏检)。**修**:规则级机械替换两批 + agent 分批手修 + 收尾,改 131 条条目与 2 个配方演示——字色换站点 token、深色半透明面在浅色主题用 `light-dark()` 加深、说明文字的整层透明度换 `--text-dim`、铺满的场景抬出 48px 顶部安全区让开铭牌;自动修复带来 9 处回归(固定浅色面板上的字被换成随主题的 token),全部由 axe 门禁抓回、逐处手修。顺带根因化「调了等于没调」两族:`cssVar` 百分比参数被 `calc(var(--x) / 100)` 除成 1.15%(5 条,aurora 极光发灰等);参考图采集时钟从 0 起步时 motion-dom 的渲染去重永不触发(3 张参考图停在错的起点)。修后同一台探针 2 条 / 41 节点,全部是登记的豁免。**门禁**:`check:axe` 增两道站内补充检查 `stage-text-contrast` / `stage-layout`(桌面档;压铭牌看文字盒、出界看可见盒;祖先裁切按包含块判;豁免 4 条),变异自测新增 4 项;`verify-entries` 增百分比参数除法断言;采集器时钟起步 1ms。**提交前目检**:131 条改动条目修后逐条看深浅两套截图,又抓到 5 处门禁报「通过」的缺陷——开关从来没画成开关(按钮漏了 `className`,整组样式从未生效)、锚点浮层伸出舞台 25px(门禁自己的盲区:fixed 元素不被中间的 overflow 容器裁)、「起点」按钮盖住说明文字等;随后做了一次全站「样式从未生效」静态普查(3,197 个类名里 19 个从未被引用:真问题 1 个已修,误报 8、死规则 10 未动;连同目检先抓到的 switch 共 2 个)。参考图重拍 127 条。档案 `out/design-study/v26/`。 |
| 窄屏档舞台版面(V27) | ✅ | V26 档案如实留下「版面门禁只在桌面档判」:把门禁自己的判法搬到 360×740(舞台 294×320),272 条条目页通过 157 / 失败 115(压铭牌 91 条、伸出舞台 56 条;265 个节点,伸出 >60px 27 处、最大 275px)——此前没有任何门禁看窄屏档的舞台。**先调研再定案**(实测):只给舞台加最小宽度解决不了(拉到与桌面同宽仍失败 40 条,是高度:320 对桌面的 560);「统一画布下限 560 + 隐藏铭牌」门禁读数好看(360 档 248 / 24),但自写的可见度探针量出 294 宽的窗口只看得到 560 画布的一半(中位 0.75;420 画布 0.93)——对本来放得下的 157 条是倒退,否掉。**定案三件事**:单栏档(≤900px)整档隐藏舞台铭牌(360 档 91 条、768 档 35 条的内容压在它下面);可拖画布按需声明、不限档位——横向构图就是立论本身的条目写 `.demo-stage { --stage-min-width: <px> }`(V27 落 4 条:table 400 / pill-morph-tabs 440 / holy-grail 600 / dataviz-dashboard-density 760;V28 的 spacing-scale / breakpoints 另声明 560,现共 6 条),站点脚本在可拖时挂 `tabindex` + `role=region` + 双语名称、把初始滚动位置对到内容权重最大的窗口;其余 76 条逐条做窄屏布局(先真适配,再声明画布,最后才内滚动;桌面档零改动——静态复核:去掉 ≤900 / ≤640 媒体块后,与 HEAD 的差异恰好是那 4 条画布声明)。**目检三轮**又抓到门禁报「通过」的问题:事件日志族的场地与面板在 768 / 900 档折成上下两行(`flex-wrap` 在基准宽之和超出容器时就整行折行:604 < 300 + 300 + 12;15 条里 13 条)、360 档面板 360–380 高——其中 10 条不在任何失败名单里;缩小后的拼版误读过一次,改用原尺寸截图 + 机械版面转储纠正。**门禁**:`stage-layout` 各档都判,有演示的页面新增 360 / 768 / 900 三档(链内 1232 → 2354 次);判据被数据改了三处(自带裁切的文字容器,文字盒先被自己的盒子裁一道 / 变异注入点按舞台宽度取 / 文档流里的元素整块掉到台外算缺陷——`result-page` 的操作按钮整行在舞台下沿之外,门禁四档全 PASS);变异自测 13 项(新增 `stage-flow-out`)。**参考图一张未重拍**,但排查了一条回归:采集器里站点脚本的首次执行落在视口 1×1 的瞬间,误判「可拖」→ 改内边距 → 靠 JS 量位置定位的气泡量到了错坐标;补「布局没就绪不判」护栏后全量 271 条一致、0 过期。档案 `out/design-study/v27/`。 |
| AI agent 通道(llms.txt + 条目 .md + DTCG + Skill) | ✅ | `dist/llms.txt` 346 行(2026-12-26 实跑),含十分类、9 份配方、6 条路径与图谱清单;每条目提供 `index.md` 与 `tokens.json`。Agent Skill 源文件与静态发布副本同文。 |
| MCP server(八工具) | ✅ | 零依赖 stdio JSON-RPC,协议 2025-03-26;八工具 = `search_entries` / `get_entry` / `build_prompt` / `list_categories` / `get_recommendations` / `get_recipe` / `get_path` / `build_board_prompt`。v2 `build_prompt` 与站内共用 `src/lib/prompt-v2.mjs`;`get_entry` 返回 DTCG 地址与参考图地址(V22);`build_board_prompt`(V21 白板)把板文件 / 分享链接 / 内联板 JSON 编译成整板复刻 Prompt,节点内嵌的条目 Prompt 与 `build_prompt` 逐字相同。`test:mcp` 50/50 通过(含参考图地址断言)。 |
| shadcn registry(75 件) | ✅ | components 分类 75 条 demo 全部发布为 registry item + index(`public/registry/`,75 item + index.json 共 76 个文件;范围随 components 分类增长同步发布)。`verify:registry` `{"expected":75,"items":75,"problems":0}`(2026-12-20 实跑)。 |
| Open in v0 | ✅ | 条目页「在 v0 打开」次级按钮(`src/components/PromptExport.tsx`):把当前复刻 Prompt `encodeURIComponent` 进 `https://v0.dev/chat?q=…` 新窗口打开并自动预填;编码后的链接超过 7,000 字符(`src/lib/prompt.ts` 的 `V0_URL_MAX_LENGTH`)时不再生成外链,改为不可聚焦的说明态(复制 / 查看 / 下载三种出口保留)。URL 方案来源:官方 URL 参数文档已下线(现行 v0.app/docs 与 vercel.com/docs/v0 均无 URL 参数文档),方案按 2026-11-21 curl 行为实测核验(307 跳转链 `v0.dev/chat → v0.app` 一路保留 `q`,终页 RSC payload 含预填 prompt),属**官方未背书、行为验证**方案,失效时回退「复制 Prompt + 打开 v0 首页」(证据链见该文件头注)。收口实跑分布(`verify:prompt-v2`,2026-12-09):四层 Prompt 编码后超过阈值即降级为不可聚焦说明态,复制 / 查看 / 下载三出口与主按钮「复制复刻 Prompt」文案逐字不变;zh 241 条说明态 / 4 条保留外链,en 196 条保留外链 / 49 条说明态 |
| 参数快照分享链接 | ✅ | `src/lib/shareLink.ts` 把当前参数快照序列化为 `#s=name=value&…` 追加到当前地址;「分享参数链接」按钮一键复制完整链接(`src/components/PromptExport.tsx`);打开链接时 `DemoStage` 挂载解析恢复——仅恢复 schema 中存在的参数,非法值过滤、数值按 min/max 收敛 |
| 白板 Studio(V21) | ✅ | `/studio/` 与 `/en/studio/`(`src/components/studio/`):把既有条目拖上画布、摆位、逐节点调参,再导出整板一比一复刻 Prompt。**274 个 Demo 一行不改即可上板**(V21 全量体检 272/272,V28 新增两条补测 2/2,证据见 `out/design-study/v21/` 与 `out/design-study/v28-foundation/` 的 studio-entries):节点把实例键 `条目id@节点id` 当 entryId 传给 Demo,`ParamStore` 按这个字符串建表,同一条目的多个节点各有一份参数(`check:studio` 运行时断言两实例隔离);实例键永不触发闲置导览(`demo-tour.ts`)。节点 = 条目页演示舞台(842×560,门禁对条目页实测核对)的等比缩略:宽 432 时高恒为 318,创建与导入按同一式归一、不量内容;四张内置模板是 960×716 自由画布上的 2×2 等大网格;白板页容器放宽到 1760,「适应画布」在 1440×900 下整板 70% 可见。数据形状与编译器单源 `src/lib/board.mjs`(站点岛屿、MCP、门禁三处共用):稀疏参数覆盖表、行聚类布局编译、ASCII 示意图、双语 Prompt、分享链接编解码(`#b=`);外部输入过 `color-guard`(只收 hex / oklch,108 个 schema 颜色值零误伤、注入串全拦)。导出两种模式:完整 = 每个节点逐字内嵌条目页「复制复刻 Prompt」全文(门禁断言逐字包含),精简 = 只留目标 / 场景 / 规格段。板留在用户侧:浏览器自动保存、命名保存、`*.atlas-board.json` 板文件、分享链接;站点无服务端状态。已知边界(如实):① 画布上摆的是条目页同款交互标本(带说明行),不是去壳成品组件;② 44 个条目的 demo 用了写死 DOM id,同板放两个副本会 id 重复(调色板打「固定 id」标);③ demo 的 `<style>` 是全局的,274 个 demo 两两之间有 107 对条目存在同名类(或 @keyframes)而规则体不同,同板时画布预览互相覆盖——`src/data/studio-entry-notes.mjs`(`node scripts/gen-studio-entry-notes.mjs` 生成)列全 172 条,右栏只在板上真出现时提示,四张内置模板零互扰,导出的 Prompt 由条目参数编译、不受影响。条目库每行带该条参考图的缩略图(V22;懒加载,空查询直出 274 行时只拉近视口的那几张)。`pnpm run check:studio` 静态 22 项 + 运行时 16 项;`scripts/measure/studio-entries.mjs` 全条目上板体检。 |
| 内嵌对比度校验组件 | ✅ | `src/components/ContrastChecker.tsx` 附加面板渲染于 color 分类两条目(`color/oklch-workflow` / `color/wcag-contrast`)的演示舞台内(`src/components/DemoStage.tsx`):前景/背景实时实算 WCAG 对比度比值(`src/lib/color.ts` `contrastRatio`,与 wcag-contrast 条目同一实现) |
| @property 类型约束 | ✅ | `src/styles/global.css` 为示范条目 styles/glassmorphism 的参数变量声明 `@property` 类型(`--glass-blur` / `--glass-fill` / `--glass-border` / `--glass-radius`),变量未设也有类型化回退、不支持的浏览器整条自然跳过;count-up 条目的 `--num` 同法 |
| 明暗双主题 | ✅ | 默认深色、浅色一等公民(语义层不变、值分主题);`localStorage("atlas-theme")` 持久化 + head 防闪烁脚本 + `theme-color` 双 meta;两套 token 对比度门禁 12/12 实算达标 |
| 资源导航 | ✅ | `/resources/` 与 `/en/resources/`:30 条资源 × 五组(官方规范 / 组件库 / 交互与动效工具 / 灵感画廊 / 深学文档),全部真实 URL、整卡外链 |
| 趋势追踪页 | ✅ | `/trends/` 与 `/en/trends/`(`src/pages/trends.astro` + `src/data/trends.ts`):2023–2026 设计趋势「兴起/退潮」时点快照,逐条提炼自 `out/research/03-visual-style-trends.md` §二并注明出处与口径(份额类数据标注「单一 AI 设计工具请求份额,非市场采用率」);`relatedEntries` 站内互链有构建期守卫,写死死链直接构建失败;本次实测 build 产出两页(`dist/trends/`、`dist/en/trends/`) |
| 子路径部署适配 | ✅ | 站点作为 GitHub Pages 项目页发布在子路径 `/uiux-atlas/` 下(`astro.config.mjs`:`site: "https://rethymus.github.io"` + `base: "/uiux-atlas"`):所有站内地址经 `src/lib/urls.ts` 的 `withBase()` 生成,已覆盖页面链接、静态端点(llms.txt、条目 `index.md`、robots.txt、sitemap.xml)、页脚链接、11 个演示文件的照片路径、命令面板的运行时请求(`registry/palette.json`)、字体预载地址、404 页与 MDX 正文互链;门禁同步加锁——`verify-dist` 新增「产物内所有站内地址必须带部署子路径」断言(本次实跑 27,552 处带 `/uiux-atlas/` 前缀,0 种取值漏网),`check-perf` 新增「照片地址带部署子路径」断言,`test:mcp` 新增「`get_entry` 条目 URL 带部署子路径」断言;`mcp/server.mjs` 与各校验脚本直接读取 `astro.config.mjs` 里的 `base`,换域名/子路径只需改这一处 |
| 视觉回归门禁 check:visual | ✅ | dist 二十张样页(V17 增加首页 1280/768/360 与英文深色)确定性截图与 `docs/visual-baseline/` 基线逐像素对比:浏览器用**系统已装 Microsoft Edge 的 headless 模式**(不下载任何浏览器二进制),1440×900@1x,确定性配方六项(统一隐藏滚动条 + 软件光栅、主题先于页面脚本预置、`prefers-reduced-motion` 冻结动效、`fonts.ready` + 固定 settle + 视口抖动全量重栅、node:http 本地伺服 dist、全新临时 profile,详见 `scripts/check-visual.mjs` 头注)——**同构建双跑逐字节 diff = 0 为基线落盘前置证明**(V10 扩容时双跑十张 sha256 全部一致;V11 落地时 light 两页基线因页脚「切换音效」区页高变化与 bento count-up 数据随条目数漂移、按同纪律重建,见 [docs/liquid-theme.md](docs/liquid-theme.md) 基线说明;V13b 随参数面板滑杆升级与滑杆域 11 条新增重建受影响样页基线 `components-dark`/`graph-dark`/`home-dark`/`home-light`/`en-home-light`/`styles-glassmorphism-dark`;收口轮仅重建 `home-light`/`en-home-light` 2 张——V18 页脚契约 li 与条目页瘦身改变 body 高度,浅色 `--bg-wash` 光晕按 body 高度百分比定位随之漂移、渐变带 ±1/255 取整翻转,dark 页零差异,原因已写入 `scripts/check-visual.mjs` 基线注释),**变化像素占比 ≤ 0.1% 通过**;无浏览器环境设 `ATLAS_ALLOW_NO_BROWSER=1` 放行 SKIP(exit 0);详见「快速开始」命令表行 |
| 本地一键发布到 gh-pages(不依赖 GitHub Actions) | ✅ | `pnpm run deploy`(`scripts/deploy-gh-pages.mjs`,零依赖:仅 node 内建模块 + git):构建 → 在临时 worktree 里做一次孤儿提交 → 强推到远端 `gh-pages` 分支 → 清理;自带 `.nojekyll`;工作区有未提交改动时拒绝发布,`--dry-run` 不推送,`--skip-build` 发布现成产物。部署不依赖托管方的 CI,从本地一条命令即可发布;在线站点 `https://rethymus.github.io/uiux-atlas/`,步骤见「部署」 |
| 平台专有材质 | ⚠️ | Web 近似复现:`liquid-glass`(折射用 SVG `feDisplacementMap`)、`fluent-acrylic`(模糊半径未公布,blur 24px 为社区常见近似)、`swiftui-materials`(六档透明度/模糊为社区近似表,官方未公布数值)——条目内逐处标注 |
| SwiftUI API 面 | ⚠️ | `swiftui-spring`、`swiftui-materials` 等条目为**对照演示**:Web 端呈现参数语义与趋势,换真机仍以系统渲染为准 |
| 代码拆解 | ⚠️ | MVP 形态 = 高亮代码块 + 逐段注释(双语 MDX 四段 h2;`BreakdownTabs.tsx` 按 h2 分组为 tab);教学叙事完整版(拆解↔内容联动的四段教学叙事)未完成,见路线图未勾选项 |
| Prompt 校验 | ⚠️ | **本机代理指标**:四夹具正则判定(glassmorphism 7 项 + slot-spring 5 项 + login-form-mascot 6 项 + pointer-guide-expression 6 项),每夹具阈值 ≥ min(5, 总项数),作为内部回归基线;「已验证」= 夹具满分、「验证中」= 在测未满分、「未验证」= 未跑如实显示;新旧结构对比为同夹具正则存在性判定(旧结构基线钉死在四层结构落地前的最后一个提交 `8865d714`,不随 HEAD 漂移;2026-12-20 实测旧 4/5 → 新 5/5;prompt 命中 ≠ 复刻必真,如实标注);非跨 agent 公开基准(prompt 质量无外部标准,蓝图已如实标注为工程推断) |

### 刻意不做(❌)

- **后端 / 账户 / 云同步**:纯静态,无任何服务端——学习图集不需要账户体系与云端状态,引入即违背「纯静态无追踪」承诺(见顶部 NOTE)。
- **实盘设计趋势抓取**:内容为 2026-11-20/21 调研快照,不做实时趋势抓取;趋势追踪页已落地为时点快照(见上表 ✅ 行),**刷新脚手架已就位**(`scripts/refresh-trends.mjs`:打印季度刷新操作手册、并在 `lastReviewed` 距今 >90 天时 `exit 1` 提醒;数据重抓仍需人工执行调研流程——做法:重跑 `out/research/03` 的联网检索流程后替换 `src/data/trends.ts` 数值,统计口径与来源原文以 03 号调研为准;见路线图「季度刷新自动化」)。

### 非法输入行为契约

条目数据不是"宽容输入":每个 `schema.json` 都过 `src/lib/schema.ts` 的 zod 契约(经 `src/content.config.ts` 挂进 Astro 内容集合),**任何字段不合规 → `astro build` 直接失败,不会静默忽略**。在此之外,`scripts/verify-entries.mjs` 再做一层独立机器复检(274 条期望清单、双语字段非空、`sources` 必须 http(s) URL、params 逐类型的 shape、`nameZh` 覆盖、components 条目 subgroup ∈ 七值、可选 `techniques` 值必须命中 `src/data/techniques.ts` 封闭词表与可选条目级 `presets` 键必须命中本条目 params),任一 problem 即 `exit 1`。

## 🧰 技术栈

| 层 | 选型 | 理由(详见 design-spec) |
|---|---|---|
| 框架 | Astro 5(`^5.7`,实测 5.18.2) | 内容站以静态为主,demo/面板/过滤按需水合为岛屿;双语 i18n 路由内建(zh 无前缀,en `/en/`);内容集合承担条目数据校验。选型出自蓝图「方案 C:Astro + token 管道」 |
| UI 运行时 | React 19 岛屿 | demo 组件、参数面板、过滤栏、Tabs、hero 迷你演示均为 React 岛屿;与 motion v12 生态同构 |
| 动效 | `motion` ^12 | JS 型参数(弹簧族)由同一 store 直接驱动;JS 弹簧统一官方默认 bounce 0.25 / damping 10(spec §2.6);静态动效一律纯 CSS 零 JS 化(spec §6c 移植规则) |
| 数据校验 | `zod` ^3.24 | 条目 schema 契约(6 种参数类型逐型校验);非法输入 → build 失败(见上方行为契约) |
| 样式 | 原生 CSS 语义 token(单文件 `src/styles/global.css`) | 深浅两主题共用语义层、值分主题(spec §2.1);无 Tailwind、无 CSS-in-JS,设计 token 即单一事实来源(spec §2 全表) |
| 字体 | 自托管 @fontsource:Inter Variable + Noto Sans SC(400/500/700) | 不引入 SF Pro(许可与跨平台一致性,spec §2.2);JetBrains Mono **未打包**,仅作 `--font-mono` 首选并回落系统等宽栈 |

## 🚀 快速开始

前置依赖:Node ≥ 18.17(Astro 5 基线)、pnpm ≥ 7.1(或 npm ≥ 9.6.5)——以上数字来自 **`astro` 包的 engines 声明**(本仓库锁定 `astro@5.18.2`,其 engines 为 `node 18.20.8 || ^20.3.0 || >=22.0.0`、`npm >=9.6.5`、`pnpm >=7.1.0`;本仓库自身 package.json 未另设 engines 字段)。

```bash
# 在仓库根(即本仓库克隆目录内)直接执行,无需 -C 前缀
pnpm install                        # 安装依赖
```

| 命令 | 作用 | 门禁(不达标 `exit 1`) |
|---|---|---|
| `pnpm dev` | 开发服务器(`http://localhost:4321/uiux-atlas/`,含 base 子路径) | — |
| `pnpm run build` | 全站静态构建到 `dist/` | 内容集合 zod 校验;2026-12-26 实跑 615 页(52.45s)。 |
| `pnpm run check`(`astro check`) | 类型检查 | 2026-12-20 实跑 514 files,0 errors / 0 warnings + 59 hints。 |
| `pnpm run check:all` | 全量验证链 | 2026-12-26 V28 收口实跑:**check:all 35 道全绿**(退出码 0;链内三轮——第 1 轮开跑约 11 分钟后主动停掉:来源审计露出一条被 w3.org 的 403 盖住的死链,改完再跑;第 2 轮在行为模糊器失败(`components/blocking-loading seed-1002` 台架异常),时间窗与同时运行的另一个无头 Edge 截图作业重合,属环境干扰;第 3 轮全绿 = 最终证据,11:08–12:43,墙钟约 95 分钟;其间还补过两条新演示的移动端版面)——541 files 类型检查 0 errors(hints 59)、615 页构建、清单 274/274(notices 5)、产物 612 页 missing 0、注释卫生 537 文件 0 命中、行为模糊器 94 项、帧序列 10 项、盲复刻 70 项、白板静态 22 + 运行时 16、对比度 12/12、性能 46 项 0 失败、布局 73/73、静态无障碍 615 页 0 违规、主题动效 10 页、导航 15 项、Precision Lab 13 项、搜索 11 项、Selection Lab 37 项、标本台 42 项、V14 recorder 17 项、V14 无障碍 91 项、axe 实机门禁 615 页 / 2370 次(全部页面 × 桌面深浅 + 移动端深色 574 次 + 窄屏深色 566 次;未豁免违规 0、测不成 0、重测 0、演示页 2264、豁免命中 829,墙钟 1453 秒)、Prompt 三态 274 条 tracked / 4 verified(新旧结构对照:旧 4/5 → 新 5/5)/ Prompt v2 parity 4,061 项(5 已签审 + 269 派生)/ 词表 68 项 / MCP 50/50 / registry 75/75 / 关系 822 条稀疏 0 / 图谱 37 项、参考图 274/274(266 条逐字节一致 + 7 条容差内 + 1 条随机样张,墙钟 309 秒)、减动效 274/274(交互档 61 条 / 764 次刺激,墙钟 451 秒)、视觉 20/20、README 截图 9/9、全站演示 274/274(0 失败 0 harnessErrors);链外 check:contracts 35/35、check:demo-tour、check:live 本地干跑 610/610 于同日在最终产物上复跑。读数取自「V27 旧快照 + V28」的合并工作树(axe 的移动端与窄屏两档来自 V27 对 `check-axe.mjs` 的扩展);V28 两笔单独入主分支后、V27 合入之前,axe 一道仍是 V26 口径 |
| `pnpm run check:contrast` | 双主题 WCAG 对比度门禁(`scripts/check-theme-contrast.mjs`) | 文本 ≥4.5:1、UI 组件 ≥3:1,共 12 组配对,任一不达标 `exit 1`;本次实测 12/12 达标 |
| `pnpm run check:perf`(先 build) | dist 关键页面性能门禁 | 六关键页 46 项断言:HTML 字节预算、island 上限、照片策略、子路径、字体 preload 与 Selection Lab 静态/岛屿边界;本次 0 失败。 |
| `pnpm run check:a11y`(先 build) | dist 全量 HTML 无障碍静态门禁 | 四断言:img alt、图标钮具名、恰一 h1、html lang;2026-12-26 实跑 615 页逐页通过,0 违规。 |
| `pnpm run check:nav-fx`(先 build) | 导航指示器、指针 guide 与主题快照行为门禁 | 15 项:导航几何、单指针流、默认关闭、命中不变、单次涟漪、冻结/恢复、reduced/coarse/rec 降级与主题起点;收口实跑(`node scripts/check-nav-fx.mjs`)退出码 0(15 checks,0 failures)。 |
| `pnpm run check:precision-model` | Precision Slider Lab 纯模型门禁 | 13 项:clamp/quantize、刻度滞后与释放吸附、弹簧帧率独立、异常 delta、reduced-motion 零子步与确定性 trace;收口实跑(`node scripts/check-precision-model.mjs`)退出码 0。 |
| `pnpm run test:palette-search` | V17 搜索/标本台纯逻辑门禁 | 11 项:版本化索引、双语子序列/前缀、稳定排序、274 条目与四标本、三格上限、预览值继承、共享时长与确定性 Prompt;收口实跑(`node scripts/test-palette-search.mjs`)退出码 0。 |
| `pnpm run check:specimen-bench`(先 build) | V17 命令面板/标本台浏览器门禁 | 42 项:native modal、快捷键、IME、加载/失败重试、预览、三格上限、共享时长、复制兜底、目的地导航、无 JS、320px reflow、44px、reduced/forced-colors、7 张交互基线、recorder 参数隔离与两次 recorder 像素一致;收口实跑 42/42、退出码 0(本轮修复截图 `captureBeyondViewport` 缺省导致的重铺相位摆动,此前 0%/1.72%/38% 三态)。 |
| `pnpm run check:selection-lab`(先 build) | Precision Slider Lab 行为与确定性门禁 | 37 项:720 帧算术、键盘 Tabs、Range/Number、Direct/Detent/Spring 因果、目标/响应标记、刻度带、焦点、语义、读屏文本等价、44px、对比度、锚点、多视口溢出、reduced/forced-colors、无 JS、英文移动端与六个时间点三次像素一致;收口实跑(`node scripts/check-selection-lab.mjs`)退出码 0。 |
| `pnpm run check:v14-recorders`(先 build) | V14 两条目 recorder 契约门禁 | 17 项:hook/loop、纯 step 脚本、状态时间线、trace 与三次逐像素一致;收口实跑(`node scripts/check-v14-recorders.mjs`)退出码 0。 |
| `pnpm run check:v14-a11y`(先 build) | V14 浏览器无障碍门禁 | 91 项:双语语义、可访问名、触屏目标、390px 溢出、reduced-motion 与 forced-colors 降级;收口实跑(`node scripts/check-v14-a11y.mjs`)退出码 0。 |
| `pnpm run check:axe`(需 build) | axe 实机无障碍门禁 | `scripts/check-axe.mjs`:Edge headless,默认 4 个独立实例并行;全部页面 × 桌面深色 + 浅色,有演示舞台的页面(条目页 / 配方页 zh / en)另跑移动端深色 360×740,zh 页面再跑 768×1024 与 900×1200 两档单栏档(V27;其余页面默认只跑 10 个关键页的移动端;`--mobile` 全量、`--only` 点名(各档都跑)、`--workers n`、`--mutate <名>` 变异自测);仿真减动效,先滚到演示等它水合(条目页 / 配方页 / Studio)再回到页顶,等有限动画收尾后注入 axe-core 跑全规则,另跑三条站内补充检查——aria-hidden 元素自身与其后代里的可聚焦元素(不受 axe 的 isModalOpen 放行影响);V26 起 `stage-text-contrast`(舞台内自己带文字节点的元素:底色链逐层合成后按 WCAG 判 4.5:1 / 大字 3:1,axe 对这类文字记 incomplete)与 `stage-layout`(压在铭牌下、或伸出舞台 >1px 被 `overflow: hidden` 裁掉;V27 起各档都判——单栏档铭牌整档隐藏,「压铭牌」在窄屏档自然不命中;自带裁切的文字容器,文字盒先被自己的盒子裁一道;文档流里的元素整块掉到台外算缺陷,absolute / fixed 与停在台外的定位容器不算;祖先裁切按包含块判——fixed / absolute 元素不被中间的 overflow 容器裁);豁免按「规则 × 页面 × 选择器」登记(V26 新增 4 条),瞬时性失败自动重测一次。2026-12-26 V27 链内实跑 611 页 / 2354 次:通过 2354、未豁免违规 0、测不成 0、重测 0、演示页 2248、豁免命中 829(演示的受测对象 187、舞台内标题层级 484、第三方官方默认色 138、纯装饰 20),墙钟 1075 秒(4 实例);变异自测 V25 7 项 + V26 stage 四项 + V27 `stage-flow-out`(12 项各 5 次任务:桌面深 / 浅、360、768、900),11 项全部逮住,`stage-plate-overlap` 只在桌面档命中(窄屏档没有铭牌,符合设计),对照不报。2026-12-26 V28 链内实跑 615 页 / 2370 次(桌面深浅 · 移动端深色 574 次 · 窄屏深色 566 次):通过 2370、未豁免违规 0、测不成 0、重测 0、演示页 2264、豁免命中 829,墙钟 1453 秒(4 实例)。V27 落到 V28 之上后,2026-12-26 14:10–15:26 在最终树上把全链又跑了一遍(35 道全绿,墙钟约 76 分钟):axe 615 页 / 2370 次,通过 2370、未豁免违规 0、测不成 0、重测 0、演示页 2264、豁免命中 829,墙钟 955 秒(4 实例);参考图 274 / 274、减动效 274 / 274、全站演示 274 / 274。 |
| `pnpm run check:visual`(先 build) | dist 视觉回归门禁(`scripts/check-visual.mjs`;devDependencies 仅 `puppeteer-core` + `pngjs`,浏览器用**系统已装 Microsoft Edge 的 headless 模式**,不下载任何浏览器二进制) | 十六张样页(首页 dark / light / 390px、styles/glassmorphism dark、motion 分类 dark、resources dark、trends dark、登录角色 dark / 390px、指针向导 dark、Selection Lab 配方 dark、recipes/glass-card-pro dark、paths/path-zero-to-glass dark、components 分类 dark、graph 页 dark,以上除 en 首页 light 外均为 zh)1440×900@1x 确定性截图(确定性配方六项,详见脚本头注),与 `docs/visual-baseline/` 基线逐像素对比,**变化像素占比 ≤ 0.1% 通过**(`--threshold <百分比>` 可临时覆盖);主文档非 200 直接失败,绝不把错误页截成稳定基线;**基线仅可在「同构建连跑两次、第二次与第一次截图逐字节 diff = 0」证明成立后 `--update` 重建**(V13b 随参数面板滑杆升级与滑杆域 11 条新增重建受影响 6 张基线入库;V14 扩展为 16 张;V17 随目录优先首页与响应式扩展再次双跑 20/20 sha256 一致;收口轮仅重建 `home-light`/`en-home-light` 2 张基线,原因 = V18 页脚契约 li 与条目页瘦身改变 body 高度、浅色 `--bg-wash` 光晕按 body 高度百分比定位随之漂移、渐变带 ±1/255 取整翻转,dark 页零差异——已写入 `scripts/check-visual.mjs` 基线注释;2026-12-09 收口实跑 `check:visual` 20/20、0 变化像素);Edge 缺失/启动失败默认 `exit 1` 并打印安装指引(非默认安装路径设 `ATLAS_EDGE_PATH`),无浏览器的 CI/沙盒环境设 **`ATLAS_ALLOW_NO_BROWSER=1` → 本门禁 SKIP(`exit 0`)**,其余门禁不受影响;`check:all` 后段运行 |
| `pnpm run check:readme-shots`(先 build) | README 九张真实截图门禁(`node scripts/check-visual.mjs --readme`;与 check:visual 同一共享实现 `scripts/lib/shot.mjs` 与同一确定性配方,devDependencies 仅 `puppeteer-core` + `pngjs`,不下载任何浏览器二进制) | 对 `docs/screenshots/` 根目录的九张 README 截图(文件名与「效果演示」表逐字一致;桌面 1440×900,`-360` 后缀为移动端 360×740)按同一确定性配方对当前 dist 重拍,与入库文件逐像素对比,**PASS 即「README 截图 = 当前构建」**(阈值 0.1%);`--readme --update` 重拍并覆盖入库九张(V13b 随参数面板滑杆升级与条目扩容同步更新受影响的 4 张;V14 重拍后双跑 9/9 sha256 一致;V17 首页变更后再次双跑 9/9 sha256 一致;收口轮随页脚契约 li 与条目页瘦身重拍受影响 3 张——首页浅色 / 条目页浅色 / 资源页浅色;2026-12-09 收口实跑 9/9、0 变化像素);Edge 缺失/启动失败放行语义同 `check:visual`(`ATLAS_ALLOW_NO_BROWSER=1` → SKIP `exit 0`);`check:all` 中位于 `check:visual` 之后 |
| `pnpm run check:theme-fx`(先 build) | dist 主题动效实证门禁(`scripts/check-theme-fx.mjs`;devDependencies 仅 `puppeteer-core` + `pngjs`,浏览器用**系统已装 Microsoft Edge 的 headless 模式**——启动方式与 check:visual 同配方,不下载任何浏览器二进制;让「主题动效真的画出来了」成为机器可验事实) | **证据 = 实拍帧的像素差占比 + 站点接入各项断言**。十条液态主题条目页逐页实拍(A 相位正常动效两中间帧与起止帧均不同、结束帧翻转;B 相位 `reduce` 80ms 帧与结束帧逐像素全等),加 `theme-liquid-reveal` 模块组 M1–M3 与「站点液体切换」组 S1–S15 共 81 项断言;任一断言不满足 `exit 1`,证据帧落 `out/theme-fx-proof/`;无 Edge 环境设 `ATLAS_ALLOW_NO_BROWSER=1` → SKIP(`exit 0`)(本次 `check:all` 实跑 10 页全部通过) |
| `pnpm run check:demo-kit`(先 build) | demo-kit 确定性证明门禁(`scripts/check-demo-kit.mjs`;Edge headless 同配方;证明「确定性演示真的逐帧可复现」) | 18 项断言(阈值写死):A · 两独立 Edge 会话同 seed 2026 同 scrub 步(24/96/168)画布逐像素 **exact=0**;B · seed 4321 同帧画面不同;C · 控制条真实 UI 交互实证(RM 初始暂停/播放前进/暂停冻结/scrub 读数逐字);D · REC 实测 webm 录制(不支持环境按契约隐藏按钮);任一失败 `exit 1`;证据帧与 `proof-summary.json` 落 `out/demo-kit-proof/`(2026-12-09 收口实跑记录:3 帧 diff=0/282240px、seed-b diff=12539/282240px、REC 2,525,132 字节;退出码 0);`ATLAS_ALLOW_NO_BROWSER=1` → SKIP(`exit 0`) |
| `pnpm run check:demo-tour`(先 build) | 闲置自动导览行为门禁(`scripts/check-demo-tour.mjs`;Edge headless 同配方;全程真实输入管线,无测试后门) | 13 项断言(四场景):normal 等 6s 进入导览态 + 10 次采样参数变动 + pointerdown ≤300ms 立即停且回位 + 静置 5s 不再自启;keydown(Shift)击杀同断言;reduce 观察 8.5s 永不启动且 RM 说明行可见;SSR 直出 zh/en 产物含 `data-tour-note` 逐字文案;证据落 `out/demo-tour-proof/proof-summary.json`(2026-12-09 收口实跑记录:onset 3405ms、12 互异值、pointer 停延 1ms、keydown 停延 1ms、reduce 全停;退出码 0);`ATLAS_ALLOW_NO_BROWSER=1` → SKIP(`exit 0`) |
| `pnpm run check:behavior`(运行档先 build) | 行为契约门禁(`scripts/check-behavior-fuzzer.mjs`;结构档纯读 `src/content`,运行档 Edge headless 同配方) | 92 项断言(2026-12-21 实跑)。结构档 25 项:携带 `behavior` 的条目状态唯一且 ≥2、矩阵行全部落在声明集内、不变量 ≥1、时间轴单调闭合、实测曲线带出处、驱动声明的事件 ⊆ 契约事件、覆盖组合矩阵均有行、demo 暴露 `data-behavior-state`。运行档 67 项,三条已签审种子各一种确定性机制——`components/blocking-loading`(JS 时钟:文档创建前劫持 `setTimeout` / `setInterval` / `performance.now`,时间只在台架推进时流逝)、`motion/view-transitions`(文档时间线:视图过渡伪元素动画一出现即冻结于 0,由 scrub 轨推进、到终点才 finish)与 `components/ai-streaming-response`(JS 时钟 + 周期节拍:期限不建模,直读页面定时器表 min(next) + (remaining − 1) × iv,改节拍即时反映);站点级闲置导览由台架标志 `__ATLAS_BENCH__` 关闭(不按时长摘定时器——那会误伤 demo 自己的 4000ms 忙档计时器,实测踩过);每条 8 个种子 × 12 次事件 × 双跑,转移逐行命中矩阵(矩阵行的 `reduced-motion` guard 由门禁求值)、计时器恰在期限那一毫秒触发(期限前 1ms 仍是原状态)、每步核不变量、焦点与期限保持等条目专属断言、控制台 0 错、同种子双跑轨迹逐条一致;另有覆盖路径(逐步脚本)视图过渡 18 条、流式落字 14 条、阻断式加载 3 条(4000ms 忙档、手动态失去取消出路自动武装、忙档中途改时长期限保持),确定性走通随机难以落到的组合。变异测试(直接改构建块)三种子合计 15 个变异逮住 14 个,余 1 个为等价变异体(原生 disabled 已挡住点击路径);证据 `out/behavior-fuzz-proof/`;无 Edge 设 `ATLAS_ALLOW_NO_BROWSER=1` → 运行档 SKIP。 |
| `pnpm run check:frame-seq`(先 build) | 帧序列确定性门禁(`scripts/check-frame-sequence.mjs`;编排 `scripts/measure/capture.mjs` 双跑) | 10 项断言(2026-12-21 实跑):已登记捕获配方 3 条(`components/ai-streaming-response` 4200ms/60 步、`components/blocking-loading` 3600ms/360 步、`motion/view-transitions` 1800ms/90 步)+ 每条三断言——t0 归一几何时间线与帧清单双跑一致、`capture-session.json` 双跑逐字节一致(随加载相位漂移的读数不入档,工件可入库作证据)、逐采样的 `data-behavior-state` 逐段吻合契约时间轴(契约时间轴声称台架实测;该断言首跑即逮住流式落字的段界失真——写 340 tokens / 3.5s,实测 151 tokens / 1.5s,已按实测更正);视图过渡配方走 `--pause-anim` 的时间线垫片,伪元素几何经 `getComputedStyle(html, '::view-transition-*')` 入档(morph 组宽度对 cubic-bezier(0.4, 0, 0.2, 1) 的残差 rmse 0.000182);捕获台架取 t0 前等 `document.fonts.ready`(字体走真实网络,回退字体的字形宽度不同,工件会随冷 / 热缓存跨构建漂移——流式落字工件此前即在回退字体下测得,本次按 Web 字体重测);证据 `out/frame-seq/<条目>-a\|-b/`。 |
| `pnpm run check:replication`(先 build,且先跑 `check:frame-seq` 生成原件捕获) | 盲复刻门禁(`scripts/check-replication.mjs`;复刻件与缺口记录在 `out/replication/<条目>/`) | 70 项断言(2026-12-21 实跑,三颗种子全部落地——`components/blocking-loading` 14 + `components/ai-streaming-response` 25 + `motion/view-transitions` 30 + 登记 1):入库简报与当前一键复刻 Prompt 逐字节相同(契约或 Prompt 一改,复刻件即须重新复核)、复刻件暴露行为验收接口且不依赖站点代码、简报缺口有记录(`gaps.md`)、每条 4 个种子 × 12 次事件 × 双跑转移逐行命中矩阵、覆盖路径全中(阻断式 3 / 流式落字 14 / 视图过渡 19 条)、控制台 0 错、状态时间线与原件逐采样同态(361 / 61 / 91 采样)、复刻件捕获双跑逐字节一致。判定逻辑与行为门禁同源(运行核 `scripts/lib/behavior-runtime.mjs`),复刻件驱动只观测简报定义过的接口。变异测试(直接改复刻件)18 个变异逮住 18 个:阻断式 5/5(首轮 4/5:随机种子撞不到「手动态失去取消出路须自动武装」,补确定性路径后逮住)、流式落字 7/7、视图过渡 6/6。口径:「同代理复刻」——复刻者见过原实现,但落笔只对照简报;「盲」指信息面,不指人,不冒充独立第三方复刻。 |
| `pnpm run check:references`(需 build) | 条目参考图门禁(`scripts/shoot-references.mjs`;Edge headless,默认 4 个独立实例并行;`--update` 重拍落盘 = `pnpm run references:update`,`--only` 限定条目,`--dump` 落双跑差异图) | 274 项断言(2026-12-26 V28 链内实跑 274/274:266 条逐字节一致 + 7 条容差内 + 1 条随机样张,0 过期 0 缺失,墙钟 309 秒(4 实例);V26 链内实跑 272/272:271 条逐字节一致 + 1 条随机样张,墙钟 259 秒;V26 重拍 127 条(全量 `--update` 落盘 123 + 点名补拍 4,墙钟 615 + 10 + 18 秒);V25 起采集器另装日期垫片 `scripts/lib/date-shim.mjs`——Date 钉 2026-12-22 12:00 UTC+8、时区钉 Asia/Shanghai,否则 date-picker 的「今天」环随采集日漂移,跨月会判过期;V26 起虚拟时钟从 1ms 起步而不是 0——motion-dom 12.43 的渲染去重用 `renderScheduledAt < time.now()`,时钟冻结在 0 时永不成立,挂载时一次性写入的弹簧初值不渲染,3 张参考图一直停在错的起点;V27 在站点脚本里补「布局没就绪不判」护栏——采集器里脚本的首次执行可以落在布局视口 1×1 的瞬间,误判「可拖」改了内边距,靠 JS 量位置定位的气泡(`components/popconfirm`)停在偏左上 8 / 9px 处):每条目用当前 dist 重截一张,与入库参考图比对——字节相同,或通道差 ≥24 的像素占比 ≤0.1% 即一致;缺失 / 过期 / 连拍静止不下来 / 截不成即 FAIL;`layout/css-random` 按随机样张只核文件在。证据 `out/reference-proof/summary.json`(逐条字节、舞台尺寸、文档动画数、定格轮数)。 |
| `pnpm run check:reduced-motion`(需 build) | 减动效门禁(`scripts/check-reduced-motion.mjs`;静置档 + 交互档;Edge headless,默认 5 个独立实例并行;`--only` 限定条目并对其全部做交互档,`--mutate` 变异自测) | 274 项断言(2026-12-26 V28 链内实跑 274/274:豁免命中 2、违规 0、测不成 0,墙钟 451 秒):静置档——每条目在减动效下静置 6 秒、取样 4 次,在跑的文档动画并集为空(豁免按签名逐字绑定)、无 computed `scroll-behavior: smooth`、闲置导览未启动;交互档——61 条信号条目各做约 13 次通用刺激(共 764 次),交互后不许有位移类动画;单条 50 秒看门狗。证据 `out/reduced-motion-proof/summary.json`(逐条各次取样动画数、签名、瞬时过渡、平滑滚动命中、交互刺激与动画)。 |
| `pnpm run check:demos`(先 build) | 全站演示可用性门禁(`scripts/check-demos.mjs --all`,亦支持单条 `node scripts/check-demos.mjs <分类>/<slug>`;Edge headless + `scripts/lib/shot.mjs` 同配方;并入 `check:all` 末位) | 每条条目页(默认 zh 页,1440×900@1x,dark,RM reduce)六项断言:**① 无报错**(整会话无 console error 与未捕获异常);**② 已水合**(演示岛屿除 `ssr` 属性且 `.demo-stage` 已挂载,面板岛屿亦除 `ssr`);**③ 舞台存在**(`.demo-stage-wrap .demo-stage` 布局盒宽高 > 0);**④ 面板有控件**(`.param-panel` ≥1 个交互控件);**⑤ 可交互**(先等 3.5s 静置窗确认舞台静止,改动首个滑杆/数值控件——无滑杆条目回退首个未选中 `aria-pressed` 选项钮或色板——经 CDP `Page.startScreencast` 合成器帧时间戳断言 600ms 内舞台像素有变化);**⑥ 键盘可达**(真实 Tab 将焦点送进 `.param-panel` 内控件,落点 `:focus-visible` 为真且周边有可见焦点环像素差)。**全站基线比对**:`--all` 模式与 `out/demo-gate-baseline.json` 比对,只对「相对基线新增的失败」`exit 1`(基线内已登记失败不阻断,不再失败只报告;门禁自身故障 `harness-error` 任何模式皆 `exit 1` 且绝不写进基线);无 Edge 环境 `ATLAS_ALLOW_NO_BROWSER=1` → SKIP(`exit 0`)。证据帧与汇总落 `out/demo-gate-proof/`(`demo-gate-summary.json`);V15 为 16 个需要前置交互态的条目增加显式 recipe;V16 再为 9 条纯动态条目增加 normal-motion/phase-aware recipe,只走真实 UI/store 通道并保留六项通用断言;V25 为 `motion/overlay-entrance` 补第 10 条(读入场动画首 / 末帧关键帧——它的参数只进动画,此前靠一个减动效终态缺陷才过通用刺激,变异自测 1/1)。2026-12-09 交接收口全量汇总(`out/demo-gate-proof/demo-gate-summary.json`)全站 247 条受检:**247 通过 / 0 失败 / 0 新增失败 / 0 harnessErrors**;2026-12-20 实跑全站 272 条受检:**272 通过 / 0 失败 / 0 harnessErrors**;2026-12-26 实跑全站 274 条受检:**274 通过 / 0 失败 / 0 harnessErrors**。25 个 recipe 对应条目全部通过,其中 18 条以 recipe 作为舞台刺激;`out/demo-gate-baseline.json` 已重建为空基线 |

| `pnpm run check:contracts`(先 build) | 交互契约工作台门禁(`scripts/check-contracts.mjs`;不在 `check:all` 链内,需单独跑) | 35 项断言:契约名册(274 = 5 已签审 + 269 派生待审)、7,128 个双语字段值 zh/en 配对(无截断、括号配对、槽位无串位)、工作台 zh/en 页 9 格读数、sitemap 与 360px 不溢出;2026-12-26 实跑 35/35,退出码 0。 |
| `node scripts/verify-entries.mjs` | 条目完整性机器校验 | 274 条期望清单 + 结构/双语/来源/参数/subgroup/techniques/presets + Prompt v2 校验;2026-12-26 实跑 `{"expected":274,"found":274,"techniquesVocab":200,"problems":0,"notices":5}`(notices 5 = `promptTemplate.scene.zh` 字数提示,信息级),退出码 0。 |
| `node scripts/verify-dist.mjs` | 构建产物核验(先 build) | 548 个双语条目页集合精确一致;共检查 612 页,0 missing / 0 contentFails;同时校验 DTCG 与 V14 首页标记。 |
| `node scripts/verify-prompt-test.mjs` | Prompt 复刻夹具测试 | 四夹具(glassmorphism 7、slot-spring 5、login-form-mascot 6、pointer-guide-expression 6)全命中;产出 274 条三态报告,4 verified / 270 unverified;新旧结构对照同轮实跑(旧结构基线钉死 `8865d714`,旧 4/5 → 新 5/5)。 |
| `node scripts/verify-prompt-v2.mjs` | Prompt v2 结构与同源门禁 | 已签审契约(交互契约与捕获清单双双 authored + approved)走 v2:双语段落、站内/MCP 精确字符串 parity、相对修复前字节稳定;其余条目全量(269 条 × zh/en)断言站点与 MCP 输出均与旧版渲染逐字节一致——旧版基准固定为提交 f9f7338(站点渲染器与数据)与 1390c3f(MCP 内联渲染器),不随 HEAD 漂移;2026-12-21 实跑 4,083 项断言(5 已签审 + 267 派生;含行为契约段断言 10 条——携带 behavior 的条目须整块入档,不携带的不得出现)全过,退出码 0。2026-12-26 V28 实跑 4,061 项断言(5 已签审 + 269 派生;相对入库报告的 4,039 项多出的 22 项正是两条新条目各 11 项;入库报告本身是 2026-12-23 的 4,039 项,它与上面 2026-12-21 记录的 4,083 之间差在哪,本次未逐一核对)全过,退出码 0。 |
| `node scripts/verify-agent-surface.mjs` | Agent 消费面门禁 | 274 份 DTCG 令牌形状、Skill 源/公开/构建副本同文、llms 与条目 .md 发现链接;2026-12-20 实跑 2,922 项 0 失败。 |
| V14–V17 冻结证据归档(无活动门禁) | 历史交付归档说明(`verify:vNN-archive` 四脚本已随 round31 退役) | V14–V17 各轮交付证据冻结于 `out/`(证据本体在 `out/vNN-*` 各目录);SHA-256 manifest 见各 `out/vNN-evidence-manifest.json`,收口时全部 0 失败。manifest 随证据一并冻结,如需复核可从 git 历史取回退役脚本,用 `--write` 重建 manifest 与在档版本对拍。 |
| `pnpm run generate:registry` → `pnpm run verify:registry` | shadcn registry 发布件门禁 | 75 item JSON 可解析、必填字段完整、index 一致;本次 `{"expected":75,"items":75,"problems":0}`。 |
| `node scripts/test-mcp-server.mjs`(或 `pnpm run test:mcp`) | MCP server 冒烟测试 | 49 条断言:initialize、八工具、条目/推荐/配方/路径、白板(三种入参、节点内嵌条目 Prompt 逐字包含、警告与错误路径)、未知 id 与 graph 缺失提示、参考图地址带部署子路径;本次 50/50 通过。 |
| `pnpm run check:studio`(先 build) | 白板门禁(V21) | 静态 22 项:模板合法、固定 id 条目不做重复实例、颜色守门覆盖与注入拦截、编解码往返、恶意分享链接处置、节点高按舞台比例归一、双编译一致、参数命中率、完整模式逐字包含条目 Prompt、精简模式只裁验收段、布局与示意图不变量、纵向整理、条目备注与 demo 源码同步(生成物逐项比对:固定 id / 改全局 / 两两互扰)、模板内部零互扰、demo 不用白板前缀 `wb-`、demo 样式不含裸元素选择器、dist 与页脚入口;运行时 16 项(Edge):节点基准 = 条目页舞台实测 842×560、274 行条目库各带参考图缩略图(懒加载 · alt 空,首行已加载)、默认模板几何 = 模板、放宽容器下「适应画布」70%、条目库 274 条、默认态 6.7s 静止且无闲置导览、同条目两实例参数隔离、键盘移动、导出内容、分享链接往返、自动保存、360 宽无溢出、英文页、连切模板(同 id 换条目不崩、右栏未被 demo 样式改写)、样式互扰提示、控制台零错误。 |
| `pnpm run check:relations`(先 build) | 关系推荐门禁 | 274 张条目页(含面板 274 张)、822 条推荐、稀疏 0;graph.json 754,141 字节(2026-12-26 实跑)。 |
| `pnpm run check:live`(发布后) | 线上全量可达性巡检 | sitemap 驱动;本地 `--dist dist` 干跑 614 条全部通过;2026-12-26 线上巡检 614/614、0 失败(传播延迟 0)。 |
| `pnpm run check:sources`(联网;不进链,按季度或大改后手动跑) | 来源新鲜度审计(V28) | `scripts/check-sources-fresh.mjs`:逐条请求全部条目的 `sources`,五态——ok / redirected(路径变了;只差查询串、`www.`、末尾斜杠或语言前缀的不算)/ dead(404、410、其它 4xx 5xx)/ blocked(401 403 429:对端拒绝自动化客户端,结论是「测不成」而不是「失效」)/ unreachable(不等于站点已死);逐主机串行,限流与 WAF 拦截退避 6 秒重试一次;维基百科与 w3.org 发带说明的 UA(w3.org 对浏览器 UA 的脚本一律 403,与速率无关);`--gate` 相对基线新增的失效 / 不可达 / 跳转 > 0 即失败,`--update-baseline` 刷新基线,`--apply-redirects <计划.tsv>` 按审定的计划把旧地址逐字替换。2026-12-26 实跑:274 条条目 · 535 个去重来源 → ok 531 · redirected 0 · dead 0 · blocked 3(Cloudflare 前置的 codefronts / tympanus / deck.gallery)· unreachable 1(`glassmorphism.com` 本机 ECONNRESET,经第三方抓取确认站点在线),墙钟 160 秒;首遍(替换前)读数 ok 385 · redirected 93 · dead 1 · blocked 59,另有一条死链被 w3.org 的 403 盖住、改 UA 后才露出。累计更正 95 条引用:跳转 93(MDN 目录重排 64 条,其余 29 条为站点搬家)+ 死链 2,109 个文件 168 处,计划与逐条备注见 `out/source-freshness/redirect-plan-2026-12-26.tsv`。 |

液态主题切换模块(页头切换钮 + 页脚音效区 + motion/theme-* 十条条目的可复用引擎)的接入说明见 **[docs/liquid-theme.md](docs/liquid-theme.md)**:模块分层与核心 API(`createLiquidReveal` / `createLiquidSound` / `useLiquidTheme`)、站点接入点(含懒加载与重复点击语义)、双层渲染机制与支持范围、降级链与已知限制,并附本地运行方式(`pnpm dev` / `pnpm run build && pnpm run preview` / `node scripts/check-theme-fx.mjs`)。

`pnpm dev` / `pnpm run preview` 均在部署子路径下伺服;配方层路由:`/recipes/`(zh)与 `/en/recipes/`(en)为**配方列表页**,`/recipes/{id}/` 为**配方详情页**(9 份,如本地 `http://localhost:4321/uiux-atlas/recipes/` 与 `http://localhost:4321/uiux-atlas/recipes/selection-lab/`;线上对应 `https://rethymus.github.io/uiux-atlas/recipes/`)。路径层同构:`/paths/` 与 `/en/paths/` 为**学习路径列表页**,`/paths/{id}/` 为**路径详情页**(6 条)。知识图谱页同构双语:`/graph/` 与 `/en/graph/`。

## 🎨 设计体系

站点自身即「吃自己的 dogfood」:命令面板直接复用条目内的 `PalettePanel`,四个策展标本复用既有条目 schema 与默认值;首页不再用通用 Glass demo 竞争目录层级。设计语言五条要点:

1. **双主题舞台**:默认深色、浅色一等公民;语义层不变、值分主题;两套底色均禁死黑死白(深色 `--bg #0b0e13` 带蓝 hue,浅色 `--bg #f3f5f8` 同 hue 取向)。
2. **层次三轴,不靠装饰**:层级只动字号/字重/颜色;全站可交互语义只有 `--accent` 一个蓝,十分类 accent 只出现在分类语义处(`--cat-principles` 已补齐:深色 = Apple systemTeal `#40c8e0`(对 bg/bg-elev/surface/surface-2 min 7.93:1)、浅色 = 同 hue 加深 `#0d7086`(min 4.90:1,AA),页头分类色带 / 条目渐变带 / bento 标识条随之恢复;2026-11-24 实算)。
3. **渐进披露**:讲解、规格、来源收进 Tabs/Accordion,默认收起、一步展开。
4. **密度是工作台的美德**:12–13px mono 数值 + tabular-nums;单页主要区块 ≤1.5 屏滚动内触达。
5. **动效有目的、可中断、可降级**:19 条巧思全部登记用途与 `prefers-reduced-motion` 降级行为,无降级方案的动效不合并。

对比度全部实算锁值:深色四级文本对 bg 16.45 / 8.90 / 6.43 / 4.18:1,浅色 14.29 / 7.00 / 4.94 / 3.17:1(第四档为禁用/占位档,AA 豁免);由 `check:contrast` 门禁持续守护(12/12)。

**全文见 [docs/design-spec.md](docs/design-spec.md)**——设计决策单一事实来源。条目规模权威口径 = 本 README 的 **274 条目 × 548 篇 MDX**;V14 增补见文件顶部。

## 📦 部署

纯静态产物,`dist/` 即全部;无适配器、无服务端需求,Cloudflare Pages 或任意静态托管均可。一条命令:

```bash
pnpm run build        # 产出 dist/(2026-12-09 收口实跑 559 页)
```

Cloudflare Pages 参考配置:构建命令 `pnpm run build`(仓库根),输出目录 `dist`。

### 本地一键发布到 GitHub Pages(gh-pages)

线上站点即 GitHub Pages 项目页:`https://rethymus.github.io/uiux-atlas/`(仓库 `github.com/Rethymus/uiux-atlas` 的 `gh-pages` 分支)。不依赖托管方 CI,本地一条命令发布:

```bash
pnpm run deploy                 # 构建 → gh-pages 孤儿提交强推(发布 scripts/deploy-gh-pages.mjs 全流程)
pnpm run deploy -- --dry-run    # 只走流程不推送,用于确认要发布什么
pnpm run deploy -- --skip-build # 发布现成的 dist/,不重新构建
pnpm run check:live             # 门禁:全量巡检线上可达性,sitemap 驱动(scripts/check-live.mjs;发布后运行,任一失败 exit 1)
```

脚本行为(`scripts/deploy-gh-pages.mjs`,零依赖:仅 node 内建模块 + git):构建 → 在临时 worktree 里做一次孤儿提交(含 `.nojekyll`)→ 强推到远端 `gh-pages` 分支 → 清理 worktree。两道保护:工作区有未提交改动时拒绝发布(先提交再发);发布前校验 `dist/` 产物里的站内地址前缀与 `astro.config.mjs` 的 `base` 一致,防止改了 base 却拿旧产物发布(命中时提示去掉 `--skip-build` 重跑)。

### Registry 用法(Agent 消费)

> MCP server(Claude Desktop / Cursor)接入配置、八工具一览与三分钟验证:**[docs/mcp-setup.md](docs/mcp-setup.md)**。

75 条「前端部件」的 demo 另发布为 shadcn registry 格式,`pnpm run build` 后随 `dist/registry/` 静态发布:

- **索引**:`public/registry/index.json` —— JSON 数组,轻量条目(`name`/`type`/`title`/`description`/`files`/`meta`,不含 content);build 后位于 `dist/registry/index.json`。
- **单件**:`public/registry/{slug}.json`(75 个,`type=registry:component`)——`files[].path` 保留源站路径,Demo.tsx 全文内联,消费端按改写注释替换三个站内内部模块。
- **拉取**:`npx shadcn@latest add https://<host>/registry/button.json`,或自行 GET 该 URL 后解析 `files[].content`。
- **诚实标注**:每件均为**教学演示件,非生产组件**——demo 原依赖的三个本站内部模块(`@/lib/store` 参数 store、`@/lib/types` 类型、`@/components/DemoStage` 演示舞台)在消费端不可用,生成器已把这三处 `@/` import 原位改写为「[registry 改写]」注释并注明替代方式(本地受控 state + 自有舞台容器);文件体内对应引用需按注释替换后才能编译运行。

再生成与门禁:`pnpm run generate:registry` → `pnpm run verify:registry`(见上方命令表)。

> 注:registry 范围已同步全部 75 条 components 条目,`public/registry/` 76 个文件随 dist 发布;本次 `verify:registry` `{"expected":75,"items":75,"problems":0}`。

## 📊 内容来源与口径

条目不是凭空写的:九路行业调研打底、五路设计研究定设计语言,后落地批次另配专项研究(06–19 十四份:AntD 组件 / 图标 / dataviz / Apple 材质 / 微交互代码 / 现代新概念补研·全量补全 / 全量扩编所需新概念补研 / Apple 布局范式 / 公式算法底座 / AI 界面范式 / 组合配方 / 前沿材质 / 学习路径课程论 / 文档知识图谱与下一步推荐;20/20a 两份液态主题切换专项背书 V11 批;21 号族一份前沿全景审计 + 21a–21e 五份分路报告为**前沿储备调研,尚未对应站内条目落地**),来源映射逐条可追溯。以下调研与证据档案**已随本仓库入库于 `out/` 目录**(调研 `out/research/`、设计研究 `out/design-study/`、来源映射 `out/mapping.json`、各轮评审报告与蓝图;仅作证据档案,不进入 `dist/` 构建产物):

| 来源 | 内容 | 口径 |
|---|---|---|
| `out/research/01–09` | 九路调研:行业报告 / 官方设计规范 / 视觉风格趋势 / 动效与微交互 / 布局与排版 / 色彩与主题 / 组件与模式 / 开源仓库 / 实现技术 | 2026-11-20/21 调研时点;一手来源逐条记录 |
| `out/design-study/01–05` | 五路设计研究:Apple HIG / TDesign / 字节 Arco+Semi / 画廊与趋势 / 可复用代码 | 汇成 `docs/design-spec.md` 的全部决策依据 |
| `out/design-study/06–19` | 十四份专项调研:06 Ant Design 组件 props 一手值(components 24 条,二批部分另见 12§15)/ 07 图标体系五套开源图标集(icons 8 条,二批部分另见 12§12)/ 08 数据可视化配色与图表基础(dataviz 域打底首批 6 条,扩编 3 条见 12§13)/ 09 Apple 材质一手实测(spec v2.6 依据,材质二批部分见 12§7/§8)/ 10 微交互代码八条(V3 motion 工艺条目,动效二批部分见 12§3–§6)/ 11 现代新概念补研·全量补全(§1 锚点定位 / §2 text-wrap balance / §4 瀑布流与 Grid Lanes / §5–§7 spatial-ui·经典粗野主义·极繁主义 / §8 主题切换过渡)/ 12 全量扩编所需新概念补研(§1 响应式图片 / §2 逻辑属性与书写模式 / §3 FLIP / §4 Scroll Snap / §5 磁吸交互 / §6 动态文字 / §7 接触阴影与镜面高光 / §8 压暗层与景深 / §9 tabular-numbers·基线网格·字体搭配 / §10 小型大写与垂直韵律 / §11 颜色函数族·状态色·多品牌主题 token / §12 图标体系 / §13 数据可视化 / §14 交互法则 / §15 组件规格六条——九批 43 条的主要背书)/ 13 Apple 与大厂布局范式(V4 布局优化依据)/ 14 公式·算法·参数·数据(公式批 8 条背书,零依赖 JS 实现经 Node 实跑核验)/ 15 AI 界面范式(AI 界面子分组 6 条背书)/ 16 组合配方(设计配方层 8 份背书)/ 17 前沿材质·2025–2026 柔光玻璃时代(V7 批 10 条背书:materials 光感扩展 8 条 + styles 质感扩展 2 条;Apple Liquid Glass WWDC 25 §219 / HIG materials 一手核验,附录 A 23 条核验清单;§12 候选清单另为 V8 前沿材质二批 4 条背书)/ 18 学习路径课程论(学习路径层 `/paths/` 6 条背书:官方学习结构六家参照 + 每步「为什么现在学」排序依据 §3 + 完成自测判据;Apple HIG JSON 端点 / M3 sitemap 全量 378 URL / NN/g 存档快照 / Crossref 文献元数据一手核验,附录 §6 核验台账)/ 19 文档知识图谱与下一步推荐(`/graph/` 分簇图 + 条目页推荐面板背书:关系枚举收敛 4 类与推荐 ≤3 条的官方先例——MDN `Related concepts`/`See also` 双区制、Stripe NextSteps 组件与「Before you begin, see …」正文先修句式、Diátaxis 四类文档转向关系、NN/g 渐进披露数量上限、d3-force 官方 static force layout 确定性依据,2026-11-26 live/wayback/API 逐条核验) | 06–08 于 2026-11-21,09–12 于 2026-11-22,13–16 于 2026-11-24,17–19 于 2026-11-26;一手来源逐条记录 |
| `out/design-study/20–21e` | 八份新档案(20/20a 与 21 号族;调研落款 2026-11-27/28,随 V11 同步复制入库):**20 主题切换的液态动效专项**(V11 液态主题切换动效域 10 条背书:Chrome for Developers / MDN / MDN BCD JSON API / Wikipedia / Apple HIG `.md` 端点 / m3.material.io 官方一手直抓 + CSS-Tricks、varun.ca 作者原文 + GitHub API 逐仓核实 + 本机 Chromium 实测探针,未抓到正文或无法实证的项一律标注「未证实」)/ **20a 液态主题切换技术 spike**(无头 Edge 实测 S1–S10:视图过渡生命期拉长采样、滤镜不可挂过渡伪元素、二次点击与 resize、快照对齐与捕获成本、手势内音频;`src/lib/liquid-theme/` 模块与站点接入的技术依据)/ **21 前沿扩编审计与路线图**(五路调研汇总,80 候选逐条裁决;仓库外只读调研产物)/ **21a–21e 五份分路报告**(21a 着色器与生成式视觉 / 21b 滚动叙事与页面编排 / 21c 近两年新出 CSS 前沿(MDN BCD current + web-features baseline)/ 21d 指针·图像·氛围·文字特效 / 21e 平台官方前沿(M3 Expressive / iOS 26 Liquid Glass / 大厂 AI 组件 / Fluent))——21 号族为**前沿储备调研,尚未对应站内条目落地,如实说明** | 20/20a 与 21 号族均 2026-11-27/28 完成、随 V11 入库;一手来源逐条记录,未证实项如实标注 |
| `out/design-study/22-uberdesigner-frontier.md` | V14 前沿设计参考与 Prompt 方法调研 | 2026-12-04;分析 uberdesigner.ai 的 theme-pour 与全站信息架构、八段式 Prompt 方法、动效 token 与验收契约;只借鉴结构与机制,不复制原文或资产。 |
| `out/mapping.json` | 逐条来源映射 | 根 mapping 186 条,覆盖 272 条全集中的 186 条;未入根 mapping 的 86 条含公式、AI、前沿材质、液态主题、demo-clock、V13b 滑杆域 11 与 V14 两条,来源逐条见 schema `sources` 与 `out/design-study/22-uberdesigner-frontier.md`。 |
| 官方数值入库规则 | 条目参数默认值只收**经官方页面核实**的数值 | 未经官方页核实的不入库;社区近似值必须在条目内显式标注(见顶部 WARNING) |

## ⚠️ 已知局限

如实标注,与全部评审/开发报告口径一致:**报告已全部入库于本仓库 `out/`**(build / redesign / round2–24 共 25 份;round7 为 README 信任契约同步、round8 为 V3 材质层/微交互/风格域落地报告、round9 为全量补全(97 → 142)落地报告、round10 为全量扩编(142 → 185)+ 参数面板 v2.6 升级报告、round11 为四件打磨(返回与分页 / 调色盘 / Ctrl+K 命令面板 / OG·404·复制钮)报告、round12 为双审计(perf/a11y)修复与九项门禁落锁报告、round13 为 V4 布局优化(视觉批判三路)与公式算法域 8 条报告、round14 为 V5 上线巡检门禁(check:live)与键盘前后条导航报告、round15 为 V6 AI 界面子分组/设计配方层/视觉回归门禁报告、round16 为 V7 前沿材质域(materials 光感扩展 8 条 + styles 质感扩展 2 条)报告、round17 为 V8 学习路径层(`/paths/` 6 条)+ 前沿材质二批(materials 24 → 28)报告、round18 为 V9 关系图谱与下一步推荐(`src/data/relations.ts` 数据层 + `/graph/` 知识图谱页 ×2 + 条目页「下一步学什么」推荐面板,条目计数不变)报告、round19 为 V10 关系网补全(推荐面板去填充 107 → 0,精选关系 178 → 429,check:relations 门禁)与图谱可用性(悬停高亮 / 筛选定位,check:graph 门禁)及 MCP 扩至七工具报告,均未推翻既有口径;round20 为 **V11 液态主题切换批次**的报告(`out/round20-report.md`);round21 为 **R1 复刻 Prompt 试点批次**的报告(`out/round21-report.md`;其专项调研 22 号已于 V14 补落为 `out/design-study/22-uberdesigner-frontier.md`);round22 为 **U1-R2 机制基建批**(demo-kit 确定性演示基建与 `motion/demo-clock`、闲置自动导览、封闭技法词表、参数皮肤预设机制、列表搜索排序与两道新门禁,224 → 225)的报告(`out/round22-report.md`);round23 为 **R1 复刻 Prompt 全量铺开批次**的报告(`out/round23-report.md`);round24 为 **V12 截图基建与第五轮视觉批判(audit-r5)精修批**的报告(`out/round24-report.md`,已入库);round25 为 **V13b 批次**的报告(`out/round25-report.md`,已入库);V14、V15、V16 的交付与证据分别见 `out/v14-delivery-report.md`、`out/v15-delivery-report.md`、`out/v16-delivery-report.md` 及各自 evidence manifest;H2 交接收口报告见 `out/handover-closeout-report.md`(收口结论:29 道门禁全绿、导航 9 条入册、视觉判定为内容性基线刷新;文件随后归档)(以上「已入库」清单以 `out/` 实存文件为准)。**上一轮视觉批判(audit-r5)13 项未决收口实况,如实记录**:`out/round24-report.md` §4.1–4.2 记录二轮复拍 33 项已生效、13 项未决(未生效 1 + 无法判定 12)、0 新回归;其中**三项可见/可实测问题已在本批(V13b)收口**(以收口工程师代码实测为准):① **推荐面板链接辨识度**(`dark-5` / `light-06` / `newpages-3`,`.next-panel-link`,`src/styles/global.css:5359-5385`):静息色由 `--text-dim` 提至 `--text`(对 `--surface` 对比度 `14.71:1`),与下方 `--text-dim` 理由句拉开两级层次,hover 升 `--accent-strong` + 下划线,保留 `inset: -9px -4px` 44px 触控热区(`≈44.4px`);② **演示控制条触控热区**(`dark-6`,`src/lib/demo-kit/DemoControlBar.tsx:214-276`):经 `elementFromPoint` 逐像素命中实测后完成四处修正——纵向扩边 `-7px → -8px`(原 `-7px` 因 padding-box 扣 1px 边框实测仅 42px,改 `-8px` 后可见盒外各 7px、实高 `30+7+7=44px`),横向扩边收为相邻间距一半(`.dkc-btn` `-4px`、`.dkc-speed`/`.dkc-rec` `-2px`)消除原 4px 间距下后钮盖住前钮可见右缘 3px 的串扰(受既有 8px/4px 间距所限不拉宽间距凑 44:播放/回起点宽 40px、速度钮宽 42px),行距 `row-gap` `8px → 16px` 消除 360/390px 换行档上下行热区重叠(原有效高跌至 35–38px,列距维持 8px),seed 输入框由外层 `<label class="dkc-seed">` `::after { inset: -7px 0 }` 补 44px 纵向热区(输入框自身 `z-index: 1` 保持原生步进箭头可点),`.dkc-scrub` 删去无效的 `margin-block: -7px`、由全站 `input[type="range"]` 提供 44px 命中区;③ **toast 触发按钮移动端高度**(`dark-7`,`src/styles/global.css:2622-2634`):条目内原有 `.tst-btn::after { inset: -5px }` 扣 1px 边框后在 35px 视觉高上实测仅 `43.5px`,在不改动既有条目文件约束下于 `global.css` `@media (max-width: 899px)` 触控档为 `.tst-btn` 补 `min-height: 44px`(触控档实高 44px / 命中区 ≈52px,360 档两行行距 54px = 44+10,上下 4px 扩边不重叠;桌面档 ≥900px 视觉高仍 35px / 命中区 ≈43px 未动,如实标注)。**其余未决项**属首屏视口之外的折叠线下区域(如 `mobile-12` / `light-10` / `newpages-4`)或静态截图不可见热区/交互态(如 `readme-5` 需悬停展开二级下拉):本批已为共享截图实现 `scripts/lib/shot.mjs` 与批量评审脚本 `scripts/shoot-audit.mjs` 补齐确定性可选 **`scrollY`「滚动后截图」**能力(类型校验为非负整数 px、滚动后等 `networkidle` 使懒加载资源就绪、视口抖动后复核并复位防贴底钳位),并在 `scripts/audit-r5.manifest.json` 追加 9 项页底滚动截图配置(清单 46 → 55 项),留待下一轮视觉批判复验。以下条目经 round4–12 复核仍逐条成立(round6 标注的 spec SSOT 缺口已由 design-spec v2.4 关闭),最新批次 V13b 的规模与门禁以本 README 实跑数字为准:

> [!WARNING]
> - **平台专有材质是 Web 近似**:Liquid Glass / Fluent Acrylic / SwiftUI 材质的官方未公布数值以社区近似呈现,条目内逐处标注;换真机以系统渲染为准。
> - **`check:demos` 已清零(V16 2026-12-04 首次全量清零,2026-12-09 交接收口实跑独立复现)**:全站 `--all` 门禁仍采用「基线防退化」策略,但当前基线为空。收口实跑 247 条中 **247 通过 / 0 失败 / 0 新增失败 / 0 harnessErrors**。V15 的 16 个交互 recipe 与 V16 的 9 个 normal-motion/phase-aware recipe 全部通过;动态参数使用真实阶段、计算样式或状态证据验收,未用无关终态像素变化冒充响应。完整实测见 `out/demo-gate-proof/demo-gate-summary.json`,审计沿革见 `out/v15-demo-audit.md`。
> - **来源 URL 可达性——「待复测」已清零,不再是未决项**:评审抽查 6 条目共 16 个来源 URL,已由 round5 报告(`out/round5-report.md` §三)实跑 `curl -sL -o /dev/null -w "%{http_code}" --max-time 20` 全量复测:**16/16 全部 200、unreachable 0**,早期「3/16 实测 + 13 条待复测」口径作废(round6 报告 §三曾沿用该旧口径,与本条冲突处以 round5 实测记录为准);门禁修复轮再按同命令复测 16 条,仍全部 200。残留口径:来源页内容随官方文档漂移,条目引用数值仍以调研时点(2026-11-20/21)记录为准;全量扩编九批 43 条的 `sources` 为调研 12 时点(2026-11-22)抓取,`components/command-palette`、公式与算法域 8 条、AI 界面子分组 6 条(37 则)、V7 前沿材质域 10 条(34 则)、V8 前沿材质二批 4 条(9 则)、V11 液态主题切换批 10 条(31 则)与 V13b 滑杆与拖拽控件域 11 条(51 则:7/6/6/6/4/4/4/5/3/3/3)的 `sources` 均为各自编写时录入,verify-entries 仅校验 URL 形态,**以上各批均未做编写时点之后的可达性复测**。**V28(2026-12-26)更新**:全量可达性改由 `pnpm run check:sources` 审计——274 条条目 · 535 个去重来源逐条请求,首遍查出跳转 93 条、死链 2 条,已全部更正;现读数 ok 531 · 失效 0 · 跳转 0 · 不可达 1 · 测不成 3,基线 `out/source-freshness/baseline.json`。仍未覆盖:来源页正文是否变了(只看地址、不做内容哈希),以及对脚本不可测的站点(结论记「测不成」,不算失效)。
> - **性能与无障碍**:静态门禁已覆盖 608 页与六关键页 46 项性能断言;Precision Slider Lab、导航/指针与 V14 recorder 另有浏览器行为/确定性门禁。axe 规则集已于 V25 全站门禁化(`check:axe`:默认状态,页面 × 桌面深浅 + 关键页移动端,豁免三类登记在案);axe 测不到的仍是没点开的菜单 / 对话框等交互后状态、背景为图片或渐变的对比度(记 incomplete)、读屏的实际播报;Lighthouse 只做了一次性实测、没有门禁化,Studio 白板等比缩放交互标本的 `target-size`(WCAG 2.5.8)是已知取舍;Firefox、真实 Claude/Cursor 客户端与物理设备验收仍保留为后续独立项。

> [!NOTE]
> - **Shopify Polaris 组件级文档已迁移**:调研未能取得组件一手内容,资源页该条目已如实标注「以站内通用参考页为准」(`src/data/resources.ts`)。
> - **View Transitions 仅 Chromium 系完整支持**:跨文档视图过渡在 Firefox 等浏览器退回普通跳转,功能不破坏、无 morph。
> - **条目参考图是定格,不是动效**:V22 起的 274 张参考图是演示舞台在减动效下的确定性截图,图里没有时序与打断(那部分在 `schema.behavior` 与复刻 Prompt 里);`layout/css-random` 的参考图是一张随机样张。减动效静置态(V23)与交互位移(V24)已裁决并落成门禁 `check:reduced-motion`(274/274,豁免 2 条):此前普查写的「151 条像素仍在变、其中 28 条有文档动画在跑」两个数都是测量伪影——像素漂移来自光栅精化(推断),「动画在跑」来自截图后取样触发的重跑;不截图的纯 DOM 复测只剩 2 条。**仍未覆盖(如实)**:交互档用的是通用刺激(悬停 / 点击 / 拖拽 / 滚轮 / 键盘 / 改参数),测不到条目专属手势,也看不见「信息消失」类缺陷(动画被压停后什么都不显示——V24 的 `motion/haptics-web` 节拍圆点就是这样丢的,靠人读源码发现);第 6 秒之后才启动的动画与定时器单次瞬跳也测不到;全局规则不归零 `animation-delay` / `transition-delay`,错峰入场在减动效下仍按真实时间逐个出现(每个 0.01ms,不构成位移,但内容会晚到)。
> - **舞台门禁的边界(V27 更新,如实)**:`stage-layout` 自 V27 起在桌面档与 360 / 768 / 900 三个窄屏档都判(单栏档 ≤900px 整档隐藏舞台铭牌;V26 留下的「移动端档溢出没有门禁」已补)。仍测不到的:视口只采样三个点(360、768、900),桌面双栏档的 901–1100(舞台只有 480–680 宽)完全没有门禁;版面只看盒子,被别的内容盖住、z 序遮挡测不到,只测默认态;省略号截断与内部滚动藏起来的内容在判法上算合规,截掉的是不是重要信息只有眼睛看得出;「都在舞台内」不等于排得好——V27 有 10 条是目检带进来的,拼版目检是一次性的、没有入链;可拖画布的初始窗口落在哪不在任何判据内。`stage-text-contrast` 的底色链只沿祖先收集,演示自己画的全出血场景(照片 / 渐变)与盖在上面的遮罩不参与,照片 / 渐变底、`img / canvas / video` 上方的文字算不了(全站 554 个);非文字对比(WCAG 1.4.11)与「CSS 是否真的生效」不在任何门禁范围内——V26 的 switch(按钮漏了 `className`,开关从未画成开关)是目检抓到的,静态普查是一次性的、没有入链。
> - **趋势内容是时点快照**:全部条目与趋势判断基于 2026-11-20/21 调研时点,不做实时更新;脚手架已就位(refresh-trends.mjs),数据重抓仍需人工执行调研流程(见路线图)。

> [!TIP]
> 站点域名与子路径已定稿:`astro.config.mjs` 设 `site: "https://rethymus.github.io"` + `base: "/uiux-atlas"`,canonical / og:url / og:image / hreflang / robots.txt / sitemap.xml 的绝对 URL 全部派生自这一处(本次实测 `dist/styles/glassmorphism/index.html` 的 canonical 为 `https://rethymus.github.io/uiux-atlas/styles/glassmorphism/`、og:image 为 `https://rethymus.github.io/uiux-atlas/photos/glass-alps.jpg`);换域名/子路径只需改这一处并重新构建。

## 🗺 路线图

按蓝图(`out/blueprint-v1.md`)规划。当前工作区为 `main`(交接分支 `handover/v14-v18-snapshot` 已于 2026-12-09 快进并入;此后 V19 词表、V20 行为层、V21 白板、V22 条目参考图依次入库)。全集 274、components 75、motion 49、registry 75、配方 9;未完成项保持未勾选:

**V1**

- [ ] 代码拆解升级为四段教学叙事完整版(当前为「高亮代码 + 逐段注释」MVP 形态;`BreakdownTabs.tsx` 按 h2 分组为 tab)
- [x] `llms.txt` 全站索引(供 AI agent 读结构化 spec)——已落地:另附每条目 `.md` 纯文本端点(`dist/llms.txt` 本次实测存在,298 行,含十分类清单与配方、路径、图谱清单)
- [x] 参数快照分享(URL hash / 分享链接)——已落地:`#s=` 分享链接,「分享参数链接」一键复制、打开即恢复

**V2**

- [x] MCP server——已落地:`mcp/server.mjs` 零依赖 stdio JSON-RPC(协议依据 MCP spec 2025-03-26),八工具 = 条目四工具 `search_entries` / `get_entry` / `build_prompt` / `list_categories` + 关系三工具 `get_recommendations` / `get_recipe` / `get_path`(读构建产出的 `dist/registry/graph.json`,V10 前半并入)+ 白板工具 `build_board_prompt`(V21:板文件 / 分享链接 / 内联板 JSON → 整板复刻 Prompt),门禁 `test:mcp` 本次实测 50/50(接入方式见「快速开始」命令表)
- [x] shadcn registry 发布——已落地:`public/registry/`(index.json + 75 item,`generate:registry` 生成 / `verify:registry` 门禁,build 随 dist 发布;用法见「部署 → Registry 用法(Agent 消费)」)
- [x] "Open in v0"——已落地:条目页「在 v0 打开」,复刻 Prompt 经 `?q=` 新窗口预填;URL 方案无官方文档背书,按 2026-11-21 curl 行为实测核验(证据链见 `src/components/PromptExport.tsx` 头注)
- [x] 趋势追踪页——已落地:`/trends/` 双语页(2023–2026 兴起/退潮时点快照,数据提炼自 `out/research/03-visual-style-trends.md` §二,文件 `src/data/trends.ts`)
- [ ] MCP 真实客户端注册走查——当前仅有 `test:mcp` stdio 冒烟断言,尚未在 Claude/Cursor 等真实客户端完成注册与工具调用端到端走查
- [x] Lighthouse / axe 性能与无障碍实机验收——axe 规则集已于 V25 全站门禁化(`check:axe`,第 35 道:全部页面 × 桌面深浅 + 关键页移动端,仿真减动效,未豁免违规 = 0,豁免三类登记在案;见「axe 实机无障碍门禁(V25)」行);Lighthouse 做了一次性实测(只记数、不做门禁:`out/design-study/v25/lighthouse.json`,Studio 的 CLS 0.207 已修,`target-size` 记入已知局限);性能侧仍由 `check:perf` / `check:a11y` 锁构建产物

**V3**

- [x] Apple 材质层——已落地:spec v2.6 §2.8 材质层统一参数表(三档 mat-thin/regular/thick × 深浅两态:采样模糊/叠色/内高光/细边框/阴影)+ `--ios-*` 中性色阶 + `.material` 五面语义接入 + 按压对 + 焦点环统一,全部数值溯源 `out/design-study/09-apple-materials.md`;`check:contrast` 本次复跑 12/12
- [x] 微交互域 8 条(motion 11 → 19)——已落地:`press-feedback` / `slot-spring` / `overlay-entrance` / `shake-decay` / `toast-spring` / `damping-craft` / `smooth-craft` / `scroll-overflow`,verify-entries 本次实跑 236/236(全集口径)
- [x] 风格域扩至 15(styles 7 → 15)——已落地:8 个风格史条目 `flat-design` / `skeuomorphism` / `memphis-design` / `swiss-international` / `editorial-magazine` / `frutiger-aero` / `y2k-retro-futurism` / `holographic-chrome`
- [x] 两条既有条目升级——已落地:`components/toast` 增 stiffness/damping 弹簧参数对(Motion 源码默认逐字核验)、`materials/liquid-glass` 增 refraction 位移与 morph(胶囊舱/展开面板)参数;toast 属 registry 发布件之一(范围现已同步全集 48 件,实跑 `verify:registry` 48/48)

**新内容域**

- [x] 图标体系(8 条已落地 `icons` 分类;专项调研 `out/design-study/07-icons.md`)
- [x] 数据可视化配色(8 条已落地 `dataviz` 分类:08 号专项调研打底首批 6 条,全量补全批新增 `dataviz-chart-selection` / `dataviz-color-ordering` 2 条;专项调研 `out/design-study/08-dataviz.md`)
- [x] 全量条目——已落地:274 条 × 10 分类,verify-entries `{"expected":274,"found":274,"techniquesVocab":200,"problems":0,"notices":5}`;V13c +9、V14 +2。
- [x] shadcn registry 范围同步(24 → 31 → 37 → 48 → 53 → 54 → 75,全部 components 条目入册)——75 item + index 共 76 文件,`verify:registry` 75/75。
- [ ] 趋势数据季度刷新自动化——脚手架已就位(`scripts/refresh-trends.mjs`:打印季度刷新操作手册 + `lastReviewed` >90 天 `exit 1` 提醒),数据重抓仍需人工执行调研流程(重跑 `out/research/03` 流程后替换 `src/data/trends.ts`,做法见功能表 ❌ 行)

## 🧱 项目结构

```
uiux-atlas/
├── astro.config.mjs            # Astro 5 + React + MDX;i18n:zh 无前缀,en 在 /en/
├── package.json                # scripts:dev / build / preview / check / check:contrast / check:perf / check:layout / check:a11y / check:visual / check:readme-shots / check:theme-fx / check:nav-fx / check:precision-model / test:palette-search / check:selection-lab / check:specimen-bench / check:contracts / check:v14-recorders / check:v14-a11y / check:axe / check:sources / check:demo-kit / check:demo-tour / check:demos / check:live / check:graph / check:replication / check:references / check:reduced-motion / check:all / check:relations / generate:registry / verify:registry / verify:prompt-v2 / verify:agent-surface / test:mcp / deploy
├── tsconfig.json               # astro/tsconfigs/strict + react-jsx + @/* 路径别名
├── docs/
│   ├── design-spec.md          # 设计语言规范 v2.7.0(单一事实来源;五张页面蓝图 + §2.8 材质层)
│   ├── mcp-setup.md            # MCP server 接入指南(Claude Desktop / Cursor;配置片段 + 八工具表 + 三分钟验证 + FAQ)
│   ├── liquid-theme.md         # 液态主题切换模块接入说明(模块分层与 API / 站点接入 / 双层渲染与支持范围 / 降级链 / 本地运行)
│   ├── visual-baseline/        # check:visual 基线截图(二十张样页 + specimen-bench/ 七张交互状态;--update 重建,双跑 diff=0 证明后才可落盘)
│   └── screenshots/            # 九张真实运行截图(确定性配方重拍,V13b 同步重拍受影响 4 张,check:readme-shots 门禁守护;audit/ 与 audit-r2/ … audit-r5/ 另有评审截图,audit-r5-after/ 为第五轮视觉批判修后复拍)
├── out/                        # 证据档案(已入库,不进入 dist):调研 out/research/、设计研究 out/design-study/、
│                               #   来源映射 out/mapping.json 与 out/mapping/、check:demos 基线 demo-gate-baseline.json 与 demo-gate-proof/、
│                               #   评审报告 round2–24(round25 本批 V13b 报告落盘后随补)与 build/redesign 报告、蓝图
├── scripts/                    # 校验脚本(用法见「快速开始」表格)
│   ├── lib/shot.mjs            # 共享确定性截图配方(Edge headless / 静态伺服 / 可选 scrollY 滚动后截图)
│   ├── shoot-audit.mjs         # 批量评审截图工具(消费 audit-r5.manifest.json,支持可选 scrollY 滚动位)
│   ├── check-theme-contrast.mjs  # 双主题 WCAG 对比度门禁(支持 hex/rgb/oklch)
│   ├── check-perf.mjs            # dist 关键页性能门禁(六页 46 断言:字节预算/岛屿上限/照片策略/子路径/字体 preload)
│   ├── check-a11y-static.mjs     # dist 全量 HTML 无障碍静态门禁(四断言:alt/图标钮具名/恰一 h1/lang)
│   ├── check-visual.mjs          # dist 视觉回归门禁(Edge headless 确定性截图 ×20 样页 + --readme 9 张;ATLAS_ALLOW_NO_BROWSER 放行)
│   ├── check-theme-fx.mjs        # dist 主题动效实证门禁(10 条液态主题条目页逐页实拍 A/B 相位 + 模块级 M1–M3 + 站点液体切换 S1–S15,共 81 项断言;证据帧 out/theme-fx-proof/)
│   ├── check-demo-kit.mjs        # demo-kit 确定性证明门禁(18 项断言:两会话同 seed 逐帧 exact=0 + seed 敏感性 + 控制条真实 UI 交互 + webm 录制实测;证据 out/demo-kit-proof/)
│   ├── check-demo-tour.mjs       # 闲置自动导览行为门禁(13 项断言:6s 导览态/立即停回位/不再自启/RM 全停/SSR 直出说明行;证据 out/demo-tour-proof/)
│   ├── check-behavior-fuzzer.mjs # 行为契约门禁(结构档 + 运行档 92 项:状态/矩阵引用/不变量/时间轴/曲线出处 + 时钟冻结态注入逐行对拍;驱动在 scripts/lib/behavior-drivers.mjs;证据 out/behavior-fuzz-proof/)
│   ├── check-frame-sequence.mjs # 帧序列确定性门禁(10 项:登记配方双跑几何时间线一致 + capture-session.json 逐字节稳定;台架 scripts/measure/capture.mjs,时钟垫片 scripts/lib/clock-shim.mjs)
│   ├── check-replication.mjs     # 盲复刻门禁(70 项:简报 = 一键复刻 Prompt 的逐字节副本;复刻件过与原件同一套判定 + 状态时间线逐采样对拍;运行核 scripts/lib/behavior-runtime.mjs 与行为门禁共用;复刻件与缺口记录 out/replication/)
│   ├── shoot-references.mjs     # 条目参考图门禁与采集器(V22;第 33 道):时钟垫片 + rAF 时间戳垫片 + 文档动画钉拍 + 定格确认;校核模式逐条重截比对 public/references/,--update 双跑一致才落盘;证据 out/reference-proof/
│   ├── check-reduced-motion.mjs  # 减动效门禁(V23 静置档 + V24 交互档;第 34 道):减动效下静置 6 秒取样 4 次——在跑的文档动画并集为空(豁免按签名绑定)+ 无 CSS 平滑滚动 + 闲置导览未启动;信号条目另做通用交互(悬停 / 点击 / 拖拽 / 滚轮 / 键盘 / 改参数),交互后不许有位移类动画;不截图;单条 50 秒看门狗;证据 out/reduced-motion-proof/
│   ├── check-axe.mjs            # axe 实机无障碍门禁(V25;第 35 道):全部页面 × 桌面深浅 + 有演示的页面另跑 360 / 768 / 900 三档窄屏(V27)注入 axe-core 跑全规则,另跑三条站内补充检查(V25 aria-hidden 可聚焦;V26 舞台文字对比度 stage-text-contrast、舞台版面 stage-layout——V27 起各档都判),未豁免违规 = 0 才过;仿真减动效 + 取样前等演示水合 + 等有限动画收尾;豁免按规则 × 页面 × 选择器登记(V25 三类 + V26 4 条);瞬时失败重测一次;证据 out/axe-proof/
│   ├── check-sources-fresh.mjs  # 来源新鲜度审计(V28;不进链,手动跑):逐条请求条目 sources,五态(ok / redirected / dead / blocked / unreachable);--gate 相对基线判败、--apply-redirects 按审定计划换地址;证据 out/source-freshness/
│   ├── write-replication-brief.mjs # 落简报(复刻代理的唯一输入;契约或 Prompt 改动后须重跑,门禁核对入库简报与当前 Prompt 逐字节相同)
│   ├── check-vocabulary.mjs     # 词表门禁(68 项:八族矩阵形状 / 笛卡尔积覆盖 / stats 自洽 / 三态纪律 + SKOS 两片合并 + 行为族构建器一致 / 方言可回溯 + 三份覆盖率清单逐条校验与报告未过期;证据 out/vocabulary-proof/)
│   ├── perception/             # 感知实验(V20 阶段 4;链外):before-brief.mjs 前测简报(旧渲染器 + 回填前 schema)/ exp4-checklists.mjs 名称无关判定清单 / exp4-run.mjs 执行器 / analyze.mjs 统计与报告 / lab/index.html 实验 1–3 采集台
│   ├── vocabulary/             # 行为族词表(V20 阶段 5):behavior-dialect-claims.mjs 方言声明(单一来源)/ extract-behavior-dialects.mjs 证据核对(链外)/ build-behavior-family.mjs 构建器(--check 入链)/ coverage.mjs 覆盖率
│   ├── check-demos.mjs           # 全站演示可用性门禁(每条 6 断言:无报错/已水合/舞台存在/面板有控件/600ms 交互变帧/Tab 可达与焦点环;--all 比对 out/demo-gate-baseline.json 防新增失败;证据 out/demo-gate-proof/)
│   ├── check-contracts.mjs       # 交互契约工作台门禁(35 项:274 = 5 已签审 + 269 派生待审、7,128 个双语字段值配对、工作台双语页与 sitemap)
│   ├── check-layout.mjs          # 布局结构不变量门禁(73 项;静态口径)
│   ├── check-nav-fx.mjs          # 导航指示器/指针 guide/主题快照门禁(15 项)
│   ├── check-selection-lab.mjs   # Selection Lab 行为与确定性门禁(37 项)
│   ├── check-v14-recorders.mjs   # V14 recorder 契约与像素确定性(17 项)
│   ├── check-v14-a11y.mjs        # V14 浏览器无障碍门禁(91 项)
│   ├── check-graph.mjs           # 知识图谱行为门禁(37 项断言:悬停/聚焦高亮、读数行、筛选定位)
│   ├── check-live.mjs            # 线上全量可达性巡检(sitemap 驱动;--dist 对本地产物干跑)
│   ├── verify-entries.mjs        # 274 条期望清单 + 结构/双语/来源/参数/techniques/presets/Prompt v2 校验
│   ├── verify-dist.mjs           # 608 页产物核验 + 544 条目页集合守卫 + DTCG/V14 标记
│   ├── verify-prompt-test.mjs    # 四夹具 Prompt 复刻测试 + 274 条三态报告
│   ├── verify-prompt-v2.mjs      # Prompt v2 段落、站内/MCP parity、旧输出字节兼容
│   ├── verify-agent-surface.mjs  # DTCG 令牌、Skill 同文与 agent 发现链接
│   ├── generate-registry.mjs     # 75 条部件 demo → shadcn registry item + index
│   ├── verify-registry.mjs       # registry 发布件门禁(可解析/必填字段/index 数一致)
│   ├── check-relations.mjs       # 关系推荐门禁(面板 1–3 条/来源五域/理由非空 + 稀疏哨兵 + graph.json 数据出口;--gaps)
│   ├── test-mcp-server.mjs       # MCP server 冒烟测试(initialize → tools/list → tools/call,49 断言 · 八工具)
│   ├── check-studio.mjs          # 白板门禁(V21;静态 22 项 + 运行时 16 项)
│   ├── gen-studio-entry-notes.mjs # 生成白板条目备注(改全局 / 固定 id / 两两样式互扰;口径 = scripts/lib/demo-css-scan.mjs)
│   ├── deploy-gh-pages.mjs       # 本地一键发布(构建 → gh-pages 孤儿提交强推;--dry-run / --skip-build)
│   ├── integration-font-preload.mjs # astro:build:done 注入 LCP 字体 preload(幂等)
│   ├── refresh-trends.mjs        # 趋势数据季度刷新脚手架(打印操作手册;lastReviewed >90 天 exit 1)
├── mcp/
│   └── server.mjs               # MCP server(零依赖 stdio JSON-RPC;八工具,见「快速开始」test:mcp 行)
├── public/photos/              # 条目照片素材(Unsplash,见致谢)
├── public/registry/            # shadcn registry 发布件(index.json + 75 item)
│   ├── public/references/          # 条目参考图(V22):<分类>/<slug>.webp(842×560)+ .thumb.webp(421×280),274 条由 shoot-references.mjs 生成、不手改
└── src/
    ├── content.config.ts       # entries / entryBody 内容集合(zod 校验)
    ├── content/entries/{category}/{slug}/
    │   ├── schema.json         # 元数据 + 参数契约 + sources + promptTemplate
    │   ├── zh.mdx / en.mdx     # 双语四段拆解正文
    │   └── demo/Demo.tsx       # 可交互演示岛屿
    ├── components/             # React 岛屿 + Astro 视图
    │   ├── DemoStage.tsx       # 演示舞台(CSS 变量注入点 + `#s=` 分享参数恢复)
    │   ├── ParamPanel.tsx      # 参数面板(schema 自动生成;V13b M3 v0.192 滑杆全 8 项升级与双柄范围过滤 + OKLCH/贝塞尔/阴影编辑器 + 调色盘预设 swatch)
    │   ├── CommandPalette.tsx  # 全站 Ctrl+K 命令面板(零依赖;APG combobox 语义;亦是 command-palette 条目本体)
    │   ├── PromptExport.tsx    # 「复制复刻 Prompt」导出 + 「分享参数链接」+「在 v0 打开」+ 复刻验证三态徽章(已验证/验证中/未验证)
    │   ├── ContrastChecker.tsx # 内嵌对比度校验(color 分类两条目舞台内)
    │   ├── studio/              # 白板(V21):Studio 编排 + StudioPalette/Canvas/Inspector/Export + 条目 schema 与 demo 懒加载
    │   ├── WorkbenchPanel.tsx  # 右栏组合(ParamPanel + PromptExport)
    │   ├── BreakdownTabs.tsx   # MDX 四节的客户端 Tabs(渐进增强,无 JS 纵排)
    │   ├── FilterBar.tsx       # 列表页过滤(关键词 × 体系 × 星级 × 按技法 + 排序,带计数)
    │   ├── recipes/            # 配方层:9 个配方级 demo 岛屿(含 SelectionLab)
    │   │                       #   + RecipePromptExport.tsx(复合复刻 Prompt 导出,「复制复刻 Prompt」同源)
    │   │                       #   + RecipesDetail.astro(配方详情视图)
    │   ├── paths/              # 路径层:PathsDetail.astro(有序步骤 + 完成自测清单视图;
    │   │                       #   勾选进度 localStorage 键 atlas-path-<id>,纯脚本零岛屿)
    │   ├── DemoHost.tsx / HomeView.astro / CategoryView.astro /
    │   │   EntryDetail.astro / EntryCard.astro / MetaAccordion.astro
    ├── data/resources.ts       # 30 条资源 × 五组(逐条真实 URL,来源注于文件头)
    ├── data/trends.ts          # 趋势追踪页数据(2023–2026 时点快照,提炼自 out/research/03 §二)
    ├── data/recipes.ts         # 设计配方注册表(9 份)
    ├── data/paths.ts           # 学习路径注册表(6 条:audience/outcome/steps(whyNow)/checklist;构建期守卫)
    ├── data/relations.ts       # 条目关系数据层(条目页推荐面板 + /graph/;精选层 = 内联 178 条
    │                           #   + relations.parts/ 16 个分文件(与内联合计 624 条精选关系)、覆盖全集 274 条目
    │                           #   evidence 逐字引文;推导层:路径下一站/反向推导/路径·配方归属,无同分类相邻填充层;
    │                           #   四类关系 requires/extends/pairs-with/contrasts;
    │                           #   getRecommendations 去重 1–3 条 + assertRelationsValid/assertCuratedEvidence
    │                           #   构建期守卫,零依赖无岛屿)
    ├── data/techniques.ts      # 封闭技法词表(TECHNIQUES 200 条)
    │                           #   prompt 技法清单段 / llms.txt 四处消费;verify-entries 唯一事实源校验)
    ├── data/curation-order.mjs  # 条目策展序(V25 钉死,274 条):分类列表 / 首页 / 条目页上下步 / 路径 / 图谱 / 配方 / 契约页 / 命令面板 / llms.txt / sitemap 的默认序
    │                           #   此前并无定义,实为 Astro 数据仓的 Map 插入序,数据仓一清空就整站重排;唯一入口 src/lib/curation.ts 的 listEntries(),
    │                           #   verify-entries 断言与条目目录一一对应(漏登记 / 残留 / 重复都 exit 1)
    ├── data/vocabulary/         # 设计词汇受控词表(V19 七族 + V20 行为族):families/*.json 八族矩阵、concepts.json(V19,126 概念)+ concepts-behavior.json(V20 分片,17 概念;门禁合并校验)、coverage/*.json 三份外部清单的覆盖数据
    ├── i18n/ui.ts              # 双语 UI 文案字典
    ├── layouts/Base.astro      # 站点骨架(导航 / 主题切换·液体揭示懒加载 / head 防闪烁脚本 / 页脚「切换音效」区)
    ├── lib/                    # store.ts(参数 store)/ prompt.ts(buildPrompt)/
    │   │                       #   promptReport.ts(构建期读 out/prompt-test/report.json → 三态徽章数据)/
    │   │                       #   recipePrompt.ts(配方复合 Prompt,消费 v2 字段)/ prompt-v2.mjs(站内/MCP 共用 v2 core)/
    │   │                       #   dtcg.ts(DTCG 2025.10 风格导出)/ deterministic-recorder.ts(V14 recorder 表面)/
    │   │                       #   selection-lab/(确定性场景与运行时)/ site-fx/(导航指示器与指针 guide)/
    │   │                       #   schema.ts(zod 契约)/ shareLink.ts(#s= 分享链接)/
    │   │                       #   board.mjs(白板数据形状 + 布局编译 + Prompt 编译 + 分享编解码;岛屿 / MCP / 门禁单源)/
    │   │                       #   param-value.mjs(参数序列化与校验单源)/ color-guard.mjs(不可信颜色值守门)/ clipboard.ts/
    │   ├── data/                 # 白板纯数据:studio-templates.mjs(四张 2×2 模板)/ studio-entry-notes.mjs(条目备注,生成文件)
    │   │                       #   paletteData.ts(命令面板条目索引,构建时注入)/
    │   │                       #   color.ts(WCAG 对比度实算)/ types.ts / metas.ts(列表卡微元数据)/
    │   │                       #   presets.ts(参数皮肤预设机制,纯机制零依赖)/ demo-tour.ts(闲置自动导览共享机制)/
    │   │                       #   demo-kit/(确定性演示基建共享件,零依赖:clock.ts / random.ts /
    │   │                       #   useDemoClock.ts / DemoControlBar.tsx / recorder.ts / index.ts)/
    │   │                       #   urls.ts / displayName.ts(中文显示名)/
    │   │                       #   liquid-theme/(液态主题切换可复用模块,零依赖:
    │   │                       #   reveal.ts / sound.ts / useLiquidTheme.ts / types.ts / index.ts)
    ├── pages/                  # zh(/)与 en(/en/):index / [category] / [slug] / resources / trends
    │   │                       #   + recipes.astro 与 recipes/[id].astro(配方列表 + 详情,双语)
    │   │                       #   + paths.astro 与 paths/[id].astro(学习路径列表 + 详情,双语)
    │   │                       #   + graph.astro 与 en/graph.astro(知识图谱页,静态 SVG 构建期确定性生成,双语)
    │   │                       #   + llms.txt.ts 与 [slug]/index.md.ts(agent 纯文本端点)
    │   │                       #   + 404.astro / robots.txt.ts / sitemap.xml.ts(SEO 与错误页)
    └── styles/global.css       # 全部主题 token 与类名(深浅两套,单文件)
```

## 🙏 致谢

- **九路调研与各专项调研的全部一手来源**:Apple HIG、Material 3、Fluent 2、MDN/W3C、TDesign、Arco Design、Semi Design 等官方文档与生产站点实测——逐条清单见 `out/research/01–09` 与 `out/design-study/01–08` 各文来源节。
- **[Unsplash](https://unsplash.com)**:条目照片素材(`public/photos/glass-alps.jpg`、`glass-nebula.jpg`)。
- **[react-bits](https://reactbits.dev)** / **[Magic UI](https://magicui.design)**:聚光、磁吸按钮、Border Beam 等巧思的**思路参考**——按「抄实现思想、按本站 token 重写」移植,未复制组件源码;声明:react-bits、Magic UI 与本站无任何关联(无隶属、无赞助)。

## 📄 许可

- **demo 代码**:`demo/Demo.tsx` 与站点实现代码 —— **MIT**。
- **正文内容**:条目 `zh.mdx` / `en.mdx` 及站点文案 —— **CC BY-NC 4.0**(署名-非商业性使用)。
- 第三方图片素材仅在对应条目的 `schema.json` `sources` 中注明出处与授权方式,授权未确认的素材不入库。
- 所有参数数值均注明一手来源(见各条目 `schema.json` 的 `sources` 字段)。

> [!WARNING]
> 再次提醒:平台专有参数(Fluent Acrylic / Liquid Glass / SwiftUI 材质等)在本站 Web demo 中为**近似复现**,数值为调研时点记录;**官方值一律以各平台文档站为准**。
