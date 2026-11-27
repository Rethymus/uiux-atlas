# 19 · 文档知识图谱与下一步推荐 —— 设计研究专项

> 调研日期:2026-11-26 · 服务对象:214 条目的站内关系网络(/graph/ 页 + 条目页推荐面板)
> 方法:只引官方文档与权威来源,逐条附 URL 与核验方式;查不到的子项如实标注「未证实」。
> 核验方式说明:【live】= 抓取现行线上页面;【raw】= 抓取源仓库原始文件;【API】= 调用公开接口;【wayback】= 互联网档案馆快照;【JSON】= 抓取站点数据接口。

---

## 0. 结论速览

1. 权威站点的关系表达普遍是「**命名区块 + 简短理由**」而非裸链接:MDN 用 `Related concepts` / `See also`,Stripe 用 `另请参阅(See also)` 与正文内 `Before you begin, see …`(先修关系),Rust 用散文式配对(Arc + Mutex),AntD 用 `设计指引` 链接与 `相关推荐` 节,Apple HIG 用正文内交叉引用与平台级 `topicSections`。
2. 「下一步推荐」的排序依据没有统一的业界标准公式;可核验的依据是:**先修关系显式声明**(Stripe/MDN Curriculum)、**四类文档的转向关系**(Diátaxis 罗盘)、**渐进披露的数量上限**(NN/g)。
3. 图谱可视化:214 节点静态站应选**构建期确定性布局**(两层圆 packing + 簇内环/网格),d3-force 官方文档本身支持「static force layout」(手动 tick 到收敛)并默认用 phyllotaxis 保证确定性初始分布——力导向适合探索交互,不适合每次构建都要求"同图"的静态站。
4. 对本站建议:关系枚举收敛到 **4 种**(requires / extends / pairs-with / contrasts),推荐区 **≤3 条、第一条永远是先修项**,每条文案 = 关系词 + 目标条目 + 一句理由。

---

## 1. 权威站点的「关系先例」与关系类型学

### 1.1 MDN Web Docs —— `Related concepts` + `See also` 双区制

- **核验**:【live】https://developer.mozilla.org/en-US/docs/MDN/Writing_guidelines/Page_structures/Page_types(2026-11-26 抓取全文)
- 官方把页面分为三类:**Reference(按被描述对象的结构组织)/ Guide(按读者目标组织)/ Navigation(主要为链接其他页面而存在)**。导航页被承认为一等页面类型——本站 /graph/ 即属此类。
- CSS 模块页模板明确设有 **`Related concepts` 区**:「某些属于其他模块但与本模块功能紧密相关的属性与特性,应在本模块页的 Related concepts 区高亮」(Page types 原文)。
- **核验**:【live】https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_animations(CSS animations 模块页实例)
- 实际区块顺序:`Animations in action → Reference → Guides → Related concepts → Specifications → See also`。
- **`See also` 的实际内容**(6 条,均为相邻主题,逐条可查):CSS scroll-driven animations module、CSS animation triggers module、CSS transitions module、interpolate-size 属性、\<canvas\> 元素、SVGAnimationElement 接口——呈现为**纯列表,多数裸链、个别附一句说明**。
- **核验**:【live】https://developer.mozilla.org/en-US/docs/MDN/Writing_guidelines/Writing_style_guide
- 风格指南自身目录即以 `See also` 与 `Further reading` 两个标准收尾区结束——证明这两个区块名是 MDN 的规范化关系命名。
- **类型学映射**:`Related concepts` ≈ contrasts/pairs-with(相邻、易混、互补概念);`See also` ≈ extends(读完后值得继续);`Reference/Guide` 的页面类型区分即 Diátaxis 式的「关系先于链接」。

### 1.2 Stripe Docs —— NextSteps 组件 + 「另请参阅」+ 散文先修句

- **核验**:【live】https://docs.stripe.com/payments/accept-a-payment(2026-11-26,简中版)
- 页尾固定 **「另请参阅」** 区,5 条相关链接:添加折扣 / 收税 / 收集税号 / 添加收货地址 / 自定义品牌——全部是"完成本页之后自然要做的下一件事"(典型的 next-step 语义)。
- **核验**:【live】https://docs.stripe.com/billing/subscriptions/build-subscriptions
- 正文开头:**"Before you begin, see Design a subscriptions integration to understand the key decisions and required resources."** —— **requires(先修)关系以显式句式写在正文最前**,是"先修优先"排序的直接官方先例。
- 同页 "choose how you want to collect payments: Checkout / Elements / Mobile … To compare and learn more, see …" —— **contrasts(并列对比)关系的官方句式**。
- **核验**:【wayback】http://web.archive.org/web/20220529215448/https://stripe.com/docs/payments/accept-a-payment(2022-05-29 快照,curl 全文检索)
- 快照 HTML 含 **`<div class="NextSteps Box-root">`** 组件,其内标题为 **「Lihat juga」**(印尼语 = See also);页面内容 JSON 含 Markdoc 自定义标签 **`{"$$mdtype":"Tag","name":"NextSteps",…}`**。即:2022 年版 Stripe 文档把「下一步」做成一等内容组件 **NextSteps**,与 See also 并存。
- 旧文档重设计博客 https://stripe.com/blog/docs-redesign 现已 404(实测),**不可引用**。
- **类型学映射**:`Before you begin` = requires;`NextSteps/另请参阅` = extends(next-step);`compare options` = contrasts。

### 1.3 Rust 标准库文档 —— 模块树 + 散文配对(pairing)

- **核验**:【live】https://doc.rust-lang.org/std/(std 1.100.0,2026-11-26)
- 关系组织三件套:
  1. **扁平模块清单**(Modules 节,每模块一行式一句话简介)——关系主干是模块树;
  2. **「A Tour of The Rust Standard Library」散文导览**,显式建立**配对与分工**:`"Data may be shared by placing it in a reference-counted box or the Rc type, and if further contained in a Cell or RefCell, may be mutated as well as shared. Likewise, in a concurrent setting it is common to pair an atomically-reference-counted box, Arc, with a Mutex"`(Rc→Cell/RefCell、Arc→Mutex 两组 pairs-with);`"Use the owned String for building and mutating strings"`(str vs String 的 contrasts);
  3. **浏览哲学**:"Clicking on interesting things should generally lead you to interesting places" —— 官方把「顺藤摸瓜」当作文档阅读的默认模式,即每页都应为读者备好下一跳。
- **类型学映射**:Rust 不用命名区块,而用**正文内散文关系句**(pairs-with / contrasts 为主),配合左栏模块树(层级 belongs-to)。

### 1.4 Ant Design —— 组件页 `设计指引` 链接 + md 内 `相关推荐` 节

- **核验**:【live】https://ant.design/components/button-cn(6.7.2,2026-11-26)页面含「设计指引」入口、元信息条(编辑此页 / 设计指南 / 更新日志),页尾出现相邻组件链接 **「FloatButton 悬浮按钮」** 与生态「相关资源」带。
- **核验**:【raw】https://raw.githubusercontent.com/ant-design/ant-design/master/components/button/index.zh-CN.md(master 分支)
  - frontmatter 含 **`designUrl: /docs/spec/buttons-cn`** —— 组件页 → 设计规范页的**官方互链字段**;`group: 通用`(分组关系);
  - 该文件本身**没有**相关组件字段。
- **核验**:【raw】https://raw.githubusercontent.com/ant-design/ant-design/master/components/table/index.zh-CN.md
  - Table 文档含 **`## 相关推荐`** 节,3 条:Kitchen Sketch 插件、ProTable 高级表格("在 antd Table 之上扩展…")、S2 多维交叉分析表格(附「两者有何区别」对比文)——**生态/上位组件的推荐区块官方命名即「相关推荐」**,且 ProTable 条目本身就是 extends 关系(S2 条目是 contrasts 关系)。
- **未证实**:Button 页面页尾「FloatButton 悬浮按钮」相邻组件位的**生成机制与数据源**(站点模板字段未定位);AntD 各组件页是否存在统一的「相关组件」底部区块,未能核验——不在此编造其命名。

### 1.5 Apple HIG —— 正文内交叉引用 + 平台 `topicSections` 机制

- **核验**:【JSON】https://developer.apple.com/tutorials/data/design/human-interface-guidelines/buttons.json(2026-11-26 抓取解析)
  - 正文内显式交叉引用(button-like components):**toggles / pop-up buttons / segmented controls**;以及 sheets、alerts、offering-help、sf-symbols、icons#Standard-icons、color#Liquid-Glass-color——HIG 把"关系"织进正文引用,不设独立大区。
  - 数据 schema 含 **`topicSectionsStyle: "compactGrid"`** 字段——HIG 平台存在专题卡网格(Related 卡片区)的渲染样式约定。
- **部分未证实**:buttons.json 与 alerts.json 中均**未出现** `topicSections` 具体清单(字段存在样式约定、无 curated 列表),因此「页面底部 Related 区的命名与条目」未能在数据源中直接证实;可证实的只有正文内交叉引用。

### 1.6 TDesign —— API 表内跨链(相关组件区未证实)

- **核验**:【live】https://tdesign.tencent.com/components/button —— 纯前端 SPA,抓取仅返回站点壳(title + 一句 slogan),页面区块无法核验。
- **核验**:【raw】https://raw.githubusercontent.com/Tencent/tdesign-vue-next/develop/packages/components/button/button.md(develop 分支)
  - 组件 md 仅含 **`:: BASE_DOC ::`** 占位符 + Props/Events 表,**无任何关系数据字段**;
  - 但 Props 表内有**跨组件文档链接**:`loadingProps → "[Loading API Documents](./loading?tab=api)"` —— 组件间依赖(button 依赖 loading)以 API 表内链接表达,是 TDesign 唯一可核验的关系表达。
- **未证实**:「TDesign 组件页底部相关组件区」——官网 SPA 抓不到、源仓库无数据源,如实标注为未证实。

### 1.7 类型学小结(各家关系命名对照表)

| 关系语义 | MDN | Stripe | Rust std | AntD | Apple HIG | 建议命名 |
|---|---|---|---|---|---|---|
| 先修/依赖 | —(页面类型区分) | `Before you begin, see…` | — | — | — | **requires** |
| 延伸/下一步 | `See also` | `NextSteps` 组件 / `另请参阅` | 导览散文续读 | `相关推荐`(ProTable) | topicSections 卡片 | **extends** |
| 搭配/组合使用 | — | — | `pair an Arc with a Mutex` | API 表跨链 | 正文并列引用(button-like) | **pairs-with** |
| 对比/易混 | `Related concepts` | `compare options` | `String vs &str` | `相关推荐`(S2 区别文) | — | **contrasts** |

> 观察:没有任何一家同时用了四种以上关系;MDN 与 Stripe 各自只用了 2–3 种命名区块。这支持「本站关系枚举 ≤4 种」的收敛策略。

---

## 2. Next-step 推荐排序:可核验的方法来源

### 2.1 Diátaxis 罗盘 —— 四类文档的转向关系(排序的"语义层")

- **核验**:【live】https://diataxis.fr/compass/(全文抓取)与 https://diataxis.fr/
- 罗盘真值表(原文):

| If the content… | and serves the user's… | then it must belong to… |
|---|---|---|
| informs action | acquisition of skill | a tutorial |
| informs action | application of skill | a how-to guide |
| informs cognition | application of skill | reference |
| informs cognition | acquisition of skill | explanation |

- 用法:对当前条目问两个问题(**action or cognition? acquisition or application?**)即可判定它该转向哪一类文档——这是"推荐理由文案"最权威的语义模板。
- **注意**:Diátaxis 官方**没有**给出量化排序权重公式;任何具体权重数字都属于本站设计提案,不是官方结论。

### 2.2 MDN Curriculum —— 编号即先修序列(排序的"先修层")

- **核验**:【live】https://developer.mozilla.org/en-US/curriculum/
- Core 模块显式编号 1–9:Web standards → Semantic HTML → CSS fundamentals → CSS text styling → CSS layout → JavaScript fundamentals → Accessibility → Design for developers → Version control;Extensions 再编 1–9 进阶序列。
- 官方先例结论:**先修链用连续编号表达,主序列(Core)永远排在扩展序列(Extensions)之前**——支持"requires 优先、同层优先、跨层靠后"的三段式排序。

### 2.3 NN/g 渐进披露 —— 数量上限与理由文案(排序的"数量层")

- **核验**:【live】https://www.nngroup.com/articles/progressive-disclosure/(Jakob Nielsen,2006-12-03,全文抓取)
- 可引用的三条设计定律:
  1. "Initially, show users only a few of the most important options."——推荐区条数必须少而准;
  2. "label the button or link in a way that sets clear expectations… strong information scent"——每条推荐的**文案必须承诺目标页内容**,这就是理由句存在的依据;
  3. 超过 2 层披露层级"typically have low usability"——推荐区只允许一层折叠(「更多」),不得再嵌套。
- 初层内容的选择依据(NN/g 原文):任务分析与使用频率统计;对本站即:**关系边的权重(先修>延伸>搭配)与条目热度可作初层排序特征**。

### 2.4 综合排序启发式(设计提案,基于以上可核验来源)

```
score(item) = w1 × is_requires prerequisite(未读先修)
            + w2 × same_layer(同分类簇/同 Diátaxis 象限)
            + w3 × extends_in_path(位于当前路径归属)
            + w4 × edge_weight(requires 3 > extends 2 > pairs-with 1 ≈ contrasts 1)
```
- 先修优先(Stripe `Before you begin` 句式 + MDN Curriculum 编号)→ **w1 最大**;
- 同层优先(同簇/同象限内继续)→ w2;
- 路径归属优先(当前阅读路径/路线内)→ w3;
- 展示层截断:取前 **3 条**(NN/g),第一条永远给 requires。

---

## 3. 图谱可视化:静态 SVG 分簇布局的数学 vs d3-force 原理

### 3.1 d3-force 力导向原理(对照基准)

- **核验**:【live】https://d3js.org/d3-force 与 https://d3js.org/d3-force/simulation(2026-11-26)
- 官方原理表述:
  - "This module implements a **velocity Verlet numerical integrator** for simulating physical forces on particles";恒定 Δt=1、恒定单位质量 m=1;
  - 每个 tick 的顺序:alpha 按 `(alphaTarget - alpha) × alphaDecay` 衰减 → 施加各 force → 速度乘 `(1 - velocityDecay)`(默认 0.4)→ 位置累加速度;
  - **alpha ≈ 模拟退火温度**,默认从 1 冷却到 alphaMin=0.001,alphaDecay=0.0228 → **默认恰好 300 次 tick 后停止**;
  - 位置为 NaN 的节点被初始化为 **phyllotaxis(黄金角螺线)排列,"so chosen to ensure a deterministic, uniform distribution"**;
  - 随机源默认是 **fixed-seed 线性同余发生器**(`simulation.randomSource`);
  - 官方明确支持静态化:"This method can be used in conjunction with simulation.stop to compute a **static force layout**. For large graphs, static layouts should be computed in a **web worker**."
- **核验**:【live】https://d3js.org/d3-force/link
  - link force 是**弹簧模型**(力正比于当前距离与目标距离之差);默认 distance=30;**strength 默认 `1/min(count(source), count(target))`——官方注明这是为了让高度数节点的边自动减力、提升稳定性**;`iterations` 越大约束越刚性(适合 lattice 类结构)。
- **核验**:【live】https://d3js.org/d3-force(模块首页)
  - collide force 的用途之一被官方描述为 "resolve collisions as in bubble charts"(气泡图防重叠)。
- **推论引用边界**:以上全部为官方原文;「力导向每次运行结果可能漂移、构建产物不稳定」属于从"迭代+随机源+退火"机制得出的**推论**(机制本身是官方文本),报告中作为推论标注。

### 3.2 圆 packing(circle packing)数学(D3 官方)

- **核验**:【live】https://d3js.org/d3-hierarchy/pack
- 官方要点:
  - Enclosure diagram 用**嵌套包含**表达层级;"Although circle packing does not use space as efficiently as a treemap, the '**wasted**' space **more prominently reveals the hierarchical structure**"——留白不是浪费,是层级的显影剂(直接支持本站"分类簇"布局);
  - `packSiblings` 使用 **front-chain packing algorithm by Wang et al.**(D3 官方如此署名);
  - `packEnclose` 求最小包围圆用 **Matoušek–Sharir–Welzl 算法**(官方注明,另参见 Apollonius' Problem);
  - `pack.padding` 是**两遍算法**:先无 padding pack → 计算缩放系数 → 以 padding 重新 pack(故 padding 是近似值);
  - 叶圆半径默认由 `node.value` 按比例缩放到布局尺寸;需先 `root.sum`、建议 `root.sort` 后再布局。
- **未核实**:Wang et al. 论文的完整书目(标题/DOI)。本环境查询 Crossref、Semantic Scholar 均返回 HTTP 429,DBLP 被反爬拦截——只保留 D3 官方文档的署名表述,不臆造文献条目。

### 3.3 214 节点静态布局公式(设计提案)

设分类簇数 C、簇 c 含 n_c 个条目、叶节点半径 r(按条目重要度可调):

1. **簇半径**(第一层):`R_c ≈ r × (1 + √n_c)`(圆盘面积近似),或直接对簇内节点跑一次 d3 `pack()` 后取其包围圆(`packEnclose`,MSW 算法)——两层 pack 就是 d3 pack 的原生递归结构。
2. **簇内排布**:
   - `n_c ≤ 8`:**单环**,环半径 `R_in = r / sin(π / n_c)`(保证相邻圆相切不重叠的下界),角向 `θ_k = 2πk / n_c` 起始 -90°(12 点钟方向,读序)。
   - `8 < n_c ≤ 15`:**双环**(内环 ⌈n_c/3⌉ 个,其余外环),或 phyllotaxis:`r_k = c√k, θ_k = k × 137.5°`——phyllotaxis 的确定性与均匀性由 d3-force 官方背书(见 3.1)。
   - `n_c > 15`:**网格**(列数 = ⌈√(n_c × 16/9)⌉,16:9 版心)——密集分类(如 214 条中的大类)网格比环更省眼程。
3. **簇心布局**(第零层):对 C 个簇半径 {R_c} 再跑一次 `pack()`/front-chain,或贪心方形排布;簇间最小间距固定 = padding。
4. **连线避障的简化策略**(设计提案):
   - 同簇边:直线,**画在节点层之下**(SVG 文档序 = 绘制顺序),透明度 ≤0.25;
   - 跨簇边:默认只画 **簇心→簇心主干束**(按边聚合,粗细=边数),节点级跨簇细边**只在 hover/focus 节点时展开 1 度邻域**——渐进披露(NN/g);
   - 4 种关系用 4 种线型编码:requires=实线、extends=短划线、pairs-with=点线、contrasts=点划线(色盲安全:线型不依赖颜色);箭头只用于 requires(唯一强方向关系)。
5. **确定性产线**:布局在**构建期**一次算定(d3 官方 static layout 做法:stop + 手动 tick 300 次或直接用 pack 公式),写入静态 SVG。同一 relationships.json → 同一 SVG:构建可重现、无布局抖动、运行时 0 JS 计算、SVG 内 `<a>` 原生可点可 Tab(无障碍默认达标)。

### 3.4 为何静态站选确定性布局(对照结论)

| 维度 | d3-force(运行时力导向) | 构建期确定性布局(建议) |
|---|---|---|
| 可复现 | 每次运行需固定随机源+固定 tick 才可复现 | 天然可复现(纯函数) |
| 运行成本 | 每次访问跑 300 tick | 0(预计算) |
| 可交互 | 拖拽/加热(reheat)强 | hover 展开即可满足文档站 |
| 语义 | 聚类是"涌现"的,簇边界不稳定 | 簇=信息架构分类,边界即目录 |
| 渲染载体 | 每帧重绘(canvas/SVG) | 一次成图,SEO/无障碍/打印友好 |
| 适用场景 | 探索式网络分析工具 | 214 节点以内的文档关系图 |

依据链:力导向的迭代退火机制(d3 官方)→ 静态站的"同图"诉求 → d3 官方自己给出 static layout 逃生口 → 214 节点规模下 front-chain pack 的数学完全够用。**力导向不是错,只是为交互探索而生;文档站的图谱本质是导航页(MDN Page types 的 Navigation page 分类)。**

---

## 4. 对本站的具体建议

### 4.1 关系类型枚举(收敛为 4 种,附判定句式)

| 枚举 | 判定句式(写入条目元数据) | 官方先例锚点 |
|---|---|---|
| `requires` | "读 A 之前必须理解 B" | Stripe "Before you begin, see…";MDN Curriculum 编号 |
| `extends` | "A 读完后,B 是自然的下一步" | MDN `See also`;Stripe `NextSteps`/另请参阅 |
| `pairs-with` | "A 与 B 常一起用,单独用 A 会缺半边" | Rust "pair an Arc with a Mutex";AntD API 跨链 |
| `contrasts` | "A 与 B 易混/二选一,需要一张对比表" | MDN `Related concepts`;Rust String vs &str;Stripe "compare" |

- 数据形态:`relationships.json = [{from, to, type, reason?}]`,边仅存单向、渲染时 pairs-with/contrasts 自动镜像成对;`reason` 字段可选,缺省时由模板按 type 生成默认理由。
- **数量纪律**:每个条目 requires ≤2、其余合计 ≤5(展示时再截 3,见 4.2)。

### 4.2 推荐面板每条目的理由文案结构

```
[关系词]  目标条目名
  一句理由:它解决你现在的什么问题 / 为什么是现在读
  (可选)阅读成本徽章:3 min | 示例 1 个
```

- 规则 1:第一条**永远是 requires**(先修),未读的先修条目高亮;若先修已读,首位让给 extends。
- 规则 2:理由句用 Diátaxis 罗盘句式生成——对目标条目判定象限后套模板:
  - tutorial → "从零跑通一次:X 的上手路径";
  - how-to → "解决'我现在要做 X'的任务";
  - reference → "查参数与取值,不必通读";
  - explanation → "理解为什么这样设计"。
- 规则 3:理由承诺 = 信息 scent(NN/g):文案必须准确描述目标页,禁止"更多/相关/推荐"这类空词单独成理由。
- 规则 4:条数 ≤3,其余收进一层「更多 →」(NN/g:层级 >2 可用性显著下降)。

### 4.3 /graph/ 页的信息层级

```
L1 页题 + 一句话说明(214 条目 · 4 种关系 · 数据快照日期)
L2 图例条(固定):requires ─ | extends ┄ | pairs-with ⋯ | contrasts ─ · ─ + 箭头说明
L3 主图(静态 SVG,两层圆 packing):
   簇=分类(径∝条目数) → 簇内环/网格 → 跨簇主干束
L4 交互态:hover/点击节点 → 右侧滑出详情卡(条目名 + 4 类关系分组计数 + Top3 推荐,复用 4.2 文案)
L5 筛选行:按簇 / 按关系类型开关(关闭某关系 → 对应线型全部隐藏,重新无重排)
L6 脚注:relationships.json 下载 + 布局算法说明(构建期预计算,链接本报告)
```

- 可达性:SVG 节点用 `<a href>` 包裹(键盘可达);每个节点带 `<title>` 原生 tooltip;整图提供"文本版邻接表"折叠区(无 JS 也能用)。
- 性能:214 节点 × 边束 → 单文件 SVG 预计 <300KB,首屏零阻塞。

---

## 5. 十个签名巧思(crafts)

1. **先修置顶**:推荐区第一条永远给 requires,且未读先修条目带未完成圆点——把 Stripe "Before you begin" 句式变成位置语言。
2. **理由前置**:每条推荐先写一句动词短语理由再写条目名("查参数与取值:Tokens 表"),理由即信息 scent(NN/g)。
3. **四色线语**:全站关系只用 4 种线型(实/短划/点/点划),/graph/ 图例与条目页侧栏共用同一编码,学一次全站通用。
4. **簇即目录**:/graph/ 的簇=站内分类,簇径∝条目数;"留白显影层级"(D3 pack 官方论断)让信息架构一眼可见。
5. **环满转网格**:簇内 ≤8 单环、≤15 双环、>15 网格,公式全确定性——同一份数据永远长同一张图。
6. **束线分层**:跨簇边默认只画簇心主干束,hover 才展开节点级邻边——214 条边不过载(NN/g 渐进披露)。
7. **图即链接**:每个节点是原生 SVG `<a>`,可点、可 Tab、可被搜索引擎索引——关系网络不需要 JS 就能走通。
8. **构建期成图**:布局在 build 时算定(d3 官方 static layout + 300 tick 收敛机制),运行时 0 计算、构建可重现。
9. **对比成对**:contrasts 边强制双向渲染、成对出现在两侧条目页,易混条目永远互相"点名"(MDN Related concepts 式)。
10. **三则推荐**:任何页面推荐区硬上限 3 条+一层「更多」,多一条都是对注意力的增税(NN/g 层级纪律)。

---

## 6. 来源与核验清单

| # | 来源 | URL | 核验方式 | 状态 |
|---|---|---|---|---|
| 1 | MDN Page types(Related concepts、Navigation page) | https://developer.mozilla.org/en-US/docs/MDN/Writing_guidelines/Page_structures/Page_types | 【live】2026-11-26 全文 | ✅ |
| 2 | MDN CSS animations 模块页(See also 6 条实例) | https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_animations | 【live】2026-11-26 全文 | ✅ |
| 3 | MDN Writing style guide(See also/Further reading 收尾区) | https://developer.mozilla.org/en-US/docs/MDN/Writing_guidelines/Writing_style_guide | 【live】2026-11-26 | ✅ |
| 4 | Stripe accept-a-payment(页尾「另请参阅」) | https://docs.stripe.com/payments/accept-a-payment | 【live】2026-11-26 | ✅ |
| 5 | Stripe build-subscriptions(Before you begin 先修句) | https://docs.stripe.com/billing/subscriptions/build-subscriptions | 【live】2026-11-26 | ✅ |
| 6 | Stripe 2022 快照(NextSteps 组件 + See also 标题) | http://web.archive.org/web/20220529215448/https://stripe.com/docs/payments/accept-a-payment | 【wayback】curl 全文检索命中 `class="NextSteps Box-root"` 与 Markdoc Tag `NextSteps` | ✅ |
| 7 | Stripe docs-redesign 博客 | https://stripe.com/blog/docs-redesign | 【live】404 | ❌ 已失效,不可引 |
| 8 | Rust std 首页(模块树 + 配对散文) | https://doc.rust-lang.org/std/ | 【live】2026-11-26(std 1.100.0) | ✅ |
| 9 | AntD Button 页 + md frontmatter(designUrl) | https://ant.design/components/button-cn ; https://raw.githubusercontent.com/ant-design/ant-design/master/components/button/index.zh-CN.md | 【live】+【raw】 | ✅(FloatButton 互链机制未证实) |
| 10 | AntD Table md(「相关推荐」节) | https://raw.githubusercontent.com/ant-design/ant-design/master/components/table/index.zh-CN.md | 【raw】 | ✅ |
| 11 | Apple HIG Buttons 数据源(正文交叉引用、topicSectionsStyle=compactGrid) | https://developer.apple.com/tutorials/data/design/human-interface-guidelines/buttons.json ; …/alerts.json | 【JSON】curl+解析 | ✅(topicSections curated 列表未在数据源中,部分未证实) |
| 12 | TDesign Button md(BASE_DOC 占位 + loading 跨链) | https://raw.githubusercontent.com/Tencent/tdesign-vue-next/develop/packages/components/button/button.md | 【raw】 | ✅(官网 SPA;「相关组件」区未证实) |
| 13 | Diátaxis 罗盘真值表 | https://diataxis.fr/compass/ ; https://diataxis.fr/ | 【live】2026-11-26 | ✅ |
| 14 | MDN Curriculum(编号先修序列) | https://developer.mozilla.org/en-US/curriculum/ | 【live】2026-11-26 | ✅ |
| 15 | NN/g Progressive Disclosure(Nielsen 2006) | https://www.nngroup.com/articles/progressive-disclosure/ | 【live】2026-11-26 | ✅ |
| 16 | d3-force 模块页 + simulation(link 弹簧/alpha/phyllotaxis/static layout) | https://d3js.org/d3-force ; https://d3js.org/d3-force/simulation ; https://d3js.org/d3-force/link | 【live】2026-11-26 | ✅ |
| 17 | d3-hierarchy pack(front-chain Wang et al.、MSW、padding 两遍法) | https://d3js.org/d3-hierarchy/pack | 【live】2026-11-26 | ✅ |
| 18 | Wang et al. 论文完整书目(DOI) | — | Crossref/Semantic Scholar HTTP 429,DBLP 反爬拦截 | ⚠️ 未核实,仅保留 D3 官方署名表述 |
| 19 | TDesign 官网组件页渲染内容 | https://tdesign.tencent.com/components/button | 【live】SPA 仅返回站点壳 | ⚠️ 页面区块未证实 |

### 未证实项汇总(按规范明示)

1. AntD 组件页页尾相邻组件互链(如 Button→FloatButton)的生成机制与统一「相关组件」区块命名;
2. Apple HIG 页底「Related」区的 curated 列表(buttons/alerts 数据源中无 topicSections 清单,仅存在样式字段);
3. TDesign 组件页「相关组件」底部区(官网 SPA 无法抓取、源仓库无数据源);
4. Wang et al. 2006 圆填充论文的完整书目信息;
5. 「next-step 排序权重公式」不存在官方标准——第 2.4 节公式为基于已核验原理的本站设计提案,非业界结论。
