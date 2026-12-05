import type { CuratedRelation } from "../relations";

/**
 * 精选关系 part · nav-a(导航与标签的指示器语言甲批)—— 分文件填充层(批次 v13c-nav-a,
 * 23 号路线图第 2 轮 B1 / B2 / B4,调研 23b):覆盖 components/magic-line、
 * motion/stretchy-indicator、motion/underline-draw 三条新条目。
 * 本阶段不改 relations.ts,由接线阶段并入 curatedRelationSources。
 *
 * 面板覆盖设计(对齐 scripts/check-relations.mjs MAX_SPARSE=0 哨兵,做法同 part-slider-c):
 * 精选层在 getRecommendations 里取前 2 条;三条新条目各配 2 条既有近亲出边
 * + 1 条族内有向环边(magic-line → stretchy-indicator → underline-draw → magic-line):
 * 三条无序对互不重复,每条新条目恰好「2 条精选出边 + 1 条反向推导入边 = 3 条」满格推荐,
 * 且不触碰既有条目的出边配额。环边之外另补的近亲边(stretchy-indicator → components/tabs、
 * underline-draw → motion/choreography)只为图谱与目标页的反向推荐服务,不进本条目面板前两位。
 *
 * 「互引」的实现口径(23 号路线图 §1.2:B2「与 slot-spring 同族不同技,独立成条互引」、
 * B4「与 magic-line 两种范式互引」):按 19 号调研 §4.1「同一无序条目对不建重复边」的纪律,
 * 每对只建一条单向精选边;反向那条推荐由 relations.ts 的反向推导层自动生成
 * (理由逐字引用本边的 why),两侧页面因此互相可达——不重复建边。gooey-tabs 与 goo 家族的
 * 双向声明、scroll-aware-nav 与 position-sticky / slot-spring 的划界不在本 part:
 * 分别由 part-nav-b.ts、part-nav-c.ts 随各自条目交付,本文件不重复建边。
 *
 * 近亲划界(路线图 §二 R2 风险项,逐条):
 *  · magic-line ↔ components/tabs:选中态滑移 vs 悬停预览 + 回巢(触发语义不同);
 *  · magic-line ↔ motion/magnetic-hover:被吸的按钮本体位移 vs 独立指示线追随指针;
 *  · stretchy-indicator ↔ motion/slot-spring:位移物理 vs 形变物理(同族不同技);
 *  · underline-draw ↔ magic-line:一枚线滑移 vs 每项一条线擦除重画(两种更新范式)。
 *
 * 填写纪律(与既有 part 文件一致;违反任一条会在 astro build 失败 —— 见 relations.ts 的
 * assertRelationsValid 与 assertCuratedEvidence):kind 用判定句式;why 承诺目标页内容;
 * evidence 为目标条目 zh.mdx / schema.json 的逐字引文(≤60 字符,空白归一后子串匹配)。
 */
