# 21 · 前沿扩编审计与路线图（五路调研汇总）

> 产出日期 2026-11-28。输入：21a（着色器/生成式）、21b（滚动叙事）、21c（新 CSS 前沿）、21d（指针/氛围/文字）、21e（平台官方前沿）五份调研报告 + 全量复核员结论（80 候选逐条裁决）。
> 本报告为仓库外只读调研产物；uiux-atlas 仓库内文件零改动。

## 0. 审计口径与本次实际执行

**复核总账（以复核员结论为准）**：

| 流 | 候选 | verified | unconfirmed | refuted |
|---|---|---|---|---|
| 21a 着色器/生成式 | 16 | 16 | 0 | 0 |
| 21b 滚动叙事 | 14 | 14 | 0 | 0 |
| 21c 新 CSS | 16 | 11 | 5 | 0 |
| 21d 指针/氛围/文字 | 18 | 18 | 0 | 0 |
| 21e 平台官方前沿 | 16 | 16 | 0 | 0 |
| **合计** | **80** | **75** | **5** | **0** |

路线图正文只收 verified（75 条，其中 3 处跨流合并后为 72 个条目位）；unconfirmed 5 条全部进附录 A 并注明降级原因与复验路径。

**本会话实际运行的检查**（其余证据均转引自任务提供的五份报告与复核员结论，如实标注）：

1. `node scripts/verify-entries.mjs`（在 F:/ZCodeData/UIUX/uiux-atlas 下运行；脚本只做 readdir/readFile，无写操作）→ 输出 `{"expected":214,"found":223,"problems":9}`，9 条问题全部是并行工作流新增的 `motion/theme-*`（theme-css-blobbing / theme-flip-stagger / theme-goo-filter / theme-metaball-bridge / theme-reveal-wipes / theme-toggle-morph / theme-turbulence-edge / theme-water-fill / theme-wave-flood，清单外 unexpected）。与五路调研时点（found 223）一致。
2. 只读 `scripts/verify-entries.mjs` 全文：EXPECTED 十分类共 214 slug（verify-entries.mjs:66-150），SUBGROUP_IDS 七值含 `ai`（verify-entries.mjs:153）。
3. 只读 `src/layouts/Base.astro`：页头 `.site-nav` = `CATEGORIES.map`（Base.astro:116-121）+ 资源（Base.astro:127-129）共 **11 枚**；Base.astro:122-126 记载 hg-01「设计配方」第 12 枚在 1440 档撑破容器被渐隐 mask 裁成幽灵字后回退；Base.astro:241-249 记载 hg-01 + check-layout vd01 门禁把页头锁在 11 枚；页脚承载 资源/趋势/配方/路径/图谱 五个非分类入口（Base.astro:238-250）。
4. 只读 `src/styles/global.css` 页头规则（详见 §3 量化）。
5. 抽读 4 份条目 schema.json 确认重叠判定：`motion/theme-goo-filter`（origin 已覆盖 Bebber SVG goo：stdDeviation/alphaSlope/alphaIntercept/composite）、`motion/scroll-driven-animations`（机制条，params=timeline/rangeStart/rangeEnd，browserSupport 已载 115/159/26）、`motion/easing-pairs`（M3 官方配对表，params=pair/travel）、`components/ai-streaming-response`（params=caretType/animStyle/…/lockBottom，纯渲染工艺层）。

**未做之事**：未运行浏览器实测页头像素宽（只读约束下不构建站点）；§3 的余量结论以仓库在库注释与 token 常量为硬边界，估算值显式标注。未自行打开任何外部网页——五路一手证据与复核裁决均转引自任务材料。

---

## 1. 缺口矩阵

图例：**站内现状**「无」=全站零命中；「部分：x」=已有条目只覆盖子集；「相邻：x」=主题相接需 relation；「重叠合并」=与另一候选同证据源，路线图已合并。「可行性」=零依赖可行性。「复核」✓=verified 进正文；「附录A」=unconfirmed。

### 1a · 着色器与生成式视觉（21a，16/16 verified）

| 候选 → 建议 slug（分类） | 站内现状 | 一手来源 | 前沿证据 | 可行性 | 眼前一亮 | 复核 |
|---|---|---|---|---|---|---|
| 全屏四边形着色器底座 → `webgl-shader-base`（components） | 无 | BoS ch01/03/04 全文+仓库源码；MDN WebGL best practices/webglcontextlost/prefers-reduced-motion | Chrome《From WebGL to WebGPU》canvas 上限硬数字：Chrome/Safari 16、Firefox 200、WebGPU 无限 | 高 | canvas 上限可做成可玩对照装置；uniform=「CPU 与 GPU 间的小桥」官方比喻 | ✓ |
| fbm 渐变噪波 → `fbm-noise-shader`（materials） | 部分：materials/grain-gradient、aurora-gradient（CSS 版） | BoS ch13 全文+13/2d-fbm.frag 逐字（hash 三常数、OCTAVES 6）；IQ fbm 文（G=2^-H、失谐 2.01/1.99） | React Bits 52.8k★ FaultyTerminal/Silk/MoltenMetal 均零依赖 WebGL2 fbm（import 级核验） | 高 | 教材级公式+52.8k★ 组件集同款，双背书 | ✓ |
| 域扭曲 → `domain-warping`（materials） | 无 | IQ warp 原文双层公式 fbm(p+4.0*q)、q/r 层偏移 (5.2,1.3)/(1.7,9.2)/(8.3,2.8)；BoS clouds.frag 时间项只加 r 层 | IQ 自家 Shadertoy 4s23zzM；Codrops 2026-09 TSL 液态玻璃网格同族技法 | 高 | clouds.frag「q 层静止、0.15·u_time 只加 r 层」的时间分配可直接复刻 | ✓ |
| 置换位移 → `displacement-map`（materials）→ 与 21d A8 合并 | 重叠合并（与 21d hover-distortion 同引 react-bits GridDistortion） | Codrops feDisplacementMap 全文（Sara Soueidan 2019）；liquid-glass-react 6.8k★/MIT | liquid-glass-react 两周爆红成 Liquid Glass 复刻标杆 | 高 | 位移作用于真实可访问文本；Safari/Firefox 部分支持差异官方注明 | ✓（注：GridDistortion uniform 数报告有误，见 §2 修正清单） |
| 液态金属 → `liquid-metal-sdf`（styles） | 部分：styles/holographic-chrome | IQ smin 全文 8 变体（k\*=4 归一化）+distfunctions2d 公式全集 | React Bits MoltenMetal/Ferrofluid 零依赖 WebGL2（源码核验）；Ferrofluid cell 网格物理 | 高 | SDF 圆心拖拽即「可控铁磁流体」 | ✓ |
| 虹彩薄膜 Shader 版 → `iridescence-thin-film`（materials） | 部分：materials/iridescent-glass（CSS conic 近似版） | Khronos glTF KHR_materials_iridescence README 全文（ior 1.3、厚度 100–400nm、mix 公式） | three.js/Babylon 官方支持该扩展 | 中 | CSS 版没有的厚度/折射率可玩参数，物理背书 | ✓ |
| 有序抖动+半调 → `dither-halftone`（materials） | 部分：materials/grain-gradient | Codrops Efecto 全文（FS 7/16、Atkinson 6/8、JJN、luminance 0.299/0.587/0.114）+Wikipedia Ordered dithering（Bayer 1973 IEEE、2×2 矩阵） | Codrops 2026-01 专文 + React Bits Dither 组件，双热度 | 高 | 1873 年 Bayer 矩阵到 52.8k★ 组件的完整谱系 | ✓ |
| ASCII 渲染 → `ascii-render`（styles） | 部分：styles/cyberpunk | Codrops Efecto 全文（5×7 程序化字形、8 风格、CRT 弯曲公式）；Beyond the Luminance Ramp（2026-09） | 2026 年 Codrops 两大 ASCII 专文连发 | 高 | 「每字符格搜索 95 字形」GPU 做法逐字核验 | ✓ |
| 点阵/LED 矩阵 → `dot-matrix-led`（materials）→ 与 21d B4 合并 | 重叠合并（与 21d dot-grid-bg 同引 react-bits DotGrid） | React Bits DotField/DotGrid 源码（uCell/uRadius/uPixel）；MagicUI dot-pattern 等 4 文件 | 52.8k★ 把 DotGrid 做成鼠标点亮核心背景 | 高 | 与半调的区别声明清晰（等径点+黑栅+离散亮度） | ✓（注：34 uniform 数有误，实测 24 声明/10 唯一名） |
| 光束/聚光 → `background-beams`（motion） | 相邻：motion/parallax | Aceternity BackgroundBeams 页面+源码；MagicUI light-rays.tsx 全文 | Aceternity 与 Magic UI 23.6k★ 双组件集招牌 hero 背景 | 高 | 40→51 条贝塞尔 path 家族+光柱 rotate −28+rand·56 度 | ✓ |
| 粒子球池 → `ballpit-physics`（motion） | 无 | React Bits Ballpit.jsx 42.8KB 全文级（gravity 0.5/friction 0.9975/wallBounce 0.95/bounce 0.85/count≤4000） | 组件库生态可玩性最强范本 | 高 | 零依赖 WebGL2 跑 4000 球+抓取/爆裂，单 drawArrays | ✓ |
| 丝绸/丝带 → `silk-ribbon`（motion） | 无 | React Bits Silk.jsx 19.9KB 源码（uSheen/uFold/uWave/uNoiseIntensity/uDrag/uBloom） | vue-bits 4.7k★ 同款移植，双框架 | 高 | fold/sheen/noiseIntensity 参数化清单来自真实实现 | ✓（注：uSpeed/uFoldColor 两名不存在，见修正清单） |
| 星空/星系 → `starfield-galaxy`（motion） | 无 | React Bits Galaxy.jsx（uDensity/uDepth/uFlareGain/uHueShift/uMode 七 uniform 全中）；Aceternity+MagicUI meteors | 三个头部组件集同族并立 | 高 | gl.POINTS 单 drawArrays 配方 | ✓ |
| 超速隧道 → `hyperspeed-tunnel`（motion） | 无 | React Bits Hyperspeed.jsx import\* as THREE（非零依赖）——站内定位为零依赖移植位 | 「three.js 版 ↔ 60 行零依赖版」对照即知识点 | 高 | 去库代价可视化 | ✓ |
| 流场 → `flow-field-particles`（motion） | 无 | BoS ch11 rotate2d(noise(pos))·pos；Codrops WebGPU fluids（SPH/compute）；web.dev OffscreenCanvas | MagicUI 23.6k★ 旗舰动效组件即此形态 | 高 | Tyler Hobbs 流场文原站易主已如实剔除（复核确认 302→ATV 商店、404、无快照） | ✓ |
| Truchet 铺贴 → `truchet-tiling`（materials） | 无 | Wikipedia Truchet tiling 全文（1704 Truchet 原典、1987 Smith Leonardo doi、4/2 朝向、Browne 2008） | BoS 目录无专章=教材空白位；~15 行 fragment 即可玩 | 高 | 生成式视觉复兴期的正统入场券 | ✓ |

