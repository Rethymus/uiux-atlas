# V25|axe 实机无障碍验收:普查、修复与门禁

> 状态:已落地(2026-12-22;12-23 按提交前审查返工,见 §十二)。门禁见 `scripts/check-axe.mjs`(全链由此 34 道增至 35 道,入链排在 `check-v14-a11y` 之后),证据见
> `out/axe-proof/summary.json`。本文记录「凭什么这么判」:仪器怎么搭、配方被数据改了四次、修前普查长什么样、
> 哪些修哪些豁免、门禁的判据与范围。数字均为实跑;推断与猜测单独标出。

## 一、问题与既有覆盖面

路线图 V2 一直有一项没勾:「Lighthouse / axe 性能与无障碍实机验收」。此前与无障碍相关的门禁(实测,读源码):

| 既有门禁 | 管什么 | 没管什么 |
| --- | --- | --- |
| `check:a11y`(静态) | 产物里 img alt、图标钮具名、恰一 h1、lang 在位,四项 | 语义角色、地标、对比度、可聚焦性 |
| `check:contrast` | 12 组站内 token 的配对 | 演示里写死的颜色、第三方默认色 |
| `check:v14-a11y` | 8 个页面 × 91 项双语语义 / 可访问名 / 触屏目标 / 390px 溢出 | 其余 600 页没跑;规则集是手写断言,不是 axe |

也就是说,站点从未在构建产物上跑过 axe-core 的权威规则集。本波把它跑了一遍,修掉真问题,做成常驻门禁。

## 二、仪器与配方(配方被数据改了四次)

axe-core **4.14.1** 装为开发依赖、版本钉死(规则集随版本变,版本变了数字不可比)。门禁读 `axe.min.js` 源码,
`page.addScriptTag({ content })` 注入页面,`axe.run(document, { resultTypes: ["violations"] })` 跑全规则,只取违规;
每个违规节点补一项「是否在演示舞台内」(`closest('.demo-stage')`)。

配方:主题经 `localStorage` 预置 + `prefers-color-scheme` 仿真;导航到 load → `fonts.ready` → 沉降 350ms →
等有限动画收尾(最长 2.5 秒)→ 注入 axe → 跑规则。每个「页面 × 条件」一条断言。

四次修正,都是数据先不对、再回头改配方:

1. **不带减动效的探针把「揭示到一半」判成了对比度违规**(实测,首次 24 页探针):首页便当格、配方目录页、资源页的
   卡片正处在入场动画中间态(半透明)。改为仿真 `prefers-reduced-motion: reduce`(与其他门禁同一配方),CSS 入场 /
   揭示动画瞬时落终态。
2. **JS 驱动的有限动画不等完,同样会撞上中间态**(实测,第二次全量复测):`motion/stagger-orchestration` 的条目标签
   报 3.4:1,查源码没有任何降透明度的规则——是 WAAPI 淡入还没走完。改为沉降后等「没有在跑的有限动画」再取样
   (最长 2.5 秒;无限循环的不等)。改后该条三条件全过。
3. **机器内存不足把进程杀掉**(实测,系统日志):6 个独立 Edge 实例的两次全站实跑分别在第 100 条、第 800 条附近
   进程消失,退出码 127、无堆栈;`Microsoft-Windows-Resource-Exhaustion-Detector` 事件 2004 同刻记录「虚拟内存
   不足」,当时其他应用占用 3 GB 以上。默认实例数 6 → 4。
4. **不等演示水合就取样,会漏测整个演示**(2026-12-23 补;线索与修法见 §八「豁免命中数又在 374 / 376 之间跳」):
   两轮全量的豁免命中数差 2,差的都在舞台内——演示是懒加载的 chunk,负载重时挂载晚于沉降。配方在导航后加「滚到演示 →
   等就位 → 回到页顶」,连跑两轮 1228 次逐条相同。

另有两处读数上的坑,记下来免得再踩:

- **聚合过的普查数据不能当归节点证据用**:首轮普查脚本按「页面 × 规则」聚合,只存了第一个节点的失败摘要,
  后面同组节点沿用了它的颜色对,看起来像「`--text-dim` 落在灰底上」,实际是别的元素。第二次起改读门禁证据里
  逐节点的摘要。
- **`aria-prohibited-attr` 对「有可见文本的元素」只报 incomplete 不报违规**(实测,读 axe 源码 `ariaProhibitedAttrEvaluate`):
  同样是 `div + aria-label`,读数条面板因为有标题文本没进违规清单,`span.chip-star`(内容 aria-hidden)进了。
  所以违规数不能当「aria-label 误用」的总数看,incomplete 另做了全量普查(见 §十)。

## 三、修前普查(实测)

全部页面 × 桌面深色 + 桌面浅色 + 移动端深色(360×740),4 实例,仿真减动效,等演示水合后取样,豁免一律不生效。测的是提交
`620c7c13`(V24 收口 = 修前)的构建产物:611 页 / 1833 次,测不成 0、重测 0,墙钟 885 秒;涉及
565 页。16 条规则有违规,合计 9,100 个违规节点(其中 1,800 个在演示舞台内)、
5,850 次「页面 × 条件」命中;同一轮把 incomplete 也全量收了(见 §十)。首版这一节写的「约 1.13 万」与
610 页对不上逐规则表、证据文件也已被后续实跑覆盖,提交前按现行配方重测并留档——证据
`out/design-study/v25/census-before-fix.json`(聚合:逐规则的命中次数 / 涉及页面 / 节点数 / 舞台内节点数 / 目标选择器与色值的前 15 名;来由见 §十二)。

