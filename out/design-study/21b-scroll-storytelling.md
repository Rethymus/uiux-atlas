# 21b · 滚动叙事与页面编排(Scroll Storytelling & Page Choreography)调研报告

> 调研日期:2026-11-27 ~ 11-28。约束:只读 uiux-atlas(未改动仓库任何文件;所有抓取落在 `.scratch-design-study/21b-scroll/`,报告写入仓库外 `out/design-study/`)。
> 产出:14 个候选主题(§3),每个附概念 / 实现配方(代码+数值+出处)/ 真实用例 / 可参数化建议 / 与站内重叠;§4 库方案对照(只取模式与数值);§5 无障碍权威表述;§6 Apple 标杆页逐个核实记录;§7 十个签名巧思;§8 未证实清单。

---

## 0. 方法与一手来源清单

本报告所有数值与代码均出自本次会话直接抓取的一手页面(下表),无二手转述;抓取命令为 `curl -sL --compressed -A "Mozilla/5.0 … Chrome/131"`(脚本 `.scratch-design-study/21b-scroll/fetch.sh`),每份存独立目录;WCAG 两页直连返回 403,改经 Jina Reader 兜底取得全文(标注"via jina")。浏览器支持版本一律取 **mdn/browser-compat-data 主干**(2026-11-28 raw.githubusercontent.com 下载)并用本地脚本 `bcd-sum.cjs` 解析,非 MDN 页面目测。

| # | 来源 | URL | 凭证 |
|---|------|-----|------|
| S1 | Chrome 官方《Scroll-driven animations》指南(Bramus) | developer.chrome.com/docs/css-ui/scroll-driven-animations | HTTP 200,41,974B |
| S2 | 官方演示站 scroll-driven-animations.style 首页(15 个 demo 清单) | scroll-driven-animations.style | HTTP 200 |
| S3 | 官方 demo 源码 ×6:horizontal-section / stacking-cards(含 shared/styles.css)/ cover-to-fixed-header / carousel-with-markers / reverse-scroll / baseline-newly-available | scroll-driven-animations.style/demos/*/css/ | HTTP 200,逐字源码 |
| S4 | MDN::scroll-marker / ::scroll-marker-group / ::scroll-button / scroll-target-group / scrollend / timeline-scope / view-timeline / animation-range / animation-timeline / prefers-reduced-motion / scroll-behavior | developer.mozilla.org/en-US/docs/Web/CSS/… | HTTP 200(2026-04~11 更新版面) |
| S5 | BCD:animation-timeline 等 16 项 CSS + Element 事件 | raw.githubusercontent.com/mdn/browser-compat-data/main/… | HTTP 200 |
| S6 | GSAP ScrollTrigger 官方文档全文 | gsap.com/docs/v3/Plugins/ScrollTrigger/ | HTTP 200,39,377B |
| S7 | Lenis 官方站 + README + snap 子包 README | lenis.dev;raw.githubusercontent.com/darkroomengineering/lenis/main/README.md | HTTP 200 |
| S8 | Apple iphone / airpods-pro / macbook-pro / vision-pro 四页静态 HTML + airpods-pro main.built.js | apple.com/… | HTTP 200;main.built.js 227,966B |
| S9 | WCAG 2.2 Understanding 2.2.2 / 2.3.3 | w3.org/WAI/WCAG22/Understanding/… | 直连 403 → Jina 全文 |
| S10 | Webflow《Web Design Trends 2026》§7 Guided scrolling | webflow.com/blog/web-design-trends-2026 | HTTP 200 |
| S11 | Scrollama 仓库页(GitHub,重定向至 russellsamora/scrollama) | github.com/russellgoldenberg/scrollama | HTTP 200(仅 README 摘要层) |

未核实到 / 未打开的(诚实记录见 §8):chrome.dev/carousel(curl 000 连接失败)、MDN「Creating CSS carousels」指南(所有猜到的 URL 均 404)、Apple 四页的完整 JS 运行时行为、scrollama 的 API 细节页。

---

## 1. 站内「已有 / 缺失」对照

**清单权威依据**:`F:/ZCodeData/UIUX/uiux-atlas/scripts/verify-entries.mjs`(全文已读,line 19–150 的 EXPECTED 清单)+ 各条目 schema.json(本次会话读取 31 个 schema 汇总)。
**执行凭证**:本次会话运行 `node scripts/verify-entries.mjs` → `{"expected":214,"found":223,"problems":9}`,9 个问题**全部**是并行工作流新增的 `motion/theme-*` 九条(theme-css-blobbing / theme-flip-stagger / theme-goo-filter / theme-metaball-bridge / theme-reveal-wipes / theme-toggle-morph / theme-turbulence-edge / theme-water-fill / theme-wave-flood,均报 "unexpected entry: not in expected list");与滚动相关的条目**零问题、零缺失**。

### 1.1 已有(单点已覆盖)

| 站内条目 | 已覆盖 | 尚未覆盖(本报告补位) |
|---|---|---|
| motion/scroll-driven-animations(schema 实读) | scroll()/view() 两类时间轴、animation-range、entry 25% / cover 50% 官方值、Chrome/Edge 115+/FF 159+/Safari 26(BCD)、双降级 a11y | 只教「机制」;编排级模式(钉住/堆叠/横向段)未成条目 |
| motion/scroll-snap | snap area/snapport、mandatory/proximity、scrollsnapchange 事件 | ::scroll-marker / ::scroll-button / scroll-target-group 等新原语未覆盖 |
| motion/parallax | 速率差 p、视差典型用例、前庭安全 | — |
| motion/scroll-overflow | overscroll-behavior、滚动链、锁背景 | — |
| layout/position-sticky | sticky 一行声明、祖先 overflow 劫持陷阱、父容器边界(BCD:Chrome 56/FF 32/Safari 13) | sticky 作为「编排零件」的组装模式(堆叠卡片、钉住段) |
| motion/progress-motion | NN/g 时长阈值、确定/不确定进度 | 滚动位置作为进度源(scroll() 驱动、::scroll-marker) |
| motion/choreography、stagger-orchestration | 时长型交错(M3 250/200ms、Motion staggerChildren) | 滚动触发型交错(进视口才点名) |
| motion/kinetic-typography | SplitText 模式 + 手写兜底(40ms stagger、0.6s rise) | 揭示与滚动位置的绑定 |
| layout/custom-scrollbar | scrollbar-width/none 的键盘可及性警告 | — |
| motion/smooth-craft、linear-easing、handoff-curves | 性能工艺、曲线 | 平滑滚动(scroll-behavior/scrollend/库)条目化 |
| principles/keyboard-navigation、wcag-checklist | 焦点管理、WCAG 清单 | 滚动叙事场景的具体可达性义务(本报告 §5) |
| styles/editorial-magazine、bento-grid、type/vertical-rhythm | 长文底座 | 长页章节节奏的「编排层」表达 |

### 1.2 缺失(整体层)

1. **钉住场景**(pinned scene)——GSAP `pin` 模式与原生 sticky+view() 的对应配方;
2. **粘性堆叠卡片**——官方 demo 已有逐字实现,站内无条目;
3. **横向滚动段**(纵向滚→横向平移)——站内只有 scroll-snap(横向停靠),没有「滚动转译」;
4. **图片/视频序列刮擦**(scrub)——站内零覆盖,Apple 生产页有独家一手证据;
5. **滚动揭示**(scroll reveal)作为编排条目(站内只在 SDA 条目的 use 场景里提到一句);
6. **分步叙事**(step-by-step,Scrollama 一族);
7. **滚动进度指示 / wayfinding**(§4.1 轮播步进、::scroll-marker 组);
8. **吸顶头收缩 morph**(cover→fixed header);
9. **平滑滚动与滚动事件新基线**(scroll-behavior / scrollend / Lenis 对照);
10. **原生 CSS 轮播**(::scroll-marker/::scroll-button/scroll-target-group,Chrome 135/140+);
11. **滚动驱动主题换肤**(Apple data-theme-changer-kf);
12. **反向滚动列**、**滚动触发交错**、**长页节奏**三个编排小件。

---

## 2. 候选总览(14 个,重叠标注)

| # | 候选(建议 slug) | 建议分类 | 与站内重叠 | 一手核心来源 |
|---|---|---|---|---|
| C1 | pinned-scene 钉住场景 | motion | 部分:layout/position-sticky | S1/S3/S6 |
| C2 | sticky-stacking-cards 粘性堆叠卡片 | motion | 部分:position-sticky | S3(官方逐字) |
| C3 | horizontal-scroll-section 横向滚动段 | motion | 相邻:scroll-snap | S3(官方逐字) |
| C4 | media-scrub 图片/视频序列刮擦 | motion | 无 | S8(Apple 生产页独家) |
| C5 | scroll-reveal 滚动揭示 | motion | 部分:scroll-driven-animations | S1/S3 |
| C6 | step-narrative 分步叙事 | motion | 无 | S11/S3 |
| C7 | scroll-progress-wayfinding 滚动进度指示 | motion | 部分:scroll-driven-animations、progress-motion | S1/S3/S4/S10 |
| C8 | cover-to-header-morph 吸顶头收缩 | motion | 部分:position-sticky | S3(官方逐字) |
| C9 | smooth-scroll-baseline 平滑滚动与 scrollend | motion | 相邻:scroll-overflow、smooth-craft | S4/S5/S7 |
| C10 | css-carousel 原生 CSS 轮播 | components | 部分:scroll-snap | S4/S5 |
| C11 | scroll-theme-morph 滚动换肤 | motion | 相邻:color/theme-transition;并行批次 motion/theme-* 正在落地(verify 输出) | S8 |
| C12 | reverse-scroll-columns 反向滚动列 | motion | 无 | S3(官方逐字) |
| C13 | scroll-stagger 滚动触发交错 | motion | 部分:choreography、stagger-orchestration | S8(Apple StaggeredFadeIn ×28)/S6 |
| C14 | long-page-rhythm 长页节奏 | layout | 相邻:editorial-magazine、vertical-rhythm | S8/S10/S3 |

---

## 3. 逐主题详述

### C1 · pinned-scene 钉住场景

**概念**:让一段内容在滚动期间「钉」在视口不动,而滚轮继续推进——钉住的本质是把滚动位移转译为该段内部的时间/动画进度,是滚动叙事的最小引擎(所有其他模式都建立在它或它的变体上)。

**实现配方(原生)**:
```css
/* 官方 horizontal-section 源码(S3,逐字),pin 的骨架三件套 */
#sectionPin { height: 500vh; overflow: visible;      /* 拉出滚动空间 */
  view-timeline-name: --section-pin-tl; view-timeline-axis: block; }
