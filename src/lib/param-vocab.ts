/**
 * ParamPanel 词汇/数据表(L3 抽取,2026-12-12):纯数据,零逻辑——组件文件
 * 只留接线与行为,内容表单源 here。抽出后可被门禁消费(vocabulary 轨可校验
 * 词表覆盖率),组件侧改动不再触碰数据。
 *
 * 来源考证(逐表,注释从原文件逐字搬运):
 * - PARAM_LABELS          ← 23a §4-4(a11y-range-label-006)
 * - PRIMARY/NON_ACCENT    ← 23a §4-2(accent-color 跟随条目主色)
 * - MOTION_FEEDBACK_NAMES ← 23a §4-7(reduced-motion 换透明度反馈)
 * - GROUP_TITLES          ← spec §3(仪表台分组标题)
 * - SHADOW_RANGES/AXES    ← shadow 逐层编辑(spec §3)
 * - BEZIER_PRESETS        ← CSS 内置四系 + spec §2.6 站点缓动 token
 * - OKLCH_AXES            ← oklch 四轴滑杆(L/C/H/α 官方域与步长)
 */
import type { Locale } from "@/lib/types";

/* ── 23a §4-4:滑杆/数字框 aria-label 人类可读化(a11y-range-label-006)──
   schema 的 param.name 是面向 CSS 变量的裸标识符("hue"/"duration"),直接当
   aria-label 时读屏只播报标识符。此处做组件层统一映射,拼成双语文案——
   zh 页「中文 标识符」(如「色相 hue」,审计样例),en 页「标识符 中文」
   (与全站双语 aria-label 惯例一致,Base.astro「Search / 搜索」同构);
   两种形态都包含原标识符,与可见 param-name 保持 Label-in-Name 一致(WCAG 2.5.3)。
   词表来源:通用设计词汇 + 各条目 schema effect 自述的官方中文名;无对应
   官方译名的规范属性名(wght/opsz 等 CSS 轴、纯代号为语义的 spotA/lambda 等)
   保留原标识符回退(与改前一致,零回退风险)。 */
