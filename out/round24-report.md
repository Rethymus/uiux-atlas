# uiux-atlas Round 24 交付报告（V12：截图基建与第五轮视觉批判精修）

- 日期：2026-11-30
- 仓库：`F:/ZCodeData/UIUX/uiux-atlas`
- HEAD（本会话 `git log --oneline -2` 实跑）：
  - `42809ad feat: V12 — 第五轮全站视觉批判与精修(含复拍回归验证)/README 九张截图确定性重拍与 check:readme-shots 机检门禁/批量评审截图脚本 shoot-audit;README 校准`
  - `7a4258c docs: R2 交付报告归档(round22)`
- 提交规模（本会话 `git show --stat 42809ad` 实测）：`204 files changed, 1503 insertions(+), 706 deletions(-)`；当前工作区 `git status --porcelain` 为空（干净）。
- 素材口径说明：本报告严格区分**本会话实跑/实读/目视核验**与**上游阶段备注转录（本会话未重跑）**，所有转录数据均显式标明出处，不将上游阶段结果冒充为本会话实测通过。

---

## 一、截图基建（README 九张重拍、`shoot-audit`、清单规模）

### 1.1 脚本与门禁改动（本会话源码实读 + `package.json` 核验）

| 文件 | 变更性质 | 核心实现与核验要点 |
|---|---|---|
| `scripts/lib/shot.mjs` | 新增（301 行） | 共享确定性截图配方唯一实现：Edge 探测 + `spawn` + 轮询 `DevToolsActivePort` + `puppeteer.connect()`（`:22-26`）、内置 `node:http` 静态伺服按 `astro.config.mjs` `base` 伺服 `dist`（`:60-64, 109-120`）、`prefers-reduced-motion: reduce` 动效冻结 + `document.fonts.ready` + `SETTLE_MS = 800ms` 沉降（`:54, 248-264`）、视口 `±1px` 抖动强制全量重栅（`:276-278`）、`comparePng` / `sha256`（`:285-301`）。`capturePage` 支持按 `pageDef.width`/`height` 定视口（缺省 `1440×900`，`:240-245`），二轮精修另增可选固定滚动位 `pageDef.scrollY`（`:265-272`）。 |
| `scripts/check-visual.mjs` | 重构 + 扩能 | 改为引用 `./lib/shot.mjs`（`:43-53`），常规模式 11 张 `PAGES`（`:66-78`）行为保持不变；新增 `--readme` 与 `--readme --update` 模式，`README_SHOTS` 九张（`:83-98`）文件名与 `README.md:48-56` / `README.en.md:48-56` 截图表逐字一致，桌面 `1440×900`、`entry-glassmorphism-dark-360` 用 `360×740`（二轮加 `scrollY: 36`，`:93`），逐像素阈值 `0.1%`（`:100`）；`--readme --update` 覆盖入库前逐张打印新旧 diff。 |
| `scripts/shoot-audit.mjs` | 新增（145 行） | 批量评审截图工具：`node scripts/shoot-audit.mjs <输出目录> <清单json>`，按 `shot.mjs` 同源配方落 `<输出目录>/<name>.png`，校验清单必填字段与去重（`:55-68`），末尾核对「实落 PNG 张数 == 清单条数」，漏拍/重名/多余均 `exit 1`。 |
| `scripts/audit-r5.manifest.json` | 新增（46 项） | 第五轮像素评审清单，统一按 `<页型/条目>-<主题>-<宽度>` 命名。 |
| `package.json` | 增脚本、零新依赖 | 新增 `"check:readme-shots": "node scripts/check-visual.mjs --readme"`，并在 `check:all` 末尾追加 `&& pnpm run check:readme-shots`（置于 `node scripts/check-visual.mjs` 之后）；本会话实核 `devDependencies` 仍仅 7 个原有包（`@astrojs/check`、`@types/node`、`@types/react`、`@types/react-dom`、`pngjs`、`puppeteer-core`、`typescript`），未新增任何依赖。 |

### 1.2 评审清单规模与覆盖分布（本会话对 `scripts/audit-r5.manifest.json` 实算 + 文件数核对）

