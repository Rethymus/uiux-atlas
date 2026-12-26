# Magic Line Indicator / 指针跟随滑移指示器

- 页面 / Page: /uiux-atlas/components/magic-line/
- English page: /uiux-atlas/en/components/magic-line/
- 本页 / This file: /uiux-atlas/components/magic-line/index.md
- DTCG tokens: /uiux-atlas/components/magic-line/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/magic-line.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: 社区流派 / Community
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: MagicLine · 魔法线 · sliding nav indicator · 悬停跟随下划线 · 滑移指示线
- 简介 / Tagline: 一枚常驻指示线在导航项之间滑移:悬停时去预览所经的项,离开时回到当前项(回巢)——只动 transform/opacity,无 JS 时该元素根本不存在。
- Tagline (EN): One persistent indicator line glides between nav items: it previews whichever item you hover and returns to the current item (the nest) when you leave — transform/opacity only, and without JS the element never exists at all.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| thickness | dimension · px | 2px |
| color | color · hex | #fe4902 |
| hoverOpacity | number | 0.4 |
| duration | number · ms | 250ms |
| easing | cubicBezier | cubic-bezier(0, 0, 0, 1) |
| morph | enum: underline · pill | underline |
| engine | enum: transition · lerp | transition |
| settle | enum: nest · sticky | nest |

## 适用场景 / When to use

- 链接密集的文档站页头:2px 线零新增空间,悬停预览不改布局,离开回巢——23b §五对本站 1440 宽 11 枚链接页头的逐式裁决里唯一零风险的增强 / Link-dense documentation headers: a 2px line adds no space, hover preview never changes layout, and it returns to the nest — the only zero-risk enhancement in 23b §5's item-by-item verdict for this site's 11-link header at 1440
- 当前项 + 悬停预览共用一枚线:预览 40% 透明度、当前项 100%,两种语义靠透明度互补而不靠两条线 / Current item and hover preview share one line: preview at 40% opacity, current item at 100% — the two meanings are told apart by opacity rather than by two separate lines
- 需要「扫过即预览」的横向导航:lerp 档用一阶逐帧插值让线滞后追随指针,连续扫过 3 枚以上链接时保持平滑跟进(无过冲、无速度状态,仅借 23b「墨线惯性接力」的连续跟随意象) / Horizontal navigation that benefits from sweep-to-preview: the lerp mode uses first-order per-frame interpolation to trail the pointer smoothly when sweeping across 3+ links (no overshoot or velocity state — only borrowing the continuous-follow imagery of 23b's "ink-line inertia relay")
- 窄屏或触屏:悬停预览自动关闭,线退化为普通的选中态滑移指示器(与 components/tabs 的 ink bar 同形) / Narrow or touch screens: hover preview switches off automatically and the line degrades to a plain selected-state sliding indicator (same form as the ink bar in components/tabs)

## 何时不用 / When not to use

- 让指示线进入悬停命中链——线必须 pointer-events: none 且压在链接层之下,否则「悬到线上→线逃走→线回来」无限振荡(原文专门解决的问题) / Letting the line enter the hover hit chain — it must be pointer-events: none and sit beneath the link layer, otherwise "hover the line → it flees → it comes back" oscillates forever (the exact problem the original article solves)
- 用 left/width 做逐帧动画——原文的 jQuery .animate({left,width}) 是 2010 年的写法,现代实现只动 transform/opacity / Animating left/width frame by frame — the original jQuery .animate({left,width}) is a 2010 idiom; modern implementations animate transform/opacity only
- 把线当作选中态的唯一载体——选中必须同时有 aria-selected/aria-current 与可读的文字样式 / Making the line the sole carrier of selection — selection must also ride on aria-selected/aria-current and a readable text style
- 字体加载或容器变化后不重算位置宽度——线的 left/width 是测量值,必须随 ResizeObserver 重新测量 / Skipping re-measurement after font load or container changes — the line's left/width are measured values and must be re-measured via ResizeObserver

## 来源 / Sources

- https://css-tricks.com/jquery-magicline-navigation/
- https://www.w3.org/WAI/ARIA/apg/patterns/tabs/
