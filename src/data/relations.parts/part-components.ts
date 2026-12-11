import { expandCurated, type CuratedRelation } from "../relations-compact";

/**
 * 精选关系 part · components(前端部件)—— 分文件填充层(批次 b34-relations-parts):
 * relations.ts 的 curatedRelations 在构建期把本文件与其余四个 part 合并进注册表,
 * 既有内联内容原位保留、不搬动。
 *
 * 本批填充(批次 b34-relations-components,2026-11-27):
 *  · 覆盖 scripts/check-relations.mjs --gaps 清单的 31 条稀疏 components 条目
 *    (alert/avatar/badge/breadcrumb/button/card/cascader/checkbox/collapse-panel/
 *    command-palette/date-picker/drawer/dropdown/empty/icon/input/modal/nav-menu/
 *    rate-score/select/stepper/switch/table/tabs/tag/timeline/toast/tooltip/
 *    typography/upload-states/watermark),每条 1–3 个关系;
 *  · 边全部落在 components/* 内部(不与并行批次的其余 part 抢无序对;
 *    ai-* 子分组归 part-principles-ai,本文件不触碰);
 *  · 边仅存单向,同一无序条目对不重复建边(19 号调研 §4.1);
 *  · 每条 evidence 逐字引自目标条目 zh.mdx(空白归一后子串匹配,
 *    assertCuratedEvidence 构建期核对);依据明细 = 各目标条目 zh.mdx 原文。
 *
 * 填写纪律(违反任一条会在 astro build 失败 —— 见 relations.ts 的
 * assertRelationsValid 与 assertCuratedEvidence):
 *  · kind 用判定句式:requires =「读 A 之前必须理解 B」、extends =「A 读完后,B 是自然的下一步」、
 *    pairs-with =「A 与 B 常一起用」、contrasts =「A 与 B 易混/二选一」;
 *  · why 双语一句话,必须承诺目标页内容(禁止「更多/相关」空词单独成理由);
 *  · evidence 必填(新增精选关系硬性要求):目标条目 zh.mdx 或 schema.json 的
 *    逐字引文,≤60 字符,空白归一后做子串匹配,不命中即构建失败,
 *    报错写明本 part 文件 / from / to / 引文原文;
 *  · 数量纪律:每条目 requires ≤2、其余合计 ≤5;
 *  · 不指向自身;不与既有精选(relations.ts 内联 + 其余 part)重复建边
 *    (边仅存单向,同一无序条目对不重复)。
 */
