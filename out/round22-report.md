# Round 22 交付报告 — R2 机制批:demo-kit 确定性演示基建 × 闲置自动导览 × 封闭技法词表与皮肤预设 × 列表搜索排序与 FAQ

- 日期:2026-11-29
- 仓库:F:/ZCodeData/UIUX/uiux-atlas,HEAD `dc536d9`(R2 提交,含 demo-kit/导览/词表/预设/搜索排序与 FAQ 及 README 校准),上一提交 `ecb968d`。本会话取证时工作树干净:`git status --short` = 0 行(素材所述并行批 schema.json 改动等已随提交入库)。
- 取证纪律:标注「**本会话实跑**」的均为 2026-11-29 当日在最终源码树复跑(附命令与关键输出);标注「**阶段记录**」的来自阶段备注(当时实跑);留档工件(out/demo-kit-proof/、out/demo-tour-proof/)逐文件实读核对。本会话未复跑的检查如实标「未复跑」。
- 约束底线(贯穿各阶段,阶段记录+提交佐证):**零新增依赖**(仅既有 react + devDeps puppeteer-core/pngjs);`src/lib/store.ts` 零改动(只 import);未改任何既有条目的 demo/MDX/schema.json 数据;「复制复刻 Prompt」/「Copy replication prompt」逐字未动;无新增站内地址(无需新增 withBase)。

---

## 一、demo-kit 设计与确定性证明

**架构(阶段记录)**:场景 = f(seed, step) 纯函数。mulberry32 派生流:粒子流种子 `imul(seed, 0x9E3779B1) ^ imul(i+1, 0x85EBCA6B)`,波形层 `seed ^ (0x51ed270b + L)`;固定步长 16.67ms 累加器(Gaffer On Games *Fix Your Timestep* 配方:余数滚入、后台返回单帧补步 ≤5 防螺旋);全站单例 rAF(引用计数,最后一只时钟 retire)。状态分离:播放态(play/step/speed 档外瞬态)归 `useDemoClock`,seed/speed/particles/ghosts/waves 五参数归条目 store(prompt 快照数值 = 真实实现)。共享件 barrel 出口:`mulberry32 / DemoClock / useDemoClock / usePrefersReducedMotion / DemoControlBar / canvasRecordingSupport / recordCanvasToWebm / downloadBlob`,后续条目仅需 import `src/lib/demo-kit/`。

**确定性证明(本会话实跑 `node scripts/check-demo-kit.mjs` → PASS,exit 0)**

- 两次完全独立的 Edge headless 会话(各自全新临时 profile、进程级重启)打开 `dist/motion/demo-clock/`,同 seed 2026、同 scrub 落点(step 24/96/168),逐帧比对阈值 exact=0:三帧 **diff 0/291600px** 全过。
- sha256 本会话复算(`sha256sum`):run-1 与 run-2 三对逐字节相同——step-24 `ed0cf6fd…`、step-96 `e12009f3…`、step-168 `c3c370bf…`,与阶段记录终版 hash 及留档 PNG 完全一致;不同 seed(4321 vs 2026)同 step-96 **diff 14403/291600px**(期望 >0),证明 seed 真实驱动场景。
- 留档实读 `out/demo-kit-proof/proof-summary.json`:compares 四条(step-24/96/168 exact diff 0,seed-b-96 diff 14403 + expectDifferent)与上述吻合;证据帧 run-1/run-2 各三帧 + run-1-seed-b-96.png 在档。

**真实 UI 交互断言(本会话实跑输出,均为真实 DOM 事件驱动)**:C1 RM 下初始暂停(aria-pressed=false);C2 点播放 700ms 窗口 step 0→41 / 0→42(两会话各自实测);C3 暂停后冻结(两次读数一致);C4 scrub 024/096/168 读数逐字吻合。D1 captureStream+MediaRecorder 可用时 REC 按钮在场;D2 点真实 REC 按钮 → 拦截 `a[download]` 捕获 blob → `demo-clock-seed2026.webm` 实测 **2,499,372 bytes**。

**webm 导出**:`captureStream(60)` + MediaRecorder 按 vp9→vp8→裸 webm 的 `isTypeSupported` 降级链,8Mbps / 250ms 分片。实测字节数逐次浮动:阶段记录 2,296,169(更前一轮 2,114,382)、留档 proof-summary 2,439,176、本会话复跑 2,499,372——实时录制帧间距随真实时序浮动,**确定性承诺只覆盖渲染路径**(条目正文已如实声明)。headless Edge 支持 MediaRecorder,故「不支持时 REC 整体隐藏」的降级分支以 `canvasRecordingSupport` 探测函数 + D1 断言在场覆盖,缺席路径未在本机实测(见第七节)。

