# V18 研发计划：Interaction Contract Foundry

- 日期：2026-12-05
- 仓库：`F:/ZCodeData/UIUX/uiux-atlas`
- 基线：V17 归档 `out/v17-evidence-manifest.json`（pass，81 artifacts）
- 方向审计工作流：`wf_c6609b2b288c4494`（7/7 agents completed）
- 结论：V18 不新增孤立 hero 动画，而是把 V17 的 slider、command surface、recorder 与 Prompt 原语升级为全站可复用的 **Interaction Contract Foundry**。

## 1. 问题裁决

V17 证明了交互可行性，但没有证明整个图集的可复刻质量：

- 247 条目、860 参数，但只有 2/247 使用 Prompt v2 契约。
- Prompt 独立夹具只有 4/247 verified。
- 0 条目级 presets；22/247 声明 techniques。
- recipes/paths 仅覆盖 54/247 条目。
- `verify-entries` 仍有 102 条 informational notices。
- 视觉验收集中在 20 个主页面与 7 个交互状态，尚未形成跨类别、跨主题、跨宽度的系统矩阵。

因此 V18 的核心因果链是：

**完整契约 → 更好 Prompt/MCP 输出 → 可校验 presets/techniques → 可发现 recipes/paths → 共享交互语法 → 分层证据 → 全站可信复刻。**

## 2. 冻结基线

可复现账本：`out/v18-debt-ledger.json`  
生成器：`scripts/generate-v18-debt-ledger.mjs`（`pnpm run debt:v18`）

| 指标 | V17 冻结值 |
|---|---:|
| entries | 247 |
| parameters | 860 |
| Prompt v2 entries | 2 |
| Prompt fixtures verified | 4 |
| presets | 0 |
| entries with techniques | 22 |
| reachable entries | 54 |
| notices | 102 |
| recipes / paths | 9 / 6 |

账本必须由 schema、registry、fixture 与验证产物生成，不允许手工掩盖失败。

## 3. 目标与非目标

### 目标

1. 为 247 条目建立版本化交互契约与 capture manifest。
2. 站点与 MCP 的 494 个双语 Prompt 输出保持字节一致。
3. 引入 494+ 经验证的 presets，覆盖全部 860 参数。
4. techniques 覆盖 247/247，并进入过滤与生成指导。
5. recipes/paths 覆盖至少 124/247，补齐 icons/layout。
6. 沉淀共享 motion profiles、Calm mode、slider/navigation/command conformance。
7. 增加一个受控 pointer-character 标本，验证状态机、中断、触摸、键盘与 reduced-motion。
8. 建立分层证据：结构验证、确定性 fixture、独立 Prompt 重建、视觉/无障碍/性能验收。

### 非目标

- 不新增全局 mascot、theme-pour 克隆或首页竞争性动画。
- 不把抽样验证宣传为全量独立验证。
- 不为 557 个 HTML 页面逐个截图；使用页面原型与交互状态矩阵。
- 不引入平行设计系统或重量级动效依赖。
- 不用 boilerplate  mass-fill 契约；N/A 必须说明理由。
- 不提交、推送、部署、reset 或 clean 现有工作树。

## 4. 用户旅程

1. 目录首页保持安静，可按 technique、preset、契约完整度与证据等级过滤。
2. 条目页显示统一 Replication Contract：语义、状态、键盘、指针/触摸、焦点、反馈、motion profile、reduced/Calm、fallback、capture、证据与关联 recipe/path。
3. `/contracts` 工作台展示覆盖债务、未解决 notices、证据时间与类别缺口，并深链回条目。
4. 条目 UI 最多展示 3 个排名 presets；导出保留完整集合。
5. slider 的 pointer/touch/keyboard 行为一致，可访问值不被视觉平滑延迟。
6. command palette 与 navigation 保持 native dialog、IME-safe combobox、trigger-relative motion、focus return。
7. pointer-character 仅在显式标本中出现；一次动作触发一次有界响应，中断回到安全态。
8. 站点与 MCP 导出同一 canonical Prompt，覆盖声明按证据层级诚实呈现。

## 5. 架构

### 5.1 版本化契约

扩展现有 `EntrySchema` 与 `prompt-v2`，不创建第二套格式：

- `interaction`：trigger、states、interruption、keyboard、pointer/touch、focus、feedback、motion profile、reduced/Calm、fallback、character semantics。
- `captureManifest`：duration、fps、frames、seed、checkpoints、viewport/theme matrix、settle rules、forbidden wall-clock inputs、artifact hashes。
- 保留 renderer version；旧输出 parity fixtures 通过后才切换默认值。

### 5.2 生成账本与工作台

- `out/v18-debt-ledger.json` 作为构建输入。
- `/contracts` 只读生成视图，深链到条目、fixture、notice 与 artifact。
- guideline ledger 记录 vendor、URL、检索日期、原始 claim、分类、项目决策与可执行断言。
- Apple/Material/TDesign/Ant/Arco/Semi 的值记录为项目决策，不冒充跨平台强制标准。

### 5.3 Presets 与 techniques

- preset ID、双语名称、values、evidence、snapshot hash。
- 构建期验证唯一性、范围、step/enum 关系、确定性快照。
- 每个参数至少被一个 preset 变化。
- techniques 使用封闭词表，进入目录过滤、Prompt 与 MCP。

### 5.4 共享交互语法

- Slider：native range + formatted output；直接量化；视觉平滑不回写 ARIA。
- Navigation/menu：trigger-relative ≤8px、120–180ms；native dialog fallback。
- Pointer guide：decorative only，`alpha = 1 - exp(-dt / tau)`，tau=50ms。
- Spring：`m·x'' + c·x' + k·(x-target)=0`，semi-implicit Euler，dt=4ms；retarget 保留速度。
- Character FSM：idle → near/focus → active → recovery；Escape、pointercancel、focusout、rapid retrigger、mode change 均回安全态。
- Calm mode 与 OS reduced-motion 并存；OS 优先。

## 6. 分阶段执行

### S0 — 基线与债务账本

- 生成 `out/v18-debt-ledger.json`。
- 写 `out/plan-v18.md`。
- 记录 V17 哈希与工作树边界。
- 退出：账本可重复生成，V17 指标 drift 为 0。

### S1 — 契约与 Prompt 基础层

- 扩展 schema/types/renderer/capture manifest。
- 先迁移 2 个 v2 试点，再全量迁移。
- 实现 `/contracts` 与 site/MCP parity gates。
- 退出：247/247 契约完整、0 unexplained notices、494/494 canonical parity、旧 v2 fixtures 字节兼容。

### S2 — Presets、techniques 与导航

- 494+ presets、860/860 参数变化、247/247 techniques。
- recipes/paths ≥124/247，icons/layout 补齐。
- 条目 UI 与 MCP 暴露排名 presets 和证据状态。
- 退出：schema/reachability/category/contract guards 全通过。

### S3 — 共享交互语法

- motion profiles、Calm mode、slider conformance、navigation/command motion、持久反馈、确定性捕获。
- 一个受控 pointer-character 标本。
- 退出：交互矩阵通过；≥12 跨类别条目复用；character interruption/focus/touch/reduced 通过。

### S4 — 独立保真与视觉批评

- 30 条目 × 2 locale × 2 clean context 的 prompt-only rebuild。
- 247 deterministic fixtures。
- 扩展视觉矩阵与严格 rubric。
- axe、Lighthouse、Firefox/WebKit、物理设备、读屏与 Claude/Cursor walkthrough。
- 退出：按 tier 报告覆盖；0 serious/critical axe；Lighthouse ≥95；视觉签收含 before/after。

### S5 — 归档与全量门禁

- V18 delivery report、evidence manifest、debt ledger、文档。
- `check:all` 同时调用 V17/V18 archive gates。
- 退出：全链通过、哈希可复现、文档计数与实际一致。

## 7. 验收矩阵

| 维度 | 目标 |
|---|---|
| Census | 247 entries × 2 locales；247/247 contracts；0 unexplained notices |
| Prompt parity | 494 byte-identical site/MCP outputs |
| Presets | 494+；860/860 parameters varied；100% deterministic schema-valid |
| Techniques | 247/247；抽样人工精度 ≥90% |
| Reachability | ≥124/247；10 categories；icons/layout recipe+path |
| Prompt evidence | 247 deterministic fixtures；30-entry independent sample |
| Interaction | 320/360/390/768/1440 × coarse/fine × reduced on/off × forced colors × zh/en |
| Visual | 12 page types × 2 themes × 3 widths + 24 reduced/Calm archetypes |
| Accessibility | 0 serious/critical axe；6 manual screen-reader flows |
| Browser/device | Firefox + WebKit smoke；physical touch walkthrough |
| Performance | initial route JS ≤12,500B gzip；无 >50ms decorative long tasks |
| Agent | Claude/Cursor MCP walkthrough 记录 |
| Regression | check:all 保留 V17 并加入 V18 archive |

## 8. 严格视觉原则

- 首页保持 directory-first；`/contracts` 是精确的设计工程工作台。
- 每个 flagship 只选一个 approved reference，按 hierarchy、typography、spacing、material specificity、motion causality、state completeness、originality 评分。
- 两个 terminal theme 独立完整；动画不能掩盖主题缺口。
- 可见 presets 最多 3 个；其余进入 export/compare。
- motion 必须改善关系理解或状态清晰度；纯吸睛动画拒绝。
- 不复开已解决的首页层级，只为加 spectacle。

## 9. 主要风险

- mass-fill 产生浅契约：编辑审核、证据链接、N/A 理由、抽样质量审计。
- renderer 迁移破坏字节兼容：versioned output + parity fixtures。
- presets 过多导致 UI 拥挤：最多 3 个可见，按证据与用途排名。
- 大矩阵造成 CI 波动：确定性捕获、archetype、稳定字体、隔离 profile。
- character motion 损害可信度：可选、受控、可测试、从属于理解。
- 像素一致掩盖语义缺陷：并行验证 state、keyboard、contrast、interruption、fallback。
- 现有工作树包含大量未提交 V17 交付：保留所有无关工作。

## 10. 参考资料

- `out/design-study/22-uberdesigner-frontier.md`
- `out/design-study/23-precision-slider-lab.md`
- https://uberdesigner.ai/t/theme-pour
- https://uberdesigner.ai/blog/claude-prompts-for-web-design
- https://uberdesigner.ai/blog/claude-code-design-guide
- https://developer.apple.com/design/human-interface-guidelines/motion
- https://developer.apple.com/design/human-interface-guidelines/sliders
- https://m3.material.io/styles/motion/easing-and-duration
- https://m3.material.io/components/sliders/guidelines
- https://tdesign.tencent.com/design/motion
- https://ant.design/components/slider
- https://arco.design/react/docs/component/slider
- https://semi.design/en-US/input/slider
- https://www.w3.org/WAI/ARIA/apg/patterns/combobox/
- https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
- https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html
