# 交接说明 · 现代前端 UI/UX 设计全解图集

> 给下一位接手者（人或 agent）的唯一入口。最后更新：2026-12-05（接管复核）。
> 本文只写**已核实**的事实；每一节都能用命令或文件复核。拿不准的写「待定」，不写成事实。

## 0. 一分钟状态

| 项 | 状态 |
|---|---|
| 线上站点 | `main` @ `f9f7338`（V13b），https://rethymus.github.io/uiux-atlas/ ，12-03 部署后巡验 532/532 |
| 交接分支 | `handover/v14-v18-snapshot` @ `1390c3f`：V13c 9 条导航条目 + 高级 agent 的 V14–V17 + V18 S1，**原样封存** |
| 交接分支的门禁 | **未全绿**：6 道失败（见 §4），未部署 |
| 铁律 | `main` 只收全量门禁通过的提交。修复在交接分支上做，全绿后 `--ff-only` 并入 `main`，再部署 |

## 1. 项目是什么

围绕「前端所有设计」的可交互百科，特别是前沿、让人眼前一亮的设计。每个条目四要素：

1. 可交互实例（`demo/Demo.tsx`，React 岛屿）
2. 代码拆解（`zh.mdx` / `en.mdx`）
3. 参数实时调节面板（`schema.json` 的 `params[]` → `ParamPanel`）
4. 一键复刻 Prompt（四层：scene / spec / checks / interface）

附加层：配方（recipes）、学习路径（paths）、关系网与图谱（`/graph/`）、shadcn registry、DTCG `tokens.json`、MCP server、Agent Skill、Selection Lab / Precision Slider Lab / Specimen Bench（首页与命令面板里的三个可验证标本）、交互契约工作台（`/contracts/`）。

## 2. 不可破坏的契约

- 主按钮文案「复制复刻 Prompt」/「Copy replication prompt」逐字保留（`verify-dist` 守卫）。
- 中文默认 `/`，英文 `/en/`；站内地址一律经 `src/lib/urls.ts` 的 `withBase()`（GitHub Pages 项目页，base `/uiux-atlas/`）。
- 栈：Astro 5 + React 19 岛屿 + 原生 CSS 变量；**不新增依赖**。条目演示零第三方库。
- 无障碍：`prefers-reduced-motion` 必须真降级；装饰层 `aria-hidden`；键盘路径与指针路径到达同一状态；触屏目标 ≥44px。
- 原创性：角色造型必须原创（Yeti 角色有版权）；参考站 uberdesigner.ai **只学方法、不搬内容**（其 Prompt / 素材为专有许可）。2026-12-05 对 116 个改动文件 + 11 个新条目全部 Prompt 字段做 12-gram 重叠检查：**0 命中**。参考缓存：`F:/ZCodeData/UIUX/.research-cache/uberdesigner/`。
- 部署：只用 `pnpm run deploy`（本地构建后强推 `gh-pages`），**不使用 GitHub Actions**（账户受限）。`main` 从不推送 origin（本地领先 26+ 提交）。
- 凭据只从环境变量读；服务端请求只允许 http/https 并拒绝环回/私有地址（Mimosa 约束）。

## 3. 事实源

| 内容 | 位置 |
|---|---|
| 条目（247 条 / 860 参数 / 10 分类） | `src/content/entries/<category>/<slug>/{schema.json,zh.mdx,en.mdx,demo/Demo.tsx}` |
| 分类计数 | styles 20 · materials 28 · motion 49 · color 20 · type 17 · layout 16 · components 54 · icons 12 · dataviz 12 · principles 19 |
| 关系 | `src/data/relations.ts`（汇总）+ `src/data/relations.parts/*.ts`（分片，evidence 须逐字、构建期核对） |
| 技法封闭词表 | `src/data/techniques.ts`（200 个 id；仅 22/247 条目声明） |
| Prompt | `src/lib/prompt.ts`（路由 + 旧版四层）/ `src/lib/prompt-v2.mjs`（v2 渲染） |
| 交互契约 | `src/lib/interaction-contract.mjs`（派生编译器）/ `src/lib/contracts.ts`（工作台数据）/ `scripts/migrate-v18-contracts.mjs` |
| 门禁 | `scripts/*.mjs`；`pnpm run check:all` = 26 道（清单见 `package.json`） |
| 视觉基线 | `docs/visual-baseline/`（20 页 + 7 交互态）、`docs/screenshots/`（README 九张） |
| 演示门禁基线 | `out/demo-gate-baseline.json`（V16 起为空 = 247/247 通过） |
| 债务台账 | `out/v18-debt-ledger.json`，`pnpm run debt:v18` 重新生成 |
| 交付报告 | `out/roundNN-report.md`（round2–25）与 `out/v14…v17-delivery-report.md` |
| 研究档案 | `F:/ZCodeData/UIUX/out/design-study/`（01–23，含 21 前沿审计五路、23 动效扩编四路）；仓库 `out/design-study/22、23`（高级 agent） |
| 前沿刷新路线图（2026-12-08 定稿） | `F:/ZCodeData/UIUX/out/design-study/24-frontier-refresh.md` 与 `.json`（6 批 72 条候选、21 条站内条目更正、26 个待人工裁决项；分路报告 24a–24e） |
| 设计规范 / MCP 文档 | `docs/design-spec.md`、`docs/mcp-setup.md`、`docs/liquid-theme.md` |