| 规则 | 级别 | 命中(页面 × 条件) | 涉及页面 | 节点数(舞台内) | 主要来源(目标选择器 × 次数;色对 = 前景 on 背景 × 次数) |
| --- | --- | --- | --- | --- | --- |
| color-contrast | serious | 1364 | 472 | 4061(997) | 代码块 `.line` ×2956——注释色 `#6a737d on #24292e` 3.05:1,3056 个;舞台铭牌 `.stage-plate` ×100;其余是演示里零散的对比度(白卡上的字继承主题色 `#e9edf3 on #ffffff` ×62、深色下退回 `#111111 on #10141b` ×87、`#ffffff on #f3f5f8` ×84 等) |
| aria-prohibited-attr | serious | 1632 | 544 | 1926(138) | 星级药丸 `.chip-star` ×1632;贝塞尔手柄 / 柱状图条 / minimap 等舞台内元素 138 |
| landmark-unique | moderate | 1671 | 557 | 1677(46) | 「下一步 / 继续深入」`.next-panel` ×1586、路径页 `.path-side` ×36、demo 内 aside 等 46 |
| label-content-name-mismatch | serious | 576 | 192 | 591(36) | v0 链接 `.btn-ghost` ×555(英文页)、PiP 返回 / 播放钮、badge、REC、m3 轨道、scroll-snap 前后钮 |
| heading-order | moderate | 362 | 122 | 362(362) | 全部在演示舞台内(示意界面的标题) |
| link-in-text-block | serious | 116 | 58 | 250(0) | 正文行内链接:链接色与正文色 1.02:1(深色)/ 1.88:1(浅色),无下划线 |
| button-name | critical | 6 | 2 | 72(72) | von-restorff 的 36 个方格按钮无名称(`.vr-tile`) |
| scrollable-region-focusable | serious | 63 | 39 | 65(65) | 演示里可滚动区域不可聚焦:interstitial 面板、读数条、代码块、场景容器等(`.wm-card` 也在其中——提交前审查补了名称,见 §十二) |
| aria-required-parent | critical | 6 | 2 | 24(24) | nav-menu:`ul[role=menubar]` 里的 `a` / `button` 没有 requisite role |
| listitem | serious | 6 | 2 | 24(24) | nav-menu:`ul[role=menubar]` 里裸 `li`(`.nv-item`) |
| aria-allowed-role | minor | 12 | 4 | 12(12) | `article[role=status]`、带 figcaption 的 `figure[role=group]` |
| aria-required-children | critical | 12 | 4 | 12(12) | tag:容器 `role="list"` 里是 button;nav-menu 的 `.nv-list` |
| aria-hidden-focusable | serious | 6 | 2 | 6(6) | 站内补充检查的规则(修前普查的副本也带着它):`motion/overlay-entrance` 关闭态的浮层,两个按钮仍在 Tab 序(来由见 §八) |
| landmark-main-is-top-level | moderate | 6 | 2 | 6(6) | classic-brutalism 演示里的 `<main>`(`.cb-page`)嵌在页面 main 内 |
| landmark-no-duplicate-main | moderate | 6 | 2 | 6(0) | 同上:页面里出现第二个 `<main>` |
| empty-table-header | minor | 6 | 2 | 6(0) | watermark 正文对比表的空表头 |

读法:约 2 / 3 的节点是三类「一处修全站」的问题(代码高亮注释色、星级药丸、无标签的 complementary 地标),对应的修法在 §五;
舞台内的标题层级 362 个是最大的一类豁免(§七)。

## 四、裁决原则

节点分三类,先分再动:

1. **真问题,修**:站内 chrome 上的、演示里我们自己选的颜色、主题切换后坏掉的、可访问名与角色误用的。
2. **第三方官方默认,豁免并在条目里如实标注**:AntD / Radix / Apple 的默认配色本身不达 AA,演示逐字复刻是条目的
   立论,改了就不是那个东西;在条目的 a11y 字段写明「实测多少、不达 AA、产品里请加深」,门禁按「页面 × 选择器」
   登记豁免。与 button 条目的既有裁决(主色 `#1677ff` 配白字 4.1:1)同一口径。
3. **演示的受测对象与纯装饰,豁免**:色样本身就是被测配色、旁边读数给出实测比值(把它们调到达标,演示就不再是
   那个结论);水印是纯装饰文字(WCAG 1.4.3 对纯装饰不设对比度要求)。

豁免一律「规则 × 页面前缀 × 目标选择器子串」三元绑定,只放行命中的节点,同页同规则其余节点照常判;汇总行报
「豁免命中」数,证据里列出每条豁免的正则与理由。

## 五、全局修复(一处修全站)

| 问题 | 修法 | 修前规模 |
| --- | --- | --- |
| 代码高亮注释色 3.05:1 | 自带 Shiki 主题逐字复制为 `src/styles/shiki/github-dark-atlas.json`,只把注释色 `#6a737d` 换成 GitHub Primer 现行注释色 `#8b949e`(4.77:1);其余 token 对底色都在 5.5:1 以上 | 约 2900 节点 |
| 舞台铭牌半透明底压在演示内容上 | `.stage-plate` 改不透明(`--bg` 72% 混 `--bg-elev`),纯舞台底上与原来同色 | 100 |
| 星级药丸 `span + aria-label` | `role="img"`(EntryCard / EntryDetail) | 1632 |
| 两个无标签的 complementary 地标 | 「下一步」「继续深入」、路径页侧栏、配方页「下一步」各加 `aria-label`;404 的分类导航换一个不重名的标签 | 1677 |
| 正文链接只靠颜色区分 | `.prose a` 加下划线(链接色 60%,悬停加深) | 250 |
| v0 链接 aria-label 不含可见文案 | 英文文案改为以「Open in v0」开头(WCAG 2.5.3) | 555 |
| 无角色的可聚焦元素 | 贝塞尔手柄 `role="slider"` + 取值(svg 改 `group`)、柱状图条 `role="img"`、集章格 `role="img"`、minimap 文档 `role="group"`、neumorphism 的 `label + aria-label` 改视觉隐藏文本 | ~270 |
| 不存在的 token 名 | `--text-1`:axe 报出来的 7 处声明(固定浅色场景)退回 `#111`——reduced-motion-final-state 卡片、notification / sheet / css-random 控制钮;提交前审查又找出跟随主题的 6 个 AI 组件演示里的 53 处,映射到主文本 token `--text`(见 §十二) | 7 处 + 53 处 |
| 读数条面板 `div + aria-label` | 26 处补 `role="group"` | — |
| 可滚动区域不可聚焦 | 23 处加 `tabIndex={0}`(可滚动读数条、代码块、场景容器)并命名 | 65 |

「修前规模」一列取自重测后的修前普查(§三);「处」数取自本波 diff。

## 六、演示内修复

**可访问名(以可见文案开头)**:PiP 的返回 / 播放 / 悬浮钮、scroll-snap 前后钮、badge 宿主钮(收件箱 Inbox,8 条未读)、
demo-clock 的 REC、m3-spring-tokens 轨道;von-restorff 的方格按钮全程有名字(只给位置、不给「是不是异类」——那是
本轮要记的信息)。正文代码块同步改(badge / demo-clock)。

