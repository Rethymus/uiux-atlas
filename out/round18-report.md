# Round 18 报告 — 知识图谱 `/graph/` 双语上线 + 关系数据层与「下一步学什么」推荐 + 两批精选关系 80 条

- 日期:2026-11-27
- 输入三路(本会话实读):`out/design-study/19-knowledge-graph.md`(全文 292 行,§0 结论速览逐条)、`src/data/relations.ts` 头注(L8–L27,两层结构/合并优先级/零依赖纪律)与逻辑段(L1748–L2323 逐行)、`git -C uiux-atlas diff --stat HEAD`(13 文件 +607/−70;`git status` 另有 12 项未跟踪新增)。
- 本会话实跑门禁:`verify-entries` 214/214 PASS、`verify-dist` `{"checked":488,"missing":0,"contentFails":0}` PASS、`check-layout` **51/51** PASS、`check-visual` **10/10 页全部 0 变化像素** PASS、`astro check` **305 files,0 errors / 0 warnings / 10 hints**(均为既有已知项)。

---

## 一、19 号研究结论(`out/design-study/19-knowledge-graph.md` §0,逐条实读)

1. **权威站点的关系表达是「命名区块 + 简短理由」而非裸链接**:MDN `Related concepts`/`See also`、Stripe `Before you begin, see…` 先修句与 `NextSteps`/「另请参阅」、Rust 散文配对(Arc+Mutex)、AntD `designUrl` 与「相关推荐」节、Apple HIG 正文交叉引用。
2. **「下一步推荐」排序无统一业界公式**;可核验依据 = 先修显式声明(Stripe/MDN Curriculum 编号)、Diátaxis 四类转向关系、NN/g 渐进披露数量上限(初层少而准、文案即信息 scent、披露 ≤2 层)。
3. **214 节点静态站应选构建期确定性布局**(两层圆 packing + 簇内环/网格);d3-force 官方支持 static layout(手动 tick 收敛)、phyllotaxis 确定性初始分布;力导向适合探索交互,不适合"同图"静态站。§2.4 排序权重公式为**设计提案**、非官方结论(调研自标)。
4. 对本站建议:关系枚举收敛 **4 种**(requires/extends/pairs-with/contrasts)、推荐区 **≤3 条且第一条永远先修**、每条文案 = 关系词 + 目标条目 + 一句理由。

## 二、关系数据层与推荐排序设计(`src/data/relations.ts`,2323 行,本会话全读)

- **两层结构**(头注 L12–L23):a. 自动推导层(构建期纯函数)——路径归属(PATHS steps→「属于路径 X 第 N 步」)、配方归属(RECIPES combines)、同分类相邻(±1 序位,同距离星级优先,扩池保证取满 3 条);b. 人工精选覆盖层 `curatedRelations`(四枚举判定句式,数量纪律 requires ≤2、其余 ≤5)。
- **合并优先级** = 人工精选 > 路径 > 配方 > 同分类相邻,按 `${type}:${targetId}` 去重后截 3 条(`getRecommendations` L1946–L1971)——19 号 §2.4 权重公式的落点是**层级优先序**而非数值打分(调研自标公式为提案,代码取其结构性结论)。
- **构建期守卫** `assertRelationsValid`(L1767–L1791):来源/目标 slug 必须真实存在、kind 落四枚举、禁自指、数量纪律全检;由 `/graph/` 页构建期调用(graph.astro L28),失效即构建失败。
- **零依赖纪律**:不进岛屿、仅 Astro 构建期消费;推荐 href 经 `entryUrl/pathUrl/recipeUrl`(urls.ts withBase,双语路由同源)。
- **条目页面板**(`EntryDetail.astro` diff +32):分页器后插入 `aside.next-panel data-next-panel`——类型 Chip(路径/配方/条目,i18n `entry.nextType*`)+ 目标链接 + 一句理由 +「查看知识图谱 →」互链;纯构建期数据无岛屿。

## 三、图谱页实现(`src/pages/graph.astro` 316 行 + `src/pages/en/graph.astro` 319 行)

