# Sheet / 页单

- 页面 / Page: /uiux-atlas/components/sheet/
- English page: /uiux-atlas/en/components/sheet/
- 本页 / This file: /uiux-atlas/components/sheet/index.md
- DTCG tokens: /uiux-atlas/components/sheet/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/sheet.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: Apple HIG / Apple HIG
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 半模态页单 · Sheet(iOS pageSheet/formSheet) · shadcn Sheet · Side Sheet(Evergreen) · 底部操作清单(action sheet) · ActionSheet(ant-design-mobile) · 半模态底板(bottom sheet dismissible) · modal bottom sheet(Material dismissible) · 点遮罩即关底板
- 简介 / Tagline: 半模态页单:带遮罩地从视口边缘(底部/侧边)锚定的面板,承载与当前上下文紧密相关的 scoped 子任务;下滑或按钮关闭,detents 分档展开,遮罩浓淡随「需确认/轻关」档位切换。
- Tagline (EN): A semi-modal sheet: a mask-backed panel anchored to a viewport edge (bottom/side) hosting a scoped task closely related to the current context; dismissed by swipe-down or a button, expanded in detent steps, with mask strength following the confirm / light-dismiss mode.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| dismissMode | enum: modal · dismissible | dismissible |
| side | enum: center · bottom · left · right | bottom |
| detent | enum: collapsed · half · full | half |
| cornerRadius | dimension · px | 16px |
| overlayDim | number | 0.45 |
| backdropBlur | dimension · px | 8px |

## 适用场景 / When to use

- scoped 子任务(iOS HIG 语义):sheet 承载与当前上下文紧密相关的局部任务——表单分步、邮件撰写半屏页单、地图地点详情 / Scoped tasks (the iOS HIG sense): the sheet hosts work closely related to the current context — form steps, a half-screen mail compose, a map place card
- 筛选/排序面板:底部锚 + 半档 detent,确认后收起;配合 dismissible 档点遮罩即走 / Filter/sort panels: bottom anchor + half detent, collapsed on confirm; pair with the dismissible tier so a scrim tap leaves
- 详情侧览/并行对照:侧锚 side sheet(同格 drawer 方言),列表与详情横向并存 / Detail side-views / side-by-side reading: a side-anchored side sheet (the same-cell drawer dialect), list and detail coexisting horizontally
- 媒体/播放控制条:collapsed 小条档渐进披露,上拉/换档展开——detents 是 sheet 独有的档位语言 / Media / playback control bars: a collapsed tier for progressive disclosure, drag up or switch tiers — detents are a vocabulary sheets own

## 何时不用 / When not to use

- 需要完整工作区或超两屏的长任务——开页面或全屏形态,别把 sheet 拉成半个应用(半档之外的假档位) / Full-workspace or two-screen-plus tasks — open a page or a full-screen form; do not stretch a sheet into half an app
- 必须处理的强确认/不可恢复操作——用 alert-dialog(禁遮罩点击与轻关);可下滑关闭的页单留不住这类决策 / Forced confirmations / irreversible actions — use an alert-dialog (scrim taps and light dismiss disabled); a swipe-away sheet cannot hold such decisions
- 非模态常驻导航侧栏——那是 overlay ②-③-③ 格的 navigation drawer(停靠侧板,具备窗口构,归窗口家族),不是带遮罩的半模态 side sheet / Non-modal persistent navigation rails — that is the overlay ②-③-③ navigation drawer (a docked panel with window framing, filed under the window family), not a masked semi-modal side sheet
- 轻量提示/自动消失的消息——用 toast;半模态遮罩对一句话提示开销过大,且阻断了下层 / Light hints / auto-dismissing messages — use a toast; a semi-modal scrim is overkill for one line and blocks the layer below

## 来源 / Sources

- https://m3.material.io/components/bottom-sheets/overview
- https://developer.apple.com/design/human-interface-guidelines/sheets
- https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
- https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/backdrop-filter
