# 覆盖率报告|Material Design 3 转场模式清单(Material Design 3 transition patterns)

> 源:https://m3.material.io/styles/motion/transitions/transition-patterns(笔记 `out/design-study/v20/notes/m3-transition-patterns.md`,2026-12-14 取得)
> 取条口径:页面自述「These are six common transition patterns」六节,加上各节里带独立判据的子模式
> 状态只认词汇表:「已收录」= 有对应的 SKOS 概念;站内有条目而词汇未立词的记「待收录」,条目列在「站内条目」;「有据不收录」= 平台专有 / 实现细节,Web 词表不收,理由逐条给出。

**已收录 1 / 待收录 11 / 有据不收录 0 · 共 12 项;适用项(共 − 有据不收录 = 12)覆盖率 8%**

| # | 条目 | 状态 | 词汇概念 | 站内条目 | 说明 / 理由 |
|---|---|---|---|---|---|
| 1 | 容器变换(卡片展开为详情)(Container transform) | 已收录 | `bh-shared-element` | `motion/view-transitions` | 共享元素搬家;M3 称之为「所有转场模式里元素间关系最强、最有表现力的一种」 |
| 2 | 前进与后退(相邻层级间导航)(Forward and backward) | 待收录 | — | `motion/page-transitions`<br>`motion/scroll-aware-nav` | 「方向 = 层级语义」(前进向左滑、后退向右滑)是行为族状态×启动位缺的词;站内条目有视觉面 |
| 3 | 前进后退 · Android 变体(滑动中带淡化)(Forward and backward · Android fade as slide) | 待收录 | — | — | 减少位移量的平台变体;待立词「淡化补偿位移」 |
| 4 | 前进后退 · iOS 变体(背景慢于前景的视差)(Forward and backward · iOS parallax) | 待收录 | — | `motion/parallax` | 站内视差条目是视觉技法,导航层级的视差语义未立词 |
| 5 | 横向(同级内容间导航)(Lateral) | 待收录 | — | `motion/tab-panel-shift` | 「成组整体滑动 = 同级关系」;编排(时间×启动)已有词,同级语义没有 |
| 6 | 顶层(顶级目的地间导航,淡出后淡入)(Top level) | 待收录 | — | — | 刻意不用成组或持久元素(目的地之间无关联);「不建立关系」本身是一条编排判据,未立词 |
| 7 | 进场与退场(Enter and exit) | 待收录 | — | `motion/overlay-entrance` | 退场半边已有「退场完成前不卸载」;进场半边与进出配对未立词 |
| 8 | 进场退场 · 屏内(对话框、菜单、snackbar)(Enter and exit · within screen bounds) | 待收录 | — | — | Android 沿轴伸缩、iOS 整体缩放——平台默认形状属待提取 |
| 9 | 进场退场 · 越过屏幕边界(抽屉、底部面板)(Enter and exit · beyond screen bounds) | 待收录 | — | — | 「越界滑入滑出」与屏内进出的判据不同(是否改变可用区域),未立词 |
| 10 | 进场方向由屏幕位置决定(Enter direction informed by on-screen location) | 待收录 | — | — | 空间模型一致性(通知自上、抽屉自左、面板自下);属状态×启动的方向语义,未立词 |
| 11 | 骨架加载器(加载态到完整界面的过渡)(Skeleton loaders) | 待收录 | — | `motion/skeleton-loading` | 行为族状态×收束格把「骨架→内容交接(零位移交接)」列为待提取:第二一手未齐 |
| 12 | 骨架 · 内容就绪后在骨架之上快速淡入(Skeleton loaders · content fades in on top) | 待收录 | — | — | 交接顺序(内容盖在骨架上,不先撤骨架)是交接纪律的具体判据,随上一条一并待提取 |
