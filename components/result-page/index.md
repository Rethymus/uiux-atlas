# Result Page / 结果页

- 页面 / Page: /uiux-atlas/components/result-page/
- English page: /uiux-atlas/en/components/result-page/
- 本页 / This file: /uiux-atlas/components/result-page/index.md
- DTCG tokens: /uiux-atlas/components/result-page/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/result-page.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: 组件库 / Component Lib
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 结果状态页 · 流程终点页 · 错误码页 · 404 页 · 500 页 · 无权限页 · Result · 错误页
- 简介 / Tagline: 整页替换的流程终点呈现:几何插画 + 状态标题 + 后续动作(反馈矩阵 F1完成×F2阻断 格,同词覆盖失败×阻断格)——阻断性来自页面级替换,替换后不存在并行可交互面。
- Tagline (EN): A full-page end-of-flow presentation: geometric illustration + status title + follow-up actions (feedback matrix, complete×blocking cell, same word covering failure×blocking) — blocking arises from whole-page replacement leaving no parallel interactive surface.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| status | enum: success · error · 403 · 404 | 404 |
| illustrationSize | dimension · px | 200px |
| toneColor | color · hex | #c93040 |
| actionsLayout | enum: row · stack | row |
| errorCode | number | 404 |

## 适用场景 / When to use

- 错误码页(404/500/403):资源不存在、服务端异常、无权限——「人话标题 + 后续动作」替代裸数字 / Error-code pages (404/500/403): missing resources, server faults, no permission — 'human-word titles + follow-up actions' replacing bare numbers
- 流程终点(提交成功/支付完成/申请驳回):整页替换宣告流程终结,后续动作引导下一步(查看订单/返回首页) / Flow endpoints (submitted / paid / application rejected): a whole-page replacement declaring the flow ended, follow-up actions guiding the next step (view order / back home)
- 空状态之外的状态缺省:搜索无结果带「换个关键词」建议——与 empty-state 的划界是流程已终结而非数据缺省 / Status defaults beyond empty states: search with no results carrying a 'try other keywords' suggestion — the boundary against empty-state being 'the flow ended' rather than 'data absent'

## 何时不用 / When not to use

- 过程回执(保存成功、已复制):瞬时确认归 toast——结果页整页替换抢焦点,过程回执用结果页是杀鸡用牛刀 / Process receipts (saved, copied): transient confirmations belong to the toast — a whole-page replacement stealing focus for a process receipt is a sledgehammer for a thumbtack
- 可继续操作的失败(表单校验失败):校验失败要留在表单上下文里改,整页替换会把用户改错的上下文丢掉——结果页只接「流程已终结」的失败 / Recoverable failures (form validation): validation failures belong in the form context for fixing; a whole-page replacement throws away the user's correction context — result pages take only 'the flow has ended' failures
- 裸数字错误页(只写 404 没有人话):数字不是语义——没有标题文案与后续动作的错误码页是本格的反模式标本 / Bare-number error pages (only '404', no human words): the number is not the semantics — an error-code page without title copy and follow-up actions is this cell's anti-pattern specimen

## 来源 / Sources

- https://ant.design/components/result-cn
- https://arco.design/react/components/result
