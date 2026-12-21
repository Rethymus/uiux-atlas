## 目标(Goal)

实现一个 AI 流式响应容器:逐 token 吐出 markdown,未闭合语法先按闭合态渲染,末元素挂光标伪元素,容器锁底滚动且用户上滚立即打断,流结束移除光标。

## 场景(Scene)

### 时序剧本

AI 会话微交互复刻:一块 role=log 的流式正文区,生长中的末段挂着块状光标 ▋(0.9s 闪烁)。点击「重播 Replay」:token 以 10ms 节奏逐段吐出,未闭合的 **粗体 先按闭合态渲染;新内容把视口粘在底部——向上滚动滚轮,当帧解除锁底、回底按钮浮现,点击重新粘住;流结束光标摘除,已完成段落不再重渲。reduced-motion 时入场动画与闪烁取消。Done。

## 规格(Spec)

### 参数快照

```json
[
  {
    "name": "caretType",
    "type": "enum",
    "value": "block",
    "effect": "对应 Streamdown caret=\"block\" | \"circle\" 两种官方形态:块状 ▋ 与圆点 ●,实现为 CSS 变量 + 最后一个子元素 ::after,零额外 DOM;仅流式期间显示、流结束自动移除;官方建议只对最后一条 assistant 消息显示(组件不感知角色,需业务条件渲染)。none 为 demo 的关闭档。"
  },
  {
    "name": "animStyle",
    "type": "enum",
    "value": "fadeIn",
    "effect": "对应 Streamdown animated 的三种内置动画 fadeIn / blurIn / slideUp(rehype 切分文本节点为带 data-sd-animate 的 span);animation-fill-mode: both 保证批量到达时先隐后显不闪烁;官方建议快模型切 blurIn;跳过 pre/svg/math。off 为 demo 关闭档。"
  },
  {
    "name": "animDurationMs",
    "type": "dimension",
    "value": "150ms",
    "unit": "ms",
    "effect": "逐段入场动画时长。官方默认 150ms、easing ease、fill-mode both;快模型建议上调至 200–300ms 配 ease-out。"
  },
  {
    "name": "smoothDelayMs",
    "type": "number",
    "value": "10",
    "effect": "吐字节奏(AI SDK smoothStream delayInMs,服务端级节流)。官方默认 10ms,设 null 关闭;文档隐藏(后台标签页)时自动跳过延迟避免定时器节流拖停流;非文本块(tool call、step-finish)立即透传不延迟。"
  },
  {
    "name": "unclosedRepair",
    "type": "enum",
    "value": "on",
    "effect": "对应 Streamdown/remend parseIncompleteMarkdown 开关:on 时未闭合的 **粗体、` 行内码、[链接 在流中先按闭合态渲染,真闭合符到达无缝替换,并有智能防误判(列表项开头标记不强闭、代码块内不处理、词内 */_ 保留);off 即『诚实模式』显示原始 token 语法。调研 15§1.1。"
  },
  {
    "name": "lockBottom",
    "type": "enum",
    "value": "on",
    "effect": "锁底自动滚动(use-stick-to-bottom 范式):内容增长时视口粘住底部;用户上滚立即解除粘底——库明确以『聪明逻辑区分用户滚动与程序滚动、不做可能漏事件的防抖』实现打断;!isAtBottom 时出现回底按钮。"
  }
]
```

## 交互契约(Interaction Contract)

```json
{
  "version": 1,
  "trigger": {
    "zh": "AI 回答的渐进渲染:未闭合 markdown 自愈、末尾光标、锁底滚动与用户上滚打断、两级节流——token 流到哪,版面稳到哪。",
    "en": "Progressive rendering of AI answers: self-healing unclosed markdown, a trailing caret, sticky-bottom scrolling with user-interrupt, and two-level throttling — the layout stays stable wherever the token stream is."
  },
  "states": [
    {
      "zh": "未闭合 **、`、[ 在流中按闭合态渲染(remend 语义),关闭开关时显示原始语法",
      "en": "Unclosed **, ` and [ render as-if-closed mid-stream (remend semantics); the off switch shows raw syntax"
    },
    {
      "zh": "光标 = 最后子元素 ::after + CSS 变量字符,仅流式期间显示,结束后移除",
      "en": "Caret = last-child ::after fed by a CSS variable character, visible only while streaming, removed when done"
    },
    {
      "zh": "锁底可被用户上滚瞬间打断,不依赖防抖;回底按钮仅在 !isAtBottom 出现",
      "en": "Sticky bottom is interruptible the instant the user scrolls up, with no debounce; the scroll-to-bottom button appears only when !isAtBottom"
    },
    {
      "zh": "吐字节奏默认 10ms/smoothStream 语义,后台标签页跳过延迟;客户端渲染按帧/50ms 合并",
      "en": "Token pacing defaults to the 10ms smoothStream semantics, skipping hidden-tab delays; client rendering merges frames / throttles at 50ms"
    }
  ],
  "interruption": {
    "zh": "流式区域用 role=\"log\" 让读屏可跟随追加内容,另设 aria-live=\"polite\" 的状态行播报『生成中/已完成/已停止』;逐字/逐词动画对读屏无意义,别把关键信息只放在动画层;光标是纯装饰(::after,aria-hidden 语义);锁底必须可被用户打断(NN/g:动画按真实时钟计时,滚太快要停得下来);prefers-reduced-motion 下取消入场动画与光标闪烁,保留静态光标或直接移除。",
    "en": "Give the streaming region role=\"log\" so screen readers can follow appended content, plus an aria-live=\"polite\" status line announcing generating/done/stopped; per-token animation carries no semantics — never put key information only in the animation layer; the caret is pure decoration (::after); sticky-bottom must be user-interruptible (NN/g: animate on the real clock, and let users stop a scroll that outruns them); under prefers-reduced-motion drop entrance animation and caret blinking, keeping a static caret or none."
  },
  "keyboard": {
    "zh": "不适用：未声明自定义键盘控件；保留原生语义与焦点可见性。",
    "en": "Not applicable: no custom keyboard control is declared; preserve native semantics and visible focus."
  },
  "pointerTouch": {
    "zh": "不适用：未声明必须依赖指针的手势；所有功能保留非拖拽替代路径。",
    "en": "Not applicable: no required pointer-only gesture is declared; every function keeps a non-drag alternative."
  },
  "focus": {
    "zh": "不适用：未声明自定义焦点编排；保留原生焦点顺序与焦点环。",
    "en": "Not applicable: no custom focus choreography is declared; preserve native focus order and focus ring."
  },
  "feedback": {
    "zh": "流式区域用 role=\"log\" 让读屏可跟随追加内容,另设 aria-live=\"polite\" 的状态行播报『生成中/已完成/已停止』;逐字/逐词动画对读屏无意义,别把关键信息只放在动画层;光标是纯装饰(::after,aria-hidden 语义);锁底必须可被用户打断(NN/g:动画按真实时钟计时,滚太快要停得下来);prefers-reduced-motion 下取消入场动画与光标闪烁,保留静态光标或直接移除。",
    "en": "Give the streaming region role=\"log\" so screen readers can follow appended content, plus an aria-live=\"polite\" status line announcing generating/done/stopped; per-token animation carries no semantics — never put key information only in the animation layer; the caret is pure decoration (::after); sticky-bottom must be user-interruptible (NN/g: animate on the real clock, and let users stop a scroll that outruns them); under prefers-reduced-motion drop entrance animation and caret blinking, keeping a static caret or none."
  },
  "motionProfile": "standard",
  "reducedCalm": {
    "zh": "流式区域用 role=\"log\" 让读屏可跟随追加内容,另设 aria-live=\"polite\" 的状态行播报『生成中/已完成/已停止』;逐字/逐词动画对读屏无意义,别把关键信息只放在动画层;光标是纯装饰(::after,aria-hidden 语义);锁底必须可被用户打断(NN/g:动画按真实时钟计时,滚太快要停得下来);prefers-reduced-motion 下取消入场动画与光标闪烁,保留静态光标或直接移除。",
    "en": "Give the streaming region role=\"log\" so screen readers can follow appended content, plus an aria-live=\"polite\" status line announcing generating/done/stopped; per-token animation carries no semantics — never put key information only in the animation layer; the caret is pure decoration (::after); sticky-bottom must be user-interruptible (NN/g: animate on the real clock, and let users stop a scroll that outruns them); under prefers-reduced-motion drop entrance animation and caret blinking, keeping a static caret or none."
  },
  "fallback": {
    "zh": "Intl.Segmenter 不可用时回退正则分词(CJK 退化为逐字,节奏仍平滑);动画与光标均为渐进增强,关闭后流式照常;锁底 JS 失效时容器仍是普通滚动区,仅缺自动跟随。",
    "en": "Without Intl.Segmenter, fall back to regex tokenization (CJK degrades to per-char, pacing stays smooth); animation and caret are progressive enhancements — streaming works without them; if the sticky-bottom JS fails, the container remains a normal scroll region, just without auto-follow."
  },
  "character": {
    "zh": "不适用：未声明角色层；不得为增加趣味而叠加角色。",
    "en": "Not applicable: no character layer is declared; do not add a character merely for decoration."
  },
  "provenance": {
    "source": "authored",
    "review": "approved"
  }
}
```

## 捕获清单(Capture Manifest)

```json
{
  "version": 1,
  "mode": "deterministic",
  "fps": 60,
  "durationSteps": 420,
  "seed": 7,
  "checkpoints": [
    0,
    30,
    60,
    120,
    210,
    300,
    350,
    419
  ],
  "viewports": [
    "1440×900",
    "360×740"
  ],
  "themes": [
    "light",
    "dark"
  ],
  "settleRules": [
    "document.fonts.ready",
    ".srd-body 已渲染(data-behavior-state 在场)",
    "window.__READY === true"
  ],
  "forbiddenInputs": [
    "Date.now",
    "Math.random",
    "network after ready"
  ],
  "artifacts": [
    "screenshots",
    "trace"
  ],
  "provenance": {
    "source": "authored",
    "review": "approved"
  }
}
```

## 验收(Checks)

### 结果验收

- 未闭合 **、`、[ 在流中按闭合态渲染(remend 语义),关闭开关时显示原始语法
- 光标 = 最后子元素 ::after + CSS 变量字符,仅流式期间显示,结束后移除
- 锁底可被用户上滚瞬间打断,不依赖防抖;回底按钮仅在 !isAtBottom 出现
- 吐字节奏默认 10ms/smoothStream 语义,后台标签页跳过延迟;客户端渲染按帧/50ms 合并
- 已完成段落不重触发入场动画(块级 memo 语义);prefers-reduced-motion 下动画与闪烁取消

行为验收(Behavioral Checks):
- [RM] 流式区域用 role="log" 让读屏可跟随追加内容,另设 aria-live="polite" 的状态行播报『生成中/已完成/已停止』;逐字/逐词动画对读屏无意义,别把关键信息只放在动画层;光标是纯装饰(::after,aria-hidden 语义);锁底必须可被用户打断(NN/g:动画按真实时钟计时,滚太快要停得下来);prefers-reduced-motion 下取消入场动画与光标闪烁,保留静态光标或直接移除。
- [键盘] Intl.Segmenter 不可用时回退正则分词(CJK 退化为逐字,节奏仍平滑);动画与光标均为渐进增强,关闭后流式照常;锁底 JS 失效时容器仍是普通滚动区,仅缺自动跟随。

### 验收证据

```json
[
  {
    "id": "ev-v18-contract",
    "checkIds": [
      "contract-structure",
      "site-mcp-parity",
      "capture-manifest"
    ],
    "method": "hybrid",
    "target": "components/ai-streaming-response",
    "threshold": {
      "contractVersion": 1,
      "captureMode": "static",
      "siteMcpByteParity": true
    },
    "artifact": "evidence/components-contract.json",
    "environment": "build + Chromium",
    "required": true
  }
]
```

## 接口(Interface)

栈:纯 DOM/CSS/JS——role=log 正文流按 10ms tick 逐段追加,光标为最后子元素 ::after + CSS 变量字符,锁底为滚动事件监听;Intl.Segmenter 不可用时回退正则分词;禁 JS 时容器退化为普通滚动区;prefers-reduced-motion 取消入场动画与闪烁。


### 确定性录制契约

```json
{
  "query": "?rec&seed=7&fps=60",
  "readyHook": "window.__READY",
  "renderHook": "window.__render(step): Promise<void>",
  "loopHook": "window.__LOOP = {step, durationSteps, seed}",
  "traceHook": "window.__TRACE",
  "clock": "integer-step",
  "fps": 60,
  "durationSteps": 420,
  "seed": 7,
  "capture": "dom-screenshot-per-step",
  "selectors": {
    "root": "[data-behavior-state]",
    "body": ".srd-body",
    "tools": ".srd-tools",
    "status": ".srd-body"
  },
  "waitFor": [
    "document.fonts.ready",
    ".srd-body 已渲染(data-behavior-state 在场)",
    "window.__READY === true"
  ],
  "outputs": {
    "screenshots": [
      0,
      30,
      60,
      120,
      210,
      300,
      350,
      419
    ],
    "trace": "evidence/ai-streaming-trace.json"
  },
  "determinismRules": [
    "No Math.random in render path",
    "No Date.now in render path",
    "No network after ready",
    "Same seed and step produce exact=0 pixel diff"
  ]
}
```

- Done when:把「场景」段的剧本逐条演一遍(含键盘与 reduced-motion 路径),画面与读数和「验收要点」一致,即为复刻完成。
