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

## 行为契约(Behavior Contract)

状态机与打断矩阵,机器可验:复刻件的每一次状态转移都须命中 `interruptions.rows` 的某一行(`from --on--> to`;`guard` 是该行的生效条件,`reduced-motion` 由门禁求值,其余为说明);`states[].completion` 给出计时器语义;`timeline` 是给定刺激下台架实测的状态区间,`measuredCurves` 是实测曲线与出处。

```json
{
  "states": [
    {
      "name": "streaming",
      "enterCondition": "挂载即进入 / paused 继续(continue)/ done 或 paused 重播(replay,计数归零)",
      "exitCondition": "complete(count≥units)/ pause / restart",
      "interruptible": true,
      "completion": "timer:smoothDelayMs×units"
    },
    {
      "name": "paused",
      "enterCondition": "streaming 中点停止(Stop)",
      "exitCondition": "继续(continue→streaming)/ 重播(replay→streaming 计数归零)",
      "interruptible": false
    },
    {
      "name": "done",
      "enterCondition": "complete(count≥units.length)",
      "exitCondition": "重播(replay→streaming 计数归零)",
      "interruptible": false,
      "completion": "event:replay"
    }
  ],
  "interruptions": {
    "states": [
      "streaming",
      "paused",
      "done"
    ],
    "events": [
      "pause",
      "continue",
      "replay",
      "complete",
      "param-change",
      "rm-toggle"
    ],
    "rows": [
      {
        "from": "streaming",
        "on": "pause",
        "to": "paused",
        "note": "停止钮:定时器清除,已落字保留"
      },
      {
        "from": "paused",
        "on": "continue",
        "to": "streaming",
        "guard": "count<units",
        "note": "继续钮:done 态禁用(原生 disabled)"
      },
      {
        "from": "paused",
        "on": "replay",
        "to": "streaming",
        "note": "重播钮:计数归零重新流式"
      },
      {
        "from": "streaming",
        "on": "complete",
        "to": "done",
        "guard": "count>=units",
        "note": "自然完成:光标移除,已完成段落保持稳定"
      },
      {
        "from": "done",
        "on": "replay",
        "to": "streaming",
        "note": "重播是 done 的唯一出路"
      },
      {
        "from": "streaming",
        "on": "param-change",
        "to": "streaming",
        "guard": "preserve-progress: true",
        "note": "smoothDelayMs 中途变更节拍即时生效,计数进度保持"
      },
      {
        "from": "streaming",
        "on": "replay",
        "to": "streaming",
        "note": "流式中重播:计数归零、重新粘底,状态仍是 streaming(节拍定时器不重建)"
      },
      {
        "from": "streaming",
        "on": "rm-toggle",
        "to": "streaming",
        "note": "状态与计数不变;入场动画与光标闪烁在 RM 下停用,信息不消失"
      },
      {
        "from": "paused",
        "on": "param-change",
        "to": "paused",
        "note": "参数即时生效,已落字保留;继续时按新节拍接着流"
      },
      {
        "from": "paused",
        "on": "rm-toggle",
        "to": "paused",
        "note": "状态与计数不变"
      },
      {
        "from": "done",
        "on": "continue",
        "to": "done",
        "note": "继续钮在 done 态为原生 disabled,点了不动"
      },
      {
        "from": "done",
        "on": "param-change",
        "to": "done",
        "note": "终态不丢:参数只影响下一次重播"
      },
      {
        "from": "done",
        "on": "rm-toggle",
        "to": "done",
        "note": "终态不丢"
      }
    ],
    "invariants": [
      "终态不丢:done 后除 replay 外一切事件不改变状态",
      "舞台可静置:done 后定时器清零,无残留节奏",
      "进度保持:param-change 中途变更不重置计数(preserve-progress)",
      "RM 覆盖:caretType 动画在 RM 下换文字直显,信息不消失",
      "停即停:paused / done 下时间流逝不改变计数(节拍定时器已清除);streaming 下计数只增不减(重播归零除外)"
    ]
  },
  "timeline": {
    "stimulus": "replay-click(重播钮→完整重流一遍)",
    "durationMs": 4200,
    "states": [
      {
        "name": "streaming",
        "tStart": 0,
        "tEnd": 1510,
        "note": "smoothDelayMs=10ms/token × 151 tokens = 1510ms 逐字落字(2026-12-21 台架实测更正:原记 340 tokens / 3.5s 与实测不符)"
      },
      {
        "name": "done",
        "tStart": 1510,
        "tEnd": 4200,
        "note": "完成终态:光标移除,板块稳定"
      }
    ]
  },
  "measuredCurves": [
    {
      "model": "linear-cadence",
      "params": {
        "msPerToken": 10
      },
      "provenance": "out/design-study/v20/measurements/components_ai-streaming-response/capture-session.json",
      "rmse": 0,
      "divergenceNote": "落字节奏为线性逐 token,无曲线拟合;台架帧序列验证每步推进与 smoothDelayMs 一致"
    }
  ]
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

栈:纯 DOM/CSS/JS——role=log 正文流按 10ms tick 逐段追加,光标为最后子元素 ::after + CSS 变量字符,锁底为滚动事件监听;Intl.Segmenter 不可用时回退正则分词;禁 JS 时容器退化为普通滚动区;prefers-reduced-motion 取消入场动画与闪烁。 控件与可观测接口:根 `.srd-wrap[data-behavior-state]`(取值 streaming / paused / done);工具条 `.srd-tools` 依次为「重播 Replay」与「停止 Stop」(流式中)/「继续 Resume」(其余状态;done 态为原生 disabled);滚动容器 `.srd-scroll` 内的 `.srd-body[role=log]` 带 `data-live`(流式为 true,其余 false)、`data-caret`(block / circle / none)与 `data-anim`(fadeIn / blurIn / slideUp;off 时无此属性);每个行内片段一个 `.srd-t` 元素(默认文本共 151 个分段 token 逐个吐出);状态行 `.srd-status`(aria-live=polite):流式「生成中 Generating… N/M tokens」、停止「已停止 Stopped…」、完成「已完成 Done · M tokens」;离开底部时出现跳转钮 `.srd-jump`「↓ 回到底部 Jump to bottom」,粘底时不存在;入场动画的 CSS animation-name 依次为 srd-fade / srd-blur / srd-slide(时长 animDurationMs),off 或 RM 下为 none;光标为 `.srd-body` 末子元素的 ::after,0.9s 闪烁,RM 下不闪。参数取值:caretType block | circle | none;animStyle fadeIn | blurIn | slideUp | off;unclosedRepair / lockBottom on | off;animDurationMs 100–300ms(步 10);smoothDelayMs 0–50ms(步 1;0 按 1ms 计)。

### 行为验收接口(Behavior harness interface)

自动化验收台(本仓库 `check:behavior` / `check:replication`)按下列接口驱动复刻件,与实现栈无关:根元素携带 `data-behavior-state="<当前状态>"`,取值即行为契约的 `states`,状态一变属性同步变;`window.__atlasParam(name, value)` 注入一次参数变更(`name` = 参数名,`value` = schema 原生值:数值型为 number、枚举型为字符串),须与用户改控件走同一条代码路径;`window.__atlasParams()` 返回当前全部参数的原生值对象;控件选择器见「确定性录制契约」的 `selectors`。交付真实产品时这几个钩子可删。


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
    "status": ".srd-status"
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
