# Spacing Scale / 间距刻度

- 页面 / Page: /uiux-atlas/layout/spacing-scale/
- English page: /uiux-atlas/en/layout/spacing-scale/
- 本页 / This file: /uiux-atlas/layout/spacing-scale/index.md
- DTCG tokens: /uiux-atlas/layout/spacing-scale/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/layout/spacing-scale.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: layout 布局与响应式 / Layout
- 来源体系 / System: 组件库 / Component Lib
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 间距刻度 · 间距令牌 · space tokens · spacing tokens · spacing ramp · 4px 栅格间距
- 简介 / Tagline: 把间距收敛成一套有名有值的刻度:Carbon、Fluent 2、Atlassian、Ant 的官方数值逐档对照,Apple 与 M3 如实标注为未公布。
- Tagline (EN): Collapse spacing into a named, valued scale: the official numbers from Carbon, Fluent 2, Atlassian and Ant rung by rung, with Apple and M3 honestly marked as unpublished.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| system | enum: carbon · fluent · atlassian · antd | carbon |
| want | dimension · px | 14px |
| snap | enum: on · off | on |

## 适用场景 / When to use

- 新项目冷启动:先选一家刻度并落成 --space-* 令牌,再开始画页面 / Cold start: pick one scale, land it as --space-* tokens, then start drawing pages
- 把刻度作为约束交给写前端的 agent:留白只取刻度值,少走几轮「太挤 / 没对齐」 / Hand the scale to a frontend-writing agent as a constraint: whitespace takes token values only, saving rounds of 'too cramped / misaligned'
- 评审时判断某个手写间距离哪一档最近、差多少 / In review, see which step a hand-written gap is closest to and by how much
- 密度随断点变化:Carbon 明确允许在断点处跳一档 / Density across breakpoints: Carbon explicitly allows jumping a step at a breakpoint

## 何时不用 / When not to use

- 两家刻度混用:交集只有 7 个值,同名令牌数值也不同 / Mixing two vendors' scales: only 7 values are shared and same-named tokens differ
- 给 Apple 或 M3 项目硬套别家刻度还声称是官方值,两家未公布刻度 / Forcing another vendor's scale onto an Apple or M3 project and calling it official; neither publishes one
- 把刻度当成越大越好的留白:间距表达的是分组与层级,Atlassian 0–8px 那一档就是给紧凑控件用的 / Treating the scale as 'bigger is more premium': spacing expresses grouping and hierarchy, and Atlassian's 0–8px tier exists precisely for compact controls
- 把令牌写死成不可覆盖的 px:WCAG 1.4.12 要求用户能放大文本间距 / Freezing tokens as px that cannot be overridden: WCAG 1.4.12 requires that users can enlarge text spacing

## 来源 / Sources

- https://carbondesignsystem.com/building-blocks/foundations/spacing/overview
- https://fluent2.microsoft.design/layout
- https://atlassian.design/foundations/spacing/
- https://ant.design/docs/react/customize-theme
- https://developer.apple.com/design/human-interface-guidelines/layout
- https://m3.material.io/foundations/layout/grids-spacing/spacing
- https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html
- https://github.com/google-labs-code/design.md