.pin-wrap-sticky { position: sticky; top: 0; height: 100vh; width: 100vw; overflow-x: hidden; }
.pin-wrap { animation: linear move forwards; animation-timeline: --section-pin-tl;
  animation-range: contain 0% contain 100%; }
```
要点(官方解释原文,S3):① 滚动空间 = 外层拉高(500vh);② sticky 层只负责钉住;③ 动画挂在**内层**(改内层不影响滚动总高);④ `contain 0% contain 100%` 让进度恰好从「段顶对齐视口顶」到「段底离开视口」。
**库对照(GSAP ScrollTrigger,S6 逐字)**:`pin: true`(pin 触发元素)、`start: "top top"`、`end: "+=500"`(滚动 500px)、`anticipatePin: 1`(官方解释:浏览器滚动重绘在另一线程,快速滚动时会闪现未钉内容,提前 1 帧补钉;默认 0)、`pinSpacing`(默认 true,自动加 padding 推后续内容;**容器是 display:flex 时官方默认 false**)、`pinType: "fixed"|"transform"`(默认仅 body 滚动时用 fixed;官方警告 `will-change: transform` 会让 fixed 失效)。GSAP 没有 anticipatePin 等价物要自己写;原生 sticky 天然无闪烁(浏览器同步布局)。
**真实用例**:Apple 产品页 hero(sda-style 官方 demo「Cover Card to Fixed Header」同为钉住家族);数据故事里「图表钉住、旁白滚动」结构。
**可参数化**:pin 段高度 `--pin-len`(500vh 档)、内部动画段 `animation-range`(contain 0%→100%)、内层内容宽度(250vmax 档)。
**重叠**:position-sticky 只讲「吸住」单点;本条讲「吸住 + 位移转译」的编排,标注部分重叠。

### C2 · sticky-stacking-cards 粘性堆叠卡片

**概念**:一列卡片依次滚上来并粘在顶部,后卡盖住前卡,已粘卡片同步缩小产生纵深。官方描述(S3):*"As the cards stack, the already stuck cards scale down, creating a nice depth effect."*

**实现配方(S3 官方 stacking-cards 逐字)**:
```css
:root { --card-height: 40vw; --card-margin: 4vw; --card-top-offset: 1em; }
#cards { padding-bottom: calc(var(--numcards) * var(--card-top-offset));  /* 给「滑入位」留空间 */
  margin-bottom: var(--card-margin);          /* margin 不计入 padding,否则影响 view-timeline */
  display: grid; grid-template-rows: repeat(var(--numcards), var(--card-height)); }
.card { position: sticky; top: 0; padding-top: calc(var(--index) * var(--card-top-offset)); }
@keyframes scale { to { transform: scale(calc(1.1 - calc(0.1 * var(--reverse-index)))); } }
#cards { view-timeline-name: --cards-element-scrolls-in-body; }
.card__content {
  --start-range: calc(var(--index0) / var(--numcards) * 100%);
  --end-range: calc(var(--index) / var(--numcards) * 100%);
  animation: linear scale forwards; animation-timeline: --cards-element-scrolls-in-body;
  animation-range: exit-crossing var(--start-range) exit-crossing var(--end-range);
  transform-origin: 50% 0%; will-change: transform; }
```
官方解释四个关键(S3 infobox 原文):sticky 加在 **.card** 而动画加在 **.card__content**——改 content 才不会动 #cards 的高度(滚动总高);4 卡 → 每卡占 `exit-crossing` 段的 25%,用 `--index/--numcards` 算;`--reverse-index` 让先粘的卡缩得更小(0.1/卡);`transform-origin: 50% 0%` 从顶部缩。
**真实用例**:功能介绍卡组(Apple 式特性序列)、食谱步骤、求职作品集。
**可参数化**:卡片数 `--numcards`、单卡缩进步长 `--card-top-offset`、缩小幅度 0.1/卡、range 粒度(exit-crossing)。
**重叠**:position-sticky(零件);本条是组装模式。

### C3 · horizontal-scroll-section 横向滚动段

**概念**:纵向滚动平移一条横向长卷。配方即 C1 的 pin 骨架 + 一条水平位移动画(官方 S3 逐字):
```css
@keyframes move { to { transform: translateX(calc(-100% + 100vw)); } }  /* 右缘对齐视口 */
.pin-wrap { width: 250vmax; }
```
官方解释:终点不是 `translateX(-100%)`(会整条出画),要加回 `100vw`。
**库对照(S6 逐字)**:GSAP 用 `containerAnimation` 在横向容器里触发内部动画——官方约束原文:容器动画**必须线性 ease(`ease: "none"`)**;containerAnimation 触发器**不支持 pin 与 snap**;不要横向移动触发元素本身。原生的对应物是「横向容器 scroll-timeline + 内部元素 view() 时间轴」,没有这两条限制(原生时间轴天然线性)。
**真实用例**:作品长卷、时间线画廊(sda-style 官方 demo「Horizontal Scroll Section」原作 Cameron Knight CodePen,被官方收编)。
**可参数化**:卷宽(250vmax 档)、pin 段高度、每屏内容节奏。
**重叠**:scroll-snap 是「横向停靠」,本条是「滚动转译」——相邻不重叠;建议互相 relation。

### C4 · media-scrub 图片/视频序列刮擦

**概念**:滚动位置直接映射媒体播放头(video.currentTime / 序列帧索引),媒体像被手指刮着走——滚回去画面倒放。这是滚动叙事里「眼前一亮」浓度最高的模式。

**Apple 一手证据(S8,本次实抓)**:
- `apple.com/airpods-pro/` 静态 HTML 存在 `data-video-progress-kf` 真值(逐字):
  `{"start": "a0t - 100vh", "end": "a0b - 168vh", "progress": [0.0, 1.0], "anchors": [".sticky-container"], "breakpointMask": ["xlarge", "large"]}`(另有 kf-2: `a0t-78vh → a0b-168vh, breakpointMask:["medium"]`)——**滚动进度映射视频播放头的官方配置语法**:起止锚点(anchorTop/Bottom ± vh 偏移)、progress 归一区间、断点掩码,锚定 `.sticky-container`(钉住容器)。
- 同页 `<video muted playsinline>` 15 个、`sticky` 7 处;vision-pro 页 26 个视频 + sticky 10 处;四页 `<canvas>` 均为 **0**——当前 Apple 用钉住段 + muted 内联视频做刮擦,不再用 canvas 帧序列。
- `main.built.js`(227,966B)逐字证据:组件注册表 `VideoScrub: N.default, Welcome: V.default, WillChange: B.default, ParallaxImage: K.default …`;VideoScrub 模块内部 `this.sequenceGroup.name = \`VideoScrub - ${this.videoEl.id}\``,并监听 `_onDurationChange`。
- **无库配方**(把 Apple 语法翻成标准件):钉住容器(sticky)+ `scroll()` 时间轴驱动一个 CSS 变量;JS 侧 `scrollend`/rAF 读 `getComputedStyle` 变量写 `video.currentTime = video.duration * p`;或 Web Animations API:`el.animate(keyframes, { timeline: new ScrollTimeline({source: document.documentElement}) })`(S1 的 JS 版逐字用法)。视频刮擦浏览器尚未有纯 CSS 途径(动画只能驱动 CSS 属性),这是 C4 保留 JS 的唯一理由。
**真实用例**:产品 360° 展示(AirPods Pro 的 Product Viewer 段,data-component-list="ProductViewerMediaDefault" ×5)、发动机剖面讲解、人体解剖长卷。
**可参数化**:锚点起止(`a0t-100vh → a0b-168vh` 档)、progress 区间、断点掩码、muted+playsinline(自动播放策略合规)、预加载策略。
**重叠**:无(站内零覆盖)。

### C5 · scroll-reveal 滚动揭示

