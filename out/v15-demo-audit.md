# V15 演示门禁失败审计（31 条）

- 日期：2026-12-04
- 输入：2026-12-04 `check:demos --all` 全量结果（247 条，216 通过 / 31 `stage-no-change` / 0 新增 / 0 harnessErrors）
- 方法：6 路只读审计 Agent 分组读取 schema、Demo、MDX 与门禁刺激逻辑；逐条区分真实缺陷、门禁探针不适配、纯动态参数与混合问题。
- 原始结构化结果：[`v15-demo-audit.json`](v15-demo-audit.json)
- 工作流：`wf_ed6c22cd431c4eba`

## 1. 分类汇总

| 分类 | 数量 | 含义 |
|---|---:|---|
| `demo-defect` | 6 | 参数承诺可见/可交互，但实现未接线或公式无效 |
| `mixed` | 4 | 同时存在真实缺陷与门禁刺激问题 |
| `gate-mismatch` | 11 | demo 正确，但通用首个控件探针看不到所需交互态 |
| `dynamic-only` | 10 | 参数只影响动画/计时/流式阶段，reduced-motion 静止态天然不可见 |
| **合计** | **31** | |

## 2. 真实缺陷（8 处，含 mixed）

| 条目 | 根因 | 最小修复 |
|---|---|---|
| `color/color-psychology-ui` | 只订阅 `textColor`，L/C/H 变化不触发 React 重渲染 | 订阅完整 store snapshot 或 tick，派生所有参数 |
| `color/light-dark` | 本地 `--ld-light/--ld-dark` 默认值 shadow DemoStage 注入；只订阅 scheme | 删除本地 shadow，订阅完整参数 |
| `type/measure-line-length` | `--measure-width` 已含 `ch`，又乘 `1ch`，`max-width` 失效 | 改为 `max-width:min(100%,var(--measure-width))`，同步 MDX |
| `type/text-wrap-balance` | 标题与正文重复乘 `1ch` | 改为 `max-width:var(--tw-width)`，同步 MDX |
| `principles/doherty-threshold` | 只订阅 feedback，delay 变化不重渲染阈值徽标 | 增加 delay state 并随订阅更新 |
| `styles/spatial-ui` | `saturation` 单位 `×` 被序列化进 `saturate()`，整个 backdrop-filter 失效 | schema 移除 `×` 单位，保留文案说明 |
| `materials/clear-frost` | `saturate` 参数单位 `×` 导致 CSS 函数无效 | schema 移除 `×` 单位 |
| `components/upload-states` | `maxCount=1` 文档承诺替换，实际拒绝新文件 | 单文件模式下新选择替换旧文件 |

## 3. 需要交互配方的条目

| 条目 | 所需前置状态 | 建议探针 |
|---|---|---|
| `components/cascader` | 打开 popup | `expandTrigger=hover` 后 hover 父项，断言次列出现 |
| `components/collapse-panel` | 先打开第二个面板 | 开启 accordion 后打开第三面板，断言旧面板收起 |
| `components/dropdown` | 菜单打开 | 改 placement/arrow，断言菜单几何 |
| `components/modal` | dialog 打开 | 改 width，断言 dialog 宽度 |
| `components/toast` | toast 可见 | 改 placement，断言位置；duration 另做计时测试 |
| `components/tooltip` | tooltip 显示 | 改 placement，断言气泡几何 |
| `principles/keyboard-navigation` | strong ring + 焦点 | 聚焦控件后改 ringWidth；或改用 scene enum |
| `principles/millers-law` | 开始一轮 | 设 digits 后 Start，断言数字卡数量 |
| `principles/prefers-contrast` | 焦点可见 | 聚焦输入/按钮后改 ringWidth；或改用 mode enum |
| `materials/breathing-glow` | 静止态 | 改 amplitude 而非 period |
| `materials/gel-material` | 静止态 | 改 highlight 而非仅 :active 的 squish |
| `materials/iridescent-glass` | 静止态 | 改 hue 而非 animation duration |
| `motion/inertia-gesture` | 两次 flick | 低 power flick后改高 power 再 flick，断言落点 |
| `materials/m3-state-layers` | 激活 Hover 层 | 点击 Hover chip 后改 hover opacity |
| `color/light-dark` | 当前主题侧 | dark 下改 darkValue，或先切 light 再改 lightValue |
| `components/upload-states` | 已有文件 | 上传文件后设 maxCount=1 再上传，断言替换 |

## 4. 纯动态参数（保留明确基线原因）

`components/ai-streaming-response`、`components/ai-streaming-table`、`components/ai-thinking-indicator`、`motion/count-up`、`motion/flip-technique`、`motion/motion-spring`、`motion/press-feedback`、`motion/skeleton-loading`、`motion/theme-liquid-reveal`。

这些参数只控制动画时长、弹簧刚度、按压形变或流式阶段；在 `prefers-reduced-motion` 下按设计被移除或直切终态。不能用无关的终态变化冒充参数响应，应保留 baseline 并另建 normal-motion/phase-aware 测试。

## 5. 执行决策

1. 先修复 8 处真实缺陷，保持通用门禁不变。
2. 为 16 条交互型条目增加显式 recipe；recipe 只操作真实 UI/store 通道，不写测试后门。
3. 纯动态参数保留 baseline，但把原因从笼统 `stage-no-change` 升级为可审计分类。
4. 修复后跑逐条子集，再跑全量 `check:demos --all`；只有全量结果才能重建基线。
5. 全量完成后更新 README、design-spec、V15 交付报告与证据 manifest。

## 6. 执行结果（2026-12-04）

- 8 处真实缺陷全部修复,双语 MDX / schema 同步完成。
- 16 个交互配方全部实现并保留六项通用断言;逐条子集 16/16 通过,0 harnessErrors。
- 全量 `check:demos --all` 完成:247 条受检,238 通过 / 9 失败 / 0 新增失败 / 0 harnessErrors。
- 9 条失败与第 4 节 dynamic-only 清单逐字一致,原因均为 `stage-no-change`;未用无关终态像素变化伪造通过。
- `out/demo-gate-baseline.json` 已从完成后的全量 summary 重建为 9 条;完整日志归档为 `out/v15-check-demos-all.log`。
