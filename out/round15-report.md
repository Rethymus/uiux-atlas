# Round 15 报告:V6(AI 界面域 · 设计配方层 · 视觉回归门禁)

> 撰写时点:2026-11-26。**本会话实读**:`out/design-study/15-ai-interfaces.md`(全文 323 行)、`out/design-study/16-composition-recipes.md`(全文 317 行)、`out/recipes-manifest.json`(工作区版,8 项)、`git -C uiux-atlas diff --stat HEAD`(24 files,+693/−155)+ `git status --short`(未跟踪:6 个 AI 条目四件套、recipes 层全套、`scripts/check-visual.mjs`、`docs/visual-baseline/`、`docs/screenshots/audit-r3/` 11 张、`out/visual-proof/`、atlas 版 manifest)、`docs/design-spec.md` v2.6.3 版本行(diff)、`scripts/check-visual.mjs`(头注释 80 行 + PAGES/VIEWPORT/SETTLE_MS 实查)、`src/lib/types.ts:21-29`、`src/data/recipes.ts`(id 行 139–502、status 行、RECIPE_IDS 断言 106–115)、`scripts/generate-registry.mjs`/`verify-registry.mjs` 硬编码行、工作流定义 `.zcode/workflow-drafts/UIUX图集V6配方层与AI界面域.dwf.ts`(全文 429 行)、`out/round13/14-report.md`(批判轮次口径)。**§六全部命令与计数为本会话实跑**,退出码为去管道后的真实退出码。

## 一、双路研究结论摘要

**15 号《AI 时代界面范式专项》**(服务「前端部件」AI 界面子分组;方法:一手来源优先,官方文档 + 开源仓库源码逐文件核读,无法核验子项显式标注「未证实」):六节结论——①流式渲染:Streamdown/remend 对未闭合语法自愈(粗斜体/行内码/公式补闭合、半截链接走 `streamdown:incomplete-link` 占位协议)、块级记忆化只重渲生长块;光标 caret `block|circle` 仅最后一条 assistant 消息显示;锁底用 use-stick-to-bottom(无防抖判滚、上滚即打断);两级节流 = 服务端 smoothStream 10ms(CJK 明确建议 Intl.Segmenter)+ 客户端 useChat throttle 50ms。②生成式 UI:工具↔组件显式映射(AI SDK)+ 7 态工具徽章(Chat SDK tool.tsx:Pending/Running/Completed/Denied/Error/Awaiting Approval/Responded);白名单是唯一安全边界——渲染权永远在宿主。③思考指示器:NN/g 0.1/1/10s 三限定形态(shimmer 官方默认 2s;reasoning 完成后 1000ms 自动收起、回显「Thought for N seconds」)。④建议 chips:官方默认点击即发送;数量上限/防抖均未证实(官方示例 3–8 条)。⑤流式表格:官方仅保证块级 memo,行级渐进与列宽稳定未证实。⑥安全态:Anthropic 拒答 = 200 + `stop_reason:"refusal"`、explanation「展示不解析」、流中拒答丢弃半截;Citations API `cited_text` 不计 token;OpenAI `url_citation` 字符区间;Streamdown 安全四闸 + 跳转前弹窗展示完整 URL。附 6 组部件参数化建议、10 条签名巧思、8 条未证实清单。

**16 号《设计系统「组合配方」专项》**(服务 /recipes/ 配方层;方法:多引擎检索 + Apple/AntV 官方 `.md`、AntV `llms.txt` 端点直抓 + URL 状态码逐一探测):组合层现状六体系已核验——Apple Patterns 23 模式、Ant「设计模式」10 原则 + 页面级模板(列表/表单/结果/异常/空状态)+ ProComponents、TDesign 全数值布局/动效(桌面=移动×2 感知恒常性公式)+ Starter、Arco 物料六模板(含 Block 区块粒度)、Semi 11 类模板、M3 组合指导重组(canonical-examples + M3 Expressive 弹簧物理)。8 份配方逐份官方依据(§7)+ 10 条巧思(材质管氛围/状态透明度乘法系统/阴影=海拔语义/骨架=布局预告片/步条=承诺清单/吐司栈=状态机/命令面板=搜索×浮层×焦点陷阱/视差=减动效手段/图表也有海拔)+ 12 项未证实清单(bento grid、命令面板组件、极光渐变、摇晃衰减等四家均无官方规范)。

