# 21d · 指针、图像、氛围与文字特效专项扩编调研(三批合并)

> 调研日期:2026-11-27/28。方法:站内现状以 `uiux-atlas/scripts/verify-entries.mjs`(19361 字节,2026-11-26 版)为权威清单只读核对;外部证据全部为**本会话实际打开**的一手页面(组件注册表 JSON 源码、Codrops、CSS-Tricks、MDN、GitHub 仓库),抓取缓存存于 `.scratch-design-study/21d-fetch/`。本报告不修改 uiux-atlas 仓库任何文件。
> 范围:指针与光标 / 图像悬停特效 / 氛围背景 / 文字特效。站内检索(对 19 份既有调研报告 `out/design-study/01~19` 全文 grep)显示:gooey、粒子、彩带、网格动效、遮罩揭示、解码乱码、沿路径文字、模糊揭示等主题**命中 0~2 次**且多为一句话提及——确认为本轮扩编空间。

---

## 0. 站内「已有 / 缺失」对照

### 0.1 已有(本批相关,勿重复立项)

| 站内条目(verify-entries.mjs 行号) | 覆盖内容 | 与本批的关系 |
|---|---|---|
| `motion/magnetic-hover`(97 行)| 磁吸按钮:距离判定 + lerp 0.15 + rAF | **本批光标条目必须注明区别**:磁吸是「元素被吸向指针」,自定义光标是「替身层跟随指针」;两者可组合但语义不同 |
| `motion/kinetic-typography`(105 行)| 可变轴动画 + 逐字上升 stagger 40ms/600ms(Inter Variable)| 本批逐字揭示条目要与之区分:kinetic 是「上升+字重」,本批是「mask 裁切揭示 + blur 柔焦」两条新路线 |
| `type/variable-fonts`(125 行)| wght/opsz 静态取值、fvar 机制 | 本批可变轴条目的区别:variable-fonts 是「按需取值」,本批是「指针距离/滚动驱动轴连续插值」 |
| `materials/specular-highlight` | 静态顶缘高光 + pointer 光斑(radial 渐变随指针)| spotlight 条目与其区别:specular 是「材质受光语义」,spotlight-card 是「卡片 hover 聚光 + 边缘 rim + 颗粒」完整组件形态 |
| `materials/blend-modes` | mix-blend-mode 16 模式机制 | 本批差值光标 = blend-modes 的 difference 值在指针层的应用,区别在「跟随指针的反色替身」 |
| `materials/filter-functions` | filter 函数族(含 blur 恒等点)| 本批模糊揭示条目复用其 blur 语义,但落地为文字入场编排 |
| `materials/aurora-gradient` / `grain-gradient` | 极光渐变 / feTurbulence 噪点 | 氛围条目需避开重复:点阵/网格/粒子是**图形层**,不是渐变层 |
| `motion/scroll-driven-animations` / `parallax` | CSS 滚动时间轴 | 本批滚动驱动文字(ScrollVelocity 等)应引用其作为基础而非重复立项 |
| `motion/stagger-orchestration` | Motion 容器 stagger | 逐字揭示条目引用其编排语义 |
| `type/display-typography` | 展示级排版三件套 | 文字特效条目挂在其扩展面 |
| `materials/glass-text` / `chromatic-edge` | feDisplacementMap 文字透镜 / 色散边 | 悬停扭曲条目引用其滤镜基础,区别在「网格位移场 + 指针交互」 |

### 0.2 缺失(本批 18 个候选,全部站内无条目)

**指针与图像(8)**:自定义光标(弹簧跟随/差值混合)、gooey 粘滞滤镜、WebGL 流体光标、指针聚光卡、悬停透镜、三维倾斜+眩光卡、图像拖尾、悬停网格扭曲。
**氛围(5)**:跑马灯/无限列表、彩带庆祝、氛围粒子场、点阵/网格互动背景、边框光束家族。
**文字(5)**:逐字遮罩揭示+模糊揭示、解码乱码、渐变流光、可变轴随指针/滚动伸缩、沿路径文字。

> 注:调研报告 `05-reusable-code.md`(2026-11-21)曾研究过 SpotlightCard/Marquee/BorderBeam/BlurText 等 react-bits 组件,但**站内均未立项**;本批将其升级为候选并补齐一手核验(react-bits 注册表现为 221 个组件、52,819★)。

---

## §A 指针与图像(候选 1–8)

### A1 · 自定义光标(弹簧跟随 + 差值混合)custom-cursor-follow —— 候选 #1
**概念**:用替身层替代原生光标:一个 fixed 定位的元素逐帧跟随指针(弹簧插值),可带速度相关旋转与按压缩放;差值混合变体让替身以 `mix-blend-mode: difference` 渲染,经过任何底色时自动反色。
**实现配方 [R]**:
- **门控与降级**:Magic UI SmoothCursor 源码(registry JSON 实抓 `magicui/smooth-cursor.json`)用媒体查询 `"(any-hover: hover) and (any-pointer: fine)"` 决定是否启用,并在 `pointermove` 里 `if (!isTrackablePointer(e.pointerType)) return`(排除 touch)。弹簧参数官方默认 `{ damping: 45, stiffness: 400, mass: 1, restDelta: 0.001 }`;旋转弹簧另调 `{ damping: 60, stiffness: 300 }`,缩放弹簧 `{ stiffness: 500, damping: 35 }`。
- **速度旋转**:SmoothCursor 逐帧算 `velocity = (cur - last) / deltaTime`,`speed > 0.1` 时 `angle = atan2(vy, vx) * 180/PI + 90`,并对角差做 ±180 归一累积。
- **差值混合**:替身层 `mix-blend-mode: difference`(MDN mix-blend-mode 页 2026-11-27 实抓:16 个命名模式,difference 属于 per-component 混合;Baseline widely available since 2020-01;`plus-lighter` 注记说明交叉淡化场景)。站内 `materials/blend-modes` schema 已核验 Compositing 1 §10.1 全部 16 值。纯 CSS 零依赖版:`body { cursor: none }` + 替身 div `position: fixed; inset-inline-start: var(--x); inset-block-start: var(--y); mix-blend-mode: difference; pointer-events: none`。
- **hover 语义替身**(可选):Magic UI Pointer 源码(`magicui/pointer.json` 实抓):进入父容器时 `parentElement.style.cursor = "none"`,替身 `pointer-events-none fixed z-50` + `translate(-50%,-50%)`,AnimatePresence 缩放进出。
**真实用例**:Magic UI SmoothCursor/Pointer 官方注册表组件(实抓);Codrops 2026-11-12 案例研究《Hear It Before You Read It: The Making of DKTON》正文目录可见(声音驱动站,用 GSAP 重交互,检索页实抓标题)。获奖站点用例具体 URL 本轮未逐站打开核验——**标注:未证实,立项时补**。
**可参数化建议**:`stiffness`(100–600,默认 400)、`damping`(20–80,默认 45)、`blend`(enum: none/difference/exclusion)、`scaleOnPress`(number 0.6–1.4)、`rotateOnVelocity`(bool)。降级:`(any-hover: none)` 与 `prefers-reduced-motion` 下不隐藏原生光标(替身层 display:none)。
**与 magnetic-hover 的区别(必须注明)**:磁吸是**被交互元素**向指针位移(吸引半径内),光标条目是**替身层**向指针位移;前者改元素 transform,后者改 fixed 层;磁吸服务于「可点预告」,光标服务于「品牌一致性 + 反色可读」。

