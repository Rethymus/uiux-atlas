// V20 阶段 5|行为族(家族八)构建器:把阶段 0 候选模式清单(out/design-study/v20/phase0-候选模式清单.md)
// 落成词汇矩阵 data/vocabulary/families/behavior.json,并把收录词合并进 SKOS(data/vocabulary/concepts.json)。
//
// 轴:B1 行为族别(时间 / 状态 / 流 / 输入 / 环境,即阶段 0 的五族)× B2 生命周期相位(启动 / 进行 / 打断 / 收束,
// 与打断矩阵模板同构)→ 20 格。格的状态沿用 V19 五态;阶段 0 的「有据不收录」对应「有据不适用」。
// 一格可多行(同格第二个词);stats 按首行主判定计数(与 check-vocabulary 同口径)。
//
// 方言(同型异名)只收机器面上核得到的:XState / Motion 取自 npm 冻结语料的类型声明
// (scripts/vocabulary/behavior-dialect-claims.mjs → out/design-study/v20/vocab-evidence/behavior-dialects.json),
// Radix / Ant / TDesign / Chakra 取自 V19 冻结语料(26-vocab-p1/extract/components-*.json 的 props 面),平台取自规范笔记。
// 核不到的不收;有词形无机器面的进 SKOS pending。
//
// 幂等:重跑会先摘掉本脚本上次写入的概念(按 provenance 标记识别)再并入,stats 按概念逐条重算。
// 用法:node scripts/vocabulary/build-behavior-family.mjs [--check](--check 只核对不落盘,内容与入库版不一致则 exit 1)
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { toLf } from "../lib/eol.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const CHECK = process.argv.includes("--check");
const MARK = "scripts/vocabulary/build-behavior-family.mjs(V20 阶段 5)";
const NOTES = "out/design-study/v20/notes/";
const EVID = "out/design-study/v20/vocab-evidence/behavior-dialects.json";
const CORPORA = "26-vocab-p1/extract/"; // 工作区冻结语料(仓库外),与 V19 七族同源

const note = (file, source) => ({ source, artifact: NOTES + file });
const firstParty = (entry) => ({ source: `站内条目 ${entry}(第一方条目;其 sources 为一手来源)`, artifact: `src/content/entries/${entry}/schema.json` });
/** 方言取自条目 sources 登记的一手来源(不是组件库 API 面)——如实标注来源类型 */
const sourceDialect = (vendor, name, entry) => ({ vendor, name, source: `条目 ${entry} 的 sources 登记(一手来源,非组件库 API 面)`, artifact: `src/content/entries/${entry}/schema.json` });
const claim = (vendor, name, id) => ({ vendor, name, claim: id });
const corpus = (artifact, source) => ({ source, artifact: CORPORA + artifact });

/* ───────── 矩阵行(阶段 0 候选模式清单的机器化;每行一格词或一格判定) ───────── */
const AXES = [
  { id: "B1", name: { zh: "行为族别", en: "behavior group" }, values: ["时间", "状态", "流", "输入", "环境"] },
  { id: "B2", name: { zh: "生命周期相位", en: "lifecycle phase" }, values: ["启动", "进行", "打断", "收束"] },
];
const cellId = (g, p) => `B1${g}×B2${p}`;

