# 交接说明 · 现代前端 UI/UX 设计全解图集

> 给下一位接手者（人或 agent）的唯一入口。最后更新：2026-12-09（H2 交接收口）。
> 本文只写**已核实**的事实；每一节都能用命令或文件复核。拿不准的写「待定」，不写成事实。

## 0. 一分钟状态

| 项 | 状态 |
|---|---|
| 线上站点 | https://rethymus.github.io/uiux-atlas/ （`main` @ `2927acd` round26 = V14–V18 + 24 号刷新批次 1,249 条 / 890 参数 / 563 页；2026-12-10 部署后巡验 **562/562 全过**） |
| 工作分支 | `main`(长期委托宪章 §0.5 生效起主线直接在 main;`handover/v14-v18-snapshot` 为 V14–V18 期历史快照) |
| 门禁 | `pnpm run check:all`(29 道,含链尾全站 demo 门禁)+ 链外 `check:contracts` / `check:demo-kit` / `check:demo-tour`;2026-12-10 round26 收口:8 轮收敛后端到端全绿(demo 门禁 249/249、visual 20+9 全过) |
| 铁律 | `main` 只收全量门禁通过的提交(不变) |

## 0.5 长期委托目标(2026-12-10 所有者采访定稿,全权委托)

**使命**:图集办成永续运营的前端设计活图集;agent 全权负责持续扩充与运营,所有者保留方向否决权,不再逐轮交代上下文。

**运行模式**(事件触发制):
1. **主线 = 事件触发的大轮**——四类事件(浏览器/标准新动态、设计体系/趋势热点、站内缺陷巡检、所有者灵感)任意触发即自动立项,默认整域/整轨规模(首例 = V19 词汇轨);事件侦测由 agent 哨兵负责(定期巡检发布说明 / BCD·Baseline 换挡 / 设计体系 changelog / 站内自检)。
2. **小事件插队**——agent 判紧急度:紧急(构建破坏、误导读者口径)随到随修即发,不打断大轮;非紧急记档并入当前大轮。
3. **发布**——里程碑节点门禁全绿即**自动 deploy 上线**(全绿是前置条件,不是选择题);三件事仍逐次确认:main 推 origin、新增依赖、删除类动作。
4. **验收**——门禁全绿 + 每轮至少一个亮点;亮点按三类算:前沿技术首落地 / 新颖演示形态 / 视觉惊艳。
5. **打断策略**——只在三种时刻打断所有者:纯偏好拍板、不可逆动作、红线风险;其余自主推进、事后汇总。
6. **汇报**——每个里程碑一页纸报告(做了什么 / 亮点 / 关键数字 / 下一步)。
7. **终点**——永续运营;每个大轮收口后做方向回顾,所有者随时可改航向或叫停。

**红线(七条,永久)**:① 「复制复刻 Prompt / Copy replication prompt」逐字文案;② 版权素材禁用,只做原创;③ uberdesigner.ai 内容永不入库;④ 不用 GitHub Actions;⑤ main 推 origin 改为**里程碑后自动备份推送**(2026-12-10 所有者下放:「这种事情不要烦我,自行决定」;发布通道仍是 gh-pages,main 推送仅作异地备份);⑥ 零付费依赖/云服务;⑦ 条目只增不删(缺陷降级标注,不下架)。

**决策下放(2026-12-10 所有者批注「自行决定」)**:拍板项 D2(区带轴口径)、D3(窗口态第三轴与 MDI/SDI)、DP-01~11(SKOS 争议裁决)、main→origin 备份节奏——四项由 agent 依数据与语料自行裁决并留档,不再回询所有者;纯凭空偏好(与语料/实验无关)仍需回询。

**首个大轮**:V19 设计词汇与细节全补全轨(宪章 `25-vocab-charter.md`、语料 24 份已冻结、7 轴族已填)。五项拍板中实验能定的(E1 粒度)跑数据按结果定,纯偏好类拿证据回来问所有者。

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
| 条目（249 条 / 890 参数 / 10 分类） | `src/content/entries/<category>/<slug>/{schema.json,zh.mdx,en.mdx,demo/Demo.tsx}` |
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

