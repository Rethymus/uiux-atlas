# 13 · Apple 与大厂布局/间距/层级范式专项(Apple HIG · TDesign · Ant Design · Arco · Semi)

> 调研日期:2026-11-24 · 服务对象:本站(深浅双主题设计图集,186 条目)自身布局优化 + 布局优化知识条目
> 核验方式:Apple HIG 取官方 Markdown 源(curl `*.md`,2026-11-24 版,Change log 至 2026-09-09);TDesign/Ant/Arco/Semi 取官网文档(SSG 直取或 Jina 渲染)+ 各家 GitHub 官方仓库 token 源码(逐行读)。所有数值均逐条附来源 URL;文本页查不到的数值明确标注「未证实」。

---

## 1. Apple HIG 布局要点

来源主文件(官方 Markdown,均为一手):
- Layout:https://developer.apple.com/design/human-interface-guidelines/layout(.md 版本,本会话 curl 获取)
- Typography:https://developer.apple.com/design/human-interface-guidelines/typography(.md)
- Buttons:https://developer.apple.com/design/human-interface-guidelines/buttons(.md)
- Sidebars:https://developer.apple.com/design/human-interface-guidelines/sidebars(.md)
- Split views:https://developer.apple.com/design/human-interface-guidelines/split-views(.md)
- Materials:https://developer.apple.com/design/human-interface-guidelines/materials(.md)
- Dark Mode:https://developer.apple.com/design/human-interface-guidelines/dark-mode(.md)

### 1.1 视觉层级(Layout 页「Visual hierarchy」四原则)
1. **按相对重要性排序内容**:阅读顺序为自上而下、自 leading 至 trailing,最重要内容放窗口/屏幕顶部与 leading 侧;RTL 语言交给系统组件自动镜像。
2. **对齐便于扫读,缩进表达层级**:人们对齐项默认相关,缩进项默认从属于上一项——对齐与缩进是"免费"的信息层级手段。
3. **分组表达关联**:用负空间(negative space)、容器形状、分隔线区分"相关/无关"。
4. **渐进披露(Progressive disclosure)**:内容与选择过多时,用 disclosure 三角、菜单、嵌套视图、可滚动分区降低初始信息量。
5. **控件与内容分离**:控件层用 Liquid Glass 材质 + scroll edge effect(滚动边缘效果)浮于内容之上;全屏背景内容延伸到 sidebar/toolbar/tab bar 之下,必要时用 background extension effect(镜像+模糊)让背景"看似延伸"到侧栏之下。
   (来源:Layout.md,行 24–38)

### 1.2 尺寸系统:pt 网格 / size class / safe area / 44pt
- **Size class 是唯一布局依据**:横向/纵向各有 compact/regular 两档,共四种组合;官方明令「Determine layout based on size classes, not device type or orientation」——布局决策看可用空间,不看设备型号与朝向;空间变大时把 tab bar 换成 sidebar、把溢出菜单展开为可见功能,但功能本身不得随尺寸改变。(Layout.md 行 66–100)
- **Layout guide / safe area**:layout guide 是用于定位、对齐、留白的矩形参考区;safe area 是窗口内不被硬件(灵动岛等)或窗口内视图(toolbar/tab bar/status bar)遮挡的区域,内容必须尊重。(Layout.md 行 102–106)
- **最小可点目标**:按钮 hit region 至少 **44×44 pt**(visionOS 为 **60×60 pt**);iOS 按钮尺寸档:Mini 28 / Small 32 / Regular 44 / Large 52 / Extra-large 64 pt。(Buttons.md 行 32、187)
- **tvOS 安全区与网格**:主内容上下 60 pt、左右 80 pt 内缩;网格 N 列档位(非聚焦内容宽 860/560/410/320/260/217/184/160 pt),水平间距统一 **40 pt**,最小垂直间距 **100 pt**。(Layout.md 行 118–250)
- **visionOS**:可交互控件中心间距 ≥60 pt;支持 resize,超大尺寸内容水平居中。(Layout.md 行 251–266)
- **watchOS**:一行并排控件 ≤3 个图形按钮或 ≤2 个文字按钮。(Layout.md 行 268–274)
- **各设备安全边距(margin)具体数值**(如 iPhone 16/20pt):HIG 文本页未列出,收敛在 Apple Design Resources 的设计模板(Xcode/Sketch/Figma)中——**未证实**,如需精确数值须查 https://developer.apple.com/design/resources/ 模板。

### 1.3 内容层级:文字样式体系(iOS / macOS 实测表)
Typography.md「Specifications」iOS/iPadOS Dynamic Type 默认档(Large,行 243–257),字号(pt)/行高(pt)/字重:

| 样式 | 字重 | 字号 | 行高 | 强调字重 |
|---|---|---|---|---|
| Large Title | Regular | **34** | 41 | Bold |
| Title 1 | Regular | 28 | 34 | Bold |
| Title 2 | Regular | 22 | 28 | Bold |
| Title 3 | Regular | 20 | 25 | Semibold |
| Headline | Semibold | 17 | 22 | Semibold |
| Body | Regular | **17** | 22 | Semibold |
| Callout | Regular | 16 | 21 | Semibold |
| Subhead | Regular | 15 | 20 | Semibold |
| Footnote | Regular | 13 | 18 | Semibold |
| Caption 1 | Regular | 12 | 16 | Semibold |
| Caption 2 | Regular | 11 | 13 | Semibold |

