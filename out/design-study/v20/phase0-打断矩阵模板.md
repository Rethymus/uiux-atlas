# V20 阶段 0|打断矩阵模板(interruption matrix)

> 用途:每个动态条目的 schema `interruptions` 字段按此模板填写。种子条目必须全谱覆盖。
> 语义参照系:Radix presence 状态机(isPresent ∈ {mounted, unmountSuspended};animationend + CSS.escape(animationName) 判定)、WAAPI §4.4 播放模型(pending→running→finished/canceled + seamlessly updating playback rate)。

## 一、状态枚举(标准词汇,每条目实例化)

| 标准状态名 | 语义 | 進入条件 | 退出条件 |
| --- | --- | --- | --- |
| `idle` | 静止终态 | 完成态回落 / 初始 | 触发事件 |
| `entering` | 进场中 | 进入触发 | 动画完成 / 被打断 |
| `entered` | 已进场稳态 | entering 完成 | 退出触发 / 再触发 |
| `exiting` | 退场中 | 退出触发 | 动画完成 / 被打断 |
| `exited` | 已退场 | exiting 完成 | 进入触发 |
| `interrupted-park` | 打断驻留(目标态由矩阵给出) | 打断事件 | — |

条目可增状态,但必须给每个状态:进入条件、退出条件、可打断性(true/false)、完成判据(事件/时限)。

## 二、打断事件枚举(标准词汇)

| 标准事件名 | 注入方式(门禁用) | 语义 |
| --- | --- | --- |
| `re-trigger` | 双击/快速重复触发 | 同方向再次触发 |
| `reverse-trigger` | 反向触发 | 相反方向(enter 中按 exit) |
| `param-change` | 中途改参数面板 | 属性/行为参数在动画中变更 |
| `pointerdown` | 中途按下 | 用户任意点击 |
| `unmount-signal` | 条件卸载 | Radix presence:退场动画未完即卸载信号 |
| `rate-change` | 变速 | WAAPI seamlessly updating playback rate |
| `rm-toggle` | RM 中途切换 | prefers-reduced-motion 运行中翻转 |
| `focus-loss` | 焦点离开 | 键盘路径中断 |

## 三、矩阵格式(schema `interruptions` 字段)

```json
{
  "states": ["idle", "entering", "entered", "exiting", "exited"],
  "events": ["re-trigger", "reverse-trigger", "param-change", "pointerdown", "unmount-signal", "rate-change", "rm-toggle", "focus-loss"],
  "rows": [
    { "from": "idle",      "on": "re-trigger",      "to": "entering", "guard": "capacity-ok", "note": "幂等:已在目标态时 to=entered(不重播)" },
    { "from": "entering",  "on": "re-trigger",      "to": "entering", "guard": "restart-policy: restart | continue", "note": "restart=重播(默认)或 continue=续播(参考 M3 fast-out)" },
    { "from": "entering",  "on": "reverse-trigger", "to": "exiting",  "guard": "preserve-progress: true", "note": "WAAPI reverse():进度保持,方向翻转——不从头重播" },
    { "from": "entering",  "on": "param-change",    "to": "entering", "note": "参数活输入:曲线/时长即时生效,状态不变" },
    { "from": "entering",  "on": "pointerdown",     "to": "entered",  "note": "Apple 快进语义:立即落终态(designing fluid interfaces)——条目可选 fast-forward 或 ignore,必须声明" },
    { "from": "exiting",   "on": "re-trigger",      "to": "exiting",  "note": "退场幂等:不复活" },
    { "from": "exiting",   "on": "reverse-trigger", "to": "entering", "guard": "preserve-progress: true" },
    { "from": "exiting",   "on": "unmount-signal",  "to": "exited",   "note": "Radix 纪律:animationend 未到不可真卸载;unmount 信号挂起至完成" }
  ],
  "invariants": [
    "终态不丢:任何事件序列后,系统处于 states 枚举内的合法状态",
    "舞台可静置:事件停止后 ≤3.5s 相邻帧差为 0(延续站内纪律)",
    "进度语义声明:preserve-progress true/false 二选一,禁止未声明",
    "RM 覆盖:rm-toggle 到达时,进入态动画改文字直显(RM 换形纪律)"
  ]
}
```

## 四、门禁映射(打断模糊器的注入分布)

- 注入分布:uniform{8 事件} × uniform{状态机可达态},每次会话 20 次随机注入,种子固定
- 断言:每条 `rows` 的 `to` 态可达;`invariants` 全部成立;最终 `role=status` 读数与状态机当前态一致
- 判定:状态机实现与 `interruptions` 声明逐行对拍——demo 行为即文档,文档即门禁

## 五、落地口径(2026-12-21 补记;与门禁实现逐字对齐)

> changelog:模板于阶段 0 冻结;阶段 2–3 落地时字段形态与注入分布按测量数据与实测教训调整,记于此,上文原文保留不改。

- 字段落点:行为契约落在条目 `schema.behavior`(不在 `schema.interruptions`)——`states[]`(name / enterCondition / exitCondition / interruptible / completion)、`interruptions{ states, events, rows[{ from, on, to, guard?, note }], invariants[] }`、`timeline{ stimulus, durationMs, states[{ name, tStart, tEnd, note }] }`、`measuredCurves[{ model, params, provenance, rmse, divergenceNote }]}`。
- 状态与事件用条目自己的领域词(cancel / reload / complete;pause / continue / replay;open / back),不强制标准词——上文的标准词表是设计时的参照系;三颗种子的实例见各自 `schema.json`。
- guard 求值:门禁只求值 `reduced-motion: on | off`;其余 guard(如 `allowCancel=on`、`preserve-progress: true`)是说明性注记,机器视为恒成立——写 guard 时须知道哪些会被核对。
- 注入分布(实测落地):每条目 8 个种子 × 每种子 12 次事件 × 双跑,流逝间隔 0–1500ms(短过渡条目压到 600ms),覆盖导向概率 0.75;另以逐条覆盖路径(确定性脚本)补随机撞不到的组合(「过渡态 × 事件」「手动态失去取消出路须自动武装」这类)。
- 断言:转移逐行命中矩阵(含 guard)、时间流逝只在期限那一毫秒触发计时器行(期限前 1ms 仍是原状态)、每步核不变量、同种子双跑轨迹逐条一致、控制台 0 错;帧序列门禁另核「实测状态区间逐段吻合 timeline」。
- 确定性机制两条:JS 时钟冻结态注入(`scripts/lib/clock-shim.mjs`;台架标志 `window.__ATLAS_BENCH__` 关闭站点级自主行为)与文档时间线 scrub 轨(`scripts/lib/timeline-shim.mjs`)。
- 可复刻性:携带 behavior 的已签审条目,一键复刻 Prompt 整块带出行为契约与行为验收接口;盲复刻门禁(`check:replication`)要求只凭简报重建的复刻件过同一套判定,并与原件的状态时间线逐采样同态。
