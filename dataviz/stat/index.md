# Stat / 数字直读

- 页面 / Page: /uiux-atlas/dataviz/stat/
- English page: /uiux-atlas/en/dataviz/stat/
- 本页 / This file: /uiux-atlas/dataviz/stat/index.md
- DTCG tokens: /uiux-atlas/dataviz/stat/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/dataviz/stat.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: dataviz 数据可视化 / Data Viz
- 来源体系 / System: 社区流派 / Community
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 大数字 · 关键指标卡 · 数字卡 · 统计值 · Big number · Stat panel · numeric readout
- 简介 / Tagline: 纯数字直读(表盘矩阵 ②-④-①-①-① 格)——一个值 + 可选 delta 徽章 + 可选迷你趋势;ISA-101 numeric readout 同域依据词;Grafana「Big stat values & sparklines」配对面的大数字本体。
- Tagline (EN): A bare-number readout (dial matrix ②-④-①-①-① cell) — one value + an optional delta badge + an optional mini trend; the ISA-101 numeric readout as the same-domain term; the big-number body of the Grafana 'Big stat values & sparklines' pairing.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| value | number | 4820 |
| unit | enum: none · percent · millis | none |
| decimals | enum: 0 · 1 · 2 | 0 |
| deltaMode | enum: percent · absolute · none | percent |

## 适用场景 / When to use

- 仪表盘 KPI 卡:今日访问量、错误率、P95 延迟——一个大数字 + delta 徽章 + 迷你趋势(Grafana Stat 原生构图) / Dashboard KPI cards: today's visits, error rate, P95 latency — one big number + a delta badge + a mini trend (the Grafana Stat native composition)
- 状态页关键指标:在线人数、队列深度、余量百分比——单位后缀消歧(无单位 = 纯计数歧义源) / Status-page critical metrics: online users, queue depth, remaining percentage — the unit suffix disambiguates (no unit = the pure-count ambiguity source)
- A/B 实验读数:转化率对比卡(百分比单位 + delta 徽章是实验语义的两件套) / A/B experiment readouts: conversion comparison cards (the percent unit + a delta badge being the experiment semantics' pair)

## 何时不用 / When not to use

- 需要看过程的数据:数字直读只有终点快照——过程归 sparkline/timeseries(或 stat+sparkline 同卡配对) / Data where the process matters: a number readout is only an endpoint snapshot — the process belongs to sparkline/timeseries (or the stat+sparkline same-card pairing)
- 精度过剩:数据源只有整数却显示两位小数 = 假精度(如实不标源精度)——精度必须匹配业务语义 / Precision in excess: showing two decimals when the source has integers is fake precision (the source precision honestly unstated) — precision must match the business semantic
- 无单位的裸数字:4820 没有单位就没有语义(访问量?毫秒?百分比?)——ISA-101 零歧义纪律的第一条防线失守 / Bare numbers without units: 4820 without a unit has no semantics (visits? milliseconds? percent?) — the first defense of the ISA-101 zero-ambiguity discipline broken

## 来源 / Sources

- https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/stat/