- **总规模**：清单 **46 项**；磁盘实核 `docs/screenshots/audit-r5/*.png` **46 张**（精修前）、`docs/screenshots/audit-r5-after/*.png` **46 张**（精修复拍后）、`docs/screenshots/*.png` **9 张**（README 门面图）。
- **视口分布**：桌面 `1440×900` **35 张** + 移动端 `360×740` **11 张**（满足 ≥10 张）。
- **主题分布**：深色 **31 张** + 浅色 **15 张**（浅色占 `32.6%`，约 1/3）。
- **页型覆盖**：5 个分类页（`materials` / `color` / `type` / `layout` / `dataviz`）、配方列表 + 8 份配方详情、路径列表 + 6 条路径详情、知识图谱页（浅 `1440` + 深 `360`）、404 页（深 `1440` + 浅 `360`）、`motion/demo-clock`（`1440` + `360`）、4 条液态主题切换条目（`wave-flood` / `turbulence-edge` / `goo-filter` / `liquid-reveal`）、2 条普通条目（`components/toast`、`materials/liquid-glass`）、2 条 AI 条目（`ai-answer-states`、`ai-streaming-response`）、2 条公式条目（`type/modular-scale-math`、`color/oklch-conversion`）、命令面板条目与首页/资源页等。

### 1.3 README 九张确定性重拍与变化前三名（阶段备注转录 + `README.md:44` 核对）

首拍摄于 `2026-11-23`（当时全集 186 条目），当前构建 225 条目，`2026-11-30` 按共享确定性配方全量重拍入库并校准 `README.md:44` / `README.en.md:44`。阶段备注记录 `--readme --update` 覆盖前新旧逐像素 diff 最大的三张（均集中在 `styles/glassmorphism` 条目页）：

1. **`entry-glassmorphism-dark-360.png`**：`94.85%`（`252,692 / 266,400`）
2. **`entry-glassmorphism-light-1440.png`**：`86.25%`（`1,117,806 / 1,296,000`）
3. **`entry-glassmorphism-dark-1440.png`**：`84.29%`（`1,092,381 / 1,296,000`）

原因（阶段备注核实）：毛玻璃条目页汇聚了 186 → 225 期间的全部页面形态演进——页头新增 `EN` 语言切换丸、移除搜索 `Ctrl K` 提示且导航项不再截断；移动端页头下新增分类导航条；条目描述文案加长；demo 舞台加高、玻璃卡按钮由并排改为纵排；参数面板新增「自动导览已在减少动态效果下停用」提示行；首屏下方新增 V9「下一步学什么」推荐面板。360px 单列视口因内容高度变化整列回流，导致近整幅像素变化（94.85%）。

---

## 二、五路批判结论（阶段备注转录）

基于 `audit-r5` 46 张与 README 9 张截图，五路并行批判共提出 **46 项**问题，其中 **high 优先级 10 项**；跨组存在若干共性去重项（如重复箭头、`--text-dim` 推荐链接、裸 URL 未链接化、内部编号泄漏等）：

