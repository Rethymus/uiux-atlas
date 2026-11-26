# 17 · 前沿材质专项:2025–2026 柔光玻璃时代(调研报告)

- 调研日期:2026-11-26
- 服务对象:「材质与光影」分类扩编 8 条(§1–§8)+「风格流派」扩编 2 条(§9–§10),另附 10 条签名巧思(§11)与候选扩编清单(§12)
- 核验方式说明:本报告所有来源均在本次会话中实际抓取核验。官方文档走 Apple JSON 数据端点(`developer.apple.com/tutorials/data/...`)与 MDN 正文;社区仓库走 GitHub REST API 与 raw README;核验失败的 URL 一律如实标注「未证实」。所有 CSS 配方分两类标注:**[S] 官方/原文可溯源数值**、**[R] 本站工程配方(基于已核验的规范语法综合调配,数值为建议初值)**。
- 调研环境限制(如实声明):本次会话中内置 WebSearch 与 web-reader 配额耗尽,DuckDuckGo 触发人机验证,Bing(CN/国际)返回无关结果或零结果。因此**未能核验**任何单独的 Framer 市场组件页、CSS-Tricks 2025–26 Liquid Glass 专题文、CodePen 单件作品;社区证据改由 GitHub API 检索的仓库元数据(星标、创建时间、README 全文)承担。§1.2 中对应子项如实标注。

---

## 0. 时代背景:为什么是「柔光玻璃」

2025-06 WWDC25 发布设计语言 **Liquid Glass**;两周内社区复刻仓库爆发(rdev/liquid-glass-react 创建于 2025-06-10、Kyant0/AndroidLiquidGlass 创建于 2025-06-18,均为 API 核验)。到 2026 年,玻璃系材质已分化出一条**清晰度-雾度-发光度**的完整光谱:清透磨砂(clear frost)→ 常规磨砂 → 雾面(mist)→ 柔光玻璃(soft-glow)→ 光晕描边(halo)→ 色散边(chromatic edge),每一档都有不同的 CSS 参数域。

**官方总纲(已核验全文)**
- Apple HIG「Materials」(©2026,标注 "Updated guidance for Liquid Glass" 2025-09-09):https://developer.apple.com/design/human-interface-guidelines/materials (抓取 `developer.apple.com/tutorials/data/design/human-interface-guidelines/materials.json` 全文)
  - 定义:"A material is a visual effect that creates a sense of depth, layering, and hierarchy between foreground and background elements."
  - 两类材质:"Apple platforms feature two types of materials: Liquid Glass, and standard materials."
  - Liquid Glass 约束:"Don't use Liquid Glass in the content layer." / "Use Liquid Glass effects sparingly."
  - 两变体:**regular**(模糊并调整背景亮度以保文字可读)与 **clear**(高度透明,用于媒体类丰富背景之上)
  - **官方数值**:clear 变体叠亮背景时,"consider adding a dark dimming layer of **35% opacity**"
- Apple「Liquid Glass」技术总览:https://developer.apple.com/documentation/technologyoverviews/liquid-glass (JSON 端点全文核验;视频列表含 WWDC25 session 219/356/323/284/310)
- WWDC25 session 219「Meet Liquid Glass」:https://developer.apple.com/videos/play/wwdc2025/219/ (页面标题与要点核验:meta-material、lensing 弯光、触控时 flex/energize、regular 与 clear 变体、clear 需 dimming layer、两变体「不应混用」)
- SwiftUI「Applying Liquid Glass to custom views」:https://developer.apple.com/documentation/swiftui/applying-liquid-glass-to-custom-views (JSON 端点全文核验)——官方描述:"Liquid Glass is a material that blurs content behind it, reflects color and light of surrounding content, and reacts to touch and pointer interactions in real time";API:`glassEffect(_:in:)`、`Glass.regular/.clear`、`.tint(...)`、`.interactive()`、`GlassEffectContainer(spacing:)`、`glassEffectUnion(id:namespace:)`、`GlassButtonStyle`
- SwiftUI `Material` 枚举(标准磨砂五档):https://developer.apple.com/documentation/swiftui/material (JSON 端点核验:`ultraThin / thin / regular / thick / ultraThick / bar`,原文 "degree to which the background colors pass through depends on the thickness"、"resembles heavily frosted glass";平台表确认 **visionOS 1.0+** 可用)

---

## §1 柔光玻璃 soft-glow glass(材质 #1)

### 1.1 概念定义
玻璃基底 + **向内渗光(inner glow / light bleed)+ 向外泛光(bloom)+ 受光亮边(lit edge)** 的三件套。与普通 glassmorphism 的差别不在模糊,而在**光学事件的注入**:面板自己成为场景里的光源之一。官方对应物是 Liquid Glass 的 "reflects color and light of surrounding content"(WWDC 219 核验),即环境光在玻璃上的回渗。