### 1b · 滚动叙事与页面编排（21b，14/14 verified）

| 候选 → 建议 slug（分类） | 站内现状 | 一手来源 | 前沿证据 | 可行性 | 眼前一亮 | 复核 |
|---|---|---|---|---|---|---|
| 钉住场景 → `pinned-scene`（motion） | 部分：layout/position-sticky（只讲吸住单点） | 官方 horizontal-section demo 逐字源码（contain 0%→100%）；GSAP pin 语义（anticipatePin:1/pinSpacing/pinType） | Apple 产品页 hero 全员 data-anim-scroll-group 分组钉住 | 高 | 官方 15 demo 中钉住家族占 2 | ✓ |
| 粘性堆叠卡片 → `sticky-stacking-cards`（motion） | 部分：layout/position-sticky | 官方 stacking-cards demo 逐字（exit-crossing 分段 range、scale calc(1.1−0.1×reverse-index)） | 官方原文「already stuck cards scale down…depth effect」 | 高 | 纯 CSS 零 JS 深度堆叠 | ✓（落条按 CSS 代码而非 infobox 文字，见修正清单） |
| 横向滚动段 → `horizontal-scroll-section`（motion） | 相邻：motion/scroll-snap | 官方 demo 逐字（500vh 拉高+250vmax+translateX(calc(-100% + 100vw))）；GSAP containerAnimation 三约束 | Cameron Knight 原作被 Chrome 官方收编 | 高 | 原生时间轴天然无 GSAP 两条限制 | ✓ |
| 图片/视频序列刮擦 → `media-scrub`（motion） | 无 | Apple 生产页一手：data-video-progress-kf 真值、VideoScrub 组件（main.built.js 227,966B）、15/26 muted playsinline video | Apple AirPods Pro ProductViewer ×5 生产使用 | 中（currentTime 必须走 JS） | 滚动直接刮播放头=滚动叙事冲击力之最 | ✓ |
| 滚动揭示 → `scroll-reveal`（motion） | 部分：motion/scroll-driven-animations（机制单点） | Chrome 官方指南逐字（clip-path inset 配方、entry 25% cover 50% 默认档、range 从未变换盒子推导） | Firefox 159 补齐后全引擎可用（BCD） | 高 | 官方 Image Reveal / 双向 Contact List demo | ✓ |
| 分步叙事 → `step-narrative`（motion） | 无 | Scrollama 已迁移 russellsamora（301 实测）；官方 baseline demo contain 30%→50% 档位+按年分配行程 | Chrome 官方用 12 年时间线（2014 提案→2026 Baseline）示范 | 高 | 滚动行程=叙事时间的官方示范 | ✓ |
| 滚动进度指示 → `scroll-progress-wayfinding`（motion） | 部分：scroll-driven-animations+progress-motion | 官方 Reading Progress/Carousel Step/with-markers 三 demo 逐字；Webflow 2026 趋势 §7 四引文逐字 | 「This year is about scroll as a navigation tool」+Dropbox×McLaren 速度计 | 高 | 滚动速度计案例 | ✓ |
| 吸顶头收缩 → `cover-to-header-morph`（motion） | 部分：layout/position-sticky | 官方 cover-to-fixed-header demo 逐字（height 100vh→10vh、animation-range 0vh 90vh、body padding-top 100vh）+官方解释原文 | Apple airpods data-aap-hide-kf 生产同族 | 高 | 「sticky 会吞滚动行程」一句话选型 | ✓ |
| 平滑滚动与 scrollend → `smooth-scroll-baseline`（motion） | 相邻：scroll-overflow、smooth-craft | BCD 实测（scroll-behavior 61/36/15.4；scrollend 114/109/26.2；scrollsnapchange 129）；Lenis README 全数值 | Lenis Showcase：Netflix/GTA VI/Google Cloud——「industry 默认平滑滚动」 | 高 | GSAP 官方立场「No scroll-jacking」 | ✓ |
| 原生 CSS 轮播 → `css-carousel`（components）→ 与 21c #11 合并 | 部分：motion/scroll-snap | MDN ::scroll-marker 逐字（tablist/tab 语义、:target-current、counter(markers)）；BCD 135+/140+ | 2025-26 落地的原生轮播标准件 | 中（Firefox/Safari 未支持） | 键盘方向键翻页的原生语义 | ✓（chrome.dev/carousel 当日 200，报告时点 000 为诚实记录） |
| 滚动驱动换肤 → `scroll-theme-morph`（motion） | 相邻：color/theme-transition；**须与并行 motion/theme-\* 九条对表** | Apple 生产页一手 data-theme-changer-kf（css(--r-localnav-height) 变量引用） | Apple AirPods Pro 生产使用 | 高 | 章节色带交替+滚动锚点换肤 | ✓ |
| 反向滚动列 → `reverse-scroll-columns`（motion） | 无 | 官方 demo 逐字（translateY(calc(±100% ∓ 100vh))、column-reverse、scroll(root block)） | 作品集 signature 拼贴构图 | 高 | 三列对冲滚动 | ✓ |
| 滚动触发交错 → `scroll-stagger`（motion） | 部分：choreography、stagger-orchestration（时长型） | GSAP 官方数值（toggleActions 默认、once、fastScrollEnd 2500px/s、batch()）；Apple StaggeredFadeIn（复核实测 airpods 19 处等） | Apple 每个 section 都挂 StaggeredFadeIn | 高 | 生产验证的滚动交错 | ✓（计数已修正，见修正清单） |
| 长页节奏 → `long-page-rhythm`（layout） | 相邻：editorial-magazine、vertical-rhythm | 官方 baseline demo（margin-top: calc(--years × --year-gap)）；Apple 章节词典（iphone 9 组逐字） | 「滚动行程=叙事时间」官方示范 | 高 | 章节即叙事节拍 | ✓（iphone 组数报告漏 1，见修正清单） |