| 评审组 | 项数 | 核心问题画像 |
|---|---:|---|
| **dark**（`dark-1` ~ `dark-9`） | 9 | 配方/路径 CTA 双箭头（`dark-1`）；筛选栏尾行换行右飘空洞（`dark-2`）；搜索框占位符超 24ch 截断（`dark-3`）；toast 触发按钮硬编码白底在深色下刺眼（`dark-4`）；推荐面板标题链接与理由同为 `--text-dim`（`dark-5`）；DemoControlBar（30px）与 toast 触发钮（35px）低于 44px 触控标准（`dark-6`、`dark-7`）；360 导航 mask 88% 截字（`dark-8`）；配方组合依据裸 URL 过长不可点（`dark-9`）。 |
| **light**（`light-01` ~ `light-10`） | 10 | 知识图谱网格分支（n>15）坐标未居中致 83/225 节点越出簇框（`light-01`，高优）；`theme-liquid-reveal` 舞台双 absolute 压截说明文字与卡片底边（`light-02`、`light-05`）；`oklch-conversion` 舞台首行钻入铭牌且字号 11px 偏小（`light-03`、`light-09`）；路径详情宽屏单列冗长（`light-04`）；卡片 meta 高度漂移致星级基线不齐（`light-08`）；配方页「实例演示」标题重复（`light-10`）；另有 `light-06`（同 `dark-5`）、`light-07`（同 `dark-9`）。 |
| **mobile**（`mobile-1` ~ `mobile-12`） | 12 | 360 筛选 chips 右缘硬切无预留渐隐带（`mobile-1`）；空数据「按技法」筛选行仍占高度（`mobile-2`）；图谱图例 2/3/1 参差换行且虚线过短难辨（`mobile-3`）；首页静图预览缺「实例演示」标识（`mobile-4`）；条目别名 nowrap 单词中截断（`mobile-5`）；排序 `<select>` 缺下拉箭头（`mobile-6`）；配方/路径导语泄漏内部调研编号与「逐条填充」草稿腔（`mobile-8`）；360 导航横滑缺「全部分类」显式入口（`mobile-9`）；chip 计数与末尾数字连读歧义如 `Material 3 1`（`mobile-10`）；toast 说明中英拼接（`mobile-11`）；360 截图未覆盖页底推荐面板（`mobile-12`）；另有 `mobile-7`（同 `dark-1`）。 |
| **newpages**（`newpages-1` ~ `newpages-10`） | 10 | 360 视口图谱 SVG 缩放后节点命中圆低于 WCAG 2.5.8 24px（`newpages-2`）；配方/路径详情页尾缺「下一步」互链面板（`newpages-4`）；图谱 intro 硬编码过时计数「214 个条目」（`newpages-6`）；条目 tagline 宽屏无行宽上限（`newpages-8`）；zh 配方/路径列表卡缺英文副名（`newpages-9`）；另有 `newpages-1`（同 `light-01`）、`newpages-3`（同 `dark-5`）、`newpages-5`（同 `dark-1`）、`newpages-7`（同 `dark-9`）、`newpages-10`（同 `mobile-8`）。 |
| **readme**（`readme-1` ~ `readme-5`） | 5 | `dataviz-colorblind-dark-1440` 浮动铭牌压盖激活 tab「正常 Normal」（`readme-1`）；`home-dark-1440` 底缘露出下一行卡片 6px 残线（`readme-2`）；`entry-glassmorphism-dark-360` 底缘从正中切开背景切换 tab 行（`readme-3`）；360 门面图分类行右缘硬切与触控高度观感质疑（`readme-4`）；`nav-menu-dark-1440` 未展开下拉二级菜单（`readme-5`）。 |

---

## 三、精修落点（`42809ad` 源码 diff 核对 + 阶段备注）

所有代码改动均使用既有 design-spec token，零新增依赖；「复制复刻 Prompt」/「Copy replication prompt」文案未做任何改动（阶段备注 `verify-dist` 与 grep 核过）。下表按批判 ID 归并列出最终落入 `42809ad` 的改动（含二轮修正）及未做项理由：

### 3.1 已落代码项（含二轮精修修正）

