# 24 · Studio 白板：把图集从「词典」变成「造句工具」

- 日期：2026-12-20
- 范围：用户两条扩展提案的裁决（A：仿 stringers 的海外 App 商业数据库；B：Axure / Figma 式白板 + MCP）；白板的数据形状、节点模型、多 demo 同屏的样式污染分析与处置。
- 结论：**A 不做翻版，只外链引用并借三种形态；B 落地为 `/studio/` + MCP 第八工具 `build_board_prompt`。** 272 个 Demo 一行不改即可上板。节点不是「去壳的成品组件」，而是条目页演示舞台的等比缩略——这是本轮最重要的一条如实结论，也是下一波（裸标本模式）的起点。

证据标注：**实测** = 跑过、有输出；**推断** = 读代码得出；**猜测** = 没有证据。

## 1. 两条提案的裁决

| 提案 | 裁决 | 依据 |
|---|---|---|
| A · 数十万款海外 App 商业数据库（下载 / 估收入 / 差评 / 在投广告） | 不做 | 下载与收入估算只有付费数据源能给出（Sensor Tower / data.ai 一类），碰「零付费」红线；数十万款规模的抓取碰「白名单外不抓取」红线；且该域是「独立 iOS App 的生意」，不是前端 UI/UX 词汇 |
| A · 几百家品牌设计语言 + 数千张实装图 + 数百条广告视频拆解 | 不做 | 同上；版权属于各品牌与作者，仓库许可证不覆盖 |
| B · 白板：从模板或空白开始，拖条目、摆位、调参、保存、导出可 1:1 复刻的 Prompt、经 MCP 给任意 agent | 做，本轮交付 | 全部由既有 272 条目拼成，零新增抓取；数据留在用户侧 |

对 stringers（github.com/komako-workshop/stringers）本身：

- **实测**（读其 README 与仓库，2026-12-20）：仓库代码 MIT，1,770 stars；README 第 380 行写明「Code in this repository is MIT. Articles, teardowns, and datasets on stringers.io belong to Stringers」——文章、拆解、数据集不在 MIT 之内，不能搬。
- **借形**：① 数值锁定——它把每个拆解写成一份带确定数值的 DESIGN.md，白板的导出 Prompt 同样把每个参数钉成「名称 + 序列化值」；② `?pick=` 对比板——并排看两个样本，对应白板的「同一条目多实例、各自调参」；③ with / without 实测对照——对应门禁里「有污染 / 无污染」的截图对比。
- **不借**：它的内容、它的数据、它的抓取面。

## 2. 数据形状（先定形状，再写逻辑）

```ts
Board = { v: 1, name, frame: { id, w, h }, bg, nodes: Node[] }
Node  = { id, entry, x, y, w, h, hAuto?, params? }   // params = 稀疏覆盖表,只存 ≠ 官方默认的值
```

- 分享链接 `#b=<base64url(JSON)>`；板文件 `{ type: "uiux-atlas-board", v, savedAt, board }`（`*.atlas-board.json`）。
- **实例键** `entryId@nodeId` 作为 `entryId` 传给未改动的 Demo：`ParamStore` / `DemoTour` 的注册表以这个字符串为键，于是同一条目的多个节点各有一份参数，且永不触发闲置导览（`demo-tour.ts` 对实例键直接返回）。**实测**：门禁运行时断言两个 `components/slider-fill` 实例，`--sf-track` 一个 8px、一个仍是默认 4px。
- 编译器单源 `src/lib/board.mjs`：站点岛屿、MCP、门禁三处共用同一份布局编译、Prompt 编译、分享编解码；参数序列化单源 `param-value.mjs`（`store.ts` / `mcp/server.mjs` / `board.mjs` 同用）。
- 不可信输入（分享链接、板文件、MCP 入参）过 `color-guard`：只收 hex / oklch。**实测**：108 个 schema 颜色值零误伤，`url(…)`、`expression(…)`、`var(--x)` 等注入串全部返回 null。

## 3. 节点模型：条目页舞台的等比缩略

每个节点内部按条目页演示舞台的原尺寸 **842×560** 渲染 demo，再整体 `transform: scale(k)`，`k = (w − 2) / 842`；节点高 `h = 32 + round(560 × k)`（32 = 顶部条 30 + 上下边框 2）。宽 432 时高恒为 318。

