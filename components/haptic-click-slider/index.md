# Haptic Click Slider / 触觉样脉冲与咔哒

- 页面 / Page: /uiux-atlas/components/haptic-click-slider/
- English page: /uiux-atlas/en/components/haptic-click-slider/
- 本页 / This file: /uiux-atlas/components/haptic-click-slider/index.md
- DTCG tokens: /uiux-atlas/components/haptic-click-slider/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/haptic-click-slider.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: Web 标准 / Web Standard
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 触觉咔哒滑杆 · Haptic Detent Slider · Vibrate Slider · 步进触觉反馈
- 简介 / Tagline: 滑杆跨越每个离散刻度时触发三级触觉降级链：硬件 navigator.vibrate(5) → 拇指 1.08× 视觉脉冲 + 可选短音咔哒 → 减动效下静态高对比落点。
- Tagline (EN): Fires a three-tier feedback chain on every discrete detent crossing: hardware navigator.vibrate(5) -> 1.08x visual thumb pulse + optional click tone -> static high-contrast detent under reduced motion.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| steps | number | 10 |
| vibrateMs | dimension · ms | 5ms |
| pulseScale | number | 1.08 |
| sound | enum: off · on | off |

## 适用场景 / When to use

- 移动端离散档位调节（音量、震动强度、滤镜档位、播放倍速） / Mobile discrete step controls (volume, intensity, filter levels, playback speed)
- 需要明确「卡进刻度」机械手感的自定义工具面板与音频推子 / Creative tool panels and audio faders that benefit from crisp mechanical detent feedback

## 何时不用 / When not to use

- 高密度连续取值（如 0–1000 无步进），过密触发会导致振动马达连成一片嗡鸣 / Fine continuous ranges (e.g. 0-1000) where rapid crossings blur hardware vibrations into a buzz
- 在页面加载或非用户交互回调里调用 navigator.vibrate（违反 sticky user activation） / Calling navigator.vibrate on load or outside user gestures (blocked by sticky user activation)

## 来源 / Sources

- https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate
- https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/slider
- https://www.w3.org/WAI/ARIA/apg/patterns/slider/
