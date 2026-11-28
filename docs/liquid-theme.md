# Liquid Theme Reveal(液体主题切换)· 接入说明

可复用模块:`src/lib/liquid-theme/`(零依赖;React + TypeScript + CSS + SVG + Web Audio API,均为浏览器原生能力)。

- 条目页(完整调用示例):`/uiux-atlas/motion/theme-liquid-reveal/`
- 技术依据:`out/design-study/20a-theme-liquid-spike.md`(S3 逐帧改 d / S5 滤镜不可挂过渡伪元素 / S8 二次点击与 resize / S9 快照对齐与捕获成本 / S10 手势内音频)

## 模块分层与职责

| 文件 | 导出 | 职责 |
| --- | --- | --- |
| `types.ts` | 全部公共类型 | `LiquidPhase` / `LiquidRevealOptions` / `LiquidSoundAdapter` / … |
| `reveal.ts` | `createLiquidReveal(options)` | 框架无关核心:视图过渡真揭示、联合轮廓逐帧计算、单一 rAF、阶段/进度/结束事件、临时层与监听器清理 |
| `sound.ts` | `createLiquidSound(options)`、`LIQUID_SOUND_STORAGE_KEY` | Web Audio 本地合成四阶段音效;设置持久化(localStorage `atlas-sound`);AudioContext 模块单例;音量控制;可观测 stats |
| `useLiquidTheme.ts` | `useLiquidTheme(options)` | React 绑定:受控主题状态 + 变更回调、时长配置、主题作用域、音效接入 |
| `index.ts` | 桶出口 | `import { useLiquidTheme, createLiquidReveal, createLiquidSound } from "@/lib/liquid-theme"` |

动画与音效**共用实际进度**(reveal 的阶段事件喂给 sound 的 `onPhase`),但职责分离:调用方可以只用动画(`sound: false`),也可以通过 `sound.adapter` 接自己的音效系统。

## 核心 API

### `createLiquidReveal(options: LiquidRevealOptions): LiquidReveal`

```ts
const reveal = createLiquidReveal({
  applyTheme: (theme) => el.setAttribute("data-theme", theme), // 在过渡 updateCallback 内同步调用
  themes: ["dark", "light"],        // 默认 ["dark","light"];方向语义据此推导
  duration: 1600,                   // ms;prefers-reduced-motion / 无 VT 环境 → 视作 0 直切
  region: () => ({ x, y, width, height }),   // 填充区域(视口坐标);默认整个视口
  origin: () => ({ x, y }),         // 液体起点;默认区域顶边中点
  tuning: { sway: 10, columnWidth: 7, waveAmp: 8, droplets: 4, splash: 7 },
  debounceMs: 200,                  // 二次点击防抖;窗口外点击 = 即时收尾
  hooks: { onPhase, onProgress, onEnd },     // 阶段/进度/结束(调试与业务钩子)
});
reveal.start("dark", { x, y });     // 发起切换;active 时窗口内忽略、窗口外即时收尾
reveal.skip("interrupted");         // 显式即时收尾(主题已提交,不播收尾声)
reveal.destroy();                   // 卸载:动画帧/临时节点/监听器全部清理
```

阶段事件:`pour`(点击手势内同步发出)→ `splash`(液柱落底)→ `rise`(液面上涨,音效流水在此启动)→ `finish`(完成;RM/直切路径只发这一个)。`onEnd` 的 `reason`:`completed | interrupted | external-skip | reduced-motion | unsupported | destroyed`。

### `createLiquidSound(options?: LiquidSoundOptions): LiquidSoundEngine`

```ts
const sound = createLiquidSound({ storageKey: "atlas-sound" }); // 站点级同一份设置
sound.settings;                    // { enabled: false, volume: 0.7 } 默认关
sound.setEnabled(true);            // 持久化;false 即停声
sound.setVolume(0.5);              // 持久化;0 视同静音(不调度)
sound.onPhase({ phase: "pour", direction: "to-dark", instant: false, runId: 1 }); // 适配接口
sound.preview("rise", "to-light"); // 试听(bounded;上涨段 1.4s 自动停)
sound.stats;                       // 可观测统计(contextCreations / phasePlays / flowDisconnects / finishPlays…)
```