- **实测**：条目页 `.demo-stage-wrap .demo-stage` 在 1440×900 与 1280×800 两个视口下都是 842×560；门禁运行时第 ⓪ 项对此断言（条目页舞台一改，门禁先红）。
- **单一口径**：`makeNode`（新建）与 `validateBoard`（导入 / 分享 / MCP）对 `hAuto` 节点按同一式归一，外部给的 `h` 不采纳。手写板 `432×472@y650` 进来变成 `432×318@y398`，再校验零警告、逐字节幂等（门禁 `studio-geometry-normalized`）。于是站点上不再有「量内容高度」这一步，原先的 ResizeObserver 回填与「量完再整理」机制全部删除。
- 四张内置模板都是 960×716 自由画布上的 2×2 等大网格（列 x = 32 / 496，行 y = 32 / 366），只用默认态静止的条目。

为什么放弃「按内容撑高 + 满铺型给下限」（第一版方案，已删）：

- **实测**：272 条里 201 条（74%）的场景层是 `position: absolute; inset: 0` 铺满舞台——自身撑不出高度，靠猜必然出错。毛玻璃节点塌成 24px，多选框卡片被切掉下半截。
- 改成缩略后不再需要任何启发式：demo 永远看到它设计时的那个舞台。

## 4. 多 demo 同屏：三类样式污染，三种处置

demo 的 `<style>` 是全局的。条目页上它独占一页，上了白板就会互相影响。本轮量了三类：

### 4.1 白板自己的前缀撞了 demo 的前缀（已除）

- **现象（实测，截图目检）**：切到「指标网格」模板后，右栏「画板」区的字段被压成约 360px 的高块、文字居中。深浅色、中英文都复现；默认模板不复现。
- **根因**：白板首版前缀是 `st-`（studio），而 6 个 demo 自己也用 `st-` 前缀（semantic-token-layers、status-color-system、stepper、stat、position-sticky、stagger-orchestration）。`dataviz/stat` 的 `.st-field { min-height: 360px; flex-direction: column; align-items: center }` 覆盖了白板右栏的 `.st-field`。
- **处置**：白板前缀全量改为 `wb-`（295 处，`wb-` 在全站源码与 272 个 demo 中零占用）。门禁钉两条：任何 demo 源码不得出现 `wb-` / `data-wb-`；运行时连切三个模板后右栏字段必须仍是 `flex-direction: row`、高度 ≤ 44px。

### 4.2 demo 之间的同名类与同名关键帧（已量化、已标记，未隔离）

扫描口径单一源 `scripts/lib/demo-css-scan.mjs`：只认 JSX `<style>{…}</style>` 注入本文档的模板串（**实测**覆盖 271/272；`motion/theme-turbulence-edge` 用函数返回 CSS，读不到，不计入）。

| 量 | 值（实测，静态扫描 272 个 demo 源码） |
|---|---|
| 不同类名 | 3,021 |
| 被 ≥2 个 demo 共用的类名（不含 `demo-stage`） | 131 |
| 两两互扰条目 | 172（类名 165 + `@keyframes` 7） |
| 互扰的条目对 | 107 / 36,856 = 0.29% |
| 涉及的 demo | 117 / 272 |
| 裸元素选择器（`label{}` / `input{}` / `*{}`） | 0 |

- 「互扰」的判定：同名类（或 `@keyframes`）在两边**规则体不同**。规则逐字相同的共用名（复制粘贴的同族 demo）不算。
- 最危险的 8 个无前缀通用名：`dot`、`w60`、`user`、`sln`、`ring`、`on`、`m3-scene`、`m3-chip`。例如 `components/pin-input`、`components/spinner`、`type/display-typography` 三者都定义了 `.dot`。
- **处置**：① 名单是生成物 `src/data/studio-entry-notes.mjs`（`node scripts/gen-studio-entry-notes.mjs`），门禁逐项比对，改了 demo 没重新生成就红；② 右栏只在板上**真出现**互扰对时给一条提示（实测：默认板无提示；加入 `materials/gel-material` 后出现 2 处，`.gm-card` / `.gm-scene`）；③ 四张内置模板两两零互扰（门禁 `studio-templates-no-conflicts`）。
- **影响面**：只影响画布预览。导出的 Prompt 由 schema + 覆盖表编译，不读画布 DOM（推断，读 `buildBoardPrompt`；并有门禁断言每个覆盖参数的名称与序列化值都出现在 Prompt 里）。
- **未做**：按节点隔离样式作用域。见第 7 节。

### 4.3 裸元素选择器

0 个（271 个可读 demo）。门禁 `studio-demo-style-scope` 钉住。注：`components/picture-in-picture` 的 `REAL_CSS` 里有 `body {}` / `button {}`，那是写进真正画中画窗口（独立文档）的样式，不进主文档——收紧载体口径后不再误报。

## 5. 本轮仪器抓到的真缺陷

全部是仪器（截图脚本、ResizeObserver 埋点、门禁新断言）抓的，没有一个是看代码看出来的。

