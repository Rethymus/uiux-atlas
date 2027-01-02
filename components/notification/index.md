# Notification / 通知卡

- 页面 / Page: /uiux-atlas/components/notification/
- English page: /uiux-atlas/en/components/notification/
- 本页 / This file: /uiux-atlas/components/notification/index.md
- DTCG tokens: /uiux-atlas/components/notification/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/notification.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: 组件库 / Component Lib
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 通知卡 · 需手动清除通知 · Notification(Arco/Semi/TDesign,components 字面在册) · Notification(Ant Design,OpenUI antd.json 2019 快照静态 API 面;词表纪律标待核对) · Notifications(Auth0 Styleguide 机器面) · Flag(Atlaskit 机器面 toast 系近件,映射粒度待裁)
- 简介 / Tagline: 视口锚的栈式通知卡:推入即入栈、需手动清除(浮层 ②-③-② 的 O3② 本格),maxStack 溢出挤出最旧;persistMode=auto 改计时消失即临时拼出 ②-③-① toast 格语义。
- Tagline (EN): A viewport-anchored notification stack: cards push in and stay until manually cleared (the O3② home cell of overlay ②-③-②), maxStack overflow evicts the oldest; persistMode=auto re-times them into the ②-③-① toast-cell semantics on the spot.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| stackPosition | enum: top · bottom | top |
| maxStack | number | 3 |
| persistMode | enum: auto · manual | auto |
| autoDismissMs | number · ms | 5000ms |
| entryMotion | enum: slide · scale | slide |
| width | dimension · px | 320px |

## 适用场景 / When to use

- 多消息并行且逐卡处理:构建结果、审批请求、上传结论一批到达,各自带标题与正文、各自手动清除——栈式+O3② 是本格定义 / Parallel messages handled per card: build results, approval requests and upload verdicts arrive together, each with its own title/body and manual clear — stack + O3② is the cell's definition
- 必须有人处理的错误卡:同步失败、审批被退回——留在 manual 档直到用户显式处理,计时的自动消失留不住这类决策 / Error cards someone must handle: sync failures, returned approvals — keep them in the manual tier until explicitly handled; an auto-dismiss timer cannot hold such decisions
- 后台任务完成通知:推送/导出/训练完成时推卡,附带「查看」类动作;maxStack 保证消息风暴不淹没屏幕 / Background-task completions: a card on push/export/training completion with a 'view' action; maxStack keeps a message storm from flooding the screen
- 仪表盘的全局事件面:非模态、不遮罩,下层仪表照常可读可操作——与 popover 同属 O1② 非模态,只是锚定视口而非触发器 / A dashboard's global event surface: non-modal, no scrim, the instruments below stay readable and operable — O1② non-modal like the popover, anchored to the viewport instead of a trigger

## 何时不用 / When not to use

- 必须处理的强确认/不可恢复操作——用模态窗(alert-dialog 一类);非模态通知卡没有阻断力,留不住这类决策 / Forced confirmations / irreversible actions — use a modal (the alert-dialog kind); a non-modal notification card has no blocking power and cannot hold such decisions
- 一句话的非关键反馈——用 toast(②-③-①):整卡+标题+正文的开销对一句话提示过重 / One-line non-critical feedback — use a toast (②-③-①): a full card with title+body is overhead for a single line
- 表单行内校验/与内容绑定的就地提示——用内联 alert:与反馈家族内联 alert 的划界=是否 overlay(章程 §2 矩阵定位),通知卡是视口锚浮层,不该替内容流说话 / Inline form validation / content-bound notes — use an inline alert: the boundary against the feedback family's inline alert is whether it is an overlay (charter §2 matrix positioning); a viewport-anchored card must not speak for the content flow
- 把必读信息只放进通知卡:auto 档计时到即消失、JS 失效推不进来——必读信息必须有通知之外的页面载体 / Putting must-read information only in a notification card: the auto tier erases it on timer expiry and dead JS cannot push it in — must-read facts need an on-page carrier beyond notifications

## 来源 / Sources

- https://ant.design/components/notification-cn
- https://developer.mozilla.org/en-US/docs/Web/API/Notifications_API
- https://developer.mozilla.org/en-US/docs/Web/API/Notification
- https://www.w3.org/WAI/ARIA/apg/patterns/alert/
