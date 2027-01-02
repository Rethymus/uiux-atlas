# Jelly Thumb Slider / 果冻拇指(拖拽形变+弹簧回弹)

- 页面 / Page: /uiux-atlas/components/jelly-thumb/
- English page: /uiux-atlas/en/components/jelly-thumb/
- 本页 / This file: /uiux-atlas/components/jelly-thumb/index.md
- DTCG tokens: /uiux-atlas/components/jelly-thumb/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/jelly-thumb.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: Apple HIG / Apple HIG
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 果冻拇指 · 挤压拉伸滑块 · squash and stretch thumb · spring slider thumb · liquid glass thumb
- 简介 / Tagline: 拖拽激活时拇指沿拖动轴挤压拉伸、松手按半隐式欧拉弹簧回弹;激活态可选叠加 Liquid Glass 近似材质,减动效下退回纯变色反馈。
- Tagline (EN): The thumb squashes and stretches along the drag axis while active and rebounds on a semi-implicit Euler spring on release — optionally shifting into a Liquid Glass web approximation while dragged, or dropping to instant color feedback under reduced motion.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| maxStretch | number | 0.15 |
| stiffness | number | 100 |
| damping | number | 10 |
| surface | enum: glass · solid | glass |

## 适用场景 / When to use

- 强调触感与直接操纵感的创意工具、音频/光影面板或媒体调节滑杆 / Creative tools, audio/lighting decks, or media controls where tactile direct manipulation adds clarity
- 需要明确区分「静止态」与「激活拖拽态」的单条焦点滑杆(Apple HIG 激活即强化交互语义) / Hero sliders needing clear visual distinction between resting and actively dragged states (Apple HIG active-emphasis semantics)
- 配合 motion/spring-integrator 展示阻尼比 ζ 对控件回弹手感的影响 / Demonstrating how damping ratio ζ shapes physical control feel alongside motion/spring-integrator

## 何时不用 / When not to use

- 高密度数据表单或高频批量调节面板——持续形变与过冲会制造视觉干扰(HIG 提示高频操作克制动效) / Dense forms or high-frequency batch controls — repeated squash-and-stretch overshoot creates visual fatigue
- 低阻尼(ζ<0.4)配超大拉伸(>0.25)——松手后来回晃动时间过长,削弱精确停靠信心 / Low damping (ζ<0.4) with excessive stretch (>0.25) — prolonged ringing undermines confidence in where the value landed
- 用 div 冒充滑杆丢弃原生 <input type="range">——会丢失原生表单提交、触屏手势与读屏默认角色 / Replacing <input type="range"> with a bare div — forfeits native form values, touch gestures, and implicit slider semantics

## 来源 / Sources

- https://developer.apple.com/design/human-interface-guidelines/materials
- https://developer.apple.com/design/human-interface-guidelines/sliders
- https://motion.dev/docs/react-transitions
- https://en.wikipedia.org/wiki/Semi-implicit_Euler_method
- https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion
- https://www.w3.org/WAI/ARIA/apg/patterns/slider/
