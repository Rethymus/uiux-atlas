# V14 交付报告：Selection Lab、站点级动效与 Agent 消费面

- 日期：2026-12-04
- 仓库：`F:/ZCodeData/UIUX/uiux-atlas`
- HEAD：`f9f7338d022fc9f7bec6e7bacd1843c86f5f3071`
- 结论：V14 研发范围已完成并通过全量验证链；仍有已如实归档的既有演示债务与外部验收延期项，本次不提交、不推送。

## 1. 本批交付

1. **V13c 收口**：9 个导航/标签条目进入清单、关系、registry、文档与页面集合守卫。
2. **首页 Selection Lab**：静态 Astro + 原生 TypeScript，12.0s / 60fps / 720 帧确定性时间轴；APG Tabs、Range/Number 同步、播放/暂停/复位、reduced-motion、无 JS 降级、可见性暂停。
3. **站点级表达**：顶栏 220ms 装饰指示条；可选 `?guide=1` 指针向导；主题 pour 复用页头单一液体引擎，快照期冻结装饰动效。
4. **两条前沿条目**：`components/login-form-mascot` 与 `motion/pointer-guide-expression`，均含 Prompt v2、DTCG 与确定性 recorder 契约。
5. **Prompt v2**：站内与 MCP 共用 `src/lib/prompt-v2.mjs`；旧条目输出保持字节兼容。
6. **Agent 消费面**：247 份 DTCG `tokens.json`、Agent Skill、llms/.md 发现链接与 MCP 同源 Prompt。
7. **自动化**：行为、确定性、视觉、无障碍、性能、布局、双语产物、registry、关系与图谱门禁。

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
| 声明 techniques 的条目 | 22 / 247 |
| 条目级 presets | 0 |
| 推荐面板 | 741 条，sparse 0 |
| graph | 262 节点 / 597 边 |
| 精选关系 | 531 |

## 3. 全量验证结果

`pnpm run check:all` 已于 2026-12-04 完整执行至最终 `check:demos`，返回 PASS。完整日志见 [`v14-check-all.log`](v14-check-all.log)。

| 门禁 | 结果 |
|---|---|
| `astro check` | 393 files，0 errors / 0 warnings / 27 hints |
| `build` | 557 页，50.34s |
| `verify-entries` | 247/247，techniquesVocab 200，problems 0，notices 102（informational） |
| `verify-dist` | 494 个双语条目页精确一致；checked 556，missing 0，contentFails 0；29,856 处站内子路径地址 0 漏网 |
| `verify-agent-surface` | 247 entries / 2600 checks / 0 failures |
| `check-theme-contrast` | 12/12 |
| `check-perf` | 6 关键页 / 46 assertions / 0 failures |
| `check-layout` | 65/65 |
| `check-a11y-static` | 557/557 页，0 违规 |
| `check-theme-fx` | 10 页全部通过 |
| `check-nav-fx` | 15/15 |
| `check-selection-lab` | 21/21 |
| `check-v14-recorders` | 17/17；登录与指针三次截图逐字节一致 |
| `check-v14-a11y` | 91/91（自定义 Puppeteer 门禁，不是 axe） |
| `verify-prompt-test` | 4/4 fixtures；247 条中 4 verified / 243 unverified |
| `verify-prompt-v2` | 94/94；站内/MCP 精确 parity；旧输出字节兼容 |
| `test-mcp-server` | 39/39 |
| `verify-registry` | 54/54，problems 0 |
| `check-relations` | 247 面板 / 741 推荐 / sparse 0 |
| `check-graph` | 37/37 |
| `check-visual` | 16/16，0 变化像素 |
| `check:readme-shots` | 9/9，0 变化像素 |
| `check:demos --all` | 247 条：216 通过 / 31 既有失败 / 0 新增失败 / 0 harnessErrors |

## 4. 犀利视觉评审

评审对象覆盖首页桌面/移动、Selection Lab、登录角色、指针向导、Selection Lab 配方、components 列表与知识图谱。七维评分均 ≥8/10，无 P0/P1。

已闭环 P2：

- 移动端 hero 静态预览不再读作空渐变盒。
- Selection Lab 配方修正为 `role="group"` + `aria-pressed`，不再滥用 Tabs 语义。
- 移动端主 CTA 触控高度补至 44px。
- 指针舞台留白与图谱密度经裁决保留，并记录补偿路径。

完整台账见 [`v14-visual-review.md`](v14-visual-review.md)。

## 5. 演示门禁债务

本次全量演示门禁仍剩 **31 条 `stage-no-change`**：首个滑杆/选项钮在 600ms 内（含 1250ms 迟到窗）没有可见舞台像素变化。它们不是新增回归，但仍是真实未通过项，不能表述为“全部演示验收通过”。

已消除的既有缺陷：

- `components/drawer`：关闭态键盘处理、inert/aria-hidden 与厚度读数。
- `motion/smooth-craft`：reduced-motion 下停止 rAF 循环。
- `type/tabular-numbers`：probe effect 依赖与无限重渲染。

基线已由本次 247 条实跑结果重建为 31 条，见 [`demo-gate-baseline.json`](demo-gate-baseline.json)；完整测量见 [`demo-gate-proof/demo-gate-summary.json`](demo-gate-proof/demo-gate-summary.json)。

## 6. 剩余债务与延期验收

- 31 条既有 `stage-no-change` 演示债务。
- 22/247 条目声明 `techniques`；条目级 `presets` 仍为 0。
- Prompt 夹具仅 4/247 verified；其余 243 条如实显示 unverified。
- `verify-entries` 的 102 条 notice 为旧 Prompt-interface 缺口的 informational 记录。
- 未执行真实 Claude/Cursor 客户端 walkthrough、Lighthouse、axe、Firefox、物理设备与真实读屏器验收。
- `out/visual-fail/` 是修复前历史截图，不代表当前基线；当前视觉事实源为 `docs/visual-baseline/` 与 `docs/screenshots/`。

## 7. 证据索引

- 计划与验收：[`plan-v14.md`](plan-v14.md)
- 参考站与 Prompt 方法调研：[`design-study/22-uberdesigner-frontier.md`](design-study/22-uberdesigner-frontier.md)
- 视觉评审：[`v14-visual-review.md`](v14-visual-review.md)
- 全量日志：[`v14-check-all.log`](v14-check-all.log)
- Selection Lab：[`selection-lab-proof/summary.json`](selection-lab-proof/summary.json)
- 导航/指针：[`nav-fx-proof/summary.json`](nav-fx-proof/summary.json)
- recorder：[`v14-recorder-proof/summary.json`](v14-recorder-proof/summary.json)
- V14 浏览器无障碍：[`v14-a11y-proof/summary.json`](v14-a11y-proof/summary.json)
- Prompt v2：[`prompt-test/v2-report.json`](prompt-test/v2-report.json)
- Prompt 夹具：[`prompt-test/report.json`](prompt-test/report.json)
- Agent 面：[`agent-surface-proof/summary.json`](agent-surface-proof/summary.json)
- 文件哈希清单：[`v14-evidence-manifest.json`](v14-evidence-manifest.json)

## 8. 仓库状态

本批工作仍未提交，分支为 `main...origin/main [ahead 26]`。未执行 commit、push、部署或远端写操作。
