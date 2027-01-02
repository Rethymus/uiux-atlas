# Minimap / 缩略导航图

- 页面 / Page: /uiux-atlas/components/minimap/
- English page: /uiux-atlas/en/components/minimap/
- 本页 / This file: /uiux-atlas/components/minimap/index.md
- DTCG tokens: /uiux-atlas/components/minimap/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/minimap.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: 组件库 / Component Lib
- 参数化程度 / Parameterization: 2/3
- 别名 / Aliases: 缩略图导航 · 代码缩略图 · 小地图 · 空间缩略导航 · Minimap
- 简介 / Tagline: 整体结构的缩略导航:右栏一张全局缩略图 + 视口框,点击/拖动即跳位(导航矩阵 全局×空间缩略格,VS Code 官方词义「源码高层缩略导航」);滚动条告诉你在哪,minimap 告诉你整页长什么样。
- Tagline (EN): Thumbnail navigation of the whole structure: a global thumbnail rail with a viewport rectangle — click or drag to jump (navigation matrix, global × spatial-thumbnail cell, VS Code's official term 'high-level thumbnail navigation of source'); a scrollbar tells you where you are, a minimap shows you what the page looks like.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| position | enum: right · left | right |
| renderMode | enum: blocks · lines | blocks |
| viewportStyle | enum: fill · outline | fill |
| width | dimension · px | 56px |
| opacity | dimension · x | 0.85x |

## 适用场景 / When to use

- 长文档/长代码文件的鸟瞰跳位:几千行的文件里「我知道要找的那段长什么样」——扫缩略形状直奔目标,滚动条给不了这种二维形状记忆 / Bird's-eye jumping in long documents/code files: in a few-thousand-line file 'I know what the section I want looks like' — scan the thumbnail shape and head straight there; a scrollbar can't offer that two-dimensional shape memory
- 仪表盘/编辑器工作台的密度一览:哪些区域是注释、哪些是密集代码、哪些是空白——缩略密度分布就是文档的「指纹」 / Density overview in dashboards/editor workbenches: which regions are comments, which are dense code, which are blank — the thumbnail's density distribution is the document's 'fingerprint'
- 演示/协作场景的全局指示:讲解时把视口框当作「我们现在在哪」的指针拖给所有人看——位置即上下文 / Global indication in demos/collaboration: while presenting, drag the viewport rectangle as the 'here is where we are' pointer for everyone — position as context

## 何时不用 / When not to use

- 短内容(一屏放得下):视口框永远盖满缩略轨,minimap 退化成纯噪声——VS Code 在行数不足时自动让 minimap 缩短,短文档干脆不开 / Short content (fits one screen): the viewport rectangle always covers the whole rail and the minimap degrades into pure noise — VS Code auto-shortens the minimap when lines are few, and short documents are better off without it
- 读屏唯一通道:缩略色块对读屏是装饰,若把跳位能力只建在拖拽上,键盘用户被锁死——必须另有锚点/键盘等价物,本格不承载唯一可达性 / The sole channel for screen-reader users: thumbnail blocks are decoration to screen readers, and if jumping is built only on dragging, keyboard users are locked out — there must be an anchor/keyboard equivalent; this cell never carries sole reachability
- 强语义导航(按标题/章节找内容):语义跳位归锚点导航/TOC/搜索——按「形状」找是 minimap 的强项,按「意义」找是它们的强项,别让用户靠看缩略色块猜标题 / Strong semantic navigation (finding content by title/section): semantic jumps belong to anchor nav/TOC/search — finding by 'shape' is the minimap's strength, finding by 'meaning' is theirs; never make users guess titles from thumbnail blocks

## 来源 / Sources

- https://code.visualstudio.com/docs/editing/codebasics
- https://code.visualstudio.com/updates/v1_74#_minimap-section-headers
