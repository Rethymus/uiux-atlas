# 22 · 参考站与前沿 UI/UX 设计调研（uberdesigner.ai + 官方设计体系 + 开源研究）

- 调研日期：2026-12-04
- 服务对象：V14 站点级前沿交互、内容扩编、Prompt 方法升级与自动化验收
- 方法：headless Edge 实读参考站页面与截图；并行工作流审计参考站、Apple/Tencent/AntD/ByteDance 官方指导、开源仓库与研究、仓库接入点、Prompt 方法；原始证据保存在 `.scratch-report/uber/` 与工作流 journal。
- 边界：参考站的 Prompt、项目和素材为专有许可。本报告只提炼结构、机制、参数与验收方法，不复制其原文、素材或具体视觉资产。

## 1. 参考站的核心价值

### 1.1 它不是“模板商城”，而是“可复刻动效标本”

`theme-pour` 页面把一个 13.2 秒的动效标本拆成：实时预览、材质变体、Prompt、项目下载、技术栈、字体、色板、许可与验证承诺。真正撑起 premium 感的是：

1. 明确的艺术方向，而不是通用形容词。
2. 有因果关系的交互时间线，而不是随机动画堆叠。
3. 单一帧循环与确定性渲染契约。
4. 预览、Prompt、源码、验收之间的一致证据。
5. 中性编辑式外壳，让标本本身的材质成为主角。

### 1.2 可迁移的八段式 Prompt 结构

参考站 Prompt 的稳定 clause 顺序可归纳为：

1. **前提与总时长**：这是什么 motion study，循环多久。
2. **舞台与材质**：尺寸、适配方式、表面、光线、氛围。
3. **内容清单与构图**：有哪些命名模块，视觉层级如何。
4. **状态与交互编排**：触发、 anticipation、 travel、 secondary motion、 hold。
5. **实现机制**：clip path、SVG、shader、单帧循环、状态机等。
6. **技术栈与资产**：框架、字体、图标、尺寸、缩放规则。
7. **确定性捕获契约**：`?rec`、`window.__render(t)`、`window.__LOOP`、`?t=` 等。
8. **无障碍、性能与来源**：键盘、触屏、reduced-motion、离线、虚构数据与素材来源。

这与项目现有 Scene / Spec / Checks / Interface 四层并不冲突；应把八段内容编入四层，而不是再叠一套平行格式。

### 1.3 动效 token 与确定性契约

参考站外壳使用一组很小的 token：

- `--micro-tint: .18s`，`cubic-bezier(.215,.61,.355,1)`
- `--micro-exit: .3s`，`cubic-bezier(.55,.055,.675,.19)`
- `--micro-offset: 101%`
- `--spring: .81s`，长 `linear()` 过冲曲线
- `--flight: .65s`，长 `linear()` 过冲曲线
- `--stripes-loop: 8s`
- reduced-motion 下 spring / flight / micro-exit 归零

关键不是照搬数值，而是**把界面反馈、物体位移、装饰循环分成不同角色**，并给每条动效一个可冻结的时间值。

### 1.4 版式与内容层级

模板详情页采用媒体优先的非对称桌面构图：左侧 sticky 预览，右侧标题、元数据、动作与规格；1200px 以下单列；600px 以下动作收到底部安全区 bar。页面没有横向溢出。

对项目的启示：

- 条目页应让 Demo 比元数据更有视觉重量。
- 桌面保持双栏工作台，移动端 Demo 先行、面板随后。
- 操作栏在移动端不能遮挡内容，必须尊重 `safe-area-inset-bottom`。
- 外壳保持安静，不能把每个条目都做成同一种玻璃或渐变皮肤。

### 1.5 动效语法必须按组件族区分

- `spotlight-tabs`：选中 pill、领先拉伸、滞后光线、到达 bloom、地面 pulse、idle demo。
- `flow-tab-bar`：玻璃珠下沉、低波形旅行、上浮回弹、图标抬升、描边重绘、涟漪与扫光。
- `memo-glass`：record → save → reorder → play 的完整微故事，首次触摸后交还控制权。
- `theme-pour`：从开关源头流出液体，液面上升揭示完整第二主题，随后反向倒回。

共同原则：**每个组件族有自己的 motion grammar**，不能共用一套 fade + scale。

## 2. 官方设计体系收敛结论

### 2.1 导航与 Tabs

- Apple：顶层 tab bar 用于顶级分区，应保持可见，不执行动作，标签简短，默认五项以内。
- Ant Design：顶部导航 2–7 项；Tabs 用于同级内容组。
- TDesign：normal Tabs 高 48px、large 64px、指示条 3px。
- Arco：Tabs 不应用于固定阅读顺序；line header 32/36/40/44px。
- Semi：发布最完整的 Tabs 键盘与 ARIA 契约。

项目决策：

- 站点顶层导航保持链接语义与 11 项现状，不扩第 11 分类。
- 条目页内部 Tabs 使用 APG 模式：roving tabindex、方向键、Home/End、`aria-selected`、`aria-controls`。
- 导航指示条只做装饰，`aria-hidden`，不抢占链接焦点环。

### 2.2 Slider 与精确输入

- Apple：宽范围或需要精确值时，slider 应配 text field 与 stepper。
- TDesign / Ant / Semi / Arco：均支持 slider 与 InputNumber 同步。
- 键盘：Arrow=step，PageUp/PageDown=10×step，Home/End=min/max。
- 触屏：主控件 44×44 CSS px；视觉 thumb 可小于命中区。
- 项目已有 V13b 八项升级，新增效果必须限定在 `.param-panel`，不能回归 hero、音量条与 demo control bar。

### 2.3 动效与 reduced-motion

