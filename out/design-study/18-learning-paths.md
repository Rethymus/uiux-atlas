# 设计系统学习路径:课程论专项研究

- 调研日期:2026-11-26
- 服务对象:本站新增第三知识层 `/paths/` 学习路径(原子条目 → 组合配方 → 学习路径)。为 6 条路径给出:官方学习结构依据、每步「为什么现在学」的排序理由、完成判据的自测建议。
- 方法声明(本次会话实际执行,全部为本 session 一手数据):
  - **Apple HIG**:经官方 DocService JSON 端点抓取:`https://developer.apple.com/tutorials/data/design/human-interface-guidelines.json`(根)、`/getting-started.json`、`/foundations.json`、`/materials.json`、`/motion.json`、`/dark-mode.json`,均 HTTP 200,章节列表与正文引文自该 JSON 的 `references` / `primaryContentSections` 字段逐条解析(`.zcode/tmp/lp/` 留档)。Apple 页面需 JS,常规抓取只见壳,该 JSON 端点是官方提供的等价数据源。
  - **Material 3**:`https://m3.material.io/sitemap.xml` 全量抓取(HTTP 200,722KB),解析出 foundations/styles/components/develop 全部 378 个官方 URL;`/get-started`、`/foundations` 页 title 直接 curl 确认(Angular 站正文需 JS,以 sitemap + title 为结构证据)。
  - **Ant Design**:直接 curl `https://ant.design/docs/spec/introduce-cn`(HTTP 200),从页面内联导航树逐条读取「设计」栏目完整顺序;`docs/spec/motion-cn` HTTP 200。
  - **TDesign**:官网为 React SPA(直接抓取返回空壳,本会话实测),改用**官方源码仓库** `Tencent/tdesign` 的 GitHub contents API 列举 `site/src/pages/design/` 目录(与线上站同源),得到设计指南全部页面文件清单。
  - **Arco / Semi**:Arco 站为 SPA 壳,经 r.jina.ai 渲染后读取 `/docs/spec/introduce` 导航树(设计指南 4 页顺序);Semi 直接 curl `https://semi.design/zh-CN/start/overview`(HTTP 200,SSR 正文可读)+ `sitemap.xml`(HTTP 200)解析 design/code 两棵树。
  - **NN/g**:官网当日整站「Offline for Maintenance」(标题实测),改经 **Internet Archive 2025 存档快照**抓取 progressive-disclosure、minimize-cognitive-load 两篇正文;ai-paradigm 一篇经 r.jina.ai 缓存取得正文(标注发布时间 2023-06-18)。三篇引文均为存档原文。
  - **学术文献**:5 篇经典文献的元数据(标题/期刊/年份)经 **Crossref API**(`api.crossref.org/works/<DOI>`)逐一核验,DOI 全部解析成功。
  - **MDN / web.dev / W3C / 各厂商文档页**:curl 或 r.jina.ai 批量探测 HTTP 状态 + 页面 title;W3C 对裸 curl 返回 403(bot 防护),改经 r.jina.ai 取 title 核验。全部结果见附录 §6 核验台账。
  - **不可用情况如实记录**:`www.w3.org/TR/design-tokens/` 经 WebFetch 实测 **404**——Design Tokens 草案实际发布在社区组站点 `tr.designtokens.org/format/`(HTTP 200,标题 "Design Tokens Format Module 2025.10");instructionaldesign.org 的 Gagné 层级页面四条路径实测 404 → 「先修层级」的权威在线原文页**未证实**,只以 Wikipedia 页面存在性(200)与 Crossref 文献群旁证;`ant.design/docs/spec/global-cn` 404 承接 06 号报告实测结论。

---

## 1. 官方学习结构参照:六家如何给初学者排序

### 1.1 Apple HIG:「Start here」枢纽 + 五大分区
来源(本次抓取解析):https://developer.apple.com/design/human-interface-guidelines (JSON 端点 `/tutorials/data/design/human-interface-guidelines.json`)

- 根页 references 实测分区:**Getting started / Foundations / Patterns / Components / Materials / Technologies**;另有 Design principles、Designing for iOS/iPadOS/macOS/tvOS/visionOS/watchOS 等平台页。
- Getting started 页摘要(原文):"Create an app or game that feels at home on every platform you support." 其下挂 Design principles + 八个 Designing for <平台> 页——即 Apple 的「start here」= 先原则、再平台差异。
- Foundations 子页实测清单:Accessibility, App icons, Branding, Color, Dark Mode, Icons, Images, Immersive experiences, Inclusion, Layout, Materials, Motion, Privacy, Right to left, SF Symbols, Spatial layout, Typography, Writing。**如实注:该清单按字母序排列,并非教学序**——Apple 不在 Foundations 内部预设阅读顺序,教学序由外层「Getting started → Foundations → Patterns → Components」承担。
- 关键正文(materials.json 原文):"Apple platforms feature two types of materials: Liquid Glass, and standard materials.";Liquid Glass "is a dynamic material that unifies the design language across Apple platforms, allowing you to present controls and navigation without obscuring underlying content";regular 变体 "blurs and adjusts the luminosity of background content to maintain legibility of text";提示可经 "accessibility settings that reduce transparency or increase contrast" 影响。(https://developer.apple.com/design/human-interface-guidelines/materials)
- motion.json 原文:"the movement of Liquid Glass responds to direct touch interaction with greater emphasis… but produces a more subdued effect when a person interacts using a trackpad"(输入方式决定动效强度)。(https://developer.apple.com/design/human-interface-guidelines/motion)
- dark-mode.json 原文:"In Dark Mode, the system uses a dark color palette for all screens… may also use greater perceptual contrast";**"Avoid offering an app-specific appearance setting."**(https://developer.apple.com/design/human-interface-guidelines/dark-mode)

### 1.2 Google Material 3:「Get started → Foundations → Styles → Components → Develop」
来源(本次抓取解析):https://m3.material.io/sitemap.xml + /get-started、/foundations 页 title

- /get-started 页 title:"Get started with Modern UI design - Material Design 3";/foundations 页 title 含 "**Learn the basics of Material**"——官方把 Foundations 定位为「学基础」入口。
- Foundations 官方 URL 群(sitemap 实测):overview/principles → designing(overview/elements/structure/flow/color-contrast)→ usability(overview、applying-m3-expressive)→ interaction(gestures/inputs/selection/**states/state-layers**)→ layout → content-design → writing → **building-for-all(user-needs → co-design,无障碍前置)** → **design-tokens(overview / how-to-use-tokens,置于 Foundations 尾段)** → customization。→ 教学序:原则 → 设计方法 → 易用性 → 交互/状态 → 布局 → 文案 → 无障碍 → 令牌 → 定制。
- Styles 官方 URL 群(sitemap 实测顺序):**color**(system/overview → system/how-the-system-works → roles → choosing-a-scheme → dynamic → static → advanced)→ **elevation**(overview → applying → tokens)→ icons → **motion**(overview/how-it-works+specs → easing-and-duration/applying+tokens-specs → transitions/patterns+applying)→ shape → **spacing**(overview → applying → tokens)→ typography。→ Color 恒居 Styles 第一。
- Components:每组件固定四件套 overview / guidelines / specs / **accessibility**(chips、progress-indicators 等均实测在册)。无障碍是组件页的固定第四节,而非附录。

### 1.3 Ant Design:「介绍 → 设计价值观 → 全局样式 → 设计模式 → 原则 → 模板」
来源(本次抓取):https://ant.design/docs/spec/introduce-cn 页面导航树原文(6.7.2 线上版)

- 「设计」栏目实测完整顺序:**介绍 → 设计价值观(自然/确定性/意义感/生长性)→ 实践案例 → 全局样式(色彩/布局/字体/图标/暗黑模式/阴影)→ 设计模式(概览/全局规则:反馈、导航、数据录入、数据展示、数据格式、文案、按钮、数据列表)→ 原则(亲密性/对齐/对比/重复/直截了当/足不出户/简化交互/提供邀请/巧用过渡/即时反应)→ 模板文档(数据可视化页/详情页)→ 设计模式-探索(表单页/工作台/列表页/结果页/异常页;导航/消息与反馈/空状态/可视化/动效/图形化)→ 设计资源 → 前端实现**。
- 排序解读:先价值观(为什么)、再全局样式(基础元素)、再设计模式(怎么组织页面)、再原则(交互十诫)、再模板成品(照抄即用)——**从抽象价值观到具体成品页的单向漏斗**。
- 页脚有 "LLMs.md" 链接(官方为 AI 代理提供的文档入口);`docs/spec/motion-cn` 本次实测 200;`global-cn` 404(承接 06 号报告)。

### 1.4 TDesign:「设计价值观先行,六大专题并列」
来源(本次核验):官方仓库 GitHub contents API `repos/Tencent/tdesign/contents/site/src/pages/design`(官网 SPA 空壳实测,仓库与线上站同源,承接 02 号报告方法)

- design 目录实测文件:`index.vue`(概览)、`values.vue`(设计价值观)、`color.vue`、`dark.vue`、`fonts.vue`、`layout.vue`、`motion.vue`、`icon.vue`、`trade.vue`(行业适配)、`source.vue`(素材来源)。线上页映射:https://tdesign.tencent.com/design/color|dark|fonts|layout|motion 。
- 结构解读:**概览 → 价值观 → 色彩 → 暗色 → 字体 → 布局 → 动效 → 图标** 的「先理念后专题」结构,与 Ant 同族;动效页含「UI 一律 Cubic、Elastic 只给卡通插图」规则(承接 02/16 号报告一手抓取)。

### 1.5 Arco Design:「设计指南四页 + 组件用法按类展开」
来源(本次核验):r.jina.ai 渲染 https://arco.design/docs/spec/introduce 导航树原文

- 设计指南实测顺序:**简介 → 设计价值观(values-of-arcodesign)→ 设计原则(philosophy)→ 样式指南(style-guideline)**,随后「组件用法」按 通用/布局/数据展示/导航/反馈/输入 分类逐组件给规范页(/docs/spec/<组件>)。
- React 开发指南并列:快速上手 → 暗黑模式 → 颜色(palette)→ **设计变量(token)** → 国际化 → 定制主题 → FAQ(https://arco.design/react/docs/token)。
- 结构解读:设计理念只占 4 页、快速收束到组件级规范——「薄理念、厚组件」型。

### 1.6 Semi Design:「开始 → 基础 Tokens → 组件 + AI 组件独立成组」
来源(本次抓取):https://semi.design/zh-CN/start/overview SSR 正文 + sitemap.xml

- 「开始」栏目实测顺序:**Introduction 介绍 → Getting Started 快速开始 → Overview 组件总览 → AI Agent(新)→ 设计协作 → Customized Themes 定制主题 → Design to Code → Dark Mode 暗色模式 → 设计资源 → Accessibility 无障碍 → Internationalization → Content Guidelines 文案规范**。
- 侧栏在组件之前单列「**基础 Tokens 设计变量**」分组——令牌导航级前置。
- **AI 组件独立成组(实测侧栏)**:AIComponent 能力介绍、AIChatInput 聊天输入框、AIChatDialogue AI 对话、Sidebar 侧边信息栏,均标 New。AI 界面在 2026 年已被两大设计体系(Semi/Ant X)产品化为独立组件域。
- design/zh-CN sitemap 实测分组:visual/(colors、dark-mode、grid、iconography、layout、typography、data-format)、feedback/、input/、navigation/、show/。

### 1.7 六家共同的教学排序规律(供 /paths/ 参照)
1. **Start-here 枢纽先行**:Apple Getting started、M3 Get started、Semi Introduction、Ant 介绍——都先给「地图」再给内容;
2. **原则/价值观在基础元素之前**(Apple Design principles、Ant 设计价值观、TDesign values、Arco 设计原则);
3. **全局样式(色彩/字体/布局)在组件之前**(Ant 全局样式、M3 Styles、TDesign 专题、Semi 基础 Tokens);
4. **无障碍内嵌于 Foundations / 组件第四节,不设独立尾章**(Apple Foundations 含 Accessibility;M3 building-for-all + 组件 a11y 子页;Semi 开始栏含 Accessibility);
5. **令牌置于 Foundations 末段、定制之前**(M3 design-tokens → customization;Semi 基础 Tokens → 定制主题)——「先掌握基础,再谈换肤」;
6. **模式/编排层收尾**(Ant 设计模式-探索、M3 transitions patterns、Apple Patterns)——先原子后组合,与本站「原子 → 配方 → 路径」同构。

---

## 2. 学习科学依据(可核验来源)

### 2.1 渐进披露(Progressive Disclosure)
来源:https://www.nngroup.com/articles/progressive-disclosure/(官网当日维护,经 Internet Archive 2025 快照核验,引文为原文)
- 定义句(原文):"**Progressive disclosure defers advanced or rarely used features to a secondary screen, making applications easier to learn and less error-prone.**"
- 操作句(原文):"Initially, show users only a few of the most important options. Offer a larger set of specialized options upon request."
- 对 /paths/ 的处方:路径页首屏只放「终点作品 + 当前步」,后续步骤折叠;每个条目页细节收纳为次级屏。

### 2.2 认知负荷(Cognitive Load)
- NN/g 定义(存档原文):"the cognitive load imposed by a user interface is the amount of mental resources that is required to operate the system";"human brains have a limited amount of processing power… When the amount of information coming in exceeds our ability to handle it, our performance suffers."(https://www.nngroup.com/articles/minimize-cognitive-load/,经 Archive 2025 快照核验)
- 理论源头:Sweller, J. (1988). *Cognitive Load During Problem Solving: Effects on Learning*. Cognitive Science. DOI `10.1207/s15516709cog1202_4`(Crossref 核验)。
- 先修-expertise 交互:Kalyuga et al. (2003). *The Expertise Reversal Effect*. Educational Psychologist. DOI `10.1207/s15326985ep3801_4`(Crossref 核验)——对新手有效的详细支架,对熟手变成负荷;支持「每步只给当前层级的解释,熟手可跳步」。

### 2.3 间隔与练习排序(自测判据的依据)
- 间隔效应综述:Cepeda et al. (2006). *Distributed practice in verbal recall tasks: A review and quantitative synthesis*. Psychological Bulletin 132(3). DOI `10.1037/0033-2909.132.3.354`(Crossref 核验)——间隔重复优于集中重复,且**间隔拉长收益先增后减**,支持「在后续步骤内嵌前步复测」而非匀距复习。
- 测试效应:Roediger & Karpicke (2006). *Test-Enhanced Learning*. Psychological Science 17(3). DOI `10.1111/j.1467-9280.2006.01693.x`;Karpicke & Roediger (2008). *The Critical Importance of Retrieval for Learning*. Science. DOI `10.1126/science.1152408`(均 Crossref 核验)——**提取(回忆/动手产出)比重读更能固化记忆**,支持「完成判据=可动手产出的自测」而非「已阅读」勾选。

### 2.4 先修关系(Prerequisite / 学习层级)
- Gagné 学习层级(先决技能必须先于目标技能习得)是课程论的经典框架;Robert M. Gagné 条目存在性核验:https://en.wikipedia.org/wiki/Robert_M._Gagn%C3%A9 (HTTP 200)。**其权威在线原文页未证实**(instructionaldesign.org `/theories/hierarchy/` 等四条路径本次实测 404),此项标注「未证实」,仅作理论背景,不作引用依据。
- 可核验的替代表述:NN/g 渐进披露文(§2.1)的 "easier to learn" + Material Foundations 的 URL 排列(§1.2)提供了「官方内容组织隐含先修序」的一手证据;WCAG quickref 把「如何满足」按 success criterion 组织成官方清单(https://www.w3.org/WAI/WCAG22/quickref/,标题 "How to Meet WCAG (Quickref Reference)")。
- 结论:/paths/ 的先修 DAG 以「官方内容组织序 + 步骤间可陈述的依赖句」为依据,DAG 本身是本站的自建设计(明确标注为设计决策,不冒充官方)。

---

## 3. 六条学习路径逐条设计

> 每条路径统一格式:官方依据 → 分步表(步骤 | 官方锚点(已核验 URL) | 为什么现在学 | 完成判据自测)→ 路径级判据。

### 路径 a:从零到玻璃感(glassmorphism → backdrop-filter → liquid-glass → theme-shadow → glass-card-pro)

**官方依据**:Apple HIG 把 **Materials** 置于 Foundations(与 Color/Typography 并列、先于 Patterns/Components),且官方材料观是「材质建立视觉层级」:"a material establishes visual hierarchy to help people more easily retain a sense of place"(materials.json 原文);M3 把 **Elevation** 置于 Styles 第二组(color 之后)——「材质 + 层级」两家都排在组件知识之前,支持本路径「概念 → 原子 → 范式 → 层级 → 配方」顺序。

| 步 | 官方锚点(本次核验) | 为什么现在学 | 完成判据自测 |
|---|---|---|---|
| 1 glassmorphism | https://developer.apple.com/design/human-interface-guidelines/materials ("two types of materials") | 先立「材质=层级」观,否则 blur 只是滤镜玩具;对应 Apple 把材质放在 Foundations 的位置 | 能说出 Liquid Glass 与 standard materials 的分工 |
| 2 backdrop-filter | https://developer.mozilla.org/en-US/docs/Web/CSS/backdrop-filter (MDN 标题已核验) | 概念落地的唯一 CSS 原子,概念的第二步就是工具 | 写出玻璃底 + 可读文字;MDN 兼容表给出 fallback |
| 3 liquid-glass | https://developer.apple.com/videos/play/wwdc2025/219/ ("Meet Liquid Glass");资源页 "Adopting Liquid Glass"(https://developer.apple.com/documentation/TechnologyOverviews/adopting-liquid-glass) | 掌握原子后看平台范式作「参考答案」:regular/clear 变体、scroll edge effect、"reduce transparency" 可达性开关 | 分别实现 regular / clear 语义的卡片各一 |
| 4 theme-shadow | https://m3.material.io/styles/elevation/overview (+ /applying-elevation + /tokens, sitemap 核验) | 玻璃缺实体边界,必须配 elevation 才有层级——M3 把 Elevation 紧跟 Color 排第二组 | 卡片 shadow 阶梯对齐 M3 level tokens |
| 5 glass-card-pro(配方) | 组合锚点 = 上四条官方文档 | 学习路径终点必须是组合产出(本站 recipe 层);六家共同规律「原子 → 模式/成品」收尾 | 贴进 CodePen 可复现;关闭 backdrop-filter 仍可读;系统「降低透明度」开启后仍过 1.4.3 |

**路径级判据**:同一张 glass-card-pro 在 浅色/深色/降低透明度 三种系统设置下截图对比可读(把 HIG materials 提到的 accessibility settings 当考官)。

### 路径 b:动效基本功(弹簧族 → cubic-bezier → easing-math → press-feedback → choreography)

**官方依据**:M3 Styles 的 motion 组官方顺序 = overview(how-it-works)→ easing-and-duration → transitions(patterns)——「先原理、再曲线/时长、再编排」;M3 Expressive 博客确立 motion-physics(spatial springs + effects springs)(https://m3.material.io/blog/building-with-m3-expressive, sitemap 核验;16 号报告一手引文);HIG Motion 给「输入方式决定动效强度」规则(motion.json 原文);TDesign 动效页给「UI 一律 Cubic」约束(02 号报告仓库一手抓取)。

| 步 | 官方锚点(本次核验) | 为什么现在学 | 完成判据自测 |
|---|---|---|---|
| 1 弹簧族 | https://m3.material.io/blog/building-with-m3-expressive | 弹簧=物理直觉,新手经验最多,先建立「运动有性格」 | 说清 spatial springs 与 effects springs 分工 |
| 2 cubic-bezier | https://developer.mozilla.org/en-US/docs/Web/CSS/easing-function | 会「感受」后学「确定性曲线」的语法层 | 手写 ease-in-out 类 cubic-bezier 并预测形状 |
| 3 easing-math | https://m3.material.io/styles/motion/easing-and-duration/tokens-specs + /applying-easing-and-duration (sitemap 核验) | 语法之上学官方 token 体系(standard/emphasized 家族 + 时长档),把手感数值化 | 默画 M3 三族曲线形状;给出 medium 时长档建议值 |
| 4 press-feedback | https://m3.material.io/foundations/interaction/states/state-layers + /states/overview (sitemap 核验);HIG 按钮 press state(16 号报告一手引文) | 曲线知识立刻用于最小交互单元(按压),Material 的 state layer 是官方落点 | 卡片按压态 opacity 对齐官方 state-layer 值 |
| 5 choreography | https://m2.material.io/design/motion/the-motion-system.html(标题核验 "The motion system")+ https://m2.material.io/design/motion/choreography.html(HTTP 200) | 单点反馈通过后学多元素编排(container transform / sequencing),对应 M3 transitions/patterns 收尾位 | 双元素入场按 sequenced 规则错峰;persistent 容器选 container transform |

**路径级判据**:一条卡片入场 = 弹簧入场 + 按压反馈 + 编排错峰;`prefers-reduced-motion` 下全部衰减为淡入(与路径 f 交叉复测)。

### 路径 c:色彩系统(oklch-workflow → oklch-space → hct-tonal-palette → semantic-token-layers → dark-mode-patterns)

**官方依据**:M3 Styles 以 **color 为第一组**(sitemap 实测首列),其官方细序 = system/overview → how-the-system-works → roles → choosing-a-scheme → dynamic/static/advanced,即「原理 → 角色 → 选色方案 → 应用」;Ant Design 全局样式亦以**色彩居首**(§1.3 导航树实测);HIG Foundations 含 Color + Dark Mode。W3C CSS Color 4 规范正式定义 OKLCH(标题核验)。

| 步 | 官方锚点(本次核验) | 为什么现在学 | 完成判据自测 |
|---|---|---|---|
| 1 oklch-workflow | https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/oklch (标题核验) | 从「日常能写」入手:感知均匀坐标是现代色板的操作单元 | 用恒定 C 生成双色阶手写样张 |
| 2 oklch-space | https://www.w3.org/TR/css-color-4/ (标题 "CSS Color Module Level 4") | 语法之上补「为什么」:规范层定义 OKLab/OKLCH 与相对色度 | 说出 L/C/H 各轴含义与取值范围 |
| 3 hct-tonal-palette | https://m3.material.io/styles/color/system/how-the-system-works + /roles + /choosing-a-scheme (sitemap 核验) | 学会个人操作后看平台方案:Google tonal palette(HCT)与 OKLCH 互证,roles 表是官方「色板→角色」映射 | 从源色生成 T0–T100 并映射到 M3 roles |
| 4 semantic-token-layers | https://tr.designtokens.org/format/ ("Design Tokens Format Module 2025.10";原文 "Design tokens are a methodology for expressing design decisions in a platform-agnostic way")+ M3 roles | 色板要变成可维护系统必须令牌化:primitive → semantic 分层(W3C 官方方法学) | 同一组色板改一份 semantic 映射即换语义 |
| 5 dark-mode-patterns | https://developer.apple.com/design/human-interface-guidelines/dark-mode ("Avoid offering an app-specific appearance setting") + https://web.dev/articles/prefers-color-scheme (200) + https://ant.design/docs/spec/dark-cn (06 号报告一手) | semantic 层就位后,暗色只是第二份映射——放最后是「令牌先行」的官方理由 | 仅改 semantic 映射完成暗色;1.4.3 两主题全过 |

**路径级判据**:同一页面在不改组件代码的前提下完成亮/暗双主题 + 对比度全过(quickref:https://www.w3.org/WAI/WCAG22/quickref/ 标题核验)。

### 路径 d:设计令牌工程(semantic-token-layers → multi-theme-tokens → theme-transition → fluid-type-scale → fluid-spacing → brand-color-system)

**官方依据**:M3 Foundations 把 **design-tokens 置于 Foundations 尾段、customization 之前**(sitemap 实测),官方细页 overview → how-to-use-tokens——「先学令牌怎么用,再学定制/换肤」;Semi 把「基础 Tokens 设计变量」列为组件前独立组(§1.6);Arco 开发指南中「设计变量 token」先于「定制主题」(§1.5)。三家共同给出「令牌 → 多主题 → 定制」的官方序。

| 步 | 官方锚点(本次核验) | 为什么现在学 | 完成判据自测 |
|---|---|---|---|
| 1 semantic-token-layers | https://tr.designtokens.org/format/ (原文学定义) | 词表先行:平台无关的令牌方法学是一切后续的地基 | 定义本站 primitive/semantic/component 三层清单 |
| 2 multi-theme-tokens | https://m3.material.io/foundations/design-tokens/how-to-use-tokens + /customization (sitemap 核验);https://semi.design/zh-CN/start/customize-theme (sitemap 核验);https://arco.design/react/docs/token (Jina 核验) | 词表之上学「一套词表、多份映射」(三家官方主题机制) | 三主题只切映射文件,零组件改动 |
| 3 theme-transition | https://developer.mozilla.org/en-US/docs/Web/API/View_Transitions_API (标题核验) | 主题有了之后才有「切换」;过渡必须挂 prefers-reduced-motion 闸门(交叉引用路径 f) | 切换动画在 reduced-motion 下降级为直切 |
| 4 fluid-type-scale | https://developer.mozilla.org/en-US/docs/Web/CSS/clamp (标题核验) + https://m3.material.io/styles/typography/type-scale-tokens (sitemap 核验) | 从「静态映射」升级到「响应式 token 值」;M3 type-scale tokens 提供档位参照 | 320px 与 1440px 两端标题行长相近且不溢出 |
| 5 fluid-spacing | https://m3.material.io/styles/spacing/tokens + /applying-spacing (sitemap 核验) | 与上一步同一工具(clamp/calc)换到间距轴——刻意相邻形成迁移练习 | 间距随视口连续缩放且断点无跳变 |
| 6 brand-color-system | https://m3.material.io/styles/color/static/custom-brand + /dynamic/choosing-a-source (sitemap 核验) | 收束到完整产线:源色 → 调色板 → roles 自动派生(M3 dynamic color 官方链路) | 换源色后全部 roles 同步再生,组件零改 |

**路径级判据**:一次换 brand 源色 + 一次切主题 + 一次窗口缩放,三者叠加页面无回归(截图 diff)。

### 路径 e:AI 界面工程(ai-streaming-response → ai-thinking-indicator → ai-generative-ui → ai-streaming-table → ai-suggestion-chips → ai-answer-states)

**官方依据**:NN/g 宣判新范式(存档原文):"AI is introducing the third user-interface paradigm in computing history",三范式 = batch / command-based / **intent-based outcome specification**,并预测 "hybrid user interface"(https://www.nngroup.com/articles/ai-paradigm/, Jina 缓存全文,2023-06-18);Semi 把 **AI 组件列为官方侧栏独立组**、Ant 把 **Ant Design X** 做成独立产品线(§1.6、https://x.ant.design/docs/react/introduce-cn 标题 "AI界面解决方案",原文:"融合了 UI 组件库、流式 Markdown 渲染引擎和 AI SDK");M3 为等待/建议提供官方组件(progress-indicators、chips)。**ai-streaming-table 为本站自定义条目,无任何官方专页——如实标注「未证实」,官方依据为组合锚点**。

| 步 | 官方锚点(本次核验) | 为什么现在学 | 完成判据自测 |
|---|---|---|---|
| 1 ai-streaming-response | https://docs.claude.com/en/docs/build-with-claude/streaming (标题 "Streaming messages") + https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events (标题核验) | 流式管线是 AI UI 的地基设施,先通管道再做壳 | SSE 分片组装渲染 + 中断重连续传 |
| 2 ai-thinking-indicator | https://m3.material.io/components/progress-indicators/overview (sitemap 核验) | 流式引入的第一个 UI 问题=「未完成态」,官方载体是 progress indicators | 首分片到达前 ≤300ms 出现思考指示 |
| 3 ai-generative-ui | https://sdk.vercel.ai/docs/ai-sdk-ui/generative-user-interfaces (标题 "Generative User Interfaces | AI SDK") + https://x.ant.design/docs/react/introduce-cn ("@ant-design/x-card 基于 A2UI 协议的动态卡片渲染组件") | 从「文本流」升维到「组件流」:意图范式(NN/g)的官方实现路径 | 由 JSON Schema 流式渲染一张可交互卡 |
| 4 ai-streaming-table | 组合锚点 = MDN Streams(https://developer.mozilla.org/en-US/docs/Web/API/Streams_API/Using_readable_streams,标题核验)+ M3 components/dialogs 结构;**官方专页未证实** | 生成式 UI 之后攻最难形态:结构化数据的逐行流 | 表格逐行流式且骨架行稳定不抖 |
| 5 ai-suggestion-chips | https://m3.material.io/components/chips/overview (sitemap 核验) | 答案完整后学「引导下一轮」,chips 是官方建议组件 | 建议 chips 点击即作为下一轮输入 |
| 6 ai-answer-states | https://m3.material.io/foundations/interaction/states/overview (sitemap 核验) + progress-indicators | 收官永远是状态完备性:loading/部分/错误/空/无来源/重试 全覆盖 | 六态状态机全部可达且可截图存证 |

**路径级判据**:一条对话流完成「流式 → 思考 → 卡片 → 表格 → chips → 六态」全链演示; Hybrid UI(NN/g 预测)体现在对话旁保留传统导航。

### 路径 f:无障碍必修(wcag-checklist → keyboard-navigation → prefers-contrast → prefers-reduced-motion → dataviz/chart-accessibility)

**官方依据**:W3C WAI 官方自检页 Easy Checks 明示其初学者定位(原文):"This page helps you start to assess the accessibility of a web page"(标题 "Easy Checks – A First Review of Web Accessibility",WebFetch 核验);M3 Foundations 把 building-for-all(user-needs → co-design)纳入 Foundations(§1.2);Apple 把 Accessibility 列入 Foundations(§1.1,如实注:字母序);M3 组件页固定第四节为 accessibility(§1.2)。

| 步 | 官方锚点(本次核验) | 为什么现在学 | 完成判据自测 |
|---|---|---|---|
| 1 wcag-checklist | https://www.w3.org/WAI/test-evaluate/easy-checks/ (WebFetch 核验引文) + https://www.w3.org/TR/WCAG22/ (标题 "Web Content Accessibility Guidelines (WCAG) 2.2") | 先拿官方「全图 + 自检法」,Easy Checks 就是官方新手顺序 | 对任一条目页跑完 Easy Checks 全项 |
| 2 keyboard-navigation | https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html (标题核验 SC 2.1.1) + https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/ (标题 "Developing a Keyboard Interface") | 第一硬依赖:键盘先行是行为层无障碍的地基 | 纯键盘完成核心任务,focus 永远可见 |
| 3 prefers-contrast | https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-contrast (标题核验) | 从行为偏好进入呈现偏好;对应 WCAG 对比度族 1.4.x | 强制对比下文字/描边/焦点环仍可读 |
| 4 prefers-reduced-motion | https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion (标题核验) + https://web.dev/articles/prefers-reduced-motion (200) + HIG Motion(accessibility settings 联动,motion.json) | 第二呈现偏好,与路径 b 交叉复测(动效三档判据) | reduced-motion 下弹簧/编排退化为淡入 |
| 5 dataviz/chart-accessibility | https://www.w3.org/WAI/tutorials/images/complex/ (标题 "Complex Images") + https://m3.material.io/blog/data-visualization-accessibility (sitemap 核验) | 收官用最难的媒体类型(图表)综合运用前四步 | 每张图有文本替代 + 数据表;色彩不单承义 |

**路径级判据**:Easy Checks 全过 + 键盘/对比/动效三偏好各自截图存证;quickref(https://www.w3.org/WAI/WCAG22/quickref/,标题核验)作为常驻检查表。

---

## 4. 十个签名巧思(课程论落地)

1. **倒序设计评卷**:每条路径首屏先展示「终点作品」,完成判据在第一步之前就公开——backward design(先定评价再定教学)的站点化。
2. **先修关系写成句子不画图**:每步理由只写一句「上一步刚会 X,所以现在能学 Y」——DAG 保持在散文层,认知负荷与渲染负荷同时压低。
3. **入度 ≤ 2 硬约束**:任何步骤先修边超过 2 条就强制拆步——element interactivity(Sweller 1988)的本站参数化。
4. **判据必须可贴进 CodePen**:完成判据只接受可产出物(一段 CSS/一个状态机截图),拒绝「已阅读」勾选——测试效应(Roediger & Karpicke 2006)的验收化。
5. **第 3 步埋回访探针**:每条路径第 3 步强制复测第 1 步判据一次——间隔效应(Cepeda 2006)按「收益先增后减」曲线内嵌,不做匀距复习。
6. **脚注「谱系」**:每条路径页脚注明仿照的官方学习结构(HIG:Getting started → Foundations → Patterns;M3:Get started → Foundations → Styles → Components),让排序可溯源、可审计。
7. **一步一锚引文**:每步骤旁挂一行官方原文(如 "two types of materials: Liquid Glass, and standard materials"),链接回官方正文——课程维护时防语义漂移。
8. **系统开关当考官**:玻璃路径与对比度判据直接调用系统级「降低透明度 / 增强对比」设置验收——官方文档建议的可达性设置变成自动阅卷器。
9. **动效判据三档制**:触摸强 / 触板弱 / reduced-motion 全关——把 HIG Motion「输入方式决定强度」+ W3C 偏好媒体查询合并成一条自测判据。
10. **范式开篇、状态机收官**:AI 路径以 NN/g「第三范式 / intent-based」定总纲,以六态完备性(含无来源与重试)作终验;chips 作为两幕之间的桥——官方预测当骨架,状态完备当验收。

---

## 5. 未证实与如实注记汇总

| 项 | 状态 | 说明 |
|---|---|---|
| Gagné 学习层级权威在线原文页 | **未证实** | instructionaldesign.org 四条候选路径实测 404;仅 Wikipedia 条目存在(200)。报告只作理论背景,不作引用依据 |
| ai-streaming-table 官方专页 | **未证实** | 无任何厂商提供该命名条目;官方依据为 MDN Streams + M3 组件组合锚点 |
| www.w3.org/TR/design-tokens/ | 404(WebFetch 实测) | Design Tokens 草案实际地址为 https://tr.designtokens.org/format/(200,Format Module 2025.10) |
| NN/g 官网当日状态 | 整站 Offline for Maintenance | 两篇经 Archive 2025 快照核验,一篇经 Jina 缓存;引文为存档原文 |
| HIG Foundations 子页顺序 | 字母序 | Apple 未在 Foundations 内预设教学序,教学序由外层分区承担 |
| M3 站正文 | 需 JS | 结构证据以官方 sitemap.xml(200)+ 页面 title 为准;引文另见 09/16 号报告的一手抓取 |
| TDesign 官网正文 | SPA 空壳 | 结构证据取自官方仓库 site/src/pages/design 目录(GitHub contents API),承接 02 号报告方法 |
| Apple「Materials 是否先于 Color」 | 无官方顺序声明 | 分区并列;本报告不宣称 Apple 给出材料内部阅读序 |
| W3C 页面 curl 直连 | 403(bot 防护) | 全部改经 r.jina.ai 核验 title;Easy Checks 一页经 WebFetch 核验正文 |

## 6. 附录:本次核验台账(全部为本 session 实测)

| URL | 核验方式 | 结果 |
|---|---|---|
| developer.apple.com/tutorials/data/design/human-interface-guidelines{,.json 与 /getting-started,/foundations,/materials,/motion,/dark-mode .json} | curl + JSON 解析 | 全部 200;分区/引文见 §1.1 |
| m3.material.io/sitemap.xml | curl 解析 378 URL | 200;§1.2 全部结构 URL 在册 |
| m3.material.io/get-started、/foundations | curl(title) | 200;title 见 §1.2 |
| ant.design/docs/spec/introduce-cn | curl + 导航树解析 | 200;§1.3 完整顺序 |
| ant.design/docs/spec/motion-cn | curl | 200 |
| api.github.com/repos/Tencent/tdesign/contents/site/src/pages/design | GitHub contents API | 200;10 个 .vue 文件清单见 §1.4 |
| arco.design/docs/spec/introduce | r.jina.ai 渲染 | 200;设计指南 4 页顺序见 §1.5 |
| semi.design/zh-CN/start/overview + /sitemap.xml | curl 直读 SSR + sitemap 解析 | 均 200;§1.6 |
| r.jina.ai/developer.apple.com/videos/play/wwdc2025/219/ | Jina | 200;标题 "Meet Liquid Glass - WWDC25" |
| m2.material.io/design/motion/the-motion-system.html 与 /choreography.html | curl | 均 200 |
| x.ant.design/docs/react/introduce-cn 与 /components/sender-cn | curl | 均 200;引文见路径 e |
| crossref.org/works/{10.1207/s15516709cog1202_4, 10.1037/0033-2909.132.3.354, 10.1111/j.1467-9280.2006.01693.x, 10.1126/science.1152408, 10.1207/s15326985ep3801_4} | Crossref API | 全部命中,标题/期刊/年份见 §2 |
| web.archive.org/web/2025/nngroup.com/articles/{progressive-disclosure,minimize-cognitive-load} | Archive 快照 + 正文解析 | 均 200;引文见 §2.1/2.2 |
| r.jina.ai/nngroup.com/articles/ai-paradigm | Jina 缓存 | 200;引文见路径 e |
| MDN 8 页(backdrop-filter、easing-function、oklch、clamp、prefers-contrast、prefers-reduced-motion、View_Transitions_API、SSE) | curl 状态 + Jina title | 全部 200,标题逐一核验 |
| web.dev/articles/{prefers-color-scheme, prefers-reduced-motion} | curl | 均 200 |
| w3.org:{TR/css-color-4, TR/WCAG22, WAI/WCAG22/quickref, WAI/WCAG22/Understanding/keyboard.html, WAI/ARIA/apg/practices/keyboard-interface/, WAI/tutorials/images/complex} | Jina title | 全部 200,标题核验见正文 |
| w3.org/WAI/test-evaluate/easy-checks/ | WebFetch | 200;标题与定位引文见路径 f |
| tr.designtokens.org/format/ | Jina | 200;标题 "Design Tokens Format Module 2025.10" + 方法学引文 |
| sdk.vercel.ai/docs/ai-sdk-ui/generative-user-interfaces | curl + Jina title | 200;"Generative User Interfaces | AI SDK" |
| docs.claude.com/en/docs/build-with-claude/streaming | curl + Jina title | 200;"Streaming messages" |
| pair.withgoogle.com/guidebook | curl + Jina title | 200;"PAIR Guidebook" |
| developer.apple.com/design/human-interface-guidelines/{materials,motion,dark-mode} | 官方 JSON 端点 | 200;引文见 §1.1 |
