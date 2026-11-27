# Round 19 交付报告:推荐面板去填充 · 精选关系扩编 · graph.json 数据出口 · 知识图谱可用性

- 仓库:`F:/ZCodeData/UIUX/uiux-atlas`(git 仓库)
- 报告日期:2026-11-28
- 证据口径:凡标注**【本会话实跑】**的命令与输出均为本会话在仓库根目录执行所得;凡标注**【阶段备注】**的取自任务交底所附算法/收口/MCP/图谱四阶段实测记录,本会话未逐项重放,如实转写。

## 一、问题起点

V9(1149bb7,【本会话实跑】git log)为 214 张 zh 条目页接入「下一步学什么」推荐面板,但取数链以「同分类相邻」兜底。任务交底口径:曾有 **107 张面板纯由同分类相邻填充构成、96 张推荐与页面分页器重复**——面板信息量趋零。

该 107/96 为修复前的历史实测口径【任务交底】,旧状态已被本轮改动取代:同分类相邻层已从取数链删除,现工作树无法复现该状态,本会话未重放验证(见第八章第 1 条)。

修复主线(git log【本会话实跑】两条提交):
- `d4ce1ad` **V10a — 关系网补全**:推荐面板去填充(路径下一站/反向推导/移除同分类相邻)+ 精选关系扩至全站(逐字引文构建期核对)+ check:relations 门禁 + graph.json 数据出口 + MCP 新增 get_recommendations/get_recipe/get_path;
- `ae76a3e` **V10b — 知识图谱可用性**:悬停/聚焦高亮关联、关系读数、筛选定位;GraphView 组件去重;check:graph 行为门禁;视觉基线 11 页。

【本会话实跑】`git status --short` 输出为空(0 项 dirty):交底所述「6 改 3 增」未提交状态已随 V10a/V10b 两条提交收口。

## 二、算法重排与各来源实测条数

### 2.1 取数层重排【阶段备注】

| 来源层 | 说明 |
| --- | --- |
| curated(精选) | 站内精选关系,扩编后覆盖全站(见第三章) |
| path-next(路径下一站) | 取 6 条已发布路径的 N→N+1 步,生成 28 对(27 个目标条目 + 1 个目标配方 glass-card-pro) |
| reverse(反向推导) | 精选 1:1 关系对称翻转:搭配/对比原样对称;A 延伸 B ⇒ B 得先修 A;A 先修 B ⇒ B 得延伸 A。理由模板「反向自「X」的精选:…关系,原句「…」」点明出处并逐字引用 A 页原句 |
| path(路径步骤) | 条目被某条路径第 N 步引用 |
| recipe(配方组合) | 条目被某配方 combines 引用 |

重排动作:删除「同分类相邻」填充层;面板 `li` 新增 `data-next-source` 来源层标注;面板空态语义与 i18n 提示同步改。

### 2.2 各来源实测条数(页面落地上限 ≤3 条/页截取后)

| 口径 | 面板张数 | 推荐总条数 | curated | path-next | reverse | path | recipe | 证据 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 算法期 | 120 | 292 | 160 | 22 | 80 | 18 | 12 | 【阶段备注】 |
| 收口期(现构建) | 214 | 642 | 395 | 22 | 212 | 9 | 4 | 【阶段备注】 |
| 本会话复跑 | 214 | 642 | 395 | 22 | 212 | 9 | 4 | 【本会话实跑】 |

【本会话实跑】`node scripts/check-relations.mjs`(exit 0)原始输出:

```
check-relations:zh 条目页 214 张(含面板 214 张,推荐总数 642 条)
来源分布:curated=395 path-next=22 reverse=212 path=9 recipe=4
稀疏(可用推荐 <3 条):0 条(上限 0);graph.json = 546558 字节
```

算法期 → 收口期的变化与五批精选扩编同步:curated/reverse 上升、path/recipe 落地下降,符合每页 ≤3 条上限下的截取语义(阶段备注原文即「页面落地上限截取后」);path-next 生成 28 对、落地 22 条。

## 三、精选关系扩编

