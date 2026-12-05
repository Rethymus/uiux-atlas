# V16 研发计划：Precision Slider Lab（精密滑杆实验室）

- 日期：2026-12-04
- 仓库：`F:/ZCodeData/UIUX/uiux-atlas`
- 输入：用户提供的滑杆研究快照、标准与工程建议、V14/V15 仓库现状
- 决策：**tightly scoped adaptation（紧密适配）**——不新增路由、条目或岛屿；把首页现有 `SelectionLab.astro` 演进为 Precision Slider Lab。
- 目标：用一个可验证的旗舰标本证明“原生语义 + 精确输入 + 确定性动效”，而不是再铺一批不可验收的滑杆变体。

## 1. 旗舰概念与裁决

### 1.1 Chosen concept

**Precision Slider Lab**：一个原生 `<input type="range">` 与同步 `<input type="number">` 构成的工作台，提供三种模式：

1. **Direct / 直接**：1 单位步进，拖动即时反馈。
2. **Detent / 刻度**：稀疏刻度、进入/退出滞后、释放时最近刻度吸附。
3. **Spring / 落位**：canonical value 立即更新；仅预览图形以非过冲弹簧追随目标。

首页现有 Selection Lab 的“磁吸 / 弹性 / 液态”三联标本替换为上述三种**同一滑杆的不同精度策略**。保留现有 APG Tabs 外壳、静态 Astro 脚本和确定性 recorder surface，避免新增 island。

### 1.2 Jury synthesis

| 裁决 | 研究/约束 | V16 决策 |
|---|---|---|
| Adopt | Apple/Material 要求拖动时 live feedback；Semi/APG 要求完整键盘与 ARIA | 原生 range 为唯一语义控件；input 事件立即更新 canonical value 与可见反馈 |
| Adopt | WCAG 2.2、Apple/Android 目标尺寸；用户要求 44px | 所有可操作目标至少 44×44 CSS px；视觉 thumb 与命中区分离 |
| Adopt | reduced motion 必须移除 travel/loop/overshoot | 关闭播放、弹簧、位移与循环；参数仍可操作，状态立即到位 |
| Adopt | 确定性 recorder、自动验证是项目硬约束 | 纯 model + 固定 60Hz/720 步 + 显式 scenario trace；三跑哈希一致 |
| Adapt | Material nearest-stop snapping；工程建议的 magnetic detent | 只在 Detent 模式启用滞后吸附；Direct/Spring 不被磁力污染 |
| Adapt | M3 spring 与工程 spring preset | 弹簧只驱动装饰预览，绝不驱动 range 的 canonical value；使用无可见过冲的 Snappy preset |
| Defer | 自定义 pointer capture、velocity/fling、coalesced events | 原生 range 已提供平台级 pointer/touch 行为；V16 只做浏览器级回归断言，不重写输入栈 |
| Defer | 双柄 range、dial、timeline scrub、haptics | 不属于本旗舰；不为“前沿感”扩大范围 |
| Reject | 用 `div role=slider` 替代原生控件、新 island、新顶栏入口、后端/追踪/新存储 | 全部禁止 |

> 说明：本次输入未包含独立 jury 的逐条投票记录；本节是把提供的研究、工程建议与仓库门禁收敛为可执行裁决，不虚构陪审团成员或票数。

### 1.3 Hard constraints

- **Static Astro only**：构建期渲染 + 原生 TypeScript 增强；无 SSR 后端、无 API、无网络写路径。
- **No tracking / no new storage**：不新增分析、Cookie、localStorage、sessionStorage、IndexedDB 或服务端数据库。
- **Homepage island cap**：现有 `<astro-island>` 总数继续 ≤2；Precision Slider Lab 区段本身保持 0 island。
- **Top-level nav unchanged**：11 个链接、顺序、当前页语义与移动端入口全部冻结。
- **Native semantics first**：优先原生 form control；自定义逻辑只能增强，不能替代可访问控件。
- **Reduced motion**：移除 travel、loop、overshoot 与非必要弹簧；保留即时状态反馈。
- **44px targets**：所有可操作目标 ≥44×44 CSS px。
- **Deterministic recorder**：固定 step、显式 fixture、纯 render path、可重复截图哈希。
- **Automated verification**：每个行为 claim 都有 model/browser/static gate；人工测试只补足，不替代自动门禁。

## 2. Scope

### 2.1 必须交付

1. 首页现有 Selection Lab 原位升级为 Precision Slider Lab，中英同步。
2. 原生 range + number 同步；两者都是 adapter，所有写入收敛到同一 canonical reducer，不存在第二份 state。
3. Direct / Detent / Spring 三模式与一个可暂停、可复位的 12.0s 确定性演示。
4. 纯函数 model：clamp、quantize、nearest detent、hysteresis、release snap、fixed-step spring、reduced-motion branch。
5. 确定性 recorder：`?rec`、`?t=`、`window.__renderAt()`、`window.__render()`、`window.__LOOP`、`window.__TRACE`。
6. 自动化：model 单测、浏览器行为/ARIA/键盘/指针/减少动态/recorder 门禁、性能与视觉回归。
7. 文档：README 中英、design-spec、V16 计划与交付报告。

### 2.2 明确非目标

- 不新增内容条目、分类、路由、recipe、registry item 或 MCP 工具。
- 不修改顶部导航的 11 个链接、顺序、`aria-current` 或移动端“全部分类”入口。
- 不新增 Astro island；首页 island 数继续由 `check:perf` 锁定为 **≤2**。
- 不引入后端、账户、分析、追踪、Cookie、localStorage/sessionStorage/IndexedDB 或任何新持久化。
- 不引入 WebGL、shader、远程素材、自动音频或 haptics。
- 不实现双柄、垂直、dial、timeline、velocity projection、fling 或自定义 pointer capture。
- 不改全局主题 pour、指针 guide、音量条、demo control bar 或 `.param-panel` 的既有滑杆行为。
- 不把弹簧值写回 range；animated value 永远不是 canonical value。

## 3. 文件计划

### 3.1 新增

| 文件 | 职责 |
|---|---|
| `src/lib/selection-lab/model.mjs` | 零依赖纯 model；Node 与浏览器同源，避免测试导入 Astro/TS 运行时 |
| `src/lib/selection-lab/model.d.mts` | 为 strict TypeScript 提供与 `.mjs` 同源的导出类型，避免 `any` 泄漏 |
| `scripts/check-precision-model.mjs` | model 单元测试与 golden trace；`node --test` 风格或零依赖 assert runner |
| `scripts/fixtures/precision-lab-trace.json` | 显式时间线输入：step、mode、raw value、期望 canonical/visual 状态 |
| `out/plan-v16.md` | 本计划 |

### 3.2 修改

| 文件 | 修改边界 |
|---|---|
| `src/components/SelectionLab.astro` | 保留组件路径；替换标题、说明、模式文案、range/number、value readout、静态 fallback；不添加 `client:*` |
| `src/styles/selection-lab.css` | 44px 命中区、focus-visible、value label、track/stop tokens、forced-colors、reduced-motion |
| `src/lib/selection-lab/runtime.ts` | 原生输入适配、mode 状态、number commit、detent 几何、recorder API、可见性/减少动态监听 |
| `src/lib/selection-lab/scene.ts` | 12s/720 步纯场景；消费 model，不读 DOM/时钟/随机/网络 |
| `src/i18n/ui.ts` | `home.selectionLab` 中英文案与模式名；不改导航字典 |
| `scripts/check-selection-lab.mjs` | 保留现有确定性截图骨架，替换为 V16 行为与 recorder 断言 |
| `scripts/check-perf.mjs` | 保留 homepage islandCap=2；增加/保留“Selection Lab 无 island”断言；只有实测超预算才重锚 HTML 基线 |
| `scripts/check-visual.mjs` 与受影响基线 | 仅更新首页深浅/中英受影响的截图；先双跑 diff=0 再替换 |
| `package.json` | 增加 `check:precision-model`，并接入 `check:all`；不新增依赖 |
| `README.md` / `README.en.md` | 更新 Selection Lab 说明、命令表与验证结果 |
| `docs/design-spec.md` | 记录 native-first、canonical/animated 分离、44px、reduced-motion 与 recorder 契约 |

### 3.3 明确不改

`src/layouts/Base.astro` 的导航结构、`src/lib/liquid-theme/*`、`src/lib/site-fx/*`、`src/components/ParamPanel.tsx`、内容 schema、registry、relations、graph、部署配置。

## 4. Interaction spec

### 4.1 控件与状态

- 唯一 slider：`<input type="range" min="0" max="100" step="1">`，ID 保持 `selection-force-range`，避免无谓改动既有锚点。
- 同步 number：`min/max/step` 与 range 一致；Enter 提交、Escape 还原、blur 提交；非法/越界值 clamp 后回显。
- 模式 Tabs 保留 APG Tabs：roving tabindex、Left/Right、Home/End、`aria-selected`、`aria-controls`、`role=tabpanel`。
- 输出：一个 `<output>` 显示 `模式 · 数值`；range 的 `aria-valuetext` 使用同一字符串。
- 状态机：`idle → interacting → settling → idle`。`interacting` 由原生 pointer/keyboard input 驱动；`settling` 只存在于 Spring 预览。

### 4.2 Pointer / touch

-  Track tap、drag 均走原生 range；不拦截、不模拟 pointer 事件。
-  `touch-action: pan-y`，允许纵向页面滚动；控件本身不抢横向滚动。
-  range 的实际可点击盒子至少 **44×44 CSS px**；视觉 thumb 可为 20–24px，但命中区独立扩大。
-  pointerdown 时读取一次 track 几何，用于把 6/10/12px detent 半径换算为 value 单位；resize/scroll 时失效，下一次手势重测。
- 原生 range 负责 pointer capture、pointercancel、lost capture、blur 与多指抑制；V16 门禁验证这些平台行为，不复制实现。

### 4.3 值映射与 detent

```text
raw      = clamp(Number(range.value), 0, 100)
step     = 1
stops    = [0, 20, 40, 60, 80, 100]
rEnter   = 6px / usableTrackPx * 100
rExit    = 10px / usableTrackPx * 100
rRelease = 12px / usableTrackPx * 100
```

- **Direct**：`canonical = quantize(raw, 1)`。
- **Detent**：
  - 无 active detent 且 `|raw - nearest| < rEnter` → lock；
  - 有 active detent 且 `|raw - active| >= rExit` → unlock；
  - lock 时输出 detent 值；unlock 时输出 quantized raw；
  - release 时优先保留 active detent，否则仅在 `rRelease` 内吸附最近 stop；
  - 刻度间距不足时令 `rEnter ≤ spacing/3`，避免区域重叠。
- **Spring**：`canonical = quantize(raw, 1)`；visual spring 只影响右侧预览，不影响 range/value output。

### 4.4 Keyboard

| Key | 行为 |
|---|---|
| ArrowRight / ArrowUp | +1 |
| ArrowLeft / ArrowDown | −1 |
| PageUp / PageDown | ±10 |
| Home / End | 0 / 100 |
| Tab / Shift+Tab | 正常进入/离开 |
| Space | 不激活 slider；保留页面默认行为 |

浏览器原生 range 处理 RTL 与平台方向键；门禁在 LTR 至少逐键断言，RTL 如平台支持则补测。

### 4.5 Feedback、播放与降级

- hover、focus-visible、dragging 时显示 value label；同一时间只显示一个值。
- `input` 立即更新 canonical value、number、output、ARIA 与预览目标；`change` 才更新 commit status。
- 播放默认暂停；用户任何 pointerdown/keydown/focus 立即停止自动演示，绝不覆盖用户值。
- 12.0s 演示片段：Direct 扫程 → Detent 进入/保持/退出 → Spring 落位 → 复位；单程后停止，不无限 loop。
- reduced-motion：禁用播放；Spring 直接 `q=target, v=0`；所有 travel/loop/overshoot/非必要 transform 归零；native range 拖动仍即时。
- 无 JS：三个说明面板可读；增强控件禁用并显示诚实 fallback；不出现“看起来可用但无反应”的控件。

## 5. Deterministic model 与 recorder

### 5.1 Canonical state

```ts
type Mode = "direct" | "detent" | "spring";

interface CanonicalState {
  mode: Mode;
  raw: number;          // 原生 range 输入的瞬时值
  value: number;        // 唯一 canonical value；ARIA/number/output 使用它
  activeDetent: number | null;
  phase: "idle" | "interacting" | "settling";
  reducedMotion: boolean;
}

interface VisualState {
  q: number;            // 仅用于 Spring 预览，可动画
  v: number;            // 仅用于 Spring 预览
}
```

**核心 invariant：`value` 来自 intent/normalize 管线，永远不从 `VisualState.q` 回写。**

### 5.2 纯函数 API

```js
clamp(value, min, max)
quantize(value, step)
nearestStop(value, stops)
reduceIntent(state, raw, geometry) -> CanonicalState
releaseIntent(state, geometry) -> CanonicalState
springStep({q, v, target, k, c, h, reduced}) -> {q, v, settled}
sceneAt(step, input) -> SceneFrame
applyTrace(trace) -> SceneFrame[]
```

- Spring preset：`k=800, c=50, h=1/120s`，`ζ≈0.884`；每 60Hz 场景步执行两次半隐式 Euler。
- clamp `q` 到 `[0,100]`；边界外向速度归零。
- 终止：`|q-target| ≤ 0.1` 且 `|v| ≤ 1`（range/s），或最多 120 个子步。
- reduced-motion：不积分，直接返回 `{q: target, v: 0, settled: true}`。
- 不使用 velocity estimation、release projection 或 fling。

### 5.3 固定时间轴

- `DURATION_MS=12000`、`FPS=60`、`STEPS=720`、`MAX_STEP=719`、`STEP_MS=1000/60`。
- `sceneAt(step, input)` 是唯一场景入口；相同 `step + input + seed` 必须逐位相同。recorder 路径中它必须 referentially transparent：从完整 scenario trace 从头重放或使用 closed form，禁止模块级可变 spring 状态。
- seed 只用于固定 fixture 选择/非关键装饰，默认 `17`；render path 禁止 `Math.random`、`Date.now`、`performance.now`、`fetch`、`XMLHttpRequest`、`WebSocket`。
- `?rec&seed=17&fps=60&scenario=detent` 启用 recorder；`?t=<step>` 冻结到整数步。
- 全局 surface 保持项目既有契约：`window.__READY`、`window.__LOOP`、`window.__TRACE`、`window.__renderAt(ms)`、`window.__render(step)`、`window.__atlasSelectionLab.getDiagnostics()`。
- `__TRACE` 最多 720 条；重复 step 覆盖最后一条，不无限增长。
- recorder fixture 只描述显式输入序列，不读取真实时钟；浏览器手势测试与 recorder 测试分开，避免测试后门进入产品路径。

### 5.4 验证 oracle

- Direct：`raw=41.4 → value=41`；`raw=-1 → 0`；`raw=101 → 100`。
- Detent：进入 6px 半径 lock；移动到 10px 外 unlock；band 内不 chatter；release 12px 内吸附。
- Spring：Snappy 在 ≤500ms 内进入容差；30/60/120Hz 最终值差 ≤0.1；巨大/零 delta 不产生 NaN、爆炸或 fling。
- Reduced：任何 target 变化在下一 paint 前到位，spring 子步数=0。
- Determinism：三个时间点 × 三次独立浏览器运行 PNG SHA-256 完全一致。

## 6. Accessibility contract

1. **原生语义**：range 自带 `role=slider`、min/max/now、orientation；可见 `<label for>` 提供 accessible name；不叠加冗余 ARIA。
2. **可读值**：`aria-valuetext="直接 · 41"` 等人类可读字符串；raw number 不是唯一信息。
3. **键盘**：range 保持原生 focus；方向键/Page/Home/End 全部可用；focus ring 在深浅主题与 forced-colors 下可见。
4. **触控**：range、number、Tabs、播放/复位等目标均 ≥44×44 CSS px；相邻目标间距不导致误触。
5. **读屏**：不逐帧 `aria-live`；只有 commit、模式切换、复位通过单一 `role=status` 播报。拖动时 ARIA value 连续更新但不强制播报。
6. **Tabs**：APG 键盘与 panel 关联完整；panel 可聚焦，内容顺序与 DOM 顺序一致。
7. **reduced-motion**：偏好可在手势中切换；监听 `change`，立即停播并把 spring 置为终态；CSS 同时移除 transition/animation/transform travel。
8. **forced-colors**：track、thumb、focus、stop 不只依赖颜色；使用 border/currentColor/系统色回退。
9. **无 JS**：静态说明完整；禁用增强控件的原因可见；没有焦点陷阱或隐藏语义。
10. **人工验收**：发布前用 VoiceOver + Safari 和 TalkBack + Chrome 各走一遍 label/value/keyboard/mode/commit；自动门禁不能替代真实读屏器。

## 7. Test matrix

### 7.1 Pure model（`check:precision-model`）

| ID | 断言 |
|---|---|
| MOD-01 | clamp/quantize 对 NaN、Infinity、负数、越界值均返回有限且受限结果 |
| MOD-02 | Direct raw→value 精确；canonical 不受 visual spring 影响 |
| DET-01 | nearest stop、端点、最后 stop=100 正确 |
| DET-02 | enter lock、exit unlock、band 内无 chatter |
| DET-03 | release 优先 active detent，否则 rRelease 内最近 stop |
| DET-04 | 密集 stop 自动缩小 rEnter，半径不重叠 |
| SPR-01 | Snappy ≤500ms  settled，容差内无越界 |
| SPR-02 | 30/60/120Hz 最终值差 ≤0.1 |
| SPR-03 | 零/巨大 delta、边界外向速度不产生 NaN/爆炸/fling |
| RM-01 | reduced 分支 spring 子步=0，q=target，v=0 |
| DET-05 | 相同 trace 多次运行 JSON 逐字一致 |

### 7.2 Browser behavior（`check-selection-lab`）

| ID | 断言 |
|---|---|
| ARIA-01 | range 为原生 input，label/min/max/now/valuetext 正确；number 有 accessible name |
| KEY-01 | Arrow ±1、Page ±10、Home/End、clamp 逐键通过 |
| KEY-02 | Tabs roving tabindex、方向键、Home/End、panel 关联正确 |
| PTR-01 | track tap 更新；拖出控件/视口后释放仍只 commit 一次 |
| PTR-02 | pointercancel、blur、hidden document 不留下 interacting/settling 卡死 |
| PTR-03 | 第二触点不改变 value；原生 range 保持 capture |
| NUM-01 | number Enter/blur commit；Escape 还原；非法/越界 clamp |
| FB-01 | input 立即同步 range/number/output/ARIA；change 才播报 commit |
| DET-06 | 真实指针几何下 6/10/12px 阈值与 model 一致 |
| TGT-01 | 所有交互目标 ≥44×44；360px 无横向溢出 |
| FOC-01 | keyboard-only 可完成全流程；focus 可见且不被装饰层遮挡 |
| RM-02 | reduce 下播放禁用、spring 终态即时、无 loop/travel/overshoot |
| RM-03 | 手势中切换 reduce 立即停止动画并保留 canonical value |
| FC-01 | forced-colors 下 track/thumb/focus/stop 可辨 |
| NJS-01 | 无 JS 时说明可读、增强控件禁用、fallback 可见 |
| REC-01 | `?rec`/`?t=`/全局 API/720 trace cap 与旧契约兼容 |
| REC-02 | 三时间点 × 三运行截图 SHA-256 一致 |
| ERR-01 | 无 console error/pageerror；pure render source scan 通过 |

