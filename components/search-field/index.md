# Search Field / 搜索框

- 页面 / Page: /uiux-atlas/components/search-field/
- English page: /uiux-atlas/en/components/search-field/
- 本页 / This file: /uiux-atlas/components/search-field/index.md
- DTCG tokens: /uiux-atlas/components/search-field/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/search-field.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: 组件库 / Component Lib
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 搜索输入 · 即时过滤框 · search input · command input · filter box
- 简介 / Tagline: 键盘驱动的即时过滤入口(输入矩阵 I1=文本×I2=③命令×I3=即时格)——输入通道是文本,产出是过滤视图;每一击键视图即响应,无提交缓冲。
- Tagline (EN): A keyboard-driven instant-filter entry (input matrix, text × command × instant cell) — the input channel is text, the output is a filtered view; every keystroke reshapes the view, no submit buffer.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| matchMode | enum: substring · prefix | substring |
| highlightMode | enum: on · off | on |
| maxResults | dimension · 条 | 4条 |
| emptySuggest | enum: on · off | on |

## 适用场景 / When to use

- 自有数据集的即时过滤:列表/表格上方的查找框,击键即过滤、无提交钮 / Instant filtering over your own dataset: a find box above a list/table, filtering per keystroke with no submit button
- 工具栏查找:应用内「搜索本页」入口,范围明确(本页/本列表),不做全局检索 / Toolbar find: the in-app 'search this page' entry with an explicit scope (this page/this list), never global search
- 配置面板的设置查找:设置项多时按关键词即时收窄(命中高亮锚定视线) / Settings find: narrowing many settings by keyword instantly (hit highlighting anchors the eye)

## 何时不用 / When not to use

- 从固定列表选一个值:那是 combobox 的领地——查询为了「选中」,不是「过滤视图」 / Picking one value from a fixed list: that is combobox territory — the query exists to select, not to filter a view
- 提交一个查询词给服务端:表单提交语义归 text-field,search-field 的查询永不入提交缓冲 / Submitting a query term to a server: submission semantics belong to text-field; a search field's query never enters a submit buffer
- 全局命令入口(跨导航+动作执行):带浮层与键盘捕获的归 command-palette(浮层家族),内联格不承担全局入口职责 / A global command entry (cross-navigation + action execution): overlay-plus-keyboard-capture belongs to command-palette (the overlay family); the inline cell does not carry global entry duty

## 来源 / Sources

- https://react-spectrum.adobe.com/v3/SearchField.html
- https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/search
