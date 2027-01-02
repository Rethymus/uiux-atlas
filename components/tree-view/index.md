# Tree View / 树形视图

- 页面 / Page: /uiux-atlas/components/tree-view/
- English page: /uiux-atlas/en/components/tree-view/
- 本页 / This file: /uiux-atlas/components/tree-view/index.md
- DTCG tokens: /uiux-atlas/components/tree-view/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/tree-view.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: 组件库 / Component Lib
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: 树形控件 · 文件树 · 层级列表 · 可折叠树 · Tree · TreeView · NavigationTree
- 简介 / Tagline: 层级缩进、可展开折叠的树形内容拓扑(Display 矩阵 S1=tree 格)——缩进步长是层级的唯一空间线索,展开/折叠/键盘移动按 APG treeview 纪律承接。
- Tagline (EN): A hierarchical, indented, expandable/collapsible content topology (display matrix S1=tree cell) — the indent step is the level's only spatial cue, with expand/collapse/keyboard movement carried by the APG treeview discipline.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| indent | dimension · px | 16px |
| rowHeight | dimension · px | 28px |
| guideStyle | enum: line · none | line |
| iconSet | enum: chevron · folder | chevron |
| expandAnim | enum: on · off | on |

## 适用场景 / When to use

- 文件/目录浏览:代码仓库文件树、云盘目录、设置分类树——层级归属是内容的第一语义 / File/directory browsing: repo file trees, cloud-drive directories, settings category trees — ancestry is the content's first semantic
- 组织架构/分类体系:部门树、商品类目、知识图谱目录——深层归属关系需要空间台阶表达 / Org charts / taxonomies: department trees, product categories, knowledge-graph directories — deep ancestry needs spatial stairs to express
- 嵌套导航面板:文档站侧栏、邮件文件夹面板——树形全局导航(react-spectrum NavigationTree 方言的本命场景) / Nested navigation panels: docs-site sidebars, mail folder panes — tree-shaped global navigation (the home scenario of react-spectrum's NavigationTree dialect)

## 何时不用 / When not to use

- 两层以内的浅层级:两层用分组标题/嵌套卡片即可,树形控件的开合交互是纯开销——浅层级不强制树形语义 / Shallow hierarchies of two levels or fewer: grouped headings or nested cards suffice; the tree's expand/collapse interaction is pure overhead — shallow structures don't need tree semantics
- 需要交叉引用的网状知识:树是严格层级拓扑,多亲节点/交叉引用归图(graph)语义——硬塞进树会把知识压扁 / Cross-referenced network knowledge: trees are strict hierarchies; multi-parent/cross-reference belongs to graph semantics — forcing it into a tree flattens the knowledge
- 深层内容无替代通道的孤路树: bury 深层内容只靠树一条路时,JS 失效或搜索缺失即不可达——树形必须与搜索/直链并存 / Lone-path trees where deep content has no alternative channel: when buried content rides the tree alone, JS failure or missing search makes it unreachable — trees must coexist with search/deep links

## 来源 / Sources

- https://www.w3.org/WAI/ARIA/apg/patterns/treeview/
- https://ant.design/components/tree-cn
- https://arco.design/react/components/tree
