# Thumb-Following Value Bubble / 拇指跟随数值气泡

- 页面 / Page: /uiux-atlas/components/thumb-value-bubble/
- English page: /uiux-atlas/en/components/thumb-value-bubble/
- 本页 / This file: /uiux-atlas/components/thumb-value-bubble/index.md
- DTCG tokens: /uiux-atlas/components/thumb-value-bubble/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/thumb-value-bubble.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: Material 3 / Material 3
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 滑杆数值气泡 · value label · slider tooltip · thumb output bubble · scrubbing tooltip
- 简介 / Tagline: 拖拽时浮在拇指正上方的数值气泡:同一归一化变量 --val 经 calc() 精准追踪拇指中心,把被手指遮挡的当前值抬到视线内,并同步映射为可读 aria-valuetext。
- Tagline (EN): A floating value bubble anchored directly above the thumb while dragging: one normalized --val variable tracks the thumb center via calc(), lifting finger-occluded values into view and syncing human-readable aria-valuetext.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| visibility | enum: drag · hover · always | always |
| bubbleHeight | dimension · px | 28px |
| placement | enum: top · bottom | top |
| format | enum: time · percent · temp | time |
| fillColor | color · hex | #1677ff |

## 适用场景 / When to use

- 移动端与触屏滑杆:拖动时手指覆盖拇指,上方 28px 气泡将当前值抬出遮挡区(WinUI 官方动机) / Mobile and touch sliders: when a finger covers the thumb during scrubbing, a 28px bubble above lifts the live value into clear view (WinUI guideline)
- 原始数值不直观的场景:媒体时间轴(90s→1:30)、色温(K)、亮度档位等需要 formatter 与 aria-valuetext 同步翻译 / Non-self-explanatory raw values: media timecodes (90s → 1:30), color temperature (K), or brightness steps needing synchronized formatter + aria-valuetext
- 需要精确停靠某数值但页面不放常驻输入框的紧凑工具条或参数控制区 / Compact toolbars or parameter decks needing precise landing without a permanent numeric input box

## 何时不用 / When not to use

- 极窄纵向空间的列表项内直接常驻(always)多个气泡——相邻行的气泡会互相遮挡标签 / Setting visibility=always across tightly stacked sliders — bubbles collide with labels above
- 在气泡里塞入交互按钮或长段帮助文——气泡属于只读瞬态值标签(Tooltip 语义),不进 Tab 序 / Stuffing interactive buttons or paragraphs into the bubble — it is a read-only transient value label outside the Tab order
- 未对数值加 tabular-nums——气泡在 0:59→1:00 或 99→100 切换时横向抖动,且未补偿半个拇指宽度会导致两端偏移 / Omitting tabular-nums or half-thumb offset math — the bubble jitters horizontally as digits change and drifts off-center at 0% and 100%

## 来源 / Sources

- https://raw.githubusercontent.com/material-components/material-web/main/tokens/versions/v0_192/_md-comp-slider.scss
- https://ant.design/components/slider
- https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/slider
- https://www.w3.org/WAI/ARIA/apg/patterns/slider/
- https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/range
- https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion
