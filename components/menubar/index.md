# Menubar / 菜单条

- 页面 / Page: /uiux-atlas/components/menubar/
- English page: /uiux-atlas/en/components/menubar/
- 本页 / This file: /uiux-atlas/components/menubar/index.md
- DTCG tokens: /uiux-atlas/components/menubar/tokens.json
- 参考图 / Reference image: /uiux-atlas/references/components/menubar.webp(演示舞台确定性截图:默认参数 · 深色主题 · 减动效定格;站内自摄,非官方产品截图)
- Agent Skill: /uiux-atlas/skills/uiux-atlas/SKILL.md
- 分类 / Category: components 前端部件 / Components
- 来源体系 / System: Web 标准 / Web Standard
- 参数化程度 / Parameterization: 3/3
- 别名 / Aliases: menu bar · Menu Bar · 菜单栏 · 常驻菜单条 · Menu and Menubar · app menu bar · 应用菜单条
- 简介 / Tagline: 常驻菜单条:嵌在应用窗口顶部的持久条形,顶项悬停/点击展开子菜单浮层——条本体是布局常驻件(②-③-③ 视口锚×持久),浮起来的子菜单才是浮层(归 ②-①-① 触发器锚×暂驻);方向键主轴随横竖翻转,roving tabindex 一根主干贯穿条与层。
- Tagline (EN): A persistent menu bar: a durable bar-shaped strip living inside the app window's top layout; top items open popup submenus on hover or click — the bar itself is a layout-persistent element (②-③-③ viewport anchor × persistent), while the raised submenu is the overlay (belonging to ②-①-① trigger anchor × transient); arrow keys swap main axis with orientation, and one roving-tabindex spine runs through bar and popup.

## 参数 / Parameters

| name | type | default |
|---|---|---|
| orientation | enum: horizontal · vertical | horizontal |
| submenuOpen | enum: on-hover · on-click | on-hover |
| submenuDelay | number · ms | 300ms |
| role | enum: menubar · tablist | menubar |
| itemCount | number | 5 |
| submenuFlip | enum: on · off | on |

## 适用场景 / When to use

- 桌面式应用外壳的顶部工具构:编辑器、IDE、设计工具把全局命令按「文件/编辑/查看」词表常驻收纳——条永远在场,低频命令可发现(对比右键菜单的闭合零可见性) / Desktop-style app chrome: editors, IDEs and design tools house global commands under the File/Edit/View vocabulary permanently — the bar is always present and low-frequency commands stay discoverable (against the context menu's zero visibility while closed)
- 纵向侧栏菜单条:竖排工具面板(画板侧工具、示波器侧菜单)——orientation=vertical 的合法形态,方向键主轴随朝向翻转 / Vertical side menubars: portrait tool panels (canvas-side tools, scope-side menus) — the orientation=vertical legal form, with the arrow main axis flipping to match
- web 应用复刻桌面词表:在线文档/表格把「文件/编辑/查看/帮助」搬进顶栏,子菜单浮层复用同一套 role=menu 纪律 / Web apps echoing desktop vocabularies: online docs and spreadsheets carry File/Edit/View/Help into the top bar, reusing the same role=menu discipline for the flyout layer
- 与 role=tablist 的语义分界教学:同一条形几何,「弹出命令层」用 menubar、「就地切换面板」用 tablist——选错语义,读屏用户拿到的是错误承诺 / Teaching the semantic boundary against role=tablist: the same bar geometry, but 'pops up a command layer' means menubar and 'switches panels in place' means tablist — pick the wrong semantics and screen-reader users receive a false promise

## 何时不用 / When not to use

- 把瞬态动作塞进常驻条:子菜单层级超过一层、或条上顶项超过 ~7 个——常驻条的词表应收敛(本条 demo 词表 5 顶项、弹层纵深 1 层),更深的收纳交给对话框或命令面板 / Stuffing transient actions into the persistent bar: submenu depth beyond one layer, or more than ~7 top items — a menubar's vocabulary should converge (this demo holds 5 top items, popup depth 1); deeper housing belongs to dialogs or a command palette
- 条在场、动作无别的入口:常驻条让命令「可发现」,但不替代快捷键与工具栏——专业用户靠键盘直达,常驻条是地图不是唯一道路 / A present bar whose actions have no other entrance: the persistent bar makes commands discoverable but does not replace shortcuts and toolbars — expert users go straight by keyboard; the bar is a map, not the only road
- 弹层不做防溢出:条贴窗口右缘时「帮助」的弹层照请求角直摆画出界外——触发器锚浮层的翻转必须默认在岗(submenuFlip=on),弹层恰恰继承 ②-①-① 的全部纪律 / Popups without overflow protection: with the bar against the window's right edge, Help's popup placed raw walks off-screen — a trigger-anchored overlay's flip must be on duty by default (submenuFlip=on); the popup inherits every bit of ②-①-① discipline
- 语义错挂:把就地切换面板的条标成 role=menubar,或把弹命令层的条标成 role=tablist——几何相同语义不同,aria-expanded/aria-selected 是对读屏用户的不同承诺,不可互换 / Mis-attaching semantics: labeling an in-place panel-switching bar role=menubar, or a command-popping bar role=tablist — same geometry, different semantics; aria-expanded and aria-selected are different promises to screen-reader users and are not interchangeable

## 来源 / Sources

- https://www.w3.org/WAI/ARIA/apg/patterns/menubar/
- https://www.w3.org/WAI/ARIA/apg/patterns/
