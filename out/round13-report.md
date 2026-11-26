# Round 13 报告:V4 布局优化(三路视觉批判 + Apple 范式)与公式算法域 8 条

> 撰写时点:2026-11-24。**本会话实读**:`uiux-atlas/docs/design-spec.md`(版本行在第 3 行)、`git -C uiux-atlas diff --stat HEAD`(28 files changed, 355 insertions(+), 196 deletions(-);其中 `src/styles/global.css` 146 行、`HomeView.astro` 7 行、`FilterBar.tsx` 16 行、`i18n/ui.ts` 4 行、resources 两页 7 行、`verify-entries.mjs`/`verify-dist.mjs`、双语 README、`mcp-setup.md`、18 张截图)及 global.css/组件中 VD 注释逐处、`out/mapping/b25-formulas.json`(8 条)、8 个新条目 `schema.json` 与 zh/en MDX、`out/layout-regression-report.json`、工作流定义 `.zcode/workflow-drafts/UIUX图集V4布局优化与公式数据域.dwf.ts`(三路批判阶段定义在第 139–178 行)。**本会话实跑**:§四全部命令。

## 一、视觉批判三路结论摘要

三路评审(工作流阶段「三路视觉批判:深色 / 浅色 / 移动端」)的评审对象是 `baeb34e` 提交的 18 张截图(`docs/screenshots/audit/`:dark-\*-1440 ×8、light-\*-1440 ×8、移动端 \*-360 ×2 + dark-entry-nav-menu-1440),每路返回 `FixItem[]`(id/where/what/priority/evidence/fix)+ `praised[]`(工作流定义第 14–17、162–169 行)。

**如实说明**:三路返回值只在工作流会话内传递(清单 JSON 整体交给了「布局优化工程师」实施),**未落盘**——撰稿人已实盘搜索(`grep -rln "praised"` 全工作区、`.zcode/workflow-runs`、`.mimosa` hook 状态),无该清单文件。因此**总项数、high 计数、praised 原文三项无法从磁盘复核,本报告不给出具体数字**,只给出可复核的落盘痕迹:

1. 批评收敛为 **VD-01…VD-08 八个修订 id**,在改动代码注释中逐处标注(§二逐条对照);
2. 布局回归机测 `out/layout-regression-report.json`(generatedAt 2026-11-23T22:16:14Z,轮内留档):`"reshoot": []`(无需重拍),vd01–vd05 全过——3 页型 × 2 档宽(1440/1280)横向/页面溢出均 0px、重叠 0;bento `gridRows:4`、`principlesCell:true`、`implicitTrailingCell:false`;入场 `fullyEntered 9/6、minOpacity 1`;bento 标识条 `rgb(64,200,224)`(= #40c8e0 systemTeal,VD-04 已渲染生效);workbench `deltaPx: 0`;
3. follow-up 截证 `docs/screenshots/audit/_crops/`(未跟踪):bento 底部行、slot-stiffness 等 11 张局部放大图。

## 二、布局优化落点(批评id → 改动对照)

| 批评id | 问题(设计规格 v2.6.1 ①–⑦ 对应) | 改动落点(实测行号) |
|---|---|---|
| VD-01 | header 桌面降载:11 枚 nowrap 链接溢出绘制、压住语言/搜索钮 | `global.css:666` 容器 gap 20→16px(--space-4,TDesign gutter 16 同档,13 号研究 §2.1);`global.css:693` 链接水平内距 12→8px(--space-2,合计省 ~88px)+ `.site-nav` 容器 `overflow-x:auto` + 右缘渐隐 mask(横滑不上页面级横滚);`global.css:739` 横滑+渐隐 mask 自 <640 上提为全档;`global.css:886` kbd 徽标(⌘K/Ctrl K)恒隐藏(`--shell-max` 1280 封顶无富余) |
| VD-02 | 首页 bento 第 10 分类 principles 无格(隐式行) | `HomeView.astro:79-82` areas 重排:底部行 icons/dataviz/principles/info,components 回归 1×1、无隐式行、DOM 顺序=阅读顺序=焦点顺序;`global.css:1210` 补 `.area-principles` 样式、`global.css:1520` 随补预览免空格 |
| VD-03 | 分类页卡片入场区间 `entry 25% cover 50%` 使静止时下半屏同级卡停在半透明(读作禁用态) | `global.css:559-566` 收紧为 `animation-range: entry 0% entry 100%`——完全入视口即到终态,机测 `minOpacity: 1`(1440 档 fullyEntered 9 / 1280 档 6) |
| VD-04 | `--cat-principles` 缺失,交互法则全链路语义色取非法值回落透明 | `global.css:79-88` 深色 = Apple systemTeal `#40c8e0`、浅色 = 同 hue 加深 `#0d7086`;候选 systemIndigo 暗色一手值 `#5E5CE6` 对 bg/surface 仅 3.82/3.41:1 弃用。**撰稿人本会话按 WCAG 相对亮度公式复算**:深色对四层底 [9.72/9.28/8.69/7.93] min **7.93:1**、浅色 [5.23/4.90/5.71/5.04] min **4.90:1**,与 spec v2.6.1 声称「min 7.93/4.90:1」逐字一致;机测 vd02/vd04 的 bento 标识条与列表页头色带均为 `rgb(64,200,224)`(深色生效) |
| VD-05 | 条目页 workbench 左列 demo 面板下方 ~410px 空洞(右列更高、左列 start 对齐) | `global.css:2077` `.workbench` `align-items: start→stretch`;`global.css:2105` `.demo-panel` 改 flex 列传导富余高度;`global.css:2129` `.demo-stage-wrap` `flex:1 + display:grid` 拉满舞台。机测 vd05:workbench/demoPanel/stage 等高,`deltaPx: 0`(1440 与 1280 两档均 0) |
| VD-06 | zh 站语言钮标「中文」读作指向自身(与 en 站不对称) | `i18n/ui.ts:110-112` zh `langSwitch` 改「EN」(文案 = 目标语言) |
| VD-07 | 过滤星级组 count=0 的 chip 仍可点、一点即空态(与体系组两套规则) | `FilterBar.tsx:82-85` 星级组 `presentStars` 只渲染在场星级;`FilterBar.tsx:112-116` 持久化星级按本分类在场性校验、无对应条目回退 all |
| VD-08 | 资源页外链 URL 单行 ellipsis 截断后成无出处碎片 | `resources.astro:63-65` / `en/resources.astro:63` 截断串补 `title={r.url}` 悬停全值 |

另有配套同步:README.md / README.en.md(194 口径收尾+公式域功能行+路线图 `baeb34e` 之后条目)、docs/mcp-setup.md、`verify-entries.mjs` / `verify-dist.mjs` 接线(把 8 个新 slug 纳入强制缺失校验)。

## 三、公式与算法域 8 条清单

批产 b25-formulas(186 → 194 条),全部为「公式类条目」:MDX 第四个 h2 改「公式的量纲与边界」(**实测 8/8 命中该标题**)、含零依赖 JS 参考实现、互链既有条目(实测 zh+en MDX 计:wcag-contrast ×6、subgrid ×14、damping-craft ×4、slot-spring ×4、oklch-workflow ×4);来源映射落盘 `out/mapping/b25-formulas.json`(8 条 `{id, researchRef, note}`)。

| # | slug(分类) | nameZh | ★ | 参数/来源 | 溯源(mapping researchRef)与 demo 要点 |
|---|---|---|---|---|---|
| 1 | `type/modular-scale-math` | 模数倍率公式 | 3 | 5 / 4 | 14§1.1–1.4(A List Apart 2011 原文、utopia.fyi 生产 bundle 反查、CSS Values 4 calc);demo 实时生成字阶 |
| 2 | `color/oklch-conversion` | OKLCH 转换公式 | 3 | 1 / 3 | 14§2.1–2.4(Bottosson 矩阵逐位核对 + CSS Color 4 矩阵常数比对 + Node 实跑);demo 显示转换中间值 |
| 3 | `motion/spring-integrator` | 弹簧积分器 | 3 | 4 / 3 | 14§3.1–3.3(半隐式欧拉迭代式 + motion-dom@14.14.0 spring.mjs 默认参数);demo 展示 dt/参数对曲线的影响 |
| 4 | `principles/contrast-ratio-formula` | 对比度比值公式 | 3 | 2 / 3 | 14§2.3/§9.1(WCAG 2.1 规范原文两处定义)+ 13§1.5(Apple 4.5:1 底线/7:1 目标);demo 双色实时算比值 |
| 5 | `layout/grid-math` | 网格数学 | 3 | 4 / 3 | 13§2.1/§3.2(TDesign gutter 16 固定/Ant 24 等分、gutter (16+8n))+ 14§5(8pt 阶梯);demo 可调列数/gap |
| 6 | `type/rhythm-formula` | 行高韵律公式 | 2 | 3 / 3 | 14§7(Node 实跑 16×1.5=24、15×1.5→snap(4)=24)+ CLREQ §5.6.1/§5.5.3.2 原文 + 13§1.3;韵律可视化 demo |
| 7 | `dataviz/scale-functions` | 标度函数 | 3 | 5 / 3 | 14§8(d3-scale continuous.js/log.js 源码实读:normalize∘interpolate 与 transformLog)+ §6.2;demo 可调 domain/range |
| 8 | `motion/easing-math` | 缓动函数数学 | 2 | 3 / 3 | 14§6.1(CSS Easing 2 规范原文:cubic-bezier 求值、linear() 钳制+两点一线);demo 细橙线=精确曲线、蓝虚线=linear() 采样 |

星级与任务书(★★★ ×6 + ★★ ×2)一致;分域落点 type 15→17 / color 19→20 / layout 15→16 / motion 31→33 / dataviz 11→12 / principles 18→19(README 功能行口径,verify-entries 实测全集 194 通过)。

## 四、门禁实测(本会话实跑,计数以实跑为准)

前置 `pnpm run build` → **415 页 37.69s,exit 0**,日志「font-preload: injected 159B preload (/uiux-atlas/_astro/inter-latin-wght-normal.Dx4kXJAl.woff2) into 415/415 HTML」(round12 为 399 页,本轮 +16 = 8 新条目 × 双语页面)。

| # | 门禁 | 命令 | 实测结果 |
|---|---|---|---|
| ① | 类型检查 | `pnpm exec astro check` | 256 files,**0 errors / 0 warnings / 4 hints**(既有 execCommand 弃用 ×2 + 未用局部变量 ×2,均已知可接受),exit 0 |
| ② | 条目完整性 | `node scripts/verify-entries.mjs` | `{"expected":194,"found":194,"problems":0}` PASS(icons 12/12、dataviz 12/12、principles 19/19 missing-check enforced),exit 0 |
| ③ | 产物核验 | `node scripts/verify-dist.mjs` | `{"checked":414,"missing":0,"contentFails":0}`;站内地址 16,246 处带 `/uiux-atlas/` 前缀、0 种取值漏网,PASS exit 0 |
| ④ | 双主题对比度 | `node scripts/check-theme-contrast.mjs` | **12/12 配对达标**,0 解析错误,exit 0 |
| ⑤ | 性能静态门禁 | `node scripts/check-perf.mjs` | 6 关键页 **36 项断言 / 0 失败**(含照片子路径新断言),PASS exit 0 |
| ⑥ | 无障碍静态门禁 | `node scripts/check-a11y-static.mjs` | 415 页:img alt 2/2、图标钮具名 **1040/1040**、恰一 h1 415/415、lang 415/415,0 违规 PASS exit 0 |
| ⑦ | MCP 冒烟 | `node scripts/test-mcp-server.mjs` | **12/12 断言通过**(含子路径 URL 断言),exit 0 |
| ⑧ | Prompt 复刻实弹 | `node scripts/verify-prompt-test.mjs` | **7/7 命中**(≥5 阈值),exit 0 |

**八项门禁全绿**。本轮另有轮内留档机测(撰稿人本会话未重跑,引用其落盘 JSON):布局回归 vd01–vd05(`out/layout-regression-report.json`,1440/1280 两档 × 3 页型,溢出/重叠/隐式格/入场不透明度/等高差全过,`reshoot` 为空集)。

## 五、无法机器验证项(如实)

1. **三路批判的原始计数(总项数 / high 数 / praised 代表)未落盘**:批判结果仅在工作流会话内传递,撰稿人全盘检索(`praised`、`v4-board`、workflow-runs、mimosa hook 状态)无留存,本报告只能给出收敛后的 VD-01…08 与机测痕迹,不虚构计数。
2. **布局修复的视觉人工验收未做**:vd01–vd05 是 DOM 几何机测,不回答「好不好看」;主会话计划对最终状态截图复查(工作流 notCovered 已自标)。
3. **公式域 8 条 `sources` 未做可达性复测**:verify-entries 只校验 URL 形态;README 信任契约已如实标注该批与 command-palette 的 sources「均未做可达性复测」。
4. **运行时实机项延续 round12 留白**:Lighthouse/axe 实机扫描、`prefers-reduced-motion` 实机走查、360px 真机无横向滚动实测、主题切换 FOUC 录屏均未执行。
5. **13 号研究 Apple pt 数值在 Web 的换算为近似**(spec 已如实标注),「astro check 4 hints」属静态分析提示而非运行时行为。

## 六、后续建议(≤3)

1. **批判原始清单落盘**:下轮把三路批判返回的 JSON(含 praised 与 priority 计数)写入证据档案(如 `out/mapping/b26-critique.json`),使交付报告的「总项数/high 数」可机器复核——本轮因缺失只能如实留白。
2. **布局探针固化为常驻门禁**:把 vd01–vd05(横滚/重叠/隐式格/入场终态/workbench 等高)从一次性 CDP 探针固化为 `scripts/check-layout.mjs`(build + preview + 量测,零依赖口径与 check-perf 一致),纳入发布前清单防回归。
3. **补一次 sources 可达性复测**:按 round5 口径(`curl -sL -o /dev/null -w "%{http_code}" --max-time 20`)复测公式域 8 条的 sources(共 22 条 URL,各 3–4 条),销掉 README 信任契约中最后一块「未复测」标注。
