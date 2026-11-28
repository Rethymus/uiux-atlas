# 21e · 平台官方前沿(M3 Expressive / iOS 26 Liquid Glass / 大厂 AI 组件 / Fluent)

> 调研日期:2026-11-28 · 服务对象:uiux-atlas 十分类条目库扩编
> 采集方式:全部一手来源浏览器打开核实(m3.material.io / developer.apple.com / x.ant.design / ant.design / GitHub 源码 / learn.microsoft.com / fluent2.microsoft.design);Apple DocC 用官方 `.md` 后缀取正文。唯一例外:TDesign/Arco/Semi 官网为 SPA 直抓不可读,TDesign 改从官方仓库 Tencent/tdesign-react 源码级核实,Arco 从官方仓库组件目录核实,Semi 从官方仓库 DouyinFE/semi-design 文档源码核实。
> 只读约束:本报告不改仓库内任何文件;条目清单以 `F:/ZCodeData/UIUX/uiux-atlas/scripts/verify-entries.mjs` 的 EXPECTED 表(19 条 principles、37 条 components、28 条 materials、33 条 motion、17 条 type、20 条 styles、12 条 icons、12 条 dataviz、16 条 layout、20 条 color,共 214 条)为权威。

---

## 一、站内「已有 / 缺失」对照

### 1.1 Material 3 Expressive

| 官方主题(全部 m3.material.io 一手核实) | 站内状态 | 条目 |
| --- | --- | --- |
| Motion physics system:12 枚 spring composite token(expressive/standard × fast/default/slow × spatial/effects)+ 官方 Web cubic-bezier 换算表 | **已有且数值级覆盖** | `motion/m3-spring-tokens`(换算表逐枚一致:expressive fast spatial (0.42,1.67,0.21,0.90) 350ms 等);`motion/m3-duration-tokens`、`motion/easing-pairs` 覆盖旧 easing/duration 体系(官方标注 fallback 仍可用) |
| Compose `MotionScheme`(damping/stiffness 双值) | **已有(并排参照)** | 同上条目内含 androidx ExpressiveMotionTokens.kt / StandardMotionTokens.kt 数值 |
| 形状系统:35 形状库、10 档 corner radius scale、新增档位(Large increased 20dp / XL increased 32dp / XXL 48dp / Full)、optical roundness 公式、shape morph | **缺失** | 无任何 shape 条目(styles 里没有,materials/motion 也没有) |
| 字体刻度:15 baseline + 15 emphasized 双套、brand/plain 双字面、Roboto Flex 变量轴、语言字高自动行高(small/medium~7%/large~30%/XXL~100%) | **缺失** | `type/fluid-type-scale` 是 Utopia clamp 体系;无 emphasized/语言字高 |
| 新组件 Button Group(standard/connected)| **缺失** | components 里只有单钮 `button` |
| 新组件 Split Button(leading+trailing、菜单钮旋转变形)| **缺失** | `dropdown` 是浮层不是 split button |
| 新组件 FAB Menu(2–6 动作、close 56dp、锚右上角)| **缺失** | 无 FAB 类条目 |
| 新组件 Loading Indicator(形状即进度、contained 48/38dp、<5s)| **缺失** | `motion/progress-motion` 是"确定性→形态演进"的通用叙事,非此组件 |
| 新组件 Toolbars(docked/floating、vibrant、64dp、取代 bottom app bar)| **缺失** | 无 |
| Expressive 七战术 + Hero moments | **缺失** | principles 无对应 |
| Vibrant color scheme | **缺失** | color 有 m3-tone-surfaces/m3-dynamic-color,无 vibrant |

### 1.2 iOS 26 Liquid Glass 与 SwiftUI 动画

| 官方主题(developer.apple.com 一手核实) | 站内状态 | 条目 |
| --- | --- | --- |
| Liquid Glass 材质本体:regular/clear 两变体、clear 亮背景叠 35% 暗层、glassEffect 默认 Capsule、GlassEffectContainer/glassEffectID morph | **已有且数值级覆盖** | `materials/liquid-glass`、`materials/glass-effect-api`(HIG Materials `.md` 原文复核:两变体语义、35% dimming、"不要用于内容层"约束均一致) |
| **新增规范**:「玻璃只属于控件层」强约束 + 滑杆/开关激活瞬态例外 | **部分** | liquid-glass zh.mdx 已写"官方明确不要用于内容层",但未写滑杆/开关例外(HIG Materials 原文:"exception … transient interactive element like sliders and toggles")→ **应改写补充** |
| Scroll edge effect(`scrollEdgeEffectStyle(_:for:)`)+ 自定义栏注册 | **缺失** | 无 |
| Tab bar 滚动最小化(accessory 内联,点击/回顶退出)| **缺失** | 无 |
| Tab bar ↔ sidebar 自动互转;按钮 fluidly morph 成菜单/浮层;控件旋钮交互时变玻璃;控件新增 XL 尺寸;硬件曲率→控件圆角同心 | **缺失** | `materials/glass-effect-api` 覆盖 morph 参数面,未覆盖"按钮→菜单"控件级 morph |
| SwiftUI PhaseAnimator / KeyframeAnimator | **缺失** | 无 |
| TimelineView(调度驱动重绘:periodic/animation/cadence)| **缺失** | 无 |
| MeshGradient(2D 顶点网格 + 贝塞尔切线)| **缺失** | `materials/aurora-gradient` 是多层渐变近似,非网格;**重叠→应改写或另立** |
| Shader(stitchable Metal 函数;colorEffect/distortionEffect/layerEffect;Shader conform ShapeStyle)| **缺失** | 无(相邻 `materials/backdrop-filter`/`filter-functions` 只是滤镜函数链) |

### 1.3 大厂 AI 组件与 Fluent

