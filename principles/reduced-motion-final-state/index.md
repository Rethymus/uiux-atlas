# Reduced-Motion Final State / 减动效终态

- 页面 / Page: /uiux-atlas/principles/reduced-motion-final-state/
- English page: /uiux-atlas/en/principles/reduced-motion-final-state/
- 本页 / This file: /uiux-atlas/principles/reduced-motion-final-state/index.md
- DTCG tokens: /uiux-atlas/principles/reduced-motion-final-state/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/principles/reduced-motion-final-state.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: principles 交互法则 / Principles
- 来源体系 / System: 社区流派 / Community
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 安静模式终态 · reduce-motion 终态呈现 · 站内播放开关 · 减动效空白页问题
- 简介 / Tagline: 系统开了「减少动态效果」的用户常拿到空白页:动画停在 opacity 0 的首帧。正确做法是 reduce 下呈现终态而非首帧、用 role=status 明示发生了什么、再提供不改系统设置的站内「播放」开关。
- Tagline (EN): Users with the OS 'reduce motion' setting often get a blank page: animations freeze at an opacity-0 first frame. The correct recipe: under reduce show the final state, not the first frame, say so via role=status, and offer an in-site Play switch that never touches the system setting.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| simulate | enum: system · reduce · motion | system |
| override | enum: auto · play | auto |
| staggerMs | dimension · ms | 120ms |
| durationMs | dimension · ms | 600ms |

## 适用场景 / When to use

- 一切「动画即入场」的页面:hero 飞入、卡片升腾、看板铺开——reduce 下必须呈现排好的终态,而不是 opacity 0 的首帧 / Every page where animation IS the entrance — flying heroes, rising cards, spreading boards — must render the composed final state under reduce, not an opacity-0 first frame
- 动画演示站 / 教学页:提供站内「播放」开关,让 reduce 用户不必改系统设置也能看动效 / Animation demo / teaching sites: provide an in-site Play switch so reduce users can watch motion without touching their system settings
- reduce 生效时的用户告知:role=status 一句话说明「已按你的偏好呈现终态」,消灭「页面坏了」的错觉 / When reduce is in effect, tell the user: one role=status line — 'showing the final state per your preference' — kills the 'is this page broken?' illusion

## 何时不用 / When not to use

- reduce 分支只写 animation: none——元素冻结在关键帧起点(opacity 0 / transform 偏移),这就是空白页的成因 / Writing only animation: none in the reduce branch — elements freeze at the keyframe start (opacity 0 / offset transforms); that is how blank pages are manufactured
- 终态只靠 JS 判断:matchMedia 在 JS 失效/未执行时救不了场;终态样式必须写在 CSS reduce 分支里 / Trusting JS alone for the final state: matchMedia can't help when JS fails or never runs; final-state styles must live in the CSS reduce branch
- 站内播放开关悄悄改写系统偏好或 localStorage 全局默认——覆盖只发生在站内会话,系统设置一个比特都不动 / Letting the in-site Play switch quietly rewrite the system preference or a global localStorage default — the override lives in the in-site session only and never touches the system setting
- 把「呈现终态」当成「删掉动效」:动画承载的叙事(步骤点亮、方向暗示)在 reduce 下应有信息等价物,不是静默缺失 / Treating 'show the final state' as 'delete the motion': any narrative the animation carries (step lighting, direction cues) needs an information-equivalent under reduce, not a silent gap

## 来源 / Sources

- https://news.ycombinator.com/item?id=48982148
- https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion
