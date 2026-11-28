# 21c · 近两年新出 CSS 前沿扩编调研(frontier-css)

> 调研日期:2026-11-28 · 只读调研,未改动 uiux-atlas 仓库任何文件
> 站内清单权威来源:`uiux-atlas/scripts/verify-entries.mjs`(219 条,十类)
> 兼容性数据:MDN BCD current API(`https://bcd.developer.mozilla.org/bcd/api/v0/current/*.json`,2026-11-28 拉取)+ `web-features@3.48.0`(npm,2026-11-26 发布)`data.json` 的 `status.baseline` 字段
> 官方叙述来源:chrome.dev/css-wrapped-2025(22 特性全文)、developer.chrome.com/blog 17 篇(md.txt 导出)、web.dev/blog/interop-2025·2026、2025.stateofcss.com(usage/features 两页)、webkit.org/blog/18621

---

## §0 方法与证据链

| 动作 | 命令/来源 | 结果 |
|---|---|---|
| 站内清单 | Read `F:/ZCodeData/UIUX/uiux-atlas/scripts/verify-entries.mjs`(全文 354 行) | EXPECTED 共 219 slug;目标 16 个特性 slug 全部**不在**清单中 |
| 浏览器版本 | `curl https://bcd.developer.mozilla.org/bcd/api/v0/current/<key>.json` ×24 | corner-shape/text-box/starting-style/transition-behavior/interpolate-size/calc-size/field-sizing/reading-flow/if/@function/scroll-button/scroll-marker/scroll-marker-group/container(scroll-state_queries)/scope/has/attr/types.color.contrast-color 全部 200;calc-size 落在 `css.types.calc-size` |
| Baseline 标签 | `curl -o wf.tgz https://registry.npmjs.org/web-features/-/web-features-3.48.0.tgz` 后解析 `package/data.json` | 每特性 `status.baseline`(widely/newly/limited)+ 精确日期(见 §2 各表) |
| 官方配方 | `curl https://developer.chrome.com/blog/<slug>.md.txt`(devsite 原始导出)×17 + `chrome.dev/css-wrapped-2025` 全文 | 每主题取到带数值的官方代码 |
| 生态信号 | 2025.stateofcss.com/usage + /features;web.dev/blog/interop-2025(2025-02-13)/interop-2026(2026-02-12) | 采用率/痛点/Interop 焦点(见 §1.2) |

---

## §1 站内「已有 / 缺失」对照

### 1.1 逐项检索结论(对照 verify-entries.mjs EXPECTED,命中全为 0)

| # | 特性 | 站内专条 | 最相近条目(差异点) |
|---|---|---|---|
| 1 | `corner-shape` / `superellipse()` | **无** | materials/neo-brutalism(风格,非形状机制) |
| 2 | `shape()` | **无** | 无任何 clip-path 条目 |
| 3 | `text-box(-trim/-edge)` | **无** | type/vertical-rhythm、type/baseline-grid(间距系统,非 leading-trim) |
| 4 | `@starting-style` + `transition-behavior: allow-discrete` | **无** | motion/page-transitions、motion/overlay-entrance(模式,非特性本体) |
| 5 | `interpolate-size` + `calc-size()` | **无** | motion/flip-technique(F L I P 是 JS 变通,正是本特性要替代的) |
| 6 | `field-sizing: content` | **无** | components/input(固定尺寸参数) |
| 7 | `reading-flow` / `reading-order` | **无** | principles/keyboard-navigation(原则,无属性) |
| 8 | `if()` | **无** | layout/container-queries(@container 查询块,非内联条件) |
| 9 | `@function` 自定义函数 | **无** | color/oklch-workflow(工具链,无函数) |
| 10 | `contrast-color()` | **无** | color/wcag-contrast(公式原理)、color/color-functions(工具集) |
| 11 | `::scroll-button()` / `::scroll-marker()` | **无** | layout/custom-scrollbar(::-webkit-scrollbar 皮肤)、motion/scroll-snap |
| 12 | `scroll-state()` | **无** | motion/scroll-driven-animations(进度时间线,非状态查询) |
| 13 | `sibling-index()` / `sibling-count()` | **无** | motion/stagger-orchestration(framer-motion staggerChildren 需 JS/手写 --index) |
| 14 | `attr()` 高级用法(type()) | **无** | 无任何 attr() 条目 |
| 15 | `@scope` | **无** | 无级联作用域条目 |
| 16 | `:has()` | **无专条**(仅在各条目 fallback/示例中散见) | components/nav-menu 等用其做 demo |

**结论:16 项全部为站内空白**,与任务书「命中多为 0」一致;其中 #4、#12、#13 与既有 motion 条目构成「旧机制 → CSS 原生替代」的天然续篇关系。

### 1.2 生态信号(为什么现在收)

