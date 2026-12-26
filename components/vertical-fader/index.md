# Vertical Fader / 垂直推子

- 页面 / Page: /uiux-atlas/components/vertical-fader/
- English page: /uiux-atlas/en/components/vertical-fader/
- 本页 / This file: /uiux-atlas/components/vertical-fader/index.md
- DTCG tokens: /uiux-atlas/components/vertical-fader/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/vertical-fader.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: Web 标准 / Web Standard
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 垂直滑杆 · 调音台推子 · Vertical Slider · Mixer Fader · Vertical Range
- 简介 / Tagline: 基于现行标准 writing-mode: vertical-lr + direction: rtl 的零 JS 原生垂直推子:顶端恒为最大值(HIG/WinUI 双规范一致),显式声明 aria-orientation="vertical" 并隔离纵滚误触。
- Tagline (EN): A native vertical fader built on standard writing-mode: vertical-lr + direction: rtl: maximum sits at the top (matching both Apple HIG and WinUI), with explicit aria-orientation="vertical" and touch-scroll isolation.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| faderLength | dimension · px | 180px |
| trackWidth | dimension · px | 4px |
| writingMode | enum: vertical-lr · vertical-rl | vertical-lr |
| direction | enum: top-max · bottom-max | top-max |
| showScale | enum: right · left · off | right |

## 适用场景 / When to use

- 多通道音频混音台与均衡器:多枚垂直推子并排紧凑排布,通道增益高低一目了然 / Multi-channel audio mixers and EQs: parallel vertical faders pack densely and expose relative gain profiles at a glance
- 空间隐喻天然纵向的物理量:音量增益、温度计刻度、高度/海拔阈值调节 / Quantities with a natural vertical metaphor: gain levels, thermometer scales, or altitude thresholds
- 数据可视化侧边阈值过滤轴:紧贴纵坐标轴并列调整上下裁剪线 / Vertical threshold sliders seated right beside a chart's Y-axis

## 何时不用 / When not to use

- 置于可纵向滚动的长页面中且未隔离手势——WinUI 明确警示易与页面滚动冲突,移动端长页优先改用横向滑杆 / Inside vertically scrollable pages without touch isolation — WinUI warns of scroll-gesture clashes; prefer horizontal sliders on long mobile pages
- 仅写 writing-mode: vertical-lr 而不加 direction: rtl——导致「上小下大」违背 Apple HIG 与 WinUI 的垂直心智模型 / Setting bare writing-mode: vertical-lr without direction: rtl — puts minimum at the top, breaking both Apple HIG and WinUI conventions
- 继续依赖已废弃的 -webkit-appearance: slider-vertical 或 Firefox 私有属性 orient="vertical" / Relying on deprecated -webkit-appearance: slider-vertical or Firefox-only orient="vertical"

## 来源 / Sources

- https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/range
- https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/slider
- https://developer.apple.com/design/human-interface-guidelines/sliders
- https://www.w3.org/WAI/ARIA/apg/patterns/slider/