### 7.3 Static / integration

| Gate | 必须结果 |
|---|---|
| `astro check` | 0 errors / 0 warnings |
| `build` | 不新增路由；页面数不因 V16 改变 |
| `check:perf` | 首页 island ≤2；Selection Lab 区段 0 island；初始路由 JS ≤150KB gzip；HTML 不超既有预算 |
| `check:layout` | 顶部导航仍 11 链接；320/360/390/768/1440 无溢出 |
| `check:a11y-static` | 全站 0 违规 |
| `check:theme-contrast` | 12/12；新 tokens 深浅对比达标 |
| `check:visual` / `check:readme-shots` | 仅受影响首页基线更新；双跑 diff=0 |
| `check:demos --all` | 0 新增失败、0 harnessErrors；既有 9 条 dynamic-only 基线如实保留 |
| source policy scan | 新代码无 storage/network/tracking API；无新增依赖；无 `client:*` |
| `check:all` | 全链通过；V16 evidence manifest 记录哈希 |

### 7.4 人工 / 延期项

- 发布前：VoiceOver/Safari、TalkBack/Chrome、键盘-only、200% zoom、forced-colors、reduced-motion 实机走查。
- 延期：Firefox、iOS 物理设备、Lighthouse、axe；若执行，结果单独记录，不冒充已有门禁。

## 8. Research citations

