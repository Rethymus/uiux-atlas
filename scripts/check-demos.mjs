// 演示可用性门禁(check:demos):一条条目的演示必须真的能用,而不只是页面存在。
//
// 用法:
//   node scripts/check-demos.mjs <条目id...>   逐条检查(条目 id 形如 styles/glassmorphism);
//                                               任一条目任一断言失败 → exit 1
//   node scripts/check-demos.mjs --all         检查全部条目,并与 out/demo-gate-baseline.json 比对:
//                                               只对「相对基线新增的失败」exit 1(基线里有、本次不再失败
//                                               的只报告不判败);基线文件不存在 → 写出基线并 exit 0
//                                               (失败明细照常打印;重建基线 = 删除该文件后重跑 --all)
//   可选:--dist <目录>(默认 dist)        --out <目录>(证据帧目录,默认 out/demo-gate-proof)
//        --baseline <文件>(默认 out/demo-gate-baseline.json)
//        --proof all(通过条目也落证据帧;默认只给失败条目落帧)
//   参数用法错误 exit 2;Edge 缺失默认 exit 1 + 安装指引,ATLAS_ALLOW_NO_BROWSER=1 → SKIP exit 0
//   (沿用 check:visual 约定);门禁自身故障(harness-error,如截图超时)任何模式都 exit 1,
//   且绝不写进基线——「没测成」不许被基线吞掉。
//
// 每条条目页(默认语言 zh 页;桌面 1440×900@1x;dark;默认 emulate prefers-reduced-motion:reduce)六项断言:
//   对 10 条纯动态条目(V25 起:原 9 条 + motion/overlay-entrance),⑤ 改为 normal-motion/phase-aware recipe:临时切 no-preference 并重载,
//   通过真实 UI 验证动画时长、阶段、状态或计算样式,再切回 reduce 继续⑥;不使用无关终态像素变化。
//   ① 页面无 console error 与未捕获异常 —— page.on("console")(type === "error")+
//      page.on("pageerror"),监听先于导航挂上,整条会话(含交互)全程收集;
//   ② 演示岛屿已完成水合 —— 信号见下方「水合信号(实测)」;
//   ③ 演示舞台存在 —— .demo-stage-wrap .demo-stage 至少 1 个且布局盒宽高 > 0;
//   ④ 参数面板至少一个控件 —— .param-panel 内 input/select/textarea/button/summary/[tabindex] 至少 1 个;
//   ⑤ 交互性 —— 改动第一个滑杆/数值控件的值后,演示舞台区域的截图在 600ms 内有变化:以合成器
//      交换的帧为准(见下方「测量仪器」),改值后舞台上屏的第一帧与改值前最后一帧在舞台区域
//      有像素差,且该帧的交换时刻距改值 ≤ 600ms;改值前舞台必须已静止(静置窗内相邻上屏帧无像素差);
//   ⑥ 键盘 —— Tab 能把焦点送进参数面板控件(从页面初始焦点态起按真实 Tab 键,焦点落在
//      .param-panel 内的一个「控件」上即算到达;面板容器自己被聚焦不算,见 PROBE_ACTIVE 注释),
//      且该控件有可见焦点环:落点周边区域内出现与「无焦点参考帧」有像素差的上屏帧,
//      且落点 :focus-visible 为真。
//   ⑦ 锚定自洽(2026-12-27,V31)—— 只对 ANCHORED 里登记的条目(靠 JS 量盒子定位的演示:指示条 / 气泡 /
//      菜单 / 浮层 / 沿轨道运动的活动件),在另开的全新页面上跑,不与 ⑤⑥ 共用状态。判据分三型:
//      ink 型(指示条):指示条与活动项沿轴对齐(位置差、长度差各 ≤ 2px;inset = 指示条相对活动项的缩进,
//        胶囊三片那种比标签四周各缩几像素的也要对得上)。五个时点各量一次:加载后、注入字体度量变化后、
//        方向键连切两次、切回之后。
//      popup 型(气泡 / 菜单 / 浮层):「强制重算前后位置不变」——刺激之后量一次,再用演示自己的重算路径
//        强制重算一次,两次的位置差 ≤ 2px;另判浮层可见、浮层与锚点的盒间距 ≤ 48px(加载后与全部恢复后)、
//        全部恢复后与加载后位置相同。刺激两种:字体度量变化(注入一段 !important 的字体 / 字号)与
//        舞台收窄(内联 width)。强制重算:有 window resize 监听的派发一次合成 resize;没有的把 offset
//        滑杆推到另一端再拨回来。
//      track 型(沿轨道运动的活动件:弹簧轨道上的球、分段控件里的胶囊):活动件不越出轨道(四边各 ≤ 2px);
//        登记了 segments 的再判「正好占一格」(宽 = 轨宽 ÷ 格数,左缘落在格线上)。三个时点各量一次:
//        加载后、舞台收窄后、舞台恢复后。默认停在轨道正中的演示登记 park(回车弹向对侧墙 / 点一次
//        「切换目标」),先把它停到一端——停在正中时轨变窄也看不出停旧位。
//      来由:第一批 7 条里,字体换入 / 容器变宽之后指示条与气泡停在旧位(实测 6–170px),menubar 的弹层
//        因为 fieldRef 从未挂上而从未打开过——六项断言一条都没看到(⑤ 只改第一个滑杆看舞台变不变)。
//        第二批 7 条(全量盘点带出):折返墙 / 终点在首发时量一次缓存进 ref,舞台收窄后球越出轨道
//        (实测 105–242px,inertia-gesture 的球整个掉到舞台左缘之外);分段控件的胶囊比新格位宽 25.5px;
//        胶囊三片只盯了列表盒,字体换入后指示条长度差 6px。
//      原因码:anchoring-ink-misaligned / anchoring-stale / anchoring-not-open / anchoring-detached /
//        anchoring-off-track / anchoring-harness(登记的选择器找不到元素 = 登记表过期,或页面打不开;单列,不并入 harness-error)。
//
// ── 水合信号(实测;2026-11-30,Edg/158.0.4370.33 headless,1440×900,RM reduce,dark)──
// 探针在 document 创建时(evaluateOnNewDocument)即挂 MutationObserver,对 styles/glassmorphism、
// motion/demo-clock、color/oklch-workflow、components/button 四条逐事件记录,结论一致:
//   水合前:<astro-island> 一律带 ssr 属性(四个岛屿解析落位时 t≈46~244ms,ssr=true);
//          演示岛屿(.demo-stage-wrap astro-island,即 DemoHost)此时是空壳(childElementCount=0、
//          innerHTML 长度 0)——DemoHost 在懒加载的 Demo 模块 resolve 前返回 null
//          (src/components/DemoHost.tsx:25,41-42),SSR HTML 里也没有舞台;
//          右栏 WorkbenchPanel 岛屿的 .param-panel 是 SSR 直出(t≈238ms 即有 18178 字节子树),
//          所以「面板存在」不是水合信号。
//   水合完成:岛屿自身的 hydrate() 在 await this.hydrator(...) 返回后执行
//          this.removeAttribute("ssr") 并派发 astro:hydrate(astro-island 自定义元素定义内联在每页
//          HTML 里;DOMContentLoaded≈378~623ms 之后,t≈591~668ms)。四个岛屿逐个观察到
//          ssr-attr-change(oldValue=""→移除)与 astro:hydrate 事件同拍出现。ssr 是唯一随水合增删的
//          属性(client/component-url/component-export/props/opts/renderer-url/uid 水合前后不变;
//          await-children 水合后仍在)。
//   演示岛屿挂载:.demo-stage 在其 ssr 移除之后 27~73ms 出现(动态 import Demo chunk + effect + 渲染)。
//   另测到 React 内部 expando(__reactFiber$…/__reactProps$…)水合后才出现在节点上——随 React
//   版本变的实现细节,不选它。
// 选定信号(两个都用,缺一不可):
//   (a) 岛屿不带 ssr 属性 —— 框架级「hydrate() 已返回」标记,对 SSR 直出的面板岛屿同样适用;
//   (b) 演示岛屿内已挂载 .demo-stage —— 功能级「Demo chunk 已加载并渲染」;它只可能由客户端
//       产生(dist 225 个 zh 条目页静态核对:首个 astro-island 的 component-url 均为 DemoHost
//       且 SSR 内层长度为 0),比 (a) 晚几十毫秒,单看 (a) 会把「水合了但 Demo 没挂上」误判成功。
// 面板岛屿(.param-panel 所在 astro-island)同样等到 ssr 移除才算就绪(否则 ⑤⑥ 会在未水合的
// 面板上失败,归因失真);面板岛屿超时记 panel-island-not-hydrated。
//
// ── ⑤ 的刺激(stimulus)选取与改值方式 ──
//   条件顺序(都在 .param-panel 内,DOM 序取第一个):
//     1. input[type=range] / input[type=number](ask 点名的「第一个滑杆/数值控件」)——改到离当前值
//        更远的那一端(min/max;两端都是合法 step 值,免浮点格式化歧义)。置值走原型 setter +
//        input/change 事件(与 scripts/check-demo-kit.mjs setNativeValue 同法:React 受控输入的
//        标准置值路径,直通 onChange → store.set → CSS 变量/重渲染);
//     2. 面板里没有滑杆/数值框时(全站 225 条中 48 条的参数只有 enum/color/cubicBezier,例如
//        components/button 四个 enum):退而取第一个「未被选中的带 aria-pressed 选项按钮」
//        (enum 分段钮 / 色板 swatch / 贝塞尔预设;已选中的按了不会改值,故排除)并 el.click();
//     3. 连这样的按钮也没有:第一个 input[type=color],改为其互补色(逐位取反,必不相同);
//     4. 都没有:no-value-control(无法验证,如实判败)。
//   2/3 是 ask 字面之外的补全:没有滑杆的条目若一律判败,基线会被 48 条「不是缺陷的缺陷」
//   淹没;补全后断言本身不放松(舞台仍须在 600ms 内变化),只是刺激换成了该面板实际有的控件。
//   判定配套的对照:改值前舞台必须已连续静止 STAGE_QUIET_MS(3.5s)——开屏幕流后先等一个静置窗,
//   窗内舞台像素仍在变就重新计时;累计等满 STAGE_QUIET_MAX_MS 仍静止不下来 = 舞台自己在循环,
//   之后的像素差无法归因于改值,记 stage-unstable 而不是蒙混通过。静置窗不能短:装载后自播放的
//   演示挡不住——components/ai-thinking-indicator 挂载后约 14s 的状态机在加载后 3.3/5.3/8.7/11.3/
//   12.8/13.1/14.1s 逐次改舞台(实测相邻间隔最大 3311ms),250ms 的静置窗看不见它,判定就在
//   stage-no-change / capture-latency-exceeded / 假通过之间随机;3.5s 窗下它先等到序列结束再测。
//   3.5s 大于这条实测到的最大间隔;间隔更长的自播放仍可能漏网,届时按「间隔 > 3.5s」排查。
//
// ── 测量仪器:合成器帧(CDP Page.startScreencast;⑤⑥ 共用)──
//   「屏幕上到底显示了什么、何时显示」以合成器交换的帧为准:开屏幕流(PNG 无损,收到即回 ack),
//   每帧的 metadata.timestamp 是它的交换时刻(epoch 秒)。不用 page.screenshot 做判定,两个原因(均实测):
//   · 时间:截图完成时刻混进了纯仪器开销(CDP 往返 + 整帧读回 + PNG 编码;配方里的
//     --disable-partial-raster 还让任何改动触发全视口重栅)。materials/aurora-gradient(首个滑杆
//     blur 42→120)截图完成口径 12 次采样 502~1010ms(4 次 > 600,纯抛硬币);帧时间戳口径探针 5 轮
//     首个舞台像素有变的帧在 +68~146ms 上屏(主体重栅帧 +351~596ms),门禁流程连跑 3 轮首变
//     +48~59ms;styles/glassmorphism +84~101ms,轻页面 +22~46ms。
//   · 像素:page.screenshot 对个别页面有 AA 抖动——components/ai-thinking-indicator 连拍两帧相差
//     3977~4607px、motion/smooth-craft 一次 0 一次 191px,而同时段屏幕流帧在舞台区域逐帧全同。
//     拿截图连拍当「静置稳定」或「确实变了」的依据会随机误判。
//   延迟 = 「时间戳 > 改值时刻(页内 performance.timeOrigin + performance.now())且与参考帧在舞台
//   区域有像素差」的最早一帧的 timestamp − 改值时刻。帧的 PNG 在时间戳之后才编码送达(空载实测滞后
//   150~250ms),所以「600ms 内没有变化帧」不能在固定时刻拍板:预算过后在裁剪区之外的视口角落拨一个
//   1px「哨兵」逼出一帧时间戳落在预算之后的帧,屏幕流按时间戳有序送达,它一到就说明预算内该到的帧
//   都到齐了——这时没有变化帧才是真没有。(固定 700ms 余量在机器争用时漏判过:自检里 t/console 的
//   焦点环帧偶发迟到,被误判 no-visible-focus-ring。)预算线之后还有一道「迟到线」(再 +LATE_WINDOW_MS):
//   两线之间出现的变化帧记 capture-latency-exceeded(预算内确实没有),迟到线封死仍没有才记
//   stage-no-change;两条线都靠各自的哨兵帧封口,原因码的分类因此也是确定的。
//   测量有效性自检(结论要不要作废):刺激时刻的页面时钟与门禁时钟只应差一次 CDP 往返、帧的交换时刻
//   不可能超前门禁收到它的时刻、哨兵拨下后几十毫秒内就该有帧产生——任一条差出秒级 = 环境时钟跳变
//   或合成器被饿死,这次测量记 harness-error 并换新页面整条重测一次,再作废才保留 harness-error
//   (exit 1、不入基线)。起因:一次全量跑里连续 6 条 dataviz 条目出现「首变 2747ms / 焦点环帧缺失」
//   而同样条目单跑 5 轮 30 次全过——是环境抖动,不能记到条目头上。
//   收帧窗口内不发 page.screenshot:实测它与屏幕流抢同一套采集通道,期间的变化帧不再送达
//   (aurora-gradient 的首变被推到 +583ms)。连首帧都拿不到时才回退到截图连拍(保守上界),
//   并在汇总里 WARN 计数——仪器降级不许静默。
//   证据帧 = 从屏幕流帧裁出的区域 PNG(舞台:参考帧 + 首个变化帧;焦点:无焦点参考帧 + 首个变化帧)。
//
// ── 截图与确定性 ──
//   Edge 启动 / 内置静态伺服 / 字体就绪均引用 scripts/lib/shot.mjs(R2 抽出的共享实现):
//   launchEdge(软件光栅 + 禁部分光栅 + srgb 等确定性参数)、startStaticServer(按 astro.config.mjs
//   的 base 伺服 dist)、goto networkidle0 → document.fonts.ready → 固定沉降 SETTLE_MS;
//   RM reduce 使全局 CSS 动画/过渡压到 0.01ms、闲置自动导览全停(src/lib/demo-tour.ts)。
//   回退路径仍会 page.screenshot:其 clip 是「文档坐标」(puppeteer 25 在 captureBeyondViewport:false
//   下用 visualViewport 的文档内矩形去截它;实测:传视口坐标 y=84,h=561 在 scrollY=290 时只得到
//   355px 高),故 clip 一律用 getBoundingClientRect + scrollY 换算并取整;并开 optimizeForSpeed
//   (PNG 编码是纯仪器开销:同一帧默认编码 294~585ms,fast 档 150~259ms,同样无损)。
//
// ── 证据与基线 ──
//   证据帧:out/demo-gate-proof/<分类>/<slug>/{stage-rest,stage-after-change,focus-after,
//   focus-before}.png(默认只落失败条目;--proof all 全落),汇总 out/demo-gate-proof/
//   demo-gate-summary.json(--all 时写出,含每条的实测数字:Tab 次数、diff 像素、延迟、刺激种类)。
//   基线:out/demo-gate-baseline.json = { version, generatedAt, entries, failures:{ id: [原因码…] } };
//   「新增失败」= 某条目本次失败而基线里没有它,或本次原因码里有基线没记过的码。
//
// 零新增依赖:仅 devDependencies 已有的 puppeteer-core + pngjs(pngjs 直接用于屏幕流帧的区域像素差;
// 其余经 shot.mjs 间接使用)。
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PNG } from "pngjs";
import {
  DESKTOP_VIEWPORT,
  NAV_TIMEOUT_MS,
  NO_BROWSER_GUIDANCE,
  MainDocStatusError,
  closeEdge,
  comparePng,
  doubleRaf,
  findEdgeExecutable,
  gotoAndSettle,
  launchEdge,
  readConfigBase,
  sleep,
  startStaticServer,
} from "./lib/shot.mjs";
import { getDemoRecipe } from "./lib/demo-recipes.mjs";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, "..");
const TAG = "check-demos";