## 4. 门禁状态（收口实跑，2026-12-09）

**29 道全绿**：`check:all` 26 道 + 链外 3 道（`check:contracts` / `check:demo-kit` / `check:demo-tour`），全部退出码 0：

- `astro check` 448 files，0 errors / 0 warnings + 33 hints；`build` 559 页（49.42s）
- `verify-entries` `{"expected":247,"found":247,"techniquesVocab":200,"problems":0,"notices":0}`；`verify-dist` 556 页 0 missing / 0 contentFails；`verify-agent-surface` 2,600 项 0 失败
- `check:contrast` 12/12；`check:perf` 六关键页 46 项 0 失败；`check:layout` 73/73；`check:a11y` 559 页 0 违规
- `check:theme-fx` 10 页全部通过；`check:nav-fx` 15 checks 0 failures；`check:precision-model` 13 项 0 失败；`test:palette-search` 11/11；`check:selection-lab` 37 checks 0 failures；`check:specimen-bench` 42/42；`check:v14-recorders` 17 checks 0 failures；`check:v14-a11y` 91 checks 0 failures
- `verify-prompt-test` 四夹具 4/4（247 条三态：4 verified / 243 unverified）；`verify:prompt-v2` 3,841 项断言（2 已签审 + 245 派生 parity）全过；`test:mcp` 39/39；`verify:registry` `{"expected":54,"items":54,"problems":0}`；`check:relations` 247 页 / 741 推荐 / 稀疏 0；`check:graph` 37 项全过
- `check:visual` 20/20、`check:readme-shots` 9/9（0 变化像素）；`check:contracts` 35/35（247 = 2 已签审 + 245 派生待审，6,422 个双语字段值配对）；`check:demo-kit` / `check:demo-tour` PASS；`check:demos --all` 全站 **247/247**（0 失败、0 harnessErrors；slider 183、option-button 45、color-input 1、recipe 18）

交接快照上的 6 道失败**全部已修复**：

| 门禁 | 当时现象 | 根因 | 修复方式 |
|---|---|---|---|
| `check:perf` | 条目页 HTML 字节预算：zh 104,855B > 86,183B，en 103,130B > 83,877B（V17 基线 78,348 / 76,251B） | v0 外链把整段 v2 Prompt 做 URL 编码进 `href`（18,366 字符）；两个岛屿的 props 各带一份含契约的 schema | Prompt 按签审路由（未签审回旧四层，长度大减）+ 条目页岛屿 props 瘦身；收口实跑 46 项 0 失败 |
| `verify:prompt-v2` | `ERR_MODULE_NOT_FOUND … prompt-v2.mjs` | 校验器用 `git show HEAD:src/lib/prompt.ts` 当「旧版」基准；快照一提交，HEAD 就变成含 v2 的版本 | 去 HEAD 依赖，旧版基准固定引用 `f9f7338`（站点）/ `1390c3f`（MCP）；收口实跑 3,841 项全过 |
| `test:mcp` | 断言 4：Prompt 应含「blur 30px」 | 全量切到 v2 渲染后旧版内容不再出现；V18 S1 之后这道门禁没再跑过 | v2 仅对 2 条已签审条目启用，其余 245 条逐字节回旧四层；收口实跑 39/39 |
| `check:visual` | 2/20：首页 light、en 首页 light | `--bg-wash` 按 body 高度百分比定位：V18 页脚契约 li 与条目页瘦身改变 body 高度，浅色顶部光晕随之漂移，渐变带 ±1/255 取整翻转（dark 页零差异） | 判定为内容性变化；按「双跑 diff=0」纪律重建 2 张基线（home-light / en-home-light），原因写入 `scripts/check-visual.mjs` 基线注释；收口实跑 20/20 |
| `check:readme-shots` | 3/9：首页 light、条目页 light、资源页 light | 同上 | 重拍受影响 3 张浅色截图入库；收口实跑 9/9 |
| `check:specimen-bench` | `visual-compare-light-1440` 变化 1.72%（0% / 1.72% / 38% 三态摆动） | 截图 `captureBeyondViewport` 缺省 true 会按 clip 尺寸临时改写捕获表面，模态顶层 dialog 重铺相位摆动 | 截图改 `captureBeyondViewport: false`（`scripts/check-specimen-bench.mjs` 内注释）；收口实跑 42/42 |