| 批判 ID | 代码落点（本会话 `git show 42809ad` 实核） | 改动摘要 |
|---|---|---|
| `dark-1` / `mobile-7` / `newpages-5` | `src/i18n/ui.ts` | zh/en 四处 `entryCta` 去除内嵌「→」（保留模板 `.recipe-cta-arrow` span），加规范注释。 |
| `dark-2` | `src/styles/global.css:2185-2210, 2286-2318` | `.filter-tail` 去 `margin-left:auto` 改 `flex:1 1 auto` 左流；`.filter-count` 单独 `margin:0 0 0 auto` 贴右，`<640` 归零保持左对齐。 |
| `dark-3` | `src/i18n/ui.ts` | zh 搜索占位符缩为「如:毛玻璃、backdrop」（<24ch），en 同步「e.g. glass, backdrop」，保留 24ch 输入框宽。 |
| `dark-4` / `mobile-11` | `src/content/entries/components/toast/demo/Demo.tsx:47-70, 244-272` | 触发按钮改 `var(--surface-2)` / `var(--text)`、hover 改 `var(--accent)`；`.tst-card` 保留白底被复刻外观，`.tst-hint` 按 `document.documentElement.lang` 单语渲染并注明 AntD 浅色卡片意图。 |
| `dark-5` / `light-06` / `newpages-3` | `src/styles/global.css:4949-4975` | `.next-panel-link` 静息色 `--text-dim` → `--text`，hover 升 `--accent-strong` + 下划线，理由句维持 `--text-dim` 两级层次；保留 44px `::after` 热区。 |
| `dark-6` | `src/lib/demo-kit/DemoControlBar.tsx:219-250` | `.dkc-btn`/`.dkc-speed`/`.dkc-rec` 加 `::after { inset:-7px }`（30+14=44px）；`.dkc-scrub` 滑杆按 spec §3 改 `height:44px; margin-block:-7px`。 |
| `dark-7` | `src/content/entries/components/toast/demo/Demo.tsx:47-70` | `.tst-btn` 加 `position:relative` + `::after { inset:-5px }`（≈45px 命中区，视觉尺寸不动）。 |
| `dark-8` / `mobile-9` / `readme-4`（含二轮修 `reg-1`/`reg-3-1`） | `src/layouts/Base.astro:114-127`、`src/styles/global.css:752-833`、`src/i18n/ui.ts` | 新增 `nav.allCategories`（「全部分类 ›」/「All categories ›」），不放入 `.site-nav` 以守 `check-layout vd01` 11 链不变量。**二轮修正**：新增 `.site-nav-row`（桌面 `display:contents`，`<640` 为 flex 行，`.site-nav` `flex:1` + 行尾 `16px` `mask-image` 渐隐、`.site-nav-all` `flex:none` 44px 流内按钮），取代首轮 absolute 覆盖方案，消除遮压「色彩与主题」剩孤儿「色」字问题。另核实 `readme-4` 第②点页头按钮原有 `::after inset:-6px` 命中区本就 45–48px ≥ 44px。 |
| `dark-9` / `light-07` / `newpages-7` | `src/components/recipes/RecipesDetail.astro:81-147`、`src/styles/global.css:4222-4245` | 构建期 `linkifyRationale` 把裸 URL 转为 `<a class="res-intro-link" target="_blank" rel="noopener">`（`overflow-wrap:anywhere`）；方案②拆键值行未做（按批判最低限度先落①）。 |
| `light-01` / `newpages-1` | `src/data/relations.ts:2364-2382` | 网格分支（`n > 15`）局部坐标改为相对中心对称 `((k % cols) - (cols - 1) / 2) * GRID_PITCH`（y 同理），viewBox 维持 `976×698`；精修阶段自检确认 zh/en 均 225/225 节点落在唯一簇框内（修前 83/225 越界）。 |
| `light-02` / `light-05` | `src/content/entries/motion/theme-liquid-reveal/demo/Demo.tsx:46-154, 279-289` | 舞台改 flex 纵向布局替代双 absolute，`.lqr-head` 静态流并删与 tagline 重复首句，`.lqr-soundbar` 改流内 `align-self:flex-end` 底部行，消除压截与叠压 Card B/C。 |
| `light-03` / `light-09` | `src/content/entries/color/oklch-conversion/demo/Demo.tsx:40-70` | `.ok-stage` 去 absolute 改静态块并由 `.demo-stage` 居中，顶距 30→52px 避开铭牌；小号字 11px → `var(--step--1)`。 |
| `light-04` | `src/components/paths/PathsDetail.astro:120-223`、`src/styles/global.css:4794-4825` | 新增 `.path-layout`：≥1200px 双栏 `minmax(0,1fr) + 340px`，自测区 sticky 右栏；<1200 回落单列。 |
| `light-08`（含二轮修资源卡回归） | `src/components/EntryCard.astro:52-69`、`src/styles/global.css:1871-1886` | `EntryCard` meta 固定两行（行 1 `.entry-meta-main` 体系+星级、行 2 `chip-stat`）。**二轮修正**：两行样式收窄到 `.entry-card .entry-meta--stack`，避免影响 `.res-card` 裸 `.entry-meta` 标签横排。 |
| `light-10` | `src/components/recipes/RecipesDetail.astro:184-215` | 删除多余的 `section-title`「实例演示」（保留 `.demo-panel-head`）。 |
| `mobile-1` | `src/styles/global.css:2286-2318` | `<640 .filter-chips` 套 SJ-01 预留渐隐带（`padding-right`/`scroll-padding-right:var(--space-8)` + `mask-image`）。 |
| `mobile-2`（前半） | `src/components/FilterBar.tsx:427-458` | `presentTechniques.length === 0` 时不渲染「按技法」筛选组（全站当前无技法数据，移动停靠少占一行）。 |
| `mobile-3` | `src/components/GraphView.astro:124-156`、`src/styles/global.css:5011-5030` | `<640 .graph-legend` 改 `repeat(2, minmax(0, 1fr))`；图例 SVG 加 `preserveAspectRatio="none"` 并拉宽 28→40px 增强虚线可辨度；未叠低饱和颜色通道以守 19 号调研 §3.3-4 色盲安全决策。 |
| `mobile-4` | `src/components/HomeView.astro:66-80` | `hero-static` 预览板内补 `.hero-stage-tag`「实例演示」标签。 |
| `mobile-5` | `src/styles/global.css:2449-2473` | `<640 .entry-aliases` 改两行 `line-clamp:2` + `white-space:normal`。 |
| `mobile-6` | `src/styles/global.css:2211-2237` | 替换元素 `<select>` 不可渲染 `::after`，改用 `background: conic-gradient` 绘制主题跟随 8px caret + 右内距 `--space-6`。 |
| `mobile-8` / `newpages-10` | `src/i18n/ui.ts` | zh/en 配方与路径 4 处导语删除「以注册表数据为准…逐条填充」与「16 号组合配方调研」内部编号；趋势页 `src/data/trends.ts` 指针按 spec §4.5-1 明文要求保留。 |
| `mobile-10` | `src/styles/global.css:2008-2070` | `.fchip` gap `--space-1`→`--space-2`，`.fchip-count` 用 `::before`/`::after` 加括号呈「名称 (n)」。 |
| `newpages-2` | `src/styles/global.css:5085-5101` | `@media (max-width:480px) .graph-svg` `min-width` 760→976px（匹配 viewBox 实宽），缩放 ≥1.0× 使命中圆恢复 ≥24px 达 WCAG 2.5.8（未改 `NODE_R`/`NODE_HIT_R` 以免 `GRID_PITCH 26` 下互叠与翻倍字节）；站内 44px 门禁在 360 档几何上不可达（需 ~1786px 宽），保留页尾文本清单兜底并在注释标明。 |
| `newpages-4` | `src/components/recipes/RecipesDetail.astro:231-260`、`src/components/paths/PathsDetail.astro:45-91, 160-223` | 配方与路径详情页尾新增同工艺「下一步学什么」互链面板（同族配方/路径 ≤2 + 跨层归属 ≤1，合计 ≤3、不足不凑数；不挂条目页专用的 `data-next-panel` 属性，防误伤门禁）。 |
| `newpages-6` | `src/i18n/ui.ts`、`src/components/GraphView.astro:250-258` | `graph.intro` 硬编码「214」改 `{n}` 占位，按构建期 `entryCount` 插值输出「225」。 |
| `newpages-8` | `src/styles/global.css:2449-2455` | `.entry-head .entry-tagline` 补 `max-width:72ch`。 |
| `newpages-9` | `src/pages/recipes.astro:56-70`、`src/pages/paths.astro:55-67` | zh 配方/路径列表卡标题后补 `<span class="recipe-name-en" lang="en">`（`name !== nameZh` 时渲染）。 |
| `readme-1` | `src/content/entries/dataviz/dataviz-colorblind-safe/demo/Demo.tsx:58-69` | `.cb-stage` `padding-top` 16→52px，tab 行整体下移至铭牌带之下。 |
| `readme-3`（二轮截图配方落点） | `scripts/lib/shot.mjs:265-272`、`scripts/check-visual.mjs:88-93` | 为 `capturePage` 增加确定性可选 `scrollY`，`entry-glassmorphism-dark-360` 固定 `scrollY: 36`，令底部背景切换 tab 行完整落入视口内。 |

