# Validation Message / 校验消息

- 页面 / Page: /uiux-atlas/components/validation-message/
- English page: /uiux-atlas/en/components/validation-message/
- 本页 / This file: /uiux-atlas/components/validation-message/index.md
- DTCG tokens: /uiux-atlas/components/validation-message/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/validation-message.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: 组件库 / Component Lib
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 校验提示 · 字段错误消息 · 内联校验 · 表单校验消息 · FieldError · helperText · validateStatus
- 简介 / Tagline: 字段级校验失败的内联文本:渲染于页面流内、紧邻触发字段,非浮层(反馈矩阵 F1失败×F2非阻断格)——与浮层 banner/弹窗的划界 = 是否 overlay,一像素都不飘出去。
- Tagline (EN): Field-level validation-failure text inline in the page flow, adjacent to its field, never an overlay (feedback matrix, failure × non-blocking cell) — the boundary against banners/dialogs is whether it overlays; not one pixel drifts out.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| detail | enum: detailed · concise | detailed |
| icon | enum: on · off | on |
| helpText | enum: on · off | on |
| strategy | enum: submit · instant | submit |

## 适用场景 / When to use

- 表单字段即时/提交时校验:邮箱、手机号、必填项——字段级失败紧邻字段呈现(本格本命场景) / Form field instant/on-submit validation: email, phone, required fields — field-level failures rendered right beside the field (this cell's home scenario)
- 向导式表单的分步校验:一步多字段、提交时聚合逐字段消息(每字段一条内联,不是一条大汇总) / Wizard step validation: many fields per step, aggregated per-field messages on submit (one inline per field, not one big digest)
- 字段级警告(非失败):格式可疑但可接受(如非常用域名)——warning 档语气,不打断提交 / Field-level warnings (not failures): a suspicious-but-acceptable format (an uncommon domain) — the warning tone, never blocking submission

## 何时不用 / When not to use

- 页面级/区块级汇总错误:整页提交失败的横幅归 alert/banner(区块级驻留),字段级消息不越级承担汇总职责 / Page/section-level error digests: a whole-page failure banner belongs to alert/banner (section-level residents); field messages never step up to carry the digest
- 浮层化校验:把错误消息做成 tooltip/弹窗——「紧邻字段、文档流内」是本格定义,浮层会遮住用户正在改的答案 / Floating validation: making the error a tooltip/dialog — 'adjacent to the field, in the flow' is this cell's definition; an overlay covers the very answer being fixed
- 裸「格式错误」文案:不含修正方向的消息是反模式——用户知道错了但不知道怎么改,等于没说 / Bare 'bad format' copy: a message without the fix direction is the anti-pattern — the user knows it's wrong but not how to fix it, which equals saying nothing

## 来源 / Sources

- https://ant.design/components/form-cn
- https://react-aria.adobe.com/TextField
- https://mui.com/material-ui/react-text-field/