- **如实说明**:「基建 notes」为工作流 actor 返回值,未落盘为文件,**本会话无法直接读取其文本**;节点/连线数以**构建产物实测**为准(我对 `dist/graph/index.html` 逐类计数),与 README.md:66 记载的「本次实测 228 节点 / 边 240」口径完全一致——即基建 notes 同源数字。
- **节点 228 = 214 条目(gn-entry)+ 8 配方(gn-recipe)+ 6 路径(gn-path)资源外节点**;**边 240 = 配方组合 28 + 路径步骤 34 + 精选 178(先修 16 / 延伸 14 / 搭配 111 / 对比 37)**;SVG `viewBox="0 0 976 698"`(dist 实测);页头声明与 aria-label「知识图谱:214 个条目,240 条关系」与边计数一致。
- **确定性布局**(relations.ts `layoutGraph` L2161–L2323):簇内 ≤8 单环(r/sin(π/n),-90° 起始)、≤15 双环(内环 ⌈n/3⌉)、>15 网格(列 ⌈√(n×16/9)⌉,pitch 26)——19 号 §3.3 公式逐条落地;簇心 4 列、资源带两行(配方/路径各行居中);边 target 端截短 NODE_R+1。
- **可达性与工艺**:每节点 = 原生 `<a>`+`<title>`(228 个可 Tab;`role="group"` 而非 `role="img"`——gv-05:img 会把可达后代降为 presentational);线型编码不依赖颜色,箭头 marker 内联引用(gv-06;**与调研 §3.3「箭头只用于 requires」的偏差:实现扩到 extends,代码注释 gv-06 以「两者皆有向」为据,属实现决策**);图例条与图内边同宽同 α;页尾按关系类型分组的 `<details>` 文本邻接表(无 JS 可用);页脚可达(页头按 hg-01/vd01 锁 11 枚不增)。
- **门禁配套**:check-layout 新增 **gv-01**(带框 x≥0 且 x+w≤viewBox 宽——堵「8 配方×118=944 > 簇区 828 → band.x=−58 越界被裁」缺口,布局侧 `canvasW = max(簇区宽, bandW+2PAD)` 同步修正,relations.ts:2263);verify-dist 增图谱页 ×2 标记 + `data-next-panel` 缺席断言;llms.txt 264→**276 行**(L274 `## graph` 节)、sitemap +2 graph URL(dist 实测)。

## 四、精选关系覆盖统计(两批 covered 合计;mapping JSON 与 relations.ts 双向实数)

| 批次 | 范围 | covered 条目 | 精选边 |
|---|---|---|---|
| b32-relations-a(`out/mapping/b32-relations-a.json`) | styles 全部 20 + materials 前 14 | 34(styles 20 / materials 14) | 72 |
| b33-relations-b(`out/mapping/b33-relations-b.json`) | motion 全部 33 + color 前 13 | 46(motion 33 / color 13) | 106 |
| **合计** | 四分类 | **80**(全集 214 的 37.4%) | **178** |

- 178 = 图上精选边 16+14+111+37(dist 实测),闭环一致;`curatedRelations` 注册表实数 **80 键**(grep `^  "…": [` 计数)。
- 精选边纪律实测:80 表含 requires 的 16 表、全部 requires ≤1;同一无序条目对不重复建边(批注纪律,机器扫描边表无重复对)。

## 五、代码级评审与精修落点