### 3.2 明确未做或仅做前半的项

- **`mobile-2` 后半**（`<640` 筛选栏折叠为「筛选 ⌄」抽屉）：需新建交互组件、i18n 与移动停靠预算重设计，超出本轮范围，留待技法数据批次与移动过滤专项。
- **`mobile-12`**：本身属「360 截图未取证页底 `.next-panel`」的验证缺口，无代码可改（可读性已随 `dark-5` 链接提亮间接改善）。
- **`readme-2` / `readme-5`**：无页面缺陷可改——`readme-2` 属首页底缘裁切落点（重拍后实图已干净，见第四节），`readme-5` 需在截图中模拟 hover 展开「产品」二级菜单，当前确定性脚本不注入交互悬停态。

---

## 四、复拍回归结果

### 4.1 二轮复拍统计（阶段备注转录）

| 判定分类 | 项数 | 占比（/46） | 说明 |
|---|---:|---:|---|
| **已生效** | **33** | 71.7% | 精修前后对比截图可目击生效 |
| **未生效** | **1** | 2.2% | 计入下方 13 项「二轮后仍未决」 |
| **无法判定** | **12** | 26.1% | 首屏视口外或不可见 `::after` 热区，计入下方 13 项「二轮后仍未决」 |
| **新回归** | **0** | 0.0% | 一轮回归已在二轮精修归零（见 4.3） |

### 4.2 二轮后仍未决的 13 项（阶段备注转录 + 本会话对入库 PNG 目视补充）

阶段备注给出聚合计数（`未生效: 1`、`无法判定: 12`）与合并后的 13 项未决清单，**未逐项标明 13 项中哪 1 项归「未生效」、哪 12 项归「无法判定」**，本报告如实保留该统计口径而不臆测拆分，并按性质归类列出全部 13 项：

1. **折叠线下（首屏 `1440×900` / `360×740` 视口不可见，共 6 项）**：
   - `dark-5` / `light-06` / `newpages-3`（条目页底 `.next-panel` 推荐链接配色，三路重合）
   - `mobile-12`（360 档条目页底 `.next-panel` 可读性）
   - `light-10`（配方详情页折叠线下 demo 段重复标题「实例演示」）
   - `newpages-4`（配方/路径详情页尾「下一步学什么」互链面板）
2. **静态截图不可见的触控热区扩边（共 2 项）**：
   - `dark-6`（`DemoControlBar` `::after` 透明扩边与滑杆 `height:44px; margin-block:-7px`）
   - `dark-7`（toast 触发钮 `.tst-btn::after` 透明扩边）
3. **README 门面图组（共 5 项：`readme-1` ~ `readme-5`）**：
   - 阶段备注未决清单保留全部 5 项。本会话直接目视检查了 HEAD `42809ad` 已入库的 `docs/screenshots/` 最终 PNG，实见状态如下（非替代回归评审，仅作最终产物事实补充）：
     - `docs/screenshots/dataviz-colorblind-dark-1440.png`（`readme-1`）：`● Colorblind-Safe Palette` 铭牌与下方 `正常 Normal` 等 tab 行已完全分离、无遮挡。
     - `docs/screenshots/home-dark-1440.png`（`readme-2`）：三张分类卡下方留白干净，底缘未再出现下一行卡片的 6px 残线。
     - `docs/screenshots/entry-glassmorphism-dark-360.png`（`readme-3`、`readme-4`）：因 `scripts/check-visual.mjs:93` 固定 `scrollY: 36`，底部「雪山 / 星空 / 渐变」tab 行完整保留在画面内；页头第二行呈「风格流派 / 材质与光影 / 动效与微交互」+ 流内「全部分类 ›」按钮，无右缘硬切残字。
     - `docs/screenshots/nav-menu-dark-1440.png`（`readme-5`）：仍为闭合态顶部导航，未展开「产品 / 文档」或头像二级下拉菜单（与 `scripts/lib/shot.mjs` 不模拟 hover 的实现一致）。

### 4.3 新回归记录与二轮清零核验

- **一轮复拍捕获的新回归（2 条同源记录，阶段备注转录）**：
  - `reg-1`（priority: medium）与 `reg-3-1`（priority: medium）：一轮精修对 `mobile-9` 采用 absolute 实底按钮，在全部 360px 截图顶部导航行（`cat-materials-light-360`、`demo-clock-dark-360`、`recipes-list-dark-360`、`graph-dark-360`、`entry-toast-dark-360`、`entry-command-palette-dark-360`、`path-zero-to-glass-dark-360`、`home-light-360`）均压住第 4 项「色彩与主题」中后段，仅露出孤儿「色」字且无渐隐，形成硬切毛刺观感。
  - 另据 `src/styles/global.css:1871-1874` 源码注释，一轮 `light-08` 直接改 `.entry-meta` 基类曾令 `.res-card` 资源卡标签竖排堆叠。
- **二轮修复与复核**：HEAD `42809ad` 已落入 `.site-nav-row` 流内排版 + 16px 尾渐隐（`Base.astro:114-127`、`global.css:752-833`）及 `.entry-meta--stack` 限定作用域（`global.css:1871-1886`），二轮回归统计 `新回归 = 0`。本会话目视核查 `docs/screenshots/audit-r5-after/cat-materials-light-360.png` 与 `docs/screenshots/audit-r5-after/resources-light-360.png`，确认 360 导航行无孤儿「色」字残留、资源卡标签已恢复横排。

---

## 五、门禁实测

### 5.1 本会话直接实跑（真实执行并核验输出）

**1. `git -C F:/ZCodeData/UIUX/uiux-atlas log --oneline -2`**

```text
42809ad feat: V12 — 第五轮全站视觉批判与精修(含复拍回归验证)/README 九张截图确定性重拍与 check:readme-shots 机检门禁/批量评审截图脚本 shoot-audit;README 校准
7a4258c docs: R2 交付报告归档(round22)
```

**2. `cd F:/ZCodeData/UIUX/uiux-atlas && node scripts/check-visual.mjs --readme`（exit 0，9/9 PASS）**

```text
check-visual(--readme):Edge = C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe
check-visual(--readme):dist 静态伺服 http://127.0.0.1:49735/uiux-atlas/(模式:README 九张 docs/screenshots;阈值 0.1000%)
  [shot] home-dark-1440 (421461B, 2439ms, 0d71287d)
  [shot] home-light-1440 (452427B, 2778ms, 32bedfe0)
  [shot] entry-glassmorphism-dark-1440 (767093B, 2849ms, 886f69a5)
  [shot] entry-glassmorphism-light-1440 (746801B, 2879ms, 8f6bf4ac)
  [shot] entry-glassmorphism-dark-360 (195644B, 3058ms, f6ad1ac9)
  [shot] nav-menu-dark-1440 (376776B, 2739ms, 71f181e0)
  [shot] resources-light-1440 (183291B, 2125ms, 129c8c73)
  [shot] trends-dark-1440 (196034B, 2205ms, fb794300)
  [shot] dataviz-colorblind-dark-1440 (397461B, 2742ms, eab58411)
  [PASS] README 首页 dark · 变化像素 0/1296000 = 0.000000%(阈值 0.1000%)
  [PASS] README 首页 light · 变化像素 0/1296000 = 0.000000%(阈值 0.1000%)
  [PASS] README 条目 styles/glassmorphism dark · 变化像素 0/1296000 = 0.000000%(阈值 0.1000%)
  [PASS] README 条目 styles/glassmorphism light · 变化像素 0/1296000 = 0.000000%(阈值 0.1000%)
  [PASS] README 条目 styles/glassmorphism dark 360px · 变化像素 0/266400 = 0.000000%(阈值 0.1000%)
  [PASS] README 条目 components/nav-menu dark · 变化像素 0/1296000 = 0.000000%(阈值 0.1000%)
  [PASS] README 资源页 light · 变化像素 0/1296000 = 0.000000%(阈值 0.1000%)
  [PASS] README 趋势页 dark · 变化像素 0/1296000 = 0.000000%(阈值 0.1000%)
  [PASS] README 条目 dataviz/dataviz-colorblind-safe dark · 变化像素 0/1296000 = 0.000000%(阈值 0.1000%)
check-visual(--readme):PASS — 9 页全部通过 README 截图对比
```

### 5.2 上游阶段门禁记录（阶段备注转录，**本会话未重跑**）

以下门禁由截图基建阶段与精修阶段在各自会话中执行并报绿，本撰稿会话未重跑，按事实如实转述：

- **截图基建阶段实跑（备注转录）**：
  - 五步确定性验证链：`pnpm run build`（511 页）→ `node scripts/check-visual.mjs --readme --update` → `pnpm run build` → `node scripts/check-visual.mjs --readme`（9/9 PASS、0 变化像素、双跑九张 sha256 逐一相同）→ `node scripts/shoot-audit.mjs docs/screenshots/audit-r5 scripts/audit-r5.manifest.json`（46/46 PASS）。
  - 基建自检：`npx astro check`（0 errors / 0 warnings / 25 hints）、`pnpm run build`（511 页）、`node scripts/check-visual.mjs` 常规模式（11/11 PASS、全部 0 变化像素）、`pnpm run check:readme-shots`（9/9 PASS）。
