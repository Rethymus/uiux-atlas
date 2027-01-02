# Pill Morph Tabs / 共享元素胶囊指示器

- 页面 / Page: /uiux-atlas/components/pill-morph-tabs/
- English page: /uiux-atlas/en/components/pill-morph-tabs/
- 本页 / This file: /uiux-atlas/components/pill-morph-tabs/index.md
- DTCG tokens: /uiux-atlas/components/pill-morph-tabs/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/pill-morph-tabs.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: Web 标准 / Web Standard
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 胶囊 morph 标签 · 共享元素指示器 · view-transition pill · layoutId pill morph · 胶囊指示器
- 简介 / Tagline: 选中胶囊是一枚共享元素:旧标签上的胶囊与新标签上的胶囊是同一个名字,过渡引擎自动补间位置与尺寸——胶囊在两个不等宽的标签之间 morph。拆成左圆帽、中段矩形、右圆帽三片命名,圆帽全程正圆。
- Tagline (EN): The selected pill is a shared element: the pill on the old tab and the one on the new tab answer to the same name, so the transition engine tweens position and size — the pill morphs between two tabs of different widths. Split into a left cap, a middle rectangle and a right cap, each named, the caps stay perfectly round.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| engine | enum: vt · flip · transition | vt |
| duration | number · ms | 300ms |
| easing | cubicBezier | cubic-bezier(0.4, 0, 0.2, 1) |
| shape | enum: full · large · medium · small · none | full |

## 适用场景 / When to use

- 不等宽标签之间的选中指示:胶囊随标签宽度伸缩,是共享元素过渡最经典的宿主(23b 候选 5) / Selection between tabs of different widths: the pill stretches with each tab's width — the classic shared-element host (23b candidate 5)
- SPA 的标签页 / 分段控件切换:内容随同一过渡更新,空间连续感强 / SPA tab and segmented-control switching: content updates inside the same transition for strong spatial continuity
- 引擎可降级的场景:新浏览器走 View Transitions,其余走 FLIP,轨迹一致 / Situations that need a degradable engine: new browsers get View Transitions, the rest get FLIP, same trajectory
- 把选中形变作为选中反馈语义(与 M3 Expressive button group「选中→变形」同语义,23b 候选 5) / Using the selection morph as selection feedback — the same semantics as the M3 Expressive button group's 'selected → reshape' (23b candidate 5)

## 何时不用 / When not to use

- 给多个元素同名 view-transition-name——过渡整体被跳过(官方唯一性警告) / Giving several elements the same view-transition-name — the whole transition is skipped (official uniqueness warning)
- 在过渡回调里做超长异步等待——官方建议 100ms 内(字体就绪用 Promise.race 限时) / Long async waits inside the transition callback — keep it within 100ms per the official docs (time-box font readiness with Promise.race)
- 把过渡当关键信息载体——不支持或 reduce 的环境必须能无过渡完成同一操作 / Treating the transition as a carrier of key information — unsupported or reduced-motion environments must complete the same action without it
- 把单枚胶囊整体命名又要求圆帽不变形——默认快照保长宽比、胶囊高度在补间中不守恒,给快照设 height: 100% 又出椭圆;要两全就拆片命名 / Naming a single whole pill while demanding round caps — the default snapshots keep their aspect ratio so the pill loses height mid-tween, and height: 100% on the snapshots brings ellipses; split into named pieces to get both

## 来源 / Sources

- https://developer.chrome.com/docs/web-platform/view-transitions/same-document
- https://www.w3.org/WAI/ARIA/apg/patterns/tabs/
- https://m3.material.io/styles/shape/corner-radius-scale