## 4. 门禁状态（交接快照原样，2026-12-05 17:35 起实跑）

通过：`astro check`（0 errors）、`build`（559 页）、`verify-entries`、`verify-dist`、`verify-agent-surface`、`check:contrast`、`check:layout`、`check:a11y`、`check:theme-fx`、`check:nav-fx`、`check:precision-model`、`test:palette-search`、`check:selection-lab`、`check:v14-recorders`、`check:v14-a11y`、`verify-prompt-test`、`verify:registry`、`check:relations`、`check:graph`。

失败：

| 门禁 | 现象 | 根因 |
|---|---|---|
| `check:perf` | 条目页 HTML 字节预算：zh 104,855B > 86,183B，en 103,130B > 83,877B（V17 基线 78,348 / 76,251B） | v0 外链把整段 v2 Prompt 做 URL 编码进 `href`（18,366 字符）；两个岛屿的 props 各带一份含契约的 schema |
| `verify:prompt-v2` | `ERR_MODULE_NOT_FOUND … prompt-v2.mjs` | 校验器用 `git show HEAD:src/lib/prompt.ts` 当「旧版」基准；快照一提交，HEAD 就变成含 v2 的版本 |
| `test:mcp` | 断言 4：Prompt 应含「blur 30px」 | 全量切到 v2 渲染后旧版内容不再出现；V18 S1 之后这道门禁没再跑过 |
| `check:visual` | 2/20：首页 light、en 首页 light | 仅浅色、仅页头区、通道差恰为 ±1/255；疑为无头 Edge 光栅抖动，**待双跑判定** |
| `check:readme-shots` | 3/9：首页 light、条目页 light、资源页 light | 同上 |
| `check:specimen-bench` | `visual-compare-light-1440` 变化 1.72% | 待查（比上面的 ±1 抖动大得多，可能是真实变化） |

另：`check:demos --all` 在交接快照上实跑 **247/247 通过**（0 失败、0 harness-error；slider 183、option-button 45、color-input 1、recipe 18），V16 / V17 的「演示门禁清零」结论独立复现成立。未进 `check:all`、需单独跑的：`check:contracts`、`check:demo-kit`、`check:demo-tour`。

## 5. 已核实的缺陷（收口修复清单）

- **D1 页面体积**：见上表 `check:perf`。修复方向是瘦身，不是放宽基线。
- **D2 契约编译器**（`src/lib/interaction-contract.mjs`）：
  - `pickFrom()` 对中英文**分别**做关键词匹配，一边命中、另一边落回默认「不适用」→ 派生契约双语分叉：`interruption` 42 处、`keyboard` 77、`pointerTouch` 9、`focus` 14、`reducedCalm` 2。
  - `sentences()` 把 `!important` 里的 `!` 当句末 → 文本被截断成 `animation: none !`。
  - 关键词抽取把「无 JS 时…」整句塞进 `keyboard` / `pointerTouch` / `focus` 槽，字段名与内容不符。