## 5. 已核实的缺陷（收口修复清单，2026-12-09 全部已解决）

- **D1 页面体积——已解决**：Prompt 按签审路由（未签审回旧四层）+ 条目页岛屿 props 瘦身；`check:perf` 六关键页 46 项断言 0 失败（收口实跑）。
- **D2 契约编译器——已解决**：`src/lib/interaction-contract.mjs` 三缺陷修复（双语原子匹配 / `!important` 截断 / 槽位语义），245 份派生契约重新派生；`check:contracts` 35 项断言（含 6,422 个双语字段值 zh/en 配对、无截断、括号配对、槽位无串位）全过。
- **D3 Prompt 质量——已解决**：未签审契约不再把契约 / 捕获清单 / 验收证据 JSON 块塞进 Prompt；仅 2 条已签审条目输出 v2，其余 245 条站点与 MCP 输出逐字节回旧四层（`verify:prompt-v2` 3,841 项 parity 断言，基准固定 `f9f7338`）。
- **D4 校验器依赖 HEAD——已解决**：`verify:prompt-v2` 旧版基准固定引用 `f9f7338` / `1390c3f`，不随 HEAD 漂移。
- **D5 v0 外链——已解决**：编码后 Prompt 超过 `V0_URL_MAX_LENGTH`（7,000，见 `src/lib/prompt.ts` 头注）即降级为不可聚焦说明态；复制 / 查看 / 下载三出口与主按钮「复制复刻 Prompt / Copy replication prompt」文案逐字不变（收口分布 zh 241 / en 49 条说明态）。
- **D6 导航条目 9 条——已解决**：经三轮复核全部修复并入册（`magic-line` / `underline-draw` / `stretchy-indicator` / `pill-morph-tabs` / `scroll-aware-nav` / `dock-magnify` / `tab-panel-shift` 等）；复核中另发现并修复 `components/m3-navigation-pill` 指示器 0×0（参数缺 dimension/px 导致 CSS 失效）与 `motion/stretchy-indicator` 胶囊中段几何（哑铃形），均 Edge 实测确认。
- **D7 口径——已解决**：工作台双语标签拆分为「Prompt v2 · 已签审 2 / 派生待审 245」，`check:contracts` 断言名册与标签渲染，`verify-entries` notices 0。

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

### 6.1 收口新增债务（P3，2026-12-09，如实记录）

- **`--bg-wash` 按 body 高度百分比定位**：任何改变页高的内容都会移动浅色主题顶部光晕——本轮 `check:visual` / `check:readme-shots` 失败的根因；处置 = 内容性基线刷新（按「双跑 diff=0」纪律重建 2 张基线 + 重拍 3 张 README 截图，原因已写入 `scripts/check-visual.mjs` 基线注释）。后续大改版面时应优先把光晕改为固定 / 视口锚定，否则每次页高变化都会重演。
- **palette-results 视觉对比在 0.032% ↔ 0.042% 两值间摆动**：63px 常量差 + 输入光标闪烁；Edge 158 不支持 `caret-animation`，差异在 0.1% 阈值内（`check:specimen-bench` 曾被该两值漂移掩盖），如实记录、不修。

## 7. 时间线

