# Picture-in-Picture / 画中画堆叠小窗

- 页面 / Page: /uiux-atlas/components/picture-in-picture/
- English page: /uiux-atlas/en/components/picture-in-picture/
- 本页 / This file: /uiux-atlas/components/picture-in-picture/index.md
- DTCG tokens: /uiux-atlas/components/picture-in-picture/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/picture-in-picture.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: Web 标准 / Web Standard
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: PiP · 画中画 · Document PiP · Compact Overlay · CompactOverlay presenter · 悬浮小窗 · 堆叠小窗 · always-on-top 小窗
- 简介 / Tagline: 把正在播放的媒体或工作面板缩为悬浮小窗、叠在宿主内容之上:主区让位、四角停靠、始终置顶、随时返回——Web 的 Document PiP API 与 OS 的 compact overlay 是同一形态;demo 真实/模拟双路径都能教。
- Tagline (EN): Shrink the playing media or working panel into a mini window stacked over host content: the main area yields, the window docks to a corner, stays on top and returns on demand — the Web's Document PiP API and the OS compact overlay are one form; the demo teaches both the real and simulated paths.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| pipPath | enum: auto · simulated | auto |
| size | enum: small · medium · large | medium |
| width | dimension · px | 400px |
| aspectRatio | enum: 16:9 · 4:3 · free | 16:9 |
| position | enum: topLeft · topRight · bottomLeft · bottomRight | bottomRight |
| cornerGap | dimension · px | 16px |
| alwaysOnTop | enum: force · auto | force |
| returnBehavior | enum: auto-return · ask | auto-return |

## 适用场景 / When to use

- 视频站边看边逛:详情页滚到评论区/相关推荐时点「悬浮播放」,主区播放器缩为一行,小窗钉在角落继续播——Document PiP 与系统 PiP 的主战场 / Watch-while-browsing on video sites: scrolling into comments or recommendations, the viewer hits Float, the main player collapses to one line and the mini window keeps playing pinned in a corner — the home turf of Document PiP and system PiP
- 会议/直播伴行:文档或表格工作时把画面缩为角落小窗,始终置顶不被宿主内容遮挡(compact overlay 语义) / Meeting / livestream sidecar: shrink the feed to a corner window while working in docs or sheets, always on top and never occluded by host content (compact-overlay semantics)
- 面板画中画:把调色器、歌词、字幕面板缩为 free 档小窗随内容自适应——Document PiP 可承载任意 DOM,不限于视频 / Panel-in-picture: shrink a color picker, lyrics or subtitle panel into a free-tier window that sizes to its content — Document PiP hosts arbitrary DOM, not just video
- 教学场景:用模拟路径把「置顶 z 关系、四角停靠、返回语义」拆成可见实验,不依赖浏览器支持程度 / Teaching: use the simulated path to break 'on-top z-order, corner docking, return semantics' into visible experiments independent of browser support

## 何时不用 / When not to use

- 把 PiP 当模态层用:它无遮罩、不困焦、可长期共存——必须处理的信息请走模态对话框,两者是浮层家族的两极 / Using PiP as a modal layer: it has no mask, no focus trap and is meant to coexist long-term — for must-handle information use a modal dialog; the two are opposite poles of the overlay family
- 往小窗里塞必须完整通读的内容:PiP 的定义即「缩为悬浮小窗」,窄窗里要求通读等于制造滚动监狱 / Stuffing must-read-in-full content into the window: PiP is by definition 'shrunk to a mini window' — demanding full reading in a narrow window manufactures a scroll prison
- 模拟实现忘掉 z 序:普通 absolute 面板会被页面抬升内容盖住(auto 档反例),置顶必须显式 z-index 且与宿主抬升层同处一个层叠上下文 / Forgetting z-order in simulated implementations: a plain absolute panel gets covered by elevated host content (the auto counter-example); on-top needs an explicit z-index within the same stacking context as the host's elevated layers
- 在 Firefox 151 前 / Safari 上裸调 documentPictureInPicture.requestWindow 不做检测——直接抛错;必须先 "documentPictureInPicture" in window 再降级 / Calling documentPictureInPicture.requestWindow bare in pre-151 Firefox or Saffox / Safari without detection — it throws; gate on "documentPictureInPicture" in window and degrade first

## 来源 / Sources

- https://developer.mozilla.org/docs/Web/API/Document_Picture-in-Picture_API
- https://developer.mozilla.org/en-US/docs/Web/API/Picture-in-Picture_API
