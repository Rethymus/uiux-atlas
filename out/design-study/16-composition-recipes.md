# 16 · 设计系统「组合配方」专项:大厂如何把原子模式组合成完整方案

> 调研日期:2026-11-24 · 服务对象:本站 /recipes/ 设计配方层
> 方法:多引擎检索(fox_search 多引擎链 + 内置 WebSearch + Bing/DDG 交叉)+ 官方一手来源直抓(Apple HIG 官方 Markdown 端点 `.md`、AntV 官方 `llms.txt` + `.md` 端点、Jina 渲染兜底)+ URL 状态码逐一探测交叉印证。所有「核验」均指本会话实际抓取正文读取;未抓到正文的项一律标注「未证实/未核验」。

---

## 0. 关键发现:各大厂的「组合层」现状一览

| 体系 | 组合层形态 | 官方入口 | 本次核验状态 |
|---|---|---|---|
| Apple HIG | **Patterns 分类(23 个模式)** + 每页 Best Practices | developer.apple.com/design/human-interface-guidelines/patterns | ✅ 已核验(官方 .md) |
| Ant Design | **「设计模式」规范章节(10 原则)+「设计模式-探索」页面级模板(列表/表单/结果/工作台/异常/空状态)+ ProComponents(ProTable=ProForm+Table)** | ant.design/docs/spec/overview-cn;procomponents.ant.design | ✅ 已核验 |
| TDesign | **设计指南(layout/motion 全数值)+ TDesign Starter 页面模板(仪表盘/列表/表单/详情)**;`/design/solutions` 实际重定向至首页 | tdesign.tencent.com/design/layout · /design/motion · /starter | ✅ 已核验(layout/motion 全文;solutions 重定向已实测) |
| Arco Design | **物料平台「区块/页面模板」体系(arco init 六种模板)+ 组件级 spec 页** | arco.design/docs/material/project-template;arco.design/docs/spec/philosophy | ✅ 已核验 |
| Semi Design | **「模板」页(11 类页面模板)+ DSM 主题 + dsm_vchart 数据可视化** | semi.design/template/zh-CN | ✅ 已核验 |
| Material 3 | **原 `applying-material` 已 404**,组合指导重组为 `foundations/designing/*` + `usability` 设计战术 + `layout/*`(scaffold/grids/breakpoints/canonical-examples)+ M3 Expressive 弹簧物理 | m3.material.io/foundations/designing/overview 等 | ✅ 已核验(含旧 URL 404 实测) |

---

## 1. Apple HIG 的组合观

官方提供每页 Markdown 版正文(同 URL + `.md`),本节全部要点均于本会话从 `.md` 正文逐条读取。

### 1.1 Layout(层级嵌套原则)
来源:https://developer.apple.com/design/human-interface-guidelines/layout (页面更新 2026-09-09)
- **视觉层级五规则**:①按相对重要性排序,重要内容放顶部/leading 侧(阅读顺序);②用对齐帮助扫读、用**缩进表达从属**("people perceive indented items as subordinate");③用负空间/容器形状/分隔线分组;④**渐进披露**(progressive disclosure)降低初始内容量;⑤**区分控件与内容层**——控件用 Liquid Glass + scroll edge effect 抬升,全屏背景延伸到 sidebar/toolbar 之下。
- 组合工具:layout guides、safe area、size classes(compact/regular);**按 size class 而非设备型号决定布局**。
- 硬数值:tvOS 安全区 **上下 60pt / 左右 80pt**;tvOS 网格横向间距 **40pt**、未聚焦行最小纵向间距 **100pt**(2~9 列各档未聚焦内容宽度 860/560/410/320/260/217/184/160pt);visionOS 按钮中心距 **≥60pt**。
- 组合级 API:`composing custom layouts`(SwiftUI 自定义布局组合)。

### 1.2 Materials(材质叠加规则)——玻璃卡的直接官方依据
来源:https://developer.apple.com/design/human-interface-guidelines/materials (2025-09-09 更新,Liquid Glass 时代)
- 材质定义:"a visual effect that creates a sense of depth, layering, and hierarchy between foreground and background elements"。
- **两类材质**:Liquid Glass(控件与导航的功能层,浮在内容层之上)+ standard materials(内容层内的视觉区分)。
- **层级铁律:"Don't use Liquid Glass in the content layer."** ——玻璃只给交互元素;例外:内容层中滑杆/开关等瞬时交互元素激活时可呈现 Liquid Glass。
- **"Use Liquid Glass effects sparingly."** 过度使用会分散注意力、扰乱层级。
- 两个变体:**regular**(模糊+调亮度保可读性,适合 alert/sidebar/popover)与 **clear**(高透,只给媒体背景之上的组件)。
- **硬数值:clear 变体下若底层内容亮,加 35% 不透明度的暗色压暗层**(dark dimming layer of 35% opacity)。
- iOS 标准材质四档:ultraThin / thin / **regular(默认)** / thick;越厚对比越好、越薄越保留背景语境。
- vibrancy 层级:label(default/secondary/tertiary/quaternary)——**quaternary 禁止用于 thin/ultraThin**(对比过低);材质按**语义**选,不按颜色选。

### 1.3 Motion(动效编排衔接)
来源:https://developer.apple.com/design/human-interface-guidelines/motion
- 动效要有目的、可关闭、反馈动效**短促精准**;高频交互**一般不加动效**。
- Liquid Glass 动效对**直接触摸**给更强的触感反馈,触板交互则收敛(材质动效随输入方式编排)。
- **硬数值:visionOS 避免约 0.2 Hz 的持续振荡**(人对该频率极敏感)——摇晃类动效衰减设计的唯一官方频率依据;视野边缘回避运动。
- watchOS 布局动画自带 easing,不可关闭。

### 1.4 Patterns 分类(23 个模式)
来源:https://developer.apple.com/design/human-interface-guidelines/patterns
清单(全部实测可访问):Charting data、Collaboration and sharing、Drag and drop、Entering data、Feedback、File management、Going full screen、Launching、Live-viewing apps、**Loading**、Managing accounts、**Managing notifications**、**Modality**、Multitasking、Offering help、**Onboarding**、Playing audio、Playing haptics、Playing video、Printing、Ratings and reviews、**Searching**、Settings、Undo and redo、Workouts。