**排查记录(阶段记录,三处首跑失败均已修复)**:① hook 未同步 step 镜像;② Windows 下 Edge profile 句柄延迟释放致 `rmSync` EBUSY;③ 元素截图默认全页捕获路径把吸顶页头渲染进裁剪区。修复:截图协议改为固定 scrollY + 每帧前遮挡守卫 + 视口相对 clip + `captureBeyondViewport:false`。Edge 缺失时的 SKIP 放行分支(`ATLAS_ALLOW_NO_BROWSER=1`)按 check:visual 同约定实现,本机装有 Edge 未实际触发。

**无障碍与条目接入(阶段记录)**:canvas `role=img` 静态 aria-label + sr-only 机制描述;控制条 `role=group`;step 读数 tabular-nums 且 aria-hidden 防 double-announce。demo-clock 条目按 R1 新规范自带 promptTemplate.scene(zh 107 词 / en 87 词,门禁口径 50–130 内,含数值与交互动词)+ visualChecks + acceptance + interface(栈声明 + JS 禁用/RM 降级);schema 星级 ★★、system web-std;verify-entries motion 注释 43→44(本会话实跑 verify-entries 见第五节,`{"found":225}` 含 demo-clock)。

## 二、闲置自动导览的行为时序与降级

**机制(阶段记录 + 本会话实读)**:`src/lib/demo-tour.ts` 的 DemoTour + `getEntryTour(entryId)` 注册表(纯新增共享件);DemoStage 挂载 effect 把演示区交给 `tour.attach` 做 IntersectionObserver 门控——本会话实读 `src/components/DemoStage.tsx:61-69`:`const tour = getEntryTour(entryId, schema); tour.attach(el); // IO 门控目标 = 演示区本体(不在视口内不自播)`,卸载 `tour.detach()`;ParamPanel 消费状态渲染标记。

**行为设计(阶段记录)**:巡游只动参数值——逐个 dimension/number 滑杆型参数沿「巡游前值 → 量程 75% 吸附点位(撞值退 25%)→ 回位」滑行(单段 1.1s easeInOutCubic + 350ms 停留,rAF 驱动),写值一律 `store.set`,与手动拖杆完全同通道(滑杆/数值框/迷你刻度条同步动),不模拟鼠标指针;enum/color/bezier/shadow 型不参与;单程设计,全部参数走一遍即 done,不无限循环。

**时序实测**:闲置阈值 `TOUR_IDLE_MS=4000ms` 自 `tour.attach`(水合)起算,attach 约早于 networkidle 就绪 0.6s,即 4s 阈值准时。阶段记录 onset=3372ms/3307ms;**本会话实跑** `node scripts/check-demo-tour.mjs` → PASS,exit 0:normal 场景 onset=**3338ms**、keydown 场景 onset=**3378ms**,「等待 6 秒断言导览态」均 PASS(6s 整点 `data-tour-active="true"`,state=active)。

**击杀实测(本会话实跑)**:pointerdown(真实 CDP 鼠标落演示区空白)停止延迟 **2ms**;keydown(真实 Shift 键位)停止延迟 **1ms**(阶段记录 2ms;均远小于 300ms 停止延迟预算);停后滑杆瞬时回位巡游前基线 `[2026, 48, 4, 2] → [2026, 48, 4, 2]`(瞬时 set,无收尾动画);击杀后静置 5s(> 4s 阈值)不再自启,state 恒 killed——本页永久直到刷新。巡游在动实证:10 次采样出现 **12 个互异滑杆值**(非摆设标记)。巡游中任何非本模块 `store.set`(用户手动调参)同样立即 kill 且绝不覆盖用户改过的值(残余回位只动「仍等于本模块最后写入」的参数)。

**标记名(阶段记录)**:`.param-panel[data-tour-active="true"]` 仅巡游中存在;`.param-panel[data-tour-state]` ∈ idle|waiting|active|done|stopped|killed|reduced;`.param-tour-note[data-tour-note]` 为 RM 静态说明行。

**RM 降级(本会话实跑)**:matchMedia reduce 即全停且粘滞(本页不再自启);说明行「自动导览已在减少动态效果下停用」/ en「Auto-tour is disabled under reduced motion」为 SSR 直出静态、显隐纯 CSS 媒体查询(禁 JS 也在)。实测:reduce 下观察 8.5s states=[reduced] 永不 active(T5)、说明行 display=block 逐字命中(T6)、zh/en 产物 HTML 实读均含标记与逐字文案(S4 三条 PASS)。

**其他降级(阶段记录)**:IntersectionObserver/matchMedia 不可用 → 永不自播(fail-closed);演示区滚出视口 → waiting 撤计时 / active 立即停(stopped,不再自启);无 JS → 机制整体不存在,手动调参不受影响;巡游中 aria-live 暂转 off 防 polite 区逐帧抖动,手动路径 polite 不变;无滑杆型参数的条目永不起播。

**门禁(本会话实跑 + 留档实读)**:`package.json:21-22` 在册 `"check:demo-kit"` / `"check:demo-tour"`;`scripts/check-demo-tour.mjs` 零新依赖(仅既有 puppeteer-core;Edge spawn + DevToolsActivePort 与 check-demo-kit 同源)。本会话复跑输出 **13 条 [PASS]** 断言(S4×3 + T1 6s 导览态 + T2 巡游在动 + T3 pointerdown 击杀×3 + T4 keydown 击杀×3 + T5 reduce 永不启动 + T6 RM 说明行);阶段备注口径为「14 项断言」,差异为断言行计数口径,不影响结论,如实记录。留档 `out/demo-tour-proof/proof-summary.json` 实读:normal onset 3400ms / activeAt6s true / pointerStopLatencyMs 2 / noRestartAfterKill true / stateAfterObserve killed;keydown onset 3416ms / stop 0ms;reduce 8.5s states=[reduced] everActive false + 说明行逐字——留档为阶段当时一次运行,毫秒级数值与本会话复跑略有出入,均在预算内。证据帧(tour-active-panel/viewport、after-pointerdown-panel、keydown-stop-panel、reduce-note-panel)在档。

## 三、封闭技法词表(数量/来源/消费点)与皮肤预设机制

**词表(阶段记录 + 本会话自检佐证)**:`src/data/techniques.ts` 封闭枚举 **196 条**(id+zh+en,TECHNIQUES 常量 + Technique/TechniqueId 类型 + isTechniqueId/techniqueName 助手),处于 100–200 区间且无重复 id。来源:临时脚本(系统临时目录 mktemp,不入仓库,已清理)扫描全部 225 条条目 → schema.json aliases 833 个 + name/nameZh 全量 + MDX h2/h3(h2 实测全站模板化四节标题仅 14 种、h3=0,无技法区分度,故技法信号以 aliases/name 为主,h2/h3 仅贡献模板词并已剔除);人工校订归并同义词(如 Contact Shadow/AO、Frosted Glass/毛玻璃),剔除纯组件名与重叠词条(grid-lanes⊂masonry、page-transition-patterns⊂view-transitions 等 5 处收窄)。本会话实跑 verify-entries 自检行:「techniques vocabulary: 196 ids parsed from src/data/techniques.ts (closed 100–200, uniqueness enforced)」。

**消费点 9 处(阶段记录)**:

1. `types.ts`:EntrySchema 增可选 `techniques?: string[]` 与 `presets?: EntryPreset[]`({name:{zh,en}, values})。
2. `schema.ts` zod:techniques 逐值 `refine(isTechniqueId)` 非法值构建期拒收;presets 结构收编(zod 默认剥键须显式)。阶段实测负例:临时条目 astro sync → 「techniques.0: unknown technique id — must be a closed-vocabulary id from src/data/techniques.ts」精确拒收,合法值通过,临时条目已删(未复跑,临时件不留存)。
3. `verify-entries.mjs`:词表解析自检 + 条目级 techniques 值命中词表校验(非法报错)+ presets values 键命中本条目 params 校验、预设名去重;一切计数同源直算。
4. `metas.ts`:listEntryMetas 构建期内联 paramCount/presetCount(同源直算)、techniques 透传、verification(读 out/prompt-test/report.json,缺记录如实 unverified)。
5. FilterBar 第三过滤维「按技法/By technique」原生下拉(196 条超 chip 行容量):选项 = 本分类实际命中项+计数(词表序,零值不出现),持久化并入 `?technique=` URL 参数 + sessionStorage;无数据时自然空转只剩「全部」不报错。
6. `prompt.ts`:schema.techniques 非空时两路径(legacy 在验收要点后/CSS 映射前,scene 在 CSS 映射后/接口前)附「## 技法清单(Techniques)」段,双语行「- 毛玻璃 (glassmorphism)」;缺失/为空整段跳过,非法 id 防御性跳过。导入用相对显式 `.ts` 扩展(本模块被 verify-prompt-test 以 `node --experimental-strip-types` 直采,@/ 别名与无扩展名值导入会 ERR_MODULE_NOT_FOUND;astro base 已开 allowImportingTsExtensions)。
7. `src/lib/presets.ts`:`applyPreset`(先复位官方默认再逐键经 store.set 既有单通道写值——store.ts 零改动;色彩值与参数 format 同形,即 check-theme-contrast 同源 oklch 数学可校验形态;越界/形状不符防御性收敛或跳过)+ `presetSnapshot`(官方默认+预设覆盖的确定性快照,同预设恒同文)。WorkbenchPanel 渲染预设 chip 行(点击整组应用,dirty 时取消高亮不虚报 aria-pressed);PromptExport 支持「按预设产出 N+1 篇」(默认篇 = 当前调节实时快照,行为不变;每预设一篇确定性快照),复制/查看/v0 均作用于当前选中篇。
8. EntryCard 微元数据徽章「N 参数 · N 预设 · 已验证/验证中/未验证」(mono tabular-nums,title 带数据源说明)。
9. llms.txt 条目行有 techniques 则附「 | techniques: id1,id2」,无则省略。

**数据零填充(约束)**:遵循机制与数据分离,225 条条目的 techniques/presets 数据一字未动(schema.json 未改),机制就绪待下一批填充。dist 抽查(阶段记录):styles 分类页徽章 ×20(19 未验证 + 1 已验证,与 report.json verified=slot-spring/glassmorphism 一致,0 预设如实显示);「按技法/By technique」已渲染;llms.txt 格式不变。

## 四、列表搜索排序与 FAQ

**搜索(FilterBar.tsx,阶段记录)**:关键词匹配 slug/id、name+nameZh 双语名、aliases、tagline 双语;trim + 大小写不敏感子串;命中层级 名称与 id=3 > 别名=2 > 简介=1;与既有 体系/星级/技法 三维 AND 组合;components 分组页在各 .entry-grid 组内重排、分组结构不动,被过滤隐藏卡同步参与排序,默认态零 DOM 操作。

**排序**:相关度 = 默认(无关键词保持站内策展序;有关键词按命中层级降序、同层策展序);名称 = 本站语言 localeCompare;星级 = 3→1 降序;同值一律回退策展序。持久化沿用既有双层机制扩展:URL `?q=` 与 `?sort=`(replaceState 不入栈,sort 白名单校验非法回退)+ sessionStorage 按页面路径。

**支撑改造(阶段记录 + 本会话实读)**:EntryMeta 增必需 aliases 字段(schema 同源透传,唯一构造点 listEntryMetas;types.ts、metas.ts);`src/i18n/ui.ts` zh/en 同键新增 list.filterSearch/filterSearchPlaceholder/filterSort/sortRelevance/sortName/sortStar 与 entry.faqHeading/faqQ1-4/faqA1-4。主按钮文案本会话实读:`src/i18n/ui.ts:53`「复制复刻 Prompt」、`:309`「Copy replication prompt」逐字在位(阶段记录 grep 为 ui.ts:40,258——行号后移系 FAQ 新键插入所致,字符串内容未动)。

**PromptExport FAQ(阶段记录)**:prompt-box 尾部原生 details/summary 折叠区(零 JS、RM 天然安全),四问双语如实口径:为什么用 prompt 复刻 / 复刻不像怎么办(数值易被 agent 改写、验收要点当核对清单、分享参数链接回站对照)/ 参数与 prompt 的实时快照关系(先调参再复制;预设篇确定性快照)/「未验证」= 未跑复刻夹具、不代表效果差(与三态徽章同口径)。docs 侧:docs/liquid-theme.md 仅覆盖液体主题模块与本批无关(不适用),故新增 `docs/faq.md` 记录搜索/排序语义、FAQ 措辞契约与延后项。