## 二、第三轮视觉批判与精修落点

**三路评审**(工作流定义 `.dwf.ts:147-185`):①视觉评审·桌面深浅 7 张(audit-r3 的 dark-home/cat-components/entry-command-palette/entry-easing-math/cat-icons + light-home/light-entry-command-palette);②视觉评审·移动端与特殊页 4 张(mobile-home-light-360/mobile-entry-dark-360/dark-trends/dark-404);③视觉评审·V5 精修回归——audit-r2 与 audit-r3 同名 4 对(dark-home/dark-trends/dark-404/mobile-entry-dark)逐项给「已生效/未生效/新回归/无法回归判定」。audit-r3 共 11 张已入库(`docs/screenshots/audit-r3/`,本会话 ls 实数)。

**如实说明**:三路批判清单原件(items+praised)经工作流会话内传递、**未落盘**(与 round13 情形相同),总项数/high 计数/praised 原文无法从磁盘复核。落盘可复核的精修对照 = `docs/design-spec.md` v2.6.3 版本行(其内部标注「视觉精修 R4/round27 三路批判 vd/VR3 全量实施」,与工作流「第三轮」同物):**vd-01…vd-10(桌面深浅路)+ VR3-01…VR3-07(移动端与特殊页路)= 17 项落地**,即:

- **vd 路(10 项)**:vd-01 孤卡横排——components 子分组组内条目 %3==1 时末卡 `.entry-card--wide`(仅 3 列档视口生效);vd-02 easing-math 曲线图补 y=0.5 中线虚线 + 1/0 角标;vd-03 首页 bento 跨行格补分类 tagline(`home.bentoNote`,≥900);vd-04 Bezier 预设 chips 与 `param.default` 同值去重;vd-05 条目头 aliases 与导语间距 `--space-1→--space-3` + letter-spacing 0.02em;vd-06 浅色 bento 预览权重再拉平(`--cat` 16%→28%、radial 60%/45%);vd-07 深色 hero 补低强度氛围光(双 radial α≤5%,不违反全屏 aurora 禁令);vd-08 `.bezier-svg` overflow:visible(句柄圆心被裁切修复,high);vd-09 cmdk 分类点 7→8px + 分类名着 `var(--cat)` 双编码;vd-10 easing-math viewBox 300×220→680×300(非等比拉伸收敛 ≈1.1)。
- **VR3 路(7 项)**:VR3-01/R3-01 slot-spring `.sl-stage` ≤900 改 static + 平台铭牌 `--plate-h: 40px`(high,<640 首屏控件不再被裁);vr3-02 条目头导语解除 2 行 clamp(aliases 全值挂 title);VR3-03 404 页 main 垂直居中 + `nf-code` 提到 `--step-4`;VR3-04 趋势页补 `activeNav="resources"`;VR3-05 hero h1 `text-wrap: balance`;VR3-06 `.section-title` 全站提档 `--step--1/--text-faint`→`--step-1/--text-dim`;VR3-07 <640 首页 CTA 规格降档。
- 第三路回归对照的逐项判定原文无磁盘文件(仅截图两代入库可目视复核);v2.6.3 自述「复制复刻 Prompt」双语文案逐字未动,astro check/build/check:contrast/check:perf/check:layout 复跑通过——本会话 §六亦全部实跑复证。

## 三、AI 界面 6 条清单

分类 components、子分组 `ai`(`src/lib/types.ts:28`,`{ id: "ai", zh: "AI 界面", en: "AI Interfaces" }` 置于 other 之后);四件套齐(schema.json + Demo.tsx + zh/en MDX),盘上 schema 实查(category/subgroup/nameZh/star/sources 数):

| slug | nameZh | star | sources |
|---|---|---|---|
| ai-streaming-response | AI 流式响应 | 3 | 9 |
| ai-generative-ui | 生成式 UI | 3 | 5 |
| ai-thinking-indicator | AI 思考中指示器 | 3 | 7 |
| ai-suggestion-chips | AI 建议操作 Chips | 3 | 4 |
| ai-streaming-table | AI 流式表格 | 3 | 4 |
| ai-answer-states | AI 回答安全态 | 3 | 8 |

如实备注:工作流映射文中三处 nameZh(「AI 思考指示器/建议操作 Chips/流式表格」)与盘上值略有出入,以盘上 schema 为准(表即盘上值);六条 star 盘上均为 3(工作流文本曾写 ★★ ×3,亦以盘上为准)。verify-entries 实测 components 37/37(31+6),总数 200/200。

## 四、配方层架构与 8 份配方清单

**架构**(全部实查):`src/data/recipes.ts` 类型化注册表——`Recipe{ id, nameZh, name, tagline:{zh,en}, combines:[{category,slug}](指向既有条目), rationale:{zh,en}(引 16 号调研含官方 URL), demo, promptSeeds:{goal, acceptance}(双语)}`;8 份全 `status:"published"`(recipes.ts:142–505),发布清单 RECIPE_IDS 与 getStaticPaths/sitemap/llms.txt 同源(:119),内置 status↔清单双向一致性断言(:106–115);demo 组件 `src/components/recipes/` 8 个 + 共享壳 `RecipesDetail.astro` + 组合式 Prompt 导出 `RecipePromptExport.tsx`;路由 `src/pages/recipes.astro` + `recipes/[id].astro` 及 en 镜像;`src/lib/recipePrompt.ts` 组合式复刻 Prompt(目标=多组件方案→参数快照(各条目官方默认)→验收要点(逐组件),不改动 `src/lib/prompt.ts`);Base.astro 导航/页脚/首页入口行;sitemap.xml.ts + llms.txt.ts 接线;verify-dist 按 `out/recipes-manifest.json` 校验配方页(列表 ×2 + 详情 ×2×8 = 18 张新页)。构建实测 dist 出现 `recipes/`、`en/recipes/` 各 8 详情页 + 列表页,列表页 8 条卡链接实查齐(445 页口径 = 415 + 18 配方页 + 12 AI 条目双语页)。

**8 份配方**(id · nameZh · combines,manifest/recipes.ts 一致):

| id | nameZh | combines |
|---|---|---|
| glass-card-pro | 玻璃卡片·完整版 | glassmorphism + m3-state-layers + theme-shadow + press-feedback |
| dashboard-tile | 仪表盘数据卡 | bento-grid + dataviz-dashboard-density + skeleton-loading + magnetic-hover |
| segmented-form-flow | 分段表单流 | stepper + m3-state-layers + toast-spring + keyboard-navigation |
| command-surface | 命令操作面 | command-palette + overlay-entrance + keyboard-navigation |
| media-hero | 媒体头图叙事 | parallax + kinetic-typography + aurora-gradient |
| notification-stack | 通知栈 | toast-spring + progress-motion + shake-decay |
| onboarding-journey | 首启引导 | choreography + empty + goal-gradient |
| analytics-table | 数据分析表盘 | table + dataviz-chart-axes + dataviz-tooltip-legend + small-multiples |

**Manifest 口径如实**:双份 manifest 不同步——工作区版 `out/recipes-manifest.json`(本报告 §首所读)8 项全 published、rationale 全量;**atlas 版 `uiux-atlas/out/recipes-manifest.json`(verify-dist 数据源)3 项(notification-stack/onboarding-journey/analytics-table)仍 `status:"draft"`、glass-card-pro 的 nameZh/rationale/source 为旧短版**(python 逐项 diff 实查)。站点实际以 `recipes.ts` 为单一数据源(8/8 published、8 卡齐),verify-dist 只校验页面标记不受 status 影响,门禁仍过;两文件待同步(§八)。

## 五、视觉回归门禁设计与稳定性证明

**设计**(`scripts/check-visual.mjs`,475 行;devDependencies 仅 puppeteer-core + pngjs,用系统已装 Edge headless,不下载浏览器二进制;package.json 增 `check:visual` 并置于 `check:all` 末位,diff 实查):

- 六样页(`check-visual.mjs:86-93`):首页 dark/light、styles/glassmorphism dark、motion 分类 dark、resources dark、trends dark;1440×900、deviceScaleFactor 1(:95)。
- 确定性配方六项(头注释):①`--hide-scrollbars`+`--disable-gpu`;②`evaluateOnNewDocument` 在页面脚本执行前预置 `localStorage["atlas-theme"]`(与 Base.astro 防闪烁同键)+ prefers-color-scheme 同步 emulate;③`prefers-reduced-motion: reduce` 经 global.css §9 全局降级冻结动效;④`networkidle0` + `document.fonts.ready` + 固定 800ms 兜底(SETTLE_MS,:96);⑤内置 node:http 伺服 dist(base 从 astro.config.mjs 单一来源读取)随机端口不走网络;⑥每次全新临时浏览器 profile。
- Edge 启动特例(头注释 45–52):msedge.exe 是启动器外壳,~200ms 交接退出致握手失败——自行 spawn `--remote-debugging-port=0`、轮询 DevToolsActivePort 拿 ws 端点再 `puppeteer.connect()`,退出经 CDP Browser.close 复核端点关闭。
- 断言与行为:pngjs 逐像素对比,变化像素占比 ≤0.1%(`--threshold` 可覆盖);`--update` 重建基线;`--out` 落截图;Edge 探测失败默认 exit 1,`ATLAS_ALLOW_NO_BROWSER=1` 时 SKIP exit 0;FAIL 产物落 `out/visual-fail/`;默认不写任何文件。基线 `docs/visual-baseline/` 6 PNG 入库。

**稳定性证明**:纪律 = 基线只在「同构建连跑两次、第二次与第一次截图逐字节 diff = 0」成立后落盘(头注释 55–58)。排查记录(头注释 60–78)如实:首轮双跑 motion/resources/trends/styles-glassmorphism 四页已逐字节相同,首页 dark/light 各 76/151 像素 ±1 通道差——同页连截 diff=0 排除持续动画,同会话重开页 5 连截 3/5 相同 → 定位为「每次加载首次合成相位」的 backdrop-filter + border-radius partial raster 瓦片残留;修复三件套(`--disable-partial-raster`;`--force-color-profile=srgb` + 禁 CalculateNativeWinOcclusion;截图前视口 1440×900→901→900 往返强制全量重栅)→ 实测 6 会话 × 6 页全部逐字节一致后才落基线。**本会话独立复证**:`sha256sum` 对比 `out/visual-proof/run1` 与 `run2` 六张 → **6/6 逐字节相同**(home-dark/home-light/motion/resources/styles-glassmorphism/trends;另 motion/resources/styles-glassmorphism/trends 四张与现行基线同哈希)。本会话 check-visual 实跑:4 页 0 变化像素;home-dark 742/1296000 = 0.0573%、home-light 723/1296000 = 0.0558%,均低于 0.1% 阈值,PASS(§六⑫)。

## 六、门禁实测(本会话实跑,计数以实跑为准)

前置 `pnpm run build` → **445 页 47.43s,exit 0**,「font-preload: injected 159B … into 445/445 HTML」。