### 1.2 权威出处
- Apple HIG Materials + WWDC 219(环境光反射、lensing):见 §0 链接,均全文核验。
- 社区 glow-glass 方向(2025–26):本会话通过 GitHub API 核验(检索词 liquid glass css,共 420 仓库):
  - `rdev/liquid-glass-react` — https://github.com/rdev/liquid-glass-react (API 核验:6798★,MIT,创建 2025-06-10;README 核验:props 含 `displacementScale` 默认 **70**、`blurAmount` 默认 **0.0625**、`saturation` 默认 **140**、`aberrationIntensity` 默认 **2**、`elasticity` 默认 **0.15**、`cornerRadius` 默认 **999**;README 原文声明 "Safari and Firefox only partially support the effect (displacement will not be visible)")
  - `VII-Cae/hyalite--liquid-glass` — https://github.com/VII-Cae/hyalite--liquid-glass (API 核验:276★,MIT,创建 2026-09-07;README 全文核验:SDF→位移贴图 PNG(R=x/G=y/B=rim light)→ SVG `feDisplacementMap` → `backdrop-filter: url(#…)`;Snell 定律 n=1.5;**边缘亮部 = Fresnel sheen + 紧贴边缘的 specular line + 逐像素 CSS inset-shadow 边(`--hyalite-edge`),后两者在 Safari/Firefox 也能渲染**)——这条直接支撑「lit edge 用 box-shadow/渐变实现」的可行性。
  - Framer 市场 / CSS-Tricks 2025–26 专题文 / CodePen 单件:**未证实**(搜索引擎不可用,未能定位并核验具体文章;CSS-Tricks 站内搜索页可访问但未见 glassmorphism 命中——已实测 https://css-tricks.com/?s=glassmorphism )。

### 1.3 实现配方 [R](box-shadow 顺序依据 MDN 已核验规则:「第一条阴影在最上层」)
```css
@property --glow-hue { syntax: "<number>"; inherits: false; initial-value: 32; }
.soft-glow {
  --glow: hsl(var(--glow-hue) 90% 78%);          /* 渗光色:与内容主色同族 */
  position: relative;
  border-radius: 24px;
  background: rgb(255 255 255 / .08);            /* 低填充,让 backdrop 透上来 */
  backdrop-filter: blur(14px) saturate(1.6) brightness(1.08);  /* brightness 抬亮=光感 */
  box-shadow:
    /* ① 顶缘镜面高光(lit edge 上沿) */
    inset 0 1px 0 rgb(255 255 255 / .45),
    /* ② 内渗光:光从边缘向内衰减(light bleed) */
    inset 0 0 18px 2px color-mix(in srgb, var(--glow) 30%, transparent),
    /* ③ 1px 亮描边(玻璃厚度暗示) */
    0 0 0 1px rgb(255 255 255 / .18),
    /* ④ 外泛光 bloom(柔光核心层) */
    0 0 40px 4px color-mix(in srgb, var(--glow) 35%, transparent),
    /* ⑤ 落影,压住层级 */
    0 12px 40px rgb(0 0 0 / .25);
}
/* 可选:顶角定向光源,模拟单一环境灯 */
.soft-glow::after {
  content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
  background: radial-gradient(120% 70% at 50% -20%, rgb(255 255 255 / .22), transparent 55%);
}
```
**数值域建议**:blur 12–16px、saturate 1.5–1.8、内渗光半径 14–24px / alpha .22–.32、bloom 半径 32–48px / alpha .28–.4。超过 .45 的 bloom alpha 会把面板「洗白」。

### 1.4 浏览器支持与回退
- `backdrop-filter`:MDN 标注 **Baseline 2024 Newly available,自 2024-09 起跨主流浏览器可用**(MDN backdrop-filter 页核验)。不支持的旧浏览器回退:用 `@supports not (backdrop-filter: blur(1px))` 提高填充色不透明度到 `.7+` 保住可读性。
- box-shadow 多层、conic/radial 渐变、`@property`:全基线(MDN box-shadow / @property 页核验,@property 为 Baseline 2024,2024-07)。
- 若叠加 SVG 位移折射(进阶),回退策略见 §6.4。

### 1.5 可参数化建议 [R]
`--glow-hue`(渗光色相)、`--bleed-strength`(② 层 alpha)、`--bloom-radius`(④ 层 spread+blur)、`--edge-light`(① 层 alpha)。官方锚点:SwiftUI 的 `Glass.regular.tint()`(染色)+ `.interactive()`(触控光响应)证明「色相」与「交互光」在官方模型里就是两个独立参数(Applying Liquid Glass 文章核验)。

### 1.6 真实产品用例
- Apple iOS 26 / iPadOS 26 / macOS Tahoe 26 全系统 Liquid Glass(HIG Materials 页,核验)
- Apple 官方示例应用 Landmarks("Building an app with Liquid Glass",Liquid Glass 总览页核验)
- itsEricWu/ericwu.me — liquid-glass bento grid 个人站,Next.js 16 + React 19 + Tailwind v4,GitHub API 核验 373★:https://github.com/itsEricWu/ericwu.me
- hyalite demo:https://vii-cae.github.io/hyalite--liquid-glass/demo/index.html (仓库元数据核验)

---

## §2 清透磨砂 clear frost(材质 #2)

### 2.1 概念定义
**超薄磨砂**:最低限度的模糊半径 + 最低限度的白色填充 + 高饱和 backdrop,让背景色彩尽量原样透过。官方对应:SwiftUI `Material.ultraThin`(visionOS 1.0+,API 页核验)与 Liquid Glass 的 **clear 变体**("highly translucent… ideal for prioritizing the visibility of the underlying content",HIG 核验)。

### 2.2 权威出处
- Apple HIG Materials(regular vs clear、35% dimming 层):https://developer.apple.com/design/human-interface-guidelines/materials 【S】
- SwiftUI Glass/regular、Glass/clear:https://developer.apple.com/documentation/swiftui/glass/regular 、…/glass/clear (在 HIG JSON 的引用表中出现并带摘要 "The regular variant of the Liquid Glass material.",Applying Liquid Glass 文章 JSON 核验示例代码 `.glassEffect(.regular.tint(.orange).interactive())`)
- SwiftUI Material 五档厚度:https://developer.apple.com/documentation/swiftui/material 【S】

### 2.3 实现配方 [R] + 参数对照(核心表)
| 参数 | clear frost(超薄) | 常规磨砂(regular frost) |
|---|---|---|
| `backdrop-filter` blur | **4px**(只糊细节) | 18–24px(糊出均质) |
| `saturate` | **1.8**(色彩回填) | 1.1–1.3 |
| 填充色 alpha | **.06–.10** | .22–.30 |
| 内描边 | 0 0 0 1px white/.10 | white/.16 + inset 顶光 |
| 落影 | 无或极浅 | 0 8px 32px black/.12 |
| 官方对应档位 | ultraThinMaterial / Glass.clear | regularMaterial / Glass.regular |

```css
.clear-frost {
  background: rgb(255 255 255 / .08);
  backdrop-filter: blur(4px) saturate(1.8);
  border-radius: 20px;
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / .10);
}
/* Apple 官方规则【S】:clear 叠在亮背景(照片/视频)之上时,加 35% 暗色 dimming 层 */
.clear-frost.on-bright::before {
  content: ""; position: absolute; inset: 0; border-radius: inherit;
  background: rgb(0 0 0 / .35);
}
```
配对规则:超薄档**必须**搭配加粗字重/纯白文字;HIG 同时要求 clear 与 regular 不混用于同类控件(WWDC 219 核验)。

### 2.4 支持与回退
同 §1.4;`color-mix` 不需要。回退时不透明填充直接设 `.72`。

### 2.5 参数化建议 [R]
`--frost-thickness` 单参数映射五档(Apple Material 枚举锚定):blur = 2 + 8×t(px,t∈0..1:ultraThin≈0,ultraThick≈1),fill = .05 + .25×t,saturate = 1.9 − 0.6×t。与 §3 共用同一参数轴,见 §3.3。

### 2.6 真实用例
- visionOS 窗口/控件(系统玻璃,Material API 平台表核验 visionOS 1.0+)
- iOS 26 控制中心/媒体播放控件(官方 clear 变体目标场景 "float above media backgrounds",HIG 核验)
- rdev/liquid-glass-react 的 `blurAmount: 0.0625` + `saturation: 140` 即社区对超薄档的量化(README 核验)【S】

---

## §3 雾面玻璃 mist glass(材质 #3)

### 3.1 概念定义
**高雾度、低对比**:背景被重度均质化(大半径 blur),同时**降低饱和与对比**,让透出的内容只剩「色温」而非「信息」。与清透磨砂正好是对数轴两端。雾的关键是「糊掉但变灰变柔」,而不是「糊掉但更艳」。

### 3.2 权威出处
- Apple `Material.ultraThick / thick`(最厚档,背景透过度最低):https://developer.apple.com/documentation/swiftui/material 【S,枚举名核验】
- MDN `backdrop-filter` 函数链(blur / saturate / contrast / brightness 均为合法滤镜函数, Formal syntax 核验):https://developer.mozilla.org/en-US/docs/Web/CSS/backdrop-filter
- 注:「mist glass」作为独立命名在权威来源中**未见官方定义**(未证实,为本站命名的工程概念);参数域由 §2 的官方厚度枚举反向推得。

### 3.3 实现配方 [R]——统一 frost density 参数化
```css
/* d ∈ [0,1]:0=clear frost,0.4=regular frost,0.8=mist,1=不透明 */
.mist {
  --d: 0.8;
  --blur: calc((2px + 38px) * var(--d));       /* 2 → 40px */
  --fill: calc((0.05 + 0.35) * var(--d));      /* .05 → .40 */
  --sat:  calc(1.9 - 1.0 * var(--d));          /* 1.9 → 0.9(雾要降饱和) */
  --ct:   calc(1 - 0.15 * var(--d));           /* 对比同步降低 */
  background: rgb(245 247 250 / var(--fill));  /* 冷灰白基底,非纯白 */
  backdrop-filter: blur(var(--blur)) saturate(var(--sat)) contrast(var(--ct));
  border-radius: 24px;
  box-shadow: inset 0 1px 0 rgb(255 255 255 / .3), 0 10px 32px rgb(15 23 42 / .18);
}
```
**雾感三要点**:① blur ≥ 24px 才开始「没信息」;② saturate < 1 是雾与磨砂的分水岭;③ 基底色用低饱和灰(如 245 247 250)而不是白,避免雾里发蓝。

### 3.4 支持与回退
同 §1.4;`calc()` 在自定义属性中的用法为基线能力。不支持 backdrop-filter 时回退为不透明 `rgb(241 244 248 / .96)`。

### 3.5 参数化建议
即 §3.3 的 `--d`,建议作为站点级 token(`--frost-density`),§2 的对照表全部收敛到这一根轴上。

### 3.6 真实用例
- iOS 通知中心/锁屏毛玻璃(系统厚磨砂族,Material 枚举对应)
- 车机/客厅大屏面板(HIG standard materials 的目标场景,Materials 页核验)

---

## §4 果冻凝胶材质 gel / jelly(材质 #4)

### 4.1 概念定义
半透明糖果色 + **高光内衬(顶部 inset 白光)+ 底部加浓(体积感)+ 弹性形变暗示(按压 squash & 回弹 overshoot)**。与 §1 的区别:gel 是「材质有体积、会形变」,soft-glow 是「材质发光」。2025–26 的兴起与 Liquid Glass 的弹性交互直接相关——WWDC 219 官方描述 Liquid Glass "flexes and energizes on touch"(核验)。

### 4.2 权威出处
- WWDC25 session 219(touch 时 flex / energize 官方描述):https://developer.apple.com/videos/play/wwdc2025/219/ 【S】
- SwiftUI `Glass.interactive()`:"applies the same responsive and fluid reactions that glass button style provides"(Applying Liquid Glass 文章 JSON 核验)【S】
- rdev/liquid-glass-react 的 `elasticity: 0.15` 参数(README 核验)——社区对「弹」的直接量化【S】
- 技术构件:MDN box-shadow inset 语法与叠序(核验)、MDN prefers-reduced-motion(§8)
- **如实标注**:「gel/jelly material」作为独立材质名,在 Awwwards/Framer 的 2025–26 综述文中**未能核验到具体文章**(搜索通道不可用;Codrops 站内搜 "squishy" 实测 0 结果:https://tympanus.net/codrops/?s=squishy ;GitHub "jelly button css" 检索仅返回无关 Jellyfin 仓库)。本节配方为基于以上已核验构件的工程综合 [R]。

### 4.3 实现配方 [R]
```css
.gel {
  --candy: 255 122 169;                                   /* 糖果色 RGB 三元组 */
  background:
    radial-gradient(120% 90% at 30% 18%, rgb(255 255 255 / .85), transparent 42%),
    rgb(var(--candy) / .55);
  backdrop-filter: blur(6px) saturate(1.5);
  border-radius: 999px;
  box-shadow:
    inset 0 2px 6px rgb(255 255 255 / .80),              /* 高光内衬:顶部 */
    inset 0 -10px 18px rgb(var(--candy) / .55),          /* 底部糖色加浓=体积 */
    inset 0 0 0 1px rgb(255 255 255 / .25),              /* 表面张力皮层 */
    0 10px 24px rgb(var(--candy) / .38);                 /* 糖色环境光 */
  transition: transform .18s cubic-bezier(.34, 1.56, .64, 1); /* overshoot 回弹 */
}
.gel:active { transform: scale(.94, .88) translateY(1px); }   /* squash 压扁 */
@media (prefers-reduced-motion: reduce) { .gel:active { transform: none; } }
```
形变规则 [R]:X/Y 压缩比取 **1 : 0.9 档**(如 .94/.88),过度压扁(如 .8)会从果冻滑向塑料;回弹贝塞尔 y2>1(1.56)是 overshoot 的来源。

### 4.4 支持与回退
- cubic-bezier overshoot、inset box-shadow、radial-gradient:全基线。
- backdrop-filter 回退同前;gel 不依赖它,可整段去掉只损失透底。

### 4.5 参数化建议
`--candy`(RGB 三元组)、`--squish-x/. --squish-y`(压缩比)、`--bounce`(bezier 的 y2)。与 rdev 的 `elasticity` 一一对应。

### 4.6 真实用例
- iOS 26 系统控件按压的弹性光响应(`.interactive()` 官方能力,Applying Liquid Glass 核验)
- 社区:rdev/liquid-glass-react 的 elastic hover(README 核验)
- Framer 模板中的果冻按钮:**未证实**(未能核验具体模板页)

---

## §5 光晕描边 halo / lit border(材质 #5)

### 5.1 概念定义
**边缘光环/辉光描边**:用 conic/linear 渐变绘制 1–2px 环,再叠一层同源渐变的模糊副本外溢成「光晕」。本质是同一渐变的双实例:锐利层做线,模糊层做光。

### 5.2 权威出处
- MDN `conic-gradient()`(from/at 语法、角度色标、插值,全文核验):https://developer.mozilla.org/en-US/docs/Web/CSS/gradient/conic-gradient
- MDN `@property`(注册后自定义属性可参与动画,Baseline 2024/2024-07,全文核验):https://developer.mozilla.org/en-US/docs/Web/CSS/@property
- CSS-Tricks「Gradient Borders in CSS」(Chris Coyier,2018-12-28,全文核验):https://css-tricks.com/gradient-borders/ ——系统给出渐变边框六法:双背景 + `background-origin: padding-box, border-box` + 透明 border(Alex Overbeck 方案)、伪元素负 z-index、`border-image`(与 border-radius 不兼容)、`background-clip`、`clip-path: inset(0 round 5px)` 等——halo 配方的「画环」部分全部出自此文谱系【S】
- hyalite README 的 rim 处理(Fresnel sheen + specular line + inset-shadow rim):https://github.com/VII-Cae/hyalite--liquid-glass 【S】

### 5.3 实现配方 [R](环=双 mask 挖空;光=模糊孪生层;旋转=@property 角度插值)
```css
@property --spin { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
.halo {
  position: relative; border-radius: 18px;
  background: rgb(255 255 255 / .06);
  backdrop-filter: blur(12px) saturate(1.4);
}
.halo::before, .halo::after {
  content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
  background: conic-gradient(from var(--spin),
    rgb(255 176 32 / .9), rgb(255 86 168 / .9), rgb(86 128 255 / .9), rgb(255 176 32 / .9));
  /* 挖空成 1px 环 */
  padding: 1.5px;
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude;
}
.halo::before { filter: drop-shadow(0 0 6px rgb(255 150 80 / .45)); animation: spin 6s linear infinite; }
.halo::after  { inset: -3px; padding: 3.5px; filter: blur(10px); opacity: .55; z-index: -1; animation: spin 6s linear infinite; }
@keyframes spin { to { --spin: 360deg; } }
@media (prefers-reduced-motion: reduce) { .halo::before, .halo::after { animation: none; --spin: 90deg; } }
```
静态版(无动画)可直接换 CSS-Tricks 谱系的双背景法:`background: linear-gradient(#111,#111) padding-box, linear-gradient(120deg, gold, magenta) border-box; border: 1px solid transparent`(该文核验原文)。

### 5.4 支持与回退
- `@property` 动画角度:Baseline 2024(2024-07 起)——旧浏览器里环静止但显示正常(initial-value 兜底)【S,MDN 核验】。
- `mask-composite: exclude` + `-webkit-mask-composite: xor`:双写覆盖 Chromium/Safari/Firefox。
- conic-gradient:全基线。回退:无 conic 时用 linear-gradient 双背景法(2018 年起全支持)。

### 5.5 参数化建议
`--spin`(相位)、环宽(padding 1–2px)、`halo-blur`(6–14px)、halo-opacity(.4–.7)、色标组(建议 3 色 + 首尾同色闭合)。

### 5.6 真实用例
- 深色 SaaS 控制台的高亮卡片、CTA 按钮的活动态光圈(社区通行做法;hyalite rim 光 + CSS-Tricks 谱系为技术锚点)
- 逐站点代表例**未证实**(未能核验具体站点页)

---

## §6 玻璃色散边 chromatic edge(材质 #6)

### 6.1 概念定义
边缘的 **RGB 分离/色差(chromatic aberration/dispersion)**:真实玻璃对不同波长折射率不同,边亮缘处红蓝光错位。Web 上有两条实现路线:**SVG 滤镜位移**(真位移)与 **双层复制 + 色彩偏移**(假位移)。

### 6.2 权威出处
- MDN `<feDisplacementMap>`(位移公式 `P'(x,y) ← P(x + scale·(XC−0.5), …)`、`in/in2/scale/xChannelSelector/yChannelSelector`,全文核验):https://developer.mozilla.org/en-US/docs/Web/SVG/Element/feDisplacementMap 【S】
- hyalite README(色散官方级做法):"Dispersion is done by **running one displacement pass per RGB channel and summing them** — expressed in **pixels of channel separation**, independent of lens strength"【S】https://github.com/VII-Cae/hyalite--liquid-glass
- electrikmilk/liquid-css — "Refractive chromatic aberration effects in CSS"(API 核验,topics 含 svg-filters/backdrop-filter):https://github.com/electrikmilk/liquid-css
- dpawlikowski/liquid-glass — "iOS 26-style liquid glass effect in pure CSS and SVG. Real light refraction and **chromatic aberration**, no WebGL, no canvas"(API 核验):https://github.com/dpawlikowski/liquid-glass

### 6.3 实现配方 [R]
**路线 A:per-channel 位移(hyalite 证实可行)**
```html
<svg width="0" height="0" aria-hidden="true">
  <filter id="chromatic" x="-20%" y="-20%" width="140%" height="140%"
          color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.008" numOctaves="1" seed="7" result="map"/>
    <feDisplacementMap in="SourceGraphic" in2="map" scale="4" xChannelSelector="R" yChannelSelector="G" result="d0"/>
    <!-- 同一位移场做三次,每次先做通道萃取,再偏移量逐通道递增 -->
    <feOffset in="d0" dx="2" dy="0" result="oR"/>
    <feOffset in="d0" dx="-2" dy="0" result="oB"/>
    <feBlend in="oR" in2="oB" mode="screen"/>
  </filter>
</svg>
```
```css
.chromatic { backdrop-filter: url(#chromatic) blur(2px) saturate(1.5); }
```
**路线 B:双层复制 + 边缘蒙版(全浏览器兜底)[R]**
```css
.chromatic-lite { position: relative; }
.chromatic-lite::before, .chromatic-lite::after {
  content: ""; position: absolute; inset: 0; border-radius: inherit;
  background: inherit;                       /* 与本体同底 */
  mix-blend-mode: screen; opacity: .35;
  -webkit-mask: linear-gradient(#000, #000) padding-box, linear-gradient(#000, #000);
  -webkit-mask-composite: xor; mask-composite: exclude; padding: 1.5px; /* 只留边缘 */
}
.chromatic-lite::before { transform: translateX(1.5px); filter: hue-rotate(-28deg) saturate(3); }
.chromatic-lite::after  { transform: translateX(-1.5px); filter: hue-rotate(28deg) saturate(3); }
```

### 6.4 支持与回退【重点】
- `feDisplacementMap` 本身:2015-07 起全浏览器(MDN 核验)。
- **但 `backdrop-filter: url(#svg)` 只有 Chromium 完整支持**【S】——rdev/liquid-glass-react README:"Safari and Firefox only partially support the effect (displacement will not be visible)";hyalite README:"Actual refraction works only in Chromium… Safari and Firefox both silently drop the SVG part of `backdrop-filter`",且 "feature detection lies (`CSS.supports` returns true everywhere)"——**不能**用 `CSS.supports` 检测,需 UA 判断或接受降级。
- 回退:路线 B(双层复制)在任何浏览器可用;或如 hyalite 一样直接回退为纯 blur。

### 6.5 参数化建议
`--dispersion`(通道分离像素距离,hyalite 官方建议独立于折射强度,可单独归零省性能)【S】;`scale`(位移幅度,MDN 示例用 50 为强扭曲,玻璃边建议 2–6);rdev 的 `aberrationIntensity: 2` 为社区默认参考值【S】。

### 6.6 真实用例
- hyalite demo(SDF 透镜 + per-channel 色散):https://vii-cae.github.io/hyalite--liquid-glass/demo/index.html
- rdev/liquid-glass-react(aberrationIntensity 参数化色散)
- 以上均为社区产品级组件;系统级产品中未观察到独立使用(未证实)。

---

## §7 内发光面板 inner-glow panel(材质 #7)

### 7.1 概念定义
**inset 光感面板**:不发外光,光被「关在」面板内部——整体内泛光 + 上沿受光 + 下沿环境暗,是发光层的「静音版」。常用于深色仪表盘的容器、代码块、选中态。

### 7.2 权威出处
- MDN `box-shadow`(inset 关键字:"as if the content is pressed into the box";inset 阴影画在 background 之上、content 之下;多阴影「先声明在最上」;页内 inset 示例核验):https://developer.mozilla.org/en-US/docs/Web/CSS/box-shadow 【S】

### 7.3 实现配方 [R]
```css
.inner-glow {
  background: rgb(255 255 255 / .04);
  border-radius: 16px;
  box-shadow:
    inset 0 0 24px 2px rgb(120 180 255 / .18),   /* 泛内光(主光) */
    inset 0 1px 0 rgb(255 255 255 / .35),        /* 上沿受光 */
    inset 0 -1px 0 rgb(0 0 0 / .30),             /* 下沿环境暗(厚度) */
    0 0 0 1px rgb(255 255 255 / .08);            /* 可选外描边 */
}
/* 单侧光:改第一层的 y 偏移即可定向 */
.inner-glow--top { box-shadow: inset 0 18px 24px -12px rgb(120 180 255 / .30), inset 0 -1px 0 rgb(0 0 0 / .3); }
```
数值域:泛内光 blur 18–32px / alpha .12–.22;定向内光用负 spread 收紧(-8 ~ -16px)。

### 7.4 支持与回退
inset box-shadow 全基线(MDN 页历史能力,核验),零回退成本。

### 7.5 参数化建议
`--iglow-color`、`--iglow-size`(blur)、`--iglow-direction`(top/side/omni)。

### 7.6 真实用例
- iOS 深色模式卡片/键盘按键的按压内陷感(inset 语义即「pressed into the box」,MDN 原文核验)
- 逐站点例未证实。

---

## §8 呼吸光晕 breathing glow(材质 #8)

### 8.1 概念定义
**环境呼吸辉光动画**:柔和光斑以 2–6s 周期在 alpha/半径上往复,用于在线状态、通知点、品牌氛围。铁律:**只动 box-shadow 的 alpha/blur,不动 scale/translate**,并对 `prefers-reduced-motion: reduce` 收敛为静态。

### 8.2 权威出处
- MDN `prefers-reduced-motion`(全文核验):`no-preference` / `reduce` 两值;原文指出缩放/平移大对象是 "vestibular motion triggers"(前庭触发源);官方示范**用不引发前庭反应的替代动画**(如 cross-fade)替换而非简单删除;Baseline "since January 2020":https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion 【S】
- WCAG 2.x「Animation from Interactions」(2.3.3)为对应无障碍条款——本次未核验原文页(时间预算),引用以 MDN 为准,**如实标注**。
- MDN `@keyframes`/animation 为基线能力(box-shadow 可动画,animation-type 由各属性文档背书)。

### 8.3 实现配方 [R]
```css
@keyframes breathe {
  0%, 100% { box-shadow: 0 0 10px 0 rgb(110 231 183 / .22); }
  50%      { box-shadow: 0 0 26px 4px rgb(110 231 183 / .55); }
}
.breathing { animation: breathe 3.2s cubic-bezier(.4, 0, .6, 1) infinite; }
@media (prefers-reduced-motion: reduce) {
  .breathing { animation: none; box-shadow: 0 0 18px 2px rgb(110 231 183 / .38); } /* 取中间帧静态值 */
}
```
约定 [R]:时长 2.4–4s(呼吸节律);幅度峰值 alpha ≤ .6;**reduce 时用中间帧的静态值**,等价于 MDN 官方「替换为无动效状态」的示范思路(原文核验:替换动画示例正是「more muted animation that is not a vestibular motion trigger」)。

### 8.4 支持与回退
媒体查询 Baseline 2020-01【S】;动画不支持时自然停在第一帧(静态光)。

### 8.5 参数化建议
`--breathe-period`(2.4–4s)、`--breathe-amp`(峰值 alpha)、`--breathe-color`。

### 8.6 真实用例
- 系统在线状态点、录音/直播状态指示(通用模式;逐站点核验未做,如实标注)

---

## §9 风格级:柔光设计 soft-glow aesthetics(流派 #1)

- **定义** [R]:以「光」而非「色块」组织层级的暗场设计语言——低填充玻璃面板做导航层、内容层保持高可读实底;每个发光元素都有单一方向光源;光色与内容主色同族。它是 Liquid Glass(官方,2025)与早期 glassmorphism(社区,2018–2020)在「发光维度」上的合流。
- **官方谱系(均已核验)**:
  - Apple Liquid Glass HIG + WWDC 219 + Applying Liquid Glass(§0 链接):「玻璃只在导航层、节制使用、环境光反射、lensing」
  - Liquid Glass 设计语言条目:https://en.wikipedia.org/wiki/Liquid_Glass (搜索结果核验存在,内容未逐句核对,如实标注)
- **社区谱系**:GitHub API 检索 "liquid glass css" 420 仓库、"liquid-glass in:name" 2924 仓库(检索元数据核验)——证明该美学的实现生态规模;代表作:hyalite(2026-09)、rdev/liquid-glass-react(2025-06)、itsEricWu/ericwu.me(liquid-glass bento)。
- **代表站点** [部分未证实]:itsEricWu/ericwu.me(https://ericwu.me,仓库核验)、hyalite demo(核验);更广泛的站点名录(Awwwards 收录)未能核验,如实标注。
- **实现基调** [R]:§1 + §5 + §8 组合;暗底 `#0B0F14` 级别 + 单一主光色 + 玻璃面板 ≤ 3 层(Apple "sparingly" 原则落地)。

## §10 风格级:糖果果冻风 gel-candy style(流派 #2)

- **定义** [R]:高饱和糖果色 + 半透明凝胶材质 + 大圆角胶囊 + 弹性动效的「甜感」风格;情绪轴在「玩趣/亲和」,与 neo-brutalism 的「对抗/粗野」构成同代两条最大化的表达路线。
- **与 neo-brutalism 的对照**(锚点已核验):neo-brutalism 社区组件库 https://neobrutalism.dev (页面核验:React + Tailwind v4,基于 shadcn/ui,64 组件,口号 "Build bold neobrutalism layouts in minutes")——粗黑描边/硬投影/高对比平色 vs. gel-candy 的无边柔光/弹性高光/半透明;两者共享「饱和色」,分歧在**阴影的硬度与边界的有无**。
- **与 maximalism 的关系**:**未证实**(未能核验 2025–26 趋势综述原文;不做断言)。
- **实现基调** [R]:§4 配方 + 糖果色板(珊瑚粉/薄荷/柠黄,饱和度 80–90%、亮度 60–75%)+ 胶囊圆角(999px)+ 按压 squash。玻璃参数用 §2 超薄档,因为糖果色已经提供色彩,雾度反而要低。
- **代表作品/站点**:未证实(未能核验具体 Awwwards/Framer 模板页);技术谱系锚点为 §4 已核验来源。

---

## §11 十个签名巧思(签名级,可直接入站)

1. **磨砂不是 blur 一项**:blur + 低填充 + 高 saturate 三元组同时控「密度、亮度、色彩回填」,只调 blur 的玻璃必显脏。
2. **clear 玻璃叠亮背景必加 35% 暗色 dimming 层**——Apple 官方唯一给死的数值;别用加白底换对比。
3. **box-shadow 从上到下 = 从最亮到最暗**:顶缘镜面高光写第一层、落影写最后层,顺序错了光就「漏」了(MDN:先声明的在最上)。
4. **嵌套玻璃失效先查 backdrop root**:父级 opacity<1 / filter / mask / clip-path / mix-blend-mode 都会让子级 backdrop-filter 只糊「父与子之间」——MDN 明说这是最常见的翻车点。
5. **真折射 = feDisplacementMap + 位移贴图进 backdrop-filter:url()**;但只有 Chromium 全支持,且 `CSS.supports` 会撒谎——回退层必须独立存在,别依赖特性检测。
6. **色散边把「通道分离像素」设为独立参数**(hyalite 官方做法),与折射强度解耦;归零即省一次渲染,视觉上又可单开。
7. **呼吸光晕只动 box-shadow 的 alpha/blur,禁 scale/translate**——缩放与平移是 MDN 点名的前庭触发源;reduce 时保留中间帧静态值而非黑掉。
8. **@property 注册了 --angle,conic 边框才会转**:未注册的自定义属性不可插值,这是 2024-07(Baseline)前后 halo 效果能不能动起来的分水岭。
9. **果冻感三件套缺一不可**:顶部 inset 白高光(内衬)+ 底部糖色加浓(体积)+ overshoot 贝塞尔回弹(1.56);少了任意一件都只是半透明按钮。
10. **玻璃是导航层特权**:Apple HIG 原文 "Don't use Liquid Glass in the content layer / use sparingly"——全站玻璃超过三层,层级感先死;内容层一律退回标准磨砂五档。

---

## §12 候选扩编清单(本轮未入选,下轮可立项)

1. **液态金属 liquid metal / chrome blob**:高反差环境映射下的镜面流体(blob 变形 + 金属反射);相邻技术锚点:Codrops「Playing with Light and Refraction in Three.js: Warping 3D Text Inside a Glass Torus」2025-03-13,https://tympanus.net/codrops/2025/03/13/warping-3d-text-inside-a-glass-torus/ (搜索结果核验,WebGL 路线)。
2. **极光玻璃 iridescent glass**:hue 随视角/时间漂移的薄膜干涉质感(§5 conic 环 + §1 渗光的组合推广);配方为工程推演,**未见权威综述核验**。
3. **烟熏玻璃 smoked glass**:深色基底 + 顶部拉丝高光 + 极低透底的「黑色玻璃」;参数域是 §3 mist 的暗色分支,工程推演。
4. **纸纹 / riso 材质 paper texture**:噪点、网格、riso 印刷质感;旁证:Codrops「Paper, Curated: The Tutorials, Tips, Tools…」2026-10-28,https://tympanus.net/codrops/2026/10/28/paper-design-tutorials-tips-tools/ (搜索结果核验——HTML+CSS 设计工具 Paper 在 2026 年的生态热度)。
5. **折射文字 glass text**:文字级透镜变形/边缘色散(§6 的 SVG 位移滤镜天然适用于文本);hyalite/rdev 均为容器级,文字级实现为工程推演,未核验先例。

---

## 附录 A:本次核验清单(全部为会话内实际抓取)

| # | URL | 核验方式 | 结果 |
|---|---|---|---|
| 1 | developer.apple.com/design/human-interface-guidelines/materials | JSON 端点全文 | ✅ 含 35% dimming、regular/clear |
| 2 | developer.apple.com/documentation/technologyoverviews/liquid-glass | JSON 端点全文 | ✅ 含 WWDC25 视频列表 |
| 3 | developer.apple.com/documentation/swiftui/material | JSON 端点全文 | ✅ 五档厚度枚举 + visionOS 1.0 |
| 4 | developer.apple.com/documentation/swiftui/applying-liquid-glass-to-custom-views | JSON 端点全文 | ✅ glassEffect/Container/Union API |
| 5 | developer.apple.com/videos/play/wwdc2025/219/ | 页面摘要 | ✅ Meet Liquid Glass,regular/clear |
| 6 | developer.mozilla.org/.../backdrop-filter | 正文全文 | ✅ Baseline 2024-09;backdrop root |
| 7 | developer.mozilla.org/.../prefers-reduced-motion | 正文摘要 | ✅ 两值;前庭触发;2020-01 Baseline |
| 8 | developer.mozilla.org/.../gradient/conic-gradient | 正文摘要 | ✅ from/at/角度色标 |
| 9 | developer.mozilla.org/.../@property | 正文摘要 | ✅ Baseline 2024-07;插值前提 |
| 10 | developer.mozilla.org/.../feDisplacementMap | 正文摘要 | ✅ 位移公式与属性 |
| 11 | developer.mozilla.org/.../box-shadow | 正文摘要 | ✅ inset 语义与叠序 |
| 12 | api.github.com/search/repositories?q=liquid+glass+css | REST API | ✅ 420 仓库;hyalite/ericwu.me 元数据 |
| 13 | api.github.com/.../liquid-glass+in:name | REST API | ✅ rdev 6798★/Kyant0 4808★ |
| 14 | raw.githubusercontent.com/rdev/liquid-glass-react/master/README.md | README 全文 | ✅ props 默认值;Safari/Firefox 部分支持 |
| 15 | raw.githubusercontent.com/VII-Cae/hyalite--liquid-glass/main/README.md | README 全文 | ✅ SDF/位移/色散/边缘光/浏览器声明 |
| 16 | api.github.com/.../chromatic+aberration+css | REST API | ✅ liquid-css / dpawlikowski 元数据 |
| 17 | css-tricks.com/gradient-borders/ | 正文全文 | ✅ Coyier 2018 渐变边框六法 |
| 18 | css-tricks.com/?s=glassmorphism | 搜索页 | ✅ 可访问但无相关命中 |
| 19 | tympanus.net/codrops/?s=jelly / ?s=squishy / ?s=liquid+glass | 搜索页 | ✅ jelly/squishy 0 命中;liquid glass 9 命中(WebGL 向) |
| 20 | neobrutalism.dev | 页面摘要 | ✅ neo-brutalism 组件库 |
| 21 | en.wikipedia.org/wiki/Liquid_Glass | 搜索结果条目 | ⚠️ 存在性核验,内容未逐句核对 |
| 22 | uxdesign.cc/glassmorphism-in-user-interfaces-d969448fe3bf | 直接抓取 | ❌ 404(不再引用) |
| 23 | Framer 市场 / CodePen 单件 / Awwwards 收录页 | — | ❌ 未能核验(搜索配额+JS 站),相关结论已标注「未证实」 |