**概念**:元素进入视口时被「刮」出来;与时长型入场的区别是进度绑定滚动位置——停住就定格,滚回去倒放。
**实现配方(S1 官方逐字)**:
```css
@keyframes reveal { from { opacity: 0; clip-path: inset(0% 60% 0% 50%); }
                    to   { opacity: 1; clip-path: inset(0% 0% 0% 0%); } }
.revealing-image { animation: auto linear reveal both; animation-timeline: view();
  animation-range: entry 25% cover 50%; }   /* 官方默认档:进入 1/4 起,过视口中线完成 */
```
双向版(S1 官方 contact-list 逐字)——一组 keyframes 自带 range 信息,免 animation-range:
```css
@keyframes animate-in-and-out {
  entry 0% { opacity: 0; transform: translateY(100%); }
  entry 100% { opacity: 1; transform: translateY(0); }
  exit 0% { opacity: 1; transform: translateY(0); }
  exit 100% { opacity: 0; transform: translateY(-100%); } }
#list-view li { animation: linear animate-in-and-out; animation-timeline: view(); }
```
官方要点(S1):range 是从**未变换**的盒子推导的(scale/translate 不影响 range——可以放心在滚动里缩放元素);`animation-range: entry` 是 `entry 0% entry 100%` 的简写;命名版用 `view-timeline-name` + `animation-timeline: --name`;跨祖先查找用 `timeline-scope`(Chrome 116+,BCD S5;`timeline-scope: all` Chrome 146 仍 flag)。
**真实用例**:长文配图揭示、章节卡片入场(官方 image-reveal demo)。
**可参数化**:`animation-range` 两端档位(entry 25% / cover 50% 官方档)、clip-path 方向、双向 or 单向。
**重叠**:scroll-driven-animations 条目已含机制与默认档;本条把「揭示」作为编排模式独立成条,关系引用原条目。

### C6 · step-narrative 分步叙事

**概念**:钉住的图形区随滚动在离散「步骤」间切换(图表高亮切换、地图跳点、文案步进)——scrollytelling 新闻业的经典骨架,数据新闻事实标准库是 **Scrollama**(S11;仓库 russellgoldenberg→russellsamora 已重定向,2026-11 实测)。
**实现配方**:离散步 = 连续进度 + 分段取整。原生:
```css
/* 官方 baseline-newly-available demo(S3)的分步卡片档位 */
.timeline-item .timeline-card, .timeline-item .timeline-node {
  animation-timeline: view(); animation-range: contain 30% contain 50%; }
```
`contain 30% contain 50%`(官方值)让卡片在「完全进入视口」段的 30%~50% 完成 dot 着色 + 卡片滑入,步与步之间留出静置区;时间比例节奏:`margin-top: calc(var(--years) * var(--year-gap))`(官方逐字:2014→2016 间隔 2 年就是 2019→2020 的 2 倍间距,同日发布的 Chrome 115/Edge 115 间距为 0)。
JS 兜底(Scrollama 模式):`IntersectionObserver` rootMargin 负值当步进触发器,`data-step` 进/出回调。
**库对照**:Scrollama 提供 step enter/exit/progress 三回调(off() 清理、resize 重算);GSAP 等价物是 `toggleActions: "play none none none"`(S6 官方默认)或 `toggleClass`。
**真实用例**:数据新闻(sda-style 官方 Baseline 时间线 demo 即此形态)、SaaS 产品故事、教程引导。
**可参数化**:步进档位(contain 30%~50% 官方档)、章节间距节奏(years × gap)、步进粒度。
**重叠**:无。

### C7 · scroll-progress-wayfinding 滚动进度指示