| 官方主题(一手核实) | 站内状态 | 条目 |
| --- | --- | --- |
| Ant Design 6(React≥18、CSS Variables 默认、语义化 styles/classNames、items API 统一、variant 取代 bordered) | **缺失(无需条目级)** | 组件条目 `button` 等引 antd 旧 API;改写时机不紧急 |
| AntD X:Bubble(streaming/typing step·interval·keepPrefix/MessageStatus 6 态/onTypingComplete 单次语义)、Sender(词槽 slotConfig/skill)、Think(blink/defaultExpanded/destroyOnHidden)、Sources(行内 inline/activeKey/300px popover)、Suggestion(@ 触发)、ThoughtChain 2.0、Mermaid/GPT-Vis 流式图表 | **部分缺失** | 站内 6 条 AI 条目基于 vercel/chatbot;厂商组件级状态机与词槽是**空白** |
| TDesign AI Chat 套件(官方仓库 `packages/pro-components/chat`:Chatbot/chat-engine/chat-message/chat-thinking/chat-loading/chat-sender/attachments;ChatServiceConfig.stream **streamingTimeout 默认 3000ms**;ChatThinking 动画 circle/moving/gradient + status complete/stop/error/pending;ChatLoading 五动画枚举;**chat-engine 内置 AG-UI 协议示例 agui-toolcall/agui-json-render/HumanInputForm**)| **缺失** | 同上 |
| Semi Design AI:AIChatDialogue(消息格式以 OpenAI Response API 为原型,status 6 态 completed/in_progress/failed/queued/incomplete/cancelled 三官方样式;mode bubble/noBubble/userBubble;dataAdapter streamingChatCompletionToMessage)、AIChatInput(tiptap 富文本、引用、上传、模板) | **缺失** | 同上 |
| Arco Design | **核实结论:官方库无 AI/对话组件** | arco-design/arco-design main 分支 76 组件目录逐一核对,无 chat/ai 字样;字节系 AI 组件落在 Semi。"Arco 的 AI 组件"为**未证实说法** |
| Fluent 2 Motion(目的→缓动→时长官方表:Direct Entrance cubic-bezier(0,0,0,1) 167/250/333ms;Point to Point (0.55,0.55,0,1);Direct Exit 167ms 恒配 fade;Gentle Exit (1,0,1,1);Fade linear 83ms;Strong Entrance 三关键帧弹性)| **缺失** | `motion/easing-pairs` 是 M3 官方配对表,Fluent 无对应条目 → **同类结构、直接复制建条** |
| Fluent 2 Wait UX(<1s 不出指示器;1–3s spinner;>3s progress bar;**Copilot 专用 morse code 动画**;CoT 用 pulsing dot;Copilot gradient shimmer;文案 -ing 动词 + 不换行空格省略号;role="status")| **缺失** | `components/ai-thinking-indicator` 基于 NN/g 三限,无平台官方阈值表与形态枚举 → **补充** |
| Fluent 2 Responsible AI(透明/预期/防过依赖/可控/反馈五原则 + UX 策略词表) | **缺失** | `components/ai-answer-states` 只覆盖拒答/引用;RAI 界面缓解策略是原则层 → **补充(principles)** |

---

## 二、主题 A:Material 3 Expressive