### A2 · Gooey 粘滞滤镜 gooey-cursor-filter —— 候选 #2
**概念**:多个相邻元素(光标点、导航药丸、按钮液滴)经「模糊 + alpha 对比度拉伸」融合成一坨粘液,靠近即粘连、分开即拉丝。两条实现路线:SVG 滤镜(零依赖)与 WebGL SDF(高质量)。
**实现配方 [R]**(全部一手核验):
- **经典 SVG 滤镜**:CSS-Tricks《The Gooey Effect》(Lucas Bebber,2015-02-04,全文实抓)给出权威配方:
  ```html
  <filter id="goo">
    <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur"/>
    <feColorMatrix in="blur" type="matrix"
      values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" result="goo"/>
    <feBlend in="SourceGraphic" in2="goo"/>
  </filter>
  ```
  alpha 行 `18 -7`:alpha×18 后减去 7×255,即只拉 alpha 对比、不动 RGB。**锐边变体(fancy-goo)**:矩阵 `0 0 0 19 -9` + `<feComposite in="SourceGraphic" in2="goo" operator="atop"/>`。注意事项(原文):滤镜要挂**容器**而非元素;容器要留出血边防 artifact;大面积应用代价高。
- **WebGL SDF 路线**:react-bits GooeyNav(registry JSON 实抓,deps=0)用 WebGL2(`#version 300 es`)片元着色器实现:`sdPill()` 有符号距离函数 + `blend()` 粘合函数(`h = clamp(0.5 + 0.5*(b.w-a.w)/k, 0, 1)`),活动药丸「碎成 goo 流向你点的那一项」,含 MAX_DROPS=32 液滴物理;CSS 变量层 `--gn-pad:6px --gn-gap:4px --gn-x:16px --gn-y:9px`,框架玻璃卡用 `backdrop-filter: blur(20px) saturate(1.6)`。
**真实用例**:GooeyNav 官方 demo(react-bits.dev);CSS-Tricks 文内 Lucas Bebber CodePen gooey menu。SVG 滤镜方案被广泛使用(该文自 2015 年为事实标准配方)。
**可参数化建议**:`stdDeviation`(dimension 2–14,默认 10)、`alphaGain`(number 14–24,默认 18)、`alphaBias`(number -5 ~ -9,默认 -7)、`composite`(enum: blend/atop)。降级:SVG filter 不支持时直接展示原元素(feBlend 缺失也不破坏布局);`prefers-reduced-motion` 下关闭液滴飞散动画。
**可行性**:SVG 路线零依赖 = 高;WebGL SDF 路线 = 中(需 WebGL2,无外部库)。

### A3 · WebGL 流体光标 fluid-cursor-splash —— 候选 #3
**概念**:指针作为注入源,驱动一个 GPU Navier-Stokes 流体模拟(速度场 + 染料场),光标划过留下涡流与彩墨。
**实现配方 [R]**:
- **上游出处**:PavelDoGreat/WebGL-Fluid-Simulation(GitHub 实抓:16,900★,MIT,README 引用 NVIDIA GPU Gems ch.38《Fast Fluid Dynamics Simulation on the GPU》、mharrys/fluids-2d、haxiomic/GPU-Fluid-Experiments),主题标签 fluid/gpu/navier-stokes/simulation/webgl。
- **react-bits 移植**:SplashCursor(registry JSON 实抓,deps=0,自包含 WebGL2)暴露参数 `colors/rainbow/colorSpeed/intensity/size/force/swirl/trail/momentum/shading/glow/quality/clickSplash/intro/contained`;画质档 `low: {sim:64, dye:512, iterations:10}`、`medium: {sim:96, dye:1024, iterations:16}`、`high: {sim:128, dye:1440, iterations:20}`;Bloom:`BLOOM_RESOLUTION 256 / ITERATIONS 4 / THRESHOLD 0.3 / KNEE 0.7`。双缓冲 FBO(`read/write/swap`)做速度与染料的 ping-pong。
**真实用例**:paveldogreat.github.io/WebGL-Fluid-Simulation 官方 demo;react-bits SplashCursor。该模拟是历年 Awwwards 提名站点的常见指针层(具体获奖站 URL 未核验——**标注:未证实**)。
**可参数化建议**:`simRes`(64/96/128)、`dyeRes`(512/1024/1440)、`force`(number)、`dissipation`(trail)、`colorMode`(enum: rainbow/mono/brand)。**谨慎项**:常驻 rAF + GPU,须 IntersectionObserver/`document.hidden` 门控与移动端降级(react-bits 用 quality 档);reduced-motion 下改为纯静态色场或关闭。

### A4 · 指针聚光卡 spotlight-card —— 候选 #4
**概念**:卡片内一层径向聚光跟随指针;光斑带上叠颗粒噪点、边缘再亮一圈 rim;邻近卡片也微微被「照亮」(proximity)。
**实现配方 [R]**(react-bits SpotlightCard registry JSON 实抓,deps=0):
- **渐变停靠点公式**:`core = (1 - soft) ** 1.5 * 0.85`,然后 15 个停靠点做 smoothstep + 高斯余辉混合:`glow = Math.exp(-4.6 * g*g) * (1 - g**6)`(`SpotlightCard.tsx` falloff 函数)。**没有硬圆边**是关键巧思。
- **默认值**:`intensity 0.15`、`spotlightSize 240px`、`softness 0.7`、`borderGlow 0.6`、`proximity 80px`、`smoothing 0.3`、`shape: circle|beam`;暗主题 token `surface #111111 / border rgba(255,255,255,0.08) / shadow 0 24px 48px -24px rgba(0,0,0,0.6)`;亮主题 fill×0.28。颗粒:`feTurbulence fractalNoise baseFrequency 0.85 numOctaves 2` 的 160×160 data-URI,`mix-blend-mode: overlay`。
- **rim/边框结构**:CSS 用双 mask 挖空(`mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)`;`padding: 1px`)——与站内 `halo-glow-border` 条目的「环=双 mask 挖空」配方同源(17-frontier-materials.md §5 已核验)。
- Magic UI MagicCard(`magicui/magic-card.json` 实抓)是同族:gradient 模式 `radial-gradient(200px circle at mouseX mouseY, #9E7AFF, #FE8BBB, var(--color-border) 100%)` 挂 border-box(双背景 border 渐变法),orb 模式光球弹簧 `{stiffness:250, damping:30, mass:0.6}`,并处理窗口 blur/visibilitychange 复位。
**真实用例**:react-bits.dev SpotlightCard(52.8k★ 库);Magic UI Magic Card;调研 05 §1.1 已做注册表级核验(`reactbits.dev/r/SpotlightCard-JS-CSS.json`,2026-11-21 实抓)。站内尚无条目。
**可参数化建议**:`size`(120–480)、`intensity`(0–0.4)、`softness`(0–1)、`proximity`(0–200)、`grain`(0–1)、`shape`(circle/beam)。与 `specular-highlight` 的区别:specular 是材质受光(有假想光源),spotlight 是 hover 交互光(离开即灭)。