macOS 内置样式(行 405–419):Large Title 26 / Title1 22 / Title2 17 / Title3 15 / Headline 13(Bold)/ Body **13**(行高 16)/ Callout 12 / Subheadline 11 / Footnote 10 / Caption 10。

- **可读性基线(默认/最小字号)**:iOS/iPadOS 17/11 pt;macOS 13/10 pt;tvOS 29/23 pt;visionOS 17/12 pt;watchOS 16/12 pt。(Typography.md 行 20–38)
- **避免轻字重**:优先 Regular/Medium/Semibold/Bold,避免 Ultralight/Thin/Light。(行 40)
- **层级三要素**:字重、字号、颜色,文字变大时保持相对层级;字号档位压缩在少数几种(源文:Minimize the number of typefaces)。
- **Dynamic Type**:系统级字号缩放;布局须为放大文本重排(横向堆叠改纵向、行高增长、单行变多行);表格行默认单行也可能变多行。(Layout.md 行 58;Typography.md 行 92+)
- **行距(leading)策略**:宽栏/长段落用 loose leading 帮助换行追踪;高度受限列表用 tight leading,但 ≥3 行文本禁用 tight leading。(Typography.md「Using system fonts」)
- iOS 导航栏/大标题收起行为(34→17pt 合并)的机制描述在 UIKit 文档,本会话抓到的 HIG 文本页未给导航栏具体高度数值——**未证实**(44pt 导航栏高度为通行说法,本次未核验)。

### 1.4 结构组件:Sidebar / Split view / Toolbar
- **Sidebar**(侧栏,leading 侧):承载顶级导航与内容集合;层级 ≤2 层,更深则改用 split view 加一级内容列表;支持用户自定义排序;macOS 侧栏行高/图标随 small/medium/large 三档变化;可隐藏但默认显示;图标默认用 app accent color。iOS/iPadOS 推荐先考虑 tab bar,或用 sidebar-adaptable 风格的 tab bar(tab bar ⇄ sidebar 双形态)。(Sidebars.md 全文)
- **内容延伸到侧栏之下**:视觉丰富的内容(大图)应延伸到 sidebar 之下(Liquid Glass 浮起 + background extension effect 镜像模糊),这是 iOS 26 时代侧栏的正确层次画法。(Sidebars.md Best practices 1)
- **Split view**:多窗格展示层级(主→次→三级);**持久高亮当前选中项**以保持方位感;支持窗格间拖拽;只在 regular 宽度环境用(compact 用单列+推入);macOS 分隔线优先 **1pt 细样式**;tvOS 默认主 1/3 + 次 2/3。(Split-views.md 全文)
- **Toolbar**:leading 端是返回/显隐 sidebar + 标题;macOS 工具栏项目分组、不可隐藏 leading 端项。(Toolbars.md 行 122)

### 1.5 深浅双外观下的层次手法(Apple 特色)
- **功能层 vs 内容层**(Liquid Glass 体系):Liquid Glass 是**专属功能层**(导航、tab bar、sidebar、toolbar)的动态材质,内容层禁用;内容层分层用标准材质四档:ultra-thin / thin / regular(默认)/ thick,越厚越不透明、对比越好。(Materials.md 行 24–57)
- **regular 与 clear 两档玻璃**:regular 模糊+调整亮度保证可读(alert、sidebar、popover 等文字多的场景);clear 高透,只用于富媒体背景上的浮动控件;clear 压在亮色内容上时加 **35% 不透明度暗色 dimming layer**。(Materials.md 行 32–52)
- **Vibrancy(鲜活动色)**:材质上的文字必须用 vibrant color;label 四档(default/secondary/tertiary/quaternary),quaternary 在 thin/ultraThin 上对比过低禁用;fill 三档;separator 一档。(Materials.md 行 104–119)
- **Dark Mode 要点**:不做 app 内独立外观开关(跟系统);深浅色板**不是简单反色**;用语义色(labelColor/separator 等)自动适配;对比度底线 **4.5:1**,自定义前景/背景力争 **7:1**;深色下白色图片背景要压暗防止"发光";图标可能需要双版本(浅色描边 vs 深色去描边)。(Dark-mode.md 全文)
- **visionOS 特例**:玻璃材质自适应环境亮度,无独立 Dark Mode 设置。(Materials.md 行 144–150)

---

## 2. TDesign 布局规范

来源:
- 布局规范:https://tdesign.tencent.com/design/layout(Jina 渲染全文)
- 栅格组件:https://tdesign.tencent.com/vue/components/grid(同)与 GitHub:https://github.com/Tencent/tdesign-vue-next/blob/develop/packages/components/grid/grid.md
- 间距 token 源码:https://github.com/Tencent/tdesign-common/blob/develop/style/web/theme/_size.less
- 表格组件:https://tdesign.tencent.com/vue/components/table

### 2.1 栅格系统
- **画板**:1440px 或 1920px(设计团队标准宽度)。(design/layout「规范」)
- **页面骨架四区域**:Content(主体)/ Header(顶部导航)/ Sider(侧边导航)/ Footer(辅助信息);可固定 Header/Footer/侧栏。(同上「布局组成」)
- **三种导航布局**:侧边导航(导航层级深、效率高,牺牲横向空间)/ 顶部导航(横向展示效率高,内容区常定宽)/ 混合导航(信息架构复杂的应用型站)。(同上「导航布局分类」)
- **网格基数 8px**:栅格 = 列(column)+ 槽(gutter,**默认 16px** 固定)+ 安全边距(margin,**默认 24px**,建议 8 倍数)。(同上「栅格系统」)
- **内容区 12 栅格**(设计侧);列结构常见 8/12/16/24,内容块"从列开始、到列结束"。(同上)
- **布局栅格三态**:无侧栏(内容全宽)/ 定宽侧栏展开(**232px**)/ 收起(**64px**);浏览器 <992px 时侧栏自动收起。(同上「布局栅格」)
- **断点系统(仅 3 档)**:sm 768px(768–991,平板)/ md 992px(992–1199,超小电脑)/ lg 1200px+(小尺寸电脑);断点值刻意**下调避开主流屏宽**,规避 Safari 滚动条出现/消失引发的宽度抖动。(同上「断点系统」注1)
- **栅格行为**:固定栅格(列/槽/边距全固定,最小宽 768px;有侧栏时 704px=768−64)/ 流式栅格(列宽流式、槽与边距固定)。(同上「栅格行为」)
- **组件层(实现)是 6 档响应式**:`xs <768 / sm ≥768 / md ≥992 / lg ≥1200 / xl ≥1400 / xxl ≥1880`;`gutter` 支持 Number/Object/Array([水平,垂直]),官方示例 `{ xs:8, sm:16, md:24, lg:32, xl:32, xxl:40 }`。(grid.md Row/Col API;与设计侧 3 档并存是实现层细分)

### 2.2 间距 token(官方源码逐值核验)
`--td-size-1..16` = **2/4/6/8/12/16/20/24/28/32/36/40/48/56/64/72 px**;组件间距映射:margin xxs 2 / xs 4 / s 8 / m 12 / l 16 / xl 20 / xxl 24 / xxxl 32 / xxxxl 40;paddingLR/TB xxs 2 / xs 4 / s 8 / m 12 / l 16 / xl 24 / xxl 32。(tdesign-common `_size.less` 第 1–60 行)
- 设计规范口径:「遵循 8 倍数原则,增加 4、12 两档小间距」——与 token 阶梯(2/4/6/8/12/16/20/24…)互证。(design/layout「间距」)

### 2.3 卡片与列表密度
- 表格 `size`:**small / medium / large**,全局默认 **medium**(GlobalConfigProvider 可全局配置)。(tdesign table.md API「size」)
- 卡片/列表密度档位无独立设计文档页——**未证实**(只有表格尺寸三档一手核验)。

---

## 3. Ant Design 布局规范

来源:
- Layout 组件:https://ant.design/components/layout-cn(v6.7.2,SSG 直取)
- Grid 栅格:https://ant.design/components/grid-cn
- 布局 spec:https://ant.design/docs/spec/layout-cn
- 暗黑模式:https://ant.design/docs/spec/dark-cn(注意路径是 dark-cn 不是 dark-mode-cn,后者 404)
- 数据列表 spec:https://ant.design/docs/spec/data-list-cn;详情页 spec:https://ant.design/docs/spec/detail-page-cn;字体:https://ant.design/docs/spec/font-cn
- token 源码:https://github.com/ant-design/ant-design/blob/master/components/theme/themes/seed.ts(sizeUnit=4)与 shared/genSizeMapToken.ts、util/alias.ts(第 138–145 行)

### 3.1 Layout 组件与页面骨架(硬数字最多的一页)
- 组件四件套:**Header / Sider / Content / Footer**,flex 实现;Sider 可嵌 Content 两侧形成三栏。(layout-cn「组件概述」)
- **导航尺寸公式**:
  - 顶部导航(大部分系统):一级 **64px**、二级 **48px**;展示类页面:一级 **80px**、二级 **56px**;通式 **48+8n**。
  - 侧边导航宽度通式 **200+8n**(组件默认 `width=200`,收起 `collapsedWidth=80`)。
  - 导航标准字号 **12px / 14px**,14 用于一二级导航。(layout-cn「设计规则·尺寸」)
- **响应式侧栏**:`breakpoint` 触发,视窗 < 断点时收为 collapsedWidth;断点表 xs 480 / sm 576 / md 768 / lg 992 / xl 1200 / xxl 1600 / xxxl 1920(注意 Sider 断点 xs=480 与 Grid xs=576 不同)。(layout-cn API「breakpoint width」)
- **布局模式库**:上中下(经典、内容可定宽 1200px)/ 顶部-侧边(展示类)/ 通栏(应用型)/ 侧边两列(层级扩展性强,一至三级导航顺畅展示)/ 折叠覆盖(Sider 脱离文档流覆盖内容,不挤压)/ 固定头部 / 固定侧栏。(layout-cn 代码演示各节)
- Token 默认值:headerHeight 64、headerBg/siderBg `#001529`、bodyBg `#f5f5f5`、footerPadding `24px 50px`、fontSize 14、colorText `rgba(0,0,0,0.88)`。(layout-cn「主题变量 Design Token」表)

