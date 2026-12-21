# 覆盖率报告|Apple HIG · Motion 清单(Apple Human Interface Guidelines · Motion)

> 源:https://developer.apple.com/design/human-interface-guidelines/motion(笔记 `out/design-study/v20/notes/hig-motion.md`,2026-12-14 取得)
> 取条口径:页面逐条加粗的准则(Best practices 2 条、Providing feedback 5 条、Leveraging platform capabilities 2 条、visionOS 6 条、watchOS 1 条),共 16 条;HIG 未给「转场模式」清单,以 Motion 页准则为准
> 状态只认词汇表:「已收录」= 有对应的 SKOS 概念;站内有条目而词汇未立词的记「待收录」,条目列在「站内条目」;「有据不收录」= 平台专有 / 实现细节,Web 词表不收,理由逐条给出。

**已收录 3 / 待收录 4 / 有据不收录 9 · 共 16 项;适用项(共 − 有据不收录 = 7)覆盖率 43%**

| # | 条目 | 状态 | 词汇概念 | 站内条目 | 说明 / 理由 |
|---|---|---|---|---|---|
| 1 | 有目的地加动效,支撑体验而不喧宾夺主(Add motion purposefully) | 待收录 | — | — | 原则类词条(动效克制),行为族未立词 |
| 2 | 让动效可选(Make motion optional) | 已收录 | `bh-reduced-motion` | `principles/reduced-motion-final-state` | 减弱动效纪律;「不得把动效作为传达重要信息的唯一方式」同归终态完整性 |
| 3 | 反馈动效遵循手势与预期(Feedback motion follows gestures and expectations) | 待收录 | — | — | 进出的方向对称(自上滑入就不该横着滑走)是状态族的判据,未立词 |
| 4 | 反馈动画求简短精确(Aim for brevity and precision) | 已收录 | `bh-duration-tokens` | `motion/m3-duration-tokens` | 时长档位 |
| 5 | 高频交互一般不加动效(Avoid motion on frequent interactions) | 待收录 | — | — | 原则类词条(动效浓度按频次),行为族未立词;与留给用户决定的「站点级默认动效浓度」相关 |
| 6 | 让人能取消动效(Let people cancel motion) | 已收录 | `bh-interruption-matrix` | `components/blocking-loading`<br>`components/ai-streaming-response` | 可打断转场全谱;感知实验 3(可打断偏好)是它的实测面 |
| 7 | 酌情使用带动画的符号(Consider using animated symbols) | 有据不收录 | — | — | SF Symbols 5 的符号动画是 Apple 平台专有能力,Web 无对应物;站内图标域另有动效面 |
| 8 | 游戏:各平台默认帧率 30–60fps(Games look great by default (30–60 fps)) | 有据不收录 | — | — | 游戏帧率目标,不是交互动效的行为机制;Web 侧的帧预算由性能门禁承载 |
| 9 | 游戏:让人为性能 / 电量自定义视觉体验(Customize visual experience for performance or battery) | 有据不收录 | — | — | 游戏电源模式,平台专有 |
| 10 | visionOS:避免在视野边缘显示动效(visionOS: avoid motion at the edges of the field of view) | 有据不收录 | — | — | 头显空间显示的周边视野约束,Web 无对应物 |
| 11 | visionOS:大物体移动时保持舒适(visionOS: movement of large virtual objects) | 有据不收录 | — | — | 头显空间显示约束,Web 无对应物 |
| 12 | visionOS:搬移物体时考虑用淡化(visionOS: use fades to relocate an object) | 有据不收录 | — | — | 属 visionOS 空间搬移节;Web 的共享元素搬家另有判据(bh-shared-element),不混收 |
| 13 | visionOS:避免让用户旋转虚拟世界(visionOS: avoid rotating the virtual world) | 有据不收录 | — | — | 头显空间显示约束,Web 无对应物 |
| 14 | visionOS:考虑提供静止的参照系(visionOS: give a stationary frame of reference) | 有据不收录 | — | — | 头显空间显示约束,Web 无对应物 |
| 15 | 避免物体持续振荡(尤其约 0.2Hz)(Avoid sustained oscillation) | 待收录 | — | — | 前庭约束对 Web 同样成立(大幅持续振荡);写在 visionOS 节下,适用范围的二手依据待补,先记待收录 |
| 16 | watchOS:WKInterfaceImage 动画图像序列(watchOS: WKInterfaceImage) | 有据不收录 | — | — | WatchKit 专有 API,Web 无对应物 |