### 1.5 与配方直接相关的模式页要点(均已核验正文)
- **Loading**(https://developer.apple.com/design/human-interface-guidelines/loading):"Show something as soon as possible"——用占位文本/图形/动画先占位,**内容到达即替换**;确定时长用 determinate、不确定用 indeterminate。→ 骨架屏官方依据。
- **Feedback**(…/feedback):状态信息用被动方式呈现,危险操作才打断;反馈必须多通道可达(视觉/文本/声音/触觉)。
- **Notifications**(…/notifications):呈现形态四类——横幅/锁屏视图、图标 badge、通知中心列表;long-look 自定义通知;**横幅显示秒数官方未给出 → 未证实**。
- **Onboarding**(…/onboarding):onboarding 在 launching 之后、不属于启动流程;**用可交互方式教学**;上下文相关提示优于单一 onboarding 流(近目标区显示,TipKit);前置流程要简短;教程可跳过且不再重复弹出;**推迟非必要设置**,给默认值;权限请求整合进 onboarding 以解释理由;评分/付费请求放在体验之后。
- **Searching**(…/searching):搜索重要就给主位置;**全应用一个可发现的搜索入口**;显示当前 scope;给最近搜索与预测建议。
- **Buttons**(…/buttons):**"Always include a press state for a custom button."**——按压反馈铁律;用样式而非尺寸区分主选项;主按钮绑 Return 键;按钮内嵌活动指示器表达延迟;spring loading(按住不放激活)。
- **Typography**(…/typography):text styles 构成排版层级;Dynamic Type 系统级缩放;**iOS 默认(Large)档:Body 17pt/行距22,Large Title 34pt/41**;2025-12 新增 emphasized weight 列;visionOS 额外 Extra Large Title 1/2(编辑类大排版)。

---

## 2. Ant Design:模式章节 + 页面模板 + ProComponents 组合约定

### 2.1 规范地图(全部 URL 实测 200,尾斜杠规范形式)
来源:https://ant.design/docs/spec/overview-cn/
- **全局样式**:colors-cn / layout-cn / font-cn / icon-cn / dark-cn / **shadow-cn(阴影规范)**。
- **设计模式**:feedback / navigation / data-entry / data-display / data-format / copywriting / buttons / data-list + **10 原则页**:亲密性 proximity、对齐 alignment、对比 contrast、重复 repetition(视觉四则)+ 直截了当 direct、足不出户 stay、简化交互 lightweight、提供邀请 invitation、**巧用过渡 transition**、即时反应 reaction(交互六则)。
- **模板文档**:visualization-page-cn(数据可视化页)、detail-page-cn(详情页)。
- **设计模式-探索(页面级模板)**:research-form-cn(表单页)、research-list-cn(列表页)、research-result-cn(结果页)、research-workbench-cn(工作台)、research-exception-cn(异常页)、research-navigation-cn、research-message-and-feedback-cn、**research-empty-cn(空状态)**。
- 设计价值观:values-cn(相同 10 条设计原则挂载于此)。

### 2.2 布局与间距
来源:https://ant.design/docs/spec/layout-cn/
- **24 栅格体系**;网格基数 **8**;统一画板 **1440**(主流 1920/1440/1366,个别 1280);Gutter 固定、Column 随宽度伸缩;"区块从 column 开始到 column 结束"。
- 动效规范页 motion-cn:**自然/高效/克制**三原则;出场"整块直接消失"、不设队列依次出场;时长数值不在规范正文,而在组件 Design Token(见 2.4)。

### 2.3 阴影:三级海拔体系(精确 CSS 已核验)
来源:https://ant.design/docs/spec/shadow-cn/
- **第 0 层**:紧贴地面无阴影(输入框);**第 1 层**:操作触发的临时悬浮(**卡片 hover**);**第 2 层**:由地面展开且跟随移动(**下拉面板**);**第 3 层**:独立运动(**对话框**)。
- 方向语义:down=组件本身;up=底部导航/工具栏;left=右侧导航/抽屉/固定表格列;right=左侧导航/抽屉。
- 精确值(↓方向):
  - `@shadow-1`: `0 1px 2px -2px rgba(0,0,0,.16), 0 3px 6px 0 rgba(0,0,0,.12), 0 5px 12px 4px rgba(0,0,0,.09)`
  - `@shadow-2`: `0 3px 6px -4px rgba(0,0,0,.12), 0 6px 16px 0 rgba(0,0,0,.08), 0 9px 28px 8px rgba(0,0,0,.05)`
  - `@shadow-3`: `0 6px 16px -8px rgba(0,0,0,.08), 0 9px 28px 0 rgba(0,0,0,.05), 0 12px 48px 16px rgba(0,0,0,.03)`
- 规律:层级越高 → 透明度越低、blur/spread 与偏移越大。

### 2.4 组件组合的硬数值(全部取自官方组件页 Token/API 表)
- **Message**(https://ant.design/components/message-cn/):duration 默认 **3 秒**;top 默认 **8**;maxCount 超限自动关最早;**key 复用同条消息**;`stack` 堆叠模式(6.4.0)。Token:motionDurationFast **0.1s** / Mid **0.2s** / Slow **0.3s**;motionEaseInOut `cubic-bezier(0.645,0.045,0.355,1)`。
- **Notification**(https://ant.design/components/notification-cn/):duration 默认 **4.5 秒**;placement 默认 **topRight**;`useNotification` 支持 **stack {threshold:3}**、**showProgress(5.18)**、**pauseOnHover(默认 true)**;width **384**;zIndexPopup **2050**;top/bottom 默认 **24px**;role 默认 alert。
- **Skeleton**(https://ant.design/components/skeleton-cn/):**"只在第一次加载数据时使用骨架屏"**;loading 属性切换占位/子组件;占位=头像+标题+段落组合模拟真实形状。Token:titleHeight **16**、paragraphLiHeight **16**、paragraphMarginTop **28**、blockRadius **4**。
- **Steps**(https://ant.design/components/steps-cn/):"任务复杂或有先后关系时分解成一系列步骤";**响应式:宽度 <532px 自动转垂直**;status: wait/process/finish/error(可标记出错步骤);type: default/dot/inline/navigation/**panel(登录→验证→支付式线性流)**;percent 进度条。
- **Empty**(https://ant.design/components/empty-cn/):无数据时显式提示+初始化引导;Default/Simple 两档;**children 即 CTA**(`<Empty><Button>创建</Button></Empty>`);Select/Table/Transfer 等组件内部集成 Empty,可 ConfigProvider 全局统一。
- **Table**(https://ant.design/components/table-cn/):密度 `size` large/medium/small;Token **cellPaddingBlock 16/12/8、cellPaddingInline 16/8/8、cellFontSize 14**(三档);固定列必须给 `width` 且配 `scroll.x`;固定表头同;sticky 表头(4.6+);**virtual 虚拟滚动(5.9+,scroll.x/y 必须为 number)**;rowHoverBg #fafafa、headerBorderRadius 8、selectionColumnWidth 32。
- **Modal**(https://ant.design/components/modal-cn/):**keyboard 默认 true(Esc 关闭)**;**`focusable`(6.2.0):`{trap?: boolean, focusTriggerAfterClose?: boolean}`——官方焦点陷阱开关**;autoFocusButton 默认 ok;Modal.method() 的 maskClosable 默认 false(组件内默认 true)。

### 2.5 页面级模板的编排规则(设计模式-探索)
- **列表页**(https://ant.design/docs/spec/research-list-cn/):原则=**易扫读+可寻性**;五种模板:查询表格(字段多、目标明确)/标准列表(概览+统计,可作简易工作台)/卡片列表(无序浏览)/搜索列表(模糊目标)/成员管理;单列布局=过滤模块置顶,双栏=过滤进侧栏;页级批量操作放页底。
- **表单页**(https://ant.design/docs/spec/research-form-cn/):布局四梯度=基础单列→弱分组(一行组合相关短项,**区域内禁止多列**)→区域内分组→卡片分组(>两屏);**设置类分组阈值:<7 项不分组,7~15 建议分组,>15 用页签**;**分步表单**=线性任务拆解+步骤条告知进度+**最后提交前再次确认+结束给明确结果反馈**;可编辑列表四形态阈值:动态增减 ≤3 项、可编辑表格 2~5 项、折叠面板 6~8 项、抽屉 >8 项;三原则=高效/明确/**安全感**(分步或即时保存+后悔药)。
- **结果页**(https://ant.design/docs/spec/research-result-cn/):结果页是**反馈模式中最强的一种**;四部分=结果反馈/结果解释/建议操作/补充信息;**成功可设 3~5 秒自动跳转(主按钮上显示倒计时)**;操作引导 ≤2 项;轻量反馈禁用结果页(改全局提示/通知)。

### 2.6 ProComponents 组合约定
来源:https://procomponents.ant.design/components/table/ ; https://procomponents.ant.design/components/steps-form/ (Jina 正文核验)
- **ProTable = antd Table 封装 + 依托 ProForm 的查询表单一体化**:"封装了很多常用的逻辑…预设行为与预设逻辑";布局示意=查询表单+工具栏+表格三段。
- **`request` 是核心 API**:返回 `{data, success, total}`,**接管 loading**,查询表单值与 params 变更自动重新请求;`debounceTime` 默认 **10ms**。
- **columns schema 驱动**:`valueType` 生成单元格渲染器与查询表单项类型;`search.transform` 转换区间值;`order` 控制查询表单权重排序。
- **组合开关**:`options` 工具栏默认 `{reload:true, density:true, setting:true, fullScreen:false}`(**密度切换是一等工具栏能力**);`cardBordered`/`cardProps` 用 **ProCard 包裹**;`ghost` 取消表格区 padding;`columnsState` 受控列显隐。
- **StepsForm 分步表单**:通过 `Form.Provider` 管理子表单,**每步是完整数据,最后合并提交**;自带进度条管理 API;支持垂直模式、多卡片分步。
- 未证实:ProComponents 官方**模板页**不存在(`/templates` 实测 404);模板组合由 Ant Design Pro(pro.ant.design)承载。

---

## 3. TDesign:全局数值 + 动效系统 + Starter 解决方案

### 3.1 布局系统(全数值核验)
来源:https://tdesign.tencent.com/design/layout
- 画板 1440/1920;布局四区域 Content/Header/Sider/Footer;三种导航布局(侧边/顶部/混合)。
- **网格基数 8px;Gutter 默认 16px;安全边距默认 24px(建议 8 倍数);内容区 12 栅格**。
- **侧边栏:展开 232px / 收起 64px;自动收起断点 992px**。
- 断点:sm 768 / md 992 / lg 1200(断点值刻意下调以规避 Safari 滚动条宽度变化);固定栅格最小宽 768(无侧栏)/704(有侧栏)。
- **间距节奏:8 倍数原则 + 4、12 两档小间距**。

### 3.2 动效系统(全数值核验,组合配方动效衔接的主依据)
来源:https://tdesign.tencent.com/design/motion
- 三原则:**理解/聚焦/共情**;微观动效(icon/勾选/按钮态/**输入框抖动**)vs 宏观动效。
- **三大运动模式(选择由空间关系决定)**:轴运动(有空间关系,XYZ 轴向;X=横向 Tab、Y=纵向 Tab、**Z=弹窗/气泡通知/对话框**)、容器转换(有共享容器)、淡入淡出(前后无关联)。
- **感知恒常性时长公式:桌面端 = 移动端 × 2**;桌面 200~600ms、移动 100~400ms(研究依据:100ms 是感知起点、1000ms 是极限)。
- **时长 Token**:桌面 base **200ms**(微观/淡入淡出)、moderate **240ms**(锚点/选项卡/下拉/树)、slow **280ms**(**抽屉/消息通知/全局提示**);移动 100/120/140ms。
- **缓动 Token**:@standard `cubic-bezier(.38,0,.24,1)`(画面内运动)、@ease-out `cubic-bezier(0,0,.15,1)`(入画)、@ease-in `cubic-bezier(0.82,0,1,.9)`(出画)、@linear(并行渐变);UI 一律 Cubic,Elastic 只给卡通插图。
- **运动编排**:双轴变化用曲线行进(y 轴先缓后陡克服重力);单轴禁用 elastic;九宫格补位走直线、不出画再入画;**页面首次加载不用顺序动画表达内容顺序,直接呈现或淡入淡出**;自查表(动效是否可感知/是否过度编排/删掉动效是否仍传递信息)。

### 3.3 解决方案与模板
- `/design/solutions` **实测重定向至首页**(200 但非独立方案页)→ TDesign 的页面级解决方案由 **TDesign Starter** 承载:首页产品预览明确列出 **仪表盘(概览仪表盘/统计报表)、列表页、表单页、详情页** 四类模板(核验自首页正文)。
- 组件级设计指南(如 https://tdesign.tencent.com/react/components/table?tab=design )存在且 URL 200,但内容为 JS 渲染,**本次未能提取正文 → 组件内设计要点未核验**。

---

## 4. Arco Design 与 Semi Design:模板与区块

### 4.1 Arco
- 规范体系(导航实测):简介 `docs/spec/introduce` → 设计价值观 `docs/spec/values-of-arcodesign` → **设计原则 `docs/spec/philosophy`** → 样式指南 `docs/spec/style-guideline` → **每个组件一份 spec 页**(docs/spec/empty、layout、grid、space、typography…)。
- **设计原则 8 条**(philosophy 正文核验):及时反馈/贴近现实/系统一致性/防止错误发生/遵从习惯/突出重点/错误帮助/人性化帮助;设计语言定位"务实的浪漫主义",价值观=清晰与一致(务实)+韵律与开放(浪漫)。注:价值观页 Jina 抓取未完全加载,两词取自 philosophy 正文引述——**价值观页全文未核验**。
- **物料平台模板体系**(https://arco.design/docs/material/project-template 核验):`arco init` 六种官方模板——**组件模板/区块(Block)模板/页面模板**/工具库模板/组件库模板/Monorepo 模板(后两者官方推荐);区块=介于组件与页面之间的物料粒度。物料市场入口 https://arco.design/material (200);Arco Pro 中后台示例 https://pro.arco.design (200)。

### 4.2 Semi
来源:https://semi.design/template/zh-CN (正文核验)
- **「Semi 模版」= 开箱即用的页面模板+源码**,11 类:表单/对话/设置/个人/用户组/安全信息/登录注册/数据应用/申请/**条件组/侧边条件组**(筛选类模板独立成类)。
- 配套组合能力:**DSM 主题配置器**(semi.design/dsm)、**dsm_vchart 数据可视化主题**、设计转代码(semi.design/code)。
- 未证实:Semi 未以"blocks"命名区块层(模板即页面级);组件级组合规范页本次未核验。

---

## 5. Material 3:patterns 与组合指导(2025-2026 现状)

### 5.1 组合指导的结构性变化(实测)
- **旧入口 `foundations/applying-material` 已 404**(实测)。组合指导重组为:
  - **Designing 章节**:https://m3.material.io/foundations/designing/overview (+ structure / flow / elements / color-contrast,sitemap 实测);
  - **Usability 设计战术**:https://m3.material.io/foundations/usability/overview —— 用 containment/color/size/spacing/placement/**shape morph** 建立视觉层级强调关键动作;motion "use it sparingly";
  - **M3 Expressive 组合说明**:https://m3.material.io/blog/building-with-m3-expressive —— **motion-physics system:spatial springs(空间弹簧)+ effects springs(颜色/透明度变化的弹簧)**,弹簧物理替代固定时长表达"alive、fluid、natural"。
  - Layout 家族:layout-overview / scaffold / grids-spacing / breakpoints / **canonical-examples**(标准组合示例,sitemap 实测)。
- **M3 无官方 "patterns" 章节**(`/foundations/patterns` 404 实测):最接近"组合模式"的官方内容=transition-patterns + canonical-examples + 组件 Usage。

### 5.2 状态层(按压/悬停反馈的官方数值)
来源:https://m3.material.io/foundations/interaction/states/state-layers (正文核验)
- 状态层=半透明覆盖层,**颜色取内容色(on color)而非容器色**;"only one state layer can be applied at a given time"(一次只叠一层)。
- **固定透明度:Hover +8%、Focus +10%、Press +10%、Drag +16%**。
- 状态层尺寸 40dp,交互目标 48dp。
- 配套:applying-states 页(sitemap 实测)。

### 5.3 海拔体系
来源:https://m3.material.io/styles/elevation/tokens ; https://m3.material.io/styles/elevation/applying-elevation (正文核验)
- **六级海拔 0, +1, +2, +3, +4, +5;静止状态只允许 0~+3,+4/+5 保留给用户交互态(hover/dragged)**;hover/focus 通常抬一级。
- **surface tint 已弃用,改用 elevation level tokens**;"Elevation has no shadow or value of its own by default"。
- 海拔表达三法:阴影/色调差(tonal difference)/scrim;**阴影语义:小而锐=近,大而柔=远**。
- 注:具体 dp 值在新版页面为交互图呈现,**正文未列出 0/1/3/6/8/12dp 数字表 → 具体数值未在当前页面证实**(M2 归档页 m2.material.io 有旧值,属历史版本)。

### 5.4 动效 Token(全数值核验)
来源:https://m3.material.io/styles/motion/easing-and-duration/tokens-specs
- 时长:short 50/100/150/**200ms**;medium 250/300/350/**400ms**;long 450/**500**/550/600ms;extra-long 700~1000ms(仅环境类无人输入转场)。
- 官方搭配示例:**选择控件 200ms+Standard;FAB 展开→Sheet 400ms+Emphasized;Card 展开全屏 500ms+Emphasized;环境轮播 1000ms**。
- 缓动:**Standard `cubic-bezier(0.2,0,0,1)`**;standard-decelerate `(0,0,0,1)`;standard-accelerate `(0.3,0,1,1)`;**emphasized-decelerate `cubic-bezier(0.05,0.7,0.1,1)`、emphasized-accelerate `cubic-bezier(0.3,0,0.8,0.15)`**(emphasized 本体为多段 cubic,Android PathInterpolator 五点路径,CSS 无对应、回退 Standard)。

### 5.5 转场模式(组合衔接的官方模式表)
来源:https://m3.material.io/styles/motion/transitions/transition-patterns (正文核验)
- **六大模式:Container transform(最强元素关联,常配 Cards/Lists/search boxes/sheets/FABs/chips)、Forward and backward(层级间前进后退)、Lateral(同级)、Top level、Enter and exit、Skeleton loaders(骨架屏作为转场模式收录)**。
- 官方平台差异表述:"**Android uses a fade as screens slide…iOS uses a parallax effect, meaning the background slides slower than the foreground. This also reduces the amount of motion.**"——视差被官方定义为**减动效**手段。

### 5.6 反馈与加载组件(数值核验)
- **Snackbar**(https://m3.material.io/components/snackbar/guidelines):**无操作按钮的 snackbar 4~10 秒自动消失**;**同时只允许一条**;最多一个动作("Dismiss/cancel"可选);**Web 端自动消失必须配行内反馈或改为可操作才可达**(按钮文案变"Saved"+snackbar 双保险)。
- **Loading indicator**(https://m3.material.io/components/loading-indicator/overview):M3 Expressive 新组件,**官方推荐替代不确定环形进度**;用于下拉刷新;**"never simply decorative"**;Web 实现状态 Unavailable。
- **Search**(https://m3.material.io/components/search/overview):查询驱动导航用 search;输入即出建议列表(建议/结果在搜索栏下方列表呈现);app bar 级全局入口。
- **Spacing**(https://m3.material.io/styles/spacing/applying-spacing):线性 scale;组件 padding token→system token 两级映射;**文字放大 200% 时默认保持间距不变**。

---

## 6. AntV(Ant 系图表规范):配方 h 的一手依据

来源(官方 `.md` 端点与 llms.txt 全部实测):
- **设计价值观** https://antv.antgroup.com/zh/specification/principles/basic/ :基于 Ant Design 体系衍生;旧四条「准确清晰有效美」升级为 **信任感(不歪曲不误导不遗漏)/轻松感(适量数据-油墨比+格式塔分组)/意义感(参考线/事件标记/智能洞见点亮洞察)**。
- **设计语言** https://antv.antgroup.com/zh/specification/language/basic/ :
  - **图表原子组件拆分:标题/轴/图形/标签/注解/提示信息/图例**(图形语法的设计侧对应物)——图表层的"组件化组合"宣言;
  - **「组件海拔」**:四档(次要信息/辅助信息/正文/强调信息)**用透明度表达 Z 轴层级**——把 elevation 思想搬进图表内部;
  - 图例位置遵循阅读动线(默认左上角;堆叠图自上而下阅读时图例顺序随之调整);
  - 色板 6 大类型全部通过无障碍校验;色相=分类、饱和度/明度=有序/数值;
  - **数字字体三条件(等宽/高识别度/混排和谐)→ Roboto + `font-variant-numeric: tabular-nums`,金融财会数值默认右对齐**。
- **坐标轴** https://antv.antgroup.com/zh/specification/module/axis/ :轴构成=轴标题/轴标签/轴线/轴刻度线/网格线;轴标题默认要加,**单位(如"亿元")进轴标题、轴标签中省略**;其他元素已表意时可省轴标题精简画面。
- **信息组件** https://antv.antgroup.com/zh/specification/module/info/ :**信息组件=标签 Label/图例 Legend/提示信息 Tooltip/指标卡 Index Card 的统称**;**跨端形态自适应:PC hover→Tooltip,移动端→指标卡平铺,"信息不丢失地转换形态"**;高阶图例=带数值/带操作。
- 仪表盘规范:graph/chart(统计图表)、graph/card(卡片)、graph/pubDashboard(通用 Dashboard)、graph/conDashboard(监控 Dashboard)——https://antv.antgroup.com/llms.txt 实测索引。

---

## 7. 八份配方逐份官方依据

> 每份按「组合的原子组件 → 四系规范要点 → 间距/层级/动效衔接数值 → 官方 URL」组织;查不到官方依据的子项如实标注「未证实」。

### 配方 a · 玻璃卡片完整版(玻璃拟态 + 状态层 + 主题投影 + 按压反馈)
- **Apple(材质本体)**:玻璃拟态的唯一完整官方体系=Liquid Glass:玻璃只给控件/导航层,"Don't use Liquid Glass in the content layer"、要节制;regular 变体(模糊+亮度调整)用于文字多的浮层,clear 变体只给媒体之上;**clear 下底层亮时加 35% 不透明度暗色压暗层**;材质上放文字必须用 vibrant 色;按语义选材质厚度(ultraThin/thin/regular/thick)。URL:https://developer.apple.com/design/human-interface-guidelines/materials
- **M3(状态层)**:按压反馈=内容色状态层,**press +10%、hover +8%、focus +10%、drag +16%**,一次一层;海拔:静止卡 ≤+3、hover 可 +1;阴影"小而锐=近、大而柔=远"。URL:https://m3.material.io/foundations/interaction/states/state-layers ; https://m3.material.io/styles/elevation/applying-elevation
- **Ant(主题投影)**:卡片 hover 用 `@shadow-1`(第 1 层临时悬浮),精确 CSS 见 §2.3;配 motionDurationFast 0.1s 过渡。URL:https://ant.design/docs/spec/shadow-cn/
- **按压反馈铁律**:Apple "Always include a press state for a custom button"(自定义按钮必须配按压态)。URL:https://developer.apple.com/design/human-interface-guidelines/buttons
- **TDesign/Arco/Semi**:无官方玻璃拟态卡片配方 → **未证实**;可引用其容器/阴影规范为辅助(TDesign 间距 8 倍数+4/12;https://tdesign.tencent.com/design/layout )。
- **组合衔接**:玻璃层(blur 语义)与状态层(乘法透明度)分属两套体系,Apple 官方口径是"玻璃管氛围、别再叠装饰",按压态交给状态层/按压变形(LG 触摸加强反馈,materials 页 + motion 页)。

### 配方 b · 仪表盘数据卡(bento 网格 + 密度规范 + 骨架加载)
- **"Bento grid"官方术语:四家均无 → 未证实**;最接近的官方网格数值:Apple tvOS 媒体网格(横向 40pt/纵向 ≥100pt,2~9 列宽度表)与 M3 grids-spacing/canonical-examples(https://developer.apple.com/design/human-interface-guidelines/layout ; https://m3.material.io/foundations/layout/layout-overview/grids-spacing )。
- **栅格与间距**:Ant 24 栅格/基数 8(https://ant.design/docs/spec/layout-cn/ );TDesign 基数 8px/gutter 16px/margin 24px/内容区 12 栅格(https://tdesign.tencent.com/design/layout );M3 spacing 线性 scale+token 两级映射(https://m3.material.io/styles/spacing/applying-spacing )。
- **密度规范**:Ant Table 三档 cellPadding 16/12/8(https://ant.design/components/table-cn/ );ProTable 工具栏内置 density 切换(https://procomponents.ant.design/components/table/ );TDesign Starter「概览仪表盘/统计报表」模板(https://tdesign.tencent.com/ )。
- **骨架加载**:Ant Skeleton **只在第一次加载使用**、占位模拟真实形状(token:titleHeight 16 等)(https://ant.design/components/skeleton-cn/ );Apple Loading "show something as soon as possible"+内容到达即替换(https://developer.apple.com/design/human-interface-guidelines/loading );**M3 把 Skeleton loaders 官方列为转场模式**(https://m3.material.io/styles/motion/transitions/transition-patterns );TDesign 明令首次载入不用顺序动画(https://tdesign.tencent.com/design/motion );M3 Expressive Loading indicator 替代不确定环形(https://m3.material.io/components/loading-indicator/overview )。
- 组合衔接:骨架尺寸=真实卡片尺寸(零位移换载);密度切换只动 padding 不动字号(cellFontSize 三档均 14)。

### 配方 c · 分段表单流(stepper + 状态层 + 提交反馈弹簧 + 键盘导航)
- **Stepper**:Ant Steps "任务复杂或有先后关系时分解",响应式 <532px 转竖排,`status` 四态可标错步,panel 型=登录→验证→支付线性流(https://ant.design/components/steps-cn/ );**ProForm StepsForm:每步完整数据、Form.Provider 最后合并、自带进度条**(https://procomponents.ant.design/components/steps-form/ );Arco Steps 同类(https://arco.design/react/components/steps );TDesign 表单页模板(https://tdesign.tencent.com/ )。
- **分步编排规则**:Ant 表单页模板——分步表单=线性任务+步骤条告知进度+**最后一步前再次确认**;分组阈值 <7/7~15/>15(https://ant.design/docs/spec/research-form-cn/ )。
- **状态层**:字段校验错误态用 Steps error 状态标记;表单内反馈遵守 Ant「即时反应/巧用过渡」原则页(https://ant.design/docs/spec/transition-cn/ )。
- **提交反馈**:轻反馈=message 3s、重反馈=结果页(成功 3~5s 倒计时自动跳转)(https://ant.design/components/message-cn/ ; https://ant.design/docs/spec/research-result-cn/ )。**"提交反馈弹簧"的官方弹簧依据=M3 Expressive motion-physics:spatial springs + effects springs**(https://m3.material.io/blog/building-with-m3-expressive );弹性曲线 UI 禁用的反面规则=TDesign "UI 一律 Cubic,Elastic 只给卡通插图"(https://tdesign.tencent.com/design/motion )。
- **键盘导航**:Ant Modal **keyboard Esc 默认 true + focusable{trap} 焦点陷阱(6.2.0)**(https://ant.design/components/modal-cn/ );Apple 主按钮绑 Return(https://developer.apple.com/design/human-interface-guidelines/buttons );补充权威标准(非四家,交叉印证):WAI-ARIA APG Dialog (Modal) Pattern 焦点管理 https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
- 未证实:四家均无"表单步进时的弹簧参数表";TDesign 表单组件 design tab 正文未核验。

### 配方 d · 命令操作面(命令面板 + 浮层入场 + 焦点管理)
- **命令面板组件本体:四家均无官方组件 → 未证实**(最接近的官方模式):Apple Searching(单一入口/主位置/最近搜索/建议)(https://developer.apple.com/design/human-interface-guidelines/searching );M3 Search(输入即出建议列表、app bar 全局入口)(https://m3.material.io/components/search/overview )。
- **浮层入场**:Ant 动效时长 token fast/mid/slow=0.1/0.2/0.3s,浮层用 Mid(https://ant.design/components/message-cn/ Token 表);TDesign 浮层类(弹窗/气泡/对话框)归 Z 轴运动、抽屉/通知/全局提示 280ms 档(https://tdesign.tencent.com/design/motion );M3 Enter and exit 转场模式+medium4 400ms+Emphasized(https://m3.material.io/styles/motion/transitions/transition-patterns ; …/tokens-specs)。
- **焦点管理**:Ant Modal focusable{trap}/focusTriggerAfterClose/Esc(https://ant.design/components/modal-cn/ );M3 focus 状态层 +10%(https://m3.material.io/foundations/interaction/states/state-layers );Apple Modality 模式页(https://developer.apple.com/design/human-interface-guidelines/modality ,patterns 清单实测);补充标准:APG Dialog(https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/ )。
- 组合衔接:输入框永久聚焦+Esc 三层退栈+入场 0.2~0.4s/Z 轴,出场更快(Ant"出场简洁不排队"、TDesign ease-in 出画曲线)。

### 配方 e · 媒体头图叙事(视差 + 动态排版 + 极光渐变)
- **视差的官方背书**:M3 转场文档明写 iOS 前进/后退转场用 parallax("background slides slower than the foreground")**以减少运动量**——视差是减动效手段而非炫技(https://m3.material.io/styles/motion/transitions/transition-patterns );Apple 全屏背景延伸(background extension effect:翻折+模糊镜像延伸到侧栏之下)+scroll edge effect(https://developer.apple.com/design/human-interface-guidelines/layout );媒体上的控件用 clear Liquid Glass+35% 压暗层(https://developer.apple.com/design/human-interface-guidelines/materials )。
- **动效约束**:Apple motion——反馈短促精准、高频交互不加动效、visionOS 禁 ~0.2Hz 持续振荡(https://developer.apple.com/design/human-interface-guidelines/motion )。
- **动态排版**:Apple Dynamic Type 全档位表(Large 默认 Body 17pt、Large Title 34pt;visionOS Extra Large Title 1/2 编辑式大标题)(https://developer.apple.com/design/human-interface-guidelines/typography );M3 typography/type-scale-tokens 与 applying-type(sitemap 实测 https://m3.material.io/styles/typography/type-scale-tokens )。
- **极光渐变:四家官方规范均无此模式 → 未证实**(落地时按 Apple「内容层禁用 Liquid Glass」+深色模式暗色压暗层自行降级)。
- 组合衔接:头图层=媒体+压暗 scrim;文字层=Dynamic Type/Extra Large;交互层=clear LG;滚动衔接=parallax(前景快、背景慢)+scroll edge blur。

### 配方 f · 通知栈(吐司弹簧 + 进度动效 + 摇晃衰减)
- **Apple**:通知四类呈现(横幅/锁屏/badge/通知中心)、long-look 自定义、动效可中断(https://developer.apple.com/design/human-interface-guidelines/notifications );**横幅停留秒数官方未给出 → 未证实**。
- **Ant(栈管理数值最全)**:message duration 3s/top 8/maxCount 截断/**key 复用**/stack(6.4.0);notification duration 4.5s/placement topRight/**stack threshold 3/showProgress 进度条/pauseOnHover**/width 384/top·bottom 24px(https://ant.design/components/message-cn/ ; https://ant.design/components/notification-cn/ )。
- **M3**:无操作的 snackbar **4~10 秒**自动消失;**同时只允许一条**;最多一个动作;Web 端自动消失必须配行内反馈或可操作化(https://m3.material.io/components/snackbar/guidelines )。
- **弹簧与进度动效**:入场时长档=TDesign 抽屉/消息通知/全局提示 **280ms**(桌面)/140ms(移动)+Z 轴运动归类(https://tdesign.tencent.com/design/motion );M3 medium 档 250~400ms+Standard/Emphasized;M3 Expressive effects springs 专管颜色/透明度过渡(进度条)(https://m3.material.io/blog/building-with-m3-expressive )。
- **摇晃衰减**:四家均无官方 shake 配方 → **未证实**;仅有的官方相邻依据:TDesign motion 把「输入框抖动」列为微观动效示例(https://tdesign.tencent.com/design/motion );Apple visionOS **~0.2Hz 振荡敏感**+振幅压低+半透明化(https://developer.apple.com/design/human-interface-guidelines/motion )。

### 配方 g · 首启引导(编排动效 + 目标梯度法则 + 空状态到内容过渡)
- **Apple Onboarding(主依据)**:onboarding 在启动完成后;**交互式教学优于说明书**;上下文 tip 就近显示(TipKit);流程短、可跳过、跳过不再弹;**推迟非必要设置**;权限整合进引导并解释理由;评分/付费靠后(https://developer.apple.com/design/human-interface-guidelines/onboarding )。
- **编排动效**:TDesign——首次加载不用顺序动画、直接呈现或淡入淡出;编排=路径秩序化+减少不必要编排(https://tdesign.tencent.com/design/motion );Ant motion——出场整块消失不排队(https://ant.design/docs/spec/motion-cn/ );M3 container transform 用于引导卡片→功能页的连续感(https://m3.material.io/styles/motion/transitions/transition-patterns )。
- **目标梯度法则(Fitts 类)**:四家规范未以该名收录 → **未证实**;最接近的官方数值:Apple visionOS 按钮中心距 ≥60pt、tvOS 焦点放大需预留间距(https://developer.apple.com/design/human-interface-guidelines/layout );M3 状态层 40dp/目标 48dp(https://m3.material.io/foundations/interaction/states/state-layers )。
- **空状态→内容过渡**:Ant Empty=children CTA(空态直接给创建按钮)+组件内置 Empty 全局统一(https://ant.design/components/empty-cn/ );**空状态模板页** https://ant.design/docs/spec/research-empty-cn/ (规范地图实测);Apple Loading 占位→内容即换(https://developer.apple.com/design/human-interface-guidelines/loading );M3 Skeleton loaders 转场(https://m3.material.io/styles/motion/transitions/transition-patterns )。

### 配方 h · 数据分析表盘(数据表 + 图表轴 + 提示框图例)
- **数据表**:Ant Table 三档密度 16/12/8、固定列配 width+scroll.x、sticky 表头、virtual 虚拟滚动、排序筛选受控单列(https://ant.design/components/table-cn/ );ProTable request/schema/工具栏(https://procomponents.ant.design/components/table/ );TDesign Starter「统计报表」模板(https://tdesign.tencent.com/ )。
- **图表轴**:AntV 轴构成五件套(轴标题/标签/轴线/刻度线/网格线);**单位进轴标题、标签省略单位**(https://antv.antgroup.com/zh/specification/module/axis/ )。
- **提示框与图例**:AntV「信息组件」统一框架——Tooltip(PC)/指标卡(移动)形态自适应、信息不丢失;图例位置跟阅读动线;高阶图例带数值/带操作(https://antv.antgroup.com/zh/specification/module/info/ );**图表内部层级=组件海拔四档透明度**(https://antv.antgroup.com/zh/specification/language/basic/ )。
- **表盘级规范**:AntV graph/card(卡片)、graph/pubDashboard(通用仪表盘)、graph/conDashboard(监控仪表盘)(https://antv.antgroup.com/llms.txt 索引);Ant 详情页模板 detail-page-cn、数据可视化页 visualization-page-cn(https://ant.design/docs/spec/overview-cn/ )。
- **表格数字排版**:AntV `font-variant-numeric: tabular-nums` 等宽数字+右对齐(https://antv.antgroup.com/zh/specification/language/basic/ )。
- **M3:官方无图表组件与图表指引 → 未证实**(https://m3.material.io/components 为通用组件集,无 charts 条目,sitemap 实测)。
- **价值层**:AntV 三价值观 信任感/轻松感/意义感——参考线/事件标记/智能洞见是表盘「意义感」的官方要求(https://antv.antgroup.com/zh/specification/principles/basic/ )。

---

## 8. 十条签名巧思(给 /recipes/ 的可执行洞察)

1. **材质管氛围,状态层管反馈,两层不越界**——Apple 明令 Liquid Glass 不进内容层,按压反馈交给 +10% 内容色状态层;玻璃卡=blur 材质层+状态层双轨制。
2. **状态透明度是一套乘法系统**——M3 固定档 hover 8/focus 10/press 10/drag 16,颜色永远取内容色(on color)而非容器色:一种颜色推导全部交互态。
3. **阴影是海拔语义不是装饰**——Ant 三级阴影精确到像素(卡片 hover=第1层、下拉=第2层、对话框=第3层),M3 静止只许 0~+3、+4/+5 留给悬停/拖拽;只在层级真变化时换档。
4. **同一动效,两套时值**——TDesign 感知恒常性公式「桌面=移动×2」(200~600ms vs 100~400ms,浮层类 280/140ms),比抄单一 duration 表更能跨端对齐观感。
5. **骨架屏是布局的预告片**——Ant「只在第一次加载用」+TDesign「首屏禁顺序动画」+M3 官方把 Skeleton 列为转场模式:占位尺寸=真实尺寸,加载完成零位移。
6. **步条是承诺清单**——Ant:7~15 项才分组、>15 上页签、分步表单最后一步前必须再确认;Steps <532px 自动竖排,error 状态可直接标到出错步。
7. **吐司栈的三件套**——Ant 的 key 复用+maxCount 截断+stack{threshold:3}/showProgress/pauseOnHover,M3 的"全屏一次只许一条、最多一个动作":栈是状态机,不是消息流。
8. **命令面板=搜索模式×浮层×焦点陷阱**——四家无现成组件,但官方零件齐:Apple 单一搜索入口+M3 输入即出建议+Ant focusable{trap}/Esc+0.2s Z 轴入场。
9. **视差是减动效手段,不是炫技**——M3 官方定义 iOS parallax"背景慢于前景以减少运动量";振荡类的唯一官方红线:Apple ~0.2Hz 敏感频率,幅度压低+半透明。
10. **图表也有海拔**——AntV 用四档透明度给轴/图例/标签/参考线排 Z 序,单位进轴标题、数字等宽右对齐(tabular-nums),Tooltip↔指标卡跨端换形不丢信息。

---

## 9. 未证实清单(逐项)

- 「Bento grid」作为官方网格术语:Apple/Ant/TDesign/Arco/Semi/M3 均无 → 未证实(替代依据:各系栅格数值)。
- 「命令面板 Command Palette」官方组件:四家均无 → 未证实(替代依据:Searching/Search/Modal 焦点 API)。
- 「极光渐变」官方规范:无 → 未证实。
- 「目标梯度法则/Fitts」在四家规范中的成文条款:无 → 未证实(替代依据:60pt 中心距、40/48dp 目标)。
- 「摇晃衰减」官方配方:无 → 未证实(替代依据:0.2Hz 红线、输入框抖动示例)。
- Apple 通知横幅显示时长(秒):官方未给数值 → 未证实。
- M3 海拔具体 dp 数字表:现行页面为交互图,正文无数值 → 未证实(M2 归档为历史版本)。
- M3 图表组件/指引:无 → 未证实。
- TDesign 组件级 design tab 正文(table/form):JS 渲染,本次未能提取 → 未核验(URL 已验证 200)。
- Arco 设计价值观页(values-of-arcodesign)正文:Jina 抓取未完全加载 → 部分未核验(原则页正文已核验)。
- Ant Design 规范正文间距具体数值(gutter/margin 的 px 表):规范页以图片承载,正文无数值 → 未证实(以 TDesign/M3 数值交叉补充)。
- ProComponents 官方模板页:不存在(/templates 404 实测) → 未证实。

## 10. 本次核验方式说明

- Apple:14 个 HIG 页面经官方 `.md` 端点整页下载并逐条读取(layout/materials/motion/patterns/onboarding/notifications/loading/feedback/typography/searching/buttons/launching/text-fields/color)。
- Ant:规范与组件页经 WebFetch 读取 SSR 正文(overview/motion/layout/shadow/research-list/research-form/research-result + steps/skeleton/message/notification/empty/table/modal);ProComponents 经 Jina 读取(table/steps-form)。
- TDesign:design/layout、design/motion 经 Jina 整页读取;design/solutions 实测重定向首页;/design/spacing 重定向首页(间距数值取自 layout 页正文)。
- Arco/Semi:philosophy、material/project-template、semi template 页经 Jina 正文读取。
- M3:9 个页面经 Jina 正文读取(state-layers/elevation×2/motion tokens/transition-patterns/snackbar/loading-indicator/search/spacing);sitemap.xml 全量下载检索;`applying-material`、`foundations/patterns` 404 实测。
- AntV:principles/language 经 Jina;axis/info/chart 经官方 `.md` 端点直取;llms.txt 实测。
- 所有 URL 均在本会话以 curl 状态码探测(200/301/404 逐条记录)并至少一次成功取回正文(标注未核验者除外)。
