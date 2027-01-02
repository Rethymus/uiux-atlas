# Context Menu / 右键菜单

- 页面 / Page: /uiux-atlas/components/context-menu/
- English page: /uiux-atlas/en/components/context-menu/
- 本页 / This file: /uiux-atlas/components/context-menu/index.md
- DTCG tokens: /uiux-atlas/components/context-menu/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/context-menu.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: 组件库 / Component Lib
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: ContextMenu · 上下文菜单 · 右键弹出菜单 · 长按菜单 · 坐标锚菜单 · pointer-anchored menu
- 简介 / Tagline: 指针坐标锚的菜单浮层:右键/长按在指针位置弹出动作菜单——锚点是 clientX/Y 坐标而非触发器,贴边翻转防溢出,Shift+F10 / Menu 键与右键唤起同一份菜单。
- Tagline (EN): A menu overlay anchored to pointer coordinates: right-click / long-press pops the action menu at the pointer — the anchor is the clientX/Y position, not a trigger element; edge flipping keeps it in bounds, and Shift+F10 / the Menu key summons the same menu.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| snapToEdges | enum: on · off | on |
| submenuDelay | number · ms | 300ms |
| itemCount | number | 6 |
| groupMode | enum: grouped · flat | grouped |
| maxHeight | dimension · px | 280px |

## 适用场景 / When to use

- 文档与画布对象的就地操作:文本、图形、表格单元格右键出「剪切/复制/粘贴/清除格式」,动作只作用于被点中的对象——坐标锚天然绑定「点在哪儿就操作哪儿」 / In-place operations on documents and canvas objects: right-clicking text, a shape or a table cell yields Cut/Copy/Paste/Clear formatting acting only on the hit object — a coordinate anchor naturally binds 'where you click is what you operate on'
- 文件管理器与列表行操作:行右键出「打开/重命名/移动/删除」,危险项用分隔线隔开放在末组 / File managers and list-row operations: right-clicking a row yields Open/Rename/Move/Delete with the dangerous item separated off in the last group
- 编辑器重构操作:代码符号右键出「转到定义/查找引用/重命名符号」,低频项收进子菜单 / Editor refactoring: right-clicking a code symbol yields Go to definition/Find references/Rename symbol, with low-frequency items folded into a submenu
- 长按触屏等价:触屏无右键,长按(long-press)承接同一坐标锚语义——25a 格定义即「右键/长按坐标菜单」,两条路径共享同一份菜单 / Long-press touch equivalence: touch has no right-click, and a long-press carries the same coordinate-anchor semantics — the 25a cell definition is 'a right-click / long-press coordinate menu', and both paths share one menu

## 何时不用 / When not to use

- 把某功能只放进右键菜单:菜单闭合时零可见性,用户无从发现——每个动作必须另有工具栏按钮或键盘快捷键,右键菜单是加速器不是唯一入口 / Putting a feature only inside the context menu: a closed menu has zero discoverability — every action needs a toolbar button or keyboard shortcut besides; the context menu is an accelerator, not the only entrance
- 全页劫持 contextmenu:在非自有画布区域也 preventDefault,用户的原生菜单(链接、输入、拼写检查)被永久没收——只在确实承载对象语义的区域接管 / Hijacking contextmenu across the whole page: preventDefault on areas you do not own permanently confiscates the native menu (links, inputs, spellcheck) — take over only where you genuinely carry object semantics
- 坐标锚不翻转:右键点在视口右下角时菜单画出界外或被裁——贴边翻转(snapToEdges)必须默认在岗,右键恰恰最爱发生在屏幕边缘 / Coordinate anchoring without flipping: a right-click near the viewport's bottom-right corner pushes the menu off-screen or clips it — edge flipping must be on duty by default, because right-clicks love screen edges
- 键盘等价缺失:右键菜单只认鼠标,键盘用户无路可走——Shift+F10/Menu 键必须唤起同一份菜单(APG 可达性纪律,也是本条 demo 的默认承诺) / Missing keyboard equivalence: a mouse-only context menu strands keyboard users — Shift+F10 / the Menu key must summon the same menu (APG accessibility discipline, and this demo's standing promise)

## 来源 / Sources

- https://developer.mozilla.org/en-US/docs/Web/API/Element/contextmenu_event
- https://www.w3.org/WAI/ARIA/apg/patterns/menubar/
- https://www.w3.org/WAI/ARIA/apg/patterns/
- https://www.radix-ui.com/primitives/docs/components/context-menu
