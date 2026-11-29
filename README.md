[English](README.en.md) | 简体中文

<div align="center">

# uiux-atlas · UI/UX 设计全解图集

**面向 AI Coding 用户 · 现代 UI/UX 设计全解图集 · Astro+React 参数化 Playground · 结构化复刻 Prompt**

[![在线站点](https://img.shields.io/badge/%E5%9C%A8%E7%BA%BF%E7%AB%99%E7%82%B9-rethymus.github.io%2Fuiux--atlas%2F-22c55e?logo=githubpages&logoColor=white)](https://rethymus.github.io/uiux-atlas/)
[![astro](https://img.shields.io/badge/astro-%5E5.7-ff5d01?logo=astro&logoColor=white)](#-技术栈)
[![条目 225 · 分类 10](https://img.shields.io/badge/%E6%9D%A1%E7%9B%AE-225%20%C2%B7%20%E5%88%86%E7%B1%BB%2010-3CD3FE)](#-项目是什么)
[![license](https://img.shields.io/badge/license-MIT%20%C2%B7%20CC%20BY--NC%204.0-6db2ff)](#-许可)

> 灵感与设计语言源自五路设计研究(Apple HIG / TDesign / 字节 Arco+Semi / 画廊趋势 / 可复用代码),完整取舍记录见 [docs/design-spec.md](docs/design-spec.md)。

</div>

> [!IMPORTANT]
> 这是**设计学习图集**,不是组件库,也不提供生产级组件源码。每个条目的 demo 是**教学实现**:为讲清原理做了简化,不应原样搬进生产项目。

> [!WARNING]
> 平台专有材质——Fluent Acrylic / Fluent Mica / Liquid Glass / SwiftUI 材质等——在 Web demo 中是**近似复现**。官方不公布(或只公布部分)的数值,条目内均以「社区近似」如实标注,见 `materials/fluent-acrylic`、`materials/liquid-glass`、`materials/swiftui-materials` 等对应条目。

> [!CAUTION]
> 条目中的官方数值与浏览器支持状态核验于 **2026-11-20/21 调研时点**。规范与平台文档会漂移,使用前请以各官方文档站为准;每条条目的 `schema.json` 均附一手来源 URL(`sources` 字段)。

> [!NOTE]
> 纯静态站点:无后端、无账户体系、无追踪、无数据上传。所有交互(参数调节、prompt 生成、主题切换)均在浏览器本地完成。

## 📖 项目是什么

uiux-atlas 把现代前端的 UI/UX 设计知识点拆成 **225 个条目 × 10 大分类**(styles 20 / materials 28 / motion 44 / color 20 / type 17 / layout 16 / components 37(其中 AI 界面子分组 6 条,`subgroup="ai"` 为第七子分组值)/ icons 12 / dataviz 12 / principles 19;参数化星级分布 3★ 133 / 2★ 90 / 1★ 2;总数 225 为 `node scripts/verify-entries.mjs` 本次实跑结果 `{"expected":225,"found":225,"techniquesVocab":196,"problems":0,"notices":102}`(上轮 224 → 225 的 +1 为机制批吃狗粮条目 `motion/demo-clock`,见功能表「demo-kit 确定性演示基建」行),分项计数取自该脚本期望清单、星级分布逐条实扫各 `schema.json`),每条目都由四要素构成:**① 可交互实例**(React 岛屿 demo,视觉即改即见)、**② 代码拆解**(双语四段讲解:结构与 DOM / 样式与参数 / 动效与交互 / 参数敏感度)、**③ 参数实时调节**(面板由条目 `schema.json` 自动生成控件,改动即时注入)、**④ 一键复刻 Prompt**(把当前参数快照浓缩成结构化 prompt,「复制复刻 Prompt」一键复制给任意 AI agent)。

条目数据模型是三件套,放在 `src/content/entries/{category}/{slug}/` 下:

| 文件 | 内容 |
|---|---|
| `schema.json` | 元数据 + 参数契约:名称(含中文 `nameZh`)、分类、来源体系、参数化星级(1–3★)、params(6 种类型)、场景/避免、a11y、浏览器支持、回退、`sources` 一手来源、`promptTemplate` |
| `zh.mdx` / `en.mdx` | 双语正文,按四段 h2 拆解,渲染进条目页 |
| `demo/Demo.tsx` | 可交互演示(React 岛屿),与参数面板共享同一 store |

## 📸 效果演示

**以下九张均为真实运行画面,非设计稿**:全部于 2026-11-23 按发布前的最终状态(当时全集 186 条目、10 分类,带页头搜索钮与返回钮)重拍,来源是本地 `pnpm run build` 产物的预览(部署子路径 `/uiux-atlas/` 下)。表中「在线地址」即线上站点的对应页面,可直接打开对照;本地复现:`pnpm dev` 后访问 `http://localhost:4321/uiux-atlas/…`——把在线地址里的 `https://rethymus.github.io` 换成 `http://localhost:4321`,即是同一页面。注:截图定格后公式与算法域 8 条(186 → 194,2026-11-24)与 AI 界面子分组 6 条、设计配方层 `/recipes/`(194 → 200,公式批之后入库)、V7 前沿材质域 10 条(200 → 210)、V8 前沿材质二批 4 条(210 → 214)与 V11 液态主题切换动效域 10 条(214 → 224)、机制批吃狗粮条目 motion/demo-clock(224 → 225,demo-kit 载体)才落地,九个页面的页面形态不受影响,仅各分类计数以当前构建为准;截图未重拍。

| 主题 | 页面 | 截图 | 在线地址 |
|---|---|---|---|
| 深色 | 首页(live hero 演示 + bento 分类) | ![深色首页](docs/screenshots/home-dark-1440.png) | `https://rethymus.github.io/uiux-atlas/` |
| 浅色 | 首页 | ![浅色首页](docs/screenshots/home-light-1440.png) | `https://rethymus.github.io/uiux-atlas/`(切浅色主题) |
| 深色 | 条目页 styles/glassmorphism(demo + 参数面板) | ![深色条目页](docs/screenshots/entry-glassmorphism-dark-1440.png) | `https://rethymus.github.io/uiux-atlas/styles/glassmorphism/` |
| 浅色 | 条目页 styles/glassmorphism | ![浅色条目页](docs/screenshots/entry-glassmorphism-light-1440.png) | `https://rethymus.github.io/uiux-atlas/styles/glassmorphism/`(切浅色主题) |
| 深色 | 条目页 components/nav-menu(顶部导航 + 头像 hover 菜单) | ![导航菜单条目页](docs/screenshots/nav-menu-dark-1440.png) | `https://rethymus.github.io/uiux-atlas/components/nav-menu/` |
| 浅色 | 资源导航页(30 条 × 五组) | ![浅色资源页](docs/screenshots/resources-light-1440.png) | `https://rethymus.github.io/uiux-atlas/resources/` |
| 深色 | 趋势追踪页(兴起/退潮 + 口径标注) | ![趋势追踪页](docs/screenshots/trends-dark-1440.png) | `https://rethymus.github.io/uiux-atlas/trends/` |
| 深色 | 条目页 dataviz/dataviz-colorblind-safe(色盲安全四视图模拟) | ![色盲安全条目页](docs/screenshots/dataviz-colorblind-dark-1440.png) | `https://rethymus.github.io/uiux-atlas/dataviz/dataviz-colorblind-safe/` |
| 深色 | 条目页移动端 360px(demo 先行、面板紧随) | ![移动端条目页](docs/screenshots/entry-glassmorphism-dark-360.png) | `https://rethymus.github.io/uiux-atlas/styles/glassmorphism/`(360px 视口) |

## ✨ 功能特性

| 功能 | 状态 | 说明 |
|---|---|---|
| 十分类 225 条目双语站点 | ✅ | 225 条目 × 中英双语 = 450 篇 MDX 正文;双语三层路由(zh 无前缀,en 在 `/en/`)+ 资源页、趋势页、配方页、路径页、图谱页,`astro build` 产出 511 页(本次实测 51.55s;verify-dist 门禁覆盖其中 510 页,另 1 页为 404 错误页)。**条目/MDX 规模以本行 + `verify-entries` 门禁实测为权威口径**(本次实跑 `{"expected":225,"found":225,"techniquesVocab":196,"problems":0,"notices":102}`;上轮 224 → 225 的 +1 为机制批吃狗粮条目 `motion/demo-clock`,见「demo-kit 确定性演示基建」行);`docs/design-spec.md` 开头与附录的「43 条 × 86 MDX」为 MVP 时点遗留记录、历次升版未回填,不作为规模口径(见「设计体系」节说明) |
| 液态主题切换动效域(10 条,motion 33 → 43,含波浪涌入 / 湍流液缘 / 揭示转场族 / 切换钮液态变形 / 元素级翻转换肤) | ✅ | motion 新增 10 条液态主题切换条目(b35-theme-liquid 批,调研 `out/design-study/20-theme-liquid-transitions.md` 背书):`theme-wave-flood`(波浪涌入,3★)/ `theme-turbulence-edge`(湍流液缘,2★)/ `theme-reveal-wipes`(揭示转场族,2★)/ `theme-flip-stagger`(元素级翻转换肤,2★)/ `theme-toggle-morph`(切换钮液态变形,2★)/ `theme-metaball-bridge`(液滴连接桥,3★)/ `theme-goo-filter`(Gooey alpha 阈值滤镜,3★)/ `theme-css-blobbing`(纯 CSS 形状融合,3★)/ `theme-water-fill`(注水指示,3★)/ `theme-liquid-reveal`(液体主题切换,3★;即本表下一行 Liquid Theme Reveal 的条目本体)。全部并入 `verify-entries` 缺失强制校验(本次实跑 `{"expected":225,"found":225,"techniquesVocab":196,"problems":0,"notices":102}`,motion 44/44);每条 `schema.json` 带 `sources`(共 31 则,本次实扫 5/4/3/4/5/2/1/1/3/3 则)与 demo 级 `data-fx-stage` / `data-fx-toggle` / `data-fx-duration` 演示契约;动效真画出由 `check:theme-fx` 门禁逐条实拍断言(见「快速开始」命令表),`astro check` 本次实测 345 files,0 errors / 0 warnings + 24 hints(逐条口径见命令表行) |
| Liquid Theme Reveal:站点明暗切换采用液体揭示与同步音效 | ✅ | 页头主题切换钮升级为液体揭示(可复用模块 `src/lib/liquid-theme/`,零依赖:reveal / sound / useLiquidTheme 三层;技术依据 `out/design-study/20a-theme-liquid-spike.md` 无头 Edge spike S1–S10):**四阶段液体动画** pour(点击手势内同步发出)→ splash(液柱落底)→ rise(液面上涨)→ finish(完成),视图过渡真快照双层(旧主题垫底 + 新主题动态 SVG clipPath 揭示层,两层逐像素对齐、表单值保留)、时长 1600ms、液体自按钮实际中心流出覆盖视口;**同步音效**(站点首个音效系统,接入前站内无音效,如实说明)四阶段本地合成(流出滴落 / 落底水花 / 上涨流水 / 完成短钟,切深 ×0.78 偏低沉、切浅 ×1.26 偏清亮),**音效默认关闭**,页脚「切换音效」区可开启、调音量与四阶段试听,设置持久化 `localStorage("atlas-sound")`;**reduced-motion 与不支持时直切**——`prefers-reduced-motion: reduce` 或无 `document.startViewTransition` 时时长视作 0、只发 finish 直切(音效开时只给简短反馈),语义零回归(防闪烁 BeforePaint 脚本、持久化键、aria-pressed、theme-color 双 meta、键盘操作全部保留);模块动态 `await import()` 懒加载,重复点击「先 skip 再启动」不锁死,resize / 进后台即时收尾,音频不可用时静默降级、切换不受影响;完整接入说明见 [docs/liquid-theme.md](docs/liquid-theme.md)(含本地运行方式)。门禁:`check:theme-fx` 的模块级断言组 M1–M3 与「站点液体切换」断言组 S1–S15(见「快速开始」命令表,本次实跑全部 PASS);接入使站点页高变化,light 两页视觉基线(home-light / en-home-light)按「双跑 diff=0」纪律重建,`check:visual` 本次实跑 11/11 PASS |
| 公式与算法域(8 条,全部含零依赖 JS 实现) | ✅ | 全集 186 → 194 的 +8:`type/modular-scale-math`(模数倍率公式)/ `type/rhythm-formula`(行高韵律公式)/ `color/oklch-conversion`(OKLCH 转换公式)/ `principles/contrast-ratio-formula`(对比度比值公式)/ `layout/grid-math`(网格数学)/ `dataviz/scale-functions`(标度函数)/ `motion/spring-integrator`(弹簧积分器)/ `motion/easing-math`(缓动函数数学);每条 = 公式拆解 + 可调参数 + **零依赖 JS 参考实现**(demo 内联原生实现,不引第三方库);分域落点 type 15 → 17 / color 19 → 20 / layout 15 → 16 / motion 31 → 33 / dataviz 11 → 12 / principles 18 → 19,全部并入 `verify-entries` / `verify-dist` 强制缺失校验(本次实跑 `{"expected":225,"found":225,"techniquesVocab":196,"problems":0,"notices":102}`、verify-dist `{"checked":510,"missing":0,"contentFails":0}`) |
| 设计配方层(`/recipes/`,8 份,组合条目 + 复合复刻 Prompt) | ✅ | `/recipes/`(zh)与 `/en/recipes/`(en)列表页 + `/recipes/{id}/` 配方详情页 ×8 ×双语:把既有条目组合成完整方案的配方层,8 份 = `glass-card-pro`(玻璃卡片·完整版)/ `dashboard-tile`(仪表盘数据卡)/ `segmented-form-flow`(分段表单流)/ `command-surface`(命令面板方案)/ `media-hero`(媒体主视觉)/ `notification-stack`(通知堆叠)/ `onboarding-journey`(引导旅程)/ `analytics-table`(分析表格),全部 published、无 draft 占位。每份配方 = **组合条目 `combines`**(3–4 条既有条目;构建期守卫 slug 必须真实存在,写死死链直接构建失败,`src/pages/recipes/[id].astro` `assertRecipesValid`)+ **组合依据 `rationale`**(逐份注明调研小节出处,见 `src/data/recipes.ts` 头注与 `out/recipes-manifest.json`;组合依据出处档案已入库(`out/design-study/16-composition-recipes.md`))+ **复合复刻 Prompt**(目标 → 逐组件参数快照——参数默认值构建期直接读各条目 `schema.json`,序列化复用 `store.serializeParamValue` 与条目页导出同一形态 → 逐组件验收要点(`promptTemplate.acceptance` + 配方级 seeds);实现 `src/lib/recipePrompt.ts`,为 `prompt.ts` 的配方层兄弟实现、`prompt.ts` 零改动;详情页复制钮与条目页同源,「复制复刻 Prompt」/「Copy replication prompt」逐字文案由 verify-dist 逐页断言);demo 为 8 个配方级岛屿组件(`src/components/recipes/`,注册表存组件键、页面静态解析后挂岛,数据层不牵 React)。本次实测:build 产出配方页 18 页(`dist/recipes/`、`dist/en/recipes/`),verify-dist 逐页 0 缺失,`check:live --dist` 干跑 510 条全部可达(0.4s),`dist/llms.txt` 287 行含 `## recipes 设计配方 / Design recipes (8)` 节 |
| 学习路径层(`/paths/`,6 条,有序步骤+为什么现在学+自测清单+localStorage 进度) | ✅ | `/paths/`(zh)与 `/en/paths/`(en)列表页 + `/paths/{id}/` 路径详情页 ×6 ×双语:把既有条目与配方编排成有序学习路线的第三知识层(原子条目 → 组合配方 → 学习路径),6 条 = `path-zero-to-glass`(从零到一块玻璃卡,样板)/ `path-motion-fundamentals`(动效基本功)/ `path-color-systems`(色彩系统)/ `path-design-tokens`(设计令牌工程)/ `path-ai-interface`(AI 界面工程)/ `path-accessibility-essentials`(无障碍必修),全部 published、无占位。每条路径 = **目标人群 `audience` + 学完能做什么 `outcome` + 有序步骤 `steps`**(步骤只存「引用」不存内容:kind="entry" 引用真实条目 slug、kind="recipe" 引用已发布配方 id,构建期守卫 `assertPathsValid` 仿 `assertRecipesValid`——写死失效引用直接构建失败;每步附「为什么现在学」`whyNow` 双语一句话,排序依据 `out/design-study/18-learning-paths.md` §3)+ **完成自测清单 `checklist`**(勾选进度由路径详情页纯脚本承载,localStorage 键 `atlas-path-<id>`,零依赖、无岛屿,与资源/趋势页同级——`src/components/paths/PathsDetail.astro`);数据注册表 `src/data/paths.ts` 保持可序列化(llms.txt / sitemap 构建期直接消费;清单档案 `out/paths-manifest.json` 已入库);调研背书 `out/design-study/18-learning-paths.md`(「设计系统学习路径:课程论专项研究」,2026-11-26:Apple HIG JSON 端点 / M3 sitemap 全量 378 URL / AntD / TDesign 源码目录 / Arco / Semi / NN/g 存档快照 / Crossref 五篇文献元数据一手核验,不可用情况如实记录,附录 §6 核验台账)。本次实测:build 产出路径页 14 页(`dist/paths/`、`dist/en/paths/`,列表 ×2 + 详情 ×2 ×6),verify-dist 逐页 0 缺失,`check:live --dist` 干跑 510 条全部可达(0.4s),`dist/llms.txt` 287 行含 `## paths 学习路径 / Learning paths (6)` 节 |
| 关系图谱与下一步推荐(条目页「下一步学什么」面板 + /graph/ 分簇图,构建期确定性生成) | ✅ | 站内条目关系网络(调研背书 `out/design-study/19-knowledge-graph.md`「文档知识图谱与下一步推荐」,2026-11-26:MDN `Related concepts`/`See also`、Stripe NextSteps 组件与正文先修句式、Diátaxis 四类转向关系、NN/g 渐进披露数量上限、d3-force 官方 static layout 确定性依据,均一手核验)。**数据层 `src/data/relations.ts`**(零依赖、不进岛屿、仅构建期被条目详情页与 /graph/ 消费;所有站内地址经 `src/lib/urls.ts`)两层结构:**① 人工精选层** `curatedRelations` 共 **456 条精选关系、覆盖 225 个条目**(本次 registry 级实测,`dist/registry/graph.json` 精选边 456 条、端点去重恰为全集 225 条;V9 既有内联 178 条原位保留 + `src/data/relations.parts/` 七个分文件 278 条新增——原五分文件 251 条 + `part-theme-liquid.ts` 24 条(液态主题切换族:b35 批 10 条新条目每条 2 条出边 + `motion/view-transitions`、`color/theme-transition` 两条既有条目出边指向新条目,配平每条新条目面板恰 3 条推荐)+ 本轮 `part-demo-kit.ts` 3 条(机制批:`motion/demo-clock` 2 条出边 pairs-with `spring-integrator` / `count-up` + `scroll-driven-animations` 1 条入边指向 demo-clock,入边方向推荐由 reverse 推导层自动补齐,demo-clock 面板恰 3 条不稀疏);part 新增每条必须带 `evidence` ≤60 字逐字引文,`assertCuratedEvidence` 构建期对目标条目 zh.mdx / schema.json 做空白归一子串核对、核对不过直接构建失败,既有内联 178 条豁免;b32/b33 两批 80 条的映射档案 `out/mapping/b32-relations-a.json` 与 `out/mapping/b33-relations-b.json` 继续在库,b34 分文件与 b35 part 新增以逐字引文为依据、无独立映射档案),关系枚举收敛 4 种:requires / extends / pairs-with / contrasts(19 号调研 §4.1 判定句式);**② 推导层**(全部有依据,无填充):路径下一站 path-next = 条目是某已发布路径第 N 步 → 推荐第 N+1 步(理由引用该步现成 whyNow)、反向推导 reverse = 每条精选关系 A→B 同时给 B 一条关于 A 的推荐(理由点明出处条目并引用 A 的原句)、路径归属 path = 读 `src/data/paths.ts` steps、配方归属 recipe = 读 `src/data/recipes.ts` combines;取数顺序 本条目精选(≤2)> 路径下一站 > 反向推导 > 路径·配方归属,按目标去重后 **1–3 条**(19 号调研 §4.2 数量纪律)——「同分类相邻」±1 序位填充层已删除,面板不再凑数:V9 时代 214 页中有 107 页的面板完全由该填充层构成(按 V9 算法复算),本次实测填充项 0,推荐不足 3 条的面板如实显示更少条目;构建期守卫 `assertRelationsValid`(精选 slug 存在 / kind 值域 / 数量纪律全检)+ `assertCuratedEvidence`(part 新增引文逐字核对),仿 `assertPathsValid`——写死失效引用直接构建失败。**条目页「下一步学什么」推荐面板**(`EntryDetail.astro`,纯构建期数据无岛屿):门禁 `check:relations` 本次实跑 zh 条目页 225 张逐页含 `data-next-panel` 标记,推荐总数 675 条 = 每页 1–3 条有依据的推荐(稀疏 = 可用推荐 <3 条的面板 0 条,`MAX_SPARSE=0` 哨兵,登记表 `SPARSE_ALLOWLIST` 当前为空);来源分层 curated=419(本条目精选)/ path-next=22(路径下一站)/ reverse=221(反向推导)/ path=9 + recipe=4(路径·配方归属);en 条目页同源同构(本次实扫 en 225 页同为 675 条、同一来源分布);每条 = 关系词 Chip + 目标条目链接 + 一句理由(NN/g 信息 scent:理由必须承诺目标页内容)+「查看知识图谱 →」站内互链。**`/graph/` 与 `/en/graph/` 知识图谱页**(静态 SVG 构建期生成,同一数据永远同一张图;零 JS、无动画、reduced-motion 天然安全;`src/pages/graph.astro` 与 `src/pages/en/graph.astro`):本次实测 239 节点 = 225 条目 + 8 配方 + 6 路径资源外节点,边 518 = 配方组合 28 + 路径步骤 34 + 精选 456(先修 19 / 延伸 25 / 搭配 325 / 对比 87,svg viewBox 976×698);确定性布局构建期一次算定(簇内 ≤8 单环、≤15 双环、>15 网格,19 号调研 §3.3),节点 = 原生 SVG `<a>`(可点、可 Tab、`<title>` 悬停提示),页尾按关系类型分组的文本版关系清单(无 JS 也能用),移动端整图横向滚动;图谱可达性 = 页脚「分类导航」列 + 首页入口行(页头导航按 hg-01 + check-layout vd01 门禁锁在 11 枚链接,不增);图谱交互与 `check:graph` 行为门禁已由 V10b(提交 `ae76a3e`)落地:悬停/键盘聚焦高亮关联(is-hot/is-dim,其余节点与边淡出)、`role="status"` 关系读数行、标题/id 筛选定位,zh/en 抽成 `src/components/GraphView.astro` 唯一实现(graph.astro 18 行 / en/graph.astro 20 行委托);`check:graph` 本次实跑 37 项断言全部通过(exit 0),视觉基线随之扩至 11 页。**门禁同步**:verify-dist 图谱页 ×2 标记(graph-nodes / graph-node-hit / gn-entry)与 data-next-panel 缺席断言(本次实跑 `{"checked":510,"missing":0,"contentFails":0}`);check-layout gv-01 图谱带框 viewBox 不变量(本次实跑 51/51);sitemap 与 llms.txt 构建期收录图谱页(llms.txt 本次实测 287 行,含 `## graph 知识图谱 / Knowledge graph` 节);新增 `check:relations` 门禁(见「快速开始」命令表) |
| 交互法则域(第十分类 `principles`,15 + 3 + 1 条) | ✅ | `fitts-law` / `hick-law` / `millers-law` / `jakobs-law` / `peak-end-rule` / `doherty-threshold`(交互节奏 <400ms)/ `teslers-law` / `gestalt-proximity` / `gestalt-similarity-closure` / `serial-position` / `von-restorff` / `apg-patterns`(W3C ARIA APG)/ `wcag-checklist` / `prefers-contrast` / `keyboard-navigation`;来源以 W3C(APG / WCAG 2.2)与 Laws of UX 为主,逐条见各 `schema.json` 的 `sources` 字段;verify-entries 本次实跑 principles 19/19;二批 +3(`aesthetic-usability` / `goal-gradient` / `pareto-principle`,调研 12§14)见「全量扩编九批」行,公式批 +1(`contrast-ratio-formula`)见「公式与算法域」行;分类色 token `--cat-principles` 已补(见「设计体系」要点 2 注,原缺注已销) |
| 全量补全(97 → 142 条,九分类 → 十分类) | ✅ | 布局 +8(`anchor-positioning` / `subgrid` / `masonry-columns` / `grid-lanes` / `holy-grail` / `auto-fit-minmax` / `position-sticky` / `safe-area`)/ 排版 +6(`cjk-typography` / `text-wrap-balance` / `measure-line-length` / `wcag-text-spacing` / `font-display-strategy` / `drop-cap-initial`)/ 色彩与主题 +5(`p3-wide-gamut` / `semantic-token-layers` / `m3-tone-surfaces` / `color-psychology-ui` / `theme-transition`)/ 风格史 +3(`maximalism` / `classic-brutalism` / `spatial-ui`)/ 动效 +6(`m3-duration-tokens` / `easing-pairs` / `choreography` / `parallax` / `haptics-web` / `page-transitions`)/ dataviz +2(`dataviz-chart-selection` / `dataviz-color-ordering`),合计 45 条,与交互法则域 15 条共同收口全量;调研背书 `out/design-study/11-modern-completion.md`(「现代新概念补研(全量补全)」,2026-11-22,BCD 一手口径;§1 锚点定位 / §2 text-wrap balance / §4 瀑布流与 Grid Lanes / §5–§7 spatial-ui·经典粗野主义·极繁主义 / §8 主题切换过渡),其余条目逐条溯源各 `schema.json` `sources`;verify-entries 本次实跑 `{"expected":225,"found":225,"techniquesVocab":196,"problems":0,"notices":102}`(全集口径,含本批与后续批次),build 本次实测 511 页 |
| Apple 材质层(参数化:中性色阶/采样模糊/叠色/内高光/细边框/焦点环统一参数) | ✅ | spec v2.6 §2.8:三档材质 token(`--mat-thin/regular/thick-*`:blur 12/20/28px × 叠色 tint α × 内高光 × 细边框 × 阴影,深浅两态)+ Apple 中性阶梯 `--ios-*`(systemGray 六阶等,官方值溯源 `out/design-study/09-apple-materials.md` §2)+ `.material` 工具类五面语义接入(站点 header / 过滤栏 / 参数面板 / 演示面板 / Prompt 导出框)+ 按压对 `--press-scale: 0.96` + 焦点环统一 `--focus-ring-*`(2px accent + offset 1px,apple.com 生产 CSS 逐字规格);落点 `src/styles/global.css`,`@supports` 门控回退,官方未公布量级如实标注;`check:contrast` 本次复跑 12/12 |
| 微交互域(按压反馈对/卡槽弹簧/浮层入场/指数衰减 shake/Toast 弹簧/阻尼感/丝滑工艺/滚动溢出) | ✅ | motion 分类 11 → 19:新增 8 条工艺/行为条目 `press-feedback`(按压反馈对)/ `slot-spring`(卡槽弹簧)/ `overlay-entrance`(浮层入场)/ `shake-decay`(错误抖动·指数衰减)/ `toast-spring`(Toast 弹簧入场)/ `damping-craft`(阻尼感设计)/ `smooth-craft`(丝滑工艺)/ `scroll-overflow`(滚动溢出行为),均带参数契约与 `prefers-reduced-motion` 降级;同批 styles 域 7 → 15(8 个风格史条目),另升级两条既有条目(toast 弹簧参数化、liquid-glass 折射/morph 参数化,见路线图 V3);verify-entries 本次实跑 225/225(全集口径)、build 本次实测 511 页 |
| 全量扩编九批(142 → 185 条,+43) | ✅ | 九批新条目,与既有全集并入同一 `verify-entries` / `verify-dist` 强制缺失校验:布局二批 b16 +6(`split-view` / `aspect-ratio` / `responsive-images` / `logical-properties` / `writing-modes` / `custom-scrollbar`)/ 排版二批 b17 +6(`tabular-numbers` / `baseline-grid` / `font-pairing` / `small-caps-features` / `vertical-rhythm` / `display-typography`)/ 色彩二批 b18 +5(`brand-color-system` / `dark-mode-patterns` / `status-color-system` / `color-functions` / `multi-theme-tokens`)/ 动效二批 b19 +6(`flip-technique` / `scroll-snap` / `magnetic-hover` / `kinetic-typography` / `progress-motion` / `handoff-curves`)/ 部件二批 +6(`cascader` / `collapse-panel` / `rate-score` / `stepper` / `timeline` / `upload-states`,components 24 → 30)/ 材质二批 b21 +4(`contact-shadows` / `specular-highlight` / `dimming-layer` / `depth-of-field`,materials 12 → 16)/ 图标二批 b22 +4(`icon-font-vs-svg` / `icon-button` / `favicon-stack` / `icon-system-design`,icons 8 → 12)/ dataviz 扩编 b23 +3(`small-multiples` / `chart-animation` / `chart-accessibility`,dataviz 8 → 11)/ principles 二批 b24 +3(`aesthetic-usability` / `goal-gradient` / `pareto-principle`,principles 15 → 18),合计 43 条;调研背书 `out/design-study/12-expansion.md`(「全量扩编所需新概念补研」,2026-11-22,MDN / web.dev / W3C(WAI-APG)/ Laws of UX / Ant Design 等一手抓取),43 条 `schema.json` `sources` 逐条 http(s)(verify-entries 逐条校验通过,本次实扫 43/43 无缺源);verify-entries 本次实跑 `{"expected":225,"found":225,"techniquesVocab":196,"problems":0,"notices":102}`,build 本次实测 511 页(全集 225 = 九批 43 + command-palette 1 条,见下方命令面板行 + 公式与算法域 8 条,见上方公式域行 + AI 界面子分组 6 条 + V7 前沿材质域 10 条,见路线图「全量条目」行与「已知局限」+ V8 前沿材质二批 4 条,见路线图「全量条目」行 + V11 液态主题切换域 10 条,见上方「液态主题切换动效域」行 + 机制批 demo-clock 1 条,见上方「demo-kit 确定性演示基建」行) |
| Ctrl+K 命令面板与站内搜索 | ✅ | 页头搜索钮或全局 Ctrl+K / Cmd+K 唤起全站命令浮层:对全部 225 条目做双语模糊搜索(子序列匹配,连击/词首加权;`matchMode=prefix` 前缀档为条目 demo 参数;本语种展示名 + 另一语种名 + `aliases` 全部参检),↑↓/Home/End 选择、Enter 直达条目页、Esc 关闭。`src/components/CommandPalette.tsx`(零第三方库):APG「Combobox with Listbox Popup」语义(`input[role=combobox]` + `aria-activedescendant` + `ul[role=listbox] > li[role=option]`,外层 `role=dialog` + `aria-modal`),focus trap、开面板锁 body 滚动并补偿滚动条宽度、关闭归还焦点给唤起者,Mac 显 ⌘K / 其余 Ctrl K(挂载后探测,避免水合不一致);数据 = `src/lib/paletteData.ts` 构建时 `getCollection("entries")` 注入 name/nameZh/aliases/category/star,`Base.astro` 全站单岛挂载(`client:load`)。**吃自己的狗粮**:面板本体即第 31 个部件条目 `components/command-palette`(3★;params `matchMode` / `maxResults` / `hotkeyDisplay`;sources 逐条 W3C ARIA APG,条目经 `PalettePanel` 复用同一实现)——条目计数 185 → 186 即由它带入,verify-entries 本次实跑 components 37/37;`dist/llms.txt` 本次实测 287 行,已收录该条目(components 节标 (37));verify-dist 每页检页头搜索钮标记 `data-palette-open`(本次实跑 510 页 0 缺失) |
| demo-kit 确定性演示基建(共享件 `src/lib/demo-kit/`,吃狗粮条目 `motion/demo-clock`) | ✅ | 零新增依赖的确定性演示基建五件套:`useDemoClock` 确定性时钟(单例 rAF + 固定步长 16.67ms 整数步推进——场景写成 f(seed, step) 纯函数即同 seed 同步逐帧一致,固定步长累加器出自 Glenn Fiedler「Fix Your Timestep!」,后台标签返回单帧封顶补步防螺旋)+ `mulberry32(seed)` 种子伪随机(演示随机量唯一合法来源,禁 Math.random——无重放语义)+ `DemoControlBar` 统一控制条(播放/暂停/速度/scrub/seed/录制,`data-dkc` 可观测标记)+ `recordCanvasToWebm` canvas→webm 录制导出(`captureStream()` + `MediaRecorder`,mime 候选 vp9→vp8→裸 webm 逐级探测;不支持环境探测后降级隐藏按钮,绝不渲染点了必炸的钮;录制是实时时钟画面、不承诺逐字节可复现——确定性承诺只覆盖渲染路径,边界如实写进条目正文)。**确定性证明门禁 `check:demo-kit`(18 项断言,本次实跑全 PASS)**:两次完全独立 Edge 会话(各自全新临时 profile、进程级重启)同 seed 2026 同 scrub 落点(step 24/96/168)逐帧逐像素比对 **exact=0**、seed 4321 同帧画面必须不同(实测 diff 14403/291600px,证明 seed 真在驱动场景)、控制条真实 UI 交互实证(RM 初始暂停 → 点播放 step 前进 → 暂停后冻结 → scrub 读数逐字)与 REC 实测录出 webm 2,439,176 字节(证据帧落 `out/demo-kit-proof/`,见「快速开始」命令表)。**吃狗粮**:条目本体即新增第 225 条 `motion/demo-clock`(2★,确定性星图 + 波形演示,全集 224 → 225),verify-entries 本次实跑 `{"expected":225,...}`、motion 44/44。渐进接入纪律:纯新增共享件不触碰任何既有条目 demo,既有条目按需逐条迁移 |
| 闲置自动导览(条目页共享机制 `src/lib/demo-tour.ts`) | ✅ | 条目页挂载后无任何交互闲置 `TOUR_IDLE_MS` 4s(4–6s 带内取下沿)→ 参数面板开始缓慢巡游:逐个滑杆型参数沿「官方默认(或分享链接恢复值)→ 预设点位(量程 75%)→ 回位」滑行,写值一律经 store.set(与手动拖杆完全同通道,面板滑杆/数值框同步动),绝不模拟鼠标指针;enum/color/cubicBezier/shadow 非滑杆型不参与;**任何 pointerdown / keydown / focus(document capture)立即停、且本页不再自启**(直到刷新),巡游中用户手动调参同样击杀、绝不覆盖用户调出的值;演示区滚出视口即停;`prefers-reduced-motion` 全停——RM 说明行「自动导览已在减少动态效果下停用」由 ParamPanel 直出 + global.css `@media (prefers-reduced-motion: reduce)` 显隐(零 JS 依赖,禁 JS 也显示,SSR 直出)。巡游是单程(全部参数走一遍即 done),不做无限循环。**行为门禁 `check:demo-tour`(13 项断言,本次实跑全 PASS)**:T1 等 6s 断言导览态 `data-tour-active="true"`(实测 onset 3400ms)、T2 巡游真的在动参数(10 次采样 12 个互异滑杆值)、T3 真实 pointerdown 立即停止(≤300ms 预算,实测 2ms)且滑杆瞬时回位巡游前基线、静置 5s 不再自启;T4 keydown(Shift 真实键位)同断言(实测 0ms);T5 reduce 观察 8.5s 永不启动;T6 RM 说明行可见且逐字;S4 SSR 直出 zh/en 产物 HTML 含 `data-tour-note` 与逐字文案(证据帧落 `out/demo-tour-proof/`,见「快速开始」命令表)。零依赖、零测试后门,无 JS 时机制整体不存在 |
| 封闭技法词表与「按技法」过滤(机制就绪,条目数据填充延后——如实标注) | ✅ | `src/data/techniques.ts` 封闭技法词表(`TECHNIQUES`,**196 条**,verify-entries 本次实跑词表自检 `techniquesVocab: 196`:从既有条目 aliases/name/nameZh 全量半自动提炼 + 人工校订归并同义词;封闭枚举——新增/删除技法只能改本文件,一切计数同源直算禁手写常量)。消费方四处:schema.json 可选字段 `techniques`(值必须命中词表,`src/lib/schema.ts` zod 构建期拒非法值、verify-entries 以本文件为唯一事实源复检)、FilterBar「按技法」过滤维(下拉只列本分类实际命中的词表条目,零值策略 count=0 不出现)、buildPrompt 产物「技法清单」段(promptTemplate.techniques 非空时输出)、llms.txt 条目行。**本批为机制基建:全集 225 条 `schema.json` 的 `techniques` 数据填充延后下一批(本次实扫 0 条声明——过滤维自然空转只剩「全部」、prompt 技法清单段暂无条目落入,均不报错),如实标注** |
| 参数皮肤预设机制(机制就绪,条目数据填充延后——如实标注) | ✅ | `src/lib/presets.ts`(纯机制,零新增依赖,store.ts 零改动,全部写值走 store.set 既有单通道):消费 schema.json 的条目级可选字段 `presets`(双语 name + values 键值对;verify-entries 校验 values 键必须命中本条目 params;越界/形状不符防御性收敛或跳过,不炸面板)。两条路径:① WorkbenchPanel 预设 chip 行(点击整组应用 `applyPreset`——先复位官方默认再逐键写入,未知参数名跳过不中断整组);② PromptExport「按预设产出」(有预设条目共 N+1 篇:「默认」= 当前调节实时快照 + 每预设一篇确定性快照 `presetSnapshot`(官方默认 + 预设覆盖,序列化与条目页导出同形;同预设恒同文,不随用户调节漂移))。与「调色盘预设」行的关系如实说明:那是参数级 `ColorParam.presets`(色板 swatch 用,既有 11 条目 13 处声明继续在库),本行是条目级 `presets`(整组皮肤),两个字段各自独立。**本批为机制基建:全集 225 条的条目级 `presets` 数据填充延后下一批(本次实扫 0 条声明,chip 行与按预设产出均不渲染、不报错),如实标注** |
| 列表搜索与排序(FilterBar 关键词 × 排序 + 卡片微元数据徽章) | ✅ | 分类列表页过滤条升级为「关键词 × 来源体系 × 参数化星级 × 按技法」四维 AND 组合 + 排序下拉(`src/components/FilterBar.tsx`):关键词搜索匹配 id / 双语名(name + nameZh)/ `aliases` / tagline(双语),子串、大小写不敏感,命中层级 名称·id(3)> 别名(2)> 简介(1);排序三档——相关度(默认;无关键词 = 站内策展序,有关键词 = 命中层级降序、同层策展序)/ 名称(本站语言 `localeCompare` 字典序)/ 星级(3→1 降序),同值回退策展序;DOM 重排逐 `.entry-grid` 容器进行(components 分组页 = 组内排序、分组结构不动),默认态零 DOM 操作,被过滤隐藏的卡同步参与排序;过滤态持久化 URL query(`?system=&star=&technique=&q=&sort=`,replaceState 不入历史栈)+ sessionStorage 按路径回退(水合前恒默认态);结果计数行 `aria-live="polite"`。另:列表卡 EntryCard 自本批渲染「N 参数 · N 预设 · 验证态」微元数据徽章(`src/lib/metas.ts` 构建期内联:paramCount/presetCount 同源直算、验证态与条目页三态徽章同源读 `out/prompt-test/report.json`,未跑如实显示未验证,见「一键复刻 Prompt」行) |
| 返回与上下条分页 | ✅ | 条目页紧凑头「← {分类名}」显式返回链接(`src/components/EntryDetail.astro`:分类语义色 `--cat`、命中区 ≥44px):`src/layouts/Base.astro` 全站脚本对 `[data-back]` 接管点击——referrer 同源且 `history.length > 1` 时 `history.back()`(保留列表页滚动位置与过滤态),直链/外站/新标签走原生 href 兜底;另显式声明 `history.scrollRestoration = "auto"` 防回归(无 ClientRouter 的 MPA,列表页全高直出即正确)。条目页底部同分类「上一条 / 下一条」分页器(`EntryDetail.astro`,`getStaticPaths` 按分类列表同序计算;首/尾条目相应半格禁用;`aria-label` =「上一条/下一条:{显示名}」)。本次实测 `dist/styles/glassmorphism/index.html`:back-link `href="/styles/"`、`aria-label="上一条:极繁主义"` 与 `aria-label="下一条:孟菲斯设计"` 标记齐全 |
| 键盘前后条导航(←/→ 方向键) | ✅ | 条目页 `←` / `→` 方向键在同分类「上一条/下一条」序列直达(`src/components/EntryDetail.astro:242-280` 页内脚本):与分页器同源——目标 href 直接读 `.entry-pager` 两格 `<a>`(`getStaticPaths` 同序,键盘跳转与点击分页器同一链接、同一顺序);分页器通栏附 `←/→` 快捷键提示 Chip(zh「方向键切换」/ en "Arrow keys",`src/i18n/ui.ts:55/:167` `pagerKbd`;样式 `src/styles/global.css:4237` `.pager-hint` / `.pager-kbd`,spec §3 Chip 静态无 hover,`aria-hidden` 不承载唯一语义、粗指针触屏隐藏)。门禁让位优先——修饰键按住、组件已 preventDefault 的按键、焦点在输入框/textarea/select/contenteditable(打字与滑杆调参优先)、焦点在 `[role="tablist"]`(四节 Tabs 方向键已占用)、命令面板模态(`[role="dialog"]`)打开时均不触发;触发时先写 `role="status"` 活跃区播报目标条目 aria-label(「上一条/下一条:条目名」,`EntryDetail.astro:205`)再原生跳转,无自定义过渡动画。本次实测 `dist/styles/glassmorphism/index.html` 落盘 kbd 提示 Chip、sr-only status 区与内联方向键脚本(含全部门禁分支);全集 450 个条目页(zh 225 + en 225)逐页含此标记;条目计数随机制批增至 225(`verify-entries` 本次实跑 `{"expected":225,"found":225,"techniquesVocab":196,"problems":0,"notices":102}`) |
| 调色盘预设 | ✅ | color 型参数(含 shadow 逐层 color)控件底部一排预设色板 swatch(`src/components/ParamPanel.tsx` `colorPresets` + `SwatchRow`):色板两级来源——**schema 逐条目声明 `presets` 语义优先**(`src/lib/schema.ts` zod 显式收编该字段;本次实扫 11 条目 13 处参数级声明——最初 4 条 `styles/glassmorphism` 霜面 α 阶与深色玻璃 / `materials/dimming-layer` 25% scrim 阶 / `layout/custom-scrollbar` 滚槽 scrim / `styles/spatial-ui` shadow 取 spec §2.5 阶梯,后随公式批与前沿材质批新增 `color/oklch-conversion` / `principles/contrast-ratio-formula` / `materials/breathing-glow` / `gel-material` / `inner-glow-panel` / `mist-glass` / `smoked-glass`;注意这是参数级 `ColorParam.presets`,与「参数皮肤预设机制」行的条目级 `presets` 是两个字段),**未声明时按该参数默认值程序化派生**(站点推导,如实标注:默认值明度 L∈0.05–0.95 → L 阶 −0.15/默认/+0.10;半透明(α∈(0,1))→ α 阶 ×0.5/默认/×2 封顶 1;纯黑纯白等派生无意义处如实为空;只动 L/α、不引入新色相,输出与参数 format 同形)。swatch 交互复用 `.enum-seg` 的 `aria-pressed` 选中语义、透明色以 checkerboard 井格衬底、`aria-label`/`title` = 预设色值串本身(读屏可读);样式落点 `src/styles/global.css`(`.swatch-row`,本次实跑随构建 CSS 下发);决策记录见 design-spec v2.6 §3 ①「预设色板」 |
| 代码复制钮与 OG meta | ✅ | **①正文代码块复制**:`src/layouts/Base.astro` 客户端增强——为每个 Shiki 代码块(`.prose pre.astro-code`)右上角注入「复制代码 / Copy code」小钮:navigator.clipboard 优先、非安全上下文 `execCommand` 兜底(与 PromptExport.writeClipboard 同源),成功回执「已复制 ✓ / Copied ✓」+ 微脉冲,全站一个 `role="status"` 活跃区供读屏播报;注入幂等,无 JS 时代码照常可读、可手动选择。产物核验:复制钮脚本随 `dist/_astro/Base.astro_*_lang.*.js` 全站下发、`.code-copy` 样式在构建 CSS。**②OG / Twitter meta**:同文件全站注入 canonical + hreflang 双语互指(zh-CN / en / x-default=zh)+ og:site_name / type / title / description / url / image / locale(:alternate)+ twitter:card summary_large_image 全套;条目页 og:type=article;og:image 默认站点级分享图 `/photos/glass-alps.jpg`(public 既有素材)。本次实测 `dist/styles/glassmorphism/index.html` og:* / twitter:* / canonical / hreflang 全部落盘。绝对 URL 派生自 `astro.config.mjs` 的 `site` + `base`,已是真实域名:同一文件的 canonical 为 `https://rethymus.github.io/uiux-atlas/styles/glassmorphism/`,og:image 为 `https://rethymus.github.io/uiux-atlas/photos/glass-alps.jpg` |
| 参数面板 | ✅ | 由条目 `schema.json` 的 params 契约自动生成控件:滑杆 / OKLCH 四轴 / 贝塞尔曲线编辑器 / 分段按钮 / 阴影逐层;附「复位官方默认」 |
| 一键复刻 Prompt | ✅ | `store.exportSnapshot()` + `buildPrompt` 把参数快照浓缩为结构化 prompt;「复制复刻 Prompt」按钮一键复制。**四层结构(R1 全量)**:① 场景 Scene(体裁+舞台+主体物 → 时序剧本 → 物理词汇 → 循环/降级闭合;50–130 词,必须含 ≥1 数值与 ≥1 交互动词)→ ② 规格 Spec(参数快照逐项附 type/unit 与 effect 首句摘要)→ ③ 验收 Checks(既有验收要点 + 可选视觉验收 + a11y/fallback 编译为 [RM]/[键盘]/[读屏]/[降级] 逐条行为验收)→ ④ 接口 Interface(栈与依赖 + RM 声明 + Done when「把场景剧本逐条演一遍」;实现 `src/lib/prompt.ts` `buildScenePrompt`,依据 22 号调研 §2.4/§2.6)。**全量覆盖口径,如实说明**:全集每一条 `schema.json` 均声明 `promptTemplate.scene`——`buildPrompt` 全量走四层 `buildScenePrompt`,旧实现 `buildLegacyPrompt` 逐字节保留为 scene 缺失兜底(现全集无 scene 缺失条目,该兜底路径暂无条目落入;三个可选字段 scene / visualChecks / interface 经 `src/lib/schema.ts` zod 显式收编)。证据 = 本次实跑 `node scripts/verify-entries.mjs` 输出 `{"expected":225,"found":225,"techniquesVocab":196,"problems":0,"notices":102}`:scene **225/225 全量齐备**(全集口径 225 条 = 上轮 224 + 机制批吃狗粮条目 `motion/demo-clock`,见「demo-kit 确定性演示基建」行;另 `buildPrompt` 的「技法清单」段随 promptTemplate.techniques 非空时输出,当前全集 0 条声明、该段暂无条目落入,如实标注);verify-entries 四层断言随全量铺开对**全部** scene 条目受检(词数 50–130、含 ≥1 数值与 ≥1 交互动词),词数越界与 interface 缺失在放宽期降为**信息性提示不判失败**——本次实跑 102 条 notices = 101 条「scene 有而 `interface` 缺」+ 1 条 scene 词数越界(`materials/soft-glow-glass` zh 138 词,区间 50–130);**interface 逐条补齐进行中**:本次实扫 225 条中 124 条显式声明 `promptTemplate.interface`、其余 101 条由 `buildScenePrompt` 按实现降级——接口段从 `browserSupport.note` + RM 声明提炼(`src/lib/prompt.ts` ④ 接口段注释),`visualChecks` 可选、本次实扫 2 条(`motion/slot-spring`、`motion/demo-clock`);interface 强制校验与词数严格断言在全量收口后恢复(`scripts/verify-entries.mjs` 头注口径)。**新旧结构对比(历史证据,可复跑性当前中断——如实标注)**:对照 = `git show HEAD:src/lib/prompt.ts` 在同一 slot-spring schema × 同一默认快照上重建(`out/prompt-test/old-sample.txt` vs `new-sample.txt`);R1 试点时点的对照为前四层旧实现 **4/5** → 四层结构 **5/5**、改进项 = 六枚读数 chip,机制批前最后一跑(HEAD 已含四层结构)对照为 **5/5 → 5/5**(无改进项、无回退项;历史记录见 `out/round21-report.md` 与留档 report.json);**本次实跑对照如实标 `ran:false`**——机制批起 `prompt.ts` 新增 `../data/techniques.ts` 相对 import,对照样本生成子进程把旧版 prompt.ts 复制进系统临时目录执行、该相对 import 在临时目录不可解析(`ERR_MODULE_NOT_FOUND`),子进程失败即按脚本既有约定如实标 `ran:false` 并跳过对照,不影响夹具门禁(glassmorphism 7/7、slot-spring 5/5 照常判定);判定口径 = 正则存在性(prompt 是复刻代理唯一信息源,命中 ≠ 复刻必真,如实标注),落盘 `out/prompt-test/report.json` `comparison` 节。**三态验证徽章**(条目页「查看 Prompt」旁):已验证(n/n · 日期,title 带方法链可复跑)/ 验证中(n/n,在测未满分)/ 未验证(未跑如实显示,不虚报);数据源 = `scripts/verify-prompt-test.mjs` 产出的 `out/prompt-test/report.json`(225 条逐条 state/passed/total/date/method,`src/lib/promptReport.ts` 构建期服务端读取,文件缺失时全站如实显示未验证、构建不炸);自机制批起**列表卡 EntryCard 同源渲染「N 参数 · N 预设 · 验证态」微元数据徽章**(`src/lib/metas.ts` 构建期内联,验证态与三态徽章同一 report.json 同口径,见「列表搜索与排序」行);本次实跑 `{"entriesTracked":225,"verified":2,"verifying":0,"unverified":223}`——`styles/glassmorphism` 已验证 7/7 · 2026-11-29、`motion/slot-spring` 已验证 5/5 · 2026-11-29,其余 223 条无复刻夹具、如实显示未验证。历史实弹:复刻代理仅凭 glassmorphism prompt 产出的 HTML 命中 **7/7** 关键参数(`scripts/verify-prompt-test.mjs`;本次重跑 7/7) |
| AI agent 通道(llms.txt + 条目 .md) | ✅ | `src/pages/llms.txt.ts` 静态端点:站点定位 + 十分类 + 全部条目清单(name / nameZh / URL / en 页 / md 链接);每条目另有 `/{分类}/{slug}/index.md` 纯文本版(`src/pages/[category]/[slug]/index.md.ts`)。本次实测 `dist/llms.txt` 落盘(287 行,含 `## styles 风格流派 / Styles (20)` 节、`## materials 材质与光影 / Materials (28)` 节、`## motion 动效与微交互 / Motion (44)` 节、`## principles 交互法则 / Principles (19)` 节、`## components 前端部件 / Components (37)` 节、`## recipes 设计配方 / Design recipes (8)` 节、`## paths 学习路径 / Learning paths (6)` 节与 `## graph 知识图谱 / Knowledge graph` 节)、`dist/styles/glassmorphism/index.md` 存在;清单里的所有站内地址都带部署子路径 `/uiux-atlas/`(如 `/uiux-atlas/styles/glassmorphism/` 与其 md 链接 `/uiux-atlas/styles/glassmorphism/index.md`) |
| MCP server(七工具) | ✅ | `mcp/server.mjs`:零依赖 stdio JSON-RPC(协议依据 MCP spec 2025-03-26:initialize 握手含版本协商、tools/list / tools/call、JSON-RPC batch),只读各条目 `schema.json` 与构建产出的 `dist/registry/graph.json`;七工具 = 条目四工具 `search_entries` / `get_entry` / `build_prompt` / `list_categories`(build_prompt 的参数序列化与站内「复制复刻 Prompt」同源)+ 关系三工具 `get_recommendations`(与条目页「下一步学什么」面板同源同序的 ≤3 条推荐;`include=all` 给全关系:出向精选 / 入向反向 / 路径下一站与归属 / 配方归属)/ `get_recipe`(配方组合与全文复刻 Prompt,与配方页同源)/ `get_path`(有序步骤 + 每步 whyNow + 自测清单);三关系工具读 graph.json,缺失或不可解析时返回 isError 并提示「请先 pnpm build」,不静默降级、条目四工具不受影响;Claude/Cursor 等 coding agent 以 `node mcp/server.mjs` 接入,接入配置与七工具表见 [docs/mcp-setup.md](docs/mcp-setup.md)。**initialize 握手回传的 `instructions` 带端到端示例话术(R1 试点新增)**:①「复刻 slot-spring 的卡片弹簧」→ 先 `get_entry` 看参数与默认值、再 `build_prompt` 得一比一复刻 prompt;②「毛玻璃再模糊一点」→ `search_entries` 定位 → `build_prompt` 覆参;③「学玻璃拟态该按什么顺序」→ `get_path` 拿路径步骤 + `get_recommendations` 看下一步推荐——给 agent 的调用引导示例,`build_prompt` 参数序列化与站内「复制复刻 Prompt」同源。门禁 `test:mcp`:initialize → tools/list → tools/call 序列共 35 条断言(含协议版本协商、**instructions 示例话术点名 slot-spring 与 get_entry→build_prompt 续调用法(断言 1d)**、`get_recommendations` 面板同源与 include=all、`get_recipe` / `get_path` 全文、未知 id 返回 isError、graph.json 缺失提示),本次实测 35/35 通过(协商版本 2025-03-26) |
| shadcn registry(37 件) | ✅ | 37 条「前端部件」demo 内联发布为 shadcn registry item + index(`public/registry/`,37 item + index.json 共 38 个文件;`pnpm run build` 后随 `dist/registry/` 静态发布,shadcn CLI/兼容客户端直接拉取);范围 = 既有 31(24 基础 + 二批 6 + command-palette)+ AI 界面 6 = 37 条,本次实跑 `generate:registry` `{"items":37,"index":37}` → `verify:registry` `{"expected":37,"items":37,"problems":0}`;用法见「部署 → Registry 用法(Agent 消费)」 |
| Open in v0 | ✅ | 条目页「在 v0 打开」次级按钮(`src/components/PromptExport.tsx`):把当前复刻 Prompt `encodeURIComponent` 进 `https://v0.dev/chat?q=…` 新窗口打开并自动预填。URL 方案来源:官方 URL 参数文档已下线(现行 v0.app/docs 与 vercel.com/docs/v0 均无 URL 参数文档),方案按 2026-11-21 curl 行为实测核验(307 跳转链 `v0.dev/chat → v0.app` 一路保留 `q`,终页 RSC payload 含预填 prompt),属**官方未背书、行为验证**方案,失效时回退「复制 Prompt + 打开 v0 首页」(证据链见该文件头注) |
| 参数快照分享链接 | ✅ | `src/lib/shareLink.ts` 把当前参数快照序列化为 `#s=name=value&…` 追加到当前地址;「分享参数链接」按钮一键复制完整链接(`src/components/PromptExport.tsx`);打开链接时 `DemoStage` 挂载解析恢复——仅恢复 schema 中存在的参数,非法值过滤、数值按 min/max 收敛 |
| 内嵌对比度校验组件 | ✅ | `src/components/ContrastChecker.tsx` 附加面板渲染于 color 分类两条目(`color/oklch-workflow` / `color/wcag-contrast`)的演示舞台内(`src/components/DemoStage.tsx`):前景/背景实时实算 WCAG 对比度比值(`src/lib/color.ts` `contrastRatio`,与 wcag-contrast 条目同一实现) |
| @property 类型约束 | ✅ | `src/styles/global.css` 为示范条目 styles/glassmorphism 的参数变量声明 `@property` 类型(`--glass-blur` / `--glass-fill` / `--glass-border` / `--glass-radius`),变量未设也有类型化回退、不支持的浏览器整条自然跳过;count-up 条目的 `--num` 同法 |
| 明暗双主题 | ✅ | 默认深色、浅色一等公民(语义层不变、值分主题);`localStorage("atlas-theme")` 持久化 + head 防闪烁脚本 + `theme-color` 双 meta;两套 token 对比度门禁 12/12 实算达标 |
| 资源导航 | ✅ | `/resources/` 与 `/en/resources/`:30 条资源 × 五组(官方规范 / 组件库 / 交互与动效工具 / 灵感画廊 / 深学文档),全部真实 URL、整卡外链 |
| 趋势追踪页 | ✅ | `/trends/` 与 `/en/trends/`(`src/pages/trends.astro` + `src/data/trends.ts`):2023–2026 设计趋势「兴起/退潮」时点快照,逐条提炼自 `out/research/03-visual-style-trends.md` §二并注明出处与口径(份额类数据标注「单一 AI 设计工具请求份额,非市场采用率」);`relatedEntries` 站内互链有构建期守卫,写死死链直接构建失败;本次实测 build 产出两页(`dist/trends/`、`dist/en/trends/`) |
| 子路径部署适配 | ✅ | 站点作为 GitHub Pages 项目页发布在子路径 `/uiux-atlas/` 下(`astro.config.mjs`:`site: "https://rethymus.github.io"` + `base: "/uiux-atlas"`):所有站内地址经 `src/lib/urls.ts` 的 `withBase()` 生成,已覆盖页面链接、静态端点(llms.txt、条目 `index.md`、robots.txt、sitemap.xml)、页脚链接、11 个演示文件的照片路径、命令面板的运行时请求(`registry/palette.json`)、字体预载地址、404 页与 MDX 正文互链;门禁同步加锁——`verify-dist` 新增「产物内所有站内地址必须带部署子路径」断言(本次实跑 25847 处带 `/uiux-atlas/` 前缀,0 种取值漏网),`check-perf` 新增「照片地址带部署子路径」断言,`test:mcp` 新增「`get_entry` 条目 URL 带部署子路径」断言;`mcp/server.mjs` 与各校验脚本直接读取 `astro.config.mjs` 里的 `base`,换域名/子路径只需改这一处 |
| 视觉回归门禁 check:visual | ✅ | dist 十一张样页(6 → 10 → 11 扩容,V10b 增图谱页 graph dark)确定性截图与 `docs/visual-baseline/` 基线逐像素对比:浏览器用**系统已装 Microsoft Edge 的 headless 模式**(不下载任何浏览器二进制),1440×900@1x,确定性配方六项(统一隐藏滚动条 + 软件光栅、主题先于页面脚本预置、`prefers-reduced-motion` 冻结动效、`fonts.ready` + 固定 settle + 视口抖动全量重栅、node:http 本地伺服 dist、全新临时 profile,详见 `scripts/check-visual.mjs` 头注)——**同构建双跑逐字节 diff = 0 为基线落盘前置证明**(V10 扩容时双跑十张 sha256 全部一致;V11 落地时 light 两页基线因页脚「切换音效」区页高变化与 bento count-up 数据随条目数漂移、按同纪律重建,见 [docs/liquid-theme.md](docs/liquid-theme.md) 基线说明),**变化像素占比 ≤ 0.1% 通过**(机制批随 `motion/demo-clock` 条目新增重建受影响样页基线后,本次实跑 11/11 PASS、变化像素全部 0.000000%);无浏览器环境设 `ATLAS_ALLOW_NO_BROWSER=1` 放行 SKIP(exit 0);详见「快速开始」命令表行 |
| 本地一键发布到 gh-pages(不依赖 GitHub Actions) | ✅ | `pnpm run deploy`(`scripts/deploy-gh-pages.mjs`,零依赖:仅 node 内建模块 + git):构建 → 在临时 worktree 里做一次孤儿提交 → 强推到远端 `gh-pages` 分支 → 清理;自带 `.nojekyll`;工作区有未提交改动时拒绝发布,`--dry-run` 不推送,`--skip-build` 发布现成产物。部署不依赖托管方的 CI,从本地一条命令即可发布;在线站点 `https://rethymus.github.io/uiux-atlas/`,步骤见「部署」 |
| 平台专有材质 | ⚠️ | Web 近似复现:`liquid-glass`(折射用 SVG `feDisplacementMap`)、`fluent-acrylic`(模糊半径未公布,blur 24px 为社区常见近似)、`swiftui-materials`(六档透明度/模糊为社区近似表,官方未公布数值)——条目内逐处标注 |
| SwiftUI API 面 | ⚠️ | `swiftui-spring`、`swiftui-materials` 等条目为**对照演示**:Web 端呈现参数语义与趋势,换真机仍以系统渲染为准 |
| 代码拆解 | ⚠️ | MVP 形态 = 高亮代码块 + 逐段注释(双语 MDX 四段 h2;`BreakdownTabs.tsx` 按 h2 分组为 tab);教学叙事完整版(拆解↔内容联动的四段教学叙事)未完成,见路线图未勾选项 |
| Prompt 校验 | ⚠️ | **本机代理指标**:两夹具正则判定(glassmorphism 7 项 + slot-spring 5 项),每夹具阈值 ≥ min(5, 总项数),作为内部回归基线;「已验证」= 夹具满分、「验证中」= 在测未满分、「未验证」= 未跑如实显示;新旧结构对比为同夹具正则存在性判定(prompt 命中 ≠ 复刻必真,如实标注);非跨 agent 公开基准(prompt 质量无外部标准,蓝图已如实标注为工程推断) |

### 刻意不做(❌)

- **后端 / 账户 / 云同步**:纯静态,无任何服务端——学习图集不需要账户体系与云端状态,引入即违背「纯静态无追踪」承诺(见顶部 NOTE)。
- **实盘设计趋势抓取**:内容为 2026-11-20/21 调研快照,不做实时趋势抓取;趋势追踪页已落地为时点快照(见上表 ✅ 行),**刷新脚手架已就位**(`scripts/refresh-trends.mjs`:打印季度刷新操作手册、并在 `lastReviewed` 距今 >90 天时 `exit 1` 提醒;数据重抓仍需人工执行调研流程——做法:重跑 `out/research/03` 的联网检索流程后替换 `src/data/trends.ts` 数值,统计口径与来源原文以 03 号调研为准;见路线图「季度刷新自动化」)。

### 非法输入行为契约

条目数据不是"宽容输入":每个 `schema.json` 都过 `src/lib/schema.ts` 的 zod 契约(经 `src/content.config.ts` 挂进 Astro 内容集合),**任何字段不合规 → `astro build` 直接失败,不会静默忽略**。在此之外,`scripts/verify-entries.mjs` 再做一层独立机器复检(225 条期望清单、双语字段非空、`sources` 必须 http(s) URL、params 逐类型的 shape、`nameZh` 覆盖、components 条目 subgroup ∈ 七值、可选 `techniques` 值必须命中 `src/data/techniques.ts` 封闭词表与可选条目级 `presets` 键必须命中本条目 params),任一 problem 即 `exit 1`。

## 🧰 技术栈

| 层 | 选型 | 理由(详见 design-spec) |
|---|---|---|
| 框架 | Astro 5(`^5.7`,实测 5.18.2) | 内容站以静态为主,demo/面板/过滤按需水合为岛屿;双语 i18n 路由内建(zh 无前缀,en `/en/`);内容集合承担条目数据校验。选型出自蓝图「方案 C:Astro + token 管道」 |
| UI 运行时 | React 19 岛屿 | demo 组件、参数面板、过滤栏、Tabs、hero 迷你演示均为 React 岛屿;与 motion v12 生态同构 |
| 动效 | `motion` ^12 | JS 型参数(弹簧族)由同一 store 直接驱动;JS 弹簧统一官方默认 bounce 0.25 / damping 10(spec §2.6);静态动效一律纯 CSS 零 JS 化(spec §6c 移植规则) |
| 数据校验 | `zod` ^3.24 | 条目 schema 契约(6 种参数类型逐型校验);非法输入 → build 失败(见上方行为契约) |
| 样式 | 原生 CSS 语义 token(单文件 `src/styles/global.css`) | 深浅两主题共用语义层、值分主题(spec §2.1);无 Tailwind、无 CSS-in-JS,设计 token 即单一事实来源(spec §2 全表) |
| 字体 | 自托管 @fontsource:Inter Variable + Noto Sans SC(400/500/700) | 不引入 SF Pro(许可与跨平台一致性,spec §2.2);JetBrains Mono **未打包**,仅作 `--font-mono` 首选并回落系统等宽栈 |

## 🚀 快速开始

前置依赖:Node ≥ 18.17(Astro 5 基线)、pnpm ≥ 7.1(或 npm ≥ 9.6.5)——以上数字来自 **`astro` 包的 engines 声明**(本仓库锁定 `astro@5.18.2`,其 engines 为 `node 18.20.8 || ^20.3.0 || >=22.0.0`、`npm >=9.6.5`、`pnpm >=7.1.0`;本仓库自身 package.json 未另设 engines 字段)。

```bash
# 在仓库根(即本仓库克隆目录内)直接执行,无需 -C 前缀
pnpm install                        # 安装依赖
```

| 命令 | 作用 | 门禁(不达标 `exit 1`) |
|---|---|---|
| `pnpm dev` | 开发服务器(`http://localhost:4321/uiux-atlas/`,含 base 子路径) | — |
| `pnpm run build` | 全站静态构建到 `dist/` | 内容集合 zod 校验,不合规条目构建失败;本次实测 511 页(astro build 相位 51.55s;机制批新增 `motion/demo-clock` 条目页 zh/en ×2,509 → 511) |
| `pnpm run check`(`astro check`) | 类型检查 | 0 errors / 0 warnings 才过;本次实测 345 files,0/0 + 24 hint(`document.execCommand` 弃用 ×3——PromptExport、代码复制钮 `Base.astro` 与配方层 `RecipePromptExport` 的剪贴板兜底同法,降级方案兜底;未用局部变量/常量 ×5——既有 `motion/parallax`、`icons/icon-button` demo 各一(纯演示代码),配方 demo `DashboardTile` / `OnboardingJourney` 各一,`check-live` 的 `repoRoot` 一;React `FormEvent` 弃用 ×2——`NotificationStack` / `SegmentedFormFlow` 配方 demo;以上 10 条均属既有已知可接受项;V11 门禁脚本 `scripts/check-theme-fx.mjs` 自身 11 条——`window.webkitAudioContext` 不在标准 window 类型上告警 ×5、「构造函数可转 class」ts(80002) ×2、未用变量 ×4(`stripRectS` / `waitSiteTheme` / `tClick0` / `END_SETTLE_MS`,均为门禁调试期留用的采样/计时句柄);R1 新增 3 条全部来自 `scripts/verify-prompt-test.mjs` 自身——新旧对比 `.filter((c, i) => …)` 回调未用形参 `c` ts(6133) ×3(行 237–239),同为门禁脚本自身项;24 条 hint 组成与上轮完全一致、机制批零新增 hint,`astro check` exit 0;文件数 332 → 345(机制批新增 `src/lib/demo-kit/` 六件、`demo-tour.ts`、`presets.ts`、`data/techniques.ts`、demo-clock 条目三件套与两道门禁脚本)) |
| `pnpm run check:contrast` | 双主题 WCAG 对比度门禁(`scripts/check-theme-contrast.mjs`) | 文本 ≥4.5:1、UI 组件 ≥3:1,共 12 组配对,任一不达标 `exit 1`;本次实测 12/12 达标 |
| `pnpm run check:perf`(先 build) | dist 关键页面性能门禁(`scripts/check-perf.mjs`;零依赖,仅读产物) | 六关键页(中英 × 首页 / 分类页 styles / 条目页 styles/glassmorphism):HTML 字节预算 = 基线实测 ×1.1 上浮(如 zh 首页基线 36,655B → 预算 40,321B)、astro-island 数上限 = 基线逐页实测(首页/分类页 2、条目页 4,新增岛屿须有意并上调)、照片 img 全部 `loading="lazy"`、照片地址带部署子路径、head 内含 `@font-face` 打包 CSS 与 LCP 字体 preload;逐项打印明细,任一失败 `exit 1`;本次实测 6 页 36 项断言 0 失败 |
| `pnpm run check:a11y`(先 build) | dist 全量 HTML 无障碍静态门禁(`scripts/check-a11y-static.mjs`;零依赖,仅读产物) | 四断言:img `alt` 覆盖 100%(装饰图 `alt=""` 计入)、图标钮(`<button>` 无可见文本)必须具名(aria-label/aria-labelledby/title)、每页恰一个 `h1`、`html lang` 在位非空;逐页打印违规明细,任一违规 `exit 1`;本次实测 511 页:4/4 alt、1260/1260 图标钮具名、511/511 恰一 h1、511/511 lang 在位,0 违规 |
| `pnpm run check:visual`(先 build) | dist 视觉回归门禁(`scripts/check-visual.mjs`;devDependencies 仅 `puppeteer-core` + `pngjs`,浏览器用**系统已装 Microsoft Edge 的 headless 模式**,不下载任何浏览器二进制) | 十一张样页(首页 dark / light、styles/glassmorphism dark、motion 分类 dark、resources dark、trends dark,全部 zh;另 recipes/glass-card-pro dark、paths/path-zero-to-glass dark、components 分类 dark、graph 页 dark、en 首页 light)1440×900@1x 确定性截图(确定性配方六项:统一隐藏滚动条 + 软件光栅、主题经 `evaluateOnNewDocument` 先于页面脚本预置、`prefers-reduced-motion` 冻结动效、`fonts.ready` + 固定 settle + 视口抖动强制全量重栅、node:http 按 base 伺服 dist、全新临时 profile,详见脚本头注),与 `docs/visual-baseline/` 基线逐像素对比,**变化像素占比 ≤ 0.1% 通过**(`--threshold <百分比>` 可临时覆盖);主文档非 200 直接失败,绝不把错误页截成稳定基线;**基线仅可在「同构建连跑两次、第二次与第一次截图逐字节 diff = 0」证明成立后 `--update` 重建**(两目录 + 哈希对比验证)——本次实跑:基线对比 **11/11 PASS、变化像素全部 0.000000%**(阈值 0.1%;机制批随 `motion/demo-clock` 条目新增按同纪律重建 motion 分类样页基线入库;V11 落地时 light 两页基线 home-light / en-home-light 按同纪律重建,原因是页脚「切换音效」区使页高变化、light 主题环境光晕按 body 高度百分比定位随之 ±1 通道偏移,叠加 bento count-up 数据随条目数漂移,详见 [docs/liquid-theme.md](docs/liquid-theme.md);V9/V10 扩容的「双跑 sha256 一致」历史证明见功能表行;V10b 图谱页基线随 10 → 11 扩容落盘);Edge 缺失/启动失败默认 `exit 1` 并打印安装指引(非默认安装路径设 `ATLAS_EDGE_PATH`),无浏览器的 CI/沙盒环境设 **`ATLAS_ALLOW_NO_BROWSER=1` → 本门禁 SKIP(`exit 0`)**、其余门禁不受影响(本次实测放行路径 exit=0);`check:all` 末位运行 |
| `pnpm run check:theme-fx`(先 build) | dist 主题动效实证门禁(`scripts/check-theme-fx.mjs`;devDependencies 仅 `puppeteer-core` + `pngjs`,浏览器用**系统已装 Microsoft Edge 的 headless 模式**——启动方式与 check:visual 同配方:spawn + DevToolsActivePort + puppeteer.connect,不下载任何浏览器二进制;让「主题动效真的画出来了」成为机器可验事实) | **证据 = 实拍帧的像素差占比 + 站点接入各项断言**。十条液态主题条目页(PAGES 与 `verify-entries` motion 清单同源,覆盖全部 10 条液态主题条目)逐页实拍,所有断言在 `[data-fx-stage]` 舞台视口矩形内做像素比较(相等 = 逐像素 RGBA 全等 diff=0,不同 = diff>0 不设阈值):**A 相位**(`prefers-reduced-motion: no-preference`)起始帧 → 点击 `data-fx-toggle` → 按 `data-fx-duration` 在约 35% 与 70% 处经 screencast +「像素编码内容时钟」采中间帧 → 结束帧,断言 A1–A5:两中间帧与起始帧、结束帧都不同(效果确实在画,如 theme-wave-flood A2 = 85.415%、theme-toggle-morph A1 = 99.687%、theme-water-fill A1 = 3.148%),结束帧与起始帧不同(主题确实翻了,如 theme-liquid-reveal A5 = 99.635%);**B 相位**(`reduce`)点击后 80ms 帧与落定结束帧逐像素相等(diff = 0,瞬时完成);`theme-liquid-reveal` 页另有**模块级断言组 M1–M3**(可观测钩子,不靠听):音效关闭时点击不创建 AudioContext、开启后四阶段事件 `pour→splash→rise→finish` 按序各一次且音效逐段播放、动画中途中断不触发收尾声且流水节点断开(`flowDisconnects ≥ 1`);**「站点液体切换」断言组 S1–S15**(页头切换钮 × `src/lib/liquid-theme/`,经 `window.__atlasLiquidFx` 可观测句柄):早期帧按钮下条带已是新主题而远处仍旧主题、后期帧底新顶旧(S1)、1440×900 与 360×740 过渡结束帧与直切参考帧逐像素一致(S2/S3,exact 差 0/1296000 与 0/266400 = 0.0000%)、sticky 滚动后液体自钮处出现且结束帧一致(S4)、切换前表单值保留(S5)、刷新后主题与音效设置恢复(S6)、100ms 内连点两次回原主题第三次照常翻转(S7)、过渡中途 skip 终态正确且可再切(S8)、resize 即时收尾不卡死(S9)、音效开启四阶段按序各一次 AudioContext 恰 1 次(S10)、音效关点击 AudioContext 计数 0(S11)、中断不播收尾声且节点断开(S12)、页面进后台即时收尾停声(S13)、reduce 直切不建过渡层(S14)、AudioContext 不可用时主题仍正常切换(S15)。任一断言不满足 `exit 1`;证据帧(舞台矩形 PNG + 站点参考帧)落 `out/theme-fx-proof/`;无 Edge 环境设 **`ATLAS_ALLOW_NO_BROWSER=1` → 本门禁 SKIP(`exit 0`)**,其余门禁不受影响;本次实跑 **81 项断言全部 PASS(exit 0:10 页逐页 A/B 相位 60 项 + theme-liquid-reveal 模块组 M1–M3 在页面相位与模块组汇总各报一次共 6 项 + 站点液体切换组 S1–S15 15 项)** |
| `pnpm run check:demo-kit`(先 build) | demo-kit 确定性证明门禁(`scripts/check-demo-kit.mjs`;devDependencies 仅 `puppeteer-core` + `pngjs`,浏览器用**系统已装 Microsoft Edge 的 headless 模式**,启动/伺服配方与 check:visual 同源,不下载任何浏览器二进制;证明「确定性演示真的逐帧可复现」成为机器可验事实) | 阈值写死、无放宽旗标:**A · 确定性重放**——两次完全独立 Edge 会话(各自全新临时 profile、进程级重启)打开 `dist/motion/demo-clock/`,同 seed 2026 + 同 scrub 落点(step 24/96/168)各截一帧画布,逐帧逐像素比对 **exact=0**(任一通道不等即败);**B · seed 敏感性**——seed 4321 同帧与 A 会话比对画面必须不同(证明 seed 真在驱动场景,不是摆设);**C · 控制条交互实证**(每次会话)——RM 下初始暂停(aria-pressed=false)→ 点真实播放钮 step 前进 → 暂停后 step 冻结 → scrub 到固定步后读数逐字吻合(`data-dkc` 标记,不经任何测试后门);**D · webm 录制实测**——点真实 REC 按钮拦截下载流实测字节数,环境不支持 MediaRecorder 时按降级契约断言 REC 按钮整体缺席并 SKIP 字节实测;任一断言不满足 `exit 1`;证据帧(run-1/run-2 各 step 三帧 + seed-b 帧)与 `proof-summary.json` 落 `out/demo-kit-proof/`;无 Edge 环境设 **`ATLAS_ALLOW_NO_BROWSER=1` → 本门禁 SKIP(`exit 0`)**,其余门禁不受影响;本次实跑 **18 项断言全部 PASS**(逐帧 diff 0/291600px ×3、seed 差异 14403/291600px、REC 实测 2,439,176 字节) |
| `pnpm run check:demo-tour`(先 build) | 闲置自动导览行为门禁(`scripts/check-demo-tour.mjs`;Edge headless 同配方;全程真实输入管线,无测试后门) | 四场景逐项机器判定(阈值写死):**场景 1 · normal**——等 6s 断言参数面板导览态 `data-tour-active="true"`(闲置阈值 4000ms,轮询记录实测 onset;本次实测 3400ms)、连续 10 次采样断言巡游真的在动参数(store 通道逐帧写值;本次 12 个互异滑杆值)、真实 pointerdown 后立即停止(≤300ms 延迟预算;实测 2ms)且全部滑杆瞬时回位到巡游前基线、再静置 5s(> 闲置阈值)不再自启(本页永久语义);**场景 2 · keydown 击杀**——导览态出现后按真实键位(Shift)同断言(本次实测停止延迟 0ms);**场景 3 · reduce 全停**——`prefers-reduced-motion: reduce` 下观察 8.5s(> 2× 闲置阈值)永不启动,RM 说明行可见且逐字「自动导览已在减少动态效果下停用」;**场景 4 · SSR 直出**——实读 zh/en 产物 HTML 断言 `data-tour-note` 与中英逐字文案在位;任一断言不满足 `exit 1`;证据帧(tour-active 面板与整视口 / after-pointerdown / keydown-stop / reduce-note)与 `proof-summary.json` 落 `out/demo-tour-proof/`;无 Edge 环境设 **`ATLAS_ALLOW_NO_BROWSER=1` → 本门禁 SKIP(`exit 0`)**;本次实跑 **13 项断言全部 PASS** |
| `node scripts/verify-entries.mjs` | 条目完整性机器校验 | 全集期望清单 + 结构/双语/来源 URL/参数 shape/`nameZh`/subgroup 值域 + 词表自检(techniques 封闭词表 100–200 条、id kebab-case 且唯一)与可选 `techniques` / 条目级 `presets` 值域校验,任一 problem `exit 1`(scene 词数越界与 interface 缺失在放宽期降为信息性提示,不判失败,见功能表「一键复刻 Prompt」行);本次实测 `{"expected":225,"found":225,"techniquesVocab":196,"problems":0,"notices":102}`(全集口径 225 = 上轮 224 + 机制批吃狗粮条目 `motion/demo-clock`,见功能表「demo-kit 确定性演示基建」行;techniquesVocab=196 为封闭词表规模;102 条 notices = 101 条「scene 有而 interface 缺」+ 1 条 scene 词数越界,见「一键复刻 Prompt」行) |
| `node scripts/verify-dist.mjs` | 构建产物核验(先 build) | 双语三层路由(10 分类 ×2 + 225 条目 ×2)+ 首页/资源页/趋势页/配方页(配方列表 ×2 + 配方详情 ×2 ×8)+ 路径页(列表 ×2 + 详情 ×2 ×6)+ 知识图谱页 ×2(`/graph/` 与 `/en/graph/`,检图谱标记 graph-nodes / graph-node-hit / gn-entry,并断言条目页推荐面板标记 `data-next-panel` 在图谱页缺席)共 510 页全产出、且含关键内容标记(条目页与配方详情页同检「复制复刻 Prompt」/「Copy replication prompt」逐字文案、首页/分类页的页头搜索钮 `data-palette-open`、站内地址带部署子路径),missing/contentFails > 0 即 `exit 1`;本次实测 `{"checked":510,"missing":0,"contentFails":0}` |
| `node scripts/verify-prompt-test.mjs` | Prompt 复刻实弹测试 | 两夹具正则判定:基线夹具 `out/prompt-test/glassmorphism.html`(复刻代理仅凭导出 prompt 产出的页面,7 项关键参数)+ R1 新增夹具 `out/prompt-test/slot-spring.html`(5 项 demo 契约:弹簧 stiffness 300/damping 25、单一滑签、radiogroup+aria-checked、RM 直落、六枚读数 chip),每夹具命中 ≥ min(5, 总项数),不足 `exit 1`;同脚本产出 `out/prompt-test/report.json`——225 条三态(verified=满分 / verifying=在测未满分 / unverified=未跑)逐条 n/n · 日期 · 方法链,条目页三态徽章唯一事实源,并附新旧 prompt 结构对比(旧 = `git show HEAD:src/lib/prompt.ts` 在同一 slot-spring schema × 同一默认快照重建;R1 试点时点对照为前四层旧实现 **4/5** → 四层结构 **5/5**、改进项 = 六枚读数 chip,机制批前最后一跑(HEAD 已含四层结构)对照为 **5/5 → 5/5**(历史记录见 `out/round21-report.md` 与留档 report.json;git 不可用或样本子进程失败时如实标 ran:false,不影响夹具门禁);本次实跑 `{"scriptPass":2,"fixtureTotal":2,"entriesTracked":225,"verified":2,"verifying":0,"unverified":223,"comparison":{"ran":false}}`(glassmorphism 7/7、slot-spring 5/5;**对照本次如实 ran:false**——机制批起 prompt.ts 新增 `../data/techniques.ts` 相对 import,旧版样本在临时目录不可解析、子进程失败即按约定跳过对照,详见功能表「一键复刻 Prompt」行) |
| `pnpm run generate:registry`(生成)→ `pnpm run verify:registry`(门禁) | shadcn registry 发布件:37 条「前端部件」demo 内联为 registry item JSON + index(JSON 数组),输出到 `public/registry/`(build 随 dist 发布;用法见「部署 → Registry 用法(Agent 消费)」) | 37 个 item JSON 可解析、`name`/`type`/`files[].path`/`content` 非空、无残留 `@/` import、index 与 item 数一致,任一不达标 `exit 1`;范围已同步全部 components 条目——既有 31 + AI 界面 6 = 37(`EXPECTED_COUNT = 37`),本次实测 `{"expected":37,"items":37,"problems":0}` |
| `node scripts/test-mcp-server.mjs`(或 `pnpm run test:mcp`) | MCP server(stdio JSON-RPC)冒烟测试:spawn `mcp/server.mjs`,驱动 initialize → tools/list → tools/call 序列,供 Claude/Cursor 等 coding agent 检索图集 | 35 条断言:initialize 握手含 capabilities / serverInfo 且协议版本协商回显 2025-03-26、instructions 含端到端示例话术(slot-spring 与 get_entry→build_prompt 用法,R1 新增断言 1d)、tools/list 含七工具(条目四工具 search_entries / get_entry / build_prompt / list_categories + 关系三工具 get_recommendations / get_recipe / get_path)、get_entry(glassmorphism) 未报错且含「毛玻璃」、条目 URL 带部署子路径、build_prompt(参数覆盖 blur=30) 含 blur 30px、get_recommendations 面板同源 ≤3 条且 include=all 覆盖全关系、get_recipe / get_path 全文断言、三关系工具未知 id 返回 isError、graph.json 缺失时提示「请先 pnpm build」不静默降级;任一失败打印明细并 `exit 1`;本次实测 35/35 通过(接入配置见 [docs/mcp-setup.md](docs/mcp-setup.md)) |
| `pnpm run check:relations`(先 build) | 关系推荐门禁(`scripts/check-relations.mjs`;零依赖,只读 dist,不写任何文件) | 逐张 zh 条目页核验「下一步学什么」面板(1–3 条、`data-next-source` ∈ curated/path-next/reverse/path/recipe 五合法域、理由非空)+ `dist/registry/graph.json` 数据出口(entryCount 与推荐键集与 zh 条目页一一对应、每键 ≤3 条、双语 href 在 dist 有对应文件、recipes / paths 条数与 id 集一致、配方复刻 Prompt 双语全文非空);稀疏(可用推荐 <3 条)条目数超 `MAX_SPARSE`(当前 0)即 `exit 1`,`--gaps` 输出稀疏清单 JSON,豁免须登记进 `SPARSE_ALLOWLIST` 并写明登记原因、登记不隐藏不挪出清单;本次实测 zh 条目页 225 张全含面板、推荐总数 675 条、来源 curated=419 / path-next=22 / reverse=221 / path=9 / recipe=4、稀疏 0 条(上限 0)、graph.json 569778 字节——同分类相邻填充 107 → 0(V9 有 107 页面板完全由该填充层构成、按 V9 算法复算确认,本层已删),part 新增(原 251 条 + `part-theme-liquid.ts` 24 条 + 本轮 `part-demo-kit.ts` 3 条)经 `assertCuratedEvidence` 构建期逐字核对 |
| `pnpm run check:live`(发布后) | 线上全量可达性巡检(`scripts/check-live.mjs`;零依赖,仅 node 内建;`--dist <目录>` 可对本地产物干跑) | 门禁:全量巡检线上可达性,sitemap 驱动——GET sitemap.xml 解析全部 `<loc>` 去重,并发 12 / 单条超时 10s / 失败重试 2 次逐条 GET:页面断言 200 且 HTML 非空(资源类 .jpg/.md/.txt 只断言 200),zh 条目页含「复制复刻 Prompt」、en 条目页含「Copy replication prompt」逐字文案;间歇 404 重试后转 200 记「传播延迟」不判失败,任一真失败 `exit 1`;本次实测线上 464 条:464 通过 / 0 失败 / 0 传播延迟(2026-11-26,17.4s;线上部署为 210 条全集(V7)发布版,全集——现为 225 条——发布后线上条数随之增长),本地 `--dist dist` 干跑 510 条全部通过(0.4s,含 18 个配方页、14 个路径页与 2 个图谱页;V8 起路径层页面按普通页面巡检——路径详情页本体是步骤/自测清单视图、无「复制复刻 Prompt」按钮,不套条目逐字文案断言) |

另有一次性脚本 `scripts/add-name-zh.mjs`(首批 43 条 schema 注入中文 `nameZh`,幂等可重跑,映射键与磁盘条目双向核对,任一不匹配 `exit 1`;后落地条目的 `nameZh` 随条目直接编写,225 条全覆盖由 verify-entries 把关)——日常开发无需运行,列入仅为完整性。

液态主题切换模块(页头切换钮 + 页脚音效区 + motion/theme-* 十条条目的可复用引擎)的接入说明见 **[docs/liquid-theme.md](docs/liquid-theme.md)**:模块分层与核心 API(`createLiquidReveal` / `createLiquidSound` / `useLiquidTheme`)、站点接入点(含懒加载与重复点击语义)、双层渲染机制与支持范围、降级链与已知限制,并附本地运行方式(`pnpm dev` / `pnpm run build && pnpm run preview` / `node scripts/check-theme-fx.mjs`)。

`pnpm dev` / `pnpm run preview` 均在部署子路径下伺服;配方层路由:`/recipes/`(zh)与 `/en/recipes/`(en)为**配方列表页**,`/recipes/{id}/` 为**配方详情页**(8 份,如本地 `http://localhost:4321/uiux-atlas/recipes/` 与 `http://localhost:4321/uiux-atlas/recipes/glass-card-pro/`;线上对应 `https://rethymus.github.io/uiux-atlas/recipes/`,发布后可达)。路径层路由同构:`/paths/` 与 `/en/paths/` 为**学习路径列表页**,`/paths/{id}/` 为**路径详情页**(6 条,如本地 `http://localhost:4321/uiux-atlas/paths/path-zero-to-glass/`)。知识图谱页同构双语:`/graph/` 与 `/en/graph/`(**静态 SVG 构建期确定性生成**的站内条目关系网络,数据层 `src/data/relations.ts`,如本地 `http://localhost:4321/uiux-atlas/graph/`)。

## 🎨 设计体系

站点自身即「吃自己的 dogfood」:首页 live 演示直接复用 `styles/glassmorphism` 条目的 demo 与 store。设计语言五条要点:

1. **双主题舞台**:默认深色、浅色一等公民;语义层不变、值分主题;两套底色均禁死黑死白(深色 `--bg #0b0e13` 带蓝 hue,浅色 `--bg #f3f5f8` 同 hue 取向)。
2. **层次三轴,不靠装饰**:层级只动字号/字重/颜色;全站可交互语义只有 `--accent` 一个蓝,十分类 accent 只出现在分类语义处(`--cat-principles` 已补齐:深色 = Apple systemTeal `#40c8e0`(对 bg/bg-elev/surface/surface-2 min 7.93:1)、浅色 = 同 hue 加深 `#0d7086`(min 4.90:1,AA),页头分类色带 / 条目渐变带 / bento 标识条随之恢复;2026-11-24 实算)。
3. **渐进披露**:讲解、规格、来源收进 Tabs/Accordion,默认收起、一步展开。
4. **密度是工作台的美德**:12–13px mono 数值 + tabular-nums;单页主要区块 ≤1.5 屏滚动内触达。
5. **动效有目的、可中断、可降级**:19 条巧思全部登记用途与 `prefers-reduced-motion` 降级行为,无降级方案的动效不合并。

对比度全部实算锁值:深色四级文本对 bg 16.45 / 8.90 / 6.43 / 4.18:1,浅色 14.29 / 7.00 / 4.94 / 3.17:1(第四档为禁用/占位档,AA 豁免);由 `check:contrast` 门禁持续守护(12/12)。

**全文见 [docs/design-spec.md](docs/design-spec.md)(v2.6.3)**——单一事实来源,**范围限定于设计决策**:token 全表(色彩/字阶/间距/圆角/阴影/动效)+ 材质层统一参数表(§2.8,v2.6 新增:三档材质 × 深浅两态 + 中性色阶 + 焦点环;v2.6.1 补 `--cat-principles` 十分类 accent,v2.6.2/v2.6.3 为视觉精修 R3/R4 布局修订)、**五张页面蓝图**(§4:首页 / 列表页 / 条目页 / 资源导航页 / 趋势追踪页,第五张为 v2.4 回填)、组件规范、19 条巧思清单、趋势取舍与移植清单、响应式矩阵、无障碍红线。**条目规模不在其 SSOT 范围内**,权威口径 = 本 README 的 **225 条目 × 450 篇 MDX**(`verify-entries` 门禁实测把关);design-spec 开头「43 个条目 × 86 个 MDX」与其附录验证记录、§4.1「六分类 bento」均为 MVP 时点(v1.0–v2.2)遗留表述,历次升版未回填(round5 报告已建议升版补齐),条目规模数字以本 README 为准。

## 📦 部署

纯静态产物,`dist/` 即全部;无适配器、无服务端需求,Cloudflare Pages 或任意静态托管均可。一条命令:

```bash
pnpm run build        # 产出 dist/(本次实测 511 页)
```

Cloudflare Pages 参考配置:构建命令 `pnpm run build`(仓库根),输出目录 `dist`。

### 本地一键发布到 GitHub Pages(gh-pages)

线上站点即 GitHub Pages 项目页:`https://rethymus.github.io/uiux-atlas/`(仓库 `github.com/Rethymus/uiux-atlas` 的 `gh-pages` 分支)。不依赖托管方 CI,本地一条命令发布:

```bash
pnpm run deploy                 # 构建 → gh-pages 孤儿提交强推(发布 scripts/deploy-gh-pages.mjs 全流程)
pnpm run deploy -- --dry-run    # 只走流程不推送,用于确认要发布什么
pnpm run deploy -- --skip-build # 发布现成的 dist/,不重新构建
pnpm run check:live             # 门禁:全量巡检线上可达性,sitemap 驱动(scripts/check-live.mjs;发布后运行,任一失败 exit 1)
```

脚本行为(`scripts/deploy-gh-pages.mjs`,零依赖:仅 node 内建模块 + git):构建 → 在临时 worktree 里做一次孤儿提交(含 `.nojekyll`)→ 强推到远端 `gh-pages` 分支 → 清理 worktree。两道保护:工作区有未提交改动时拒绝发布(先提交再发);发布前校验 `dist/` 产物里的站内地址前缀与 `astro.config.mjs` 的 `base` 一致,防止改了 base 却拿旧产物发布(命中时提示去掉 `--skip-build` 重跑)。

### Registry 用法(Agent 消费)

> MCP server(Claude Desktop / Cursor)接入配置、七工具一览与三分钟验证:**[docs/mcp-setup.md](docs/mcp-setup.md)**。

37 条「前端部件」的 demo 另发布为 shadcn registry 格式,`pnpm run build` 后随 `dist/registry/` 静态发布,shadcn CLI/兼容客户端可直接拉取:

- **索引**:`public/registry/index.json` —— JSON 数组,轻量条目(`name`/`type`/`title`/`description`/`files`/`meta`,不含 content);build 后位于 `dist/registry/index.json`。
- **单件**:`public/registry/{slug}.json`(如 `button.json`,37 个,`type=registry:component`)——`files[].path` 保留源站路径 `src/content/entries/components/{slug}/demo/Demo.tsx` 作溯源,Demo.tsx 全文内联于 `files[].content`,`meta` 透传 `nameZh`/`star`/`subgroup`,`dependencies` 留空(react 由消费端按自身版本声明)。
- **拉取**:`npx shadcn@latest add https://<host>/registry/button.json`,或自行 GET 该 URL 后解析 `files[].content`。
- **诚实标注**:每件均为**教学演示件,非生产组件**——demo 原依赖的三个本站内部模块(`@/lib/store` 参数 store、`@/lib/types` 类型、`@/components/DemoStage` 演示舞台)在消费端不可用,生成器已把这三处 `@/` import 原位改写为「[registry 改写]」注释并注明替代方式(本地受控 state + 自有舞台容器);文件体内对应引用需按注释替换后才能编译运行。

再生成与门禁:`pnpm run generate:registry` → `pnpm run verify:registry`(见上方命令表)。

> 注:registry 范围已同步全部 37 条 components 条目——既有 31 条(24 基础 + 二批 6 + command-palette)+ AI 界面子分组 6 条(`scripts/verify-registry.mjs` `EXPECTED_COUNT = 37`,与 `generate-registry.mjs`、`verify-entries.mjs` 三口径同步),`public/registry/` 38 个文件随 dist 发布;本次实跑 `verify:registry` `{"expected":37,"items":37,"problems":0}`,此前「31 件范围」「AI 子分组未入册 exit 1」的旧口径作废。

## 📊 内容来源与口径

条目不是凭空写的:九路行业调研打底、五路设计研究定设计语言,后落地批次另配专项研究(06–19 十四份:AntD 组件 / 图标 / dataviz / Apple 材质 / 微交互代码 / 现代新概念补研·全量补全 / 全量扩编所需新概念补研 / Apple 布局范式 / 公式算法底座 / AI 界面范式 / 组合配方 / 前沿材质 / 学习路径课程论 / 文档知识图谱与下一步推荐;20/20a 两份液态主题切换专项背书 V11 批;21 号族一份前沿全景审计 + 21a–21e 五份分路报告为**前沿储备调研,尚未对应站内条目落地**),来源映射逐条可追溯。以下调研与证据档案**已随本仓库入库于 `out/` 目录**(调研 `out/research/`、设计研究 `out/design-study/`、来源映射 `out/mapping.json`、各轮评审报告与蓝图;仅作证据档案,不进入 `dist/` 构建产物):

| 来源 | 内容 | 口径 |
|---|---|---|
| `out/research/01–09` | 九路调研:行业报告 / 官方设计规范 / 视觉风格趋势 / 动效与微交互 / 布局与排版 / 色彩与主题 / 组件与模式 / 开源仓库 / 实现技术 | 2026-11-20/21 调研时点;一手来源逐条记录 |
| `out/design-study/01–05` | 五路设计研究:Apple HIG / TDesign / 字节 Arco+Semi / 画廊与趋势 / 可复用代码 | 汇成 `docs/design-spec.md` 的全部决策依据 |
| `out/design-study/06–19` | 十四份专项调研:06 Ant Design 组件 props 一手值(components 24 条,二批部分另见 12§15)/ 07 图标体系五套开源图标集(icons 8 条,二批部分另见 12§12)/ 08 数据可视化配色与图表基础(dataviz 域打底首批 6 条,扩编 3 条见 12§13)/ 09 Apple 材质一手实测(spec v2.6 依据,材质二批部分见 12§7/§8)/ 10 微交互代码八条(V3 motion 工艺条目,动效二批部分见 12§3–§6)/ 11 现代新概念补研·全量补全(§1 锚点定位 / §2 text-wrap balance / §4 瀑布流与 Grid Lanes / §5–§7 spatial-ui·经典粗野主义·极繁主义 / §8 主题切换过渡)/ 12 全量扩编所需新概念补研(§1 响应式图片 / §2 逻辑属性与书写模式 / §3 FLIP / §4 Scroll Snap / §5 磁吸交互 / §6 动态文字 / §7 接触阴影与镜面高光 / §8 压暗层与景深 / §9 tabular-numbers·基线网格·字体搭配 / §10 小型大写与垂直韵律 / §11 颜色函数族·状态色·多品牌主题 token / §12 图标体系 / §13 数据可视化 / §14 交互法则 / §15 组件规格六条——九批 43 条的主要背书)/ 13 Apple 与大厂布局范式(V4 布局优化依据)/ 14 公式·算法·参数·数据(公式批 8 条背书,零依赖 JS 实现经 Node 实跑核验)/ 15 AI 界面范式(AI 界面子分组 6 条背书)/ 16 组合配方(设计配方层 8 份背书)/ 17 前沿材质·2025–2026 柔光玻璃时代(V7 批 10 条背书:materials 光感扩展 8 条 + styles 质感扩展 2 条;Apple Liquid Glass WWDC 25 §219 / HIG materials 一手核验,附录 A 23 条核验清单;§12 候选清单另为 V8 前沿材质二批 4 条背书)/ 18 学习路径课程论(学习路径层 `/paths/` 6 条背书:官方学习结构六家参照 + 每步「为什么现在学」排序依据 §3 + 完成自测判据;Apple HIG JSON 端点 / M3 sitemap 全量 378 URL / NN/g 存档快照 / Crossref 文献元数据一手核验,附录 §6 核验台账)/ 19 文档知识图谱与下一步推荐(`/graph/` 分簇图 + 条目页推荐面板背书:关系枚举收敛 4 类与推荐 ≤3 条的官方先例——MDN `Related concepts`/`See also` 双区制、Stripe NextSteps 组件与「Before you begin, see …」正文先修句式、Diátaxis 四类文档转向关系、NN/g 渐进披露数量上限、d3-force 官方 static force layout 确定性依据,2026-11-26 live/wayback/API 逐条核验) | 06–08 于 2026-11-21,09–12 于 2026-11-22,13–16 于 2026-11-24,17–19 于 2026-11-26;一手来源逐条记录 |
| `out/design-study/20–21e` | 八份新档案(20/20a 与 21 号族;调研落款 2026-11-27/28,随 V11 同步复制入库):**20 主题切换的液态动效专项**(V11 液态主题切换动效域 10 条背书:Chrome for Developers / MDN / MDN BCD JSON API / Wikipedia / Apple HIG `.md` 端点 / m3.material.io 官方一手直抓 + CSS-Tricks、varun.ca 作者原文 + GitHub API 逐仓核实 + 本机 Chromium 实测探针,未抓到正文或无法实证的项一律标注「未证实」)/ **20a 液态主题切换技术 spike**(无头 Edge 实测 S1–S10:视图过渡生命期拉长采样、滤镜不可挂过渡伪元素、二次点击与 resize、快照对齐与捕获成本、手势内音频;`src/lib/liquid-theme/` 模块与站点接入的技术依据)/ **21 前沿扩编审计与路线图**(五路调研汇总,80 候选逐条裁决;仓库外只读调研产物)/ **21a–21e 五份分路报告**(21a 着色器与生成式视觉 / 21b 滚动叙事与页面编排 / 21c 近两年新出 CSS 前沿(MDN BCD current + web-features baseline)/ 21d 指针·图像·氛围·文字特效 / 21e 平台官方前沿(M3 Expressive / iOS 26 Liquid Glass / 大厂 AI 组件 / Fluent))——21 号族为**前沿储备调研,尚未对应站内条目落地,如实说明** | 20/20a 与 21 号族均 2026-11-27/28 完成、随 V11 入库;一手来源逐条记录,未证实项如实标注 |
| `out/mapping.json` | 逐条来源映射(batch / id / researchRef / note,指向调研报告具体章节) | 本次实扫 mapping.json 共 186 条记录、覆盖 225 条全集中的 186 条:首批 b0–b5 = 43 + components b6 六组 = 24 + V1/V3 批 b7 icons 8 / b7 dataviz 6 / b8 motion 8 / b8 styles 8 / b9 principles 15 = 45 + 全量补全 b10–b14 + b15 dataviz = 30 + 扩编九批 b16–b24 = 43 + b25-polish(command-palette)= 1,合计 186;未入根 mapping.json 的 38 条 = 公式与算法域批 8 条(b25-math;独立映射档案 `out/mapping/b25-formulas.json` 已入库)+ AI 界面子分组 6 条 + V7 前沿材质域 10 条(b29-frontier;独立映射档案 `out/mapping/b29-frontier.json` 已入库)+ V8 前沿材质二批 4 条(b30-frontier2;独立映射档案 `out/mapping/b30-frontier2.json` 已入库)+ V11 液态主题切换批 10 条(b35-theme-liquid;**无独立映射档案,如实说明**,来源逐条在其 `schema.json`),另加机制批吃狗粮条目 `motion/demo-clock` 1 条(b36-demo-kit;**无独立映射档案,如实说明**,来源逐条在其 `schema.json`)共 39 条,来源逐条见各条目 `schema.json` 的 `sources` 字段(AI 六条 sources 共 37 则,本次实扫为 8/5/9/4/4/7 则;V7 十条 sources 共 34 则,本次实扫为 5/3/5/4/2/4/4/5/1/1 则;V8 四条 sources 共 9 则,本次实扫为 3/2/2/2 则——glass-text 3 / iridescent-glass 2 / smoked-glass 2 / paper-texture 2;V11 十条 sources 共 31 则,本次实扫为 5/4/3/4/5/2/1/1/3/3 则——wave-flood 5 / turbulence-edge 4 / reveal-wipes 3 / flip-stagger 4 / toggle-morph 5 / metaball-bridge 2 / goo-filter 1 / css-blobbing 1 / water-fill 3 / liquid-reveal 3,全部 http(s),verify-entries 逐条校验通过;V9 起关系层人工精选两批的映射档案亦入库——`out/mapping/b32-relations-a.json`(styles 全部 20 + materials 前 14 = 34 条)与 `out/mapping/b33-relations-b.json`(motion 全部 33 + color 前 13 = 46 条),属关系层依据档案、非条目来源映射,对应功能表「关系图谱与下一步推荐」行) |
| 官方数值入库规则 | 条目参数默认值只收**经官方页面核实**的数值 | 未经官方页核实的不入库;社区近似值必须在条目内显式标注(见顶部 WARNING) |

## ⚠️ 已知局限

如实标注,与全部评审/开发报告口径一致:**报告已全部入库于本仓库 `out/`**(build / redesign / round2–21 与 round23 共 23 份;round7 为 README 信任契约同步、round8 为 V3 材质层/微交互/风格域落地报告、round9 为全量补全(97 → 142)落地报告、round10 为全量扩编(142 → 185)+ 参数面板 v2.6 升级报告、round11 为四件打磨(返回与分页 / 调色盘 / Ctrl+K 命令面板 / OG·404·复制钮)报告、round12 为双审计(perf/a11y)修复与九项门禁落锁报告、round13 为 V4 布局优化(视觉批判三路)与公式算法域 8 条报告、round14 为 V5 上线巡检门禁(check:live)与键盘前后条导航报告、round15 为 V6 AI 界面子分组/设计配方层/视觉回归门禁报告、round16 为 V7 前沿材质域(materials 光感扩展 8 条 + styles 质感扩展 2 条)报告、round17 为 V8 学习路径层(`/paths/` 6 条)+ 前沿材质二批(materials 24 → 28)报告、round18 为 V9 关系图谱与下一步推荐(`src/data/relations.ts` 数据层 + `/graph/` 知识图谱页 ×2 + 条目页「下一步学什么」推荐面板,条目计数不变)报告、round19 为 V10 关系网补全(推荐面板去填充 107 → 0,精选关系 178 → 429,check:relations 门禁)与图谱可用性(悬停高亮 / 筛选定位,check:graph 门禁)及 MCP 扩至七工具报告,均未推翻既有口径;round20 为 **V11 液态主题切换批次**的报告(`out/round20-report.md` 已入库);round21 为 **R1 复刻 Prompt 试点批次**(四层结构 / 三态徽章 / slot-spring 夹具与新旧对比)的报告(已入库 `out/round21-report.md`;其专项调研 22 号调研——R1 依据、代码头注引用——截至本 README 同步时点仍未落盘 `out/`);round23 为 **R1 复刻 Prompt 全量铺开批次**(scene 全量覆盖、四层结构全量化,见功能表「一键复刻 Prompt」行)的报告(已入库 `out/round23-report.md`);round22 为 **本批——U1-R2 机制基建批**(demo-kit 确定性演示基建与吃狗粮条目 `motion/demo-clock`、闲置自动导览、封闭技法词表与按技法过滤、参数皮肤预设机制、列表搜索与排序 + 卡片微元数据徽章、`check:demo-kit` / `check:demo-tour` 两道新门禁与本 README 校准,224 → 225)的报告——本 README 同步时点尚未落盘 `out/`(以上「已入库」清单以 out/ 实存文件为准,报告入库后随补本句与份数)。以下条目经 round4–12 复核仍逐条成立(round6 标注的 spec SSOT 缺口已由 design-spec v2.4 关闭);公式与算法域 8 条(2026-11-24 落地)、V6 批(AI 界面子分组 6 条 + 设计配方层 8 份 + `check:visual` 视觉回归门禁)、V7 批(前沿材质域 10 条,2026-11-26 落地)、V8 批(学习路径层 `/paths/` 6 条 + 前沿材质二批 materials 4 条,2026-11-26 落地)、V9 批(关系图谱与下一步推荐,2026-11-27 落地)、V10 批(关系网补全 + 图谱可用性 + MCP 七工具,2026-11-27 落地)与 V11 批(液态主题切换动效域 10 条(motion 33 → 43,调研 20 背书)+ Liquid Theme Reveal 站点明暗切换液体揭示与页脚音效区(模块 `src/lib/liquid-theme/`,20a spike 技术依据)+ `check:theme-fx` 动效实证门禁,2026-11-28/29 落地)、机制批(U1-R2:demo-kit 确定性演示基建 + 闲置自动导览 + 封闭技法词表与按技法过滤 + 参数皮肤预设机制 + 列表搜索与排序 + `check:demo-kit` / `check:demo-tour` 两道新门禁,条目 224 → 225,2026-11-29 落地)为最新批次,其规模与门禁以本 README 实跑数字为准:

> [!WARNING]
> - **平台专有材质是 Web 近似**:Liquid Glass / Fluent Acrylic / SwiftUI 材质的官方未公布数值以社区近似呈现,条目内逐处标注;换真机以系统渲染为准。
> - **来源 URL 可达性——「待复测」已清零,不再是未决项**:评审抽查 6 条目共 16 个来源 URL,已由 round5 报告(`out/round5-report.md` §三)实跑 `curl -sL -o /dev/null -w "%{http_code}" --max-time 20` 全量复测:**16/16 全部 200、unreachable 0**,早期「3/16 实测 + 13 条待复测」口径作废(round6 报告 §三曾沿用该旧口径,与本条冲突处以 round5 实测记录为准);门禁修复轮再按同命令复测 16 条,仍全部 200。残留口径:来源页内容随官方文档漂移,条目引用数值仍以调研时点(2026-11-20/21)记录为准;全量扩编九批 43 条的 `sources` 为调研 12 时点(2026-11-22)抓取、`components/command-palette` 的 `sources`(W3C ARIA APG 两则 + 条目自指 og:url 一则)与公式与算法域 8 条、AI 界面子分组 6 条(共 37 则)、V7 前沿材质域 10 条(共 34 则,本次实扫 5/3/5/4/2/4/4/5/1/1 则)、V8 前沿材质二批 4 条(共 9 则,本次实扫 3/2/2/2 则——glass-text 3 / iridescent-glass 2 / smoked-glass 2 / paper-texture 2)、V11 液态主题切换批 10 条(共 31 则,本次实扫 5/4/3/4/5/2/1/1/3/3 则;来源经调研 20 会话内一手抓取核验,见该调研方法声明「所有『核验』均指本会话实际抓取正文或运行探针读取」)的 `sources` 均为各自编写时录入(V7 十条在调研 17 会话内实际抓取过一轮,见调研 17 附录 A 23 条核验清单;V8 四条与 V7 同源——映射档案 b30-frontier2 逐条注明取自调研 17 §12.2–§12.5 候选清单与既有核验小节,文字级配方整体按工程推演 [R] 标注「未核验先例」、纸纹配方的错位/网格参数按社区常见值如实标注未证实),verify-entries 仅校验 URL 形态,**以上各批均未做编写时点之后的可达性复测**。
> - **性能与无障碍:构建产物已静态机检锁定,实机验收未测**:两条零依赖静态门禁(`scripts/check-perf.mjs` / `scripts/check-a11y-static.mjs`,仅 node 内建模块、只读 dist 产物、不联网)已把性能与无障碍红线机检化——`check:perf` 六关键页 36 项断言(HTML 字节预算 ×1.1 / astro-island 上限 / 照片 `loading="lazy"` / 照片地址带部署子路径 / head 字体 CSS 与 LCP preload)、`check:a11y` 全集 511 页四断言(img `alt` 100% 覆盖、图标钮具名、恰一 `h1`、`html lang` 在位),本次实跑双双全绿(逐项口径见「快速开始」命令表两行);但 Lighthouse/axe 实机扫描、360px 无横向滚动实测、`prefers-reduced-motion` 实机走查、主题切换 FOUC 录屏仍未执行——静态门禁只锁产物形态,不替代实机验收(design-spec 附录如实标注,round2 报告列为浏览器端留白)。

> [!NOTE]
> - **Shopify Polaris 组件级文档已迁移**:调研未能取得组件一手内容,资源页该条目已如实标注「以站内通用参考页为准」(`src/data/resources.ts`)。
> - **View Transitions 仅 Chromium 系完整支持**:跨文档视图过渡在 Firefox 等浏览器退回普通跳转,功能不破坏、无 morph。
> - **趋势内容是时点快照**:全部条目与趋势判断基于 2026-11-20/21 调研时点,不做实时更新;脚手架已就位(refresh-trends.mjs),数据重抓仍需人工执行调研流程(见路线图)。

> [!TIP]
> 站点域名与子路径已定稿:`astro.config.mjs` 设 `site: "https://rethymus.github.io"` + `base: "/uiux-atlas"`,canonical / og:url / og:image / hreflang / robots.txt / sitemap.xml 的绝对 URL 全部派生自这一处(本次实测 `dist/styles/glassmorphism/index.html` 的 canonical 为 `https://rethymus.github.io/uiux-atlas/styles/glassmorphism/`、og:image 为 `https://rethymus.github.io/uiux-atlas/photos/glass-alps.jpg`);换域名/子路径只需改这一处并重新构建。

## 🗺 路线图

按蓝图(`out/blueprint-v1.md` 四要素演进表与里程碑)规划。已完成项逐项打勾、与提交链一一对应:`11a5d2b`(MVP 43 条目)→ `f18fce6`(移动端过滤条修复)→ `85e4c45`/`83ece35`(V1:icons + dataviz 两域)→ `fa10bf9`(V2:agent 消费通道 + 趋势页)→ `3842635`(spec v2.4,关闭 round6 SSOT 缺口)→ `7bc672e`/`a170451`(spec v2.5 + 浅色主题现代化;后者同时将 6 张更新与 3 张新增截图入库)→ `d5e295a`(V3:Apple 材质层 spec v2.6 + styles 域扩至 15 + motion 域扩至 19 + toast / liquid-glass 两条既有条目升级)→ `1c130fe`(全量补全:新第十分类 principles 交互法则 15 条 + b10 布局 8 / b11 排版 6 / b12 色彩 5 / b13 风格史 3 / b14 动效 6 / dataviz 2,97 → 142)→ `6fac8e3`(V3 细节打磨与全量扩编:微交互域 / 风格域 / 材质层 / 部件二批 / 法则二批与 Ctrl+K 命令面板等收口,含 command-palette 第 186 条)→ `b1d268b`(性能与无障碍专项:双审计修复 + `check:perf` / `check:a11y` 回归落锁 + MCP 接入文档 + 趋势刷新脚手架)→ `7397052`(子路径部署适配 + 证据档案入库 + gh-pages 本地发布脚本)→ `baeb34e`(18 张视觉评审截图)→ 当前工作区(公式与算法域 8 条,186 → 194;V6:AI 界面子分组 6 条 + 设计配方层 `/recipes/` 8 份 + `check:visual` 视觉回归门禁,194 → 200;V7:前沿材质域 10 条——materials 光感扩展 8 条 + styles 质感扩展 2 条,调研 17 背书,200 → 210;V8:学习路径层 `/paths/` 6 条(调研 18 背书)+ 前沿材质二批 materials 4 条(`glass-text` / `iridescent-glass` / `smoked-glass` / `paper-texture`,b30 批,调研 17 §12 候选清单背书),210 → 214;V9:关系图谱与下一步推荐(`src/data/relations.ts` 数据层 + `/graph/` 与 `/en/graph/` 知识图谱页 + 条目页「下一步学什么」推荐面板,调研 19 背书,条目计数维持 214);V11:液态主题切换动效域 10 条(motion 33 → 43:`theme-wave-flood` / `theme-turbulence-edge` / `theme-reveal-wipes` / `theme-flip-stagger` / `theme-toggle-morph` / `theme-metaball-bridge` / `theme-goo-filter` / `theme-css-blobbing` / `theme-water-fill` / `theme-liquid-reveal`,调研 20 背书,214 → 224)+ Liquid Theme Reveal 站点接入(页头明暗切换改液体揭示、页脚「切换音效」区,可复用模块 `src/lib/liquid-theme/`,20a spike 技术依据,接入说明 `docs/liquid-theme.md`)+ `check:theme-fx` 动效实证门禁(81 项断言);机制批 U1-R2:demo-kit 确定性演示基建(共享件 `src/lib/demo-kit/`,吃狗粮条目 `motion/demo-clock`,224 → 225)+ `check:demo-kit`(18 项断言)/ `check:demo-tour`(13 项断言)两道新门禁 + 闲置自动导览(`src/lib/demo-tour.ts`)+ 封闭技法词表(`src/data/techniques.ts`,196 条)与「按技法」过滤 + 参数皮肤预设机制(`src/lib/presets.ts`)+ 列表搜索与排序与卡片微元数据徽章(条目 techniques/presets 数据填充延后下一批);本轮同步双语 README 与调研归档(20 / 20a / 21 / 21a–21e 八份复制入库));未完成项保持未勾选:

**V1**

- [ ] 代码拆解升级为四段教学叙事完整版(当前为「高亮代码 + 逐段注释」MVP 形态;`BreakdownTabs.tsx` 按 h2 分组为 tab)
- [x] `llms.txt` 全站索引(供 AI agent 读结构化 spec)——已落地:另附每条目 `.md` 纯文本端点(`dist/llms.txt` 本次实测存在,287 行,含十分类清单与配方、路径、图谱清单)
- [x] 参数快照分享(URL hash / 分享链接)——已落地:`#s=` 分享链接,「分享参数链接」一键复制、打开即恢复

**V2**

- [x] MCP server——已落地:`mcp/server.mjs` 零依赖 stdio JSON-RPC(协议依据 MCP spec 2025-03-26),七工具 = 条目四工具 `search_entries` / `get_entry` / `build_prompt` / `list_categories` + 关系三工具 `get_recommendations` / `get_recipe` / `get_path`(读构建产出的 `dist/registry/graph.json`,V10 前半并入),门禁 `test:mcp` 本次实测 34/34(接入方式见「快速开始」命令表)
- [x] shadcn registry 发布——已落地:`public/registry/`(index.json + 37 item,`generate:registry` 生成 / `verify:registry` 门禁,build 随 dist 发布;用法见「部署 → Registry 用法(Agent 消费)」)
- [x] "Open in v0"——已落地:条目页「在 v0 打开」,复刻 Prompt 经 `?q=` 新窗口预填;URL 方案无官方文档背书,按 2026-11-21 curl 行为实测核验(证据链见 `src/components/PromptExport.tsx` 头注)
- [x] 趋势追踪页——已落地:`/trends/` 双语页(2023–2026 兴起/退潮时点快照,数据提炼自 `out/research/03-visual-style-trends.md` §二,文件 `src/data/trends.ts`)
- [ ] MCP 真实客户端注册走查——当前仅有 `test:mcp` stdio 冒烟断言,尚未在 Claude/Cursor 等真实客户端完成注册与工具调用端到端走查
- [ ] Lighthouse / axe 性能与无障碍实机验收——静态机检已就位(`check:perf` / `check:a11y` 两门禁锁定构建产物,见「快速开始」命令表与「已知局限」),实机验收仍为浏览器端留白

**V3**

- [x] Apple 材质层——已落地:spec v2.6 §2.8 材质层统一参数表(三档 mat-thin/regular/thick × 深浅两态:采样模糊/叠色/内高光/细边框/阴影)+ `--ios-*` 中性色阶 + `.material` 五面语义接入 + 按压对 + 焦点环统一,全部数值溯源 `out/design-study/09-apple-materials.md`;`check:contrast` 本次复跑 12/12
- [x] 微交互域 8 条(motion 11 → 19)——已落地:`press-feedback` / `slot-spring` / `overlay-entrance` / `shake-decay` / `toast-spring` / `damping-craft` / `smooth-craft` / `scroll-overflow`,verify-entries 本次实跑 224/224(全集口径)
- [x] 风格域扩至 15(styles 7 → 15)——已落地:8 个风格史条目 `flat-design` / `skeuomorphism` / `memphis-design` / `swiss-international` / `editorial-magazine` / `frutiger-aero` / `y2k-retro-futurism` / `holographic-chrome`
- [x] 两条既有条目升级——已落地:`components/toast` 增 stiffness/damping 弹簧参数对(Motion 源码默认逐字核验)、`materials/liquid-glass` 增 refraction 位移与 morph(胶囊舱/展开面板)参数;toast 属 registry 发布件之一(当时 24 件口径下重跑通过;范围现已同步全集 37 件,重生成后实跑 `verify:registry` 37/37)

**新内容域**

- [x] 图标体系(8 条已落地 `icons` 分类;专项调研 `out/design-study/07-icons.md`)
- [x] 数据可视化配色(8 条已落地 `dataviz` 分类:08 号专项调研打底首批 6 条,全量补全批新增 `dataviz-chart-selection` / `dataviz-color-ordering` 2 条;专项调研 `out/design-study/08-dataviz.md`)
- [x] 全量条目——已落地:225 条 × 10 分类,verify-entries 期望清单即 225 条、本次实跑全部命中(`{"expected":225,"found":225,"techniquesVocab":196,"problems":0,"notices":102}`);构成:第十分类 principles 交互法则 18(首批 15 + 二批 3)+ 全量补全批 b10 布局 8 / b11 排版 6 / b12 色彩 5 / b13 风格史 3 / b14 动效 6 / dataviz 2(97 → 142,`1c130fe`),再叠加扩编九批 布局 6 / 排版 6 / 色彩 5 / 动效 6 / 部件 6 / 材质 4 / 图标 4 / dataviz 3 / principles 3(142 → 185),然后 `components/command-palette` 1 条(185 → 186,站点全站命令面板的组件本体),再公式与算法域 8 条(186 → 194:type 2 / color 1 / layout 1 / dataviz 1 / motion 2 / principles 1,见功能表「公式与算法域」行),再 AI 界面子分组 6 条(194 → 200,components 31 → 37:`ai-streaming-response` / `ai-generative-ui` / `ai-thinking-indicator` / `ai-suggestion-chips` / `ai-streaming-table` / `ai-answer-states`,`subgroup="ai"` 为第七子分组值,全部 3★;sources 见「内容来源与口径」mapping 行),再 V7 前沿材质域 10 条(200 → 210:materials 光感扩展 8 条 `soft-glow-glass` / `clear-frost` / `mist-glass` / `gel-material` / `halo-glow-border` / `chromatic-edge` / `inner-glow-panel` / `breathing-glow` + styles 质感扩展 2 条 `soft-glow-design` / `gel-candy-design`,全部并入 verify-entries 缺失强制校验;调研背书 `out/design-study/17-frontier-materials.md`),最后 V8 前沿材质二批 4 条(210 → 214:materials `glass-text` 折射文字 / `iridescent-glass` 极光玻璃 / `smoked-glass` 烟熏玻璃 / `paper-texture` 纸纹材质,全部 2★,并入 verify-entries 缺失强制校验;调研背书调研 17 §12.2–§12.5 候选清单,映射档案 `out/mapping/b30-frontier2.json`),再 V11 液态主题切换动效域 10 条(214 → 224:motion `theme-wave-flood` 等 10 条,见功能表「液态主题切换动效域」行,调研背书 `out/design-study/20-theme-liquid-transitions.md`),再机制批吃狗粮条目 `motion/demo-clock` 1 条(224 → 225,demo-kit 载体,见功能表「demo-kit 确定性演示基建」行);调研背书 `out/design-study/11-modern-completion.md`(「现代新概念补研(全量补全)」)+ `out/design-study/12-expansion.md`(「全量扩编所需新概念补研」)+ 各条目 `schema.json` `sources` 逐条溯源。蓝图演进表「160 条全量」(M7–M12 里程碑)与本路线图旧表述「170 条」均为规划时点估算,落地全集以 verify-entries 期望清单 225 条为权威口径
- [x] shadcn registry 范围同步(24 → 31,全部 components 条目入册)——已落地:`scripts/verify-registry.mjs` `EXPECTED_COUNT` 同步 31(24 基础 + 二批 6 + command-palette),发布件重生成(`public/registry/` 31 item + index.json 共 32 个文件,含 command-palette.json),该轮实跑 `verify:registry` `{"expected":31,"items":31,"problems":0}`;此前「24 件断言 exit 1」旧口径作废。后随 AI 界面子分组 6 条入册扩至 37 件(`EXPECTED_COUNT = 37`,重生成后实跑 `{"expected":37,"items":37,"problems":0}`,见功能表 registry 行)
- [ ] 趋势数据季度刷新自动化——脚手架已就位(`scripts/refresh-trends.mjs`:打印季度刷新操作手册 + `lastReviewed` >90 天 `exit 1` 提醒),数据重抓仍需人工执行调研流程(重跑 `out/research/03` 流程后替换 `src/data/trends.ts`,做法见功能表 ❌ 行)

## 🧱 项目结构

```
uiux-atlas/
├── astro.config.mjs            # Astro 5 + React + MDX;i18n:zh 无前缀,en 在 /en/
├── package.json                # scripts:dev / build / preview / check / check:contrast / check:perf / check:layout / check:a11y / check:visual / check:theme-fx / check:demo-kit / check:demo-tour / check:live / check:graph / check:all / check:relations / generate:registry / verify:registry / test:mcp / deploy
├── tsconfig.json               # astro/tsconfigs/strict + react-jsx + @/* 路径别名
├── docs/
│   ├── design-spec.md          # 设计语言规范 v2.6.3(单一事实来源;五张页面蓝图 + §2.8 材质层)
│   ├── mcp-setup.md            # MCP server 接入指南(Claude Desktop / Cursor;配置片段 + 七工具表 + 三分钟验证 + FAQ)
│   ├── liquid-theme.md         # 液态主题切换模块接入说明(模块分层与 API / 站点接入 / 双层渲染与支持范围 / 降级链 / 本地运行)
│   ├── visual-baseline/        # check:visual 基线截图(十一张样页 PNG;--update 重建,双跑 diff=0 证明后才可落盘)
│   └── screenshots/            # 九张真实运行截图(2026-11-23,生产构建;audit/ 与 audit-r2/、audit-r3/ 下另有视觉评审截图)
├── out/                        # 证据档案(已入库,不进入 dist):调研 out/research/、设计研究 out/design-study/、
│                               #   来源映射 out/mapping.json 与 out/mapping/、评审报告 round2–21 与 round23(round22 本批报告落盘后随补)与 build/redesign 报告、蓝图
├── scripts/                    # 校验脚本(用法见「快速开始」表格)
│   ├── check-theme-contrast.mjs  # 双主题 WCAG 对比度门禁(支持 hex/rgb/oklch)
│   ├── check-perf.mjs            # dist 关键页性能门禁(六页 36 断言:字节预算/岛屿上限/照片 lazy/子路径/字体 preload)
│   ├── check-a11y-static.mjs     # dist 全量 HTML 无障碍静态门禁(四断言:alt/图标钮具名/恰一 h1/lang)
│   ├── check-visual.mjs          # dist 视觉回归门禁(Edge headless 确定性截图 ×11 样页 + 基线对比;ATLAS_ALLOW_NO_BROWSER 放行)
│   ├── check-theme-fx.mjs        # dist 主题动效实证门禁(10 条液态主题条目页逐页实拍 A/B 相位 + 模块级 M1–M3 + 站点液体切换 S1–S15,共 81 项断言;证据帧 out/theme-fx-proof/)
│   ├── check-demo-kit.mjs        # demo-kit 确定性证明门禁(18 项断言:两会话同 seed 逐帧 exact=0 + seed 敏感性 + 控制条真实 UI 交互 + webm 录制实测;证据 out/demo-kit-proof/)
│   ├── check-demo-tour.mjs       # 闲置自动导览行为门禁(13 项断言:6s 导览态/立即停回位/不再自启/RM 全停/SSR 直出说明行;证据 out/demo-tour-proof/)
│   ├── check-layout.mjs          # 布局结构不变量门禁(51 项;静态口径)
│   ├── check-graph.mjs           # 知识图谱行为门禁(37 项断言:悬停/聚焦高亮、读数行、筛选定位)
│   ├── check-live.mjs            # 线上全量可达性巡检(sitemap 驱动;--dist 对本地产物干跑)
│   ├── verify-entries.mjs        # 225 条期望清单 + 结构/双语/来源/参数 shape/subgroup/techniques 词表与 presets 值域校验
│   ├── verify-dist.mjs           # 510 页产物核验 + 关键内容标记(条目页与配方页按钮逐字文案、图谱页标记、子路径断言)
│   ├── verify-prompt-test.mjs    # prompt 复刻实弹(glassmorphism 7 项 + slot-spring 5 项夹具,阈值 ≥ min(5, 总项数);产出 out/prompt-test/report.json 三态与新旧对比)
│   ├── generate-registry.mjs     # 37 条部件 demo → shadcn registry item + index(public/registry/)
│   ├── verify-registry.mjs       # registry 发布件门禁(可解析/必填字段/index 数一致)
│   ├── check-relations.mjs       # 关系推荐门禁(面板 1–3 条/来源五域/理由非空 + 稀疏哨兵 + graph.json 数据出口;--gaps)
│   ├── test-mcp-server.mjs       # MCP server 冒烟测试(initialize → tools/list → tools/call,35 断言 · 七工具)
│   ├── deploy-gh-pages.mjs       # 本地一键发布(构建 → gh-pages 孤儿提交强推;--dry-run / --skip-build)
│   ├── integration-font-preload.mjs # astro:build:done 注入 LCP 字体 preload(幂等)
│   ├── refresh-trends.mjs        # 趋势数据季度刷新脚手架(打印操作手册;lastReviewed >90 天 exit 1)
│   └── add-name-zh.mjs           # 一次性:首批 43 条 schema 注入 nameZh(幂等)
├── mcp/
│   └── server.mjs               # MCP server(零依赖 stdio JSON-RPC;七工具,见「快速开始」test:mcp 行)
├── public/photos/              # 条目照片素材(Unsplash,见致谢)
├── public/registry/            # shadcn registry 发布件(index.json + 37 item;build 随 dist)
└── src/
    ├── content.config.ts       # entries / entryBody 内容集合(zod 校验)
    ├── content/entries/{category}/{slug}/
    │   ├── schema.json         # 元数据 + 参数契约 + sources + promptTemplate
    │   ├── zh.mdx / en.mdx     # 双语四段拆解正文
    │   └── demo/Demo.tsx       # 可交互演示岛屿
    ├── components/             # React 岛屿 + Astro 视图
    │   ├── DemoStage.tsx       # 演示舞台(CSS 变量注入点 + `#s=` 分享参数恢复)
    │   ├── ParamPanel.tsx      # 参数面板(schema 自动生成;OKLCH/贝塞尔/阴影编辑器 + 调色盘预设 swatch)
    │   ├── CommandPalette.tsx  # 全站 Ctrl+K 命令面板(零依赖;APG combobox 语义;亦是 command-palette 条目本体)
    │   ├── PromptExport.tsx    # 「复制复刻 Prompt」导出 + 「分享参数链接」+「在 v0 打开」+ 复刻验证三态徽章(已验证/验证中/未验证)
    │   ├── ContrastChecker.tsx # 内嵌对比度校验(color 分类两条目舞台内)
    │   ├── WorkbenchPanel.tsx  # 右栏组合(ParamPanel + PromptExport)
    │   ├── HeroGlassDemo.tsx   # 首页 hero live 迷你演示(复用 glassmorphism 条目)
    │   ├── BreakdownTabs.tsx   # MDX 四节的客户端 Tabs(渐进增强,无 JS 纵排)
    │   ├── FilterBar.tsx       # 列表页过滤(关键词 × 体系 × 星级 × 按技法 + 排序,带计数)
│   ├── recipes/            # 配方层:8 个配方级 demo 岛屿(GlassCardPro…AnalyticsTable)
│   │                       #   + RecipePromptExport.tsx(复合复刻 Prompt 导出,「复制复刻 Prompt」同源)
│   │                       #   + RecipesDetail.astro(配方详情视图)
│   ├── paths/              # 路径层:PathsDetail.astro(有序步骤 + 完成自测清单视图;
│   │                       #   勾选进度 localStorage 键 atlas-path-<id>,纯脚本零岛屿)
    │   ├── DemoHost.tsx / HomeView.astro / CategoryView.astro /
    │   │   EntryDetail.astro / EntryCard.astro / MetaAccordion.astro
    ├── data/resources.ts       # 30 条资源 × 五组(逐条真实 URL,来源注于文件头)
    ├── data/trends.ts          # 趋势追踪页数据(2023–2026 时点快照,提炼自 out/research/03 §二)
    ├── data/recipes.ts         # 设计配方注册表(8 份:combines + rationale + promptSeeds;构建期守卫)
    ├── data/paths.ts           # 学习路径注册表(6 条:audience/outcome/steps(whyNow)/checklist;构建期守卫)
    ├── data/relations.ts       # 条目关系数据层(条目页推荐面板 + /graph/;精选层 = 内联 178 条
    │                           #   + relations.parts/ 七分文件 278 条共 456 条、覆盖全集 225 条目,part 新增须带
    │                           #   evidence 逐字引文;推导层:路径下一站/反向推导/路径·配方归属,无同分类相邻填充层;
    │                           #   四类关系 requires/extends/pairs-with/contrasts;
    │                           #   getRecommendations 去重 1–3 条 + assertRelationsValid/assertCuratedEvidence
    │                           #   构建期守卫,零依赖无岛屿)
    ├── data/techniques.ts      # 封闭技法词表(TECHNIQUES 196 条;schema.techniques / FilterBar 按技法维 /
    │                           #   prompt 技法清单段 / llms.txt 四处消费;verify-entries 唯一事实源校验)
    ├── i18n/ui.ts              # 双语 UI 文案字典
    ├── layouts/Base.astro      # 站点骨架(导航 / 主题切换·液体揭示懒加载 / head 防闪烁脚本 / 页脚「切换音效」区)
    ├── lib/                    # store.ts(参数 store)/ prompt.ts(buildPrompt)/
    │   │                       #   promptReport.ts(构建期读 out/prompt-test/report.json → 三态徽章数据)/
    │   │                       #   recipePrompt.ts(配方组合式复刻 Prompt;prompt.ts 零改动)/
    │   │                       #   schema.ts(zod 契约)/ shareLink.ts(#s= 分享链接)/
    │   │                       #   paletteData.ts(命令面板条目索引,构建时注入)/
    │   │                       #   color.ts(WCAG 对比度实算)/ types.ts / metas.ts(列表卡微元数据)/
    │   │                       #   presets.ts(参数皮肤预设机制,纯机制零依赖)/ demo-tour.ts(闲置自动导览共享机制)/
    │   │                       #   demo-kit/(确定性演示基建共享件,零依赖:clock.ts / random.ts /
    │   │                       #   useDemoClock.ts / DemoControlBar.tsx / recorder.ts / index.ts)/
    │   │                       #   urls.ts / displayName.ts(中文显示名)/
    │   │                       #   liquid-theme/(液态主题切换可复用模块,零依赖:
    │   │                       #   reveal.ts / sound.ts / useLiquidTheme.ts / types.ts / index.ts)
    ├── pages/                  # zh(/)与 en(/en/):index / [category] / [slug] / resources / trends
    │   │                       #   + recipes.astro 与 recipes/[id].astro(配方列表 + 详情,双语)
    │   │                       #   + paths.astro 与 paths/[id].astro(学习路径列表 + 详情,双语)
    │   │                       #   + graph.astro 与 en/graph.astro(知识图谱页,静态 SVG 构建期确定性生成,双语)
    │   │                       #   + llms.txt.ts 与 [slug]/index.md.ts(agent 纯文本端点)
    │   │                       #   + 404.astro / robots.txt.ts / sitemap.xml.ts(SEO 与错误页)
    └── styles/global.css       # 全部主题 token 与类名(深浅两套,单文件)
```

## 🙏 致谢

- **九路调研与各专项调研的全部一手来源**:Apple HIG、Material 3、Fluent 2、MDN/W3C、TDesign、Arco Design、Semi Design 等官方文档与生产站点实测——逐条清单见 `out/research/01–09` 与 `out/design-study/01–08` 各文来源节。
- **[Unsplash](https://unsplash.com)**:条目照片素材(`public/photos/glass-alps.jpg`、`glass-nebula.jpg`)。
- **[react-bits](https://reactbits.dev)** / **[Magic UI](https://magicui.design)**:聚光、磁吸按钮、Border Beam 等巧思的**思路参考**——按「抄实现思想、按本站 token 重写」移植,未复制组件源码;声明:react-bits、Magic UI 与本站无任何关联(无隶属、无赞助)。

## 📄 许可

- **demo 代码**:`demo/Demo.tsx` 与站点实现代码 —— **MIT**。
- **正文内容**:条目 `zh.mdx` / `en.mdx` 及站点文案 —— **CC BY-NC 4.0**(署名-非商业性使用)。
- 第三方图片素材仅在对应条目的 `schema.json` `sources` 中注明出处与授权方式,授权未确认的素材不入库。
- 所有参数数值均注明一手来源(见各条目 `schema.json` 的 `sources` 字段)。

> [!WARNING]
> 再次提醒:平台专有参数(Fluent Acrylic / Liquid Glass / SwiftUI 材质等)在本站 Web demo 中为**近似复现**,数值为调研时点记录;**官方值一律以各平台文档站为准**。