const ROWS = [
  // ── 时间族 ──
  {
    id: cellId("时间", "启动"), state: "收录", concept: "bh-orchestration", term: "orchestration(编排:启动次序与节拍容差)",
    definition: { zh: "多个动效的启动次序与节拍容差:谁先谁后是语义(先行者到达后继者才启动读作因果,同时启动读作并列),节拍偏差在容差内不读作乱序。写成时序不变量,不靠观感。", en: "The start order and beat tolerance across several animations: which starts first is meaning (a later item starting only once the earlier arrives reads as causal, simultaneous starts read as peers), and drift within tolerance is not read as disorder. Specified as timing invariants rather than by eye." },
    dialects: [claim("XState", "after(延迟转移)", "xstate-after"), claim("XState", "raise(内部事件)", "xstate-raise")],
    evidence: [note("m3-transition-patterns.md", "M3 转场模式:Lateral 节「elements are grouped and slide in unison」"), note("m3-easing-duration.md", "M3 easing/duration 配对表"), firstParty("motion/stagger-orchestration")],
    note: "阶段 0 A3「编排(stagger/orchestration 的时序不变量)」,一手依据 M3 + Lasseter 1987(可达性台账)。spring 的参数面未在 motion@15.0.3 的 framer-motion 声明里出现(见 SKOS pending),不收方言。",
  },
  {
    id: cellId("时间", "进行"), state: "收录", concept: "bh-easing-semantics", term: "easing semantics(缓动语义)",
    definition: { zh: "缓动曲线按语义配对而非按手感:进场用减速曲线(元素从远处到达并停下),永久退场用加速曲线(离开且不回头),可召回的退场用强调曲线;M3 的五条贝塞尔各司其职。", en: "Easing curves are paired by meaning, not by feel: decelerate for entering (arriving from a distance and stopping), accelerate for permanent exits (leaving with no return), emphasized for exits that can be recalled; M3's five béziers each have an assigned role." },
    dialects: [claim("Motion", "transition { type: \"spring\" }", "motion-spring"), { vendor: "Material Design 3", name: "emphasized / emphasized-decelerate / emphasized-accelerate / standard / standard-accelerate", artifact: NOTES + "m3-tokens-specs.md" }],
    evidence: [note("m3-easing-duration.md", "M3 easing/duration 原则"), note("m3-tokens-specs.md", "M3 token 规格:5 条贝塞尔"), firstParty("motion/easing-pairs")],
    note: "阶段 0 A4。spring 作为「无固定时长的物理动画」仍是待提取(一手:Motion 声明里的 type: \"spring\" 已核到,第二一手未齐)。",
  },
  {
    id: cellId("时间", "进行"), state: "收录", concept: "bh-cadence", term: "cadence(节拍:帧驱动落字 / 步进 / scrub)",
    definition: { zh: "事件按固定节拍发生(如每 10ms 落一段),时间轴可被外力 scrub(推进、冻结、回放);测量台架据此逐拍读数,是行为可测的前提。", en: "Events fire on a fixed beat (one segment every 10 ms, say) and the timeline can be scrubbed (advanced, frozen, replayed) by an external driver; measurement harnesses read state beat by beat on this basis. It is the precondition for behavior being measurable." },
    dialects: [{ vendor: "WAAPI", name: "Animation.currentTime / startTime(时间轴 scrub)", artifact: NOTES + "waapi-spec.md" }, claim("XState", "after(延迟转移)", "xstate-after")],
    evidence: [note("waapi-spec.md", "WAAPI §4.4.3 The current time of an animation / §4.3 Timelines"), firstParty("components/ai-streaming-response")],
    note: "阶段 0 A6「逐帧节奏(帧驱动落字/步进,时间轴 scrub)」。台架实现见 scripts/lib/clock-shim.mjs 与 timeline-shim.mjs。",
  },
  {
    id: cellId("时间", "打断"), state: "收录", concept: "bh-interruption-matrix", term: "interruption matrix(可打断转场全谱)",
    definition: { zh: "把每个状态 × 每个事件的结果列成矩阵(进场中被返回、退场中被重开、双触发、参数中途变更)并写明不变量:任何打断都落在一个写明的合法态,没有未定义的落点。打断是默认路径,不是异常路径。", en: "Listing the outcome of every state × event pair as a matrix (back while entering, reopen while exiting, double triggers, parameter changes mid-flight) plus the invariants: every interruption lands in a declared legal state, with no undefined landing. Interruption is the default path, not the exception." },
    dialects: [claim("XState", "transition { on: EVENT → target }", "xstate-transition-target"), claim("XState", "cancel(撤销尚未到期的延迟动作)", "xstate-cancel-delayed"), claim("Motion", "AnimatePresence mode: \"sync\" | \"wait\" | \"popLayout\"", "motion-presence-mode"), claim("Motion", "AnimationPlaybackControls { pause, stop, complete, cancel }", "motion-playback-controls"), { vendor: "WAAPI", name: "Animation.play() / pause() / cancel() / finish()", artifact: NOTES + "waapi-spec.md" }, { vendor: "Radix", name: "forceMount(在场由调用方控制)", ...corpus("components-radix.json", "Radix 组件 API 面") }],
    evidence: [note("waapi-spec.md", "WAAPI §4.4 Animations(playing / pausing / canceling)"), note("vt-spec.md", "View Transitions 规范:skipTransition"), note("wwdc233.md", "WWDC233 Designing Fluid Interfaces(视频页;文字稿未取到)"), corpus("components-radix.json", "Radix 组件 API 面(forceMount)")],
    note: "阶段 0 A1「可打断转场全谱」,种子① components/blocking-loading 落地。模板见 phase0-打断矩阵模板.md。",
  },
  {
    id: cellId("时间", "打断"), state: "收录", concept: "bh-seamless-rate", term: "seamless rate change(无缝变速)",
    definition: { zh: "动画进行中改播放速率不跳帧:新速率在当前进度处生效,已过时间保持。同构不变量:忙档中途改时长不动已武装的期限(期限保持)。", en: "Changing the playback rate mid-animation without a jump: the new rate takes effect at the current progress and elapsed time is preserved. The isomorphic invariant: changing the duration mid-busy does not move the armed deadline (deadline holding)." },
    dialects: [{ vendor: "WAAPI", name: "Animation.updatePlaybackRate()", artifact: NOTES + "waapi-spec.md" }],
    evidence: [note("waapi-spec.md", "WAAPI §4.4.15 Speed control(seamless update)"), firstParty("components/blocking-loading")],
    note: "阶段 0 A2「无缝变速」。站内的同构实测:阻断式加载的「忙档中途改 busyDuration 不重置计时器」。",
  },
  {
    id: cellId("时间", "收束"), state: "收录", concept: "bh-duration-tokens", term: "duration tokens(时长档位)",
    definition: { zh: "过渡时长的离散档位(M3:Emphasized 500/400/200ms,Standard 300/250/200ms,按行程分小 / 中 / 大)。相邻档位的差须超过可辨阈才有意义——档宽由时长判别实验实测,不凭手感。", en: "Discrete duration steps for transitions (M3: Emphasized 500/400/200 ms and Standard 300/250/200 ms for small / medium / large travel). A gap between neighbouring steps is only meaningful if it exceeds the discrimination threshold — step width comes from a measured JND, not from feel." },
    dialects: [{ vendor: "Material Design 3", name: "md.sys.motion.duration.* (extra-long / long / medium / short)", artifact: NOTES + "m3-tokens-specs.md" }, { vendor: "WAAPI", name: "EffectTiming.duration", artifact: NOTES + "waapi-spec.md" }],
    evidence: [note("m3-easing-duration.md", "M3 easing/duration 配对表"), note("m3-tokens-specs.md", "M3 token 规格"), firstParty("motion/m3-duration-tokens")],
    note: "档宽的实测依据:感知实验 2(时长判别阈),数据待真人被试采集。",
  },
  // ── 状态族 ──
  {
    id: cellId("状态", "启动"), state: "收录", concept: "bh-shared-element", term: "shared element transition(共享元素搬家)",
    definition: { zh: "同一个元素在两个布局位置之间连续补间(卡片 → 详情主图):两端赋同一个名字,浏览器按名字配对旧 / 新快照补间位置与宽高,其余内容交叉淡化。名字任一时刻只能有一个持有者。", en: "One element tweens continuously between two layout positions (card → detail hero): both ends carry the same name, the browser pairs the old and new snapshots by that name and tweens position and size while the rest cross-fades. At most one holder of the name at any time." },
    dialects: [{ vendor: "CSS View Transitions", name: "view-transition-name", artifact: NOTES + "vt-spec.md" }, claim("Motion", "layoutId(共享元素)", "motion-layout-id"), { vendor: "Material Design 3", name: "Container transform", artifact: NOTES + "m3-transition-patterns.md" }],
    evidence: [note("vt-spec.md", "View Transitions 规范 L1"), note("m3-transition-patterns.md", "M3 Container transform"), firstParty("motion/view-transitions")],
    note: "阶段 0 B1,种子② motion/view-transitions 落地。跨文档搬家(MPA View Transition,VT 规范第二部分)本格第二行待提取。",
  },
  { id: cellId("状态", "启动"), state: "待提取", note: "阶段 0 B5「跨文档搬家(MPA View Transition)」:VT 规范第二部分待深读。" },
  { id: cellId("状态", "进行"), state: "cross-ref", crossRef: "families/feedback.json(F1 阶段 × F2 阻断性:进行中 / 完成 / 失败 / 空态 / 占位骨架 的静置态词形归反馈家族)", note: "状态进行中的「长什么样」是反馈家族的词;行为族只管何时进、何时出、被打断落到哪。" },
  {
    id: cellId("状态", "打断"), state: "收录", concept: "bh-supersede", term: "supersede(顶替:新过渡顶掉旧过渡)",
    definition: { zh: "新过渡不与旧过渡排队:开始新过渡时把旧过渡直接跳到结尾,终态跟随最后一次操作;被顶掉的过渡不得再移动焦点或改状态。", en: "A new transition never queues behind the old one: starting it skips the old transition to its end, the end state follows the last action, and a superseded transition must not move focus or set state again." },
    dialects: [{ vendor: "CSS View Transitions", name: "ViewTransition.skipTransition()", artifact: NOTES + "vt-spec.md" }, { vendor: "WAAPI", name: "replace state(replaced / removed)", artifact: NOTES + "waapi-spec.md" }, claim("Motion", "AnimatePresence mode: \"sync\" | \"wait\" | \"popLayout\"", "motion-presence-mode")],
    evidence: [note("vt-spec.md", "View Transitions 规范:同一时刻仅一个过渡,新过渡 skip 旧过渡"), note("waapi-spec.md", "WAAPI §5.5 Replacing animations"), firstParty("motion/view-transitions")],
    note: "由种子② 的打断矩阵提炼(entering×back / exiting×open 行)。阶段 0 未单列,属深化。",
  },
  { id: cellId("状态", "打断"), state: "待提取", note: "阶段 0 B4「乐观更新与回滚」:一手依据不足(工程实践为主,规范无此名)。" },
  {
    id: cellId("状态", "收束"), state: "收录", concept: "bh-exit-presence", term: "exit presence(退场完成前不卸载)",
    definition: { zh: "退场动画播完才卸载(不是立刻移出 DOM):退场期间元素仍在场,动画结束事件到来才卸载;被打断(重开)时取消这次卸载。", en: "Unmount only after the exit animation finishes, rather than removing from the DOM at once: the element stays present during exit and is removed on the animation-end event; an interruption (reopen) cancels the pending removal." },
    dialects: [{ vendor: "Radix", name: "forceMount", ...corpus("components-radix.json", "Radix 组件 API 面:DialogContent / TooltipContent / DropdownMenuContent") }, { vendor: "Ant Design", name: "destroyOnHidden / destroyTooltipOnHide / destroyPopupOnHide", ...corpus("components-antd.json", "antd@6.7.3 API 面:Tooltip / Popover / Drawer / Dropdown") }, { vendor: "TDesign", name: "destroyOnClose", ...corpus("components-tdesign.json", "tdesign-react@1.19.0 API 面:Dialog / Drawer / Popup") }, claim("Motion", "usePresence / isPresent", "motion-ispresent"), claim("Motion", "finished: Promise", "motion-finished")],
    evidence: [corpus("components-radix.json", "Radix 组件 API 面"), corpus("components-antd.json", "Ant Design 组件 API 面"), corpus("components-tdesign.json", "TDesign 组件 API 面"), note("waapi-spec.md", "WAAPI §4.4.11 The current finished promise")],
    note: "阶段 0 B2。Radix presence 源码(animationend + CSS.escape 比对)见可达性台账,未入 notes,不单独引为工件。骨架→内容交接(零位移交接)本格第二行待提取。",
  },
  { id: cellId("状态", "收束"), state: "待提取", note: "阶段 0 B3「骨架→内容交接(零位移交接)」:M3 skeleton loaders 节有一句,第二一手未齐;站内 motion/skeleton-loading 已有条目。" },
  // ── 流族 ──
  { id: cellId("流", "启动"), state: "待提取", note: "流开始的首拍与读屏播报时机(role=log 何时开始播报):一手依据未齐。" },
  {
    id: cellId("流", "进行"), state: "收录", concept: "bh-stream-cadence", term: "streaming cadence(流式落字时序)",
    definition: { zh: "流式文本的逐段落字:固定节拍吐出、未闭合语法先按闭合态渲染、已完成的段落不重渲;落后时的丢字策略写明,不静默。", en: "Token-by-token streaming text: segments arrive on a fixed beat, unclosed syntax renders as if closed, completed paragraphs are not re-rendered, and the drop policy (merging or skipping when behind) is declared, not silent." },
    dialects: [sourceDialect("AI SDK", "smoothStream(delayInMs)", "components/ai-streaming-response"), sourceDialect("Streamdown", "animated(fadeIn / blurIn / slideUp)", "components/ai-streaming-response")],
    evidence: [firstParty("components/ai-streaming-response"), note("waapi-spec.md", "WAAPI 时间线(tick 语义)")],
    note: "阶段 0 C1。方言取自条目 sources(第一方条目登记的一手来源),不是组件库 API 面——如实区分。",
  },
  {
    id: cellId("流", "打断"), state: "收录", concept: "bh-stream-interruption", term: "stream interruption(流式打断)",
    definition: { zh: "用户打断流式输出:上滚立即解除锁底(不防抖)、停止 / 继续保留已落字、重播归零。每次打断后的落点与恢复点都写明。", en: "The user interrupting a stream: scrolling up releases the sticky bottom immediately (no debounce), stop / resume keep the text already laid down, replay resets. The landing state and the resume point after each interruption are declared." },
    dialects: [sourceDialect("use-stick-to-bottom", "isAtBottom(用户滚动与程序滚动区分)", "components/ai-streaming-response")],
    evidence: [firstParty("components/ai-streaming-response"), note("hig-motion.md", "HIG Motion「Let people cancel motion」")],
    note: "由种子③ 的打断矩阵提炼(13 行:streaming / paused / done × pause / continue / replay / param-change / rm-toggle)。",
  },
  {
    id: cellId("流", "收束"), state: "收录", concept: "bh-stream-handoff", term: "stream handoff(流完成交接)",
    definition: { zh: "流结束的交接:光标摘除、末段落定、正文保持不动。完成是一条计时器 / 事件转移,不是从「不再变化」推断出来的。", en: "The handoff at the end of a stream: the caret is removed, the last paragraph settles, the body stays still. Completion is a declared timer or event transition, not something inferred from nothing changing." },
    dialects: [sourceDialect("Streamdown", "caret(仅流式期间显示,结束移除)", "components/ai-streaming-response")],
    evidence: [firstParty("components/ai-streaming-response")],
    note: "阶段 0 C1 的「完成交接」子项。",
  },
  // ── 输入族 ──
  { id: cellId("输入", "启动"), state: "待提取", note: "阶段 0 D2 的启动半边:按压启动的 pointerType 归一化(mouse / touch / keyboard / screen-reader),React Aria usePress 单源。" },
  {
    id: cellId("输入", "进行"), state: "收录", concept: "bh-scroll-driven", term: "scroll-driven animation(滚动驱动:scrub 型 / 事件驱动型)",
    definition: { zh: "进度由滚动位置驱动的动画(scrub 型:进度 = 滚动映射,可逆、无固定时长),区别于由滚动事件触发的一次性转场(事件驱动型)。两型时间语义不同,不得共用一条时长。", en: "Animations whose progress is driven by scroll position (scrub type: progress maps from scroll, reversible, with no fixed duration), as distinct from one-shot transitions triggered by scroll events (event-driven type). The two have different time semantics and must not share one duration." },
    dialects: [{ vendor: "CSS Scroll-driven Animations", name: "animation-timeline: scroll() / view()", artifact: NOTES + "scroll-anim-spec.md" }, claim("Motion", "useScroll", "motion-usescroll")],
    evidence: [note("scroll-anim-spec.md", "scroll-driven animations 规范"), firstParty("motion/scroll-driven-animations")],
    note: "阶段 0 D1「滚动驱动(scrub vs event-driven 两型)」。",
  },
  { id: cellId("输入", "打断"), state: "有据不适用", note: "阶段 0 D3「手势连续变形」有据不收录(本期):触屏手势的一手语料不在白名单(设备原厂页未核),待语料,不编造。", evidence: [{ source: "阶段 0 可达性台账:一手源不足,如实标注", artifact: "out/design-study/v20/phase0-候选模式清单.md" }] },
  { id: cellId("输入", "打断"), state: "待提取", note: "阶段 0 D2「可打断按压(press 归一化:pointerType 全谱)」:React Aria usePress 单源(notes/aria-usepress.md)。" },
  { id: cellId("输入", "收束"), state: "待提取", note: "惯性收尾(松手后的减速 / 吸附):站内 motion/inertia-gesture、motion/scroll-snap 已有条目,行为面的收束判据未立词。" },
  // ── 环境族 ──
  {
    id: cellId("环境", "启动"), state: "收录", concept: "bh-reduced-motion", term: "reduced-motion discipline(减弱动效纪律)",
    definition: { zh: "系统「减弱动效」是订阅而不是只读一次:开启时不启动任何非必要过渡。它是三层纪律的第一层(不启动 / 中途跳终态 / 终态完整),信息不得只靠动效传达。", en: "The system's reduced-motion setting is subscribed to, not read once: when on, no nonessential transition starts. It is the first of three disciplines (don't start / skip to the end mid-flight / complete final state), and information must never be carried by motion alone." },
    dialects: [{ vendor: "CSS", name: "prefers-reduced-motion", artifact: NOTES + "hig-motion.md" }, claim("Motion", "useReducedMotion()", "motion-use-reduced-motion"), claim("Motion", "MotionConfig reducedMotion: \"always\" | \"never\" | \"user\"", "motion-config-reduced")],
    evidence: [note("hig-motion.md", "HIG Motion「Make motion optional」(逐字)"), note("vt-spec.md", "View Transitions 规范:RM 下不启动过渡"), firstParty("principles/reduced-motion-final-state")],
    note: "阶段 0 E1「动效浓度偏好(RM 三层纪律)」。",
  },
  { id: cellId("环境", "进行"), state: "待提取", note: "阶段 0 E2「卡顿自适应(LoAF 感知降级)」:LoAF API 可达(台账 200),一手实践面待找。" },
  {
    id: cellId("环境", "打断"), state: "收录", concept: "bh-midflight-preference", term: "mid-flight preference change(进行中改系统偏好)",
    definition: { zh: "过渡进行中用户打开「减弱动效」:立即跳到终态(不把动画播完),不留仍在截获指针的覆盖层。", en: "The user turning on reduced motion while a transition is running: jump straight to the end state (do not finish the animation) and leave no overlay that still swallows pointer input." },
    dialects: [{ vendor: "CSS View Transitions", name: "ViewTransition.skipTransition()", artifact: NOTES + "vt-spec.md" }, claim("Motion", "MotionConfig reducedMotion", "motion-config-reduced")],
    evidence: [note("hig-motion.md", "HIG Motion"), note("vt-spec.md", "View Transitions 规范:RM / 卸载时主动 skipTransition"), firstParty("motion/view-transitions")],
    note: "三层纪律的第二层;站内实测见视图过渡的打断矩阵与盲复刻变异测试(rm-no-skip 逮住)。",
  },
  {
    id: cellId("环境", "收束"), state: "收录", concept: "bh-final-state", term: "final-state completeness(终态完整性)",
    definition: { zh: "任何直切、跳过或降级之后,终态与动画播完时完全一致:信息、焦点、可达性都不缺。动画只是包装,结果不依赖它。", en: "After any hard cut, skip or fallback the end state is identical to the one a completed animation would produce: information, focus and reachability are all intact. The animation is only a wrapper; the outcome never depends on it." },
    dialects: [{ vendor: "WAAPI", name: "Animation.finish() / fill modes", artifact: NOTES + "waapi-spec.md" }],
    evidence: [note("hig-motion.md", "HIG Motion「avoid using it as the only way to communicate important information」"), firstParty("principles/reduced-motion-final-state")],
    note: "三层纪律的第三层。",
  },
];