### A0 背景与证据强度
- 官方发布页:`https://m3.material.io/blog/building-with-m3-expressive`(2025-05-13)。"不是 M4、不弃用 M3";研究背书原文:"46 studies with more than 18,000 participants","participants spotting key UI elements up to four times faster in expressive screens"——官方给出的「表达性=可用性」证据,可作为 wowEvidence。
- 14 个新增/更新组件清单原文:App bars、**Button groups(new)**、Common buttons、Extended FAB、**FAB menu(new)**、FABs、Icon buttons、**Loading indicator(new)**、Navigation bar、Navigation rail、Progress indicators、Sliders、**Split button(new)**、**Toolbars(new)**。
- 三个「表达性战术」轴:shape/颜色对比/强调排版/容器分组/流体动效/组件弹性/**Hero moments**(官方建议"一个产品一两个 hero moment,过多会过载")。

### A1 动效方案(spatial / effects springs)——站内已覆盖,仅列复核结论
- 官方 specs 页 `https://m3.material.io/styles/motion/overview/specs` 的 "Web: Convert springs to curves" 表 12 行,与站内 `motion/m3-spring-tokens` zh.mdx 表逐值一致(expressive fast spatial (0.42,1.67,0.21,0.90) 350ms … standard slow spatial (0.27,1.06,0.18,1.00) 750ms)。此前条目标注的"standard slow spatial 无独立曲线"疑点,官方表现已三档并列同曲线 (0.27,1.06,0.18,1.00),**站内结论无需改**。
- 官方明确:spring 尽量用于可中断/手势动画;"otherwise use curves that mimic the springs"(Web 列 Compatible,Web: Expressive 各组件页均标 **Unavailable**)——即整个 M3E 组件系 Web 端官方未实现,站内做 CSS/JS 复刻恰是填补空缺。
- 旧 easing/duration tokens "still available to use as a fallback"——`m3-duration-tokens`/`easing-pairs` 无需降级。

### A2 形状库与 shape morph(新候选 #1)
官方页:`/styles/shape/overview`、`/styles/shape/corner-radius-scale`、`/styles/shape/shape-morph`。
- **10 档 corner radius scale**(原文数值):None 0 / Extra small 4 / Small 8 / Medium 12 / Large 16 / **Large increased 20 / Extra large 28 / Extra large increased 32 / Extra extra large 48 / Full(整圆;旧定义是 50% 尺寸,现改为 full)**。
- **35 形状库** + **shape morph**:官方可用性表 "Jetpack Compose (Shape Library) Available;Web not currently available";"Shape morphing uses the expressive motion scheme by default. This can be switched to the standard motion scheme as needed."
- **morph 的官方两个宿主**(原文):standard button group 与 loading indicator——形状变形被官方绑定为「选中反馈」与「进行中反馈」两个语义,而不是装饰。
- 原则原文:形状"versatile, not semantic"(波形≠进度符号);对比产生 tension;"square 与 round 混用制造张力";抽象形状"用得节制";2.5D(分层不同速率)。
- **Optical roundness 公式(可参数化的招牌数值)**:`Outer radius − padding = inner radius`,官方示例 48−14=34。
- Web 复刻配方(CSS 近似,官方无数值即标注演示值):
  ```css
  .m3-shape { border-radius: var(--r); transition: border-radius 350ms cubic-bezier(.42,1.67,.21,.90); }
  .m3-shape[data-selected="true"] { border-radius: 0 var(--r) 0 var(--r); } /* 内角:相邻选中联动 */
  /* morph:clip-path keyframes 在 35 形状间插值,时长取 expressive default spatial 500ms */
  ```
  内角(inner corner)是官方为 menus/split buttons 定义的"紧密分组内角"概念(corner-radius-scale 原文 "Asymmetrical shapes are used in M3 components with closely-grouped items, such as menus and split buttons. These are called inner corners.")。
- 可参数化:radius 档位(10 档枚举)、morph 目标形状(enum)、morph scheme(expressive/standard → 两套弹簧时长)、optical roundness 开关(自动 inner = outer − padding)。
- 真实用例:官方页 demo 视频(button group 选中 morph、loading indicator 波形);Compose Shapes API。
- 与站内关系:**全新**。styles 或 motion 均可落地(建议 styles,配 motion 参数);与 `styles/gel-candy-design`、`styles/maximalism` 无重叠。

### A3 字体刻度(新候选 #2)
官方页:`/styles/typography`、`/styles/typography/type-scale-tokens`。
- **30 型 = 15 baseline + 15 emphasized**;官方用法:"swap the baseline token for the emphasized token of the same style"(token: `md.sys.typescale.emphasized.display-large`)。
- emphasized 数值(官方 token 模块展开实测):Display/Headline/Body 全档 **wght 500**;Title Medium/Small 与 Label 全档 **wght 700**;opsz=size(57/45/36…);Display Large tracking −0.25pt;Body Large +0.5pt、Body Medium +0.25pt、Body Small +0.4pt;line height 如 Display Large 57pt(64pt size)、Headline Large 32pt 等。
- **双字面**:brand(大字号,expression)/ plain(小字号,readability),默认都是 Roboto;变量字面 `md.ref.typeface.variable.plain/brand` 默认 Roboto Flex;`ROND` 轴 "Emphasized rond"。
- **语言字高**(2026-08 更新,原文):行高按语言高度类别自动适配 small(拉丁/希腊/西里尔)/ medium(~7% 更高,含中日韩泰越)/ large(~30%,缅甸文/泰卢固)/ extra large(~100%,Nastaliq);"Ignoring language height can lead to overlapping text … failing readability standards"——对 CJK 站点是实打实的 i18n 数值。
- 字号单位:sp→rem 官方换算表(10sp=0.625rem … 60sp=3.75rem);letter-spacing = tracking px / font size sp。
- Web 配方(官方语义的 CSS 落地):
  ```css
  .m3-title-md { font: 500 1.5rem/1.333 var(--m3-brand-font); letter-spacing: 0.15px; }
  [data-emphasis] .m3-title-md { font-weight: 700; letter-spacing: 0.1px; } /* swap baseline→emphasized */
  :root { --lang-h: 1; } /* medium≈7%:zh/ja 检测后 --lang-h:1.07 */
  .m3-display-lg { line-height: calc(3.5rem * var(--lang-h)); }
  ```
- 可参数化:style(15 档)、emphasized(bool → token swap)、langHeight(4 档枚举)、brandFont/plainFont。
- 真实用例:官方 emphasized 适用面原文清单:Badges、Buttons(主操作)、Extended FAB、选中 list/menu items;未读消息。
- 与站内关系:`type/fluid-type-scale`(clamp 体系)是**相邻补充**;`motion/kinetic-typography`(变量轴动画)相邻;无重叠,建议独立成条 `type/m3-emphasized-type`。

### A4 五个新组件(新候选 #3–#7)
全部官方页(overview+specs)核实;实现状态逐页核对:除 Toolbars Web "Unavailable" 外,**全部标注 Web: Expressive Unavailable**——站内 Web 复刻空间完整。

**A4-1 Button Group(#4)**
- 两变体:**standard**(选中时改变自身与相邻按钮的 width/shape/padding,联动是核心表达)、**connected**(取代 segmented button,官方明说 "Use instead of segmented button, which is no longer recommended";选中只变形不联动)。
- 官方数值:standard 内边距 XS 18dp / S 12dp / M,L,XL 8dp(保 48dp 最小目标);connected 一律 2dp;connected round 外圈全圆、内角 XS 4 / S 8 / M 8 / L 16 / XL 20dp;square 外角同 4/8/8/16/20;XS/S 最小宽 48dp。
- 语义:选中→形状 square↔round 切换 + 邻钮宽度瞬时让位;single-select/multi-select/selection-required。
- Web 配方:外层 grid + `border-radius` 变量过渡;联动用 FLIP 或 `transition` on padding;时长取 expressive fast spatial 350ms。
- 真实用例:官方 specs 交互视频("A selected button changes shape, and briefly changes the width of itself and adjacent buttons")。

**A4-2 Split Button(#5)**
- 结构:leading button(icon/label)+ trailing menu button;官方动画原文:"The split button has a separate menu button that **spins and changes shape** when activated."
- 官方数值:内角 4/4/4/8/12dp(XS→XL),间隙恒 2dp;菜单图标偏移(未选中光学对中)XS −1 / S −1 / M −2 / L −3 / XL −6dp;选中只加 state layer 不变色。
- Web 配方:两钮 `Space.Compact` 式并排 + 内角公式;菜单钮 `transform: rotate()` + border-radius 变形。
- 真实用例:官方 specs 各色 states 视频组。

**A4-3 FAB Menu(#6)**
- 官方数值与几何:FAB 菜单**从 FAB 的 top trailing edge 展开**(close 按钮与 FAB 共享右上角锚点,"appear in the same place");close 恒 **56dp**;菜单项尺寸=medium button specs;2–6 项;三色系 primary/secondary/tertiary;FAB 恒 16dp margins;取代 speed dial 与堆叠小 FAB(官方 "It should replace the speed dial and any usage of stacked small FABs")。
- Web 特例:官方写明 "On web, the FAB menu opens from the FAB … inherits its states and specs from the baseline menu component","The gap between the FAB and menu can vary, but **4dp is recommended**"——Web 端官方口径存在,可直接对齐。
- Web 配方:close 钮与 FAB 同右上角定位(`position:absolute` 共享 anchor);菜单项 `transform-origin: top right` 缩放展开;时长 expressive default spatial 500ms。
- 真实用例:官方 specs "The FAB menu animates from the top trailing edge" 几何图。

**A4-4 Loading Indicator(#3)**
- 官方定位:"Recommended as a replacement for indeterminate circular progress indicators";**<5 秒**短等待;可用于 pull-to-refresh;"Not used for processes that transition from indeterminate to determinate";"Always reflect an ongoing process and are never simply decorative"。
- 数值:size 48dp、shape container **38dp**;色 primary(contained:primary container/on-primary-container);动效=shape morph(与 A2 共享引擎)。
- Web 配方:`clip-path`/`border-radius` 循环 morph(波形→圆→方),时长循环取 expressive default effects 200–300ms;contained 加容器层。
- 真实用例:官方 shape-morph 页 "The loading indicator uses shape morph to show progress"。
- 与站内关系:`motion/progress-motion`(确定性→形态演进,NN/g 驱动)**相邻补充**:progress-motion 讲"何时换形态",本条讲"官方换的形态是什么"。

**A4-5 Toolbars(#7)**
- 两变体:**docked toolbar**(取代 bottom app bar,更矮、更多布局;官方 "The bottom app bar is no longer recommended")、**floating toolbar**(横/纵、可含 FAB、更多元素)。
- 数值:全部 toolbar 默认 **64dp** 高、居中对齐、项间等距、外边距最小 16dp;floating 按槽位(slot)容器思维;vibrant 色映射:Surface container → primary container(docked/floating 两种映射表原文都有);elevation 无阴影("Elevation: No shadow")。
- 约束:"Don't show at the same time as a navigation bar"。
- Web 配方:64dp 容器 + slot grid;vibrant 模式换 surface/primary container 变量组;配 `motion/easing-pairs` 的 std-decel 250ms 入场。
- 真实用例:官方 "Floating, vibrant color scheme and paired with FAB" 演示。

### A5 七战术 / vibrant(并入建议,不单独建条)
- 七战术可整段并入未来 shape 条目的「原则」与 `styles` 站内已有的「hero moment」类叙事;Hero moments 建议作为 `principles` 候选(如与 von-restorff/peak-end 组合),本轮不占候选名额。
- Vibrant scheme 依赖 dynamic color 角色(站内 `color/m3-dynamic-color`/`m3-tone-surfaces` 已覆盖角色系统),建议以「角色重映射」小节并入 m3-tone-surfaces 补充,不新建。

---

## 三、主题 B:iOS 26 Liquid Glass 规范更新 + SwiftUI 动画 API

### B1 规范更新(复核 + 增量)
一手:`developer.apple.com/design/human-interface-guidelines/materials.md`、`tab-bars.md`、`toolbars.md`、`documentation/technologyoverviews/adopting-liquid-glass.md`。

复核站内既有结论(全部仍成立):regular/clear 两变体、clear 亮背景 **35% dark dimming layer**、玻璃形成 "distinct functional layer for controls and navigation"、"Don't use Liquid Glass in the content layer"、标准材质按语义选择、vibrancy 保读。

**本轮新增的官方增量(站内未覆盖):**
1. **内容层例外条款**(HIG Materials 原文):"An exception to this is for controls in the content layer with a transient interactive element like sliders and toggles; in these cases, the element takes on a Liquid Glass appearance to emphasize its interactivity **when a person activates it**." → 建议改写 `materials/liquid-glass` 的「何时用」小节补充此例外。
2. **Scroll edge effect**(Adopting 原文):"Scroll views offer a scroll edge effect (`scrollEdgeEffectStyle(_:for:)`) that helps maintain sufficient legibility … by obscuring content that scrolls beneath them. System bars … adopt this behavior by default. If you use a custom bar … register those views to use a scroll edge effect。"→ 新候选 #8。Web 配方:滚动位置插值 `backdrop-filter: blur(0→Npx)` + 顶部渐变遮罩;`IntersectionObserver`/rAF 读 scrollY 写 CSS 变量;阈值参数化(0→20px 渐进,对齐站内 apple.com 实抓 20px 数值)。
3. **Tab bar 滚动最小化**(HIG tab-bars iOS 节原文):"For tab bars with an attached accessory, like the MiniPlayer in Music, you can choose to **minimize the tab bar and move the accessory inline** with it when a person scrolls down. A person can exit the minimized state by **tapping a tab or scrolling to the top**." 官方配图 Music MiniPlayer 前后两态 → 新候选 #9。Web 配方:`scroll-driven-animations`(站内已有条目)驱动 `transform: translateX/width` 收缩;accessory 与 tab 图标做 FLIP 换位;退出双路径(点击/scrollToTop)。
4. **控件级 morph**(Adopting 原文):"buttons fluidly morph into menus and popovers","the knob transforms into Liquid Glass during interaction";"The shape of the hardware informs the curvature … controls adopt rounder forms";控件新增 **extra-large size**;同心圆角 API。→ 建议并入 `materials/glass-effect-api` 改写「动效与交互」节。
5. **减少栏自定义背景**(HIG toolbars 原文):"Reduce the use of toolbar backgrounds and tinted controls… use a (scroll edge effect) when necessary";**`.prominent` 样式**给主操作且置 trailing;overflow 菜单系统自动管理、"Don't add an overflow menu manually"。→ toolbars 主题与站内 `components/nav-menu` 无冲突,建议新条目时不混入 Apple 工具栏(保持 M3E Toolbars 与 Apple Toolbars 两条独立,或合并为「工具栏双规范」条)。
6. **App icons 分层**(Adopting):Icon Composer、图层反射/折射/阴影系统处理——超出图集范围,仅备案。

### B2 SwiftUI 动画 API(新候选 #10–#13)
Apple DocC 一手(各 `.md` 后缀原文):

**B2-1 PhaseAnimator(#10)**
- 定义原文:"A container that animates its content by automatically cycling through a collection of phases… each defining a discrete step within an animation."
- 双形态:`init(_:content:animation:)` 连续循环;`init(_:trigger:content:animation:)` 由 trigger 驱动一轮。每 phase 返回独立 `Animation?`。
- Web 配方(零依赖):`element.animate()` 链式分段——phases 数组每段 `{ state, dur, easing }`,onfinish 递进下一段;或 WAAPI `offset` 多关键帧。关键差异点:phase 是**状态机**(每帧渲染 phase 参数化内容),keyframe 是**时间轴**。
- 与站内关系:与 `motion/m3-spring-tokens`(单段弹簧)互补的**多段编排**原语;`motion/stagger-orchestration` 是多元素错峰,PhaseAnimator 是单元素多态。全新。

**B2-2 KeyframeAnimator(并入 #10)**
- 定义原文:"animates its content with keyframes… The `content` closure **updates every frame** while animating, so avoid performing any expensive operations directly within `content`.";双 init:`repeating: Bool` 循环 / `trigger` 触发;`KeyframeTrack` 类型族(CubicKeyframe/MoveKeyframe/DigitalKeyframe…)在 topics 链接可见。
- Web 配方:WAAPI `element.animate(keyframes, {duration, iterations})` 一一对应;`MoveKeyframe`≈瞬时跳变(`offset` 同位置双关键帧)。
- 建议与 PhaseAnimator 合成一条 `motion/swiftui-phase-keyframe`(phase=状态机、keyframe=时间轴,双轨对照演示),参数化:phase 时长数组、keyframe duration/迭代、trigger。

**B2-3 TimelineView(#11)**
- 定义原文:"A view that updates according to a schedule that you provide… redraws the content it contains at scheduled points in time."官方示例 `TimelineView(.periodic(from:by:)) { ctx in AnalogTimerView(date: ctx.date) }`;context 含 `date` 与 **`cadence`**("hide unnecessary detail… decide when it's appropriate to display the timer's second hand")。
- cadence 语义(低频设备降档)在 Web 的对位:`document.timeline`/rAF + `requestIdleCallback` + 页面可见性降频 + `prefers-reduced-motion` 降档——一条「调度驱动渲染」的 Web 转译条目。
- 与站内关系:`motion/spring-integrator`(rAF 积分)相邻;`count-up` 相邻。全新角度:**把「重绘调度」本身抽象成可参数档位**(periodic/animation/everyMinute + cadence 三档)。wow 点弱但工程价值高,建议 star 2。

**B2-4 MeshGradient(#12)**
- 定义原文:"A two-dimensional gradient defined by a 2D grid of positioned colors… Each vertex has a position, a color and four surrounding Bezier control points… vertex colors are interpolated across each patch, either linearly, or via another set of cubic curves"。官方 3×3 代码示例完整(points 数组 + colors 数组);参数:`smoothsColors`、`colorSpace`、`background`。
- Web 配方(零依赖):canvas 双三次插值或 2D WebGL;降级近似 = 多层 conic/radial 渐变叠加 + `filter: blur()` + `mix-blend-mode`(与站内 `aurora-gradient` 手法同源)。**与 aurora-gradient 的关系:重叠近似 → 建议 aurora-gradient 补一节「官方对应物:MeshGradient」,或另立新条做顶点级控制(顶点拖拽 + 动画)**。
- wow 证据:官方 API + iOS 18 起原生;社区广泛采用(站内 aurora-gradient 已有案例链)。参数化:grid 尺寸、顶点坐标、颜色、smoothsColors、动画模式。

**B2-5 Shader / shader modifier(#13)**
- 定义原文(Shader 页):"A reference to a function in a Metal shader library… used as filter effects on views, see `colorEffect(_:isEnabled:)`, `distortionEffect(_:maxSampleOffset:isEnabled:)`, `layerEffect(_:maxSampleOffset:isEnabled:)`";"Shaders also conform to the `ShapeStyle` protocol, letting their MSL shader function provide per-pixel color to fill any shape or text view";签名 "`[[ stitchable ]] half4 name(float2 position, args...)`";`dithersColor`(平滑渐变需抖动防色带)。
- Web 配方:三层降级——SVG filter(feTurbulence/feDisplacementMap,站内 liquid-glass 已用)→ CSS filter 链 → WebGL fragment shader(浏览器原生,零依赖);把「position 驱动的逐像素效果」作为统一心智模型;colorEffect≈`filter: contrast/saturate` 函数,distortionEffect≈`backdrop-filter: url(#displace)`,layerEffect≈`filter: url(#...)`。
- 与站内关系:`materials/backdrop-filter`/`filter-functions` 是函数链层;本条是「逐像素程序化材质」的入口。全新。
- 可参数化:effect 类型(color/distortion/layer)、uniform 参数(强度/频率)、dither 开关。

---

## 四、主题 C:大厂 AI 组件与 Fluent/Copilot

### C1 与站内 6 条 AI 条目的互补点(核心交付)
站内 AI 子分组(`components/ai-*` 6 条,均 system=community,来源为 vercel/chatbot、streamdown、ai-sdk、assistant-ui、CopilotKit、Claude/OpenAI 文档)。大厂官方组件与其构成「**社区实现 = 渲染工艺层 / 厂商组件 = 语义与协议层**」的互补:

| 站内条目 | 大厂官方对应(本轮一手核实) | 互补点(站内缺什么) |
| --- | --- | --- |
| `ai-streaming-response` | AntD X **Bubble**:`streaming` 标志 + `typing {effect:'typing'\|'fade-in', step, interval, keepPrefix}` + **MessageStatus 六态机** `local/loading/updating/success/error/abort` + **streaming=false 才触发 onTypingComplete**(官方文档原文:"避免由于流式传输不稳定而导致多次触发 onTypingComplete");TDesign `ChatServiceConfig.streamingTimeout` **默认 3000ms**(超时未收到新数据 → onStreaming(false));Semi `AIChatDialogue` 消息以 **OpenAI Response API 为原型**,status 六态对三官方样式 | 站内条目全部是「文本流→DOM」的渲染工艺(自愈/光标/锁底/节流);缺**生命周期协议层**:何时算开始/更新/成功/中断/失败、流断判定阈值。→ 新候选 #16(或并入 ai-streaming-response 改写) |
| `ai-thinking-indicator` | AntD X **Think 2.0**(`blink` 打字动画、`defaultExpanded`、`destroyOnHidden`);TDesign **ChatThinking**(status complete/stop/error/pending;动画枚举 circle/moving/gradient;maxHeight 自动滚动)与 **ChatLoading**(skeleton/moving/gradient/dots/circle 五枚举);Fluent **Wait UX**(官方阈值 <1s 无指示器/1–3s spinner/>3s progress bar;**morse code = Copilot 专用**;pulsing dot = CoT 轻量版;Copilot gradient shimmer) | 站内条目讲「时长阈值→形态」的 NN/g 推导;厂商把形态做成了**官方枚举参数**并把阈值写成纪律(尤其 Fluent 的 <1s 不闪)。→ 建议并入 ai-thinking-indicator 补「平台形态枚举」表,或新候选 #15 |
| `ai-suggestion-chips` | AntD X **Suggestion**(输入触发 onTrigger、树形 items、block 整行)+ **Prompts** 提示集 + Sender 词槽;TDesign Chatbot 实例方法 `addPrompt(prompt)` | 站内条目是「回合结束后的换牌纪律」;厂商补了**输入时**的触发式建议(@/# 唤起)与 prompt 注入 API。→ 并入补充,不新建 |
| `ai-generative-ui` | TDesign **chat-engine** 官方示例目录:agui-toolcall / agui-json-render / agui-json-render-full-custom / HumanInputForm / PlanningStatePanel / WeatherCard 等——**AG-UI 协议**事件流直驱组件;AntD X Bubble 配 GPT-Vis 流式图表、x-markdown;Sender **slotConfig/skill 词槽**(type: text/input/select/tag/content/custom,`formatResult` 统一格式化) | 站内条目是「工具白名单→组件映射」;厂商补了**事件协议**(AG-UI)与**输入侧结构化**(词槽)。词槽是 generative-input,站内完全空白 → 新候选(见 #16 组合或独立) |
| `ai-streaming-table` | AntD X Bubble×GPT-Vis 流式图表、Mermaid 2.1 组件 | 站内讲表格流;图表流是姊妹形态 → 备案,不新建 |
| `ai-answer-states` | AntD X **Sources 2.0**(折叠卡 + **行内模式 inline/activeKey + popover 300px**);Semi status=failed/cancelled 官方样式;Fluent **Responsible AI**(输出框架/验证入口/RAI 错误文案/摩擦点设计) | 站内讲拒答/引用/错误三态;厂商补「引用的**行内角标**形态」与「RAI 原则层」。→ Sources 形态并入 ai-answer-states 补充;RAI 建议新 principles 候选(见 #15) |

### C2 Ant Design 6(背景板)
- `ant.design/docs/react/migration-v6`(6.7.2 实测):React≥18;**CSS variables by default**;语义化 API 全面铺开(`styles.popup.root`/`classNames.popup.root`);`variant` 取代 `bordered`;items API 统一;`destroyOnHidden` 取代 `destroyOnClose`。对图集的意义:条目内引用 antd 的截图/参数名(如 `components/button`)在 v6 语境下仍兼容(纯技术升级,"most component APIs remain compatible")。
- AntD X 当前 2.10.0,组件 17+;2.x 世代新增:Think/ThoughtChain/Wake/Sources/FileCard/Mermaid/Folder 等——官方把「AI 对话」拆成 通用/确认/表达/反馈 四组(overview 实测分组)。

### C3 TDesign(源码级核实)
- 官方仓库 `Tencent/tdesign-react` `packages/pro-components/chat/` 十件套:_util / attachments / chat-actionbar / **chat-engine** / chat-filecard / chat-loading / chat-markdown / chat-message / chat-sender / chat-thinking / chatbot。
- Chatbot API 一手(chatbot.md):`chatServiceConfig { endpoint, stream(true), onRequest/onMessage/onStreaming/onComplete/onAbort/onError, streamingTimeout(3000) }`;实例方法 `sendUserMessage/abortChat/regenerate(keepVersion)/registerMergeStrategy(type,handler)/scrollToBottom`;`useChat` hook。
- ChatThinking:`{ text, title }` + `layout block|border` + `status complete|stop|error|pending` + `maxHeight` + `animation circle|moving|gradient` + `collapsed`。
- ChatLoading:`animation skeleton|moving|gradient|dots|circle`(默认 moving)。
- **wow 点**:chat-engine 示例目录内含 AG-UI 协议全家桶(agui-a2ui-form、agui-interrupt、agui-resume、agui-toolcall、agui-json-render…)——国产大厂组件库官方内置 AG-UI 事件协议示例,生成式 UI 从「映射表」升级为「事件流协议」。

### C4 Semi Design(源码级核实)
- `DouyinFE/semi-design` `packages/semi-ui/`:**aiChatDialogue / aiChatInput / chat** 三个 AI 目录 + markdownRender/codeHighlight/jsonViewer 支撑件。
- AIChatDialogue(content/ai/aiChatDialogue/index.md 一手):消息格式"以 OpenAI 的 Response Object 为原型,默认支持 Response / Chat Completion 格式标准,对 GPT-5、GPT-4o 系列模型的响应均支持开箱即用";`align leftRight|leftAlign`;`mode bubble|noBubble|userBubble`;status 六态 `completed/in_progress/failed/queued/incomplete/cancelled` 对三官方样式;dataAdapter 层(streamingChatCompletionToMessage 等 8 个转换器)。
- AIChatInput:**基于 tiptap** 的富文本(官方文档原文);上传/引用/模板/配置区;`generating=true` 时发送钮变停止钮。

### C5 Arco(否定结论)
- `arco-design/arco-design` main 分支 components 目录 76 项逐一核对(Affix…Upload),**无 chat/ai 组件**;"Arco 的 AI 组件"不成立;字节系 AI 组件官方阵地是 Semi。GitHub 全站搜 "arco chat" 亦无官方库。

### C6 Fluent / Copilot
- **Motion in Windows**(learn.microsoft.com,最后更新 2026-02-28,一手):五原则 Connected/Consistent/Responsive/Delightful/Resourceful;**官方目的表**:
  | 用途 | 缓动 | 时长 |
  | --- | --- | --- |
  | Direct Entrance | cubic-bezier(0,0,0,1) | 167/250/333ms |
  | Point to Point | cubic-bezier(0.55,0.55,0,1) | 167/250/333ms |
  | Direct Exit(恒配 fade-out) | cubic-bezier(0,0,0,1) | 167ms |
  | Gentle Exit | cubic-bezier(1,0,1,1) | 167ms |
  | Bare Minimum Fade | linear | 83ms |
  | Strong Entrance | 三关键帧弹性 (0.85,0,0,1)×2 + (0.85,0,0.75,1) | 167/167/333ms |
  例:"Minimizing a window causes an app icon to bounce down" 等系统级案例原文。→ 新候选 #14,结构与站内 `motion/easing-pairs`(M3 配对表)完全同型,**直接复制建条**。
- **Wait UX**(fluent2.microsoft.design/wait-ux,一手):"This framework applies to both AI-first experiences (like **Copilot**) and traditional productivity scenarios across Microsoft 365."形态:Spinner(<3s,文案 -ing + 不换行空格省略号)/Progress bar(上标签下状态)/Skeleton("**In AI-first experiences like Copilot, use the Copilot gradient shimmer**")/Progress toast/**Morse code**("used specifically in AI-forward, Copilot scenarios. It mimics the typing dots… while balancing … **not anthropomorphizing AI**")/**Pulsing dot**(CoT 轻量版)。阈值:<1s 不出;1–3s spinner;>3s progress bar;AI 聊天**立即**出指示器。无障碍:`role="status"`。→ 新候选 #15(components/ai)。
- **Responsible AI**(fluent2.microsoft.design/responsible-AI,一手):五原则(Be transparent / Set appropriate expectations / Prevent overreliance / Keep users in control / Collect feedback)+ UX 策略词表(标注与归因、数据范围说明、RAI 错误消息、避免拟人化第一人称、摩擦点、agent 自主权级别声明……)。→ 新候选(principles,#15b)。
- **Copilot 专属公开界面规范**:除 Wait UX/RAI 外,fluent2 站点无公开 "Copilot design system" 页(/ai 路径实测 404);**未证实**其余 Copilot 规范公开存在。

---

## 五、候选清单(16)

| # | 建议条目 | 分类 | 与站内关系 | 一手来源 | 可参数化点 | 零依赖可行性 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `m3-shape-morph`(M3 形状库与形状变形) | styles | **全新**(无 shape 条目) | m3.material.io/styles/shape/overview·corner-radius-scale·shape-morph | radius 10 档枚举、morph 目标形状、scheme(expressive/standard)、optical roundness(inner=outer−padding) | 高:CSS border-radius/clip-path |
| 2 | `m3-emphasized-type`(强调字阶与语言字高) | type | 补充 `fluid-type-scale`(相邻不重叠) | m3.material.io/styles/typography/type-scale-tokens | 15 型枚举、emphasized swap(bool)、langHeight 4 档(1/1.07/1.3/2)、brand/plain 字面 | 高:Google Fonts Roboto Flex |
| 3 | `m3-loading-indicator`(形状即进度) | motion | 补充 `progress-motion`(形态词表) | m3.material.io/components/loading-indicator/overview·specs | contained 开关、size 48/38、morph 序列、循环时长 | 高:clip-path morph |
| 4 | `m3-button-group`(standard/connected) | components | 全新(`button` 是单钮) | m3.material.io/components/button-groups/overview·specs | 变体、尺寸 5 档、内边距表(18/12/8dp)、内角表(4/8/16/20dp)、select 模式 | 高:FLIP + border-radius |
| 5 | `m3-split-button` | components | 补充 `dropdown`(是浮层非分体钮) | m3.material.io/components/split-button/overview·specs | 菜单钮 spin 角度、内角 4/4/4/8/12、图标偏移 −1…−6dp | 高 |
| 6 | `m3-fab-menu` | components | 全新 | m3.material.io/components/fab-menu/overview·specs | 项数 2–6、close 56dp、锚点几何(右上)、Web gap 4dp、三色系 | 高:transform-origin |
| 7 | `m3-toolbars`(docked/floating) | components | 全新 | m3.material.io/components/toolbars/overview·specs | 变体、64dp 高、vibrant 色映射表、横/纵、含 FAB | 高 |
| 8 | `lg-scroll-edge-effect`(滚动边缘效果) | materials | 补充/改写 `liquid-glass`(官方默认栏行为) | developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass(§ scroll edge effect) | blur 强度渐变区间、方向(top/bottom)、触发进度 | 高:backdrop-filter 插值 |
| 9 | `tab-bar-minimize`(液态玻璃栏最小化) | components | 全新(动效底座复用 `scroll-driven-animations`) | developer.apple.com/design/human-interface-guidelines/tab-bars(iOS 节) | 收缩位移/缩放、accessory 内联换位(FLIP)、退出双路径 | 高:scroll-driven |
| 10 | `swiftui-phase-keyframe`(Phase/KeyframeAnimator) | motion | 全新(编排层原语) | developer.apple.com/documentation/swiftui/phaseanimator·keyframeanimator(.md 原文) | phase 数组与时长、keyframe 迭代、trigger、repeating | 高:WAAPI |
| 11 | `timeline-schedule-view`(调度驱动重绘) | motion | 相邻 `spring-integrator`(rAF 内核) | developer.apple.com/documentation/swiftui/timelineview(.md 原文) | schedule 枚举(periodic/animation)、cadence 3 档、可见性降档 | 高:rAF/document.timeline |
| 12 | `mesh-gradient`(网格渐变) | materials | **重叠** `aurora-gradient`(近似同手法)→ 建议 aurora 补官方对应小节 + 本条做顶点级 | developer.apple.com/documentation/swiftui/meshgradient(.md 原文含 3×3 示例) | grid 宽高、顶点坐标、颜色、smoothsColors、顶点动画 | 高:canvas/WebGL;降级多层渐变 |
| 13 | `shader-effect-style`(逐像素着色器效果) | materials | 补充 `backdrop-filter`/`filter-functions`(函数链→程序化) | developer.apple.com/documentation/swiftui/shader(.md:colorEffect/distortionEffect/layerEffect/stitchable/dithersColor) | effect 类型三选、uniform 强度、dither 开关 | 中:SVG filter 全覆盖,WebGL 增强 |
| 14 | `fluent-motion-tokens`(目的→缓动→时长表) | motion | 与 `easing-pairs`(M3 表)**同构姊妹条** | learn.microsoft.com/windows/apps/design/signature-experiences/motion | purpose 6 档、时长 83/167/250/333、三关键帧弹性 | 高:纯 CSS |
| 15 | `fluent-wait-ux`(+RAI 并入 ai-answer-states 补充) | components(ai 子组) | 补充 `ai-thinking-indicator`(形态枚举+阈值表);RAI 原则并入 `ai-answer-states` 或另立 principles | fluent2.microsoft.design/wait-ux·responsible-AI | 阈值 1s/3s、形态 6 枚举(spinner/bar/skeleton/toast/morse/pulse)、shimmer 主题 | 高:CSS 动画 |
| 16 | `ai-stream-lifecycle`(流式生命周期状态机) | components(ai 子组) | 补充/改写 `ai-streaming-response`(协议层);词槽与 AG-UI 作为该条「延伸」小节或另立 | x.ant.design/components/bubble-cn(MessageStatus/streaming 单次语义)·Tencent/tdesign-react chat(chatServiceConfig/streamingTimeout 3000)·DouyinFE/semi-design aiChatDialogue(Response API 6 态) | 状态 6 档映射、streamingTimeout、onTypingComplete 单次语义、词槽 type 5 种 | 高:ReadableStream mock |

> 名额说明:16 个候选已覆盖 ask 全部四块。若需压缩到 12:#5 并入 #4(split button 是 button group 内角体系的应用)、#11 并入 #10(同属编排原语)、#7 并入 #14 主题内、#13 并入 #12 主题内。若需扩展:AntD X Sources 行内引用形态(并入 ai-answer-states)、AntD Sender 词槽(独立 components 条)、TDesign AG-UI(独立 components 条)、Semi 6 态(并入 #16)为后备 4 条。

---

## 六、10 个签名巧思(实现即「眼前一亮」的最小配方)

1. **选中即变形的分组按钮**:M3 standard button group 的精髓是「选中钮变形,相邻钮宽度让位」——CSS `border-radius` 350ms expressive fast spatial `(0.42,1.67,0.21,0.90)` 过渡 + 邻钮 width FLIP,一个交互讲清「tension」原则(m3.material.io specs 原文语义)。
2. **内角体系**:split button / connected group 的 inner corner(XS4/S8/M8/L16/XL20 + 恒 2dp 缝)在 Web 用「相邻边单角 radius」实现,是站内从未出现过的官方数值词表。
3. **Optical roundness 计算器**:`inner = outer − padding`(官方公式 48−14=34),嵌套卡片拖 outer/padding 滑杆自动算 inner——把排版级的「光学圆角」变成可玩公式条目。
4. **Loading 即 blob**:M3E loading indicator 用形状变形替代圆环——`clip-path` 在「圆→波形→方」循环 morph,时长 200–300ms(expressive effects),官方语义 "shape morph to show progress"。
5. **玻璃滚动边缘**:滚动越界时栏下缘 `blur(0→20px)` + 渐变遮罩渐进——apple.com 生产 CSS(站内已实抓)与 `scrollEdgeEffectStyle` 官方 API 的 Web 转译,一个 demo 同时讲 iOS 26 规范与 Web 底座。
6. **Tab bar 收进一角**:滚动下行 tab bar 收缩成单图标、accessory(迷你播放器)内联——`scroll-driven-animations` 驱动 + 点击/回顶双退出路径,HIG Music 案例的 Web 复刻。
7. **Phase 状态机 vs Keyframe 时间轴同屏对照**:一颗胶囊「挥手动画」用 PhaseAnimator 语义(phases 数组、每段独立 easing)与 KeyframeAnimator 语义(毫秒时间轴)双轨并跑——讲清两种编排心智的边界(Apple DocC 原文)。
8. **顶点可拖的 MeshGradient**:3×3 顶点网格 canvas 直渲染,拖顶点实时改色、`smoothsColors` 开关对比线性/三次插值——MeshGradient 官方示例的交互化。
9. **Copilot 摩斯电码**:等待态三点按「摩斯」节奏明暗(Fluent 官方为 Copilot 指定、且官方明说"平衡机器感与拟人化禁令")——AI 等待形态词表里最新鲜的一枚。
10. **streaming 单次完成竞态演示**:同一 mock 流分别开关 `streaming` 标志,计数器直观展示 onTypingComplete 被「流不稳」多次触发 vs 单次触发——AntD X 官方文档动机的复现实验,补齐站内流式条目缺的生命周期层。

---

## 七、未证实与缺口(如实声明)

- **Apple 未公布**:Liquid Glass 的 blur/折射数值(站内条目已如实标注,本轮复核无变化);SwiftUI 弹簧与 Motion 物理弹簧的官方互转公式(站内条目已标注为物理推导)。
- **M3 Web 端**:全部 Expressive 组件官方标 "Web: Expressive Unavailable";shape morph "Web is not currently available"——站内复刻属填补空缺,来源须标注「官方语义 + Web 近似」。
- **M3 语言字高**:四档百分数(medium~7%/large~30%/XXL~100%)为官方正文原文;但具体每型行高 token 的 Medium 语境数值未能从官方交互器导出(语境切换器 Save 在自动化下未生效),仅取到 Small 语境全套行高(64/52/44/40/36/32/28/24/20/20/16/16/24/20/16)与 Emphasized 全套数值——Medium/Large/XXL 逐型数值**未证实**,落地时按百分比因子换算即可。
- **Copilot**:fluent2.microsoft.design/ai 路径实测 404;除 Wait UX 与 Responsible AI 外,未发现公开的 Copilot 界面规范——「Copilot 界面规范」只能以这两个官方页为据。
- **Arco**:官方库无 AI/对话组件(源码级核实);此前任何「Arco AI 组件」说法未证实。
- **AntD 6 动效变化**:官方迁移文档为技术升级口径("primarily a technical upgrade"),未发现 v6 级动效规范更新——如需 v6 动效专题需另行调研,本轮未证实。

## 八、本轮执行记录(可复核)

- 站内清单:`node uiux-atlas/scripts/verify-entries.mjs` 未在本次执行(只读约束下不需要;清单以文件静态核对 + 目录 `ls` 交叉核对:10 分类 214 目录与 EXPECTED 一致,`materials` 28、`motion` 33、`components` 37、`type` 17、`styles` 20、`color` 20、`principles` 19、`icons` 12、`dataviz` 12、`layout` 16)。
- 条目 schema 核对:逐条读取并核对 33 个条目的 `schema.json` + 关键 4 条(`liquid-glass`/`glass-effect-api`/`m3-spring-tokens`/`swiftui-spring`)的完整 zh.mdx。
- 官方页面打开核实清单:m3.material.io(blog/motion specs/shape×3/typography×2/组件 overview+specs×5 共 13 页);developer.apple.com(HIG materials/tab-bars/toolbars `.md`,adopting-liquid-glass,SwiftUI phaseanimator/keyframeanimator/timelineview/meshgradient/shader `.md`);x.ant.design(overview/sender/think/bubble/sources/suggestion);ant.design(migration-v6);GitHub API+raw(Tencent/tdesign-react chat 套件 5 文档、arco-design 组件目录、DouyinFE/semi-design aiChatDialogue/aiChatInput 文档与类型树);learn.microsoft.com(motion);fluent2.microsoft.design(wait-ux/responsible-AI/导航全量)。
