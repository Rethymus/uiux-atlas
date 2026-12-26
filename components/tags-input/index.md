# Tags Input / 标签输入

- 页面 / Page: /uiux-atlas/components/tags-input/
- English page: /uiux-atlas/en/components/tags-input/
- 本页 / This file: /uiux-atlas/components/tags-input/index.md
- DTCG tokens: /uiux-atlas/components/tags-input/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/tags-input.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: 组件库 / Component Lib
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 标签输入框 · 令牌输入 · 标签选择器 · TagsInput · InputTag · TagInput · TokenField
- 简介 / Tagline: 键盘输入+回车把文本切成标签药丸序列(输入矩阵 I1=序列×I2=③×I3=即时)——变长有序 token,与 pin-input 定长数字一格之差。
- Tagline (EN): Keyboard input + Enter slices text into a pill-tag token sequence (input matrix, sequence × immediate cell) — variable-length ordered tokens, one axis from pin-input's fixed-length digits.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| maxTags | dimension · 个 | 5个 |
| pillShape | enum: rounded · pill | pill |
| separator | enum: enter · comma · space | enter |
| allowDuplicates | enum: off · on | off |

## 适用场景 / When to use

- 收件人/标签标注:邮件收件人、文章标签、技能标注——变长有序集合,每个标签自由创建 / Recipients/tagging: email recipients, article tags, skill annotations — variable-length ordered sets with free-form tag creation
- 分类/筛选多选:电商筛选标签、项目管理标签——多选但以标签药丸呈现而非复选框列表 / Category/filter multi-select: e-commerce filter tags, project management labels — multi-select presented as pill tags rather than a checkbox list
- 权限/白名单配置:域名白名单、IP 黑名单——逐条添加有序集合,去重保数据卫生 / Permission/whitelist configuration: domain whitelists, IP blacklists — ordered sets with per-item add and dedup for data hygiene

## 何时不用 / When not to use

- 定长数字验证码:定长有序逐位归 pin-input(变长 vs 定长不同格)——硬套标签会丢自动跳格与满格即完成契约 / Fixed-length digit verification codes: those belong to pin-input (fixed-length vs variable-length are different cells); forcing tags loses auto-advance and the full-slot contract
- 单选下拉:只能选一个的场景归 select/combobox——tags-input 的多选本质与单选冲突 / Single-select dropdowns: single-pick scenarios belong to select/combobox — tags-input's multi-select nature conflicts
- 富文本内容标签:嵌套格式(粗体/链接)的内容归富文本编辑器——tags-input 只收纯文本 token / Rich-text content tags: content with nested formatting (bold/links) belongs to a rich-text editor — tags-input only takes plain text tokens

## 来源 / Sources

- https://arco.design/react/components/input-tag
- https://react-aria.adobe.com/TagGroup
