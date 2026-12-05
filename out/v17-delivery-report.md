# V17 交付报告：Specimen Bench Lite 与目录优先首页

- 日期：2026-12-05
- 仓库：`F:/ZCodeData/UIUX/uiux-atlas`
- HEAD：`f9f7338d022fc9f7bec6e7bacd1843c86f5f3071`
- 结论：V17 范围已完成；命令面板从搜索目录升级为可验证的标本决策面，首页恢复目录优先。最终全量验证以 [`v17-check-all.log`](v17-check-all.log) 为准。未提交、未推送、未部署。

## 1. 本批交付

1. **研究方向裁决**：10-agent 调研/评审工作流 `wf_68f49a4ee5bb4380` 完成，选择 Specimen Bench Lite，而不是新增 hero 动画或任意嵌入全部 demo。计划见 [`plan-v17.md`](plan-v17.md)。
2. **版本化命令索引**：`registry/palette.json` 从旧数组迁为 `{ version, entries, destinations, actions }`，包含 247 条目、18 个目的地与 2 个动作；构建期校验四标本条目与参数契约。
3. **共享搜索面板**：新增 `PalettePanel`，全站命令面板与 `components/command-palette` inline demo 共用同一套双语子序列/前缀排名、APG Combobox/Listbox、IME 守卫与键盘模型。
4. **Native modal 外壳**：按钮与 Ctrl/Cmd+K 打开同一 `<dialog>`；加载、空态、失败/重试、结果数、live status、焦点归还、背景 scroll lock 与无 JS 目录降级均已实现。
5. **四标本预览**：`backdrop-filter`、`overlay-entrance`、`press-feedback`、`slider-fill`；显式 Preview，不在 listbox option 内嵌交互控件。
6. **三格标本台**：最多固定 3 个、保持顺序、重复/第四次固定只播报；预览参数在固定前可调并继承。overlay + press 同时固定时显示 100–400ms 共享时长。
7. **确定性导出**：按 pin 顺序组装双语 Prompt，包含当前值、共享控制、相关配方/路径与无障碍验收；clipboard 失败提供同文可选中 textarea。
8. **独立 recorder**：`?paletteRec=1` + `window.__ATLAS_BENCH__`，固定 120 步 / seed 17；不再占用 Selection Lab 的 `?rec`。
9. **首页目录优先**：紧凑 Hero → 十分类 bento → Precision Slider Lab 附录 → 精选条目；顶栏仍 11 链接，首页仍 1 island。
10. **视觉与自动化**：20 页主站基线、7 张交互状态基线、9 张 README 截图；全部双跑 SHA-256 一致后更新。

## 2. 最终规模

| 项目 | 实测值 |
|---|---:|
| atlas 条目 | 247（本批不新增） |
| components / motion | 54 / 49 |
| 双语 MDX | 494 |
| 构建 HTML | 557 |
| palette 索引 | 267 项 = 247 entries + 18 destinations + 2 actions |
| 策展标本 | 4 |
| 标本台上限 | 3 |
| recipes / paths | 9 / 6 |
| techniques 词表 | 200 |
| 推荐面板 | 741 条，sparse 0 |
| graph | 262 节点 / 597 边 |
| 首页 island | 1 |
| 初始路由 JS | 10,919B gzip |
| 主站视觉基线 | 20 |
| 交互状态基线 | 7 |
| README 截图 | 9 |

## 3. 全量验证结果

最终 `pnpm run check:all` 结果与完整日志见 [`v17-check-all.log`](v17-check-all.log)。