// ── 判定常量(写死,无放宽旗标)──
const THEME = "dark";
const HYDRATE_TIMEOUT_MS = 20_000; // 等岛屿水合的上限(实测正常 < 100ms)
const STAGE_CHANGE_BUDGET_MS = 600; // ⑤:改值后舞台像素必须在 600ms 内有变化(ask 点名;帧时间戳口径)
const FRAME_TAP_FIRST_TIMEOUT_MS = 3_000; // 等屏幕流首帧(参考帧)的上限
const STAGE_QUIET_MS = 3_500; // ⑤ 改值前舞台必须连续静止这么久(> 实测最大自变化间隔 3311ms,见文件头)
const STAGE_QUIET_MAX_MS = 25_000; // ⑤ 最多等舞台静止多久(等不下来 = 舞台自己在循环 → stage-unstable)
const FRAME_TAP_REST_MS = 150; // ⑥ 焦点环取证的静置窗(落点周边区域)
const SENTINEL_MARGIN_MS = 80; // 预算(600ms)过后再等这么久才拨哨兵,保证哨兵帧的时间戳确实落在预算之后
const SENTINEL_WAIT_MS = 5_000; // 拨了哨兵之后最多等「线后的帧」多久(等不到 = 仪器异常,WARN 计数)
const LATE_WINDOW_MS = 650; // 迟到窗:预算后再观察到 600+650ms,把「预算后才变」与「迟迟不变」分开记原因码
const CLOCK_SANE_MS = 300; // 页面时钟/帧时间戳与门禁时钟的容许偏差(超出 = 环境时钟跳变,测量作废)
const COMPOSITOR_LAG_LIMIT_MS = 600; // 哨兵拨下后多久之内必须有帧产生(超出 = 合成器被饿死,测量作废)
const MAX_TAB_PRESSES = 200; // ⑥:Tab 上限(探针实测到达面板需 21~26 次)
const FOCUS_CLIP_MARGIN_PX = 8; // 焦点帧裁剪外扩:全站焦点环 2px + offset ≤3px,拇指环外扩 4px
const STAGE_TOP_GAP_PX = 24; // 舞台滚动到吸顶页头之下留的空隙
const SETTLE_FRAME_CAP_MS = 250; // 双 rAF 等待的封顶(页面 rAF 被卡时不去吃 600ms 预算)
const ANCHOR_TOL_PX = 2; // ⑦:对齐 / 强制重算前后 / 恢复后的位置差容差(边框与亚像素)
const ANCHOR_GAP_PX = 48; // ⑦:浮层与锚点的盒间距上限(默认 offset 8、GAP 2,翻转后仍是 offset)
const ANCHOR_SETTLE_MS = 350; // ⑦:刺激 / 重算之后等 ResizeObserver 回调 → React 提交 → 重绘
const BASELINE_VERSION = 1;
const SUMMARY_FILE = "demo-gate-summary.json";
const FRAME_FILES = {
  stageRest: "stage-rest",
  stageAfterChange: "stage-after-change",
  focusAfter: "focus-after",
  focusBefore: "focus-before",
};
// 同一原因码连续命中达阈值 → 判为整体性故障(门禁坏了 / 构建产物整体坏了),中止余下条目并 exit 1
const STREAK_ABORT = {
  "harness-error": 5,
  "load-failed": 10,
  "demo-island-not-hydrated": 10,
  "panel-island-not-hydrated": 10,
};

const truncate = (s, n = 240) => (s.length > n ? `${s.slice(0, n)}…` : s);
/** 测量仪器(屏幕流)的健康计数:仪器降级不许静默,汇总时打印 */
const instrument = { tapInvalid: 0, sentinelMiss: 0, ackFailures: 0, focusFallbackScroll: 0, focusFallbackDegraded: 0, retried: 0 };

/** 条目级中止:原因已记录,后续步骤不再执行(不是门禁故障) */
class EntryStop extends Error {}

// ── 页面内探针(经 page.evaluate 序列化执行,须自包含,不得引用 Node 侧变量)──
const PROBE_HYDRATION = () => {
  const demoIsland = document.querySelector(".demo-stage-wrap astro-island");
  const panel = document.querySelector(".param-panel");
  const panelIsland = panel ? panel.closest("astro-island") : null;
  const demoSsr = demoIsland ? demoIsland.hasAttribute("ssr") : null;
  const panelSsr = panelIsland ? panelIsland.hasAttribute("ssr") : null;
  const stageMounted = demoIsland ? !!demoIsland.querySelector(".demo-stage") : false;
  return {
    demoIsland: !!demoIsland,
    demoSsr,
    stageMounted,
    panelIsland: !!panelIsland,
    panelSsr,
    demoOk: !!demoIsland && demoSsr === false && stageMounted,
    panelOk: !!panelIsland && panelSsr === false,
  };
};

const PROBE_FACTS = () => {
  const CONTROL = "input, select, textarea, button, summary, [tabindex]";
  const stage = document.querySelector(".demo-stage-wrap .demo-stage");
  const sr = stage ? stage.getBoundingClientRect() : null;
  const panel = document.querySelector(".param-panel");
  const controls = panel ? Array.from(panel.querySelectorAll(CONTROL)) : [];
  const controlTypes = {};
  for (const el of controls) {
    const t = el.getAttribute("type");
    const key = el.tagName.toLowerCase() + (t ? `[type=${t}]` : "");
    controlTypes[key] = (controlTypes[key] ?? 0) + 1;
  }
  return {
    stageCount: document.querySelectorAll(".demo-stage-wrap .demo-stage").length,
    stageRect: sr ? { x: sr.left, y: sr.top, width: sr.width, height: sr.height } : null,
    panel: !!panel,
    controlCount: controls.length,
    controlTypes,
  };
};

const PROBE_PICK_STIMULUS = (spec) => {
  const panel = document.querySelector(".param-panel");
  if (!panel) return null;
  const findSlider = () => spec
    ? (spec.kind === "slider" ? Array.from(panel.querySelectorAll('input[type="range"], input[type="number"]')).find((el) => el.getAttribute("aria-label") === spec.label) : null)
    : panel.querySelector('input[type="range"], input[type="number"]');
  const findButton = () => {
    if (!spec) return panel.querySelector('button[aria-pressed]:not([aria-pressed="true"])');
    if (spec.kind !== "option-button") return null;
    const root = Array.from(panel.querySelectorAll('[role="group"]')).find((el) => el.getAttribute("aria-label") === spec.group);
    return root ? Array.from(root.querySelectorAll('button[aria-pressed]:not([aria-pressed="true"])')).find((el) => (el.textContent ?? "").trim().includes(spec.text)) : null;
  };
  const findColor = () => spec
    ? (spec.kind === "color-input" ? Array.from(panel.querySelectorAll('input[type="color"]')).find((el) => el.getAttribute("aria-label") === spec.label) : null)
    : panel.querySelector('input[type="color"]');
  const slider = findSlider();
  if (slider) {
    return {
      kind: "slider",
      type: slider.type,
      label: slider.getAttribute("aria-label"),
      min: slider.min,
      max: slider.max,
      step: slider.step,
      value: slider.value,
      disabled: slider.disabled,
    };
  }
  const button = findButton();
  if (button) {
    return {
      kind: "option-button",
      label: button.getAttribute("aria-label"),
      text: (button.textContent ?? "").trim(),
      group: button.parentElement ? button.parentElement.getAttribute("aria-label") : null,
      pressed: button.getAttribute("aria-pressed"),
      disabled: button.disabled,
    };
  }
  const color = findColor();
  if (color) {
    return { kind: "color-input", label: color.getAttribute("aria-label"), value: color.value, disabled: color.disabled };
  }
  return null;
};

/** 执行刺激,回报是否真的改了值,并带回改值时刻 tS(epoch ms,页内时钟;帧时间戳仪器以它为 0)。
 *  被选中的控件若是 disabled,用户的鼠标/键盘都动不了它,合成事件却能照常触发 onChange——
 *  不拦就会「假通过」,故直接判 control-disabled */
const PROBE_APPLY_STIMULUS = (spec) => {
  const panel = document.querySelector(".param-panel");
  const tS = Math.round(performance.timeOrigin + performance.now());
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  const fire = (el) => {
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  };
  const slider = spec
    ? (spec.kind === "slider" ? Array.from(panel.querySelectorAll('input[type="range"], input[type="number"]')).find((el) => el.getAttribute("aria-label") === spec.label) : null)
    : panel.querySelector('input[type="range"], input[type="number"]');
  if (slider) {
    if (slider.disabled) {
      return { ok: false, reason: "control-disabled", detail: `滑杆/数值控件「${slider.getAttribute("aria-label")}」disabled`, tS };
    }
    const min = Number(slider.min);
    const max = Number(slider.max);
    const v = Number(slider.value);
    if (!Number.isFinite(min) || !Number.isFinite(max) || !Number.isFinite(v) || max <= min) {
      return { ok: false, reason: "slider-range-invalid", detail: `min="${slider.min}" max="${slider.max}" value="${slider.value}"`, tS };
    }
    const target = v - min >= max - v ? slider.min : slider.max;
    const before = slider.value;
    setter.call(slider, target);
    fire(slider);
    return { ok: true, before, target, tS };
  }
  const keyOf = (b) => b.getAttribute("aria-label") ?? (b.textContent ?? "").trim();
  const button = spec
    ? (spec.kind === "option-button"
        ? (() => {
            const root = Array.from(panel.querySelectorAll('[role="group"]')).find((el) => el.getAttribute("aria-label") === spec.group);
            return root ? Array.from(root.querySelectorAll('button[aria-pressed]:not([aria-pressed="true"])')).find((el) => (el.textContent ?? "").trim().includes(spec.text)) : null;
          })()
        : null)
    : panel.querySelector('button[aria-pressed]:not([aria-pressed="true"])');
  if (button) {
    if (button.disabled) return { ok: false, reason: "control-disabled", detail: `选项按钮「${keyOf(button)}」disabled`, tS };
    const key = keyOf(button);
    button.click();
    return { ok: true, before: button.getAttribute("aria-pressed"), target: "true", key, tS };
  }
  const color = spec
    ? (spec.kind === "color-input" ? Array.from(panel.querySelectorAll('input[type="color"]')).find((el) => el.getAttribute("aria-label") === spec.label) : null)
    : panel.querySelector('input[type="color"]');
  if (color) {
    if (color.disabled) return { ok: false, reason: "control-disabled", detail: `取色器「${color.getAttribute("aria-label")}」disabled`, tS };
    const cur = color.value;
    const target = `#${(0xffffff ^ parseInt(cur.slice(1), 16)).toString(16).padStart(6, "0")}`;
    setter.call(color, target);
    fire(color);
    return { ok: true, before: cur, target, tS };
  }
  return { ok: false, reason: "no-value-control", detail: "参数面板内没有可改值的控件", tS };
};