### 1c · 近两年新出 CSS（21c，11 verified + 5 unconfirmed）

| 候选 → 建议 slug（分类） | 站内现状 | 一手来源 | 前沿证据 | 可行性 | 眼前一亮 | 复核 |
|---|---|---|---|---|---|---|
| corner-shape+superellipse → `corner-shape`（materials） | 无（16 slug grep=0） | Chrome 139 官方发布；BCD 139/27.3/FF preview | CSS Wrapped 2025 官方 round↔scoop 动画；State of CSS 2025 年度之选 | 高 | 圆角形状可动画 | ✓ |
| shape() → `shape-function`（materials） | 无 | BCD 135/148/18.4；web-features Baseline 2026-02-24 | Interop 2026 独立焦点区 | 高 | 官方波形旗配方（25% 0%/75% 40px 控制点） | ✓ |
| text-box → `text-box-trim`（type） | 无（vertical-rhythm/baseline-grid 为间距系统） | 官方博客 2025-01-14；BCD 133/154/18.2 | State of CSS 2025 痛点榜 #3 | 高 | 光学级垂直居中 | **附录A**（Firefox 注意项依据不存在：web-features 无 by_compat_key 结构，BCD FF154 无 partial 反而抵触） |
| @starting-style+allow-discrete → `starting-style-discrete`（motion） | 无 | 官方 entry-exit 全文（四件套版本归属精确）；Baseline 2024-08-06；BCD 117/129/17.5·17.4 | 官方 dialog/popover top-layer 三态模板 | 高 | display:none 进出场四件套 | ✓ |
| interpolate-size+calc-size → `interpolate-size`（motion） | 无 | BCD 129/false/preview；官方 :root 开关+calc-size(auto,size) 配方 | State of CSS 2025 官方评语「animating to auto — thankfully now possible!」 | 高 | height:auto 可动画痛点官方宣告已解 | ✓ |
| field-sizing → `field-sizing`（components） | 无（components/input 参数固定尺寸） | BCD 123/152/26.2；Baseline 2026-06-16 | 三引擎齐 newly | 高 | 表单控件按内容自伸缩 | ✓ |
| reading-flow → `reading-flow`（layout） | 无（keyboard-navigation 为原则条） | 官方博客 2025-05-01（Di Zhang+Rachel Andrew）；BCD 137 | 唯一原生解决视觉序≠DOM 序的 CSS 属性 | 高 | flexbox Tab 序错乱官方修复例 | ✓ |
| if() → `if-condition`（styles） | 无 | 官方博客 2025-07-01（Una）；BCD 137/27.3/FF 跟踪 bugzil.la/1981485 | CSS Wrapped 2025 官方章节 | 高 | 30px/44px 触控基线一行内联 | ✓ |
| @function → `css-function`（styles） | 无 | BCD 139/false/27.3；官方 --negate 与 --conditional-radius（1e5 开关放大器） | State of CSS 2025 最想要 #1（Mixins 48 票）的落地 | 高 | 贴边自适应圆角官方函数 | ✓（「曾计划 136」出处未落实，见修正清单） |
| contrast-color() → `contrast-color`（color） | 无（wcag-contrast 为公式原理条） | Chrome 147 官方发布 2026-04-07；BCD 147/146/26；Baseline 2026-04-10 | Interop 2026 独立焦点区 | 高 | 自动黑白反色保读 | **附录A**（报告的双参 fallback 语法 MDN 不存在，进 demo 会整条声明失效） |
| ::scroll-button/::scroll-marker → `css-carousel`（components）→ 与 21b C10 合并 | 无（custom-scrollbar/scroll-snap 相邻） | 官方博客 2025-03-20（85% 步进、target-current、内置 tablist）；BCD 135 | CSS Wrapped 2025 开场特性 | 高 | 官方无障碍轮播专题+圆点配方 | ✓ |
| scroll-state() → `scroll-state-queries`（motion） | 无（scroll-driven-animations 是进度时间线非状态） | 官方博客 2025-01-15；BCD 133 | 官方替代 scroll 事件+timeout 的 JS 方案 | 高 | @container not scroll-state(snapped:x){opacity:.25} | **附录A**（「scrolled 查询 144」无出处：new-in-chrome-144 全文无、BCD 无该子键） |
| sibling-index/count → `sibling-index`（motion） | 部分：stagger-orchestration（JS staggerChildren 机制） | BCD 138/154/26.2；Baseline 2026-08-18 | State of CSS 2025 最 fresh | 高 | transition-delay: calc(.1s×(sibling-index()−1)) 零 JS 交错 | **附录A**（「环形布局公式=官方示例族」归属三处权威源均无） |
| attr() type() → `attr-typed`（styles） | 无（grep=0） | 官方博客 2025-01-15；BCD 133/155/27.3 | Interop 2026 焦点区 | 高 | view-transition-name: attr(id type(<custom-ident>)) 一行批量命名 | ✓ |
| @scope → `scope-at-rule`（styles） | 无 | BCD 118/146/26.4（Safari 26.4=2026-03-24 补齐）；Interop 2025 焦点区 | 三引擎齐后全局类名冲突规范解 | 高 | donut hole 作用域 | ✓ |
| :has() → `has-selector`（styles） | 无专条（**但「各条目示例散见」为假**：全仓 grep ':has(' 仅 global.css 命中） | BCD 105/121/15.4；Baseline widely 2026-06-19 | State of CSS 2025 双榜第一（80.4% 使用+最受喜爱） | 高 | 组合底座 | **附录A**（coveredBy 例证为假+「年度改变 #2」无出处；立项依据本身成立） |

### 1d · 指针、图像、氛围与文字特效（21d，18/18 verified）