export const PARAM_LABELS: Record<string, string> = {
  // 几何 / 布局
  size: "尺寸",
  width: "宽度",
  height: "高度",
  radius: "圆角",
  gap: "间距",
  spacing: "间距",
  space: "间距基值",
  padding: "内边距",
  padInline: "内联轴内边距",
  padBlock: "块轴内边距",
  offset: "偏移",
  borderWidth: "边框宽度",
  strokeWidth: "描边宽度",
  stroke: "描边",
  hairline: "发丝线",
  spread: "扩展",
  blur: "模糊",
  elevation: "海拔",
  thickness: "厚度",
  indent: "缩进",
  insetTop: "上内缩",
  insetBottom: "下内缩",
  sideWidth: "侧栏宽度",
  colMin: "最小列宽",
  cols: "列数",
  rowCount: "行数",
  rowHeight: "行高",
  lines: "行数",
  tiles: "块数",
  layers: "层数",
  iconSize: "图标尺寸",
  hitTarget: "命中区",
  minSize: "最小尺寸",
  maxSize: "最大尺寸",
  minSpace: "最小间距",
  maxSpace: "最大间距",
  minViewport: "最小视口",
  maxViewport: "最大视口",
  minTrack: "最小轨道",
  ringWidth: "圆环宽度",
  panelGap: "面板间距",
  inner: "组内间距",
  top: "吸顶偏移",
  startSize: "起始栏宽",
  max: "最大值",
  current: "当前步",
  unit: "网格步长",
  inset: "内缩",
  // 排版
  fontSize: "字号",
  headingSize: "标题字号",
  bodySize: "正文字号",
  headingWeight: "标题字重",
  lineHeight: "行高",
  paragraphGap: "段间距",
  letterSpacing: "字距",
  sink: "下沉行数",
  wordSpacing: "词距",
  manualTracking: "手动字距",
  weight: "字重",
  wght: "字重 wght",
  opsz: "光学尺寸 opsz",
  lead: "行距",
  measure: "行长度",
  baseSize: "基准字号",
  baseUnit: "基准单位",
  typeScale: "字阶比率",
  chunk: "分块大小",
  // 色彩
  hue: "色相",
  "hue-rotate": "色相旋转",
  chroma: "色度",
  lightness: "明度",
  textLightness: "文本明度",
  saturation: "饱和度",
  saturate: "饱和",
  contrast: "对比",
  brightness: "亮度",
  opacity: "不透明度",
  alpha: "透明度",
  tint: "着色",
  tintOpacity: "着色不透明度",
  tintIntensity: "着色强度",
  tintLuminosityOpacity: "亮度色调不透明度",
  dimming: "调暗",
  softBg: "柔和底色",
  accent: "强调",
  secondary: "次要",
  dominant: "主导色占比",
  sourceHue: "源色相",
  hoverMix: "悬停混合",
  borderMix: "边框混合",
  pressAlpha: "按压透明度",
  gridOpacity: "网格不透明度",
  grainOpacity: "颗粒不透明度",
  scanAlpha: "扫描透明度",
  innerAlpha: "内层透明度",
  jellyAlpha: "果冻透明度",
  hueSpan: "色相跨度",
  hueDanger: "危险色相",
  hueInfo: "信息色相",
  hueSuccess: "成功色相",
  hueWarning: "警示色相",
  hues: "色相数",
  chromeStops: "光谱停靠点数",
  lightAngle: "光源角度",
  spotA: "光斑 A 位置",
  spotB: "光斑 B 位置",
  rgbShift: "RGB 位移",
  L: "明度",
  C: "色度",
  H: "色相",
  // 动效 / 运动
  duration: "时长",
  inDuration: "进入时长",
  outDuration: "离场时长",
  releaseDuration: "释放时长",
  delay: "延迟",
  loadDelay: "加载延迟",
  stagger: "错峰",
  steps: "步数",
  step: "步长",
  stiffness: "刚度",
  damping: "阻尼",
  dampingFraction: "阻尼比",
  zeta: "阻尼比 ζ",
  mass: "质量",
  response: "响应时间",
  timeConstant: "时间常数",
  bounce: "回弹",
  pulse: "脉冲",
  travel: "行程",
  distance: "距离",
  intensity: "强度",
  rate: "速率",
  count: "数量",
  countSpeed: "计数速度",
  maxCount: "最大数量",
  endValue: "计数终值",
  dwell: "停留时长",
  rotate: "旋转",
  skew: "倾斜",
  tilt: "倾角",
  rise: "上升",
  drift: "漂移",
  press: "按压",
  hover: "悬停",
  drag: "拖拽",
  pause: "停顿",
  focus: "聚焦",
  initialScale: "初始缩放",
  pressScale: "按压缩放",
  amp: "振幅",
  lambda: "衰减率 λ",
  lerp: "插值系数",
  power: "惯性放大系数",
  on: "振动时长",
  off: "段间暂停",
  // 数据可视化
  series: "系列数",
  accentSeries: "焦点系列",
  // 质感 / 其他
  ratio: "比例",
  density: "密度",
  glow: "光晕",
  gloss: "高光",
  glossAlpha: "高光透明度",
  sheen: "光泽",
  refraction: "折射",
  emboss: "浮雕",
  breakpoint: "断点",
  percent: "百分比",
  peak: "峰值",
  total: "总数",
  items: "项数",
  itemCount: "项数",
  maxItems: "最大项数",
  maxLength: "最大长度",
  maxResults: "最大结果数",
  fields: "字段数",
  choices: "选项数",
  digits: "小数位",
  budget: "预算",
  tickCount: "刻度数",
  groupCount: "组数",
  vwShare: "视口占比",
  scanGap: "扫描间隔",
  shiftY: "纵向位移",
  shadowOffset: "阴影偏移",
  shadowY: "阴影纵移",
  lifetime: "生命周期",
  headStart: "预盖章数",
  marked: "标记行数",
  mouth: "缺口张角",
  ending: "结尾强度",
  baseFrequency: "噪点频率",
  numOctaves: "倍频数",
};

/* ── 23a §4-2:主色参数候选名(按语义优先级定位条目的 color 参数)── */
export const PRIMARY_COLOR_NAMES = new Set([
  "primaryColor",
  "accent",
  "brand",
  "fillColor",
  "activeColor",
  "glowColor",
  "linkColor",
  "source",
  "thumb",
  "candy",
  "accentLight",
  "accentDark",
]);

/* 低对比/背景类名称,不作 accent 候选(23a §4-2) */
export const NON_ACCENT_COLOR_NAMES = new Set([
  "bg",
  "background",
  "track",
  "border",
  "fill",
  "base",
  "tint",
  "contextGray",
]);