**ARIA 角色**:nav-menu 的 `li` 加 `role="none"`(APG menubar 范式,正文同步);tag 容器改 `role="group"`(子项是
button;正文同步);ai-answer-states 的 `article[role=status]` 改 `div`(ARIA in HTML 不允许,正文同步并补要点);
chart-accessibility 去掉 `figure` 上的 `role="group"`——WAI 教程示例确实带它、理由是「不支持 figure 原生语义的
浏览器向后兼容」(2026-12-22 实抓核对原文),而 ARIA in HTML 现规定带 figcaption 的 figure 只允许 `doc-example`,
现代浏览器原生支持 figure,demo 用原生写法(正文同步并写明两头);watermark 对比表补表头;classic-brutalism
演示里的 `<main>` 改 `<div>`;11 个 demo 内 aside 各加 `aria-label`;motion/overlay-entrance 关闭态的浮层补 `inert`(原来只靠
`aria-hidden`,两个按钮仍在 Tab 序;减动效下关闭态还被填成不透明——详见 §八「读证据时发现两处」)。提交前审查又补三处(详见 §十二):同一个 demo
减动效下**打开**的面板补 `transform: none`(原来停在入场起点),挂载首帧不再把焦点拉到触发钮;`icon-color-states` 的图标色还原
Carbon Cyan 50、标签文字单独取深色(axe 报的是标签文字 3.33:1,第一版把图标也加深了,与条目立论、图例、读数面板相矛盾)——
正文与 a11y 字段补「过图标 3:1 不等于过文字 4.5:1」;`watermark` 的可滚动卡片补 `role="group"` 与名称。

**对比度(54 个文件,逐条对第二次复测的节点清单)**:

| 类型 | 例 | 修法 |
| --- | --- | --- |
| 白卡 / 浅底上的字继承站点主题色,深色主题下不可读 | brand-color-system、color-functions、multi-theme-tokens、status-color-system、keyboard-navigation、contact-shadows / theme-shadow 工具条 | 字色写死为深色,或跟随舞台自己的主题参数 |
| 色样标签的墨色按阈值一刀切 | hct-tonal-palette、m3-dynamic-color、radix-color-scale、oklch-space 亮度阶梯、rule-60-30-10 | 按 sRGB 相对亮度取对比度更大的一侧,不再降透明度;m3 的 outline 角色改画成「表面底 + 描边环」 |
| 我们自己选的灰字 / 状态色低于 AA | 十余处次要文字(3.0–4.4:1)、`#d64545` 系红底白字 4.37:1、dataviz 涨跌绿红 | 灰字加深到 ≥ 4.8:1;红改站内浅色 danger token `#c93040`(5.3:1);涨跌色加深;警告 chip 改站内 `--warn` token |
| 降透明度把达标颜色拉到线下 | color-functions / m3 / hct / radix / oklch-space / status-color-system 的子标签 | 去掉透明度,层级靠字号 |
| 控件底色没跟上 | color-psychology-ui CTA 黑字落在近黑底上、blocking-loading 钮底是未定义 token(透明)、paper-texture / skeuomorphism 工具条底太浅 | 字写死白色 / 改不透明表面 / 压暗底色 |

## 七、豁免名单(实测命中数见 §八)

| 组 | 范围 | 理由 |
| --- | --- | --- |
| 舞台内的标题层级跳级 | `heading-order`,仅 `.demo-stage` 内 | 示意界面的标题不是本页文档结构;舞台外照常判 |
| 第三方官方默认色 | AntD:button / Studio 主按钮、badge、modal、card、tabs、nav-menu、dropdown、cascader / date-picker / select 的占位符;Radix 实色按钮;Apple 系统蓝 | 11 个条目的 a11y 字段已补「实测多少、不达 AA、产品里请加深」(flat-design 原文已有) |
| 演示的受测对象 | oklch-workflow 的白字样张与判定徽章、brand-color-system 审校行 Aa、multi-theme-tokens 的 on-primary 按钮、color-functions 派生条 base / hover | 读数条给出实测比值;后两条的条目 a11y 字段本就记录了「不过 AA」的结论 |
| 纯装饰文字 | watermark 瓦片 | 弱对比是水印的功能;WCAG 1.4.3 对纯装饰不设要求 |

## 八、门禁 `check:axe`

- **范围**:dist 全部页面 × 桌面深色 + 桌面浅色;移动端深色默认只跑 10 个关键页(每种页面形态各一页),`--mobile`
  全量。`--only` 点名、`--workers n`、`--mutate <名>` 自测。
- **判据**:每个「页面 × 条件」一条断言,未豁免违规数 = 0 才 PASS;页面内 axe 版本与钉死版本不符即败。
- **站内补充检查**(规则 id 记作 `aria-hidden-focusable`,与 axe 结果走同一条豁免 / 判败链):`aria-hidden="true"` 的元素自身不许可聚焦、也不许有
  可聚焦后代(axe 的 `aria-hidden-focus` 只查后代;可聚焦 = 原生可聚焦或 `tabindex ≥ 0`、未 disabled、不在 inert 子树里、没被 display / visibility 藏起来、有布局盒)。axe 自带的
  `aria-hidden-focus` 在 `isModalOpen()` 为真时直接放行——「文档里有可见的 dialog / [role=dialog]」即算 modal open,带可见 dialog
  的页面上那条规则是空的(来由见下面「读证据时发现两处」的第 2 处);补充检查不看 modal。
- **稳健性**:单条 60 秒看门狗(卡在哪一步写进错误信息);瞬时性失败(开页超时 / 等演示水合超时 / 页面被看门狗关掉 / 协议错误)自动
  重测一次;同一实例连续两条卡在开页即停用;全局连续 12 条测不成即中止。
- **变异自测**(2026-12-22 / 23 实跑):`img-alt` / `contrast` / `landmark` / `heading` / `button-name` 5 项全部逮住
  (首轮各 6 次全败;补充检查加入后复跑各 3 次全败),对照 `none` 不报。`hidden-focusable` 同时贴一个 aria-hidden 容器(内含按钮)
  和一个可见的具名 `[role=dialog]`——axe 自己的规则被那个 dialog 放行,补充检查逮住(3 / 3)。`hidden-focusable-self` 是自身带 `aria-hidden` 的按钮——axe 的规则只查后代,
  自身可聚焦它不报,补充检查逮住(6 / 6;2026-12-23 补,见 §十二)。
- **实跑(链外,全量含移动端,611 页 / 1833 次,4 实例)**:修完全局与演示内对比度后的第 5 轮 1750 通过 / 83 失败 /
  0 测不成,墙钟 923 秒。83 次失败里 72 次是门禁自己的错——豁免范围按 zh 路径登记,英文页带 `en/` 前缀没命中
  (改为匹配前去掉前缀);其余 11 次、8 处是真残余,逐条修:cascader 的占位符类名是 `.cs-placeholder`(豁免正则
  补上)、HCT 阶梯 tone 50(白 4.47 / 深墨 4.31,任何墨色都到不了 4.5,登记豁免)、radix 行墨色带透明度
  (0.92 / 0.8)、result-page 的 `toneColor` 默认值是演示自选的 `#d64545`(改站内浅色 danger token `#c93040`,
  schema 默认与说明同步)、theme-shadow 注释落在固定浅色舞台上、skeuomorphism 按下态灰底、dataviz 涨跌色在深色
  主题下落在深色表面上(改 `light-dark()`)、flat-design 磁贴的选择器。第 6 轮 1832 / 1833,豁免命中 528,测不成 0、
  重测 0,墙钟 922 秒;唯一失败是 `en/components/ai-streaming-response` 移动端的滚动区——是否溢出取决于取样时刻的
  流式进度,属时序相关,补 `tabIndex={0}` 后定向复测 6 / 6。