### 3.1 五批条数

五批 part 文件位于 `src/data/relations.parts/`。【本会话实跑】`grep -c "evidence:"` 逐文件计数,与【阶段备注】一致:

| 批次(part 文件) | evidence 引文条数 |
| --- | --- |
| part-layout.ts | 44 |
| part-components.ts | 60 |
| part-dataviz-icons.ts | 48 |
| part-principles-ai.ts | 35 |
| part-materials-color.ts | 64 |
| **合计(parts 新增)** | **251** |

精选关系总边数 **429 = 内联既有 178 + parts 新增 251**(【阶段备注】收口口径);精选边覆盖 207 个来源/208 个目标条目,214/214 页面板齐备【阶段备注】。

### 3.2 引文(evidence)机制

- 合并方式 = 内联原位保留 + 五 part 逐条目 key 拼接【阶段备注】;
- 语义以源码注释为准【本会话实跑,`src/data/relations.ts:76-78`】:「既有内联精选(无 evidence)豁免」——内联 178 条**不带 evidence、豁免**;`src/data/relations.parts/` 新增关系强制带 `evidence?: string`(≤60 字符逐字引文),构建期经空白归一子串匹配核对命中对应 zh.mdx 正文;
- `assertCuratedEvidence` 构建期核对,`astro build` 通过即证【阶段备注】。

### 3.3 守卫失败路径两轮实测【阶段备注】

- 临时向 part-layout.ts 注入坏引文关系,`astro build` 均 exit 1,报错逐字写明 part 文件/from/to/引文原文;首轮经 graph.astro 挂载点,后按约束 7 还原 `/graph/` 页、改挂 `src/pages/registry/graph.json.ts` 端点在构建期执行,再验仍 exit 1;
- 有效引文(空白归一子串命中 zh.mdx)通过;测试桩已移除。

### 3.4 独立复核结论与仍存疑项

- 任务交底末行「复核存疑:[]」——五批关系独立复核后**无存疑项**【任务交底】;
- 人工复核过程不可机器复现,本会话未重做;机器层等价物为上述 evidence 构建期守卫(当前构建 `astro build` 通过,见第七章)。

## 四、稀疏面板最终数与登记原因

### 4.1 口径演进(如实)

| 阶段 | 稀疏(可用推荐<3 条) | 哨兵 | 依据 |
| --- | --- | --- | --- |
| 算法期 | 142 条(quality=0 共 94、=1 共 20、=2 共 28) | MAX_SPARSE=150(基线 142+8 余量,--max-sparse 可覆盖) | 【阶段备注】 |
| 收口期重建后 | 0 条 | MAX_SPARSE 150→0 | 【阶段备注】 |
| 本会话 | **0 条(上限 0)** | MAX_SPARSE=0 | 【本会话实跑】 |

关键前提【阶段备注,收口】:算法期基线 142 是**陈旧 dist 的产物**——收口时发现 dist 初始为陈旧构建(20:55,早于 part 最后修改 21:31),先 `astro build` 重建后 `node scripts/check-relations.mjs --gaps` 输出 `[]`;五个 part 实际已把全部缺口补满,故「能补的补/补不出登记」两分支均为零项,任务 2 清单为空。

### 4.2 登记机制与最终数

- 【本会话实跑,`scripts/check-relations.mjs`】`MAX_SPARSE = 0`(第 43 行);`SPARSE_ALLOWLIST = new Map([])`(第 56 行,空豁免登记表,附登记纪律注释,第 7-14/37 行:登记不计上限、`--gaps` 仍如实输出);第 142 行稀疏裁决排除已登记项;
- **稀疏面板最终数 0;SPARSE_ALLOWLIST 登记 0 项——无「补不出」条目,登记表为空表,无可列登记原因**;
- 两路径注入验证【阶段备注】:注入假稀疏条目未登记 → exit 1「稀疏条目 1 超上限 0」;登记后 → exit 0 且豁免清单如实展示;
- 门禁语义【阶段备注,如实】:删除同分类相邻填充后,94 个条目(以 components/icons/layout/principles 为主)曾确无可用推荐,面板如实不渲染——门禁将面板缺席记为 quality=0 计入稀疏哨兵;面板存在时才硬断言 1–3 条 / data-next-source 合法 / 理由非空,与「不凑数」及「不足 3 条上限由 MAX_SPARSE 控制」自洽;`--max-sparse=5` 实测 exit 1;`--gaps` stdout 仅一个 JSON 数组、日志全走 stderr;
- 【本会话实跑】`node scripts/check-relations.mjs --gaps` → stdout 仅 `[]`,exit 0。

