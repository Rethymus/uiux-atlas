import type { CuratedRelation } from "../relations";

/**
 * 精选关系 part · slider-c（批次 v13b-slider-c，23a 候选 A10/A11/A12）：
 * 覆盖 components/scrub-zoom、components/haptic-click-slider、components/m3-slider-spec。
 *
 * 面板覆盖设计（对齐 scripts/check-relations.mjs MAX_SPARSE=0 哨兵）：
 * 精选层在 getRecommendations 里取前 2 条，三条新条目各配 2 条既有出边 +
 * 1 条族内有向环边（scrub-zoom → haptic-click-slider → m3-slider-spec → scrub-zoom）：
 * 三条无序对互不重复，每条新条目恰好「2 条精选出边 + 1 条反向推导入边 = 3 条」满格推荐，
 * 且不触碰既有条目的出边配额。
 */
export const partSliderC: Record<string, CuratedRelation[]> = {
  "components/scrub-zoom": [
    {
      slug: "type/tabular-numbers",
      kind: "requires",
      why: {
        zh: "拖拽放大数值时数字高频跳变，必须用 tabular-nums 锁定等宽，否则读数气泡会随数字宽度左右抖动。",
        en: "Rapidly changing digits during scrub zoom require tabular-nums fixed widths so the enlarged readout never jitters horizontally.",
      },
      evidence: "font-variant-numeric: tabular-nums 让每个数字占相同宽度",
    },
    {
      slug: "principles/fitts-law",
      kind: "pairs-with",
      why: {
        zh: "触屏拖拽需要足够的轨道命中区（≥24px）并将放大读数置于手指遮挡范围之外，直接呼应 Fitts 定律与触控人因。",
        en: "Touch scrubbing relies on a generous track hit area (>=24px) and projecting the readout clear of finger occlusion, directly echoing Fitts's Law.",
      },
      evidence: "触控目标要大、间距要足、离注意力区要近",
    },
    {
      slug: "components/haptic-click-slider",
      kind: "pairs-with",
      why: {
        zh: "拖拽反馈的视觉与触觉互补通道：本条目靠按拖速放大的读数强化连续 scrubbing 辨识，触觉咔哒滑杆在离散跨档时补上短振、80ms 视觉脉冲与可选短音。",
        en: "Complementary visual and tactile scrubbing channels: Scrub Zoom scales live readouts for continuous dragging, while Haptic Click Slider adds detent vibration, an 80ms pulse, and optional click audio.",
      },
      evidence: "硬件 navigator.vibrate(5) → 拇指 1.08× 视觉脉冲 + 可选短音咔哒",
    },
  ],

  "components/haptic-click-slider": [
    {
      slug: "motion/haptics-web",
      kind: "requires",
      why: {
        zh: "触觉咔哒滑杆把 Vibration API 原语绑定到离散刻度跨越事件，并严格承接其 sticky user activation 与 iOS Safari 降级矩阵。",
        en: "Haptic Click Slider binds the Vibration API primitive to discrete detent crossings while inheriting its sticky user activation and iOS Safari fallback constraints.",
      },
      evidence: "需 sticky user activation,非 Baseline(iOS Safari 无效)",
    },
    {
      slug: "principles/apg-patterns",
      kind: "pairs-with",
      why: {
        zh: "离散滑杆的键盘步进（方向键/Home/End/PageUp/PageDown）与 aria-valuetext 播报直接遵循 WAI-ARIA APG Slider 模式。",
        en: "Discrete slider keyboard stepping (arrows, Home/End, PageUp/PageDown) and aria-valuetext announcements follow the WAI-ARIA APG Slider pattern.",
      },
      evidence: "每个模式给出键盘交互与 ARIA roles/states/properties 三段规范",
    },
    {
      slug: "components/m3-slider-spec",
      kind: "pairs-with",
      why: {
        zh: "过刻度瞬间的触觉与视觉微脉冲需依托标准化的轨道与刻度几何——M3 规格滑杆给出 material-web v0.192（4px 轨道、20px 拇指、2px@0.38 刻度）与 antd 双规格逐值基准。",
        en: "Detent haptic and visual pulses sit atop standardized rail and tick geometry — M3 Spec Slider documents the exact material-web v0.192 and Ant Design 6.7.2 token baselines.",
      },
      evidence: "轨道高 4px、拇指 20×20px、state-layer 40px、label 气泡高 28px",
    },
  ],

  "components/m3-slider-spec": [
    {
      slug: "materials/m3-state-layers",
      kind: "requires",
      why: {
        zh: "M3 滑杆的 40px 圆形状态层在 hover（8%）与 pressed（12%）态直接复用了 Material 3 状态层不透明度体系。",
        en: "The M3 slider's 40px circular state layer reuses Material 3's state-layer opacity system for hover (8%) and pressed (12%) states.",
      },
      evidence: "用固定百分比区分 hover/focus/press/drag,而不是临时发明颜色",
    },
    {
      slug: "color/m3-dynamic-color",
      kind: "pairs-with",
      why: {
        zh: "M3 滑杆的 active track、handle 与 value label 均消费 md-sys-color.primary 等语义角色，可直接接入动态取色换肤。",
        en: "The M3 slider's active track, handle, and value label consume semantic roles like md-sys-color.primary, plugging straight into dynamic color theming.",
      },
      evidence: "按角色 tone 映射成 primary/on-primary/container 等语义色",
    },
    {
      slug: "components/scrub-zoom",
      kind: "extends",
      why: {
        zh: "掌握 M3 28px 标准值气泡与 antd 规格后，针对移动端高速拖拽手指遮挡或远距读数场景，可自然延伸到按拖速放大数值并联动预览的 Scrub Zoom 范式。",
        en: "After mastering M3's 28px value label and antd tokens, high-speed mobile scrubbing with finger occlusion extends naturally to Scrub Zoom's velocity-scaled readout and live preview.",
      },
      evidence: "拖拽滑杆时按拖速实时放大数值读数并联动预览目标，解决触屏拇指遮挡",
    },
  ],
};