| 门禁 | 结果 |
|---|---|
| `astro check` | 410 files，0 errors / 0 warnings / 26 hints |
| `build` | 557 页，41.09s |
| `verify-entries` | 247/247，techniquesVocab 200，problems 0，notices 102（informational） |
| `verify-dist` | 494 个双语条目页精确一致；checked 556，missing 0，contentFails 0 |
| `verify-agent-surface` | 247 entries / 2600 checks / 0 failures |
| `check-theme-contrast` | 12/12 |
| `check-perf` | 6 关键页 / 46 assertions / 0 failures；首页 1 island |
| `check-layout` | 73/73 |
| `check-a11y-static` | 557/557 页，0 违规 |
| `check-theme-fx` | 10 页全部通过 |
| `check-nav-fx` | 15/15 |
| `check:precision-model` | 13/13 |
| `test:palette-search` | 11/11 |
| `check-selection-lab` | 37/37；六个时间点 × 三次运行 SHA-256 全一致 |
| `check:specimen-bench` | 42/42；含 7 张交互基线、recorder 参数隔离与两次 recorder 像素一致 |
| `check:v14-recorders` | 17/17 |
| `check:v14-a11y` | 91/91（自定义 Puppeteer 门禁，不是 axe） |
| `verify-prompt-test` | 4/4 fixtures；4 verified / 243 unverified |
| `verify-prompt-v2` | 94/94 |
| `test-mcp-server` | 39/39 |
| `verify-registry` | 54/54，problems 0 |
| `check-relations` | 247 面板 / 741 推荐 / sparse 0 |
| `check-graph` | 37/37 |
| `check-visual` | 20/20，0 变化像素；更新前双跑 20/20 SHA-256 一致 |
| `check:readme-shots` | 9/9，0 变化像素；更新前双跑 9/9 SHA-256 一致 |
| `check:demos --all` | 247 条：247 通过 / 0 失败 / 0 新增 / 0 harnessErrors |
| `verify:v17-archive` | 写模式与普通模式结果见归档 manifest |

## 4. 严格视觉评审

最终视觉签收 **APPROVE**，设计 9.0/10、无障碍 9.0/10，无 P0/P1。完整台账见 [`v17-visual-review.md`](v17-visual-review.md)。

已闭环：

- 首页恢复目录优先，bento 在桌面与移动首屏可达。
- 命令面板默认安静，预览/对比只由显式操作触发。
- 预览值可跨固定继承，三格上限与共享时长语义正确。
- 对比卡“打开条目”补齐 44px；320px 无页面级横向溢出。
- 桌面对比复制/清空操作在 1440×900 内可见。
- 双语 group 与预览文案全部进入 zh/en 字典。
- recorder 查询参数与 Selection Lab 分离，旧 37 项门禁恢复通过。
- 归档校验捕获标本台复制兜底仍误用 `?rec` 的残留；已改为 `?paletteRec`，并新增 `?rec=1` 下不自动打开面板、不触发兜底的回归检查。
- 交互截图等待真实终态后 8/8 双证一致，未放宽阈值。

接受的 P2：桌面 hero 右侧留白；移动端对比需要纵向滚动；子视图标题焦点框略强；backdrop-filter 跨浏览器光栅仍待实机验收。

## 5. 剩余债务与延期验收

- 22/247 条目声明 `techniques`；条目级 `presets` 仍为 0。
- Prompt 夹具仅 4/247 verified；其余 243 条如实显示 unverified。
- `verify-entries` 的 102 条 notice 为旧 Prompt-interface 缺口的 informational 记录。
- 未执行真实 Claude/Cursor 客户端 walkthrough、Lighthouse、axe、Firefox、物理设备与真实读屏器验收。
- V14/V15/V16 归档校验器保留为历史入口；当前验收以 `verify:v17-archive` 为准。

## 6. 证据索引

- 计划：[`plan-v17.md`](plan-v17.md)
- 全量日志：[`v17-check-all.log`](v17-check-all.log)
- 视觉评审：[`v17-visual-review.md`](v17-visual-review.md)
- 标本台 summary：[`specimen-bench-proof/summary.json`](specimen-bench-proof/summary.json)
- Selection Lab：[`selection-lab-proof/summary.json`](selection-lab-proof/summary.json)
- 演示 summary：[`demo-gate-proof/demo-gate-summary.json`](demo-gate-proof/demo-gate-summary.json)
- Agent 面：[`agent-surface-proof/summary.json`](agent-surface-proof/summary.json)
- Prompt v2：[`prompt-test/v2-report.json`](prompt-test/v2-report.json)
- 文件哈希清单：[`v17-evidence-manifest.json`](v17-evidence-manifest.json)

## 7. 仓库状态

本批工作仍未提交，分支为 `main...origin/main [ahead 26]`。未执行 commit、push、部署或远端写操作。
