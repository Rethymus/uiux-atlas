# Blocking Loading / 阻断式加载

- 页面 / Page: /uiux-atlas/components/blocking-loading/
- English page: /uiux-atlas/en/components/blocking-loading/
- 本页 / This file: /uiux-atlas/components/blocking-loading/index.md
- DTCG tokens: /uiux-atlas/components/blocking-loading/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/blocking-loading.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: 组件库 / Component Lib
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 全屏加载 · 阻断加载 · 全屏遮罩加载 · Blocking Loading · busy overlay · fullscreen spin
- 简介 / Tagline: 全屏接管+滚动锁的阻断等待(反馈矩阵 F1进行中×F2阻断格)——与 spinner 非阻断一格之差:spinner 让页面仍可浏览,本格把世界暂停。
- Tagline (EN): A full-screen takeover with scroll lock (feedback matrix, in-progress × blocking cell) — one axis from spinner: spinner lets the page stay browsable, this cell pauses the world.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| overlayOpacity | dimension · x | 0.7x |
| showSpinner | enum: on · off | on |
| allowCancel | enum: on · off | on |
| busyDuration | dimension · s | 2s |

## 适用场景 / When to use

- 全局数据迁移/初始化:页面级不可中断操作——所有数据依赖就绪前页面冻结 / Global data migration/initialization: page-level uninterruptible operations — the page freezes until all data dependencies are ready
- 支付/提交防双击:全屏遮罩阻断一切交互直到服务端确认返回 / Payment/submit double-click guard: a full-screen overlay blocks all interaction until the server confirms
- 权限切换/路由守卫:切角色或路由时全屏阻断防止中间态闪现 / Permission switch / route guard: fullscreen blocking during role or route transitions prevents intermediate state flashes

## 何时不用 / When not to use

- 局部刷新:卡片重取数据用 spinner(非阻断),不需要全屏冻结 / Partial refreshes: card refetches use a spinner (non-blocking); no need to freeze the full page
- 秒级操作:闪现的全屏遮罩比等待更吵——≤1s 直接给结果 / Sub-second operations: a flashing fullscreen overlay is noisier than the wait — under 1s just deliver the result
- 需要用户看到上下文的等待:遮罩不透明度 1.0 完全接管时用户看不到页面——需保留上下文时降低不透明度或用 spinner / Waits where the user needs context: a fully opaque overlay hides the page — lower opacity or use a spinner if context matters

## 来源 / Sources

- https://tdesign.tencent.com/components/loading
- https://ant.design/components/spin-cn