## 五、graph.json 数据出口与 MCP 三工具

### 5.1 数据出口

`dist/registry/graph.json`,由 `src/pages/registry/graph.json.ts` 构建期生成(evidence 守卫亦挂该端点)【阶段备注】。

【本会话实跑】一次性读取 dist/registry/graph.json:

```
keys: entryCount>nodes>edges>recommendations>recipes>paths
bytes 646757  entryCount 214  nodes 228  edges 491  recKeys 214  recipes 8  paths 6
```

- 键序 entryCount > nodes > edges > recommendations > recipes > paths;entryCount=214、nodes=228(214 条目+8 配方+6 路径);
- 内容约束【阶段备注】:recommendations 214 键与 zh 条目页一一对应、每键 ≤3、含双语标题/理由/来源与 zh·en 两套 href;recipes=8、paths=6(条数与 id 集均等于 dist 详情页数);配方复刻 Prompt 双语全文复用 buildRecipePrompt(与配方详情页同形态,含出处段);
- **字节口径差异(如实)**:check-relations 输出的「graph.json = 546558 字节」实为脚本 `readFileSync(graphFile, "utf8").length` 的字符串长度(`scripts/check-relations.mjs:243`【本会话实跑】);dist 文件磁盘占用 646,757 字节(statSync【本会话实跑】),差异源于中文 UTF-8 多字节编码,两者指向同一文件。算法期该文件为 350,724 字节、edges=240【阶段备注】,图谱期扩至现值(edges=491)。

### 5.2 MCP 三工具

新增 `get_recommendations` / `get_recipe` / `get_path`,数据源 = dist/registry/graph.json【阶段备注】。

**断言实测**【本会话实跑】`node scripts/test-mcp-server.mjs`(exit 0):

```
test-mcp-server: PASS (34/34 assertions)
```

逐条 ok 行计数 34(【本会话实跑】`grep -c "^  ok:"` = 34);构成 = 既有 11 条 + 新增 23 条(≥8 要求),新增覆盖【阶段备注】:5×3(tools/list 含 get_recommendations/get_recipe/get_path)、6/6b/6c/6d(get_recommendations("glassmorphism") 含 materials/backdrop-filter 且 relation="curated"、≤3 条且 type/id/title/reason/url 齐全、locale=en 标题 'Backdrop Filter' 且地址全在 /en/ 下)、7/7b/7c(include=all 未报错、incomingReverse 非空=7 条、命中配方归属 glass-card-pro 与路径归属 path-zero-to-glass 第 1 步且下一站 backdrop-filter)、8/8b/8c(get_recipe("glass-card-pro") 未报错、复刻 Prompt 含关键参数 blur 20px、配方页地址带部署子路径 /uiux-atlas/recipes/glass-card-pro/)、9/9b/9c/9d(get_path("path-zero-to-glass") 未报错、步骤数=6、每步 whyNow+url 且末步 kind=recipe id=glass-card-pro、checklist 非空 + audience/outcome 齐备)、10a/b/c(三工具未知 id 均 isError)、11/11b(独立探针进程:ATLAS_GRAPH_JSON 指向不存在文件 → isError 且说明含「请先 pnpm build」,不静默降级)。本会话 tail 捕获的断言 6b–11b 各行均为 ok。

