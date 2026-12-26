# Segment Display / 分段数码显示

- 页面 / Page: /uiux-atlas/components/segment-display/
- English page: /uiux-atlas/en/components/segment-display/
- 本页 / This file: /uiux-atlas/components/segment-display/index.md
- DTCG tokens: /uiux-atlas/components/segment-display/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/segment-display.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: 组件库 / Component Lib
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 七段数码管 · seven-segment · 数码管读数 · seven-segment display · odometer
- 简介 / Tagline: 七段器件隐喻的定点读出(表盘矩阵 ②量值读出×③分段刻度×①定点×①静态×①band-off 格)——数值以分段点亮渲染,渲染后静态不变;与 stat 的划界=器件隐喻分段 vs 排版数字直读。
- Tagline (EN): A fixed-point readout with the seven-segment device metaphor (dial matrix: value-readout × segment-scale × fixed-point × static × band-off) — the value renders as lit segments and stays static after render; the boundary against stat is device-metaphor segmentation vs typeset numerals.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| digitCount | dimension · 位 | 4位 |
| glowIntensity | dimension · x | 0.4x |
| leadingZero | enum: keep · blank | keep |
| decimalMode | enum: off · one | off |

## 适用场景 / When to use

- 仪表感读数场景:工位计时器、会议室预约屏、工控面板——器件隐喻强化「这是一台仪器」的心理暗示 / Instrument-feel readouts: desk timers, room-booking panels, industrial panels — the device metaphor reinforces 'this is an instrument'
- 定宽数字场:倒计时/编号/排队号——分段定宽让数字跳变不抖版面(里程计同格惯例) / Fixed-width number fields: countdowns / ticket numbers / queue numbers — segmented fixed width keeps digit flips from jittering the layout (the odometer-cell convention)
- 暗环境高可读:辉光档在暗色仪表盘让读数远距可辨(氖光隐喻的实用面) / High legibility in dark environments: the glow tier keeps readouts legible at distance on dark dashboards (the neon metaphor's practical face)

## 何时不用 / When not to use

- 需要精确排版对齐的正文数字:表格/正文里的数值用排版数字(stat 领地)——器件隐喻在数据密集场景是噪音 / Body numbers needing typographic alignment: values in tables/prose use typeset digits (stat territory) — the device metaphor is noise in data-dense scenes
- 高频连滚更新:每秒多次跳值时分段渲染是视觉负担——流式场景归 ticker 或直接排版数字 / High-frequency rolling updates: multi-per-second value flips make segment rendering a visual burden — streaming scenes go to ticker or plain typeset digits
- 把辉光当品牌装饰滥用:辉光浓度是器件史隐喻,营销页面拿它当发光装饰是语义错位——0 档(无辉光)同样是合法器件形 / Glow as brand decoration: glow concentration is a device-history metaphor; using it as marketing glow is a semantic mismatch — tier 0 (glow-free) is an equally legitimate device form

## 来源 / Sources

- https://en.wikipedia.org/wiki/Seven-segment_display
