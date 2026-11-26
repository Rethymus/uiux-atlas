# Round 17 报告 — 学习路径层 `/paths/` 六条全量落地 + B30 候选材质批 4 条 + 两路批判精修

- 日期:2026-11-26
- 输入三路(本会话实读):`out/design-study/18-learning-paths.md`(首段摘要 + §1–§6 全文)、`out/paths-manifest.json`(6 条路径 id/双语名)、`git -C uiux-atlas diff --stat HEAD`(34 文件 +527/−143,另有 16 项未跟踪新增,`git status` 实测)。
- 落地动作:① 上轮 §12 候选批 **B30**(`out/mapping/b30-frontier2.json`)4 条材质落地(全集 210 → **214**);② 第三知识层 **学习路径** 上线(`src/data/paths.ts` 注册表 + 双语列表/详情页,6 条路径全 published);③ 两路批判(hg 族 / SJ 族)8+2 个编号的精修全部落进工作区。

---

## 一、两路批判结论与精修落点

批判结论以工作区代码内编号注记为准(本会话逐条实读 `git diff HEAD` 与源文件);截图证据档 `docs/screenshots/audit-r4/`(1440 档 10 张:dark 8 + light 2,含 dark-home/light-home)。

**路线一:视觉评审·首页回归 r4(hg 族,2 条)**

| 编号 | 结论 | 精修落点 |
|---|---|---|
| hg-01 | 页头第 12 枚导航链接在 1440 档撑破容器、被渐隐 mask 裁成「幽灵字」 | `src/layouts/Base.astro`:页头回退 11 枚(十分类+资源);「设计配方」「学习路径」可达性移至页脚导航列 + 首页入口行(`HomeView.astro` +5,`dict.paths.homeEntry`);`scripts/verify-dist.mjs` vd01 期望 12→11 并留注释 |
| hg-02 | 首屏 demo 底材照 `loading="lazy"` 使首帧/r4 截图露网格底(玻璃须有底可衬,底材照是演示核心内容) | `styles/glassmorphism/demo/Demo.tsx`:hero 衬底照改 `eager + fetchPriority="high"`;`check-perf.mjs` 门禁放宽为二选一(lazy,或 eager+fetchpriority=high;裸 eager 不通过),本轮实测 `0 张 lazy / 1 张 eager+high` PASS |

**路线二:视觉评审·V7(SJ 族,工作区可见落点 8 条)**

| 编号 | 结论 | 精修落点 |
|---|---|---|
| SJ-01 | `.site-nav` 旧 mask(92% 起渐隐)假设渐隐落空白处,末项尾部被吞半个词 | `src/styles/global.css:704` 一带:改「预留渐隐带」——右 padding `--space-8` 永远留白,mask 实心段收至 `calc(100% - --space-10)`,`scroll-padding-right` 同带宽 |
| SJ-02 | soft-glow-design 底部 `.sgd-note`(absolute 两行文案)无预留被压 | 该 Demo.tsx 底部预留一行 |
| SJ-04 | cssVar 型参数只在挂载后 useEffect 落变量,首帧 `invalid at computed-value time` 整条失效(果冻舞台只剩网格纸) | `src/components/DemoStage.tsx:32`:渲染期把 schema 默认值经 `serializeParamValue` 序列化为内联 style,SSR 首帧即有变量,effect 同值接管;配套 schema 单位 `°`→`deg`(gel-candy-design/soft-glow-design/chromatic-edge/halo-glow-border/soft-glow-glass 五处),calc 色相运算同域 |
| SJ-05 | chromatic-edge 主按钮用色不统一 | `Demo.tsx:84` 统一站内演示亮蓝主色(与 halo 同族) |
| SJ-06 | `var(--sgd-hue)` 无默认值回退、calc 无单位域 | soft-glow-design Demo:全部 var 带官方默认值回退 + 角度单位同域 |
| SJ-07 | 底材照加载策略(与 hg-02 同步,`check-live.mjs` 注释同标) | 同 hg-02 落点 |
| SJ-10 | 面板内部滚动条用全站粗档,与 1px 面板边框失谐 | `global.css:2858`:`.param-panel` 滚动条退 hairline 装饰档(6px、`--border` 拇指、透明轨道) |
| SJ-11 | inner-glow-panel 配方 α 18% 在静态首屏几不可辨 | `schema.json` 默认 18→22(建议域 12–22% 上缘,「静音但可辨」,仍在调研 17 §7.3 域内;配方记载值仍 18%,zh/en MDX 同步注明) |

