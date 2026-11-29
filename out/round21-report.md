# Round 21 交付报告 — 复刻 Prompt 升级(R1)试点:四层结构 × 实弹对比 × 三态徽章 × MCP 接线

- 日期:2026-11-29
- 仓库:F:/ZCodeData/UIUX/uiux-atlas,基线 commit `50c2e57`(HEAD,即 R1 提交),上一提交 `8865d71`
- 取证纪律:**第五节全部计数为本会话实跑所得**;来自阶段备注的上一运行记录一律标注「备注记录」。本会话未执行的检查如实标「未复跑」。

---

## 一、四层结构设计与 slot-spring 原创示例

**结构(逐行实读)**

- 分流:`src/lib/prompt.ts:26` `if (schema.promptTemplate.scene)` 进入四层路径;缺失走 `buildLegacyPrompt`,prompt.ts:17-18、:32 注释明示「原实现逐字节保留,产物与升级前完全一致」。
- 场景段插在目标段之后:prompt.ts:241-244(实读注释「① 场景:目标段之后插入(scene 缺失时整条走 buildLegacyPrompt)」)。
- 参数快照:prompt.ts:219-230,快照每项附 `name/type/value`,number/dimension 附 `unit`,`effect` 取 `effectSummary(p.effect[locale])`(:227 实读)。
- `effectSummary`(prompt.ts:120-127):首句含数字只留首句;首句无数字补第二句(与备注记录口径一致)。
- 验收段:`compileBehaviorChecks`(prompt.ts:166-183)把 a11y/fallback 编译为 [RM]/[键盘]/[降级] 行为条目;visualChecks 可选段 :262-264;接口段 :277 起(`## 接口(Interface)`,含技术栈/RM 声明/Done when)。
- schema:`promptTemplate.scene` 为 `localizedText({zh,en}).optional()`(src/lib/schema.ts:77-78,注释「缺失合法,zod 须显式收编」);visualChecks/interface 同批收编。
- store 零改动:`git diff 8865d71..HEAD -- src/lib/store.ts` 输出 0 行;`serializeParamValue` 调用点实读 store.ts:77、:97。

**slot-spring 夹具与原创性(本会话实跑)**

- 夹具 `out/prompt-test/slot-spring.html` 实存(单文件零依赖);5 项正则检查本次逐项 HIT:弹簧参数 300/25/1、单一指示元素、radiogroup+aria-checked、RM 直落目标槽、六枚读数 chip。门禁口径:每夹具 ≥ min(5, 总项),满分挂「已验证」。
- 原创性复跑:`node F:/ZCodeData/UIUX/.scratch-check/scene-originality.mjs src/content/entries/motion/slot-spring/schema.json F:/ZCodeData/UIUX/.research-cache/uberdesigner` → **403 个 JSON 语料,en 106 窗 / zh 113 窗,命中 0,ORIGINALITY: PASS,exit 0**(与备注记录数字一致)。检测器负例对照(planted 12-gram 应检出)为备注记录,本会话未复跑。

---

## 二、试点 20 条与场景复核结论(含两条 en 侧终修)

- 提交内 motion schema 变更 21 个(`git diff --name-only 8865d71..HEAD -- "src/content/entries/motion/*/schema.json"` = 21):20 条试点补 `promptTemplate.interface` + slot-spring。初跑 verify-entries EXIT=1(20 条缺 interface)为备注记录;本会话为修复后复跑 EXIT=0。
- 实测覆盖(自写脚本 `F:/ZCodeData/UIUX/.scratch-report/count-coverage.mjs`,仓库外):全库 224 个 schema.json 中 **21 条同时具备 scene+interface,无「仅有 scene」残留**;10 类全部已有 promptTemplate(motion 43、components 37、materials 28、principles 19、styles 20、type 17、layout 16、dataviz 12、icons 12、color 20)。
- 条件断言在位:scripts/verify-entries.mjs:318-334(scene 存在才检:50–130 词含 CJK 逐字、≥1 数值、≥1 交互动词、scene→interface 联动);:168-169 注释明示全量铺开后改强制。

