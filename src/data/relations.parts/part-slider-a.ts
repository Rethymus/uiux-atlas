import { expandCurated, type CuratedRelation } from "../relations-compact";

/**
 * 精选关系 part · slider-a(滑杆与拖拽控件甲批)—— 分文件填充层(批次 v13b-slider-a,
 * 调研 23a / 23 号路线图第 1 轮 A1–A4):覆盖 components/slider-fill、
 * components/thumb-value-bubble、components/jelly-thumb、components/tick-snap-slider
 * 四条新条目。本阶段独立落盘,不并入 relations.ts,由后续接线阶段统一合并进
 * curatedRelationSources。
 *
 * 面板覆盖设计(对齐 scripts/check-relations.mjs MAX_SPARSE=0 哨兵):
 * 精选层在 getRecommendations 里取前 2 条,四条新条目各配 2 条高相关既有出边 +
 * 1 条族内有向环边(slider-fill → thumb-value-bubble → jelly-thumb →
 * tick-snap-slider → slider-fill):四条无序对互不重复,每条新条目恰好获得
 * 「2 条精选出边 + 1 条反向入边 = 3 条」满格推荐,且不触碰既有条目的出边配额。
 */
/* 元组字段序:target\tkind\twhyZh\twhyEn\tevidence(无 evidence 的段留空;展开与形态见 ../relations-compact.ts) */
export const P_COMPONENTS_SLIDER_FILL_1 = "layout/custom-scrollbar\tpairs-with\t同为「轨道 + 滑块」跨引擎样式工艺:一边用标准属性与 ::-webkit-scrollbar 定制滚动条,一边用分块供应商伪元素与 --val 注入定制原生 range。\tBoth tackle cross-engine track-and-thumb styling: standard properties plus ::-webkit-scrollbar for scrollbars alongside split vendor pseudos and --val injection for native ranges.\t::-webkit-scrollbar 伪元素是 WebKit 老路";
export const P_COMPONENTS_SLIDER_FILL_2 = "principles/fitts-law\trequires\t4px 细轨道与 10–20px 视觉拇指若不扩大外层命中区,触屏命中率会急剧下滑——先理解 Fitts 定律与最小命中尺寸工程底线,再设 44px 触屏热区。\tA 4px track and 10–20px visual thumb miss easily on touch without an expanded hit area — understand Fitts's Law and CSS hit-target floors before setting the 44px input height.\t触控目标的最小可命中尺寸交给 CSS(padding/min-width 保证)";
export const P_COMPONENTS_SLIDER_FILL_3 = "components/thumb-value-bubble\textends\t打好 --val 单变量填充与半拇指居中底座后,自然的下一步就是复用同一个 --val 经 calc() 驱动拇指正上方的数值气泡,解决触屏手指遮挡。\tOnce the single --val fill injection and centering base is in place, the natural next step reuses the same --val via calc() to track a value bubble clear of finger occlusion.\t同一归一化变量 --val 经 calc() 精准追踪拇指中心";
export const P_COMPONENTS_THUMB_VALUE_BUBBLE_1 = "components/tooltip\tcontrasts\t同属浮动气泡但语义分工不同:文字提示是 hover/focus 放大器(不得承载必要信息),滑杆数值气泡专司 scrubbing 读数、绑定 <output> 且随 --val 实时跟手。\tBoth float a small bubble, yet split roles cleanly: Tooltip is a hover/focus amplifier for supplementary notes, while a slider value bubble tracks scrubbing values live with <output>.\t纯鼠标放大器,hover 与 focus 双触发、Esc 隐藏、纯文本短句";
export const P_COMPONENTS_THUMB_VALUE_BUBBLE_2 = "type/tabular-numbers\trequires\t气泡跟随拇指高频翻滚时间码或百分比(0:59→1:00)时,必须开启 tabular-nums 锁定数字等宽,否则气泡宽度与下尖角会随数字字形左右抖动。\tAs the bubble scrubs rapidly through timecodes or percentages (0:59→1:00), tabular-nums is required so equal digit widths prevent horizontal bubble and pointer jitter.\tfont-variant-numeric: tabular-nums 让每个数字占相同宽度";
export const P_COMPONENTS_THUMB_VALUE_BUBBLE_3 = "components/jelly-thumb\tpairs-with\t数值气泡负责把手指遮挡的精确读数抬出视线,果冻拇指负责在拖拽激活与松手瞬间给出挤压拉伸和弹簧回弹手感——一管信息可读、一管物理触感。\tValue bubbles lift occluded readouts into sight while Jelly Thumb adds velocity squash-and-stretch plus spring rebound on release — pairing numeric clarity with tactile feel.\t拖拽激活时拇指沿拖动轴挤压拉伸、松手按半隐式欧拉弹簧回弹";
export const P_COMPONENTS_JELLY_THUMB_1 = "motion/spring-integrator\trequires\t果冻拇指松手回弹的物理底座正是半隐式欧拉弹簧积分器:直接采用其 Motion 出厂默认 k=100、c=10(ζ=0.5)与 4ms 固定子步公式,先懂阻尼比再调手感。\tJelly Thumb's release rebound runs directly on the semi-implicit Euler spring integrator using Motion's factory k=100, c=10 (ζ=0.5) and 4ms sub-steps — learn damping ratio first.\t默认 10 与 k=100、m=1 组成 Motion 出厂手感:ζ=0.5、过冲 16.3%";
export const P_COMPONENTS_JELLY_THUMB_2 = "materials/liquid-glass\tpairs-with\tApple HIG 明确滑杆激活态取 Liquid Glass 外观以强调交互性;Web 端只能用 backdrop-filter 与 1px 高光近似,材质语义与降级边界对照读最清晰。\tApple HIG specifies Liquid Glass for activated sliders; on the Web only a backdrop-filter + 1px highlight approximation exists — read alongside Liquid Glass for clear fallback boundaries.\t回退『纯模糊 + 1px 内侧高光』近似玻璃感";
export const P_COMPONENTS_JELLY_THUMB_3 = "components/tick-snap-slider\tpairs-with\t23a 签名巧思「吸附果冻」的组合底座:将连续拖拽的弹性微脉冲耦合到离散刻度跨越瞬间,让每次咔哒停靠同时具备形变与视觉反馈。\tThe foundation for 23a's 'snap jelly' pairing: coupling elastic thumb micro-pulses to discrete tick crossings so every detent lands with visible physical snap.\t吸附瞬间拇指微脉冲倍率(CSS 变量 --ts-pulse-scale,时长 80ms";
export const P_COMPONENTS_TICK_SNAP_SLIDER_1 = "components/stepper\tcontrasts\t两者都有分段节点而极易混淆:步骤条是线性流程导航(wait/process/finish/error 四态),刻度吸附/分段滑杆是单一 Tab 停靠点的离散取值控件。\tBoth display ordered stops yet serve different roles: Steps is linear workflow navigation across four states, while Tick Snap Slider is a single-Tab-stop discrete value control.\t把复杂任务拆成有顺序的子步骤导航";
export const P_COMPONENTS_TICK_SNAP_SLIDER_2 = "motion/scroll-snap\tpairs-with\t同为「离散落点吸附」在不同交互域的对应机制:滚动吸附在滚动轴上用 scroll-snap-type 停靠卡片,本条目在滑杆值域上按合法刻度数组吸附停靠。\tParallel discrete-snapping mechanisms across domains: CSS Scroll Snap docks cards along scroll axes via scroll-snap-type, while Tick Snap Slider snaps slider values onto legal stops.\t容器 scroll-snap-type 定轴与强度,子项 scroll-snap-align 定对齐点";
export const P_COMPONENTS_TICK_SNAP_SLIDER_3 = "components/slider-fill\trequires\t离散刻度与分段轨道均建立在原生 <input type=\"range\"> 底座之上:先掌握 44px 触屏命中区、APG 键位与单变量 --val 填充注入,再叠加吸附与标尺逻辑。\tDiscrete ticks and segmented rails build on the native <input type=\"range\"> foundation — master 44px touch targets, APG keys, and --val fill injection before adding snapping.\t再补 44px 触屏命中区与独立焦点环,成为全站可复用的零依赖滑杆底座";
export const partSliderA: Record<string, CuratedRelation[]> = expandCurated({
  "components/slider-fill": [P_COMPONENTS_SLIDER_FILL_1, P_COMPONENTS_SLIDER_FILL_2, P_COMPONENTS_SLIDER_FILL_3],
  "components/thumb-value-bubble": [P_COMPONENTS_THUMB_VALUE_BUBBLE_1, P_COMPONENTS_THUMB_VALUE_BUBBLE_2, P_COMPONENTS_THUMB_VALUE_BUBBLE_3],
  "components/jelly-thumb": [P_COMPONENTS_JELLY_THUMB_1, P_COMPONENTS_JELLY_THUMB_2, P_COMPONENTS_JELLY_THUMB_3],
  "components/tick-snap-slider": [P_COMPONENTS_TICK_SNAP_SLIDER_1, P_COMPONENTS_TICK_SNAP_SLIDER_2, P_COMPONENTS_TICK_SNAP_SLIDER_3],
});
