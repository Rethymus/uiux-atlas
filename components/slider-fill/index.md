# Native Slider Fill Injection / 原生滑杆·填充注入

- 页面 / Page: /uiux-atlas/components/slider-fill/
- English page: /uiux-atlas/en/components/slider-fill/
- 本页 / This file: /uiux-atlas/components/slider-fill/index.md
- DTCG tokens: /uiux-atlas/components/slider-fill/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/slider-fill.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: Web 标准 / Web Standard
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 原生滑杆 · range 填充 · slider fill · CSS range input · accent-color range
- 简介 / Tagline: 不加一层额外 DOM:原生 <input type="range"> 经 appearance:none、分写供应商伪元素与单变量 --val 注入填充比例,再补 44px 触屏命中区与独立焦点环,成为全站可复用的零依赖滑杆底座。
- Tagline (EN): Zero extra DOM layers: style a native <input type="range"> with appearance:none, separate vendor pseudo-elements, and a single --val fill ratio — plus a 44px touch target and independent focus ring as a zero-dependency slider baseline.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| trackHeight | dimension · px | 4px |
| thumbSize | dimension · px | 20px |
| fillColor | color · hex | #1677ff |
| fillStyle | enum: solid · wave · accent | solid |
| showTicks | enum: off · on | off |

## 适用场景 / When to use

- 参数调节面板与设置项:无需引入第三方组件库,一行 --val 注入即可让原生滑杆获得填充进度与主题配色 / Parameter panels and settings: one --val injection upgrades native range inputs with filled progress and theme tinting at zero dependency cost
- 连续数值调节(音量、亮度、透明度、模糊半径等,WinUI 建议可选值 ≥4 个再用滑杆) / Continuous adjustments (volume, brightness, opacity, blur radius — WinUI recommends sliders when there are ≥4 options)
- 需要原生表单序列化、自动键盘导航与读屏兼容的轻量表单控件 / Lightweight form controls requiring native form submission, keyboard handling, and screen-reader support out of the box

## 何时不用 / When not to use

- 把滑杆当进度条使用(WinUI 明令禁止:只读进度用 <progress> 或 Progress 组件) / Using a slider as a progress indicator (WinUI forbids this — use <progress> for read-only progress)
- 选项少于 4 个的离散选择(WinUI 建议改用 Radio Group) / Discrete choices with fewer than 4 options (WinUI recommends radio buttons instead)
- 逗号合并 ::-webkit-slider-thumb 与 ::-moz-range-thumb——任一引擎不认识对方伪元素会整条丢弃规则(CSS-Tricks) / Comma-merging ::-webkit-slider-thumb and ::-moz-range-thumb — each engine discards the whole rule on an unknown pseudo-element (CSS-Tricks)
- 仅靠 4px 轨道与 10px 拇指作为点击区域——触屏手指极易漏点,须用外层 input 高度补足 ≥24px(建议 40–44px)命中区 / Leaving a 4px track and 10px thumb as the sole hit area — touch users miss easily; expand the input height to ≥24px (40–44px recommended)

## 来源 / Sources

- https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/range
- https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/accent-color
- https://css-tricks.com/styling-cross-browser-compatible-range-inputs-css/
- https://raw.githubusercontent.com/material-components/material-web/main/tokens/versions/v0_192/_md-comp-slider.scss
- https://ant.design/components/slider
- https://www.w3.org/WAI/ARIA/apg/patterns/slider/
- https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
