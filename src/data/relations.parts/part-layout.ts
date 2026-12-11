import { expandCurated, type CuratedRelation } from "../relations-compact";

/**
 * 精选关系 part · layout(布局与响应式)—— 分文件填充层(批次 b34-relations-layout):
 * relations.ts 的 curatedRelations 在构建期把本文件与其余四个 part 合并进注册表,
 * 既有内联内容原位保留、不搬动。本批覆盖 layout 全部 16 条 + type 9 条缺口条目,
 * 并以反向推导同时给关系目标条目补面板(一条边补两个缺口)。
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
/* 元组字段序:target\tkind\twhyZh\twhyEn\tevidence(无 evidence 的段留空;展开与形态见 ../relations-compact.ts) */
export const P_LAYOUT_AUTO_FIT_MINMAX_1 = "layout/grid-math\textends\t读完行为读代数:轨道数公式 ⌊(C+gap)/(min+gap)⌋、实宽推导与槽宽边界,在本条目的姊妹篇 grid-math 逐步展开。\tAfter the behavior, the algebra: the track-count formula, real-width derivation and gutter bounds unfold step by step in the sister entry grid-math.\t能放下几列? n* = ⌊(C + g) / (minCol + g)⌋";
export const P_LAYOUT_AUTO_FIT_MINMAX_2 = "layout/container-queries\tcontrasts\t无断点自适应的两种路线易混:网格层按容器宽重排列数,@container 让组件内部按宿主宽分支——分层使用,不是竞品。\tTwo breakpoint-free routes are easy to blur: the grid re-resolves column count per container width, @container branches the component per host width — layered use, not rivals.\t这就是「组件级流式」:无需任何 JS 或断点";
export const P_LAYOUT_GRID_MATH_1 = "layout/subgrid\tpairs-with\t栅格代数的 ③ 式现场:列宽公式与 auto-fit 推导之外,subgrid 把父网格行轨道借给卡片做跨卡对齐——姊妹条目互为工程闭环。\tStage three of the grid algebra: beyond the column formula and auto-fit derivation, subgrid lends parent row tracks to cards for cross-card alignment — a closing engineering loop.\t继承父网格轨道定义(调研 05§4)";
export const P_LAYOUT_GRID_MATH_2 = "layout/holy-grail\tpairs-with\t骨架与代数配套:holy-grail 用 grid-template-areas 拼出 header/side/main/footer 整页骨架,列定义与槽宽正好吃上本条目的公式。\tSkeleton and algebra pair up: holy-grail assembles the header/side/main/footer page skeleton via grid-template-areas — its column definitions consume this entry's formulas.\t**同名 token 合并为命名区域**,可被 grid-placement 属性引用";
export const P_LAYOUT_GRID_LANES_1 = "layout/auto-fit-minmax\tpairs-with\t泳道的轨道列就是一行 auto-fill/minmax:列数解析、gap 参与计算的公式与空轨道回收,先在 auto-fit-minmax 看熟再读泳道堆叠。\tThe lane's track columns are one line of auto-fill/minmax: master the count formula, gap arithmetic and empty-track recycling in auto-fit-minmax before lane stacking.\t轨道数 = `⌊(容器宽 + gap) / (min + gap)⌋`,gap 参与计算。";
export const P_LAYOUT_GRID_LANES_2 = "layout/masonry-columns\tcontrasts\t瀑布流今昔二选一:columns 全平台可用但顺序按列,grid-lanes 保行序却仍是实验性语法——顺序敏感内容两者都别用,双写做渐进增强。\tMasonry, old and new: columns works everywhere but reads column-first; grid-lanes keeps row order yet is still experimental — neither for order-sensitive content, double-declare for enhancement.\t卡片顺序按列排布——MDN 明确列为局限:不适合按行序阅读的场景";
export const P_LAYOUT_SUBGRID_1 = "type/baseline-grid\tpairs-with\t跨卡对齐的最终判据回到基线:subgrid 共享行轨道后,标题/页脚行盒是否落格,用基线网格的步长判据与可视化叠加验收。\tCross-card alignment settles on the baseline: once subgrid shares row tracks, whether title/footer line boxes land on the grid is judged by the baseline grid's step rule and overlay.\t判据是「步长整数倍或半步」";
export const P_LAYOUT_SUBGRID_2 = "layout/holy-grail\tpairs-with\t设计系统的两半接力:整页骨架交给 grid-template-areas 命名区域,组件内部对齐交给 subgrid——组件轨道即页面轨道。\tTwo halves of a design system in relay: the page skeleton goes to named template areas, in-component alignment to subgrid — the component's tracks are the page's tracks.\t重排 = 改字符串:侧栏换边、移动堆叠零 DOM 改动";
export const P_LAYOUT_HOLY_GRAIL_1 = "layout/split-view\tcontrasts\t同为两栏页面,谁说了算是分界:圣杯是设计定的语义骨架(命名区域拼串重排),split-view 是用户拖出来的运行时分栏。\tTwo-pane pages with two masters: the holy grail is a designer-fixed semantic skeleton (template-area strings), split-view is a user-dragged runtime split.\tDOM 上就是「左栏 + 分隔条 + 右栏」三兄弟";
export const P_LAYOUT_HOLY_GRAIL_2 = "layout/position-sticky\tpairs-with\t骨架就位后的常配工程:页头/侧栏吸顶驻留——粘滞范围以父容器为界,与命名区域各管各的,DOM 顺序恒定保读屏稳定。\tThe fitting that follows the skeleton: sticky headers and sidebars — stickiness is bounded by the parent container and coexists with named areas under a stable DOM order.\t粘滞范围以**父容器**为界";
export const P_LAYOUT_MASONRY_COLUMNS_1 = "layout/auto-fit-minmax\tcontrasts\t零依赖卡片墙的两条路线二选一:columns 让内容沿列流动、顺序按列,auto-fit 网格保行序整齐——按内容是否顺序敏感选。\tTwo zero-dependency card walls, pick one: columns flows content down each column (column order), the auto-fit grid keeps row order — choose by whether order matters.\t被 CSS-Tricks 称为「CSS Grid 中的顶级技巧之一」";
export const P_LAYOUT_MASONRY_COLUMNS_2 = "layout/responsive-images\tpairs-with\t图片墙的供图侧:瀑布流槽位宽窄不定,sizes 断点跟着布局槽位走,width/height 属性先把每张图的占位锁住。\tThe supply side of image walls: masonry slots vary in width, so sizes follows layout slots and the width/height attributes lock each image's placeholder first.\tsizes 断点跟着布局槽位走,而不是跟着设备型号走";
export const P_LAYOUT_RESPONSIVE_IMAGES_1 = "layout/aspect-ratio\tpairs-with\t响应式图片的零位移占位几何:width/height 属性给内在比例,比例盒 + object-fit 决定裁切——CLS 防线在 aspect-ratio 展开。\tThe zero-shift placeholder geometry of responsive images: intrinsic ratio from width/height attributes, cropping from ratio box + object-fit — the CLS defense unfolds in aspect-ratio.\t让浏览器在加载前就按内在比例占位,这本身是 CLS 防线";
export const P_LAYOUT_RESPONSIVE_IMAGES_2 = "layout/grid-lanes\tpairs-with\tPinterest 式图片墙是泳道的规范点名场景:图高不一先带好宽高属性,泳道按「剩余空间最多的列」放置才量得准。\tPinterest-style image walls are the spec's named scene for lanes: ship width/height attributes first so largest-space placement measures true.\t「条目放入剩余空间最多的列」的典型示例直接点名 Pinterest 搜索结果页";
export const P_LAYOUT_ASPECT_RATIO_1 = "motion/skeleton-loading\tpairs-with\t骨架块要在内容到达前占住正确几何:比例锁给出图片卡的真实高度,占位/内容同尺寸零位移是两条目共享的验收线。\tSkeleton blocks must hold the real geometry before content arrives: the ratio lock supplies the true height — same-size placeholder with zero shift is the shared acceptance bar.\t占位块与内容块**尺寸对齐**,切换时不发生布局跳动";
export const P_LAYOUT_ASPECT_RATIO_2 = "layout/container-queries\tpairs-with\t比例盒也能被查询:@container 的可查询特征清单含 aspect-ratio——比例锁定与容器分支在同一套机制里衔接。\tRatio boxes are queryable too: aspect-ratio sits in @container's queryable feature list — ratio locking and container branching join in one mechanism.\tinline-size/block-size/aspect-ratio/orientation";
export const P_LAYOUT_CONTAINER_QUERIES_1 = "layout/split-view\tpairs-with\t分栏与容器查询是条目明载的联动:右栏声明 container-type,拖窄栏宽时栏内卡片自动翻排——组件断点跟着栏走,不跟视口走。\tSplit panes and container queries are a documented pair: container-type on the right pane re-flows the cards as you drag — component breakpoints follow the pane, not the viewport.\t「分栏」与「容器查询」联动后,拖窄栏宽会看到卡片自动翻排";
export const P_LAYOUT_SPLIT_VIEW_1 = "layout/custom-scrollbar\tpairs-with\t分栏内容区就是密集滚动现场:IDE 式双栏普遍给代码/列表面板 thin 细滚动条——省空间不抢注意力,根继承即全站生效。\tSplit panes are dense-scrolling scenes: IDE-style panes give code and list panels thin scrollbars — space-saving, unobtrusive, inherited site-wide from the root.\t文档站与 IDE 风 Web 应用普遍给代码面板";
export const P_LAYOUT_CUSTOM_SCROLLBAR_1 = "motion/scroll-overflow\tpairs-with\t同一只滚动容器的两件治理:scrollbar-width/color 管滚动条形态与槽位,overscroll-behavior 管滚动链与回弹——thin + contain 是同一份惯例。\tTwo governances of one scroll container: scrollbar-width/color own the bar's form and gutter, overscroll-behavior owns the scroll chain — thin + contain is one convention.\t`scrollbar-width: thin`(省空间而非审美,MDN)";
export const P_LAYOUT_CUSTOM_SCROLLBAR_2 = "layout/position-sticky\tpairs-with\t滚动容器治理读完看内容驻留:position-sticky 触阈值吸附、不脱离文档流,祖先链 overflow 会劫持粘滞——同一只容器的另一半工程。\tAfter governing the scroll container, read content residency: position-sticky docks at a threshold, stays in flow, and any overflow ancestor hijacks it — the other half of the same container.\t祖先链上任何 `overflow: hidden/auto/scroll` 都会劫持它";
export const P_LAYOUT_POSITION_STICKY_1 = "layout/safe-area\tpairs-with\t吸顶页头在全面屏上还有第二道阈值:top 偏移要叠加 env(safe-area-inset-top),四向留边都要写、旋转时 left/right 交接。\tSticky headers carry a second threshold on notch screens: the top offset stacks with env(safe-area-inset-top), all four insets written, left/right taking over in landscape.\t四向各一个值,可带回退";
export const P_LAYOUT_POSITION_STICKY_2 = "layout/anchor-positioning\tcontrasts\t两种「定住」易混:sticky 在滚动流内触阈值吸附,anchor 把浮层系在页面锚点、滚出视口自动隐藏——参照物与语义都不同。\tTwo ways to 'stay put' are easy to blur: sticky docks inside the scroll flow at a threshold; anchor tethers floating layers to a page anchor and hides when it scrolls out.\t浮层放不下自动翻面,锚点滚出视口自动隐藏";
export const P_LAYOUT_SAFE_AREA_1 = "layout/container-queries\tpairs-with\t同一条渐进增强纪律的两处应用:安全区「16px 在前、calc(env()) 在后」,容器查询「64px 在前、18cqw 在后」——不支持时各落回固定值。\tOne progressive-enhancement discipline applied twice: safe-area puts 16px before calc(env()), container queries put 64px before 18cqw — both fall back to fixed values.\t固定值在前,容器单位在后";
export const P_LAYOUT_SAFE_AREA_2 = "components/drawer\tpairs-with\tsafe-area 留边的典型受让对象:drawer 的 bottom sheet 从视口底缘长出、自带底部「确定/重置」操作行——env(safe-area-inset-bottom) 要让开的正是这一段。\tA typical recipient of safe-area insets: the drawer's bottom sheet grows from the viewport's bottom edge with its own confirm/reset row — exactly what env(safe-area-inset-bottom) must clear.\t上滑呼出、内放多组筛选项、底部「确定/重置」";
export const P_LAYOUT_ANCHOR_POSITIONING_1 = "components/tooltip\tpairs-with\ttooltip 的「触发元素+气泡」在原生 CSS 有了专用引擎:anchor-name/position-area 把绝对定位量测换成声明式九宫格选位与溢出翻面。\tThe tooltip's trigger-plus-bubble gets a native CSS engine: anchor-name and position-area replace measured absolute positioning with declarative placement and overflow flip.\t触发元素保持相对定位的锚点身份,气泡绝对定位挂在它的四个方位之一";
export const P_LAYOUT_ANCHOR_POSITIONING_2 = "motion/overlay-entrance\tpairs-with\t锚点定位只管「在哪」:浮层「怎么出现」归入场编排——transform-origin 按锚点方向、aria-expanded 焦点交接在 overlay-entrance。\tAnchor positioning only decides 'where': how the layer appears belongs to entrance choreography — transform-origin per anchor side and aria-expanded focus hand-off live in overlay-entrance.\t焦点打开入面板/关闭归还触发钮";
export const P_LAYOUT_LOGICAL_PROPERTIES_1 = "layout/writing-modes\tpairs-with\t逻辑属性的轴随书写模式转动:padding-block 在 vertical-rl 下自动变左右——物理写法永远做不到,两条目官方互指天然联动。\tLogical axes rotate with the writing mode: padding-block turns horizontal under vertical-rl — impossible for physical syntax; the two entries name each other as natural companions.\t与 logical-properties 条目天然联动";
export const P_LAYOUT_LOGICAL_PROPERTIES_2 = "components/avatar\tpairs-with\t组件层已在消费逻辑属性:头像组的负重叠间距用 margin-inline-start 写——dir 翻转时重叠方向自动镜像,组件代码零改动。\tComponents already consume logical syntax: the avatar group's negative overlap margin is margin-inline-start — a dir flip mirrors the overlap automatically with zero component changes.\t组的重叠是 `margin-inline-start: -8px` 的兄弟排布";
export const P_LAYOUT_WRITING_MODES_1 = "type/cjk-typography\tpairs-with\t竖排诗笺读完回到横排正字:中西文间距、标点挤压、段首缩进的 CLREQ 条款在任何排式下都适用——系统展开在 cjk-typography。\tAfter the vertical poem, back to horizontal orthography: the CLREQ rules for CJK-Latin spacing, punctuation squeezing and paragraph indent hold in any style — unfolded in cjk-typography.\t**中西文间距与标点规则**在任何排式下都适用";
export const P_TYPE_RHYTHM_FORMULA_1 = "type/baseline-grid\tpairs-with\t行高吸附到哪条格:4px 半格与 8px 步长的网格本体,用可视化叠加层与逐块偏移审计现场验——吸附公式在 baseline-grid 落成验收。\tWhere snapped line-heights land: the 4px half-step and 8px grid body, verified live by the visualization overlay and per-block offset audits — the snap formula becomes acceptance in baseline-grid.\t可视化叠加层是**教学层**:repeating-linear-gradient 画线";
export const P_TYPE_BASELINE_GRID_1 = "layout/grid-math\tpairs-with\t垂直步长与水平槽宽是同一套倍数纪律的两面:4/8 网格步长对栅格 8/16/24/32 槽阶,判据都是整数倍或半步。\tVertical steps and horizontal gutters are two faces of one multiple discipline: the 4/8 grid against the 8/16/24/32 gutter ladder, both judged in whole or half steps.\t槽 16 定值起步、断点上 8/16/24/32 阶梯";
export const P_TYPE_WCAG_TEXT_SPACING_1 = "type/vertical-rhythm\tpairs-with\t韵律默认值就是无障碍默认值:单元=行高比 18/12=1.5 恰好满足 SC 1.4.12 阈值——两条纪律在同一个默认值上重合。\tThe rhythm default is the accessibility default: a unit equal to leading at 18/12 = 1.5 exactly meets the SC 1.4.12 threshold — the two disciplines coincide on one default.\t18/12 = 1.5 恰好满足 WCAG 2.2 SC 1.4.12 的 ≥1.5× 阈值";
export const P_TYPE_WCAG_TEXT_SPACING_2 = "type/baseline-grid\tpairs-with\t1.5 倍行高同时是基线网格的落格条件:16px×1.5=24px=3 步——用户覆写行高时行盒离开步长,网格可视化立即报警。\tA 1.5 line-height is also the baseline grid's landing condition: 16px × 1.5 = 24px = 3 steps — when users override line-height the line boxes leave the grid, visibly.\t行高默认 1.5:同时是 WCAG 2.2 SC 1.4.12 的行高阈值";
export const P_TYPE_DISPLAY_TYPOGRAPHY_1 = "type/fluid-type-scale\tpairs-with\t展示级大字号的生产供给:clamp() 流式大字的 --step-5 令牌由 Utopia 公式生成——斜率与截距的推导在 fluid-type-scale。\tThe production supply of display sizes: the clamp() --step-5 token comes from the Utopia formula — the slope-and-intercept derivation lives in fluid-type-scale.\t公式与输出形态 = Utopia 流式字阶生成器";
export const P_TYPE_DISPLAY_TYPOGRAPHY_2 = "type/font-display-strategy\textends\t展示级字重档读完,字体文件何时换上由加载策略决定:封锁/交换/失败三周期与五档取值是排版的工程后半场。\tAfter the display-weight tiers, when the font file actually swaps is a loading-policy decision: the block/swap/fail periods and five values are typography's engineering half.\t它约束的是「字体文件加载期间文本怎么渲染」";
export const P_TYPE_MEASURE_LINE_LENGTH_1 = "type/fluid-type-scale\tpairs-with\t字符行长与流式字阶各管一维:measure 用 ch 锁字符数,字号伸缩交给 --step 令牌——物理栏宽由 ch 行长与字阶共同决定。\tCharacter measure and fluid scale each own one dimension: measure locks the character count in ch, font size breathes via --step tokens — physical width is decided jointly.\t斜率 =(max−min)÷(maxVw−minVw)";
export const P_TYPE_FLUID_SPACING_1 = "layout/logical-properties\tpairs-with\t流式间距令牌遇上多语言:令牌按 block/inline 主次轴命名,dir 翻转时留白语义不漂移——阿语与英语用户读同一套 token。\tFluid spacing tokens meet multilingual UI: name tokens by the block/inline axes so whitespace semantics don't drift on dir flip — Arabic and English readers get the same tokens.\t把 padding-block/inline 直接命名为主轴/次轴间距";
export const P_TYPE_FONT_DISPLAY_STRATEGY_1 = "type/variable-fonts\tpairs-with\t同为 @font-face 层的决策:font-display 管加载期间显示什么,区间声明管一个文件带整套轴——两件一起配,加载与轴语义才完整。\tTwo @font-face decisions: font-display governs what shows during loading, interval declarations let one file carry whole axes — configure both for a complete supply.\t区间声明 = 可变字重的标志";
export const P_TYPE_FONT_DISPLAY_STRATEGY_2 = "type/font-pairing\tpairs-with\t后备字栈不是摆设:交换期显示的就是它——度量差异决定布局偏移,泛型收尾、逐级回退的配对纪律在 font-pairing。\tThe fallback stack is not decoration: the swap period shows exactly it — metric fit and the pairing discipline (generic last, cascade fallback) live in font-pairing.\t逐级回退,绝不依赖单一字体名";
export const P_TYPE_VARIABLE_FONTS_1 = "type/display-typography\tpairs-with\t展示级字重的供给层:600 档落在 Inter Variable wght 100–900 真实轴上连续取值,opsz 14–32 分 text/display 光学档——非合成加粗。\tThe supply layer of display weights: the 600 tier rides Inter Variable's real wght 100–900 axis with continuous values, opsz 14–32 splits text/display optics — never synthetic bold.\tInter Variable wght 100–900 真实轴";
export const P_TYPE_TABULAR_NUMBERS_1 = "type/variable-fonts\tpairs-with\t同一字体文件的两类 OpenType 能力:tnum 特性表管数字等宽,fvar 注册轴管字重/光学连续取档——CSS 都只是开关,字体不含表则声明无效。\tTwo OpenType powers in one font file: the tnum feature table equalizes digits, fvar registered axes slide weight/optical continuously — CSS merely flips the switch, no table no effect.\tOpenType 规范定义五个注册轴:wght/wdth/slnt/ital/opsz";
export const P_TYPE_TABULAR_NUMBERS_2 = "layout/writing-modes\tcontrasts\t数字的两种特殊排法易混:tnum 让横排数字列等宽对齐,text-combine-upright 把多位数压进竖排的一个字格——场景不同别互串。\tTwo special digit treatments easy to blur: tnum equalizes horizontal numeric columns, text-combine-upright squeezes multi-digit years into one vertical cell — different scenes, no swapping.\t纵横对齐:「2026」压进一个字格";
export const P_TYPE_TEXT_WRAP_BALANCE_1 = "type/display-typography\tpairs-with\t大标题折成两三行时,展示级观感还取决于折行质量:balance 均衡各行给大字标题收末行,字号/字距/行高联动在 display-typography。\tWhen a display headline wraps to two or three lines, its look also depends on wrap quality: balance evens the lines — the size/tracking/leading triad lives in display-typography.\tSF Pro 官方曲线:6→17pt 渐紧、17→28pt 回松、28→80pt 渐收、80pt+ 归零";
export const P_TYPE_FLUID_TYPE_SCALE_1 = "type/wcag-text-spacing\tpairs-with\t字阶令牌的正文下限不是审美:行高/段距/字距/词距四比率是 SC 1.4.12 的覆写阈值,--step-0 的行高注释即此意识。\tThe body floor of a type scale is not taste: the four ratios (leading/paragraph/letter/word spacing) are the SC 1.4.12 override thresholds — the --step-0 comment encodes it.\t行高 ≥ **1.5** 倍字号;段距 ≥ **2** 倍字号";
export const partLayout: Record<string, CuratedRelation[]> = expandCurated({
/* ── layout · 网格族 ── */
  "layout/auto-fit-minmax": [P_LAYOUT_AUTO_FIT_MINMAX_1, P_LAYOUT_AUTO_FIT_MINMAX_2],
  "layout/grid-math": [P_LAYOUT_GRID_MATH_1, P_LAYOUT_GRID_MATH_2],
  "layout/grid-lanes": [P_LAYOUT_GRID_LANES_1, P_LAYOUT_GRID_LANES_2],
  "layout/subgrid": [P_LAYOUT_SUBGRID_1, P_LAYOUT_SUBGRID_2],
  "layout/holy-grail": [P_LAYOUT_HOLY_GRAIL_1, P_LAYOUT_HOLY_GRAIL_2],
/* ── layout · 卡片墙与图片 ── */
  "layout/masonry-columns": [P_LAYOUT_MASONRY_COLUMNS_1, P_LAYOUT_MASONRY_COLUMNS_2],
  "layout/responsive-images": [P_LAYOUT_RESPONSIVE_IMAGES_1, P_LAYOUT_RESPONSIVE_IMAGES_2],
  "layout/aspect-ratio": [P_LAYOUT_ASPECT_RATIO_1, P_LAYOUT_ASPECT_RATIO_2],
/* ── layout · 容器、分栏与滚动 ── */
  "layout/container-queries": [P_LAYOUT_CONTAINER_QUERIES_1],
  "layout/split-view": [P_LAYOUT_SPLIT_VIEW_1],
  "layout/custom-scrollbar": [P_LAYOUT_CUSTOM_SCROLLBAR_1, P_LAYOUT_CUSTOM_SCROLLBAR_2],
  "layout/position-sticky": [P_LAYOUT_POSITION_STICKY_1, P_LAYOUT_POSITION_STICKY_2],
  "layout/safe-area": [P_LAYOUT_SAFE_AREA_1, P_LAYOUT_SAFE_AREA_2],
  "layout/anchor-positioning": [P_LAYOUT_ANCHOR_POSITIONING_1, P_LAYOUT_ANCHOR_POSITIONING_2],
/* ── layout · 方向与书写 ── */
  "layout/logical-properties": [P_LAYOUT_LOGICAL_PROPERTIES_1, P_LAYOUT_LOGICAL_PROPERTIES_2],
  "layout/writing-modes": [P_LAYOUT_WRITING_MODES_1],
/* ── type · 节奏与网格 ── */
  "type/rhythm-formula": [P_TYPE_RHYTHM_FORMULA_1],
  "type/baseline-grid": [P_TYPE_BASELINE_GRID_1],
  "type/wcag-text-spacing": [P_TYPE_WCAG_TEXT_SPACING_1, P_TYPE_WCAG_TEXT_SPACING_2],
/* ── type · 字号与字距 ── */
  "type/display-typography": [P_TYPE_DISPLAY_TYPOGRAPHY_1, P_TYPE_DISPLAY_TYPOGRAPHY_2],
  "type/measure-line-length": [P_TYPE_MEASURE_LINE_LENGTH_1],
  "type/fluid-spacing": [P_TYPE_FLUID_SPACING_1],
/* ── type · 字体供给 ── */
  "type/font-display-strategy": [P_TYPE_FONT_DISPLAY_STRATEGY_1, P_TYPE_FONT_DISPLAY_STRATEGY_2],
  "type/variable-fonts": [P_TYPE_VARIABLE_FONTS_1],
  "type/tabular-numbers": [P_TYPE_TABULAR_NUMBERS_1, P_TYPE_TABULAR_NUMBERS_2],
/* ── 表外来源 · 反向补缺口(目标为本批条目;来源条目顺带获得精选推荐)── */
  "type/text-wrap-balance": [P_TYPE_TEXT_WRAP_BALANCE_1],
  "type/fluid-type-scale": [P_TYPE_FLUID_TYPE_SCALE_1],
});