| 候选 → 建议 slug（分类） | 站内现状 | 一手来源 | 前沿证据 | 可行性 | 眼前一亮 | 复核 |
|---|---|---|---|---|---|---|
| 自定义光标 → `custom-cursor-follow`（motion） | 无（magnetic-hover 是元素被吸，本条是替身层跟随） | MagicUI SmoothCursor/Pointer 注册表实抓（damping 45/stiffness 400/atan2+90°）；MDN mix-blend-mode | 差值混合替身任意底色自动反色 | 高 | GSAP quickTo 官方示例场景 | ✓ |
| Gooey 粘滞 → `gooey-sdf`（motion） | **并行批已覆盖 SVG 路线**（motion/theme-goo-filter：stdDeviation/alpha 18-7/19-9/atop）；WebGL SDF 路线仍无 | CSS-Tricks Bebber 2015 全文；react-bits GooeyNav（sdPill+blend、MAX_DROPS=32、deps=0） | 2015 起事实标准+52.8k★ 招牌 demo | 高 | 活动药丸碎成 goo 流向所点项 | ✓（立项须与 theme-goo-filter 分工/改写） |
| WebGL 流体光标 → `fluid-cursor-splash`（motion） | 无 | PavelDoGreat 16.9k★ MIT（GPU Gems ch38）；SplashCursor 画质档 low 64/512/10、medium 96/1024/16、high 128/1440/20 | 现象级 16.9k★ demo | 中（常驻 rAF+GPU，须门控） | 指针划过留下真实 Navier-Stokes 涡流 | ✓ |
| 指针聚光卡 → `spotlight-card`（materials） | 部分：specular-highlight（材质受光语义）；halo-glow-border 相邻 | SpotlightCard 实抓（falloff 核心公式、15 停靠点、intensity 0.15/size 240/softness 0.7/proximity 80）；MagicCard orb 250/30/0.6 | 光斑无硬圆边连续渐变+rim+邻近照亮 | 高 | 官方注册表组件+站内已同类移植（Base.astro §6-1 思想移植即此组件） | ✓ |
| 悬停透镜 → `lens-magnifier`（motion） | 无（glass-text 是字形扭曲非真放大） | MagicUI Lens 实抓（mask 与 transformOrigin 同点、zoom 1.3/lensSize 170、Escape+role=region） | 电商/作品集广泛使用 | 高 | mask 中心=缩放原点的成像正确性 | ✓ |
| 三维倾斜+眩光 → `tilt-glare-card`（motion） | 无（magnetic-hover 是位移非透视旋转） | TiltedCard 实抓（240Hz 子步半隐式欧拉、\|Δ\|<0.001 静置、rotateAmplitude 12/glare 0.5）；GlareHover −45°/650ms | 与站内 spring-integrator 数学同构 | 高 | 真实弹簧积分器+指针方向感知眩光 | ✓（GlareHover 的 mix-blend screen 记在 MagicUI 名下有误，实为 react-bits 版） |
| 图像拖尾 → `image-trail`（motion） | 无 | Codrops 2019+2023 两篇（spin/persistent/clip-path 切片+数量警告）；ImageTrail 实抓（threshold 80/lerp 0.1/power4/RM 不 spawn） | Codrops 编辑自证「持续被有趣的设计采用」 | 高 | Brutalist 站标志交互 | ✓ |
| 悬停网格扭曲 → `hover-distortion`（materials）→ 与 21a #4 合并 | 重叠合并（见 1a） | GridDistortion 实抓（块状场+软场按 uSoftness 混合、RGB 分离 0.35、drag/push/swirl 三模式） | Codrops distortion 类 2026 活跃主题 | 中 | 图片在指针下碎成网格又回弹 | ✓ |
| 跑马灯 → `marquee-infinite`（components） | 无（kinetic-typography 是标题文字动效） | MagicUI Marquee 实抓（to translateX(calc(-100% - var(--gap))) 零跳变接缝、repeat 4）；LogoLoop 120px/s；ScrollVelocity min(5,\|v\|/1000×5) | 零 JS 接缝公式官方数值 | 高 | 双层反向+mask 渐隐画廊惯例 | ✓（ScrollVelocity 双门控/自适应份数两子声明现版源码无，见修正清单） |
| 彩带庆祝 → `confetti-burst`（motion） | 无（理论挂 peak-end-rule） | canvas-confetti README 全文（12.9k★：默认 50/90/45/45/0.9/1/200、shapeFromText、disableForReducedMotion、「confetti responsibly」） | 事实标准 12.9k★ | 高 | emoji 彩纸+责任条款 | ✓ |
| 氛围粒子场 → `ambient-particles`（materials） | 无 | MagicUI Particles（canvas2d deps=0：100/50/50/0.4、magnetism 视差、DPR+200ms 防抖）；react-bits WebGL 版（200、shimmer、星座连线） | 零依赖 canvas 可直接入站 | 高 | 双实现路线并置 | ✓ |
| 点阵网格互动 → `dot-matrix-led`（materials）→ 与 21a #9 合并 | 重叠合并（见 1a） | GridPattern（M.5 V.5 H userSpaceOnUse）、InteractiveGrid（进 100ms/离 1000ms 不对称）、AnimatedGrid（50/0.5/4s/0.5s）、DotGrid（gap 18、jelly ω²/2ζω） | SVG 静态零依赖零 hydration | 高 | 不对称缓释的进入/离开 | ✓ |
| 边框光束家族 → `border-beam-family`（materials） | 无（halo-glow-border 是静态环，本条动态巡边） | BorderBeam 实抓（双 mask intersect+padding-box 挖 1px 环、offsetPath rect(0 auto auto 0 round 50px)、负延迟错相）；AnimatedBeam Q 控制点+userSpaceOnUse | MDN offset-path rect() 新能力；「1px 渐变流光被组件化」2026 趋势 | 高 | offsetDistance 0→100% 巡边 | ✓（ShineBorder 非 feTurbulence，见修正清单） |
| 逐字遮罩+模糊揭示 → `char-blur-reveal`（motion） | 无（kinetic-typography 是上升+字重轴） | GSAP SplitText 文档全文（mask:lines+autoSplit+onSplit、aria 自动、stagger 0.05）；BlurText blur 10；BlurFade 6px/-50px；TextReveal progress 分段点亮 | Codrops 2026-11-10 滚动排版活跃教程 | 高 | prepareText 支持中文断词 | ✓ |
| 解码乱码 → `decode-scramble`（motion） | 无 | HyperText 实抓（iterationCount=progress×len、800ms、threshold 0.1/-30%）；DecryptedText（50ms/10 次/squeeze 防抖动） | squeeze/等宽兜底防 layout shift 工程答案 | 高 | 热区坡度 tint/dim | ✓ |
| 渐变流光文字 → `shimmer-gradient-text`（type） | 无（skeleton-loading 是占位语义） | AnimatedShinyText（keyframes 0%,90%,100%/30%,60% 双段——8s 周期亮带只走 6s）；ShinyText smooth 0.5-cos(πt)/2 | 纯 CSS 零依赖；2026 四种受控渐变形态之一 | 高 | 「走-停」呼吸节奏 | ✓（__rim 层不存在，见修正清单） |
| 可变轴距离场 → `variable-axis-proximity`（type） | 无（variable-fonts 静态取值、kinetic-typography hover 状态切换） | VariableProximity 实抓（linear/exp/gaussian 三衰减、radius 50、WAVE_PERIOD 3.2）；TextPressure 四轴+涟漪；KineticText 相邻选择器衰减阶梯 | 零依赖距离场轴插值 | 高 | hover 900→邻 600→隔邻 400 阶梯 | ✓（wght 400→1000/opsz 9→40 超出 Inter 公布范围须换算，报告已自标） |
| 沿路径文字 → `text-on-path`（type） | 无 | MDN textPath 全文（Baseline 2015-07、href/startOffset/side/method/spacing）；CurvedLoop 实抓（deps=0、四模板、MAX_FLING 4000、edgeFade 10 步 mask） | 零依赖 SVG 标准 | 高 | 可拖拽甩动的环形跑马灯 | ✓ |

### 1e · 平台官方前沿（21e，16/16 verified）

