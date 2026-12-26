# Ticker / 行情数字条

- 页面 / Page: /uiux-atlas/components/ticker/
- English page: /uiux-atlas/en/components/ticker/
- 本页 / This file: /uiux-atlas/components/ticker/index.md
- DTCG tokens: /uiux-atlas/components/ticker/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/ticker.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: 组件库 / Component Lib
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 行情滚动条 · 报价条 · ticker tape · quote bar · streaming quotes
- 简介 / Tagline: 多标的流式报价读出(表盘矩阵 ②量值读出×④无刻度×①多件×③流式×①band-off 格)——同一读数场里多件并行、连续更新;忙档才转:流式是忙档,有界自动停,不做常驻滚动。
- Tagline (EN): A streaming multi-symbol quote readout (dial matrix: value-readout × no-scale × multi-element × streaming × band-off) — many elements in one readout field, continuously updated; spin-only-while-busy: streaming is a busy tier with a bounded auto-stop, never a constant scroll.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| symbolCount | dimension · 标的 | 5标的 |
| deltaMode | enum: sign · arrow · color | sign |
| flashMode | enum: on · off | on |
| tickInterval | dimension · s | 1.2s |

## 适用场景 / When to use

- 行情/赛事/竞拍监控条:多标的并行报价+涨跌,一眼扫全场 / Quote/sports/auction monitor bars: many symbols quoted in parallel with deltas, one glance sweeps all
- 运维状态墙:多服务实例的健康读数并行轮询(流式=轮询语义的时序轴) / Ops status walls: many service instances polled in parallel (streaming = the polling semantics on the time axis)
- 大屏轮播读数:展厅/指挥中心的读数条,低频节拍从容扫读(3s 档) / Big-screen rotating readouts: exhibit/command-center bars at a low-frequency beat for unhurried scanning (the 3s tier)

## 何时不用 / When not to use

- 单值场景:只有一个读数时多件流式是浪费——单值快照归 stat(排版数字直读) / Single-value scenes: with one readout, multi-element streaming is waste — a single snapshot goes to stat (typeset digits)
- 需要趋势形状的场景:只报「现在」的值不够时要看序列形状——归 sparkline(时序形状渲染) / Scenarios needing trend shape: when 'now' alone is not enough, look at the series shape — that goes to sparkline (time-series shape rendering)
- 把流式当常驻装饰:页面挂着永不停的滚动条是忙档滥用——流式必须有界自动停或显式开关,闲档必须静止(忙档才转纪律) / Streaming as permanent decoration: a never-stopping scroll left on the page is busy-tier abuse — streaming must be bounded with auto-stop or an explicit switch, and idle must be still (the spin-only-while-busy discipline)

## 来源 / Sources

- https://en.wikipedia.org/wiki/Ticker_tape
