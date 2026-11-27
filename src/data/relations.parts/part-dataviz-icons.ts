import type { CuratedRelation } from "../relations";

/**
 * 精选关系 part · dataviz + icons(数据可视化与图标体系)—— 分文件填充层
 * (批次 b34-relations-dataviz-icons):relations.ts 的 curatedRelations 在构建期把
 * 本文件与其余四个 part 合并进注册表,既有内联内容原位保留、不搬动。
 *
 * 本批 48 条边全部按「一条关系补两个缺口」原则在 dataviz 12 条目 + icons 12 条目
 * 内部互连(必要时连到表外 3 条:color/multi-theme-tokens、motion/scroll-driven-
 * animations、type/modular-scale-math——均已 ls 核对存在);每条 why 承诺目标页
 * 内容,evidence 为目标条目 zh.mdx 逐字引文(空白归一后子串匹配,≤60 字符)。
 * 同一无序条目对只存一条边,不与 relations.ts 内联(bento-grid→dashboard-density
 * 是唯一涉及本批条目的既有边,未重复)建边。
 *
 * 填写纪律(违反任一条会在 astro build 失败 —— 见 relations.ts 的
 * assertRelationsValid 与 assertCuratedEvidence):
 *  · kind 用判定句式:requires =「读 A 之前必须理解 B」、extends =「A 读完后,B 是自然的下一步」、
 *    pairs-with =「A 与 B 常一起用」、contrasts =「A 与 B 易混/二选一」;
 *  · why 双语一句话,必须承诺目标页内容(禁止「更多/相关」空词单独成理由);
 *  · evidence 必填(新增精选关系硬性要求):目标条目 zh.mdx 或 schema.json 的
 *    逐字引文,≤60 字符,空白归一后做子串匹配,不命中即构建失败,
 *    报错写明本 part 文件 / from / to / 引文原文;
 *  · 数量纪律:每条目 requires ≤2、其余合计 ≤5;
 *  · 不指向自身;不与既有精选(relations.ts 内联 + 其余 part)重复建边
 *    (边仅存单向,同一无序条目对不重复)。
 */
