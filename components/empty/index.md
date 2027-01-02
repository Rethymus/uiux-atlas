# Empty / 空状态

- 页面 / Page: /uiux-atlas/components/empty/
- English page: /uiux-atlas/en/components/empty/
- 本页 / This file: /uiux-atlas/components/empty/index.md
- DTCG tokens: /uiux-atlas/components/empty/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/empty.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: 组件库 / Component Lib
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 空态 · 无数据占位 · empty state · Empty State · 暂无数据 · no data placeholder
- 简介 / Tagline: 数据缺省时的内联占位(反馈矩阵 F1空态×F2非阻断格)——插画+标题+说明+可选动作,把『死胡同』变成出路;空状态是「替换者」而不是「填充物」。
- Tagline (EN): The inline placeholder when data is absent (feedback matrix, empty × non-blocking cell) — illustration + title + description + optional actions, turning a dead end into a way forward; the empty state is a replacer, not a filler.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| emptyKind | enum: no-data · no-result · offline | no-data |
| imageMode | enum: illustration · simple · text | illustration |
| actionMode | enum: none · primary · dual | primary |
| padding | dimension · px | 24px |

## 适用场景 / When to use

- 首次进入的空集合:新工作台无记录时给「新建」主动作,把空屏变成引导(Carbon no-data 类) / First-visit empty collections: a fresh workspace with zero records gets a 'create' primary action, turning a blank screen into guidance (Carbon no-data)
- 搜索/筛选无结果:给「清除筛选」出口,用户一键回到全集(Carbon user-action 类) / Search/filter with no hits: a 'clear filters' exit returns the user to the full set in one click (Carbon user-action)
- 容器内嵌空态:表格/列表无数据时整表被空态卡替换,读屏不必先听完表结构(antd 官方用法 + Carbon 替换原则) / Container-embedded empties: with zero rows the table is replaced by the empty card, so screen readers skip the table structure (official antd usage + Carbon replacement principle)

## 何时不用 / When not to use

- 请求失败:失败不是空——错误信息与重试归 result-page 或 alert,空态文案装作什么都没发生是失信 / Request failures: failure is not emptiness — error copy and retry belong to result-page or alert; an empty state pretending nothing went wrong is a breach of trust
- 加载中:骨架屏承诺内容将至,空态承认内容缺席——两者混用让用户对「等还是不等」失去判断 / Loading: the skeleton promises content is coming, the empty state admits it is absent — mixing them robs users of the wait-or-leave judgment
- 空态承载错误详情或营销内容:空态不是错误页也不是广告位(Carbon 反例);保留表头再嵌空态卡同样是反例——读屏先读完整个表格结构 / Empty states carrying error details or marketing content: an empty state is neither an error page nor ad space (Carbon anti-pattern); keeping the table frame and nesting the card inside is the same anti-pattern — screen readers read the whole table first

## 来源 / Sources

- https://ant.design/components/empty-cn
- https://tdesign.tencent.com/components/empty
- https://www.carbondesignsystem.com/building-blocks/core/patterns/empty-states