### A5 · 悬停透镜 lens-magnifier —— 候选 #5
**概念**:圆形遮罩内放一份放大版内容,遮罩中心跟随指针——「放大镜看细节」。
**实现配方 [R]**(Magic UI Lens registry JSON 实抓,deps=motion):
- 结构:遮罩 `mask-image: radial-gradient(circle (lensSize/2)px at x px y px, black 100%, transparent 100%)`;内层 `transform: scale(zoomFactor)` 且 `transformOrigin: x px y px`——**缩放原点与遮罩中心同点**是成像正确的关键。
- 官方默认:`zoomFactor 1.3`、`lensSize 170`、`duration 0.1`、`lensColor black`;`zoomFactor < 1` 抛错(物理正确);`isStatic`/`defaultPosition` 支持固定演示位;Escape 键退出、`role="region"` + `ariaLabel` + `tabIndex={0}` 键盘可达。
- 入退场:`opacity 0→1, scale 0.58→1`(入场)/ `0.8→0`(退场)。
**真实用例**:Magic UI Lens 官方 demo;商品图细节查看是电商常见交互(站内无条目)。站内 `materials/glass-text` 的 feDisplacementMap 透镜是「字形扭曲」;本条是「真放大」,不是扭曲。
**可参数化建议**:`zoom`(1.1–2.5,默认 1.3)、`diameter`(80–400,默认 170)、`chrome`(ring/handle/none)。降级:不支持 mask-image 的环境改 `clip-path: circle()`;触屏改为双指捏合或点击切换。reduced-motion 下去掉缩放过渡只保留位置移动(位置移动是输入反馈,允许)。

### A6 · 三维倾斜 + 眩光卡 tilt-glare-card —— 候选 #6
**概念**:指针位置映射为卡片 rotateX/rotateY(透视),同时内层元素按 depth 做反向视差、表面按指针位置投眩光。
**实现配方 [R]**(react-bits TiltedCard registry JSON 实抓,deps=0):
- **真实弹簧积分器**(不是 CSS transition):`step(state, key, target, omega, zeta, dt)` 用半隐式欧拉,子步长 `1/240s`:`v += (ω²(target - x) - 2ζω·v)·h; x += v·h`,静置判据 `|Δ|<0.001 && |v|<0.01`。这是站内 `motion/spring-integrator` 条目(公式批)的工程化落地案例。
- **官方默认**:`rotateAmplitude 12`(deg)、`scaleOnHover 1.05`、`smoothness 0.6`、`glare 0.5`、`parallax 1`;图层视差 `translate3d(px × depth × 1px, py × depth × 1px, 0)`;眩光层 `radial-gradient(farthest-corner circle at var(--tc-gx) var(--tc-gy), rgba(255,255,255,…), transparent)`;影子层 `filter: blur(20px)` 独立元素;支持 `perspective` 自定义、flipOnClick(rotateY 180°)。
- **纯 CSS 眩光带**(无 JS 路线):Magic UI GlareHover(`magicui/glare-hover.json` 实抓):`::before` 渐变 `linear-gradient(var(--gh-angle), transparent 60%, var(--gh-rgba) 70%, transparent, transparent 100%)`,`background-size: var(--gh-size)%`,`background-position` 从 `-100%_-100%` 过渡到 `100%_100%`,默认 `angle -45° / size 250% / duration 650ms / opacity 0.5 / blend screen`;playOnce 模式 hover 才开 transition。react-bits GlareHover(CSS 版)是同配方 + rim 层(mask 挖空 1px 边),光带方向**随指针移动方向**。
**真实用例**:react-bits TiltedCard/GlareHover;Magic UI Glare Hover;调研 05 §1.6 已核验注册表(2026-11-21)。与 magnetic-hover 区别:磁吸是位移,tilt 是透视旋转;两者可叠加但参数面不同。
**可参数化建议**:`amplitude`(0–20deg,默认 12)、`perspective`(400–1600px,默认 1000)、`glareOpacity`(0–0.8)、`glareAngle`、`parallaxDepth`(0–3)、`springOmega/Zeta`(或暴露 smoothness 0–1 映射)。降级:触屏/键盘不倾斜,直出平面 hover;`prefers-reduced-motion` 关闭旋转只留静态层级。

### A7 · 图像拖尾 image-trail —— 候选 #7
**概念**:指针移动时按距离阈值在轨迹上撒图像,每张做一次入场弹跳后消散——Brutalist 站点标志交互。
**实现配方 [R]**:
- **Codrops 一手**:《Image Trail Effects》(2019-08-07)与《Ideas for Image Motion Trail Animations》(2023-10-18,均 tympanus.net 实抓,作者 Manoela Ilic)——2023 文确认「若干年前首次分享后,该效果持续被有趣的设计采用」,演示含 spin(方向改变触发旋转)、persistent(轨迹留驻)、clip-path 切片 demo8(警告:切片太多会建太多层拖慢)。
- **react-bits ImageTrail**(registry JSON 实抓,deps=gsap@^3.13.0):核心判定 `Math.hypot(mouse.x - last.x, mouse.y - last.y) > threshold` 才 spawn;官方默认 `size 190px / aspectRatio 1.1 / radius 15 / threshold 80 / lifetime 0.4 / exitScale 0.2 / alignToMotion false`;插值 `cache = lerp(cache, mouse, 0.1)`;spawn 时 `angle = atan2(dy,dx)*180/PI`,±180 归一旋转;出场 `gsap.to(el, {duration:0.4, ease:'power4', opacity:0, scale:exitScale})`;`prefers-reduced-motion` 查询命中时**不 spawn**。z-index 自增管理、IntersectionObserver 级门控。
**真实用例**:Codrops 两篇官方 playground;react-bits 官方 demo。采用面广(Codrops 2023 文自证)。
**可参数化建议**:`threshold`(40–200,默认 80)、`pool`(图池数量)、`lifetime`(0.2–1)、`alignToMotion`(bool)、`variance`(尺寸抖动)。降级:reduced-motion 不撒图;触屏 touchmove 也可用(源码显式支持,passive listener)。