**实测输出摘要**【阶段备注,MCP 会话】:get_recommendations("glassmorphism") next = backdrop-filter:curated / theme-shadow:curated / neumorphism:reverse;all 模式出向精选 3 条、入向 7 条、命中 path-zero-to-glass 第 1 步(下一站 materials/backdrop-filter)与配方归属 glass-card-pro;get_recipe("glass-card-pro") combines 4 条目、复刻 Prompt zh 2,883 字含 blur 20px;get_path 6 步 + 自测清单 6 条。

**实现要点**【阶段备注】:graph.json 懒加载+缓存;`ATLAS_GRAPH_JSON` 覆盖数据路径(正向覆盖实测通过,兼容 node:path-xxx 节点式 id);文件缺失/不可解析 → isError「请先 pnpm build」,bad env 下四个既有条目工具不受影响(search_entries 正常 2 hits);id 支持全 id 或唯一 slug 短名(与 resolveEntry 同法),配方/路径 id 兼容 recipe:/path: 前缀;所有 url 直接取自 graph.json 节点 hrefZh/hrefEn(构建期经 src/lib/urls.ts withBase,天然带部署子路径),设置 `ATLAS_SITE_ORIGIN` 时输出绝对地址;server.mjs 零第三方依赖(import 仅 node:readline/fs/path/url 未变);src/lib/store.ts、src/lib/prompt.ts、既有 MDX 正文零改动;docs/mcp-setup.md 增三工具表行 + ATLAS_GRAPH_JSON/ATLAS_SITE_ORIGIN 说明 + 配方页/路径页在线地址同口径说明 + 验证节断言数同步为 34。

## 六、图谱可用性与 check:graph

### 6.1 共享组件与页面结构【阶段备注】

- zh/en 抽成 `src/components/GraphView.astro` 唯一实现(返回链接/页头/图例/筛选框/主图/读数行/关系清单/回流链接);graph.astro 317→19 行、en/graph.astro 319→17 行(合计 +134/−623);ariaLabel 冒号空格与「第 N 步/step N」双语微差逐字保留;
- check-layout 的 graph-svg viewBox 正则、verify-dist 的 graph-nodes/graph-node-hit/gn-entry 标记不受影响(均复跑通过)。

### 6.2 data 属性【阶段备注,数值与 graph.json 同源核对】

dist 图页 228 节点带 data-id(+data-title/data-search = zh 标题+en 标题+id 构建期小写),491 边带 data-source/data-target(+data-kind-label 本语言类型词),与 dist/registry/graph.json nodes=228/edges=491 一致【本会话实跑读取亦得 228/491】。

### 6.3 渐进增强与交互语义【阶段备注】

- 零依赖交互脚本经 Astro 处理为页内内联 `<script>`(3,462B,无 astro-island、无外链 bundle,仅两张图谱页携带;dist/index.html 无泄漏);
- 无 JS 实测(临时探针 out/nojs-probe.mjs,Edge setJavaScriptEnabled(false),用后即删)PASS:228 节点/491 边齐全、0 个高亮类、点击 glassmorphism 节点原生导航至 /uiux-atlas/styles/glassmorphism/;
- 悬停/键盘聚焦:pointerover/out + focusin/out 委托,is-hot=相连边+邻居节点、其余 is-dim,图例条不参与;pointerType=touch 跳过且全链路无 preventDefault(**触屏路径为代码保障,未做触屏自动化实测**);
- 读数行 role="status" 实际文本(探针页 styles/glassmorphism):「毛玻璃 · 12 条关系:配方组合 玻璃卡片·完整版 · 路径步骤 从零到一块玻璃卡 · 搭配 背景滤镜 · …」;「{title} · 暂无站内关系」中性文案已实现,但当前数据最小度数 2、无 0 度节点,该分支无实际节点触发;
- 筛选框:可见 label(按标题或 id 筛选 / Filter by title or id)+ 双语 placeholder(三种匹配维度均可真实命中);输入 styles/glassmorphism → 匹配 1 条;输入 glass → 10 枚 = data-search 实算期望、「匹配 10 条」;Esc 清空并回空闲提示;
- RM:global.css 图谱段显式 `@media (prefers-reduced-motion: reduce)` transition:none + §9 全局 0.01ms 双保险。

