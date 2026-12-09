# uiux-atlas Round 26 交付报告(24 号前沿刷新批次 1:2 新条目 + 10 增强 + 21 条站内更正收口;V19 词汇轨 P0)

- 日期:2026-12-09
- 仓库:`F:/ZCodeData/UIUX/uiux-atlas`(分支 main,本报告随批次 1 收口提交入库)
- 前序基线:`1b93d5d`(24 号路线图 21 条站内更正全量落地,53 files,+226/−176)
- 素材口径:本报告严格区分**本会话实跑**(门禁日志、Edge 截图、demo 门禁逐条记录)与**批产/复核阶段备注转录**(作者/评审 subagent 产出,本会话已逐项落地并复验)。上游产物:
  - `F:/ZCodeData/UIUX/out/design-study/24-frontier-refresh.{json,md}` + `24a-platform / 24b-design-systems / 24c-opensource / 24d-community / 24e-atlas-freshness`(六路调研,72 候选 → 21 更正 + 26 openQuestions)
  - `F:/ZCodeData/UIUX/out/design-study/25-vocab-charter.md`、`25-vocab-corpus-freeze.md`、`25a-vocab-axes.md`、`25b-vocab-decisions.md` + `F:/ZCodeData/UIUX/.research-cache/vocab/`(24 份语料,SHA 清单冻结)——V19 词汇轨 P0,**仓库外产物,零仓库改动**

---

## 一、批次 1 交付物(12 目标 = 2 新条目 + 10 增强)

全站 247 → **249 条**(layout 17 含新 `css-random`;principles 20 含新 `reduced-motion-final-state`)。三路作者 subagent 批产,构建 563 页。

### 新条目(2)

| 条目 | 核心 | 教学要点 |
|---|---|---|
| `layout/css-random` | CSS `random()` 原生随机 + `<random-key>` 重掷语义 | per-element 求值与「改声明才重掷」;孪生对照(twin key 逐像素相等 ✓);`CSS.supports("top","random(0%,100%)")` 路径徽标;seeded mulberry32 JS 回退(同区间/同步长/同 key);**零动画**(散布即终态) |
| `principles/reduced-motion-final-state` | 减动效的「终态 + 告知 + 可选播放」三层产品纪律 | reduce 分支三声明缺一不可(HN 三帖「什么都不显示」反例);终态写 CSS 不靠 JS;`role=status` 告知;站内播放开关**系统设置一个比特不动**;`.rmf-plan` 延迟计划读数条(RM 下也有可见反馈,过 demo 门禁) |

### 增强(10,官方口径刷新 + 参数面板新形态)

| 条目 | 增强内容 | 出处要点 |
|---|---|---|
| `color/light-dark` | `form=color\|image` 参数化;Widely 2026-11-13 | Baseline 判定换挡 |
| `color/dark-mode-patterns`、`color/multi-theme-tokens` | Adaptive Dark Mode 条件句改写 | WebKit 自适应深色口径 |
| `components/ai-thinking-indicator` | `shimmerCadence=loop\|motionWait` + `shimmerWaitMs` 改 dimension/ms | 等待语义双形态 |
| `components/select` | Customizable Select 双路线 | Chromium 可定制 select |
| `motion/toast-spring` | `pace=spring\|rhythm`(500ms/2000ms 节奏档) | M3 Expressive 固定时长形态 |
| `motion/stagger-orchestration` | `mode=sequence\|grid\|edges\|random` + seed(motion-dom stagger.ts 公式) | 四种编排分布 |
| `motion/easing-pairs` | `reversal=off\|at30\|at60\|manual`(手写 Newton 迭代贝塞尔) | 出入场缓动对偶 |
| `layout/custom-scrollbar` | `fade=off\|on`(shadcn scroll-fade + `resolveSFLength`) | 滚动渐隐公式 |
| `type/rhythm-formula` | `trim=off\|on`(text-box-trim 节奏) | 行盒裁剪落地 |
| `styles/glassmorphism` | `form=glass\|nested` + pad(嵌套圆角对照)+ arcGap 几何更正(中心偏移 √2·P ≈22.6px) | 嵌套圆角同心几何 |
| `styles/bento-grid` | `rules=off\|auto\|native\|fallback` + `data-pattern-ok` 探测门控 | grid row/column-rule(Chrome/Edge 149)与 repeat() 图案诚实回退 |
| `materials/halo-glow-border` | `form=halo\|beam` + size/lineWidth/duration/count/outset/cornerRadius + data-warn 徽标 | 光环/扫光双形态 |