### A8 · 悬停网格扭曲 hover-distortion —— 候选 #8
**概念**:图片被切成网格块,指针经过时块被推/拉/旋出位移场,松手回弹归位;着色器里可顺带做 RGB 分离采样。
**实现配方 [R]**(react-bits GridDistortion registry JSON 实抓,deps=0,WebGL2):
- 片元着色器双采样:`fieldAt(ivec2(floor(g)))`(块状硬场)与 soft 双线性插值场(`f*f*(3-2f)` smoothstep)按 `uSoftness` 混合;色散采样 `spread = uChroma * 0.35`,R/G/B 三通道分别按 `uv - shift*(1±spread)` 采样(与站内 `chromatic-edge` 的「红蓝错位」同源思路,但在 GPU 内)。
- **官方默认**:`grid 15 / radius 0.18 / strength 0.15 / relaxation 0.96 / softness 0 / chroma 0`;三模式 `drag | push | swirl`。
- 无 WebGL 路线:站内 `materials/glass-text` 已核验 SVG `feDisplacementMap`(MDN)可做静态位移;Codrops《Typography That Leaves a Trace》(2026-10-13,检索页实抓标题)证明 distortion 类效果是当前活跃教程主题。
**真实用例**:react-bits GridDistortion 官方 demo。WebGL 悬停扭曲在获奖作品集中常见(具体获奖站未逐站核验——**标注:未证实**)。
**可参数化建议**:`grid`(8–24)、`strength`(0.05–0.4)、`radius`(0.1–0.4)、`mode`(drag/push/swirl)、`chroma`(0–0.5)。降级:WebGL2 不可用时直出原图(feDisplacementMap 方案作为 Chromium-only 增强);reduced-motion 直出原图。

---

## §B 氛围(候选 9–13)

### B1 · 跑马灯 / 无限列表 marquee-infinite —— 候选 #9
**概念**:内容组复制 N 份,组间以恒定速度平移,平移量恰好等于「一组内容 + 一个间隙」实现零跳变循环;滚动速度联动变体随滚动快慢加速/反向。
**实现配方 [R]**(全部实抓):
- **Magic UI Marquee**(`magicui/marquee.json`):结构 `flex gap-(--gap) overflow-hidden [--duration:40s] [--gap:1rem]`,内层 `repeat 4` 组;keyframes 官方值 `from translateX(0) → to translateX(calc(-100% - var(--gap)))`(纵向 translateY 同型);`pauseOnHover → group-hover:[animation-play-state:paused]`;`reverse → animation-direction:reverse`。**接缝公式**就是 `-(100% + gap)`,零 JS。
- **react-bits LogoLoop**:官方默认 `speed 120(px/s) / direction left / gap 32 / scaleOnHover false`;速度暂停态 `pausedSpeed`;ResizeObserver 重算份数。
- **滚动速度联动**:react-bits ScrollVelocity(deps=motion):`velocityFactor = sign × min(5, |v|/1000 × 5)`,平滑弹簧 `{damping:50, stiffness:400}`,`baseVelocity` 反向行交替(`index % 2 !== 0 ? -velocity : velocity`);自带 numCopies = `max(3, ceil(cw/bw) + 2)` 的自适应复制数、IntersectionObserver + visibilitychange 双门控、PRM 检测。Magic UI ScrollBasedVelocity(`magicui/scroll-based-velocity.json` 实抓)是同族。
- **列表形态**:Magic UI AnimatedList(`magicui/animated-list.json`):条目 spring `{stiffness:350, damping:40}`,初始 `scale 0 → 1, originY 0`,按 `delay 1000ms` 逐条揭示。
**真实用例**:Magic UI Marquee 官方文档与调研 04 记载的画廊惯例「双层反向 marquee + `mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)` 两端渐隐」(04-galleries-trends.md §4.6,来源 magicui docs);Codrops 2026-04-10 案例《The Exat Microsite》(检索页实抓)是文字展示站重度使用动态排版的实例。站内无条目。
**可参数化建议**:`duration`(20–80s,默认 40)、`gap`、`direction`(row/col/reverse)、`pauseOnHover`、`velocityReactivity`(0–2)、`edgeFade`(bool)。**A11y 关键**:跑马灯内容必须对读屏只读一份(`aria-hidden` 副本 + 单份 sr-only);PRM 下 `animation-play-state: paused` 但内容仍可见(react-bits/magic ui 均如此);`prefers-reduced-motion` 演示须有「查看全部内容」替代路径。
**与站内 kinetic-typography 区别**:kinetic 是标题级文字动效;marquee 是内容流装置。与 stagger-orchestration 区别:marquee 是恒速循环,不是一次性编排。

### B2 · 彩带庆祝 confetti-burst —— 候选 #10
**概念**:完成动作(提交成功/解锁成就)时喷出彩纸粒子,重力 + 衰减物理。
**实现配方 [R]**(canvas-confetti GitHub README 实抓,12.9k★,catdad/canvas-confetti,ISC):
- 官方默认:`particleCount 50 / angle 90 / spread 45 / startVelocity 45 / decay 0.9 / gravity 1 / ticks 200 / scalar 1 / zIndex 100 / origin {x:0.5,y:0.5}`;`shapes` 支持 square/circle/star 混合(`['circle','circle','square']` 三分之二圆);`confetti.shapeFromPath({path})` 自定义形(Path2D 需求,矩阵算一次缓存);`confetti.shapeFromText({text:'🍍', scalar:2})` emoji 彩纸(光栅化,创建时定形)。
- **Reduced Motion**:README 专节「please confetti responsibly」——`disableForReducedMotion: false` 默认关,建议开启(PRM 下 promise 立即 resolve)。
- **实例化**:`confetti.create(canvas, { resize:true, useWorker:true })` 限定区域 + Worker 渲染;Magic UI Confetti 包装(`magicui/confetti.json` 实抓,deps=canvas-confetti)即用此形态,`ConfettiButton` 以 `origin = rect中心 / window.innerWidth|Height` 归一化发射点。
**真实用例**:canvas-confetti 官方 demo(catdad.github.io/canvas-confetti);Magic UI Confetti。被大量 SaaS 用于完成时刻(具体产品名单未核验——**标注:未证实**)。
**可参数化建议**:`particleCount`(10–200)、`spread`、`startVelocity`、`gravity`、`colors`(brand palette)、`shapes`、`origin`(跟随触发元素)。**设计约束**:只用于真正的高峰时刻(站内 `principles/peak-end-rule` 条目正是其理论依据——结尾体验塑造记忆)。

