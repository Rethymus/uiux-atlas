# 覆盖率报告|WAAPI 特性清单(Web Animations API feature list)

> 源:https://www.w3.org/TR/web-animations-1/(笔记 `out/design-study/v20/notes/waapi-spec.md`,2026-12-14 取得)
> 取条口径:规范 §4 时间模型的播放控制小节与 §6 编程接口的各接口 / 枚举(各取一条);纯数学推导小节与附录不立条
> 状态只认词汇表:「已收录」= 有对应的 SKOS 概念;站内有条目而词汇未立词的记「待收录」,条目列在「站内条目」;「有据不收录」= 平台专有 / 实现细节,Web 词表不收,理由逐条给出。

**已收录 17 / 待收录 13 / 有据不收录 2 · 共 32 项;适用项(共 − 有据不收录 = 30)覆盖率 57%**

| # | 条目 | 状态 | 词汇概念 | 站内条目 | 说明 / 理由 |
|---|---|---|---|---|---|
| 1 | 时间线(Timelines) | 已收录 | `bh-cadence` | — | 时间轴可被 scrub 的前提 |
| 2 | 动画的当前时刻(The current time of an animation) | 已收录 | `bh-cadence` | — | 台架 scrub 轨的读数面 |
| 3 | 设定开始时刻(Setting the start time) | 待收录 | — | — | 与延迟 / 编排相关,时间×启动格未为它单立词 |
| 4 | 就绪 Promise(The current ready promise) | 待收录 | — | — | 等待效果就绪的异步面,未立词 |
| 5 | 播放(Playing an animation) | 已收录 | `bh-interruption-matrix` | — | 播放控制四件套之一 |
| 6 | 暂停(Pausing an animation) | 已收录 | `bh-stream-interruption` | — | 流式打断的停止 / 继续、可打断转场的暂停行 |
| 7 | 到达终点(Reaching the end) | 已收录 | `bh-final-state` | — | 到点落稳态 |
| 8 | 完成 Promise(The current finished promise) | 已收录 | `bh-exit-presence` | — | 退场卸载挂在它上面 |
| 9 | 直接完成(Finishing an animation) | 已收录 | `bh-midflight-preference` | — | 进行中改偏好 → 跳到终态 |
| 10 | 取消(Canceling an animation) | 已收录 | `bh-interruption-matrix` | — | 打断的取消行 |
| 11 | 速度控制(无缝变速)(Speed control) | 已收录 | `bh-seamless-rate` | — | updatePlaybackRate 无缝生效 |
| 12 | 反向播放(Reversing an animation) | 待收录 | — | — | 反向 = 原路返回的转场语义,未立词 |
| 13 | 播放状态(Play states) | 已收录 | `bh-interruption-matrix` | — | idle / running / paused / finished 与行为契约的状态列同构 |
| 14 | 动画事件(Animation events) | 已收录 | `bh-exit-presence` | — | 退场卸载的事件面 |
| 15 | 效果相位与状态(Animation effect phases and states) | 待收录 | — | — | before / active / after / fill 相位模型,未立词 |
| 16 | 填充模式(Fill modes) | 已收录 | `bh-final-state` | — | 终态完整性的机制面(forwards / both) |
| 17 | 重复(Repeating) | 待收录 | — | — | 循环动效的停机条件(何时停)未立词;站内 motion/choreography 有视觉面 |
| 18 | 方向控制(Direction control) | 待收录 | — | — | alternate / reverse 与往返转场语义相关,未立词 |
| 19 | 效果合成(add / accumulate / replace)(Effect composition) | 待收录 | — | — | 多层动效叠加时的合成语义,未立词 |
| 20 | 替换动画(被顶掉自动移除)(Replacing animations) | 已收录 | `bh-supersede` | — | 平台自带的「顶替」 |
| 21 | 效果计时字典(EffectTiming / OptionalEffectTiming) | 已收录 | `bh-duration-tokens` | — | duration / delay / easing 的载体 |
| 22 | 播放方向枚举(PlaybackDirection enumeration) | 待收录 | — | — | 随方向控制一并待收录 |
| 23 | 更新效果计时(进行中改参数)(Updating the timing of an AnimationEffect) | 已收录 | `bh-interruption-matrix` | — | 参数中途变更行的平台面(已过时间保持、按新时长收尾) |
| 24 | 关键帧效果(KeyframeEffect) | 待收录 | — | — | 共享元素搬家经由它实现,关键帧模型本身未立词 |
| 25 | 合成操作枚举(CompositeOperation enumerations) | 待收录 | — | — | 随效果合成一并待收录 |
| 26 | 可动画接口混入(element.animate)(Animatable interface mixin) | 待收录 | — | — | 基础调用面,不是行为机制 |
| 27 | Document.getAnimations()(Extensions to the Document interface) | 已收录 | `bh-interruption-matrix` | — | 打断门禁经它读「有无过渡在飞」 |
| 28 | 播放事件接口(AnimationPlaybackEvent) | 已收录 | `bh-exit-presence` | — | finish / cancel / replace 事件 |
| 29 | 模型活性(Model liveness) | 待收录 | — | — | 实现侧的一致性保证,词汇面暂不需要 |
| 30 | 与页面显示的交互(页面隐藏时时间线挂起)(Interaction with page display) | 待收录 | — | — | 环境×进行格「卡顿自适应 / 后台标签页」的同族问题,未立词 |
| 31 | 时间值精度(Precision of time values) | 有据不收录 | — | — | 规范的实现要求(时间值量化),不是行为词汇 |
| 32 | 既有属性的动画类型(附录 A)(Animation types of existing properties) | 有据不收录 | — | — | 逐 CSS 属性的插值类型表,属实现细节;词汇面只取「可否插值」这一事实 |