export const partNavA: Record<string, CuratedRelation[]> = {
  "components/magic-line": [
    {
      slug: "components/tabs",
      kind: "contrasts",
      why: {
        zh: "同一枚滑动指示条,触发语义不同:标签页的 ink bar 是选中态滑移,线只认 aria-selected 的那一项;magic line 是悬停预览 + 回巢,线追随指针所经的项、离开再回到当前项。先读 tabs 的 tablist/tab/tabpanel 骨架,再来看指示线怎么多出一层「预览」。",
        en: "One sliding indicator, two trigger semantics: the Tabs ink bar marks the selected state and follows only the aria-selected item, while the magic line previews on hover and returns to the nest — following whichever item the pointer passes and going back to the current item on leave. Read the tablist/tab/tabpanel skeleton in Tabs first, then see how the line gains a preview layer.",
      },
      evidence: "宽度/位置由活动标签测量得出",
    },
    {
      slug: "motion/magnetic-hover",
      kind: "contrasts",
      why: {
        zh: "磁吸与 magic line 方向相反:磁吸是被吸的按钮本体向指针位移,magic line 是一枚独立的指示线追随指针所经的导航项、按钮自己不动。两者共用逐帧 lerp 插值(magic line 的 lerp 档直接借用其 0.15 默认值)与触屏 / reduced-motion 双门控降级,对照读最清楚。",
        en: "Magnetic hover and the magic line pull in opposite directions: magnetic hover moves the attracted button itself toward the pointer, while the magic line is an independent indicator that follows the nav items the pointer passes — the buttons never move. They share per-frame lerp interpolation (the magic line's lerp mode borrows its 0.15 default) and the same touch / reduced-motion gating, so they read best side by side.",
      },
      evidence: "磁吸的价值在「按钮先向指针靠拢半步」",
    },
    {
      slug: "motion/stretchy-indicator",
      kind: "extends",
      why: {
        zh: "magic line 的滑移是刚体平移;自然的下一步是让同一枚指示器换位时先拉长再回弹。stretchy-indicator 在 FLIP 插值之上叠加形变包络,用同样的三片式渲染保住圆角端帽——读完滑移再读形变,两条曲线各归其位。",
        en: "The magic line slides as a rigid body; the natural next step is to make the same indicator stretch first and rebound on each move. Stretchy Indicator adds a deformation envelope on top of FLIP interpolation and keeps its rounded caps with the same three-slice rendering — read sliding first, then deformation, and the two curves each fall into place.",
      },
      evidence: "位移与形变是两条独立的曲线",
    },
  ],

  "motion/stretchy-indicator": [
    {
      slug: "motion/slot-spring",
      kind: "contrasts",
      why: {
        zh: "同族不同物理:slot-spring 只管位移——弹簧把一枚刚体胶囊送到目标槽位;本条管形变——拉伸与回弹。本条的 spring 档直接沿用其 300/25(ζ≈0.722、过冲≈3.8%),位移手感读 slot-spring,形变规格读本条。",
        en: "Same family, different physics: slot-spring handles displacement only — a spring carries a rigid capsule to the target slot; this entry handles deformation — the stretch and rebound. Its spring mode reuses 300/25 (ζ≈0.722, overshoot≈3.8%) directly: read slot-spring for the travel feel and this entry for the deformation spec.",
      },
      evidence: "切换槽位 = 同一元素的物理位移",
    },
    {
      slug: "motion/flip-technique",
      kind: "requires",
      why: {
        zh: "拉伸指示器的位移段就是 FLIP 的 Invert → Play:先量起止矩形,用反向 transform 让指示器看起来还停在旧位,再动画归位;本条只是故意不在 Play 段把形变校正掉。不懂四步时序,形变包络就没有可挂靠的骨架。",
        en: "The stretchy indicator's travel phase is exactly FLIP's Invert → Play: measure the start and end rects, apply an inverse transform so the indicator still appears at its old position, then animate home — this entry simply declines to correct the deformation away during Play. Without the four-step timing there is no skeleton for the deformation envelope to hang on.",
      },
      evidence: "两次差值就是 Invert 的反向 transform",
    },
    {
      slug: "motion/underline-draw",
      kind: "contrasts",
      why: {
        zh: "同为下划线 / 指示器的换项动效,两种更新范式:拉伸让同一枚指示器连续地形变过去,强调「还是它」;描画把线擦掉重画,强调笔势与方向。要连续感读 stretchy-indicator,要笔画感读 underline-draw。",
        en: "Both animate an underline / indicator between items, but with two update paradigms: stretching morphs one persistent indicator continuously, stressing that it is still the same object; drawing erases the line and redraws it, stressing pen stroke and direction. Read Stretchy Indicator for continuity, Underline Draw for the stroke.",
      },
      evidence: "换项 = 旧线擦除 + 新线描画",
    },
    {
      slug: "components/tabs",
      kind: "pairs-with",
      why: {
        zh: "标签页条目只给 ink bar 一个 animated 开关(开 = 滑动,关 = 直接跳位),没有任何形变规格;本条给同一枚指示条补上拉伸峰、锚点与位移物理。想给标签页换上弹性指示器时,语义骨架在 tabs,指示器参数在这里。",
        en: "The Tabs entry gives its ink bar only an animated switch (on = slide, off = jump outright) with no deformation spec at all; this entry supplies the same indicator with a stretch peak, an anchor and travel physics. To put a stretchy indicator on a tabbed interface, the semantic skeleton lives in Tabs and the indicator parameters live here.",
      },
      evidence: "指示条直接跳位、面板瞬时切换",
    },
  ],

  "motion/underline-draw": [
    {
      slug: "components/magic-line",
      kind: "contrasts",
      why: {
        zh: "两种指示器更新范式:下划线描画是每项一条线、换项时擦掉重画,有笔势与方向;magic line 是一枚常驻线在项间滑移,连续且零等待。23b §五对同一页头的裁决正是这条分界——滑移首选,描画只作当前项首次出现的签名。",
        en: "Two indicator update paradigms: Underline Draw gives every item its own line and erases-and-redraws on change, carrying pen stroke and direction; the magic line is one persistent line gliding between items — continuous and wait-free. 23b §5's verdict on the same header draws exactly this line: sliding first, drawing only as the current item's first-appearance signature.",
      },
      evidence: "一枚由 JS 注入的常驻指示线",
    },
    {
      slug: "icons/icon-motion",
      kind: "contrasts",
      why: {
        zh: "同一招 stroke-dashoffset 描边,宿主不同:icon-motion 在图标上 hover 重放,并约束 dash 默认态必须全绘、图标不可默认隐藏;本条在导航下划线上随选中擦除—描画,未选中项不画线。图标尺度与指示器尺度对照读,时长档位也可互参。",
        en: "The same stroke-dashoffset draw with a different host: icon-motion replays it on hover over an icon and insists the dash's default state be fully drawn — icons are never hidden by default; this entry erases and draws a navigation underline as the selection changes, with unselected items showing no line. Read the icon scale against the indicator scale, and compare their duration tiers too.",
      },
      evidence: "图标不可默认隐藏,hover 只是重放",
    },
    {
      slug: "motion/choreography",
      kind: "pairs-with",
      why: {
        zh: "本条的擦除—描画接力(旧线 100ms 先走、新线延迟起笔)是 choreography 的 delay 机制落在两条线上的最小应用;进场取 std-decel 250ms、退场取 std-accel,也与它记载的 M3 官方配对同源。要给多元素编排时序,先读 choreography。",
        en: "This entry's erase–draw relay (the old line leaves first in 100ms, the new one starts after a delay) is choreography's delay mechanism applied to just two lines; entering on std-decel 250ms and exiting on std-accel also traces to the same official M3 pairs it records. Read Choreography before timing any multi-element sequence.",
      },
      evidence: "进入 std-decel 250ms / 退出 std-accel 200ms 出自 M3 官方配对表",
    },
  ],
};
