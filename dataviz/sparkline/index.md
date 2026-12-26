# Sparkline / 迷你趋势线

- 页面 / Page: /uiux-atlas/dataviz/sparkline/
- English page: /uiux-atlas/en/dataviz/sparkline/
- 本页 / This file: /uiux-atlas/dataviz/sparkline/index.md
- DTCG tokens: /uiux-atlas/dataviz/sparkline/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/dataviz/sparkline.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: dataviz 数据可视化 / Data Viz
- 来源体系 / System: 社区流派 / Community
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 迷你图 · 微型趋势图 · 趋势线 · 走势迷你图 · 行内趋势图
- 简介 / Tagline: 迷你趋势线 + 末端点标记(表盘矩阵 ③-①-①-①-① 格,末端点 = 定点语义弱化)——无轴时序:形状即数据,一个数据一句话的行内伴侣;Grafana Stat 描述逐字「Big stat values & sparklines」。
- Tagline (EN): A mini trend line with an end-point marker (dial matrix ③-①-①-①-①, the end point being the softened spot semantic) — axis-free time series: shape is the data, an inline companion for one datum one sentence; the Grafana Stat description verbatim 'Big stat values & sparklines'.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| strokeWidth | dimension · px | 2px |
| fillArea | enum: area · line | area |
| dotMode | enum: endpoint · all · none | endpoint |
| smoothing | enum: curve · straight | curve |

## 适用场景 / When to use

- KPI 卡行内伴侣:大数字旁一条迷你趋势(Grafana「Big stat values & sparklines」原生配对,stat 条目与本条即这对) / The inline companion of KPI cards: a mini trend beside a big number (the Grafana 'Big stat values & sparklines' native pairing — the stat entry and this entry ARE this pair)
- 表格/列表行内的逐行趋势:每行一个迷你形状,几十行趋势一屏扫完——行内密度是 sparkline 的存在理由 / Per-row trends inside tables/lists: one mini shape per row, dozens of trends scanned per screen — inline density is the sparkline's reason to exist
- 消息/日志行的时间维注释:部署时间线、错误率走势的行内标注——形状回答「变好了还是变坏了」 / Time-dimension annotations on message/log rows: deploy timelines, error-rate trends annotated inline — the shape answers 'getting better or worse'

## 何时不用 / When not to use

- 需要读精确值的场景:sparkline 舍弃轴刻度——要读数归 stat(数字直读)或 timeseries(全轴),迷你图不给坐标查询 / Scenarios needing exact values: a sparkline trades away axis ticks — value-reading belongs to stat (big number) or timeseries (full axis); mini charts offer no coordinate queries
- 大画布独立图表:占据半屏的「迷你图」是自相矛盾——独立分析归 timeseries 全轴面板,sparkline 只做行内伴侣 / Standalone charts on large canvases: a half-screen 'mini chart' is self-contradictory — standalone analysis belongs to full-axis timeseries panels; a sparkline is only an inline companion
- 无文本替代的裸 SVG:图形对读屏是装饰,趋势语义必须有 aria-label/末端值标签文本通道——裸图形 = 可达性负债(本格红线) / Bare SVG without a text alternative: the graphic is decoration to screen readers, so the trend semantic needs an aria-label/end-value text channel — a bare graphic is an accessibility debt (this cell's red line)

## 来源 / Sources

- https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/stat/
