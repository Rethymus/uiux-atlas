# V14 研发计划：从设计图集到可验证的前沿动效实验室

- 日期：2026-12-04
- 输入：[22-uberdesigner-frontier.md](design-study/22-uberdesigner-frontier.md)、仓库现状、V13c 未提交内容、用户愿景
- 目标：在不破坏纯静态、无追踪、双语与无障碍承诺的前提下，把站点推进为“Agent 可消费、视觉可批判、动效可验证”的前沿 UI/UX 实验室。

## 1. 发布范围锁定

### R1 必须交付

1. **V13c 收口**：9 个导航/标签条目正式进入清单、关系、registry、文档与门禁。
2. **一个旗舰标本 Selection Lab**：整合 Tabs 选择编排、Slider + Number 参数面板、主题 pour、指针 guide click expression。
3. **站点级三种表达行为**：
   - 顶层导航 180–240ms 指示过渡。
   - 语义主题切换 + source-anchored liquid pour。
   - 可选指针 guide，粗指针/reduced-motion 关闭，不拦截输入。
4. **Prompt v2**：在现有四层模型上增加创意方向、参考层级、反默认、动效编排、角色表演、验收证据与 recorder 契约。
5. **Agent 接口**：`SKILL.md`、DTCG 导出、MCP Prompt 同源。
6. **自动化验收**：行为、视觉、无障碍、性能、确定性、 bilingual parity。

### 明确延期

- 账户、支付、市场、Figma、项目付费下载。
- 全局 mascot、每页视差、七个皮肤一次铺开。
- 写能力 MCP、自动 UI 生成、Agent swarm。
- 大规模 WebGL/shader 条目扩编。

## 2. 阶段与任务

### Phase 0：基线与风险冻结

- 固定当前 HEAD 与未跟踪 V13c 文件清单。
- 记录当前失败门禁作为基线，不把既有失败误当新回归。
- 保存参考站截图、Prompt 结构、动效 token 与页面尺寸证据。
- 输出：本计划 + 调研报告 + 基线 JSON。

### Phase 1：V13c 工程收口

- `scripts/verify-entries.mjs`：components 48 → 53，motion 44 → 48，总条目 236 → 245。
- `scripts/verify-dist.mjs`：同步清单，并增加“实际构建条目页数 = 期望条目页数”守卫。
- `src/data/relations.ts`：接入 `partNavA/B/C`。
- registry：48 → 53，重生成 5 个部件 item。
- 修复 `verify-dist` 对额外页面不失败的盲区。
- 更新 README 中英、llms graph 描述、design-spec 适用范围。
- 验收：`verify-entries`、`verify-dist`、`check-relations`、`verify:registry` 全绿。

### Phase 2：Selection Lab 站点实装

#### 2.1 确定性运行时

- 12.0s loop，60fps，720 steps。
- `renderAt(step)` 为唯一渲染入口。
- 暴露 `window.__render(step)`、`window.__LOOP`、`window.__READY`、`window.__TRACE`。
- 支持 `?rec&seed=17&fps=60`、`?t=step`、Space 暂停、R 复位。
- 禁止 render path 中使用 `Math.random`、`Date.now`、网络与未受控 wall clock。

#### 2.2 导航指示器

- 保持 11 个顶层链接与 `aria-current` 语义。
- 指示条 `aria-hidden`，transform/opacity only。
- ResizeObserver + 字体就绪后重测。
- 180–240ms，reduced-motion 直切。
- 不改变 `check-layout` 的链接数与移动端 header 结构。

#### 2.3 指针 guide

- 原生 Base.astro 增强，不新增 Astro island。
- 单一 passive pointer stream，与现有 spotlight/magnet 共用 fine-pointer gate。
- rAF pump 在 settle 后停止。
- `pointer-events:none`、`aria-hidden`、z-index token 化。
- click expression 2–3 个，单次触发，不循环。
- 主题 View Transition 捕获前隐藏/冻结，结束后恢复。

#### 2.4 主题 pour

- 复用 `src/lib/liquid-theme/`，保留完整双主题 DOM。
- 源头锚定主题按钮，液面 clip-path 每帧重建。
- 不支持 View Transition / clip-path 时直切。
- reduced-motion 下时长归零。
- 不引入远程视频或自动播放音频。

#### 2.5 Slider 表达

- 只修改 `.param-panel` 范围。
- 复用 V13b fill / accent / tick / 44px / aria-valuetext / scrub zoom。
- 增加“官方默认 → 用户值”的微妙刻度反馈与数值气泡，不新增无意义弹簧。
- Number input 保持 bounds / step / precision / Enter commit。

### Phase 3：内容与 Prompt v2

- 新增 `components/login-form-mascot` 或等价旗舰条目，包含原始 SVG 角色、登录状态、键盘路径、reduced-motion 静态态。
- 新增 Selection Lab 配方，组合 tabs、slider、theme-pour、pointer guide。
- `promptTemplate.schemaVersion: 2` 与新增字段进入 `types.ts` / `schema.ts` / `prompt.ts`。
- `recipePrompt.ts` 消费 v2 字段;`mcp/server.mjs` 与站内共用 `src/lib/prompt-v2.mjs`,由 `verify-prompt-v2` 精确 parity 门禁消除漂移。
- 输出 `SKILL.md` 与 DTCG JSON，提供静态端点与下载动作。
- 旧条目无 v2 字段时保持输出兼容。

### Phase 4：自动化验收

- `check-nav-fx`：导航指示器、指针 guide、主题 pour 行为。
- `check-selection-lab`：确定性、状态时间线、键盘、slider、recorder。
- 视觉基线：Selection Lab 桌面/移动、首页、条目页。
- 无障碍：静态门禁 + axe + 键盘 walkthrough。
- 性能：路由 JS 预算、LCP/CLS/INP、offscreen pause。
- 双语：key/route parity，语言切换保留状态。

### Phase 5：犀利视觉评审与交付

- 独立评审维度：hierarchy、typography、spacing、material specificity、motion causality、mobile composition。
- 每项 1–10 分，<8 必须修复；任何 P0/P1 未闭环不得发布。
- 记录 adopt / adapt / reject，引用官方来源与日期。
- 更新 design-spec、README、路线图、交付报告与证据 manifest。

## 3. 验收矩阵

| 维度 | 阈值 | 自动化方式 |
|---|---|---|
| 清单 | 247 条，components 54，motion 49 | verify-entries |
| 关系 | 0 sparse，所有新条目 ≥3 推荐 | check-relations |
| Registry | 54 item，index 一致 | verify:registry |
| Dist | 实际页面数与清单一致，无漏检 | verify-dist |
| 确定性 | 3 时间点 × 3 运行 diff=0 | check-selection-lab |
| 导航 | 180–240ms，键盘/焦点不回归 | check-nav-fx |
| Slider | arrows / PageUp / PageDown / Home / End | behavior gate |
| 触屏 | 主目标 ≥44×44，无横向溢出 | layout + browser |
| 无障碍 | 557 页静态 0 违规 + V14 浏览器 91 项，文本 ≥4.5:1 | check:a11y-static + check:v14-a11y + contrast |
| reduced-motion | loop/travel/overshoot/guide 全停 | behavior gate |
| 性能 | 路由 JS ≤150KB gzip；Lighthouse/LCP 实测延期 | check:perf |
| 视觉 | 16 页双跑 diff=0 基线 + 七维均 ≥8/10，无 P0/P1 | check:visual + review ledger |
| 全站演示 | 247 条受检，0 新增失败，0 harnessErrors；剩余既有失败如实归档 | check:demos --all |
| Prompt | 八段齐全，旧输出兼容，站内/MCP 精确 parity | verify-prompt-test + verify-prompt-v2 |
| Agent 消费面 | 247 DTCG 文件、Skill 同文、发现链接完整 | verify-agent-surface |
| MCP | 39 golden assertions，结果同源 | test:mcp + verify-prompt-v2 |

## 4. 设计决策

1. **一个旗舰标本优先于多个浅模板**：先把完整产品闭环证明，再扩内容。
2. **外壳安静，标本表达**：导航与元数据不抢材质主角。
3. **动效必须有因果工作**：每个 transition 都要说明触发、状态变化、次级运动与降级。
4. **原生语义优先**：顶栏用链接，同级面板用 Tabs，动作用按钮；不拿 div 模拟控件。
5. **确定性是基础设施**：截图、录像、Prompt、测试共享同一时间轴。
6. **反默认是硬约束**：禁止无理由渐变 hero、stock mascot、玻璃卡片、emoji 图标与通用弹簧。
7. **参考站只借方法，不借资产**：Prompt 结构、动效语法、验收契约可学；原文、素材、具体视觉不复制。

## 5. 风险与缓解

- **范围爆炸**：R1 锁定一个旗舰；新增第二个标本必须移出一个。
- **主题 pour 性能**：完整双 DOM + clip-path 可能昂贵；限制时长、lazy load、静止后停 rAF、提供直切。
- **指针 guide 干扰**：不拦截事件、不承载信息、粗指针关闭、主题捕获时隐藏。
- **视觉自动化假阳性**：像素与 axe 必须配合人工/独立 Agent 视觉批评 ledger。
- **双语漂移**：key/route parity 与状态保留进入门禁。
- **MCP 漂移**：抽离零依赖 prompt core，站内/MCP/recipe 共用。
- **规范冲突**：每条规范记录来源日期与 adopt/adapt/reject，不把单一平台当普遍真理。

## 6. 执行结果(2026-12-04)

- `check:all` 全链完成,日志归档 `out/v14-check-all.log`;类型检查 393 files / 0 errors / 0 warnings / 27 hints,构建 557 页(50.34s)。
- 清单 247、registry 54、双语条目页 494、dist 检查 556 页;关系 247 面板 / 741 推荐 / sparse 0;graph 262 节点 / 597 边。
- 视觉 16/16、README 截图 9/9,均 0 变化像素;Selection Lab 21/21、导航 15/15、recorder 17/17、V14 浏览器无障碍 91/91、Prompt v2 94/94、Agent 面 2600/2600、MCP 39/39。
- 全站演示门禁 247 条:216 通过 / 31 既有 `stage-no-change` / 0 新增失败 / 0 harnessErrors;`components/drawer`、`motion/smooth-craft`、`type/tabular-numbers` 三条既有缺陷已消除,基线同步收缩为 31 条。
- 剩余债务:31 条演示静态刺激无可见变化、22/247 条目声明 techniques、0 条目级 presets、Prompt 夹具 4/247 verified、102 条 informational notices。
- 延期验收:真实 Claude/Cursor 客户端、Lighthouse、axe、Firefox、物理设备与真实读屏器;当前 91 项浏览器门禁是自定义 Puppeteer 检查,不是 axe。