- **实跑(链内,默认范围,第 1 次)**:`check:all` 35 道全绿(2026-12-22,第 1 次即全绿,退出码 0,墙钟 73 分钟)。其中 axe 门禁 611 页 / 1231 次
  (桌面深色 + 浅色,移动端深色 9 次):通过 1231、违规 0、测不成 0、重测 0,豁免命中 374(舞台内标题层级 244、第三方官方
  默认色 66、演示的受测对象 48、纯装饰 16),墙钟 495 秒。
- **读证据时发现两处,修掉后重跑**:
  1. 默认移动端只跑了 9 页——`KEY_MOBILE` 把英文首页写成 `en/index.html`,而页面路径归一后是 `en/`,永远匹配不上。改正后
     同一产物链外复跑 1232 次(10 个关键页),逮住第 2 处。
  2. `en/motion/overlay-entrance` 浅色桌面报 `aria-hidden-focus`(1232 次里唯一一条违规;修前普查、第 2 / 5 / 6 轮全量复测与链内第 1 次都没报):
     关闭态的浮层 `aria-hidden="true"`,里面两个按钮仍在 Tab 序——`aria-hidden` 只对辅助技术隐藏,不改可聚焦性,是真问题。
     此前没报有两层原因(实测,读 axe 4.14.1 源码):`focusable-disabled` 检查在 `isModalOpen()` 为真时直接放行,而「文档里有
     可见的 `dialog` / `[role=dialog]`」即算 modal open——这个 demo 的减动效分支把关闭态也填到 `opacity: 1`(三条选择器共用
     0 → 1 的 `ov-fade`),面板「关着却看得见」(`pointer-events: none`,点不动),axe 把它当成开着的 dialog 放行;复跑那轮
     机器负载重(墙钟 944 秒、2 次重测),取样时面板停在动画起点(`opacity: 0`),不算可见 dialog,真问题才露出来。
  修法:`inert={!open}`(与 drawer / sheet 同写法);减动效下打开 = 80ms 纯 fade、关闭 = 瞬时消失(原来是关着也可见);正文的
  结构代码块 / 无障碍要点 / 减动效条目同步;参考图重拍(双跑逐字节一致)。探针(实测,减动效仿真):关闭态 `inert: true`、
  `opacity: 0`、`animation-name: none`;带 `inert` 时按钮 `focus()` 无效,去掉 `inert` 后生效——退出 Tab 序的是 `inert`。
  定向复测:axe 6 / 6 × 3 轮,减动效门禁 1 / 1(交互档 10 次刺激、位移 0)。
- **实跑(链内,第 2 次)**:跑到最后一道 `check:demos` 失败(其余 34 道全绿):`motion/overlay-entrance` 报 `stage-no-change`——
  门禁的通用刺激是「改一个参数、看舞台像素变不变」,而这个 demo 的五个参数只进出 / 入场动画:关闭态的面板不可见,打开后的
  静止帧也与参数无关,减动效下更只剩纯 fade。此前一直能过,正是因为上面那个终态缺陷(关闭态被填成不透明,改初始缩放看得见)。
  修法:`scripts/lib/demo-recipes.mjs` 给它登记 normal-motion recipe(与另外 9 条纯动态条目同一机制)——把进入时长拉满、初始缩放
  拉到最小,点开面板,读入场动画的首 / 末帧关键帧与时长(首帧缩放 = 0.8、时长 = 600ms;读关键帧,与取样时刻无关)。变异自测
  (实跑):把缩放改成拉满 → 首帧 1.05、`recipe-assertion-failed`、退出码 1;还原 → PASS。
- **实跑(链内,第 3 次)**:35 道全绿(2026-12-23,退出码 0,墙钟 70 分钟)。axe 门禁 611 页 / 1232 次:通过 1232、违规 0、
  测不成 0、重测 0、豁免命中 376(比第 1 次多 2;当时归因于补跑的英文首页移动端——第 4 次同样补跑了却是 374,这个解释不成立,真因见下文「豁免命中数又在 374 / 376 之间跳」),墙钟 503 秒;参考图 272 / 272(271 条一致,其中 1 条容差内;另 1 条随机样张,256 秒);减动效 272 / 272(交互档 61 条 / 764 次刺激,432 秒);视觉 20 / 20、README 截图 9 / 9、
  全站演示 272 / 272。
- **参考图门禁里的一颗定时炸弹(由第 3 次的「1 条容差内」引出)**:容差内的是 `components/date-picker`——差异 0.094%,贴着
  0.1% 的线。查因:采集器的时钟垫片只接管定时器与 `performance.now`,不接管 `Date`;这个 demo 挂载时 `new Date()` 取「今天」
  画环,参考图就随采集日变(入库图采于 12-22,12-23 复核时环移了一格)。今天只是贴线,跨月那天默认视图整月翻页,门禁会直接判
  过期。修法:`scripts/lib/date-shim.mjs`(只装在参考图采集器里;V20 捕获轨与打断门禁共用的时钟垫片不动)——`Date` 钉在
  2026-12-22 12:00(UTC+8)+ 虚拟时刻,时区钉 Asia/Shanghai,带参构造与 `Date.parse` / `Date.UTC` 走原生,实例仍是原生 Date
  对象。验证:date-picker 单条恢复逐字节一致;全量 272 条:271 逐字节一致 + 1 条随机样张,容差内 0、过期 0(墙钟 254 秒)。
  另外两处读真实日期的演示(`components/ai-thinking-indicator`、`motion/page-transitions`)入库图逐字节不变。
- **实跑(链内,第 4 次)**:35 道全绿(2026-12-23,退出码 0,墙钟 68 分钟)。axe 门禁 611 页 / 1232 次:通过 1232、违规 0、
  测不成 0、重测 0、豁免命中 374,墙钟 519 秒;参考图 272 / 272(271 条一致,其中 1 条容差内——context-menu 的读数容差,
  按条目登记的 2%;随机样张 1;257 秒);减动效 272 / 272(交互档 61 条 / 764 次刺激,430 秒);视觉 20 / 20、README 截图 9 / 9、
  全站演示 272 / 272。