- **State of CSS 2025**(n≈4,100–5,600/题):`:has()` 使用率 80.4%(最受喜爱 #1);**使用率最低的两名正是 `sibling-count` / `sibling-index`**(最新鲜);Typography 痛点 #3 = "text-box-edge/text-box-trim"(21 提及,评语「promise to give us more granular tools」);Interactions 痛点评语点名「difficulty of animating to auto — **thankfully now possible**」(即 interpolate-size);Missing Features #1 = **Mixins(48 票)**——`@function` 是规范侧的正面回应;Ana Tudor 年度之选:「subgrid + corner-shape(或 shape())组合出内容自适应的凹圆角」。
- **Interop 2025 焦点**(web.dev/blog/interop-2025):anchor positioning、同文档 view transitions、backdrop-filter、`<details>`、**`@scope`**、scrollend、text-decoration、writing modes。
- **Interop 2026 焦点**(web.dev/blog/interop-2026,2026-02-12 发布):anchor positioning(续)、container style queries、dialogs & popovers(closedby/hint/:open)、scroll-driven animations、view transitions、**`attr()`**、**`contrast-color()`**、**`shape()`**、scroll snap、zoom 等 20 项——本调研 16 项中有 3 项在列,另有 6 项是其生态位。

---

## §2 十六主题逐项深潜

> 每节格式:概念与设计意义 → 规范/Baseline/浏览器(表) → 实现配方(官方代码) → 真实用例 → 可参数化建议(对齐站内 schema.params) → 站内相近条目。
> 浏览器版本全部出自 BCD current API(§0);Baseline 日期出自 web-features 3.48.0;代码数值标注官方出处。

---

### 2.1 `corner-shape`(含 `superellipse()`)— 建议分类 materials

| 项 | 值 | 出处 |
|---|---|---|
| Spec | CSS Borders 4 §corner-shaping | drafts.csswg.org/css-borders-4/#corner-shaping |
| Baseline | limited | web-features 3.48.0 |
| Chrome/Edge | **139**(2025-08-05 起,new-in-chrome-139「Create squircles with corner shaping」) | BCD + new-in-chrome-139.md |
| Safari | **27.3**(含 iOS) | BCD;Safari 27.3 存在性另经 webkit.org 站内搜索核实(blog/18621 提及 visionOS 27.3) |
| Firefox | preview | BCD |

**概念**:`border-radius` 决定"切多少",`corner-shape` 决定"怎么切"——`round | bevel | notch | scoop | square | squircle` 六关键字 + `superellipse(k)` 连续曲线函数,按角可独立设置(CSS Wrapped 2025 §corner-shape)。对设计:不必再让切角、锯齿、超椭圆依赖 SVG 或 clip-path 硬编码,且**关键字之间可动画**。

**配方**(CSS Wrapped 2025 官方花瓣示例):
```css
.top-left-petal {
  grid-area: 1 / 1 / 3 / 3;
  corner-shape: round round scoop; /* 可逐角 */
  border-radius: 50%;
}
```
交互态:`.card:hover { corner-shape: squircle; }` 配 `transition: corner-shape .4s, border-radius .4s` 即得"圆↔凹"变形(官方明示「animate between different corner shapes」,CSS Wrapped 2025)。

**真实用例**:Wrapped 2025 资源区列出的 flower 网格、hexagonal grid、简单 squircle 三个官方 demo;MDN Reference/Properties/corner-shape。

**可参数化建议**:`shape(enum: round/square/bevel/notch/scoop/squircle/superellipse, default round)`;`radiusX/radiusY(dimension, 0–100%, default 25%)`;`corner(selector-enum: all/tl/tr/bl/br)`。

**站内相近**:无 → 新条目 `materials/corner-shape`。

---

### 2.2 `shape()` — 建议分类 materials

| 项 | 值 | 出处 |
|---|---|---|
| Spec | CSS Shapes 1 §shape-function | drafts.csswg.org/css-shapes-1/#shape-function |
| Baseline | **newly since 2026-02-24** | web-features 3.48.0 |
| Chrome/Edge 135 · Firefox 148 · Safari 18.4(iOS 同) | 全引擎可用 | BCD(css.types.basic-shape.shape) |
| Interop 2026 | 独立焦点区 | interop-2026.md |

**概念**:`clip-path` 的响应式形状语言——命令式(move/line/curve/vline/hline/close)但坐标接受 `%`+`calc()`,替代 `path()` 的像素死坐标;与自定义属性组合即可动画出"活的"形状。

**配方**(CSS Wrapped 2025 §shape() 旗帜波形):
```css
.flag {
  clip-path: shape(from 0% 20px,
    curve to 100% 20px with 25% 0% / 75% 40px,
    vline to calc(100% - 20px),
    curve to 0% calc(100% - 20px)
      with 75% 100% / 25% calc(100% - 40px),
    close);
}
```
官方解读:水平用 `%` 随宽度伸缩、垂直波形固定 `40px`,波形恒定不变形。

**真实用例**:Wrapped 2025 的 blob generator frame 官方 demo;new-in-chrome-135(2025-04-01)将 shape() 列为当版三亮点之一。

**可参数化建议**:`waveHeight(dimension 0–80px, default 40px)`;`wavePhase(number 0–1)`(驱动 with 控制点百分比);`edgeCurvature(cubicBezier)` 不可用时退化为 `clip-path: polygon(...)` fallback(schema.fallback)。

**站内相近**:无 → `materials/shape-function`。

---

### 2.3 `text-box`(trim-both cap alphabetic)— 建议分类 type

| 项 | 值 | 出处 |
|---|---|---|
| Spec | CSS Inline 3 §leading-trim | drafts.csswg.org/css-inline-3/#leading-trim |
| Baseline | limited(web-features 3.48.0;核心属性 BCD 三引擎齐) | web-features + BCD |
| Chrome/Edge 133 · Firefox 154 · Safari 18.2(iOS 同) | | BCD |
| Firefox 注意 | 属性本身 154 支持,但 `text-edge` 关键字 `cap/alphabetic` 在 web-features by_compat_key 中 `fi=None` | web-features data.json |

**概念**:字体内容盒由 ascent/descent 撑出,而视觉边界是 cap height 与 alphabetic baseline——所以数学居中的文字光学上偏下。`text-box: trim-both cap alphabetic` 一行把半行距削掉,标题、按钮、徽标达成像素级垂直居中(State of CSS 2025 排版痛点直接点名该特性)。

**配方**(Chrome 官方博客 css-text-box-trim,Argyle,2025-01-14;CSS Wrapped 2025 同款):
```css
h1, button {
  text-box: trim-both cap alphabetic;
}
```

**真实用例**:Wrapped 2025「Interactive CSS text-box demo」;new-in-chrome-133 将 text-box 列为亮点(2025-01)。

**可参数化建议**:`trim(enum: none/trim-start/trim-end/trim-both)`;`overEdge(enum: text/cap/ex/alphabetic, default normal)`;`underEdge(同上)`。

**站内相近**:无 → `type/text-box-trim`。

---

### 2.4 `@starting-style` + `transition-behavior: allow-discrete`(+ `overlay`)— 建议分类 motion

| 项 | 值 | 出处 |
|---|---|---|
| Spec | CSS Transitions 2 §defining-before-change-style;CSS Transitions §transition-behavior | drafts.csswg.org/css-transitions-2/ |
| Baseline | **两者均 newly since 2024-08-06** | web-features 3.48.0 |
| @starting-style | Chrome/Edge 117 · Firefox 129 · Safari 17.5 | BCD |
| transition-behavior | Chrome/Edge 117 · Firefox 129 · Safari **17.4** | BCD |

**概念**:入场动画缺"before-open"态、`display:none↔block` 是离散属性不可过渡——这对特性补齐两半:`@starting-style` 声明入场起点,`allow-discrete` 让 `display` 参与过渡(退场在过渡末尾才切换)。官方四件套还包括 keyframes 内直接写 `display`(Chrome 116)与 `overlay`(top-layer 动画,Chrome 117)(entry-exit-animations.md,Una + Joey Arhar)。

**配方**(entry-exit-animations.md 官方三态模板):
```css
/* 0 IS-OPEN */ .item {
  height: 3rem; display: grid; overflow: hidden;
  transition: opacity .5s, transform .5s, height .5s,
              display .5s allow-discrete;
}
/* 1 BEFORE-OPEN */ @starting-style { .item { opacity: 0; height: 0; } }
/* 2 EXITING  */ .is-deleting { opacity: 0; height: 0;
  display: none; transform: skewX(50deg) translateX(-25vw); }
```
官方注意点:`@starting-style` 不享有额外级联优先级,**应放在普通声明之后**防覆盖(entry-exit-animations.md IMPORTANT 块)。

**真实用例**:官方 TODO 列表入场/退场 CodePen(xxQvWLW);`dialog`/`[popover]` top-layer 进出场同文 §Animating to the top-layer(`[open]`/`:popover-open` 起点写法)。

**可参数化建议**:`enterDuration(number 0–1000ms, default 500)`;`exitTransform(enum: fade/skew-away/scale-down)`;`topLayer(bool, default true)`(决定是否附 `overlay: auto` + `transition: overlay .5s allow-discrete`)。

**站内相近**:无 → `motion/entry-exit-transitions`。

---

### 2.5 `interpolate-size: allow-keywords` + `calc-size()` — 建议分类 motion

| 项 | 值 | 出处 |
|---|---|---|
| Spec | CSS Values 5 §interpolate-size / §calc-size | drafts.csswg.org/css-values-5/ |
| Baseline | 均 limited | web-features 3.48.0 |
| interpolate-size | Chrome/Edge **129**;Firefox 未支持;Safari preview | BCD |
| calc-size() | Chrome/Edge **129**;Firefox/Safari 未支持 | BCD(css.types.calc-size) |

**概念**:`height: auto` 等内在尺寸关键词首次可动画。全页开关一行 `:root { interpolate-size: allow-keywords; }`(官方建议兼容无忧时全开,new-in-chrome-129.md);精细控制用 `calc-size(auto, size)` 对关键词做运算。

**配方**(new-in-chrome-129.md 官方):
```css
:root { interpolate-size: allow-keywords; }
.item { height: auto;
  @starting-style { height: 0; } /* + transition */ }

nav a { width: 80px; overflow-x: clip;
  transition: width .35s ease;
  &:hover { width: calc-size(auto, size); } }
```
配套官方长文:developer.chrome.com/docs/css-ui/animate-to-height-auto。

**真实用例**:new-in-chrome-129 按钮 auto-height 过渡视频 demo;导航文字 hover 展开。

**可参数化建议**:`targetSize(enum: auto/max-content/fit-content + dimension)`;`duration(number, default 350ms)`;`easing(cubicBezier, default [0.25,0.1,0.25,1])`。

**站内相近**:无 → `motion/animate-to-auto`。

---

### 2.6 `field-sizing: content` — 建议分类 components

| 项 | 值 | 出处 |
|---|---|---|
| Spec | CSS Forms 1 §field-sizing | drafts.csswg.org/css-forms-1/#field-sizing |
| Baseline | **newly since 2026-06-16** | web-features 3.48.0 |
| Chrome/Edge 123 · Firefox 152 · Safari 26.2(iOS 同) | 三引擎齐 | BCD |

**概念**:`textarea/input/select` 按内容自动伸缩——替代 `oninput` 里 `el.style.height = el.scrollHeight+'px'` 的经典 hack;`min()`/`max()` 包一层即可设上下限。

**配方**(MDN field-sizing 页标准用法 + min/max 封顶惯用式):
```css
textarea {
  field-sizing: content;
  min-height: 3lh;       /* 至少 3 行 */
  max-height: 12lh;      /* 封顶后内部滚动 */
  width: 20em;
}
input { field-sizing: content; min-width: 4ch; max-width: 100%; }
```

**真实用例**:聊天输入框、tag 输入、评论框自适应;Baseline newly(2026-06-16)意味着三引擎近期齐备、可放心做默认体验。

**可参数化建议**:`sizing(enum: fixed/content)`;`minRows/maxRows(number 1–20)`;`growWidth(bool)`。

**站内相近**:无 → `components/field-sizing`(form 子组)。

---

### 2.7 `reading-flow` / `reading-order` — 建议分类 layout

| 项 | 值 | 出处 |
|---|---|---|
| Spec | CSS Display 4 §reading-flow | drafts.csswg.org/css-display-4/#reading-flow |
| Baseline | limited | web-features 3.48.0 |
| Chrome/Edge **137**(2025-05-27 起,new-in-chrome-137) | Firefox/Safari 未支持 | BCD |

**概念**:grid/flex 让视觉顺序 ≠ DOM 顺序,键盘 Tab 与读屏随之"跳来跳去"——CSS Display 规范为此新增阅读流:`reading-flow` 取 `normal | source-order | flex-visual | flex-flow | grid-rows | grid-columns | grid-order`,`reading-order: <integer>` 在 `source-order` 容器内手工重排(reading-flow.md,Di Zhang + Rachel Andrew,2025-05-01)。

**配方**(new-in-chrome-137.md):
```css
.grid { display: grid; reading-flow: grid-rows; } /* 按行序聚焦 */
.grid { reading-flow: source-order; }
.hero { reading-order: -1; } /* 手工提到最前 */
```

**真实用例**:官方博客 flexbox 反例(视觉右→左的卡片行,Tab 顺序错乱)在 reading-flow.md 有完整代码;无障碍审计场景(TPDi)即用例。

**可参数化建议**:`flow(enum: normal/source-order/flex-visual/flex-flow/grid-rows/grid-columns/grid-order)`;`customOrders(string)`(demo 用 reading-order 整数数组)。

**站内相近**:无 → `layout/reading-flow`。

---

### 2.8 `if()` 内联条件 — 建议分类 styles

| 项 | 值 | 出处 |
|---|---|---|
| Spec | CSS Values 5 §if-notation | drafts.csswg.org/css-values-5/#if-notation |
| Baseline | limited | web-features 3.48.0 |
| Chrome/Edge **137** · Safari **27.3** · Firefox 未(跟踪 bugzil.la/1981485,BCD 附 impl_url) | | BCD |

**概念**:样式值内的三元/switch:`if(cond1: v1; cond2: v2; else: v3)`,条件支持 `style()` / `media()` / `supports()`。关键差异(官方 if-article,Una,2025-07-01):`if()` 直接作用于当前元素,**不依赖父容器**,style 查询可即刻生效。

**配方**(if-article 官方触屏尺寸示例——数值 30/44px 出自原文):
```css
button {
  aspect-ratio: 1;
  width: if(media(any-pointer: fine): 30px; else: 44px);
}
```
布局版(CSS Wrapped 2025):`flex-direction: if(media(orientation: landscape): row; else: column)`。

**真实用例**: Wrapped 2025 §if() statements + 官方 CodePen(切换 HTML/CSS 侧栏方向即变);组件 `--variant` 变体单点写法是社区主流方向。

**可参数化建议**:`condition(enum: finePointer/darkScheme/reducedMotion/supportsX)`;`trueValue/falseValue(按属性定制)`——demo 页可现场切值。

**站内相近**:无 → `styles/if-conditional`。

---

### 2.9 `@function` 自定义函数 — 建议分类 styles

| 项 | 值 | 出处 |
|---|---|---|
| Spec | CSS Mixins 1 §function-rule | drafts.csswg.org/css-mixins-1/#function-rule |
| Baseline | limited | web-features 3.48.0 |
| Chrome/Edge **139**(2025-08-05;曾计划 136,延至 139,delaying-shipping-of-css-functions) · Safari **27.3** · Firefox 未 | | BCD + new-in-chrome-139 |

**概念**:CSS 原生"函数"——`@function --name(--arg: <type>, --fallback: default) { result: ... }`,参数可带类型与默认值,条件分支用 `if()`。State of CSS「最想要的缺失特性」Mixins 榜首(48 票)的正解。

**配方 1**(new-in-chrome-139.md / CSS Wrapped 2025 官方 negate):
```css
@function --negate(--value) { result: calc(var(--value) * -1); }
html { --gap: 1em; padding: --negate(var(--gap)); }
```

**配方 2**(CSS Wrapped 2025 官方贴边自适应圆角,`* 1e5` 是开关放大器):
```css
@function --conditional-radius(--radius, --edge-dist: 4px) {
  result: clamp(0px, ((100vw - var(--edge-dist)) - 100%) * 1e5, var(--radius));
}
.box { border-radius: --conditional-radius(1rem); }      /* 距边<4px 自动归零 */
.box-2 { border-radius: --conditional-radius(1rem, 0px); }
```

**真实用例**:Wrapped 2025 官方视频(卡片贴视口边时圆角消失);utils.css 函数库模式(官方展望)。

**可参数化建议**:demo 直接暴露 `radius(dimension)`、`edgeDist(dimension 0–16px)` 两个函数实参;另可做 `--tint(--color, --amount)` 调色函数。

**站内相近**:无 → `styles/custom-functions`。

---

### 2.10 `contrast-color()` — 建议分类 color

| 项 | 值 | 出处 |
|---|---|---|
| Spec | CSS Color 6 §funcdef-contrast-color | drafts.csswg.org/css-color-6/#funcdef-contrast-color |
| Baseline | **newly since 2026-04-10** | web-features 3.48.0 |
| Chrome/Edge **147**(2026-04-07 起) · Firefox **146** · Safari **26** | 三引擎齐 | BCD + new-in-chrome-147(2026-04-07) |
| Interop 2026 | 独立焦点区 | interop-2026.md |

**概念**:在任意颜色值位置调用,浏览器返回与参数对比度更高的黑或白——「可读性保底」从手工 WCAG 计算变成一行声明(站内 color/wcag-contrast 是公式原理条,本特性是其自动执行端)。

**配方**(new-in-chrome-147.md 官方 + MDN color_value/contrast-color):
```css
.badge {
  background: var(--brand);
  color: contrast-color(var(--brand)); /* black | white 自动 */
}
```
可叠加 fallback:`color: contrast-color(var(--brand), white);`(MDN 语法)。

**真实用例**:任意品牌色 tag/按钮/数据标签的自动反色;暗色主题切品牌色时零维护。

**可参数化建议**:`base(color oklch, default oklch(0.6 0.2 250))`;`prefer(enum: auto/black/white)`(auto 即原生;另两值用于对比演示)。

**站内相近**:无专条 → `color/contrast-color`。

---

### 2.11 `::scroll-button()` / `::scroll-marker()`(+ `scroll-marker-group`、`:target-current`)— 建议分类 components

| 项 | 值 | 出处 |
|---|---|---|
| Spec | CSS Overflow 5 §scroll-buttons / §scroll-markers | drafts.csswg.org/css-overflow-5/ |
| Baseline | scroll-buttons / scroll-markers / scroll-marker-targets 均 limited | web-features 3.48.0 |
| Chrome/Edge **135**(2025-04-01 起) | Firefox/Safari 未支持 | BCD + new-in-chrome-135 |
| 已知缺口 | Chrome 尚未支持 `prev/next` 逻辑值 | CSS Wrapped 2025 注记 |

**概念**:浏览器生成的有状态滚动按钮(方向到头自动 disabled)与每子项的标记点(锚链行为 + 读屏 tablist 语义)——纯 CSS 造出可访问轮播。按下滚动约 **85%** 可视区(carousels-with-css.md 明示数值)。

**配方**(carousels-with-css.md,Rachel Andrew,2025-03-20):
```css
.carousel {
  scroll-marker-group: after;
  &::scroll-button(left)  { content: "⬅" / "Scroll Left"; }
  &::scroll-button(right) { content: "⮕" / "Scroll Right"; }
  &::scroll-button(*):focus-visible { outline-offset: 5px; }
  > li::scroll-marker {
    content: ' '; width: 1em; height: 1em;
    border: 1px solid black; border-radius: 50%;
  }
  > li::scroll-marker:target-current { background: black; }
}
```

**真实用例**:官方 Carousel configurator / Carousel gallery / accessible carousel 三 demo(Wrapped 2025 资源区);`scroll-target-group: auto` + `a:target-current` 可把普通锚链目录变成 scroll-spy(Wrapped 2025 §scroll-target-group)。

**可参数化建议**:`markerShape(enum: dot/line/number)`;`groupPosition(enum: before/after)`;`buttonContent(string)`;`snapAlign(enum: start/center/end)`。

**站内相近**:无 → `components/carousel-css`。

---

### 2.12 `scroll-state()` 容器查询 — 建议分类 motion

| 项 | 值 | 出处 |
|---|---|---|
| Spec | CSS Conditional 5 §scroll-state-container | drafts.csswg.org/css-conditional-5/#scroll-state-container |
| Baseline | limited | web-features 3.48.0 |
| Chrome/Edge **133**(2025-01) · `scrolled` 查询 **144** · Firefox/Safari 未支持 | | BCD + new-in-chrome-133 |

**概念**:给"卡住/吸附/可滚"三态原生 CSS 感知:`container-type: scroll-state` + `@container scroll-state(stuck: top)` / `(snapped: x)` / `(scrollable: bottom)`;`scrolled` 查询可检测"已滚离顶部"(Chrome 144)。官方卖点:替代 scroll 事件 + timeout 的 JS 方案(css-scroll-state-queries.md,Argyle,2025-01-15)。

**配方**(CSS Wrapped 2025 §Scroll-state queries 官方,数值 0.25/.5s 出自原文):
```css
.scroller { overflow-x: scroll; scroll-snap-type: x mandatory;
  > div { container-type: scroll-state; scroll-snap-align: center;
    @supports (container-type: scroll-state) {
      > * { transition: opacity .5s ease;
        @container not scroll-state(snapped: x) { opacity: .25; } } } } }
```
stuck 例(new-in-chrome-133.md):`.stuck-top { container-type: scroll-state; }` 子元素查询 `scroll-state(stuck: top)` 添加投影。

**真实用例**:官方 stuck-header 演示与 snapped 高亮轮播(Wrapped 2025 视频);sticky 顶栏"一旦贴顶就加阴影"零 JS。

**可参数化建议**:`state(enum: stuck-top/snapped-x/scrollable-bottom/scrolled)`;`dimOpacity(number 0–1, default 0.25)`;`transitionMs(number, default 500)`。

**站内相近**:无 → `motion/scroll-state-queries`。

---

### 2.13 `sibling-index()` / `sibling-count()` — 建议分类 motion

| 项 | 值 | 出处 |
|---|---|---|
| Spec | CSS Values 5 §tree-counting | drafts.csswg.org/css-values-5/#tree-counting |
| Baseline | **newly since 2026-08-18**(三引擎齐后) | web-features 3.48.0 |
| Chrome/Edge **138**(2025-06-24) · Firefox **154** · Safari **26.2**(iOS 同) | 三引擎齐 | BCD + new-in-chrome-138(2025-06-24) |
| 采用信号 | State of CSS 2025 使用率**最低**的两项(最前沿) | 2025.stateofcss.com/features |

**概念**:元素在兄弟中的 1-based 序号 / 兄弟总数,可进 calc()——JS 计数 + 手写 `--index: 1,2,3...` 的时代结束,列表动态增删后样式自动重排。

**配方**(CSS Wrapped 2025 §Tree counting functions 官方交错入场;`-1` 使首项 0 延迟):
```css
li {
  transition: opacity .25s ease, translate .25s ease;
  transition-delay: calc(.1s * (sibling-index() - 1));
  @starting-style { opacity: 0; translate: 1em 0; }
}
```
环形布局:`rotate: calc(sibling-index() * 360deg / sibling-count())`(tree-counting 官方示例族)。

**真实用例**:Wrapped 2025 shuffle 图片交错入场 demo;圆形菜单/轮盘布局。

**可参数化建议**:`step(number 0–0.5s, default 0.1)`;`startOffset(number)`;`layout(enum: stagger/ring/grid)`(ring 模式用 count 除法公式)。

**站内相近**:motion/stagger-orchestration(机制不同:那是容器 staggerChildren 下发,本条为纯 CSS 无 JS)→ `motion/sibling-index`。

---

### 2.14 `attr()` 高级用法(type() 类型解析)— 建议分类 styles

| 项 | 值 | 出处 |
|---|---|---|
| Spec | CSS Values 5 §attr-notation | drafts.csswg.org/css-values-5/#attr-notation |
| Baseline | limited | web-features 3.48.0 |
| 类型解析 `type()` | Chrome/Edge **133** · Firefox **155** · Safari **27.3** | BCD(css.types.attr.type_function) |
| `declaration-value`/`fallback` | Chrome/Edge 133 · Firefox 119 · Safari 18.4 | BCD |
| Interop 2026 | 独立焦点区 | interop-2026.md |

**概念**:attr() 从「只能用在 content、只能返回字符串」升级为任意属性 + 任意类型解析:`attr(data-x type(<length>), fallback)`——HTML 属性即设计 API。`<custom-ident>` 解析是杀手锏(批量 view-transition-name)。

**配方**(advanced-attr.md,Bramus,2025-01-15;new-in-chrome-133.md 同):
```css
div { color: attr(data-foo type(<color>), red); }

.card {
  view-transition-name: attr(id type(<custom-ident>), none); /* card-1…自动 */
  view-transition-class: card;
}
```
星级评分(CSS Wrapped 2025 官方,`* 20%` 五星换算):
```css
.star-rating {
  --percent-fill: calc(attr(data-rating type(<number>)) * 20%);
  background: linear-gradient(to right, gold var(--percent-fill), transparent var(--percent-fill));
  &::after { content: attr(data-rating); }
}
```

**真实用例**:官方「Auto view-transition-name」CodePen(yyBKLmd);星级组件零 JS。

**可参数化建议**:demo 读 `data-rating/data-color/data-len` 属性实时渲染;`type(enum: color/length/number/custom-ident)` 切换解析演示。

**站内相近**:无 → `styles/attr-advanced`。

---

### 2.15 `@scope` — 建议分类 styles

| 项 | 值 | 出处 |
|---|---|---|
| Spec | CSS Cascade 6 §scope-atrule | drafts.csswg.org/css-cascade-6/#scope-atrule |
| Baseline | **newly since 2026-03-24**(Firefox 146 补齐) | web-features 3.48.0 |
| Chrome/Edge **118**(2023) · Firefox **146** · Safari **26.4**(CSS at-rule;CSSScopeRule API 早在 17.4) | | BCD |
| Interop 2025 | 独立焦点区 | interop-2025.md(2025-02-13) |

**概念**:样式作用域限定 + 道内达外:`@scope (.card) to (.content)` 只影响 .card 内、.content 外的元素;`:scope` 与 `:deep()`(伪类形式 `:scope ~ …`)组合解决"组件根样式"与"插槽穿透"。解决全局类名冲突与 Shadow DOM 样板两个极端之间的问题。

**配方**(MDN @scope 页标准形):
```css
@scope (.card) to (.content) {
  img { border-color: green; }   /* 只命中 card 内、content 外的 img */
}
@scope (.card) { :scope { padding: 1rem; } }  /* 根自身样式 */
```

**真实用例**:设计系统卡片局部样式;CMS 注入内容的防泄漏包裹。Baseline newly(2026-03-24)意味着三引擎已齐。

**可参数化建议**:`scopeRoot(selector string, default ".card")`;`donutHole(selector string, default ".content")`;`probe(string)`(演示命中高亮开关)。

**站内相近**:无 → `styles/scope-at-rule`。

---

### 2.16 `:has()` — 建议分类 styles

| 项 | 值 | 出处 |
|---|---|---|
| Spec | Selectors 4 §relational | drafts.csswg.org/selectors-4/#relational |
| Baseline | **widely since 2026-06-19**(newly 2023-12-19) | web-features 3.48.0 |
| Chrome/Edge 105 · Firefox 121 · Safari 15.4 | 全引擎多年 | BCD |
| 生态 | State of CSS 2025 使用率 80.4%、喜爱度 #1;年度改变最大 #2(仅次于 Grid) | 2025.stateofcss.com |

**概念**:父级/前序选择器——表单校验态上浮到卡片、导航"有下拉就加箭头"、grid 空态布局,全部零 JS。站内虽无专条,但它是其余 15 项的组合底座(`if()` 之前的条件选择器主力)。

**配方**(惯用三连):
```css
.card:has(img)      { grid-template-rows: 200px 1fr; }
.form:has(:invalid) { border-color: red; }
.nav:has(.dropdown:hover) .caret { rotate: 180deg; }
```

**真实用例**:State of CSS 2025 数据本身就是证据(80.4% 使用);各组件库文档已普遍用于 :checked 联动。

**可参数化建议**:`preset(enum: invalid-card/media-card/caret-flip)`;`probe(selector string)`。

**站内相近**:无专条 → `styles/has-selector`(归 styles,作为其余条目的引用基座)。

---

## §3 十个签名巧思(组合即"眼前一亮")

1. **贴边自动去圆角**(官方 @function):`border-radius: --conditional-radius(1rem)`——卡片贴近视口 4px 内圆角自动归零,`clamp(0px, ((100vw - var(--edge-dist)) - 100%) * 1e5, var(--radius))`(CSS Wrapped 2025 §Custom Functions)。
2. **零 JS 列表交错入场**:sibling-index() 计算 `transition-delay: calc(.1s * (sibling-index() - 1))` + `@starting-style { opacity:0; translate:1em 0 }`,增删项自动重排(CSS Wrapped 2025 §Tree counting)。
3. **吸附高亮轮播**:`@container not scroll-state(snapped: x) { opacity: .25 }` + `transition: opacity .5s` + `::scroll-marker:target-current` 反色——滚动状态查询替代全部 scroll 监听(Wrapped 2025 §Scroll-state + §scroll-marker)。
4. **圆角形状变形 hover**:`transition: corner-shape .4s` 让 `round ↔ scoop ↔ squircle` 可动画,花瓣九宫格(`corner-shape: round round scoop; border-radius: 50%`)官方 demo(Wrapped 2025 §corner-shape)。
5. **批量视图过渡命名**:`view-transition-name: attr(id type(<custom-ident>), none)` + `view-transition-class: card` 一行让 N 张卡全部获得独立过渡名(Bramus advanced-attr,2025-01-15)。
6. **一行触屏放大按钮**:`width: if(media(any-pointer: fine): 30px; else: 44px)`——触控目标 44px 无障碍基线内联进任意声明(if-article,2025-07-01)。
7. **文字像素级居中**:`h1, button { text-box: trim-both cap alphabetic }` 按钮/标题/徽标字体半行距全消(Argyle css-text-box-trim,2025-01-14)。
8. **导航 hover 展开**:`width: 80px → calc-size(auto, size)` 配 `:root { interpolate-size: allow-keywords }`,从固定宽滑开到内容自适应宽(new-in-chrome-129.md 原例)。
9. **活的波形旗**:shape() + 百分比/像素混合坐标 + 自定义属性动画,横向伸缩波形不变(Wrapped 2025 §shape() flag 原例)。
10. **星级评分零 JS**:`--percent-fill: calc(attr(data-rating type(<number>)) * 20%)` 驱动 linear-gradient 硬分界填充 + `::after content: attr(data-rating)`(Wrapped 2025 §Advanced attr 官方例)。

---

## §4 来源清单(全部一手,本会话逐条打开核实)

**官方发布文(developer.chrome.com,md.txt 导出)**
- /blog/entry-exit-animations(@starting-style 四件套,Chrome 116/117)
- /blog/new-in-chrome-129(interpolate-size/calc-size)
- /blog/css-text-box-trim(2025-01-14)/ /blog/new-in-chrome-133(attr、scroll-state、text-box)
- /blog/carousels-with-css(2025-03-20)/ /blog/a-customizable-select(2025-03-24)/ /blog/new-in-chrome-135(2025-04-01)
- /blog/reading-flow(2025-05-01)/ /blog/new-in-chrome-137(2025-05-27,reading-flow + if())
- /blog/if-article(2025-07-01)/ /blog/new-in-chrome-138(2025-06-24,sibling-index/count)
- /blog/advanced-attr(2025-01-15)/ /blog/new-in-chrome-139(2025-08-05,corner-shape + @function)
- /blog/new-in-chrome-147(2026-04-07,contrast-color + element-scoped view transitions + border-shape)
- /blog/anchored-container-queries(Chrome 143)/ /blog/delaying-shipping-of-css-functions(@function 136→139)
- chrome.dev/css-wrapped-2025(22 特性全文含配方);chrome.dev/css-wrapped-2024(17 特性索引)

**规范与兼容性**
- MDN BCD current API(24 key,2026-11-28);web-features@3.48.0 data.json(2026-11-26)
- web.dev/blog/interop-2025(2025-02-13)/ interop-2026(2026-02-12)
- webkit.org/blog/18621(Safari 27.3 / visionOS 存在性佐证)

**生态**
- 2025.stateofcss.com/en-US/usage 与 /features(:has() 80.4%、sibling-* 最低、Mixins 缺失榜首、text-box 痛点、animate-to-auto 痛点评论)

**站内(只读)**
- uiux-atlas/scripts/verify-entries.mjs(EXPECTED 219 slug 全清单)
- entries/motion/stagger-orchestration、layout/container-queries、layout/anchor-positioning、color/wcag-contrast、components/select、type/text-wrap-balance、motion/view-transitions、motion/scroll-driven-animations(schema.json,coveredBy 判定依据)

**未证实/边界说明**
- Safari 26.x 与 27.3 的具体发布日期未逐条核对(仅有 BCD 版本号 + webkit.org 存在性佐证);Firefox corner-shape 处于 preview(BCD `version_added:"preview"`);Chrome ::scroll-button 的 `prev/next` 值未实现(CSS Wrapped 2025 官方注记)。