四阶段合成:流出=短促滴落/倾倒、落底=轻微水花、上涨=低音量连续流水(LFO 滤频)、完成=柔和短钟;切深色整组 ×0.78 偏低沉,切浅色 ×1.26 偏清亮。所有音频在点击手势链路内创建/恢复 AudioContext,从不自动播放;页面隐藏/卸载即停声断连;音频不可用或解锁失败时静默,主题切换不受影响。

### `useLiquidTheme(options): UseLiquidThemeResult`(React)

```tsx
const stageRef = useRef<HTMLDivElement>(null);
const btnRef = useRef<HTMLButtonElement>(null);
const [theme, setTheme] = useState<ThemeName>("dark");
const { active, toggle, switchTo, sound } = useLiquidTheme({
  theme,                            // 受控状态(单一事实来源)
  onThemeChange: setTheme,          // 与 DOM 应用同帧同步(动画期不回闪旧主题)
  scopeRef: stageRef,               // 主题作用域:data-fx-theme 落点 + 默认填充区域
  originRef: btnRef,                // 液体起点(通常 = 切换按钮)
  duration: 1600,                   // 可配置动画时长
  sound: { storageKey: "atlas-sound" }, // 默认内置引擎;false = 无音效;{ adapter } = 自定义
  tuning: { sway: 10, waveAmp: 8 },
});
<button ref={btnRef} onClick={(e) => toggle(e.currentTarget)}>切换</button>;
```

`applyTheme` 缺省把 `data-fx-theme` 落到 `scopeRef` 元素;传入自定义函数可完全接管(如整站 `document.documentElement.dataset.theme`)。逐帧进度只走 `hooks.onProgress` 回调,**不进 React 渲染路径**;`active` 仅在开始/结束时变化。

## 完整调用示例

条目页演示 `src/content/entries/motion/theme-liquid-reveal/demo/Demo.tsx` 就是完整样版:舞台内一小页界面(卡片、文字、表单控件、图表),受控主题 + 作用域变量 + 音效条(开关/音量/四阶段试听)。要点:

- 舞台主题令牌只作用于舞台(`.lqr-stage` 定义 `--lq-*` 组,`[data-fx-theme="light"]` 覆写;值取站点 design-spec §2.1 深/浅两套原值,不动站点主题);
- `data-fx-stage` / `data-fx-toggle` / `data-fx-duration`(= 实际动画毫秒;reduced 下为 "0")按演示契约落在舞台根与按钮上。

## 站点接入(uiux-atlas)

站点自身把本模块接进了全站明暗切换与页脚音效区(全站首个音效系统;接入前站内无音效系统,如实说明):

- **页头切换钮**(`src/layouts/Base.astro` 主题段):`[data-theme-toggle]` 点击 → `createLiquidReveal`(`@/lib/liquid-theme`)发起视图过渡真揭示,液体从按钮下方流出覆盖视口。`applyTheme` 与旧直切逐行同构:`document.documentElement.dataset.theme` → `localStorage("atlas-theme")` → `syncThemeUi()`(aria-pressed + theme-color 双 meta)——首屏防闪烁 BeforePaint 脚本、持久化键、图标随主题换显、键盘操作全部保留,语义零回归。液体起点 = 按钮实际中心(`getBoundingClientRect`,页头 sticky 滚动后仍正确);填充范围 = 当前视口;时长 1600ms;降级链 = 无 `startViewTransition` / `prefers-reduced-motion` / 时长 0 → 直切(RM 且音效开时只给简短反馈)。
- **模块动态导入**:Base 脚本对 liquid-theme 用 `await import()` 懒加载(首次交互才拉取 chunk、创建引擎)——AudioContext 本就要求手势链路,且避免给全站首屏脚本增加静态依赖(静态 import 曾使脚本执行时序后移,light 首页 hero 带出现 ±1 光栅噪声,HEAD 版本 A/B 实测复现/消除);类型经 `import type` 引入,运行时零开销。
- **重复点击语义(站点)**:动画进行中再次点击 → 先 `reveal.skip("interrupted")`(流水声停止、不播收尾声、主题已提交),再从新状态发起下一次切换——连点两次回到原主题、状态一致、不锁死(spike S8「活跃则先 skip 再启动」纪律;为此模块的 ready/finished 迟到回调带 runId 守卫,陈旧回调不会拆掉新 run)。窗口变化 / 进入后台由模块监听即时收尾。
- **页脚「切换音效」区**(Base.astro 页脚 + `global.css` `.site-footer-sound`):开关、音量滑杆与四阶段试听(流出/落底/上涨/完成),全部带可见 label,双语词条在 `src/i18n/ui.ts` 的 `footer.sound*`;默认关闭,设置持久化 `localStorage("atlas-sound")`;引擎 = 同一个 `createLiquidSound` 实例,页头切换的阶段事件直接喂给它;试听方向取「下一次切换」的方向,与真实切换听感一致。引擎未就绪(首次交互前)时,页脚 UI 以 localStorage 同键读数渲染(引擎为该键唯一写者)。
- **可观测调试句柄**:站点页暴露 `window.__atlasLiquidFx = { duration, events, end, reveal, sound }`(与 demo 的 `__liquidFx` 同方法论;首次交互后可用),`scripts/check-theme-fx.mjs` 的「站点液体切换」断言组据此做可观测断言(中间帧补丁对比、AudioContext 计数、阶段事件序、中断清理等)。
- **check:visual 基线说明(home-light / en-home-light 重建原因)**:① 页脚「切换音效」区使页面增高,而 light 主题的环境光晕 `--bg-wash` 三盏灯按 body 高度的百分比定位(`global.css:315-317`,如 `at 55% 114%`),页高变化使整个 wash 场 ±1 通道偏移(light 页大面积 ±1;dark 无 wash 不受影响)——站点 §2.1 设计与页脚增高的必然交互;② 新增条目使 bento count-up 数据漂移(223→224 条目、132→133 全参数化,~409px=0.032%,单独在 0.1% 阈值内)。基线按「同构建连跑两次逐字节一致」纪律重建。
- **如实边界**:条目 demo 页上同时存在站点引擎(Base 脚本)与 demo 引擎(React 岛屿)两个实例——两者共用同一份 `atlas-sound` 存储、也共享**同一个 AudioContext(sound.ts 模块级单例:先到的引擎创建,后到的复用;dispose 只断开自己的 master,不 close 共享上下文)**,但同页内一侧改设置另一侧要到下次加载才刷新(同文档无跨实例通知;互不重复播放,各自只播自己的 run,各自有独立 master gain)。

预览与本地运行:

```bash
cd uiux-atlas
pnpm run dev            # 开发预览:http://localhost:4321/uiux-atlas/(任意页页头切换钮即为站点液体切换)
pnpm run build && pnpm run preview   # 生产构建预览
node scripts/check-theme-fx.mjs      # 门禁(含「站点液体切换」断言组;证据帧 out/theme-fx-proof/theme-liquid-reveal-site-*.png)
```

条目页完整模块演示(含舞台内独立液体切换与音效条):`http://localhost:4321/uiux-atlas/motion/theme-liquid-reveal/`。



## 双层渲染机制与支持范围(如实)

本模块的「两层」由 **View Transitions 快照**承载:旧主题快照垫底、新主题快照被动态 SVG clipPath 裁剪作揭示层。这带来自动保证:两层尺寸/位置/滚动位置/sticky·fixed 元素**逐像素对齐**(S9 实测);业务事件零重复绑定;揭示层不进键盘焦点与无障碍阅读顺序;表单内容与业务状态保持(真 DOM,不克隆);结束/中断/卸载移除全部临时层与监听器。

**快照 = 捕获瞬间的像素,不是可重绘的另一主题**。支持范围如实标注:

| 内容 | 揭示层(快照)行为 |
| --- | --- |
| 文本/盒模型/边框/常规 CSS | 正常:捕获即新主题样式,裁剪内逐帧显新 |
| `<canvas>` 2D / WebGL | 捕获**该瞬间已绘制的像素**;过渡期间揭示层里是静态像,不会自动重绘出「另一主题」的画面(切完揭除临时层后,画布回到活 DOM 继续正常绘制) |
| `<video>` | 快照为捕获帧的静态像;声音继续在活 DOM 播放,画面揭示完成后恢复活动渲染 |
| Shadow DOM | 开放/闭合 shadow 内容都在快照像素内正常呈现(快照是渲染结果);但闭合 shadow 内的运行期变化同样不会在揭示层内实时反映 |
| `backdrop-filter` 等合成器效果 | 按捕获瞬间的合成结果呈现;动画期间不实时重算 |

需要「揭示层内实时重绘另一主题」的场景(如动画中的 Canvas 演示)应改用双层渲染方案(真实 DOM 两份 + 手动同步)——本模块不做该方案,也不宣称快照能替代它。

## 降级与状态纪律

- 无 `document.startViewTransition`(旧 Firefox)→ 直接 `applyTheme`(站点已有 `@view-transition` 渐进增强先例);
- `prefers-reduced-motion: reduce` → 直切,时长视作 0(演示契约:`data-fx-duration` 同步为 0);音效开时只给简短反馈;
- 运行中 resize → 浏览器自动跳过(S8)+ 模块主动 `skip()`;滚动不被阻塞;进入后台 → 即时收尾 + 停声;
- 重复点击 → 防抖窗口内忽略;窗口外即时收尾(主题已提交,不停半途);
- 结束 / 中断 / 卸载三条路径都清理:rAF 帧、守护动画、临时 style/svg 节点、resize/visibilitychange/RM 监听、音效链路断连。

## 主题持久化与首屏恢复

主题状态的持久化属于调用方(受控状态),模块不私存主题。站点既有模式(条目 demo 即按此接入):`localStorage("atlas-theme")` + `Base.astro` 头部 BeforePaint 内联脚本在首帧前设 `document.documentElement.dataset.theme`,刷新不闪现错误主题;demo 舞台挂载后把受控主题对齐到站点主题,刷新后舞台不再回落默认值。应用接入时照搬同一模式即可(持久化键自选,音效设置键固定为 `atlas-sound`)。

## 本地运行

```bash
cd uiux-atlas
pnpm install
pnpm run dev            # 开发:http://localhost:4321/uiux-atlas/motion/theme-liquid-reveal/
pnpm run build          # 生产构建
pnpm run preview        # 预览 dist:http://localhost:4321/uiux-atlas/
node scripts/check-theme-fx.mjs   # 动效实证门禁(需系统 Edge;证据帧落 out/theme-fx-proof/)
```

门禁除既有逐条实拍断言(效果在画/主题翻转/RM 瞬时)外,本条目另有模块级断言组(可观测钩子,不靠听):音效关闭时点击不创建 AudioContext;开启后四阶段事件按序各触发一次且音效逐段播放;动画中途中断时不触发收尾、流水声停止(节点断开,`flowDisconnects ≥ 1`)。

## 已知限制

- 需要 View Transitions L1;不支持的浏览器直切(功能不缺失,动画缺失);
- 揭示层是静态快照——Canvas/WebGL/视频在揭示层内不会实时重绘(见上表);
- root 快照捕获一次的主线程成本 ≈ 57–94ms(最长条目页,S9 实测);动画帧不受影响;
- 音效合成参数(频率/包络)是设计值,未经用户听感测试;方向明暗差(×0.78/×1.26)是统一风格内的设计取舍。
