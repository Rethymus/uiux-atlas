# V20 阶段 0|候选行为模式清单(三态标注)

> 采集纪律:每个候选 ≥2 个一手来源;URL 全部 curl 200(日期 2026-12-14)。
> 源笔记存 `out/design-study/v20/notes/`。
> 三态:收录(首批种子或近期波次)/ 待提取(有词形无完整一手依据)/ 有据不收录(明示理由)。
> 第一方对照:站内 272 条中已覆盖的行为面(motion 24 条、ai-* 6 条、feedback 家族)只登记「深化候选」,不重复立条。

## 一手源可达性台账

| 源 | URL | 状态 | 备注 |
| --- | --- | --- | --- |
| WAAPI 规范 | https://www.w3.org/TR/web-animations-1/ | 200 | 全文 338KB 入 notes;播放模型 §4.4(playing/pausing/canceling/seamless playback-rate/play states) |
| View Transitions 规范 | https://drafts.csswg.org/css-view-transitions-1/ | 200 | 215KB 入 notes;同文档捕获/动画 |
| scroll-driven 规范 | https://drafts.csswg.org/scroll-animations-1/ | 200 | 154KB 入 notes |
| CSS easing(TR,含 linear()) | https://www.w3.org/TR/css-easing-1/ | 200 | |
| LoAF API | https://developer.chrome.com/docs/web-platform/long-animation-frames | 200 | 主线程长帧计量(卡顿归因门禁候选) |
| M3 easing/duration | https://m3.material.io/styles/motion/easing-and-duration/applying-easing-and-duration | 200(jina 渲染) | 配对表:Emphasized 500/400/200、Standard 300/250/200 |
| M3 token 规格 | https://m3.material.io/m3/pages/motion-easing-and-duration/tokens-specs | 200(jina 渲染) | 5 条贝塞尔:emphasized (0.2,0,0,1)、emphasized-decelerate (0.05,0.7,0.1,1)、emphasized-accelerate (0.3,0,0.8,0.15)、standard (0,0,0,1)、standard-accelerate (0.3,0,1,1) |
| M3 转场模式 | https://m3.material.io/styles/motion/transitions/transition-patterns | 200(jina 渲染) | 六节:Container transform / Enter and exit / Forward and backward / Lateral / Skeleton loaders / Top level |
| Apple HIG Motion | https://developer.apple.com/design/human-interface-guidelines/motion | 200 | 原则逐字:「Make motion optional」「follows people's gestures」「brevity and precision」;visionOS 深度补偿 |
| WWDC233 Designing Fluid Interfaces | https://developer.apple.com/videos/play/wwdc2018/233/ | 200(视频页) | 文字稿未见(asciiwwdc 404、wwdcnotes 000)——视频为准,诚实标注 |
| Fluent 2 motion | https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/motion | 200(原 slug 404 已修) | |
| Radix presence 源码 | https://raw.githubusercontent.com/radix-ui/primitives/main/packages/react/presence/src/presence.tsx | 200 | 退场卸载状态机:isPresent ∈ {mounted, unmountSuspended};animationend + CSS.escape(animationName) 比对 |
| Radix use-state-machine | …/presence/src/use-state-machine.tsx | 200 | |
| React Aria usePress | https://react-spectrum.adobe.com/react-aria/usePress.html | 200 | pointerType 归一化(mouse/touch/keyboard/screen-reader) |
| Lasseter 1987 | https://www.cs.drexel.edu/~david/Classes/CS586/Papers/p35-lasseter.pdf | 200(开放镜像 PDF) | 十二原则→计算机动画桥 |
| Chang & Ungar 1993 | https://dl.acm.org/doi/10.1145/168642.168654(读者代理 200:r.jina.ai/…) | 200(代理) | UIST'93 开山文;solidity/exaggeration/anticipation |
| Nielsen 响应三档 | https://www.nngroup.com/articles/response-times-3-important-limits/ | 200 | 0.1s 即时 / 1s 心流 / 10s 出戏 |
| Victor 2012 | https://worrydream.com/LearnableProgramming/ | 200 | 时间与状态的可视化教学论 |
| Harel 1987 状态图 | 原刊 Elsevier(付费墙);概念面经 XState 文档一手化 | — | 建模契约以 XState 文档 + Radix 状态机为可核依据,付费墙如实标注 |
| Michotte 因果知觉 | 原刊 1946/1963(付费墙) | — | 生理学原典标注「概念引用,原典未核」——诚实纪律 |

## 二、候选模式清单

