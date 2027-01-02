# Lightbox / 全屏灯箱

- 页面 / Page: /uiux-atlas/components/lightbox/
- English page: /uiux-atlas/en/components/lightbox/
- 本页 / This file: /uiux-atlas/components/lightbox/index.md
- DTCG tokens: /uiux-atlas/components/lightbox/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/lightbox.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: Web 标准 / Web Standard
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 灯箱 · 图片灯箱 · 全屏灯箱 · image lightbox · photo lightbox · media lightbox · lightbox viewer
- 简介 / Tagline: 图片灯箱:媒体接管全屏并支持翻页的 web 惯例形态——深底压暗下层、媒体 contain/cover 适配、左右钮与 ←→ 翻页、Esc/关闭钮显式关闭、计数器标位;与同格的 full-screen dialog(页面级流程)靠前进语义划界:灯箱只有「媒体翻页」一种前进方式。
- Tagline (EN): The image lightbox: a web-convention fullscreen media takeover with paging — a dark scrim dimming the layer below, contain/cover media fitting, arrow buttons and ←→ paging, explicit close via Esc / close button, and a position counter; bounded against its same-cell sibling full-screen dialog (page-level flows) by forward semantics: a lightbox has exactly one way forward — flipping through media.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| fitMode | enum: contain · cover | contain |
| backdropDim | number | 0.8 |
| revealScale | number | 0.72 |
| loop | enum: loop · stop | loop |
| showCounter | enum: on · off | on |
| maxWidth | dimension · px | 560px |

## 适用场景 / When to use

- 作品集/图库详情:缩略图墙点开全屏看大图,←→ 连续翻页,Esc 一键回到墙——灯箱的主战场 / Portfolio / gallery detail: tap a thumbnail, view fullscreen, ←→ to flip through, Esc back to the wall — the lightbox's home turf
- 电商商品图:contain 档保完整版式(服装平铺图不怕裁),cover 档做氛围头图;计数器标「第 2/6 张」 / E-commerce product images: contain keeps full layouts (flat-lay shots must not crop), cover for atmosphere heroes; the counter marks 'image 2 of 6'
- 文档/说明里的流程图与截图放大:媒体接管 + 键盘翻页,标注文字随题注可读 / Enlarging diagrams and screenshots inside docs: media takeover + keyboard paging, annotations readable via the caption
- 教学场景:同格 ①-④-② 里与 full-screen dialog 划界(媒体翻页 vs 页面级流程)、与画中画划界(全模态接管 vs 非模态悬浮) / Teaching: within cell ①-④-②, bound against full-screen dialog (media paging vs page-level flow) and against picture-in-picture (full-modal takeover vs non-modal floating)

## 何时不用 / When not to use

- 需要「下一步/上一步」走步的页面级流程(表单/向导/结账)——那是同格 full-screen dialog 的领地;灯箱的前进语义只有「翻到下一张媒体」 / Page-level flows that step through next/previous (forms, wizards, checkout) — that is same-cell full-screen dialog's territory; a lightbox's only forward semantics is 'next media'
- 必须处理才能继续的决策内容——灯箱是查看器不是确认流;强确认走 alert-dialog(禁轻关),灯箱的 Esc 一按就走 / Must-handle decision content — a lightbox is a viewer, not a confirmation flow; forced confirmations belong to alert-dialog (light dismiss disabled), while a lightbox leaves on one Esc
- 边看边逛的伴行观看——那是画中画(窗口家族,非模态悬浮置顶)的领地;灯箱是全模态接管,主区完全让位 / Watch-while-browsing sidecars — that is picture-in-picture's territory (window family, non-modal floating on top); a lightbox is a full-modal takeover, the main area yields entirely
- 往灯箱里塞长文/表单——媒体接管即「整屏只做一件事」,长内容开页面或走 sheet;塞进灯箱就是制造滚动监狱 / Stuffing long text or forms into the lightbox — media takeover means 'the whole screen does one thing'; long content opens a page or a sheet, stuffing it here manufactures a scroll prison

## 来源 / Sources

- https://developer.mozilla.org/docs/Web/CSS/Reference/Properties/object-fit
- https://developer.mozilla.org/docs/Web/Accessibility/ARIA/Reference/Roles/dialog_role
- https://developer.mozilla.org/docs/Web/API/KeyboardEvent/key