- **精修阶段实跑（备注转录）**：
  - `pnpm exec astro check`：0 errors / 0 warnings（25 hints 全在未触碰文件）；`pnpm run build`：511 页成功；`node scripts/check-theme-contrast.mjs`：12/12 PASS。
  - 其余门禁全绿：`check-perf`（36 项，未破字节预算）、`check-layout`（51/51）、`check-a11y-static`（511 页 0 违规）、`verify-dist`（子路径 26,386 处 0 漏网）、`verify-entries`、`verify-registry`（37/37）、`check-relations`（exit 0）、`check-demo-kit`、`check-graph`（37 项）、`check-demo-tour`、`test-mcp-server`（35/35）、`verify-prompt-test`；另自写图谱包含判定脚本验证 zh/en 均 225/225 节点落在唯一簇框内、0 越界（修前 83/225 越界）。
  - `check-theme-fx`：**首跑 FAIL**（`site-liquid-toggle` 出现单帧 headless 合成瞬时伪影，与 spec 附录记录同类），**复跑 exit 0（10/10 PASS）**。
  - 注：精修阶段未自行执行 `check-visual` / `check:readme-shots`（按流程分工交由统一重拍）；其中 `check:readme-shots` 已在 5.1 本会话实跑通过，常规 `check-visual` 及其余 15 项门禁在最终提交 `42809ad` 上未于本会话复跑。

---

## 六、无法机器验证项

1. **上游门禁在本会话未复跑**：除 `node scripts/check-visual.mjs --readme` 外，`check:all` 其余 15 项（含常规 11 页 `check-visual`、`check-theme-fx`、`astro check` 等）与自写图谱簇框包含断言在 `42809ad` 上均系上游阶段备注转录，本会话未逐项重跑。
2. **折叠线下 6 项未决的视觉呈现**：`dark-5` / `light-06` / `newpages-3` / `mobile-12`（`.next-panel`）、`light-10`（配方 demo 标题）与 `newpages-4`（配方/路径页尾互链面板）位于首屏视口之外，现行首屏确定性截图（`1440×900` / `360×740`）无法覆盖，仅靠源码与产物 HTML 静态核对。
3. **透明 `::after` 触控热区与真实触屏手感**：`dark-6`（`DemoControlBar`）、`dark-7`（`.tst-btn`）及 `readme-4` 页头按钮的 `::after` 扩边在静态 PNG 上不可见，且 360px 真机拇指命中准确率、横滑惯性及图谱横向滚动体感无法由无头截图验证；此外 `newpages-2` 仅在 360 档恢复至 WCAG 2.5.8 24px，几何上无法满足站内 44px 纪律。
4. **交互悬停态与动态视觉流畅度**：`readme-5`（`nav-menu-dark-1440.png` 需 hover 展开「产品 / 文档」或头像二级菜单）及站点液态切换动画流畅度、同步音效听感在 `prefers-reduced-motion: reduce` 静态截图配方下无法验证；`check-theme-fx` 在无头 Edge 中仍存在偶发单帧合成伪影（精修阶段首跑即触发一次）。
5. **未决项 13 条的逐项「未生效 vs 无法判定」明细**：阶段备注仅提供聚合计数（`未生效: 1`、`无法判定: 12`）与合并清单，无法仅凭备注反推唯一一条「未生效」对应哪一具体 ID。

---

## 七、后续建议（3 条）

1. **补齐视口外与交互态取证，收口剩余未决项**：为 `audit` 清单补充带 `scrollY`（沿用 `scripts/lib/shot.mjs:269` 已落地能力）的页底截图以复验 `.next-panel` 与配方/路径互链面板（收口 `dark-5`/`light-06`/`newpages-3`/`mobile-12`/`light-10`/`newpages-4`）；若希望 `nav-menu-dark-1440.png`（`readme-5`）展示二级下拉聚合，可在 `shot.mjs` 为该条目增加可选确定性 `hoverSelector` 步骤后重拍并同步 `check:readme-shots`。
2. **结合技法数据批次推进移动端筛选折叠与图谱联动守卫**：待技法数据入库后按 `mobile-2` 后半建议设计 `<640` 折叠筛选抽屉，控制移动端首屏停靠高度；同时在 `check-graph` 中增加断言，确保 `src/styles/global.css:5085-5101` 的 `.graph-svg` `min-width: 976px` 与 SVG `viewBox` 宽度同步，防止日后扩容条目时 `newpages-2` 24px 命中底线回退。
3. **发布前执行一次完整 `pnpm run check:all` 并固化 `check-theme-fx` 稳定性**：在最终推送或发版前于当前 HEAD（`42809ad`）完整串跑 `pnpm run check:all`（含常规 11 页 `check:visual` 与 9 页 `check:readme-shots`），并评估为 `check-theme-fx` 的 `site-liquid-toggle` 单帧合成伪影加入诊断输出或明确重试策略。