如实:SJ-03 / SJ-08 / SJ-09 编号在工作区与 `git diff` 中**未见落点注记**,本报告不冒认其结论。

---

## 二、候选材质 B30 批清单

来源:`out/mapping/b30-frontier2.json`(batch=b30-frontier2,researchRefs=17 号调研;配方值全部取调研记载,推演处 [R] 已在 note 逐条标注)。4 条落地 + 1 条如实排除:

| # | 条目 id | 参数(3) | 要点与如实标注 |
|---|---|---|---|
| 1 | `materials/glass-text` | dispersion 2px / lensScale 4 / hueAngle 28° | 折射文字;路线 B(双层副本+hue-rotate+screen)默认全浏览器,路线 A(SVG 位移)仅 Chromium 增强开关;文字级实现**未核验先例** [R],装饰副本 aria 不可见 |
| 2 | `materials/iridescent-glass` | drift 6s / hue 32° / bleed 30% | 极光玻璃:halo 同源双实例(锐环+模糊光)+渗光;±90°/±200° 色标派生为工程推演 [R];drift=0 或 reduce 摘动画静止 90° |
| 3 | `materials/smoked-glass` | density 0.9 / tint #0B0F14 / highlight 45% | 烟熏玻璃 = mist 暗色分支(frost-density 四公式逐条 calc 落地);demo 含亮背景雪山场景对照「烟熏无需 35% dimming」;拉丝细纹 [R] |
| 4 | `materials/paper-texture` | grain 0.16 / misalign 2px / grid 15% | riso 海报卡:噪点平铺+双向网格+multiply 双色套印;misalign/grid 为社区常见值**未证实**如实标注;「重印」循环套准方向,reduce 取消过渡 |

**excluded 1 条**:§12.1 液态金属 liquid metal——调研路线为 WebGL,与「demo 自包含、零第三方库」约束不兼容,纯 CSS 版即调研外发明,按「最成熟 4 条」口径排除,不做降级实现。

落地即入门禁:`verify-entries` 期望 210→214、`verify-dist` a11y 抽查清单 materials 24→**28**;双语 README 同步。

---

## 三、学习路径层架构与 6 条路径清单

**架构**(逐字对照 recipes 层,`src/data/paths.ts` 710 行 + 页面 434 行):

- **注册表**:`PATHS` 6 条全 `published`、`PATH_IDS`/`PATH_COUNT=6`;每条路径 = audience + outcome + 有序 steps + checklist;步骤只存**引用**(kind=entry 的 `category/slug` 必须命中 `src/content/entries` 真实目录,kind=recipe 必须指向已发布配方),每步 whyNow 双语一句话——排序依据 = 调研 18 §3 路径 b–f 的官方锚点序。
- **构建期守卫** `assertPathsValid`(paths.ts:92):id 唯一、引用必须真实存在且已发布、steps/checklist 非空、注册表 ⊆ PATH_IDS ⊆ 注册表;列表页与详情页 getStaticPaths 双侧都跑,任一失效**构建直接失败**。
- **页面**:`src/pages/paths.astro`(95 行,zh 列表)、`src/pages/paths/[id].astro`(25 行,只产 published)、`src/pages/en/` 双语镜像、`src/components/paths/PathsDetail.astro`(217 行,双语共用);勾选进度 = localStorage 纯脚本、零岛屿(check-perf 兼容);`llms.txt.ts`/`sitemap.xml.ts` 注册表直读(dist/llms.txt 本次实测 264 行,`## paths (6)` 在第 264 行;`urls.ts` +2 个 URL 助手);`i18n/ui.ts` +38 键 dict.paths;`global.css` 新增 8d 节(全部现有 token、零新色值);`verify-dist` 对 14 个 paths 页(2 列表 + 12 详情)按 manifest 逐页内容断言,并豁免「复制复刻 Prompt」条目断言(路径详情无该按钮,套用会误报)。

**6 条清单**(步数实数自 paths.ts):

| id | 名(zh/en) | 步 | 步骤链 |
|---|---|---|---|
| path-zero-to-glass | 从零到一块玻璃卡 / Zero to Glass | 6 | styles/glassmorphism → materials/backdrop-filter → materials/theme-shadow → motion/press-feedback → principles/contrast-ratio-formula → recipe glass-card-pro |
| path-motion-fundamentals | 动效基本功 / Motion Fundamentals | 5 | m3-spring-tokens → cubic-bezier → easing-math → press-feedback → choreography |
| path-color-systems | 色彩系统 / Color Systems | 5 | oklch-workflow → oklch-space → hct-tonal-palette → semantic-token-layers → dark-mode-patterns |
| path-design-tokens | 设计令牌工程 / Design Tokens | 6 | semantic-token-layers → multi-theme-tokens → theme-transition → fluid-type-scale → fluid-spacing → brand-color-system |
| path-ai-interface | AI 界面工程 / AI Interface Patterns | 7 | ai-streaming-response → ai-thinking-indicator → ai-generative-ui → ai-streaming-table → ai-suggestion-chips → ai-answer-states → components/empty |
| path-accessibility-essentials | 无障碍必修 / Accessibility Essentials | 5 | wcag-checklist → keyboard-navigation → prefers-contrast → components/input → dataviz/chart-accessibility |

与调研 18 §3 的差异(守卫要求「只引用真实存在条目」的必然适配,如实):路径 a 的 `liquid-glass` 步换为 press-feedback + contrast-ratio-formula(官方范式引用让位于本站可产出判据);路径 f 的 `prefers-reduced-motion` 步换为 components/input(reduced-motion 判据保留在动效路径 checklist 与路径级判据中);路径 e 末尾增补站内 `empty` 条目作空态收口。id 与双语名与 `out/paths-manifest.json` 逐字一致。

---

## 四、门禁实测(计数以实跑为准,含基线重建原因)

实跑命令:**`npm run check:all`**(全链 12 步),2026-11-26 实跑 **EXIT=0**,日志 `out/round17-checkall.log`。分步计数(均为本次实跑输出):

| 门禁 | 实跑结果 |
|---|---|
| `astro check` | 302 files:**0 errors / 0 warnings** / 10 hints(既有已知项) |
| `astro build` | **487 page(s)** built in 42.97s(上轮 465,+22 = 路径页 14 + B30 条目页 8) |
| `verify-entries` | `{"expected":214,"found":214,"problems":0}`;components 37/37、icons 12/12、dataviz 12/12、principles 19/19 |
| `verify-dist` | `{"checked":486,"missing":0,"contentFails":0}`(含 14 个 paths 页新巡检) |
| `check:contrast` | **12/12** 配对达标(dark 最高 16.45:1,light 最低 4.81:1) |
| `check:perf` | 6 关键页 / **36 项断言 / 0 失败**(照片加载策略实测 0 lazy / 1 eager+high) |
| `check:layout` | **49/49** 项布局不变量达标 |
| `check:a11y` | 审计 **487 页,0 违规**;图标钮具名 1212/1212、恰一 h1 487/487、html lang 487/487 |
| `verify-prompt-test` | `{"passed":7,"total":7}` |
| `test:mcp` | PASS(**12/12**,协议 2025-03-26) |
| `verify:registry` | `{"expected":37,"items":37,"problems":0}` |
| `check:visual` | 六样页全部 **0/1,296,000 变化像素**(阈值 0.1%)PASS |

