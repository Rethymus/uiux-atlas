# Breakpoints / 断点对照

- 页面 / Page: /uiux-atlas/layout/breakpoints/
- English page: /uiux-atlas/en/layout/breakpoints/
- 本页 / This file: /uiux-atlas/layout/breakpoints/index.md
- DTCG tokens: /uiux-atlas/layout/breakpoints/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/layout/breakpoints.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: layout 布局与响应式 / Layout
- 来源体系 / System: 组件库 / Component Lib
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 断点 · 断点对照 · 响应式断点 · 窗口尺寸档 · 媒体查询断点 · breakpoints · window size classes · size classes
- 简介 / Tagline: 六家官方断点并排:阈值、档名与各档栅格数值逐条对照。同一宽度六家给出不同答案,两套体系的断点不能混用。
- Tagline (EN): Six official breakpoint sets side by side: thresholds, class names and per-class grid numbers, value by value. At one width the six disagree, so two systems' breakpoints cannot be mixed.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| system | enum: m3 · fluent · carbon · atlassian · antd · apple | m3 |
| viewport | dimension · px | 1024px |
| compare | enum: on · off | on |

## 适用场景 / When to use

- 项目冷启动时选定一家的断点并落成 --bp-* 令牌与媒体查询 / At cold start, pick one vendor's breakpoints and land them as --bp-* tokens and media queries
- 把断点表交给写前端的 agent,并列出每个断点处「该出现什么、该收起什么」 / Hand the breakpoint table to a frontend-writing agent and state what appears and what collapses at each breakpoint
- 评审时核对某个页面在哪些宽度会变档、变的是什么 / In review, check at which widths a page changes class and what actually changes
- 多体系并存的产品:先看阈值对照,再决定各用各的还是统一一套 / Products mixing two systems: read the threshold comparison before deciding to keep both or unify

## 何时不用 / When not to use

- 把 Carbon 和 Ant Design 的断点混在同一个项目里,两套阈值没有一个是重合的 / Mixing Carbon and Ant Design breakpoints in one project; not one value coincides
- 照设备名单定断点。M3 与 Apple 都说按可用空间定,不按设备类型 / Choosing breakpoints from a device list. Both M3 and Apple say to follow available space, not device type
- 把内容区的宽度当断点依据。Atlassian 明确按视口宽;组件级响应用容器查询 / Keying breakpoints off the content area's width. Atlassian goes by viewport width; component-level responsiveness uses container queries
- 替 M3 或 Fluent 2 补「官方列数」:两家文字未给数值 / Inventing official column counts for M3 or Fluent 2: neither gives numbers in text

## 来源 / Sources

- https://m3.material.io/foundations/layout/breakpoints/overview
- https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes
- https://fluent2.microsoft.design/layout
- https://carbondesignsystem.com/building-blocks/foundations/2x-grid/overview
- https://atlassian.design/foundations/grid/
- https://ant.design/components/grid
- https://developer.apple.com/design/human-interface-guidelines/layout
- https://github.com/google-labs-code/design.md