### 6.4 check:graph 行为门禁

`scripts/check-graph.mjs`(puppeteer-core + 系统 Edge headless,期望值全部取自 dist/registry/graph.json,独立于页面脚本)。

【本会话实跑】`node scripts/check-graph.mjs`:
- 首跑:断言跑完后在清理临时 Edge 配置目录时因 Windows 文件锁 EBUSY 崩溃、exit 1(Temp 下 uiux-atlas-graph-* 探针目录,环境性现象);
- 复跑:**exit 0,`check-graph:PASS — 37 项断言全部通过`**,覆盖:graph svg data-graph 挂载标记、节点 228/边 491/0 缺失、边端点全指真实节点、筛选框在位与 label↔id 关联、读数行 role=status、悬停高亮边=graph.json 度数 12/高亮节点=13、其余节点与边淡出、读数行三要素(节点名/「12 条关系」/边类型词)、图例不受检视影响、移开归零、键盘聚焦/失焦、筛选 styles/glassmorphism→1 且命中探针节点、glass→10=data-search 期望、Esc 三连清空回空闲。

入链【阶段备注 + 本会话实跑 package.json:19/21】:`check:graph` 已入 check:all,置于 check:visual 之前。Edge 缺失/启动失败 + `ATLAS_ALLOW_NO_BROWSER=1` → SKIP exit 0(与 check-visual 同约定;SKIP 分支未实测触发,本机有 Edge)。

## 七、门禁实测

### 7.1 本会话实跑(2026-11-28,均在仓库根目录)

| 命令 | 结果 |
| --- | --- |
| `git -C F:/ZCodeData/UIUX/uiux-atlas log --oneline -3` | ae76a3e(V10b 图谱可用性)/ d4ce1ad(V10a 关系网补全)/ 1149bb7(V9 条目关系图谱 + 19 号调研入库) |
| `git status --short` | 空(0 项 dirty) |
| `node scripts/check-relations.mjs` | exit 0:214 面板/642 条;curated=395 path-next=22 reverse=212 path=9 recipe=4;稀疏 0(上限 0) |
| `node scripts/check-relations.mjs --gaps` | stdout 仅 `[]`,exit 0 |
| `node scripts/test-mcp-server.mjs` | exit 0:PASS (34/34 assertions);ok 行计数 34 |
| `node scripts/check-graph.mjs` | 复跑 exit 0:37/37 全过(首跑 EBUSY 见 6.4) |
| dist/registry/graph.json 读取 | keys=entryCount>nodes>edges>recommendations>recipes>paths;646,757 B;214/228/491/214/8/6 |
| `grep -c "evidence:"` 五 part | 44/60/48/35/64,合计 251 |

### 7.2 阶段备注实跑记录(本会话未逐项重放)

