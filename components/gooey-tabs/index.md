# Gooey Tabs / Gooey 标签栏

- 页面 / Page: /uiux-atlas/components/gooey-tabs/
- English page: /uiux-atlas/en/components/gooey-tabs/
- 本页 / This file: /uiux-atlas/components/gooey-tabs/index.md
- DTCG tokens: /uiux-atlas/components/gooey-tabs/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/gooey-tabs.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: 社区流派 / Community
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: goo 标签栏 · 液态标签指示器 · gooey tab bar · gooey pagination · 液态拉丝指示器
- 简介 / Tagline: 把 goo 滤镜装进标签栏:指示胶囊在标签间滑移时与原位残滴、目标凝出的液滴粘连拉丝——丝断滴合,把「切换」读作液体的流动;文字层全程在滤镜之外、颜色不变。
- Tagline (EN): The goo filter moves into a tab bar: as the indicator pill slides between tabs it sticks to a shrinking residue and a droplet condensing at the target — thread, break, merge — so switching reads as flowing liquid; the text layer stays outside the filter and keeps one color.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| stdDeviation | number | 10 |
| duration | number · ms | 300ms |
| easing | cubicBezier | cubic-bezier(0.4, 0, 0.2, 1) |
| stretch | number | 1.5 |
| goo | enum: on · off | on |

## 适用场景 / When to use

- 内容区的标签组(如文档页「示例 / API」切换):小容器局部 goo,符合 Bebber 三诫(23b §五判定为合法宿主) / Tab groups inside content (e.g. Samples / API on a docs page): small-container local goo, honoring Bebber's three rules (23b §5 rates it a legal host)
- 分页器与步进指示:相邻圆点粘连成液态条(Bebber Gooey Pagination 一族) / Pagers and step indicators: neighboring dots stick into a liquid strip (the Bebber Gooey Pagination family)
- 品牌化导航的签名动效:需要把「切换」读成液体流动的展示型页面,且标签数量少、容器小 / Signature motion for branded navigation: showcase pages that want switching to read as liquid flow, with few tabs in a small container
- FAB 展开等小面积菜单:主按钮分裂出子按钮、膜颈相连(theme-goo-filter 条目的同族用例) / Small-area menus such as FAB expansion: child buttons split off the main one with connected necks (a sibling use case in the theme-goo-filter entry)

## 何时不用 / When not to use

- 全宽页头导航(长条、十余枚链接):违反「小容器局部 goo」并需要出血区——23b §五对页头 goo 判定为否决 / Full-width header navigation (long strips with a dozen links): breaks 'small-container local goo' and needs bleed room — 23b §5 rejects goo for the site header
- 大面积使用(整屏背景、长列表):全屏 goo 每帧重算整条滤镜链,滚动内容上更甚(原文性能告诫) / Large areas (full-screen backdrops, long lists): a full-screen goo recomputes the whole filter chain every frame, worse over scrolling content (the article's performance caveat)
- 把滤镜直接加在会动的元素上——要加在容器上,且容器留出血区,否则边缘出 artifacts(原文三诫) / Putting the filter on the moving elements — it goes on the container, with a bleed area, or edges artifact (the article's three rules)
- 把文字层放进滤镜容器:阈值晕会把字形轮廓发胖,可读性下降——文字放兄弟层 / Putting the text layer inside the filter container: the thresholded halo fattens glyph outlines and hurts legibility — keep text in a sibling layer
- 把 goo 挂到 ::view-transition-* 伪元素上求液态揭示:S5 实证滤镜被忽略 / Hanging goo on ::view-transition-* pseudo-elements for liquid reveals: S5 proved filters are ignored there

## 来源 / Sources

- https://css-tricks.com/gooey-effect/
- https://css-tricks.com/shape-blobbing-css/
- https://www.w3.org/WAI/ARIA/apg/patterns/tabs/
