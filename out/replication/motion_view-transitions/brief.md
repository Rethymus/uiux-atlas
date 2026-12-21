## 目标(Goal)

用 document.startViewTransition 实现列表→详情的同文档过渡:morph 模式给被点卡片与详情主图赋同名 view-transition-name 做共享元素补间,fade 模式退化为整页交叉淡化;时长/缓动用参数快照覆写伪元素动画。

## 场景(Scene)

### 时序剧本

视图过渡复刻演示:一列卡片与详情主图同处一页。点击任一卡片:过渡前给它赋 view-transition-name,详情 hero 接管同名,::view-transition-group 自动补间位置与宽高——缩略图 300ms 内 morph 成主图(easing 0.4, 0, 0.2, 1),其余内容交叉淡化;切到 fade 模式再点,退化为整页交叉淡化;点击 hero,反向 morph 回卡片。同一时刻仅一个过渡,新过渡把旧过渡推到结尾。prefers-reduced-motion 时直切,功能不损失。

## 规格(Spec)

### 参数快照

```json
[
  {
    "name": "duration",
    "type": "number",
    "value": "300ms",
    "unit": "ms",
    "effect": "过渡时长,经 ::view-transition-group/old/new 的 animation-duration 覆写生效。默认 300ms 取 Chrome 官方 Material shared-axis 示例主段时长(调研 04§3.2);平台内置交叉淡化的默认时长调研未记载,不作官方标注。"
  },
  {
    "name": "easing",
    "type": "cubicBezier",
    "value": "cubic-bezier(0.4, 0, 0.2, 1)",
    "effect": "过渡缓动,经同组伪元素的 animation-timing-function 覆写。默认 (0.4, 0, 0.2, 1) 取官方 Material shared-axis 示例主段曲线(调研 04§3.2)——与 MUI 沿用的 M2 standard easeInOut 同值。"
  },
  {
    "name": "mode",
    "type": "enum",
    "value": "morph",
    "effect": "JS 型参数:morph=被点卡片与详情主图携带同一 view-transition-name(可为不同 DOM 节点——过渡期间动态赋名即可),::view-transition-group 自动过渡位置/宽高(官方共享元素过渡,调研 04§3.2);fade=不命名,退化为整根 root 的交叉淡化(平台默认过渡)。"
  }
]
```

## 交互契约(Interaction Contract)