**两条 en 终修机检(本会话实跑,`F:/ZCodeData/UIUX/.scratch-report/en-scene-check.mjs` 直读 schema)**

| 条目 | 词数(50–130) | 数值 | 交互动词 | 12-gram 原创性 |
|---|---|---|---|---|
| motion/inertia-gesture | **113** ✓ | ✓ | grab/flick/press/drag | en 101 窗 / zh 107 窗,命中 0,PASS |
| motion/skeleton-loading | **105** ✓ | ✓ | click/switch/reload | en 97 窗 / zh 104 窗,命中 0,PASS |

- 数字回溯(本会话 grep 实证):inertia scene 引 0.8、700ms、bounceStiffness 500 / bounceDamping 10,schema/en.mdx/Demo 均可回溯;**FLICK_VELOCITY = 1500 具名在 demo/Demo.tsx,scene 文本只写「a fixed velocity」未引该数字**(备注按「FLICK_VELOCITY 1500 可回溯到 demo」理解成立,按「scene 内具名 1500」理解不成立,特此如实更正)。skeleton scene 引 1200ms、120°、1.8s、200ms 与 `cubic-bezier(0.2, 0, 0, 1)`(带空格写法),en.mdx 与 Demo.tsx 中逐字一致。
- zh↔en 逐句语义一致性、与 en.mdx/Demo.tsx 的逐行一致性:为上一运行(en 终修 lane)人工核对记录(备注记录),本会话仅做数字级回溯,未复做逐句比对。

---

## 三、新旧 prompt 实弹对比数据

**机制(实读 scripts/verify-prompt-test.mjs:12、:131-166)**:对照样本 = `git show HEAD:src/lib/prompt.ts` 经 `node --experimental-strip-types`(v22.14.0 内置能力,非新依赖)子进程生成 `out/prompt-test/old-sample.txt`;新版 = 工作区四层 `buildPrompt` 产物 `new-sample.txt`;两份同源(同一 slot-spring schema × 同一默认快照经 store.ts serializeParamValue 序列化 × locale zh × 无 entryUrl),对同一夹具 5 项逐项比对。每次脚本运行重新生成样本并重跑。

**备注记录(上一运行,改动未提交、HEAD=8865d71)**:旧版 4/5(命中率 0.8),MISS「六枚读数 chip」(旧产物无「六枚」计数契约);新版 5/5(1.0),scene 层「轨下六枚读数 chip 即时刷新」+ visualChecks「六枚 chip」使命中;old-sample 1287B(md5 61c352a9…)、new-sample 3693B(md5 79619450…),连续 3 轮 md5 逐字节一致;唯一改进项=六枚 chip 计数契约,其余 4 项旧版验收层已覆盖,无回退项。

**本会话实跑(HEAD=50c2e57,改动已入库)——对比不再自分辨,如实记录**:

- `git show HEAD:src/lib/prompt.ts` 现取到的已是四层版本(实测:HEAD 版含 `promptTemplate.scene` 2 处,8865d71 版 0 处)→ 旧样本=新样本:两文件 md5 同为 `79619450d3f8cfabce693656ec06c2e9`,均 3693B。
- comparison 输出 **old 5/5 = new 5/5**;`diff.improved/regressed/missedByBoth` 均空;唯一保留差异为 `rosterGaps`:t_peak 双侧均缺(report.json 实读)。
- 连带影响(如实):本次实跑重写了入库的 `out/prompt-test/old-sample.txt`(1287B→3693B)与 `report.json`(comparison 由 4/5-vs-5/5 变 5/5-vs-5/5,runAt=2026-11-29T02:07:56Z);工作树现存这 2 个 M 文件。备注中「4 个文件未跟踪」口径在 50c2e57 入库后已过时(现均为跟踪文件)。
- 结论:**判别性结果(0.8 vs 1.0)只在「HEAD 仍为旧实现」时成立**。要持续可复跑地保留该证据,应把脚本对照基线固定为 `8865d71`(或打 tag);否则 comparison 随提交失效。此为基线引用口径问题,非命中判定缺陷;本任务未改脚本。

---

## 四、三态徽章机制