### 3.2 24 栅格与 gutter
- **24 等分**:「在 12 栅格系统的基础上……按 24 等分的原则进行划分」;横向『盒子』最多 4 个、最少 1 个;col 总和超 24 整体换行;基于 Flex,支持 align/justify/order。(grid-cn 概述+工作原理)
- **gutter 推荐 `(16+8n) px`**(n 为自然数);响应式写法 `{ xs:8, sm:16, md:24, lg:32 }`;数组 `[水平, 垂直]`;可传 CSS 单位字符串(5.28.0+)。(grid-cn「区块间隔」)
- **断点(扩展自 Bootstrap 4)**:xs <576 / sm ≥576 / md ≥768 / lg ≥992 / xl ≥1200 / xxl ≥1600 / **xxxl ≥1920**(6.3.0 新增);断点值可经 `screen.XS…XXXL` 定制(5.1.0+)。(grid-cn Col API + 说明)
- Col 支持 span/offset/order/pull/push/flex;`xs={6}` 等价 `xs={{span:6}}`,span=0 即 display:none。(grid-cn API)

### 3.3 间距体系(8pt 的工程化实现)
- **网格基数 8**:「网格的基数为 8,不仅符合偶数的思路同时能够匹配多数主流的显示设备」。(docs/spec/layout-cn「网格单位」)
- **token 公式链(源码核验)**:seed `sizeUnit=4`、`sizeStep=4` → `sizeXXS=4 / XS=8 / SM=12 / 16 / MD=20 / LG=24 / XL=32 / XXL=48`(公式 `sizeUnit*(sizeStep±n)`)→ `marginXXS..marginXXL` 直接别名 size 系列(alias.ts L138–145)。即 Ant 的间距阶梯 = **4px 基座的 4/8/12/16/20/24/32/48**。(genSizeMapToken.ts 全文;alias.ts)
- **常用模度**:官方提出「8 倍数双数组」用于布局空间决策,但数值以图形呈现,文本页未列——**未证实**(仅确认原则)。(docs/spec/layout-cn「常用模度」)
- **画板 1440**;主流分辨率 1920/1440/1366,个别 1280;适配两式:左右布局=左导航固定+右工作区缩放,上下布局=两侧留白到最小值后中间缩放。(docs/spec/layout-cn「统一画板/适配」)
- **Gutter 定值原则**:栅格 Column 随浏览器缩放,**Gutter 宽度固定不变**。(docs/spec/layout-cn「关于栅格」)

### 3.4 字阶 / 字重 / 颜色层级
- 主字体 **14**(行高 22),基于 50cm 阅读距离与 0.3° 视角从 12 升级而来;字阶 10 级,由「自然对数 + 音律」派生(源码:genFontSizes.ts `base*e^(i/5)`,lineHeight=(fontSize+8)/fontSize;H1 38→H5 16);建议一系统字阶 3–5 种。(font-cn;genFontSizes.ts)
- **字重克制**:多数场景只用 regular(400)与 medium(500),英文加粗用 semibold(600)。(font-cn「字重」)
- **字体颜色分层**(font-cn 表):标题/一级文本 `#000000E0`(暗 `#FFFFFFD9`)/ 二级 `#000000A6` / 禁用 `#00000040`;一级边框 `#D9D9D9`(暗 `#424242`);分割线 `#0505050F`(暗 `#FDFDFD1F`);布局背景 `#F5F5F5`(暗 `#000000`)。
- 正文与背景对比度 ≥ **7:1(AAA)**;数字用 `tabular-nums` 等宽。(font-cn「字体颜色/建议」)

### 3.5 列表/详情页模板
- **数据列表三类定位**(data-list-cn):Table 强浏览性(矩阵对齐,横纵对比)/ List 兼顾(垂直扫读,小容器适用)/ Card list 强展示性(网格,对象平等曝光)。
- 搜寻三件套:查询(条件一次性提交)/ 筛选(即时联动)/ 搜索(关键词多属性);搜寻频次越高对效率要求越高。
- **分页默认**,内容不足一页不显示分页器;返回列表要**缓存浏览位置并标记已读**;同页加载适合"所需条目常在前列"。
- **导航至详情四式**:同页展开(自然,内容 ≤1 屏)/ 抽屉(信息 >1 屏)/ 独立页(需分享或沉浸任务)/ 双栏(多条目快速切换)。
- 新建后**新条目出现在列表第一条并短暂高亮**;删除支持撤销或二次确认;批量操作由勾选触发工具条;列表工具栏 + 独占式扩展区(复杂搜索/统计)。(data-list-cn 全文)
- **详情页三原则**(detail-page-cn):直截了当(平铺,少折叠)/ 层次分明(接近原则分组)/ 化繁为简(结构相似);区隔工具:不通栏分割线(分组)、通栏分割线(分部)、卡片(一个主题)、页签(顶层组织);复杂布局用页签/分步/卡片分区。(detail-page-cn 全文)

