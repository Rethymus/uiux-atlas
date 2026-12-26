# Tab Panel Shift / 标签面板共享轴过渡

- 页面 / Page: /uiux-atlas/motion/tab-panel-shift/
- English page: /uiux-atlas/en/motion/tab-panel-shift/
- 本页 / This file: /uiux-atlas/motion/tab-panel-shift/index.md
- DTCG tokens: /uiux-atlas/motion/tab-panel-shift/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/motion/tab-panel-shift.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: motion 动效与微交互 / Motion
- 来源体系 / System: 组件库 / Component Lib
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: Tab Pane Slide · 标签面板滑移 · 面板切换动效 · Shared-axis Tab Transition · TabPane Motion
- 简介 / Tagline: 切换标签时,新面板带着方向位移进场:横排标签沿横向、纵排沿纵向,新面板从新标签所在的一侧滑入 60px 并淡入——轴运动把「平级内容切换」读成空间关系。
- Tagline (EN): When a tab changes, the incoming panel enters with a directional shift: horizontal tabs shift horizontally, vertical tabs vertically — the new panel slides in 60px from the side the new tab sits on while fading in, so the axis motion reads a peer switch as a spatial relation.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| position | enum: top · left | top |
| axis | enum: follow · fixed · fade | follow |
| distance | dimension · px | 60px |
| duration | dimension · ms | 200ms |
| fade | number | 0 |

## 适用场景 / When to use

- 平级内容的标签切换(概览 / 规格 / 动效 / 键盘):轴向位移把「换了一页同级内容」讲清楚 / Peer-content tab switches (overview / spec / motion / keyboard): the axial shift says 'a peer page arrived' clearly
- 面板内容较轻、已预载的界面:200ms 的进场不会拖慢阅读节奏 / Interfaces with light, preloaded panels: a 200ms entry never slows the reading rhythm
- 与滑动指示条成对使用:指示条说「选中移到哪」,面板位移说「内容从哪来」,两处方向同轴 / Paired with a sliding indicator: the indicator says where selection moved, the panel shift says where content came from — both along one axis

## 何时不用 / When not to use

- 面板内容很大或含密集控件:位移会让整块内容晃动,Ant Design 官方默认关闭面板过渡正是这个态度(23b §2.1) / Large panels or dense controls: shifting makes the whole block sway — Ant Design shipping the pane transition off by default takes exactly this stance (23b §2.1)
- 斜向或与标签轴垂直的位移:方向必须沿标签轴,否则空间暗示与控件布局打架 / Diagonal or cross-axis displacement: direction must follow the tab axis, or the spatial cue fights the layout
- 用动画延迟内容的可达性:面板必须首帧即可交互,动画只在视觉层 / Letting animation delay accessibility: the panel must be interactive from the first frame, with motion purely visual
- reduced-motion 下照常位移:大平移是前庭触发源,应退为纯淡入 / Shifting as usual under reduced motion: large translation is a vestibular trigger and should degrade to a pure fade

## 来源 / Sources

- https://github.com/DouyinFE/semi-design/blob/main/packages/semi-foundation/tabs/animation.scss
- https://github.com/DouyinFE/semi-design/blob/main/packages/semi-ui/tabs/TabPane.tsx
- https://www.w3.org/WAI/ARIA/apg/patterns/tabs/
- https://ant.design/components/tabs-cn