| 候选 → 建议 slug（分类） | 站内现状 | 一手来源 | 前沿证据 | 可行性 | 眼前一亮 | 复核 |
|---|---|---|---|---|---|---|
| M3 形状库+shape morph → `m3-shape-morph`（styles） | 无（全站无 shape 条目） | m3 shape/overview+corner-radius-scale+shape-morph 三页（35 形状、10 档圆角、48−14=34 光距公式） | M3 Expressive 官方发布（46 项研究/18,000+ 参与者） | 高 | shape morph 官方默认 expressive scheme | ✓（「Full 旧定义」历史说明未复现，落条不写） |
| M3 强调字阶 → `m3-emphasized-type`（type） | 相邻补充：fluid-type-scale（clamp 体系） | type-scale-tokens 页（15+15 emphasized、语言字高 7%/30%/100%、「Ignoring language height…failing readability」） | Google Sans Flex 六轴+「4 倍速识别」研究 | 高 | 语言字高四档 | ✓（逐型 wght/tracking 出自 token 交互器，静态抓取未复现，落条须标注） |
| M3 Loading Indicator → `m3-loading-indicator`（motion） | 相邻补充：progress-motion | overview+specs（<5 秒、48dp/38dp、取代不确定圆形进度） | 官方把 shape morph 绑定为「进行中」语义 | 高 | 形状即进度 | ✓ |
| M3 Button Group → `m3-button-group`（components） | 无（components/button 是单钮） | specs 全数值（XS18/S12/M·L·XL8、connected 恒 2dp、内角 4/8/8/16/20dp） | 「取代 segmented button（已不再推荐）」 | 高 | 选中钮变形并瞬时改变相邻宽度 | ✓ |
| M3 Split Button → `m3-split-button`（components） | 相邻补充：dropdown（浮层非分体钮） | overview+specs（自旋+变形、菜单图标光学偏移 −1…−6dp） | 2025-05 官方新组件 | 高 | 菜单钮自旋+变形 | ✓ |
| M3 FAB Menu → `m3-fab-menu`（components） | 无 | specs（2–6 项、close 56dp、从 top trailing edge 展开、Web gap 4dp） | 「取代 speed dial 与堆叠小 FAB」 | 高 | 右上锚点几何展开 | ✓ |
| M3 Toolbars → `m3-toolbars`（components） | 无 | overview+specs（64dp、外边距 ≥16dp、「bottom app bar 不再推荐」） | floating 可横纵并内嵌 FAB | 高 | docked/floating 双变体 | ✓（「Elevation: No shadow」两次抓取均未见、vibrant 表仅 floating 有——落条以 floating 表为准） |
| Liquid Glass Scroll Edge → `lg-scroll-edge-effect`（materials） | 补充/改写：liquid-glass（默认栏行为未覆盖） | Adopting Liquid Glass 原文（scrollEdgeEffectStyle、自定义栏须 register） | iOS 26 官方签名行为 | 高 | 内容滚过栏下缘自动压暗 | ✓ |
| Tab Bar 滚动最小化 → `tab-bar-minimize`（components） | 无 | HIG tab-bars iOS 节原文（下滑最小化+accessory 内联、点 tab 或滚顶退出）；Music MiniPlayer 前后图 | iOS 26 最具辨识度官方行为 | 高 | 官方 Change log 两次 Liquid Glass 更新 | ✓（animation-timeline 底座 Chromium-only 须写降级） |
| Phase/KeyframeAnimator → `swiftui-phase-keyframe`（motion） | 无（stagger-orchestration 是多元素错峰） | DocC 两页官方定义+双 init | phase=状态机 vs keyframe=时间轴官方对照 | 中（WAAPI 对位） | 双心智模型 | ✓（「DigitalKeyframe」不存在，topics 实为 Cubic/Move/Linear/Spring） |
| TimelineView → `timeline-schedule-view`（motion） | 相邻：spring-integrator、count-up | DocC（schedule 定点重绘、Context.date/cadence 降档） | 把「重绘调度本身」参数化 | 中（rAF 对位） | cadence 三档降档 | ✓（.animation schedule 未获该页正文佐证，落条只列 everyMinute/periodic/explicit） |
| MeshGradient → `mesh-gradient`（materials） | 重叠近似：aurora-gradient（建议 aurora 补官方小节，本条做顶点级） | DocC 3×3 完整示例（顶点+四贝塞尔切线、smoothsColors/colorSpace） | Apple 官方网格渐变 API（iOS 18+） | 高 | 官方代码可转译 canvas/WebGL | ✓ |
| Shader 视觉特效 → `shader-effect-style`（materials） | 补充：backdrop-filter/filter-functions（函数链→程序化） | DocC（colorEffect/distortionEffect/layerEffect 三入口、stitchable 签名、dithersColor 防色带） | Metal 逐像素进 SwiftUI 官方入口 | 中（SVG filter 降级） | ShapeStyle 协议=可填形状/文字 | ✓ |
| Fluent Motion Tokens → `fluent-motion-tokens`（motion） | 与 easing-pairs 同构姊妹条（复核判「直接复制建条」） | learn.microsoft.com 官方表（Direct Entrance (0,0,0,1) 167/250/333ms、Direct Exit 恒配 fade、83ms Bare Minimum Fade、Strong Entrance 三关键帧） | 五原则原文+「最小化窗口图标下弹」案例 | 高 | 系统级目的→缓动→时长表 | ✓（页面无「最后更新」日期，落条不写） |
| Fluent Wait UX → `fluent-wait-ux`（components） | 补充：ai-thinking-indicator（NN/g 推导→平台官方阈值） | 官方原文（<1s 不出/1–3s spinner/>3s progress、AI 立即出、morse code AI 专属不拟人化、Copilot gradient shimmer、role=status） | Copilot 专属 morse code 官方独占形态 | 高 | 微软为 AI 场景指定的等待形态学 | ✓（RAI 五原则并入） |
| AI 流式生命周期 → `ai-stream-lifecycle`（components/ai） | 补充/改写：ai-streaming-response（渲染工艺层缺协议层） | AntD X MessageStatus 六态+onTypingComplete 竞态原文；TDesign streamingTimeout 3000ms（源码级）；Semi 以 OpenAI Response 为原型六态 | TDesign chat-engine 官方内置 AG-UI 全家桶示例（仓库源码级） | 高 | 词槽模式（text/input/select/tag/content/custom） | ✓ |

---

## 2. 扩编路线图（4 轮 × 12 = 48 条 + 储备池 24 条）

**排序依据**（任务指定四准则，每轮理由中逐条兑现）：①缺口大小（站内零命中与主题空白面积）②前沿证据强弱（BCD/Baseline 日期、官方一手、生产使用）③零依赖可行性（无构建链、canvas/CSS 直出、降级规范完备）④教学价值（底座性、可参数化、与既有条目的 relation 网）。

**总账**：75 verified 中 3 处跨流合并（css-carousel=21b C10+21c#11；dot-matrix-led=21a#9+21d B4；displacement 合并条=21a#4+21d A8）→ 72 个条目位；48 进四轮，24 进储备池（第 5 轮起，全部 verified，按优先序排列）。5 条 unconfirmed 不入任何轮。

### 第 1 轮 · CSS 前沿基线：形状、条件样式与进出场（12 条）

**入选**：`corner-shape`、`shape-function`、`starting-style-discrete`、`interpolate-size`、`field-sizing`、`reading-flow`、`if-condition`、`css-function`、`attr-typed`、`scope-at-rule`、`css-carousel`（合并条）、`m3-shape-morph`。

**入选理由**：①缺口——16 个特性 slug 在站内 grep 全 0（复核确认），是十年来最大的一批「零条目新基线」；②前沿证据——本流证据强度全场第一：每条有 BCD 三引擎版本号 + web-features 精确 Baseline 日期 + Chrome 官方博客带数值配方，corner-shape/shape()/contrast-color 等 5 项入 Interop 2025/2026 焦点区；③可行性——全部纯 CSS 零依赖零构建，fallback/browserSupport 双语字段照站内惯例直写；④教学价值——@starting-style 四件套、interpolate-size、field-sizing 都是「官方宣告痛点已解」级的教学素材，m3-shape-morph 与 corner-shape 同属形状语言（官方 35 形状+10 档圆角+48−14=34 光距公式数值齐全），合并同轮落地可互相引用。

**风险**：reading-flow（Chrome 137 独占）、interpolate-size（Firefox 未支持、Safari preview）、css-carousel（::scroll-marker 族 Chrome 135+/scroll-target-group 140+，Firefox/Safari 未支持）三条 browserSupport 必须逐引擎写实并给降级路径；attr()/@function 的 Safari 27.3 刚落地。@scope 的配方类名按 MDN「标准形」改写（复核已确认可接受）。

