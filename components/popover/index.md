# Popover / 气泡卡

- 页面 / Page: /uiux-atlas/components/popover/
- English page: /uiux-atlas/en/components/popover/
- 本页 / This file: /uiux-atlas/components/popover/index.md
- DTCG tokens: /uiux-atlas/components/popover/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/popover.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: 组件库 / Component Lib
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 气泡卡片 · 气泡弹窗 · 富内容浮层 · 点击气泡 · Popovers
- 简介 / Tagline: 触发器锚的非模态富内容浮层:短说明给 tooltip,富内容给 popover——click/manual 触发、点外与 Esc 轻关闭、12 方位锚定加翻转防溢出。
- Tagline (EN): A non-modal rich-content overlay anchored to its trigger: short notes go to the tooltip, rich content goes to the popover — click/manual trigger, outside-click and Esc light dismiss, 12-way placement with flip-overflow protection.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| trigger | enum: hover · click · manual | click |
| placement | enum: top-start · top-center · top-end · right-start · right-center · right-end · bottom-start · bottom-center · bottom-end · left-start · left-center · left-end | top-start |
| showArrow | enum: on · off | on |
| lightDismiss | enum: on · outside-click · esc | on |
| offset | dimension · px | 8px |
| width | dimension · px | 260px |

## 适用场景 / When to use

- 富内容快捷面板:头像/设置钮点开小卡片(个人资料、通知偏好、快捷操作),点外即走,不遮罩、不抢导航上下文 / Rich quick panels: an avatar/settings button opens a small card (profile, notification preferences, quick actions) dismissed by clicking outside — no scrim, no hijacked navigation context
- 受控富浮层:「高级选项」用 manual/open() 受控开关,与外层表单状态同步(antd 受控 open、原生 showPopover()/hidePopover()) / Controlled rich overlays: 'Advanced options' driven by manual/open() in sync with outer form state (antd controlled open, native showPopover()/hidePopover())
- 同触发器两层:图标钮悬停出短说明 tooltip(查一眼)、点击出富帮助 popover(深入读)——两层各司其职,popover 打开时 tooltip 退场 / Two layers on one trigger: hover shows a short tooltip note (a glance), click opens a rich help popover (a deep read) — each layer its own job, tooltip retiring while the popover is open
- 窄边栏/画布工具:贴边触发器配 12 方位 + 翻转,浮层永远在场内(编辑器侧栏、画布图钉、表格行操作) / Narrow sidebars / canvases: edge-hugging triggers pair 12 placements with flipping so the overlay always stays in bounds (editor sidebars, canvas pins, table-row actions)

## 何时不用 / When not to use

- 把必读信息只放进 popover:一次点外就关掉了,JS 失效还打不开——必读信息必须有 popover 之外的页面载体 / Putting must-read information only inside a popover: one outside click closes it, and it never opens if JS fails — must-read facts need an on-page carrier beyond the popover
- 用 hover 触发富内容交互浮层:触屏无 hover、指针划过即闪——hover + 富内容是 hover-card 子型的领地,短说明才配 hover / Triggering a rich interactive overlay on hover: touch has no hover and a passing pointer flashes it — hover + rich content is hover-card territory; only short notes deserve hover
- 禁掉轻关闭又不给显式关闭钮:popconfirm/teaching popover 形态必须自带确认/取消或关闭动作,否则浮层成了关不掉的陷阱 / Disabling light dismiss without an explicit close control: the popconfirm / teaching-popover shape must ship its own confirm/cancel or close action, or the overlay becomes a trap that cannot be dismissed
- 锚定不翻转:固定方位在容器边缘把浮层裁一半(autoAdjustOverflow/flip 或声明式 anchor positioning 必须在岗,并让「请求 → 实际」可复核) / Anchoring without flipping: a fixed placement clips half the overlay at container edges — autoAdjustOverflow/flip or declarative anchor positioning must be on duty, with 'requested → actual' verifiable

## 来源 / Sources

- https://developer.mozilla.org/en-US/docs/Web/API/Popover_API
- https://html.spec.whatwg.org/multipage/popover.html
- https://www.w3.org/WAI/ARIA/apg/patterns/
- https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Anchor_positioning
- https://ant.design/components/popover-cn
- https://www.radix-ui.com/primitives/docs/components/popover