/** 刺激落定后的回读(经 React 重渲染之后):按刺激种类读对应控件的当前值 / 选中态 */
const PROBE_READ_STIMULUS = (kind, spec) => {
  const panel = document.querySelector(".param-panel");
  if (kind === "slider") {
    const slider = spec?.label
      ? Array.from(panel.querySelectorAll('input[type="range"], input[type="number"]')).find((el) => el.getAttribute("aria-label") === spec.label)
      : panel.querySelector('input[type="range"], input[type="number"]');
    return { kind, value: slider ? slider.value : null };
  }
  if (kind === "option-button") {
    const root = spec?.group
      ? Array.from(panel.querySelectorAll('[role="group"]')).find((el) => el.getAttribute("aria-label") === spec.group)
      : panel;
    const pressed = Array.from(root.querySelectorAll("button[aria-pressed]"))
      .filter((b) => b.getAttribute("aria-pressed") === "true")
      .map((b) => b.getAttribute("aria-label") ?? (b.textContent ?? "").trim());
    return { kind, pressed };
  }
  if (kind === "color-input") {
    const color = spec?.label
      ? Array.from(panel.querySelectorAll('input[type="color"]')).find((el) => el.getAttribute("aria-label") === spec.label)
      : panel.querySelector('input[type="color"]');
    return { kind, value: color ? color.value : null };
  }
  return { kind, value: null, pressed: [] };
};

const PROBE_ACTIVE = () => {
  const el = document.activeElement;
  const none = !el || el === document.body || el === document.documentElement;
  const r = none ? null : el.getBoundingClientRect();
  // 「面板控件」= 面板内、且自身是控件的元素(input/select/textarea/button/summary/链接/带 role 的
  // 自定义控件/带 tabindex 的部件),面板容器自己不算。实测(2026-11-30,Edg/158):当面板内控件
  // 全部不可聚焦时,Tab 会落到 section.param-panel 自己身上——overflow:auto 且无可聚焦子元素的
  // 滚动容器会被浏览器当作「可键盘聚焦滚动区」(此时 tabIndex=-1、无 tabindex 属性、无 role、
  // :focus-visible 为真)。所以不能只看 closest(".param-panel") 就宣布焦点进了控件。
  const panel = none ? null : el.closest(".param-panel");
  const inPanel = !none && !!panel && el !== panel && el.matches("input, select, textarea, button, summary, a[href], [role], [tabindex]");
  return {
    none,
    inPanel,
    tag: none ? null : el.tagName.toLowerCase(),
    className: none ? null : String(el.className?.baseVal ?? el.className ?? ""),
    ariaLabel: none ? null : el.getAttribute("aria-label"),
    type: none ? null : el.getAttribute("type"),
    focusVisible: none ? false : el.matches(":focus-visible"),
    rect: r ? { x: r.left, y: r.top, width: r.width, height: r.height } : null,
    scrollY: window.scrollY,
  };
};

/** 文档坐标裁剪框:当前焦点元素外扩 margin px,并与视口求交(视口外的部分截不到)。
 *  margin 由 evaluate 的实参传入(函数整体被序列化送进页面,不能闭包 Node 侧常量) */
const PROBE_FOCUS_CLIP = (margin) => {
  const el = document.activeElement;
  const r = el.getBoundingClientRect();
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const sx = window.scrollX;
  const sy = window.scrollY;
  const x0 = Math.max(0, Math.floor(r.left) - margin);
  const y0 = Math.max(0, Math.floor(r.top) - margin);
  const x1 = Math.min(vw, Math.ceil(r.right) + margin);
  const y1 = Math.min(vh, Math.ceil(r.bottom) + margin);
  return { x: x0 + sx, y: y0 + sy, width: x1 - x0, height: y1 - y0, scrollY: sy };
};

const PROBE_STAGE_CLIP = () => {
  const el = document.querySelector(".demo-stage-wrap .demo-stage");
  if (!el) return null;
  const r = el.getBoundingClientRect();
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const sx = window.scrollX;
  const sy = window.scrollY;
  const x0 = Math.max(0, Math.floor(r.left));
  const y0 = Math.max(0, Math.floor(r.top));
  const x1 = Math.min(vw, Math.ceil(r.right));
  const y1 = Math.min(vh, Math.ceil(r.bottom));
  return {
    x: x0 + sx,
    y: y0 + sy,
    width: x1 - x0,
    height: y1 - y0,
    scrollX: sx,
    scrollY: sy,
    fullyVisible: r.top >= 0 && r.bottom <= vh && r.left >= 0 && r.right <= vw,
  };
};

const PROBE_SCROLL_STAGE = (gap) => {
  const stage = document.querySelector(".demo-stage-wrap .demo-stage");
  const header = document.querySelector("header");
  const r0 = stage.getBoundingClientRect();
  window.scrollTo({ top: Math.max(0, r0.top + window.scrollY - gap), behavior: "instant" });
  const hb = header ? header.getBoundingClientRect().bottom : 0;
  const r1 = stage.getBoundingClientRect();
  // 吸顶页头遮挡守卫:滚动后再量一次,舞台顶缘若落在页头之下则再上移
  if (r1.top < hb + 8) {
    window.scrollTo({ top: Math.max(0, window.scrollY - (hb + 8 - r1.top)), behavior: "instant" });
  }
  return { scrollY: window.scrollY, headerBottom: hb, headerPosition: header ? getComputedStyle(header).position : null };
};

/** 哨兵:在裁剪区之外的视口角落放一个 1px 元素并拨一下透明度,逼合成器交换一帧。
 *  收到「时间戳落在预算之后」的帧,就说明预算内该送的帧都已经送到了(屏幕流按时间戳有序送达)。 */
const PROBE_SENTINEL_TICK = (pos) => {
  let m = document.getElementById("__checkDemosSentinel");
  if (!m) {
    m = document.createElement("div");
    m.id = "__checkDemosSentinel";
    m.setAttribute("aria-hidden", "true");
    m.style.cssText = `position:fixed;left:${pos.left}px;top:${pos.top}px;width:1px;height:1px;z-index:2147483647;pointer-events:none;background:rgba(1,1,1,0.02)`;
    document.body.appendChild(m);
  }
  m.style.background = m.dataset.on === "1" ? "rgba(1,1,1,0.02)" : "rgba(1,1,1,0.04)";
  m.dataset.on = m.dataset.on === "1" ? "0" : "1";
};

// ── 参数解析 ──
function usage() {
  console.error(
    [
      "用法:",
      "  node scripts/check-demos.mjs <条目id...>   逐条检查(条目 id 形如 styles/glassmorphism);任一条目任一断言失败 → exit 1",
      "  node scripts/check-demos.mjs --all         检查全部条目并与 out/demo-gate-baseline.json 比对:只对「相对基线新增的失败」exit 1;",
      "                                             基线文件不存在 → 写出基线并 exit 0(重建基线 = 删除该文件后重跑 --all)",
      "  可选:--dist <目录>(默认 dist)  --out <目录>(证据帧,默认 out/demo-gate-proof)  --baseline <文件>(默认 out/demo-gate-baseline.json)",
      "        --proof all(通过条目也落证据帧;默认只落失败条目)",
    ].join("\n"),
  );
}

function parseArgs(argv) {
  const args = { all: false, ids: [], dist: null, out: null, baseline: null, proofAll: false };
  const takeValue = (i, name) => {
    const v = argv[i + 1];
    if (v === undefined || v === "") {
      console.error(`${TAG}:${name} 需要一个值`);
      process.exit(2);
    }
    return v;
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === "--all") args.all = true;
    else if (a === "--dist") args.dist = resolve(takeValue(i++, "--dist"));
    else if (a.startsWith("--dist=")) args.dist = resolve(a.slice("--dist=".length));
    else if (a === "--out") args.out = resolve(takeValue(i++, "--out"));
    else if (a.startsWith("--out=")) args.out = resolve(a.slice("--out=".length));
    else if (a === "--baseline") args.baseline = resolve(takeValue(i++, "--baseline"));
    else if (a.startsWith("--baseline=")) args.baseline = resolve(a.slice("--baseline=".length));
    else if (a === "--proof") {
      const v = takeValue(i++, "--proof");
      if (v !== "all") {
        console.error(`${TAG}:--proof 目前只支持 all,收到:${v}`);
        process.exit(2);
      }
      args.proofAll = true;
    } else if (a.startsWith("--")) {
      console.error(`${TAG}:未知参数:${a}`);
      usage();
      process.exit(2);
    } else args.ids.push(a);
  }
  if (args.all && args.ids.length > 0) {
    console.error(`${TAG}:--all 与逐条 id 不能混用`);
    usage();
    process.exit(2);
  }
  if (!args.all && args.ids.length === 0) {
    usage();
    process.exit(2);
  }
  return args;
}

// ── 条目清单:与 src/content.config.ts 的 loader 同口径(src/content/entries/*/*/schema.json,
//    id = 去掉 /schema.json;跳过点开头的工具目录)──
function listEntryIds(entriesRoot) {
  const ids = [];
  for (const category of readdirSync(entriesRoot)) {
    if (category.startsWith(".")) continue;
    const catDir = join(entriesRoot, category);
    if (!statSync(catDir).isDirectory()) continue;
    for (const slug of readdirSync(catDir)) {
      if (slug.startsWith(".")) continue;
      const slugDir = join(catDir, slug);
      if (!statSync(slugDir).isDirectory()) continue;
      if (existsSync(join(slugDir, "schema.json"))) ids.push(`${category}/${slug}`);
    }
  }
  return ids.sort();
}

// ── 页面准备:做法与 scripts/lib/shot.mjs capturePage 的配方 ①~⑤ 一致(视口/媒体仿真/
//    主题预置先于页面脚本);错误监听先于导航挂上 ──
async function preparePage(page, consoleErrors, pageErrors) {
  page.setDefaultTimeout(NAV_TIMEOUT_MS);
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(truncate(msg.text()));
  });
  page.on("pageerror", (err) => pageErrors.push(truncate(String(err?.message ?? err))));
  await page.setViewport({ ...DESKTOP_VIEWPORT });
  await page.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: "reduce" },
    { name: "prefers-color-scheme", value: THEME },
  ]);
  await page.evaluateOnNewDocument((t) => {
    localStorage.setItem("atlas-theme", t);
  }, THEME);
  await page.bringToFront();
}

/** 导航 + 等字体就绪 + 固定沉降(配方单源:shot.mjs gotoAndSettle);非 200 → EntryStop(load-failed) */
async function navigateAndSettle(page, url) {
  try {
    await gotoAndSettle(page, url);
  } catch (err) {
    if (!(err instanceof MainDocStatusError)) throw err;
    throw new EntryStop(`load-failed|${err.message}`);
  }
}

/** 截图:clip 为文档坐标,只截当前视口内看得到的部分。
 *  optimizeForSpeed 必开:PNG 编码(zlib)是纯仪器开销,却计入 ⑤ 的 600ms 预算——实测
 *  styles/glassmorphism 舞台(842×561)默认编码单帧 294~585ms,改值到截图完成 358~882ms,
 *  会把响应正常的页面误判成 capture-latency-exceeded;fast 档单帧 150~259ms、合计 188~308ms
 *  (同样无损,逐像素比对不受影响)。 */
const shoot = (page, clip) =>
  page.screenshot({
    type: "png",
    clip: { x: clip.x, y: clip.y, width: clip.width, height: clip.height },
    captureBeyondViewport: false,
    optimizeForSpeed: true,
  });

/** 等两帧(让 React 提交 + 重绘落到合成帧;shot.mjs doubleRaf 单源),封顶 SETTLE_FRAME_CAP_MS */
const settleFrame = (page) => Promise.race([doubleRaf(page), sleep(SETTLE_FRAME_CAP_MS)]);

/** 舞台滚到吸顶页头之下尽量完整可见;滚动会把 loading="lazy" 资源拉进加载距离,故等网络重新空闲
 *  (同 shot.mjs 滚动分支);迟到的内容若改变舞台像素,会被 ⑤ 的静置窗看到并重新计时 */
async function scrollStageIntoView(page) {
  const info = await page.evaluate(PROBE_SCROLL_STAGE, STAGE_TOP_GAP_PX);
  await page.waitForNetworkIdle({ idleTime: 100, timeout: NAV_TIMEOUT_MS }).catch(() => {});
  return info;
}

// ── 「屏幕上某区域何时变了」的测量仪器(⑤⑥ 共用):CDP 屏幕流(Page.startScreencast,PNG 无损)。
//    合成器每交换一帧送来一帧,metadata.timestamp 是该帧的交换时刻(epoch 秒);
//    必须回 screencastFrameAck,否则后续帧不再送。它是「屏幕上到底显示了什么」的事实来源;
//    page.screenshot 只在拿不到帧时作回退——实测 page.screenshot 对个别页面有 AA 抖动:
//    components/ai-thinking-indicator 连拍两帧相差 3977~4607px、motion/smooth-craft 相差 191px,
//    而同一时段屏幕流帧在舞台区域逐帧全同;且截图完成时刻混有编码/重栅等待(见文件头)──
async function startFrameTap(page) {
  const session = await page.createCDPSession();
  const tap = { session, frames: [], stopped: false, ackFailures: 0 };
  session.on("Page.screencastFrame", (ev) => {
    if (tap.stopped) return;
    tap.frames.push({
      ts: Math.round(ev.metadata.timestamp * 1000),
      deviceWidth: ev.metadata.deviceWidth ?? 0,
      buf: Buffer.from(ev.data, "base64"),
      recv: Date.now(),
    });
    session.send("Page.screencastFrameAck", { sessionId: ev.sessionId }).catch(() => {
      tap.ackFailures += 1;
    });
  });
  await session.send("Page.startScreencast", { format: "png", everyNthFrame: 1 });
  return tap;
}

async function stopFrameTap(tap) {
  tap.stopped = true;
  await tap.session.send("Page.stopScreencast").catch(() => {});
  await tap.session.detach().catch(() => {});
}

