# V15 交付报告：演示真实性与全站交互收口

- 日期：2026-12-04
- 仓库：`F:/ZCodeData/UIUX/uiux-atlas`
- HEAD：`f9f7338d022fc9f7bec6e7bacd1843c86f5f3071`
- 结论：V15 范围已完成并通过全量验证链；演示基线由 31 条收缩为 9 条已审计 dynamic-only 失败。未提交、未推送、未部署。

## 1. 本批交付

1. **失败审计**：6 路只读审计将 V14 剩余 31 条失败分为 6 条 `demo-defect`、4 条 `mixed`、11 条 `gate-mismatch`、10 条 `dynamic-only`。
2. **8 处真实缺陷修复**：色彩参数订阅、light-dark 注入与分享值同步、两处重复 `1ch`、Doherty delay 订阅、两处 `saturate()` 单位污染、单文件上传替换语义。
3. **16 个逐条目交互配方**：新增 `scripts/lib/demo-recipes.mjs`，覆盖 cascader、collapse、dropdown、modal、toast、tooltip、keyboard-navigation、miller、prefers-contrast、breathing-glow、gel、iridescent-glass、inertia、m3-state-layers、light-dark、upload-states。
4. **门禁扩展**：`scripts/check-demos.mjs` 保留六项通用断言，新增 recipe 的 prepare / capture / apply / verify / cleanup 生命周期；只走真实 UI/store 通道，无测试后门。
5. **基线收缩**：完成后的全量 summary 重建 `out/demo-gate-baseline.json`，从 31 条降为 9 条；未把动态参数伪装成静态像素通过。
6. **文档与归档**：README 双语、design-spec、审计报告、本报告与独立 V15 SHA-256 manifest/verifier 同步。

## 2. 最终规模

| 项目 | 实测值 |
|---|---:|
| 条目 | 247 |
| components / motion | 54 / 49 |
| 双语 MDX | 494 |
| 构建 HTML | 557 |
| verify-dist 检查页 | 556（另 1 页为 404） |
| registry | 54 item + index |
| recipes / paths | 9 / 6 |
| techniques 词表 | 200 |
| 推荐面板 | 741 条，sparse 0 |
| graph | 262 节点 / 597 边 |
| 交互 recipe | 16 |

## 3. 全量验证结果

`pnpm run check:all` 已于 2026-12-04 完整执行至最终 `check:demos` 并返回 PASS。完整日志见 [`v15-check-all.log`](v15-check-all.log)。

| 门禁 | 结果 |
|---|---|
| `astro check` | 395 files，0 errors / 0 warnings / 26 hints |
| `build` | 557 页，45.42s |
| `verify-entries` | 247/247，techniquesVocab 200，problems 0，notices 102（informational） |
| `verify-dist` | 494 个双语条目页精确一致；checked 556，missing 0，contentFails 0 |
| `verify-agent-surface` | 247 entries / 2600 checks / 0 failures |
| `check-theme-contrast` | 12/12 |
| `check-perf` | 6 关键页 / 46 assertions / 0 failures |
| `check-layout` | 65/65 |
| `check-a11y-static` | 557/557 页，0 违规 |
| `check-theme-fx` | 10 页全部通过 |
| `check-nav-fx` | 15/15 |
| `check-selection-lab` | 21/21 |
| `check-v14-recorders` | 17/17 |
| `check-v14-a11y` | 91/91（自定义 Puppeteer 门禁，不是 axe） |
| `verify-prompt-test` | 4/4 fixtures；4 verified / 243 unverified |
| `verify-prompt-v2` | 94/94 |
| `test-mcp-server` | 39/39 |
| `verify-registry` | 54/54，problems 0 |
| `check-relations` | 247 面板 / 741 推荐 / sparse 0 |
| `check-graph` | 37/37 |
| `check-visual` | 16/16，0 变化像素 |
| `check:readme-shots` | 9/9，0 变化像素 |
| `check:demos --all` | 247 条：238 通过 / 9 已审计基线失败 / 0 新增 / 0 harnessErrors |
| `verify:v15-archive` | 115 checks / 0 failures；35 个当前证据文件 SHA-256 全部匹配 |

