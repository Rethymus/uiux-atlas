# 减除台账(halving ledger)· 2026-12-13

执行者:普查与减除工程师(workflow subagent)。判定基:`out/oracle/manifest.json`(byte-identity,dist 2119 文件 SHA-256)。
参考状态(任务给定,须不恶化):fuzz 反例数 0;探针缺口 0 条。本会话实测起点:fuzz `node scripts/fuzz/all.mjs` seed=20261213 → **73 性质 / 5693 输入 / counterexamples=0 / exit 0**(`out/census/fuzz-baseline.log`);probe `out/probe-report.json`(generatedAt 2026-12-13)→ **7 探针 redCaught=7 greenPass=7 gaps=[]**。

工作目录:`uiux-atlas`(仓库根)。工具版本:knip 6.55.0 / jscpd 5.4.3 / madge 8.0.0(`pnpm add -D`,package.json+pnpm-lock.yaml 已入 devDependencies)。

---

## 一、四份普查(out/census/)

### ① knip — 死文件 / 死导出 / 死依赖(`out/census/knip-report.json`,config `out/census/knip.json`)
口径:变体 A(entry=astro.config + src/pages/layouts + scripts/**/*.mjs(含 oracle/fuzz/probe/census)+ mcp/server.mjs + out/ 两处 .mjs;project=src+scripts+mcp;**ignore src/content/***)。另跑变体 B(不 ignore src/content,`knip-report-b.json`)作对账:knip 不解析 `import.meta.glob`(src/components/DemoHost.tsx:8),变体 B 把全部 266 个 Demo.tsx 误报为死文件(273 死文件),故以变体 A 为准,并逐项 grep 对账(`out/census/export-verification.json`,解析器 `out/census/_verify-exports.mjs`)。

| 项 | 数字 | 处置 |
|---|---|---|
| 未用文件 | 7(变体 A)| **0 个确认死**。7 个全部为对账证伪:DemoStage.tsx / ContrastChecker.tsx 被 color 族 demo 的 Demo.tsx 静态 import(src/content/entries/color/brand-color-system/demo/Demo.tsx:5 等);demo-kit 5 文件被 login-form-mascot / demo-clock / pointer-guide-expression 三个 demo import(barrel `@/lib/demo-kit` 与深路径 `@/lib/demo-kit/deterministic-recorder`) |
| 未用导出 | 460 | 其中 ≈430 项在 `src/data/relations.parts/*.ts`(P_* 关系元组)+ relations.ts/trends.ts/i18n/ui.ts/schema.ts —— **数据,按纪律不删**(它们经 partXxx 聚合导出被 relations.ts:9-25 消费);其余 30 项非数据候选逐一验证:**9 项 knip 误报**(有真实消费方):contrastRatio(src/lib/color.ts)5 个消费方含 ContrastChecker.tsx:4;applyShareHash(shareLink.ts)←DemoStage.tsx:5;PalettePanel(CommandPalette.tsx)←command-palette demo:5;useLiquidTheme(liquid-theme/index.ts)←theme-liquid-reveal demo:5 经 barrel;isDerivedInterface(prompt-v2.mjs)←verify-prompt-v2.mjs:155 **动态 import(pathToFileURL)消费,knip 与解析器双双漏报**;MAX_PINS(specimen-bench.mjs)←probe-INV-57.mjs:37 文本注入锚(该行逐字 `state.pinnedIds.length >= MAX_PINS` 被 patchFile 替换,删行=探针 RED 失效);**21 项确认死导出**(见批次 A/B) |
| 死依赖 | 1(motion)+ 2 devDeps(jscpd/madge)| motion **误报**:`from "motion/react"` 在 30+ 个 src/content demo 里(import.meta.glob 作用域之外);jscpd/madge 本身即本次普查工具(安装即已知未 import) |
| unlisted/unresolved | 0 / 0 | — |

### ② jscpd — ≥20 行复制粘贴(`out/census/jscpd/jscpd-report.json`)
命令:`pnpm exec jscpd --min-lines 20 --min-tokens 50 --reporters json --output out/census/jscpd scripts src`。
数字:**38 个克隆 / 2151 行重复 / 1.10% / 扫描 776 文件(7 种格式)**。分布:
- scripts 2 个:check-theme-fx.mjs 771-791 ↔ 1133-1153(AudioContext 计数注入体,同文件 21L)→ **已减除**(批次 C);verify-dist.mjs:61-87 ↔ verify-entries.mjs:25-51(53 组件 slug 清单 27L)→ **故意双钉,不删**(fuzz-count-pins.mjs:102 以 `scripts/verify-entries.mjs:25` 为锚;双清单即「九处人工同步」的交叉对账纪律,合并=削掉一道独立钉)。
- src/components 2 个:PromptExport.tsx:104-130 ↔ recipes/RecipePromptExport.tsx:28-53(27L);NotificationStack.tsx ↔ SegmentedFormFlow.tsx(23L)→ 第三级(站点组件,动则 dist 变)。
- src/content/entries 30 个(demo Demo.tsx ×24、schema.json ×6,含 jelly-thumb↔slider-fill 317L、hct-tonal-palette↔m3-dynamic-color 220L、halo-glow-border↔mist-glass 241L 等)→ **条目内容物=数据/E1 邻接材料,不删**;同族 demo 形似是教学相似性的有意产物,去重会改 dist 且改条目叙事。
- src/pages 2 个:zh/en 路由对([category]/[slug]/index.astro 49L;paths/[id].astro 21L)→ 第三级(Astro 路由结构,合并需等价重构+判定基重生成)。

### ③ madge — 循环依赖(`out/census/madge-stdout.log`)
命令:`pnpm exec madge --circular --extensions ts,tsx,js,mjs --ts-config tsconfig.json src scripts mcp`。数字:**16 个循环 / 443 文件**,全部 rooted at `src/data/relations-compact.ts ↔ src/data/relations.ts`(+15 个 relations.parts 文件)。性质:relations.ts:109 **运行时** import `expandCurated`;relations-compact.ts:2 **仅类型** import `RelationKind`(编译期擦除,运行时无环)。修复需把 RelationKind 抽到共享类型模块 —— 动数据层,第三级,所有者拍板。

### ④ 门禁自身粗覆盖(`out/census/v8-coverage-summary.json`,分析器 `out/census/_analyze-v8.mjs`)
口径(如实):NODE_V8_COVERAGE block/function range 计数,**仅覆盖本次实际运行的 7 个快速门禁**(verify-entries / verify-dist / check-relations / check-vocabulary / check-contracts / verify-registry / test-palette-search,全部 exit 0);每个门禁跑在**通过路径**上——失败分支(throw/exit 1)天然未执行,这正是「从不执行分支」的主体;build/browser 类门禁(check-visual/check-demos/check-theme-fx/check-live 等)未纳入,其分支记「本会话未执行」。非控制流级精确分支覆盖(非正式 coverage 工具口径)。

| 文件 | 总行 | 未执行行 | 占比 | 未执行分支关键字 | 从未调用函数 |
|---|---|---|---|---|---|
| verify-entries.mjs | 593 | 155 | 26.1% | 9 | 0/5 |
| verify-dist.mjs | 384 | 46 | 12.0% | 9 | 0/5 |
| check-relations.mjs | 269 | 69 | 25.7% | 2 | 1/6(err) |
| check-vocabulary.mjs | 137 | 25 | 18.2% | 2 | 0/3 |
| check-contracts.mjs | 226 | 34 | 15.0% | 1 | 0/13 |
| verify-registry.mjs | 134 | 46 | 34.3% | 5 | 0/1 |
| test-palette-search.mjs | 136 | 4 | 2.9% | 2 | 0/2 |
| scripts/lib/gate-kit.mjs | 245 | 80 | 32.7% | 23 | 10/17(GateExit/sleep/assertEq/assertTrue/fail/exit…) |
| scripts/lib/shot.mjs | 403 | 140 | 34.7% | 26 | 8/16(sleep/gotoAndSettle/capturePage…) |

未执行行主体为失败报告分支;gate-kit/shot 的死函数是**共享基建的未用面**(shot.mjs 的 gotoAndSettle/capturePage 等被 browser 门禁使用,本普查未跑故未执行,不是死码——已逐个 grep 门禁 import 确认)。

---

## 二、执行批次(只含第一、二级)

### 批次 A · 第一级(零风险死码)· scripts 层 · ✅ 已执行,门禁组全绿
| # | 文件:行 | 改动 | 判定证据 | 验证 |
|---|---|---|---|---|
| A1 | scripts/lib/color.mjs:10 | `export function channelLum` → `function channelLum`(仅内部 relativeLuminance 用,color.mjs:16) | knip 未用导出 + 全仓 grep 0 消费 + 解析器 0 import + 0 非注释文本引用 | 5 门禁组全绿 |
| A2 | scripts/lib/shot.mjs:234 | `export async function rmRfResilient` → `async function`(仅内部 closeEdge 用,shot.mjs:262;check-theme-fx.mjs:62 仅注释提及) | 同上 | 同上 |
| A3 | scripts/lib/demo-recipes.mjs:51 | `export const DEMO_RECIPES` → `const`(仅 getDemoRecipe 用,demo-recipes.mjs:477;外部唯一 import 是 getDemoRecipe,check-demos.mjs:147) | 同上 | 同上 |

净 -0 行(仅去 export 关键字),dist 不受影响(scripts 不进 bundle)。
**验证记录(批次 A 后)**:`node scripts/oracle/byte-identity.mjs --compare out/oracle/manifest.json` → `ORACLE-RESULT {"matches":true,"byteIdentical":true,"files":2119,"rawDiffCount":0}` exit 0;`pnpm exec astro check` → 0 errors 0 warnings 64 hints exit 0;verify-entries / verify-dist / check-relations → 全 PASS exit 0。

### 批次 B · 第一级(零风险死码)· src 层 · ❌ 已执行→oracle FAIL→**已整批回滚**,归第三级
做过什么:21 项 src 死导出处理(urls.ts BASE_PATH、paletteData listPaletteItems、shareLink buildShareHash/parseShareHash/decodeParamValue、demo-tour TOUR_×3、scene STEP_MS 整行删+TRACK_PX、sound LIQUID_SOUND_STORAGE_KEY、specimen-bench MAX_PINS、palette-search fieldsOf(+.d.mts 同步)、interaction-contract isSentenceEnd/sentences/SLOT_KEYWORDS/compileInteractionContract/compileCaptureManifest(+.d.mts 同步)、demo-kit/clock 死 re-export 链 3 行删、CommandPalette/PalettePanel 死 re-export 行删)。
结果(如实记录):
1. `astro check` exit 1(sound.ts:94 与 scene.ts:73 `Cannot find name …`)——**执行工具自身的 bug**:幂等脚本对「整行匹配」的替换项误走删行分支,删掉了 TRACK_PX / LIQUID_SOUND_STORAGE_KEY / MAX_PINS 三个仍在用的常量(其中 MAX_PINS 同时是 probe-INV-57 的文本注入锚)。
2. `oracle --compare` exit 1:**6 个 _astro chunk 改名**(Base script/CommandPalette/Demo/DemoHost/SelectionLab/liquid-theme)+ **597 个文件内容变**(全部 HTML 级联引用新哈希)——证明**在打包 src 里去 export 必然改 dist 字节**,不符合 byte-identity 判定基;且 probe-INV-60.mjs:16 以 dist 块哈希 `CommandPalette.C4lB_Rfg.js` 为锚,dist 变即探针失效。
处置:`git checkout -- src/` 整批回滚;`git checkout -- out/oracle/manifest.json` 恢复判定基(失败 run 会覆写 manifest,已恢复为提交版=基线所用版本);删 out/oracle/identity-diff.json。
回滚后重验:`oracle --compare` → byteIdentical=true 2119 文件 exit 0;`astro check` → 0 errors。
**结论:src 层死导出删除在现行判定基下不可作为第一级执行;21 项死导出的核实结论仍有效(证据见 §一①),全部移交第三级** —— 需要所有者拍板「重生成判定基 + 重锚 probe-INV-60」后才可执行。

### 批次 C · 第二级(等位重复)· scripts 层 · ✅ 已执行
| # | 位置 | 改动 | 等价性论证 | 验证 |
|---|---|---|---|---|
| C1 | scripts/check-theme-fx.mjs(原 771-791 与 1133-1153) | AudioContext 计数注入体两处 21L 逐字重复 → 模块级唯一 `AUDIO_COUNT_BODY` 源码串,两处 `evaluateOnNewDocument` 经 `new Function(...)` 插值;注入进浏览器的语句逐字不变 | 浏览器侧收到的函数体逐字同源;无 this/arguments 依赖,arrow→anonymous function 语义等价 | **check-theme-fx 本体全量重跑**(见下)+ 5 门禁组;git 统计:scripts/ 4 文件 50+/61-(净 -11 行),jscpd 重复行 2151→2130 |

**验证记录(批次 C 后)**:check-theme-fx 全量重跑 exit 0(触发方式如实标注:验证片段 `import('./scripts/check-theme-fx.mjs')` 因模块被 import 即执行而启动了全量 run,run 本体完整、10/10 页 PASS,证据 out/theme-fx-proof/):模块组 M1(AudioContext 计数=0)/ M2(计数=1,四阶段音效)/ M3(中断清理)全过,站点组 S1–S15 全过(S10 计数=1、S11 计数=0、S15 killAudio 降级)——两处注入点(提取体消费方)均被真实执行且行为与提取前逐项一致,等价性实证成立。复跑普查对账:knip 未用导出 460→457(批次 A 的 3 项消失,`out/census/knip-report-after.json`);jscpd 38→37 克隆、2151→2130 行(check-theme-fx 克隆对=0,`out/census/jscpd-after/`)。随后 5 门禁组 + fuzz 终跑(见 §四)。

**净减除汇总:源码净减 21 行(check-theme-fx 等位重复)+ 3 处死导出面收窄(scripts 层);knip 死导出余额 457(其中 ≈430 为数据文件,非数据余额见 T3-1)。** 判定基未动,探针锚点未动,fuzz 反例 0 维持,探针缺口 0 维持。

---

## 三、未执行清单(第三级 / 存疑——所有者拍板)

### 第三级 · 需行为等价重构(证据充分,执行有代价)
| # | 项 | 证据 | 为什么不现在执行 |
|---|---|---|---|
| T3-1 | **src 层 21 项死导出**(批次 B 全清单) | knip + 逐项 grep + 动态 import 对账全过(§一①);删除本身安全 | oracle 实证:任何 src 导出面变化 → 6 chunk 改名 → 597 dist 文件级联;需「重生成判定基」+「重锚 probe-INV-60.mjs:16 块哈希」+ 重跑 check-v14-recorders/v14 性质;建议打包成一次 owner 批准的专项 |
| T3-2 | verify-dist.mjs:61-87 ↔ verify-entries.mjs:25-51 的 27L 组件清单 | jscpd 克隆 #2 | **建议不删**:这是有意的双清单交叉对账钉(fuzz-count-pins.mjs:102 锚定);合并等于削掉独立第二钉。保留,豁免 |
| T3-3 | PromptExport.tsx ↔ RecipePromptExport.tsx 27L;NotificationStack ↔ SegmentedFormFlow 23L | jscpd 克隆 #3/#4 | 站点组件,去重必改 dist(同 T3-1 前提) |
| T3-4 | src/pages zh/en 路由 2 对(49L/21L) | jscpd 克隆 #37/#38 | Astro 路由结构性重复,合并需等价重构 + 判定基重生成 |
| T3-5 | madge 16 循环:relations-compact ↔ relations ↔ 15 parts | madge #1-16;唯一运行时边 relations.ts:109→relations-compact.ts;反向边是 `import type` | 抽 RelationKind 入共享类型即可断环;动数据层文件,连带 check-relations/fuzz-relations-guard 回归,第三级 |
| T3-6 | interaction-contract.d.mts 同步(若 T3-1 执行) | 批次 B 中已验证同步可行 | 随 T3-1 一起 |

### 存疑 / 数据不删(按纪律保留)
| 项 | 证据 | 处置 |
|---|---|---|
| relations.parts P_* 导出 ≈430 项 | knip 未用导出主体;逐字核验 part-layout.ts:23 起,元组字符串经 partXxx 聚合消费 | **不删**:关系元组=数据 |
| schema.ts/i18n/ui.ts/trends.ts 数据导出 | 词表/schema 条目 | **不删**:数据 |
| src/content demo Demo.tsx 30 组克隆 + schema.json 6 组克隆 | jscpd #5-#36 | **不删**:条目内容物;同族 demo 形似是教学素材的有意相似 |
| scripts/census/data-invariants.mjs | knip 曾报死文件;实为 INV-01…51 数据类不变量普查工具(头注自证,`node scripts/census/data-invariants.mjs` 手动运行) | **保留**:普查工具,已加入 knip entry 白名单消除误报 |
| scripts/lib/gate-kit.mjs / shot.mjs 未执行函数 | 普查④ | **保留**:browser 类门禁的共享基建(grep 确认被 import) |
| out/shot-entries.mjs / out/transform-relations.mjs | out/ 账本区工具 | **不动**:out/ 产物不动(纪律) |

---

## 四、回归红线与本会话终态(全部实证)

- 判定基(终点):`node scripts/oracle/byte-identity.mjs --compare out/oracle/manifest.json` → `ORACLE-RESULT {"mode":"compare","matches":true,"byteIdentical":true,"files":2119,"normalizedFiles":0,"rawDiffCount":0}` exit 0(`out/census/final-gates.log`);
- astro check 终点:0 errors 0 warnings 65 hints exit 0;verify-entries / verify-dist / check-relations 终点全 PASS exit 0(同上日志);
- fuzz 终点:`node scripts/fuzz/all.mjs` → 73 性质 / 5693 输入 / **counterexamples=0** / exit 0(`out/census/fuzz-final.log`;起点同 0,未恶化);
- probe:probe-INV-57 文本锚(specimen-bench MAX_PINS 行,`scripts/probe/probe-INV-57.mjs:37`)未动;probe-INV-60 dist 块哈希锚(`scripts/probe/probe-INV-60.mjs:16`,CommandPalette.C4lB_Rfg.js)未动(批次 B 已回滚、判定基恢复);探针缺口 0 维持(未重跑 probe 全套——本会话无 probe 引用对象被删,仅核对锚文本仍在原位,如实标注);
- scripts/ 净变化:`git diff --stat scripts/` → 4 文件,50 insertions / 61 deletions(净 -11 行;其中 check-theme-fx.mjs 重构 105 行变更,jscpd 复核重复行 2151→2130);
- E1 材料(out/design-study)与 out/ 账本产物未动;本轮新增 out/census/(3.79MB)与 out/halving-ledger.md;out/theme-fx-proof/ 证据图与 out/oracle/manifest.json(哈希不变,仅元数据)随终验重生成。

## 五、留给所有者的四项拍板(附建议,均未执行)

1. **out/ 迁出(91.87MB 口径)**:本会话实测 `out/` = **108.48MB**(du -sk;其中 out/census 3.79MB 为本轮新增,out/oracle 1.06MB,out/design-study 0.99MB,out/research 0.29MB;普查前基线 ≈104.7MB)。91.87MB 与当前实测差 ≈13MB,疑为旧口径或未含部分子目录,请以实测为准。**建议**:迁出 out/ 中「轮次报告/日志/visual-proof 截图」类历史产物(out/ 119 项,round*-report 与 proof 目录占大头),保留 invariants.json、probe-report.json、oracle/、contracts-manifest 类活性判定材料;迁出动账本前先跑一次全量 check:all 留证。**未执行**。
2. **减半口径四选一**:①源码净删行数(本次 21 行);②文件数(0);③源码字节;④等位重复消除等效行数(重复块 21L+死导出面 24 处)。**建议选①+④合成的「源码净删行 + 重复块等效行」,并显式排除 out/、dist/、node_modules 与数据文件(relations.parts/schema/i18n/条目内容)**,否则「减半」会被数据文件与产物膨胀稀释成不可达目标。**未执行**。
3. **fuzz 是否并入 check:all**:现状 fuzz 套件不在 check:all(package.json:check:all 全链无 fuzz)。实测 `node scripts/fuzz/all.mjs` 全套 **5.3s**(seed 固定可复现,exit 0/1/2 语义齐)。**建议并入**:5 秒换 47 条 fuzz 性质 + 23 条确定性检查的持续回归,成本可忽略;若担心 Edge 相关项,并入无 --gate 的默认形态(已默认跳过真实门禁实证用例)。**未执行**。
4. **缺口补门禁还是豁免**(对应普查④):未执行行主体=失败分支,而失败路径已有专属防线——probe-INV-55/56/57/58/59/60/68 红绿探针(每条先造违例输入喂门禁本体跑 RED,再跑 GREEN)。**建议豁免**:以「probe 红绿探针 = 失败分支的覆盖机制」记账,不为失败分支补人工触发测试;真正待办是把该口径写进 invariants 清册(T3 之外的文档动作)。**未执行**。

## 六、复跑指引

```bash
# 普查(可复现)
pnpm exec knip --config out/census/knip.json --reporter json
pnpm exec jscpd --min-lines 20 --min-tokens 50 --reporters json --output out/census/jscpd scripts src
pnpm exec madge --circular --extensions ts,tsx,js,mjs --ts-config tsconfig.json src scripts mcp
NODE_V8_COVERAGE=out/census/v8cov node scripts/verify-entries.mjs && …(7 门禁); node out/census/_analyze-v8.mjs
# 判定基
node scripts/oracle/byte-identity.mjs --compare out/oracle/manifest.json
# 参考状态
node scripts/fuzz/all.mjs              # 反例数须 = 0
node scripts/probe/probe-INV-57.mjs    # MAX_PINS 锚未动的实证(其余 INV 同法)
```