```json
{
  "version": 1,
  "trigger": {
    "zh": "document.startViewTransition(cb) 对旧/新状态分别截图,再以 CSS 动画驱动快照过渡:整页交叉淡化是平台默认,view-transition-name 命名元素可做共享元素 morph。",
    "en": "document.startViewTransition(cb) snapshots the old and new states, then drives the snapshots with CSS animation: a whole-page cross-fade is the platform default, and naming elements with view-transition-name enables shared-element morphs."
  },
  "states": [
    {
      "zh": "idle:列表视图静置,无过渡动画",
      "en": "idle: the list view at rest, no transition animation"
    },
    {
      "zh": "entering:DOM 已同步换成详情视图,视图过渡进行中(时长 = duration 参数)",
      "en": "entering: the DOM already holds the detail view while the view transition runs (duration = the duration parameter)"
    },
    {
      "zh": "entered:详情视图静置",
      "en": "entered: the detail view at rest"
    },
    {
      "zh": "exiting:DOM 已同步换回列表视图,视图过渡进行中",
      "en": "exiting: the DOM already holds the list view again while the view transition runs"
    }
  ],
  "interruption": {
    "zh": "过渡中进行另一操作(entering 下返回 / exiting 下打开另一张)不排队:新过渡把旧过渡跳到结尾,终态跟随最后一次操作;过渡进行中改 duration 即时生效——已过时间保持、按新时长收尾;mode 与 easing 只影响之后开始的过渡;过渡进行中开启 prefers-reduced-motion 或组件卸载时主动 skipTransition 到终态,不在宿主页留下仍在截获指针的覆盖层。",
    "en": "Another action mid-transition (back while entering / open another card while exiting) never queues: the new transition skips the old one to its end and the end state follows the last action; changing duration mid-transition applies immediately — elapsed time is kept and the transition ends by the new duration; mode and easing only affect transitions started afterwards; When prefers-reduced-motion is turned on mid-transition, or the component unmounts, call skipTransition to jump to the end state — never leave an overlay on the host page that keeps swallowing pointer input."
  },
  "keyboard": {
    "zh": "卡片与返回钮都是原生按钮,Tab 可达、Enter / Space 触发;过渡期间 ::view-transition 覆盖层截获指针,键盘是这段窗口里操作新视图的唯一通道,所以进入时焦点同步落到详情主图容器(tabIndex=-1,再按一次 Tab 即到返回钮)。",
    "en": "Cards and the back button are native buttons — Tab reaches them, Enter / Space activates them; during a transition the ::view-transition overlay swallows pointer input, so the keyboard is the only way to operate the new view in that window — which is why focus moves to the detail hero container on open (tabIndex=-1, one more Tab reaches the back button)."
  },
  "pointerTouch": {
    "zh": "点击卡片打开、点击返回钮回列表;过渡期间指针被 ::view-transition 覆盖层截获(平台行为:点击落空而非误触),过渡要短以缩小这段不可点窗口;没有必须依赖指针的手势。",
    "en": "Click a card to open, click the back button to return; during a transition the ::view-transition overlay swallows pointer input (platform behaviour: the click is dropped, never mis-targeted), so keep transitions short to shrink that unclickable window; no pointer-only gesture is required."
  },
  "focus": {
    "zh": "进入详情:换视图的同一拍把焦点移到详情主图容器(tabIndex=-1、role=group、带可访问名),键盘进入时画可见焦点环、鼠标进入不画;返回列表:同一拍把焦点交还来源卡片;被顶掉的旧过渡不二次移动焦点;其余保持原生 Tab 顺序与焦点环。",
    "en": "On open, in the same tick as the view swap, focus moves to the detail hero container (tabIndex=-1, role=group, with an accessible name); keyboard entry shows a visible focus ring, mouse entry does not; on back, in the same tick, focus returns to the originating card; a superseded transition never moves focus a second time; everything else keeps native Tab order and focus rings."
  },
  "feedback": {
    "zh": "视图切换的反馈就是过渡本身:morph 模式下卡片与主图共享 view-transition-name,::view-transition-group 补间位置与宽高,其余内容交叉淡化;fade 模式全程不赋名,退化为整页交叉淡化;时长与缓动经 ::view-transition-group/old/new 的 animation 属性覆写,取参数快照值;直切(RM、录制模式、无 API)时不画任何过渡;读数条显示当前状态。",
    "en": "The transition itself is the feedback of a view switch: in morph mode the card and the hero share one view-transition-name and ::view-transition-group tweens position and size while the rest cross-fades; fade mode assigns no name at all and degrades to a whole-page cross-fade; duration and easing override the animation properties of ::view-transition-group/old/new from the parameter snapshot; a hard cut (RM, recording mode, no API) draws no transition; the readout row shows the current state."
  },
  "motionProfile": "expressive",
  "reducedCalm": {
    "zh": "prefers-reduced-motion 下所有视图切换直切,不启动任何过渡;RM 是订阅而非只读一次——过渡进行中开启也立即跳到终态;morph 的位置补间同样遵循系统设置;操作结果不依赖过渡呈现。",
    "en": "Under prefers-reduced-motion every view switch hard-cuts and no transition is started; RM is subscribed, not read once — turning it on mid-transition also skips straight to the end state; the morph's position tween honours the system setting too; the outcome never depends on the transition being shown."
  },
  "fallback": {
    "zh": "无 document.startViewTransition、prefers-reduced-motion 或录制模式时直接切换状态(不做任何过渡)——过渡只是包装,内容照常可达;同一时刻只允许一个视图过渡,新过渡开始时旧过渡直接跳到结尾(官方行为,demo 不排队);过渡进行中开启 prefers-reduced-motion 或组件卸载时主动 skipTransition 到终态,不在宿主页留下仍在截获指针的覆盖层。demo 的 DOM 更新是同步 flushSync,回调无需等待。",
    "en": "Without document.startViewTransition, under prefers-reduced-motion, or in recording mode the state switches directly (no transition at all) — the transition is only a wrapper and the content stays reachable; only one view transition exists at a time and a new one skips the old to its end (official behaviour; the demo never queues); When prefers-reduced-motion is turned on mid-transition, or the component unmounts, call skipTransition to jump to the end state — never leave an overlay on the host page that keeps swallowing pointer input. The demo's DOM update is a synchronous flushSync, so the callback needs no waiting."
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
      "name": "idle",
      "enterCondition": "挂载即进入(列表视图)/ exiting 下过渡完成 / RM 下返回(直切)",
      "exitCondition": "open(点卡片)",
      "interruptible": true,
      "completion": "manual"
    },
    {
      "name": "entering",
      "enterCondition": "idle 或 exiting 下打开卡片(非 RM、非录制):DOM 已同步换成详情视图,视图过渡进行中",
      "exitCondition": "complete(过渡完成)/ back(过渡中返回,转 exiting)/ rm-toggle(跳到终态)/ unmount",
      "interruptible": true,
      "completion": "animationend:视图过渡(时长 = duration 参数;过渡中途改时长即时生效)"
    },
    {
      "name": "entered",
      "enterCondition": "entering 下过渡完成 / RM 下打开(直切)",
      "exitCondition": "back(返回列表)",
      "interruptible": true,
      "completion": "manual"
    },
    {
      "name": "exiting",
      "enterCondition": "entered 或 entering 下返回列表(非 RM、非录制):DOM 已同步换回列表视图,视图过渡进行中",
      "exitCondition": "complete(过渡完成)/ open(过渡中打开另一张,转 entering)/ rm-toggle(跳到终态)/ unmount",
      "interruptible": true,
      "completion": "animationend:视图过渡(同上)"
    }
  ],
  "interruptions": {
    "states": [
      "idle",
      "entering",
      "entered",
      "exiting"
    ],
    "events": [
      "open",
      "back",
      "complete",
      "param-change",
      "rm-toggle",
      "unmount"
    ],
    "rows": [
      {
        "from": "idle",
        "on": "open",
        "to": "entering",
        "guard": "reduced-motion: off",
        "note": "点卡片:DOM 同步换成详情,焦点落主图容器,视图过渡开始"
      },
      {
        "from": "idle",
        "on": "open",
        "to": "entered",
        "guard": "reduced-motion: on",
        "note": "RM(或录制模式、无 API)下直切:不过渡,功能不损失"
      },
      {
        "from": "entering",
        "on": "complete",
        "to": "entered",
        "note": "过渡自然完成(时长 = duration 参数)"
      },
      {
        "from": "entering",
        "on": "back",
        "to": "exiting",
        "note": "过渡中返回:新过渡把旧过渡跳到结尾,不排队(过渡期间指针被覆盖层截获,键盘可达)"
      },
      {
        "from": "entering",
        "on": "param-change",
        "to": "entering",
        "guard": "preserve-progress: true",
        "note": "不打断过渡;duration 改动即时生效——已过时间保持、按新时长收尾(新时长短于已过时间则立即收尾);mode 与 easing 不影响进行中的过渡"
      },
      {
        "from": "entering",
        "on": "rm-toggle",
        "to": "entered",
        "guard": "reduced-motion: on",
        "note": "过渡进行中开启 RM:立即 skipTransition 到终态"
      },
      {
        "from": "entering",
        "on": "unmount",
        "to": "entered",
        "note": "卸载即跳过进行中的过渡(生命周期事件,门禁不注入)"
      },
      {
        "from": "entered",
        "on": "back",
        "to": "exiting",
        "guard": "reduced-motion: off",
        "note": "返回列表:DOM 同步换回,焦点回到来源卡片"
      },
      {
        "from": "entered",
        "on": "back",
        "to": "idle",
        "guard": "reduced-motion: on",
        "note": "RM 下直切"
      },
      {
        "from": "entered",
        "on": "param-change",
        "to": "entered",
        "note": "参数只影响之后的过渡"
      },
      {
        "from": "entered",
        "on": "rm-toggle",
        "to": "entered",
        "note": "静置态不受影响;之后的返回按当时 RM 取直切或过渡"
      },
      {
        "from": "entered",
        "on": "unmount",
        "to": "entered",
        "note": "静置态卸载无过渡可跳(生命周期事件,门禁不注入)"
      },
      {
        "from": "exiting",
        "on": "complete",
        "to": "idle",
        "note": "过渡自然完成"
      },
      {
        "from": "exiting",
        "on": "open",
        "to": "entering",
        "note": "过渡中打开另一张:新过渡顶掉旧过渡,终态跟随最后一次操作"
      },
      {
        "from": "exiting",
        "on": "param-change",
        "to": "exiting",
        "guard": "preserve-progress: true",
        "note": "同 entering:不打断,时长即时生效、已过时间保持"
      },
      {
        "from": "exiting",
        "on": "rm-toggle",
        "to": "idle",
        "guard": "reduced-motion: on",
        "note": "过渡进行中开启 RM:立即跳到终态"
      },
      {
        "from": "exiting",
        "on": "unmount",
        "to": "idle",
        "note": "卸载即跳过进行中的过渡(生命周期事件,门禁不注入)"
      },
      {
        "from": "idle",
        "on": "param-change",
        "to": "idle",
        "note": "参数只影响之后的过渡"
      },
      {
        "from": "idle",
        "on": "rm-toggle",
        "to": "idle",
        "note": "静置态不受影响;之后的打开按当时 RM 取直切或过渡"
      },
      {
        "from": "idle",
        "on": "unmount",
        "to": "idle",
        "note": "静置态卸载无过渡可跳(生命周期事件,门禁不注入)"
      }
    ],
    "invariants": [
      "视图与状态一致:entering / entered 下只有详情主图,idle / exiting 下只有卡片列表(DOM 在过渡开始前就已同步换好)",
      "名字唯一:DOM 中至多一个元素持有共享 view-transition-name(morph 下详情主图常驻持名,返回过渡结束后摘回)",
      "fade 全程不赋名:过渡里没有具名 morph 组,退化为 root 交叉淡化",
      "终态不丢:被顶掉的旧过渡不改状态,状态始终跟随最后一次操作",
      "RM 覆盖:RM 下不存在 entering / exiting,一切切换直切;过渡进行中开启 RM 立即到终态",
      "焦点随视图走:进入后焦点在详情主图内,返回后焦点在来源卡片上,任何时刻不掉回 body",
      "舞台可静置:过渡结束后无残留的过渡动画与覆盖层"
    ]
  },
  "timeline": {
    "stimulus": "open → 停留 → back(时长 300ms;时间线垫片把过渡冻结于 0,由台架逐步 scrub)",
    "durationMs": 1800,
    "states": [
      {
        "name": "idle",
        "tStart": 0,
        "tEnd": 300,
        "note": "列表静置"
      },
      {
        "name": "entering",
        "tStart": 300,
        "tEnd": 600,
        "note": "300ms 点卡片:DOM 已是详情,过渡进行中(duration=300ms)"
      },
      {
        "name": "entered",
        "tStart": 600,
        "tEnd": 1200,
        "note": "过渡完成,详情静置"
      },
      {
        "name": "exiting",
        "tStart": 1200,
        "tEnd": 1500,
        "note": "1200ms 返回:DOM 已是列表,过渡进行中"
      },
      {
        "name": "idle",
        "tStart": 1500,
        "tEnd": 1800,
        "note": "过渡完成,列表静置"
      }
    ]
  },
  "measuredCurves": [
    {
      "model": "cubic-bezier",
      "params": {
        "x1": 0.4,
        "y1": 0,
        "x2": 0.2,
        "y2": 1,
        "durationMs": 300,
        "fromWidthPx": 412,
        "toWidthPx": 836
      },
      "provenance": "out/frame-seq/motion_view-transitions-a/capture-session.json",
      "rmse": 0.000182,
      "divergenceNote": "无分歧:scrub 轨每 20ms 一步,morph 组宽度(x = ct/300,y = (w−412)/(836−412))与 root 新侧不透明度逐点吻合曲线(最大偏差 0.0004);过渡恰在期限那一毫秒完成(300ms 时长,280ms 时仍在过渡);实测状态区间 idle[0..300] entering[300..600] entered[600..1200] exiting[1200..1500] idle[1500..1800],与 timeline 逐段吻合"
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
  "durationSteps": 300,
  "seed": 13,
  "checkpoints": [
    0,
    59,
    60,
    179,
    180,
    299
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
    "[data-behavior-state] 已渲染",
    "window.__READY === true",
    "录制模式不启动视图过渡(过渡过程由帧序列门禁的 scrub 轨测量)"
  ],
  "forbiddenInputs": [
    "Date.now",
    "Math.random",
    "document.startViewTransition in render path",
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

- 时长/缓动严格使用快照值覆写 ::view-transition-group/old/new
- morph 模式下同一时刻只有一个元素持有该 view-transition-name(唯一性警告)
- 不支持 startViewTransition 或 prefers-reduced-motion: reduce 时直接切换状态,功能不损失
- DOM 更新在过渡回调内同步完成(React 用 flushSync),回调不做长等待

行为验收(Behavioral Checks):
- [RM] 视图过渡是整页级位移,前庭影响最大:prefers-reduced-motion 下所有切换直切,且 RM 是订阅而非只读一次——过渡进行中开启也立即跳到终态;操作结果不得依赖过渡呈现(不支持环境直切且功能完整);morph 的位置补间遵循用户系统设置;焦点随视图走:进入时落到详情主图容器(tabIndex=-1、role=group、带可访问名),返回时交还来源卡片,任何时刻不掉回 body;过渡期间 ::view-transition 覆盖层截获指针而键盘不受影响,所以过渡要短、回调要短(官方 100ms 建议)以免输入停顿。
- [RM] 无 document.startViewTransition 或 prefers-reduced-motion 时直接切换状态(不做任何过渡)——过渡只是包装,内容照常可达;同一时刻只允许一个视图过渡,新过渡开始时旧过渡直接跳到结尾(官方行为,demo 不排队);回调可返回 promise(官方建议 Promise.race 限 100ms),demo 的 DOM 更新是同步 flushSync,无需等待。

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
    "target": "motion/view-transitions",
    "threshold": {
      "contractVersion": 1,
      "captureMode": "static",
      "siteMcpByteParity": true
    },
    "artifact": "evidence/motion-contract.json",
    "environment": "build + Chromium",
    "required": true
  }
]
```