export const partDatavizIcons: Record<string, CuratedRelation[]> = {
  /* ── dataviz 12 条(面板缺口:现有 0-2 条,补至 ≥3)── */

  "dataviz/chart-animation": [
    {
      slug: "dataviz/dataviz-chart-axes",
      kind: "pairs-with",
      why: {
        zh: "分层定律的另一半在轴条目:参考层(轴/网格)为何全程静止——「刻度在动会被误读为数据在动」的原文解释在坐标轴与网格。",
        en: "The other half of the layering law lives in the axes entry: why the reference layer (axes/grid) never animates — the 'moving ticks read as moving data' explanation, in its own words.",
      },
      evidence: "轴刻度变化若做动画,读者会把「刻度移动」误读为「数据移动」",
    },
    {
      slug: "dataviz/small-multiples",
      kind: "contrasts",
      why: {
        zh: "入场三式里扫描讲「进程」,而时间点之间的精确对比是另一形态的领地——两条目把动画与小倍数定为分工而非替代。",
        en: "Of the three entrances, sweep tells 'progress'; precise between-time-point comparison belongs to the other form — both entries cast animation and small multiples as a division of labor.",
      },
      evidence: "动画胜在呈现趋势与运动,小倍数胜在时间点之间的对比",
    },
  ],

  "dataviz/chart-accessibility": [
    {
      slug: "dataviz/dataviz-tooltip-legend",
      kind: "pairs-with",
      why: {
        zh: "交互 tooltip 要补齐 WCAG 1.4.13 三件套(Esc 可关/可悬停/常驻)——本条目只点到为止,验收清单与实现都在图例与提示条目。",
        en: "Interactive tooltips must complete the WCAG 1.4.13 trio (Esc dismissible / hoverable / persistent) — this entry only gestures at it; the audit checklist and implementation live in the tooltip-legend entry.",
      },
      evidence: "无障碍审计一律按「Esc 可关/可悬停/常驻」三清单过一遍,库实现不豁免",
    },
    {
      slug: "dataviz/dataviz-colorblind-safe",
      kind: "pairs-with",
      why: {
        zh: "贴花与直标是色相之外的第二通道,而 ECharts 的 decal 默认关、必须显式开启——模拟核查与冗余编码的完整动线在色盲安全条目。",
        en: "Decals and direct labels are the second channel beyond hue, and ECharts ships decal off by default — the full simulation-and-redundancy workflow lives in the colorblind-safe entry.",
      },
      evidence: "ECharts 用 `aria.decal` 贴花纹理做第二编码",
    },
  ],

  "dataviz/dataviz-categorical-palette": [
    {
      slug: "dataviz/dataviz-color-ordering",
      kind: "contrasts",
      why: {
        zh: "姊妹条目一问之差,最易混:色板回答「有哪些颜色」,色序回答「第 i 个系列拿哪个颜色、谁是主角」——两页对读才分得清。",
        en: "Sister entries one question apart, and easily confused: the palette answers 'which colors exist', the ordering answers 'which color series i takes, who is the lead' — read both to tell them apart.",
      },
      evidence: "色序回答「第 i 个系列拿哪个颜色、谁是主角」",
    },
    {
      slug: "dataviz/dataviz-colorblind-safe",
      kind: "pairs-with",
      why: {
        zh: "按官方顺序选好色板只是半套方案:拿不准就先过三种色觉模拟——色盲安全条目明言「只换安全色板不做冗余,是半套方案」。",
        en: "A palette picked in official order is half the plan: when unsure, run the three CVD simulations — the colorblind-safe entry says outright that a safe palette without redundancy is half a solution.",
      },
      evidence: "只换安全色板不做冗余,是半套方案",
    },
  ],

  "dataviz/dataviz-chart-axes": [
    {
      slug: "dataviz/scale-functions",
      kind: "pairs-with",
      why: {
        zh: "轴把标度值摆上画布:tickCount/gridOpacity 的每一档背后是一次 normalize∘interpolate——标度条目结尾把本条目列为「标度的可视呈现」。",
        en: "Axes put scale outputs onto the canvas: behind every tickCount/gridOpacity tier sits a normalize∘interpolate — the scales entry lists this entry as 'the visual presentation of scales'.",
      },
      evidence: "**dataviz-chart-axes**(标度的可视呈现)",
    },
    {
      slug: "dataviz/small-multiples",
      kind: "pairs-with",
      why: {
        zh: "小面板只留基线+上限刻度+直标、不搬整排网格——小倍数条目把参考层纪律明确指回坐标轴与网格条目,两页是一条纪律的两端。",
        en: "Small panels keep only baseline + top tick + direct label, not a full grid — the small-multiples entry points its reference-layer discipline back to the axes entry; two ends of one rule.",
      },
      evidence: "不搬整排网格与图例(参考层纪律见坐标轴与网格条目)",
    },
  ],

  "dataviz/dataviz-chart-selection": [
    {
      slug: "dataviz/dataviz-chart-axes",
      kind: "pairs-with",
      why: {
        zh: "选型定了图形,轴域纪律接手:柱/面积零基线、折线可例外——同一 FT 判据在轴条目成文,「截断失真可算」的几何两页对照读。",
        en: "Selection picks the form, then axis-domain discipline takes over: bars/areas zero-baseline, lines exempt — the same FT criterion is written up in the axes entry; read the truncation geometry across both.",
      },
      evidence: "柱/面积图「Must always start at 0 on the axis」,折线图可不从零",
    },
    {
      slug: "dataviz/dataviz-categorical-palette",
      kind: "pairs-with",
      why: {
        zh: "「数据映射变化不做渐变演出」是两页共享的准则:选型条目即时重绘的理由与分类色板条目同一句——重映射不伪装成颜色过渡。",
        en: "'Data remapping is not staged as a gradient' is a rule both pages share: the selection entry's instant-redraw rationale is the categorical-palette entry's own sentence — remaps never pose as color transitions.",
      },
      evidence: "数据映射类动效应避免颜色渐变伪装成数据变化",
    },
  ],

  "dataviz/dataviz-color-ordering": [
    {
      slug: "dataviz/dataviz-colorblind-safe",
      kind: "pairs-with",
      why: {
        zh: "乱序与跳色的代价要拿模拟说话:色序条目的经验法则直接指向三种色觉模拟——「模拟全过+冗余默认开」才算色盲安全。",
        en: "The cost of shuffled or skipped order is settled by simulation: the ordering entry's rule of thumb points straight at the three-model check — 'all simulations pass + redundancy on' is the bar.",
      },
      evidence: "模拟三型 × severity=1 全过 + 冗余编码默认开,才算「色盲安全」",
    },
    {
      slug: "dataviz/dataviz-tooltip-legend",
      kind: "pairs-with",
      why: {
        zh: "色序的下游是读值通道:单焦点直标、多系列等权回退图例——图例缺省档 none 不是删图例,是切到直标原则,规范在图例与提示条目。",
        en: "The ordering's downstream is the reading channel: direct-label a single focus, fall back to the legend for equal-weight series — the legend's none tier isn't deletion but a switch to direct labels, specified in the tooltip-legend entry.",
      },
      evidence: "图例缺省档 none 不是删图例了事,而是切到 jfly 原则",
    },
  ],

  "dataviz/dataviz-colorblind-safe": [
    {
      slug: "dataviz/dataviz-ordinal-scale",
      kind: "pairs-with",
      why: {
        zh: "模拟核查过了关,选阶再进一步:单色亮度阶只动亮度、色盲灰度天然安全——序数色阶条目把 Blues 列为默认档。",
        en: "Once simulation passes, go one further when picking a ramp: a monochrome luminance scale moves lightness only and is natively CVD/grayscale safe — the ordinal-scale entry makes Blues its default.",
      },
      evidence: "monochrome(Blues)只动亮度,色盲/灰度天然安全,是默认档",
    },
    {
      slug: "color/multi-theme-tokens",
      kind: "extends",
      why: {
        zh: "核查通过后把安全色沉淀成语义主题:GitHub Primer 的色盲专用主题正是「换一张映射表即生成色盲模式」的工程化完整版。",
        en: "After the check passes, bank the safe colors as semantic themes: GitHub Primer's colorblind-specific themes are the full engineering form of 'swap one mapping table, get a CVD mode'.",
      },
      evidence: "Primer 9 套主题(亮暗 × 高对比 × 色盲)全部由语义层换映射表承载",
    },
  ],

  "dataviz/dataviz-dashboard-density": [
    {
      slug: "dataviz/small-multiples",
      kind: "pairs-with",
      why: {
        zh: "同一批 Grafana 源码常量(24 列/30px 行高/8px 间距)的两处落点:密度条目管仪表盘网格,小倍数条目把面板阵列讲成并排对比语义。",
        en: "The same Grafana source constants (24 cols / 30px rows / 8px gap) land in two places: density owns the dashboard grid, small-multiples reads the panel array as side-by-side comparison.",
      },
      evidence: "仪表盘面板阵列就是小倍数的工程化落地",
    },
  ],

  "dataviz/dataviz-ordinal-scale": [
    {
      slug: "dataviz/scale-functions",
      kind: "pairs-with",
      why: {
        zh: "色阶是映射管线的末段:t 从标度层出来后按档取色——标度条目结尾把本条目列为姊妹条目(t→色带那段)。",
        en: "The color ramp is the last stage of the mapping pipeline: t arrives from the scale layer and picks the bin color — the scales entry lists this entry as its sister (the t→color-band stage).",
      },
      evidence: "**dataviz-ordinal-scale**(t→色带那段)",
    },
    {
      slug: "dataviz/dataviz-categorical-palette",
      kind: "contrasts",
      why: {
        zh: "都叫「色板」易混:分类色板只解决「哪个系列用哪个颜色」、整表按官方顺序取用;有序值域的分档上色是序数色阶的领地——两页对读才分得清。",
        en: "Both are called palettes, easily confused: the categorical board only settles 'which series takes which color', drawn as one officially-ordered table; binned color for ordered value domains is the ordinal scale's territory — read both to tell them apart.",
      },
      evidence: "分类色板只解决「哪个系列用哪个颜色」",
    },
  ],

  "dataviz/dataviz-tooltip-legend": [
    {
      slug: "dataviz/chart-animation",
      kind: "pairs-with",
      why: {
        zh: "tooltip 的显隐与位移是图表动效预算的一部分:0.4s 过渡与入场 1000ms/hover 400ms 同表对档——动效条目把交互层浮动纳入同一纪律。",
        en: "Tooltip show/hide and drift belong to the chart's motion budget: the 0.4s transition is tiered in the same table as the 1000ms entrance and 400ms hover — the animation entry folds interactive floats into one discipline.",
      },
      evidence: "tooltip 的 `transitionDuration: 0.4`",
    },
    {
      slug: "dataviz/dataviz-chart-selection",
      kind: "pairs-with",
      why: {
        zh: "直标还是图例,先回到选型:labels 参数给 direct/legend 两档、段高不足自动降级——jfly 原文「图上直标优于远处对色图例」是共同出处。",
        en: "Direct label or legend goes back to selection: the labels parameter offers direct/legend tiers and auto-degrades on tight segments — jfly's 'label on the graph' quote is the shared source.",
      },
      evidence: "jfly CUD 原文「图上直标优于远处对色图例」",
    },
  ],

  "dataviz/scale-functions": [
    {
      slug: "motion/scroll-driven-animations",
      kind: "pairs-with",
      why: {
        zh: "viewProgress 归一化公式的 CSS 原生形态:scroll() 时间轴把同一套「先归一化再映射」交给浏览器——进度条 0→100% 是官方教科书用例。",
        en: "The CSS-native form of the viewProgress normalization: the scroll() timeline hands 'normalize first, then map' to the browser — a 0→100% progress bar is the official textbook case.",
      },
      evidence: "**进度条**:随容器滚动 0→100%,官方教科书用例",
    },
    {
      slug: "type/modular-scale-math",
      kind: "pairs-with",
      why: {
        zh: "同构旁证的第三站:字阶的 fluidClamp 也是「先归一化再映射」——一行 clamp 就是一段线性回归,斜率与截距的推导在字阶数学条目。",
        en: "The third isomorphic stop: the type scale's fluidClamp is the same 'normalize then map' — one clamp line is one linear regression, with slope and intercept derived in the modular-scale entry.",
      },
      evidence: "一行 clamp = 一段线性回归",
    },
  ],

  "dataviz/small-multiples": [
    {
      slug: "dataviz/dataviz-tooltip-legend",
      kind: "pairs-with",
      why: {
        zh: "小面板没有图例的生存空间:面板标题直标系列名+最新值——「嵌入式小图 none + 直标」是图例与提示条目的经验档。",
        en: "Small panels have no room for a legend: the panel title direct-labels series name + latest value — 'embedded small chart: none + direct label' is the tooltip-legend entry's own rule of thumb.",
      },
      evidence: "嵌入式小图 none + 直标",
    },
    {
      slug: "dataviz/dataviz-color-ordering",
      kind: "pairs-with",
      why: {
        zh: "每面板一主角 = 色序强调策略的并排版:灰底彩突出/一图一主角在单图内执行,小倍数把同一叙事按面板拆开执行。",
        en: "One lead per panel is the side-by-side version of the ordering's emphasis strategy: gray-context accenting runs inside one chart, small multiples split the same story across panels.",
      },
      evidence: "强调是零和资源——一图一主角",
    },
  ],

  /* ── icons 12 条(面板缺口:全部现有 0 条,补至 ≥3)── */

  "icons/favicon-stack": [
    {
      slug: "icons/icon-color-states",
      kind: "contrasts",
      why: {
        zh: "两种「换色」别混:favicon 换色是文件内嵌 @media 的静态分支(只属于 SVG 档),界面图标换色是宿主 color 一处声明全链继承。",
        en: "Two kinds of 'recoloring' not to conflate: favicon recoloring is an in-file @media branch (SVG tier only), UI icon recoloring is one host color declaration inherited down the chain.",
      },
      evidence: "`currentColor` 是「同元素 color 属性值」(CSS Color 4 §6.4 原文)",
    },
    {
      slug: "icons/icon-font-vs-svg",
      kind: "pairs-with",
      why: {
        zh: "favicon 清单把 icon.svg 放现代浏览器首选位——font-vs-svg 条目的结论(内嵌 SVG 没有外部失败态)正是这一档存在的理由。",
        en: "The favicon checklist puts icon.svg first for modern browsers — the font-vs-svg verdict (inline SVG has no external failure states) is the reason that tier exists.",
      },
      evidence: "SVG 路线内嵌文档,**没有外部失败态**——只要页面在,图标就在",
    },
  ],

  "icons/icon-aria-accessible": [
    {
      slug: "icons/icon-sprite-symbols",
      kind: "pairs-with",
      why: {
        zh: "摘树纪律在雪碧图上的落点:模板 svg 与引用实例同样 aria-hidden,symbol 的「结构化定义促进无障碍」由自带 viewBox 承载。",
        en: "Where tree-removal discipline lands in sprites: the template svg and its use instances are aria-hidden alike, and the symbol's structured-definition accessibility rides on its own viewBox.",
      },
      evidence: "自带 viewBox,结构化定义 \"promote accessibility\"",
    },
    {
      slug: "icons/icon-button",
      kind: "pairs-with",
      why: {
        zh: "规则页读完看工程化现场:名在按钮层、装饰化、48dp 热区——按钮条目把摘树红线与命名铁律做成可审计实验。",
        en: "After the rules page, the engineering floor: name on the button layer, decorative icon, 48dp target — the button entry turns the tree-removal red line and naming rules into an auditable experiment.",
      },
      evidence: "名称写在按钮层,不写在 SVG 上",
    },
  ],

  "icons/icon-button": [
    {
      slug: "icons/icon-color-states",
      kind: "pairs-with",
      why: {
        zh: "按钮有了名与热区,还要有状态对比:3:1 是状态色的硬底线——「任何状态保住 3:1,2.999:1 算失败」在状态色条目做成核算面板。",
        en: "A button with a name and a target still needs state contrast: 3:1 is the hard floor — 'any state holds 3:1, 2.999:1 fails' is a live calculator in the color-states entry.",
      },
      evidence: "任何状态保住 3:1——2.999:1 算失败",
    },
    {
      slug: "icons/icon-grid-24",
      kind: "pairs-with",
      why: {
        zh: "按钮里的字形默认 24px,出处正是 Material 展示区——网格条目给 24/20 档与键程,按钮条目给热区(24 法定/48 舒适)。",
        en: "The glyph inside a button defaults to 24px, straight from Material's display area — the grid entry supplies the 24/20 tiers and keylines, the button entry the targets (24 legal / 48 comfortable).",
      },
      evidence: "展示区 **24×24 dp**;密集布局缩至 **20dp**",
    },
  ],

  "icons/icon-color-states": [
    {
      slug: "icons/icon-motion",
      kind: "pairs-with",
      why: {
        zh: "状态反馈的时间维度:换色过渡走 M3 钦定区间 150–200ms + standard 缓动——动效条目是这组 token 的出处条目。",
        en: "The time dimension of state feedback: color transitions ride M3's mandated 150–200ms + standard easing — the motion entry is where those tokens are sourced.",
      },
      evidence: "150–200ms + standard",
    },
    {
      slug: "icons/icon-lucide-set",
      kind: "pairs-with",
      why: {
        zh: "currentColor 染色契约「五套源文件均预配置」——这套契约背后的网格/线宽/许可对照矩阵在选型条目成表。",
        en: "The currentColor contract is 'preconfigured across all five sets' — the grid/stroke-width/license comparison matrix behind that claim is tabulated in the set-selection entry.",
      },
      evidence: "对照矩阵(官方核验值,07 §0/§1):",
    },
    {
      slug: "icons/icon-aria-accessible",
      kind: "pairs-with",
      why: {
        zh: "「换色不改语义」的前提是摘树纪律:装饰图标 aria-hidden、可聚焦元素红线——无障碍条目是这条注释的出处页。",
        en: "'Recolor without touching semantics' presupposes tree-removal discipline: decorative icons aria-hidden, the focusable red line — the accessibility entry is the source page for that footnote.",
      },
      evidence: "纯装饰图标摘树",
    },
  ],

  "icons/icon-font-vs-svg": [
    {
      slug: "icons/icon-sprite-symbols",
      kind: "pairs-with",
      why: {
        zh: "SVG 路线的批量交付形态:Feather 官方雪碧图外链用法是各套对照里唯一写进 README 的——symbol/use 机制在雪碧条目全量拆解。",
        en: "The SVG route's bulk delivery form: Feather's official external sprite is the only README-documented usage across the surveyed sets — the symbol/use mechanics unfold in the sprite entry.",
      },
      evidence: "外链雪碧图(SVG2 起 href 取代 xlink:href;必须同源)",
    },
    {
      slug: "icons/icon-lucide-set",
      kind: "pairs-with",
      why: {
        zh: "「现代项目默认 inline SVG」的选型结论在六套对照里成完整矩阵:先定网格(24 还是 256),再定线宽哲学,最后核许可与维护活跃度。",
        en: "The 'modern projects default to inline SVG' verdict becomes a full matrix in the six-set comparison: settle the grid (24 or 256) first, then the stroke-width philosophy, then license and maintenance.",
      },
      evidence: "先定网格(24 还是 256),再定线宽哲学(定值/例外/变轴),最后核许可与维护活跃度",
    },
  ],

  "icons/icon-grid-24": [
    {
      slug: "icons/icon-system-design",
      kind: "extends",
      why: {
        zh: "单网格读完把契约扩成系统:键程/整数坐标/安全区在审计台上机器可判——系统条目的 overlay 三档全部由这些调研值驱动。",
        en: "From one grid to a system-wide contract: keylines, integer coordinates and safe areas become machine-checkable on the audit bench — the system entry's three overlays are driven by exactly these values.",
      },
      evidence: "键程档画出方 18×18/圆 Ø20/两块长方形",
    },
    {
      slug: "icons/icon-optical-sizing",
      kind: "extends",
      why: {
        zh: "键程数值读完看理由:「圆比方大 2dp」是写进官方规范的光学补偿——为什么圆是 Ø20、偏心 ≤0.5、模糊法终审,光学条目展开。",
        en: "After the keyline numbers, the reasons: 'circle 2dp larger than square' is an official optical compensation — why the circle is Ø20, the ≤0.5 offset, the blur-test final audit, all in the optical entry.",
      },
      evidence: "**圆 Ø20 / 方 18×18**:Material system-icons 键程官方值",
    },
  ],

  "icons/icon-lucide-set": [
    {
      slug: "icons/icon-sprite-symbols",
      kind: "pairs-with",
      why: {
        zh: "选型读完接交付形态:Feather 官方雪碧图是各套中唯一的外链用法——雪碧条目给 symbol/use 全套机制与同源约束。",
        en: "From set selection to delivery form: Feather's official sprite is the only external-link usage among the sets — the sprite entry lays out the full symbol/use mechanics and same-origin constraint.",
      },
      evidence: "README 给出五套中唯一的外链雪碧图官方用法",
    },
    {
      slug: "icons/icon-stroke-fill",
      kind: "pairs-with",
      why: {
        zh: "线宽哲学的落点在描边条目:2px 定值、1.5px 例外、变轴三条路线的 SVG 属性形态与四件套源码定值逐项可查。",
        en: "The stroke-width philosophy lands in the stroke-fill entry: the SVG attribute forms of the 2px standard, 1.5px exception and variable-axis routes, each default verifiable in source.",
      },
      evidence: "Lucide `packages/lucide/src/defaultAttributes.ts` 源码定值",
    },
  ],

  "icons/icon-motion": [
    {
      slug: "icons/icon-stroke-fill",
      kind: "pairs-with",
      why: {
        zh: "描边绘制与填充点亮都发生在裸路径上:dash 默认态必须全绘、fill 用 fill-opacity——这些属性的继承语义在描边填充条目。",
        en: "Stroke drawing and fill lighting both act on bare paths: dash must rest fully drawn, fill animates fill-opacity — the inheritance semantics of these attributes live in the stroke-fill entry.",
      },
      evidence: "描边绘制类动效详见 icon-motion 条目",
    },
    {
      slug: "icons/icon-font-vs-svg",
      kind: "pairs-with",
      why: {
        zh: "变量轴动画走的是字体路线:渲染链(码位→字体文件→字形)的每一环都是失败点——「先子集化再动画」的完整失败面在对照条目。",
        en: "Variable-axis animation rides the font route: every link in the rendering chain (codepoint → font file → glyph) can fail — the full failure surface behind 'subset before you animate' lives in the comparison entry.",
      },
      evidence: "字体路线的渲染链是「码位 → 字体文件 → 字形 → `color` 染色」",
    },
  ],

  "icons/icon-optical-sizing": [
    {
      slug: "icons/icon-font-vs-svg",
      kind: "contrasts",
      why: {
        zh: "同一个光学问题,两条交付路线:SVG 手绘补偿(Ø20/偏心)vs 可变字体 opsz/GRAD 四轴插值——font-vs-svg 条目给完整对照。",
        en: "One optical question, two delivery routes: hand compensation in SVG (Ø20, offset) vs variable-font opsz/GRAD axis interpolation — the font-vs-svg entry carries the full comparison.",
      },
      evidence: "`opsz/wght/GRAD/FILL` 四轴",
    },
    {
      slug: "icons/icon-system-design",
      kind: "pairs-with",
      why: {
        zh: "偏心补偿与模糊法不是手感玄学:系统条目把它们写进贡献检查单、在 overlay/audit 台上机器可判——光学条目是判据出处。",
        en: "Optical offset and the blur test are not vibes: the system entry writes them into the contribution checklist and makes them machine-checkable on the overlay/audit bench — the optical entry is where the criteria come from.",
      },
      evidence: "模糊法验收、光学偏心」写成贡献者必须过的检查单",
    },
  ],

  "icons/icon-sprite-symbols": [
    {
      slug: "icons/icon-stroke-fill",
      kind: "pairs-with",
      why: {
        zh: "「引用时已定义属性被忽略」的另一半在描边条目:path 裸写、四件套设在根——雪碧染色链不断,靠的是属性放对位置。",
        en: "The other half of 'defined attributes are ignored on use' lives in the stroke entry: bare paths, the four-piece default set on the root — the sprite color chain stays intact by placing attributes correctly.",
      },
      evidence: "已定义的属性被引用值忽略",
    },
    {
      slug: "icons/icon-color-states",
      kind: "pairs-with",
      why: {
        zh: "雪碧染色链的终点是宿主一处 color:状态切换的 3:1 核算与擦线色警告在状态色条目——继承链写错,断点即刻现形。",
        en: "The sprite color chain terminates at one host color: the 3:1 state accounting and borderline-color warnings live in the color-states entry — get the inheritance chain wrong and the break shows immediately.",
      },
      evidence: "宿主一处 color;擦线色配纯白底",
    },
  ],

  "icons/icon-stroke-fill": [
    {
      slug: "icons/icon-grid-24",
      kind: "pairs-with",
      why: {
        zh: "四件套长在 24 网格上:线宽 2 与键程/活动区同出自 Material 体系——先懂画布(修剪区/活动区)再谈上墨。",
        en: "The four-piece default set sits on the 24 grid: stroke 2 and the keylines/live area come from the same Material system — understand the canvas (trim/live areas) before inking.",
      },
      evidence: "画布 24×24(修剪区 trim area),内容限制在活动区(live area)",
    },
    {
      slug: "icons/icon-optical-sizing",
      kind: "pairs-with",
      why: {
        zh: "填充点亮后视觉重量会变:并排模糊核对灰度是否失衡——Lucide 的验收技法在光学缩放条目展开成工具。",
        en: "Filling a path shifts its visual weight: blur the pair and check the gray balance — Lucide's acceptance technique becomes a tool in the optical-sizing entry.",
      },
      evidence: "与 circle/square 并排整体模糊,灰度不应明显失衡",
    },
  ],

  "icons/icon-system-design": [
    {
      slug: "icons/favicon-stack",
      kind: "pairs-with",
      why: {
        zh: "图标系统定稿后的站点级出口:favicon 五件套是另一套「极小集」清单——根目录 ico、20px 内边距、409 安全圆各有硬约束。",
        en: "The site-level exit after an icon system ships: the favicon five-plus-one list is another minimal set — root-directory ico, 20px padding and the 409 safe circle each carry hard constraints.",
      },
      evidence: "旧浏览器与 RSS 阅读器的兜底——RSS 阅读器只认 `/favicon.ico` 这个路径",
    },
    {
      slug: "icons/icon-stroke-fill",
      kind: "pairs-with",
      why: {
        zh: "系统契约的线宽层落在描边条目:一套一个数、1.5px 例外不可混入、细线 1.4.11 负债——逐项有源码定值。",
        en: "The system contract's stroke-width layer lands in the stroke entry: one number per set, the 1.5px exception stays separate, thin-line WCAG 1.4.11 debt — each item has a source-verified value.",
      },
      evidence: "Heroicons `src/24/outline/bars-3.svg` 真实文件实测",
    },
  ],
};