### B3 · 氛围粒子场 ambient-particles —— 候选 #11
**概念**:背景一层缓慢漂移的微粒;指针像磁石一样按「视差系数」推拉粒子;可加星座连线与闪烁。
**实现配方 [R]**(两条路线都实抓):
- **零依赖 canvas 2D**:Magic UI Particles(`magicui/particles.json`,deps=0):官方默认 `quantity 100 / staticity 50 / ease 50 / size 0.4 / color #ffffff / vx 0 / vy 0`;粒子结构 `{x,y,translateX,translateY,size,alpha,targetAlpha,dx,dy,magnetism}`;指针位移按 `staticity` 缩放换算成视差目标,`ease` 为逐帧插值系数;DPR 感知 + 200ms 防抖 resize。
- **WebGL 路线**:react-bits Particles(deps=0,自包含):默认 `particleCount 200 / speed 0.1`,GLSL 里 `shimmer = clamp(vColor + uShimmer*0.2*sin(uv.yxx + uTime + vSeed*6.28)…)` 做闪烁,星座连线按 `dx*dx+dy*dy` 距离平方判定,hoverRadius 控制指针影响半径。
- **流星变体**:Magic UI Meteors(`magicui/meteors.json`):纯 CSS keyframes `rotate(var(--angle)) translateX(-500px)`,默认 `number 20 / angle 215 / duration 2–10s 随机 / delay 0.2–1.2s`;头 `size-0.5 rounded-full shadow-[0_0_0_1px_#ffffff10]` + 尾 `h-px w-12.5 bg-linear-to-r from-zinc-500 to-transparent`。
**真实用例**:Magic UI Particles demo(官方文档「add depth, movement, and interactivity」);react-bits Particles demo。**性能红线**(调研 05 §2 已记录):点阵/粒子变大时不要逐 `<circle>` 动画——几百个 motion 元素会卡;用 canvas/WebGL 或静态 + 局部 glow。
**可参数化建议**:`quantity`(40–300)、`staticity`(视差强度)、`ease`、`connections`(星座开关与距离)、`twinkle`。降级:PRM 下静态散布不动画;`document.hidden` 停 rAF。

### B4 · 点阵 / 网格互动背景 dot-grid-bg —— 候选 #12
**概念**:SVG pattern 点阵/网格打底;互动变体让指针扫过的格子亮起并缓释,或让点阵被指针「拨动」成 jelly。
**实现配方 [R]**(全部实抓):
- **SVG pattern 骨架**:Magic UI GridPattern(`magicui/grid-pattern.json`,deps=0):`<pattern width 40 height 40 patternUnits userSpaceOnUse><path d="M.5 height V.5 H width">` + `fill gray-400/30 stroke gray-400/30`;`squares` 属性可点亮指定格。
- **互动格**:Magic UI InteractiveGridPattern(实抓):逐 `<rect>` hover,`transition-all duration-100 ease-in-out not-[&:hover]:duration-1000`——**进入 100ms、离开 1000ms 的不对称时长**是「点亮缓释」手感的关键数值。
- **动画格**:Magic UI AnimatedGridPattern:随机 `numSquares 50` 块在格位间闪烁漂移,`maxOpacity 0.5 / duration 4s / repeatDelay 0.5s`。
- **发光点**:Magic UI DotPattern glow 模式:每点 `opacity [0.4→1→0.4] + scale [1→1.5→1]`,随机 `delay 0–5s / duration 2–5s`。
- **WebGL jelly 点阵**:react-bits DotGrid(deps=0):默认 `gap 18px`,顶点属性带 motion,指针速度 `vx=(x-pointer.x)/elapsed`,弹簧 `stiffness=ω² / damping=2ζω`,点击激波;DotField/CursorGrid/GridMotion/RippleGrid/GridScan 同族(WebGL2)。
**真实用例**:Magic UI 全家族 demo;调研 04 记载 Webflow 2026 趋势文把「dot grid + 节点连线」列为 infinite canvas 趋势(04-galleries-trends.md §"Webflow 2026",来源 webflow.com/blog/web-design-trends-2026)。
**可参数化建议**:`cell`(8–48px)、`interactive`(none/lit/jelly)、`glow`、`maxOpacity`。降级:PRM 下静态点阵;互动格是 hover 反馈,PRM 保留颜色变化、去掉抖动。

### B5 · 边框光束家族 border-beam-family —— 候选 #13
**概念**:1px 边框上跑一段渐变光斑;变体:沿矩形边框(offset-path)、沿任意路径(节点连线)、噪声边(shine)。
**实现配方 [R]**(全部实抓):
- **Magic UI BorderBeam**:外层双 mask 挖空 `mask-[linear-gradient(transparent,transparent),linear-gradient(#000,#000)] mask-intersect [mask-clip:padding-box,border-box]` + `border-(length:--border-beam-width) border-transparent`;内层光斑 `aspect-square, width 50`,`**offsetPath: rect(0 auto auto 0 round 50px)**` + `offsetDistance 0%→100%`,`repeat Infinity, ease linear, duration 6s`,`**delay: -delay**`(负延迟让多道光束首帧即在场,调研 05 巧思 7 已核验同款);默认 `colorFrom #ffaa40 / colorTo #9c40ff / borderWidth 1`。MDN offset-path 的 `rect()` 基本形状是 2024 年新增能力,`round` 圆角语法同源。
- **AnimatedBeam**(节点连线,实抓):SVG `<path d="M startX,startY Q 控制点 endX,endY">`(二次贝塞尔,控制点 y = startY - curvature),双层 path:底层 `pathOpacity 0.2` 灰、上层 `stroke url(#gradient)`;`motion.linearGradient` 以 `gradientUnits="userSpaceOnUse"` 动 x1/x2(10%→110%),`ease [0.16,1,0.3,1]`(expo-out),ResizeObserver 重算端点。
- **ShineBorder**(噪声边,实抓):`--border-beam-width` 同型;内容为 feTurbulence 噪声纹理循环。
- **LightRays**(光束氛围,实抓):`count 7 / color rgba(160,210,255,0.2) / blur 36 / speed 14 / length 70vh`;每条 ray `left 8–92% / rotate ±28° / width 160–320px / swing 0.8–2.6`,opacity `[0→intensity→0]` + rotate 摇摆,`mix-blend-screen + blur(var(--light-rays-blur))`。
**真实用例**:Magic UI 三件套 demo;调研 04 §"渐变收缩为线"记载 2026 趋势「1px 渐变描边/流光边缘被组件化」(来源 magicui docs)。站内 `halo-glow-border` 是静态环,本条目是**动态巡边**,需注明区别。
**可参数化建议**:`beamWidth`(1–3px)、`duration`、`colorFrom/To`、`delay`(负值错相)、`reverse`、`initialOffset`。降级:`prefers-reduced-motion` 下 `animation: none; opacity: 0`(装饰光直接关,调研 05 同规则)。

---

