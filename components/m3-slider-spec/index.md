# M3 Spec Slider / M3 规格滑杆(逐值复刻)

- 页面 / Page: /uiux-atlas/components/m3-slider-spec/
- English page: /uiux-atlas/en/components/m3-slider-spec/
- 本页 / This file: /uiux-atlas/components/m3-slider-spec/index.md
- DTCG tokens: /uiux-atlas/components/m3-slider-spec/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/m3-slider-spec.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: Material 3 / Material 3
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: Material 3 Slider · M3 滑杆 · Material Web Slider · 双规格滑杆对照
- 简介 / Tagline: 按 material-web v0.192 自动生成 token 文件逐像素复刻 Material 3 滑杆（4px 轨道、20px 拇指、40px 状态层、28px 气泡、2px@0.38 刻度），并内置 Ant Design 6.7.2 双规格实时对照。
- Tagline (EN): Pixel-faithful Material 3 slider from material-web v0.192 generated tokens (4px track, 20px handle, 40px state layer, 28px label, 2px@0.38 ticks), with a live Ant Design 6.7.2 side-by-side spec switch.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| spec | enum: m3 · antd | m3 |
| primaryColor | color · hex | #6750a4 |
| ticks | enum: on · off | on |
| disabled | enum: off · on | off |

## 适用场景 / When to use

- Material 3 / Ant Design 设计系统落地时的像素级规格校验与对照基准 / Pixel-level spec verification and side-by-side reference when implementing Material 3 or Ant Design systems
- 需要明确 hover/focus/pressed 状态层反馈与禁用态透明度的标准表单控件 / Standard form sliders requiring clear hover/focus/pressed state layers and official disabled opacities

## 何时不用 / When not to use

- 未核实官方数值前直接套用 M3 Expressive 2025 传闻尺寸 / Applying unverified M3 Expressive 2025 dimensions without official token confirmation
- 仅保留 10px/20px 视觉拇指而不补足外层 ≥24px 触控命中区 / Leaving a 10px/20px visual thumb without an outer >=24px touch hit target

## 来源 / Sources

- https://raw.githubusercontent.com/material-components/material-web/main/tokens/versions/v0_192/_md-comp-slider.scss
- https://ant.design/components/slider
- https://www.w3.org/WAI/ARIA/apg/patterns/slider/
