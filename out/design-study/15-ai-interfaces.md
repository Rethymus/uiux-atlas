# 15 · AI 时代界面范式专项调研(AI 界面子分组素材)

> 调研日期:2026-11-24 · 服务对象:本站「前端部件」分类新增 AI 界面子分组
> 方法:多方联网检索,一手来源优先(官方文档 + 开源仓库源码逐文件核读),关键结论均附来源 URL;无法核验的子项显式标注「未证实」。
> 术语约定:「AI Elements」= Vercel 官方 AI 组件库(已并入 shadcn/ui,ai-sdk.dev/elements,2026-11 起迁移至 shadcn 官站);「Chat SDK」= vercel/chatbot(原 vercel/ai-chatbot 仓库)。

---

## ① 流式响应渲染

### 1.1 Markdown 渐进渲染策略:未闭合语法糖处理

**问题定义(官方)**:token 流式到达时,markdown 常处于不完整状态:`**This is bol`(粗体未闭合)、缺闭合反引号的代码块、`[Click here`(未闭合链接)。传统渲染器(react-markdown)会渲染错误或干脆不渲染,造成体验断裂。
来源:https://streamdown.ai/docs (Introduction「The Problem with Streaming Markdown」)

**解决方案(官方,Streamdown 内置 remend 预处理器)** —— remend 定位为「Self-healing markdown. Intelligently parses and styles incomplete Markdown blocks」:
来源:https://registry.npmjs.org/remend (description 字段) + https://streamdown.ai/docs/termination

| 不完整模式 | 处理方式(官方文档逐条) |
|---|---|
| `**text` 粗体未闭合 | 自动补 `**` |
| `*text` / `_text` 斜体未闭合 | 补对应闭合符 |
| `***text` 粗斜体 | 补 `***` |
| `` `code `` 行内代码未闭合 | 补反引号 |
| `~~text` 删除线 | 自动补全 |
| `20~25°C` 单波浪 | 在词字符间的单个 `~` 转义,防 GFM 误判删除线 |
| `[Click here` 链接未闭合 | 补为 `[Click here](streamdown:incomplete-link)` 占位 URL,可渲染不可导航;`linkMode: 'text-only'` 则退化为纯文本 |
| `![Diagram](https://exampl` 图片未闭合 | 补 `streamdown:incomplete-image` 占位,渲染为动画加载占位符 |
| `$$ E = mc^2` 块级公式未闭合 | 补 `$$` |

**内置 handler 优先级表(官方)**:singleTilde=0、comparisonOperators=5、htmlTags=10、setextHeadings=15、links=20、emphasis=30、inlineCode=50、katex=70;自定义 handler 默认 100(可插到任意位置)。导出上下文工具 `isWithinCodeBlock / isWithinMathBlock / isWithinLinkOrImageUrl / isWordChar` 供自定义 handler 使用。
来源:https://streamdown.ai/docs/termination (Execution Order 节)

**智能防误判规则(官方)**:① 列表项开头的格式标记不强行闭合(`- **` 视为列表结构);② 完整代码块内不处理;③ 数学块内下划线不算斜体;④ 词内 `*`/`_`(如 `user_name`、`234234*123`)保留原样。性能层:直接字符串迭代、ASCII 快速路径、早返回、零依赖、块级并行。
来源:https://streamdown.ai/docs/termination (Smart Behavior / Performance Considerations)

**渐进渲染的分块记忆化(官方)**:Streamdown 把内容解析为独立块(block),每块单独 memo —— 只有内容变化的块重渲染,已完成块保持稳定;组件级 `React.memo` 只在 children/shikiTheme/isAnimating/animated/mode/plugins 等 props 变化时重渲染;Shiki 语言/主题缓存复用。
来源:https://streamdown.ai/docs/memoization

**仓库实证(vercel/chatbot)**:`components/ai-elements/message.tsx` 中 `MessageResponse = memo(Streamdown)`,并自定义比较器 `prevProps.children === nextProps.children`(文本不变即不重渲);插件集 `{cjk, code, math, mermaid}`。
来源:https://github.com/vercel/chatbot/blob/main/components/ai-elements/message.tsx

**assistant-ui 的两条渲染路径(官方 skill)**:
- `MarkdownTextPrimitive`(轻量 react-markdown 路径):`smooth` 默认 true(平滑吐字),`defer` 默认 false —— 大而快速增长的消息可开 `defer` 让 React 优先输入与滚动、跳过中间态解析;**`defer` 挂载期间必须保持恒定,切换会重挂载解析树**;`preprocess` 在平滑+解析前跑全文,是修复模型产物分隔符的接缝。
- `StreamdownTextPrimitive`(块感知流式路径):默认 `mode="streaming"` —— **已完成块保持稳定、仅最后一块生长**;`smooth` 默认 false,入场动画建议用 Streamdown 原生 `animated`;Mermaid 在流中显示 skeleton、消息完成后才解析。
来源:https://www.assistant-ui.com/.well-known/agent-skills/markdown/SKILL.md

### 1.2 光标形态(块状/脉冲)

- Streamdown 内置 `caret="block" | "circle"` 两种:块状 `▋`(终端风)、圆点 `●`(更含蓄);实现为 **CSS 自定义属性 `--streamdown-caret` + 最后一个子元素的 `::after` 伪元素**,零额外 DOM;仅当 `isAnimating={true}` 且 `mode="streaming"` 时显示,流结束自动移除;官方建议**只对最后一条 assistant 消息显示**(组件不感知角色/顺序,需业务条件渲染)。
  来源:https://streamdown.ai/docs/carets
- 「脉冲」形态未见官方规范命名;社区常见做法是圆点 + CSS 脉冲动画(本条为实现建议,官方无文档,**未证实**为业界统一标准)。
- 关联动画(`animated` prop,官方):逐词 fade-in,rehype 转换器切分文本节点为带 `data-sd-animate` 的 span;三种内置动画 fadeIn / blurIn / slideUp;默认时长 150ms、easing ease、`animation-fill-mode: both` 保证批量到达时「先隐后显」不闪烁;快模型建议 blurIn + 200–300ms + ease-out;跳过 pre/svg/math/annotation(行内 code 参与动画);提供 `onAnimationStart/onAnimationEnd` 回调。
  来源:https://streamdown.ai/docs/animation (经 https://streamdown.ai/llms.txt 全文核对)

### 1.3 自动滚动锁底与用户上滚打断

- vercel/chatbot 的 `Conversation` 组件直接采用 **`use-stick-to-bottom`** 库(`StickToBottom` + `useStickToBottomContext`);`ConversationScrollButton` 依据 `isAtBottom` 条件渲染 ↓ 按钮、点击调 `scrollToBottom()`。
  来源:https://github.com/vercel/chatbot/blob/main/components/ai-elements/conversation.tsx
- 该库(作者 Sam Denty,自述「Designed with AI chat bots in mind」)的关键机制(官方 README):
  - 零依赖;不依赖 Safari 不支持的 `overflow-anchor`;
  - 用 `ResizeObserver` 检测内容尺寸变化,支持内容收缩不掉粘底;
  - **「允许用户随时上滚取消粘底」,并以「聪明逻辑区分用户滚动与程序动画滚动事件,且不做可能漏事件的防抖」** —— 正是「上滚打断」的实现范式;
  - 滚动动画为速度反馈的弹簧算法(参数可配),优于定长 easing(流式内容尺寸不断变化时定长动画会失调);
  - `scrollToBottom()` 返回 `Promise<boolean>`(true 成功 / false 被取消)。
  来源:https://raw.githubusercontent.com/samdenty/use-stick-to-bottom/main/README.md
- 理由区(推理面板)的次级锁底:vercel/chatbot `reasoning.tsx` 的 `ReasoningContent` 在流式期间每次 children 变化执行 `scrollRef.current.scrollTop = scrollRef.current.scrollHeight`(面板内自动滚底,与外层会话锁底解耦)。
  来源:https://github.com/vercel/chatbot/blob/main/components/ai-elements/reasoning.tsx
- NN/g 相关原则:「动画应按真实时钟计时而非机器执行速度」;且「计算机可能快到用户跟不上(如滚动列表过快停不下来)」—— 锁底自动滚动速度需可被用户打断,与此吻合。
  来源:https://www.nngroup.com/articles/response-times-3-important-limits/

### 1.4 流式节流(rAF/帧合并)

- **服务端/SDK 层(官方)**:AI SDK `smoothStream` 转换器(`streamText` 的 `experimental_transform`):`delayInMs` 默认 **10ms**(设 null 关闭;**文档隐藏(后台标签页)时跳过延迟**,避免定时器节流拖停流);`chunking` 支持 `'word'(默认) | 'line' | RegExp | Intl.Segmenter | 自定义回调`;**CJK 语言明确建议 `Intl.Segmenter`**(word 分块对中日韩失效);非文本块(tool call、step-finish)立即透传不延迟。
  来源:https://ai-sdk.dev/docs/reference/ai-sdk-core/smooth-stream
- **客户端层(官方)**:`useChat` 默认每 chunk 发布一次消息更新(React 可能合并渲染),提供 `throttle` 选项(示例 `throttle: 50`);事件回调不受节流影响;进入终态(ready/error)前必发最新消息。
  来源:https://ai-sdk.dev/docs/ai-sdk-ui/chatbot (Throttling UI Updates 节)
- 「rAF 帧合并」:AI SDK/Streamdown 文档未以 rAF 命名该机制 —— **未证实**为官方术语;上述 throttle(客户端)+ smoothStream delay(服务端)是官方给出的两级节流方案。实践上 rAF 合帧可作为客户端节流的实现手段(建议参数化,见下)。

### 1.5 本站部件条目参数化建议(①)

| 参数 | 建议默认 | 可调范围/说明 |
|---|---|---|
| `caretType` | `block` | `block \| circle \| none`;光标字符、颜色、尺寸同步参数化 |
| `caretBlinkMs` | 800–1000 | 块状光标闪烁周期 |
| `unclosedRepair` | true | remend 开关(对应 `parseIncompleteMarkdown`);关闭时显示原始语法 |
| `linkMode` | `protocol` | `protocol \| text-only`(未闭合链接占位 vs 退化纯文本) |
| `animStyle` | `fadeIn` | `fadeIn \| blurIn \| slideUp \| off`;快模型切 blurIn |
| `animDurationMs` | 150 | 100–300ms;快模型上调至 200–300 |
| `wordSep` | `word` | `word \| char`(char 为打字机效果,DOM 开销大) |
| `smoothDelayMs` | 10 | smoothStream delayInMs;0–50ms |
| `chunking` | `word` | `word \| line \| Intl.Segmenter(locale)`;中文站默认 Segmenter(zh) |
| `uiThrottleMs` | 50 | useChat throttle / rAF 合帧间隔;0=逐 chunk |
| `lockBottom` | true | 锁底开关;弹簧参数(stiffness/damping)可暴露 |
| `scrollBtnThreshold` | `!isAtBottom` | 回到底部按钮显示条件 |
| `memoMode` | `block` | 块级 memo 开关;`defer` 大消息(>N 千字)自动启用 |
| `renderOnlyLast` | true | 光标/动画仅作用于最后一条 assistant 消息 |

---

## ② 生成式 UI(Generative UI)

### 2.1 模型输出结构化 → 组件映射

**AI SDK 官方范式(工具调用 → React 组件)**:
- 核心:「Generative UI is the process of connecting the results of a tool call to a React component」;工具用 zod `inputSchema` 定义,模型按上下文决定是否调用;
- 客户端按 message.parts 中的 **`part.type === 'tool-${toolName}'`**(v5 起为类型化命名)分派渲染;
- 中间态三态官方示例:`input-available` → 显示「Loading weather...」;`output-available` → `{...part.output}` 展开 props 渲染目标组件;`output-error` → 显示 `part.errorText`;
- `stopWhen: isStepCount(5)` 限制多步工具循环。
来源:https://ai-sdk.dev/docs/ai-sdk-ui/generative-user-interfaces

**工具调用中间态卡片(Chat SDK 源码级)**:`components/ai-elements/tool.tsx` 定义 **7 态状态徽章**,这是目前最完整的公开中间态词表:

| state | 徽章文案 | 图标(lucide) |
|---|---|---|
| `input-streaming` | Pending | ○ Circle |
| `input-available` | Running | 🕐 Clock |
| `output-available` | Completed | ✔ CheckCircle |
| `output-denied` | Denied | ✕ XCircle |
| `output-error` | Error | ✕ XCircle |
| `approval-requested` | Awaiting Approval | 🕐 Clock |
| `approval-responded` | Responded | ✔ CheckCircle |

结构:`Tool`(Collapsible)> `ToolHeader`(名称 + 状态徽章)> `ToolContent`(CollapsibleContent)> `ToolInput`(「Parameters」+ CodeBlock)> `ToolOutput`(「Result」,对象→CodeBlock、字符串→文本、错误优先显示 errorText)。
来源:https://github.com/vercel/chatbot/blob/main/components/ai-elements/tool.tsx

### 2.2 Schema 驱动渲染(模型自组界面)

- **assistant-ui GenerativeUISpec(官方)**:消息部件 `type: "generative-ui"` 携带 JSON spec(`root: GenerativeUINode | GenerativeUINode[]`);**消费方提供的组件白名单(allowlist)是安全边界 —— spec 中引用任何不在白名单的组件名抛类型错误而非渲染**;「Stream-friendly: a partially-streamed spec renders progressively」(半截 spec 也可渐进渲染);配套 `JSONGenerativeUI` 把组件库转成 `present` / `prompt_user` 工具给模型。
  来源:https://www.assistant-ui.com/docs/api-reference/generative-ui/spec.md ;组件注册与词汇表:https://www.assistant-ui.com/docs/api-reference/generative-ui/components.md ;JSONGenerativeUI:https://www.assistant-ui.com/docs/api-reference/generative-ui/json-generative-ui.md
- **CopilotKit「Components as Tools」(官方)**:`useComponent({ name, description, parameters: zodSchema, render })` 把 React 组件注册为前端工具,zod schema 即工具参数(即 props schema);组件「reads only its props and **can stream in as the agent fills the payload**」—— props 随流式参数增量到达边填边渲;命名建议用动词(`render_bar_chart`)提高模型命中率;headless 场景需自行用 `CopilotChatToolCallsView` 渲染工具调用。
  来源:https://docs.copilotkit.ai/coagents/generative-ui
- **安全设计共识(交叉印证)**:AI SDK 路线 = 白名单式的「一个工具 ↔ 一个组件」显式映射;assistant-ui = 任意 JSON 树但 allowlist 兜底;两者一致结论:**模型只能"请求"UI,渲染权永远在宿主**。

### 2.3 本站部件条目参数化建议(②)

| 参数 | 建议默认 | 说明 |
|---|---|---|
| `genuiMode` | `tool-map` | `tool-map`(工具↔组件显式映射)\| `json-spec`(schema 驱动树) |
| `componentAllowlist` | 必填 | 安全边界;未注册组件名 → 抛错+降级为 JSON 卡片 |
| `toolPendingLabel` | `Running` | 7 态徽章文案可全量覆写 |
| `toolCollapseDefault` | `completed 后收起` | 流中自动展开、完成收起(类 reasoning 策略) |
| `inputPreviewMs` | 0 | input-streaming 时是否实时预览参数(>0 开启) |
| `errorDisplay` | `errorText + retry` | 输出错误卡的构成 |
| `approvalFlow` | `on/off` | approval-requested 态是否启用 human-in-the-loop |
| `fallbackCard` | JSON CodeBlock | 未知组件/解析失败的降级渲染 |

---

## ③ 思考中指示器

### 3.1 定性依据(NN/g 响应时间三限,一手原文)

来源:https://www.nngroup.com/articles/response-times-3-important-limits/ (Jakob Nielsen,1993;2014 更新)

| 阈值 | NN/g 原文结论 | 指示器选型映射 |
|---|---|---|
| **0.1s** | 「系统瞬时反应」上限,无需特殊反馈 | 无需指示器(直接渲染) |
| **1.0s** | 思流不中断上限;0.2–1s 用户会注意到延迟、感到「机器在干活」;**>1s 需向用户表明计算机在工作(如改变光标形状)** | 三点脉冲 / shimmer 短指示 |
| **10s** | 注意力保持上限;**>10s 必须 percent-done 进度指示 + 清晰可标记的中断方式**;>10s 的延迟只应出现在任务自然断点 | 进度文本轮换 / 步骤卡(Task/ChainOfThought)+ Stop 按钮 |
| 附加 | 进度指示三价值:①确认系统未崩溃 ②预告等待时长 ③视觉填充减轻等待痛苦;**2–10s 操作上真百分比进度条反而过度**(违反 display inertia,屏幕变化快到用户跟不上) | 2–10s 用非精确反馈(轮换文本/脉冲),不用伪进度条 |
| 附加 | 「响应时间高度可变时,延迟期间的反馈尤其重要」 | LLM 场景天然高方差 → 指示器是刚需而非装饰 |

### 3.2 三种形态的实测参数(一手源码)

**A. Shimmer 骨架/文字扫光**(vercel/chatbot `shimmer.tsx` + AI Elements):
- 实现:CSS 渐变 + Framer Motion,`text-transparent + background-clip` 渲染;参数 `duration`(默认 **2s**,线性循环)与 `spread`(默认 2,高光带宽度系数);**`dynamicSpread = children.length × spread`** 随文本长度自适应;模块级缓存 motion 组件避免渲染期创建;`memo` 包裹。
- 官方档位示例(AI Elements Shimmer):Fast **1s** / Default **2s** / Slow **4s** / Very Slow **6s**。
来源:https://github.com/vercel/chatbot/blob/main/components/ai-elements/shimmer.tsx ;https://elements.ai-sdk.dev/components/shimmer

**B. 三点脉冲**:AI SDK 官方在 `status === 'submitted'`(已发出、等流开始)阶段配 Spinner/加载点 —— 对应 NN/g 的 0.2–1s 区间;AI Elements `Loader` 组件提供 loading 态。
来源:https://ai-sdk.dev/docs/ai-sdk-ui/chatbot (Status 节示例:`status === 'submitted' && <Spinner />`)
- ChatGPT/Gemini/Claude 三家产品的具体点阵形态:**官方均未发布 UI 规范文档,未证实**;可核验的相邻官方事实:OpenAI GPT-5 公告确认「快速模型 + 推理模型 + 实时路由」双轨与模型选择器中的「GPT-5 Thinking」选项(https://openai.com/index/introducing-gpt-5/ );Anthropic 官方确认思考过程可以摘要块形式展示(`thinking: {type:"adaptive", display:"summarized"}`,https://docs.claude.com/en/docs/build-with-claude/refusals-and-fallback )。开源界的一致复刻形态为「思考中文字 shimmer → 三点/渐变脉冲」,本站可按此实现但注明非官方规范。

**C. 进度文本轮换 / 步骤化**(>3s 场景,NN/g「绝对工作量进度」:报出正在处理的对象名,如逐个打印数据库名):
- vercel/chatbot `reasoning.tsx`(一手源码,参数最全):
  - 流中触发文案 `Thinking...`(配 Shimmer);结束后 **`AUTO_CLOSE_DELAY = 1000ms`** 自动收起(仅一次);
  - 时长统计 `duration = Math.ceil((Date.now() - startTime) / 1000)`,收起后显示 **「Thought for {duration} seconds」**(未拿到时长时退化为「Thought for a few seconds」);
  - 流开始自动展开(`defaultOpen ?? isStreaming`,显式 `defaultOpen:false` 可禁用自动展开);
  - 内容区流式期间自动滚底。
- AI Elements `ChainOfThought`:步骤状态机 `complete | active | pending`,支持搜索结果徽章与图片步骤(可视化推理过程)。
- AI Elements `Task`:任务列表卡,状态 `pending / in_progress / completed`,内置「已完成/总数」进度计数与**可配时序的渐进 reveal**。
来源:reasoning.tsx(同上);https://elements.ai-sdk.dev/components/chain-of-thought ;https://elements.ai-sdk.dev/components/task

### 3.3 形态选型结论表(本站)

| 场景时长 | 形态 | 依据 |
|---|---|---|
| <1s | 无指示或三点一闪 | NN/g 0.1–1s 无需特殊反馈 |
| 1–3s | shimmer 文字(「Thinking…」)+ 可选时长 | NN/g >1s 需反馈;shimmer 官方默认 2s 恰好落在区间 |
| 3–10s | shimmer + 步骤卡(ChainOfThought/Task 轮换文本) | NN/g 2–10s 用非精确反馈 |
| >10s | 进度计数器 + 可见 Stop 按钮 + 自动折叠过程 | NN/g >10s 需 percent-done + 可中断(useChat stop 官方配套) |

### 3.4 本站部件条目参数化建议(③)

`shimmerDurationMs`(1000/2000/4000/6000 四档)、`shimmerSpread`(1–4)、`pendingIndicator`(dots|shimmer|spinner)、`stepAutoCollapseMs`(官方 1000)、`thinkingLabel`/`thoughtLabel`(模板 `{duration}s`)、`autoOpenOnStream`(bool)、`stepStatusSet`(complete|active|pending)、`progressCounter`(on/off)、`revealIntervalMs`(Task 渐进 reveal)、`stopVisible`(>10s 必显)。

---

## ④ 建议操作 chips(建议追问/后续操作)

### 4.1 官方实现

- **Chat SDK / AI Elements `Suggestion`**(一手源码):容器 `Suggestions` = 横向 `ScrollArea`(可拖动滚动条);单体 `Suggestion` = `variant="outline" size="sm"` 按钮,`onClick` 回调**直接吐出 suggestion 字符串**,业务侧接 `sendMessage({ text: suggestion })`;点击即发送是该组件的官方用法(无「填充输入框」中间态,但可自行改写)。
  来源:https://github.com/vercel/chatbot/blob/main/components/ai-elements/suggestion.tsx ;https://elements.ai-sdk.dev/components/suggestion
- **assistant-ui SuggestionAdapter(官方)**:`createSuggestionAdapter` 提供 `key?`(变化的 key 触发为已结束的 run 重新生成建议)与 `generate: (options) => Promise | AsyncGenerator` —— **建议本身支持流式异步生成**;定位为「starter prompts, contextual actions, and guided composer options」。
  来源:https://www.assistant-ui.com/docs/api-reference/adapters/suggestions.md
- CopilotKit 侧无独立 chips 组件规范(其交互组件走 tool 渲染),**未证实**其官方 chips 数量/防抖约定。

### 4.2 数量上限 / 防抖更新 / 点击后态(规范检索结果)

- **数量上限:官方均未规定 —— 未证实**。官方示例为 3–8 条(AI Elements demo 8 条、基础用法 3 条);实践建议 3–4 条。
- **防抖更新:官方未规定 —— 未证实**。可引用的相邻官方机制:① adapter `key` 机制建议仅在「run 结束后」重新生成(天然防抖到轮次边界);② 流式期间建议列表不应逐 token 刷新,应等 `status === 'ready'`(AI SDK 状态机,https://ai-sdk.dev/docs/ai-sdk-ui/chatbot )。
- **点击后态:官方默认 = 立即发送**(onClick → sendMessage);建议补充的实践后态(实现建议):点击后整组 chips 移除或禁用 + 所选 chip 高亮为已发送态,防止重复点击。

### 4.3 本站部件条目参数化建议(④)

`maxChips`(默认 3,上限 4)、`chipMaxLength`(建议 24–30 字符截断)、`updatePolicy`(轮次结束才更新 = `ready-gated`)、`onClickBehavior`(`send-immediate`(官方默认) | `fill-composer`)、`postClickState`(hide | disable | mark-sent)、`scrollDirection`(horizontal ScrollArea)、`regenerateKey`(adapter key:轮次/话题边界)。

---

## ⑤ 流式表格

### 5.1 可核验事实

- GFM 表格(含 task list、删除线、自动链接)由 Streamdown/remark-gfm 原生支持;表格作为 markdown 块参与**块级记忆化** —— 流式时已完成的表格行块不重渲染(官方 memoization 文档只谈块粒度,**行级渐进渲染未在官方文档中单独规范 → 未证实**,属块级机制的自然结果)。
  来源:https://streamdown.ai/docs/memoization ;https://raw.githubusercontent.com/vercel/streamdown/main/packages/streamdown/README.md (GFM Tables)
- 未闭合表格的 remend 补全:**termination 文档未列出表格条目(未证实其专门处理)**;可核验的相邻机制是 setextHeadings(handler priority 15)与块级解析。
  来源:https://streamdown.ai/docs/termination
- assistant-ui 的可迁移模式:Mermaid「流中显示 skeleton、完成后才解析」(官方 skill)—— 同思路适用于表格:流中渲染骨架表,完成后切换真实数据。
  来源:https://www.assistant-ui.com/.well-known/agent-skills/markdown/SKILL.md

### 5.2 列宽稳定策略与加载态(实现建议,无官方规范 → 未证实条目)

以下为本站实现建议(业界通行做法,未检索到官方文档背书,如实标注):
- **等宽骨架**:`table-layout: fixed` + 每列 `min-width` / 百分比列宽,行数增长时列宽不跳;
- **行级渐进**:按行流式 append(表格是块,行是子结构),每行淡入;表头先渲染锁宽;
- **加载态**:未完成列显示 shimmer 骨架单元格;行数超出容器高度时表内独立滚动(`max-height + overflow-auto`),避免撑破会话锁底;
- **收尾态**:流结束后可切换 `table-layout: auto` 精修列宽(需防跳动,可用 transition)。

### 5.3 本站部件条目参数化建议(⑤)

`tableLayout`(fixed-skeleton | auto)、`colMinWidths`(数组)、`skeletonRows`(流中骨架行数,默认 3)、`rowRevealMs`(行淡入间隔)、`maxBodyHeight`(表内滚动阈值)、`autoLayoutOnComplete`(bool)、`emptyCellPlaceholder`(shimmer | —)。

---

## ⑥ 回答安全态(拒答 / 纠错 / 引用来源)

### 6.1 拒答(官方双家规范)

- **Anthropic(官方,一手)**:分类器拒答返回**正常 200 响应**而非错误:`stop_reason: "refusal"` + `stop_details: { category, explanation, recommended_model }`;类别五种:`cyber / bio / frontier_llm / reasoning_extraction / general_harms`;**官方明确「explanation 文案不稳定,应展示而非解析」("display it rather than parse it")**;**流中拒答(mid-stream)到达时,已有部分输出视为不完整、应丢弃**;拒答可配置服务端/客户端 fallback 模型重试。
  来源:https://docs.claude.com/en/docs/build-with-claude/refusals-and-fallback
- **OpenAI(官方 API 参考)**:assistant message 含 `refusal: string|null` 字段,描述「The refusal message generated by the model」—— 拒答作为消息字段而非异常传输,前端按普通消息位渲染。
  来源:https://developers.openai.com/api/reference/resources/chat (经 301 重定向自 platform.openai.com/docs/api-reference/chat/object)
- **错误态文案(官方最佳实践)**:AI SDK 官方建议向用户展示**通用错误文案**如「Something went wrong」以避免泄漏服务端信息,并配 Retry 按钮(`regenerate()`)。
  来源:https://ai-sdk.dev/docs/ai-sdk-ui/chatbot (Error State 节)
- 纠错呈现:官方无「纠错卡片」规范(未证实);可落地为 refusals 卡片 + fallback 重试按钮的组合(Anthropic fallback 机制即为纠错路径)。

### 6.2 引用来源(官方双家规范 + 组件实现)

- **Anthropic Citations API(官方)**:回答的 text block 可携带 citations 数组,`cited_text` 提供精确支撑段落(**不计入输出 token**);自动句级分块,支持 char_location(纯文本)/ page_location(PDF)/ content_block_location(自定义块);官方对比结论:比提示词引用「显著更可能引用最相关段落」且「保证指向提供的文档」;**citations 与 structured outputs 不兼容**(引用需与文本交错,JSON 模式会 400)。
  来源:https://docs.claude.com/en/docs/build-with-claude/citations
- **OpenAI url_citation annotations(官方)**:消息 `annotations[].type === "url_citation"`,含 `url / title / start_index / end_index`(引用在消息文本中的字符区间)—— 天然支持「角标 + 区间高亮」渲染。
  来源:https://developers.openai.com/api/reference/resources/chat
- **AI SDK Sources 数据流(官方)**:后端 `toUIMessageStreamResponse({ sendSources: true })` 下发 source-url 部件;前端 `message.parts` 过滤 `part.type === 'source-url'` 渲染。
  来源:https://elements.ai-sdk.dev/components/sources
- **来源卡组件(AI Elements `Sources`)**:折叠触发器「Used 3 sources」(count 为 source-url 部件数),展开列出 `Source` 链接;另有自定义渲染示例「Using 3 citations」。
- **内联引用角标(AI Elements `InlineCitation`)**:学术式悬停引用 pill,hover 展开来源卡(轮播多个来源,prev/next + 「1/5」索引);来源项含 title/url/description + 可选原文引用 `InlineCitationQuote`;徽章显示来源主机名与计数(「example.com +5」)。
- **内联引用的官方警示(重要)**:「目前 Streamdown/Response 无官方内联引用支持 —— ①没有好的 markdown 语法 ②模型不会自发输出引用语法 ③AI SDK 无内建支持」;两条假设路径:GFM 脚注 `[^1]` 转换、系统提示 + 自定义 HTML 语法如 `<citation/>` 注册为自定义组件。**结论:结构化(citations 数组)驱动渲染是官方推荐,markdown 语法内联是未支持路线**。
  来源:https://elements.ai-sdk.dev/components/inline-citation (Usage with AI SDK / Potential Approaches 节)
- **链接安全(免责/防钓鱼态)**:Streamdown 安全层 `rehype-sanitize`(GitHub 消毒 schema)+ `rehype-harden`:`allowedImagePrefixes / allowedLinkPrefixes / allowedProtocols / allowDataImages` 四闸;越界链接重写到 `defaultOrigin` 并渲染为 `[blocked]`;官网首页确认「Link safety modals display the full URL before navigation」(跳转前弹窗展示完整 URL);官方明确给出**针对 prompt injection 的生产配置示例**(AI 生成内容收紧前缀,用户内容放宽)。免责声明位:官方无规定(未证实),常见实践为消息尾注或来源卡下方。
  来源:https://streamdown.ai/docs/security ;https://streamdown.ai/

### 6.3 本站部件条目参数化建议(⑥)

`citationMode`(sources-card(折叠来源卡) | inline-hover(角标+悬停卡) | footnote)、`citationSchema`(number/title/url/description?/quote? + start/end_index)、`sourcesTriggerText`(「Used {n} sources」模板)、`carouselEnabled`(多来源轮播)、`refusalDisplay`(`explanation 展示不解析`(Anthropic 官方原则))、`refusalRetry`(fallback/regenerate 按钮)、`midStreamRefusalPolicy`(discard-partial(官方建议))、`genericErrorText`(默认「Something went wrong」)、`linkSafetyModal`(on/off)、`imageOriginAllowlist` / `linkPrefixAllowlist` / `allowedProtocols` / `allowDataImages`(四安全闸)、`disclaimerPosition`(none | message-footer | sources-below)。

---

## 十条签名巧思(跨六节提炼)

1. **光标即状态机**:块状 `▋` 只属于 `status==='streaming'` 的最后一条消息,流停即灭 —— 把「是否在生成」压缩进一个伪元素,零 DOM 成本(Streamdown ::after 方案)。
2. **未闭合语法「自愈」开关**:粗体/斜体/行内码/公式在流中先补闭合渲染,真闭合符到达时无缝替换;给 `remend` 开关做成部件参数,关闭即「诚实模式」看原始 token。
3. **半截链接的「占位协议」**:未闭合链接补成 `streamdown:incomplete-link` —— 能看不能点;本站可复用为 `ui:incomplete` 协议,占位样式与真链接一字不差只差 hover。
4. **锁底弹簧 + 无防抖判滚**:借 use-stick-to-bottom 思路 —— 用户上滚瞬间解除粘底(不设防抖以免漏事件),底按钮只在 `!isAtBottom` 出现;`scrollToBottom()` 返回 Promise 可感知被打断。
5. **两级节流各管一段**:服务端 smoothStream(10ms/词,CJK 走 Intl.Segmenter)管「吐字节奏」,客户端 throttle 50ms 管「渲染频率」;后台标签页自动跳过延迟。
6. **工具卡的七态徽章**:Pending→Running→Completed / Denied / Error / Awaiting Approval / Responded,状态词表照搬 Chat SDK tool.tsx,流中自动展开、完成 1s 后自动收起(reasoning 的 AUTO_CLOSE_DELAY 策略)。
7. **思考时长回显**:折叠后显示「Thought for N seconds」(Math.ceil 秒数),拿不到时长退化为「a few seconds」—— 用真实时长替代进度条,呼应 NN/g「高方差等待必须给反馈」。
8. **白名单是生成式 UI 的唯一边界**:模型产 JSON 树也只渲染 allowlist 内组件,未知名抛类型错误降级为 JSON 卡片;把「渲染权在宿主」做成部件的硬约束。
9. **拒答文案「只展示不解析」**:explanation 直接渲染、category 做样式分派;流中拒答立即丢弃半截输出换成拒答卡 + fallback 重试按钮(Anthropic 官方语义)。
10. **引用走结构化不走 markdown**:citations 数组/url_citation 区间驱动「角标 + 悬停来源卡(轮播 + 主机名 +N)」,来源卡折叠为「Used 3 sources」;越界链接跳转前弹窗展示完整 URL。

---

## 未证实清单(如实申报)

| 条目 | 状态 | 说明 |
|---|---|---|
| ChatGPT/Gemini/Claude 产品内思考指示器具体形态(点阵/渐变等) | **未证实** | 三家官方均未发布 UI 规范;仅可核验 GPT-5「Thinking」模型选择器与 Anthropic 思考摘要块机制 |
| 三点脉冲 vs shimmer 的官方时长分界数值 | **未证实** | 仅 NN/g 三限(0.1s/1s/10s)为权威依据;1–3s 分档为本站基于 shimmer 默认 2s 的映射 |
| 建议 chips 数量上限与防抖标准值 | **未证实** | 官方组件/适配器均未规定;官方示例 3–8 条 |
| 「rAF 帧合并」作为官方术语 | **未证实** | 官方机制为 smoothStream(服务端)+ useChat throttle(客户端) |
| 流式表格的行级渐进渲染与列宽稳定策略 | **未证实**(部分) | 官方仅保证块级 memo 与 GFM 支持;remend 未文档化表格补全;等宽骨架等为业界实践建议 |
| 纠错卡片的专门规范 | **未证实** | 官方仅有 refusals/fallback 与错误通用文案规范 |
| 免责声明的位置规范 | **未证实** | 官方无规定;实践建议消息尾注或来源卡下方 |
| CopilotKit chips 相关约定 | **未证实** | 其文档以组件即工具为主,未涉及 chips 细节 |

## 来源汇总

**仓库源码(逐文件核读)**
- vercel/chatbot(原 ai-chatbot):https://github.com/vercel/chatbot — components/ai-elements/{message,conversation,reasoning,shimmer,suggestion,tool}.tsx
- use-stick-to-bottom:https://raw.githubusercontent.com/samdenty/use-stick-to-bottom/main/README.md
- remend(npm 元数据):https://registry.npmjs.org/remend

**官方文档**
- Streamdown:https://streamdown.ai/docs · /docs/termination · /docs/carets · /docs/animation · /docs/memoization · /docs/security · https://streamdown.ai/llms.txt
- AI SDK:https://ai-sdk.dev/docs/ai-sdk-ui/chatbot · https://ai-sdk.dev/docs/ai-sdk-ui/generative-user-interfaces · https://ai-sdk.dev/docs/reference/ai-sdk-core/smooth-stream
- AI Elements:https://elements.ai-sdk.dev/components/{suggestion,chain-of-thought,inline-citation,sources,shimmer,task}
- assistant-ui:https://www.assistant-ui.com/docs/api-reference/adapters/suggestions.md · /docs/api-reference/generative-ui/spec.md · /.well-known/agent-skills/markdown/SKILL.md
- CopilotKit:https://docs.copilotkit.ai/coagents/generative-ui
- Anthropic:https://docs.claude.com/en/docs/build-with-claude/citations · https://docs.claude.com/en/docs/build-with-claude/refusals-and-fallback
- OpenAI:https://developers.openai.com/api/reference/resources/chat · https://openai.com/index/introducing-gpt-5/
- Nielsen Norman Group:https://www.nngroup.com/articles/response-times-3-important-limits/
