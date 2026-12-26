# M3 Navigation Pill / M3 导航栏活动指示器胶囊

- 页面 / Page: /uiux-atlas/components/m3-navigation-pill/
- English page: /uiux-atlas/en/components/m3-navigation-pill/
- 本页 / This file: /uiux-atlas/components/m3-navigation-pill/index.md
- DTCG tokens: /uiux-atlas/components/m3-navigation-pill/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/m3-navigation-pill.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: Material 3 / Material 3
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: M3 Navigation Bar · Material 3 导航栏 · active indicator · 活动指示器 · 底部导航栏
- 简介 / Tagline: M3 底部导航的选中标记不是文字变色,而是一枚 64×32 的全圆胶囊垫在 24px 图标后面——图标、胶囊、标签三件套;切换时胶囊在各自目的地原地展开收拢,从不跨目的地滑动。几何与角色色逐值复刻官方 Web token。
- Tagline (EN): In M3's bottom navigation the selection mark is not a text color but a fully round 64×32 pill seated behind the 24px icon — icon, pill and label as a set; on switch each pill unfolds and folds in place at its own destination and never travels. Geometry and role colors replicate the official Web tokens value by value.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| indicatorWidth | dimension · px | 64px |
| indicatorHeight | dimension · px | 32px |
| barHeight | dimension · px | 80px |
| motion | enum: standard · expressive | standard |
| labelProminent | enum: on · off | on |
| scheme | enum: light · dark | light |

## 适用场景 / When to use

- 移动端 / PWA 的底部主导航:若干同级目的地之间的高频切换(23b 候选 11) / Primary bottom navigation on mobile / PWAs: frequent switching among peer destinations (23b candidate 11)
- Android / Google 系产品的底部导航形态——Material 官方 specs 视频的 Web token 落地 / The bottom navigation of Android / Google products — the Web-token landing of Material's official specs
- 需要把选中反馈做成「色调层次 + 字重」而非高对比填色的克制界面 / Restrained interfaces that want selection feedback as a tonal layer plus weight rather than a high-contrast fill
- 与 pill-morph-tabs / slot-spring 对照:同是胶囊指示器,M3 在原位展开,后者跨槽位移动 / As a contrast to pill-morph-tabs / slot-spring: all are pill indicators, but M3 unfolds in place while those travel between slots

## 何时不用 / When not to use

- 把胶囊当成选中态的唯一载体——官方基线下它对容器的对比只有 1.13:1(亮色),必须另有图标色、字重与 aria-selected / Making the pill the sole carrier of selection — on the official baseline it is only 1.13:1 against the container (light), so icon color, weight and aria-selected must also carry it
- 给指示器套跨目的地的位移动画——官方形态是原位展开收拢;滑动式归 pill-morph-tabs 与 slot-spring / Animating the indicator across destinations — the official form unfolds in place; the traveling kind belongs to pill-morph-tabs and slot-spring
- 少于 3 个目的地使用导航栏——官方 guidelines 明文「Don't use a navigation bar for fewer than three destinations. Instead, use tabs.」(导航栏面向 3–5 个同等重要目的地,原文已于 2026-12-05 取得) / Using a navigation bar for fewer than three destinations — official guidelines: "Don't use a navigation bar for fewer than three destinations. Instead, use tabs." (navigation bars target 3–5 destinations of equal importance; the wording was obtained on 2026-12-05)
- 桌面宽屏全宽铺开——底部导航栏是移动端形态,宽屏应换成侧边导航(rail / drawer) / Stretching it full-width on desktop — the bottom bar is a mobile form; wide layouts should switch to a rail or drawer

## 来源 / Sources

- https://raw.githubusercontent.com/material-components/material-web/main/tokens/versions/v0_192/_md-comp-navigation-bar.scss
- https://m3.material.io/components/navigation-bar/overview
- https://m3.material.io/components/navigation-bar/guidelines
- https://github.com/material-components/material-web/tree/main/tokens/versions/latest/sass
- https://m3.material.io/styles/motion/easing-and-duration/tokens-specs
- https://www.w3.org/WAI/ARIA/apg/patterns/tabs/