/** 两张同尺寸整帧在 crop(视口坐标;scale = 帧/视口)区域内的不同像素数;尺寸不一致返回 -1 */
function regionDiff(a, b, crop, scale) {
  if (a.width !== b.width || a.height !== b.height) return -1;
  const x0 = Math.max(0, Math.round(crop.x * scale));
  const y0 = Math.max(0, Math.round(crop.y * scale));
  const x1 = Math.min(a.width, Math.round((crop.x + crop.w) * scale));
  const y1 = Math.min(a.height, Math.round((crop.y + crop.h) * scale));
  let d = 0;
  for (let y = y0; y < y1; y += 1) {
    for (let x = x0, k = (y * a.width + x0) * 4; x < x1; x += 1, k += 4) {
      if (a.data[k] !== b.data[k] || a.data[k + 1] !== b.data[k + 1] || a.data[k + 2] !== b.data[k + 2]) d += 1;
    }
  }
  return d;
}

/** 从整帧裁出 crop 区域,编码成 PNG(证据帧) */
function cropFrame(png, crop, scale) {
  const x0 = Math.max(0, Math.round(crop.x * scale));
  const y0 = Math.max(0, Math.round(crop.y * scale));
  const x1 = Math.min(png.width, Math.round((crop.x + crop.w) * scale));
  const y1 = Math.min(png.height, Math.round((crop.y + crop.h) * scale));
  const w = Math.max(0, x1 - x0);
  const h = Math.max(0, y1 - y0);
  const out = new PNG({ width: w, height: h });
  for (let y = y0; y < y1; y += 1) {
    png.data.copy(out.data, (y - y0) * w * 4, (y * png.width + x0) * 4, (y * png.width + x0 + w) * 4);
  }
  return PNG.sync.write(out);
}

/** 离 crop 最远的视口角落(哨兵落点,必在裁剪区之外);crop 盖住全部四个角则返回 null */
function farthestCorner(crop) {
  const corners = [
    { left: 0, top: 0 },
    { left: DESKTOP_VIEWPORT.width - 1, top: 0 },
    { left: 0, top: DESKTOP_VIEWPORT.height - 1 },
    { left: DESKTOP_VIEWPORT.width - 1, top: DESKTOP_VIEWPORT.height - 1 },
  ];
  const dist = (c) => {
    const dx = c.left < crop.x ? crop.x - c.left : c.left > crop.x + crop.w ? c.left - (crop.x + crop.w) : 0;
    const dy = c.top < crop.y ? crop.y - c.top : c.top > crop.y + crop.h ? c.top - (crop.y + crop.h) : 0;
    return Math.hypot(dx, dy);
  };
  let best = null;
  let bestD = 0;
  for (const c of corners) {
    const d = dist(c);
    if (d > bestD) {
      bestD = d;
      best = c;
    }
  }
  return best;
}

/**
 * 量「action() 之后,crop 区域内第一个像素有变的上屏帧」。
 *   crop:{x,y,w,h} 视口坐标;action:执行刺激,返回数字(门禁时钟下的刺激时刻 ms)或 {pageClock: ms}(取自页面
 *   时钟的刺激时刻,会与门禁时钟做偏差自检)或不返回(以调用前的门禁时钟为准);
 *   opts:{restMs,restMaxMs} 静置判定:先等一个 restMs 的静置窗,窗内 crop 区域仍在变就再等一个窗,
 *   直到某个窗内无变化(stableAtRest:true)或累计等满 restMaxMs(stableAtRest:false:区域自己在动,
 *   之后的像素差无法归因于刺激)。然后 action() → 收帧,直到首个「时间戳在刺激之后、与参考帧
 *   (刺激前最后一帧)在 crop 区域有像素差」的帧,或直到「预算后的帧」送达(预算过后拨哨兵逼出,见 PROBE_SENTINEL_TICK;
 *   帧的 PNG 在时间戳之后才编码送达,固定余量不可靠)。
 *   valid:false = 连首帧都没拿到(仪器不可用),调用方走截图回退。
 */
async function measureOnScreenChange(page, crop, action, { restMs, restMaxMs }) {
  const tap = await startFrameTap(page);
  const out = {
    valid: false,
    stableAtRest: null,
    restChangedPx: null,
    restWindows: 0,
    restWaitMs: 0,
    firstChanged: null,
    reference: null,
    lastPost: null,
    postFrames: 0,
    sealed: false,
    lateSealed: false,
    invalidReason: null,
  };
  try {
    const firstDeadline = Date.now() + FRAME_TAP_FIRST_TIMEOUT_MS;
    while (tap.frames.length === 0 && Date.now() < firstDeadline) await sleep(20);
    if (tap.frames.length === 0) return out;
    out.valid = true;
    /** 测量有效性自检:环境时钟跳变 / 合成器被饿死时帧时间戳不可信,结论作废(invalidReason 非空 →
     *  调用方记 harness-error 并整条重测;绝不拿它去判条目)。实测一次全量跑里连续 6 条出现
     *  「首变 2747ms / 焦点环帧缺失」,同样条目单跑 5 轮全过——是环境抖动,不是条目的问题。 */
    const invalidate = (why) => {
      if (!out.invalidReason) out.invalidReason = why;
    };
    const clockCheck = (f) => {
      const ahead = f.ts - f.recv; // 帧的交换时刻超前门禁收到它的时刻:正常为负(先产生、后编码送达)
      if (ahead > CLOCK_SANE_MS) invalidate(`屏幕流帧时间戳超前门禁时钟 ${ahead}ms(环境时钟跳变)`);
    };
    clockCheck(tap.frames[0]);
    const ticks = [];
    const pending = [];
    let processed = 0;
    /** 消化已到的帧:tS 为 null 时全部并入参考侧;否则时间戳 ≤ tS 的并入参考侧,其余排进 pending。
     *  返回本批与前一参考帧的最大区域差 */
    const ingest = (tS) => {
      let maxDiff = 0;
      for (; processed < tap.frames.length; processed += 1) {
        const f = tap.frames[processed];
        clockCheck(f);
        if (tS !== null && f.ts > tS) {
          pending.push(f);
          continue;
        }
        const png = PNG.sync.read(f.buf);
        if (out.reference && (png.width !== out.reference.width || png.height !== out.reference.height)) continue;
        if (out.reference) maxDiff = Math.max(maxDiff, regionDiff(out.reference, png, crop, png.width / out.reference.width));
        out.reference = png;
      }
      return maxDiff;
    };
    const restStart = Date.now();
    do {
      out.restWindows += 1;
      await sleep(restMs);
      out.restChangedPx = ingest(null);
    } while (out.restChangedPx > 0 && Date.now() - restStart < restMaxMs);
    out.restWaitMs = Date.now() - restStart;
    out.stableAtRest = out.restChangedPx === 0;

    const tNode = Date.now();
    const fromAction = await action();
    // action 的返回:数字 = 门禁时钟下的刺激时刻(如 ⑥「最后一次 Tab 之前」);{pageClock} = 取自页面时钟
    // 的刺激时刻(⑤);其余 = 以调用前的门禁时钟为准
    const pageTs = fromAction && typeof fromAction === "object" && typeof fromAction.pageClock === "number" ? fromAction.pageClock : null;
    const tS = pageTs ?? (typeof fromAction === "number" ? fromAction : tNode);
    if (pageTs !== null) {
      // 页面时钟与门禁时钟只应差一次 CDP 往返;差出秒级 = 环境时钟跳变。
      // (⑥ 的刺激时刻本来就落在一段数百毫秒的 Tab 重放末尾,不做这项比对)
      const offset = pageTs - tNode;
      if (Math.abs(offset) > CLOCK_SANE_MS) invalidate(`刺激时刻的页面时钟与门禁时钟相差 ${offset}ms(环境时钟跳变)`);
    }
    // 预算线 / 迟到线:时间戳 ≥ 该线的帧一旦「收到」,该线之前的帧就都已送达(屏幕流按时间戳有序;丢帧只丢
    // 中间帧)。不能靠固定余量下结论——实测机器争用时帧的送达滞后远超空载的 150~250ms(固定 700ms 余量
    // 在并发跑时随机漏判)。改为过了线就在裁剪区外拨哨兵,逼出一帧时间戳落在线之后的帧,等到它再定论:
    //   · 预算线之前出现变化帧 → 延迟 ≤ 600ms;
    //   · 预算线之后、迟到线之前才出现 → 预算内确实没有(判败),原因码 capture-latency-exceeded;
    //   · 迟到线封死仍没有 → stage-no-change。
    // 没有迟到线的话,「预算后才变」会被第一道哨兵提前收工误记成 stage-no-change(自检夹具 t/slow 实测)。
    const budgetTs = tS + STAGE_CHANGE_BUDGET_MS;
    const lateTs = budgetTs + LATE_WINDOW_MS;
    const corner = farthestCorner(crop);
    const lastFrameTs = () => (tap.frames.length > 0 ? tap.frames[tap.frames.length - 1].ts : -Infinity);
    const sentinels = [0, 0];
    for (;;) {
      ingest(tS);
      while (!out.firstChanged && out.reference && pending.length > 0) {
        const f = pending.shift();
        clockCheck(f);
        const png = PNG.sync.read(f.buf);
        out.postFrames += 1;
        const d = regionDiff(out.reference, png, crop, png.width / out.reference.width);
        out.lastPost = png;
        if (d > 0) {
          out.firstChanged = { latencyMs: f.ts - tS, diffPx: d, png };
          // 因果自检:帧「声称」比刺激晚 claimed 才交换,却在 actual 后就已收到,差得离谱 = 时钟跳变
          const claimed = f.ts - tS;
          const actual = f.recv - tNode;
          if (claimed - actual > CLOCK_SANE_MS) {
            invalidate(`变化帧的交换时刻比刺激晚 ${claimed}ms,却只过了 ${actual}ms 就收到了(环境时钟跳变)`);
          }
        }
      }
      if (out.firstChanged) break;
      const now = Date.now();
      const lastTs = lastFrameTs();
      if (lastTs >= budgetTs) out.sealed = true; // 预算内没有变化帧,这件事已封死
      if (lastTs >= lateTs) {
        out.lateSealed = true; // 迟到窗内也没有变化帧
        break;
      }
      if (!sentinels[0] && now - tS >= STAGE_CHANGE_BUDGET_MS + SENTINEL_MARGIN_MS) {
        if (corner) await page.evaluate(PROBE_SENTINEL_TICK, corner);
        sentinels[0] = Date.now();
        ticks.push(sentinels[0]);
      }
      if (!sentinels[1] && now - tS >= STAGE_CHANGE_BUDGET_MS + LATE_WINDOW_MS + SENTINEL_MARGIN_MS) {
        if (corner) await page.evaluate(PROBE_SENTINEL_TICK, corner);
        sentinels[1] = Date.now();
        ticks.push(sentinels[1]);
      }
      const waitingSince = sentinels[1] || sentinels[0];
      if (waitingSince && now - waitingSince >= SENTINEL_WAIT_MS) {
        instrument.sentinelMiss += 1;
        invalidate("哨兵拨下后迟迟没有帧产生(合成器无响应)");
        break;
      }
      await sleep(20);
    }
    // 哨兵响应:拨下之后多久才有帧产生。正常几十毫秒;拖到秒级 = 合成器被饿死,期间「没看到变化」不可信
    for (const at of ticks) {
      const f = tap.frames.find((x) => x.ts >= at);
      if (!f) break; // 等不到的情况上面已记 sentinelMiss 并作废
      const lag = f.ts - at;
      if (lag > COMPOSITOR_LAG_LIMIT_MS) {
        invalidate(`哨兵拨下后 ${lag}ms 才有帧产生(合成器被饿死)`);
        break;
      }
    }
    return out;
  } finally {
    instrument.ackFailures += tap.ackFailures;
    await stopFrameTap(tap);
  }
}

// ── ② 水合 ──
async function assertHydrated(page, rec, add) {
  const h0 = Date.now();
  let hyd = await page.evaluate(PROBE_HYDRATION);
  while (Date.now() - h0 < HYDRATE_TIMEOUT_MS && !(hyd.demoOk && hyd.panelOk)) {
    await sleep(50);
    hyd = await page.evaluate(PROBE_HYDRATION);
  }
  rec.m.hydrateMs = Date.now() - h0;
  if (!hyd.demoOk) {
    add(
      "demo-island-not-hydrated",
      `${HYDRATE_TIMEOUT_MS}ms 内演示岛屿未完成水合:岛屿${hyd.demoIsland ? "在" : "缺失"}、ssr=${hyd.demoSsr}、.demo-stage 已挂载=${hyd.stageMounted}`,
    );
  }
  if (!hyd.panelOk) {
    add(
      "panel-island-not-hydrated",
      `${HYDRATE_TIMEOUT_MS}ms 内参数面板岛屿未完成水合:岛屿${hyd.panelIsland ? "在" : "缺失"}、ssr=${hyd.panelSsr}`,
    );
  }
  return hyd.demoOk;
}

// ── ⑤ 交互性 ──
/** 刺激被拒(滑杆区间非法 / 没有可改值的控件):从测量回调里抛出,由 assertInteractivity 记原因 */
class StimulusRefused extends Error {
  constructor(applied) {
    super(applied.reason);
    this.applied = applied;
  }
}

async function assertDynamicInteractivity(page, rec, add, id, recipe) {
  rec.m.motion = "normal";
  rec.m.dynamicPhaseAware = true;
  rec.m.recipe = id;
  rec.m.stimulus = recipe.stimulus;
  await page.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: "no-preference" },
    { name: "prefers-color-scheme", value: THEME },
  ]);
  await navigateAndSettle(page, rec.m.url);
  const hydrated = await assertHydrated(page, rec, add);
  if (!hydrated) return;
  await scrollStageIntoView(page);
  if (recipe.prepare) await recipe.prepare(page);
  if (recipe.capture) rec.m.recipeBefore = await recipe.capture(page);
  const applied = await recipe.apply(page);
  rec.m.applied = applied;
  if (!applied?.ok) {
    add(applied?.reason ?? "recipe-assertion-failed", applied?.detail ?? "dynamic recipe did not apply");
    return;
  }
  if (recipe.verify) await recipe.verify(page, rec, add);
  await page.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: "reduce" },
    { name: "prefers-color-scheme", value: THEME },
  ]);
}