| # | 门禁 | 命令 | 实测结果 |
|---|---|---|---|
| ① | 类型检查 | `pnpm exec astro check` | 281 files,**0 errors / 0 warnings / 10 hints**,exit 0(hints 较上轮 5 条新增 5 条,未逐条定位,见 §七) |
| ② | 条目完整性 | `node scripts/verify-entries.mjs` | `{"expected":200,"found":200,"problems":0}` PASS,exit 0(components **37/37**(31+6 AI)、icons 12/12、dataviz 12/12、principles 19/19) |
| ③ | 产物核验 | `node scripts/verify-dist.mjs` | `{"checked":444,"missing":0,"contentFails":0}`;站内地址 18,340 处带 `/uiux-atlas/` 前缀、0 种取值漏网;配方页校验(含 zh nameZh/en name 标记与「复制复刻 Prompt」文案)全过,PASS exit 0 |
| ④ | 双主题对比度 | `node scripts/check-theme-contrast.mjs` | **12/12 配对达标**,0 解析错误,exit 0 |
| ⑤ | 性能静态门禁 | `pnpm run check:perf` | 6 关键页 **36 项断言 / 0 失败**,PASS exit 0 |
| ⑥ | 布局结构门禁 | `node scripts/check-layout.mjs` | **49/49 项布局结构不变量达标**,exit 0 |
| ⑦ | 无障碍静态门禁 | `pnpm run check:a11y` | 445 页:img alt 4/4、图标钮具名 **1100/1100**、恰一 h1 445/445、lang 445/445,**0 违规** PASS |
| ⑧ | Prompt 复刻实弹 | `node scripts/verify-prompt-test.mjs` | **7/7 命中**,exit 0 |
| ⑨ | MCP 冒烟 | `node scripts/test-mcp-server.mjs` | **12/12 断言通过**,exit 0 |
| ⑩ | Registry 门禁 | `node scripts/verify-registry.mjs` | **FAIL,exit 1**:`{"expected":31,"items":31,"problems":["条目目录部件数为 37,期望 31","ai-*.json 缺失 ×6","index 缺少条目 ×6"]}`。根因实查:`verify-registry.mjs:17` `EXPECTED_COUNT = 31` 与 `generate-registry.mjs:150` 期望 31 双处硬编码,V6 接线未同步;`public/registry/` 为 git 跟踪的生成件(32 文件)未重生成。**`check:all` 当前会在本步失败** |
| ⑪ | 视觉回归(**本轮新增**) | `node scripts/check-visual.mjs` | **PASS,exit 0**:六页全部通过基线对比——4 页变化像素 **0/1296000**,home-dark **742 px = 0.0573%**、home-light **723 px = 0.0558%**,阈值 0.1000% |
| ⑫ | 线上巡检 | `node scripts/check-live.mjs` | **414/414 通过、0 失败**、16.6s,exit 0(线上 = V5 已部署版本,V6 新页未部署,见 §七) |

**12 项过 / 1 项红(⑩ registry)**;⑪ 为本轮新增门禁且双跑稳定性成立(§五)。

## 七、无法机器验证项(如实)

1. **三路批判清单原件未落盘**:items/praised/总项数/high 计数经工作流会话内传递,磁盘无该 JSON(实盘 grep 仅 design-spec 命中);可复核证据 = v2.6.3 的 17 项实施对照 + audit-r3 11 张截图;第三路(V5 回归对照)的逐项判定原文无磁盘文件。
2. **home 两页基线 742/723 变化像素(0.05%)成因未逐像素归因**:基线落盘后首页新增配方入口行等改动,疑即来源;属阈值内漂移,未机证。视觉门禁只能证「没变」,证不了「变好看」。
3. **check-live 414 条为 V5 部署口径**:V6 的 445 页 / 8 配方 / 6 AI 条目**未提交、未部署**,线上可达性未验证(本轮 414 条全过只证明旧部署未被破坏)。
4. **AI 与配方 demo 的运行时行为未实机验证**:交互手感、动效观感、reduced-motion 降级、命令面板/表单流/通知栈等真实浏览器行为,门禁均为静态产物 + 截图口径,未发真实键鼠验证。
5. **未证实参数不可机证正确性**:15/16 号研究显式标注的社区常见值(骨架扫光 1200ms、parallax rate 0.3、stagger 40ms、shake A=10px/λ=6s⁻¹ 等)无官方背书,机测只能证「实现 = 文档记载」。
6. **astro check 10 条 hints 未逐条定位**(上轮 5 条);atlas 版 manifest 的 3 份 status:"draft" 为内容标记不一致(站点 8/8 published 已实查),机器只能证页面齐全,证不了两份 manifest 语义同步。

## 八、后续建议(≤3)

1. **修复 registry 三口径(唯一红项)**:`generate-registry.mjs:150` 与 `verify-registry.mjs:17` 的硬编码 31 同步为 37 后重跑 `generate:registry`,再复跑 verify-registry;否则 `check:all` 在末段恒红(本会话实跑 FAIL exit 1 为据)。
2. **同步双份 manifest 并收敛 home 基线**:把 atlas 版 `out/recipes-manifest.json` 的 3 份 draft/旧 rationale 对齐工作区版(8 published 全量);对 home dark/light 的 0.05% 漂移做逐像素归因,属预期结构变更则 `--update` 重摄基线,维持「4 页 0 diff」强口径的含金量。
3. **部署后闭环与批判清单落盘**:V6 提交部署后复跑 check:live,把 445 页(含 /recipes/ 与 AI 条目)线上可达性入证;后续三路批判清单按 b26-critique 惯例落盘 JSON(含 priority/critic 字段),使总项数与回归判定可机器复核。
