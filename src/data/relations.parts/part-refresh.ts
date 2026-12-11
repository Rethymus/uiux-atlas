import type { CuratedRelation } from "../relations";

/**
 * 批次 R1-A(24 号路线图批次 1)新条目关系:CSS random() 与减动效终态和既有条目互链。
 * 「互链(反向供货)」四条从既有条目指向新条目:推荐面板里 curated 出向封顶 2 条
 * (NN/g 渐进披露),新条目若无入向关系则只有 2 条可用推荐,check-relations 的
 * 稀疏哨兵(MAX_SPARSE = 0)会拦截——reverse 层由这四条供给第 3 条。
 */
export const partRefresh: Record<string, CuratedRelation[]> = {
  // ── 互链(反向供货):既有条目 → 新条目 ──
  "motion/stagger-orchestration": [
    {
      slug: "layout/css-random",
      kind: "pairs-with",
      why: {
        zh: "本条把延迟按固定步长铺开(第 i 项 ≈ i × stagger);想要去掉节拍感的散开入场,改写 transition-delay: random(0ms, 400ms) 即可——两条互为「有节拍 / 无节拍」的分布对照。",
        en: "This entry lays delays out on a fixed step (item i ≈ i × stagger); for a de-metronomed scatter, write transition-delay: random(0ms, 400ms) instead — the two form the beat / no-beat distribution contrast.",
      },
      evidence: "交错是「固定步长的延迟分布」,随机散布是「无节拍的分布」,两者互为对方的教学反例",
    },
  ],
  "motion/demo-clock": [
    {
      slug: "layout/css-random",
      kind: "contrasts",
      why: {
        zh: "本条的确定性门禁禁用一切随机(场景必须是 f(seed, step) 纯函数);css-random 是镜像课:随机当主角,但站内捕获/录制仍要 seed 随机替代原生随机——两条一起读才知道「随机」在什么舞台上合法。",
        en: "This entry's determinism gates ban all randomness (scenes must be pure f(seed, step)); css-random is the mirror lesson: randomness as the lead, with seeded substitution still required for capture/recording — read together to learn where randomness is allowed on stage.",
      },
      evidence: "demo-clock 禁用一切随机(场景必须是 f(seed, step) 纯函数)",
    },
  ],
  "materials/grain-gradient": [
    {
      slug: "layout/css-random",
      kind: "pairs-with",
      why: {
        zh: "本条的噪点由 feTurbulence 滤镜生成——声明式、零 JS,baseFrequency/numOctaves 固定即复现;css-random 是另一条「可复现随机」路线:CSS random() 原生随机 + seeded mulberry32 的 JS 回退。同是「看起来随机、实则可控」,一个在滤镜层、一个在布局层。",
        en: "This entry's grain comes from the feTurbulence filter — declarative, zero JS, reproducible once baseFrequency/numOctaves are pinned; css-random is the other reproducible-randomness route: native CSS random() plus a seeded mulberry32 JS fallback. Both look random yet stay controllable — one at the filter layer, one at the layout layer.",
      },
      evidence: "seeded mulberry32 的 JS 回退(内联 top/left,同区间 / 同步长 / 同 key 语义)",
    },
  ],
  "motion/slot-spring": [
    {
      slug: "principles/reduced-motion-final-state",
      kind: "pairs-with",
      why: {
        zh: "本条在 reduce 下让滑签直落目标槽位,是单组件的终态示范;reduced-motion-final-state 把同一条纪律推广成全站三层(终态 + 告知 + 站内播放开关),组件做法与产品纪律对照着读。",
        en: "Under reduce this entry lands the tab directly on its target slot — a single-component final-state demo; reduced-motion-final-state generalizes the same discipline into the site-wide three layers (final state + notice + in-site play switch).",
      },
      evidence: "终态必须写在 CSS,不能只靠 JS",
    },
  ],
  "components/ai-thinking-indicator": [
    {
      slug: "principles/reduced-motion-final-state",
      kind: "pairs-with",
      why: {
        zh: "本条在 reduce 下停扫光与脉冲、保留静态标签,处理的是「指示器自身」;reduced-motion-final-state 补上产品层:终态呈现 + role=status 告知 + 站内播放开关——等待类 UI 恰是终态纪律最常失守的地方。",
        en: "Under reduce this entry stops the shimmer and pulse and keeps a static label — the indicator itself; reduced-motion-final-state adds the product layer: final-state rendering + role=status notice + in-site play switch, and waiting UIs are where that discipline fails most.",
      },
      evidence: "承担告知:一句话说明「呈现的是终态」",
    },
  ],
  // ── round30 浮层试点三新条目(sheet/popover/picture-in-picture)接线 ──
  // 出向 ≤2 + 至少 1 条「非出向目标」的入向(reverse 层供货,round26 去重教训)。
  "components/sheet": [
    {
      slug: "components/drawer",
      kind: "pairs-with",
      why: {
        zh: "同格(overlay ③-③-②)划界的另一半:抽屉=贴边停靠的滑入面板,本条=带遮罩的半模态页单;两者都从视口边缘锚定,分界在窗口构与关闭通道(抽屉无把手语义、页单可下滑关闭)——对照读才分得清什么时候用哪个。",
        en: "The other half of the same-cell boundary (overlay ③-③-②): drawer = edge-docked slide-in panel, sheet = masked semi-modal page; both anchor to a viewport edge — the split is window furniture vs dismissal affordances. Read together to know which to use.",
      },
      evidence: "抽屉是「贴边停靠的滑入面板」",
    },
    {
      slug: "components/modal",
      kind: "contrasts",
      why: {
        zh: "O1 轴的对照格(①-③-② vs ③-③-②):模态对话框遮罩盖住页面、外部内容 inert,页单遮罩让下层部分可见但不可交互;从 modal 切到 sheet 是「从打断降到穿插」的降级路径。",
        en: "The O1-axis contrast cell (①-③-② vs ③-③-②): a modal dialog masks the page and makes outside content inert, while a sheet's mask keeps it partly visible but non-interactive — modal→sheet is the interruption-to-inline downgrade path.",
      },
      evidence: "打开时遮罩盖住页面,对话框浮在遮罩上",
    },
    {
      slug: "components/popover",
      kind: "pairs-with",
      why: {
        zh: "半模态与非模态的并排课:页单带遮罩、下层部分可见但不可交互(dismissMode=modal/dismissible 是遮罩浓度旋钮);popover 无遮罩、点外即走(lightDismiss)——同一「关闭通道」设计在两格的两种答案。",
        en: "Semi-modal vs non-modal side by side: sheet carries a mask with the page partly visible but non-interactive (dismissMode=modal/dismissible is the mask dial); popover has no mask and closes on outside click (lightDismiss) — one dismissal design, two axis answers.",
      },
      evidence: "role=\"dialog\" + aria-modal=\"false\"——不遮罩、不抢焦点、下层仍可浏览",
    },
    {
      slug: "components/picture-in-picture",
      kind: "pairs-with",
      why: {
        zh: "家族边界课的两侧:页单是浮层家族 ③-③-②(半模态、遮罩半透),PiP 经 ②-②-③ cross-ref 判给窗口面板家族 ⑤×④ stacked(无遮罩、宿主级置顶)——同一「浮在上层」诉求,遮罩有无决定它活在哪个家族。",
        en: "Two sides of the family-boundary lesson: sheet lives in overlay ③-③-② (semi-modal, partial mask) while PiP crosses ②-②-③ into window-panel ⑤×④ stacked (no mask, host-level always-on-top) — the mask decides which family a floating layer belongs to.",
      },
      evidence: "⑤×④ 收录格 = picture-in-picture,W1=stacked(悬浮小窗)",
    },
  ],
  "components/popover": [
    {
      slug: "components/tooltip",
      kind: "pairs-with",
      why: {
        zh: "同格(②-①-①)分词的第一道界:tooltip=hover/focus 双触发的纯文本短说明,popover=点击触发的富内容可交互浮层;trigger 参数的 hover 档保留 ~100ms 意图延时就是从 tooltip 语义借来的。",
        en: "The first boundary within cell ②-①-①: tooltip = pure-text hint on hover/focus, popover = click-triggered rich interactive layer; the ~100ms intent delay in this entry's hover trigger is borrowed from tooltip semantics.",
      },
      evidence: "只有 hover 的实现把键盘用户排除在外",
    },
    {
      slug: "components/modal",
      kind: "contrasts",
      why: {
        zh: "本条的非模态语义 role=\"dialog\" + aria-modal=\"false\" 与模态对话框的第一道分界:不遮罩、不抢焦点、下层仍可浏览——lightDismiss 关掉后浮层消失而页面原地不动,modal 则把世界暂停。",
        en: "This entry's non-modal semantics (role=dialog + aria-modal=false) form the first boundary with the modal dialog: no mask, no focus grab, page still browsable — dismissing the popover leaves the page untouched; a modal pauses the world.",
      },
      evidence: "打开时遮罩盖住页面,对话框浮在遮罩上",
    },
  ],
  "components/picture-in-picture": [
    {
      slug: "materials/dimming-layer",
      kind: "pairs-with",
      why: {
        zh: "堆叠小窗浮在下层内容之上,「谁在最上面」的遮挡关系正是压暗层的领地:PiP 窗永不压暗下层(non-modal 自由层),与弹窗 ::backdrop 的遮罩语义相反——对照读理解两种浮层策略的层级语言。",
        en: "A stacked mini-window floats above lower content, and who's-on-top is exactly the dimming layer's territory: a PiP window never dims what's beneath (non-modal free layer), the opposite of a dialog ::backdrop — read together for the two layering strategies.",
      },
      evidence: "压暗层是叠在下层内容与前景之间的独立遮罩",
    },
    {
      slug: "layout/aspect-ratio",
      kind: "pairs-with",
      why: {
        zh: "PiP 小窗的尺寸参数(aspectRatio 16:9/4:3/free)落在 aspect-ratio 的语法面上:媒体小窗保持内在比例、面板形态 free 才伸缩——窗口构与媒体构的尺寸语义在这里交接。",
        en: "The PiP window's sizing parameter (aspectRatio 16:9/4:3/free) lands on aspect-ratio's syntax: media mini-windows keep intrinsic ratio, panel-form free stretches — where window furniture meets media semantics.",
      },
      evidence: "内容加载前用声明比例占位,加载后回退内在比例",
    },
  ],
  // 反向供货(popover/sheet → 新条目;来源均非对应新条目的出向目标,防 round26 去重吞并)
  "components/command-palette": [
    {
      slug: "components/sheet",
      kind: "contrasts",
      why: {
        zh: "同属浮层家族的两个极端格:command palette 是 O1① 输入捕获全屏(拦截键盘),页单是 O1③ 半模态贴边(遮罩半透、下层部分可见)——从「接管全部注意力」到「搭把手不打断」的连续谱两端。",
        en: "Two extreme cells of the overlay family: command palette is O1① input-capturing fullscreen (keyboard intercepted), sheet is O1③ semi-modal edge-anchored (partial mask, page partly visible) — the two ends of the attention continuum.",
      },
      evidence: "页单是「带遮罩的半模态面板」",
    },
  ],

  "layout/css-random": [
    {
      slug: "motion/stagger-orchestration",
      kind: "pairs-with",
      why: {
        zh: "交错是「固定步长的延迟分布」(第 i 项延迟 ≈ i × stagger),random() 是「无节拍的分布」——给每项写 transition-delay: random(0ms, 400ms) 就能得到去掉节拍感的散开入场,两者互为教学对照。",
        en: "Stagger is a fixed-step distribution of delays (item i ≈ i × stagger), while random() is a distribution without a beat — writing transition-delay: random(0ms, 400ms) per item de-metronomes the entrance; the two are each other's teaching contrast.",
      },
      evidence: "第 i 项的延迟 ≈ i × staggerChildren",
    },
    {
      slug: "motion/demo-clock",
      kind: "contrasts",
      why: {
        zh: "demo-clock 的确定性门禁禁用一切随机,而 random() 把随机当主角;站内捕获/录制场景要用 seed 随机替代原生随机才能逐帧复现,教学场景才放 random() 上台。",
        en: "demo-clock's deterministic gates ban all randomness while random() makes randomness the star; capture/recording scenarios must substitute seeded randomness for frame-exact replay, and only teaching scenarios let random() on stage.",
      },
      evidence: "场景状态是 f(seed, step) 的纯函数",
    },
  ],
  "principles/reduced-motion-final-state": [
    {
      slug: "motion/slot-spring",
      kind: "pairs-with",
      why: {
        zh: "卡槽弹簧已经示范了 reduce 下「直落目标槽位」的终态语义;本条把同一条纪律推广到全站:终态而非首帧 + role=status 提示 + 不改系统设置的站内播放开关。",
        en: "The slot spring already demonstrates the reduce-time 'land directly on the target slot' final-state semantics; this entry promotes the same discipline site-wide: final state over first frame + a role=status notice + an in-site play switch that never touches the system setting.",
      },
      evidence: "prefers-reduced-motion 时跳过弹簧,滑签直接落到目标槽位",
    },
    {
      slug: "principles/prefers-contrast",
      kind: "pairs-with",
      why: {
        zh: "prefers-contrast 展示了「用户偏好 → CSS 可响应状态」的媒体查询范式;本条处理同族的 prefers-reduced-motion,并补上媒体查询教不了的产品层:终态呈现、告知文案与站内覆盖。",
        en: "prefers-contrast shows the 'user preference → CSS-reactive state' media-query paradigm; this entry handles its sibling prefers-reduced-motion and adds the product layer a media query cannot teach: final-state rendering, the notice copy and the in-site override.",
      },
      evidence: "查询不支持的浏览器自动落到 no-preference 形态",
    },
    {
      slug: "components/ai-thinking-indicator",
      kind: "pairs-with",
      why: {
        zh: "思考中指示器在 reduce 下保留静态标签,是「信息不消失」的同款纪律;本条进一步要求呈现终态并用 role=status 明示发生了什么——等待类 UI 是终态纪律最常失守的地方。",
        en: "The thinking indicator keeps a static label under reduce — the same 'information never vanishes' discipline; this entry goes further: render the final state and say so via role=status — waiting UIs are where the final-state discipline fails most often.",
      },
      evidence: "prefers-reduced-motion 下停扫光与脉冲,保留静态文字标签",
    },
  ],
};