**基线重建原因(本会话实测量化)**:本轮 6 张基线全部重建(git diff:`Bin a→b` 六张)。用 pngjs 对 **HEAD 旧基线 vs 重建后基线**逐像素 diff(通道差 >8 计变化,1440×900 = 1,296,000 px):

- `home-dark` **578/1,296,000 = 0.0446%**,bbox x[132-1167] y[23-665];`home-light` **523 = 0.0404%**(首页:页头导航区 + 新增「学习路径」入口行);
- 其余四张(motion/resources/styles-glassmorphism/trends dark)各 **298–337 px = 0.023–0.026%**,bbox 一致收窄于 x[1105-1167] y[23-34]——正是页头右上导航位(hg-01 回退第 12 枚 + 页脚新增「学习路径」列不进视口,页面可见变化只在页头)。

六张差值**均低于 0.1% 门禁阈值**——不重建也能过,但按「基线必须反映当前真相」纪律主动重建;重建后本次 `check:visual` 六页全部 0 像素差。中间过程截图另存 `out/visual-postfix/`(home 两张与最终基线字节级不同,系精修完成前的捕获,最终基线为终版构建产物)。

---

## 五、无法机器验证项(如实)

1. **调研侧未证实项照录**(18 号调研 §5 自标,本轮未复测):Gagné 层级权威在线原文页未证实(instructionaldesign.org 四路径 404);ai-streaming-table 无任何厂商专页(组合锚点);NN/g 三篇经 Archive/Jina 缓存取得;HIG Foundations 子页为字母序非教学序;W3C 裸 curl 403 经 Jina 核验;M3 正文需 JS(结构证据 = sitemap);TDesign SPA 空壳(证据 = 官方仓库目录);`w3.org/TR/design-tokens` 404(真址 tr.designtokens.org)。
2. **B30 部分配方 [R]**:glass-text 文字级实现未核验先例;iridescent-glass 色标派生为工程推演;smoked-glass 深色基底公式应用与拉丝细纹为推演;paper-texture misalign/grid 为未证实社区值——映射 note 声明已逐处落进 origin/MDX,但**标注是否完整**不可机器断言。
3. **来源可达性未复测**:B30 四条 `sources` 共 9 则(3/2/2/2)本会话未做 http 复测;`verify-entries` 仅校验 URL 形态(实跑通过)。
4. **交互与跨浏览器无机器断言**:路径页 localStorage 勾选/重置行为、reduced-motion 降级、Safari/Firefox 渲染均未测(`check:visual` 仅系统 Edge headless);学习路径「为什么现在学」排序质量属编辑判断,调研的入度≤2 等 DAG 参数未机器化。
5. **`check:live` 线上巡检未跑**(本轮未发布),仅本地 dist 由 `verify-dist` 承担 486/486。

---

## 六、后续建议(≤3 条)

1. **尽快提交本轮工作区**:34 处修改 + 16 项未跟踪新增(B30 四条、paths 层全套、两张语言 README、6 张基线、check-perf/verify-dist/verify-entries 调整)全部未入库;基线与门禁脚本同 HEAD 漂移期间,任何重建/发布都有口径分叉风险。
2. **check:visual 样页集补一条 `/paths/` 详情页**:当前六样页 0 覆盖新层,paths 页仅由 verify-dist 的 200+非空承担;顺带把 localStorage 勾选行为列入人工抽检清单。
3. **锚点可达性复测**:B30 的 9 则 sources 与路径层引用的 MDN/W3C 官方锚点恢复搜索通道后做一轮 http 复测;SJ-03/SJ-08/SJ-09 三个空缺编号若上轮批判台账有记录,补落点注记或结案说明,避免编号断档。