async function assertInteractivity(page, rec, add, id) {
  const recipe = getDemoRecipe(id);
  if (recipe?.motion === "normal") return assertDynamicInteractivity(page, rec, add, id, recipe);
  if (recipe?.prepare) await recipe.prepare(page);
  if (recipe?.capture) rec.m.recipeBefore = await recipe.capture(page);
  if (recipe) rec.m.recipe = id;
  const stimulus = recipe?.stimulus ?? await page.evaluate(PROBE_PICK_STIMULUS, recipe?.stimulusSpec);
  if (!stimulus) {
    add("no-value-control", "参数面板内没有可改值的控件(滑杆/数值框/未选中的 aria-pressed 选项按钮/取色器均无)");
    return;
  }
  rec.m.stimulus = stimulus;
  if (stimulus.disabled) {
    // disabled 的控件用户动不了,合成事件却照常触发 onChange——不拦就是假通过
    const what = stimulus.kind === "slider" ? "滑杆/数值控件" : stimulus.kind === "option-button" ? "选项按钮" : "取色器";
    add("control-disabled", `${what}「${stimulus.label ?? stimulus.text ?? ""}」disabled`);
    return;
  }
  const scroll = await scrollStageIntoView(page);
  rec.m.scrollY = scroll.scrollY;
  rec.m.headerPosition = scroll.headerPosition;
  const clip = await page.evaluate(PROBE_STAGE_CLIP);
  if (!clip || clip.width <= 0 || clip.height <= 0) {
    add("stage-zero-size", `舞台在视口内可截区域为空:clip=${JSON.stringify(clip)}`);
    return;
  }
  rec.m.stageClip = { width: clip.width, height: clip.height, fullyVisible: clip.fullyVisible };
  const crop = { x: clip.x - clip.scrollX, y: clip.y - clip.scrollY, w: clip.width, h: clip.height };

  let applied = null;
  let measure;
  try {
    measure = await measureOnScreenChange(
      page,
      crop,
      async () => {
        applied = recipe?.apply ? await recipe.apply(page) : await page.evaluate(PROBE_APPLY_STIMULUS, recipe?.stimulusSpec);
        if (!applied.ok) throw new StimulusRefused(applied);
        return { pageClock: applied.tS };
      },
      { restMs: STAGE_QUIET_MS, restMaxMs: STAGE_QUIET_MAX_MS },
    );
  } catch (err) {
    if (err instanceof StimulusRefused) {
      add(err.applied.reason, err.applied.detail);
      return;
    }
    throw err;
  }
  if (measure.invalidReason) {
    rec.m.invalid = measure.invalidReason;
    add("harness-error", `⑤ 测量作废:${measure.invalidReason}`);
    return;
  }

  let changed;
  let stableAtRest;
  let latencyMs = null;
  let latencySource;
  if (measure.valid) {
    // 仪器正常:一切以屏幕流帧为准(参考帧 = 改值前最后一帧;变化 = 刺激后首个与之有像素差的帧)
    rec.m.restWindows = measure.restWindows;
    rec.m.restWaitMs = measure.restWaitMs;
    rec.m.restDiffPx = measure.restChangedPx;
    rec.m.postFrames = measure.postFrames;
    rec.frames.stageRest = cropFrame(measure.reference, crop, 1);
    const afterPng = measure.firstChanged ? measure.firstChanged.png : measure.lastPost;
    if (afterPng) rec.frames.stageAfterChange = cropFrame(afterPng, crop, 1);
    rec.m.changeDiffPx = measure.firstChanged ? measure.firstChanged.diffPx : 0;
    changed = measure.firstChanged !== null;
    stableAtRest = measure.stableAtRest;
    latencyMs = measure.firstChanged ? measure.firstChanged.latencyMs : null;
    latencySource = "frame-timestamp";
  } else {
    // 回退(连屏幕流首帧都拿不到):page.screenshot 连拍 + 截图完成时刻(保守上界);汇总里 WARN 计数
    instrument.tapInvalid += 1;
    const rest1 = await shoot(page, clip);
    const rest2 = await shoot(page, clip);
    const rest = comparePng(rest1, rest2);
    rec.frames.stageRest = rest1;
    rec.m.restDiffPx = rest.dimensionMismatch ? -1 : rest.diffPixels;
    rec.m.restWindows = 1;
    stableAtRest = !rest.dimensionMismatch && rest.diffPixels === 0;
    const t0 = Date.now();
    applied = recipe?.apply ? await recipe.apply(page) : await page.evaluate(PROBE_APPLY_STIMULUS, recipe?.stimulusSpec);
    if (!applied.ok) {
      add(applied.reason, applied.detail);
      return;
    }
    await settleFrame(page);
    const after = await shoot(page, clip);
    const change = comparePng(rest1, after);
    rec.frames.stageAfterChange = after;
    rec.m.changeDiffPx = change.dimensionMismatch ? -1 : change.diffPixels;
    changed = !change.dimensionMismatch && change.diffPixels > 0;
    latencyMs = changed ? Date.now() - t0 : null;
    latencySource = "screenshot";
  }
  const { tS: _tS, ...appliedInfo } = applied;
  rec.m.applied = appliedInfo;
  rec.m.changeLatencyMs = latencyMs;
  rec.m.latencySource = latencySource;

  const readback = recipe?.stimulus
    ? { kind: "recipe", value: null, pressed: [] }
    : await page.evaluate(PROBE_READ_STIMULUS, stimulus.kind, recipe?.stimulusSpec);
  rec.m.readback = readback;
  const stuck =
    (stimulus.kind === "slider" || stimulus.kind === "color-input") && readback.value !== applied.target
      ? `置值 ${applied.before}→${applied.target} 后重渲染回读为 ${readback.value}`
      : stimulus.kind === "option-button" && !(readback.pressed ?? []).includes(applied.key)
        ? `点击选项按钮「${applied.key}」后其 aria-pressed 未变为 true(当前选中:${JSON.stringify(readback.pressed)})`
        : null;
  if (stuck) add("value-not-applied", `${stimulus.kind} ${stuck}`);

  const what =
    stimulus.kind === "slider"
      ? `滑杆「${stimulus.label}」${applied.before}→${applied.target}`
      : stimulus.kind === "recipe"
        ? `配方「${stimulus.label}」${applied.before}→${applied.target}`
        : `刺激 ${stimulus.kind}${applied.key ? `「${applied.key}」` : ""}`;
  if (!stableAtRest) {
    add(
      "stage-unstable",
      `${what}:改值前舞台静止不下来(等了 ${measure.valid ? `${measure.restWaitMs}ms/${measure.restWindows} 个静置窗` : "连拍两帧"}仍有 ${rec.m.restDiffPx}px 相邻帧差),像素差无法归因于改值`,
    );
  }
  if (!changed) {
    add(
      "stage-no-change",
      `${what}后 ${STAGE_CHANGE_BUDGET_MS}ms 内舞台像素无变化(${
        latencySource === "screenshot"
          ? "本次仪器降级,以截图完成口径为准"
          : measure.lateSealed
            ? `迟到窗(至改值后 ${STAGE_CHANGE_BUDGET_MS + LATE_WINDOW_MS}ms)封死仍无变化帧`
            : "线后的帧迟迟收不到,仪器异常"
      })`,
    );
  } else if (latencyMs > STAGE_CHANGE_BUDGET_MS) {
    add(
      "capture-latency-exceeded",
      `${what}后舞台首个变化帧到 ${latencyMs}ms 才上屏(${latencySource === "frame-timestamp" ? "帧时间戳" : "截图完成,仪器降级"}口径;预算 ${STAGE_CHANGE_BUDGET_MS}ms)`,
    );
  }
  if (recipe?.verify) await recipe.verify(page, rec, add);
}

// ── ⑥ 键盘 ──
async function assertKeyboard(page, rec, add) {
  const initial = await page.evaluate(PROBE_ACTIVE);
  if (!initial.none) rec.m.initialActive = `${initial.tag}.${initial.className}`.slice(0, 80);
  let presses = 0;
  let wrapped = false;
  let cur = initial;
  while (presses < MAX_TAB_PRESSES) {
    await page.keyboard.press("Tab");
    presses += 1;
    const prev = cur;
    cur = await page.evaluate(PROBE_ACTIVE);
    if (cur.inPanel) break;
    // 焦点离开文档(走到末尾绕回 body)或按了两次仍未进入文档 → 到不了面板
    if (cur.none && (!prev.none || presses >= 2)) {
      wrapped = true;
      break;
    }
  }
  rec.m.tabPresses = presses;
  if (!cur.inPanel) {
    add(
      "tab-never-reached-panel",
      wrapped ? `Tab ${presses} 次后焦点绕回文档起点仍未进入参数面板` : `Tab ${MAX_TAB_PRESSES} 次仍未进入参数面板`,
    );
    return;
  }
  rec.m.tabTarget = `${cur.tag}.${cur.className}`.slice(0, 80) + (cur.ariaLabel ? `(${cur.ariaLabel})` : "");
  await settleFrame(page);
  // 记住落点与它的视口矩形,然后拿走焦点(blur 不滚动):「聚焦前」= 无焦点态
  const target = await page.evaluate(() => {
    const el = document.activeElement;
    window.__checkDemosTarget = el;
    const r = el.getBoundingClientRect();
    const info = { x: r.left, y: r.top, w: r.width, h: r.height, scrollY: window.scrollY };
    el.blur();
    return info;
  });
  if (
    target.w <= 0 ||
    target.h <= 0 ||
    target.x + target.w <= 0 ||
    target.y + target.h <= 0 ||
    target.x >= DESKTOP_VIEWPORT.width ||
    target.y >= DESKTOP_VIEWPORT.height
  ) {
    add("focus-target-not-visible", `Tab 落点的参数面板控件 ${rec.m.tabTarget} 在视口内不可见(rect=${JSON.stringify(target)})`);
    return;
  }
  const crop = {
    x: Math.max(0, Math.floor(target.x) - FOCUS_CLIP_MARGIN_PX),
    y: Math.max(0, Math.floor(target.y) - FOCUS_CLIP_MARGIN_PX),
    w: 0,
    h: 0,
  };
  crop.w = Math.min(DESKTOP_VIEWPORT.width, Math.ceil(target.x + target.w) + FOCUS_CLIP_MARGIN_PX) - crop.x;
  crop.h = Math.min(DESKTOP_VIEWPORT.height, Math.ceil(target.y + target.h) + FOCUS_CLIP_MARGIN_PX) - crop.y;

  // 焦点环取证:重放「真实 Tab 落到落点」——在 body 最前临时插入一个可聚焦锚点并聚焦(顺序焦点导航
  // 的起点因此回到文档开头),再按 Tab 直到再次落进参数面板;屏幕流里找「最后一次 Tab 之后、落点周边
  // 区域内与无焦点参考帧有像素差」的上屏帧。不走 pass 1 记下的「落点前一个元素」:⑤ 的刺激可能让它
  // 被 React 重渲染掉(实测 components/date-picker),focus() 落空后 Tab 就走到别处。
  const measure = await measureOnScreenChange(
    page,
    crop,
    async () => {
      await page.evaluate(() => {
        const a = document.createElement("a");
        a.id = "__checkDemosStart";
        a.href = "#";
        a.tabIndex = 0;
        a.style.cssText = "position:fixed;left:-9999px;top:0;width:1px;height:1px;overflow:hidden";
        document.body.prepend(a);
        window.__checkDemosStart = a;
        a.focus({ preventScroll: true });
      });
      let lastPressAt = Date.now();
      for (let n = 0; n < MAX_TAB_PRESSES; n += 1) {
        lastPressAt = Date.now();
        await page.keyboard.press("Tab");
        if ((await page.evaluate(PROBE_ACTIVE)).inPanel) break;
      }
      return lastPressAt;
    },
    { restMs: FRAME_TAP_REST_MS, restMaxMs: 1_500 },
  );
  await page.evaluate(() => {
    window.__checkDemosStart?.remove();
  });
  const state = await page.evaluate(() => {
    const el = document.activeElement;
    return { same: el === window.__checkDemosTarget, focusVisible: el.matches(":focus-visible"), scrollY: window.scrollY };
  });
  if (!state.same) {
    add("harness-error", `复现聚焦时 Tab 没有落回 ${rec.m.tabTarget}(activeElement 变了),焦点环无法取证`);
    return;
  }
  if (measure.invalidReason) {
    rec.m.invalid = measure.invalidReason;
    add("harness-error", `⑥ 测量作废:${measure.invalidReason}`);
    return;
  }
  if (!cur.focusVisible || !state.focusVisible) {
    add("focus-not-visible", `Tab 落到 ${rec.m.tabTarget} 后 :focus-visible 不成立`);
  }
  let ringDiffPx;
  if (measure.valid && measure.stableAtRest && state.scrollY === target.scrollY) {
    rec.frames.focusBefore = cropFrame(measure.reference, crop, 1);
    if (measure.firstChanged) rec.frames.focusAfter = cropFrame(measure.firstChanged.png, crop, 1);
    ringDiffPx = measure.firstChanged ? measure.firstChanged.diffPx : 0;
    rec.m.focusSource = "frame-timestamp";
  } else {
    // 回退:聚焦、失焦两张同裁剪框截图。按原因分流——Tab 重放时演示控件把页面滚走了属于按设计回退
    // (落点没动,只是视口变了;实测 motion/overlay-entrance、motion/scroll-overflow 每次如此),
    // 拿不到屏幕流帧 / 落点周边自己在变才是仪器降级(汇总里 WARN)
    const why = !measure.valid ? "拿不到屏幕流帧" : !measure.stableAtRest ? "落点周边区域自己在变" : "Tab 重放触发了滚动";
    rec.m.focusFallbackWhy = why;
    if (why === "Tab 重放触发了滚动") instrument.focusFallbackScroll += 1;
    else instrument.focusFallbackDegraded += 1;
    const clip = await page.evaluate(PROBE_FOCUS_CLIP, FOCUS_CLIP_MARGIN_PX);
    await settleFrame(page);
    const after = await shoot(page, clip);
    await page.evaluate(() => {
      document.activeElement.blur();
    });
    await settleFrame(page);
    const before = await shoot(page, clip);
    rec.frames.focusAfter = after;
    rec.frames.focusBefore = before;
    const d = comparePng(after, before);
    ringDiffPx = d.dimensionMismatch ? -1 : d.diffPixels;
    rec.m.focusSource = "screenshot";
  }
  rec.m.focusDiffPx = ringDiffPx;
  if (ringDiffPx < 0) {
    add("harness-error", `焦点环取证前后帧尺寸不一致(ringDiffPx=${ringDiffPx})`);
  } else if (ringDiffPx === 0) {
    add(
      "no-visible-focus-ring",
      `Tab 落到 ${rec.m.tabTarget} 后(:focus-visible=${state.focusVisible}),${STAGE_CHANGE_BUDGET_MS}ms 内落点周边 ${crop.w}×${crop.h} 区域没有出现与无焦点参考帧有像素差的上屏帧(${rec.m.focusSource === "screenshot" ? "本次仪器降级,以截图为准" : measure.lateSealed ? `迟到窗(至 ${STAGE_CHANGE_BUDGET_MS + LATE_WINDOW_MS}ms)封死仍无变化帧` : "线后的帧迟迟收不到,仪器异常"})`,
    );
  }
}

