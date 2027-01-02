# Wheel Picker / 拾取轮 Wheel Picker

- 页面 / Page: /uiux-atlas/components/wheel-picker/
- English page: /uiux-atlas/en/components/wheel-picker/
- 本页 / This file: /uiux-atlas/components/wheel-picker/index.md
- DTCG tokens: /uiux-atlas/components/wheel-picker/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/wheel-picker.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: Apple HIG / Apple HIG
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 滚轮选择器 · 3D 滚轮 · iOS Wheel Picker · Cylindrical Picker · Scroll Wheel
- 简介 / Tagline: 3D 圆柱排布的惯性滚轮拾取器:每项按 rotateX + translateZ 绕柱面展开,指针甩动经指数衰减吸附到中心高亮槽,同时承接 APG Slider 键盘路径。
- Tagline (EN): A 3D cylindrical inertia wheel picker: items arrange around a cylinder via rotateX + translateZ, pointer flicks decay exponentially to snap into the centered highlight slot, paired with full APG Slider keyboard access.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| itemHeight | dimension · px | 40px |
| visibleRows | enum: 3 · 5 · 7 | 5 |
| minuteStep | enum: 15 · 5 · 1 | 15 |
| loop | enum: on · off | on |
| maskOpacity | number | 0.8 |

## 适用场景 / When to use

- 周期或小基数有序离散值:时钟分钟(整除 60 的 0/15/30/45)、小时、月份、提醒提前量 / Cyclic or compact ordered sets: clock minutes (divisors of 60 like 0/15/30/45), hours, months, reminder lead times
- 移动端底部抽屉单手拨选:拇指短距甩动即可跨过多档并停在中心对齐线 / One-handed mobile bottom-sheet picking: a short thumb flick crosses multiple stops and settles onto the center line
- 需要同时浏览前后邻项上下文的选择:中心行上下各露 1–3 行,无需反复展开下拉 / Selections benefiting from neighbor context: 1–3 visible rows above and below the active value without opening a menu

## 何时不用 / When not to use

- 无顺序关系或超长列表(如 200 个国家/城市)——无搜索过滤时滚轮效率远低于 Combobox / Unordered or very long lists (e.g. 200 countries) — without search filtering, a wheel is far slower than a combobox
- 桌面端表单高频精确录入——键入数字或原生 select 比拖拽 3D 滚轮更快、更省鼠标行程 / High-frequency desktop numeric entry — direct typing or a native select beats dragging a 3D wheel
- 只提供触摸拖拽而遗漏键盘方向键与 Home/End——违反 Apple HIG「支持外接键盘」与 APG 键盘可达红线 / Pointer-only wheels missing arrow keys and Home/End — violates Apple HIG's external keyboard requirement and APG keyboard access

## 来源 / Sources

- https://developer.apple.com/design/human-interface-guidelines/pickers
- https://github.com/ncdai/react-wheel-picker
- https://www.w3.org/WAI/ARIA/apg/patterns/slider/
- https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
