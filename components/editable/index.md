# Editable / 就地编辑

- 页面 / Page: /uiux-atlas/components/editable/
- English page: /uiux-atlas/en/components/editable/
- 本页 / This file: /uiux-atlas/components/editable/index.md
- DTCG tokens: /uiux-atlas/components/editable/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/editable.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: 组件库 / Component Lib
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 点击编辑 · click-to-edit · inline edit · Editable Text
- 简介 / Tagline: 点击文本就地进入编辑态、Enter/失焦提交的 click-to-edit 控件(输入矩阵 I1=文本×I2=②直接操纵×I3=提交时格)——预览态与编辑态同位替换,提交前一切可撤销。
- Tagline (EN): A click-to-edit control that enters in-place edit mode and commits on Enter or blur (input matrix, text × direct-manipulation × on-submit cell) — preview and edit modes swap in place, everything reversible until commit.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| submitOnBlur | enum: on · off | on |
| cancelOnEscape | enum: on · off | on |
| maxLength | dimension · 字 | 16字 |
| previewStyle | enum: hover-dashed · solid · none | hover-dashed |

## 适用场景 / When to use

- 个人资料页的单值字段:名字/签名点击即改,省掉「打开设置→找到字段→保存」三步 / Single-value profile fields: name/bio editable in place, saving the open-settings-find-field-save three-step
- 看板/表格里的标题单元格:标题是高频小改字段,就地编辑比弹窗表单轻一个量级 / Board/table title cells: titles are high-frequency small edits — in-place beats a modal form by an order of magnitude
- 文档大纲的章节名:阅读态与编辑态同位切换,不打断阅读流 / Document outline section names: reading and editing swap in place without breaking the reading flow

## 何时不用 / When not to use

- 多字段结构化编辑:三个以上字段联动时,就地编辑失去上下文——整表单(text-field 领地)才能表达字段间关系 / Multi-field structured editing: beyond three interlinked fields, in-place loses context — only a whole form (text-field territory) can express field relations
- 即时保存语义:自动保存(改完即生效)是另一契约——本格 I3=提交时,Enter/失焦才算数;混用会让「到底存没存」不可判 / Auto-save semantics: save-on-change is a different contract — this cell is I3=on-submit, Enter/blur counts; mixing them makes 'did it save?' unanswerable
- 长文本编辑:一段以上的文案编辑需要换行/滚动/全宽输入——就地单行框装不下,交给表单或编辑器 / Long-form editing: anything beyond a sentence needs wrapping/scroll/full-width input — a single-line in-place box cannot hold it; hand off to a form or editor

## 来源 / Sources

- https://chakra-ui.com/docs/components/editable