- **豁免命中数又在 374 / 376 之间跳,追出取样漏测**:第 1、4 次是 374,第 2、3 次是 376,差的都是舞台内的标题层级。推断:演示是
  懒加载的 chunk,机器负载重时挂载晚于沉降,而配方不等它——取样时整个演示不在页面里,漏的不只是豁免计数,那个演示的违规
  也一起漏(哪一页没能回溯定位:那两次的证据已被后续实跑覆盖)。配方在导航后加三步:滚到演示 → 等就位(条目页:`client:load`
  岛屿去掉 `ssr` 且 `.demo-stage` 已挂载;配方页:`client:visible` 岛屿,不滚到它永远不水合——首版没滚,492 次测不成,被
  「连续 12 条测不成即中止」拦下;其中 SelectionLab 是 .astro 组件、没有 `.demo-stage`,谓词按岛屿的 `client` 属性分支;Studio 页:
  白板 `data-wb-ready="true"`;最长 20 秒,超时按测不成计)→ 回到页顶。证据每行记 `demo`(true = 取样时演示已水合,
  null = 页面没有演示舞台),汇总行报「演示页」数。稳定性(实测):连跑两轮,测成的 1228 次逐条 `violationNodes` 相同、
  `demo` 标记相同,豁免命中 376 / 376;SelectionLab 谓词修正后定向 6 / 6;变异自测 6 项在新配方下复跑仍全部逮住。
- **实跑(链内,第 5 次)**:34 道绿,最后一道 `check:demos` 报 1 条 harness-error——`components/table`「刺激时刻的页面时钟与门禁时钟
  相差 1023ms(环境时钟跳变)」,门禁自己标为「本次结果不可用作基线,请排查后重跑」;该条单跑 PASS(1 / 1),属环境抖动。其余:axe 门禁
  611 页 / 1232 次:通过 1232、违规 0、测不成 0、重测 0、演示页 1126、豁免命中 376,墙钟 560 秒;参考图 272 / 272(271 条逐字节
  一致 + 1 条随机样张,265 秒);减动效 272 / 272(交互档 61 条 / 764 次刺激,434 秒);视觉 20 / 20、README 截图 9 / 9。
- **实跑(链内,第 6 次)**:35 道全绿(2026-12-23,退出码 0,墙钟约 69 分钟)。axe 门禁 611 页 / 1232 次:通过 1232、违规 0、
  测不成 0、重测 0、演示页 1126、豁免命中 376,墙钟 523 秒;参考图 272 / 272(271 条逐字节一致 + 1 条随机样张,243 秒);
  减动效 272 / 272(交互档 61 条 / 764 次刺激,429 秒);视觉 20 / 20、README 截图 9 / 9、全站演示 272 / 272。
- **提交前的四路只读审查 → 返工(§十二)**:第 6 次跑绿之后、提交之前,让四个只读审查 agent 分头通读本波的全部改动与本档案,
  回报逐条读源码核实,确认为真的全部修掉;修的是源码与门禁脚本,所以要再跑一轮全链。
- **第 7 次启动了两次,都在中途停掉**:第一次启动 4 分钟后发现汇总行的豁免分项没上控制台(`exemptHits` 是 Map,却用了
  `Object.keys`,分项只进证据文件)——为了让最终证据跑在冻结的树上,停链、改掉后重启;第二次跑到 axe 门禁时,目检参考图的
  审查 agent 回报了两类此前没人看见的缺陷(§十二第 8、9 条),源码还要改,再次停链。
- **实跑(链内,第 9 次 = 最终证据)**:35 道全绿(2026-12-23–24,退出码 0,墙钟 85 分钟;跑在冻结的树上——启动后未再改任何文件)。
  535 files 类型检查 0 errors(hints 59)、611 页构建;axe 门禁 611 页 / 1232 次:通过 1232、违规 0、
  测不成 0、重测 0、演示页 1126、豁免命中 376(舞台内标题层级 244、第三方官方默认色 68、演示的受测对象 48、
  纯装饰 16;汇总行这次带上了分项——此前对 Map 用了 `Object.keys`,分项只进证据文件、不上控制台,链启动 4 分钟后发现,停链改掉后重启;第 8 次链开跑 9 分钟后也停掉——提交前自检发现 icon-color-states / icon-button 两张参考图早于最后一次演示修复,重拍并对全部 272 条做链外预检:271 条逐字节一致 + 1 条随机样张、0 过期,墙钟 265 秒),墙钟 1052 秒;
  参考图 272 / 272(271 条逐字节一致 + 1 条随机样张,293 秒);减动效 272 / 272(交互档 61 条 / 764 次刺激,480 秒);
  视觉 20 / 20、README 截图 9 / 9、全站演示 272 / 272。链外的定向预检(同一产物,链启动前):axe 全量 1232 次违规 0(579 秒)、变异自测 7 项、
  视觉 20 / 20、受影响 9 条的单条演示门禁与 4 条的减动效门禁、契约 35 / 35。链外 `check:contracts` / `check:demo-tour` 在最终产物上复跑的结果见提交说明。

## 九、顺带修掉:条目序不可复现

视觉基线复检 7 / 20 未过(motion 分类页 6.16%、图谱页 2.06%、en 首页浅色 0.32%,其余 4 张 0.3%–1.3%),比「舞台铭牌改不透明」
一处改动能解释的大。逐张看:motion 分类页首卡从「动效编排」变成了「数字滚动」——**卡片顺序变了**。

追下去(实测,读 Astro 5.18.2 源码 `node_modules/astro/dist/content/`):

- 站点的「策展序」此前没有定义:`listEntryMetas` 直接取 `getCollection("entries")` 的返回序,即 Astro 数据仓
  (`node_modules/.astro/data-store.json`)的 Map 插入序。
- 数据仓不清空时它逐波稳定;`astro.config.mjs`、内容配置、Astro 版本任一变化都会触发 `shouldClear → clearAll()`
  (`content-layer.js`),重建序是 10 路并发解析(`glob.js` 的 `pLimit(10)`)的完成序,不可复现。
- `astro.config.mjs` 上一次改动是 2026-11-24,早于视觉基线门禁;本波为自带 Shiki 主题改了它,首次触发清空,整站条目序
  重排。线上(V24 构建)的 sitemap.xml 对本波构建:**272 条里只有 2 条还在原位**。受影响的不只列表页:顺序会进页面的
  入口有 5 个——`listEntryMetas`(分类列表、首页、条目页「上一步 / 下一步」、学习路径、图谱节点序、配方)、
  `listContractRows`(契约页)、`listPaletteItems`(Studio 调色板 / 命令面板)、`llms.txt`、`sitemap.xml`。此前二十多波基线
  一直稳,只是因为数据仓一直没被清过。

修法:

1. `src/data/curation-order.mjs`:把重排前的序(线上 sitemap,2026-12-22 取回)逐条钉死;文件头如实写明来历——它是历史
   入库序,不是手工排出来的。
2. `src/lib/curation.ts` 的 `listEntries()`:唯一入口,按钉死序稳定排序,未登记的条目排在末尾(其间保持数据仓序);
   src 里 13 处 `getCollection("entries")` 一律改走它,直接调用已清零。
3. `scripts/verify-entries.mjs` 加覆盖面断言:钉死序与条目目录一一对应,漏登记 / 残留 / 重复都 exit 1。变异自测(实跑):
   删掉一条登记 → 报 `curation-order missing`、退出码 1;还原 → PASS。

验证:重建后 `dist/sitemap.xml` 的条目序与线上逐位一致 272 / 272;视觉基线按纪律只重建归因的 4 张(不透明铭牌 ×3 页;其中条目页 1440 档两张一并吸收了 V22「参考图」入口
当时未吸收的亚阈值漂移),双跑一致;记录在 `scripts/check-visual.mjs` 头部「基线刷新记录」。如实:取回的是 V24 线上构建
的序,不是「设计意图上的策展序」——它就是站点对用户展示了二十多波的顺序;今后调顺序改这个文件,新条目入库时必须登记。

## 十、incomplete 全量普查与 Lighthouse

**incomplete 全量普查**(与 §三同一轮:全部 1833 次,只收 `incomplete`,证据同在 `census-before-fix.json`):
5 条规则、104,893 个「算不出」。

| 规则 | 命中(页面 × 条件) | 涉及页面 | 节点数(舞台内) | 主要原因 |
| --- | --- | --- | --- | --- |
| color-contrast | 1833 | 611 | 102,364(16,087) | 「背景是渐变 / 被别的元素遮挡 / 有伪元素」——站头、面包屑、品牌标等页面 chrome 落在渐变与叠层底上,axe 给不出结论 |
| link-in-text-block | 941 | 477 | 1,981(0) | 面包屑链接与相邻元素重叠,比值算不出 |
| aria-prohibited-attr | 248 | 83 | 362(362) | 有可见文本的 `div + aria-label`(`.pp-mini-head` / `.st-number` / `.cm-vs` / `.ntf-stack` 等),只报 incomplete——见 §二 |
| label-content-name-mismatch | 96 | 32 | 180(162) | 可见文字可能是控件值(播放 / 前后 50ms / 上下月等按钮) |
| aria-hidden-focus | 6 | 2 | 6(6) | `motion/overlay-entrance` 的关闭态浮层(axe 记 incomplete 而不是违规:页面里有可见 dialog 时放行,见 §八) |

读法:违规清单之外还有十万量级的「算不出」,绝大多数是页面 chrome 的渐变底。站内 token 对纯色底的配对由
`check:contrast` 12 组锁定,**渐变端点上的文字对比度没有机检**——记入遗留。(首版这里是一版「每 8 页取 1 页 = 154 次」的
抽样读数——9,770 / 232 / 24 / 8——量级与全量一致,但那次的证据文件已被后续实跑覆盖,以上面这轮全量为准。)

**Lighthouse 一次性实测**(12.8.2,`npx` 临时拉取,不进依赖;Edge headless,desktop 预设,每页单次;本机无 GPU、
软件光栅,其他应用占用 3 GB+ 内存,performance 只作量级参考;记录 `out/design-study/v25/lighthouse.json`):

| 页面 | performance | accessibility | best-practices | seo | FCP | LCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 首页 | 72 | 100 | 100 | 100 | 2402ms | 2602ms | 0 | 0.00005 |
| components 分类页 | 69 | 96 | 100 | 100 | 2668ms | 2908ms | 0 | 0.0056 |
| components/button | 72 | 97 | 100 | 100 | 2381ms | 2681ms | 0 | 0.0014 |
| Studio | 58 | 92 | 100 | 100 | 2337ms | 3360ms | 0 | **0.207** |
| 路径页(path-accessibility-essentials) | 77 | 96 | 100 | 100 | 2080ms | 2300ms | 0 | 0 |

Lighthouse 的 accessibility 分数来自它自带的 axe 版本且不仿真减动效,所以比门禁低:分类页与路径页的 `color-contrast`
是入场动画中间态的条目卡(与 §二第 1 条同类的伪影);button / Studio 是已登记豁免的 AntD 主色。门禁没报、
Lighthouse 报了的两条,处置如下(实测):`target-size` 不改——Studio 白板上摆的是条目页同款**交互**标本(README 如实
标注),等比缩放后默认板在「适应画布」下 glassmorphism 工具条钮 15.9 × 8.3px、checkbox 输入 5.3px,不满足 WCAG 2.5.8;这是缩放
画布的固有取舍(画布可放大到 1760%),记入遗留。Studio 的 CLS 0.207 改掉:位移明细是 `footer.site-footer` 0.1967(client:only
岛屿首屏为空、占位态 320px → 就绪态 ≥ 560px)+ `wb-canvas-viewport` 0.0100;修法是页面侧 `.studio-slot` 在桌面档(≥ 1100px)
占住白板就绪态的高度(含白板自带的下边距),白板占位态在桌面档与就绪态同高;单栏档高度随内容,不占。同配方复测(每页单次):
Studio CLS 0.207 → 0.010(残余来自 `wb-canvas-viewport`)、en/studio 0.0099、首页对照 0.00005;performance 58 → 71 只作量级
参考。`check:studio` / `check:perf` 在改后产物上先跑过一轮再进链。踩过的坑:Lighthouse 不带
`--no-first-run` 时 Edge 卡在首次运行提示,`execSync` 版 5 页全部 180 秒超时,改 `spawn` 后每页 20 秒出结果
(execSync 版超时的原因未查明)。

## 十一、范围与测不到(如实)

- 只测**默认状态**:没点开的菜单、对话框、展开面板不在取样里;参数调过之后的配色不测(色样类演示调深调浅都可能
  出现新对比度问题)。
- `color-contrast` 对背景是图片 / 渐变、或前景叠在半透明层上的元素给不出结论(axe 记为 incomplete),这部分只能
  人工看。
- 移动端默认只跑 10 个关键页;本波的全量移动端是研究性实跑,不是常驻范围。
- axe 是规则集不是读屏:信息顺序、播报是否啰嗦、焦点手感都不在覆盖内;forced-colors / 高对比模式由 V14 门禁另管。
- 豁免是按选择器绑死的:演示改了类名,豁免自动失效并重新判违规(这是有意的)。

## 十二、提交前的四路只读审查与返工(含重拍后的目检)

第 6 次全链跑绿之后、提交之前,四个只读审查 agent 分头通读:门禁脚本(`check-axe` / 日期垫片 / 参考图采集器 / recipe /
`verify-entries`)、站点代码改动(策展序 / overlay-entrance / Studio 占位 / 页面 chrome / Shiki 主题)、97 个演示修复文件的完整
diff、本档案与 README 草稿对证据。回报逐条读源码、算对比度核实(实测),确认为真的全部修掉。

**真问题(修)**

1. **批量修复脚本重跑时叠加出来的重复声明(6 个文件)**:`chart-accessibility` 同一个 `tabIndex={0}` 贴了 6 遍(JSX 重复属性),
   `color-functions` / `multi-theme-tokens` / `status-color-system` / `wcag-checklist` / `sheet` 的声明或注释贴了 5–6 遍。写了一个
   扫描(相邻整行重复 / 行内声明与注释重复 / 多行标签属性重复)把 138 个改动文件全量过一遍,其余命中都是合法的重复元素
   (骨架屏格子、装饰点)。去重后计算结果不变。
2. **`icon-color-states` 是本波引入的回归**:axe 报的是同一条 `currentColor` 链上 14px 标签**文字** 3.33:1 不达 4.5:1,当时把
   图标色一并加深成 `#0f62fe`——图例、读数面板、正文、schema 仍教 `#1192e8`,屏幕与读数对不上。修法:图标还原 Carbon Cyan 50
   (条目的立论:图标按 WCAG 1.4.11 只需 3:1,3.33:1 擦线通过),标签文字单独取深色(`#161616`,白底 18.1:1);正文(zh / en)的
   CSS 代码块、要点、锚点句与 schema 的 a11y 字段补上这一课——**宿主色过图标 3:1 不等于过文字 4.5:1**(大号文字 ≥ 24px 或
   ≥ 18.66px 粗体才降到 3:1)。
3. **不存在的 token `--text-1` 只修了 axe 报出来的几处**:另 6 个跟随主题的 AI 组件演示(ai-answer-states / ai-generative-ui /
   ai-streaming-response / ai-streaming-table / ai-suggestion-chips / ai-thinking-indicator)及其正文代码块里还有 53 处。`color`
   上的用法因「自定义属性失效 → 按继承处理」侥幸显示正常;**非继承属性**上的用法则整条失效——`ai-thinking-indicator` 的
   `.sti-shimmer` 是 `color: transparent` + `background-clip: text`,渐变里带 `var(--text-1)`,**那行「思考中」微光文字从来没有
   显示过**;`ai-streaming-table` / `ai-generative-ui` 的骨架屏微光、`ai-generative-ui` 规格代码块的底色、`ai-answer-states`
   拒答卡的左侧强调边框同理(都是本波之前就有的缺陷,参考图拍的也是坏的样子)。这六个场景都用 `var(--bg-elev)` /
   `var(--border)` / `var(--text-faint)` 跟随主题,`--text-1` 的本意就是主文本色 → 53 处映射到 `--text`(正文代码块同步,
   读者照抄的代码从此可用)。三个演示的减动效分支本来就按「效果可见」写的(骨架屏停帧、微光文字退成 `--text-dim`),修复后
   直接对上;受影响的参考图重拍。
4. **`overlay-entrance` 减动效下打开的面板停在入场起点**:减动效分支只换了动画(`ov-fade`),基础 `transform: translateY(8px)
   scale(0.95)` 还在——打开的面板永远下移 8px、缩到 0.95,与正文「取消位移 / 缩放」不符(本站自己就有 `reduced-motion-final-state`
   这一条)。补 `transform: none`。另:挂载时的 `useEffect` 会把焦点拉到触发钮上(`open` 初值为 false 也执行),补首帧不动焦点。
5. **门禁脚本四处**(`scripts/check-axe.mjs`):① 「等演示水合」的 20 秒超时(puppeteer 报 `Waiting failed: Nms exceeded`)不在
   瞬时性失败的正则里,负载重时会误杀整条链 → 归入重测(真水合不了的两次都超时,照样判测不成);② 站内补充检查只查 `aria-hidden`
   元素的**后代**,元素自身可聚焦(如 `<button aria-hidden="true">`)它和 axe 都不报 → 自身也算进来,并加变异
   `hidden-focusable-self`;③ `--only` 后面不带路径会静默变成全量 → exit 2;④ 汇总行「演示页」的不等式把没测成的行也算进去 →
   只比有 `demo` 标记的行。(变异自测实测,2026-12-23,返工后的产物上,首页 + `components/picture-in-picture` × 3 个条件 = 6 次:`hidden-focusable-self` 6 / 6 逮住,且只由站内补充检查报——axe 自己的 `aria-hidden-focus` 一次都没报;`hidden-focusable` 6 / 6 同样只由补充检查报;`img-alt` / `contrast` / `landmark` / `heading` / `button-name` 各 6 / 6;对照 `none` 6 / 6 不报。)
6. **overlay-entrance 的演示 recipe**(`scripts/lib/demo-recipes.mjs`):等待条件是空的——关闭态的 `ov-out` 带 fill 保留,
   `getAnimations()` 在打开之前就不为空;`tS` 在 Node 侧取时钟(其余 recipe 都在页面内取)。改为等「入场动画已经换上」
   (`animationName === "ov-in"`),点击与时钟都走 `page.evaluate`(与同文件其它 recipe 同写法)。
7. **小处**:`watermark` 的可滚动卡片补 `role="group"` 与名称(本波为可滚动区域补的 `tabIndex={0}` 让它成了无名 Tab 停靠点);
   PiP 播放钮的可访问名去掉冗余尾巴(可见文案本身就是名字);`astro.config.mjs` 里一句不成立的注释(「有一条只写 scope 的规则」)
   改为实测原因(tsc TS2322:`ThemeRegistrationRaw` 要求 `settings`),另一句「只把注释色换」补上同改的主题名;`paletteData`
   循环里的 `listEntries()` 提到循环外;Studio `.wb-node-id` 浅色主题的写死色换成 token `--accent-strong`;`verify-entries` 的
   ok 行改为无问题时才打印;axe 汇总行的豁免分项改为上控制台(见 §八 第 7 次)。

**重拍之后又让一个只读审查 agent 逐张比对修前 / 修后的参考图,找出两类 axe 报不出来的缺陷**(记在 V25 的是下面两处;
由此铺开的系统性普查与修复另立 V26):

8. **`icon-color-states` 的三个图标从来没显示过**:schema 把 `--cs-opacity` 注入成带单位的 `100%`,演示写的是
   `opacity: calc(var(--cs-opacity, 100) / 100)`,等于 `1%`——探针实测计算值 `opacity: 0.01`,透明度滑杆也从来没起过作用。
   改为除数带单位(`calc(var(--cs-opacity, 100%) / 100%)`)。当时的静态普查(272 条里 unit 为 `%` 的 cssVar 参数)写的是
   「只此一处是真问题」——**这句不成立**:V26 开工后按同一写法 `calc(var(--x) / 100)` 复查,另有 4 条条目 6 处同病
   (`aurora-gradient` 的 `saturate()`、`iridescent-glass` 的辉光 alpha、`paper-texture` 的网格 alpha、`smoked-glass` 的顶缘亮线 alpha ×2;
   入库参考图里极光一直是灰的就是它)。修复与对应的静态门禁见 V26 档案。
9. **文字直接落在舞台底上、却写死了深色**:同一条目的图例与说明(`rgba(0,0,0,0.6)` / `0.45`)、`icon-button` 的说明与尺寸标尺
   读数,在默认的深色主题下是「幽灵字」(探针实测对比度 1.0–1.1:1;浅色主题 3.8:1 也不达 AA)。舞台底是网格渐变,axe 的
   `color-contrast` 对它一律记 incomplete——§十「十万量级算不出」里真实存在的一小块。这两条目的相关文字改用站点 token
   (`--text-dim` / `--accent` / `--text-faint`);`icon-button` 的两把同心标尺读数原来都垂直居中、叠在同一位置(「24」一直被
   「48」盖住),改为 24 贴顶、48 贴底。同类问题在全站有多少、怎么修、怎么门禁化:272 张参考图的四批目检与运行时普查
   (两个主题逐条量「文字的实际底色来自舞台」的对比度)见 V26 档案。

**核实后不改的**

- 配方页的「等演示水合」只要求岛屿水合、不要求 `.demo-stage`:读码确认配方演示组件不用 `DemoStage`,且都是静态 import,
  没有晚挂载的内部演示。
- 日期垫片的身份边界(`new Date().constructor !== window.Date`、`class X extends Date` 会坏):演示里没有这类写法。
- 读数条面板 `role="group"` 有的带 `tabIndex` 有的不带:axe 门禁在取样状态下 0 违规,说明这些面板在 1440 / 360 档都不溢出;
  溢出时 `scrollable-region-focusable` 会报。
- `icon-button` 尺寸标尺以外的低对比读数、`.gui-wx` 天气卡没有底色等:不是本波引入,也没有规则报,记一笔不展开。

**档案自身对不上证据的(改档案)**

- 修前普查「约 1.13 万节点」与逐规则表合计 9,056 对不上,页数 610 与其余处的 611 不一致,且普查证据文件已被后续实跑覆盖
  → 在提交 620c7c13(V24 收口 = 修前)的临时 worktree 里按现行配方重测全量(含移动端),证据这次留档:
  `out/design-study/v25/census-before-fix.json`。重测结果:611 页 / 1833 次,16 条规则、9,100 个违规节点、涉及 565 页(§三已按它重写)。首版表里的 15 条、逐行合计 9,056 与之相差不大——多出的一条是后来才加进门禁的站内补充检查(6 个节点),其余几十个节点的差来自补齐的移动端条件与「等演示水合」;「约 1.13 万」不成立,已删。
- 第 3 次实跑「豁免命中多 2 来自英文首页移动端」是当时的错误归因(第 4 次同样补跑了却是 374)→ 改写;链外残余「7 处」实为
  8 处;第 4 次墙钟按日志实测 68 分钟(原写 72);§九、§十各一句乱码;README 英文行里残留的中文。

## 十三、遗留

- 页面 chrome 落在渐变 / 叠层底上的文字对比度没有机检(axe 记 incomplete;修前全量普查里 `color-contrast` 记 incomplete 102,364 个节点,见 §十)——
  `check:contrast` 只锁纯色 token 配对,渐变端点要么人工核对,要么另写按色值计算的断言。
- Studio 的 `target-size`(WCAG 2.5.8)未修、未门禁化:白板标本是等比缩放的交互演示,默认视图下有小于 24px 的目标(见 §十);
  Lighthouse 本身没有做成门禁(只记数)。CLS 0.207 已修(桌面档 0.010);单栏档(窄屏)高度随内容、不占位,那一档的页脚位移没有测。
- 四处「有可见文本的 `div + aria-label`」只报 incomplete:`components/picture-in-picture` 的 `.pp-mini-head`、
  `dataviz/stat` 的 `.st-number`、`components/context-menu` 的 `.cm-vs`、`components/notification` 的 `.ntf-stack`。
- 豁免的 HCT tone 50 是任何墨色都到不了 4.5 的亮度区间;同类色阶若出现在别的条目,要么同样登记,要么把标签
  挪出色样。
- 本机虚拟内存紧张时(其他应用占用 3 GB+),多实例浏览器门禁都有被系统杀掉的风险;本轮只在 axe 门禁上把默认
  实例数降到 4,参考图 / 减动效等门禁仍是 4–5 实例。
- 打开态没有机检:门禁只测默认状态。同类的两处写法读源码核实过——`components/interstitial` 打开时宿主页 `aria-hidden`,但重开钮
  在打开态不渲染;`components/lightbox` 打开时缩略图墙 `aria-hidden`,缩略图钮同时 `disabled`——都没有 Tab 泄漏;其余条目的打开态
  (焦点圈、Esc、焦点归还)仍只有 V14 门禁的 91 项在管。
- axe 的 `aria-hidden-focus` 在 `isModalOpen()` 为真时直接放行(文档里有可见的 `dialog` / `[role=dialog]` 即算):已由门禁的站内
  补充检查 `aria-hidden-focusable` 兜底(全站 1232 次命中 0);axe 里其余「被别的元素遮住就放行」的条件(如 `color-contrast` 的
  incomplete)没有逐条排查。
- 演示舞台内的文字可读性与版面 → 已在 V26 处理:`out/design-study/v26/舞台可读性与版面-普查修复与门禁.md`。axe 的 `color-contrast` 对底色牵涉舞台的文字记
  incomplete(上面第一条的一部分),V26 用站内补充检查 `stage-text-contrast` / `stage-layout` 补上——只管舞台内、底色来自舞台的
  文字,与默认态下的盒子位置(压铭牌 / 伸出舞台),祖先链看不见的兄弟层与遮罩仍不在范围内。页面 chrome 落在渐变 / 叠层底上的
  那一部分仍未覆盖。
- axe 的底色链也有反方向的盲区(V26 目检发现):`components/table` 的表题(`caption-side: top`)画在表格白底的外面,axe 认为
  它在白底上——§六 按这个读数把它从 0.45 加深到 0.66,深色主题下照样看不见。V26 给表题自己的白底。「axe 通过」不等于
  「看得见」,演示的目检不可省。
