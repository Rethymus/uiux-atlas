# Spinner / 忙指示环

- 页面 / Page: /uiux-atlas/components/spinner/
- English page: /uiux-atlas/en/components/spinner/
- 本页 / This file: /uiux-atlas/components/spinner/index.md
- DTCG tokens: /uiux-atlas/components/spinner/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/spinner.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: 组件库 / Component Lib
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 加载指示器 · 旋转指示 · 转圈加载 · 忙碌指示 · Spin · Loading · Spinner · Loader
- 简介 / Tagline: 不承载量的忙指示(反馈矩阵 F1进行中×F2非阻断格)——只回答「在忙吗」,不回答「到哪了」;忙档才转、闲档静止,与 progress 的承载量划界一轴之隔。
- Tagline (EN): A busy indicator that carries no quantity (feedback matrix, in-progress × non-blocking cell) — answers 'is it busy', never 'how far along'; it spins only while busy and sits still when idle, one axis from progress's quantity-carrying contract.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| size | dimension · px | 24px |
| thickness | dimension · px | 3px |
| variant | enum: ring · dots · bar | ring |
| speed | dimension · ms | 1000ms |

## 适用场景 / When to use

- 区块级数据刷新:卡片重取数据、列表换页——局部忙、页面其余仍可浏览(非阻断本义) / Block-level data refresh: a card refetching, a list repaging — locally busy while the rest of the page stays browsable (the literal meaning of non-blocking)
- 按钮内提交等待:16px 小环随按钮进入忙档并禁用——防止双击重复提交 / In-button submit waits: a 16px mini-ring enters busy with the button disabled — preventing double-click duplicate submissions
- 时长不明的操作:无法确定进度上限时,spinner 是比假进度条诚实的表达 / Operations of unknown duration: when the progress ceiling is unknowable, a spinner is more honest than a fake progress bar

## 何时不用 / When not to use

- 能确定进度的操作:有明确量(上传字节、分步流程)归 progress——假 spinner 掩盖了本可表达的推进量 / Operations with knowable progress: anything with a real quantity (uploaded bytes, step flows) belongs to progress — a fake spinner hides expressible advancement
- 全局阻断等待:需要冻结整个页面时归 blocking-loading(全屏遮罩)——非阻断格不承载页面级冻结 / Global blocking waits: freezing the whole page belongs to blocking-loading (a full-screen mask) — the non-blocking cell carries no page-level freeze
- 秒级以下操作:闪现的 spinner(出现又立刻消失)比等待本身更吵——≤1s 直接给结果 / Sub-second operations: a flashing spinner (appearing then instantly gone) is noisier than the wait itself — under 1s, just deliver the result

## 来源 / Sources

- https://ant.design/components/spin-cn