- **D3 Prompt 质量**：245/247 条契约是「派生 + 待审」，但 v2 渲染把契约、捕获清单、验收证据整块 JSON（中英混排）塞进每条 Prompt（毛玻璃一条 6,182 字符、4 个 JSON 块）。
- **D4 校验器依赖 HEAD**：见上表 `verify:prompt-v2`。
- **D5 v0 外链**：18,366 字符的 URL 很可能超过常见服务端 URL 上限，链接本身可能失效。
- **D6 导航条目 9 条从未评审**（V13c 的评审阶段没跑到）。接管复核时做了独立评审：**9 条全部需要修**（三批各 3 条）。实质问题：
  - `components/magic-line`：pill 型线高为 0（基础规则 `height: 0` 未被覆盖，scene 承诺的「圆角胶囊」不成立）；默认下划线被滚动容器裁成 1px。两处是按 CSS 规范的静态分析结论，修完须对构建产物截图确认。
  - `motion/underline-draw`：「无 JS 降级」只写在 schema 里，代码没有 `pathLength`；`avoid[3]` 中英矛盾；「旧线总是朝新项一侧收缩」在反向换项时可被自身剧本证伪。
  - `motion/stretchy-indicator`：中文 scene 写「设置」，实际标签是「设置与偏好」，照剧本复刻会得到四个等宽标签。
  - `components/pill-morph-tabs`：MDX 教「无 View Transitions 即直切」，演示实际走 FLIP / CSS 过渡兜底；「None 档圆帽宽 0 不渲染」实为 0.5px 可见；「18×36」实为 18.5×36。该条 Demo 是第二次运行重写的，MDX 还是第一版。
  - `motion/scroll-aware-nav`：goal / scene / tagline 写「向上滚动即恢复 64px」，演示是「回到阈值内才恢复」，且与自身 acceptance 矛盾。
  - `components/dock-magnify`：scene 写「舞台底部」，演示是纵向居中列；「关掉推开」对应的 `spread` 实为枚举 push | overlap。
  - `motion/tab-panel-shift`：「无 JS 时全部面板平铺」只写在文档里，代码没有这个形态。
- **D7 口径**：`verify-entries` 对 v2 的校验被放宽（`creativeDirection` / `antiDefaults` / `recorder` 不再必需），而工作台标题写「Prompt v2 · 247」。应区分「已签审 2 / 派生待审 245」。

## 6. 债务台账（V17 冻结值，`out/v18-debt-ledger.json`）

| 指标 | 值 |
|---|---:|
| 条目 / 参数 | 247 / 860 |
| 契约：已签审 / 派生待审 | 2 / 245 |
| 确定性捕获 / 静态捕获 | 2 / 245 |
| 条目级 presets | 0 |
| 声明 techniques 的条目 | 22 / 247 |
| recipes / paths 可达条目 | 54 / 247（recipes 9、paths 6） |
| Prompt 夹具已验证 | 4 / 247 |
| 未做的实机验收 | Claude / Cursor 走查、Lighthouse、axe、Firefox / WebKit、物理设备、真实读屏器 |

## 7. 时间线

| 时间 | 事件 |
|---|---|
| 11-20 → 11-30 | 蓝图 → MVP 40 条 → 全量补全 → V4–V12（布局、配方、AI 界面、前沿材质、学习路径、图谱、液态主题切换、复刻 Prompt 升级、第五轮视觉批判） |
| 12-03 | V13b：滑杆与拖拽控件 11 条 + 参数面板全 8 项升级 + `check:demos`；提交 `281a81a` / `f9f7338` 并部署 |
| 12-03 18:07 → 12-05 15:49 | V13c 工作流：9 条导航条目落盘；多次撞 5 小时用量上限；两次 `InputHashMismatch`（并发回调里串行发第二个 ask 导致续跑错位）；最后被手动停止，评审阶段未跑 |
| 12-04 14:20 → 12-05 13:54 | 高级 agent：22 号调研 → V14（Selection Lab、站点级动效、Prompt v2、Agent 消费面）→ V15（演示真实性）→ V16（Precision Slider Lab，演示门禁清零）→ V17（Specimen Bench、目录优先首页）→ V18 S1（契约基础层，未完） |
| 12-05 17:30 → | 接管复核：封存快照、复跑门禁、审计契约质量、独立评审导航条目、许可合规复核 |

## 8. 操作指南

```bash
# 全量门禁（约 40–60 分钟；check:demos 247 条占大头）
pnpm run check:all
# 不在 check:all 里的三道
node scripts/check-contracts.mjs && pnpm run check:demo-kit && pnpm run check:demo-tour
# 部署与巡验（工作区必须干净；只推 gh-pages）
pnpm run deploy && node scripts/check-live.mjs
```

陷阱：

- Git Bash 下 `cmd /c "pnpm …"` 的 `/c` 会被路径转换吃掉，命令根本不执行——直接 `pnpm …`。
- 当前目录不是仓库时，git 一律 `git -C F:/ZCodeData/UIUX/uiux-atlas …`。
- 同一时间只跑一个 Edge 无头作业；视觉基线对并发负载敏感，判定抖动的办法是连续双跑比对 SHA-256。
- `deploy` 会拒绝脏工作区；`verify:vNN-archive` 是历史入口，任何后续改动都会让旧归档过期，不必追平。

