import type { CuratedRelation } from "../relations";

/**
 * 精选关系 part · nav-b(导航与标签的指示器语言乙批)—— 分文件填充层(批次 v13c-nav-b,
 * 23 号路线图第 2 轮 B3 / B5 / B11,调研 23b):覆盖 components/gooey-tabs、
 * components/pill-morph-tabs、components/m3-navigation-pill 三条新条目。
 * 本阶段不改 relations.ts,由接线阶段并入 curatedRelationSources。
 *
 * 面板覆盖设计(对齐 scripts/check-relations.mjs MAX_SPARSE=0 哨兵):
 * 精选层在 getRecommendations 里取前 2 条;三条新条目各配 ≥2 条高相关出边,另由既有近亲各出
 * 1 条指向新条目的边(theme-goo-filter / theme-css-blobbing → gooey-tabs,easing-pairs →
 * pill-morph-tabs,components/tabs → m3-navigation-pill),给新条目供第 3 条反向推导推荐;
 * 反向边的来源条目不与新条目前两条精选的目标重合,避免同目标去重后掉到 2 条。
 *
 * goo 家族分工(批次硬性要求:gooey-tabs 与站内 goo 家族双向声明):
 *  · motion/theme-goo-filter   = 滤镜数学本体(blur + alpha 阈值、三诫),宿主是切换钮滑块;
 *  · motion/theme-css-blobbing = 无 SVG 的 contrast+blur 通路(单色圆点);
 *  · motion/theme-metaball-bridge = 贝塞尔连接膜的逐帧 path;
 *  · components/gooey-tabs     = 同一滤镜数学迁移到标签栏宿主(液态层 / 文字层分离 +
 *                                滑移拉丝编排 + 降级链)。
 * gooey-tabs ↔ theme-goo-filter 这一对按批次要求双向建边(分工两边都要声明);
 * 其余各边仍守「同一无序条目对只建一条单向边」的纪律。
 *
 * 近亲划界(批次硬性要求;箭头即边的方向,同一无序对只建一条):pill-morph-tabs →
 * motion/slot-spring(位移物理 vs 确定时长的共享元素 morph)、pill-morph-tabs →
 * motion/flip-technique(两代引擎同一轨迹)、components/tabs → m3-navigation-pill
 * (沿轴滑动的 ink bar vs 原位展开的胶囊;从 tabs 出边,给导航栏条目供反向推荐)。
 * scroll-aware-nav 一族(scroll-aware-nav / dock-magnify / tab-panel-shift)归 part-nav-c.ts。
 *
 * 填写纪律(与既有 part 文件一致;违反任一条会在 astro build 失败 —— 见 relations.ts 的
 * assertRelationsValid 与 assertCuratedEvidence):
 *  · kind 用判定句式:requires =「读 A 之前必须理解 B」、extends =「A 读完后,B 是自然的下一步」、
 *    pairs-with =「A 与 B 常一起用」、contrasts =「A 与 B 易混/二选一」;
 *  · why 双语一句话,必须承诺目标页内容(禁止「更多/相关」空词单独成理由);
 *  · evidence 必填:目标条目 zh.mdx 或 schema.json 的逐字引文,≤60 字符,空白归一后做子串匹配;
 *  · 数量纪律:每条目 requires ≤2、其余合计 ≤5;
 *  · 不指向自身;不与既有精选(relations.ts 内联 + 其余 part)重复建边。
 */
