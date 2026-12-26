# Scrub Zoom Slider / 拖拽数值放大 Scrub Zoom

- 页面 / Page: /uiux-atlas/components/scrub-zoom/
- English page: /uiux-atlas/en/components/scrub-zoom/
- 本页 / This file: /uiux-atlas/components/scrub-zoom/index.md
- DTCG tokens: /uiux-atlas/components/scrub-zoom/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/scrub-zoom.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: Apple HIG / Apple HIG
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: Scrub Zoom · 拖拽放大滑杆 · 速度数值放大 · Scrubbing Live Feedback
- 简介 / Tagline: 拖拽滑杆时按拖速实时放大数值读数并联动预览目标，解决触屏拇指遮挡并强化 live feedback；数字锁定 tabular-nums 防列宽抖动，停拖或松手平稳弹回。
- Tagline (EN): Scales the numeric readout proportionally to drag velocity during scrubbing alongside a live preview, countering finger occlusion on touch while locking digits to tabular-nums so widths never jitter.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| gain | number | 0.25 |
| maxScale | number | 1.6 |
| settleMs | dimension · ms | 150ms |
| mode | enum: velocity · constant | velocity |

## 适用场景 / When to use

- 视频剪辑时间轴、音频增益、调色参数等需要边拖边看清数值的 scrubbing 场景 / Video timeline scrubbing, audio gain, and color grading where users need clear live numeric feedback while dragging
- 移动端触控滑杆：手指遮挡拇指时，将放大读数投射在轨道上方远离手指的位置 / Mobile touch sliders where a finger covers the thumb, projecting an enlarged readout safely above the track
- 图标/字号/画布缩放控制（如 macOS Dock Size），数值放大与目标对象实时缩放联动 / Icon, font-size, or canvas zoom controls (like macOS Dock Size) pairing numeric zoom with live target preview

## 何时不用 / When not to use

- 表单中仅 2–3 个离散选项的字段（WinUI 规范：可选值 <4 个改用单选框 radio） / Fields with only 2–3 discrete options (WinUI guideline: use radio buttons when fewer than 4 choices exist)
- 高频多滑杆紧凑列表里同时放大多个读数，容易造成视觉拥挤与邻项遮挡 / Dense multi-slider inspector lists where enlarged readouts collide with neighboring controls

## 来源 / Sources

- https://developer.apple.com/design/human-interface-guidelines/sliders
- https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/slider
- https://www.w3.org/WAI/ARIA/apg/patterns/slider/
