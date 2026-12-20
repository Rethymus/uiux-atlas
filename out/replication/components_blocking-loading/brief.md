## 目标(Goal)

复刻 blocking-loading 阻断式加载:全屏遮罩默认可见(半透明 0.7 + 旋转 + 加载中文字);点击重新加载进入忙档 2s——滚动锁生效、焦点困在遮罩、旋转运转;完成后遮罩解除、滚动恢复、焦点归还触发钮;overlayOpacity 拖 0.3-1.0 遮罩透明度即时变;showSpinner 换旋转/纯文字;allowCancel 增删取消钮;RM 下旋转改文字直显;读数条逐条留档忙/闲迁移。

## 场景(Scene)

### 时序剧本

阻断加载演示:舞台中央一张「页面内容」卡——上面叠着半透明全屏遮罩(0.7 深底),圆环旋转 + 加载中 + 取消钮。点取消:遮罩解除、焦点归钮。点重新加载:遮罩重显,旋转运转,滚动锁生效(页面不可滚),2 秒后自动解除。拖 overlayOpacity 到 1.0:全不透明完全接管;拖到 0.3:页面残影可辨。拨 showSpinner 到 off:纯文字。拨 allowCancel 到 off:取消钮消失。读数留档。

## 规格(Spec)

### 参数快照

```json
[
  {
    "name": "overlayOpacity",
    "type": "dimension",
    "value": "0.7x",
    "unit": "x",
    "effect": "CSS 变量型参数(--bl-opacity 落舞台根,遮罩背景不透明度直接消费):全屏遮罩的不透明度。0.3 档页面残影可辨(轻阻断),0.7 档标准遮罩,1.0 全不透明(完全接管)——透明度是「阻断强度」的第一视觉旋钮。"
  },
  {
    "name": "showSpinner",
    "type": "enum",
    "value": "on",
    "effect": "JS 型参数(demo 订阅后换遮罩内容):遮罩中心是否显示旋转指示。on 档圆环旋转(Ant Spin fullscreen 惯例),off 档纯文字「加载中」——两者语义等价,视觉重量不同;RM 下旋转改纯文字(信息不消失)。"
  },
  {
    "name": "allowCancel",
    "type": "enum",
    "value": "on",
    "effect": "JS 型参数(demo 订阅后增删取消钮):遮罩内是否有取消按钮。on 档用户可主动放弃等待(等待伦理——数秒以上给取消),off 档纯等待不可中断;取消后遮罩解除、焦点归还触发钮、读数标「用户取消」。"
  },
  {
    "name": "busyDuration",
    "type": "dimension",
    "value": "2s",
    "unit": "s",
    "effect": "JS 型参数(demo 订阅后改忙档时长):阻断持续秒数。1s 轻暂(可接受),5s 长等(伦理线——超过 3s 应给取消);时长决定用户被困多久,「阻断」的本体语义就是这个数字。"
  }
]
```

## 交互契约(Interaction Contract)

