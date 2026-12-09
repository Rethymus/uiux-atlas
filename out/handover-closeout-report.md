# H2 交接收口交付报告

- 日期：2026-12-09
- 分支：`handover/v14-v18-snapshot` @ `576d107`（已快进并入 `main`）
- 结论：接管时 6 道失败门禁全部修复；导航指示器 9 条入册；全量 29 道门禁全绿；已并入 `main` 并部署。

## 一、接管时发现的问题

12-05 接管复核（见 `docs/HANDOVER.md`）核实：交接快照上 `check:perf`（条目页 HTML 超预算 26.5KB）、`verify:prompt-v2`（校验器依赖 HEAD，一提交即坏）、`test:mcp`（断言基于旧版 Prompt）、`check:visual` / `check:readme-shots`（3 页浅色基线失败）、`check:specimen-bench`（light 对比非确定性）六道失败；导航指示器 9 条从未评审，独立评审 9/9 需修；契约编译器派生的 245 份交互契约存在双语分叉约 144 处、文本截断、槽位串位三类缺陷，且整块 JSON 被塞进每条复刻 Prompt。

## 二、逐项修复与证据

| 项 | 修复 | 证据 |
|---|---|---|
| D1 条目页体积 | Prompt 按签审状态路由（仅 2 条已签审输出 v2，其余逐字节回旧四层）；岛屿 props 去掉派生契约；v0 外链超 7,000 字符转说明态 | `check:perf` 46 断言 0 失败（基线未动）；zh 条目页 104,855→75,081B 级别 |
| D2 契约编译器 | 双语原子匹配、`!important` 截断、槽位语义三缺陷修复；245 份契约重派（`migrate-v18-contracts.mjs --force-derived`） | `check:contracts` 35/35：6,422 双语值全配对、`verify-entries` notices 102→0 |
| D3 Prompt 质量 | 未签审契约不进入任何面向用户输出 | `verify:prompt-v2` 3,841 项 parity；`test:mcp` 断言自然恢复 |
| D4 校验器 HEAD 依赖 | 旧版基准固定引用 f9f7338，并新增派生条目 parity 断言 | 提交后多轮实跑通过 |
| D5 v0 外链 18,366 字符 | 阈值 7,000，超长转说明态；三出口与主按钮文案逐字不变 | zh 241 说明态/4 外链、en 49/196 |
| D6 导航 9 条 | 三轮评审修订 17+9+13 项；复核再发现并修复 m3-navigation-pill 指示器 0×0（参数缺 dimension/px，CSS 失效）与 stretchy-indicator 胶囊哑铃几何；契约块残留经重派同步 | 三位复核员 Edge 实测（截图 `out/nav-review/`）；`check:demos` 9/9 |
| D7 口径 | 工作台与文档区分「2 已签审 / 245 派生待审」 | check-contracts workbench 断言 |

## 三、视觉判定（判定员实证）

- **specimen-bench 非确定性**（0%/1.72%/38% 三态摆动）：根因 = 门禁截图 `captureBeyondViewport` 缺省值按裁剪框改写渲染表面，模态顶层 dialog 在多个重铺相位间摆动（DOM/样式/几何逐项证明一致）。修复 = `captureBeyondViewport: false`；修复后 **6 连跑 42/42、0.000000%**。
- **两页 light 基线失败**（3,758/2,943px，跨天同数，页头 ±1/255）：排除 Edge 版本（.45/.61 对同一 dist 逐字节同渲染）；根因 = 浅色 `--bg-wash` 光晕按 body 高度百分比定位，V18 页脚契约 li 与条目页瘦身改变页高使光晕漂移。外科实证：dist 摘除该 li 后与旧基线逐字节一致。处置 = 仅重建受影响 5 张参考（2 基线 + 3 README 截图），理由/证据/日期写入 `check-visual.mjs` 注释；其余 18 张基线经 git 证实未动。记录 P3 债务：`--bg-wash` 页高定位敏感。

## 四、门禁实测（2026-12-09，全链实跑）

astro check（448 files，0 errors/0 warnings）、build（559 页）、verify-entries（247/247，notices 0）、verify-dist、verify-agent-surface（2600 checks）、check-contracts（35/35）、contrast（12/12）、perf（46 断言）、layout（73/73）、a11y（559 页 0 违规）、theme-fx、nav-fx（15/15）、precision-model（13/13）、palette-search（11/11）、selection-lab（37/37）、specimen-bench（42/42）、v14-recorders（17/17）、v14-a11y（91/91）、prompt-test（4/4）、prompt-v2（3,841 parity）、mcp（39/39）、registry（54/54）、relations（741 推荐 sparse 0）、graph（37/37）、visual（20/20）、readme-shots（9/9）、demo-kit、demo-tour、**demos 全站 247/247**——29 道全部退出码 0。

## 五、仍未解决（如实）

- 245 份派生契约仍为「待审」：本轮保证诚实、双语对齐、不进入 Prompt；逐条签审属后续批次。
- presets 0、techniques 22/247、recipes/paths 可达 54/247、Prompt 夹具 4/247。
- 未做实机验收：Claude/Cursor 走查、Lighthouse、axe、Firefox/WebKit、物理设备、真实读屏器。
- palette-results 对比在 0.032%↔0.042% 摆动（63px 常量差 + 光标闪烁，Edge 158 无 caret-animation；阈值内，如实记录不修）。
- P3：`--bg-wash` 按 body 高度百分比定位——任何改变页高的内容都会移动浅色顶部光晕。

## 六、后续建议

1. 按 `F:/ZCodeData/UIUX/out/design-study/24-frontier-refresh.json` 批次 1（一天级高回报 12 条）启动下一批条目批产，落条前消化其 21 条站内更正。
2. 立即推送 `main` 到 origin 作异地备份（当前全部成果仅在本机）。
3. 以「每段并发只发一个 ask」的 subagent 直控模式继续扩编；245 份契约按分类分批签审。