/* 元组字段序:target\tkind\twhyZh\twhyEn\tevidence(无 evidence 的段留空;展开与形态见 ../relations-compact.ts) */
export const P_COMPONENTS_ALERT_1 = "components/toast\tcontrasts\t反馈三分职责的两极:警告是文档流内的驻留警示块、默认不自动消失,toast 是浮层堆栈、到期即撤——MUI 的 Snackbar/Alert/Dialog 三分在两页各讲一半。\tTwo poles of the feedback trio: the alert is an in-flow resident warning that never auto-dismisses, the toast is a floating stack that expires — MUI's Snackbar/Alert/Dialog split is told across both pages.\t与 Alert(流内提醒)、Dialog(阻断)三者明确区分";
export const P_COMPONENTS_ALERT_2 = "components/tag\tcontrasts\t常驻小件二选一:警告块是必须被读完的驻留警示,标签是常挂的状态标注——tag 条目明诫「别把标签当提醒用」,反馈请走 alert/toast。\tTwo resident minis: the alert block is a warning that must be read, the tag is a standing status label — the tag entry explicitly warns 'don't use tags as reminders'.\t别把标签当提醒用:需要「自动消失」的反馈属于 Toast/Message 域";
export const P_COMPONENTS_AVATAR_1 = "components/tooltip\tpairs-with\t小尺寸头像认不出全名——悬停浮出姓名气泡正是 tooltip 条目里的 GitHub 协作者头像组案例,轻量标识放大器。\tSmall avatars can't show full names — hover name bubbles are exactly the GitHub collaborator case in the tooltip entry, the lightweight identity amplifier.\t仓库首页协作者头像组,悬停任一头像浮出「用户名」黑底气泡";
export const P_COMPONENTS_AVATAR_2 = "components/badge\tpairs-with\t头像组的溢出折叠成 +N 徽标:重叠栈管展示、徽标管计数——badge 条目开篇就写明徽标必须寄生在头像这类宿主上。\tAn avatar group folds its overflow into a +N badge: the overlap stack shows, the badge counts — the badge entry opens by stating badges must parasitize hosts like avatars.\t必须寄生在一个宿主(按钮、图标、头像、Tab)上";
export const P_COMPONENTS_BADGE_1 = "components/tabs\tpairs-with\tGitHub 仓库页的一级分区就是「标签轴 + 计数徽标」:徽标把未读/打开数常驻在入口上,tabs 条目实录了这条带计数徽标的标签轴。\tGitHub's repo header is 'tab axis + count badges': badges pin unread/open counts onto entries — the tabs entry documents that count-bearing tab axis.\t一级分区用一条带计数徽标的横排标签轴呈现";
export const P_COMPONENTS_BADGE_2 = "components/tag\tcontrasts\t徽标必寄生宿主、只报计数信号,标签是独立的行内小容器、常驻标注状态与属性——计数用 badge,标注用 tag,别混用。\tBadges must parasitize a host and only report counts; tags are independent inline mini-containers labeling state and attributes — counts to badge, labels to tag.\t灰最安静,适合大量并存的属性标注";
export const P_COMPONENTS_BREADCRUMB_1 = "components/nav-menu\tcontrasts\t同是定位件而方向相反:导航条分组归类全站信息、负责「换区」,面包屑只沿层级路径「上楼」——两者并用不互替,先分清再上页面。\tBoth locate you, in opposite directions: the nav bar groups site-wide info and handles 'changing areas', breadcrumbs only climb the hierarchy — complementary, never substitutes.\t并以导航的形式展示给用户,方便用户查找要获取的信息";
export const P_COMPONENTS_BREADCRUMB_2 = "components/tabs\tcontrasts\t页内导航的两种心智:标签轴在同级分区横切(GitHub 仓库页头部),面包屑沿父子层级纵向回退——序列与层级二选一。\tTwo in-page navigation minds: the tab axis cuts across sibling sections (GitHub's repo header), breadcrumbs climb the parent-child hierarchy — sequence vs hierarchy.\t标签轴同时承担「仓库内二级导航」的角色";
export const P_COMPONENTS_BUTTON_1 = "components/modal\tpairs-with\t对话框是按钮纪律的考场:可见关闭钮、Esc 等价路径、确认主按钮的层级都在 modal 条目落位——按钮先读懂,弹层里的按钮组才不翻车。\tDialogs are the exam room for button discipline: visible close, Esc equivalence and confirm-button hierarchy all land in the modal entry.\tEsc 作为键盘等价路径";
export const P_COMPONENTS_BUTTON_2 = "components/icon\tpairs-with\t图标按钮是两者的交界:icon-only 必须补 aria-label、热区按 Fitts 配 32px+——icon 条目把触控目标的账算好了。\tIcon buttons are where the two meet: icon-only needs an aria-label and a 32px+ Fitts-sized hit area — the icon entry does that math.\t视觉 16px 的图标应配 32px+ 热区";
export const P_COMPONENTS_CARD_1 = "components/button\tpairs-with\t卡片是容器不是控件:操作区按钮守「每屏只保留一个 primary」,整卡可点靠卡内真链接——容器与按钮的分工在两页对齐。\tThe card is a container, not a control: action buttons keep 'one primary per screen' and whole-card clicks ride a real link — the division is aligned across both entries.\t每屏只保留一个 primary";
export const P_COMPONENTS_CARD_2 = "components/tag\tpairs-with\tGitHub About 卡的 topics 就是卡内标签组:属性标注交给 tag,同一界面彩色标签 ≤3 种颜色的节制也写在 tag 条目。\tThe GitHub About card's topics are in-card tags: attribute labeling goes to tag, with the ≤3 colors per interface restraint written in the tag entry.\t同一界面彩色标签 ≤3 种颜色";
export const P_COMPONENTS_CASCADER_1 = "components/select\tcontrasts\t选择器家族二选一:扁平枚举用 Select,树形层级用 Cascader——Select 条目自己把级联列为「典型复合用法」,边界写在明处。\tA family choice: flat enums go to Select, tree hierarchies go to Cascader — the Select entry itself lists cascade as its typical composite use.\t级联是 Select 的典型复合用法";
export const P_COMPONENTS_CASCADER_2 = "components/checkbox\tpairs-with\t级联的 multiple 模式把勾选标记搬进浮层、已选项以标签回显——组语义、勾选播报的底座在 checkbox 条目。\tCascade's multiple mode moves check marks into the popup and echoes picks as tags — the base semantics of groups and check announcements live in the checkbox entry.\t提供组语义,读屏聚焦任一子项都会先播报组名";
export const P_COMPONENTS_CHECKBOX_1 = "components/switch\tcontrasts\t表单二值控件二选一:多选组报「选了哪几项」,开关报「这一项开没开」——开关的可访问名称恒定铁律在 switch 条目。\tA binary-control choice: the checkbox group reports 'which ones', the switch reports 'is this one on' — the constant-accessible-name iron law lives in the switch entry.\t名称一旦随状态变化,读屏在焦点处播报的名称与状态就错位";
export const P_COMPONENTS_CHECKBOX_2 = "components/input\tpairs-with\t同一张表单里的邻居:多选组的组播报与输入框的状态文案播报共用一套 aria 管线——字段级无障碍在 input 条目逐条展开。\tNeighbors on the same form: the group's announcements and the field's status messages share one aria pipeline — field-level accessibility unfolds in the input entry.\t挂到输入框,读屏在聚焦时一并朗读";
export const P_COMPONENTS_COLLAPSE_PANEL_1 = "components/tabs\tcontrasts\t同管「内容可见性」二选一:标签页预载全部面板、切换只改显示;折叠面板默认全收、按需展开——平铺与收纳两种信息策略。\tTwo ways to own content visibility: tabs preload all panels and switching only changes display; accordions collapse by default and expand on demand.\t切换只改显示,不换页面";
export const P_COMPONENTS_COLLAPSE_PANEL_2 = "components/dropdown\tcontrasts\t都把「更多」收进触发器,收的东西不同:折叠面板就地展开内容,下拉浮层展开的是动作命令——APG 对 menu button 的定义划出边界。\tBoth tuck 'more' behind a trigger, but what unfolds differs: accordions reveal content in place, dropdowns reveal a list of action commands — APG's menu-button definition draws the line.\t「opens a menu of actions or commands」";
export const P_COMPONENTS_COMMAND_PALETTE_1 = "components/dropdown\tcontrasts\t同是「触发器呼出列表」:下拉是定点动作菜单、方向键漫游,命令面板是可搜索的 combobox + listbox——规模与召回不同,选型对照读。\tBoth are trigger-summoned lists: the dropdown is a pinned action menu with roving arrows, the palette a searchable combobox+listbox — different scale, read as a selection guide.\t焦点由方向键漫游管理(roving focus)";
export const P_COMPONENTS_COMMAND_PALETTE_2 = "components/input\trequires\t命令面板的语义骨架就是一个输入框:先懂 label 关联、清空、占位这些 textbox 基本语义,combobox 弹层才读得动。\tThe palette's semantic skeleton is an input: understand label binding, clearing and placeholder textbox basics first, or the combobox popup won't parse.\t原生元素已经内置了 APG textbox 模式";
export const P_COMPONENTS_DATE_PICKER_1 = "components/cascader\tcontrasts\t同为「触发器 + 浮层」选择器:月历是 7 列 grid 单层,级联是逐级多列重建——浮层结构的两种形态对照。\tBoth trigger-plus-popup pickers: the month calendar is a single 7-column grid, the cascade rebuilds column by column — two popup structures side by side.\t级联选择是「触发器 + 多列浮层」两层结构";
export const P_COMPONENTS_DATE_PICKER_2 = "components/select\tpairs-with\t同族选择器共享一套规格:浮层阴影两页逐字同取 antd 浮层主阴影 token,触发器同走 24/32/40px 三档——家族 token 在 select 条目对表。\tThe picker family shares specs: both popups take antd's family boxShadow token verbatim and triggers share the 24/32/40px tiers — tokens tabulated in the select entry.\t浮层阴影逐字取 antd 浮层主阴影 boxShadow";
export const P_COMPONENTS_DRAWER_1 = "components/collapse-panel\tcontrasts\t都做就地展开,重轻有别:折叠面板收放「标题行+内容区」的正文段落,抽屉承载留在主任务上下文的重子任务——同一根轴的两档。\tBoth expand in place, at different weights: accordions fold body sections under a title row, drawers carry heavy subtasks that stay in the main context — two tiers of one axis.\t「标题行 + 可展开内容区」的成组结构";
export const P_COMPONENTS_DRAWER_2 = "components/modal\tcontrasts\t浮层面板二选一:模态盖住页面、外部内容 inert;抽屉贴边滑入、mask=off 时页面仍可交互——打断强度在这条边界上定。\tA floating-panel choice: modals cover the page with outside content inert; drawers slide in from an edge and with mask off the page stays interactive.\t外部内容对交互「inert」";
export const P_COMPONENTS_DROPDOWN_1 = "components/breadcrumb\tpairs-with\t资源管理器地址栏的「面包屑 + 下拉」混合形态:段间箭头展开同层兄弟目录——动作菜单语义嫁接到层级路径上。\tExplorer's address bar is the 'breadcrumb + dropdown' hybrid: per-segment arrows unfold same-level siblings — action-menu semantics grafted onto a hierarchy path.\t「面包屑 + 下拉」的混合形态";
export const P_COMPONENTS_DROPDOWN_2 = "components/nav-menu\tpairs-with\t导航菜单的二级项就聚合在下拉菜单里,头像用户菜单挂同一套 menu 语义——dropdown 的触发器+浮层骨架是导航的直接零件。\tA nav's second level aggregates inside dropdown menus, and the avatar user menu mounts the same menu semantics — the dropdown's trigger+popup skeleton is the nav's direct part.\t二级导航聚合在下拉菜单里";
export const P_COMPONENTS_EMPTY_1 = "components/table\tpairs-with\t容器嵌空态的标准现场:表格无数据时整表被空态卡替换、读屏不必先听完表结构——empty 的「替换者」原则在 table 条目落地。\tThe standard container-embeds-empty scene: with zero rows the whole table is replaced by the empty card, so screen readers skip the table structure — the 'replacer' principle lands in the table entry.\t避免读屏先读完整表才读「无内容」";
export const P_COMPONENTS_EMPTY_2 = "components/typography\tpairs-with\t空态卡的标题/说明/次级文案就是一套小排印:标题 16px、说明 13–14px、caption 只用于时间戳与备注——档位表在 typography 条目。\tThe empty card's title/description/secondary text is a small type system: 16px title, 13–14px description, caption only for timestamps and notes — the tier table lives in the typography entry.\tcaption 只用于时间戳、备注等辅助信息";
export const P_COMPONENTS_ICON_1 = "components/alert\tpairs-with\t警告块的「颜色+图标」双通道兜底就是图标的 currentColor 机制:一处变色、文字与图标同步——icon 条目给机制,alert 条目给用法。\tThe alert's color+icon dual channel is currentColor at work: one color change moves text and icon together — the mechanism in the icon entry, the usage in the alert entry.\t靠 `currentColor` 与语义色同源";
export const P_COMPONENTS_ICON_2 = "components/badge\tpairs-with\t图标按钮挂小红点是最常见的宿主组合:dot 形态去掉数字、缩成圆点,只报「有新内容」——icon 与 badge 的寄生关系。\tAn icon button with a red dot is the most common host pairing: the dot form drops the number into a circle, signaling only 'something new'.\t小红点(dot)是同一元素的另一种填充态";
export const P_COMPONENTS_INPUT_1 = "components/select\tpairs-with\t可清空、状态边框、占位色——这些字段语义在 Select 家族整体复用;combobox 的「探索不丢选择」键盘契约也从输入侧延伸。\tClearable, status borders, placeholder color — field semantics reused wholesale by the Select family; the combobox 'explore without losing your pick' keyboard contract extends from the input side.\t「探索不丢选择」是 combobox 区别于单选 listbox 的关键";
export const P_COMPONENTS_INPUT_2 = "components/date-picker\tpairs-with\t日期选择器的触发器就是一枚受控输入框:选中即回填字段、Esc 还焦点——字段规范在 input,回填行为在 date-picker。\tThe date picker's trigger is a controlled input: picking fills the field, Esc returns focus — field rules in input, the fill behavior in date-picker.\t选中即回填出发日期字段";
export const P_COMPONENTS_MODAL_1 = "components/watermark\tpairs-with\t弹层之上有水印吗:antd inherit=true 时水印传导到 Modal/Drawer 之上——模态条目讲遮罩层,水印条目讲它压在谁上面。\tShould watermarking sit above overlays: with antd inherit=true the watermark propagates above Modal/Drawer — the modal entry owns the mask layer, the watermark entry owns what covers it.\t水印会传导到 Modal/Drawer 等弹层之上";
export const P_COMPONENTS_MODAL_2 = "components/toast\tcontrasts\t反馈打断阶梯的两档:模态拦下一切直到你选择,toast 不夺焦点、到期自动消失——需要打断就升级 alertdialog,这条阶梯两页各占一段。\tTwo rungs of the interruption ladder: the modal blocks everything until you choose, the toast never steals focus and expires — escalate to alertdialog when you must interrupt.\t需要打断用户就改用 alertdialog";
export const P_COMPONENTS_NAV_MENU_1 = "components/tabs\tcontrasts\t导航与标签轴常被混用:导航跳页换区,标签轴在页面内换面板(浏览器「每个标签一个页面」是隐喻源头)——层级不同,别互相顶替。\tNav and tab axes get conflated: navigation jumps pages, tab axes swap panels inside one page (the browser tab is the metaphor's source) — different levels, don't substitute.\t每个标签一个页面,可关闭、可拖拽重排";
export const P_COMPONENTS_NAV_MENU_2 = "components/avatar\tpairs-with\t导航条右端的头像按钮挂着用户菜单:头像本身不做导航、只作为菜单锚点——导航条与头像菜单的组合范式。\tThe avatar button at the nav's end hosts the user menu: the avatar doesn't navigate, it only anchors the menu — the nav-plus-avatar-menu pattern.\t头像本身不做导航,只作为菜单锚点";
export const P_COMPONENTS_NAV_MENU_3 = "components/drawer\tpairs-with\t窄屏导航的去处就是抽屉:头部导航折叠为汉堡、菜单面板从侧缘滑入——导航条目的响应式收写在 drawer 条目展开。\tThe narrow-viewport nav's destination is a drawer: the header folds into a hamburger and the menu panel slides in from the side — the nav's responsive collapse unfolds in the drawer entry.\t窄视口下头部导航折叠为汉堡按钮";
export const P_COMPONENTS_RATE_SCORE_1 = "components/tooltip\tpairs-with\t星级档位含义可走 tooltip 承载,但底线写明:任何「不看提示就做不对」的信息都不该只住在 tooltip 里——评分的文字回显是硬要求。\tStar-tier meanings may ride tooltips, with the floor stated: nothing that 'can't be done right without the tip' should live only in a tooltip — textual echo of the score is mandatory.\t任何「不看提示就做不对」的信息都不该只住在 tooltip 里";
export const P_COMPONENTS_RATE_SCORE_2 = "components/icon\tpairs-with\t星形就是图标字形:灰底星描边档、金填充星着色档——SF Symbols 的「颜色由 tint 驱动」与评分的激活色是同一套机制。\tStars are icon glyphs: gray base stars stroked, gold fill stars tinted — SF Symbols' tint-driven color and the rating's active color are one mechanism.\t颜色由 tint color 驱动";
export const P_COMPONENTS_SELECT_1 = "components/dropdown\tcontrasts\t同一「触发按钮 + 浮层」骨架的两种语义:选择器选「值」并回填,下拉发「动作」即执行——选值与命令二选一。\tOne trigger-plus-popup skeleton, two semantics: the select picks a value and fills it back, the dropdown fires an action — value vs command.\t触发按钮 + 浮层动作列表";
export const P_COMPONENTS_SELECT_2 = "components/command-palette\tcontrasts\t同一 APG「Combobox with Listbox Popup」模式的两种规模:select 选定枚举值,命令面板子序列搜全站命令——选项多到要搜索时升级。\tTwo scales of one APG 'Combobox with Listbox Popup' pattern: select fixes an enum value, the palette subsequence-searches site-wide commands — escalate when options need search.\t「Combobox with Listbox Popup」模式";
export const P_COMPONENTS_STEPPER_1 = "components/button\trequires\t步骤头就是一枚枚原生按钮:aria-label 带状态、Enter/Space 激活——先懂按钮的免费键盘语义,步骤条的可点性才立得住。\tStep heads are native buttons: aria-labels carry state, Enter/Space activate — understand the button's free keyboard semantics before step-bar interactivity makes sense.\tSpace/Enter 激活由浏览器免费提供";
export const P_COMPONENTS_STEPPER_2 = "components/timeline\tcontrasts\t都按序叙事而方向相反:步骤条是前瞻的「承诺清单」,时间线是回溯的事件记录(正序符合流程叙事、适合步骤复盘)。\tBoth narrate in order, opposite directions: the stepper is a forward-looking promise list, the timeline a retrospective event log (forward order suits step retrospectives).\t正序符合流程叙事(先发生在上),适合步骤复盘";
export const P_COMPONENTS_SWITCH_1 = "components/button\trequires\t拨杆本体就是原生 button 加 role=\"switch\":全部交互语义由按钮承担、Space 免费给——不另写键盘代码。\tThe switch's lever is a native button with role=\"switch\": button semantics carry all interaction and Space comes free — no extra keyboard code.\t按钮的全部语义由原生 `<button>` 承担";
export const P_COMPONENTS_SWITCH_2 = "components/rate-score\tcontrasts\t「一击即改」输入的二选一:开关只有二态、即改即生效;评分带档位与撤销(「再点一次撤销」)——值域不同,反馈语义也不同。\tA one-tap-input choice: the switch is binary and applies instantly; the rating has tiers plus undo ('click again to clear') — different value ranges, different feedback.\t「再点一次撤销」是评分区别于普通单选组的关键交互";
export const P_COMPONENTS_TABLE_1 = "components/tag\tpairs-with\t表格行内的类别/状态标注就是 tag 的行内用法:GitHub 用固定颜色区分 issue 类别——彩色小标签让扫读行不串义。\tIn-row category/status labels are tags at row scale: GitHub tells issue categories apart with fixed colors — small color labels keep row scanning honest.\t同一仓库用固定颜色区分 bug/feature/documentation 等类别";
export const P_COMPONENTS_TABLE_2 = "components/typography\tpairs-with\t单元格的超长文本靠省略三件套压行、title 补全文——typography 条目把「长列表单元格不用省略会撑破栅格」写成对照。\tOverlong cell text compresses via the ellipsis trio with title carrying the full text — the typography entry tables 'long list cells burst the grid without ellipsis'.\t长列表单元格不用省略会撑破栅格";
export const P_COMPONENTS_TABS_1 = "components/stepper\tcontrasts\t都把内容分成命名区块:标签轴面板平级、随时横跳;步骤条只在线性主线上、有先后与回退规则(回退必须保留已填数据)。\tBoth split content into named blocks: tab panels are peers you can jump between freely; steppers walk one linear main line with order and return rules (returns must keep entered data).\t可回退的向导必须在回退时保留已填数据";
export const P_COMPONENTS_TAG_1 = "components/toast\tcontrasts\t标注件与提醒件分域:标签常驻标注状态,自动消失的反馈属于 toast——且「关键信息永远不走 toast,走持久 banner」。\tLabels and reminders live in different domains: tags annotate standing state, auto-dismissing feedback belongs to toast — and critical info never rides a toast.\t关键信息永远不走 toast,走持久 banner 或 alertdialog";
export const P_COMPONENTS_TIMELINE_1 = "components/icon\tpairs-with\t时间线的加载点是「加载中图标旋转」的现成例外:静态字形纪律之外唯一常见动效——旋转停了,状态改由文字承载。\tThe timeline's loading dot is the canonical exception to 'icons are static glyphs': the one common animation — and when spin stops, text carries the state.\t唯一常见例外是「加载中」图标的旋转(spin)";
export const P_COMPONENTS_TIMELINE_2 = "components/typography\tpairs-with\t「时间/标题/描述」三层小字就是聊天列表式三层文字:字号与颜色深浅直接编码优先级——排印档位在 typography 条目。\tTime/title/description is a chat-list-style three-layer text stack: size and color depth encode priority directly — the tiers live in the typography entry.\t每行三层文字:联系人名(默认色)、消息摘要(次级灰)、时间戳(更小更浅)";
export const P_COMPONENTS_TOAST_1 = "components/tooltip\tcontrasts\t同为不打断的浮层而职责相反:tooltip 是悬停说明、纯文本短句不夺焦点;toast 报告操作结果、到期消失——说明与结果二选一。\tBoth non-blocking floaters with opposite jobs: tooltips hover-explain as plain text that never takes focus, toasts report outcomes and expire — explanation vs result.\t气泡是纯文本短句,不进入 Tab 序列、不夺取焦点";
export const P_COMPONENTS_TOAST_2 = "components/upload-states\tpairs-with\t上传的非阻断反馈就是 toast 语义:上限提示「短提示后自动消失,不阻断已上传文件」——失败重试另有行内通路。\tUpload's non-blocking feedback is toast semantics: the limit notice 'auto-dismisses shortly without blocking uploaded files' — failures retry inline instead.\t短提示后自动消失,不阻断已上传文件";
export const P_COMPONENTS_TOOLTIP_1 = "components/dropdown\tcontrasts\t一句话分清:tooltip 承载只读说明、Esc 即藏;dropdown 承载可点操作、Esc 关闭并把焦点还给触发钮——说明与动作二选一。\tOne sentence apart: tooltips hold read-only text and hide on Esc; dropdowns hold clickable actions, and Esc closes while returning focus to the trigger.\tEscape 关闭并把焦点还给触发钮";
export const P_COMPONENTS_TOOLTIP_2 = "components/typography\tpairs-with\t被省略文本的全文出口就是 tooltip:typography 的省略惯例写明「截断处补 title(或 ellipsis 的 tooltip)承载全文」。\tThe full text of truncated copy exits through a tooltip: the typography entry's ellipsis convention says 'patch a title (or ellipsis tooltip) at the cut to carry the full text'.\t截断处补 `title`(或 antd ellipsis 的 tooltip,06 §4.4)承载全文";
export const P_COMPONENTS_TYPOGRAPHY_1 = "components/icon\tpairs-with\t文字旁的图标以 1em 与文字天然等高(antd width/height=1em)——字阶与图标尺寸共享一套底数,混排不破基线。\tIcons beside text ride 1em to sit naturally equal in height (antd width/height=1em) — type scale and icon size share one base so baselines survive mixing.\t行内用法:1em 与文字天然等高(antd width/height=1em)";
export const P_COMPONENTS_UPLOAD_STATES_1 = "components/modal\tcontrasts\t长任务别关进模态:Carbon 明诫模态框里别放多文件上传——与「内容超过两屏改用抽屉或页面」是同一条边界。\tDon't cage long tasks in a modal: Carbon explicitly warns against multi-file upload inside one — the same line as 'past two screens, move to a drawer or page'.\t内容超过两屏改用抽屉或页面";
export const P_COMPONENTS_UPLOAD_STATES_2 = "components/button\tpairs-with\t上传入口是一枚真按钮:Space/Enter 打开选择框,对话框关闭后焦点回触发元素——按钮条目的「关闭则回触发按钮」是键盘底线。\tThe upload entry is a real button: Space/Enter opens the picker and focus returns to the trigger on close — the button entry's 'on close, return to the trigger button' is the keyboard floor.\t关闭则回触发按钮";
export const P_COMPONENTS_WATERMARK_1 = "components/card\tpairs-with\t水印 demo 的宿主就是一张内容卡:卡片是四段式容器、水印层 aria-hidden 平铺其上——正文卡与装饰层的分工。\tThe watermark demo's host is a content card: the card is a four-part container and the watermark layer, aria-hidden, tiles above it — content card vs decoration layer.\t卡片是四段式容器,顺序固定";
export const P_COMPONENTS_WATERMARK_2 = "components/icon\tpairs-with\t水印层与装饰图标同守一条纪律:aria-hidden、不承载必读信息、读屏跳过——装饰层一律不进语义树。\tThe watermark layer and decorative icons share one discipline: aria-hidden, carrying no must-read info, skipped by screen readers — decoration never enters the semantic tree.\t装饰图标:aria-hidden,读屏跳过";
export const partComponents: Record<string, CuratedRelation[]> = expandCurated({
/* ── 警告提示:与 toast 三分反馈职责;与 tag 分清「警示 vs 标注」 ── */
  "components/alert": [P_COMPONENTS_ALERT_1, P_COMPONENTS_ALERT_2],
/* ── 头像:小尺寸靠 tooltip 补全名;组溢出折叠成 +N 徽标 ── */
  "components/avatar": [P_COMPONENTS_AVATAR_1, P_COMPONENTS_AVATAR_2],
/* ── 徽标:计数常驻在 Tab 入口上;与 tag 分清「计数 vs 标注」 ── */
  "components/badge": [P_COMPONENTS_BADGE_1, P_COMPONENTS_BADGE_2],
/* ── 面包屑:与导航条分工「上楼 vs 换区」;与标签轴分层级与序列 ── */
  "components/breadcrumb": [P_COMPONENTS_BREADCRUMB_1, P_COMPONENTS_BREADCRUMB_2],
/* ── 按钮:对话框是按钮纪律的考场;图标按钮是两者交界 ── */
  "components/button": [P_COMPONENTS_BUTTON_1, P_COMPONENTS_BUTTON_2],
/* ── 卡片:容器不是控件,操作归卡内按钮;卡内标注交给 tag ── */
  "components/card": [P_COMPONENTS_CARD_1, P_COMPONENTS_CARD_2],
/* ── 级联:与 Select 分扁平与树形;多选模式的勾选底座在 checkbox ── */
  "components/cascader": [P_COMPONENTS_CASCADER_1, P_COMPONENTS_CASCADER_2],
/* ── 多选组:与 switch 分「选了哪几项 vs 开没开」;与 input 同一表单管线 ── */
  "components/checkbox": [P_COMPONENTS_CHECKBOX_1, P_COMPONENTS_CHECKBOX_2],
/* ── 折叠面板:与 tabs 分「收纳 vs 平铺」;与 dropdown 分内容与动作 ── */
  "components/collapse-panel": [P_COMPONENTS_COLLAPSE_PANEL_1, P_COMPONENTS_COLLAPSE_PANEL_2],
/* ── 命令面板:与 dropdown 分定点与全站;先修 input 的 textbox 语义 ── */
  "components/command-palette": [P_COMPONENTS_COMMAND_PALETTE_1, P_COMPONENTS_COMMAND_PALETTE_2],
/* ── 日期选择器:与 cascader 对照浮层结构;与 select 共享浮层规格 ── */
  "components/date-picker": [P_COMPONENTS_DATE_PICKER_1, P_COMPONENTS_DATE_PICKER_2],
/* ── 抽屉:与折叠面板分轻重;与 modal 分打断强度 ── */
  "components/drawer": [P_COMPONENTS_DRAWER_1, P_COMPONENTS_DRAWER_2],
/* ── 下拉菜单:面包屑+下拉混合形态;二级导航聚合在下拉里 ── */
  "components/dropdown": [P_COMPONENTS_DROPDOWN_1, P_COMPONENTS_DROPDOWN_2],
/* ── 空状态:整表替换与 table 同准则;空态文案是一套小排印 ── */
  "components/empty": [P_COMPONENTS_EMPTY_1, P_COMPONENTS_EMPTY_2],
/* ── 图标:警告块的双通道靠 currentColor;dot 徽标寄生在图标上 ── */
  "components/icon": [P_COMPONENTS_ICON_1, P_COMPONENTS_ICON_2],
/* ── 输入框:字段语义被 Select 家族复用;触发器回填日期字段 ── */
  "components/input": [P_COMPONENTS_INPUT_1, P_COMPONENTS_INPUT_2],
/* ── 模态:与 toast 分打断阶梯;水印会传导到弹层之上 ── */
  "components/modal": [P_COMPONENTS_MODAL_1, P_COMPONENTS_MODAL_2],
/* ── 导航菜单:与标签轴分「换区 vs 换面板」;头像挂用户菜单;窄屏收成抽屉 ── */
  "components/nav-menu": [P_COMPONENTS_NAV_MENU_1, P_COMPONENTS_NAV_MENU_2, P_COMPONENTS_NAV_MENU_3],
/* ── 评分:档位文案与 tooltip 边界;星形字形即图标着色机制 ── */
  "components/rate-score": [P_COMPONENTS_RATE_SCORE_1, P_COMPONENTS_RATE_SCORE_2],
/* ── 选择器:与 dropdown 分选值与发令;与命令面板分枚举与全站搜索 ── */
  "components/select": [P_COMPONENTS_SELECT_1, P_COMPONENTS_SELECT_2],
/* ── 步骤条:步骤头是原生按钮(先修);与时间线分前瞻与回溯 ── */
  "components/stepper": [P_COMPONENTS_STEPPER_1, P_COMPONENTS_STEPPER_2],
/* ── 开关:拨杆即原生按钮;与评分分二态与档位撤销 ── */
  "components/switch": [P_COMPONENTS_SWITCH_1, P_COMPONENTS_SWITCH_2],
/* ── 表格:行内标注交给 tag;单元格文本靠省略三件套 ── */
  "components/table": [P_COMPONENTS_TABLE_1, P_COMPONENTS_TABLE_2],
/* ── 标签页:与步骤条分平级与线性 ── */
  "components/tabs": [P_COMPONENTS_TABS_1],
/* ── 标签:自动消失的反馈归 toast;语义色与时间线节点同契约 ── */
  "components/tag": [P_COMPONENTS_TAG_1],
/* ── 时间线:加载点是图标旋转的例外;三层小字即排印档位 ── */
  "components/timeline": [P_COMPONENTS_TIMELINE_1, P_COMPONENTS_TIMELINE_2],
/* ── 吐司:与 tooltip 分说明与结果;上传的非阻断反馈同语义 ── */
  "components/toast": [P_COMPONENTS_TOAST_1, P_COMPONENTS_TOAST_2],
/* ── 工具提示:与 dropdown 分只读说明与动作;省略文本的全文出口 ── */
  "components/tooltip": [P_COMPONENTS_TOOLTIP_1, P_COMPONENTS_TOOLTIP_2],
/* ── 文字层级:图标以 1em 与文字等高 ── */
  "components/typography": [P_COMPONENTS_TYPOGRAPHY_1],
/* ── 上传:长任务别关进模态;入口是一枚真按钮 ── */
  "components/upload-states": [P_COMPONENTS_UPLOAD_STATES_1, P_COMPONENTS_UPLOAD_STATES_2],
/* ── 水印:宿主是内容卡;与装饰图标同守 aria-hidden 纪律 ── */
  "components/watermark": [P_COMPONENTS_WATERMARK_1, P_COMPONENTS_WATERMARK_2],
});
