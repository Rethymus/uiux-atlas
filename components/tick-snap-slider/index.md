# Tick Snap & Segmented Slider / 刻度吸附/分段滑杆

- 页面 / Page: /uiux-atlas/components/tick-snap-slider/
- English page: /uiux-atlas/en/components/tick-snap-slider/
- 本页 / This file: /uiux-atlas/components/tick-snap-slider/index.md
- DTCG tokens: /uiux-atlas/components/tick-snap-slider/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/tick-snap-slider.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: Fluent / Fluent
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 刻度吸附滑杆 · 分段滑杆 · 离散滑杆 · graduated slider · stepped slider · segmented slider
- 简介 / Tagline: 离散刻度吸附与分段轨道滑杆:按 WinUI「≤10 档必显刻度、末步必对齐 max」规则渲染 M3 2px@0.38 刻度或 watchOS 分段色块,支持等距 dots 与非等距 marks(step=null)两种合法落点。
- Tagline (EN): Discrete tick-snapping and segmented slider: follows WinUI's 'show ticks at ≤10 snap points and align the last step with max' rules across M3 2px@0.38 ticks or watchOS-style segments, supporting uniform dots and irregular marks (step=null).

## 参数 / Parameters

| name | type | default |
|---|---|---|
| steps | number | 6 |
| ticks | enum: auto · show · hide | auto |
| variant | enum: ticked · segmented | ticked |
| snapMode | enum: dots · marks | dots |
| pulseScale | number | 1.08 |

## 适用场景 / When to use

- 明确分档的离散参数:画质(360p–4K)、字号档位、音量 10 档、评分 0–10(WinUI 建议 ≥4 档再用滑杆) / Discrete stepped settings: video quality (360p–4K), font-size tiers, 10-step volume, or 0–10 ratings (WinUI: use sliders for ≥4 choices)
- 非等距合法值选择(AntD step=null + marks):如重试延迟 0s/15s/35s/65s/100s 或非线性画质码率档 / Non-uniform legal values (AntD step=null + marks): e.g. non-linear bitrate or backoff tiers where intermediate values are invalid
- 需要空间连续感又必须防止落入非法中间值的配置面板 / Control panels needing spatial ordering while preventing invalid in-between values

## 何时不用 / When not to use

- 线性流程导航(下单→支付→审核)——那是 components/stepper(Steps)的职责,不要把流程做成滑杆 / Multi-step workflows (Order → Pay → Review) — that belongs to components/stepper, not a value slider
- 仅 2–3 个离散选项——WinUI 官方指南建议改用 Radio Group 或 Segmented Control,滑杆拖拽成本反而更高 / Only 2–3 options — WinUI advises radio buttons instead since dragging adds unnecessary friction
- 步进无法整除 (max − min) 导致末档够不到 max——违反 WinUI「最后一步必须对齐 max」规范 / Step sizes that do not divide (max − min) cleanly, leaving max unreachable — violates WinUI's max-alignment rule
- 在 200px 窄轨道上强行画上百个刻度点——刻度会糊成噪点线,应遵循 WinUI ≤10 档显示阈值 / Drawing dozens of ticks on a 200px rail — they merge into visual noise; obey WinUI's ≤10 visibility threshold

## 来源 / Sources

- https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/slider
- https://ant.design/components/slider
- https://raw.githubusercontent.com/material-components/material-web/main/tokens/versions/v0_192/_md-comp-slider.scss
- https://developer.apple.com/design/human-interface-guidelines/sliders
- https://www.w3.org/WAI/ARIA/apg/patterns/slider/
- https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion
