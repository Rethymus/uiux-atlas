# JS 定位的 7 条演示——布局变化后停旧位,menubar 的子菜单从未打开(V31,2026-12-27)

> 一句话:靠 JS 量盒子定位的演示只在「自己那几个 state 变了」时重算。字体换入、容器变宽这些不触发 React 状态的布局变化之后,
> 指示条与气泡停在旧位(实测 6–170px)。其中 `components/menubar` 更彻底——`.mb-field` 上从来没有挂 ref,定位引擎每次都在入口处返回,
> 而弹层只在定位成功后才置为打开:**子菜单从这条演示诞生起就没打开过**,V26 排查时留下的 3 行 `console.log("[L2b-…")` 也随库发布至今。
> 六项演示门禁一条都没看到(⑤ 只改第一个滑杆、看舞台像素变不变)。本波:7 条演示各挂一个 ResizeObserver 补重算;menubar 补上 ref、删调试日志;
> `check:demos` 增第⑦项「锚定自洽」;注释卫生门禁增「调试日志」。证据:`out/design-study/v31/evidence.json`。

## 〇、结论

1. **问题(实测)**:注入字体度量变化后——`tabs` 的指示条与活动标签长度差 12px、`tab-panel-shift` 6px;强制重算前后位置差——`anchor-positioning`(JS 回退路径)42px、
   `popover` 19px、`popconfirm` 11px;舞台收窄后——`context-menu` 39px(另测 `anchor-positioning` 143px、`popover` 170px、`popconfirm` 53px)。
   `menubar`:改前构建加载后弹层 `visibility: hidden`,徽标停在「方向判定:悬停层未择来…」。
2. **来由(读码)**:这 7 条都把「锚点 / 活动项的几何」读进 state(`offsetLeft` / `getBoundingClientRect` → 内联 `top` / `left` / `transform`),
   重算只挂在「自己那几个 state」的变化上(有的另挂了 `window` resize)。字体换入、舞台变宽都不在其中。
3. **修法**:每条演示挂一个 `ResizeObserver`,盯住场地 / 锚点 / 浮层(指示条:标签轴与各标签)的盒子变化补一次重算;`top` / `left` 写入不改盒子,不会自触发成环;
   没有 `ResizeObserver` 的环境跳过。`anchor-positioning` 的原生锚定路径不挂(交给 CSS)。
4. **门禁**:`check:demos` 第⑦项「锚定自洽」——同一份门禁跑改前构建 7 / 7 失败,改后 7 / 7 通过(94 次检查,最大偏差 0px)。
   注释卫生门禁增 ⑤「调试日志」(`console.log` / `console.debug` 只禁 `src/`),自测 5 项符合期望。
5. **随改**:registry 重新生成 5 件;参考图重拍 1 张(`menubar`:默认态从「弹层关着」变成「弹层开着」,变化像素 8.35%),其余 6 张逐字节一致或容差内。

## 一、起因

V30 做目检时顺带发现:`components/menubar` 的演示里有 3 行 `console.log("[L2b-…")`(V26 的 `bcfb3a7e` 带入)。顺着查下去:
全部条目里仅有的 3 处 console 调用,查的正是「定位引擎有没有拿到场地」(`hasField`)——而 `fieldRef` 从未挂到 JSX 上。
再往外扫一遍「靠 JS 量盒子定位」的演示,子代理用「参数面板真实控件 / 字体换入 / 舞台收窄」三类刺激逐条复现,除了 menubar 另有 6 条会停旧位。

## 二、调研(都是实测,标注了的除外)

### 2.1 复现仪器

子代理写的探针(`measure.mjs`,不入库;后来改写成门禁第⑦项,见 §三):桌面 1440×900、深色、减动效,每场景一页全新加载;基线 → 刺激 → 量 → 派发合成 resize → 量 →
回退刺激 → 量。「失准」= 浮层 / 指示条的实际位置与「按演示自己的定位公式逐字复刻的期望位置」之差(指示条 = 与活动项沿轴的位置差与长度差取大)。

三类刺激:
- **a 参数面板**:点一个未选中的分段按钮 / 把一根滑杆推到另一端(真实控件路径,走 store → 重渲染);
- **b 字体换入**:注入一段 `!important` 的字体 / 字号(模拟字体加载后标签宽度变化;演示自己的 `<style>` 在 body 里,晚于 head 的注入样式,所以必须 `!important`);
- **c 舞台收窄**:给 `.demo-stage` 加内联 `width`(600–700px),不触发窗口 resize。

### 2.2 改前 / 改后(同一份探针;改前 = V29 源码的构建,改后 = 本波的构建)

| 条目 | 场景 | 刺激 | 改前:刺激前 | **改前:刺激后** | 改后:刺激后 |
|---|---|---|---|---|---|
| `components/tabs` | 参数面板 | 位置 顶部 → 左侧 | 0 | **12** | 0 |
| `components/tabs` | 字体换入 | — | 0 | **12** | 0 |
| `motion/tab-panel-shift` | 字体换入 | — | 0 | **6** | 0 |
| `layout/anchor-positioning` | 字体换入 | — | 1 | **43** | 1 |
| `layout/anchor-positioning` | 舞台收窄 | 700px | 1 | **143** | 1 |
| `components/popover` | 字体换入 | — | 1 | **20** | 1 |
| `components/popover` | 舞台收窄 | 700px | 1 | **170** | 1 |
| `components/popconfirm` | 字体换入 | — | 1 | **12** | 1 |
| `components/popconfirm` | 舞台收窄 | 700px | 1 | **53** | 1 |
| `components/context-menu` | 舞台收窄 | 600px | 0 | **40.27** | 1 |
| `components/menubar` | 三个场景 | — | **286.4** | 205–286 | 1 |

单位 px。没有列出的格都是 0 或 1。表里的「1」是仪器常数:探针复刻期望坐标时不含一个边框,改前改后同值,不是缺陷。
`menubar` 的 286.4 是弹层停在场地左上角(从未被定位)时与「锚在触发项正下方」的距离,三个场景同值。完整的 21 行(含「派发 resize 后」「回退后」两列)在 `evidence.json`。

各条的读码结论:
- `tabs` / `tab-panel-shift`:指示条位置在 `useEffect([active, position, type])` 里读 `offsetLeft` / `offsetWidth`,没有 resize 监听。
  参数面板那一格(位置 顶部 → 左侧)改前差 12px 的机制是**推断**(子代理读码):切换后 store 重渲染,`<style>` 里的纵向规则有一帧还没对上,副作用读到了旧几何。
- `anchor-positioning`:JS 回退路径的坐标在 `useEffect([native, open, area, offset, tryFallback])` 里算,没有 resize 监听;原生锚定(Edge 支持 `anchor-name`)不受影响,探针只把 `CSS.supports` 的 `anchor-name` 查询改成 false 逼它走回退路径。
- `popover` / `popconfirm` / `context-menu` / `menubar`:有 `window` resize 监听,所以「派发 resize 后」都回到 1(表里没列的那一列);缺的是 resize 之外的布局变化。
- `menubar`:`compute()` 第一行 `const field = fieldRef.current` → `if (!field || …) return;`;JSX 里 `<div className="mb-field" data-orientation=…>` 没有 `ref`。
  弹层 `data-open={pos ? "true" : "false"}`,而 `pos` 只在 `compute()` 末尾 `setPos`——所以 `pos` 恒为 `null`、弹层恒为关。
  核过历史(`git log -S'ref={fieldRef}'` 对这个文件零命中;逐版看首个提交 `c07e8a58`,2026-12-12):`fieldRef` 的声明、入口处的提前返回、`data-open` 以 `pos` 为条件,从入库第一天起就是现在这样。

### 2.3 改前构建上亲眼看的

`F:\…\Temp\v31-shots-before\components__menubar__before__1440x900__open.png`:菜单条「文件 File ▾」高亮(`aria-expanded="true"`),下面没有子菜单;右侧徽标
「方向判定:悬停层未择来…」「上次动作:— / 上次关闭:—」;控制台 4 行 `[L2b-fx]` / `[L2b-compute]`。
改后(`…v31-shots-after\components__menubar__open__1440x900__open.png`):子菜单展开(新建 / 打开 / 打开最近 / 自动保存 / 导出),徽标
「在场地界内 ✓ top 51px · left 1px · 180×239(锚=触发项 文件 File 的几何)」,控制台 0 行。

## 三、改动

| 文件 | 改动 |
|---|---|
| `components/{tabs,popover,popconfirm,context-menu,menubar}/demo/Demo.tsx`、`layout/anchor-positioning/demo/Demo.tsx`、`motion/tab-panel-shift/demo/Demo.tsx` | 各加一个 `useEffect`:打开态下 `new ResizeObserver(() => 重算)`,`observe` 场地 / 锚点 / 浮层(指示条:标签轴与各标签);`typeof ResizeObserver === "undefined"` 时跳过;清理函数 `disconnect`。指示条两条多一个 `tick` 计数 state,把 RO 回调接进原有的重算副作用。`context-menu` 的依赖多一个 `subOpen`(子菜单层条件挂载)。`anchor-positioning` 只在 `!native && open` 时挂 |
| `components/menubar/demo/Demo.tsx` | `.mb-field` 补 `ref={fieldRef}`;删 3 行 `console.log("[L2b-…")` |
| `scripts/check-demos.mjs` | 增第⑦项「锚定自洽」:登记表 `ANCHORED`(7 条:类型 ink / popup、选择器、字体刺激、舞台宽度、强制重算方式),探针 `PROBE_ANCHOR_INK` / `PROBE_ANCHOR_FLOAT`,`assertAnchoring()` 在另开的全新页面上跑;原因码 `anchoring-ink-misaligned` / `anchoring-stale` / `anchoring-not-open` / `anchoring-detached` / `anchoring-harness`;控制台行与汇总 JSON 多「⑦锚定」读数;汇总多一行「⑦ 锚定自洽 — N 条 · 检查 X 次 · 最大偏差 Ypx」 |
| `scripts/check-comment-hygiene.mjs` | 增 ⑤「调试日志」:`\bconsole\.(?:log\|debug)\(` 只对 `src/` 下的文件生效(`SRC_BANS`,按文件所在根目录挂到 `BANS` 后面);汇总行的口径多一项 |
| `public/registry/{tabs,popover,popconfirm,context-menu,menubar}.json` | 重新生成(发布件新鲜度门禁会把陈旧件拦下) |
| `public/references/components/menubar.{webp,thumb.webp}` | 重拍(默认态变了) |

第⑦项的判据(写进了 `check-demos.mjs` 头注):
- **ink 型**(`tabs`、`tab-panel-shift`):指示条与活动项沿轴对齐,位置差、长度差各 ≤ 2px。五个时点各量一次:加载后、注入字体度量变化后、方向键 → 之后、→→ 之后、← 之后、←←(切回)之后,再加字体恢复后。
- **popup 型**(`anchor-positioning`、`popover`、`popconfirm`、`context-menu`、`menubar`):每一轮「刺激后量一次 → 用演示自己的重算路径强制重算 → 再量一次」,两次位置差 ≤ 2px;
  另判浮层可见(display / visibility / opacity ≥ 0.9 / 尺寸 > 1)、加载后与全部恢复后浮层与锚点的盒间距 ≤ 48px、全部恢复后与加载后位置相同。四轮:字体度量变化后、字体恢复后、舞台收窄后、舞台恢复后。
  强制重算:有 `window` resize 监听的派发一次合成 `resize`;`anchor-positioning` 没有,把「偏移 offset」滑杆推到另一端再拨回来。
- 判据不复刻定位公式——只问「强制重算前后位置是否一致」,所以演示改了定位算法也不用改门禁。
- `anchoring-harness`:登记的选择器找不到元素,或页面打不开——单列原因码,不并入 `harness-error`(那是测量仪器故障,会触发整条重测与熔断)。

## 四、验证

### 4.1 门禁第⑦项跑两份构建

| 构建 | 结果 | 原因码 |
|---|---|---|
| 改前(V29 源码) | **7 / 7 失败** | `tabs` 指示条长度差 12px、`tab-panel-shift` 6px(`anchoring-ink-misaligned`);`anchor-positioning` 42px、`popover` 19px、`popconfirm` 11px、`context-menu` 39.27px(`anchoring-stale`);`menubar` 浮层不可见(`anchoring-not-open`) |
| 改后(本波) | **7 / 7 通过** | 94 次检查,最大偏差 0px |

同一个门禁脚本(`scripts/check-demos.mjs`,只换 `--dist`)。这就是第⑦项的变异自测:7 种真实缺陷各被对应的原因码逮住,修完之后零命中。

### 4.2 注释卫生门禁 ⑤ 的变异自测

探针文件建了即删(`src/content/entries/components/avatar/demo/HygieneProbe.tsx`、`scripts/hygiene-probe.mjs`),每项单独跑一次门禁:

| 用例 | 期望 | 实测 |
|---|---|---|
| 对照(无探针) | PASS | PASS(531 文件,命中 0) |
| `src/` 里 `console.log(` | FAIL,指到文件与行 | FAIL:`…HygieneProbe.tsx:1 — 调试日志(…)` |
| `src/` 里 `console.debug(` | FAIL | FAIL,同上 |
| `src/` 里 `console.info(`(DemoControlBar 的录制失败诊断就是这一类) | PASS | PASS |
| `scripts/` 里 `console.log(`(门禁脚本靠它打印) | PASS | PASS |

### 4.3 其余

- 改后 7 条各跑一遍 `check:demos`(六项 + ⑦):全过;两份构建上探针全程的 console error / 未捕获异常都是 0。
- 参考图门禁(`--only` 7 条,比对模式):6 条一致(`popover` 容差内、变化像素 0.00%,其余逐字节一致),`menubar` 超阈不一致(变化像素 8.35%,包围盒 x18–825 y64–543 = 子菜单 + 右侧徽标两块)→ 重拍,双跑逐字节一致。
- `pnpm run check` 0 errors / 59 hints;`check:layout`、`check:a11y-static`、`check:hygiene` 全过。

### 4.4 全链

与 V30 共用一次全链(同一个工作树、最终源码树 `1ca756e1`;全量读数见 `out/design-study/v30/` §4.7):2026-12-27 11:08:56 – 12:45:56,**35 道全绿**,[PASS] 3882 / [FAIL] 0。
本波相关的几道:
- 全站演示 274 / 274,0 失败 0 harness-error;第⑦项「锚定自洽」7 条 · 94 次检查 · 最大偏差 0px。
- 参考图 274 / 274(273 一致、容差通过 6、过期 0)——`menubar` 重拍的那一张在链内逐字节复现;其余 6 张改动条目的参考图未变。
- 注释卫生 531 文件 0 命中(口径里多了「调试日志(仅 src)」)。
- registry 75 / 75 且 `fresh: true`(本波重新生成的 5 件与 V30 的 3 件都新鲜)。
- 类型检查 540 files,0 errors。

### 4.5 提交与部署后核对

与 V30 同一批落到 main(`1ca756e1` 本波源码,`4d22d2be` 档案)并同一次部署;部署后线上与这份构建逐文件比对 2995 / 2995 相同、线上 registry 78 / 78 相同、`check:live` 614 / 614——过程与读数见 `out/design-study/v30/` §4.8。
本波相关的线上事实:`components/menubar` 页面的子菜单现在默认打开(参考图与页面同步);控制台不再有 `[L2b-…]` 日志(注释卫生门禁从这一笔起拦这一类)。

## 五、范围与测不到(如实)

1. **第⑦项只覆盖登记的 7 条**。「靠 JS 量盒子定位」的演示做过一次全量读码盘点(§六-1):另有 7 条会停旧位,没有在本波修
   (第二批已修,登记表现为 14 条——见同目录 `第二批-弹簧轨道与窄屏叠印-调研与修复.md`)。
2. **刺激是模拟的**:字体换入靠注入 CSS,不是真等字体加载;舞台收窄靠内联宽度,不是真改视口跨过 1280(那会从双栏变单栏,同时触发窗口 resize)。
   两条路径各自还会触发什么,只覆盖了「不触发重算」的那一类。
3. **popup 型判的是自洽,不是正确**:「强制重算前后位置一致」说明演示没有停旧位,不说明它自己的定位公式是对的——公式对不对仍靠条目里的徽标读数与参考图。
4. **`anchor-positioning` 只测 JS 回退路径**(把 `CSS.supports` 的 `anchor-name` 查询改成 false);原生锚定路径交给 CSS,不在判法里。
5. **只测桌面 1440×900、深色、减动效**。窄屏档(舞台 294–818 宽)下这 7 条的定位没有单独看过,由既有三档 axe 门禁的舞台判法兜着。

## 六、遗留

1. **「靠 JS 量盒子定位」的演示全量盘点已做(读码,未运行验证),另 7 条会停旧位**——同目录 `几何定位演示盘点.md`:274 个 `Demo.tsx` 里 76 个含几何 API,
   「读几何 → 定位元素」15 条(含本波已修 7 条);另 7 条的「停旧位 = 是」:弹簧轨道 5 条(`motion/motion-spring`、`motion/swiftui-spring`、`motion/damping-craft`、
   `motion/inertia-gesture`、`motion/smooth-craft` 的 B 轨——折返墙 `limit` 在首发时量一次缓存进 ref,轨宽变了不重测,球停在旧终点或溢出轨道)、
   `motion/slot-spring`(胶囊宽度与位置只在参数变化时重算)、`components/pill-morph-tabs`(RO 只盯 `.pm-list`,字体换入只改各标签宽、不改列表盒,胶囊停旧位直到下一次点击);
   `components/minimap` 推测(轨高变化时缩略块与视口框停旧);另有 7 条已有逐标签 RO(`gooey-tabs`、`magic-line`、`stretchy-indicator`、`underline-draw` 等),无风险。
   **ref 声明了却没挂上的:全仓无**(menubar 那一处已修)。~~下一波:这 7 条逐条先复现再修,并把第⑦项的登记表扩到它们(弹簧轨道要新增一型判据:收窄舞台后球不得出轨)。~~
   **已在第二批做完**(同目录 `第二批-弹簧轨道与窄屏叠印-调研与修复.md`):7 条各挂 ResizeObserver,第⑦项增 track 型,同一份门禁跑改前构建 7 / 14 失败、改后 14 / 14 通过;`minimap` 的推测实测没有复现,未改。
   盘点顺带记下两处渲染期读几何(`gooey-tabs` / `pill-morph-tabs` 渲染期读 `offset*`,`dataviz-tooltip-legend` 渲染期读 `clientWidth`):不构成停旧位,属布局抖动反模式,另立改进项。
2. `tabs` / `tab-panel-shift` 切换位置(顶部 → 左侧)时那一帧的几何竞争(§2.2 的推断):RO 把它兜住了,但机制没有单独证实。
3. 演示「核心交互是否可用」目前只有这 14 条有判法(menubar 的子菜单打不开存在了这么久,没有任何门禁看到)。其余条目的核心交互(打开 / 切换 / 拖拽)没有逐条的断言。