### 契约与接线

- 新条目 schema/契约经迁移器派生:契约 249 份(`unsigned/derived-pending` 247 与签审口径一致);`verify-entries` expected 249/notices 0;`verify-dist` 498 条目页清单对账;账本/检索索引/MCP 计数钉 249。
- `src/data/relations.parts/part-refresh.ts`:9 条精选关系(2+3 出向自新条目;4+1 条互链反向供货——见 §四),`enforceEvidence: true` 全部带 ≤60 字符目标条目逐字引文。
- 推荐面板:249 张面板全渲染,推荐总数 747 条(来源分布 curated/path-next/reverse/path/recipe),稀疏 **0** 条。

## 二、复核与修复(评审 subagent 三路,12 目标逐条过)

评审结果:A 组 ok 2 / fix 2;B 组 ok 3 / fix 1;C 组 ok 2 / fix 2——6 项修复全部落地并 Edge 实拍复验(check:demos 定向 12/12 PASS):

1. **css-random**:`random(--cr-key 0%…)` 缺逗号 → Chromium 解析非法(8 贴纸全 0px、断言空转);生成器/MDX/探测三处补逗号。
2. **ai-thinking-indicator**:`shimmerWaitMs` 无单位致 `calc` 死亡、`motionWait` 档 0 动画 → 改 dimension/ms 并补 `shimmerDurationMs` 订阅;zh.mdx 24 处实体规范化。
3. **custom-scrollbar**:`resolveSFLength` 漏 Edge `calc(0% + (0 * min(...)))` 零乘形态 → 零积 + 乘数递归补全。
4. **glassmorphism**:gm-in 平移复用破坏嵌套布局 → 改 gm-fade 纯 opacity;arcGap 同 token 代数错误(28.2px 说法)→ 更正为中心偏移 √2·P ≈22.6px/外扩 6.6px(Demo+schema+双语 MDX 四处)+ 如实注记。
5. **bento-grid**:`repeat()` 粗细相间图案在 Chrome 149 stable `CSS.supports=false` 但此前标 active → `data-pattern-ok` 探测门控 + 读数条如实标注回退 + 归因更正。
6. **halo-glow-border** + 计数文档:halo 形态补 data-warn 徽标;toast 4→5、stagger 2→4 计数口径更正。

## 三、全量门禁收敛(8 轮 check:all,每轮至多一类新暴露,逐轮修复)

| 轮 | 暴露 | 修复(纪律:不放宽阈值,只修内容/锚点/数据) |
|---|---|---|
| 1–3 | skill-frontmatter 误判(SKILL.md CRLF);glassmorphism 条目页 HTML 字节超旧锚;palette 索引钉 247 | ① verify-agent-surface 归一化行尾再判 frontmatter;② check-perf 重锚 zh 89,782 / en 91,699(注释载明:嵌套圆角教学形态内容性增长非回归,2026-12-09);③ test-palette-search 247→249 |
| 4 | check-relations 稀疏 2(css-random/rmf 可用推荐 2 < 3) | 出向精选在面板封顶 2 条(NN/g 渐进披露),新条目零入向 → part-refresh 补 4 条互链反向供货 |
| 5 | rmf 脱稀;css-random 仍稀——互链目标与出向完全镜像,被 `type:targetId` 去重吞掉 | 换非镜像来源 `materials/grain-gradient`(feTurbulence 滤镜噪点 vs seeded 回退:滤镜层/布局层两条「可复现随机」路线对照);5 条 evidence 逐字匹配预验后再跑 |
| 6 | 稀疏归零;check-visual 超阈 2 张:styles-glassmorphism-dark 0.703%、graph-dark 0.475% | 归因皆意向内容变更(嵌套圆角形态+动画修复;图谱 2 新节点+关系重排)→ **双跑稳定性证明**(同构建连拍两次 20 张哈希逐字节一致)→ `--update` 后仅保留 2 张受影响样页新基线、还原其余 18 张(其间 ≤0.03% 漂移不吸收)→ 复跑 20/20 PASS → check-visual.mjs 头部补刷新记录 |
| 7 | 主门禁已过;check:readme-shots 超阈 2 张:README entry-glassmorphism-dark/light-1440(0.703%/0.712%) | 同一嵌套圆角内容变更的 README 侧 → README 双跑哈希证明 → `--readme --update` 后仅保留 2 张、还原其余 7 张 → 复跑 9/9 PASS → 刷新记录并档 |
| 8 | 终验 | 端到端全链(含 check:readme-shots 与 check:demos 全站 249 条)重跑确认——结果见 §五 |