// ── ⑦ 锚定自洽:登记表与探针 ──
// fontCss 一律 !important:演示自己的 <style> 在 body 里,晚于 head 的注入样式,同特异性时注入的会输。
// stageWidth = 「舞台收窄」刺激收到的宽度(px),只有 popup 型有(指示条不受舞台宽度影响,实测收窄前后差 0)。
// refresh:"resize" = 派发一次合成 resize(演示自己监听了 window resize);其余 = 按 aria-label 找到那个
// 滑杆、推到另一端再拨回来(演示没有 resize 监听,只能走参数这条重算路径)。
const ANCHORED = {
  "components/tabs": {
    kind: "ink",
    ink: ".tb-ink",
    item: '.tb-tab[aria-selected="true"]',
    vertical: '.tb-scene[data-position="left"]',
    fontCss: ".tb-tab{font-family:Georgia,'Times New Roman',serif !important;font-size:17px !important;}",
  },
  "motion/tab-panel-shift": {
    kind: "ink",
    ink: ".tp-ink",
    item: '.tp-tab[aria-selected="true"]',
    vertical: '.tp-stage[data-horizontal="false"]',
    fontCss: ".tp-tab{font-family:Georgia,'Times New Roman',serif !important;font-size:17px !important;}",
  },
  "layout/anchor-positioning": {
    kind: "popup",
    float: ".ap-pop",
    anchor: ".ap-btn",
    forceJsFallback: true,
    refresh: "offset",
    fontCss: ".ap-btn{font-size:16px !important;}.ap-pop{font-size:15px !important;}",
    stageWidth: 700,
  },
  "components/popover": {
    kind: "popup",
    float: ".pp-pop",
    anchor: ".pp-anchor",
    refresh: "resize",
    fontCss: ".pp-pop-body{font-size:16px !important;}",
    stageWidth: 700,
  },
  "components/popconfirm": {
    kind: "popup",
    float: ".pc-pop",
    anchor: ".pc-anchor",
    refresh: "resize",
    fontCss: ".pc-pop-body{font-size:16px !important;}",
    stageWidth: 700,
  },
  "components/context-menu": {
    kind: "popup",
    float: ".cm-menu",
    anchor: ".cm-anchor-mark",
    refresh: "resize",
    fontCss: ".cm-item{font-size:20px !important;}",
    // 场地要收到钳制线以下,陈旧的 left 才会露出来(锚点是 state 里的固定 px,默认宽下翻面就已触发)
    stageWidth: 600,
  },
  "components/menubar": {
    kind: "popup",
    float: ".mb-popup",
    anchor: '.mb-top[aria-expanded="true"]',
    refresh: "resize",
    fontCss: ".mb-top{font-family:Georgia,'Times New Roman',serif !important;font-size:15px !important;}",
    stageWidth: 700,
  },
  // 第二批(全量盘点带出):胶囊三片只盯了列表盒;弹簧轨道的墙 / 终点只在首发时量一次
  "components/pill-morph-tabs": {
    kind: "ink",
    ink: ".pm-piece", // 三片(中段 + 两个圆帽)的包围盒才是胶囊位姿
    inkAll: true,
    item: '.pm-tab[aria-selected="true"]',
    inset: 4, // 三片胶囊比标签四周各缩进的量(该演示的常量 INSET)
    fontCss: ".pm-tab{font-family:Georgia,'Times New Roman',serif !important;font-size:17px !important;}",
  },
  "motion/slot-spring": {
    kind: "track",
    mover: ".sl-pill",
    track: ".sl-rail",
    segments: ".sl-seg",
    // 轨道宽 min(420px, 100% − 24px):舞台收到 360 以下轨才跟着变窄
    stageWidth: 360,
  },
  "motion/motion-spring": {
    kind: "track",
    mover: ".ms-ball",
    track: ".ms-track",
    stageWidth: 600,
    // 默认目标在轨道正中:回车把目标弹向左墙(减动效下直落),停旧位才露得出来
    park: { focus: ".ms-track", key: "Enter" },
  },
  "motion/swiftui-spring": { kind: "track", mover: ".ss-ball-preset", track: ".ss-lane", stageWidth: 600 },
  "motion/damping-craft": { kind: "track", mover: ".dc-ball-adjust", track: ".dc-lane", stageWidth: 600 },
  "motion/inertia-gesture": { kind: "track", mover: ".ig-ball", track: ".ig-lane", stageWidth: 600 },
  "motion/smooth-craft": {
    kind: "track",
    mover: ".sm-interrupt",
    track: ".sm-lane ~ .sm-lane", // 轨 B(第二个 .sm-lane)
    stageWidth: 600,
    // 盒子默认停在左端:点一次「中途切换目标」把它送到右端
    park: { click: ".sm-btn-ghost" },
  },
};
const PROBE_ANCHOR_INK = (a) => {
  // inkAll:取全部命中的包围盒(胶囊三片这种拼出来的指示条)
  const inks = a.inkAll ? [...document.querySelectorAll(a.ink)] : [document.querySelector(a.ink)].filter(Boolean);
  const item = document.querySelector(a.item);
  if (inks.length === 0 || !item) return { missing: [inks.length === 0 && a.ink, !item && a.item].filter(Boolean) };
  const parts = inks.map((el) => el.getBoundingClientRect());
  const ir = { left: Math.min(...parts.map((r) => r.left)), top: Math.min(...parts.map((r) => r.top)), right: Math.max(...parts.map((r) => r.right)), bottom: Math.max(...parts.map((r) => r.bottom)) };
  ir.width = ir.right - ir.left;
  ir.height = ir.bottom - ir.top;
  const tr = item.getBoundingClientRect();
  const vertical = a.vertical ? !!document.querySelector(a.vertical) : false;
  const inset = a.inset ?? 0;
  const dPos = vertical ? Math.abs(ir.top - (tr.top + inset)) : Math.abs(ir.left - (tr.left + inset));
  const dSize = vertical ? Math.abs(ir.height - (tr.height - inset * 2)) : Math.abs(ir.width - (tr.width - inset * 2));
  const cs = getComputedStyle(inks[0]);
  return {
    dPos: +dPos.toFixed(2),
    dSize: +dSize.toFixed(2),
    vertical,
    visible: cs.display !== "none" && cs.visibility !== "hidden" && cs.opacity !== "0",
  };
};
const PROBE_ANCHOR_TRACK = (a) => {
  const mover = document.querySelector(a.mover);
  const track = document.querySelector(a.track);
  if (!mover || !track) return { missing: [!mover && a.mover, !track && a.track].filter(Boolean) };
  const m = mover.getBoundingClientRect();
  const t = track.getBoundingClientRect();
  // 越出量 = 活动件盒超出轨道盒最多的那一边(在轨内为 0)
  const out = Math.max(t.left - m.left, m.right - t.right, t.top - m.top, m.bottom - t.bottom);
  let fill = null;
  if (a.segments) {
    const n = document.querySelectorAll(a.segments).length || 1;
    const w = t.width / n;
    const k = (m.left - t.left) / w;
    fill = { segments: n, dW: +Math.abs(m.width - w).toFixed(2), dSlot: +Math.abs(k - Math.round(k)) * w };
  }
  return { out: +out.toFixed(2), fill, moverW: +m.width.toFixed(2), trackW: +t.width.toFixed(2), x: +(m.left - t.left).toFixed(2) };
};
const PROBE_ANCHOR_FLOAT = (a) => {
  const stage = document.querySelector(".demo-stage-wrap .demo-stage");
  const float = document.querySelector(a.float);
  const anchor = document.querySelector(a.anchor);
  if (!stage || !float || !anchor) {
    return { missing: [!stage && ".demo-stage", !float && a.float, !anchor && a.anchor].filter(Boolean) };
  }
  const s = stage.getBoundingClientRect();
  const f = float.getBoundingClientRect();
  const n = anchor.getBoundingClientRect();
  const cs = getComputedStyle(float);
  const gapX = Math.max(0, n.left - f.right, f.left - n.right);
  const gapY = Math.max(0, n.top - f.bottom, f.top - n.bottom);
  return {
    x: +(f.left - s.left).toFixed(2),
    y: +(f.top - s.top).toFixed(2),
    w: +f.width.toFixed(2),
    h: +f.height.toFixed(2),
    gap: +Math.hypot(gapX, gapY).toFixed(2),
    visible: cs.display !== "none" && cs.visibility !== "hidden" && Number(cs.opacity) >= 0.9 && f.width > 1 && f.height > 1,
  };
};

/** ⑦ 锚定自洽:在另开的全新页面上跑;失败记 anchoring-* 原因码,实测数字落 rec.m.anchoring */
async function assertAnchoring(browser, origin, base, id, spec, consoleErrors, pageErrors, rec, add) {
  const m = { kind: spec.kind, checks: 0, maxDrift: 0 };
  rec.m.anchoring = m;
  const page = await browser.newPage();
  try {
    await preparePage(page, consoleErrors, pageErrors);
    if (spec.forceJsFallback) {
      // 只对 anchor-name 系查询返回 false,逼演示走 JS 回退路径(其余查询照常透传)
      await page.evaluateOnNewDocument(() => {
        const orig = CSS.supports.bind(CSS);
        CSS.supports = (...args) => {
          const q = args.length === 1 ? args[0] : `${args[0]}: ${args[1]}`;
          if (typeof q === "string" && q.includes("anchor-name")) return false;
          return orig(...args);
        };
      });
    }
    await navigateAndSettle(page, `${origin}${base}${id}/`);
    await page.waitForFunction(
      () => {
        const wrap = document.querySelector(".demo-stage-wrap");
        const island = wrap?.querySelector("astro-island");
        const panel = document.querySelector(".param-panel");
        return Boolean(
          island && !island.hasAttribute("ssr") && wrap.querySelector(".demo-stage") && panel && !panel.closest("astro-island")?.hasAttribute("ssr"),
        );
      },
      { timeout: HYDRATE_TIMEOUT_MS },
    );
    const settle = async () => {
      await settleFrame(page);
      await sleep(ANCHOR_SETTLE_MS);
    };
    const PROBE_BY_KIND = { ink: PROBE_ANCHOR_INK, popup: PROBE_ANCHOR_FLOAT, track: PROBE_ANCHOR_TRACK };
    const probe = () => page.evaluate(PROBE_BY_KIND[spec.kind] ?? PROBE_ANCHOR_FLOAT, spec);
    const inject = (css) =>
      page.evaluate((c) => {
        let st = document.getElementById("__anchor-probe");
        if (!st) {
          st = document.createElement("style");
          st.id = "__anchor-probe";
          document.head.appendChild(st);
        }
        st.textContent = c;
      }, css);
    const remove = () => page.evaluate(() => document.getElementById("__anchor-probe")?.remove());
    const setStageW = (w) =>
      page.evaluate((v) => {
        const el = document.querySelector(".demo-stage-wrap .demo-stage");
        if (el) el.style.width = v;
      }, w ? `${w}px` : "");
    const refresh = async () => {
      if (spec.refresh === "resize") {
        await page.evaluate(() => window.dispatchEvent(new Event("resize")));
        await settle();
        return true;
      }
      const info = await page.evaluate((src) => {
        const re = new RegExp(src, "i");
        const s = [...document.querySelectorAll('.param-panel input[type="range"]')].find((x) => re.test(x.getAttribute("aria-label") ?? ""));
        if (!s) return null;
        const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
        const target = Number(s.value) - Number(s.min) >= Number(s.max) - Number(s.value) ? s.min : s.max;
        const prev = s.value;
        set.call(s, target);
        s.dispatchEvent(new Event("input", { bubbles: true }));
        s.dispatchEvent(new Event("change", { bubbles: true }));
        return { label: s.getAttribute("aria-label"), prev, target };
      }, spec.refresh);
      if (!info) return false;
      await settle();
      await page.evaluate((info) => {
        const s = [...document.querySelectorAll('.param-panel input[type="range"]')].find(
          (x) => (x.getAttribute("aria-label") ?? "") === info.label,
        );
        if (!s) return;
        const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
        set.call(s, info.prev);
        s.dispatchEvent(new Event("input", { bubbles: true }));
        s.dispatchEvent(new Event("change", { bubbles: true }));
      }, info);
      await settle();
      return true;
    };
    await settle();
    if (spec.kind === "track") {
      // 活动件不越出轨道(登记了 segments 的再判正好占一格):加载后 / 舞台收窄后 / 舞台恢复后
      const check = async (label) => {
        const p = await probe();
        if (p.missing) {
          add("anchoring-harness", `${label}:找不到 ${p.missing.join(" / ")}`);
          return false;
        }
        m.checks += 1;
        const dSlot = p.fill ? Math.max(p.fill.dW, p.fill.dSlot) : 0;
        m.maxDrift = Math.max(m.maxDrift, p.out, dSlot);
        if (p.out > ANCHOR_TOL_PX) {
          add("anchoring-off-track", `${label}:活动件越出轨道 ${p.out}px(活动件宽 ${p.moverW} / 轨道宽 ${p.trackW})`);
        }
        if (dSlot > ANCHOR_TOL_PX) {
          add("anchoring-off-track", `${label}:活动件没有对齐格位(宽差 ${p.fill.dW}px / 格线差 ${p.fill.dSlot}px;${p.fill.segments} 格)`);
        }
        return true;
      };
      if (spec.park) {
        // 默认停在轨道正中 / 左端的演示先停到一端:轨变窄后停旧位才露得出来
        if (spec.park.click) {
          const el = await page.$(spec.park.click);
          if (el) await el.click();
        } else {
          await page.focus(spec.park.focus);
          await page.keyboard.press(spec.park.key);
        }
        await settle();
      }
      const r0 = await probe();
      if (!(await check("加载后"))) return;
      await setStageW(spec.stageWidth);
      await settle();
      await check("舞台收窄后");
      await setStageW(0);
      await settle();
      const r2 = await probe();
      await check("舞台恢复后");
      // 轨恢复原宽后活动件要回到加载时的位置:停在端的要跟到新的端,只被钳进墙的会留在半途
      if (r2 && !r2.missing && r0 && !r0.missing) {
        const d = +Math.abs(r2.x - r0.x).toFixed(2);
        m.checks += 1;
        m.maxDrift = Math.max(m.maxDrift, d);
        if (d > ANCHOR_TOL_PX) add("anchoring-stale", `舞台恢复后与加载后位置差 ${d}px(轨宽 ${r0.trackW} → ${r2.trackW})`);
      }
      return;
    }
    if (spec.kind === "ink") {
      const check = async (label) => {
        const p = await probe();
        if (p.missing) {
          add("anchoring-harness", `${label}:找不到 ${p.missing.join(" / ")}`);
          return false;
        }
        m.checks += 1;
        m.maxDrift = Math.max(m.maxDrift, p.dPos, p.dSize);
        if (!p.visible) add("anchoring-not-open", `${label}:指示条不可见`);
        if (Math.max(p.dPos, p.dSize) > ANCHOR_TOL_PX) {
          add("anchoring-ink-misaligned", `${label}:指示条与活动项差 位置 ${p.dPos}px / 长度 ${p.dSize}px`);
        }
        return true;
      };
      const cut = async (label) => {
        await page.focus(spec.item);
        await page.keyboard.press("ArrowRight");
        await settle();
        await check(label);
      };
      const cutBack = async (label) => {
        await page.focus(spec.item);
        await page.keyboard.press("ArrowLeft");
        await settle();
        await check(label);
      };
      if (!(await check("加载后"))) return;
      await inject(spec.fontCss);
      await settle();
      await check("字体度量变化后");
      await cut("方向键 → 之后");
      await cut("方向键 →→ 之后");
      await cutBack("方向键 ← 之后");
      await cutBack("方向键 ←←(切回)之后");
      await remove();
      await settle();
      await check("字体恢复后");
      return;
    }
    // popup 型:可见 + 不脱锚(加载后 / 全部恢复后)+ 每一轮「刺激后 vs 强制重算后」+ 恢复后对比加载后
    const read = async (label) => {
      const p = await probe();
      if (p.missing) {
        add("anchoring-harness", `${label}:找不到 ${p.missing.join(" / ")}`);
        return null;
      }
      m.checks += 1;
      if (!p.visible) add("anchoring-not-open", `${label}:浮层不可见(display / visibility / opacity / 尺寸)`);
      return p;
    };
    const drift = (label, a, b) => {
      const d = +Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)).toFixed(2);
      m.checks += 1;
      m.maxDrift = Math.max(m.maxDrift, d);
      if (d > ANCHOR_TOL_PX) add("anchoring-stale", `${label}:两次位置差 ${d}px`);
    };
    const detached = (label, p) => {
      m.checks += 1;
      if (p.gap > ANCHOR_GAP_PX) add("anchoring-detached", `${label}:浮层与锚点的盒间距 ${p.gap}px`);
    };
    const round = async (label) => {
      const r1 = await read(label);
      if (!r1) return null;
      if (!(await refresh())) {
        add("anchoring-harness", `${label}:找不到 refresh 滑杆(aria-label 匹配 ${spec.refresh})`);
        return null;
      }
      const r2 = await read(`${label}·重算后`);
      if (!r2) return null;
      drift(`${label} vs 强制重算后`, r1, r2);
      return r2;
    };
    const r0 = await read("加载后");
    if (!r0) return;
    detached("加载后", r0);
    await inject(spec.fontCss);
    await settle();
    await round("字体度量变化后");
    await remove();
    await settle();
    await round("字体恢复后");
    await setStageW(spec.stageWidth);
    await settle();
    await round("舞台收窄后");
    await setStageW(0);
    await settle();
    const r8 = await round("舞台恢复后");
    if (r8) {
      detached("全部恢复后", r8);
      drift("全部恢复后 vs 加载后", r0, r8);
    }
  } catch (err) {
    add("anchoring-harness", err?.message ?? String(err));
  } finally {
    await page.close().catch(() => {});
  }
}

// ── 单条目全流程 ──
async function runEntry(browser, origin, base, id, distDir) {
  const rec = { id, ok: false, reasons: [], details: {}, m: {}, frames: {} };
  const add = (reason, detail) => {
    if (!rec.reasons.includes(reason)) rec.reasons.push(reason);
    if (detail && !rec.details[reason]) rec.details[reason] = truncate(String(detail), 400);
  };
  const pageRel = join(...id.split("/"), "index.html");
  if (!existsSync(join(distDir, pageRel))) {
    add("page-missing", `dist 缺页面:${pageRel}`);
    return rec;
  }
  const tEntry = Date.now();
  const consoleErrors = [];
  const pageErrors = [];
  let page = null;
  try {
    page = await browser.newPage();
    await preparePage(page, consoleErrors, pageErrors);
    const url = `${origin}${base}${id}/`;
    rec.m.url = url;
    const t0 = Date.now();
    try {
      await navigateAndSettle(page, url);
    } catch (err) {
      if (err instanceof EntryStop) {
        const [reason, detail] = err.message.split("|");
        add(reason, detail);
      } else if (err?.name === "TimeoutError") {
        add("load-failed", `导航/沉降超时:${truncate(err.message, 160)}`);
      } else {
        throw err;
      }
    }
    rec.m.loadMs = Date.now() - t0;

    // ⑦ 锚定自洽:登记了的条目在另开的全新页面上跑(页面打不开就不跑,免得叠一层 harness 噪音)
    const anchorSpec = ANCHORED[id];
    if (anchorSpec && !rec.reasons.includes("load-failed") && !rec.reasons.includes("page-missing")) {
      await assertAnchoring(browser, origin, base, id, anchorSpec, consoleErrors, pageErrors, rec, add);
    }

    if (rec.reasons.length === 0) {
      const demoHydrated = await assertHydrated(page, rec, add);
      if (demoHydrated) {
        const facts = await page.evaluate(PROBE_FACTS);
        rec.m.stageCount = facts.stageCount;
        rec.m.controlCount = facts.controlCount;
        const stageOk = !!facts.stageRect && facts.stageRect.width > 0 && facts.stageRect.height > 0;
        if (facts.stageCount === 0) add("stage-missing", "演示岛屿内没有 .demo-stage");
        else if (!stageOk) add("stage-zero-size", `舞台布局盒为空:${JSON.stringify(facts.stageRect)}`);
        const panelOk = facts.panel && facts.controlCount > 0;
        if (!facts.panel) add("panel-missing", "页面没有 .param-panel");
        else if (facts.controlCount === 0) add("panel-no-control", ".param-panel 内没有任何控件");
        if (stageOk && panelOk) {
          await assertInteractivity(page, rec, add, id);
          const recipe = getDemoRecipe(id);
          if (recipe?.cleanup) await recipe.cleanup(page);
        }
        if (panelOk) await assertKeyboard(page, rec, add);
      }
    }
  } catch (err) {
    add("harness-error", err?.message ?? String(err));
  } finally {
    if (page) await page.close().catch(() => {});
    // ① 整条会话收集到的 console error / 未捕获异常(任何路径都汇总,含加载失败/未水合)
    if (consoleErrors.length > 0) add("console-error", `${consoleErrors.length} 条,首条:${consoleErrors[0]}`);
    if (pageErrors.length > 0) add("uncaught-exception", `${pageErrors.length} 条,首条:${pageErrors[0]}`);
    rec.m.consoleErrors = consoleErrors;
    rec.m.pageErrors = pageErrors;
    rec.m.entryMs = Date.now() - tEntry;
    rec.ok = rec.reasons.length === 0;
  }
  return rec;
}

// ── 基线 ──
function loadBaseline(path) {
  if (!existsSync(path)) return null;
  let parsed;
  try {
    parsed = JSON.parse(readFileSync(path, "utf8"));
  } catch (err) {
    console.error(`${TAG}:FAIL — 基线解析失败(${path}):${err?.message ?? err};删除该文件后重跑 --all 可重建`);
    process.exit(1);
  }
  if (!parsed || typeof parsed !== "object" || parsed.version !== BASELINE_VERSION || !parsed.failures || typeof parsed.failures !== "object") {
    console.error(`${TAG}:FAIL — 基线格式不符(version 应为 ${BASELINE_VERSION},且含 failures 表):${path};删除该文件后重跑 --all 可重建`);
    process.exit(1);
  }
  const failures = {};
  for (const [id, reasons] of Object.entries(parsed.failures)) {
    failures[id] = Array.isArray(reasons) ? reasons.filter((r) => typeof r === "string") : [];
  }
  return { ...parsed, failures };
}

/** 只清本门禁自己的产物:被检条目的帧目录(逐条模式也清,避免「上次失败这次通过」留下陈旧帧)
 *  与全量模式的汇总文件;目录里其它东西一概不碰 */
function cleanProof(outDir, ids, all) {
  for (const id of ids) {
    const dir = join(outDir, ...id.split("/"));
    if (existsSync(dir)) rmSync(dir, { recursive: true, force: true });
  }
  const summary = join(outDir, SUMMARY_FILE);
  if (all && existsSync(summary)) rmSync(summary, { force: true });
}

function writeFrames(outDir, rec) {
  const written = [];
  for (const [key, buf] of Object.entries(rec.frames)) {
    const file = join(outDir, ...rec.id.split("/"), `${FRAME_FILES[key]}.png`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, buf);
    written.push(relative(root, file).split("\\").join("/"));
  }
  rec.m.frames = written;
}

/** 单条实测数字(控制台行用;与汇总 JSON 的 m 字段同源) */
function metricsLine(r) {
  const m = r.m ?? {};
  const parts = [];
  if (m.hydrateMs !== undefined) parts.push(`水合 ${m.hydrateMs}ms`);
  if (m.stageClip) parts.push(`舞台 ${m.stageClip.width}×${m.stageClip.height}${m.stageClip.fullyVisible ? "" : "(部分可见)"}`);
  if (m.controlCount !== undefined) parts.push(`面板控件 ${m.controlCount}`);
  if (m.stimulus && !m.invalid) {
    const a = m.applied ?? {};
    const what =
      m.stimulus.kind === "slider"
        ? `滑杆「${m.stimulus.label}」${a.before}→${a.target}`
        : `${m.stimulus.kind}${a.key ? `「${a.key}」` : ""}${a.before !== undefined ? ` ${a.before}→${a.target}` : ""}`;
    if (m.dynamicPhaseAware) {
      parts.push(`${what} · normal-motion/phase-aware 验证通过`);
    } else {
      const first =
        m.changeLatencyMs === null || m.changeLatencyMs === undefined
          ? "未见变化帧"
          : `首变 @${m.changeLatencyMs}ms(${m.latencySource === "frame-timestamp" ? "帧时间戳" : "截图完成·仪器降级"})`;
      parts.push(
        `${what} · 静置 ${m.restWaitMs === undefined ? "-" : `${m.restWaitMs}ms`}/相邻帧差 ${m.restDiffPx} · 舞台 +${m.changeDiffPx}px · ${first}`,
      );
    }
  }
  if (m.tabPresses !== undefined) parts.push(`Tab×${m.tabPresses}→${m.tabTarget ?? "未入面板"}`);
  if (m.focusDiffPx !== undefined) {
    const how =
      m.focusSource === "frame-timestamp" ? "帧" : `截图·${m.focusFallbackWhy ?? "回退"}`;
    parts.push(`焦点环 diff ${m.focusDiffPx}px(${how})`);
  }
  const ce = m.consoleErrors?.length ?? 0;
  const pe = m.pageErrors?.length ?? 0;
  if (ce || pe) parts.push(`console error ${ce} / 未捕获异常 ${pe}`);
  if (m.retried) parts.push(`首测作废已整条重测(${m.firstAttemptInvalid})`);
  if (m.invalid) parts.push(`重测仍作废:${m.invalid}`);
  if (m.anchoring) {
    parts.push(
      `⑦锚定 ${m.anchoring.kind === "ink" ? "指示条" : m.anchoring.kind === "track" ? "轨道" : "浮层"} ${m.anchoring.checks} 次检查 · 最大偏差 ${m.anchoring.maxDrift}px`,
    );
  }
  return parts.join(" · ");
}