## 接口(Interface)

栈:同文档 document.startViewTransition(Chrome/Edge 111+、Safari 18+、Firefox 144+);demo 仅演示同文档。无 API 时直切不过渡、功能完整(属预期降级);prefers-reduced-motion 时必须直切(demo 内建),同一时刻只允许一个过渡、新过渡令旧过渡直接跳到结尾,回调要短(官方 100ms 建议)。 控件与可观测接口:根 `.vt-scene[data-behavior-state]`(取值 idle / entering / entered / exiting);列表视图是 `.vt-grid`(role=group)内 4 颗原生按钮 `.vt-card`,详情视图是 `.vt-hero`(role=group、tabIndex=-1、可编程聚焦,内含返回钮 `.vt-back`「返回列表 Back to list」)——同一时刻二者只在其一;morph 模式下被点卡片与详情主图携带同一 `view-transition-name: vt-card`(类名 `.vt-name`;过渡期间动态赋名即视为同一元素),任一时刻至多一个元素持有,fade 模式全程不赋名;时长与缓动经 CSS 变量 `--vt-duration` / `--vt-easing` 镜像到 :root,由 `::view-transition-group(*)` / `old(*)` / `new(*)` 的 animation-duration / animation-timing-function 消费;状态落点:open 时 DOM 在过渡回调里同步换成详情并落 entering,过渡完成落 entered;back 同理落 exiting → idle;直切(RM、无 API、录制模式)时状态直接落 entered / idle。参数取值:duration 100–800ms(步 10);easing 为 4 个 0–1 的 cubic-bezier 控制点;mode morph | fade。

