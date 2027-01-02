# CSS random() / CSS 随机值

- 页面 / Page: /uiux-atlas/layout/css-random/
- English page: /uiux-atlas/en/layout/css-random/
- 本页 / This file: /uiux-atlas/layout/css-random/index.md
- DTCG tokens: /uiux-atlas/layout/css-random/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/layout/css-random.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: layout 布局与响应式 / Layout
- 来源体系 / System: Web 标准 / Web Standard
- 参数化程度 / Parameterization: 2/3
- 别名 / Aliases: random() 函数 · CSS 原生随机数 · random-key 共享掷点 · 随机散布 · 生成式随机取值
- 简介 / Tagline: CSS Values 5 的原生随机数函数:random(区间) 在指定区间取值,可带步长;配 <random-key> 让多个属性 / 元素共享同一掷点——散布、抖动、生成式版式不再依赖 JS 或手写 --i。
- Tagline (EN): CSS Values 5's native randomness function: random(range) picks a value in a range, with an optional step; a <random-key> lets multiple properties / elements share one roll — scatter, jitter and generative layout without JS or hand-written --i.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| upperBound | number | 80 |
| stepSize | number | 5 |
| twinMode | enum: twin · unique | twin |
| count | enum: 8 · 16 · 24 | 8 |

## 适用场景 / When to use

- 生成式版式 / 散布海报:top / left: random(0%, 100%) 一次排版,零 JS(Chrome 156+ / Firefox 161+) / Generative layout / scatter posters: top / left: random(0%, 100%) lays out in one pass with zero JS (Chrome 156+ / Firefox 161+)
- 共享随机:同一 <random-key> 让标题与装饰图形用同一个掷点,避免「各自随机」的杂乱 / Shared randomness: one <random-key> gives a heading and its ornament the same roll, avoiding the mess of independent randomness
- 随机交错:transition-delay: random(0ms, 400ms) 让列表入场去掉节拍感,与等步长交错互为对照 / Random stagger: transition-delay: random(0ms, 400ms) de-metronomes list entrances, the counterpoint to fixed-step stagger
- 抖动与有机轮廓:box-shadow 偏移或 clip-path 顶点加 random(),生成不重复的噪点边缘 / Jitter and organic outlines: add random() to box-shadow offsets or clip-path vertices for non-repeating noisy edges

## 何时不用 / When not to use

- 把 random() 用在必须可预测/可复现的状态上(表单默认值、测试快照)——确定性捕获门禁禁用一切随机(demo-clock 纪律) / Using random() for states that must be predictable/reproducible (form defaults, test snapshots) — deterministic capture gates ban all randomness (demo-clock discipline)
- 把 random() 当每帧重掷的动态源:它在声明重算时才掷点;要重掷请改 <random-key> 或参数,而不是等它自己变 / Treating random() as a per-frame re-roll: it rolls only when the declaration re-computes; to re-roll, change the <random-key> or arguments instead of waiting for it to move
- 无 @supports 回退直接上线——Safari 26.2 之前 / Firefox 161 之前整条声明失效,布局塌回初始位 / Shipping without an @supports fallback — before Safari 26.2 / Firefox 161 the whole declaration is dropped and the layout collapses to its initial spot
- 把 random-item() 当 Baseline 能力用——仅 Firefox preview / Safari 27.3(BCD),Chrome 尚未支持 / Treating random-item() as a Baseline capability — Firefox preview / Safari 27.3 only (BCD), unsupported in Chrome

## 来源 / Sources

- https://chromestatus.com/release-notes/156
- https://drafts.csswg.org/css-values-5/#funcdef-random
