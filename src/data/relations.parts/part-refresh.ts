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