```json
{
  "version": 1,
  "trigger": {
    "zh": "全屏接管+滚动锁的阻断等待(反馈矩阵 F1进行中×F2阻断格),与 spinner 非阻断一格之差。",
    "en": "A fullscreen takeover with scroll lock (feedback matrix in-progress × blocking cell), one axis from spinner's non-blocking."
  },
  "states": [
    {
      "zh": "挂载即阻断的手动态:遮罩默认可见(半透明+旋转+文字+取消钮),不设计时器,出路只有取消——「接管→释放」周期默认在场",
      "en": "The manual pose at mount: the overlay is visible by default (translucent + rotation + text + cancel button), no timer is armed, cancel is the only way out — the 'takeover → release' cycle present by default"
    },
    {
      "zh": "滚动锁真实生效:遮罩可见时 body overflow hidden,页面不可滚;解除后恢复——开/关在读数条留档",
      "en": "Scroll lock genuinely works: body overflow hidden while visible, the page cannot scroll; on release it restores — on/off logged"
    },
    {
      "zh": "重载触发忙档:遮罩重显、焦点移入遮罩、计时器按 busyDuration 秒武装,到点自然完成",
      "en": "Reload triggers the busy tier: the overlay re-shows, focus moves into it, a timer is armed for busyDuration seconds and completes on its own"
    },
    {
      "zh": "忙档中途改 busyDuration 不重置计时器:按武装时的时长完成(进度保持)",
      "en": "Changing busyDuration mid-busy does not reset the timer: it completes on the duration armed at start (progress preserved)"
    },
    {
      "zh": "手动态下关掉取消钮 → 自动武装忙档计时器:任何阻断态至少一条出路,不困死(读数条留档)",
      "en": "Turning the cancel button off in the manual pose arms the busy timer: every blocked state keeps at least one way out, never a dead end (logged)"
    },
    {
      "zh": "四参数可辨:overlayOpacity 透明度、showSpinner 词形、allowCancel 取消、busyDuration 时长——阻断行为的活输入",
      "en": "Four params distinguishable: opacity, word form, cancel, duration — live inputs to blocking behaviour"
    }
  ],
  "interruption": {
    "zh": "取消钮中断忙档(计时器清除、遮罩解除、滚动恢复);阻断期间重载无效(重载钮为原生 disabled);参数切换保留当前忙/闲状态;RM 下旋转改文字直显;不做 stage-no-change。",
    "en": "The cancel button interrupts the busy tier (timer cleared, overlay released, scroll restored); reload is inert while blocked (native disabled); param changes preserve the current busy/idle state; under RM rotation swaps to text — never stage-no-change."
  },
  "keyboard": {
    "zh": "取消钮 Tab 可达、Enter 触发;自重载接管焦点起 Tab 与 Shift+Tab 困在遮罩内,到遮罩撤除止;挂载手动态不接管页面焦点,Tab 进取消钮后仍可 Tab 出去;Esc 不做出口(阻断格纪律——取消钮才是显式出口);全部控件 ≥44px。",
    "en": "The cancel button is Tab-reachable and Enter-triggered; from the reload takeover until the overlay is dismissed, Tab and Shift+Tab stay inside the overlay; the manual pose at mount does not take over page focus, so Tab into the cancel button and out again still works; Esc is not an exit (the blocking-cell discipline — the cancel button is the explicit exit); every control ≥44px."
  },
  "pointerTouch": {
    "zh": "触屏与指针同路径:点取消解除遮罩,点重新加载重显;滚动锁对触屏滚动同样生效(body overflow hidden);RM 下无循环动画,不做 stage-no-change;≥44px。",
    "en": "Touch and pointer share one path: tap cancel to release, tap reload to re-show; the scroll lock affects touch scrolling too (body overflow hidden); under RM no looping animation — never stage-no-change; ≥44px."
  },
  "focus": {
    "zh": "重载触发即把焦点移入遮罩(有取消钮落取消钮,否则落遮罩本身);接管期间 focusin 委托把出逃焦点拉回;遮罩撤除时,焦点在遮罩内则归还触发钮(重载钮),不在则不动;焦点环独立;读数区可经 Tab 到达。",
    "en": "Reload moves focus into the overlay at once (the cancel button when present, otherwise the overlay itself); during the takeover focusin delegation pulls escaping focus back; when the overlay is dismissed, focus returns to the trigger (the reload button) if it was inside the overlay, and is left alone otherwise; independent focus rings; the readout is Tab-reachable."
  },
  "feedback": {
    "zh": "每次状态迁移即时可见:遮罩出现/消失、旋转启/停、滚动锁开/关,读数条逐条留档;参数变化即时改遮罩外观;手动态失去取消出路时读数条留档「自动武装忙档计时器」;RM 下文字直显替代旋转;不做 stage-no-change;≥44px。",
    "en": "Every state transition is visible on the spot: overlay appears/disappears, rotation starts/stops, scroll lock engages/releases, logged line by line; param changes reshape the overlay live; when the manual pose loses its cancel exit the log records the auto-armed busy timer; under RM text replaces rotation — never stage-no-change; ≥44px."
  },
  "motionProfile": "standard",
  "reducedCalm": {
    "zh": "不适用：未声明非必要动效；Calm mode 不改变视觉结果。",
    "en": "Not applicable: no nonessential motion is declared; Calm mode leaves the visual result unchanged."
  },
  "fallback": {
    "zh": "遮罩由 JS 状态机控制:JS 失效时遮罩不可出现也不可取消——场景退化为无反馈操作,读数降级「未采样」;等待伦理:≤1s 不出遮罩、超 3s 给取消、能量化归 progress——阻断式加载是最后手段。",
    "en": "The overlay is controlled by a JS state machine: with JS dead it cannot appear or be cancelled — degrading to a click with no feedback, readouts honestly to 'not sampled'. The waiting ethic: no overlay under 1s, cancel beyond 3s, known quantities to progress — blocking-loading is the last resort."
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
      "name": "blocked",
      "enterCondition": "挂载即进入(手动态:不设计时器,静置可见,出路只有取消)/ idle 下点重载(遮罩重显、接管焦点、武装忙档计时器)",
      "exitCondition": "cancel(取消钮)/ complete(计时器到点)/ unmount",
      "interruptible": true,
      "completion": "timer:busyDuration s(重载触发,或手动态失去取消出路后自动武装);手动态本身 manual,仅 cancel"
    },
    {
      "name": "idle",
      "enterCondition": "cancel / complete",
      "exitCondition": "reload",
      "interruptible": false,
      "completion": "event:reload"
    }
  ],
  "interruptions": {
    "states": [
      "blocked",
      "idle"
    ],
    "events": [
      "cancel",
      "reload",
      "complete",
      "param-change",
      "rm-toggle",
      "focus-escape",
      "unmount"
    ],
    "rows": [
      {
        "from": "blocked",
        "on": "cancel",
        "to": "idle",
        "guard": "allowCancel=on",
        "note": "取消钮:计时器清除、遮罩解除、滚动恢复;焦点在遮罩内时归还重载钮"
      },
      {
        "from": "blocked",
        "on": "complete",
        "to": "idle",
        "guard": "计时器已武装且到点",
        "note": "忙档自然结束:按武装时的 busyDuration 计"
      },
      {
        "from": "idle",
        "on": "reload",
        "to": "blocked",
        "note": "重载钮:遮罩重显、接管焦点、武装计时器"
      },
      {
        "from": "blocked",
        "on": "reload",
        "to": "blocked",
        "guard": "rejected:重载钮原生 disabled",
        "note": "阻断期间重入无效"
      },
      {
        "from": "blocked",
        "on": "param-change",
        "to": "blocked",
        "guard": "preserve-progress: true",
        "note": "忙档中途改 busyDuration 不重置计时器;overlayOpacity / showSpinner 即时生效"
      },
      {
        "from": "blocked",
        "on": "param-change",
        "to": "blocked",
        "guard": "allowCancel→off 且无计时器",
        "note": "手动态失去取消出路 → 自动武装计时器(不困死)"
      },
      {
        "from": "idle",
        "on": "param-change",
        "to": "idle",
        "note": "参数变更不触发阻断"
      },
      {
        "from": "idle",
        "on": "rm-toggle",
        "to": "idle",
        "note": "idle 下切 RM 不触发阻断;圆环开关只在下一次遮罩出现时可见"
      },
      {
        "from": "blocked",
        "on": "rm-toggle",
        "to": "blocked",
        "note": "圆环隐藏、文字直显;状态与计时器不变"
      },
      {
        "from": "blocked",
        "on": "focus-escape",
        "to": "blocked",
        "guard": "焦点已被重载接管",
        "note": "focusin 委托把出逃焦点拉回遮罩;静置态不接管"
      },
      {
        "from": "blocked",
        "on": "unmount",
        "to": "idle",
        "note": "卸载:计时器清零、body overflow 复原"
      }
    ],
    "invariants": [
      "计时器单源:任何时刻至多一个忙档计时器,cancel / complete / 卸载都清零",
      "不困死:任何 blocked 态至少一条出路(取消钮在场,或计时器已武装)",
      "阻断期间重入无效:blocked 下重载钮为原生 disabled",
      "静置不接管:挂载手动态不移动页面焦点;焦点困住自重载接管起、到遮罩撤除止",
      "舞台可静置:idle 后无残留计时器,body overflow 复原",
      "RM 覆盖:圆环在 RM 下隐藏,『加载中』文字在场"
    ]
  },
  "timeline": {
    "stimulus": "cancel → reload(忙档 2s)→ complete → reload → cancel 全周期(时钟垫片 360 步 × 10ms)",
    "durationMs": 3600,
    "states": [
      {
        "name": "blocked",
        "tStart": 0,
        "tEnd": 300,
        "note": "手动态:遮罩在场,无计时器"
      },
      {
        "name": "idle",
        "tStart": 300,
        "tEnd": 600,
        "note": "300ms 取消 → 遮罩撤除"
      },
      {
        "name": "blocked",
        "tStart": 600,
        "tEnd": 2600,
        "note": "600ms 重载 → 忙档 busyDuration=2s"
      },
      {
        "name": "idle",
        "tStart": 2600,
        "tEnd": 2900,
        "note": "计时器到点自然完成"
      },
      {
        "name": "blocked",
        "tStart": 2900,
        "tEnd": 3200,
        "note": "2900ms 重载 → 忙档"
      },
      {
        "name": "idle",
        "tStart": 3200,
        "tEnd": 3600,
        "note": "3200ms 取消(打断忙档)→ 静置到结束"
      }
    ]
  },
  "measuredCurves": [
    {
      "model": "timer-step",
      "params": {
        "busyDurationS": 2
      },
      "provenance": "out/design-study/v20/measurements/components_blocking-loading/capture-session.json",
      "rmse": 0,
      "divergenceNote": "忙档是定长计时,无曲线拟合;时钟垫片台架逐 10ms 采样,遮罩在场区间实测 blocked[0..290] idle[300..590] blocked[600..2590] idle[2600..2890] blocked[2900..3190] idle[3200..3600],与 timeline 逐段吻合"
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
  "durationSteps": 360,
  "seed": 11,
  "checkpoints": [
    0,
    30,
    60,
    260,
    290,
    320,
    359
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
    ".bl-stage 已渲染(data-behavior-state 在场)",
    "window.__READY === true"
  ],
  "forbiddenInputs": [
    "Date.now",
    "Math.random",
    "timers armed in render path",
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

- 默认态可见可验:全屏遮罩默认可见(半透明 + 旋转 + 文字 + 取消钮);点击取消解除遮罩、滚动恢复、焦点归还——阻断性的「接管→释放」周期默认在场
- 滚动锁真实生效:遮罩可见时页面不可滚动(body overflow hidden);遮罩解除后滚动恢复——滚动锁的开/关在读数条逐条留档
- 焦点困真实生效:遮罩可见时 Tab 尝试逸出被拉回遮罩内;遮罩解除后焦点归还触发钮——焦点困/释放可复现
- 四参数可辨:overlayOpacity 0.3-1.0 即时变透明度;showSpinner 旋转/纯文字;allowCancel 取消钮增删;busyDuration 改忙档时长——参数是阻断行为的活输入
- RM 与等待伦理:RM 下旋转改文字直显(信息不消失);不做 stage-no-change;全部控件 ≥44px。等待伦理(≤1s 不出遮罩、超过 3s 给取消)是对真实产品的使用指引——本演示是可调参数台,不强制:busyDuration=1s 时遮罩照常出现并锁滚动 1s,allowCancel=off 时无论时长都没有取消钮;复刻以行为契约的矩阵为准

行为验收(Behavioral Checks):
- [键盘] 重载触发的接管期间焦点困在遮罩内(focusin 事件委托:焦点试图逸出时拉回遮罩);挂载即阻断的静置态不接管页面焦点,Tab 进取消钮后仍可 Tab 出去;遮罩撤除时,焦点在遮罩内则归还触发钮;滚动锁 body overflow hidden(遮罩在场时页面不可滚动);role=status 播报进入/完成;图形 aria-hidden;取消钮(如有)≥44px 且 Tab 可达;RM 下旋转改文字直显——状态信息在场,不做 stage-no-change。
- [降级] 阻断遮罩由 JS 状态机控制:JS 失效时遮罩不出现也不可取消——场景退化为无反馈操作,读数降级「未采样」,如实标注。
- [降级] 等待伦理:≤1s 不出阻断遮罩、超过 3s 必须给取消、能确定量归 progress——blocking-loading 是「页面级冻结」的最后手段而非默认选项。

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
    "target": "components/blocking-loading",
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

栈与依赖:demo 为纯 DOM 遮罩(position fixed + z-index)+ body overflow hidden 滚动锁 + focusin 焦点困 + role=status 播报,均为 Web 标准多年基础能力,无版本门槛;阻断加载无原生 HTML 对应物,焦点困需自实现。实现参数参照 TDesign Loading 的 fullscreen/preventScrollThrough/showOverlay 面与 Ant Spin 的 fullscreen 面(https://tdesign.tencent.com/components/loading、https://ant.design/components/spin-cn,本轮 curl 200,默认值未逐项复核、如实不标)。等待伦理:≤1s 不出遮罩、超 3s 给取消、能量化归 progress。 忙档才转、RM 改文字直显、不做 stage-no-change;≥44px。 控件与参数:重载钮「重新加载」(.bl-content .bl-btn)、取消钮「取消等待」(.bl-overlay button,仅 allowCancel=on 时在场)、加载文字「加载中」;overlayOpacity 0.3–1.0(步 0.05)、busyDuration 1–5s(步 1)、showSpinner / allowCancel 取 on | off。

### 行为验收接口(Behavior harness interface)

自动化验收台(本仓库 `check:behavior` / `check:replication`)按下列接口驱动复刻件,与实现栈无关:根元素携带 `data-behavior-state="<当前状态>"`,取值即行为契约的 `states`,状态一变属性同步变;`window.__atlasParam(name, value)` 注入一次参数变更(`name` = 参数名,`value` = schema 原生值:数值型为 number、枚举型为字符串),须与用户改控件走同一条代码路径;`window.__atlasParams()` 返回当前全部参数的原生值对象;控件选择器见「确定性录制契约」的 `selectors`。交付真实产品时这几个钩子可删。


### 确定性录制契约

```json
{
  "query": "?rec&seed=11&fps=60",
  "readyHook": "window.__READY",
  "renderHook": "window.__render(step): Promise<void>",
  "loopHook": "window.__LOOP = {step, durationSteps, seed}",
  "traceHook": "window.__TRACE",
  "clock": "integer-step",
  "fps": 60,
  "durationSteps": 360,
  "seed": 11,
  "capture": "dom-screenshot-per-step",
  "selectors": {
    "root": "[data-behavior-state]",
    "overlay": ".bl-overlay",
    "ring": ".bl-ring",
    "cancel": ".bl-overlay button",
    "reload": ".bl-content .bl-btn"
  },
  "waitFor": [
    "document.fonts.ready",
    ".bl-stage 已渲染(data-behavior-state 在场)",
    "window.__READY === true"
  ],
  "outputs": {
    "screenshots": [
      0,
      30,
      60,
      260,
      290,
      320,
      359
    ],
    "trace": "evidence/blocking-loading-trace.json"
  },
  "determinismRules": [
    "No Math.random in render path",
    "No Date.now in render path",
    "No timer armed in render path (state is a pure function of step)",
    "Ring rotation is set per step via --bl-angle in rec mode (no document timeline)",
    "No network after ready",
    "Same seed and step produce exact=0 pixel diff"
  ]
}
```

- Done when:把「场景」段的剧本逐条演一遍(含键盘与 reduced-motion 路径),画面与读数和「验收要点」一致,即为复刻完成。
