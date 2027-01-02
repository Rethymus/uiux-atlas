# Demo Clock / 演示时钟

- 页面 / Page: /uiux-atlas/motion/demo-clock/
- English page: /uiux-atlas/en/motion/demo-clock/
- 本页 / This file: /uiux-atlas/motion/demo-clock/index.md
- DTCG tokens: /uiux-atlas/motion/demo-clock/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/motion/demo-clock.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: motion 动效与微交互 / Motion
- 来源体系 / System: Web 标准 / Web Standard
- 参数化程度 / Parameterization: 2/3
- 别名 / Aliases: 确定性时钟 · seed 伪随机 · 演示控制条 · deterministic demo clock · demo control bar · mulberry32
- 简介 / Tagline: 确定性演示时钟:单例 rAF + 固定步长(16.67ms)整数步推进,mulberry32(seed) 派生全部随机量,场景写成 f(seed, step) 纯函数——同 seed 同步逐帧一致,配统一控制条(播放/速度/scrub/seed/录制导出 webm)。
- Tagline (EN): The deterministic demo clock: a singleton rAF advances fixed 16.67ms integer steps, mulberry32(seed) derives every random quantity, and the scene is a pure function of (seed, step) — same seed + same step replays frame-identical, with one unified control bar (play/speed/scrub/seed/record to webm).

## 参数 / Parameters

| name | type | default |
|---|---|---|
| seed | number | 2026 |
| speed | enum: 0.5 · 1 · 2 | 1 |
| particles | number | 48 |
| ghosts | number | 4 |
| waves | number | 2 |

## 适用场景 / When to use

- 可复现的演示/教学台:同 seed + 同 step 两次会话逐帧一致,截图比对、bug 录证、夹具对照(调研 22§7 R3 逐帧复刻对照的前置)都能钉在确定画面上 / Reproducible demo stages: same seed + step replays frame-identical across sessions — pin screenshot comparisons, bug clips and replication fixtures to exact frames (prerequisite for the R3 frame-accurate fixtures, research 22 §7)
- 需要 scrub 的演示:解析式 f(seed, step) 让倒拖与正拖同样精确(教学里「回到刚才那一步」是高频动作) / Scrubbable demos: the analytic f(seed, step) makes reverse scrubbing as exact as forward — 'go back to that frame' is a high-frequency teaching move
- canvas 演示导出素材:captureStream(60)+MediaRecorder 直出 webm,四秒片段即够评审/工单/教程插图 / Exporting canvas demo footage: captureStream(60)+MediaRecorder writes webm directly — a 4-second clip is enough for reviews, tickets and tutorial illustrations
- 同屏多个演示共享一条 rAF:单例循环 + 引用计数,页面动画多时不叠多条 rAF 回调 / Multiple demos on one page share a single rAF: singleton loop + reference counting, no stacked rAF callbacks as demos multiply

## 何时不用 / When not to use

- 把 Math.random()/Date.now() 混进确定性场景——任何一处都会毁掉重放语义;随机量只准从 mulberry32(seed) 派生流取 / Mixing Math.random()/Date.now() into a deterministic scene — one occurrence kills replay semantics; every random quantity must come from a mulberry32(seed) derived stream
- 用浮点秒直接驱动场景状态(t += dt 的浮点累加跨设备不可复现)——状态输入必须是整数步索引 / Driving scene state from raw floating-point seconds (t += dt float accumulation is not reproducible across devices) — the state input must be an integer step index
- 把录制当确定性承诺——webm 是实时录的,帧间距随真实时序抖动;确定性只承诺渲染路径(同 seed 同 step 逐帧一致) / Treating recording as a determinism promise — webm is recorded live and frame gaps jitter with real timing; determinism is promised only on the render path (same seed + step, frame-identical)
- 在 DOM 演示上套用录制方案——captureStream 只吃 canvas;DOM 走 MediaRecorder 需要另一种采集路线,别硬套本条(R2-1 首版只承诺 canvas 路线) / Applying this recording path to DOM demos — captureStream consumes canvas only; DOM capture needs another route entirely (R2-1 v1 promises only the canvas path)

## 来源 / Sources

- https://gafferongames.com/post/fix_your_timestep/
- https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame
- https://github.com/bryc/code/blob/master/jshash/PRNGs.md
- https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder
- https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/captureStream
- https://w3c.github.io/mediacapture-record/