### 行为验收接口(Behavior harness interface)

自动化验收台(本仓库 `check:behavior` / `check:replication`)按下列接口驱动复刻件,与实现栈无关:根元素携带 `data-behavior-state="<当前状态>"`,取值即行为契约的 `states`,状态一变属性同步变;`window.__atlasParam(name, value)` 注入一次参数变更(`name` = 参数名,`value` = schema 原生值:数值型为 number、枚举型为字符串),须与用户改控件走同一条代码路径;`window.__atlasParams()` 返回当前全部参数的原生值对象;控件选择器见「确定性录制契约」的 `selectors`。交付真实产品时这几个钩子可删。


### 确定性录制契约

```json
{
  "query": "?rec&seed=13&fps=60",
  "readyHook": "window.__READY",
  "renderHook": "window.__render(step): Promise<void>",
  "loopHook": "window.__LOOP = {step, durationSteps, seed}",
  "traceHook": "window.__TRACE",
  "clock": "integer-step",
  "fps": 60,
  "durationSteps": 300,
  "seed": 13,
  "capture": "dom-screenshot-per-step",
  "selectors": {
    "root": "[data-behavior-state]",
    "hero": ".vt-hero",
    "back": ".vt-back",
    "card": ".vt-card"
  },
  "waitFor": [
    "document.fonts.ready",
    "[data-behavior-state] 已渲染",
    "window.__READY === true"
  ],
  "outputs": {
    "screenshots": [
      0,
      59,
      60,
      179,
      180,
      299
    ],
    "trace": "evidence/motion-view-transitions-trace.json"
  },
  "determinismRules": [
    "No Math.random in render path",
    "No Date.now in render path",
    "No document.startViewTransition in render path (recording mode hard-cuts; transitions are measured by the frame-sequence gate's scrub track)",
    "No timer armed in render path (view and state are pure functions of step)",
    "No network after ready",
    "Same seed and step produce exact=0 pixel diff"
  ]
}
```

- Done when:把「场景」段的剧本逐条演一遍(含键盘与 reduced-motion 路径),画面与读数和「验收要点」一致,即为复刻完成。
