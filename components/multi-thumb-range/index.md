# Multi-Thumb Range / 双柄区间滑杆

- 页面 / Page: /uiux-atlas/components/multi-thumb-range/
- English page: /uiux-atlas/en/components/multi-thumb-range/
- 本页 / This file: /uiux-atlas/components/multi-thumb-range/index.md
- DTCG tokens: /uiux-atlas/components/multi-thumb-range/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/multi-thumb-range.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: Web 标准 / Web Standard
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 区间滑杆 · 双滑块 · Range Slider · Dual-Thumb Slider · Price Range Slider
- 简介 / Tagline: 双柄共轨的区间选择器:双层原生 range 叠放、Tab 顺序恒定、两柄互不越过且实时互锁 aria-valuemin/-max,支持中段整体平移与贴合交叠描边。
- Tagline (EN): A dual-thumb range selector on one shared rail: stacked native range inputs with fixed Tab order, non-crossing bounds, live coupled aria-valuemin/-max, draggable track panning, and overlap handle outlines.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| trackHeight | dimension · px | 4px |
| thumbSize | dimension · px | 20px |
| minGap | number · ¥ | 40¥ |
| draggableTrack | enum: on · off | on |
| overlapOutline | dimension · px | 1px |

## 适用场景 / When to use

- 价格区间筛选(W3C APG Multi-Thumb 官方示例为酒店价格区间,如 ¥100–¥1000) / Price range filtering (W3C APG's canonical Multi-Thumb example is a hotel price range such as ¥100–¥1000)
- 图表时间窗或数值刷选:拖动中段保持窗口时长不变,沿时间轴平移观察分布 / Chart time-window or brush selection: drag the center span to pan a fixed-width window across a timeline
- 有界容差带设定:如温度上下限、音视频剪辑入点与出点 / Bounded tolerance bands: temperature low/high bounds or media trim in/out points

## 何时不用 / When not to use

- 只需单端阈值(如「≤500 元」)——用单柄滑杆即可,多一枚冗余手柄只会增加操作成本 / Single-bound filters (e.g. 'under ¥500') — a single-thumb slider avoids an unnecessary second handle
- 极大数值跨度且要求精确到个位(如 ¥0–¥5,000,000 房价)——应配对两个数字输入框辅助精调(Apple HIG 建议) / Huge spans needing exact precision (e.g. ¥0–¥5,000,000) — pair with numeric text inputs as Apple HIG recommends
- 允许两柄交叉后互换角色却打乱 DOM 顺序——违反 APG「Tab 顺序恒定、互不越过」两条硬性契约 / Swapping thumb roles or DOM order on crossing — violates APG's fixed Tab-order and non-crossing rules

## 来源 / Sources

- https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/
- https://raw.githubusercontent.com/material-components/material-web/main/tokens/versions/v0_192/_md-comp-slider.scss
- https://ant.design/components/slider
- https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