**回归(阶段记录)**:一次性真浏览器回归(临时脚本置于 TEMP 不入库,零依赖):dist 产物 + headless Edge **39/39 PASS**——含既有体系/星级过滤与 AND 组合(apple=1、apple∩star3=spatial-ui、回全部=20)、搜索四字段各路径(glass 命中 4、GLASS 同 4、别名-only 词命中 bento-grid、nameZh 词命中 glassmorphism)、不相交词空态文案、URL q/sort 持久化+重载恢复、三种排序 DOM 重排与还原、components 分组页组内排序、条目页 FAQ 默认收起/展开/四问/未验证如实措辞、en 站英文选项与逐字按钮文案。

## 五、门禁实测

**本会话实跑(2026-11-29,HEAD=dc536d9,最终源码树,每条附命令与关键输出)**

| 门禁 | 命令 | 结果 |
|---|---|---|
| 条目清单+词表 | `node scripts/verify-entries.mjs` | **PASS exit 0**,`{"expected":225,"found":225,"techniquesVocab":196,"problems":0,"notices":102}`;notices=102 即试点期信息性提示(101 条「scene present but promptTemplate.interface missing」+ 1 条 soft-glow-glass scene.zh 词数 138 出 50–130),逐条列举与素材口径一致 |
| demo-kit 确定性 | `node scripts/check-demo-kit.mjs` | **PASS exit 0**:两会话逐帧 diff 0/291600×3(exact=0)、seed-b 14403px、C1–C4/D1/D2 全过、webm 2,499,372B |
| 闲置导览 | `node scripts/check-demo-tour.mjs` | **PASS exit 0**:S4×3 + T1–T6 全过(输出 13 条 [PASS];阶段口径 14 项为计数口径差异),onset 3338/3378ms、击杀 ≤2ms、reduce 永不启 |
| HTML 字节预算 | `node scripts/check-perf.mjs` | **PASS exit 0**:6 关键页 / 36 断言 / 0 失败。与阶段记录 R2-1「4 个 HTML 字节预算超限」相比已收敛——预算已按脚本头部「本轮实测×1.1 重锚+日期注释」协议重锚(zh 首页 46,172B / en 首页 46,631B / styles zh 63,419B / en 64,935B / glassmorphism zh 86,183B / en 83,877B)。R2-5 阶段记录:styles 两档超出主因为先行未提交批次累计约 +6.8KB(R1 验证徽章/四层 prompt、R2-3 techniques props、R2-4 微元数据/预设标记),本批仅 +2.9KB(搜索/排序控件 547B + aliases 岛屿 props 2,388B),islandCap 未动 |
| 类型检查 | `pnpm exec astro check` | **0 errors / 0 warnings / 24 hints**(345 files;阶段记录 342/343 files 为各阶段时点,文件数随批次增长) |
| dist 校验 | `node scripts/verify-dist.mjs` | **PASS**:510 页 0 missing 0 contentFails;25,847 处站内地址全带 /uiux-atlas/ 前缀,0 种取值漏网 |
| 关系面板 | `node scripts/check-relations.mjs` | **PASS**:225 张条目页/面板全满、推荐 675=225×3、稀疏 0 |
| 图谱交互 | `node scripts/check-graph.mjs` | **PASS**:37 项断言全部通过 |

**阶段记录(素材,本会话未复跑,如实转录)**

- `astro build`(清 dist 后)→ 511 页 Complete(多阶段复跑一致)。
- check-theme-contrast 12/12;check-layout 51/51;check-a11y-static 0 违规;verify-prompt-test PASS 且 comparison.ran=true(旧 5/5 = 新 5/5,证明无 techniques 条目产物逐字节兼容);test-mcp-server 35/35;verify-registry 37 items;check-theme-fx 10 页;check-visual 11/11 页全过现行基线(motion 分类页 448px=新卡片、graph 页 729px=第 225 节点,均 <0.1% 阈值,基线无需重建)。
- 试点期降级披露(两次 escalate 批准):动手前工作树已报红 101 条 scene 缺 interface + soft-glow-glass 词数 138>130(均来自工作树中前序 R1 scene 铺开半成品),经批准在 verify-entries.mjs 将这两类从 problems 降为 console.warn 试点期信息性提示(注释写明「scene 全量覆盖先行,interface 逐条补齐另行推进;全量铺开后恢复严格断言」),未改任何条目 schema.json 数据。R2-1 期间并行批写入时点 problems 曾自 320 收敛至 215(时点性数据,现树 problems=0)。
- 渐进接入纪律:本批未改任何既有条目 demo/MDX/schema.json;既有 224 条 demo 零回归(check-visual 11 页含 6 张样张条目页逐像素 PASS 即证据)。并行批期间 dist 曾被清空/删除各一次,均以相同源码重建并复跑门禁通过(过程性事件)。
- git 实证:`git log --oneline -2` = `dc536d9`(R2)/ `ecb968d`(round23 报告归档)——本会话实跑与素材一致;当前工作树 0 个未提交变更。

## 六、数据填充延后项清单(如实)

1. **techniques[] 逐条标注**:225 条条目 schema.json 的 techniques 数组逐条标注,值须命中 196 条封闭词表(构建期 zod refine 已可拒收非法值)。
2. **presets 数据填充**:参数皮肤预设——命名双语 + values 键须命中本条目 params 名(校验已在 verify-entries 就位)。
3. **铺开后验收(机制已就绪且各自实测可运转,待数据点亮)**:FilterBar 技法维亮起、EntryCard 徽章预设数非零、PromptExport 出现 N+1 篇切换、llms.txt 出现 techniques 后缀。
4. **前序批次遗留(R1 全量批次负责)**:101 条 scene 缺 promptTemplate.interface、soft-glow-glass scene.zh 词数 138 → 收口进 50–130;两项收口完成后,verify-entries 试点期 console.warn 降级应恢复严格断言(脚本注释已预留口径)。

## 七、无法机器验证项(如实)

1. **MediaRecorder 缺席路径**:本机 headless Edge 支持 MediaRecorder,「不支持时 REC 整体隐藏」降级仅以 canvasRecordingSupport 探测函数与 D1 在场断言覆盖,缺席行为未实测。
2. **ATLAS_ALLOW_NO_BROWSER=1 SKIP 放行分支**:按 check:visual 同约定实现,本机装有 Edge,未实际触发。
3. **一次性临时验证不可重放**:R2-5 真浏览器 39/39 回归(临时脚本置系统 TEMP 不入库)与 R2-3 zod 负例(临时条目 astro sync,验证后已删)均仅存阶段记录,本会话无法重放。
4. **时点性数据不可复现**:并行批写入期间 problems 320→215 收敛轨迹、前两轮 webm 字节数(2,114,382 / 2,296,169 / 留档 2,439,176)、素材所述 onset 3372/3307ms 等,均为当时一次运行记录;当前树复跑值已各自如实记录(onset 3338/3378ms、webm 2,499,372B)。实时录制与时序量逐次浮动属预期,非缺陷。
5. **dist 外部删除事件**:阶段记录期间 dist 曾被仓库外进程清空/删除(18:12 构建通过后消失,18:14 以相同源码重建),过程性事件无法事后机器复验,以当时复跑结果为准。
6. **完整禁 JS 全流程**:无 JS 降级仅以 SSR 直出静态标记/说明行在场断言(S4)覆盖,禁 JS 下的完整交互流程未在门禁实测(机制层面该场景导览整体不存在,手动调参路径与无导览时相同)。
7. **check-demo-tour 断言计数口径**:阶段备注称 14 项,本会话复跑输出 13 条 [PASS] 行(全部通过);差异为断言行计数口径,如实记录,未影响结论。

## 八、后续建议(≤3 条)

1. **数据填充批次按第六节清单推进**:225 条 techniques[] + presets 数据逐条填充,铺开并收口 101 条 interface 与 soft-glow-glass 词数后,把 verify-entries 试点期 console.warn 降级恢复为严格断言(脚本注释已预留口径),小批提交保持工作树干净。
2. **perf 预算治理制度化**:重锚后每批以「实测×1.1」协议随批复核并写明归因;新增字节优先从先行批次回收(styles 分类页归因显示先行批次累计约 +6.8KB 为当前主要体积源),避免连续批次被动重锚。
3. **demo-kit 扩面与降级路径实测**:既有 224 条按类目分批接入(barrel 出口即插即用,确定性/交互/录制门禁基建就绪);接入时优先在无浏览器 CI 环境实测 ATLAS_ALLOW_NO_BROWSER 与 MediaRecorder 缺席两条未验证降级路径(第七节 1、2)。

---

*留档工件:out/demo-kit-proof/(7 帧证据 PNG + 2 个 webm + proof-summary.json)、out/demo-tour-proof/(5 帧证据 PNG + proof-summary.json)。本会话实跑命令与输出摘要均见第五节表格;sha256 复算、DemoStage.tsx / src/i18n/ui.ts / package.json 行位实读见第一、二、四节。*