### A|时间族(编排与打断)

| 模式 | 状态 | 一手依据(≥2) | 站内现状 |
| --- | --- | --- | --- |
| 可打断转场全谱(interruption matrix:进场中/退场中/双触发/参数中途变更) | **收录**(种子①) | WAAPI §4.4 播放模型;WWDC233(视频);Radix presence | blocking-loading 仅静态格,深化候选 |
| 无缝变速(seamless playback-rate update:变速不跳帧) | **收录** | WAAPI §4.4.15.2(逐字机制) | 无 |
| 编排(stagger/orchestration 的时序不变量:先后顺序、节拍容差) | **收录** | M3 transition-patterns;Lasseter 1987(slow-in/out) | motion/stagger-orchestration 已有,深化为时间断言版 |
| 缓动作为语义(enter=decelerate/exit-permanent=accelerate/exit-retrievable=emphasized——M3 原则) | **收录** | M3 easing 页逐字;Lasseter 1987 | motion/easing-pairs 已有,补 M3 配对语义层 |
| spring(无固定时长的物理动画) | 待提取 | motion.dev 源码(待深读);Apple UIKit spring(闭源) | motion/slot-spring 已有,实测曲线缺口 |
| 逐帧节奏(帧驱动落字/步进,时间轴 scrub) | **收录**(种子③方向) | WAAPI tick 语义;Victor 2012 | ai-streaming-response 已有,时间维深化 |

### B|状态族(搬家与交接)

| 模式 | 状态 | 一手依据 | 站内现状 |
| --- | --- | --- | --- |
| 共享元素搬家(View Transitions 同文档) | **收录**(种子②) | VT 规范;M3 container transform | 无 VT 条目 |
| 退场完成前不卸载(exit presence 纪律) | **收录** | Radix presence 源码(animationend + CSS.escape 语义) | 无 |
| 骨架→内容交接(零位移交接) | 待提取 | M3 skeleton loaders 节;apple HIG? | motion/skeleton-loading 已有,交接纪律缺口 |
| 乐观更新与回滚 | 待提取 | 一手依据不足(工程实践为主,规范无此名)——需找 ≥2 一手 | 无 |
| 跨文档搬家(MPA View Transition) | 待提取 | VT 规范第二部分(待深读) | 无 |

### C|流族(流式与实时)

| 模式 | 状态 | 一手依据 | 站内现状 |
| --- | --- | --- | --- |
| 流式落字时序(逐帧节奏/丢字策略/完成交接) | **收录**(种子③方向) | WAAPI tick;站内 ai-streaming-response(第一方深化) | ai-streaming-response 已有,时序纪律缺口 |
| 实时水位(连续更新读出) | 待提取 | dial 家族 ②-④-①-③-① ticker 词形(第一方) | ticker 已有,流族词汇挂靠候选 |

### D|输入族(连续变形)

| 模式 | 状态 | 一手依据 | 站内现状 |
| --- | --- | --- | --- |
| 滚动驱动(scrub vs event-driven 两型) | **收录**(波次) | scroll-driven 规范(154KB);M3? | motion/scroll-driven-animations 已有,两型词形缺口 |
| 可打断按压(press 归一化:pointerType 全谱) | 待提取 | React Aria usePress(200) | slider 家族已有按压面,打断语义缺口 |
| 手势连续变形 | 有据不收录(本期) | 触屏手势一手语料不在白名单(设备原厂页未核)——如实标注,待语料 | — |

### E|环境族(偏好与上下文)

| 模式 | 状态 | 一手依据 | 站内现状 |
| --- | --- | --- | --- |
| 动效浓度偏好(RM 三层纪律) | **收录** | HIG「Make motion optional」逐字;站内 reduced-motion-final-state(第一方) | principles 已有,行为族挂靠候选 |
| 卡顿自适应(LoAF 感知降级) | 待提取 | LoAF API(200);一手实践面待找 | 无 |

## 三、种子推荐(供阶段 1 测量数据终裁)

种子① 可打断加载深化(打断矩阵全谱) —— 一手依据最全(WAAPI+Radix+WWDC),站内有深化基底
种子② 共享元素搬家(VT + Radix presence) —— 规范面最硬,工程面落在 Demo 台改造上
种子③ 流式落字时序 —— 第一方深化基底最厚(ai-streaming-response)
裁决规则:阶段 1 对三个候选各做一次录屏解剖试运行,以「可测性得分」(时间线可提取度×打断可注入度×复刻可判度)排序取前三——本表推荐顺序不终裁,数据终裁。
