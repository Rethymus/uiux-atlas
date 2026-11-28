# 20 · 主题切换的液态动效专项(liquid theme transitions)

> 调研日期:2026-11-28 · 服务对象:站内 `color/theme-transition`、`motion/view-transitions`、`motion/page-transitions` 的整族液态补强
> 方法:官方一手来源直抓(Chrome for Developers / MDN / MDN BCD JSON API / Wikipedia / Apple HIG `.md` 端点 / m3.material.io)+ 作者原文(CSS-Tricks、varun.ca)+ GitHub API 逐仓核实 + 本机内嵌浏览器(Chromium 152)实测探针。所有「核验」均指本会话实际抓取正文或运行探针读取;未抓到正文或无法实证的项一律标注「未证实」。

---

## 0. 结论速览

| 主题 | 一句话结论 | 关键来源 |
| --- | --- | --- |
| Chrome 主题切换配方 | 既有条目引用逐字复核通过;出处是 same-document 页「Animating with JavaScript」小节(页面原文函数名 `spaNavigate`,站内改名 `themeToggle`) | developer.chrome.com VT 同文档页 |
| MDN 可动画属性 | MDN **没有**给出伪元素「可动画属性清单」;硬事实:old/new 是 replaced element、UA 默认动画 opacity、Chrome 文档示范 JS animate `clip-path`、group 默认动画 transform/width/height | MDN `::view-transition-old()` + Chrome 文档 |
| `filter:url(#goo)` 用于 VT 伪元素 | **未证实**——官方无文档,本机内嵌浏览器 VT 被强制跳过无法实证(§9 探针记录) | 本次探针 |
| 浏览器支持 | startViewTransition:Chrome/Edge 111 · Safari 18 · Firefox 144(2025-10-14);跨文档 `@view-transition`:Chrome/Edge 126 · Safari 18.2 · **Firefox 162(2026-12-08,当前仍为 beta)** | MDN BCD JSON API(实抓,2026-11-27 版) |
| 液体单 path 融合 | Sato Hiroyuki 的 metaball 连接膜脚本(handleLenRate 2.4 / v 0.5)是单 path 液滴—液面融合的公认出处 | varun.ca/metaballs |
| Gooey 阈值 | blur 10px 配 alpha 行 `0 0 0 18 -7`(尖角版 19/-9 + `feComposite atop`),原作者 Lucus Bebber | CSS-Tricks《The Gooey Effect》 |
| 液体音效 | 滴水=正弦 pitch 指数下滑+增益包络;水花=白噪声+滤波器包络(MDN 官方白噪声示例);AudioContext 必须用户手势后 `resume()` | Sonoport / MDN / Chrome 政策博客 |
| 深↔浅音高映射 | 物理依据可核验:Helmholtz 共振「腔体体积在分母」→ 腔大(深)频率低;「dark=低音」的跨模态联觉对应文献未在本次核验原文 → 该层为设计推断 | Wikipedia Helmholtz resonance |
| 时长档位 | M3:整屏/大容器 500ms,进入 400ms,退出 200ms;Apple HIG:反馈动效短促精准、高频交互不加动效、可取消 | m3.material.io / Apple HIG motion.md |

---

## 1. 官方基线

### 1.1 Chrome for Developers 主题切换配方(既有条目复核)✅

来源(本会话直抓正文):https://developer.chrome.com/docs/web-platform/view-transitions/same-document (页面自述「上次更新 2024-09-25」,作者 Jake Archibald & Bramus)

- **圆形扩散配方逐字在档**,位于 **「Animating with JavaScript」** 小节:`lastClick` 记录点击坐标 → `endRadius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))`(到最远角距离)→ `transition.ready.then()` 里对 `::view-transition-new(root)` 跑 `documentElement.animate({ clipPath: [circle(0…), circle(endRadius…)] }, { duration: 500, easing: 'ease-in', pseudoElement: '::view-transition-new(root)' })`。
- **复核结论**:站内 `color/theme-transition/zh.mdx` 第 14–33 行代码块与文档逐字一致(变量、hypot 公式、500ms、ease-in、伪元素名全部相同);唯一差异是文档原函数名为 `spaNavigate`(通用 SPA 导航示例),站内改名 `themeToggle` 并按社区惯称称其为「主题切换示例」——文档本身并未称其为 theme toggle(`developer.chrome.com/docs/web-platform/view-transitions/theme-toggle` 实测 404)。条目数值出处标注无误。
- 同页其他可复用硬事实:
  - 默认过渡 = 交叉淡化,旧视图 opacity 1→0、新视图 0→1;`::view-transition-image-pair` 有 `isolation: isolate`,old/new 有 `mix-blend-mode: plus-lighter`(正确淡化的前提);
  - 「**一次只能运行一个视图过渡**,新过渡开始时旧过渡跳到结尾」;
  - **默认样式参考**(「Default style and transition reference」):`::view-transition-group` 在前后状态间过渡 **transform、width、height**;
  - **reduced-motion 官方写法**:`@media (prefers-reduced-motion) { ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important; } }`,并提醒「reduce 不等于用户要 no motion」;`viewTransition.skipTransition()` 跳动画不跳 DOM 更新;
  - `view-transition-class`(Chrome 125+/Safari 18.2+/Firefox 144+)给一批伪元素统一动画。
