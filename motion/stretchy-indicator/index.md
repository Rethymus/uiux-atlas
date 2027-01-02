# Stretchy Indicator / 弹性拉伸指示器

- 页面 / Page: /uiux-atlas/motion/stretchy-indicator/
- English page: /uiux-atlas/en/motion/stretchy-indicator/
- 本页 / This file: /uiux-atlas/motion/stretchy-indicator/index.md
- DTCG tokens: /uiux-atlas/motion/stretchy-indicator/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/motion/stretchy-indicator.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: motion 动效与微交互 / Motion
- 来源体系 / System: 社区流派 / Community
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 弹性指示器 · stretchy tab indicator · FLIP 拉伸指示器 · squash-and-stretch tabs · 拉面感滑签
- 简介 / Tagline: 指示器换位时不是刚体平移:先被「拉长」再回弹到目标宽度——形变传达「这是一块连续的介质」,比纯位移更有物理说服力;全程只动 transform,reduced-motion 下直落。
- Tagline (EN): On a change the indicator does not slide as a rigid body: it first stretches, then rebounds to the target width — deformation says "this is one continuous medium" more convincingly than translation alone; transform only, landing directly under reduced motion.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| pillInset | dimension · px | 4px |
| stretch | number | 1.3 |
| duration | number · ms | 300ms |
| easing | cubicBezier | cubic-bezier(0.2, 0.7, 0.3, 1) |
| anchor | enum: leading · center · trailing | leading |
| physics | enum: tween · spring | tween |

## 适用场景 / When to use

- 分段控件/标签栏的滑签:不等宽的项之间换位时,拉伸让「同一枚指示器在移动」比刚体位移更可读 / Sliding thumbs in segmented controls / tab bars: between unevenly wide items, stretching makes "the same indicator is moving" more legible than rigid translation
- 需要「连续介质」隐喻的界面:液态、橡胶、果冻质感的视觉语言里,形变与材质语义同向 / Interfaces built on a "continuous medium" metaphor: in liquid, rubber or jelly visual languages, deformation points the same way as the material
- 位移距离较长、项数少的导航:拉伸峰 1.2–1.4 即可读出;连点换位时从中断处续接 / Navigation with long travel and few items: a stretch peak of 1.2–1.4 already reads; rapid retargets continue from the interruption point
- 拉伸 1.0 即回到刚体平移:把本条当作「形变 vs 位移」的对照实验台 / At stretch 1.0 it reverts to rigid translation — use the entry as a bench for "deformation vs translation"

## 何时不用 / When not to use

- 链接密集、间距极窄的页头(如本站 1440 宽 11 枚链接):连续形变易读成布局抖动,拉伸会压到邻项——23b §五判为「慎用」,若用峰值不超过 1.2 且只限当前项切换 / Dense headers with tiny gaps (this site's 11-link header at 1440): continuous deformation reads as layout jitter and the stretch presses into neighbors — 23b §5 marks it "use with caution": keep the peak at or below 1.2 and limit it to selection changes
- 让形变把指示器压扁到看不见:回弹谷必须夹在 0.6 倍以上(演示值红线) / Letting deformation squash the indicator to invisibility: the rebound valley must stay clamped at 0.6× or above (demo-value red line)
- 把形变当作选中态的唯一线索——选中必须同时有 aria-selected 与可读的文字样式 / Making deformation the only cue for selection — selection must also ride on aria-selected and a readable text style
- 对带文字的指示器整体做 scaleX:文字会被拉扁(aerotwist 原文警告),形变只应作用于指示器本体,文字层分离 / Applying scaleX to an indicator that contains text: the text squashes (aerotwist's own warning) — deform the indicator body only and keep the text layer separate

## 来源 / Sources

- https://buildui.com/recipes/animated-tabs
- https://aerotwist.com/blog/flip-your-animations/
- https://www.w3.org/WAI/ARIA/apg/patterns/tabs/