**已落地精修(代码内编号注记,graph.astro/relations.ts 注释逐条实读)**:gv-01 带宽先于画布定宽(越界裁切修复 + check-layout 门禁);gv-02 图例 swatch 与图内边同宽同 α、requires/extends 箭头与路径步骤「实线+箭头/短划无箭头」双编码区分;gv-04 命中圆半径按局部间距分档(网格 r12/带 r20/环 r7 不重叠);gv-05 `role="group"`;gv-06 marker 内联引用避外链 CSS url(#) 分浏览器差异;gv-09 `--node-cat` 仅注入条目节点(资源外节点无对应 token)。

**本会话新发现(实测落点,未修改代码)**:

1. **requires 置顶未在两表落实**(19 号 §4.2 规则 1「第一条永远是 requires」):80 表中 16 表含 requires,其中 2 表 requires 不在首位——`relations.ts:1493` `color/oklch-space`(pairs-with, requires, pairs-with)、`relations.ts:1707` `color/m3-tone-surfaces`(pairs-with, requires);dist 实测两页面板首位均为「搭配」。精修落点:两表重排,或在 `buildRelationsIndex` 精选入槽时按 requires 优先稳定排序。
2. **去重键含 type,非「按目标去重」**(`relations.ts:1953`):同一目标以 curated+neighbor 双槽出现时不互斥;README:66 写「按目标去重」。本会话全量实测 428 面板 **0 页出现重复目标**(≤3 截断掩盖),属潜在而非现行缺陷;精修落点:键改 `targetId`(或 href)。
3. **守卫单咽喉**:`assertRelationsValid` 仅图谱页调用;条目页 `getRecommendations` 对失效目标静默跳过(L1841–1842)——精选数据若坏,图谱构建会响亮失败、条目页只掉推荐。可接受,建议条目页 getStaticPaths 侧同调守卫以收敛口径。

## 六、基线扩容说明(本会话实跑复核)

- `check-visual.mjs` 样页 **6 → 10**(新增 recipes/glass-card-pro dark、paths/path-zero-to-glass dark、components 分类 dark、en 首页 light);基线目录 `docs/visual-baseline/` **10 张**,新增 4 张为未跟踪文件,原 6 张不在 `git diff` 中 = **与 HEAD 逐字节未动**。
- 本次实跑 `node scripts/check-visual.mjs --out out/visual-proof-v9-r18`:**10/10 PASS,变化像素全部 0/1,296,000**(阈值 0.1%);首页两页新增「知识图谱」入口行位于 1440×900 视口之下,截图与基线一致(README 记载 sha256 未变,与本次 0 像素互证)。
- 连带扩容:`verify-dist` 486→**488**(+图谱页×2,实测 PASS);`check-layout` 49→**51**(+gv-01 ×2,实测 PASS);`astro check` 302→**305 files**(+relations.ts + graph 双语页,实测 0/0/10 hints 既有项);`llms.txt` 264→276、sitemap +2(实测);双语 README 门禁表同步(diff +123/−131 一带)。

## 七、无法机器验证项(如实)

1. **基建 notes 原文未读取**:系工作流 actor 返回值、未落盘,本报告节点/连线数改以构建产物实测 + README 记载互证(两者一致);若 notes 与此有出入,以落盘产物为准。
2. **精选 why 的语义依据**(17/18/16 号调研章节、条目 zh.mdx 原文)为编辑判断——守卫只查 slug/kind/数量,「理由是否承诺目标页内容」不可机器断言;19 号调研自标未证实项照录(TDesign SPA 壳、Apple HIG topicSections curated 清单、AntD FloatButton 互链机制、Wang et al. 书目、§2.4 权重公式为提案)。
3. **本会话未重跑**:`astro build`(dist 为 11:01 现役产物,verify-dist/check-visual 均基于其上)、`check-perf`、`check-a11y`、`check:contrast`、`verify-prompt-test`、`test:mcp`、`verify:registry`、`check:live`(README 有记载口径,本轮未复核,不冒认)。
4. **交互无浏览器级断言**:节点 `<title>` 悬停、228 链接 Tab 焦点顺序实际播报、移动端横向滚动、reduce 环境表现——`check:visual` 仅 headless 静态截图;gv-05 的可 Tab 结论出自代码注释,未经 AT/键盘实测。

## 八、后续建议(≤3 条)

1. **两处小精修随手落**:requires 置顶修正(`relations.ts:1493/:1707` 两表重排或入槽排序)+ 去重键改 targetId——均 ≤10 行,顺带补一条「面板首位必须 requires」的构建期断言,把 19 号 §4.2 规则 1 从纪律变成门禁。
2. **尽快提交工作区**:13 处修改 + 12 项未跟踪(relations.ts、graph 双语页、4 张新基线、两份映射档案、19 号调研)全部未入库;门禁脚本与基线同 HEAD 漂移期间,任何重建/发布都有口径分叉风险。
3. **图谱页纳入视觉样页**:10 张样页 0 覆盖 `/graph/`(图谱现仅由 verify-dist 标记 + gv-01 承担);下一批样页扩容时加入 graph 页(及移动端窄视口档),防布局回归静默。