## §C 文字(候选 14–18)

### C1 · 逐字遮罩揭示 + 模糊揭示 char-blur-reveal —— 候选 #14
**概念**:标题按字符/单词拆分,两条揭示路线:① mask 裁切(字符藏在 overflow 容器里升起);② 柔焦(从 blur + 位移到清晰)。与站内 kinetic-typography 的「上升 + 字重轴」互补。
**实现配方 [R]**:
- **GSAP SplitText**(gsap.com/docs/v3/Plugins/SplitText/ 全文实抓,v3.13 大重写):`SplitText.create(".split", { type:"words, chars", mask:"lines", autoSplit:true, onSplit(self){ return gsap.from(self.words, {duration:1, y:100, autoAlpha:0, stagger:0.05}) } })`;官方最小示例 stagger **0.05s**。特性:`aria:"auto"`(容器 aria-label + 子元素 aria-hidden)、`mask`(visibility:clip 包裹层)、`autoSplit`(字体加载/宽度变化自动重拆并同步动画)、`propIndex`(`--word: 3` CSS 变量)、`deepSlice`、`prepareText`(中文等无空格语言的断词口子)。react-bits SplitText(deps=gsap + @gsap/react)是 useGSAP 包装,默认 `delay 50ms / threshold 0.1`。
- **模糊揭示**:react-bits BlurText(deps=motion):默认 `blur 10(px) / delay 200ms / threshold 0.1 / direction top`,逐词 `filter: blur(10px)→0 + translate` 揭示;Magic UI BlurFade(`magicui/blur-fade.json` 实抓):默认 `duration 0.4s / delay 0.04s / offset 6px / blur "6px" / inViewMargin "-50px"`,variants `hidden {y:-offset, opacity:0, filter:blur(6px)} → visible {y:0, opacity:1, filter:blur(0)}`,`useInView({once:true})` 触发。
- **滚动逐词点亮**:Magic UI TextReveal(`magicui/text-reveal.json` 实抓):`useScroll({target})` + 每词 `useTransform(progress, [start, end], [0, 1])`(start=i/n, end=start+1/n),底层 30% 暗词常驻、上层按滚动进度点亮;容器 `h-[200vh]` + sticky。
**真实用例**:GSAP 官方文档与 Demo;调研 12 §6 记载 SplitText v3.13+ 重写、体积减半(与官方文档本次实抓一致)。Codrops《Choreographing Kinetic Typography on Scroll with GSAP》(2026-11-10,Antoine Wodniack,检索页实抓)是当前一手教程。
**与 kinetic-typography 的区别(必须注明)**:kinetic 主打「可变轴 + 上升」;本条主打「mask 裁切形态 + 柔焦质感 + 滚动进度点亮」,并新增 SplitText v3.13 的 mask/autoSplit/aria 能力面。
**可参数化建议**:`mode`(mask/blur/scroll-lit)、`stagger`(20–80ms)、`blur`(4–12px)、`granularity`(chars/words/lines)。A11y:拆分必配 aria(整句 aria-label + 子元素 aria-hidden,站内 kinetic 条目同规则);PRM 直出完整文本。

### C2 · 解码乱码 decode-scramble —— 候选 #15
**概念**:文本先显示随机字符雨,再按位置从左到右(或按热区)逐位解锁成真字符;密码学/终端美学。
**实现配方 [R]**(三条路线全实抓):
- **Magic UI HyperText**(`magicui/hyper-text.json`):官方默认 `duration 800ms / delay 0 / characterSet "ABCDEFGHIJKLMNOPQRSTUVWXYZ"`;核心 rAF 算法:`progress = min(elapsed/duration, 1); iterationCount = progress × children.length`,每帧 `index <= iterationCount ? 真字符 : characterSet[随机]`,空格恒保持;rAF 完成后 `setIsAnimating(false)`;`startOnView` 用 IntersectionObserver `{threshold:0.1, rootMargin:"-30% 0px -30% 0px"}`;`animateOnHover` 默认 true;渲染层 `font-mono` 等宽。
- **react-bits DecryptedText**(deps=motion):默认 `speed 50(ms/tick) / maxIterations 10 / characters 'A-Za-z!@#$%^&*()_+' / animateOn 'hover'`;升级点:`squeeze`(乱码字符按宽度压缩防抖)、`tint/dim`(热区着色,`FADE_FLOOR/FADE_LEAD` 坡度)、setInterval 引擎 + schedule 队列。
- **react-bits ScrambledText**(deps=gsap):ScrambleText 式逐词扰动;**GlitchText**(deps=0,纯 CSS clip-path RGB 分离故障)与 **LetterGlitch**(canvas 随机字母墙)是氛围变体。
**真实用例**:Magic UI HyperText / react-bits DecryptedText 官方 demo;调研 04 §4.5 记载 Magic UI Scramble 系与 Motion `<ScrambleText>` 同在(04-galleries-trends.md)。**未证实项**:具体获奖站点用例未逐站核验。
**可参数化建议**:`duration`、`charset`(大写/字母数字/自定义)、`revealOrder`(ltr/random/center)、`onView`(bool)、`squeeze`(防抖开关)。A11y:乱码期间 `aria-label` 必须已是最终文本(动画只改视觉文本节点);PRM 直接显示最终文本;乱码字符宽度差异用等宽字体或 squeeze 兜底防 layout shift。

### C3 · 渐变流光文字 shimmer-gradient-text —— 候选 #16
**概念**:文字填充渐变后平移背景位置,亮带扫过字形;或彩虹渐变在字形内循环流动。纯 CSS 零依赖。
**实现配方 [R]**(全部实抓):
- **Magic UI AnimatedShinyText**:`bg-linear-to-r from-transparent via-black/80 via-50% to-transparent dark:via-white/80` + `bg-clip-text text-transparent` + `bg-size-[var(--shiny-width)_100%]`;keyframes `0%,90%,100%: background-position calc(-100% - var(--shiny-width)) 0 → 30%,60%: calc(100% + var(--shiny-width)) 0`,周期 **8s**(亮带只在前 60% 时间走完,后 40% 静默——「呼吸节奏」数值);默认 `shimmerWidth 100px`。
- **Magic UI AnimatedGradientText**:`bg-size-[calc(speed*300)%_100%]`,keyframes `to { background-position: var(--bg-size) 0 }`,`8s linear infinite`;默认 `colorFrom #ffaa40 / colorTo #9c40ff`。
- **react-bits ShinyText**(升级版):三层结构 `.shiny-text / __glow(blur 0.14em)/ __rim`;easing 三档 `smooth: 0.5 - cos(πt)/2 / linear / snappy`;trigger 三档 `loop | hover | view`;`shineWidth / softness / bands / glow / yoyo / followPointer` 全可调;渐变停靠点 `FALLOFF [0, 0.2, 0.4, 0.6, 0.8, 1]`。
- **react-bits GradientText**:同族 + `__glow` 层 `filter: blur(0.3em) saturate(1.4)` 在文字后发光;胶囊边框版用双 mask 挖空 + `background-origin: padding-box, border-box`(与站内 17 报告核验的 CSS-Tricks gradient-borders 配方同源)。
**真实用例**:Magic UI/ react-bits 官方 demo;调研 04 记载「文字渐变」是 2026 年四种受控渐变形态之一(04-galleries-trends.md §渐变总结)。站内无条目(skeleton-loading 的 shimmer 是骨架屏语义,需注明区别:骨架 shimmer 是占位加载,流光文字是品牌强调)。
**可参数化建议**:`shineWidth`、`speed`(周期)、`via`(亮带色)、`trigger`(loop/hover/view)、`glow`(0–1)。A11y:`bg-clip-text + text-transparent` 对高对比模式风险——`forced-colors: active` 下回退实色文字;PRM 下关动画保留静态渐变。