// ── 主流程 ──
const args = parseArgs(process.argv.slice(2));
const distDir = args.dist ?? join(root, "dist");
const outDir = args.out ?? join(root, "out", "demo-gate-proof");
const baselinePath = args.baseline ?? join(root, "out", "demo-gate-baseline.json");
const BASE = readConfigBase(root);
const allIds = listEntryIds(join(root, "src", "content", "entries"));

if (!existsSync(distDir)) {
  console.error(`${TAG}:FAIL — dist missing: ${distDir} — run "pnpm run build" first`);
  process.exit(1);
}

let ids;
if (args.all) {
  ids = allIds;
} else {
  const known = new Set(allIds);
  const bad = args.ids.filter((id) => !known.has(id));
  if (bad.length > 0) {
    console.error(`${TAG}:未知条目 id:${bad.join(", ")}(须为 src/content/entries/<分类>/<slug>)`);
    process.exit(2);
  }
  ids = [...new Set(args.ids)];
}

const edge = findEdgeExecutable();
if (!edge) {
  if (process.env["ATLAS_ALLOW_NO_BROWSER"] === "1") {
    console.log(`${TAG}:SKIP — 未探测到 Microsoft Edge(ATLAS_ALLOW_NO_BROWSER=1,按 check:visual 同约定放行)`);
    process.exit(0);
  }
  console.error(`${TAG}:FAIL — 未探测到 Microsoft Edge\n${NO_BROWSER_GUIDANCE}`);
  process.exit(1);
}

const baseline = args.all ? loadBaseline(baselinePath) : null;
cleanProof(outDir, ids, args.all);
mkdirSync(outDir, { recursive: true });

let serverHandle;
try {
  serverHandle = await startStaticServer(distDir, BASE);
} catch (err) {
  console.error(`${TAG}:FAIL — 本地静态服务器启动失败:${err?.message ?? err}`);
  process.exit(1);
}
const origin = `http://127.0.0.1:${serverHandle.port}`;

let browser;
let profileDir;
let browserWSEndpoint;
try {
  ({ browser, profileDir, browserWSEndpoint } = await launchEdge(edge));
} catch (err) {
  serverHandle.server.close();
  if (process.env["ATLAS_ALLOW_NO_BROWSER"] === "1") {
    console.log(`${TAG}:SKIP — Edge 启动失败(ATLAS_ALLOW_NO_BROWSER=1,按约定放行):${err?.message ?? err}`);
    process.exit(0);
  }
  console.error(`${TAG}:FAIL — Edge 启动失败:${err?.message ?? err}\n${NO_BROWSER_GUIDANCE}`);
  process.exit(1);
}
const debugPort = new URL(browserWSEndpoint).port;

console.log(`${TAG}:Edge = ${edge}`);
console.log(
  `${TAG}:dist 静态伺服 ${origin}${BASE}(模式:${args.all ? `全量 ${ids.length} 条` : `逐条 ${ids.length} 条`};${THEME};prefers-reduced-motion:reduce;证据目录 ${outDir})`,
);

const results = [];
let aborted = null;
const streak = {};
const pad = String(ids.length).length;
try {
  for (const [i, id] of ids.entries()) {
    let rec = await runEntry(browser, origin, BASE, id, distDir);
    if (rec.m?.invalid) {
      // 测量作废(环境时钟跳变 / 合成器被饿死)不是条目的结论:换新页面整条重测一次,再作废才保留 harness-error
      const firstAttempt = rec.m.invalid;
      instrument.retried += 1;
      rec = await runEntry(browser, origin, BASE, id, distDir);
      if (rec.m) {
        rec.m.retried = true;
        rec.m.firstAttemptInvalid = firstAttempt;
      }
    }
    results.push(rec);
    if (!rec.ok || args.proofAll) writeFrames(outDir, rec);
    const base = baseline ? baseline.failures[id] ?? [] : null;
    const added = base ? rec.reasons.filter((r) => !base.includes(r)) : rec.reasons;
    const verdict = rec.ok ? "PASS" : base && added.length === 0 ? "FAIL·基线内" : "FAIL";
    const metrics = metricsLine(rec);
    const detail = rec.ok
      ? ` · ${metrics}`
      : ` — ${rec.reasons.join("; ")}${rec.reasons.filter((r) => rec.details[r]).map((r) => `\n      · ${r}:${rec.details[r]}`).join("")}` +
        (metrics ? `\n      实测:${metrics}` : "");
    console.log(`  [${String(i + 1).padStart(pad, " ")}/${ids.length}] ${verdict} ${id}${detail}`);
    // 整体性故障熔断:同一原因码连续命中达阈值即中止
    for (const reason of rec.reasons) {
      if (!(reason in STREAK_ABORT)) continue;
      streak[reason] = (streak[reason] ?? 0) + 1;
      if (streak[reason] >= STREAK_ABORT[reason]) {
        aborted = `「${reason}」连续 ${streak[reason]} 条,判定为整体性故障(门禁自身或构建产物),中止余下 ${ids.length - i - 1} 条`;
      }
    }
    for (const reason of Object.keys(streak)) {
      if (!rec.reasons.includes(reason)) streak[reason] = 0;
    }
    if (aborted) break;
  }
} finally {
  try {
    await closeEdge(browser, profileDir, debugPort);
  } catch (err) {
    console.error(`${TAG}:WARN — Edge 关闭/临时 profile 清理失败(不影响判定):${err?.code ?? err?.message ?? err}`);
  }
  serverHandle.server.close();
}

// ── 汇总 ──
const failed = results.filter((r) => !r.ok);
const harnessErrors = failed.filter((r) => r.reasons.includes("harness-error"));
const reasonCounts = {};
const stimulusCounts = {};
for (const r of results) {
  for (const reason of r.reasons) reasonCounts[reason] = (reasonCounts[reason] ?? 0) + 1;
  if (r.m?.stimulus) stimulusCounts[r.m.stimulus.kind] = (stimulusCounts[r.m.stimulus.kind] ?? 0) + 1;
}
const sortedReasonCounts = Object.fromEntries(Object.entries(reasonCounts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])));

if (args.all) {
  const compact = (r) => {
    const m = r.m ?? {};
    const keep = {};
    for (const key of [
      "hydrateMs",
      "loadMs",
      "entryMs",
      "stageCount",
      "controlCount",
      "scrollY",
      "restWindows",
      "restWaitMs",
      "restDiffPx",
      "changeDiffPx",
      "changeLatencyMs",
      "latencySource",
      "postFrames",
      "tabPresses",
      "tabTarget",
      "focusDiffPx",
      "focusSource",
      "focusFallbackWhy",
      "invalid",
      "retried",
      "firstAttemptInvalid",
      "frames",
    ]) {
      if (m[key] !== undefined) keep[key] = m[key];
    }
    if (m.stimulus) keep.stimulus = m.stimulus;
    if (m.applied) keep.applied = m.applied;
    if (m.anchoring) keep.anchoring = m.anchoring;
    if (m.consoleErrors?.length) keep.consoleErrors = m.consoleErrors;
    if (m.pageErrors?.length) keep.pageErrors = m.pageErrors;
    return { id: r.id, ok: r.ok, reasons: r.reasons, details: r.details, m: keep };
  };
  writeFileSync(
    join(outDir, SUMMARY_FILE),
    `${JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        gate: "check-demos",
        edge,
        viewport: DESKTOP_VIEWPORT,
        theme: THEME,
        reducedMotion: true,
        stageChangeBudgetMs: STAGE_CHANGE_BUDGET_MS,
        maxTabPresses: MAX_TAB_PRESSES,
        totals: { entries: ids.length, checked: results.length, passed: results.length - failed.length, failed: failed.length, harnessErrors: harnessErrors.length },
        reasonCounts: sortedReasonCounts,
        stimulusCounts,
        instrument: { ...instrument },
        aborted,
        entries: results.map(compact),
      },
      null,
      2,
    )}\n`,
  );
}

console.log(
  `${TAG}:汇总 — 共 ${results.length} 条 · 通过 ${results.length - failed.length} · 失败 ${failed.length}(其中 harness-error ${harnessErrors.length})` +
    (aborted ? `;已中止:${aborted}` : ""),
);
if (failed.length > 0) {
  console.log(`${TAG}:原因分布 — ${Object.entries(sortedReasonCounts).map(([k, v]) => `${k} ×${v}`).join(", ")}`);
}
console.log(`${TAG}:⑤ 刺激类型 — ${Object.entries(stimulusCounts).map(([k, v]) => `${k} ×${v}`).join(", ") || "无"}`);
const anchoredResults = results.filter((r) => r.m?.anchoring);
if (anchoredResults.length > 0) {
  const anchoringMax = Math.max(...anchoredResults.map((r) => r.m.anchoring.maxDrift));
  const anchoringFailed = anchoredResults.filter((r) => r.reasons.some((x) => x.startsWith("anchoring-")));
  console.log(
    `${TAG}:⑦ 锚定自洽 — ${anchoredResults.length} 条 · 检查 ${anchoredResults.reduce((n, r) => n + r.m.anchoring.checks, 0)} 次 · 最大偏差 ${anchoringMax}px · 容差 ${ANCHOR_TOL_PX}px` +
      (anchoringFailed.length > 0 ? ` · 未过 ${anchoringFailed.length} 条:${anchoringFailed.map((r) => r.id).join(", ")}` : " · 全部通过"),
  );
}
if (instrument.focusFallbackScroll > 0) {
  console.log(
    `${TAG}:INFO — ⑥ 有 ${instrument.focusFallbackScroll} 条在重放 Tab 时页面被演示控件滚走,焦点环按设计改用截图取证(落点未动,仅视口变了)`,
  );
}
if (instrument.retried > 0) {
  console.log(
    `${TAG}:INFO — ${instrument.retried} 条首测因环境抖动(时钟跳变 / 合成器被饿死)作废并整条重测,以重测结果为准(明细见各条 m.firstAttemptInvalid)`,
  );
}
if (instrument.tapInvalid > 0 || instrument.focusFallbackDegraded > 0 || instrument.sentinelMiss > 0 || instrument.ackFailures > 0) {
  console.error(
    `${TAG}:WARN — 测量仪器(屏幕流)有降级:⑤ 拿不到首帧而回退截图 ${instrument.tapInvalid} 条、⑥ 回退截图(非滚动原因) ${instrument.focusFallbackDegraded} 条、哨兵帧等不到 ${instrument.sentinelMiss} 次、ack 失败 ${instrument.ackFailures} 次(请排查后重跑)`,
  );
}

// ── 退出码 ──
if (aborted || harnessErrors.length > 0) {
  console.error(`${TAG}:FAIL — 门禁自身故障(harness-error ${harnessErrors.length} 条${aborted ? `;${aborted}` : ""}),本次结果不可用作基线,请排查后重跑`);
  process.exit(1);
}

if (!args.all) {
  if (failed.length > 0) {
    console.error(`${TAG}:FAIL — ${failed.length}/${results.length} 条未过:${failed.map((r) => r.id).join(", ")}`);
    process.exit(1);
  }
  const anchoredCount = results.filter((r) => r.m?.anchoring).length;
  console.log(
    `${TAG}:PASS — ${results.length} 条全部通过六项断言${anchoredCount > 0 ? `(其中 ${anchoredCount} 条另过第七项「锚定自洽」)` : ""}`,
  );
  process.exit(0);
}

// --all:与基线比对
if (!baseline) {
  writeFileSync(
    baselinePath,
    `${JSON.stringify(
      {
        version: BASELINE_VERSION,
        note: "check-demos(--all)既有失败基线:只对相对本文件新增的失败 exit 1;重建 = 删除本文件后重跑 --all",
        generatedAt: new Date().toISOString(),
        entries: ids.length,
        failures: Object.fromEntries(failed.map((r) => [r.id, [...r.reasons].sort()])),
      },
      null,
      2,
    )}\n`,
  );
  console.log(
    `${TAG}:基线不存在 → 已写出 ${baselinePath}(记录 ${failed.length} 条既有失败:${failed.map((r) => r.id).join(", ") || "无"})并 exit 0`,
  );
  console.log(
    failed.length > 0
      ? `${TAG}:PASS(建基线)— 既有失败已入基线,下次 --all 起只拦新增失败`
      : `${TAG}:PASS(建基线)— 全部通过,基线为空`,
  );
  process.exit(0);
}

const newFailures = [];
const resolved = [];
for (const r of results) {
  const base = baseline.failures[r.id] ?? [];
  const added = r.reasons.filter((x) => !base.includes(x));
  if (added.length > 0) newFailures.push({ id: r.id, added, reasons: r.reasons });
}
for (const [id, base] of Object.entries(baseline.failures)) {
  const r = results.find((x) => x.id === id);
  const gone = base.filter((x) => !r || !r.reasons.includes(x));
  if (gone.length > 0) resolved.push({ id, gone, still: r ? r.reasons : [] });
}
for (const f of newFailures) {
  console.error(`  [新增失败] ${f.id} — 新增原因:${f.added.join(", ")}(本次全部:${f.reasons.join(", ")})`);
}
for (const f of resolved) {
  console.log(`  [已消除] ${f.id} — ${f.gone.join(", ")}${f.still.length ? `(仍余:${f.still.join(", ")})` : "(整条已通过)"}`);
}
if (resolved.length > 0) console.log(`${TAG}:基线可收缩 — ${resolved.length} 条的原因码已不再失败;删除 ${baselinePath} 后重跑 --all 可重建`);
if (newFailures.length > 0) {
  console.error(`${TAG}:FAIL — 相对基线新增 ${newFailures.length} 条失败:${newFailures.map((f) => f.id).join(", ")}`);
  process.exit(1);
}
console.log(`${TAG}:PASS — 相对基线无新增失败(基线内既有失败 ${failed.length} 条)`);
process.exit(0);
