# Underline Draw / 下划线描画

- 页面 / Page: /uiux-atlas/motion/underline-draw/
- English page: /uiux-atlas/en/motion/underline-draw/
- 本页 / This file: /uiux-atlas/motion/underline-draw/index.md
- DTCG tokens: /uiux-atlas/motion/underline-draw/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/motion/underline-draw.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: motion 动效与微交互 / Motion
- 来源体系 / System: 社区流派 / Community
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 下划线绘制 · stroke-dashoffset draw · line drawing svg · 描边指示线 · 自绘下划线
- 简介 / Tagline: 换项时下划线像被笔画出来:旧线擦除、新线沿行进方向从无到有描画——SVG stroke-dashoffset 通路支持曲线与方向控制,无 SVG 时退化为 scaleX 直线通路。
- Tagline (EN): On a change the underline is drawn like a pen stroke: the old line erases while the new one draws itself in along the direction of travel — the SVG stroke-dashoffset route supports curves and direction control, degrading to a scaleX straight-line route without SVG.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| strokeWidth | dimension · px | 2px |
| color | color · hex | #1677ff |
| drawDuration | number · ms | 250ms |
| drawEasing | cubicBezier | cubic-bezier(0, 0, 0, 1) |
| relay | enum: sequential · parallel | sequential |
| path | enum: straight · wave · hand | straight |
| engine | enum: svg · scaleX | svg |
| replay | enum: every · once | every |

## 适用场景 / When to use

- 手绘风、编辑风、笔记风的页面导航:下划线像笔画出来,签名动效与内容气质同向 / Hand-drawn, editorial or note-style page navigation: the underline is drawn like a pen stroke, pointing the same way as the content's character
- 当前项首次出现时描画一次(replay=once):给出「你在这里」的签名感,又不在高频跳转里累积等待 / Draw once when the current item first appears (replay=once): the "you are here" signature without accumulating waits on frequent traversal
- 曲线下划线与方向叙事:波浪/手绘路径,描画方向跟随行进方向(向右走从左端起笔,向左走从右端起笔) / Curved underlines and direction narrative: wave/hand-drawn paths whose draw direction follows travel (rightward travel starts from the left end, leftward from the right)
- 键盘换项的焦点反馈(23b 签名巧思「focus 即描画」):焦点变化与描画同源,读屏听到的 aria-selected 变化与视觉严格同步 / Focus feedback for keyboard changes (23b signature craft "focus draws"): the focus change and the drawing share one source, so the aria-selected change a screen reader announces is strictly in sync with the visuals

## 何时不用 / When not to use

- 高频跳转的页头每次切换都描画:150–300ms 的描画耗时累积成等待感(23b §五判为「可作当前项签名,不宜每次切换」) / Drawing on every change in a frequently traversed header: 150–300ms of drawing accumulates into waiting (23b §5: "usable as the current item's signature, not on every change")
- 把描画当作选中态的唯一载体——选中必须同时有 aria-selected 与可读的文字样式 / Making the drawing the sole carrier of selection — selection must also ride on aria-selected and a readable text style
- 大面积路径描画:stroke-dashoffset 触发重绘而非合成,只适合指示器尺寸的小路径 / Drawing large-area paths: stroke-dashoffset causes repaints rather than compositing — keep it to indicator-sized paths
- 默认态隐藏线条:选中项的下划线在无 JS 环境必须仍可见为静态选中标记(不可默认隐藏,同站内 icons/icon-motion 的 dash 纪律) / Hiding lines by default: without JS the selected item's underline must still show as a static marker (never hidden by default — the same dash discipline as the site's icons/icon-motion)

## 来源 / Sources

- https://jakearchibald.com/2013/animated-line-drawing-svg/
- https://www.w3.org/WAI/ARIA/apg/patterns/tabs/