## 9. 工作流纪律（踩过的坑）

- 同一时间只允许一个改仓库的工作流。
- **每一段并发只发一个 ask**。用量上限停机后的自动续跑按「调用点 + 第几次调用」回放；并发回调里等上一个 ask 结束才发出的第二个 ask，顺序不固定，续跑必然 `InputHashMismatch`。撰写、评审、修订、复核各自成段，段间汇合。
- `report()` 不放进并发回调，在汇合后的 `for` 循环里按固定顺序发。
- 门禁由 `world.run` 跑并读退出码；修复循环有上限；基线只能显式刷新并写明原因，不得放宽断言。
- 撞 5 小时用量上限（code 1308）后由 ZCode 自动续跑，不要在重置前手动 `ResumeWorkflowRun`。

## 10. 路线图

1. **交接收口**（H2 收口发布工作流）：阶段一/二成果已入库待验（见 §12）→ 构建验证 → 导航 9 条修订 → 浅色页视觉判定 → 全量门禁全绿 → 并入 `main` → 部署 → 线上巡验。
2. **角色动效与拟人化**（已调研：`23c-character-mascot.md`）：9 条新条目 + `components/empty` 改写，合规门禁 `check:characters` 先行。
3. **性能底座与感官前沿**（已调研：`23d-wow-motion-frontier.md`）：离线程动效底座 + 11 条，画布演示门禁先行。
4. **CSS 前沿基线 → 滚动叙事 → 着色器底座 → 指针/文字/AI 语义**（已调研：`21-frontier-audit.md` 及 21a–21e，四轮 48 条 + 储备池 24 条）。
5. **数据填充**：presets、techniques、recipes / paths 可达性，以及 245 份派生契约的逐条签审（对应原 V18 S2–S4）。
6. **2026-12-08 起的扩编排序以 24 号刷新路线图为权威**（`24-frontier-refresh.json` 6 批 72 条，按「眼前一亮 × 可验收 ÷ 工作量」排序；其 21 条站内条目更正应在落条前逐条消化，26 个 openQuestions 需人工或新证据裁决）。21 / 23 号路线图降为素材库。

落条前必须刷新的事实（2026-12-05 查到的一手信号，进条目前逐条复核）：

- Safari 27 起 `<model>` 元素全平台可用（WebKit 博客「spatial CSS」一文）。
- Safari 27.2：Grid Lanes 的 `flow-tolerance` 更名为 `fit-tolerance`，旧名暂为废弃别名——站内 `layout/grid-lanes` 条目需对照；Customizable Select 新增 `::field-content`。
- Safari 27.3 beta：Adaptive Dark Mode（引擎层把浅色网页适配为深色；声明 `color-scheme: light dark` 的站点不受影响）。
- visionOS 27.3：spatial CSS 开发者预览（`spatial: portal`、`@environment-map`、`portal-action: orbit`）。
- 2026 年新进 Baseline：`position-try-order`（2 月）、`text-decoration-skip-ink: all`（5 月）、`text-box-trim`（8 月）、`alpha()`（9 月）。

## 11. 待项目所有者决定

- 是否把 `main` 推送到 origin 作异地备份（目前五轮成果只存在于本机）。
- 245 份派生契约的签审节奏：按分类分批，还是优先签审高流量条目。
- 着色器 / WebGL 族是否进图集（高级 agent 的 V14 计划把它列为「不做」，用户愿景则要求前沿全覆盖；建议以可验收为前提、先做底座再铺条目）。

## 12. H2 接续点（2026-12-08）

原 H1 工作流已按项目所有者指令清退。它在停机前已把两块源码成果落在工作树（未提交→已以 WIP 提交入库）：

- **阶段一（已完成并经独立评审「待修 0」）**：契约编译器三缺陷修复（双语原子匹配 / `!important` 截断 / 槽位语义）、245 份派生契约重新派生、`check:contracts` 双语对齐断言、契约工作台「已签审 / 派生待审」口径；
- **阶段二（源码完成、未经构建验证）**：Prompt 按签审状态路由（仅 2 条已签审条目输出 v2，其余逐字节回旧四层）、条目页岛屿 props 瘦身、v0 外链超长降级为说明态、`verify:prompt-v2` 去 HEAD 依赖（固定引用 f9f7338）并扩派生条目 parity 断言。

H2 从「构建验证」起步，不重做这两块；研究侧 R0 已完成（24 号路线图），无需重跑。