- 消费链(逐行实读):`out/prompt-test/report.json`(verify-prompt-test 产出,本会话已重写)→ `src/lib/promptReport.ts readPromptReport` → `src/components/EntryDetail.astro:12`(import)、`:65`(`entryVerification(readPromptReport(), entryId)`)→ WorkbenchPanel 透传(`WorkbenchPanel.tsx:9` 三态注释)→ `PromptExport.tsx:63`(badgeLabel)、`:157-163`(已验证=夹具满分/验证中=在测未满分/未验证=没跑,不虚报)。
- 本次 `npx astro build` 后 grep 实证:dist/motion/slot-spring/index.html 渲染「已验证 5/5 · 2026-11-29」+ `data-state="verified"`;dist/en/motion/slot-spring/index.html「Verified 5/5 · 2026-11-29」;dist/styles/glassmorphism/index.html 保持「已验证 7/7 · 2026-11-29」基线不回归;无夹具条目如实「未验证」(toast-spring 实测)。
- 按钮文案逐字保留:zh 页「复制复刻 Prompt」×1、en 页「Copy replication prompt」(grep 实测);源 src/i18n/ui.ts:40、:256。
- MCP 接线实读:mcp/server.mjs:814 instructions 含 3 条端到端话术(①slot-spring → get_entry→build_prompt(stiffness 300/damping 25);②毛玻璃 → search_entries→build_prompt blur=30;③get_path(path-zero-to-glass) 沿途 get_entry+get_recommendations),全文无站内 URL 字样;scripts/test-mcp-server.mjs:127-132 断言 1d 在位。

---

## 五、门禁实测(计数以实跑为准)

以下 15 项均为本会话在 F:/ZCodeData/UIUX/uiux-atlas 下实跑,全部 exit 0:

| 命令 | 关键输出 |
|---|---|
| `node scripts/verify-prompt-test.mjs` | scriptPass **2/2**;verified **2**(glassmorphism 7/7 逐项 HIT + slot-spring 5/5 逐项 HIT)、verifying 0、unverified **222** 如实;comparison old **5/5** / new **5/5**(原因见三) |
| `node scripts/test-mcp-server.mjs` | **PASS 35/35 断言**(含新增 1d instructions 话术;1b 版本协商 2025-03-26;6b/6c/6d/7b/7c/9b-9d 关系层;10a-10c 未知 id isError;11/11b graph 缺失不静默降级) |
| `git -C … log --oneline -2` | `50c2e57`(R1 试点)、`8865d71`(fx 证据帧复拍) |
| `node scripts/verify-entries.mjs` | `{"expected":224,"found":224,"problems":0}` PASS |
| `node scripts/verify-dist.mjs` | `{"checked":508,"missing":0,"contentFails":0}`;25743 处站内地址均带 /uiux-atlas/ 前缀 |
| `node scripts/check-a11y-static.mjs` | 0 违规;恰一 h1 509/509;html lang 509/509 |
| `node scripts/check-relations.mjs` | 224 条目页 / 672 推荐 / 稀疏 0(curated 417、path-next 22、reverse 220、path 9、recipe 4;graph.json 567605B) |
| `node scripts/check-graph.mjs` | 37 项断言全过 |
| `node scripts/check-theme-contrast.mjs` | 12/12 配对达标(dark/light 各 6 对) |
| `node scripts/check-perf.mjs` | 6 关键页 / 36 项断言 / 0 失败 |
| `node scripts/check-layout.mjs` | 51/51 项 |
| `npx astro check` | 0 errors / 0 warnings / **24 hints**(备注记录 21,以本次实跑 24 为准) |
| `npx astro build` | **509 页 55.82s Complete**(备注记录 51.6s) |
| `node scripts/check-theme-fx.mjs` | 10 页全过(效果在画+主题翻转+RM 瞬时+液体模块/站点断言;证据重拍至 out/theme-fx-proof) |
| `node scripts/check-visual.mjs` | 11 页基线对比,变化像素 **0.000000%** ≤ 0.1% 阈值 |