## 四、关系设计的两次教训(供后续批次复用)

1. **新条目必须有非镜像入向**:`getRecommendations` 按 `type:targetId` 去重且出向精选封顶 2 条;若互链来源恰为新条目的出向目标,reverse 层会被全部去重,面板仍 2 条。rmf 之所以一次过关,是它的 3 条出向中 1 条被封顶挤出、由 reverse 补位。**后续新条目接线配方:出向 ≤2 条 + 至少 1 条来自「非出向目标」的入向关系。**
2. **evidence 先验再跑**:证据守卫要求 ≤60 字符目标条目逐字引文;本批先用 node 子串预验 5/5 命中再跑全链,避免烧整轮 20+ 分钟。

## 五、终验与本批全量数字(第 8 轮 check:all 端到端全绿,CHECK_ALL_EXIT=0)

- `astro check` 0 error;`build` **563 页**(86.9s);verify-entries 249/0 notices;verify-dist 498 条目页对账。
- check-perf 46 项断言 0 失败(6 关键页);check-theme-contrast / check-layout / check-a11y-static / check-theme-fx / check-nav-fx / check-precision-model 全过。
- test-palette-search、check-selection-lab、check-specimen-bench、check-v14-recorders、check-v14-a11y、verify-prompt-test、verify-prompt-v2(3,841+ parity 断言)、test-mcp-server(39/39,断言 14 实时计数 249/components 54/motion 49)、verify-registry、check-relations(稀疏 0/推荐 747)、check-graph(37 断言)、check-visual(20/20)、check:readme-shots 全过。
- check:demos 全站 **249/249 全过、失败 0、harness-error 0、相对基线新增失败 0**(刺激分布 slider 185 / option-button 45 / color-input 1 / recipe 18);check:readme-shots 9/9。
- 契约面:contracts 249 / derived-pending 247 / unsigned 247,`check-contracts` 35/35。

## 六、V19 词汇轨 P0(与批次 1 并行,仓库外)

- 语料冻结:24 份一手语料(SHA-256 清单)落 `.research-cache/vocab/`(MDN/BBC GEL/Apple HIG/Material 3/W3C ARIA APG 等一手文档为主)。
- 轴设计:`25a-vocab-axes.md` 7 轴族(身份/几何/状态/时间/层级/词汇源/证据),浮层(overlay)与表盘(watch-face)两域全轴首填。
- 拍板清单:`25b-vocab-decisions.md` 5 项待所有者拍板(领域优先级/术语主语言/页面形态/闭源文档口径/粒度上限——粒度上限由实验 E1 数据推荐)。
- 宪章:`25-vocab-charter.md`(生成矩阵完备性/SKOS 受控词表/一手语料/E1–E3 实验/CI 门禁)。

## 七、遗留与下一步

1. **V19 P1**(批次 1 入库后即可开工):机械提取管道 + 矩阵全填 + `data/vocabulary` 数据层 + 五道新门禁(词表 schema/引文逐字/矩阵完备/SKOS 一致/双语对齐)。
2. **待所有者拍板**:① V19 五项(25b);② main 推送 origin 异地备份(强建议——全部工作仅存本机);③ 24 号 26 条 openQuestions;④ 245 份 derived 契约签审节奏。
3. 本批无已知缺陷;demo 门禁全站基线随终验刷新(249 条)。