### C4 · 可变字体轴随指针/滚动伸缩 + 弹性拉伸 variable-axis-proximity —— 候选 #17
**概念**:字形轴值(wght/wdth/ital)随指针距离、滚动速度或物理按压连续插值——文字像被「按压」的介质。
**实现配方 [R]**(全部实抓):
- **react-bits VariableProximity**(deps=0):核心插值 `strengthAt(distance, radius, falloff)`——`norm = 1 - d/radius`;linear 直接返回 norm;exponential 返回 `norm²`;gaussian 返回 `(exp(-2(d/r)²) - e⁻²) / (1 - e⁻²)`(GAUSSIAN_EDGE = Math.exp(-2));官方默认 `fromFontVariationSettings "'wght' 400, 'opsz' 9" → to "'wght' 1000, 'opsz' 40"`(注意轴值跨了 Inter 的静态档范围,示意可替换)、`radius 50px / falloff linear / smoothing 0.2`;idleWave 波浪 `WAVE_PERIOD 3.2`。
- **react-bits TextPressure**(deps=0,注明移植自 codepen.io/JuanFuentes/rgXKGK):width/weight/italic/alpha 四轴联动 + 点击涟漪(`RIPPLE_LIFE 1.3s / MAX_RIPPLES 6`)+ idle wave/pulse(`PULSE_PERIOD 2.8 / PULSE_DEPTH 0.42`);逐字符 span 按距离压强设置 font-variation-settings。
- **纯 CSS hover 版**:Magic UI KineticText(`magicui/kinetic-text.json`,deps=0):拆字符 + CSS 相邻选择器做「波及」——`hover:font-[900]`、`has-[+span:hover]:font-[600]`、`[:hover+&]:font-[600]`、`[:hover+span+&]:font-[400]`(中心 900 → 邻 600 → 隔邻 400 的衰减阶梯),`transition: font-weight 0.4s`;笔画描边 `-webkit-text-stroke-width calc(1em*125/6000)` 补偿加粗溢出;`sr-only` 整句兜底。
- **与站内条目的区别(必须注明)**:`type/variable-fonts` 是静态取值机制条目;`motion/kinetic-typography` 是 hover 字重过渡(0.5s);本候选是**距离场/滚动场驱动连续插值**——轴值是位置的函数,不是状态的切换。
**真实用例**:react-bits 两款官方 demo;Magic UI KineticText;GSAP 官方也在 2026-11-10 Codrops 教程主题中出现 kinetic typography on scroll(检索页实抓)。站内 `motion/kinetic-typography` scenarios 已预留「GRAD/wght hover 微移」位置。
**可参数化建议**:`radius`(20–200px)、`falloff`(linear/exp/gaussian)、`axis`(wght/wdth/GRAD)、`from→to` 轴值对、`smoothing`(lerp 0.05–0.4)、`idle`(none/wave/pulse)。A11y:轴动画对正文禁用(站内 variable-fonts avoid 区已有此规则);拆字 aria 同 C1;PRM 关闭 idle 波与涟漪,保留静态轴。

### C5 · 沿路径文字 text-on-path —— 候选 #18
**概念**:SVG `<textPath>` 让文字沿圆环/弧线/波形排布,再叠加跑马灯(startOffset 动画)与拖拽惯性——印章、圆形徽章、环形导航。
**实现配方 [R]**(全部实抓):
- **标准底座**:MDN `<textPath>`(2026-11-27 实抓):Baseline widely available since 2015-07;属性面 `href / path / startOffset(0) / side(left) / method(align) / spacing(exact) / lengthAdjust(spacing|spacingAndGlyphs) / textLength`;官方示例 `M10,90 Q90,90 90,45 Q90,10 50,10 …` 曲线路径。
- **react-bits CurvedLoop**(deps=0):`shape: arc | wave | circle | line` 四种路径模板;viewBox `1440×120`;`marqueeText + speed + curveAmount + direction + interactive + pauseOnHover + edgeFade`;**可拖拽甩动**:`DragState {velocity, MAX_FLING 4000}`(指针拖 startOffset 后惯性滚动);边缘渐隐 mask 10 步分段生成;`RING_RADIUS 2.2`(circle 模板)。文字沿 path 复制到足够长度,`startOffset` 负值循环(`wrapOffset`)。
- **旋转印章**:react-bits CircularText(deps=motion):文字环 + 容器旋转(居中 logo 的「旋转徽章」);Magic UI OrbitingCircles 同族。
**真实用例**:react-bits CurvedLoop/CircularText 官方 demo;MDN 官方示例。圆形徽章/印章是获奖作品 footer 常客(具体获奖站未核验——**标注:未证实**)。
**与 marquee 候选的关系**:textPath 跑马灯是 marquee 的路径约束版;配方可引用 B1 的接缝公式思想但实现走 startOffset。
**可参数化建议**:`shape`(arc/wave/circle)、`radius`、`fontSize`、`speed`、`direction`、`draggable`、`outline`(描边字)。A11y:`<textPath>` 内容对读屏可读但重复循环文本应 `aria-hidden` + 单份 sr-only 整句;拖拽交互需键盘替代(箭头键调整 startOffset)。

---

## §D 十个签名巧思(可直接入站)