## 4. 演示门禁结果

V15 全量演示门禁统计：

- 受检：247 条。
- 通过：238 条。
- 失败：9 条，全部为 `stage-no-change`。
- 新增失败：0。
- harnessErrors：0。
- 刺激类型：slider 192、option-button 45、color-input 1、recipe 9。
- 16 个 recipe 对应条目全部通过；其中 9 条使用 recipe 作为舞台刺激，其余 7 条由 recipe 完成前置状态后使用通用控件刺激。

剩余 9 条为：

1. `components/ai-streaming-response`
2. `components/ai-streaming-table`
3. `components/ai-thinking-indicator`
4. `motion/count-up`
5. `motion/flip-technique`
6. `motion/motion-spring`
7. `motion/press-feedback`
8. `motion/skeleton-loading`
9. `motion/theme-liquid-reveal`

这些参数只控制流式阶段、计时、弹簧、按压、骨架或液体揭示，在 `prefers-reduced-motion` 静止态天然不可见。它们仍是真实未通过项，不能被描述为“全部演示验收通过”；后续需要 normal-motion/phase-aware 专项测试。

## 5. 审计与修复依据

完整审计见 [`v15-demo-audit.md`](v15-demo-audit.md)，结构化结果见 [`v15-demo-audit.json`](v15-demo-audit.json)。

修复后的全量演示日志单独归档为 [`v15-check-demos-all.log`](v15-check-demos-all.log)；最终 `check:all` 内又完整复跑一次，结果一致。基线见 [`demo-gate-baseline.json`](demo-gate-baseline.json)，最终测量见 [`demo-gate-proof/demo-gate-summary.json`](demo-gate-proof/demo-gate-summary.json)。

## 6. 剩余债务与延期验收

- 9 条 dynamic-only 演示基线失败，需 normal-motion/phase-aware 测试。
- 22/247 条目声明 `techniques`；条目级 `presets` 仍为 0。
- Prompt 夹具仅 4/247 verified；其余 243 条如实显示 unverified。
- `verify-entries` 的 102 条 notice 为旧 Prompt-interface 缺口的 informational 记录。
- 未执行真实 Claude/Cursor 客户端 walkthrough、Lighthouse、axe、Firefox、物理设备与真实读屏器验收。
- V14 归档校验器保留为历史入口；V15 已改变当前源文件与演示 summary，当前验收以 `verify:v15-archive` 为准。

## 7. 证据索引

- 全量日志：[`v15-check-all.log`](v15-check-all.log)
- 演示全量日志：[`v15-check-demos-all.log`](v15-check-demos-all.log)
- 审计报告：[`v15-demo-audit.md`](v15-demo-audit.md)
- 审计数据：[`v15-demo-audit.json`](v15-demo-audit.json)
- 演示基线：[`demo-gate-baseline.json`](demo-gate-baseline.json)
- 演示 summary：[`demo-gate-proof/demo-gate-summary.json`](demo-gate-proof/demo-gate-summary.json)
- Agent 面：[`agent-surface-proof/summary.json`](agent-surface-proof/summary.json)
- Selection Lab：[`selection-lab-proof/summary.json`](selection-lab-proof/summary.json)
- 导航/指针：[`nav-fx-proof/summary.json`](nav-fx-proof/summary.json)
- recorder：[`v14-recorder-proof/summary.json`](v14-recorder-proof/summary.json)
- 浏览器无障碍：[`v14-a11y-proof/summary.json`](v14-a11y-proof/summary.json)
- Prompt v2：[`prompt-test/v2-report.json`](prompt-test/v2-report.json)
- Prompt 夹具：[`prompt-test/report.json`](prompt-test/report.json)
- 文件哈希清单：[`v15-evidence-manifest.json`](v15-evidence-manifest.json)

## 8. 仓库状态

本批工作仍未提交，分支为 `main...origin/main [ahead 26]`。未执行 commit、push、部署或远端写操作。