**工作树副作用(如实)**:实跑重写了 `out/prompt-test/{old-sample.txt, report.json}` 与 `out/theme-fx-proof/` 下 28 个证据帧(均为跟踪文件,现呈 M;证据帧逐次像素微差与 8865d71 提交说明同性质,属复拍噪声,check-visual 站点基线 0 偏差未受影响)。无新增依赖;src/lib/store.ts、既有条目 MDX 正文与 demo 零改动。

---

## 六、无法机器验证项

1. **判定口径边界**:夹具检查是 prompt 层正则存在性——prompt 是复刻代理唯一信息源,缺失⇒复刻必缺(充分条件);命中仅表示有据可查,**不等于实跑 agent 必中**。本任务未做真实 agent 复刻实跑。
2. **t_peak 名册缺口(双侧)**:六枚读数名册中 t_peak 具名在新旧样本均缺(report.comparison.diff.rosterGaps 实读)。根因已定位:effectSummary(prompt.ts:120-127)首句含数字即截断——stiffness effect 首句「弹簧刚度 k(mass=1,ω₀=√k)。」含数字,携带 t_peak≈262ms 的第二句被截去;damping 首句「阻尼系数 c。」无数字故两句保留(schema effect 原文实读核对)。修复属 schema effect 文本/effectSummary 策略,与本任务「禁改既有逻辑」约束冲突,**未动**。
3. **zh↔en 逐句语义一致性、与 en.mdx/Demo.tsx 逐行一致性**:上一运行人工核对(备注记录);本会话仅数字级回溯,未复做逐句比对。
4. **原创性检测器负例对照**(planted 12-gram 应检出命中):备注记录,本会话未复跑。
5. **对比实验仅 zh locale 各一轮**;en 轮未跑(可经 generatePromptSamples 入参扩展,备注口径)。
6. **「剩余 194 条」与实测有出入**:实测 224 条中 21 条具备 scene+interface,余 **203** 条无 scene(224 条均已有 promptTemplate);备注口径 194(224−30)无法对应到当前树上实测的 30 条覆盖。如实存疑,建议以实测 203 为铺开基数。

---

## 七、全量铺开建议(剩余条目推进方式)

基于实测基数 203 条(224 − 21),10 类均已有 promptTemplate、缺 scene+interface:

1. **分批推进**:按类目分批(每批 ≤20 条,同试点规模),先小类试水(icons 12、dataviz 12、type 17),再大类(materials 28、components 37);每批完成即跑全门禁(verify-entries → verify-prompt-test → astro check → astro build → verify-dist),小步提交,保持工作树干净。
2. **文案口径复用试点**:scene/interface 逐条提炼自该条目自身 note/fallback/a11y/browserSupport,不含 done-when(prompt.ts:277 起自动追加 Done when 行);每条过 50–130 词(含 CJK 逐字)/≥1 数值/≥1 交互动词三检。
3. **机器护栏现成**:`F:/ZCodeData/UIUX/.scratch-check/scene-originality.mjs`(12 连续词滑窗,命中 0 才过,403 个 JSON 语料)逐条必跑;verify-entries.mjs:318-334 条件断言对新 scene 自动接管。
4. **铺开完成后收口**:把 verify-entries 条件断言改为强制(脚本 :168-169 注释已预留该口径)。
5. **夹具与徽章**:每类选代表条目追加 verify-prompt-test FIXTURES(≥ min(5, 总项) 满分才挂已验证);其余条目如实「未验证」,不虚报。
6. **随铺开一并处理**:① effectSummary/t_peak 名册缺口(见六-2);② 对比脚本对照基线固定为 8865d71 或打 tag(见三),保住 0.8-vs-1.0 判别证据的持续可复跑性;③ 如需 en 轮对比,扩展 generatePromptSamples 入参。
7. **MCP 侧无需再动**:instructions 端到端话术模式(get_entry→build_prompt)已由断言 1d 固定,新增类目沿用同一话术结构即可。

---

*本会话自建复跑工具(仓库外,未入库):`F:/ZCodeData/UIUX/.scratch-report/count-coverage.mjs`(scene/interface 覆盖计数)、`F:/ZCodeData/UIUX/.scratch-report/en-scene-check.mjs`(en 场景词数/数值/动词)。*
