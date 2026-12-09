import type { CuratedRelation } from "../relations";

/**
 * 精选关系 part · nav-c（批次 v13c-nav-c，23b 候选 B9/B10/B12）：
 * 覆盖 motion/scroll-aware-nav、components/dock-magnify、motion/tab-panel-shift。
 *
 * 面板覆盖设计（对齐 scripts/check-relations.mjs MAX_SPARSE=0 哨兵，做法同 part-slider-c）：
 * 精选层在 getRecommendations 里取前 2 条，三条新条目各配 2 条既有近亲出边
 * + 1 条族内有向环边（scroll-aware-nav → dock-magnify → tab-panel-shift → scroll-aware-nav）：
 * 三条无序对互不重复，每条新条目恰好「2 条精选出边 + 1 条反向推导入边 = 3 条」满格推荐，
 * 且不触碰既有条目的出边配额。环边之外另补的近亲边（slot-spring / smooth-craft /
 * page-transitions）只为图谱与目标页的反向推荐服务，不进本条目面板前两位。
 *
 * 边界声明（路线图 §二 R2 风险项）：
 *  · scroll-aware-nav 与 layout/position-sticky（先修机制）、motion/slot-spring（同族不同物理）
 *    逐条划界——sticky 管「停住」，slot-spring 管「选中在哪」，本条管「停住之后怎么收缩、材质化或显隐」；
 *  · dock-magnify 与 motion/magnetic-hover 方向相反（尺寸场 vs 位移吸附），互引区分；
 *  · tab-panel-shift 与 components/tabs 是宿主与规格的分工（语义在 tabs，数值在本条）。
 * gooey-tabs 与 goo 家族（motion/theme-goo-filter 等）的双向声明不在本 part：该条目由
 * v13c-nav-c 之外的作者产线负责，其 part 文件随该条目交付，本文件不重复建边。
 */