- [W3C APG — Slider Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/slider/)：原生/自定义 slider 语义与键盘模型。
- [W3C — Pointer Events Level 3](https://www.w3.org/TR/pointerevents3/)：pointer capture、cancel、coalesced events；V16 交由原生 range 承担。
- [W3C — WCAG 2.2](https://www.w3.org/TR/WCAG22/)：非拖动替代、目标尺寸、动画与对比度基线。
- [W3C — Understanding SC 2.3.3](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)：交互动画可关闭。
- [Apple HIG — Sliders](https://developer.apple.com/design/human-interface-guidelines/sliders)：live feedback、 endpoint icons、 purposeful customization。
- [Apple HIG — Motion](https://developer.apple.com/design/human-interface-guidelines/motion)：motion optional、cancellable、purposeful。
- [Apple HIG — Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)：44pt 目标与原生控件优先。
- [TDesign — Slider](https://tdesign.tencent.com/vue/components/slider)：step、marks、tooltip、number 同步、onChange/onChangeEnd。
- [Ant Design — Slider](https://ant.design/components/slider/)：marks-only、dots、keyboard 配置。
- [Semi Design — Slider](https://semi.design/zh-CN/input/slider)：明确 ARIA、箭头/Page/Home/End 与范围 clamp。
- [Material 3 — Sliders](https://m3.material.io/components/sliders/guidelines)：immediate value、nearest-stop snapping、focus on handle、stop contrast。
- [Material 3 — Motion physics](https://m3.material.io/styles/motion/overview)：spatial/effects spring 区分。
- [MDN — prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)：运行时与 CSS 双侧降级。
- [MDN — Element.setPointerCapture](https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture)：capture 生命周期参考；V16 不重写。
- [Android — Accessibility](https://developer.android.com/guide/topics/ui/accessibility/apps)：48dp 触控目标参考。
- [Glenn Fiedler — Spring Physics](https://gafferongames.com/post/spring_physics/)：fixed-step 积分与终止条件参考。

## 9. Staged execution order

### Phase 0 — 基线与范围冻结

- 记录当前 HEAD、dirty 文件清单、V15 `check:all` 结果与 9 条 dynamic-only 基线。
- 保存首页当前深浅/中英截图与 Selection Lab 诊断 JSON。
- Exit：确认所有既有 dirty 文件与 V16 无关；本计划评审通过。

### Phase 1 — Pure model 与 golden tests

- 新增 `model.mjs`、fixture、`check-precision-model.mjs`。
- 先写失败测试，再实现 clamp/detent/spring/reduced/trace。
- Exit：model 门禁全绿；Node 与浏览器将共享同一 `.mjs` 文件。

### Phase 2 — 原生控件实装

- 修改 `SelectionLab.astro`、CSS、i18n；保留组件路径与静态脚本。
- 接入 runtime；range 立即更新 canonical value；number 仅 commit 时写回。
- Exit：键盘、number、44px、focus、no-JS 行为通过；首页仍 0 新 island。

### Phase 3 — 确定性场景与 recorder

- 改造 `scene.ts` 与 runtime 全局 API；加入 12s fixture。
- 接入 `check-selection-lab` 三跑哈希与 source scan。
- Exit：REC-01/02、ERR-01 通过；相同 step/input/seed 逐位一致。

### Phase 4 — 无障碍、性能与视觉收口

- 跑 static a11y、contrast、layout、perf；补 forced-colors/reduced-motion 浏览器断言。
- 更新受影响首页基线；先评审再重拍，不用基线掩盖回归。
- Exit：首页 island ≤2、nav 11 链接、无溢出、对比度/焦点/视觉全绿。

### Phase 5 — 文档与交付

- 更新 README 中英、design-spec、命令表、V16 delivery report 与 evidence manifest。
- 全量 `check:all`；记录未执行的实机/Lighthouse/axe 项。
- Exit：全链通过；无新增失败；无提交/推送/部署，除非用户另行授权。

## 10. 风险与缓解

| 风险 | 缓解 |
|---|---|
| 把 native range 改写成自定义 slider，引入 ARIA/指针回归 | 原生 range 保持唯一语义控件；model 只接收 value，不接管 pointer capture |
| detent 写入 range 造成“黏手”或 chatter | 6/10/12px 滞后、spacing 保护、真实指针门禁；Direct 模式始终可逃逸 |
| spring 反污染 canonical value | 类型与测试双重隔离；`value` 只从 `reduceIntent/releaseIntent` 产生 |
| reduced-motion 仍有 CSS travel | CSS 与 runtime 双侧关闭；手势中切换专项断言 |
| homepage 性能/视觉预算被新标本撑破 | 不新增 island/路由；只替换现有区段；保留 cap=2 与 150KB gate |
| dirty 工作区误伤 V13–V15 成果 | V16 只触碰文件计划中的路径；先记录 dirty 清单，最后 diff 审核 |
| 自动化假阳性 | model oracle + 真实 UI 行为 + 三跑像素 + 人工读屏/视觉评审四层证据 |

## 11. 执行结果（2026-12-04）

- 纯模型门禁：13/13。
- Precision Slider Lab 浏览器门禁：37/37；六个时间点 × 三次运行 SHA-256 全一致。
- 全量演示门禁：247/247 通过、0 失败、0 harnessErrors；基线重建为空。
- 性能：46/46；首页 1 island，初始路由 JS 10,895B gzip。
- 布局：65/65；静态无障碍：557/557 页 0 违规；V14 浏览器无障碍：91/91。
- 视觉：16/16 与 README 9/9 均在更新前完成双跑 SHA-256 一致证明，最终复核 0 变化像素。
- 视觉评审：三轮工作流，P0/P1 清零，最终 APPROVE。
- 全量 `check:all`：PASS，完整日志 `out/v16-check-all.log`。