| 时间 | 事件 |
|---|---|
| 11-20 → 11-30 | 蓝图 → MVP 40 条 → 全量补全 → V4–V12（布局、配方、AI 界面、前沿材质、学习路径、图谱、液态主题切换、复刻 Prompt 升级、第五轮视觉批判） |
| 12-03 | V13b：滑杆与拖拽控件 11 条 + 参数面板全 8 项升级 + `check:demos`；提交 `281a81a` / `f9f7338` 并部署 |
| 12-03 18:07 → 12-05 15:49 | V13c 工作流：9 条导航条目落盘；多次撞 5 小时用量上限；两次 `InputHashMismatch`（并发回调里串行发第二个 ask 导致续跑错位）；最后被手动停止，评审阶段未跑 |
| 12-04 14:20 → 12-05 13:54 | 高级 agent：22 号调研 → V14（Selection Lab、站点级动效、Prompt v2、Agent 消费面）→ V15（演示真实性）→ V16（Precision Slider Lab，演示门禁清零）→ V17（Specimen Bench、目录优先首页）→ V18 S1（契约基础层，未完） |
| 12-05 17:30 → | 接管复核：封存快照、复跑门禁、审计契约质量、独立评审导航条目、许可合规复核 |
| 12-08 → 12-09 | H1 交接收口工作流：契约编译器修复 + 245 份契约重新派生 + Prompt 按签审路由 + 条目页瘦身（成果以 WIP 提交 `230c642` 入库）；H2 收口：构建验证 → 导航 9 条修订与三轮复核 → 浅色视觉判定与基线刷新 → **29 道门禁全绿**，待并入 `main` |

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
- `deploy` 会拒绝脏工作区；V14–V17 冻结证据归档于 `out/`（SHA-256 manifest 见各 `vNN-evidence-manifest.json`），对应 `verify:vNN-archive` 校验脚本已退役（git 历史可取回后 `--write` 重建对拍），任何后续改动都会让旧归档过期，不必追平。

## 9. 工作流纪律（踩过的坑）

- 同一时间只允许一个改仓库的工作流。
- **每一段并发只发一个 ask**。用量上限停机后的自动续跑按「调用点 + 第几次调用」回放；并发回调里等上一个 ask 结束才发出的第二个 ask，顺序不固定，续跑必然 `InputHashMismatch`。撰写、评审、修订、复核各自成段，段间汇合。
- `report()` 不放进并发回调，在汇合后的 `for` 循环里按固定顺序发。
- 门禁由 `world.run` 跑并读退出码；修复循环有上限；基线只能显式刷新并写明原因，不得放宽断言。
- 撞 5 小时用量上限（code 1308）后由 ZCode 自动续跑，不要在重置前手动 `ResumeWorkflowRun`。

## 10. 路线图

1. **交接收口**（H2 收口发布工作流）：**已完成到全绿**（阶段一/二构建验证、导航 9 条修订、浅色页视觉判定、29 道门禁全绿，见 §12）→ 剩余：并入 `main` → 部署 → 线上巡验。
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

**H2 收口结论（2026-12-09，均已实跑核验）**：

- **29 道门禁全绿**：`check:all` 26 道 + 链外 `check:contracts` / `check:demo-kit` / `check:demo-tour`，全部退出码 0（逐道口径见 §4）。
- **导航 9 条入册**：D6 所列 9 条导航/标签指示器条目全部修复并经三轮复核关闭；复核中另发现并修复 `m3-navigation-pill` 指示器 0×0（参数缺 dimension/px 导致 CSS 失效）与 `stretchy-indicator` 胶囊中段几何（哑铃形），均 Edge 实测确认。
- **视觉判定结论**：浅色 2 张基线（home-light / en-home-light）+ 3 张 README 截图（首页 / 条目页 / 资源页浅色）的变化为**内容性变化**（V18 页脚契约 li 与条目页瘦身改变 body 高度，`--bg-wash` 光晕按 body 高度百分比定位随之漂移、渐变带 ±1/255 取整翻转），非回归；dark 页零差异。按「双跑 diff=0」纪律重建/重拍后，`check:visual` 20/20、`check:readme-shots` 9/9、`check:specimen-bench` 42/42（`captureBeyondViewport` 摆动已修复）。
- 下一步：快进并入 `main` → `pnpm run deploy` → `node scripts/check-live.mjs` 线上巡验。收口报告 `out/handover-closeout-report.md` 随后归档。