/* ── 23a §4-7:回弹/脉冲/动效类参数识别(prefers-reduced-motion: reduce 换透明度反馈)── */
export const MOTION_FEEDBACK_NAMES = new Set([
  "bounce",
  "pulse",
  "stiffness",
  "damping",
  "dampingFraction",
  "zeta",
  "mass",
  "response",
  "timeConstant",
  "amp",
  "lambda",
  "lerp",
  "power",
  "duration",
  "inDuration",
  "outDuration",
  "releaseDuration",
  "delay",
  "stagger",
  "pressScale",
  "initialScale",
]);

/* ── 仪表台分组标题(spec §3:几何/色彩/动效/阴影,--step--1 大写小标)── */
export type ParamKind = "geometry" | "color" | "motion" | "shadow";

export const GROUP_TITLES: Record<ParamKind, { zh: string; en: string }> = {
  geometry: { zh: "几何", en: "Geometry" },
  color: { zh: "色彩", en: "Color" },
  motion: { zh: "动效", en: "Motion" },
  shadow: { zh: "阴影", en: "Shadow" },
};

/* ── shadow 逐层编辑:数值轴域与双语文案(spec §3)── */
export const SHADOW_RANGES = {
  x: { min: -60, max: 60, step: 1 },
  y: { min: -60, max: 60, step: 1 },
  blur: { min: 0, max: 120, step: 1 },
  spread: { min: -60, max: 60, step: 1 },
} as const;

export type ShadowNumKey = "x" | "y" | "blur" | "spread";

export const SHADOW_AXIS_NAMES: Record<ShadowNumKey, { zh: string; en: string }> = {
  x: { zh: "水平偏移", en: "offset X" },
  y: { zh: "垂直偏移", en: "offset Y" },
  blur: { zh: "模糊半径", en: "blur radius" },
  spread: { zh: "扩展半径", en: "spread radius" },
};

/* ── CSS 内置四系 + spec §2.6 站点缓动 token(M3 官方档:standard/decel/accel/spring);
   清单 bezier-presets-coverage:拖乱后一键回常用曲线。「default」预设 = param.default
   (条目自家 spring 类默认曲线,如 chart-animation [0.165,0.84,0.44,1]),在
   BezierControl 内与 param 组装。 */
export type BezierTuple = [number, number, number, number];

export const BEZIER_PRESETS: { label: string; value: BezierTuple }[] = [
  { label: "ease", value: [0.25, 0.1, 0.25, 1] },
  { label: "ease-in", value: [0.42, 0, 1, 1] },
  { label: "ease-out", value: [0, 0, 0.58, 1] },
  { label: "ease-in-out", value: [0.42, 0, 0.58, 1] },
  { label: "standard", value: [0.2, 0, 0, 1] },
  { label: "decel", value: [0.05, 0.7, 0.1, 1] },
  { label: "accel", value: [0.3, 0, 0.8, 0.15] },
  { label: "spring", value: [0.34, 1.3, 0.64, 1] },
];

/* ── oklch 四轴滑杆(L/C/H/α):官方域、步长、显示位数与双语 aria-valuetext。
   valuetext 由调用方传 locale(数据表本身不绑 locale 实例)。 ── */
export type OklchAxisKey = "l" | "c" | "h" | "a";

export interface OklchAxisSpec {
  key: OklchAxisKey;
  label: string;
  min: number;
  max: number;
  step: number;
  digits: number;
  valuetext: (v: number, locale: Locale) => string;
}

export const OKLCH_AXES: OklchAxisSpec[] = [
  {
    key: "l",
    label: "L",
    min: 0,
    max: 100,
    step: 0.5,
    digits: 1,
    valuetext: (v, locale) =>
      locale === "zh" ? `${v.toFixed(1)}%（明度）` : `${v.toFixed(1)}% (lightness)`,
  },
  {
    key: "c",
    label: "C",
    min: 0,
    max: 0.5,
    step: 0.005,
    digits: 3,
    valuetext: (v, locale) =>
      locale === "zh" ? `${v.toFixed(3)}（色度）` : `${v.toFixed(3)} (chroma)`,
  },
  {
    key: "h",
    label: "H",
    min: 0,
    max: 360,
    step: 1,
    digits: 1,
    valuetext: (v, locale) =>
      locale === "zh" ? `${v.toFixed(1)}°（色相）` : `${v.toFixed(1)}° (hue)`,
  },
  {
    key: "a",
    label: "α",
    min: 0,
    max: 1,
    step: 0.01,
    digits: 2,
    valuetext: (v, locale) =>
      locale === "zh"
        ? `${Math.round(v * 100)}%（不透明度）`
        : `${Math.round(v * 100)}% (opacity)`,
  },
];