**概念**:把滚动位置渲染为可见进度,充当长页的「你在哪」路标。Webflow 2026 官方趋势(S10 逐字):*"This isn't about scrollytelling or narrative experiences… This year is about scroll as a navigation tool"*,案例 Dropbox Dash McLaren F1 页用**滚动速度计**、Emons 用**数字步进**(no'd steps that advance as you scroll)。
**实现配方**:
1. 全局阅读进度(S1 官方逐字):`#progress { position: fixed; … animation: grow-progress auto linear; animation-timeline: scroll(); }` + `@keyframes grow-progress { from { transform: scaleX(0); } to { transform: scaleX(1); } }`;官方强调动 `transform: scaleX` 不动 width(留在合成器)、`transform-origin: 0 50%`。
2. 轮播步进(S1 官方逐字):`scroll-timeline: --gallery__scrollcontainer inline` 命名轴 + `transform: scaleX(calc(1 / var(--num-images)))` 起点;官方警告:绝对定位的进度条对 `scroll(nearest)` 查找会**跳过滚动容器**(containing block 链查找),必须命名时间轴。
3. 步进圆点(S3 carousel-with-markers 官方逐字):`timeline-scope: --carousel` 提升作用域 + 每 marker `animation-range: calc((var(--i) - 1) * 20%) calc(var(--i) * 20% + 1px)`(1px 防重叠)。
4. 站内 progress-motion 的 NN/g 阈值(≥10s 任务给 percent-done)在「滚动叙事」里的对应物:长页 = 任务,进度条 = 目标梯度载体(principles/goal-gradient schema 同句)。
**可参数化**:方向轴(block/inline)、命名时间轴、scaleX 起点 1/N。
**重叠**:scroll-driven-animations 的 use 场景已提进度条一句;progress-motion 是时长型进度。本条是「滚动位置即进度」编排 + 2026 wayfinding 趋势,部分重叠需 relation。

### C8 · cover-to-header-morph 吸顶头收缩

**概念**:全屏封面随滚动收缩成固定页头(高度/字号/背景同步 morph)。
**实现配方(S3 官方 cover-to-fixed-header 逐字)**:
```css
@keyframes sticky-parallax-header-move-and-size {
  from { background-position: 50% 0; height: 100vh; font-size: calc(4vw + 1em); }
  to   { background-position: 50% 100%; background-color: #0b1584; height: 10vh; font-size: 2em; } }
#sticky-parallax-header { position: fixed; top: 0;
  animation: sticky-parallax-header-move-and-size linear forwards;
  animation-timeline: scroll(); animation-range: 0vh 90vh; }   /* 90vh 滚动距离内完成 */
body { padding-top: 100vh; }
```
官方解释原文:这里**不能用 sticky**——改 height 会缩短文档总高、吞掉滚动行程,所以用 fixed + body padding 补偿。`animation-range: 0vh 90vh` 是 scroll() 时间轴上按视口高度写进度窗的官方示范。
**真实用例**:文章页封面、产品 hero→工具条。
**可参数化**:收缩终高(10vh)、进度窗(90vh)、字号曲线(4vw+1em→2em)。
**重叠**:position-sticky 讲吸顶,本条讲「吸顶过程中的形态 morph」并明确 sticky/fixed 分界,部分重叠互补。

### C9 · smooth-scroll-baseline 平滑滚动与 scrollend

**概念**:滚动行为本身的「叙事感」基线:原生平滑滚动、滚动结束事件、以及库的平滑插值对照。
**配方与数值**:
- `scroll-behavior: smooth`(S4/S5 BCD:Chrome 61 / Firefox 36 / Safari 15.4)——锚点跳转不再瞬移。
- `scrollend` 事件(S4/S5 BCD:**Chrome 114 / Firefox 109 / Safari 26.2**)——替代「scroll 事件 + debounce」猜结束;MDN 页明示用途(滚动停了才触发懒加载/统计)。
- `scrollsnapchange` / `scrollsnapchanging`(S5 BCD:Chrome 129;Firefox/Safari 无)——snap 落点事件。
- **Lenis 对照(S7 README 实抓,只取数值)**:`lerp: 0.1`(默认)、`duration: 1.2s`(默认,lerp 优先)、`easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))`(默认,「easings.net 自定义」);**`respectReducedMotion: true` 默认开启**——reduce 时 lerp 强制 1(1:1 跟手)、scrollTo 瞬时、偏好热更新;**"Runs on native scroll"**(README 原文:包装原生滚动,position: sticky、锚点、无障碍继续可用)——这是它区别于旧的 scroll-jacking 库的卖点;`data-lenis-prevent` 属性族豁免内部滚动区;snap 插件(`snap.add(500)` / `addElement(el, {align: 'start|center|end'})`,README 称「partial support for CSS scroll snap」)。Showcase(官方页 S7):Netflix Careers、GTA VI(Rockstar)、Google Cloud x Team USA、Lando Norris。
- **GSAP 对照(S6)**:官方立场原文 *"No scroll-jacking, so it can be combined with native technologies like CSS scroll snapping"*;ScrollSmoother 是 members-only 付费件。
**可参数化**:smooth 与 reduced-motion 互斥包裹、scrollend 降级(scroll+timeout 250ms 兜底,MDN 提及之惯例;debounce 数值 MDN 未给,标注为社区惯例)。
**重叠**:scroll-overflow(滚动链)、smooth-craft(性能)相邻;smooth-craft 讲逐帧工艺,本条讲滚动输入层,标注相邻。

### C10 · css-carousel 原生 CSS 轮播(::scroll-marker 一族)

**概念**:2024–2026 落地的轮播原语组——marker(页点)、button(方向钮)、target-group(自定义标记容器)把「轮播 = 滚动容器」做成标准件。
**语义与代码(S4 实读)**:
```css
ul { overflow-x: auto; overscroll-behavior-x: contain; scroll-snap-type: x mandatory;
     scroll-marker-group: after; }            /* 组容器生成位置 */
li::scroll-marker { content: ""; border: 1px solid red; height: 1em; width: 1em; }
::scroll-marker-group { display: flex; gap: 0.4em; place-content: center; }
::scroll-marker:target-current { background: red; }   /* 当前项高亮 */
li::scroll-button(right) { content: "►"; }            /* 方向钮(伪按钮) */
```
MDN 关键语义(逐字):marker "behaves like an anchor whose scroll target is the marker's originating element";**scroll-marker-group 容器自动带 tablist/tab 语义**——"You can Tab to it with the keyboard, then move between the different 'pages' using the left and right (or up and down) cursor keys, which also changes the state of the associated scroll markers and scroll buttons"。`scroll-target-group: auto` 是自定义标记版:容器内带 fragment 的 `<a>` 自动成 marker + `:target-current` 可样式化,但**无特殊导航行为**(语义自己配)。
**支持面(S5 BCD 实测)**:`::scroll-marker` / `::scroll-marker-group` / `::scroll-button` / `:target-current` / `scroll-marker-group` 均 **Chrome/Edge 135+**;`scroll-target-group` **Chrome 140+**;Firefox、Safari 全部 NO。@supports 包裹 + 回退到普通滚动轨道(功能不丢)。
**真实用例**:MDN 示例(1em 方点 + counter(markers) 编号 + First/Last 首尾文案 + :hover/:target-current 配色,逐字实读);官方站另有「Carousel with markers」demo(S2/S3)。
**可参数化**:marker 形态(点/编号)、组位置(before/after)、`scroll-target-group`(自定义语义)vs `scroll-marker-group`(免标记)。
**重叠**:scroll-snap(吸附本体);本条是「标记与按钮」层,部分重叠需 relation。

### C11 · scroll-theme-morph 滚动换肤

**概念**:滚动进度驱动整页主题/背景色切换(章节气氛渐变)。
**Apple 一手证据(S8 airpods-pro 逐字)**:`data-theme-changer-kf='{"start": "a0t - 75vh", "end": "a1t - css(--r-localnav-height)", "anchors": [".section-welcome", ".section-highlights"]}'`——**滚动区间锚定两个章节元素**,终点偏移可直接引用 CSS 变量(`css(--r-localnav-height)`);同页 hero 段 `data-theme-changer="dark"`。
**无库配方**:两章节元素上建命名 view-timeline,`timeline-scope` 提升,`@property --page-hue` 注册颜色变量,`animation-timeline` 驱动变量在章节 A/B 间插值;reduced-motion 直切终值(颜色过渡不是前庭触发源,但站内 color/theme-transition 条目的立场是保留颜色过渡、取消位移)。
**支持面**:复用 animation-timeline 基线(S5:Chrome/Edge 115+/FF 159+/Safari 26)。
**真实用例**:章节换气氛(Apple 生产用法)、明暗章节交替。
**可参数化**:锚点对(start/end 章节)、终点偏移表达式、被驱动变量。
**重叠**:color/theme-transition(时长型主题过渡)相邻;**注意:并行工作流正在落地 motion/theme-* 九条**(本次 verify 输出),C11 落地前必须与 theme-toggle-morph / theme-reveal-wipes 等对表,避免撞车——已在候选表标注。

### C12 · reverse-scroll-columns 反向滚动列

**概念**:中列正常滚、两侧列反着滚——signature 式拼贴构图。
**实现配方(S3 官方 reverse-scroll 逐字)**:
```css
.columns { overflow-y: hidden; }               /* 位移出画的部分要藏 */
@keyframes adjust-position {
  from { transform: translateY(calc(-100% + 100vh)); }  /* 整列上移但不出画 */
  to   { transform: translateY(calc(100% - 100vh)); } }
.column-reverse { flex-direction: column-reverse;      /* 反转列内顺序 */
  animation: adjust-position linear forwards; animation-timeline: scroll(root block); }
```
官方解释:上移 `-100%` 后加回 `100vh` 把底缘拉回视口底;`scroll(root block)` 显式指根滚动器(列内位移不改变文档流)。
**真实用例**:作品集拼贴页、杂志目录页。
**可参数化**:反向列数、位移区间公式、flex-direction: column-reverse。
**重叠**:无。

### C13 · scroll-stagger 滚动触发交错

**概念**:交错入场由滚动触发(进视口才点名),与时长型 choreography 互补。
**Apple 一手证据(S8)**:三页静态 HTML 合计 `data-component-list="StaggeredFadeIn"` **28 处**(iphone 12 / airpods-pro 7 / vision-pro 9),是 Apple 滚动组件词表中出现次数第一的组件;iphone 全页每个 section 都带 `data-anim-scroll-group`(Hero/Select/Essentials…)+ StaggeredFadeIn。
**配方**:view() 时间轴 + 每项 delay 递增。注意交错要落在 range 内:`animation-range: entry 10% entry 90%` 预留缓冲,`animation-delay` 在滚动时间轴上等价于 range 后移——更规范的做法是每项不同的 `animation-range`(entry N%→M%),由 `--i` 变量计算。
**库对照(S6 逐字)**:GSAP `ScrollTrigger.batch()` 批量触发;`toggleActions` 四段关键字(默认 "play none none none");`once: true`(进完即杀,GC 友好);`fastScrollEnd` 默认速度阈值 2500px/s(快滚直接补完动画,避免交叠)。
**可参数化**:交错步长(range 百分比)、方向、快滚补完策略。
**重叠**:choreography / stagger-orchestration(时长型、M3 250/200ms 档)——本条为滚动触发型,relation 关联。

### C14 · long-page-rhythm 长页节奏

**概念**:叙事长页的章节编排学:章节高度与滚动行程的比例、节奏的疏密(紧段=信息密集、松段=留白喘息)、章节色带交替。
**证据与配方**:
- 时间比例节奏(S3 官方 baseline demo 逐字):`margin-top: calc(var(--years) * var(--year-gap))`——**滚动行程按叙事时间分配**,不是等高切片;官方演示里 2 年间隔 = 2× year-gap、0 年间隔(同日发布)= 0。
- Apple 章节词典(S8):iphone 每节 `data-anim-scroll-group` 命名(Hero→Priority Router→Select→Incentive→Upgrade→Essentials→Augment→Index),vision-pro 章节链 Foundation→Design→Experiences→visionOS→Technology→Values——章节即叙事节拍;色带由 `data-theme-changer`/`background-alt` 类交替(airpods-pro 每节显式 background-alt)。
- 站内既有视角的接口:editorial-magazine 的「编辑自信」留白、vertical-rhythm 的单元倍数、goal-gradient 的收尾冲刺——本条把它们映射到滚动行程维度(高度比例、章节序、收尾设计)。
- Webflow 2026(S10)的反向提醒:TL;DR 型页面(完整图景前置)与「把长页做短」是同一趋势的另一面——节奏设计包括「不值得滚就别滚」。
**可参数化**:章节高度比(hero 100vh / 内容段 auto / 终章 100vh)、色带交替周期、scroll-padding 预留(localnav 高,Apple 用 `css(--r-localnav-height)`)。
**重叠**:editorial-magazine / vertical-rhythm 相邻;本条是「滚动行程维度」的编排层。

---

## 4. 库方案对照(只取模式与数值,不引依赖)

### 4.1 GSAP ScrollTrigger(S6 全文实读)

| 能力 | 官方数值/语法(逐字) | 原生对应 |
|---|---|---|
| 触发窗 | `start`/`end` 字符串语法:"top top"、"bottom center"、"+=500"、"top bottom-=100px";默认 start "top bottom"(pin 时 "top top")、end "bottom top";3.12+ `clamp()` 包裹防越界 | animation-range(命名 range + 百分比/em 长度) |
| 进度绑绑 | `scrub: true` 直绑;`scrub: 0.5` = 播放头 0.5s 追上滚动条(平滑) | 原生无追平滑(时间轴硬绑);降级方案见 C9 |
| 钉住 | `pin: true`、`anticipatePin: 1`、`pinSpacing`(flex 容器默认 false)、`pinType: fixed/transform`、`pinReparent`(祖先 transform 破坏 fixed 时的救急)、嵌套 pin 不支持(pinnedContainer) | sticky + 外层拉高(C1);sticky 天然无 anticip 需要 |
| 吸附 | `snap: 0.1`(1/段数)、`snap: "labels"/"labelsDirectional"`(3.8+ 方向性默认)、对象版 `{snapTo, duration:{min:0.2,max:3}, delay:0.2, ease:"power1.inOut", directional, inertia:false}`;滚动交互即取消 snap | CSS scroll-snap(mandatory/proximity)+ scrollsnapchange 事件(Chrome 129+) |
| 触发回调 | onEnter/onLeave/onEnterBack/onLeaveBack/onToggle/onUpdate;`toggleActions` 默认 "play none none none";`once: true`;`fastScrollEnd` 默认 2500px/s;`preventOverlaps` | scrollend(C9)+ IntersectionObserver;fastScrollEnd 无等价物 |
| 横向容器 | `containerAnimation`:容器动画必须 `ease:"none"`,不支持 pin/snap | 原生时间轴天然线性,无此限制(C3) |
| 调试 | `markers: {startColor:"green", endColor:"red", fontSize, indent}` | 无(DevTools 动画面板可看 timeline) |
| 性能 | 官方:scroll 事件去抖、更新与 rAF 同步、resize 重算节流;`matchMedia()` 响应式配置 | 声明式动画主线程外运行(S1) |
| 平滑滚动 | ScrollSmoother(**members-only 付费**)+ `scrollerProxy()` 接第三方 | Lenis/原生 |

### 4.2 Lenis(S7 实抓)

| 项 | 官方值(README 逐字) |
|---|---|
| 默认插值 | `lerp: 0.1`;或 `duration: 1.2` + `easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))`(lerp 优先) |
| reduced-motion | **`respectReducedMotion: true` 默认**:reduce → lerp 强制 1、scrollTo 瞬时、偏好热更新;可 `lenis.prefersReducedMotion` 读取;可 opt-out(官方标注 not recommended) |
| 架构 | "Runs on native scroll — wraps the browser's own scroll, so position: sticky, anchor links, and accessibility keep working"(README Features 原文);autoRaf false 默认(手动 raf 循环) |
| 内部滚动区 | `data-lenis-prevent`(-wheel/-touch/-vertical/-horizontal)属性族;`prevent: (node)=>…` 函数;`allowNestedScroll: true|'smooth'`(⚠️ 每次滚动事件查 DOM 树) |
| 锚点 | `anchors: true|ScrollToOptions`(默认 false——**平滑滚动下锚点链接默认失效**,README Considerations) |
| snap | `lenis/snap` 插件:"partial support for CSS scroll snap";`snap.add(500)` / `snap.addElement(el, {align:'start|center|end'})` |
| 采用面 | 官方 Showcase(S7):Netflix Careers、GTA VI(Rockstar Games)、Google Cloud x Team USA、Lando Norris;"the default smooth scroll across the industry — even powering libraries like Locomotive Scroll" |

### 4.3 Scrollama(S11)
GitHub 仓库页实抓:russellgoldenberg/scrollama 已 301 至 **russellsamora/scrollama**(2026-11 实测)。定位 = scrollytelling 步进事实标准(step enter/exit/progress)。API 细节页本次未抓(见 §8);模式层面归入 C6。

### 4.4 结论
- **原生已能覆盖**:进度条、reveal、pin(含横向段)、堆叠卡片、cover morph、marker 轮播、主题插值——S1/S3 全部给了一等公民配方,且 Firefox 159 / Safari 26 已补齐 animation-timeline(S5 BCD,2026-10 Baseline Newly Available,S2 官方庆祝 demo「The Road to Baseline Newly Available」)。
- **仍需 JS 的三个口子**:①媒体刮擦(时间轴只能驱动 CSS 属性,currentTime 要 JS);②离散步进语义(IntersectionObserver/scrollend);③平滑追动(scrub:0.5 类插值,scroll-behavior: smooth 只管程序化滚动)。
- **迁移映射**:GSAP `scrub` ↔ 原生「硬绑(无追)」;`pin` ↔ sticky+contain range;`snap.labels` ↔ scroll-snap;`markers` 调试 ↔ 无;Lenis `lerp 0.1` ↔ 无(输入平滑层,原生无对应);库价值集中在「平滑追动 + 复杂时间线编排 + 容器动画」三处。

---

## 5. 无障碍权威表述(滚动叙事的义务)

1. **WCAG 2.2.2 Pause, Stop, Hide(Level A,S9 全文)**:移动/闪烁/滚动信息若 (1) 自动开始、(2) 持续超过 5 秒、(3) 与其他内容并行呈现,必须提供暂停/停止/隐藏机制。**对本主题的决定性脚注(WCAG 官方原文)**:*"Moving, blinking, scrolling, auto-updating content is considered to start automatically either when it starts without direct user activation… **or when it starts as a result of an indirect interaction (such as focusing/hovering over an element, or scrolling an element into view)**. Content that starts automatically from an indirect interaction also potentially fails 2.3.3."* —— **滚动进视口触发的动画在 WCAG 语义上属于「自动开始」**,不是用户直接激活。
2. **WCAG 2.3.3 Animation from Interactions(AAA,S9 全文)**:交互触发的运动动画必须可禁用(除非 essential)。官方 Intent 直接点名:*"if scrolling a page causes elements to move (other than the essential movement associated with scrolling) it can trigger vestibular disorders… **Another animation that is often non-essential is parallax scrolling.**"* 官方对「滚动本身」的划界原文:*"Moving new content into the viewport is essential for scrolling. The user controls the essential scrolling movement so it is allowed. Only add non-essential animation to the scrolling interaction in a responsible way. Always give users the ability to turn off unnecessary movement."* 充分技术:C39(CSS prefers-reduced-motion 阻止运动)、SCR40(JS 侧同)。
3. **MDN prefers-reduced-motion(S4 实读)**:Baseline Widely available 自 **2020-01**;官方警告 *scaling or panning large objects* 是前庭触发源;设置路径(GNOME/KDE/Win10/11/macOS≤15 与 macOS 25 Tahoe/iOS/Android 9+/Firefox about:config)MDN 有全表;官方降级写法 = 同特异性、后置覆盖。
4. **键盘可达**:
   - **::scroll-marker-group 自动 tablist/tab 语义**(S4 逐字,见 C10):Tab 进入标记组、方向键翻页、marker 与 button 状态同步——这是 2026 年滚动叙事键盘可达的新基线;但 `scroll-target-group` 自定义版**无**此行为,语义自配(MDN 原文)。
   - 站内既有立场(schema 实读):scroll-snap 条目「轨道保持原生滚动(键盘方向键/Tab 聚焦后可滚)+ 等效按钮路径 + mandatory 内容不可达风险」;scroll-driven-animations 条目「内容不被动画藏住」双降级(不支持→可见、reduced-motion→可见)、进度条保留(信息非装饰)。
   - 具体义务(本报告综合 §5.1/5.2):钉住段内滚动行程对键盘用户 = 方向键/翻页键等距可达(不劫持滚动时天然成立);reveal 内容必须 @supports 与 reduced-motion 双守卫(终态可见);media scrub 提供「播放/暂停」等效控件(WCAG 2.2.2 的机制要求 + 视频本体本就该有控件)。
5. **Apple 实证(S8)**:`main.built.js` 内 `get prefersReducedMotion(){return window.matchMedia("(prefers-reduced-motion: reduce)").matches}` 静态 getter + `componentDisableTransitions` 类名常量(逐字);即 Apple 组件层有统一的 reduced-motion 探测与「禁用过渡」开关——超出该 getter 的运行时行为(如暂停自动播放)未逐项验证(§8)。
6. **Lenis 实证(S7)**:`respectReducedMotion: true` 默认开启,reduce 时 lerp=1 + scrollTo 瞬时(README 原文)——库层默认尊重偏好已成行业基线。

---

## 6. 标杆页面核实记录(Apple)

| 页面 | 抓取 | 发现(全部本次实抓) |
|---|---|---|
| apple.com/iphone/(请求 /iphone-17-pro/ 被 301 到此) | 200,58,472B | 每节 `data-anim-scroll-group` 命名(Hero/Priority Router/Select/Incentive/Upgrade/Essentials/Augment/Index)+ `data-component-list="StaggeredFadeIn"`;组件词表出现 ScrollGallery / MediaCardGallery / MediaCardGalleryControl;`data-ric-section`;无 video、无 canvas(纯交错入场 hub) |
| apple.com/airpods-pro/ | 200,73,773B | `<video muted playsinline>` **15** 个;`sticky` 7 处(`.sticky-container`);`data-video-progress-kf` 视频刮擦真值(C4);`data-theme-changer-kf` 换肤真值(C11);`data-aap-kf` 通用锚点语法(`{"start": "a0t - 50vh", "end": "a0b - 75vh", "anchors": [".section-contrast"]}`);`data-aap-hide-kf`;组件 ProductViewerMediaDefault ×5、VideoScrub ×1;`background-alt` 章节色带交替 |
| apple.com/apple-vision-pro/ | 200,54,758B | `<video muted playsinline>` **26** 个;sticky 10 处;章节链 Foundation→Design→Experiences→visionOS→Technology→Values;CardGallery ×9 |
| apple.com/macbook-pro/ | 200,33,964B | 仅 3 节(Contrast 对比区 + footer),本批最轻——标杆页并非全量堆特效 |
| airpods-pro main.built.js | 200,**227,966B** | VideoScrub 组件注册与内部实现(sequenceGroup 命名、durationchange 监听);prefersReducedMotion getter;componentDisableTransitions;ParallaxImage/Welcome/WillChange/StaggeredFadeIn 全注册 |
| 佐证:sda-style 官方 demo | 200 | 15 个官方 demo(Reading Progress / Carousel Step / Carousel with markers / Reverse-Scrolling Columns / Cover Card to Fixed Header / Image Reveal / Fly-in Fly-out Contact List / Cover Flow / Window Carousel / Stacking Cards / Horizontal Scroll Section / 3D Shoe Explorer / Shrinking Header + Shadow / Scroll Shadows / Road to Baseline);其中 4 个逐字源码已入库(C1/C2/C8/C12 配方即出自它们) |

苹果页**没有** canvas 帧序列(四页 canvas 计数全 0)——「图片序列刮擦」的生产形态当前是 **muted playsinline video + 钉住容器 + 锚点 keyframes**,条目落地时应以此为准,canvas 序列降级为旧派方案(标注未在当前 Apple 页证实)。

---

## 7. 十个签名巧思(每个都是小而亮的「一眼记住」件)

1. **1px 防重叠 marker 档**(官方):`animation-range: calc((var(--i) - 1) * 20%) calc(var(--i) * 20% + 1px)`——百分比端点重叠时加 1px,S3 carousel-with-markers 逐字。
2. **锚点偏移可引用 CSS 变量**(Apple):`"end": "a1t - css(--r-localnav-height)"`——滚动 keyframes 的终点直接吃布局变量,S8 airpods-pro 逐字。
3. **断点掩码进滚动配置**(Apple):同一段刮擦给 `breakpointMask: ["xlarge","large"]` 与 `["medium"]` 两套起止(S8 kf/kf-2)——滚动配置自带响应式。
4. **双动画合一组 keyframes**(官方):entry/exit 两段动画并进一组 `@keyframes`(keyframe 选择器直接写 `entry 0%` / `exit 100%`),免 animation-range,S1 逐字。
5. **进度条原点 trick**(官方):`transform-origin: 0 50%` + `scaleX`——把「宽度生长」留在合成器,S1 Reading Progress 逐字。
6. **contain 窗口做「驻留节奏」**(官方):`contain 30% contain 50%` 给每步留 30% 的静置带,步与步之间有呼吸,S3 baseline demo 逐字。
7. **margin 承担叙事时间**(官方):`margin-top: calc(var(--years) * var(--year-gap))`——滚动行程按故事时间分配(0 年间隔 = 0 间距),S3 逐字。
8. **sticky/fixed 分界判断**(官方):要动画 height 的收缩头用 fixed + body padding-top 补偿,sticky 会吞滚动行程——一句话定实现选型,S3 cover-to-fixed-header 解释原文。
9. **will-change 即 fixed 杀手**(GSAP 官方警告原文):`pinType` 文档注明 will-change: transform 会让 position: fixed 失效——钉住段排查清单第一项,S6 逐字。
10. **速度计即个性**(Webflow 2026 案例):Dropbox Dash McLaren F1 页用滚动速度计响应滚动速度,S10 原文——wayfinding 趋势里最有梗的变体,可作 C7 的 demo 彩蛋档。

---

## 8. 未证实清单(诚实记录)

1. **chrome.dev/carousel**(MDN 引用的官方轮播画廊):curl 返回 000(连接失败,两次),未打开;MDN 页面文字转引「CSS Carousel Gallery via chrome.dev (2025)」。
2. **MDN「Creating CSS carousels」指南**:/docs/Web/CSS/CSS_carousel、CSS_carousel_module、CSS_carousel/Creating_CSS_carousels 等 URL 均 404,正确 URL 未找到;指南存在性仅由 ::scroll-marker 页的 See-also 链接文字佐证。
3. **Scrollama API 细节**(step/progress 参数):仅抓到仓库页 README 摘要层,数值未核实。
4. **Apple reduced-motion 的完整运行时行为**(如自动播放暂停、刮擦段降级):bundle 内有 getter 与 disable-transitions 常量,但逐组件行为未逐一验证。
5. **scroll-driven-animations.style 的 cover-flow / 3d-shoe-explorer 等其余 demo 源码**:仅在首页清单确认存在,未逐个抓取。
6. **apple.com/iphone-17-pro/ 独立产品页**:请求被 301 至 /iphone/(hub),未取得独立页证据。
7. **Lenis npm 版本号**:未抓 npm 元数据(README 徽章存在,数值未读)。
8. **站内并行批次**:motion/theme-* 九条正在由另一工作流落地(verify 输出佐证);C11 与其重叠面在落地时需对表。