/* ───────── SKOS 概念(收录词;provenance 带 MARK,重跑幂等) ───────── */
const HEAD = {
  id: "behavior", kind: "family-head",
  prefLabel: { zh: "行为", en: "behavior" }, altLabel: [],
  definition: { zh: "以行为族别 × 生命周期相位(B1/B2)组织的行为词汇家族,20 格:交互何时启动、进行中保持什么、被打断落到哪、如何收束;判定单位是打断矩阵与不变量,不是观感。", en: "The behavior vocabulary family organized by behavior group × lifecycle phase (B1/B2), 20 cells: when an interaction starts, what holds while it runs, where an interruption lands, and how it settles; the unit of judgment is the interruption matrix plus invariants, not look and feel." },
  broader: [], related: [], relatedMatch: [], externalAuthority: [], disputed: [],
  provenance: [MARK, "out/design-study/v20/phase0-候选模式清单.md(阶段 0 五族 × 三态标注)"],
  notes: ["家族头概念:仅作 broader 双亲的挂靠点,不参与 E2 检索词"],
};
const RELATED = {
  "bh-orchestration": ["bh-cadence", "bh-duration-tokens"],
  "bh-easing-semantics": ["bh-duration-tokens"],
  "bh-cadence": ["bh-stream-cadence", "bh-orchestration"],
  "bh-interruption-matrix": ["bh-supersede", "bh-stream-interruption", "bh-seamless-rate", "bh-midflight-preference"],
  "bh-seamless-rate": ["bh-interruption-matrix"],
  "bh-duration-tokens": ["bh-easing-semantics", "bh-orchestration"],
  "bh-shared-element": ["bh-supersede"],
  "bh-supersede": ["bh-interruption-matrix", "bh-exit-presence", "bh-shared-element"],
  "bh-exit-presence": ["bh-supersede", "dialog", "tooltip", "toast"],
  "bh-stream-cadence": ["bh-stream-interruption", "bh-stream-handoff", "bh-cadence"],
  "bh-stream-interruption": ["bh-interruption-matrix", "bh-stream-cadence"],
  "bh-stream-handoff": ["bh-stream-cadence", "bh-final-state"],
  "bh-scroll-driven": ["bh-cadence"],
  "bh-reduced-motion": ["bh-midflight-preference", "bh-final-state"],
  "bh-midflight-preference": ["bh-reduced-motion", "bh-interruption-matrix"],
  "bh-final-state": ["bh-reduced-motion", "bh-duration-tokens"],
};
/** SKOS 待核对:有词形、无机器面(或机器面未齐)的行为方言 */
const PENDING = [
  { id: "P-27", conceptId: "behavior", item: "spring 参数(stiffness / damping / mass)", vendor: "Motion", reason: "motion@15.0.3 与 framer-motion@15.0.3 的类型声明里只核到 type: \"spring\"(index.d.ts 示例),参数面应在 motion-dom 类型里,本批未取;Apple UIKit spring 闭源", source: "out/design-study/v20/vocab-evidence/behavior-dialects.json(motion-spring 条)" },
  { id: "P-28", conceptId: "behavior", item: "跨文档 View Transition(MPA)", vendor: "CSS View Transitions", reason: "VT 规范第二部分待深读(notes/vt-spec.md 已入库,未提取同型异名)", source: "out/design-study/v20/notes/vt-spec.md" },
  { id: "P-29", conceptId: "behavior", item: "LoAF(长帧)感知降级", vendor: "LoAF API", reason: "API 页可达(阶段 0 台账 200),一手实践面待找;站内未立词", source: "out/design-study/v20/phase0-候选模式清单.md E2" },
];