**重叠/合并/改写**：`css-carousel` 吸收 21b C10 与 21c #11 为一条（同一特性族，官方博客+MDN 语义+BCD 版本三源合一）；与 `layout/custom-scrollbar`、`motion/scroll-snap` 写 relation（吸附本体 vs 轮播标准件）；`m3-shape-morph` 与 `materials/halo-glow-border` 无关但与 `styles` 现有条目零冲突；corner-shape 落条时注意复核指出的分类笔误（站内是 `styles/neo-brutalism` 不是 materials）。

### 第 2 轮 · 滚动叙事与页面编排（12 条）

**入选**：`pinned-scene`、`sticky-stacking-cards`、`horizontal-scroll-section`、`media-scrub`、`scroll-reveal`、`step-narrative`、`scroll-progress-wayfinding`、`cover-to-header-morph`、`smooth-scroll-baseline`、`reverse-scroll-columns`、`scroll-stagger`、`long-page-rhythm`。

**入选理由**：①缺口——站内只有 `scroll-driven-animations` 机制单条（params=timeline/rangeStart/rangeEnd，本会话 schema 复读确认），编排层（钉住/堆叠/横向段/刮擦/换段节奏）全空，214 条 EXPECTED 无一个滚动编排 slug；②前沿证据——animation-timeline 已 Baseline Newly（Chrome 115/FF 159/Safari 26，BCD 实测），Chrome 官方 demo 站逐字源码 + Apple 四个产品页生产级一手（kf 真值/组件注册表/227,966B main.built.js），证据强度与可复刻性双高；③可行性——11/12 条零依赖 CSS（仅 media-scrub 需 JS currentTime，标「中」）；④教学价值——官方 demo 的配方代码一字不差可复刻，且每条自带「GSAP 做了什么、原生怎么做」的对照教学位。

**风险**：C2 落条以官方 CSS 代码为准（infobox 文字与代码相反，复核已裁定）；C13 的 Apple 计数改用复核实测（airpods 19+1 / iphone 9 / vision 0 用 CardGallery / macbook 1，三页合计 29）；C4 视频刮擦须 muted+playsinline+poster 序列降级；全线 prefers-reduced-motion 直出终态（站内 global.css 已有 0.01ms 全局规则兜底）。

**重叠/合并/改写**：`scroll-reveal`/`scroll-progress-wayfinding`/`scroll-stagger` 与机制条 `scroll-driven-animations`、`progress-motion`、`choreography`/`stagger-orchestration` 逐条写 relation（机制 vs 编排分层）；`cover-to-header-morph` 与 `position-sticky` 分工（吸住单点 vs 形态 morph）；`long-page-rhythm` 与 `editorial-magazine`/`vertical-rhythm` 相邻定位；`smooth-scroll-baseline` 与 `scroll-overflow`/`smooth-craft` 边界已由复核确认准确。

### 第 3 轮 · 着色器与生成式视觉：零依赖 WebGL 底座（12 条）

**入选**：`webgl-shader-base`、`fbm-noise-shader`、`domain-warping`、`liquid-metal-sdf`、`dither-halftone`、`ascii-render`、`dot-matrix-led`（合并条）、`background-beams`、`silk-ribbon`、`starfield-galaxy`、`flow-field-particles`、`truchet-tiling`。

**入选理由**：①缺口——全站最大主题空白：214 条对着色器/生成式零命中（调研确认 + 复核逐条核验站内 coveredBy 声明属实），16 候选全部是新大陆；②前沿证据——BoS 六章全文+仓库源码逐字、IQ 原文公式逐字、Khronos 规范全文（ior 1.3/100–400nm），加上 React Bits 52.8k★ 与 Magic UI 23.6k★ 双注册表源码级背书；③可行性——15/16 条零依赖可行性高（唯一「中」的虹彩薄膜已让位储备池），webgl-shader-base 作为底座条目先行，其余条目复用其 uniform 约定（u_time/u_resolution/u_mouse、DPR、context lost、RM 静帧）；④教学价值——fbm→域扭曲→SDF→抖动的公式链是图集里缺失的整条「程序化材质」教学法，Truchet 还是教材界空白位（BoS 无专章）。

**风险**：WebGL 条目性能红线必须落进 schema（单 drawArrays、settle 停帧、缩小 backbuffer——MDN best practices 已核）；canvas 上限硬数字（Chrome/Safari 16、Firefox 200、WebGPU 无限）写进底座条 browserSupport；全部配 RM 静帧与 fallback 静态图；Silk 参数清单以复核版为准（uSpeed/uFoldColor 不存在，uPointer/uLight/uWaves 才存在）。

**重叠/合并/改写**：`dot-matrix-led` 吸收 21d B4（SVG 零依赖路线 + WebGL2 路线双写，两路证据源一致）；`fbm-noise-shader` 与 `grain-gradient`/`aurora-gradient` 写 relation（CSS 近似版 vs 着色器版，站内 iridescent-glass schema:9-14 已示范这种双实例声明法）；`background-beams` 与 `parallax`（相邻）、`halo-glow-border`（静态环 vs 动态巡边）区分；`liquid-metal-sdf` 与 `holographic-chrome` 写 relation。

### 第 4 轮 · 指针·氛围·文字特效与 AI 等待/流式语义（12 条）

**入选**：`custom-cursor-follow`、`gooey-sdf`、`spotlight-card`、`tilt-glare-card`、`image-trail`、`marquee-infinite`、`confetti-burst`、`ambient-particles`、`char-blur-reveal`、`decode-scramble`、`fluent-wait-ux`、`ai-stream-lifecycle`。

**入选理由**：①缺口——gooey/粒子/彩带/乱码/遮罩揭示/textPath 全部零条目（调研检索 0-2 次 + 复核对表成立）；②前沿证据——本流证据形态独特：34+73 份注册表 JSON 逐份实抓，每个默认值都可溯源（damping 45/stiffness 400、threshold 80、zoom 1.3/lensSize 170……），GSAP SplitText 官方文档与 Codrops 教程一手；③可行性——除流体光标（中，让位储备池）外全部零依赖可行性高，且弹簧/距离场数学与站内 `spring-integrator` 同构（复核确认），落地成本低于其他流；④教学价值——指针类是「设备门禁 + RM 降级」的最佳教学群（(hover:hover)+(pointer:fine) 双门控在站内 Base.astro §6b 已有授权先例）；`fluent-wait-ux`+`ai-stream-lifecycle` 把站内 6 条 AI 条目从「渲染工艺层」补齐到「协议/语义层」，`fluent-wait-ux` 的官方阈值表（<1s/1–3s/>3s）直接补 `ai-thinking-indicator` 的 NN/g 推导。

**风险**：`gooey-sdf` 立项前必须与并行批 `motion/theme-goo-filter` 对表——本会话 schema 复读确认该条已覆盖 Bebber SVG 路线（params=stdDeviation/alphaSlope/alphaIntercept/composite/duration），本条只做 WebGL SDF 路线（sdPill+blend+MAX_DROPS=32）并在 relation 里双向声明；指针类全线双门控+触屏降级+RM；`char-blur-reveal` 的 GSAP 配方注明「取模式不引依赖」（SplitText 思想、自实现切分+aria）；`decode-scramble` 须带 squeeze/等宽防 layout shift。

**重叠/合并/改写**：`spotlight-card` 与 `specular-highlight`（材质受光 vs hover 聚光组件）、`halo-glow-border`（origin 已自述双 mask 工程综合）写 relation——注意站内 Base.astro §6-1 的聚光 demo 已是该组件的思想移植，条目落地时可引用站内自家实现作为 live demo 底座；`tilt-glare-card` 与 `magnetic-hover`（位移 vs 透视旋转）、`spring-integrator`（数学同构）；`marquee-infinite` 与 `kinetic-typography`（标题动效 vs 内容流装置）；`custom-cursor-follow` 与 `magnetic-hover`（替身层 vs 元素被吸）；`confetti-burst` 挂 `peak-end-rule` 理论 relation；`ai-stream-lifecycle` 与 `ai-streaming-response`（工艺层 vs 协议层，本会话 schema 复读确认后者 params 全为 caret/anim/repair 渲染参数）。

### 储备池（第 5 轮起，24 条，全部 verified，按优先序）