export const partNavC: Record<string, CuratedRelation[]> = {
  "motion/scroll-aware-nav": [
    {
      slug: "layout/position-sticky",
      kind: "requires",
      why: {
        zh: "先修机制：页头必须先靠 sticky 停在滚动容器顶，才谈得上停住之后的收缩与材质化——sticky 的滚动祖先陷阱（overflow 劫持）在本条目的内滚舞台里原样成立。",
        en: "The prerequisite mechanism: a header must first stick to the top of its scroll container before it can shrink or materialize — sticky's scroll-ancestor trap (overflow hijacking) applies verbatim to this entry's inner-scroll stage.",
      },
      evidence: "元素「随流滚动 → 触阈值停留」瞬时切换",
    },
    {
      slug: "motion/scroll-driven-animations",
      kind: "pairs-with",
      why: {
        zh: "同是「滚动 → 视觉」的两条路：那边是声明式 scroll() / view() 时间轴（零 JS、可离主线程），本条目是 JS 方向判定（Headroom 式上行 / 下行）——连续进度用时间轴，方向意图用事件，互补不互替。",
        en: "Two routes from scrolling to visuals: over there a declarative scroll() / view() timeline (zero JS, off the main thread), here a JS direction decision (Headroom-style up / down) — timelines for continuous progress, events for directional intent; complementary, never substitutable.",
      },
      evidence: "不附加 JS 监听——这正是声明式滚动驱动动画的意义",
    },
    {
      slug: "motion/slot-spring",
      kind: "contrasts",
      why: {
        zh: "同属导航动效但物理相反：滑签是可中断的物理弹簧（300/25，过冲约 3.8%），页头三态是定时缓动加状态判定——大面积的页头位移别借弹簧，过冲会在页头下方露出内容缝；一个管「选中在哪」，一个管「停住之后怎么收缩、材质化或显隐」。",
        en: "Both are navigation motion with opposite physics: the slot pill is an interruptible physical spring (300/25, about 3.8% overshoot) while the header's three states are a timed ease plus state rules — do not borrow the spring for a full-width header, whose overshoot would expose a content seam; one governs where selection is, the other how the pinned header shrinks, materializes, or hides.",
      },
      evidence: "切换槽位 = 同一元素的物理位移",
    },
    {
      slug: "components/dock-magnify",
      kind: "contrasts",
      why: {
        zh: "同是导航条对连续输入的响应，读的信号不同：滚动感知页头读滚动位置与方向（越过阈值收缩材质化、滚回阈值内恢复；hide 档下行藏、上行显），Dock 放大读指针位置（距离场调制尺寸）——一个服务滚动场景，一个服务悬停预览。",
        en: "Both are navigation bars answering a continuous input, but they read different signals: the scroll-aware header reads scroll position and direction (shrink and materialize past the threshold, restore within it; hide down and reveal up in hide mode) while the magnifying dock reads pointer position (a distance field modulating size) — one serves scrolling, the other hover preview.",
      },
      evidence: "导航项不再是 hover 开关,而是一个随指针起伏的标量场",
    },
  ],

  "components/dock-magnify": [
    {
      slug: "motion/magnetic-hover",
      kind: "contrasts",
      why: {
        zh: "方向相反的一对近亲：磁吸是把元素吸向指针（位移），Dock 放大是按指针距离调制尺寸（缩放）；磁吸条目自己把 macOS Dock 记作「距离场驱动 UI」的原型——两边互引区分。",
        en: "Near kin with opposite directions: magnetic hover pulls the element toward the pointer (translation) while the dock modulates size by distance to the pointer (scaling); the magnetic-hover entry itself names the macOS Dock as the distance-field prototype — the two cross-reference to stay distinct.",
      },
      evidence: "指针接近时图标按距离衰减放大",
    },
    {
      slug: "principles/fitts-law",
      kind: "pairs-with",
      why: {
        zh: "放大即「目标做大」：指针附近的图标连同命中区一起变大，正对 Fitts 定律「目标越大获取越快」；但它不能替代静止态的合规目标尺寸——触屏与减动效下仍是原尺寸。",
        en: "Magnification is 'make the target bigger': icons near the pointer grow together with their hit area, squarely in line with Fitts's law that larger targets are acquired faster; it never replaces a compliant resting target size — on touch and under reduced motion the original size is what remains.",
      },
      evidence: "点击热区远大于可视的 track(52×32dp)",
    },
    {
      slug: "motion/tab-panel-shift",
      kind: "extends",
      why: {
        zh: "指针在导航项上的放大预览读完，自然的下一步是选中之后内容怎么进场：标签面板沿标签轴 60px 滑入，把「点去哪」与「内容从哪来」接成一条方向线。",
        en: "After the pointer-driven preview on nav items, the natural next step is how content enters once selected: the tab panel slides in 60px along the tab axis, joining 'where I clicked' and 'where the content came from' into one direction line.",
      },
      evidence: "轴运动把「平级内容切换」读成空间关系",
    },
    {
      slug: "motion/smooth-craft",
      kind: "pairs-with",
      why: {
        zh: "rAF 节流、每帧只写 transform、不经 CSS 变量——Dock 放大是 smooth-craft 这条工艺纪律的高频现场，逐帧改自定义属性会让整棵子树样式失效。",
        en: "rAF throttling, transform-only per-frame writes, no CSS variables — the magnifying dock is the high-frequency proving ground for smooth-craft's discipline, since changing a custom property per frame invalidates the whole subtree's styles.",
      },
      evidence: "逐帧直写 `el.style.transform`",
    },
  ],

  "motion/tab-panel-shift": [
    {
      slug: "components/tabs",
      kind: "requires",
      why: {
        zh: "宿主与语义先修：tablist / tab / tabpanel、roving tabindex 与自动激活判据都在 components/tabs；那边只有「面板淡入上移 6px」的开关，本条目补上方向、位移与官方数值规格。",
        en: "Host and semantics first: tablist / tab / tabpanel, roving tabindex and the automatic-activation criterion all live in components/tabs; that entry only toggles a 6px fade-and-rise, and this one supplies direction, displacement and the official numeric spec.",
      },
      evidence: "on=指示条滑动 + 面板淡入上移;off=瞬时切换",
    },
    {
      slug: "motion/choreography",
      kind: "pairs-with",
      why: {
        zh: "「方向即空间模型」的面板级落点：新面板沿标签轴、从新标签所在一侧进入，正是 choreography 方向与内容来源一致原则的具体化；通用交错编排去那边读。",
        en: "The panel-level landing of 'direction is the spatial model': the incoming panel travels along the tab axis from the side of the new tab, choreography's direction-matches-content-origin rule made concrete; read the general stagger orchestration over there.",
      },
      evidence: "方向必须与内容的真实来源一致",
    },
    {
      slug: "motion/scroll-aware-nav",
      kind: "pairs-with",
      why: {
        zh: "两处空间与滚动语义并读：面板进场方向跟随标签轴（服务内容轴），滚动感知页头随滚动位置收缩材质化（滚回阈值内恢复），并在 hide 档按滚动方向下行藏、上行显——组合起来，用户不用读文档就能预判动效去向。",
        en: "Read the two spatial cues together: the panel's entry direction follows the tab axis (serving the content axis) while the scroll-aware header shrinks and materializes past the threshold (restoring within it) and hides down / reveals up in hide mode — combined, users can predict where motion goes without reading a manual.",
      },
      evidence: "方向即意图,页头始终为内容让路",
    },
    {
      slug: "motion/page-transitions",
      kind: "extends",
      why: {
        zh: "面板级的轴向滑入读完，屏级的同级转场（Lateral）是自然的下一步：整页 / 路由级的共享轴用 View Transitions 实现，模式配对与时长回 page-transitions 的模式表。",
        en: "After the panel-level axial slide, the screen-level peer transition (Lateral) is the natural next step: whole-page / route-level shared axes use View Transitions, with pattern pairings and durations back in the page-transitions pattern table.",
      },
      evidence: "lateral=成组齐滑无淡出,Standard 300ms",
    },
  ],
};