### 3.6 暗黑模式
- 原则:**内容舒适性**(避免高对比刺眼)、**信息一致性**(层级关系与浅色一致,不打破)。(dark-cn「设计原则」)
- 12 套基础色板 + **暗色色板生成工具**:选主色+背景色(如 #1890ff+#141414)生成暗色 1–10 号反转阶梯(如 blue-6 暗色为 `#177ddc`,浅阶 #8dcff8/#b7e3fa 变亮、深阶变暗)。(dark-cn「色彩」)
- 阶梯反转规律:暗色下 **浅色阶变亮(8/9/10 号更浅)、深色阶提饱和**,与浅色 6 号主色对齐。

---

## 4. 字节 Arco / Semi

来源:
- Arco 布局 spec:https://arco.design/docs/spec/layout(Jina 渲染)
- Arco 栅格:https://arco.design/react/components/grid(同)
- Arco 暗黑模式:https://arco.design/react/docs/dark(注意:/docs/spec/dark-mode 为空壳 404)
- Arco 间距 token:https://github.com/arco-design/arco-design/blob/main/components/style/theme/global.less
- Semi 暗色模式:https://semi.design/zh-CN/advanced/dark-mode
- Semi token 源码:https://github.com/DouyinFE/semi-design/blob/main/packages/semi-theme-default/scss/global.scss 与 variables.scss

### 4.1 Arco 栅格与骨架
- **Layout spec**:构成 = 顶部导航(可选)/ 侧边栏(可选)/ 内容部分(**必选**)/ 页面底部(可选);四种页面类型:上下布局 / "T"型(顶导航+左侧栏+内容,火山引擎常见)/ 上中下(带页面标题栏)/ 综合(右侧再加固定拓展区)。(arco docs/spec/layout)
- 侧边栏两型:**自定义侧边栏**(布局灵活,功能性页面)/ **可伸缩侧边栏**(鼠标拖拽调宽,文字长层级多时);原则:「顶部导航不宜过高,侧边栏不宜过宽」;建议全局深色主题时用深色导航。(同上)
- **栅格**:24 栅格;预置六种响应尺寸 xs/sm/md/lg/xl/xxl,断点 xs <576 / sm ≥576 / md ≥768 / lg ≥992 / xl ≥1200 / xxl ≥1600 / **xxxl ≥2000**(2.40.0+);gutter 支持响应式对象与 `[水平,垂直]` 数组(垂直 gutter 自 2.5.0);另有新 `Grid` 组件(cols/colGap/rowGap 声明式,如 `{xs:1,sm:2,md:3,lg:4,xl:5,xxl:6}`)。(arco react/components/grid API 表)

### 4.2 Arco 间距 token(源码逐值)
`@spacing-1..22` = **2/4/6/8/10/12/16/20/24/32/36/40/48/56/60/64/72/80/84/96/100/120 px**。(arco global.less「spacing」段;注意 6/10/14/18/19 等奇数步进——Arco 阶梯比 Ant 更密、粒度 2px)

### 4.3 Arco 暗色表面层级(五级 bg,官方数值)
| 变量 | 语义 | 亮色 | 暗色 |
|---|---|---|---|
| --color-bg-1 | 整体背景 | #fff | **#17171A** |
| --color-bg-2 | 一级容器 | #fff | **#232324** |
| --color-bg-3 | 二级容器 | #fff | **#2a2a2b** |
| --color-bg-4 | 三级容器 | #fff | **#313132** |
| --color-bg-5 | 下拉/Tooltip 弹层 | #fff | **#373739** |

文字:--color-text-1 标题 `#1D2129`/`rgba(255,255,255,.9)`;text-2 语句 `#4E5969`/`.7`;text-3 次要 `#86909C`/`.5`;text-4 禁用 `#C9CDD4`/`.3`。切换机制:body 属性 `arco-theme="dark"`;改 `@arcoblue-6` 主色自动生成 1–10 号及暗色反转色阶。(arco react/docs/dark「变量」)
- **关键范式**:亮色侧五级 bg 全白(平面),层次靠阴影/边框;暗色侧用**逐级提亮的表面**表达层级——这是字节系与 Ant(Dark bg 直接纯黑 #000000 + 反转色板)最大的分歧点。

### 4.4 Semi(token 阶梯语义化命名)
- **间距 token**(variables.scss L17–27):`none 0 / super-tight 2 / extra-tight 4 / tight 8 / base-tight 12 / base 16 / base-loose 20 / loose 24 / extra-loose 32 / super-loose 40`——阶梯值与 TDesign/Ant 同源(4 基座),但命名直接表达**密度语义**(Semi → Arco 系同源字节)。
- **暗色模式**:body 挂 `theme-mode="dark"` 同时挂两套色盘;推荐 `body { color: var(--semi-color-text-0); background: var(--semi-color-bg-0) }` 由业务组件自动继承;支持 `prefers-color-scheme` 跟随系统;**局部暗色**用 `.semi-always-dark/.semi-always-light` 类(注意:弹出层默认挂 body 不受局部类影响,需 getPopupContainer)。(semi dark-mode 全文)
- **bg 层级语义**(global.scss L87–91,注释即规范):
  - `--semi-color-bg-0` 最下层(底部页面)/ `bg-1` 次下层(页面中需要提升的内容)/ `bg-2` 中间层(模态等容器)/ `bg-3` 次上层(通知、Toast)/ `bg-4` 最上层(特殊)。
  - 暗色值:bg-0 `rgba(22,22,26)` → bg-1 `rgba(35,36,41)` → bg-2 `rgba(53,54,60)` → bg-3 `rgba(67,68,74)` → bg-4 `rgba(79,81,89)`;亮色五级全白(靠阴影分层)。
  - **范式**:bg 编号 = 层级编号,Semi 官方把"哪个元素该用第几层"写进了 token 注释——五级表面语义表是三家里最明确的。

### 4.5 密度档位(表格/卡片)
- Ant Table(v6.7.2):`size = large(默认) | medium | small`。(ant.design/components/table-cn API「表格大小」)
- TDesign Table:`small / medium / large`,全局默认 `medium`。(tdesign vue/components/table)
- Arco Table:「表格尺寸分为默认/中/小/迷你四个尺寸」,`size = 'default' | 'middle' | 'small' | 'mini'`,默认 `'default'`。(arco react/components/table API)
- Semi Table:`size='small'|'medium'|'large'`——本会话未单独核验 Semi 文档页,**未证实**(按 Semi 组件通用惯例)。
- 四家共性:**三~四档密度**,紧凑档都存在;无一档低于 28px 行高的官方数值(行高像素值未在文档页列出——未证实)。

---

## 5. 四家共同点与差异对照(可直接落成站点决策)

| 维度 | Apple HIG | TDesign | Ant Design | Arco | Semi |
|---|---|---|---|---|---|
| 基础单位 | pt(=CSS px @1x) | 8px 网格基数 | 8pt 网格,sizeUnit **4px** | spacing 阶梯粒度 2px | spacing 阶梯粒度 2px(值域同 4 系) |
| 间距阶梯 | (无公开线性阶梯,走模板) | 2/4/6/8/12/16/20/24/28/32/36/40/48/56/64/72 | 4/8/12/16/20/24/32/48(size 系=margin 系) | 2/4/6/8/10/12/16/20/24/32/…/120 | 2/4/8/12/16/20/24/32/40(语义命名) |
| 公共最小间距 | — | 2 | 4 | 2 | 2 |
| 主栏栅格 | size class 二态(compact/regular)驱动 | 设计 12 列(内容区) | **24 列** | **24 列** | (无自研栅格规范,用第三方) |
| 断点档数 | 不用固定断点,用 size class | 设计 3 档(768/992/1200);组件 6 档(…1880) | 7 档(576/768/992/1200/1600/**1920**) | 7 档(576/768/992/1200/1600/**2000**) | — |
| gutter 推荐 | — | 默认 16px 槽固定 | **(16+8n)px**,响应式 {8,16,24,32} | gutter 数组[横,竖] | — |
| 页面骨架 | sidebar(≤2 层)+split view+toolbar/tab bar | Header/Sider/Content/Footer | 同 TDesign+尺寸公式(顶栏 64/48、80/56;侧栏 200+8n) | 顶/T 型/上中下/综合 | 继承 Arco 体系 |
| 侧栏宽度 | 随 macOS 三档设置 | 展开 **232** / 收起 **64**,<992 自动收 | **200** / **80**,断点自动收 | 可伸缩(拖拽) | — |
| 内容层级 | 文字样式体系(LargeTitle34→Caption11)+Dynamic Type | 字体规范页(另篇) | 14 主字体+10 级字阶(对数曲线)+字重 400/500 | text-1..4 四级文本 | text-0.. 若干级 |
| 表格密度 | — | small/medium/**large?**(默认 medium) | large(默认)/medium/small | default/middle/small/**mini** | (未证实) |
| 暗色分层 | 材质四档(ultraThin→thick)+Liquid Glass 功能层 | (色彩规范另篇) | 反转色板(bg 纯黑)+生成工具 | **bg-1..5 五级提亮表面** | **bg-0..4 五级提亮表面+语义注释** |
| 层次手法(亮色) | 材质透明度+vibrancy | 阴影/描边(另篇) | 白底+色块+边框(`#f5f5f5` 布局底) | 亮色五级全白靠阴影 | 同 Arco |
| 特色 | 控件/内容分离、scroll edge、background extension | Safari 滚动条规避断点 | 48+8n / 200+8n 尺寸公式、(16+8n) gutter | 改主色自动生成暗色阶 | 局部暗色类(.semi-always-dark) |

**四家最大公约数(站点可直接采用)**:
1. 间距阶梯统一到 **4px 基座**:{2(可选微调)/4/8/12/16/24/32/48},页面大节奏用 8/16/24/48,组件内部用 4/8/12。
2. 断点取 Ant/TDesign 公共集:**768 / 992 / 1200 / 1600** 四档足够(再留 1920 收尾档)。
3. gutter 定值 16px(Arco/TDesign 槽)+卡片间距 24px(`(16+8n)` n=1)。
4. 侧栏:展开 232px(TDesign)/收起 64px;<992px 自动收(与 TDesign 一致,也兼容 Ant 200/80 方案)。
5. 暗色分层:**五级表面阶梯**(Arco/Semi 双家互证),亮色全白+阴影,暗色 #16161A→#4F5159 线性提亮。

---

## 6. 对本站三类页面的具体布局建议

(站点现状画像:深浅双主题设计图集,186 条目;首页 bento 网格;分类列表页;条目页 workbench = demo 左/参数右)

### 6.1 首页 bento
- **改用 24 列栅格 + 响应式 gutter 阶梯**:gutter `{xs:8, sm:16, md:24, lg:32}`(Ant 官方响应式示例原值),桌面 24px、移动 8px;bento 盒子按 Ant「横向盒子最多 4 个」原则设计 4 种 span 组合(24/12/8/6),避免碎块。
- **给 bento 定"节奏行高"**:块高走 8 倍数(如 96/160/224px),垂直 gutter = 水平 gutter(Ant 数组式 `[16,16]`),保证任意窗口下边缘对齐网格。
- **暗色下 bento 表面用 bg-2/bg-3 交替**(Arco #232324/#2a2a2b 或 Semi bg-1/bg-2),同层不混用;亮色全部白卡+1px `#0505050F` 分割(Ant 分割线色)或阴影,不要亮色下也搞提亮表面——「亮色靠阴影、暗色靠提亮」是字节系两家共同范式。
- **首页 hero 走 Apple「内容延伸到控件之下」**:头图/玻璃卡片延伸到顶栏之下,顶栏用 scroll edge effect(滚动后背景模糊+透明度渐变),即 Liquid Glass regular 档的 Web 化:backdrop-filter blur + 顶部渐变遮罩。
- 首页文字层级用 Apple 三层制:页面主标 34px/Bold,卡片标 20px/Semibold,说明 13px/Regular(对应 iOS Large Title/Title3/Footnote 的 1:0.59:0.38 比例)。

### 6.2 分类列表页(186 条目)
- **三态视图按 Ant 数据列表 spec 分工**:检索/对齐扫描 → Table 态(密度 large/medium/small 三档可切,默认 medium);缩略图浏览 → Card list 态;侧栏窄容器内 → List 态。三态共享同一筛选器状态。
- **筛选器放列表工具栏 + 独占式扩展区**(Ant「列表工具栏」节):搜索(关键词多属性)常驻工具栏,复杂条件(主题/平台/密度)收进可折叠扩展区。
- **分页 + 位置记忆**:默认分页(不足一页隐藏分页器),切详情返回时**恢复滚动位置并高亮上次浏览条目**(Ant 原文要求,亦是 186 条场景刚需);也可提供"同页加载"切换。
- **侧栏导航 ≤2 层**(Apple sidebar 规则):分类树若 >2 层,把中间层转成 split view 的第二栏(sidebar → 分类 → 条目列表 → 详情),选中项**持久高亮**(Apple split view 要求)。
- **密度档与可点目标绑定**:紧凑档行高仍保证点击区域 ≥44px(Ant/TDesign 行高 36–40px 时用 padding/伪元素补足 hit area)。
- 断点行为:<992px 侧栏自动收起为图标态(TDesign 232→64 方案),<768px 侧栏变为顶部抽屉。

### 6.3 条目页 workbench(demo 左/参数右)
- **套 Ant「侧边两列 + 可伸缩侧栏」模型**:左 = Content(必选,流式),右 = 参数面板按「自定义侧边栏」实现(固定 280–320px,Ant 200+8n 系列取 296=200+12n 或直接 320);窄窗口(<992)参数面板改抽屉(Ant「导航至详情四式」中"信息>1 屏用抽屉"的同构逻辑)。
- **分割线用 1px 细线**(Apple split view「Prefer the thin divider style」),并支持拖拽调宽 + 双击复位;参数面板可整体收起,提供 ≥2 种恢复入口(Apple:「Provide multiple ways to reveal hidden panes」)。
- **参数面板层级用暗色 bg-3/亮色白+边框**,demo 画布区用 bg-1(最底层页面色),形成"画布沉底、面板浮起"的 Apple 式层次;浮层(色板选择器/弹窗)用 bg-5(Semi bg-3「通知/Toast」语义同构)。
- **详情信息组织按 detail-page-cn**:demo 预览=「基础详情」平铺(直截了当,少折叠);参数、代码、版本=卡片区隔(一个卡片一个主题),组内不通栏分割线、组间通栏分割线;若参数极多,页签按「按意图组织」。
- **新建/复制条目后高亮第一条**(Ant data-list 行为):从列表进入 workbench 时目标条目短暂高亮,保持方位感。
- **数字与代码用 tabular-nums**(Ant font-cn):参数面板的数值列、代码行号必须等宽,调参时不跳版。

---

## 7. 十个签名巧思(可直接落实现)

1. **「Scroll Edge 玻璃顶栏」**:内容滚过临界线时顶栏背景从全透渐变为 blur+半透明(35% dimming 思路),滚回即还原——Apple scroll edge effect 的 Web 移植。
2. **「大标题收缩」**:分类列表页顶部 34px 大标题随滚动收缩合并进 64px 顶栏(iOS Large Title 行为),滚动向上时自动弹回展开。
3. **「双主题双分层」**:亮色主题表面永远全白+阴影+1px 分割;暗色主题表面用五级提亮(#16161A→#4F5159 线性阶梯)——绝不在亮色下用提亮表面,绝不在暗色下用纯阴影。
4. **「232/64 侧栏呼吸」**:侧栏展开 232px/收起 64px,<992px 自动收起;收起态只留图标+tooltip,悬停即滑出预览。
5. **「gutter 阶梯」**:响应式 gutter {8,16,24,32} 与断点绑定,间距本身就是断点的可见信号——窄窗口不只列变少,空隙也同步收紧。
6. **「44px 兜底热区」**:所有密度档下可点击目标外扩伪元素热区 ≥44×44,紧凑表格不牺牲手感。
7. **「bg 编号即层级」**:CSS 变量直接命名 `--site-bg-0..4`,token 注释写明"哪层元素用哪层"(照抄 Semi 语义注释法),新人不再猜色值。
8. **「参数面板 Inspector 化」**:右栏做成 macOS Inspector——分组卡+组内不通栏线,收起后留 24px 边条,双击分割线复位宽度。
9. **「条目落地高亮」**:任何入口跳到条目/列表,目标项 800ms 内短暂高亮一次(Ant 新建高亮范式),配 prefers-reduced-motion 降级为仅描边。
10. **「tabular-nums 数字带」**:统计数、参数值、代码行号统一 `font-variant-numeric: tabular-nums`,数值滚动/调参时版面零抖动。

---

## 8. 来源清单(全部本会话实际抓取/读取)

**Apple(官方 Markdown 一手,2026-11-24 curl):**
- https://developer.apple.com/design/human-interface-guidelines/layout(.md)
- https://developer.apple.com/design/human-interface-guidelines/typography(.md)
- https://developer.apple.com/design/human-interface-guidelines/buttons(.md)
- https://developer.apple.com/design/human-interface-guidelines/sidebars(.md)
- https://developer.apple.com/design/human-interface-guidelines/split-views(.md)
- https://developer.apple.com/design/human-interface-guidelines/materials(.md)
- https://developer.apple.com/design/human-interface-guidelines/dark-mode(.md)
- 模板资源(未逐项核验):https://developer.apple.com/design/resources/

**TDesign:**
- https://tdesign.tencent.com/design/layout(渲染全文)
- https://tdesign.tencent.com/vue/components/grid(Jina 渲染)
- https://github.com/Tencent/tdesign-vue-next/blob/develop/packages/components/grid/grid.md(raw 核验)
- https://github.com/Tencent/tdesign-common/blob/develop/style/web/theme/_size.less(raw 核验,2026-11-24 develop 分支)
- https://tdesign.tencent.com/vue/components/table(Jina 渲染)

**Ant Design(v6.7.2 站点 + master 源码):**
- https://ant.design/components/layout-cn
- https://ant.design/components/grid-cn
- https://ant.design/docs/spec/layout-cn
- https://ant.design/docs/spec/dark-cn
- https://ant.design/docs/spec/data-list-cn
- https://ant.design/docs/spec/detail-page-cn
- https://ant.design/docs/spec/font-cn
- https://ant.design/components/table-cn
- https://github.com/ant-design/ant-design/blob/master/components/theme/themes/seed.ts(sizeUnit 4)
- https://github.com/ant-design/ant-design/blob/master/components/theme/themes/shared/genSizeMapToken.ts(size 阶梯公式)
- https://github.com/ant-design/ant-design/blob/master/components/theme/util/alias.ts(L138–145 margin 别名)
- https://github.com/ant-design/ant-design/blob/master/components/theme/themes/shared/genFontSizes.ts(字阶曲线)

**Arco:**
- https://arco.design/docs/spec/layout(Jina 渲染)
- https://arco.design/react/components/grid(Jina 渲染)
- https://arco.design/react/docs/dark(Jina 渲染;/docs/spec/dark-mode 为空壳,已排除)
- https://github.com/arco-design/arco-design/blob/main/components/style/theme/global.less(raw 核验)
- https://arco.design/react/components/table(Jina 渲染)

**Semi:**
- https://semi.design/zh-CN/advanced/dark-mode(Jina 渲染)
- https://semi.design/zh-CN/basic/tokens(Jina 渲染;间距节为描述文字)
- https://github.com/DouyinFE/semi-design/blob/main/packages/semi-theme-default/scss/global.scss(raw 核验,bg 语义注释 L87–91、暗色值 L217–221)
- https://github.com/DouyinFE/semi-design/blob/main/packages/semi-theme-default/scss/variables.scss(L17–27 spacing)

**明确未证实项:**
- Apple 各设备安全边距具体 pt 值(HIG 文本页不含,在 Design Resources 模板内,未核验);
- iOS 导航栏 44pt 高度等组件数值(HIG 文本页未列,本会话未核验);
- Ant「常用模度」双数组具体数值(官方页以图形呈现,文本未列);
- TDesign 卡片密度独立档位(仅有表格三档);
- Semi Table size 取值(未单独核验组件文档)。