- **算法期**:pnpm exec astro check → 0 errors/0 warnings;astro build → exit 0(489 页);check-relations 与 pnpm run check:relations → exit 0;既有门禁在最终 dist 复跑全绿:verify-entries / verify-dist / check-theme-contrast / check-perf / check-layout(51/51)/ check-a11y-static / verify-prompt-test / verify-registry / test-mcp-server(当时 12/12)/ check-visual(10 页基线 0 像素变化);「复制复刻 Prompt」/「Copy replication prompt」逐字保留(dist 抽查 + verify-prompt-test PASS);graph.astro、en/graph.astro、store.ts、prompt.ts、README、mcp 零改动(git diff 为空)。
- **收口期**:`npm run check:all` exit 0,当时 13 步链:astro check(316 文件 0 errors)→ astro build(489 页)→ verify-entries(214/214,problems 0)→ verify-dist(488 页,missing 0,contentFails 0,24,727 处 /uiux-atlas/ 子路径 0 漏网)→ check-theme-contrast(12/12 达标)→ check-perf(6 关键页 36 断言 0 失败)→ check-layout(51/51)→ check-a11y-static(489 页 0 违规)→ verify-prompt-test(7/7)→ test-mcp-server(12/12)→ verify-registry(37/37,problems 0)→ check-relations(稀疏 0/上限 0)→ check-visual(10/10)。check:visual 重建原因:面板 li 新增 data-next-source + 取数层重排(styles/glassmorphism 在 10 页基线内),按纪律 --update 重建;重建前双跑 10 张截图 sha256 逐字节一致,落盘后重跑全部 0 变化像素,docs/visual-baseline 零字节变化(git 无差异);临时分析产物(gaps.json、out/relwork)已清理。
- **图谱期**:astro check(0 errors)/ astro build(489 页)/ check-graph(37/37)/ check-visual(11/11,PAGES 增 graph-dark 后 10→11 页;--update 前双跑 11/11 张 sha256 逐字节一致,落盘后 11 页全部 0 变化像素,既有 10 页也全 0 diff,站点其余页面零视觉漂移);附带复跑 check-layout 51/51、verify-dist PASS、check-a11y-static PASS、verify-prompt-test 7/7、check-theme-contrast 12/12、check-perf PASS、check-relations exit 0、verify-entries PASS、verify-registry PASS、test-mcp-server 34/34;store.ts/prompt.ts/条目 MDX 零改动;未新增第三方依赖。out/visual-proof-a、-b(git 已跟踪历史产物)误删后已 git checkout 原样还原。
- **check:all 现链**【本会话实跑 package.json:21】:astro check → astro build → verify-entries → verify-dist → check-theme-contrast → check-perf → check-layout → check-a11y-static → verify-prompt-test → test-mcp-server → verify-registry → **check-relations → check-graph** → check-visual(末位)。
- **字节对比**【阶段备注,图谱期】:dist/graph/index.html 240,833 → 323,417 B(+82,584,+34.3%:节点 data-*≈25.3KB + 边 data-*≈45.3KB + 内联脚本 3.5KB + 筛选框/读数行 DOM);en 页 329,208 B。

## 八、无法机器验证项

以下各项本会话无法以机器手段验证,如实列出:

1. **问题起点 107 张纯填充 / 96 张与分页器重复**:任务交底历史口径;修复已落地、现工作树无法复现旧状态,本会话未重放。
2. **触屏交互路径**:pointerType=touch 跳过高亮、单击恒走原生跳转——为代码保障(阶段备注原话),未做触屏自动化实测。
3. **「暂无站内关系」0 度节点分支**:已实现,但当前数据最小度数 2、无 0 度节点,该分支无实际节点触发过。
4. **SKIP 分支**:check:graph / check:visual 的 Edge 缺失 + ATLAS_ALLOW_NO_BROWSER=1 → SKIP exit 0 语义,本机有 Edge,未实测触发。
5. **ATLAS_SITE_ORIGIN 绝对地址输出**:实现层支持(阶段备注),无独立实跑记录,本会话未复测。
6. **五批精选关系的独立人工复核**:交底结论「复核存疑:[]」;人工复核过程不可机器复现,本会话未重做;机器层等价物 = evidence 构建期守卫(astro build 通过)。
7. **check-graph 清理稳定性**:本会话首跑在清理临时 Edge 配置目录时 EBUSY 崩溃(Windows 文件锁),复跑干净;该清理竞态未进一步定位,门禁在文件被锁环境下的稳定性未验证。

## 九、后续建议(≤3 条)

1. **补触屏自动化**:为 pointerType=touch 的「跳过高亮、单击原生跳转」语义补一条触屏探针或门禁断言,消除当前仅代码保障的盲区。
2. **补两个未实测分支的机器断言**:test-mcp-server 增 ATLAS_SITE_ORIGIN 绝对地址输出断言;为「暂无站内关系」0 度分支构造最小 fixture(或待真实数据出现 0 度节点时)验证中性文案播报。
3. **CI 环境验证 SKIP 分支与清理竞态**:在无浏览器 CI 环境实测 check:graph / check:visual 的 ATLAS_ALLOW_NO_BROWSER=1 → SKIP exit 0 语义,并确认 check-graph 临时目录清理的 EBUSY 竞态在 CI 是否复现。
