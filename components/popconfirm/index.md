# Popconfirm / 气泡确认框

- 页面 / Page: /uiux-atlas/components/popconfirm/
- English page: /uiux-atlas/en/components/popconfirm/
- 本页 / This file: /uiux-atlas/components/popconfirm/index.md
- DTCG tokens: /uiux-atlas/components/popconfirm/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/popconfirm.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: 组件库 / Component Lib
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 气泡确认 · 确认气泡 · 删除确认 · 二次确认气泡 · Confirmation popover · Pop confirm
- 简介 / Tagline: 需点确认/取消的气泡二次确认:轻量破坏性动作的前置闸——非模态、触发器锚、显式动作关闭(浮层矩阵 ②-①-② 持久档),popover 的「点外即关」在这里被关掉。
- Tagline (EN): A bubble confirmation requiring confirm/cancel: the gate in front of lightweight destructive actions — non-modal, trigger-anchored, closed by explicit action (overlay matrix cell ②-①-②, the persistence tier), with popover's outside-click dismissal switched off.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| iconType | enum: warning · info · none | warning |
| okType | enum: danger · primary | danger |
| confirmDisabled | enum: enabled · disabled | enabled |
| placement | enum: top · topLeft · topRight · bottom · bottomLeft · bottomRight · left · right | top |
| offset | dimension · px | 8px |
| width | dimension · px | 220px |

## 适用场景 / When to use

- 轻量破坏性动作前置闸:列表行的「删除」钮、卡片上的「移除标签」、设置页的「清空缓存」——动作可逆性低但后果面小,弹气泡问一句「确定吗」 / Front gate for lightweight destructive actions: a 'delete' button on a table row, 'remove tag' on a card, 'clear cache' in settings — low reversibility with a small blast radius, one bubble asks 'are you sure'
- 发布/提交类显式确认:草稿「发布」、「提交审批」——动作本身不破坏数据,但触发外部流程,需要一次明确的意图确认 / Publish/submit confirmations: 'publish' a draft, 'submit for review' — the action does not destroy data but kicks off an external process, needing one explicit intent check
- 危险红确认钮档:okType=danger 让「删除账号」「永久停用」的确认钮在按之前就预告后果——颜色语义先于文字到达 / Danger-red confirm tier: okType=danger makes the confirm button of 'delete account' or 'deactivate permanently' announce the consequence before the press — color semantics arrive before text
- 条件确认:勾选「我已了解后果」之前禁用确认钮(antd okButtonProps disabled 面),把二次确认从「问句」升级为「承诺」 / Conditional confirmation: keep the confirm button disabled until 'I understand the consequences' is checked (antd okButtonProps disabled face), upgrading the second confirmation from a question into a commitment

## 何时不用 / When not to use

- 高频高频次动作套确认:每删一行都弹问句,确认疲劳让「确认」退化为条件反射——popconfirm 保护低频动作,高频批量场景给批量确认或撤销通道(toast + undo) / Confirming high-frequency actions: a question per deleted row breeds confirmation fatigue and the confirm degrades into a reflex — popconfirm guards low-frequency actions; for high-frequency batches give a batch confirmation or an undo channel (toast + undo)
- 把不可逆重后果只交给 popconfirm:删除账号、支付、法律同意这类重后果需要 alert-dialog 档(模态 + 遮罩 + 显式后果陈述)甚至确认页——popconfirm 是轻量闸,不是重闸 / Handing irreversible heavy consequences to popconfirm alone: account deletion, payments, legal consent need the alert-dialog tier (modal + scrim + explicit consequence statement) or even a confirmation page — popconfirm is the light gate, not the heavy one
- 确认钮禁用后不留取消出口:禁用是条件门槛,不是把用户锁进气泡——持久档「必须有显式出口」的纪律:出口可以少、不可以无 / Disabling confirm without leaving a cancel exit: disabled is a condition gate, not a lock-in — the persistence-tier discipline 'must have an explicit exit': exits may shrink but never vanish
- 锚定不翻转:固定方位在容器边缘把气泡裁一半(autoAdjustOverflow/flip 必须在岗,并让「请求 → 实际」可复核;贴边的表格行操作钮是重灾区) / Anchoring without flipping: a fixed placement clips half the bubble at container edges — autoAdjustOverflow/flip must be on duty with 'requested → actual' verifiable; edge-hugging table-row action buttons are the disaster zone

## 来源 / Sources

- https://ant.design/components/popconfirm-cn
- https://ant.design/components/popconfirm