1. `fluent-motion-tokens`（motion）——与 `easing-pairs` 同构姊妹条，复核判「直接复制建条」，零风险，可随时提前入轮；
2. `m3-loading-indicator`（motion）——形状即进度，与 R1 `m3-shape-morph` 官方宿主关系，建议紧跟 R1 后补；
3. `lg-scroll-edge-effect`（materials）——改写 liquid-glass 或新条，iOS 26 签名行为；
4. `m3-emphasized-type`（type）——15+15 emphasized 数值出自官方 token 交互器，落条须标注「交互器展开」口径；
5. `tab-bar-minimize`（components）——animation-timeline 底座 Chromium-only 须写降级；
6. `m3-button-group`、7. `m3-fab-menu`、8. `m3-toolbars`、9. `m3-split-button`（components）——M3 Expressive 组件族四条，specs 全数值；toolbars 落条以 floating 表为准；
10. `swiftui-phase-keyframe`（motion）——phase vs keyframe 双心智，WAAPI 对位；不写 DigitalKeyframe；
11. `timeline-schedule-view`（motion）——schedule 三档（everyMinute/periodic/explicit）+cadence 降档；
12. `mesh-gradient`（materials）——aurora-gradient 补官方小节 + 本条顶点级；
13. `shader-effect-style`（materials）——SVG filter 降级路径天然；
14. `displacement-map`+`hover-distortion` 合并条（materials）——21a#4+21d A8 同证据源合并，双路线（SVG 滤镜 / WebGL 指针位移场）；
15. `iridescence-thin-film`（materials）——glTF 规范背书，可行性中；
16. `ballpit-physics`（motion）——可玩性最强但 42.8KB 移植量大；
17. `hyperspeed-tunnel`（motion）——「three.js ↔ 零依赖」对照教学位；
18. `fluid-cursor-splash`（motion）——常驻 rAF+GPU 门控门槛最高的一条；
19. `lens-magnifier`（motion）；20. `border-beam-family`（materials，ShineBorder 修正后）；21. `variable-axis-proximity`（type，按实际字体换算轴域）；22. `text-on-path`（type）；23. `shimmer-gradient-text`（type，去 __rim）；24. `scroll-theme-morph`（motion）——**先与并行 motion/theme-\* 九条对表**再立项（本会话 verify 运行确认九条仍在清单外，落地批次未定）。

### 落条目时的引用修正清单（复核发现，进条目前必须修正）

1. Silk uniform 清单：删 uSpeed/uFoldColor，实有 uPointer/uLight/uWaves（content/tailwind 两版一致）；
2. GridDistortion/DotGrid uniform 计数：删「23/34 个」，实测 GridDistortion 7 声明、DotGrid 24 声明（10 唯一名）；
3. react-bits「largest open-source library」自述：现版 README/首页无此句，删除该引语（实时星标 52,843★）;
4. Aceternity BackgroundBeams path 数：写 51 条（实测）或「40+」，不写「硬编码 40」；
5. sticky-stacking-cards：引官方 CSS 代码（sticky 在 .card），不引 infobox 句；
6. scroll-stagger：Apple 计数用复核实测（iphone 9 / airpods 19+1 / vision 0+CardGallery 9 / macbook 1）；
7. long-page-rhythm：iphone data-anim-scroll-group 为 9 组（含 Incentive Alt）；
8. @function：删「曾计划 136」（出处未落实），只写「Intent To Ship 后延长试验期」；
9. marquee 的 ScrollVelocity：IntersectionObserver 双门控与 numCopies 自适应份数现版源码无，按现版写（numCopies 默认 6）；
10. GlareHover 的 mix-blend-mode:screen 归 react-bits 版，Magic UI 版无；
11. ShineBorder 是 radial-gradient+backgroundSize 300% 循环，非 feTurbulence；
12. border-beam 的「rect() 是 2024 新增」日期未取证（页面标 since March 2022），落条只写语法不写年份；
13. text-on-path 的 TextPressure 出处拼写 codepen.io/JuanFuentes/full/rgXKGQ；
14. variable-axis-proximity：默认轴值 400→1000/opsz 9→40 超出 Inter 公布范围，demo 按实际字体换算；
15. m3-toolbars：不写「Elevation: No shadow」（未复现），vibrant 色映射只引 floating 表；
16. m3-shape-morph：不写「Full 旧定义 50%」历史；m3-emphasized-type 逐值标注「官方 token 交互器展开」；swiftui 不写 DigitalKeyframe；timeline-schedule 不列 .animation；fluent-motion 不写页面更新日期。

---

## 3. 信息架构建议（页头导航量化）

**只读依据**：`src/layouts/Base.astro`、`src/styles/global.css`（以下行号均出自本次只读读取）。

### 3.1 现状结构

- 页头 `.site-nav` 共 **11 枚链接**：十分类（Base.astro:116-121 `CATEGORIES.map`；十分类=verify-entries.mjs:66-150 EXPECTED 的 styles/materials/motion/color/type/layout/components/icons/dataviz/principles）+ 资源（Base.astro:127-129）。
- **门禁**：Base.astro:241-249 与 122-126 两处注释明载——hg-01（视觉评审）+ check-layout vd01 门禁把页头导航**锁在 11 枚**；「设计配方」作为第 12 枚试过并被回退，原因：**「第 12 枚链接在 1440 档撑破容器被渐隐 mask 裁成幽灵字」**。

### 3.2 1440 宽量化

确定性常量（global.css）：
- `--shell-max: 1280px`（global.css:231）→ 1440 视口时 `.site-header-inner` 被封顶在 1280，减 `padding: 0 24px`（global.css:668）→ **可用内容宽 1232px**（≥1328 视口恒定，1440 属此档；该 1232 数值同时写在 global.css:672-674 注释里）。
- flex `gap: 16px`（global.css:675）× 4 处间隔 = **64px**。
- 右侧钮组（flex:none）：搜索钮 `min-width/height: 36px`（global.css:877-879，kbd 徽标恒隐藏）+ 主题钮 `36×36`（global.css:825-826）+ 语言钮（step--1 文字+padding 8/12+2px 边框，global.css:784-797）≈ **44–52px（估算）**。
- 品牌区 nowrap（global.css:684）≈ **100–130px（估算，站点名字符数未实测）**。
- `.site-nav` 自身：`margin-left: 8px`（:714）+ `padding-right: 32px` 预留渐隐带（:720）= **40px**；mask 实心段收在 `calc(100% − 40px)`（:722-723），溢出时 `overflow-x: auto` 容器内滑动（:717）且滚动条隐藏（:718/725）。
- 链接规格已压到底：内距 8px×2（:732，VD-01 曾从 12px 压到 8px、11 枚合计省 ~88px，:698-704 注释）、字号 `--step--1` = clamp(12px, …, 13px)（:165，1440 时取 13px 上限）、nowrap（:734）、触控热区靠 ::after inset −6px（:738-742）——**内距/字号/徽标三处可压缩空间已全部耗尽**。

**余量结论（硬边界）**：导航行可用 ≈ 1232 − 64 − 36 − 36 − 44~52 − 100~130 ≈ **914–952px**，扣自身 40px 预留带后 ≈ **874–912px（区间含估算）**。两条在库注释给出硬证据夹逼：① kbd 徽标 ≈40px「任何桌面档都没有容纳徽标的富余」（global.css:918-924）→ **余量 < 40px**；② 第 12 枚链接（四字词约 13px×4+16px 内距 ≈ 68–76px，估算）在 1440 档被裁成幽灵字（Base.astro:122-126）→ **余量连一枚链接都放不下，实际 ≈ 0~<40px**。溢出后果不是换行也不是页面滚动，而是被 mask 渐隐裁成「可横滑但初始不可见的半字幽灵」。

### 3.3 新增第 11 个分类会怎样

