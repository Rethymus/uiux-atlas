# Scroll-Aware Nav / 滚动感知页头

- 页面 / Page: /uiux-atlas/motion/scroll-aware-nav/
- English page: /uiux-atlas/en/motion/scroll-aware-nav/
- 本页 / This file: /uiux-atlas/motion/scroll-aware-nav/index.md
- DTCG tokens: /uiux-atlas/motion/scroll-aware-nav/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/motion/scroll-aware-nav.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: motion 动效与微交互 / Motion
- 来源体系 / System: 社区流派 / Community
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 滚动感知导航 · 自动隐藏页头 · Hide on Scroll · Header Shrink · Headroom
- 简介 / Tagline: 页头随滚动意图变形:下行越过阈值就收缩并材质化(背景模糊 + 1px 边界线),滚回阈值(2px)以内即恢复;激进变体是下行藏、上行显——方向即意图,页头始终为内容让路。
- Tagline (EN): The header bends to scroll intent: scrolling down past a threshold shrinks it and turns its surface to glass (backdrop blur plus a 1px edge line), and scrolling back within the threshold (2px) restores it; the aggressive variant hides on the way down and reappears on the way up — direction is intent, and the header always yields to content.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| mode | enum: shrink · materialize · hide | materialize |
| threshold | dimension · px | 2px |
| tolerance | dimension · px | 8px |
| collapsedHeight | dimension · px | 48px |
| blur | dimension · px | 16px |
| duration | dimension · ms | 200ms |

## 适用场景 / When to use

- 长文档与文档站的常驻页头:滚动后收缩并材质化,把纵向空间还给内容,同时保持导航可达 / Long-document and documentation-site headers: shrink and materialize once scrolled to hand vertical space back to content while keeping navigation reachable
- 阅读型长页需要沉浸时,用隐藏显形换回整屏——必须配上行即显与焦点强制显形 / Immersion-focused long reading pages trade the header for a full screen with hide-on-scroll — upward scroll must reveal at once and focus must force it visible
- 深浅内容混排的页面:材质化后的模糊底比固定实底更安静,边界线只在滚动后存在 / Pages mixing dark and light content: a blurred material reads quieter than a fixed solid bar, and the edge line exists only after scrolling
- 视口紧张的单页应用:收缩后的页头仍保留站点标识与主导航入口 / Viewport-starved single-page apps: a shrunken header still keeps the site mark and the main navigation entry

## 何时不用 / When not to use

- 主导航随滚动整体消失却没有焦点强制显形——键盘用户会把焦点送进看不见的区域(23b 候选 9 红线) / A main nav that vanishes on scroll with no focus-forced reveal — keyboard users would tab into an invisible region (23b candidate 9 red line)
- 容差为 0 还开隐藏显形:任意 1px 抖动都可能翻转状态(Headroom 官方默认即 0,需显式调高) / Hide-on-scroll with tolerance 0: every 1px jitter can flip the state (Headroom's official default is 0, raise it explicitly)
- 把页头形变当作导航动作本身:收缩是状态提示,「回到顶部」等确定操作要另有入口 / Treating header morphing as the navigation action itself: shrinking is a state cue, deterministic actions like back-to-top need their own control
- 锚点跳转后页头盖住目标标题——给滚动容器补 scroll-padding-top,让定位落点避开页头 / Anchored targets hidden under the header after a jump — add scroll-padding-top to the scroll container so the landing point clears the header

## 来源 / Sources

- https://unpkg.com/headroom.js@0.12.0/dist/headroom.js
- https://developer.apple.com/design/human-interface-guidelines/tab-bars