1. **接缝公式只有一处**:`translateX(calc(-100% - var(--gap)))`——`-100%` 是一组内容宽、`+var(--gap)` 恰好补上组间 gap,循环零跳变(Magic UI marquee.json keyframes 实抓)。任何无限列表都该这样写,而不是 JS 量宽度。
2. **负延迟错相**:`transition/animation delay: -delay`(BorderBeam 源码实抓)让多道光束首帧即分散在场,消灭「空白起跑」;同手法适用于任何循环光带与粒子相位。
3. **聚光没有硬边**:react-bits SpotlightCard 的 33 档 color-mix 停靠点由 `core=(1-soft)^1.5×0.85` 与 `exp(-4.6g²)(1-g⁶)` 生成(源码实抓)——光斑亮度是连续函数;硬 `radial-gradient(color→transparent 50% 100%)` 会立刻露馅。
4. **进入快、离开慢**:互动网格 `duration-100 … not-[&:hover]:duration-1000`(InteractiveGridPattern 实抓)——100ms 点亮、1000ms 缓释的不对称时长是「指针划过留下痕迹」手感的核心数值。
5. **alpha 对比拉伸而非颜色对比**:gooey 的精髓在 `feColorMatrix` 只动 alpha 行(`18 -7` 或 atop 版 `19 -9`,CSS-Tricks Lucas Bebber 全文实抓)——RGB 不动所以彩色内容不糊;再叠 `feComposite atop` 保锐边。
6. **放大镜的正确性在 transformOrigin**:Lens 的 `scale(zoom)` 原点必须与 `radial-gradient` 遮罩中心同一点(Magic UI lens.tsx 实抓),否则放大像漂移;这一条数值决定效果真伪。
7. **真实弹簧代替 CSS transition**:TiltedCard 用 240Hz 子步半隐式欧拉(`v += (ω²Δ - 2ζω·v)h`,源码实抓),静置判据 `|Δ|<0.001 && |v|<0.01`——倾斜跟手度与回弹质感远超 `transition: transform .2s`,且与站内 `motion/spring-integrator` 条目数学完全同构。
8. **流光只在周期前段走完**:`0%,90%,100% → 30%,60%` 的 keyframes(AnimatedShinyText 实抓)让亮带 6s 走、2s 停——恒速循环会让人眼疲劳,「走-停」节奏才是招牌。
9. **滚动逐词用 progress 分段而非 IntersectionObserver**:TextReveal 给第 i 词 `useTransform(progress, [i/n, (i+1)/n], [0,1])`(源码实抓)——词与滚动位置严格单调对应,可逆、可倒放;这是 scroll-driven 文字的标准数学。
10. **乱码防抖动**:DecryptedText 的 `squeeze` 按随机字形宽度压缩占位(源码实抓),HyperText 用 `font-mono` + 空格宽度固定(`w-3`)——乱码动画最容易被诟病的 layout shift 两家都给出了工程答案;等宽字体是最低成本兜底。

---

## 附录 A · 本次核验清单(全部为本会话实际执行)

| # | 核验对象 | 方式 | 结果 |
|---|---|---|---|
| 1 | 站内条目权威清单 | 读 `uiux-atlas/scripts/verify-entries.mjs`(19361B)全文 | 十类 EXPECTED 清单确认;magnetic-hover/kinetic-typography/variable-fonts/specular-highlight/blend-modes/filter-functions 等 schema.json 逐个实读 |
| 2 | 站内关键词命中 | grep 19 份调研报告 × 34 关键词 | gooey/粒子/彩带/遮罩揭示/乱码/网格动效/textPath 等命中 0–2 次 |
| 3 | Magic UI 34 个注册表 JSON | `curl https://magicui.design/r/<slug>.json` 全部 HTTP 200 | marquee/lens/pointer/smooth-cursor/magic-card/glare-hover/border-beam/animated-beam/dot-pattern/grid-pattern/animated-grid-pattern/interactive-grid-pattern/light-rays/particles/meteors/animated-list/confetti/cool-mode/text-animate/animated-shiny-text/animated-gradient-text/text-reveal/hyper-text/scroll-based-velocity/morphing-text/highlighter/kinetic-text/blur-fade/floating-3d-particles 等源码实读 |
| 4 | Magic UI 组件总目录 | `curl https://magicui.design/docs/components`(885KB) | 78 个组件 slug 完整提取 |
| 5 | react-bits 组件目录 | GitHub API `git/trees/main?recursive=1`(10810 行)+ `public/r/*-TS-CSS.json` | **221 个组件名**完整提取;73 个 JSON 批量下载(raw.githubusercontent.com,全部 200)并逐一分类(GPU/canvas2d/svg/gsap/deps) |
| 6 | react-bits 元数据 | `gh api repos/DavidHDev/react-bits` | 52,819★,默认分支 main,pushed 2026-11-26 |
| 7 | CSS-Tricks Gooey | fox_fetch css-tricks.com/gooey-effect/ 全文 | Lucas Bebber 2015-02-04;`18 -7` / `19 -9` 矩阵、atop 变体、边缘 artifact 注意事项 |
| 8 | Codrops 图像拖尾 | fox_fetch tympanus.net/codrops/2023/10/18/ideas-for-image-motion-trail-animations/ 全文 + 2019 篇检索确认 | Manoela Ilic;demo URL;clip-path 切片警告;「持续被采用」自证 |
| 9 | Codrops 当前教程面 | fox_fetch 站内检索页 ×3 | 2026-11-17 WebGPU 布料轮播 / 2026-11-10 kinetic typography on scroll / 2026-10-13 ghost trails(distortion tag)等标题与作者实抓 |
| 10 | GSAP SplitText | fox_fetch gsap.com/docs/v3/Plugins/SplitText/ 全文 | v3.13 重写特性面(mask/autoSplit/onSplit/aria/propIndex/deepSlice/prepareText);官方 stagger 0.05 |
| 11 | MDN mix-blend-mode | fox_fetch 全文 | 16 模式 + plus-lighter;Baseline since 2020-01 |
| 12 | MDN `<textPath>` | fox_fetch 全文 | 属性面与 2015-07 Baseline |
| 13 | MDN Canvas 2D filter | fox_fetch 全文 | 「not Baseline」——canvas ctx.filter 兼容性警示(用于 canvas 类条目 fallback) |
| 14 | canvas-confetti | fox_fetch github.com/catdad/canvas-confetti README | 12.9k★;全部默认值参数表;shapeFromPath/shapeFromText;disableForReducedMotion |
| 15 | WebGL-Fluid-Simulation | fox_fetch github.com/PavelDoGreat/WebGL-Fluid-Simulation | 16.9k★,MIT,GPU Gems ch.38 引用 |
| 16 | Awwwards | fox_fetch awwwards.com/websites/custom-cursor/ | 该 URL 按「custom」关键词匹配,返回自定义商品站而非光标站——**获奖站点具体用例未取得一手证据,相关处已标注「未证实」** |

**未证实清单**:①各效果的 Awwwards/SOTD 具体获奖站 URL(未逐站打开);②DecryptedText/HyperText 等在品牌站的具体采用案例;③VariableProximity 默认轴值对('wght' 400→1000, 'opsz' 9→40)超出 Inter Variable 公布范围(100–900/14–32,见站内 variable-fonts schema),demo 用字体并非 Inter——立项时应换算为实际字体轴范围。以上均已如实标注,不得在条目 schema 中写成已核验。