const conceptsFromRows = () =>
  ROWS.filter((r) => r.state === "收录").map((r) => ({
    id: r.concept, kind: "term",
    prefLabel: { zh: r.term.match(/[(]([^)）]+)/)?.[1].split(/[:：]/)[0].trim() ?? r.term, en: r.term.match(/[a-z][a-z -]*(?=\()/)?.[0].trim() ?? r.term },
    altLabel: r.dialects.map((d) => ({ en: d.name.split("(")[0].trim(), vendor: d.vendor })),
    definition: r.definition,
    broader: ["behavior"],
    related: RELATED[r.concept] ?? [],
    relatedMatch: [], externalAuthority: [],
    disputed: [],
    provenance: [MARK, `families/behavior.json ${r.id}`],
    notes: [r.note],
  }));

/* ───────── 组装与落盘 ───────── */
const statsOf = (cells) => {
  const first = new Map();
  for (const c of cells) if (!first.has(c.id)) first.set(c.id, c.state);
  const count = (s) => [...first.values()].filter((v) => v === s).length;
  return { total: first.size, 收录: count("收录"), 有据不适用: count("有据不适用"), 待提取: count("待提取"), crossRef: count("cross-ref"), 争议: count("争议") };
};
const cells = ROWS.map(({ concept, ...c }) => c);
/** 方言台账:六家各取了什么机器面、实收几条——数字按格里的方言实算,不手填;机器面上没有对应词形的记零,不借用他家 */
const VENDOR_FACES = [
  ["XState", "npm xstate@5.33.5 的类型声明(out/design-study/v20/vocab-evidence/behavior-dialects.json)"],
  ["Motion", "npm framer-motion@15.0.3 的类型声明(motion@15.0.3 同版本;同一证据工件)"],
  ["Radix", "V19 冻结语料 components-radix.json(@radix-ui/react-*,2026-12-10)"],
  ["Ant Design", "V19 冻结语料 components-antd.json(antd@6.7.3)"],
  ["TDesign", "V19 冻结语料 components-tdesign.json(tdesign-react@1.19.0)"],
  ["Chakra", "V19 冻结语料 components-chakra.json(@chakra-ui/react@3.38.0)"],
];
const dialectCount = (vendor) => cells.reduce((n, c) => n + (c.dialects ?? []).filter((d) => d.vendor === vendor).length, 0);
const family = {
  family: "家族八:行为(Behavior)",
  agent: "V20 阶段 5(scripts/vocabulary/build-behavior-family.mjs)",
  date: "2026-12-21",
  axes: AXES,
  cells,
  stats: statsOf(cells),
  stats_note: "格 = 行为族别 × 生命周期相位的笛卡尔积(20);同格第二词不重复计数。阶段 0 的「有据不收录」按「有据不适用」入格;收录词全部进 SKOS 分片(broader → behavior)。",
  vendors: VENDOR_FACES.map(([vendor, face]) => {
    const n = dialectCount(vendor);
    return { vendor, face, dialects: n, ...(n === 0 ? { note: "机器面上没有在场 / 过渡 / 动画 / 延迟类的词形(逐组件 props 核对),不收方言——如实记零" } : {}) };
  }),
};

/* ───────── 落盘:矩阵 → families/behavior.json;SKOS → 分片 concepts-behavior.json ─────────
   不重写 V19 的 concepts.json:V19 的八份词表 JSON 格式各异(两种缩进、行内对象两种写法、一份 CRLF),
   没有一种格式化器能逐字节还原。行为族的 SKOS 另存分片,门禁(check-vocabulary.mjs)把分片与 concepts.json
   合并后做同一套校验;broader / related 边可跨分片,构建器按合并后的 id 集合自检。 */
const v19 = JSON.parse(readFileSync(join(root, "data", "vocabulary", "concepts.json"), "utf8"));
const concepts = [HEAD, ...conceptsFromRows()];
const n = (f) => concepts.reduce((s, x) => s + f(x), 0);
const part = {
  scheme: {
    id: v19.scheme.id,
    part: "behavior(家族八:行为)",
    version: "0.2.0-v20",
    generatedAt: "2026-12-21",
    charter: "out/design-study/v20/phase0-候选模式清单.md(阶段 0 五族 × 三态标注)+ phase0-打断矩阵模板.md",
    note: "SKOS 分片:与 concepts.json(V19,126 概念)合并成完整词表;本分片只含行为族(头概念 1 + 收录词),方言证据见 out/design-study/v20/vocab-evidence/behavior-dialects.json",
  },
  concepts,
  stats: {
    concepts: concepts.length,
    altLabels: n((x) => x.altLabel?.length ?? 0),
    broaderEdges: n((x) => x.broader?.length ?? 0),
    relatedEdges: n((x) => x.related?.length ?? 0),
    relatedMatchEdges: n((x) => x.relatedMatch?.length ?? 0),
    externalAuthorityEdges: n((x) => x.externalAuthority?.length ?? 0),
    disputed: concepts.filter((x) => (Array.isArray(x.disputed) ? x.disputed.length > 0 : !!x.disputed)).length,
    pending: PENDING.length,
    familyHeads: concepts.filter((x) => x.kind === "family-head").length,
    provenanceNotes: "计数由构建器按概念逐条回填;跨分片的 related 边(dialog / tooltip / toast)指向 V19 分片",
  },
  pending: PENDING,
};

// 自检:引用完整(按合并后的 id 集合)、id 不与 V19 分片撞车、方言 claim 可回溯、格数 = 乘积
const v19Ids = v19.concepts.map((c) => c.id);
const ids = new Set([...v19Ids, ...concepts.map((c) => c.id)]);
const problems = [];
if (ids.size !== v19Ids.length + concepts.length) problems.push("SKOS id 与 V19 分片撞车或分片内重复");
for (const c of concepts) for (const key of ["broader", "related"]) for (const t of c[key] ?? []) if (!ids.has(t)) problems.push(`${c.id}.${key} 断链 → ${t}`);
const evid = JSON.parse(readFileSync(join(root, EVID), "utf8"));
const okClaims = new Set(evid.claims.filter((c) => c.ok).map((c) => c.id));
for (const r of ROWS) for (const d of r.dialects ?? []) if (d.claim && !okClaims.has(d.claim)) problems.push(`${r.id} 方言 ${d.claim} 不在已核证据里`);
const product = AXES.reduce((p, a) => p * a.values.length, 1);
const uniq = new Set(cells.map((c) => c.id));
if (uniq.size !== product) problems.push(`格数 ${uniq.size} != 乘积 ${product}`);
if (family.stats.total !== product) problems.push("stats.total 与乘积不符");
if (problems.length) {
  console.error("build-behavior-family: FAIL");
  for (const p of problems) console.error(" -", p);
  process.exit(1);
}

const familyPath = join(root, "data", "vocabulary", "families", "behavior.json");
const partPath = join(root, "data", "vocabulary", "concepts-behavior.json");
const outputs = [
  [familyPath, `${JSON.stringify(family, null, 2)}\n`],
  [partPath, `${JSON.stringify(part, null, 2)}\n`],
];
const same = (p, text) => {
  try {
    // 入库版比对前归一换行(V29,../lib/eol.mjs):autocrlf 把入库的 LF 检出成 CRLF,不归一会把检出换行误报成「与构建器产物不一致」
    return toLf(readFileSync(p, "utf8")) === text;
  } catch {
    return false;
  }
};
const stale = outputs.filter(([p, text]) => !same(p, text));
if (CHECK) {
  if (stale.length) {
    console.error(`build-behavior-family: CHECK FAIL — ${stale.map(([p]) => relative(root, p)).join(" / ")} 与构建器产物不一致(重跑 node scripts/vocabulary/build-behavior-family.mjs)`);
    process.exit(1);
  }
  console.log(`build-behavior-family: CHECK OK (矩阵 ${family.stats.收录} 收录 / SKOS 分片 ${concepts.length} 概念)`);
} else {
  for (const [p, text] of outputs) writeFileSync(p, text);
  console.log(`build-behavior-family: WROTE ${outputs.map(([p]) => relative(root, p)).join(" + ")} (${family.stats.收录} 收录 / ${family.stats.待提取} 待提取 / ${family.stats.有据不适用} 有据不适用 / ${family.stats.crossRef} cross-ref;SKOS 分片 ${concepts.length} 概念,pending ${PENDING.length})`);
}
