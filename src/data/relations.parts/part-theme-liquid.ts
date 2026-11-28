import type { CuratedRelation } from "../relations";

/**
 * 精选关系 part · theme-liquid(液态主题切换族)—— 分文件填充层(批次 b35-theme-liquid):
 * relations.ts 的 curatedRelations 在构建期把本文件与其余五个 part 合并进注册表,
 * 既有内联内容原位保留、不搬动。本批覆盖 motion/theme-* 全部 10 条新条目
 * (wave-flood / turbulence-edge / reveal-wipes / flip-stagger / toggle-morph /
 * metaball-bridge / goo-filter / css-blobbing / water-fill / liquid-reveal),
 * 每条 2 条出边(面板精选层按 ≤2 截取)+ 族内互指;另由 motion/view-transitions、
 * color/theme-transition 两条既有条目出边指向新条目(给新条目供反向推导推荐)。
 *
 * 面板覆盖设计(与 scripts/check-relations.mjs MAX_SPARSE=0 哨兵对账):
 * 精选层在 getRecommendations 里只取前 2 条(relations.ts「本条目精选(≤2)」),
 * 故每条新条目 = 2 条出边(本条目精选)+ ≥1 条入边(别的条目指向它 → 反向推导)
 * = 面板恰 3 条;10 条新条目全部按此配平,无一稀疏。
 *
 * 填写纪律(违反任一条会在 astro build 失败 —— 见 relations.ts 的
 * assertRelationsValid 与 assertCuratedEvidence):
 *  · kind 用判定句式:requires =「读 A 之前必须理解 B」、extends =「A 读完后,B 是自然的下一步」、
 *    pairs-with =「A 与 B 常一起用」、contrasts =「A 与 B 易混/二选一」;
 *  · why 双语一句话,必须承诺目标页内容(禁止「更多/相关」空词单独成理由);
 *  · evidence 必填(新增精选关系硬性要求):目标条目 zh.mdx 或 schema.json 的
 *    逐字引文,≤60 字符,空白归一后做子串匹配,不命中即构建失败,
 *    报错写明本 part 文件 / from / to / 引文原文;
 *  · 数量纪律:每条目 requires ≤2、其余合计 ≤5;
 *  · 不指向自身;不与既有精选(relations.ts 内联 + 其余 part)重复建边
 *    (边仅存单向,同一无序条目对不重复)。
 */