export const partNavB: Record<string, CuratedRelation[]> = {
  /* ── Gooey 标签栏:同一滤镜数学、换宿主 ── */

  "components/gooey-tabs": [
    {
      slug: "motion/theme-goo-filter",
      kind: "requires",
      why: {
        zh: "goo 的滤镜数学在 theme-goo-filter 逐字展开:feGaussianBlur 抹开 alpha、feColorMatrix 只对 alpha 行做 18 −7 阈值、容器留出血与大面积性能三诫;本条不重讲数学,只负责同一滤镜迁移到标签栏宿主——先读它,再读本条的滑移编排。",
        en: "The filter math of goo unfolds verbatim in theme-goo-filter: feGaussianBlur smearing alpha, feColorMatrix thresholding only the alpha row at 18 −7, and the bleed and large-area performance rules; this entry never re-teaches the math and only owns the same filter migrated to the tab-bar host — read it first, then this entry's slide choreography.",
      },
      evidence: "滤镜加在容器上、容器留出血区、大面积资源消耗大",
    },
    {
      slug: "motion/theme-metaball-bridge",
      kind: "contrasts",
      why: {
        zh: "多滴融合的两条通路二选一:goo 滤镜靠 blur + 阈值把容器内形状粘连,零逐帧几何但不支持时整层退化;metaball 用一条贝塞尔连接膜逐帧重算 path,膜形可控、可多色、不依赖滤镜支持——要降级链选前者,要精确膜形选后者。",
        en: "Two routes to fusing droplets: the goo filter sticks shapes together by blur plus threshold with zero per-frame geometry but degrades as a whole layer when unsupported, while metaball recomputes a bezier membrane path every frame — controllable, multi-color and filter-independent; pick the first for a clean fallback chain, the second for precise membrane shapes.",
      },
      evidence: "用一条贝塞尔「连接膜」把两个圆焊成单条 path",
    },
    {
      slug: "components/tabs",
      kind: "extends",
      why: {
        zh: "tabs 条目给的是标签轴的 APG 语义骨架(tablist/tab/tabpanel、roving tabindex、自动激活判据)和指示条的有无开关;读完它再在本条看那枚装饰指示条如何升级成套 goo 滤镜的液态层,语义骨架原样不动。",
        en: "The tabs entry supplies the APG semantic skeleton of a tab axis (tablist/tab/tabpanel, roving tabindex, the auto-activation criterion) with an on/off switch for the indicator; after it, this entry shows how that decorative bar grows into a goo-filtered liquid layer while the semantic skeleton stays untouched.",
      },
      evidence: "是装饰层,不承担语义,宽度/位置由活动标签测量得出",
    },
  ],

  /* ── 共享元素胶囊指示器:View Transitions 的导航宿主 ── */

  "components/pill-morph-tabs": [
    {
      slug: "motion/view-transitions",
      kind: "requires",
      why: {
        zh: "共享元素 morph 的机制本体在 view-transitions:回调前后各拍一张快照、伪元素树承载旧新两侧、名字必须同时唯一否则整段被跳过、回调限 100ms;本条只负责把这些机制落到标签胶囊宿主,不重写 API。",
        en: "The mechanism of shared-element morphs lives in view-transitions: a snapshot on each side of the callback, the pseudo-element tree carrying old and new, names that must be unique or the whole transition is skipped, and the 100ms callback limit; this entry only lands those mechanics on the tab-pill host without rewriting the API.",
      },
      evidence: "同一时刻两个元素同名,整个过渡被跳过",
    },
    {
      slug: "motion/slot-spring",
      kind: "contrasts",
      why: {
        zh: "同是「一枚胶囊跨槽位」,两条物理不同、容易混:slot-spring 是位移物理——弹簧 300/25、可中断、带速度接力、有过冲;本条是确定时长的共享元素 morph——无过冲,View Transitions 下新过渡把旧过渡直接推到结尾。要手感读 slot-spring,要浏览器原生 morph 读本条。",
        en: "Both are 'one pill across slots' but with different physics, easy to conflate: slot-spring is displacement physics — a 300/25 spring, interruptible, with velocity handoff and overshoot; this entry is a fixed-duration shared-element morph — no overshoot, and under View Transitions a new transition skips the old straight to its end. Read slot-spring for feel, this entry for the browser-native morph.",
      },
      evidence: "槽位只是它的「家」,切换槽位 = 同一元素的物理位移",
    },
    {
      slug: "motion/flip-technique",
      kind: "pairs-with",
      why: {
        zh: "同一轨迹的两代引擎常一起用:支持 View Transitions 时走浏览器快照,其余环境落到手写 FLIP 兜底;flip-technique 把 First/Last 量测、反向 transform、只动 transform 的性能底线讲全,是本条 engine=flip 档的原理页。",
        en: "Two generations of engine often share one trajectory: browsers with View Transitions take the snapshot route, everything else falls back to hand-rolled FLIP; flip-technique covers the First/Last measuring, the inverted transform and the transforms-only performance floor — the theory page for this entry's engine=flip route.",
      },
      evidence: "重排时先更新数据/DOM 顺序,让浏览器一次性算出新布局",
    },
    {
      slug: "components/tabs",
      kind: "extends",
      why: {
        zh: "tabs 条目给的是标签轴的 APG 语义骨架与滑动指示条开关;读完它在本条看指示条如何升级成拆成三片命名的共享元素胶囊,语义骨架原样不动。",
        en: "The tabs entry supplies the APG semantic skeleton of a tab axis and its sliding-bar switch; after it, this entry shows how that bar grows into a shared-element pill split into three named pieces, with the semantic skeleton untouched.",
      },
      evidence: "是装饰层,不承担语义,宽度/位置由活动标签测量得出",
    },
  ],

  /* ── M3 导航栏活动指示器胶囊:官方 token 级复刻 ── */

  "components/m3-navigation-pill": [
    {
      slug: "motion/easing-pairs",
      kind: "requires",
      why: {
        zh: "指示器过渡用的 Standard 300ms + cubic-bezier(0.2, 0, 0, 1) 出自 M3 官方配对表:屏内起止的小面积过场取 Standard;easing-pairs 把「过场类型 → 曲线 + 时长」的六组配对讲全——先分清过场类型,才知道为什么给导航栏胶囊选 Standard 兜底。",
        en: "The indicator transition's Standard 300ms + cubic-bezier(0.2, 0, 0, 1) comes from M3's official pairing table: small in-place transitions take Standard; easing-pairs lays out all six 'transition type → curve + duration' pairings — know the transition type first, and the Standard stand-in for the navigation pill makes sense.",
      },
      evidence: "Standard 300ms 起止均在屏内",
    },
    {
      slug: "materials/m3-state-layers",
      kind: "pairs-with",
      why: {
        zh: "目的地的悬停 / 焦点 / 按压反馈是状态层:层色取 on-surface,百分比是全系统共用 token;本条把它铺在一整枚导航目的地上。注意两源不一致——m3-state-layers 记 m3.material.io 的焦点 / 按压 10%,本条按 Web token(v0.192)的 0.12 复刻。",
        en: "Hover, focus and press feedback on a destination is a state layer: colored on-surface with system-wide opacity tokens; this entry spreads it across a whole navigation destination. Note the source disagreement — m3-state-layers records m3.material.io's 10% for focus and press, while this entry replicates the Web token's (v0.192) 0.12.",
      },
      evidence: "单个控件不自行调整",
    },
    {
      slug: "motion/m3-spring-tokens",
      kind: "pairs-with",
      why: {
        zh: "expressive 档的 350ms + cubic-bezier(0.42, 1.67, 0.21, 0.90) 是 Expressive fast spatial token;m3-spring-tokens 给出 12 枚 token 的 Web 换算全表与 Compose 侧 damping/stiffness 对照,想换动效档先查它。",
        en: "The expressive route's 350ms + cubic-bezier(0.42, 1.67, 0.21, 0.90) is the Expressive fast spatial token; m3-spring-tokens provides the full Web conversion of all 12 tokens plus the Compose-side damping/stiffness reference — check it before swapping motion tiers.",
      },
      evidence: "Expressive fast spatial | (0.42, 1.67, 0.21, 0.90) | 350ms",
    },
  ],

  /* ── 既有近亲 → 新条目(给新条目供反向推导推荐;同批不重复建边) ── */

  "motion/theme-goo-filter": [
    {
      slug: "components/gooey-tabs",
      kind: "extends",
      why: {
        zh: "滤镜数学读完看它换宿主:gooey-tabs 把同一配方迁到标签栏——液态层与文字层分离、胶囊滑移时残滴滞留与目标凝滴的拉丝编排,以及无滤镜 / reduced-motion 的整链降级。",
        en: "After the filter math, watch it change host: gooey-tabs moves the same recipe into a tab bar — a liquid layer split from the text layer, the residue-and-seed thread choreography during the pill's slide, and the whole-chain fallback when filters or motion are unavailable.",
      },
      evidence: "文字层压在其上、从不进滤镜",
    },
  ],

  "motion/theme-css-blobbing": [
    {
      slug: "components/gooey-tabs",
      kind: "extends",
      why: {
        zh: "无 SVG 的 goo 通路读完,看 goo 在导航宿主上的完整形态:标签栏把液态层收在三枚同色形状上,配滑移编排与降级链,正好满足本条目的单色液体层前提。",
        en: "After the no-SVG goo route, see goo fully realized on a navigation host: the tab bar keeps its liquid layer to three same-colored shapes with slide choreography and a fallback chain — exactly this entry's single-color liquid precondition.",
      },
      evidence: "液态层里只有三枚同色形状",
    },
  ],

  "motion/easing-pairs": [
    {
      slug: "components/pill-morph-tabs",
      kind: "extends",
      why: {
        zh: "配对表读完看它在指示器上的落地:pill-morph-tabs 的胶囊三片以同一时长曲线补间,300ms + cubic-bezier(0.4, 0, 0.2, 1) 同时驱动 View Transitions 的 group 与 FLIP 的归位——同一组时长曲线贯穿三条通路。",
        en: "After the pairing table, see it land on an indicator: pill-morph-tabs tweens its three pill pieces on one timing curve, 300ms + cubic-bezier(0.4, 0, 0.2, 1) driving both the View Transitions groups and the FLIP return — one duration/curve pair running through all three routes.",
      },
      evidence: "三条 group 以同一时长曲线补间",
    },
  ],

  "components/tabs": [
    {
      slug: "components/m3-navigation-pill",
      kind: "contrasts",
      why: {
        zh: "标签轴的另一形态对照:M3 导航栏把选中标记做成垫在图标后的 64×32 胶囊,原位展开收拢而不是沿轴滑动,语义同为平级切换,按平台选型。",
        en: "Another form of the selection axis: the M3 navigation bar makes the mark a 64×32 pill behind the icon that unfolds in place rather than sliding along an axis — same peer-switching semantics, chosen by platform.",
      },
      evidence: "切换时胶囊在原位展开收拢,从不在目的地之间滑动",
    },
  ],
};
