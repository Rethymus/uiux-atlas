# Pointer Guide Expression / 指针向导表情

- 页面 / Page: /uiux-atlas/motion/pointer-guide-expression/
- English page: /uiux-atlas/en/motion/pointer-guide-expression/
- 本页 / This file: /uiux-atlas/motion/pointer-guide-expression/index.md
- DTCG tokens: /uiux-atlas/motion/pointer-guide-expression/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/motion/pointer-guide-expression.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: motion 动效与微交互 / Motion
- 来源体系 / System: 社区流派 / Community
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: Pointer Companion · Cursor Guide · 指针跟随角色 · 点击表情 · Pointer Guide
- 简介 / Tagline: 一个不拦截输入的指针向导:精细指针下平滑跟随,点击时只播放一次短表情;粗指针、reduced-motion、forced-colors 与录制模式自动关闭。
- Tagline (EN): A non-interactive pointer guide: smooth follow on fine pointers and one short expression per click; disabled on coarse pointers, reduced motion, forced colors and recorder mode.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| followMs | dimension · ms | 50ms |
| fadeInMs | dimension · ms | 100ms |
| expression | enum: pick · tune · pour | pick |
| size | dimension · px | 34px |
| enabled | enum: on · off | on |

## 适用场景 / When to use

- 品牌展示、创意作品集与交互标本页 / Brand showcases, creative portfolios and interaction specimen pages
- 需要一点点 delight,但用户仍以任务为中心的场景 / Moments that need a little delight while the user remains task-focused

## 何时不用 / When not to use

- 表单、支付、医疗与任何 precision 输入页面 / Forms, payments, healthcare and any precision-input page
- 无法提供关闭开关或会遮挡内容的页面 / Pages without an off switch or where the guide could cover content
- reduced-motion、forced-colors 与录制环境 / Reduced-motion, forced-colors and recorder environments

## 来源 / Sources

- https://developer.apple.com/design/human-interface-guidelines/pointing-devices
- https://developer.apple.com/design/human-interface-guidelines/motion
- https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events
- https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