export const partThemeLiquid: Record<string, CuratedRelation[]> = {
  /* ── 整屏揭示族:波浪涌入 · 湍流液缘 ── */

  "motion/theme-wave-flood": [
    {
      slug: "motion/theme-turbulence-edge",
      kind: "pairs-with",
      why: {
        zh: "平滑波身与湍流毛缘分层各司其职:波身由 JS 逐帧算 path,毛缘由滤镜静态扭出,两者可叠成「波身 + 毛缘」。",
        en: "The smooth wave body and the turbulent fringe split across two layers: the body is a per-frame JS path, the fringe a static filter distortion — stack them as body plus fringe.",
      },
      evidence: "两者可叠成「波身 + 毛缘」",
    },
    {
      slug: "motion/view-transitions",
      kind: "pairs-with",
      why: {
        zh: "液面 clipPath 挂靠的正是这套快照机制:回调前后各拍一张快照、渲染冻结、伪元素树承载旧新两侧——先懂机制再读液态配方。",
        en: "The liquid clipPath hangs off exactly this snapshot mechanism: a snapshot on each side of the callback, rendering frozen, old/new carried by the pseudo-element tree — mechanics first, liquid recipe second.",
      },
      evidence: "浏览器把回调前后的页面各拍一张快照,期间渲染冻结",
    },
  ],

  "motion/theme-turbulence-edge": [
    {
      slug: "motion/theme-goo-filter",
      kind: "contrasts",
      why: {
        zh: "同族液体滤镜二选一:goo 把容器内多个形状融成一体,湍流位移只扭单个遮罩的边——融合与扭边是两条通路,先分清再选。",
        en: "Two liquid-filter routes to choose between: goo fuses multiple shapes inside a container, turbulence displacement twists one mask's edge only — fusion vs fringe, decide before picking.",
      },
      evidence: "滤镜加在容器上",
    },
    {
      slug: "materials/grain-gradient",
      kind: "pairs-with",
      why: {
        zh: "同一枚 feTurbulence 的两种岗位:那边把噪声平铺成静态颗粒为渐变消色带,这边用 feDisplacementMap 把遮罩硬边扭成液缘。",
        en: "One feTurbulence, two jobs: there it tiles noise into a static grain layer that de-bands gradients, here feDisplacementMap twists a mask's hard edge into a liquid fringe.",
      },
      evidence: "噪点由内联 SVG 的 `feTurbulence` 滤镜生成",
    },
  ],

  /* ── 编排换肤族:揭示转场 · 逐张翻转 ── */

  "motion/theme-reveal-wipes": [
    {
      slug: "motion/stagger-orchestration",
      kind: "pairs-with",
      why: {
        zh: "液块级联就是 stagger 数学的纯 CSS 现场版:第一项 0 延迟立即入场、末项在 stagger×(n−1) 后启动,这里即第 i 块在 i×级联后擦除。",
        en: "The cell cascade is the stagger math performed in pure CSS: first item at zero delay, last at stagger×(n−1) — here the i-th cell wipes at i×cascade.",
      },
      evidence: "第一项 0 延迟立即入场,末项在 stagger × (n−1) 后启动",
    },
    {
      slug: "color/theme-transition",
      kind: "contrasts",
      why: {
        zh: "同一换肤骨架的两个几何答案易混:那边是官方圆形扩散(快照层被圆形 clip-path 逐步揭开),这边是其余几何的纯 overlay 逐块擦除。",
        en: "Two geometric answers on one re-skin skeleton, easy to blur: the official circle reveal (snapshot layer opened step by step by a circular clip-path) vs pure-overlay per-cell wipes of every other geometry.",
      },
      evidence: "旧状态截图置底、新状态截图被圆形",
    },
  ],

  "motion/theme-flip-stagger": [
    {
      slug: "motion/stagger-orchestration",
      kind: "pairs-with",
      why: {
        zh: "逐卡错峰就是同一套交错数学:第 i 项的延迟 ≈ i × stagger,这里把库版编排换成纯 CSS 3D 关键帧 + animationend 换面。",
        en: "Per-card offsets are the same stagger math — item i starts at ≈ i × stagger — recast here as pure-CSS 3D keyframes with face swaps hooked on animationend.",
      },
      evidence: "第 i 项的延迟 ≈ i × staggerChildren",
    },
    {
      slug: "motion/theme-reveal-wipes",
      kind: "pairs-with",
      why: {
        zh: "换肤编排的姊妹篇:那边液块按级联逐块擦除(第 i 块在 i × 级联后启动),这边卡片逐张翻到 90° 侧棱换装——同构时间结构两种块形。",
        en: "Sister orchestrations of re-skinning: cells wipe in cascade (block i starts at i × cascade) there, cards flip to their 90° edge one by one here — one timing structure, two block shapes.",
      },
      evidence: "第 i 块在 i × 级联后启动,铺开 = 级联 × 最大延迟档数",
    },
  ],

  /* ── 液体元素族:切换钮 · 连接膜 · goo 滤镜 · 纯 CSS ── */

  "motion/theme-toggle-morph": [
    {
      slug: "motion/theme-goo-filter",
      kind: "pairs-with",
      why: {
        zh: "gooey 招的滤镜配方与这条目同源:Bebber 基础 goo 原方(blur 10 + alpha 18/−7)在专门条目逐字展开,含出血与大面积性能三诫。",
        en: "The gooey trick's filter recipe shares this entry's source: Bebber's base goo formula (blur 10 + alpha 18/-7) unfolds verbatim there, with the bleed and large-area performance commandments.",
      },
      evidence: "Bebber 基础 goo 原方逐字",
    },
    {
      slug: "motion/page-transitions",
      kind: "pairs-with",
      why: {
        zh: "按钮本体变形只管本页控件;跨页导航间的主题衔接升到屏与屏——「转场选型的主角不是动画,而是起止态关系」的模式表在 page-transitions。",
        en: "The button morph owns controls on this page only; theme continuity across navigations scales to screens — the pattern table where the start/end relationship, not the animation, decides the transition lives in page-transitions.",
      },
      evidence: "转场选型的主角不是动画,而是",
    },
  ],

  "motion/theme-metaball-bridge": [
    {
      slug: "motion/theme-toggle-morph",
      kind: "contrasts",
      why: {
        zh: "液态 path 的两条实现路线二选一:同构 path 靠「指令数、点数完全相同」才能插值,metaball 逐帧重算 d、断膜直接置空,不受环数约束。",
        en: "Two implementations of liquid paths: same-structure paths interpolate only when instruction and point counts match exactly, while metaball recomputes d per frame and empties it on break — free of ring-count constraints.",
      },
      evidence: "指令数、点数完全相同才能逐坐标插值",
    },
    {
      slug: "motion/theme-liquid-reveal",
      kind: "pairs-with",
      why: {
        zh: "「液柱—液滴—飞溅」联合轮廓的膜描述法读完,看它长成站点级配方:d 是液柱 + 分离液滴 + 飞溅液滴 + 波浪液面的逐帧并集。",
        en: "After the membrane description of the 'column-droplets-splash' joint contour, see it grow into a site-level recipe: d is the per-frame union of column, separated droplets, splash and wavy surface.",
      },
      evidence: "d 是液柱 + 分离液滴 + 飞溅液滴 + 波浪液面的",
    },
  ],

  "motion/theme-goo-filter": [
    {
      slug: "motion/theme-css-blobbing",
      kind: "contrasts",
      why: {
        zh: "goo 的两条通路二选一:SVG 滤镜(blur + alpha 阈值)可叠加任意元素层,contrast+blur 是无 SVG 的 goo 通路——显式实底与高对比两大前提是它的代价。",
        en: "Two routes to goo: an SVG filter (blur + alpha threshold) layers over anything, contrast+blur is the goo route without SVG — at the cost of its two hard preconditions, an explicit backdrop and high contrast.",
      },
      evidence: "无 SVG 的 goo 通路",
    },
    {
      slug: "motion/theme-metaball-bridge",
      kind: "contrasts",
      why: {
        zh: "多元素融合的两种实现易混:滤镜靠模糊+阈值判据粘连,metaball 用一条贝塞尔「连接膜」把两个圆焊成单条 path——性能与可控性互有胜负。",
        en: "Two ways to fuse multiple elements, easy to blur together: the filter fuses by a blur-plus-threshold criterion, metaball welds two circles into one path with a bezier membrane — performance and control trade off.",
      },
      evidence: "用一条贝塞尔「连接膜」把两个圆焊成单条 path",
    },
  ],

  "motion/theme-css-blobbing": [
    {
      slug: "motion/theme-metaball-bridge",
      kind: "pairs-with",
      why: {
        zh: "原型通路接到生产级:多色/带内容的液体改走 metaball 单 path——拖拽场景里 Pointer Events 拖子液滴、膜逐帧跟随的先例在那边。",
        en: "From prototype route to production: multi-color or content-bearing liquids move to metaball's single path — the drag precedent of Pointer-Events-followed droplets and per-frame membranes lives there.",
      },
      evidence: "Pointer Events 拖子液滴,膜逐帧跟随",
    },
    {
      slug: "motion/theme-toggle-morph",
      kind: "pairs-with",
      why: {
        zh: "无 SVG 通路与 gooey 招互为参照:那边为滤镜付出逐帧重绘成本并留出血,这边以显式实底 + 高对比两大前提换零滤镜依赖。",
        en: "The no-SVG route and the gooey trick reference each other: there the filter pays a per-frame repaint cost plus bleed margins, here two hard preconditions (explicit backdrop, high contrast) buy zero filter dependency.",
      },
      evidence: "gooey 招要为滤镜付出逐帧重绘成本并留出血",
    },
  ],

  /* ── 液面量具与站点级真揭示 ── */

  "motion/theme-water-fill": [
    {
      slug: "motion/progress-motion",
      kind: "contrasts",
      why: {
        zh: "液面高度与进度条易混:「量」的空间隐喻不是任务完成度——等待时间轴、形态切换阈值与 percent-done 语义归 progress-motion。",
        en: "Liquid level and progress bars are easy to conflate: the spatial metaphor of 'amount' is not task completion — the waiting timeline, form-switch thresholds and percent-done semantics belong to progress-motion.",
      },
      evidence: "10s 以上用 percent-done 进度条并附文字说明",
    },
    {
      slug: "motion/theme-wave-flood",
      kind: "pairs-with",
      why: {
        zh: "同一条 §6.1 双正弦液面配方的两个形态:那边整屏涌入换肤,这边圆环裁剪做量具——共用 1:1.618 拍效应与逐帧 path 采样。",
        en: "Two shapes of one §6.1 two-sine surface recipe: a full-screen flood that re-skins there, a ring-clipped gauge here — sharing the 1:1.618 beat effect and per-frame path sampling.",
      },
      evidence: "频率比取 1:1.618,拍效应防机械感",
    },
  ],

  "motion/theme-liquid-reveal": [
    {
      slug: "motion/theme-reveal-wipes",
      kind: "pairs-with",
      why: {
        zh: "同族揭示的两个变体对照读:那边固定形状液块把舞台铺满后逐块擦除,这边是 VT 真揭示 + 液柱/液滴/波面联合轮廓逐帧重算。",
        en: "Two variants of one reveal family: fixed-shape cells filling the stage and wiping block by block there, a true VT reveal with a per-frame column/droplet/wave joint contour here.",
      },
      evidence: "内部 N 个绝对定位的液块把舞台铺满",
    },
    {
      slug: "motion/theme-wave-flood",
      kind: "pairs-with",
      why: {
        zh: "整屏波浪与液柱涌流是同族两档:波浪涌入与其共享同一 VT 骨架,差异只在揭示主体是整片液面还是从按钮流出的联合轮廓。",
        en: "Full-screen wave and pouring column are two tiers of one family: the wave flood shares the same VT skeleton, differing only in whether the reveal subject is one liquid surface or a joint contour pouring from the button.",
      },
      evidence: "波浪涌入与其共享同一 VT 骨架",
    },
    {
      slug: "motion/theme-water-fill",
      kind: "pairs-with",
      why: {
        zh: "同一套双正弦液面公式的两种裁剪:圆环内做「液面高度即量值」的量具,全视口做换肤揭示——采样公式同构,外层裁剪与语义不同。",
        en: "One two-sine surface formula, two croppings: ring-clipped as a 'level means quantity' gauge, full-viewport as a re-skin reveal — the sampling math is isomorphic, the crop and semantics differ.",
      },
      evidence: "液面由双正弦叠加采样成闭合 path",
    },
  ],

  /* ── 既有条目 → 新条目(给新条目供反向推导推荐;同批不重复建边) ── */

  "motion/view-transitions": [
    {
      slug: "motion/theme-flip-stagger",
      kind: "pairs-with",
      why: {
        zh: "元素级翻转换肤的 API 版与纯 CSS 版并读:同一手感、同一不对称时序,API 版有快照捕获成本,纯 CSS 版换面帧要自己落在 90°。",
        en: "Read the API version of the element flip re-skin next to the pure-CSS one: same feel, same asymmetric timing — the API version pays snapshot capture, the pure-CSS version must land the swap frame at 90° itself.",
      },
      evidence: "元素级 VT 是同一手感的 API 版",
    },
  ],

  "color/theme-transition": [
    {
      slug: "motion/theme-wave-flood",
      kind: "pairs-with",
      why: {
        zh: "圆形扩散是官方成文配方里唯一成形的揭示形状;液态族从这里补强:同一快照骨架,揭示形状从圆换成逐帧波浪 path。",
        en: "The circle reveal is the only fully-formed reveal shape the official recipe documents; the liquid family strengthens from here: the same snapshot skeleton with the reveal shape swapped from a circle to a per-frame wave path.",
      },
      evidence: "本条目是其液态族补强——共享同一 VT 骨架",
    },
    {
      slug: "motion/theme-liquid-reveal",
      kind: "pairs-with",
      why: {
        zh: "同一快照层的非圆形答案:不是圆形扩散、不是渐变淡入,而是从按钮流出、逐帧重算联合轮廓的液体揭示——机制互补成对读。",
        en: "The snapshot layer's non-circular answer: not a circle reveal, not a crossfade, but a liquid reveal pouring from the button with a per-frame joint contour — read the two as complementary mechanics.",
      },
      evidence: "不是圆形扩散、不是渐变淡入",
    },
  ],
};
