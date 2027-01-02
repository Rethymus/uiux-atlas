# Arc Dial / 环形/弧形拨盘

- 页面 / Page: /uiux-atlas/components/arc-dial/
- English page: /uiux-atlas/en/components/arc-dial/
- 本页 / This file: /uiux-atlas/components/arc-dial/index.md
- DTCG tokens: /uiux-atlas/components/arc-dial/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/arc-dial.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: Apple HIG / Apple HIG
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 环形滑杆 · 旋钮 · Circular Slider · Rotary Knob · Radial Dial
- 简介 / Tagline: 极坐标角度映射的 SVG 弧形拨盘:用 stroke-dasharray 画开口 270° 或整圆 360° 进度弧,atan2(dy,dx) 承接绕心拖拽并防死区跳变,同时支持无限循环与 APG Slider 键盘步进。
- Tagline (EN): A polar-mapped SVG arc dial: renders a 270° open arc or 360° full ring via stroke-dasharray, maps pointer drags with atan2(dy,dx) while guarding against dead-zone jumps, and supports infinite wrapping plus APG Slider keys.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| sweepAngle | enum: 270 · 360 | 270 |
| radius | dimension · px | 84px |
| stepDeg | enum: 15 · 5 · 1 | 15 |
| wrapMode | enum: clamp · loop | clamp |
| strokeWidth | dimension · px | 10px |

## 适用场景 / When to use

- 循环或周期角度值:色相环(0–360°)、图像旋转角度、指南针方位角(Apple HIG 点名场景) / Cyclic or periodic angles: hue wheels (0–360°), image rotation, compass headings (explicit Apple HIG use cases)
- 消费级硬件映射控件:智能恒温器(Nest 先例)、音量/声像旋钮、定时器仪表盘 / Hardware-inspired controls: smart thermostats (Nest precedent), gain/pan knobs, radial timers
- 桌面紧凑面板高密度排布多个单参旋钮(如合成器滤波截止频率与共鸣度) / Dense desktop control racks packing many single-parameter knobs (e.g. synth filter cutoff and resonance)

## 何时不用 / When not to use

- 移动端窄屏或单手拇指主任务——绕圆划动比直线滑动精度低、易遮挡中心值,优先改用线性滑杆 / Primary narrow-mobile one-handed tasks — circular tracing is less precise and more finger-occluded than linear sliders
- 多区间范围或高跨度精确数值(如 1–10000 元)——用双柄滑杆或数字输入框替代 / Multi-bound ranges or wide-span exact numbers (e.g. ¥1–¥10,000) — use a range slider or numeric field instead
- 忽略底部开口死区防跳变——未做死区保护时,指针稍偏过底部即从最大值瞬间弹回最小值 / Skipping bottom dead-zone jump protection — without it, dragging slightly past max snaps straight to min

## 来源 / Sources

- https://developer.apple.com/design/human-interface-guidelines/sliders
- https://en.wikipedia.org/wiki/Nest_Learning_Thermostat
- https://www.w3.org/WAI/ARIA/apg/patterns/slider/
- https://raw.githubusercontent.com/material-components/material-web/main/tokens/versions/v0_192/_md-comp-slider.scss
- https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