- 概览页(https://developer.chrome.com/docs/web-platform/view-transitions ):跨文档用 `@view-transition { navigation: auto; }` 声明式开启,「没有可调用的 API」,同源导航自动触发;Chrome 111(同文档)/ Chrome 126(跨文档)。

### 1.2 MDN:VT 伪元素与可动画属性 ✅(问题有明确边界)

来源(直抓正文):https://developer.mozilla.org/en-US/docs/Web/CSS/::view-transition-old 、指南 https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using (URL 经 MDN 搜索 API 实查)、API 总览 https://developer.mozilla.org/en-US/docs/Web/API/View_Transitions_API

- **MDN 没有给出「VT 伪元素可动画属性清单」**。能核验到的硬事实:
  1. `::view-transition-old()/new()` 是 **replaced element**,「可用 object-fit、object-position 等属性操纵」,自然尺寸=内容尺寸;
  2. UA 默认样式表对 old/new 设 `animation-duration/fill-mode/delay: inherit`,并内置 `-ua-view-transition-fade-out`(opacity 1→0)等关键帧——即 **opacity 动画是官方默认路径**;
  3. 默认动态样式在过渡期间由 UA 动态生成(引规范 setup/update pseudo-element styles 两节)。
- **clip-path / mask / filter 哪些适用**:
  - `clip-path` ✅:Chrome 官方文档在 `::view-transition-new(root)` 上用 `element.animate()` 动画 `clipPath`(§1.1),这是最强的成文依据;clip-path 本身 Baseline Widely available(2020-01 起);
  - `mask` / `filter` ❓:**官方文档均未明列**,本次环境无法实证(§9)→ **未证实**。社区常把它们当普通盒模型属性套用,但引用需自行真机验证。
- **「能否引用文档内的 SVG 资源」**:
  - 语法层面可以:`clip-path: url("resources.svg#c1")` 的 `<clip-source>` 即「引用 SVG `<clipPath>` 元素」(MDN clip-path 页,Formal syntax 实抓);CSS `filter: url(#id)` 引用文档内 SVG `<filter>` 也是标准语法(CSS-Tricks goo 全文示例)。且注意 MDN clip-path 页 Formal definition:**「Animation type: yes, as specified for `<basic-shape>`, otherwise no」——`url()` 引用不可插值,`path()/polygon()` 等同构 basic-shape 才可插值**;
  - 但「把 `url(#svg)` 引用写到 `::view-transition-*` 伪元素上是否生效」:**官方零文档 + 本机无法实证 → 未证实**。配方草案(§6)因此把液态滤镜画在**常驻 overlay 层**,不依赖 VT 伪元素上的 url() 引用,规避该风险;
  - 若指「直接拷贝 MDN 文档页内的 SVG 示例资源」:MDN 正文为 CC-BY(页面脚注),但示例资源仓库 `mdn/shared-assets` 的 GitHub license 字段为 **NOASSERTION**(GitHub API 实抓)→ **不建议直接引用,自绘**。

### 1.3 web.dev 的 View Transitions 指南 ⚠️ 已迁移

- `https://web.dev/articles/view-transitions` **实测 404**(jina 抓取 + curl 状态码双确认);`web.dev/view-transitions/` 亦 404;`developer.chrome.com/blog/view-transitions` 404。
- 指南内容已并入 Chrome for Developers 文档(§1.1 两个 URL),这是 2024 年后 web.dev 内容向 developer.chrome.com 收敛的一部分(Chrome 文档导航栏即显示「web.dev」入口与「Modern Web Guidance」)。**报告引用一律指向 developer.chrome.com 版本。**

### 1.4 浏览器支持矩阵(BCD JSON 实抓,数据版本 8.1.11,timestamp 2026-11-27)✅

端点:`https://bcd.developer.mozilla.org/bcd/api/v0/current/api.Document.startViewTransition.json` 与 `.../css.at-rules.view-transition.json`(均为本会话 curl 抓取)

| 特性 | Chrome/Edge | Safari | Firefox |
| --- | --- | --- | --- |
| `document.startViewTransition`(同文档) | 111(2023-03) | 18(2024-09-16) | **144(2025-10-14)** |
| `options`(types/update,即 VT2 特性) | 125 | 18.2(2024-12-11) | 147(2026-01-13) |
| `@view-transition`(跨文档) | 126(2024-06) | 18.2(2024-12-11) | **162(2026-12-08,截至 2026-11-28 尚在 beta;stable 为 161,2026-11-24 发布)** |
| `::view-transition-old()`(MDN 页 Baseline 横幅) | — | — | Baseline 2025「Newly available」自 2025-10(对应 Firefox 144) |
| `clip-path`(MDN 页) | Baseline Widely available,2020-01 起 | 同 | 同 |
| `feTurbulence` / `feDisplacementMap`(MDN 页) | Baseline Widely available,2015-07 起 | 同 | 同 |

既有条目 `color/theme-transition` 标注的「Chrome/Edge 111、Safari 18、Firefox 144」与 BCD 完全一致 ✅。

---

## 2. 液态配方的权威出处

### 2.1 液柱—液滴—液面的「单条 path」融合:metaball 连接膜 ✅

来源(直抓正文,含完整可运行代码):Varun Vachhar《Metaballs》 https://varun.ca/metaballs (2017-10-16);算法原始出处 **SATO Hiroyuki 的 Illustrator 脚本**(文章内注明 "Ported from original Metaball script by SATO Hiroyuki")

- 核心思想:不对像素做模糊,而是**用一条贝塞尔「连接膜」把两个圆焊成单 path**——液滴接近主液面时,膜颈收缩;拉远超过 `maxDist` 即断开(脱离)。这正是「液柱—液滴—飞溅」联合轮廓的标准描述法。
- 公式与默认值(逐字核验):
  - `metaball(radius1, radius2, center1, center2, handleLenRate = 2.4, v = 0.5)`;
  - `maxDist = radius1 + radius2 * 2.5`,超过即「脱膜」返回空 path;
  - 两圆重叠时用**余弦定理**求切点角:`u1 = acos((r1² + d² − r2²) / (2·r1·d))`,u2 对称;
  - 切点四点 p1a/p1b/p2a/p2b,由 `v`(0.5)在切点角区间内插值;控制柄长 `d2 = min(v * handleLenRate, dist(p1a,p2a)/(r1+r2)) * min(1, d*2/(r1+r2))`(重叠时收缩);
  - **path 拼接顺序**:`M p1a C h1 h2 p2a A r2 r2 (escaped?1:0) 0 p2b C h3 h4 p1b`——贝塞尔颈 + 大圆弧 + 回程贝塞尔,单条 path 闭合。
- 这条公式可直接生成「液滴从主液面溅起→颈部拉细→断裂→独立液滴」的全过程轮廓(§6.6 四阶段配方的骨架)。

### 2.2 marching squares / 等值线提取 ✅

来源(直抓正文):https://en.wikipedia.org/wiki/Marching_squares

- 定义:对二维标量场生成等值线(isoline)/等值带(isoband)的算法;**逐格处理、4 位 case index(0–15)查表、沿格边线性插值出精确等值点**;
- **鞍点歧义**:对角接触的 5/10 两种 case 需要用「格心平均值」消歧(文中 Disambiguation of saddle points 节)——实现液面等值线时必须处理,否则液面会出现错误的对角断裂;
- 与 metaball 场配合:把 2.1 的场函数采样成网格 → marching squares 提取阈值等值线 → 得到任意「液柱+液滴+波浪」联合轮廓(渲染层用 canvas 亦同,Jamie Wong 的 canvas metaball 教程为 varun 文章所引)。

### 2.3 metaball 场公式 ✅

来源(直抓正文):https://en.wikipedia.org/wiki/Metaballs ;varun.ca/metaballs 引言

- 典型场函数:**反比距离** `f(p) = Σ rᵢ / |p − cᵢ|²`(varun 页引作 `f(x,y,z) = r / ((x−x0)² + (y−y0)² + (z−z0)²)`),各球场值**求和后与阈值比较**,大于阈值即体内;
- 发明人 Jim Blinn(1980 年代初,Cosmos 剧集原子动画;Blinn 1982《A Generalization of Algebraic Surface Drawing》);Wyvill 兄弟 Soft Object 模型提供更高阶光滑;
- 优秀 falloff 函数的两条性质(原文):**finite support**(最大半径外场值为 0,可跳过计算)与 **smoothness**(等值面光滑度取决于衰减曲线光滑度);
- 2D UI 场景常用变体:`f = r²/d²` 或带有限半径的多项式/高斯衰减(Wikipedia 列举)。

### 2.4 Gooey(blur + contrast)与阈值关系 ✅

来源(直抓全文):Lucas Bebber《The Gooey Effect》 https://css-tricks.com/gooey-effect/ (2015-02-04,作者即 goo 菜单原作)

- **基础 goo 滤镜(逐字)**:
  ```svg
  <filter id="goo">
    <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur"/>
    <feColorMatrix in="blur" type="matrix"
      values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" result="goo"/>
    <feBlend in="SourceGraphic" in2="goo"/>
  </filter>
  ```
- **阈值关系(作者原文解释)**:alpha 行 `… 18 -7` = 「alpha 通道 ×18,再减 7×255」——**只提高透明度的对比、不动 RGB**(前三行保持 `1 0 0 0` 等恒等,颜色不被搅乱);数值「可按需微调」。这就是 blur+contrast 的 SVG 版:模糊把 alpha 抹开,color matrix 用阈值把边缘重新二值化,两团靠近时模糊区互相抬升 alpha → 融合。
- **尖角/带内容版(fancy-goo,逐字)**:`feColorMatrix` 改 `… 19 -9`,最后一级用 `<feComposite in="SourceGraphic" in2="goo" operator="atop"/>` 把原图盖回 goo 形状内——可处理矩形等尖角物体而不糊内容。
- 使用告诫(原文):滤镜要加在**容器**上而非元素上;容器要留「出血区」(比内容大一点)否则边缘出 artifacts;大面积使用**资源消耗大**;2015 年时 Safari 对 DOM 元素套 SVG 滤镜支持差(该结论年代久远,需真机复测,不作现行结论)。
- 应用语法:`filter: url('#goo')` 或外链 `filter: url('filters.svg#goo')`(原文给出)。

### 2.5 feTurbulence + feDisplacementMap(湍流液缘)✅

来源(直抓正文):https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feTurbulence 、 https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feDisplacementMap

- `feTurbulence`:「用 **Perlin 湍流函数** 生成图像(云/大理石纹理)」,属性 `type`(turbulence|fractalNoise)、`baseFrequency`、`numOctaves`、`seed`、`stitchTiles`;默认在线性 RGB 空间处理,可 `color-interpolation-filters="sRGB"` 改;
- `feDisplacementMap` 位移公式(逐字):`P'(x,y) ← P(x + scale·(XC(x,y) − 0.5), y + scale·(YC(x,y) − 0.5))`——用 in2 图像的指定通道把 in 图像的像素**空间位移**;`scale` 即最大位移像素数;
- **MDN 官方示例(可直接当液缘配方起点)**:`<feTurbulence type="turbulence" baseFrequency="0.05" numOctaves="2"/>` → `<feDisplacementMap in2="turbulence" in="SourceGraphic" scale="50" xChannelSelector="R" yChannelSelector="G"/>`,套在 `<circle>` 上。把 scale 从 50 降个数量级、baseFrequency 调密,即可给液面边缘加「湍流毛边」;对 `seed`/`baseFrequency` 做 JS 逐帧驱动即「沸腾的液缘」。

### 2.6 波浪路径数学(正弦叠加、相速与波数)✅

来源(直抓正文):https://en.wikipedia.org/wiki/Dispersion_(water_waves)

- 线性理论里最简单的传播波是**正弦波**:水面高程 η 由振幅 a 与相位函数 θ(kx − ωt)决定,k=波数(rad/m,=2π/λ)、ω=角频率(rad/s);页面给出**色散关系**(重力波、线性理论):ω 与 k 满足含 **tanh** 的隐式关系(水深 h 与重力 g 进入关系式);公式在页面中以图片呈现,逐字符引用以标准线性波(Airy)表述为准;
- **浅水 vs 深水**(原文要点):给定波长,水深越大相速越大;浅水波相速与波长无关(非色散),深水(h/λ>0.5)相速与水深无关、随波长/周期增大;深水群速 = 相速之半;
- **正弦叠加的官方依据**(原文):「两列波长略异、振幅相同的正弦波叠加 → **拍(pattern beat)/波群**」——这正是液面配方「主波+次波双正弦叠加、各自不同速度推进」的物理出处:叠加产生不重复的波包,消除单正弦的机械循环感;设计中双波取**不可通约的频率比**(如 1 : 1.618)即近似真实水面;
- UI 配方落点:液面 path 由 `η(x,t) = A1·sin(k1x − ω1t) + A2·sin(k2x − ω2t + φ)` 采样后用折线/贝塞尔连成(§6.1、§6.6)。

### 2.7 CSS-only 液态(blur+contrast 纯 CSS 版)✅

来源(直抓全文):Chris Coyier《Shape Blobbing in CSS》 https://css-tricks.com/shape-blobbing-css/ (2014-10-28;文中注明最早所见 demo 为 Lucas Bebber 的 Gooey Pagination)

- 配方(逐字):**stage 容器 `filter: contrast(20)` + 内部圆点 `filter: blur(15px)`**;要点:①stage 必须有**显式背景**(白底黑点),否则 contrast 无从生效;②颜色要**高对比**(浅灰配白底不行);③stage 留 padding 出血,防止边缘怪相;④「元素靠近时,各自的模糊区在对方区域制造足够的颜色对比,形状就粘连起来」;
- 这是无 SVG 的 goo 通路(适合快速原型),缺点同 2015 文章所列:毁颜色、毁内容、必须实底;作主题切换底液时只能用于「单色液体层」。

---

## 3. 液体音效的权威出处

### 3.1 本地合成:滴水 / 水花 / 流水 / 收尾声 ✅(做法逐字核验)

来源(直抓全文):Sonoport 技术博客《Synthesising Sounds with Web Audio API》(Aqilah Misuary,2016-01-14) https://sonoport.github.io/synthesising-sounds-webaudio.html ;白噪声源:MDN `BaseAudioContext.createBuffer()` 官方示例 https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/createBuffer

- **噪声源(官方示例,逐字)**:`audioCtx.createBuffer(2, sampleRate*3, sampleRate)` → 双层循环 `nowBuffering[i] = Math.random() * 2 - 1` 填充白噪声 → `createBufferSource()` 播放。这是 MDN 正文自带的白噪声标准写法;
- **音高滑落型「滴落/bloop」**(Sonoport kick 鼓配方,滴水同构):
  ```js
  osc.frequency.setValueAtTime(120, t);
  osc.frequency.exponentialRampToValueAtTime(0.001, t + 0.5); // 音高指数下滑
  gainOsc.gain.setValueAtTime(1, t);
  gainOsc.gain.exponentialRampToValueAtTime(0.001, t + 0.5);  // 增益指数衰减包络
  ```
  滴水 = 把起始频率抬高(如 900→200Hz)、时长缩到 0.1–0.2s:正弦+**频率 exponentialRamp 下滑**正是「水滴 plink」的标志性滑音;Sonoport 强调 osc 只能 start/stop 一次,须每次触发重建节点(函数封装);
- **水花 = 噪声 burst + 滤波器包络**(Sonoport snare 配方同构):`createBufferSource` 白噪声 + `BiquadFilter`,官方示例给出**滤波器频率包络**写法:`filter.frequency.setValueAtTime(100, t); filter.frequency.linearRampToValueAtTime(1000, t + 0.2)`(highpass 上扫)。水花即:噪声 + bandpass/highpass **上扫** + 快速增益衰减;流水/涌动 = 循环白噪声 + lowpass 缓慢扫频 + LFO 调增益(组合上述两类已核验原语);
- **收尾声**:增益 `exponentialRampToValueAtTime(0.001, …)` 后 `stop()`——指数衰减到听阈以下再释放节点(Sonoport 全部三个音色的共同收尾写法);`setTargetAtTime` 为 MDN 文档系常用替代(本次未逐字核验该函数页,不作官方标注);
- 原始出处链:Sonoport 文章自述参考 **Chris Lowis《Synthesising Drum Sounds with the Web Audio API》**——该文原 URL(blog.chrislowis.co.uk 及 chrislowis.co.uk 多个 slug 变体)**实测全部 404**,原文已下线;做法以 Sonoport 全文为核验来源,Chris Lowis 仅作引用链标注。

### 3.2 「浅转深偏低沉、深转浅偏清亮」的可核验依据 ⚠️ 半核验

- **物理侧 ✅**:Helmholtz 共振( https://en.wikipedia.org/wiki/Helmholtz_resonance ,直抓正文):空气腔共振频率公式中「**腔体体积出现在分母,因为腔内空气的弹簧常数与体积成反比**」——**腔体越大 → 共振频率越低**(吹瓶即日常例;汽车侧窗风振因腔大而低频,文中亦有)。主题「深色=深水=大腔」映射到低频、「浅色=浅水」映射到高频,物理类比成立;
- **感知侧 ❌ 未核验**:「dark ↔ low pitch」的跨模态对应(crossmodal correspondence,Spence 等综述)本次未抓到原文 → 该映射的**感知学依据标注为未证实**,报告内只以 Helmholtz 物理类比 + 设计一致性两重依据呈现;
- 落点:切到深色主题,滴水滑音的**终止音更低**(如 520→160Hz)、水花 lowpass 更闷;切回浅色,**终止音更高**(760→300Hz)、滤波更亮。

### 3.3 autoplay 与 AudioContext 解锁 ✅

来源(直抓全文):Chrome 官方政策博客 https://developer.chrome.com/blog/autoplay ;MDN《Autoplay guide for media and Web Audio APIs》 https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay

- Chrome:2018-04 起媒体自动播放政策收紧;**Web Audio API 自 Chrome 71 起纳入**;「若在文档收到用户手势前创建 AudioContext,它将处于 **suspended** 状态,需要在用户手势之后调用 **`resume()`**」;也可改为在手势回调里才 `new AudioContext()`;用 `AudioContext.state`(suspended/running)与 `statechange` 事件探测;**用户激活事件建议用 "click"**(各浏览器定义尚未统一,原文引 whatwg/html#3849);
- MDN 指南:一般规则是「静音、用户已交互、站点被加白名单、iframe 经 permissions policy 委托」四者之一才允许有声自动播放;`navigator.getAutoplayPolicy("audiocontext")` 可查音频上下文策略(Chrome 系);
- 落点:主题切换由点击触发——**在手势回调内 `resume()` 后再播音**,天然合规;reduced-motion 用户建议连音效一并静默(与 WCAG 2.3.3 精神一致,见 §5)。

---

## 4. 开源仓库与产品先例(逐个核实)

> 全部经 GitHub API(本会话 curl)或直抓 README 核实;打不开/不确定的不写。

**液态滑动/页面级揭示(水波掩模一派)**
- **Cuberto/liquid-swipe**(iOS,Swift 4.2,MIT,**2984★**;README 直抓:通过 CocoaPods 分发的 LiquidSwipeContainerController,附液态滑动 GIF;同厂 **Cuberto/liquid-swipe-android** 420★)——设计机构 Cuberto 的开源实验件,cuberto.com 实测 200,是「液态页面揭示」最常被引用的先例;
- **iamSahdeep/liquid_swipe_flutter**(1266★)——Flutter 液态滑动;**Chrisvin/LiquidSwipe**(Android,848★);**exyte/LiquidSwipe**(SwiftUI,790★);**ashutosh1919/react-liquidswipe**(React,416★,「Smooth Liquid Swipe Animation to transition between different components」)。做法共性:以**波浪形 path 作页面遮罩**,滑动时波峰跟随手指,「旧页被水卷走」。

**Gooey 一派(goo 滤镜/metaball)**
- **luukdv/gooey-react**(676★,README 直抓:「The gooey effect for React… 0.5 KB」,自称改进锐度并**补齐 Safari 支持**,文档站 gooey-react.netlify.app 实测 200)——把 §2.4 滤镜组件化的现成参考;
- **KittenYang/KYGooeyMenu**(iOS,1898★)/ **GooeyTabbar**(934★)/ **KYCuteView**(984★,拖拽粘连气泡)——iOS 上以 UIBezierPath 画 metaball 膜的家族;**anshulagarwal2k/GooeyMenu**(Android FAB,743★)。

**注水/液面(CSS 通路)**
- **coiger/fill-water-animation**(22★,「Fill wavy water in circle with pure css code」)与 **codeaashu/Water-Wave-Text-Animation**(20★,HTML/CSS 水波文字)——纯 CSS 注水/文字注水的小型开源实现(星数低,作技法旁证而非权威)。

**系统级产品先例**
- **Apple Liquid Glass**(iOS 26):HIG motion 页(2025-09-09 更新,`.md` 直抓)明确「Liquid Glass 的动效对**直接触摸**给更强的反馈、触板交互则收敛」——液态材质动效随输入方式编排的官方表述;材质层规则(HIG materials:「Don't use Liquid Glass in the content layer」「use sparingly」)已在调研 16 核验过,此处不重复展开。
- 未找到「可打开且确定」的**网页端液体主题切换**公开大厂产品实现;搜到的同名小仓库(如各 1★ gooey cursor/dropdown)星数与维护度不足,按约定不写。站内已有的 Chrome 圆形扩散配方即网页端最权威的「主题切换 + 快照揭示」先例。

---

## 5. 规范数值

- **Apple HIG Motion**( https://developer.apple.com/design/human-interface-guidelines/motion ,官方 `.md` 端点直抓,2025-09-09 加入 Liquid Glass 指引):
  - 「Add motion purposefully」「**Make motion optional**(动效不能是传达重要信息的唯一通道,需以 haptics/audio 补位)」;
  - 「**Aim for brevity and precision in feedback animations**」——反馈动效短促精准;
  - 「In apps, generally avoid adding motion to UI interactions that occur **frequently**」——高频交互(如主题切换连按)不加冗余动效;
  - 「**Let people cancel motion**」——尽量不让人等动画播完;
  - visionOS:避开视野边缘运动;**避免约 0.2 Hz 的持续振荡**(人对该频率极敏感)——波浪类循环动效的频率红线;watchOS 布局动画自带 easing 不可关。
- **Material 3 动效时长**( https://m3.material.io/styles/motion/easing-and-duration/applying-easing-and-duration ;`common-durations` 旧路径 301 到此页,直抓表格):
  - 时长×缓动建议对:**Emphasized 500ms(屏内起止)/ Emphasized decelerate 400ms(进入)/ Emphasized accelerate 200ms(退出)/ Standard 300ms / Standard decelerate 250ms / Standard accelerate 200ms**;
  - 「按过渡面积定时长」:**小区域 200ms、大区域 500ms**;「退出的注意力成本低 → 退出更快;进入/常驻更长以聚焦新内容」;Emphasized 缓动集为 M3 风格首选,**Standard 集是 iOS/Web 等不支持 Emphasized 平台的回退**——网页端整屏液态揭示取 **500ms + Emphasized(decelerate 类曲线)**,与既有条目「500ms 是官方参考上限」自洽。
- **WCAG 2.3.3 Animation from Interactions**( Understanding 页直抓 https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html ):「交互触发的**运动动画**必须可禁用,除非对功能或信息**essential**」;前庭障碍反应包括晕眩/恶心/头痛;三条合规路径:避免非必要动画 / 提供关闭开关 / **尊重系统的 reduce-motion**;充分技术:**C39**(CSS `prefers-reduced-motion` 阻止运动)与 **SCR40**(JS 中使用);注意本条管「运动动画」,主题换色本身的瞬时变化不属 motion animation。
- **prefers-reduced-motion**(MDN 直抓):`no-preference` / `reduce` 两值;「scaling 或 panning 大物体是前庭触发源」——**液态揭示恰属此类**,reduce 档必须降级为纯 crossfade 或直切;各 OS 开关路径齐备(macOS Sequoia 前后入口不同、Windows 11 在「辅助功能→视觉效果」等,均见 MDN 页);规范为 Media Queries L5。

---

## 6. 条目实现配方草案

> 共同骨架:换肤逻辑(`data-theme`/`color-scheme` 翻转)与表演层完全解耦;所有表演层都是**常驻 overlay**(fixed、pointer-events:none),不依赖「VT 伪元素上引用 SVG 资源」这一未证实能力(§1.2);统一三路降级:无 `document.startViewTransition` → 直切;`prefers-reduced-motion: reduce` → crossfade 或直切(C39);`transition.ready` reject → catch 落直切。
> 音效侧共同骨架:手势回调内 `resume()`;全部节点即用即建即释放;音量走统一 master Gain。

### 6.1 波浪涌入(wave surge)

DOM:
```html
<div class="liquid-overlay" aria-hidden="true">
  <svg class="liquid"><path class="liquid-body" fill="var(--liquid-fill)"/></svg>
</div>
```
关键代码(JS 生成液面 path,rAF 驱动):
```js
const surf = (x, t) =>
  A1 * Math.sin(k1 * x - w1 * t) +            // 主波
  A2 * Math.sin(k2 * x - w2 * t + phi);       // 次波(频率比取 1:1.618,拍效应防机械感)
// 每帧:M 底角 → 沿 x 采样 η(x,t) 连折线 → 闭合到顶角;t += dt 液面整体上移(level 0→100%)
```
参数与出处:`A1=8px, A2=3px`(主/次振幅),`k=2π/λ`(λ≈屏宽/2 与 /3),角速比取 1.618;叠加拍效应出处 §2.6(Wikipedia 波群/干涉段);500ms 时长档出自 M3 整屏档(§5);`--liquid-fill` 取目标主题 surface 色。
降级:reduce → 直接 crossfade;无 rAF/低端机 → 单正弦静态上移。
变体:**排空式退场**(液面从 100% 下沉)即反向播放。

### 6.2 湍流液缘(turbulent edge)

DOM:§6.1 的液面 path 外,再叠一层带滤镜的边缘描边:
```html
<svg width="0" height="0"><filter id="liquid-edge">
  <feTurbulence type="turbulence" baseFrequency="0.012 0.05" numOctaves="2" seed="7" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="14" xChannelSelector="R" yChannelSelector="G"/>
</filter></svg>
<g class="liquid-edge" filter="url(#liquid-edge)">…液面 path 复制…</g>
```
参数与出处:`baseFrequency 0.05 / numOctaves 2 / scale 50 / RG 通道`为 MDN 官方示例原值(§2.5);液缘场景把 scale 降到 10–20、水平频率调低(0.01 量级)使毛边呈横向拉丝;`seed` 每 3–4 帧步进制造「沸腾」。基础Frequency/scale 的合法范围即 MDN 属性文档。
降级:不支持 SVG 滤镜的环境(老 Safari DOM 滤镜问题,Bebber 2015 告诫需复测)→ 撤 `filter` 属性仅剩平滑液面(§6.1 已可独立成立)。

### 6.3 揭示转场族(reveal family:百叶窗 / 棋盘格 / 对角 / 多边形)

DOM:单个 overlay + N 个「液块」子元素(百叶窗 N=横条 8–12,棋盘 N=格 6×4,对角=斜向条带,多边形=2–4 块大三角)。
关键代码:全部块用同一 CSS 动画,仅 `transition-delay/animation-delay` 逐块递增:
```css
.liquid-cell { transform: translateY(105%); }
.liquid-run .liquid-cell { animation: cell-rise var(--dur) cubic-bezier(0.3, 0, 0.2, 1) forwards; }
.liquid-cell:nth-child(2) { animation-delay: 30ms } /* …逐块递增 */
@keyframes cell-rise { to { transform: translateY(0); } }
```
参数与出处:整族总时长对齐 M3 整屏 500ms(§5),单块 300–400ms + 15–30ms 级联(级联编排与站内 stagger-orchestration 条目同构);缓动用无过冲减速曲线(进屏=decelerate,§5 M3 表);**块形状可用 `clip-path: polygon()` 而非背景块**,因为 basic-shape 可插值(MDN clip-path Animation type,§1.2)——「多边形液块互相咬合生长」由此而来;**禁用过冲曲线**(揭示类露馅,与既有 color/theme-transition 条目同结论)。
降级:reduce → 直切;块数按 `min(12, 屏宽/120)` 自适应,窄屏减块。

### 6.4 切换钮液态变形(toggle liquid morph)

DOM:
```html
<button class="liquid-toggle" aria-pressed="false">
  <span class="blob"></span><span class="icon-sun"/><span class="icon-moon"/>
</button>
```
关键代码(容器套 goo):
```html
<filter id="goo"><feGaussianBlur stdDeviation="10" result="b"/>
  <feColorMatrix in="b" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 18 -7" result="g"/>
  <feComposite in="SourceGraphic" in2="g" operator="atop"/></filter>
.liquid-toggle .track { filter: url(#goo); }  /* 加在容器,留出血 */
.blob { transition: translate 300ms cubic-bezier(0.4, 0, 0.2, 1); }
[aria-pressed="true"] .blob { translate: 24px 0; }
```
参数与出处:`stdDeviation 10 + alpha 18/-7 + atop` 逐字来自 Bebber fancy-goo(§2.4;atop 变体专门解决「轨道矩形尖角糊边」);「滤镜加容器、留出血、大面积耗性能」同文;300ms/标准曲线对齐 M3 Standard 300ms 档(§5)。
降级:滤镜失效时 blob 仍正常滑动(功能零损失,只是无融合);reduce → 关 goo 保滑动。

### 6.5 元素级翻转换肤(element flip re-skin)

要点:不当整屏表演,给**单个卡片/按钮**做 `view-transition-name` 的元素级 VT,快照组默认动画 transform/width/height(§1.1 官方默认参考)叠 3D 翻转:
```css
.card { view-transition-name: card-skin; }
::view-transition-old(card-skin) { animation: flip-out 200ms cubic-bezier(0.4, 0, 1, 1) both; }
::view-transition-new(card-skin) { animation: flip-in 300ms 200ms cubic-bezier(0, 0, 0.2, 1) both; }
@keyframes flip-out { to { transform: rotateX(90deg); opacity: 0; } }
@keyframes flip-in  { from { transform: rotateX(-90deg); opacity: 0; } }
```
参数与出处:200ms 退出 + 300ms 进入、accelerate 出/decelerate 进 = M3 §5 表的退出/进入不对称原则(退出更快,注意力让位);时间结构同 Chrome 文档 shared-axis 示例(退出 90ms+主段 300ms 的「出快进慢」骨架,§1.1 同页);old/new 是 replaced element,`object-fit: cover` 可保快照比例(MDN §1.2);宽高比变化场景按 Chrome 文档加 `animation: none; mix-blend-mode: normal; height: 100%; overflow: clip`。
降级:无 API → 直切;唯一性守则:发射前赋名、结束后摘名(站内 view-transitions 条目已立此规)。

### 6.6 液体主题切换四阶段(流出 → 落底飞溅 → 积聚成波浪液面 → 上涨覆盖)

四阶段时间轴(总 ~700ms,超出 M3 500ms 档的部分由「多段编排」承担:M3 鼓励进入段更长聚焦新内容,§5;总时长仍以 reduce/性能优先可调):
1. **流出(0–120ms)**:切换钮位置长出液滴(`metaball` 连接膜,参数 `handleLenRate 2.4, v 0.5`,§2.1)沿曲线路径坠落;音效:正弦滴落滑音(§3.1),深色目标取低终止音(Helmholtz 类比,§3.2);
2. **落底飞溅(120–280ms)**:液滴触底分裂 2–4 颗小液滴(仍是 metaball 膜断裂:距离超 `maxDist = r1 + r2*2.5` 即断,§2.1 原始逻辑);音效:白噪声 + highpass 上扫 burst(§3.1);
3. **积聚(280–450ms)**:小液滴落回主液面,膜重新接通并入;液面开始以 §6.1 双正弦起伏;marching squares(如走场函数路线)需处理鞍点歧义(§2.2);
4. **上涨覆盖(450–700ms)**:液面 `level` 0→100% 上移,淹没全屏;过中点时翻转 `data-theme`(液下已是新主题色);液面到达顶部即收场,收尾声用指数衰减增益(§3.1)。
DOM:overlay 内 1 个主液面 path + K 个液滴 path,全部由 JS metaball 采样生成(§2.1 代码骨架);
参数与出处:四阶段即 §2.1(单 path 联合轮廓)+ §2.6(波浪液面数学)+ §3(音效)三源合成;mid-point 换肤与「换肤解耦」原则同既有条目;
降级:reduce → 保留四段时序但替换为 opacity crossfade(运动被移除、信息保留,C39 精神);无 VT 环境 overlay 独立于 `startViewTransition` 照常播放(纯 overlay 方案天然不依赖 API)。

---

## 7. 增补条目建议(extras,均一手出处、站内无同名条目)

站内 entries 全目录(styles/color/motion/components 等)实查无 gooey / metaball / water / wave 相关条目(motion 目录 31 项逐名核对,§9 记录)。

1. **theme-metaball-bridge 液滴连接桥**:SATO metaball 单 path 公式(`handleLenRate 2.4 / v 0.5 / maxDist r1+r2×2.5`)做「元素靠近时膜颈融合、拉远断裂」的通用桥接件——可挂导航、按钮组、拖拽吸附;出处 varun.ca/metaballs(逐字代码)。
2. **theme-goo-filter Gooey alpha 阈值滤镜**:SVG `blur 10 + alpha 18/-7`(尖角版 `19/-9 + atop`)作为独立效果条目,含「只动 alpha 不动 RGB」的阈值原理与容器/出血/性能三诫;出处 CSS-Tricks Bebber 全文。
3. **theme-css-blobbing 纯 CSS 形状融合**:stage `contrast(20)` + 子元 `blur(15px)` 的无 SVG 通路,显式底色/高对比两前提;出处 CSS-Tricks Coyier 全文。
4. **theme-water-fill 注水指示**:文字/圆环内的波浪液面上升表达进度或当前「深度」;波浪双正弦叠加(§2.6)+ 纯 CSS 先例(fill-water-animation / Water-Wave-Text-Animation,星数低标注为技法旁证);与既有 progress-motion 条目的区别:以「液面高度」而非完成弧表达。

---

## 8. 签名巧思(10)与候选扩编清单

**签名巧思**
1. 圆形扩散主题切换的发射感来自「加速曲线 + 到最远角 hypot 半径」:500ms ease-in,圆从指尖出发(Chrome 官方配方,§1.1)。
2. 液面用**双正弦叠加、频率比 1 : 1.618**:拍效应让水面永不重复自己(Wikipedia 波群/干涉,§2.6)。
3. goo 阈值的本质是把 blur 后的 alpha 重新二值化:**只乘减 alpha 行(18/-7),RGB 行保持恒等**,颜色不糊(Bebber,§2.4)。
4. 带内容的 goo 用 `feComposite atop` 把原图盖回 goo 形状——矩形按钮的尖角融合不糊内容的唯一正解(fancy-goo,§2.4)。
5. 液滴溅起与落回是同一条公式的两面:距离 `≤ r1+r2×2.5` 膜接通、超过即断——一次采样同时描述流出与飞溅(SATO/varun,§2.1)。
6. marching squares 的鞍点要用**格心均值**消歧,否则液面在对角接触处诡异地断开(Wikipedia,§2.2)。
7. 滴水声 = 正弦振荡器频率 exponentialRamp 下滑 + 增益指数衰减;水花 = MDN 官方白噪声 buffer + 滤波器频率包络上扫(Sonoport/MDN,§3.1)。
8. 深↔浅主题的音高差有物理根:**Helmholtz 公式腔体体积在分母**——深水=大腔=低频,浅水=小腔=高频(Wikipedia,§3.2)。
9. 湍流液缘不必重算 path:把平滑液面过一层 `feTurbulence+feDisplacementMap`,MDN 示例参数(0.05/2/scale50/RG)按数量级缩放即得毛边(MDN,§2.5)。
10. 熔断三保险:无 API 直切、reduce 降 crossfade、`ready.reject` catch——任何一层失败界面都停在换肤后的正确状态(§1.1 + 既有条目惯例)。

**候选扩编清单(3–5)**
1. **液态标签指示器**:tab 指示块以 goo 融合在项间「流」动(先例 GooeyTabbar/KYGooeyMenu,iOS 系,需 Web 移植验证);
2. **拖拽粘连气泡**:拖动元素与原位之间拉出 metaball 膜,松手回弹断裂(先例 KYCuteView);
3. **页面级 liquid swipe**:波浪掩模页面滑动(MPA 下与跨文档 VT 结合的可行性未验证;先例 Cuberto/liquid-swipe 家族);
4. **metaball 加载环**:goo 滤镜下的多球融合 loading(loader 类,轻量场景);
5. **液面高度即主题深度**:以「水位」表达主题档位(浅/中/深三档主题的连续切换隐喻),衔接 theme-water-fill。

---

## 9. 测试与未证实记录

**本会话实际运行的检查**
- URL 状态码批量探测(curl `-s -o /dev/null -w "%{http_code}" -L`):web.dev/articles/view-transitions=404、web.dev/view-transitions/=404、developer.chrome.com/blog/view-transitions=404、chrislowis.co.uk 三变体=404、jakearchibald.com/2024/view-transitions-for-all/=404、css-tricks.com/shape-blobbing-css/=200、developer.chrome.com/docs/web-platform/view-transitions/theme-toggle=404、MDN `@view-transition` 页=200、cuberto.com=200、gooey-react.netlify.app=200;
- MDN BCD JSON 两端点 curl 抓取并逐版本读取(§1.4);
- GitHub API 三组仓库搜索(gooey / liquid swipe / water wave css),星数与描述逐条读取(§4);
- 站内条目全目录核对:`ls src/content/entries/*`(styles/color/motion/components 四目录全列,§7 无重名);
- **内嵌浏览器探针**(Chromium 152.0.7977.130 / Electron 44.7.0,UA 实读):本地 HTTP 服务 + 探针页(PLAIN/GOO/BROKEN 三按钮 + `#goo` 滤镜)。结果:`typeof document.startViewTransition === "function"`,文档 visible、hasFocus=true,但**最小过渡探针 `document.startViewTransition(()=>{})` 的 `t.ready` 恒拒绝 `InvalidStateError: Transition was aborted because of invalid state`,`t.finished` 正常 resolve**——该嵌入环境强制跳过视图过渡,三种触发方式(Playwright locator 点击、CUA 坐标真实点击、`dispatchEvent` 合成事件)均无法获得进行中的过渡帧。**结论:VT 伪元素上的 `filter:url(#goo)` / `mask` 视觉实证未完成,标注未证实**;探针页与本地服务已清理(临时目录已删、服务进程已终止、浏览器标签页已关闭)。此检查需在独立 Chrome 上复跑。
- 逐字引用均来自本会话抓取的页面正文;抓取失败/404 的来源(Sonoport 所引 Chris Lowis 原文、Codrops《Creative Gooey Effects》实测 404、NoiseHack 404)一律未作为论据使用。

**明确未证实清单**
1. `filter: url(#svg)` / `mask` 写在 `::view-transition-*` 伪元素上是否生效(官方无文档 + 本机 VT 被跳过);
2. 2026 年 Safari 对 DOM 元素套 SVG 滤镜的支持现状(Bebber 2015 告诫已过时,未复测);
3. 「dark = low pitch」跨模态对应的感知文献(未抓到原文);
4. `navigator.getAutoplayPolicy` 各引擎覆盖面(MDN 未给矩阵,未核 BCD);
5. 网页端大厂产品的「液体主题切换」公开实现(未找到可打开且确定的先例,§4)。