新增分类 = 第 12 枚页头链接 → 1440 档立即复现 hg-01 幽灵字问题，且 vd01 门禁会拦（Base.astro:243-244）。解法只剩三条，均高代价：①「资源」移出页头交页脚置换一个位——但页脚已是资源/趋势/配方/路径/图谱五入口的承载位（Base.astro:238-250），再塞分类会破坏页脚信息架构；②链接再压缩——三处压缩空间已耗尽（见上）；③改两行头/抽屉——`.site-nav` 全档横滑+渐隐 mask 是 VD-01/SJ-01 两轮评审后的稳定处方（global.css:698-724），推翻它改动量远超收益。

### 3.4 建议（按序）

1. **不扩第 11 分类**。五路 75 条候选按现有十分类全部可归位（见缺口矩阵「建议分类」列：styles/materials/motion/color/type/layout/components 各有承接），无一需要新分类。
2. **子分组承载内聚主题**：components 已有成熟七值子分组机制（SUBGROUP_IDS，verify-entries.mjs:153，含 `ai` 第七值先例）。`ai-stream-lifecycle`/`fluent-wait-ux` 进 `subgroup:"ai"`；着色器底座 `webgl-shader-base` 进 `subgroup:"other"`；滚动叙事条目以 relation 网互链（站内已有机制条+编排条的分层先例：scroll-driven-animations → C1-C14）。
3. **横切主题用合集标签**：「着色器与生成式」「滚动叙事」「平台官方前沿」「指针特效」都是跨分类横切（如 liquid-metal-sdf 在 styles、fbm 在 materials、starfield 在 motion），适合做合集页而非分类。合集入口照既有先例放**页脚「分类导航」列 + 首页入口行**（配方/路径/图谱三入口即此模式，Base.astro:238-250），页头一枚不加——vd01 门禁原样满足。
4. 若未来真要第 11 分类：先做「资源降页脚」置换，并把 check-layout vd01 的 11 枚断言同步改到新结构，否则门禁直接红。

---

## 4. 十个签名巧思（跨五路精选，均经复核）

1. **Apple 刮擦真值**：`data-video-progress-kf = {start:'a0t - 100vh', end:'a0b - 168vh', progress:[0.0,1.0]}`——滚动区间锚定 sticky 容器，播放头全行程线性映射；终点还能引用 CSS 变量 `css(--r-localnav-height)`（21b C4/C11，生产页一手）。
2. **域扭曲的时间分配**：BoS clouds.frag 时间项只加 r 层（`r.x = fbm(st + 1.0*q + vec2(1.7,9.2) + 0.15*u_time)`），q 层静止——双层扭曲只让「扭曲的扭曲」动起来，画面活而不乱（21a #3，源码逐字）。
3. **零跳变接缝公式**：`translateX(calc(-100% - var(--gap)))`——把 gap 算进位移量，repeat 4 组接缝永不闪（21d B1，MagicUI 官方数值）。
4. **负延迟错相巡边**：`delay: -delay` 让多条 offset-path 光斑在同一动画上错相起步，零额外关键帧（21d B5）。
5. **「走-停」呼吸节奏**：AnimatedShinyText 的 keyframes 双段 `0%,90%,100% / 30%,60%`——8s 周期里亮带只走 6s，剩下 2s 静止，比匀速循环高级（21d C3）。
6. **每字符格搜索 95 字形**：GPU ASCII 不用字体图集，把 95 个可打印字符程序化画进 10×10 网格，每格按亮度搜索最匹配字形——「GPU 上一切都是数学」（21a #8，Beyond the Luminance Ramp 正文逐字）。
7. **滚动速度计**：`scaleX(scroll())` 阅读进度条只是起点；Dropbox Dash × McLaren F1 把滚动速度映射成速度计指针，滚动第一次成为「导航仪表」（21b C7，Webflow 2026 官方趋势逐字）。
8. **预留渐隐带处方**（本站自家签名）：`.site-nav` 的 mask 实心段收在 `calc(100% − 40px)`、右端 padding-right 永远留白 32px——渐隐只落在预留空白内，永不吞任何字形；这是 SJ-01 评审把「渐隐裁字」翻成处方的工程巧思（global.css:706-724）。
9. **光距公式**：M3 内角 = 外角 − padding（48−14=34），一行算式让嵌套圆角永远同心（21e #1，官方原文）。
10. **Copilot 摩斯电码等待**：微软为 AI 场景指定独占等待形态——morse code「模拟打字点但不拟人化 AI」，配套 `role="status"` 与 <1s/1–3s/>3s 阈值表，等待设计第一次有了官方语义学（21e #15）。

---

## 附录 A · unconfirmed 5 条（不入路线图正文的原因与复验路径）

| 候选 | 降级原因（复核员裁决） | 复验路径 |
|---|---|---|
| `text-box-trim` | Firefox 注意项「text-edge 关键字 cap/alphabetic 在 web-features by_compat_key 中 fi=None」无法证实：实测 web-features 3.48.0 data.json 顶层只有 browsers/features/groups/snapshots，无 by_compat_key 结构；且 BCD `text-box-edge` Firefox 154 条目无 partial_implementation、无 note，与该注意项相抵触。主体（BCD 133/154/18.2、官方博客 2025-01-14、State of CSS 痛点榜 #3）全部核实。 | 删该注意项、browserSupport 按 BCD 原样写三引擎版本，即可复验转正。 |
| `contrast-color` | 报告称可写 `contrast-color(var(--brand), white)` 双参 fallback——MDN 只文档化单参语法（Parameters 仅 color）；双参形仅存在于 css-color-6 规范文法（带 tbd-fg/tbd-bg 占位、Chrome 147 发布文未说明）。该写法进 demo 可能使整条声明在现役引擎失效。 | 按 MDN 单参语法重写配方（黑/白二选一语义），删除双参示例后复验。 |
| `scroll-state-queries` | 兼容表「scrolled 查询 Chrome 144」无出处：new-in-chrome-144.md.txt（已开，200）全文无 scrolled/scroll-state 字样；BCD 无该子特性键；报告自引的 BCD 与 new-in-chrome-133 均不支持此值。主体（stuck/snapped/scrollable 三态、Chrome 133、官方 opacity:.25 配方）全部核实。 | 删 scrolled 单元格，只保留三态+133 版本行，复验。 |
| `sibling-index` | 第二配方「环形布局 rotate: calc(sibling-index() × 360deg / sibling-count())」标注「tree-counting 官方示例族」——wrapped2025 全文、css-values-5 树计数节、MDN sibling-index 页三处均无该公式（数学成立但归属无法证实，会随配方进条目）。主体（BCD 138/154/26.2、Baseline 2026-08-18、State of CSS 最 fresh）全部核实。 | 公式保留但去掉「官方示例」归属、自注为 editorial 推导，复验。 |
| `has-selector` | ①coveredBy 例证「components/nav-menu 等用其做 demo」「各条目 fallback 散见」为假：全仓 grep ':has(' 命中 0 个条目文件，唯一命中 src/styles/global.css；②「年度改变最大 #2（仅次于 Grid）」在已抓取的 State of CSS 三页中均未找到。核心（BCD 105/121/15.4、Baseline widely 2026-06-19、双榜第一 80.4% 使用）全部核实，**立项依据（无专条）成立**。 | coveredBy 改写为「仅 global.css 散用、无专条」，删无出处生态行，复验。 |

## 附录 B · 本次会话执行记录

- 运行：`node scripts/verify-entries.mjs`（cwd=F:/ZCodeData/UIUX/uiux-atlas）→ `{"expected":214,"found":223,"problems":9}`，9 条 unexpected 全为并行 `motion/theme-*`。
- 只读文件：`scripts/verify-entries.mjs`（全文）、`src/layouts/Base.astro`（全文）、`src/styles/global.css`（页头段 645-945 + token 段）、schema.json×4（theme-goo-filter / scroll-driven-animations / easing-pairs / ai-streaming-response）。
- 未执行：浏览器实测页头像素（只读约束不构建）；外部网页抓取（五路证据与复核裁决转引自任务材料，未二次联网核验）。
- 仓库内文件零改动。
