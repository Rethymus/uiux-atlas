# Interstitial / 全屏插页

- 页面 / Page: /uiux-atlas/components/interstitial/
- English page: /uiux-atlas/en/components/interstitial/
- 本页 / This file: /uiux-atlas/components/interstitial/index.md
- DTCG tokens: /uiux-atlas/components/interstitial/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/interstitial.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: 社区流派 / Community
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 全屏插页 · 插页式广告 · 开屏插页 · interstitial · interstitial ad · app open ad · splash interstitial
- 简介 / Tagline: 全屏插页:广告/开屏域的全屏接管形态,倒计时归零或跳过即走——倒计时进度与跳过钮是它的两条关闭通道;25a 特例格(①-②-①)收录以证明矩阵容纳非常规形态,行业惯例词、无库方言。同族全屏接管划界:灯箱(①-④-②)靠媒体翻页前进,会话超时框(①-③-①)是居中框里的安全倒计时,插页是整屏的行业暂驻。
- Tagline (EN): The full-screen interstitial: the ad/splash domain's fullscreen takeover, leaving on timeout zero or skip — countdown progress and the skip button are its two close channels; admitted as a 25a special-case cell (①-②-①) proving the matrix accommodates non-library forms, an industry-convention word with no library dialects. Takeover-family boundary: the lightbox (①-④-②) advances by paging media, the session-timeout dialog (①-③-①) is a security countdown inside a centered box, the interstitial is an industry transient that owns the whole screen.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| dismissAfter | number · s | 5s |
| skipFrom | number · % | 50% |
| showSkip | enum: after-delay · immediate · none | after-delay |
| contentType | enum: ad · onboarding · splash | ad |
| progressStyle | enum: bar · circular · none | bar |
| backdropColor | color · hex | #0c0c0f |

## 适用场景 / When to use

- 开屏品牌页/启动插页:应用冷启动的全屏占位 + 倒计时进主界面(splash 档);Apple HIG「Launching」是 launch screen 邻域的平台指针 / Launch brand page / open-screen interstitial: a fullscreen placeholder on cold start with a countdown into the app (splash tier); the Apple HIG "Launching" page is the platform pointer for the launch-screen neighborhood
- 活动营销插页:任务间隙的全屏广告位,倒计时 + 跳过钮(ad 档)——Google AdMob「Interstitial ads」指南是广告域纪律的指针 / Campaign marketing interstitial: a fullscreen ad slot between tasks with countdown + skip (ad tier) — the Google AdMob "Interstitial ads" guide is the pointer to ad-domain discipline
- 版本更新/新功能速览:单屏要点 + 倒计时(onboarding 档)——注意与步进式引导(onboarding wizard)划界:插页没有「下一步」 / Release notes / feature highlights: a single screen of highlights with a countdown (onboarding tier) — mind the boundary against stepped onboarding wizards: an interstitial has no 'next'
- 教学场景:同族全屏接管的三格划界——①-②-① 插页(超时/跳过关)、①-③-① 会话超时框(居中框里的安全倒计时)、①-④-② 灯箱(媒体翻页) / Teaching: the three-cell boundary of the fullscreen-takeover family — ①-②-① interstitial (timeout/skip close), ①-③-① session-timeout dialog (a security countdown inside a centered box), ①-④-② lightbox (media paging)

## 何时不用 / When not to use

- 页面级流程与表单(向导/结账)——那是 full-screen dialog(①-④-② 主行)的领地;插页的出口只有「等或跳」,承接不了逐步输入 / Page-level flows and forms (wizards, checkout) — that is full-screen dialog's territory (the ①-④-② primary row); an interstitial's only exits are 'wait or skip' and cannot carry stepwise input
- 必须显式决策的确认流(删除/支付)——用 alert-dialog(①-③-② 同格第二词,禁轻关);插页的自动关闭留不住不可逆操作 / Confirmation flows demanding an explicit decision (delete, pay) — use an alert-dialog (the ①-③-② same-cell second word, light dismiss disabled); an interstitial's auto-close cannot hold irreversible operations
- 步进式引导序列(多步 product tour)——那是 onboarding wizard(①-④-③ 持久模态序列)的领地;插页的引导变体是单屏暂驻,塞进多步就是劫持注意力 / Stepped onboarding sequences (multi-step product tours) — that is the onboarding wizard's territory (①-④-③ persistent modal sequence); the interstitial's onboarding variant is a single-screen transient, stuffing steps in becomes attention hijacking
- 轻量消息与操作反馈——用 toast(暂驻但不接管);全屏遮蔽对一句话提示开销过大,且阻断了下层 / Lightweight messages and operation feedback — use a toast (transient without takeover); a full-screen blockade is overkill for one line and cuts off the layer below

## 来源 / Sources

- https://developers.google.com/admob/android/interstitial
- https://developer.apple.com/design/human-interface-guidelines/launching
- https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/dialog_role
- https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/status_role