| # | 现象 | 根因 | 处置 |
|---|---|---|---|
| 1 | 切换模板 → 整个白板岛屿崩成白页，`Unknown param "value" in entry "dataviz/stat@n1"` | 节点 id 被模板复用（n1 换条目），`useEntrySchema` 的状态落后一帧，把上一个条目的 schema 递给了新 demo，参数表按错的 schema 建表 | 状态带上所属条目，只认配对的状态；门禁加「连切三个模板」 |
| 2 | 「默认态静止」断言时过时不过；B 帧里整板缩到 25% | 截图工具在截图瞬间让画布视口变成 0×0（实测 4 次加载的 ResizeObserver 埋点，历时 50–210ms），「适应宽度」照单全收，先跌到 25% 下限再弹回 | 零尺寸上报一律忽略；首帧改 layout effect 上报；门禁连跑 3 次 |
| 3 | 右栏字段被压成高块 | 见 4.1 | 前缀改 `wb-` |
| 4 | 画布在 1440 宽下只有 60%，下面一行要滚动才看得到 | 站点容器封顶 1280；「适应宽度」只按宽算 | Base 加 `wide` prop 放宽到 1760；改为「适应画布」（宽高取较紧的一边） |
| 5 | 复制贴底的节点会伸出画布底边 | 复制时 y 只按最小高钳入 | 按 `frame.h − src.h` 钳入（推断，读代码；无运行时断言） |

## 6. 实测数字

- **全链**：`check:all` 31 道全绿（2026-12-20，退出码 0）；全站演示 272/272、0 失败、0 harnessErrors。清单 5 条 notices 是既有的 `promptTemplate.scene.zh` 字数提示（`69b04954`，2026-12-14），非本波引入。链外三道（`check:contracts` / `check:demo-kit` / `check:demo-tour`）本次未跑。
- **门禁**：`check:studio` 静态 22 项 + 运行时 15 项，连跑 3 次全绿。`test-mcp-server` 49/49。`astro check` 507 files 0 errors。
- **缩放（「适应画布」）**：1440×900 → 70%，整板可见（实测）；1280 封顶时是 60%。1920×1080 → 95%（推断，按 `fitZoom` 公式与实测的视口尺寸推算）。
- **全条目上板体检**（`scripts/measure/studio-entries.mjs`，逐条上板、单节点、默认参数）：见文末「体检记录」。
- **截图**：`out/design-study/v21/studio-{dark-1440,light-1440,light-1920,mobile-360}.png`，`studio-dark-metric-canvas.png`。

## 7. 已知边界与下一波

如实列出，没有做的就不标成做了。

1. **画布上是标本，不是零件。** 用户原话是「拖一个毛玻璃窗口、一个切换按钮」，但 272 个 demo 是条目页的交互标本：带说明行、带变体面板、74% 是铺满舞台的场景。白板现在能做的是把这些标本缩略后排版；「裸标本模式」（同一 demo 去掉说明与面板，只留主体）是下一波，需要逐条目确认哪些能去壳。
2. **样式没有按节点隔离。** 4.2 只是把 107 对互扰条目枚举出来并提示。结构解法两个候选：① CSSOM 重写——节点挂载后把其 `<style>` 的选择器加上节点属性前缀；② 每节点 Shadow DOM。两者都要一套 272 条对拍（单节点板的截图须与不隔离时逐像素一致），是独立的一波。
3. **44 个条目写死 DOM id**（同板两个副本 id 重复，已打标）；**5 个条目改 document 级状态**（已打标）；内置模板都不用它们做重复实例。
4. **没做的编辑能力**：撤销 / 重做、多选与框选、对齐与分布（只有 6px 吸附辅助线）、图片导出、服务端保存。
5. **导出 Prompt 的 1:1 复刻还没有盲复刻实测。** 「节点内嵌的条目 Prompt 与条目页逐字相同」有门禁；「agent 拿到后真能复刻」要接 V20 阶段 4 的盲复刻才算数。

## 体检记录

2026-12-20，缩略节点版（`out/design-study/v21/studio-entries.json`，视口 1440×900，逐条上板、单节点、默认参数）：

- **272 / 272 挂载**，0 控制台错误，0 失败，0 条缺 demo。
- **272 个节点全部 432×318**（`offHeight` 0）；节点内 demo 舞台 **272 / 272** 按原生 842×560 布局（`nativeStage` 272）。
- 默认态 700ms 两帧逐字节一致（静止）**238** 条；有常驻动画 **34** 条（名单见脚本输出 `ANIMATED` 一行，含 `ai-streaming-response`、`blocking-loading`、`count-up`、`skeleton-loading` 等本就该动的条目）。
- 口径说明：上一版（按内容撑高）同一方法是 57 条动画；差异来自节点尺寸与截图区域不同，不是 demo 变了。两次结果不可直接相减。