- Apple：动效必须有目的、可取消、可降级；减少动态时用 fade 替代空间位移。
- Ant：`prefers-reduced-motion` 下 `transition:none` / `animation:none`。
- TDesign：100/120/140ms 移动端，200/240/280ms 桌面；避免冗余与夸张。
- Arco：standard `cubic-bezier(.34,.69,.1,1)`，overshoot `cubic-bezier(.3,1.3,.3,1)`。

项目决策：

- 建立 100/200/300ms 三角色 token：feedback / content / container。
- overshoot 只给孤立、可选的玩具式交互。
- reduced-motion 不是“变快”，而是移除 travel、loop、parallax、smooth scroll 与大幅 transform。

### 2.4 角色 / Mascot

官方体系没有完整 mascot 规范。TDesign 只明确 Elastic 适合卡通插画而非普通 UI；Semi Lottie 默认 autoplay + loop，对装饰角色不安全。

因此角色交互必须由项目自行定义合成规范：

- 默认静止，不自动循环。
- 指针靠近、focus、click 触发单一短反应。
- 装饰角色 `aria-hidden`，所有语义由 adjacent text / status 承担。
- 键盘与指针到达同一状态。
- reduced-motion 下静态展示，功能完整。

## 3. 开源与研究信号

- **Design Creativity Bench**：模型的需求满足度已接近人类，但原创性与创意跨度明显落后。项目应把“反默认、反模板、设计意图”变成结构化字段与验收项。
- **shadcn Skills + MCP + Registry**：Agent 原生分发正在从单一工具调用转向 Skill、Registry、MCP 组合。
- **Agent Skills 规范**：`SKILL.md` 是轻量、跨 Agent 的工作流载体，项目目前缺失。
- **json-render**：生成式 UI 的趋势是“受约束 catalog”，不是任意代码执行。项目的 schema / registry 可以成为 catalog 来源。
- **Hallmark**：反 AI-slop 已有独立产品需求，核心是硬底线 + 浏览器 lint + fresh-context review。
- **DTCG 2025.10**：设计令牌交换格式已稳定为 Final Community Group Report（不是 W3C Standard）；项目应输出标准 `$type` / `$value`，而不是只输出自有 schema。

## 4. 对项目的裁决

### 4.1 R1 只做一个旗舰标本：Selection Lab

用一个原创双语标本整合用户点名的能力：

- Tabs / 导航选择编排。
- Slider + Number 精确参数面板。
- 源头锚定的主题 pour。
- 可选指针 guide 与 click expression。
- 12.0 秒确定性运行时。

外壳只保留三种表达行为：

1. 顶层导航 180–240ms 指示过渡。
2. 语义主题切换 + 一次 source-anchored pour。
3. 可选指针 guide，不承载信息、不拦截输入、粗指针与 reduced-motion 下关闭。

### 4.2 必须先收口 V13c

在新增能力前完成：

- 245 条清单同步。
- `part-nav-a/b/c` 接入关系注册表。
- registry 48 → 53。
- README / llms / design-spec 计数校准。
- `verify-dist` 增加实际页面数守卫，避免新增页面被旧清单漏检。

### 4.3 Prompt 升级为 v2，但保持向后兼容

保留四层输出，新增可选 `schemaVersion: 2` 与结构化字段：

- `creativeDirection`
- `referenceHierarchy`
- `specContract`
- `antiDefaults`
- `motionChoreography`
- `characterPerformance`（条件字段）
- `acceptanceEvidence`
- `recorder`

旧条目无 v2 字段时输出逐字节保持现状；v2 字段出现时必须完整校验，不能静默剥除。

### 4.4 明确不做

- 不做账户、支付、市场、Figma 导出。
- 不做全局 mascot 系统与每页视差。
- 不做七个皮肤一次铺开。
- 不让 MCP 获得写能力或自动生成能力。
- 不为了“前沿”引入无法验收的 WebGL / shader 大清单。

## 5. 验收标准摘要

- 2400ms 内导航过渡完成；主题 pour 源头锚定，完整双主题，不支持时直切。
- 12.0s loop；`?rec`、`?t=`、`window.__render(t)`、`window.__LOOP` 可测。
- 三个时间点 × 三次运行逐像素 diff=0。
- Tabs / Slider / Number 键盘契约完整；focus 可见且归还。
- 320 / 390 / 768 / 1440px 无横向溢出。
- 主触控目标 ≥44px；文本 ≥4.5:1；UI 边界 ≥3:1。
- reduced-motion 下 loop、travel、overshoot、pointer guide 全停。
- 初始路由 JS ≤150KB gzipped（不含 lazy demo）。
- 视觉批评 ledger 中 hierarchy / typography / spacing / material specificity / motion causality 均 ≥8/10，无 P0/P1 未解决项。

## 6. 主要来源

- https://uberdesigner.ai/t/theme-pour
- https://uberdesigner.ai/t/spotlight-tabs
- https://uberdesigner.ai/t/flow-tab-bar
- https://uberdesigner.ai/t/memo-glass
- https://uberdesigner.ai/mcp
- https://uberdesigner.ai/skill
- https://developer.apple.com/design/human-interface-guidelines/motion
- https://developer.apple.com/design/human-interface-guidelines/tab-bars
- https://developer.apple.com/design/human-interface-guidelines/sliders
- https://tdesign.tencent.com/design/motion
- https://ant.design/components/slider/
- https://semi.design/en-US/input/slider
- https://github.com/arco-design/arco-design
- https://github.com/kombai-io/design-creativity-bench
- https://github.com/vercel-labs/json-render
- https://github.com/Nutlope/hallmark
- https://agentskills.io/specification
- https://www.w3.org/community/design-tokens/
