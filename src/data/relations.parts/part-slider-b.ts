import type { CuratedRelation } from "../relations";

/**
 * 精选关系 part · slider-b(滑杆与拖拽控件乙批)—— 分文件填充层(批次 v13b-slider-b,
 * 调研 23a / 23 号路线图第 1 轮 A5–A8):覆盖 components/wheel-picker、
 * components/multi-thumb-range、components/vertical-fader、components/arc-dial
 * 四条新条目。本阶段不改 relations.ts,由后续接线阶段并入 curatedRelationSources。
 *
 * 面板覆盖设计(对齐 scripts/check-relations.mjs MAX_SPARSE=0 哨兵):
 * 精选层在 getRecommendations 里取前 2 条,四条新条目各配 2 条高相关既有出边 +
 * 1 条族内有向环边(wheel-picker → vertical-fader → multi-thumb-range → arc-dial →
 * wheel-picker):四条无序对互不重复,每条新条目恰好「2 条精选出边 + 1 条反向入边 = 3 条」,
 * 且不修改任何既有条目的出边配额。
 */
export const partSliderB: Record<string, CuratedRelation[]> = {
  "components/wheel-picker": [
    {
      slug: "components/date-picker",
      kind: "contrasts",
      why: {
        zh: "日期选择器以 7 列月历网格做桌面点选,拾取轮则泛化了移动端 wheel 滚轮样式——二者一为二维日格、一为一维惯性柱面,按屏幕与列表长度选型。",
        en: "Date Picker uses a 7-column calendar grid for desktop selection while Wheel Picker generalizes the mobile wheel drum — two-dimensional grid vs one-dimensional inertial cylinder.",
      },
      evidence: "底部抽屉式日历或系统原生滚轮更贴合触达半径",
    },
    {
      slug: "motion/inertia-gesture",
      kind: "requires",
      why: {
        zh: "拾取轮甩动后的滑行距离与档位吸附直接借用同一指数衰减物理模型:先懂 velocity × 衰减与理想落点吸附,再调滚轮阻尼才有据可依。",
        en: "Wheel coasting distance and integer-stop snapping share the exact exponential decay physics — understanding velocity decay and snap-to-grid targeting anchors wheel tuning.",
      },
      evidence: "把理想落点吸附到网格/档位上",
    },
    {
      slug: "components/vertical-fader",
      kind: "contrasts",
      why: {
        zh: "同为纵向拖拽取值控件的分工:拾取轮用 3D 圆柱惯性拨选离散有序项(支持循环),垂直推子用原生 vertical-lr 线性调节连续增益与阈值。",
        en: "Two vertical drag controls with distinct jobs: Wheel Picker spins discrete ordered stops on a 3D cylinder (optionally looping), while Vertical Fader adjusts continuous gain along a native vertical-lr rail.",
      },
      evidence: "叠加 `direction: rtl` 才能让最小值落在底部、最大值落在顶部",
    },
  ],

  "components/vertical-fader": [
    {
      slug: "layout/writing-modes",
      kind: "requires",
      why: {
        zh: "现代垂直推子不再靠废弃私有属性,而是直接建立在 CSS writing-mode 之上——先理解 vertical-lr/vertical-rl 的行内流方向,才不会掉进「顶小底大」的反向坑。",
        en: "Modern vertical faders drop deprecated hacks for standard CSS writing-mode — understanding inline-axis direction in vertical-lr/vertical-rl prevents the inverted-polarity trap.",
      },
      evidence: "writing-mode Baseline 自 2017-03",
    },
    {
      slug: "principles/keyboard-navigation",
      kind: "pairs-with",
      why: {
        zh: "自定义垂直推子容易在透明化原生 range 时顺手删掉焦点环——键盘导航条目讲清焦点环保留、Tab 序与焦点可见性底线。",
        en: "Custom-styled vertical faders often strip outlines when hiding native chrome — the keyboard-navigation entry nails down focus-ring preservation and predictable Tab traversal.",
      },
      evidence: "默认 outline 轻易不要覆盖",
    },
    {
      slug: "components/multi-thumb-range",
      kind: "contrasts",
      why: {
        zh: "单柄垂直推子表达单通道连续值(如分贝电平),双柄区间滑杆则在同一水平轨道上用两枚互锁手柄界定上下限区间。",
        en: "A vertical fader adjusts one continuous channel level along a vertical axis, whereas Multi-Thumb Range locks two non-crossing handles onto one horizontal rail to bound a span.",
      },
      evidence: "无论怎么拖动,DOM 中低柄始终在高柄之前",
    },
  ],

  "components/multi-thumb-range": [
    {
      slug: "principles/apg-patterns",
      kind: "requires",
      why: {
        zh: "双柄滑杆在 W3C APG 里独立成模式:Tab 顺序恒定、互不越过、依赖侧 aria-valuemin/-max 动态更新三条硬规都在 APG 模式体系里定义。",
        en: "Multi-Thumb Slider stands as its own pattern in W3C APG, codifying fixed Tab order, non-crossing bounds, and live updates to dependent aria-valuemin/-max.",
      },
      evidence: "Slider 与 Multi-Thumb 分列后恰 30 个",
    },
    {
      slug: "dataviz/dataviz-chart-selection",
      kind: "pairs-with",
      why: {
        zh: "双柄区间滑杆是时间折线图与直方图分布筛选的经典交互拍档:拖动中段平移即可在图表轴域上扫视固定窗口。",
        en: "A multi-thumb range slider pairs naturally with trend lines and distribution histograms, letting users pan a fixed window across chart axes.",
      },
      evidence: "趋势→折线(时间演化)、分布→直方图(数值分箱计数)",
    },
    {
      slug: "components/arc-dial",
      kind: "contrasts",
      why: {
        zh: "线性双柄轨道擅长表达带明确区间的价差或时间窗,极坐标弧形拨盘则服务于单值角度、恒温设定或 0–360° 循环旋钮。",
        en: "Linear multi-thumb rails shine for bounded spans like price or time windows, while polar Arc Dials suit single-value angles, thermostats, or cyclic 0–360° rotation.",
      },
      evidence: "底部留白天然标出最小/最大端点",
    },
  ],

  "components/arc-dial": [
    {
      slug: "motion/magnetic-hover",
      kind: "contrasts",
      why: {
        zh: "两类指针空间映射的对照:磁吸悬停用距离场把按钮轻轻拉向指针,弧形拨盘则用 atan2(dy,dx) 把绕心极角精确映射成数值弧长。",
        en: "Two spatial pointer mappings contrasted: Magnetic Hover pulls a button slightly toward the cursor via a distance field, while Arc Dial maps polar atan2(dy,dx) angles into exact arc values.",
      },
      evidence: "磁吸的价值在「按钮先向指针靠拢半步」",
    },
    {
      slug: "principles/fitts-law",
      kind: "requires",
      why: {
        zh: "拨盘绕圆划动比直线拖动更挑半径与手柄热区——Fitts 定律与 WCAG 2.5.8 的 24×24px 下限直接决定了拨盘最小可用尺寸与外扩捕获策略。",
        en: "Circular tracing is far more sensitive to radius and handle size than linear sliding — Fitts's law and WCAG 2.5.8's 24×24px floor directly dictate minimum dial dimensions.",
      },
      evidence: "WCAG 2.2 SC 2.5.8(AA)的法定下限是 24×24 CSS px",
    },
    {
      slug: "components/wheel-picker",
      kind: "contrasts",
      why: {
        zh: "同为支持循环取值的拟物旋转控件:弧形拨盘在二维平面沿圆周连续或步进映射角度,拾取轮则在纵轴 3D 柱面上用惯性甩动挑选离散项。",
        en: "Both are skeuomorphic rotary pickers supporting cyclic domains: Arc Dial maps polar angles around a 2D ring, whereas Wheel Picker flicks discrete options along a vertical 3D cylinder.",
      },
      evidence: "建议分钟轮取能整除 60 的间隔",
    },
  ],
};
