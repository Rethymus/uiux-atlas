import { Fragment, useEffect, useRef, useState } from "react";
import type {
  CSSProperties,
  PointerEvent as ReactPointerEvent,
  KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { getEntryStore, serializeParamValue } from "@/lib/store";
import type { ParamStore } from "@/lib/store";
import { getEntryTour } from "@/lib/demo-tour";
import type { TourState } from "@/lib/demo-tour";
import type {
  BezierParam,
  ColorParam,
  DimensionParam,
  EntrySchema,
  EnumParam,
  Locale,
  NumberParam,
  Param,
  ShadowLayer,
  ShadowParam,
} from "@/lib/types";
import { t } from "@/i18n/ui";
import { oklchToSrgb, parseColorInput, rgb01ToHex, srgbToOklch } from "@/lib/color";

const clamp = (n: number, min: number, max: number): number => Math.min(max, Math.max(min, n));
const clamp01 = (n: number): number => clamp(n, 0, 1);

/**
 * step 吸附(min 对齐)+ 范围截断(清单 slider-numberbox-linkage / number-input-silent-contract):
 * 三条改值路径的 step 契约统一——滑杆原生 snap、ScrubName 手动 snap(镜像本式)、
 * NumberBox 键入此前只 clamp 不 snap,现同样吸附,range 输入不再持有违反 step 的值。
 */
const snapToStep = (raw: number, min: number, max: number, step: number): number =>
  clamp(Number((min + Math.round((raw - min) / step) * step).toFixed(4)), min, max);

/**
 * 滑杆归一化比例 --val(0–1)与百分比断点 --fill-percent(0%–100%):
 * 依据设计调研 23a §4-1 与 components/m3-slider-spec 官方 token(4px 轨道 / 20px 拇指),
 * 同步注入 --val 与 --fill-percent,由 global.css 的 linear-gradient / ::-moz-range-progress
 * 消费。走 React 内联样式而非全局事件监听:Reset 等程序化改值即时刷新,零残留。
 */
const normVal = (v: number, min: number, max: number): number =>
  clamp01(max > min ? (v - min) / (max - min) : 0);

const rangeVars = (v: number, min: number, max: number): CSSProperties => {
  const n = normVal(v, min, max);
  return {
    "--val": n.toFixed(4),
    "--fill-percent": `${(n * 100).toFixed(2)}%`,
  } as CSSProperties;
};

/* ── 23a §4-2:accent-color 跟随条目主色参数(零 schema 改动)──
   按主色语义优先级定位条目的 color 参数,经 parseColorInput + srgbToOklch 复核
   透明度(α≥0.7)与明度/色度(避开纯黑/纯白/无彩灰),合格则注入 --pp-accent /
   --pp-on-accent 驱动滑杆 accent-color、填充轨、20px M3 拇指与 28px 气泡;
   无主色或低对比色回退全站 var(--accent)。 */
const PRIMARY_COLOR_NAMES = new Set([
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

const NON_ACCENT_COLOR_NAMES = new Set([
  "bg",
  "background",
  "track",
  "border",
  "fill",
  "base",
  "tint",
  "contextGray",
]);

const srgbChannelToLinear = (c: number): number =>
  c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;

const relativeLuminance = (rgb01: [number, number, number]): number =>
  0.2126 * srgbChannelToLinear(rgb01[0]) +
  0.7152 * srgbChannelToLinear(rgb01[1]) +
  0.0722 * srgbChannelToLinear(rgb01[2]);

function resolveEntryAccent(
  schema: EntrySchema,
  store: ParamStore,
): { accent: string; onAccent: string; sourceParam: string } | null {
  const colorParams = schema.params.filter((p): p is ColorParam => p.type === "color");
  if (colorParams.length === 0) return null;
  const candidate =
    colorParams.find((p) => PRIMARY_COLOR_NAMES.has(p.name)) ??
    colorParams.find((p) => !NON_ACCENT_COLOR_NAMES.has(p.name));
  if (!candidate) return null;
  const raw = store.get(candidate.name);
  if (typeof raw !== "string") return null;
  const parsed = parseColorInput(raw);
  if (!parsed.ok || parsed.alpha < 0.7) return null;
  const { l, c } = srgbToOklch(parsed.rgb01[0], parsed.rgb01[1], parsed.rgb01[2]);
  if (c < 0.04 || l < 0.25 || l > 0.88) return null;
  const lum = relativeLuminance(parsed.rgb01);
  return {
    accent: rgb01ToHex(parsed.rgb01),
    onAccent: lum > 0.19 ? "#0b0e13" : "#ffffff",
    sourceParam: candidate.name,
  };
}

/* ── 23a §4-3:step 刻度点计算(WinUI 官方阈值 ≤10 snap 点显刻度,末点对齐 max)── */
const WINUI_TICK_THRESHOLD = 10;

const calcSnapPoints = (min: number, max: number, step: number): number[] => {
  if (!(step > 0) || !(max > min)) return [];
  const intervals = Math.round((max - min) / step);
  const count = intervals + 1;
  if (count < 2 || count > WINUI_TICK_THRESHOLD) return [];
  const pts: number[] = [];
  for (let i = 0; i <= intervals; i++) {
    const v = Number(Math.min(max, min + i * step).toFixed(4));
    if (pts.length === 0 || pts[pts.length - 1] !== v) pts.push(v);
  }
  if (pts.length > 0 && pts[pts.length - 1] !== max) pts[pts.length - 1] = max;
  return pts.length <= WINUI_TICK_THRESHOLD ? pts : [];
};

/* ── 23a §4-5:aria-valuetext 自动生成(effect 首句 + 序列化带单位数值,APG Slider)── */
const extractEffectLead = (text: string, locale: Locale): string => {
  const cleaned = text
    .trim()
    .replace(/^(?:JS\s*型(?:参数)?|JS-typed(?:\s+param(?:eter)?)?)[：:。.\s]*/i, "")
    .trim();
  if (!cleaned) return "";
  const firstClause = cleaned.split(/[。；;：:—(（\n]|\.\s/)[0].trim();
  if (!firstClause) return "";
  const limit = locale === "zh" ? 24 : 40;
  if (firstClause.length <= limit) return firstClause;
  return locale === "zh"
    ? firstClause.slice(0, limit)
    : firstClause.slice(0, limit).replace(/\s+\S*$/, "") || firstClause.slice(0, limit);
};

const paramAriaValueText = (
  param: DimensionParam | NumberParam,
  value: number,
  locale: Locale,
): string => {
  const formatted = serializeParamValue(param, value);
  const lead = extractEffectLead(param.effect[locale] || param.effect.zh, locale);
  if (!lead) return formatted;
  return locale === "zh" ? `${formatted}（${lead}）` : `${formatted} (${lead})`;
};

/* ── 23a §4-7:回弹/脉冲/动效类参数识别(prefers-reduced-motion: reduce 换透明度反馈)── */
const MOTION_FEEDBACK_NAMES = new Set([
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

const isReducedMotion = (): boolean =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ── 23a §4-8:params ≥ 6 时可选双柄浏览过滤阈值 ── */
const DUAL_FILTER_THRESHOLD = 6;

interface ParamPanelProps {
  entryId: string;
  schema: EntrySchema;
  locale: Locale;
}

/* ── 仪表台分组(spec §3:分组标题 几何/色彩/动效/阴影,--step--1 大写小标) ── */
type ParamKind = "geometry" | "color" | "motion" | "shadow";

const GROUP_TITLES: Record<ParamKind, { zh: string; en: string }> = {
  geometry: { zh: "几何", en: "Geometry" },
  color: { zh: "色彩", en: "Color" },
  motion: { zh: "动效", en: "Motion" },
  shadow: { zh: "阴影", en: "Shadow" },
};

/* 按参数类型确定性归组:dimension/number → 几何;color → 色彩;
   cubicBezier/enum → 动效;shadow → 阴影 */
const kindOf = (p: Param): ParamKind => {
  switch (p.type) {
    case "dimension":
    case "number":
      return "geometry";
    case "color":
      return "color";
    case "cubicBezier":
    case "enum":
      return "motion";
    case "shadow":
      return "shadow";
  }
};

/* ── 滑杆/数字框 aria-label 人类可读化(a11y-range-label-006)──
   schema 的 param.name 是面向 CSS 变量的裸标识符("hue"/"duration"),直接当
   aria-label 时读屏只播报标识符。此处做组件层统一映射,拼成双语文案——
   zh 页「中文 标识符」(如「色相 hue」,审计样例),en 页「标识符 中文」
   (与全站双语 aria-label 惯例一致,Base.astro「Search / 搜索」同构);
   两种形态都包含原标识符,与可见 param-name 保持 Label-in-Name 一致(WCAG 2.5.3)。
   词表来源:通用设计词汇 + 各条目 schema effect 自述的官方中文名;无对应
   官方译名的规范属性名(wght/opsz 等 CSS 轴、纯代号为语义的 spotA/lambda 等)
   保留原标识符回退(与改前一致,零回退风险)。 */
const PARAM_LABELS: Record<string, string> = {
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

/** 滑杆/数字框的可访问名:映射命中 → 双语(zh 前置/en 后置),未命中 → 原标识符 */
const paramAriaLabel = (p: DimensionParam | NumberParam, locale: Locale): string => {
  const zh = PARAM_LABELS[p.name];
  if (!zh) return p.name;
  return locale === "zh" ? `${zh} ${p.name}` : `${p.name} ${zh}`;
};

/* dirty = 当前值偏离 schema 默认(JSON 序列化比较;值仅经 store set 流转,形状稳定) */
const isDirty = (p: Param, value: unknown): boolean =>
  JSON.stringify(value) !== JSON.stringify(p.default);

/**
 * 右栏参数面板(仪表台,spec §3):由 schema.params 自动生成控件。
 * 所有改动统一经 store.set 写入 → CSS 变量即时生效 / demo 订阅消费。
 * 仪表台化:分组标题 + 参数行[名称行 600 mono / 实时值 accent tabular-nums /
 * 迷你刻度条(纯 CSS 渐变)] + effect 说明;拖拽态(dirty/dragging)见样式层。
 */
export default function ParamPanel({ entryId, schema, locale }: ParamPanelProps) {
  const dict = t(locale);
  const store = getEntryStore(entryId, schema);
  const [, setTick] = useState(0);

  useEffect(() => {
    const unsubscribe = store.subscribe(() => setTick((n) => n + 1));
    return () => {
      unsubscribe();
    };
  }, [store]);

  /* ── 闲置自动导览(调研 22§7 R2-2;机制本体在 src/lib/demo-tour.ts,由
     DemoStage attach)──面板只消费状态渲染可观测标记:data-tour-active 仅
     巡游进行中为 "true"(行为门禁 scripts/check-demo-tour.mjs 的断言锚点),
     data-tour-state 记录完整状态机;RM 说明行直出静态(显隐纯 CSS)。 */
  const tour = getEntryTour(entryId, schema);
  const [tourState, setTourState] = useState<TourState>(tour.getState());
  useEffect(() => tour.subscribe(setTourState), [tour]);
  const tourActive = tourState === "active";

  const totalParams = schema.params.length;
  const supportsDualFilter = totalParams >= DUAL_FILTER_THRESHOLD;
  const [dualFilterOpen, setDualFilterOpen] = useState(false);
  const [filterRange, setFilterRange] = useState<[number, number]>([1, Math.max(1, totalParams)]);

  useEffect(() => {
    setDualFilterOpen(false);
    setFilterRange([1, Math.max(1, totalParams)]);
  }, [entryId, totalParams]);

  const entryAccent = resolveEntryAccent(schema, store);
  const filterPanelId = `pp-dual-filter-${entryId.replace(/[^a-z0-9_-]/gi, "-")}`;

  const indexedItems = schema.params.map((p, idx) => ({ p, idx: idx + 1, kind: kindOf(p) }));
  const visibleItems =
    supportsDualFilter && dualFilterOpen
      ? indexedItems.filter((it) => it.idx >= filterRange[0] && it.idx <= filterRange[1])
      : indexedItems;
  const anyDirty = schema.params.some((p) => isDirty(p, store.get(p.name)));

  /* 分组折叠(ask 点名;spec §3 面板增补):同 kind 参数归并为一个组,原生
     <details> 基座(spec §3 Accordion 同法:零 JS 也有键盘支持,summary 44px 热区);
     全组默认 open——面板一步可达(spec §4.3)与首屏双要素(spec §5)不因折叠受损;
     展合瞬时(高频交互区不加装饰动画,spec §3「不做」),仅 chevron --dur-2 旋转。
     归并按 kind 全局去重(清单 group-no-collapse-dup):不能只与上一项比较——
     schema 交错排参时(如 glassmorphism blur几何 → fill/border色彩 → radius几何),
     相邻判定会让同一标题重复渲染;此处维护已见 kind 表,每组标题只出现一次,
     组序 = kind 首次出现序,组内行保持 schema 原序。 */
  const groups: { kind: ParamKind; items: typeof visibleItems }[] = [];
  const groupIndex = new Map<ParamKind, number>();
  for (const item of visibleItems) {
    const idx = groupIndex.get(item.kind);
    if (idx !== undefined) groups[idx].items.push(item);
    else {
      groupIndex.set(item.kind, groups.length);
      groups.push({ kind: item.kind, items: [item] });
    }
  }

  return (
    <section
      className="param-panel"
      aria-label={dict.entry.params}
      data-tour-active={tourActive ? "true" : undefined}
      data-tour-state={tourState}
      data-accent-source={entryAccent?.sourceParam}
      data-dual-filter={supportsDualFilter && dualFilterOpen ? "on" : undefined}
      style={
        entryAccent
          ? ({
              "--pp-accent": entryAccent.accent,
              "--pp-on-accent": entryAccent.onAccent,
            } as CSSProperties)
          : undefined
      }
    >
      <div className="param-panel-head">
        <span className="param-panel-title">{dict.entry.params}</span>
        <div className="param-panel-actions">
          <button
            type="button"
            className={anyDirty ? "param-reset is-dirty" : "param-reset"}
            onClick={() => store.reset()}
          >
            {dict.entry.resetAll}
          </button>
          {/* 23a §4-8:params ≥ 6 时提供可选双柄过滤浏览模式(默认关闭 = 单柄常规浏览);
              使用 WAI-ARIA Disclosure(aria-expanded + aria-controls)而非 aria-pressed,
              避免与枚举选项钮语义混淆 */}
          {supportsDualFilter && (
            <button
              type="button"
              className={dualFilterOpen ? "param-filter-toggle is-active" : "param-filter-toggle"}
              aria-expanded={dualFilterOpen}
              aria-controls={filterPanelId}
              onClick={() => {
                setDualFilterOpen((open) => {
                  const next = !open;
                  if (!next) setFilterRange([1, Math.max(1, totalParams)]);
                  return next;
                });
              }}
            >
              {locale === "zh" ? "范围过滤" : "Range filter"}
            </button>
          )}
        </div>
      </div>
      {supportsDualFilter && dualFilterOpen && (
        <DualParamFilter
          id={filterPanelId}
          params={schema.params}
          minIdx={filterRange[0]}
          maxIdx={filterRange[1]}
          onChange={setFilterRange}
          locale={locale}
        />
      )}
      {/* 闲置自动导览 RM 降级说明(22§7 R2-2):直出静态、零 JS 依赖——默认
          display:none,prefers-reduced-motion: reduce 时显一行(global.css)。
          机制在 RM 下全停,此行即「为什么页面完全静止」的解释。 */}
      <p className="param-tour-note" data-tour-note>
        {dict.entry.tourNoteRm}
      </p>
      {groups.map((group) => (
        <details key={group.kind} className="param-group" open>
          <summary className="param-group-head">
            {/* span 而非 h3(a11y-h3-skip-001):summary 本身即披露控件的可访问名,
                面板 section 已有 aria-label,组内标题再占 h3 会造成 h1→h3 跳级
                (WCAG 1.3.1;样式由 .param-group-title 类承载,与元素名解耦) */}
            <span className="param-group-title">{GROUP_TITLES[group.kind][locale]}</span>
            <span className="param-group-chevron" aria-hidden="true">
              ▾
            </span>
          </summary>
          {group.items.map(({ p }) => {
            const value = store.get(p.name);
            const dirty = isDirty(p, value);
            const isMotionParam = schema.category === "motion" || MOTION_FEEDBACK_NAMES.has(p.name);
            // 迷你刻度条:当前值在 min–max 间的位置(仅数值型参数,spec §3 仪表台细节)
            const meter =
              p.type === "dimension" || p.type === "number"
                ? clamp(
                    p.max > p.min ? ((value as number) - p.min) / (p.max - p.min) : 0,
                    0,
                    1,
                  )
                : null;
            return (
              // dd-13:数值参数(dimension/number)行挂 has-numbox——行尾读数与
              // 滑杆旁 NumberBox 相邻重复同一数字,样式层默认视觉隐藏读数
              // (节点保留,aria-live 播报不中断;global.css .param-row.has-numbox)
              <div
                className={p.type === "dimension" || p.type === "number" ? "param-row has-numbox" : "param-row"}
                data-motion-param={isMotionParam ? "true" : undefined}
                key={p.name}
              >
                <div className="param-label-row">
                  {p.type === "dimension" || p.type === "number" ? (
                    <ScrubName param={p} store={store} />
                  ) : (
                    <span className="param-name">{p.name}</span>
                  )}
                  {/* 单参数复位(清单 no-per-param-reset):仅 dirty 时渲染,↺ 回该参数
                      default;hover 显示、focus-visible 常显、触屏(hover:none)恒显 */}
                  {dirty && (
                    <button
                      type="button"
                      className="param-reset-one"
                      aria-label={locale === "zh" ? `复位 ${p.name}` : `Reset ${p.name}`}
                      title={locale === "zh" ? `复位 ${p.name}` : `Reset ${p.name}`}
                      onClick={() => store.resetParam(p.name)}
                    >
                      ↺
                    </button>
                  )}
                  {/* aria-live=polite(清单 number-input-silent-contract):键入越界被
                      截断等实际提交值由读屏播报;自动导览进行中临时转 off——巡游
                      逐帧写值会让 polite 区高频抖动(22§7 R2-2),手动路径语义不变 */}
                  <span
                    className={dirty ? "param-value is-dirty" : "param-value"}
                    aria-live={tourActive ? "off" : "polite"}
                  >
                    {serializeParamValue(p, value)}
                  </span>
                </div>
                {meter !== null && (
                  <div
                    className="param-meter"
                    aria-hidden="true"
                    style={{ "--p": `${(meter * 100).toFixed(2)}%` } as CSSProperties}
                  />
                )}
                <ParamControl param={p} store={store} locale={locale} />
                <p className="param-effect">{p.effect[locale]}</p>
              </div>
            );
          })}
        </details>
      ))}
    </section>
  );
}

/* ---------- 23a §4-8:params ≥ 6 可选双柄过滤浏览模式(APG Multi-Thumb Slider) ---------- */

/**
 * 双柄参数范围过滤条(params ≥ 6 可选开启,默认关闭):
 * - WAI-ARIA APG Multi-Thumb Slider 规范:两枚原生 <input type="range"> 共用 4px 轨道,
 *   DOM/Tab 顺序恒定(min 始终在先、max 在后,不随拖拽交换);两柄互不越过;依赖侧的
 *   aria-valuemin / aria-valuemax 随另一柄实时同步更新;
 * - M3 v0.192 token(components/m3-slider-spec):4px 轨、20×20px 拇指、40px 状态层与
 *   命中区、2px@0.38 刻度点、交叠时 with-overlap-handle-outline-width: 1px 描边;
 * - 端点防死锁:两柄重叠在最右端(total)时仅提升 min 柄 z-index(不改 DOM/Tab 序),
 *   指针向左拖拽永不卡死;仅过滤浏览视图,不改动 store 中任何参数值。
 */
function DualParamFilter({
  id,
  params,
  minIdx,
  maxIdx,
  onChange,
  locale,
}: {
  id: string;
  params: Param[];
  minIdx: number;
  maxIdx: number;
  onChange: (next: [number, number]) => void;
  locale: Locale;
}) {
  const total = params.length;
  const startFrac = total > 1 ? (minIdx - 1) / (total - 1) : 0;
  const endFrac = total > 1 ? (maxIdx - 1) / (total - 1) : 1;
  const isNarrowed = minIdx > 1 || maxIdx < total;
  const overlap = minIdx === maxIdx;
  const minParamName = params[minIdx - 1]?.name ?? `#${minIdx}`;
  const maxParamName = params[maxIdx - 1]?.name ?? `#${maxIdx}`;
  const shownCount = maxIdx - minIdx + 1;

  return (
    <div
      id={id}
      className="pp-dual-filter"
      role="group"
      aria-label={locale === "zh" ? "参数双柄范围过滤" : "Dual-thumb parameter range filter"}
    >
      <div className="pp-dual-head">
        <span className="pp-dual-summary">
          {locale === "zh"
            ? `#${minIdx} ${minParamName} – #${maxIdx} ${maxParamName}（${shownCount}/${total}）`
            : `#${minIdx} ${minParamName} – #${maxIdx} ${maxParamName} (${shownCount}/${total})`}
        </span>
        {isNarrowed && (
          <button
            type="button"
            className="pp-dual-reset"
            onClick={() => onChange([1, total])}
          >
            {locale === "zh" ? "全部" : "All"}
          </button>
        )}
      </div>
      <div
        className="pp-dual-wrap"
        style={
          {
            "--range-start": startFrac.toFixed(4),
            "--range-end": endFrac.toFixed(4),
          } as CSSProperties
        }
      >
        <div className="pp-dual-rail" aria-hidden="true" />
        <div className="pp-dual-fill" aria-hidden="true" />
        {total <= WINUI_TICK_THRESHOLD && (
          <div className="pp-ticks" aria-hidden="true">
            {params.map((p, i) => {
              const idx = i + 1;
              const pct = total > 1 ? (i / (total - 1)) * 100 : 0;
              return (
                <span
                  key={p.name}
                  className="pp-tick"
                  data-passed={idx >= minIdx && idx <= maxIdx ? "true" : "false"}
                  style={{ left: `${pct.toFixed(2)}%` }}
                />
              );
            })}
          </div>
        )}
        <input
          type="range"
          className="pp-dual-input pp-dual-min"
          min={1}
          max={total}
          step={1}
          value={minIdx}
          aria-valuemin={1}
          aria-valuemax={maxIdx}
          aria-valuenow={minIdx}
          aria-label={locale === "zh" ? "起始参数序号" : "Start parameter index"}
          aria-valuetext={
            locale === "zh"
              ? `第 ${minIdx} 项 ${minParamName}（共 ${total} 项）`
              : `Item ${minIdx} ${minParamName} of ${total}`
          }
          data-overlap={overlap ? "true" : undefined}
          data-top={overlap && minIdx === total ? "true" : undefined}
          onChange={(e) => {
            const nextMin = Math.min(Number(e.target.value), maxIdx);
            onChange([clamp(nextMin, 1, total), maxIdx]);
          }}
        />
        <input
          type="range"
          className="pp-dual-input pp-dual-max"
          min={1}
          max={total}
          step={1}
          value={maxIdx}
          aria-valuemin={minIdx}
          aria-valuemax={total}
          aria-valuenow={maxIdx}
          aria-label={locale === "zh" ? "结束参数序号" : "End parameter index"}
          aria-valuetext={
            locale === "zh"
              ? `第 ${maxIdx} 项 ${maxParamName}（共 ${total} 项）`
              : `Item ${maxIdx} ${maxParamName} of ${total}`
          }
          data-overlap={overlap ? "true" : undefined}
          onChange={(e) => {
            const nextMax = Math.max(Number(e.target.value), minIdx);
            onChange([minIdx, clamp(nextMax, 1, total)]);
          }}
        />
      </div>
    </div>
  );
}

/* ---------- §6-7 参数值刮擦(scrub):拖参数名 = 改值(Figma inspector 手势) ---------- */

/**
 * 数值型参数(dimension/number)的参数名标签:横向拖动 = 刮擦改值,
 * Shift = 细步进(spec §6-7)。指针捕获 setPointerCapture(拖出标签仍跟踪);
 * 2px 死区防「点击误改」;值一律经 store.set 流转,与滑杆/数值输入框
 * 等价路径同入口(键盘等价 = NumberBox 方向键,已实现)。
 * 功能性手势而非装饰动效:RM 不降级(spec §6-7 如实标注);触屏可用
 * (touch-action none 只限 13px 小标签,global.css)。
 */
function ScrubName({ param, store }: { param: DimensionParam | NumberParam; store: ParamStore }) {
  const dragRef = useRef<{ id: number; startX: number; startVal: number; moved: boolean } | null>(
    null,
  );

  const endDrag = (el: HTMLSpanElement, pointerId: number) => {
    dragRef.current = null;
    if (el.hasPointerCapture(pointerId)) el.releasePointerCapture(pointerId);
    el.closest<HTMLElement>(".param-row")?.classList.remove("is-scrubbing");
  };

  return (
    <span
      className="param-name is-scrub"
      onPointerDown={(e) => {
        e.preventDefault(); // 防文本选中/焦点劫持
        e.currentTarget.setPointerCapture(e.pointerId);
        dragRef.current = {
          id: e.pointerId,
          startX: e.clientX,
          startVal: store.get(param.name) as number,
          moved: false,
        };
        e.currentTarget.closest<HTMLElement>(".param-row")?.classList.add("is-scrubbing");
      }}
      onPointerMove={(e) => {
        const d = dragRef.current;
        if (!d || d.id !== e.pointerId) return;
        const dx = e.clientX - d.startX;
        if (!d.moved && Math.abs(dx) < 2) return; // 死区:点击不误改值
        d.moved = true;
        const fine = e.shiftKey ? 0.1 : 1; // Shift = 细步进(spec §6-7)
        const range = param.max - param.min;
        const raw = d.startVal + (dx / 200) * range * fine; // 200px ≈ 刮完全程
        const snapped = param.min + Math.round((raw - param.min) / param.step) * param.step;
        store.set(param.name, clamp(Number(snapped.toFixed(4)), param.min, param.max));
      }}
      onPointerUp={(e) => endDrag(e.currentTarget, e.pointerId)}
      onPointerCancel={(e) => endDrag(e.currentTarget, e.pointerId)}
    >
      {param.name}
    </span>
  );
}

/* ---------- 控件分发 ---------- */

function ParamControl({ param, store, locale }: { param: Param; store: ParamStore; locale: Locale }) {
  switch (param.type) {
    case "dimension":
    case "number":
      return <RangeControl param={param} store={store} locale={locale} />;
    case "color":
      return param.format === "oklch" ? (
        <OklchControl param={param} store={store} locale={locale} />
      ) : (
        <HexControl param={param} store={store} />
      );
    case "cubicBezier":
      return <BezierControl param={param} store={store} />;
    case "enum":
      return <EnumControl param={param} store={store} locale={locale} />;
    case "shadow":
      return <ShadowControl param={param} store={store} locale={locale} />;
  }
}

/* ---------- dimension / number:滑杆 + 数值输入 + 单位 ---------- */

function RangeControl({
  param,
  store,
  locale,
}: {
  param: DimensionParam | NumberParam;
  store: ParamStore;
  locale: Locale;
}) {
  const value = store.get(param.name) as number;
  const label = paramAriaLabel(param, locale); // a11y-range-label-006:双语可读名
  const formattedValue = serializeParamValue(param, value);
  const valueText = paramAriaValueText(param, value, locale); // 23a §4-5:effect + 单位自动生成
  const snapPoints = calcSnapPoints(param.min, param.max, param.step); // 23a §4-3:WinUI ≤10 刻度阈值
  const norm = normVal(value, param.min, param.max);
  const normDefault = normVal(param.default, param.min, param.max);
  const dirty = Math.abs(value - param.default) > 1e-9;

  /* 23a §4-6 拖拽数值放大(候选 10 Scrub Zoom + M3 28px value label)与 §4-3/§4-7 刻度脉冲 */
  const [dragging, setDragging] = useState(false);
  const [focused, setFocused] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [snapPulse, setSnapPulse] = useState(false);
  const lastSampleRef = useRef<{ val: number; t: number } | null>(null);
  const zoomTimerRef = useRef<number | undefined>(undefined);
  const snapTimerRef = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      window.clearTimeout(zoomTimerRef.current);
      window.clearTimeout(snapTimerRef.current);
    },
    [],
  );

  const scheduleZoomReset = () => {
    window.clearTimeout(zoomTimerRef.current);
    zoomTimerRef.current = window.setTimeout(() => setZoom(1), 150); // 23a:205 松手/停顿 150ms 弹回
  };

  const triggerSnapPulse = () => {
    setSnapPulse(true);
    window.clearTimeout(snapTimerRef.current);
    snapTimerRef.current = window.setTimeout(() => setSnapPulse(false), 120);
  };

  const commit = (raw: number, interactive = false) => {
    if (!Number.isFinite(raw)) return;
    // 键入路径同样 step 吸附(清单 slider-numberbox-linkage:与滑杆原生 snap /
    // ScrubName 手动 snap 同一契约);滑杆自身 onChange 值已原生对齐,此处为幂等
    const next = snapToStep(raw, param.min, param.max, param.step);
    if (interactive && snapPoints.length > 0 && next !== value) {
      triggerSnapPulse();
    }
    if (interactive && dragging && param.max > param.min) {
      const now = performance.now();
      const prev = lastSampleRef.current;
      if (prev && !isReducedMotion()) {
        const dt = Math.max((now - prev.t) / 1000, 0.016);
        const speed = Math.abs(next - prev.val) / (param.max - param.min) / dt;
        const nextZoom = Number((1 + Math.min(speed * 0.25, 0.6)).toFixed(3)); // 上限 1.6×(23a:205,246)
        setZoom(nextZoom);
        scheduleZoomReset();
      }
      lastSampleRef.current = { val: next, t: now };
    }
    store.set(param.name, next);
  };

  /* APG Slider 大步进(PageUp/PageDown,与 components/m3-slider-spec/demo/Demo.tsx 同法) */
  const handleKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "PageUp" && e.key !== "PageDown") return;
    e.preventDefault();
    const span = param.max - param.min;
    const rawBig = Math.max(param.step, span / 10);
    const bigStep = Math.max(param.step, Math.round(rawBig / param.step) * param.step);
    const delta = e.key === "PageUp" ? bigStep : -bigStep;
    commit(value + delta, true);
  };

  const endDrag = () => {
    setDragging(false);
    lastSampleRef.current = null;
    scheduleZoomReset();
  };

  const showBubble = dragging || focused;

  return (
    <div className="slider-row">
      <div
        className="pp-slider-wrap"
        data-dirty={dirty ? "true" : "false"}
        style={{ "--default-val": `${(normDefault * 100).toFixed(2)}%` } as CSSProperties}
        data-dragging={dragging ? "true" : undefined}
        data-focused={focused ? "true" : undefined}
        data-snap-pulse={snapPulse ? "true" : undefined}
        data-has-ticks={snapPoints.length > 0 ? "true" : undefined}
      >
        <span className="pp-default-mark" aria-hidden="true"></span>
        {snapPoints.length > 0 && (
          <div className="pp-ticks" aria-hidden="true">
            {snapPoints.map((pt) => (
              <span
                key={pt}
                className="pp-tick"
                data-passed={pt <= value ? "true" : "false"}
                data-current={Math.abs(pt - value) < 1e-6 ? "true" : undefined}
                style={{ left: `${(normVal(pt, param.min, param.max) * 100).toFixed(2)}%` }}
              />
            ))}
          </div>
        )}
        {/* M3 v0.192 28px value label + 候选 10 拖拽速度放大气泡(aria-hidden防重复播报,
            读屏通道由 input aria-valuetext + 行尾 aria-live="polite" 承担) */}
        <output
          className="pp-bubble"
          aria-hidden="true"
          data-visible={showBubble ? "true" : "false"}
          data-zooming={zoom > 1.02 ? "true" : undefined}
          style={
            {
              "--val": norm.toFixed(4),
              "--pp-zoom": zoom,
            } as CSSProperties
          }
        >
          {formattedValue}
        </output>
        <input
          type="range"
          min={param.min}
          max={param.max}
          step={param.step}
          value={value}
          aria-label={label}
          aria-valuetext={valueText}
          style={rangeVars(value, param.min, param.max)}
          onPointerDown={() => {
            setDragging(true);
            lastSampleRef.current = { val: value, t: performance.now() };
          }}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            endDrag();
          }}
          onKeyDown={handleKeyDown}
          onChange={(e) => commit(Number(e.target.value), true)}
        />
      </div>
      <NumberBox
        value={value}
        min={param.min}
        max={param.max}
        step={param.step}
        label={label}
        onCommit={(raw) => commit(raw, false)}
      />
      <span className="param-unit">{param.unit ?? ""}</span>
    </div>
  );
}

/**
 * 数值输入框(清单 number-input-silent-contract 定死的契约):
 * ① 提交值与显示文本立即一致——键入可解析值经 snapToStep(吸附+截断)提交后,
 *    若发生截断/吸附,马上 setText(提交值) 并短暂 data-flash 警示(不再静默等 blur);
 * ② 非法输入(空串、badInput、"1e999"→Infinity)不提交也不吞掉:data-invalid +
 *    aria-invalid 警示边,blur 回填实际提交值;
 * ③ 合法但文本形态不同的中间态("12.50")保留不打断,按「解析值 ≠ 提交值」
 *    判定 data-pending(accent 边 = 未确认);
 * ④ Enter = 确认(blur 归一化)。
 * store 值被外部改变(拖滑杆/复位)时仍重设文本(原契约保留)。
 */
function NumberBox({
  value,
  min,
  max,
  step,
  label,
  onCommit,
}: {
  value: number;
  min: number;
  max: number;
  step: number;
  label: string;
  onCommit: (raw: number) => void;
}) {
  const [text, setText] = useState(String(value));
  const [invalid, setInvalid] = useState(false);
  const [flash, setFlash] = useState(false);
  const committedRef = useRef(value);
  const flashTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (value !== committedRef.current) {
      committedRef.current = value;
      setText(String(value));
    }
  }, [value]);

  useEffect(() => () => window.clearTimeout(flashTimer.current), []);

  /* 截断/吸附高亮:--warn 边短暂点亮(约 600ms,单发计时器防抖) */
  const pulseFlash = () => {
    setFlash(true);
    window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setFlash(false), 600);
  };

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setText(raw);
    if (raw.trim() === "" || !Number.isFinite(Number(raw))) {
      setInvalid(true); // 非法:不提交,警示边 + aria-invalid(blur 回填)
      return;
    }
    const n = Number(raw);
    const committed = snapToStep(n, min, max, step);
    setInvalid(false);
    if (committed !== n) {
      pulseFlash(); // 越界/违反 step:截断为合法值 + 短暂高亮(非静默修正)
      setText(String(committed));
    }
    committedRef.current = committed;
    onCommit(committed);
  };

  const parsed = Number(text);
  const pending = text !== String(value) && !(Number.isFinite(parsed) && parsed === value);

  return (
    <input
      type="number"
      className="param-num"
      min={min}
      max={max}
      step={step}
      value={text}
      aria-label={label}
      aria-invalid={invalid || undefined}
      data-invalid={invalid || undefined}
      data-pending={pending || undefined}
      data-flash={flash || undefined}
      onBlur={() => {
        setText(String(value));
        setInvalid(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur(); // Enter = 确认(归一化文本)
      }}
      onChange={onChange}
    />
  );
}

/* ---------- color / oklch:四滑杆 ---------- */

interface OklchParts {
  /** 0–100 */
  l: number;
  /** 0–0.5 */
  c: number;
  /** 0–360 */
  h: number;
  /** 0–1 */
  a: number;
}

const OKLCH_RE = /^oklch\(\s*(-?[\d.]+)(%?)\s+(-?[\d.]+)\s+(-?[\d.]+)(?:\s*\/\s*(-?[\d.]+)(%?))?\s*\)$/i;

/** 解析 oklch(L C H / A) 字符串;支持 L/alpha 的 % 形式与 L 的小数(0–1)形式 */
function parseOklch(v: string): OklchParts | null {
  const m = OKLCH_RE.exec(v.trim());
  if (!m) return null;
  const lRaw = Number(m[1]);
  const cRaw = Number(m[3]);
  const hRaw = Number(m[4]);
  const aRaw = m[5] !== undefined ? Number(m[5]) : 1;
  if (![lRaw, cRaw, hRaw, aRaw].every(Number.isFinite)) return null;
  let h = hRaw % 360;
  if (h < 0) h += 360;
  return {
    l: clamp(m[2] === "%" ? lRaw : lRaw * 100, 0, 100),
    c: clamp(cRaw, 0, 0.5),
    h,
    a: clamp(m[6] === "%" ? aRaw / 100 : aRaw, 0, 1),
  };
}

function formatOklch(p: OklchParts): string {
  const r = (n: number, d: number) => Number(n.toFixed(d));
  return `oklch(${r(p.l, 1)}% ${r(p.c, 4)} ${r(p.h, 1)} / ${r(p.a, 3)})`;
}

/* ── 预设色板(清单 color-no-preset-swatches)── */

/**
 * 色板来源两级:schema 逐条目声明语义相关色板(ColorParam.presets,首选——如
 * glassmorphism fill 的霜面 α 阶、dimming-layer 的 scrim 阶);未声明时按该参数
 * 默认值程序化派生(站点推导,如实标注):默认值明度在常规域(0.05–0.95)→
 * L 阶(−0.15/默认/+0.10);半透明(α∈(0,1))→ α 阶(×0.5/默认/×2 封顶 1);
 * 两端极端且不透明(纯黑/纯白)派生无意义,如实返回空。派生只动默认值自身的
 * L 或 α,不引入新色相;输出与参数 format 同形(oklch 串 / hex 串)。
 */
function colorPresets(param: ColorParam): string[] {
  if (param.presets && param.presets.length > 0) return param.presets;
  const parsed = parseColorInput(param.default);
  if (!parsed.ok) return [];
  const { l, c, h: hRaw } = srgbToOklch(parsed.rgb01[0], parsed.rgb01[1], parsed.rgb01[2]);
  // 近无彩(C<0.02)时色相数值无意义(白 → h≈89.9° 一类噪声),归 0 保持预设串整洁
  const h = c < 0.02 ? 0 : hRaw;
  const a = parsed.alpha;
  const lLadder = l >= 0.05 && l <= 0.95;
  const aLadder = a > 0 && a < 1;
  if (!lLadder && !aLadder) return [];
  const steps = lLadder
    ? [clamp01(l - 0.15), l, clamp01(l + 0.1)]
    : [a * 0.5, a, Math.min(1, a * 2)];
  const serialize = (s: number): string =>
    param.format === "oklch"
      ? lLadder
        ? formatOklch({ l: s * 100, c, h, a })
        : formatOklch({ l: l * 100, c, h, a: s })
      : lLadder
        ? rgb01ToHex(oklchToSrgb(s, c, h).rgb, a)
        : rgb01ToHex(parsed.rgb01, s);
  return [...new Set(steps.map(serialize))];
}

/**
 * 一排预设 swatch(清单 color-no-preset-swatches):交互语义复用 .enum-seg 的
 * aria-pressed 选中语义,视觉本体是色块(.swatch-chip,透明色以 checkerboard
 * 井格衬底);点击即 set,aria-label/title = 预设色值串本身(读屏可读)。
 */
function SwatchRow({
  presets,
  value,
  onPick,
  name,
}: {
  presets: string[];
  value: string;
  onPick: (preset: string) => void;
  name: string;
}) {
  if (presets.length === 0) return null;
  return (
    <div className="swatch-row" role="group" aria-label={`${name} presets`}>
      {presets.map((preset) => (
        <button
          key={preset}
          type="button"
          className="swatch"
          aria-label={preset}
          title={preset}
          aria-pressed={preset === value}
          onClick={() => onPick(preset)}
        >
          <span className="swatch-chip" aria-hidden="true">
            <span className="swatch-fill" style={{ background: preset }} />
          </span>
        </button>
      ))}
    </div>
  );
}

/* 当前 oklch → 原生取色器的 #RRGGBB(不透明近似;α 由四轴滑杆独立承载) */
function oklchPickerHex(parts: OklchParts): string {
  return rgb01ToHex(oklchToSrgb(parts.l / 100, parts.c, parts.h).rgb);
}

function OklchControl({ param, store, locale }: { param: ColorParam; store: ParamStore; locale: Locale }) {
  const value = store.get(param.name) as string;
  const parts = parseOklch(value);
  if (!parts) return null; // 非法默认值:仅显示原始字符串,不做滑杆编辑

  const setPart = (key: keyof OklchParts, v: number) => {
    const cur = parseOklch(store.get(param.name) as string) ?? parts;
    store.set(param.name, formatOklch({ ...cur, [key]: v }));
  };

  /* 清单 oklch-no-preview-picker:原生取色器桥接——取色器 hex 经
     parseColorInput/srgbToOklch 反解回 L/C/H 写回 oklch;取色器无 α 通道,
     保留当前 α(不静默丢 alpha);预览色块即时反映四轴合成结果 */
  const pickFromSwatch = (hex6: string) => {
    const parsed = parseColorInput(hex6);
    if (!parsed.ok) return;
    const cur = parseOklch(store.get(param.name) as string) ?? parts;
    const { l, c, h } = srgbToOklch(parsed.rgb01[0], parsed.rgb01[1], parsed.rgb01[2]);
    store.set(
      param.name,
      formatOklch({ ...cur, l: clamp(l * 100, 0, 100), c: clamp(c, 0, 0.5), h }),
    );
  };

  const axes: {
    key: keyof OklchParts;
    label: string;
    min: number;
    max: number;
    step: number;
    digits: number;
    valuetext: (v: number) => string;
  }[] = [
    {
      key: "l",
      label: "L",
      min: 0,
      max: 100,
      step: 0.5,
      digits: 1,
      valuetext: (v) => (locale === "zh" ? `${v.toFixed(1)}%（明度）` : `${v.toFixed(1)}% (lightness)`),
    },
    {
      key: "c",
      label: "C",
      min: 0,
      max: 0.5,
      step: 0.005,
      digits: 3,
      valuetext: (v) => (locale === "zh" ? `${v.toFixed(3)}（色度）` : `${v.toFixed(3)} (chroma)`),
    },
    {
      key: "h",
      label: "H",
      min: 0,
      max: 360,
      step: 1,
      digits: 1,
      valuetext: (v) => (locale === "zh" ? `${v.toFixed(1)}°（色相）` : `${v.toFixed(1)}° (hue)`),
    },
    {
      key: "a",
      label: "α",
      min: 0,
      max: 1,
      step: 0.01,
      digits: 2,
      valuetext: (v) =>
        locale === "zh" ? `${Math.round(v * 100)}%（不透明度）` : `${Math.round(v * 100)}% (opacity)`,
    },
  ];

  return (
    <div className="color-sliders-stack">
      <div className="color-preview-row">
        {/* 合成色预览(CSS 原生渲染 oklch();透明色以井格衬底) */}
        <span className="swatch-chip is-preview" aria-hidden="true">
          <span className="swatch-fill" style={{ background: value }} />
        </span>
        <input
          type="color"
          value={oklchPickerHex(parts)}
          aria-label={param.name}
          title={param.name}
          onChange={(e) => pickFromSwatch(e.target.value)}
        />
      </div>
      <div className="color-sliders">
        {axes.map((ax) => (
          <Fragment key={ax.key}>
            <span className="color-axis-label">{ax.label}</span>
            <input
              type="range"
              min={ax.min}
              max={ax.max}
              step={ax.step}
              value={parts[ax.key]}
              aria-label={`${param.name} ${ax.key}`}
              aria-valuetext={ax.valuetext(parts[ax.key])}
              style={rangeVars(parts[ax.key], ax.min, ax.max)}
              onChange={(e) => setPart(ax.key, Number(e.target.value))}
            />
            <span className="color-axis-val">{parts[ax.key].toFixed(ax.digits)}</span>
          </Fragment>
        ))}
      </div>
      <SwatchRow
        presets={colorPresets(param)}
        value={value}
        onPick={(preset) => store.set(param.name, preset)}
        name={param.name}
      />
    </div>
  );
}

/* ---------- color / hex:原生取色器 + hex 文本输入 ---------- */

/**
 * 解析 #RGB/#RRGGBB/#RRGGBBAA → { rgb: #RRGGBB, alpha: 2 位 hex | null }。
 * (清单 oklch-no-preview-picker:normalizeHex 把 8 位 hex 静默裁成 RGB、
 * 取色器下一次 onChange 即丢 alpha 的缺陷在此修复——alpha 显式保留。)
 */
function splitHex(v: string): { rgb: string; alpha: string | null } | null {
  const s = v.trim().toLowerCase().replace(/^#/, "");
  const full = s.length === 3 || s.length === 4 ? s.split("").map((ch) => ch + ch).join("") : s;
  if (!/^[0-9a-f]{6}([0-9a-f]{2})?$/.test(full)) return null;
  return { rgb: `#${full.slice(0, 6)}`, alpha: full.length === 8 ? full.slice(6, 8) : null };
}

/**
 * hex 行(清单 oklch-no-preview-picker):原生取色器 + 文本输入(复用 .param-num
 * 契约,见 NumberBox 注)双通道——文本框接受 #RGB/#RRGGBB/#RRGGBBAA,合法即提交
 * (规范化 6/8 位小写),非法 data-invalid 警示、blur 回填,Enter 确认。
 */
function HexControl({ param, store }: { param: ColorParam; store: ParamStore }) {
  const value = store.get(param.name) as string;
  const [text, setText] = useState(value);
  const committedRef = useRef(value);

  useEffect(() => {
    if (value !== committedRef.current) {
      committedRef.current = value;
      setText(value);
    }
  }, [value]);

  const invalid = splitHex(text) === null;

  const commit = (raw: string) => {
    const parsed = splitHex(raw);
    if (!parsed) return; // 非法:警示边已标示(invalid),不提交
    const canonical = parsed.alpha ? `${parsed.rgb}${parsed.alpha}` : parsed.rgb;
    committedRef.current = canonical;
    setText(canonical);
    store.set(param.name, canonical);
  };

  return (
    <div className="color-sliders-stack">
      <div className="slider-row">
        <input
          type="color"
          value={splitHex(value)?.rgb ?? "#000000"}
          aria-label={param.name}
          onChange={(e) => {
            // 取色器只出不透明 RGB:原值含 α 时显式保留(不静默丢 alpha)
            const cur = splitHex(value);
            store.set(param.name, cur?.alpha ? `${e.target.value}${cur.alpha}` : e.target.value);
          }}
        />
        <input
          type="text"
          className="param-num param-hex"
          value={text}
          spellCheck={false}
          aria-label={`${param.name} hex`}
          aria-invalid={invalid || undefined}
          data-invalid={invalid || undefined}
          onBlur={() => {
            committedRef.current = value;
            setText(value);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
          }}
          onChange={(e) => {
            setText(e.target.value);
            commit(e.target.value);
          }}
        />
      </div>
      <SwatchRow
        presets={colorPresets(param)}
        value={value}
        onPick={(preset) => store.set(param.name, preset)}
        name={param.name}
      />
    </div>
  );
}

/* ---------- cubicBezier:可拖拽 SVG 曲线编辑器 ---------- */

type BezierTuple = [number, number, number, number];

/* CSS 内置四系 + spec §2.6 站点缓动 token(M3 官方档:standard/decel/accel/spring);
   清单 bezier-presets-coverage:拖乱后一键回常用曲线。「default」预设 = param.default
   (条目自家 spring 类默认曲线,如 chart-animation [0.165,0.84,0.44,1]),在
   BezierControl 内与 param 组装。 */
const BEZIER_PRESETS: { label: string; value: BezierTuple }[] = [
  { label: "ease", value: [0.25, 0.1, 0.25, 1] },
  { label: "ease-in", value: [0.42, 0, 1, 1] },
  { label: "ease-out", value: [0, 0, 0.58, 1] },
  { label: "ease-in-out", value: [0.42, 0, 0.58, 1] },
  { label: "standard", value: [0.2, 0, 0, 1] },
  { label: "decel", value: [0.05, 0.7, 0.1, 1] },
  { label: "accel", value: [0.3, 0, 0.8, 0.15] },
  { label: "spring", value: [0.34, 1.3, 0.64, 1] },
];

function BezierControl({ param, store }: { param: BezierParam; store: ParamStore }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const dragRef = useRef<0 | 1 | null>(null);
  const value = store.get(param.name) as BezierTuple;
  /* §6-17 幽灵预览:hover/聚焦预设按钮时叠一条虚线 ghost 曲线预览该预设,
     点击才提交;RM 直显/直隐(状态切换,无过渡动画)。 */
  const [ghost, setGhost] = useState<BezierTuple | null>(null);

  const setPoint = (idx: 0 | 1, x: number, y: number) => {
    const cur = store.get(param.name) as BezierTuple;
    const next: BezierTuple = [...cur];
    next[idx * 2] = clamp(x, 0, 1);
    next[idx * 2 + 1] = clamp(y, -0.5, 1.5);
    store.set(param.name, next);
  };

  const pointFromEvent = (e: ReactPointerEvent<SVGCircleElement>): { x: number; y: number } | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    return {
      x: (e.clientX - rect.left) / rect.width,
      y: 1 - (e.clientY - rect.top) / rect.height, // viewBox y 轴向上
    };
  };

  const handleKeyDown = (idx: 0 | 1) => (e: ReactKeyboardEvent<SVGCircleElement>) => {
    const cur = store.get(param.name) as BezierTuple;
    const step = e.shiftKey ? 0.05 : 0.01;
    let x = cur[idx * 2];
    let y = cur[idx * 2 + 1];
    switch (e.key) {
      case "ArrowLeft":
        x -= step;
        break;
      case "ArrowRight":
        x += step;
        break;
      case "ArrowUp":
        y += step;
        break;
      case "ArrowDown":
        y -= step;
        break;
      default:
        return;
    }
    e.preventDefault();
    setPoint(idx, x, y);
  };

  const handleProps = (idx: 0 | 1) => ({
    className: "bezier-handle",
    tabIndex: 0,
    "aria-label": `${param.name} handle ${idx + 1}`,
    onPointerDown: (e: ReactPointerEvent<SVGCircleElement>) => {
      dragRef.current = idx;
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: ReactPointerEvent<SVGCircleElement>) => {
      if (dragRef.current !== idx) return;
      const p = pointFromEvent(e);
      if (p) setPoint(idx, p.x, p.y);
    },
    onPointerUp: (e: ReactPointerEvent<SVGCircleElement>) => {
      dragRef.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    },
    onPointerCancel: () => {
      dragRef.current = null;
    },
    onLostPointerCapture: () => {
      dragRef.current = null;
    },
    onKeyDown: handleKeyDown(idx),
  });

  const [x1, y1, x2, y2] = value;
  const px = (n: number) => n * 100;
  const py = (n: number) => (1 - n) * 100;
  /* default 预设 = 该参数官方默认值(清单 bezier-presets-coverage),置首。
     vd-04(视觉评审·桌面深浅):与 default 完全同值的内置预设必须滤除——
     如 easing-math default (0,0,0.58,1) ≡ ease-out,两枚 chips 的
     aria-pressed 判定(value.every(===preset.value[i]))同时对 true,
     呈双高亮,用户无法辨认当前预设;滤除后任意时刻至多一枚 pressed,
     「default 置首 = 回官方默认」语义不变 */
  const presets: { label: string; value: BezierTuple }[] = [
    { label: "default", value: [...param.default] },
    ...BEZIER_PRESETS.filter((p) => p.value.some((n, i) => n !== param.default[i])),
  ];

  return (
    <div className="bezier-box">
      <svg ref={svgRef} className="bezier-svg" viewBox="0 0 100 100" role="img" aria-label={param.name}>
        <line x1={0} y1={100} x2={px(x1)} y2={py(y1)} strokeWidth={1} style={{ stroke: "var(--border-strong)" }} />
        <line x1={100} y1={0} x2={px(x2)} y2={py(y2)} strokeWidth={1} style={{ stroke: "var(--border-strong)" }} />
        {/* §6-17:ghost 预览垫在当前实线下方,虚线弱化(text-faint 6.43:1 仅作非文本装饰,
            提交语义仍由 aria-pressed + onClick 承担) */}
        {ghost && (
          <path
            d={`M 0 100 C ${px(ghost[0])} ${py(ghost[1])}, ${px(ghost[2])} ${py(ghost[3])}, 100 0`}
            fill="none"
            strokeWidth={1.5}
            strokeDasharray="4 3"
            style={{ stroke: "var(--text-faint)" }}
            aria-hidden="true"
          />
        )}
        <path
          d={`M 0 100 C ${px(x1)} ${py(y1)}, ${px(x2)} ${py(y2)}, 100 0`}
          fill="none"
          strokeWidth={2}
          style={{ stroke: "var(--accent)" }}
        />
        <circle cx={px(x1)} cy={py(y1)} r={5} fill="var(--accent)" stroke="var(--bg)" strokeWidth={1.5} {...handleProps(0)} />
        <circle cx={px(x2)} cy={py(y2)} r={5} fill="var(--accent)" stroke="var(--bg)" strokeWidth={1.5} {...handleProps(1)} />
      </svg>
      <div className="bezier-presets enum-seg" role="group" aria-label={`${param.name} presets`}>
        {presets.map((preset) => (
          <button
            key={preset.label}
            type="button"
            aria-pressed={value.every((n, i) => n === preset.value[i])}
            onPointerEnter={() => setGhost(preset.value)}
            onPointerLeave={() => setGhost(null)}
            onFocus={() => setGhost(preset.value)} /* 键盘等价:Tab 聚焦同权预览(§8) */
            onBlur={() => setGhost(null)}
            onClick={() => {
              setGhost(null);
              store.set(param.name, [...preset.value]);
            }}
          >
            {preset.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- enum:分段按钮 ---------- */

function EnumControl({ param, store, locale }: { param: EnumParam; store: ParamStore; locale: Locale }) {
  const value = store.get(param.name) as string;
  return (
    <div className="enum-seg" role="group" aria-label={param.name}>
      {param.options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => store.set(param.name, o.value)}
        >
          {o.label[locale]}
        </button>
      ))}
    </div>
  );
}

/* ---------- shadow:逐层编辑 ---------- */

const SHADOW_RANGES = {
  x: { min: -60, max: 60, step: 1 },
  y: { min: -60, max: 60, step: 1 },
  blur: { min: 0, max: 120, step: 1 },
  spread: { min: -60, max: 60, step: 1 },
} as const;

type ShadowNumKey = keyof Pick<ShadowLayer, "x" | "y" | "blur" | "spread">;

const SHADOW_AXIS_NAMES: Record<ShadowNumKey, { zh: string; en: string }> = {
  x: { zh: "水平偏移", en: "offset X" },
  y: { zh: "垂直偏移", en: "offset Y" },
  blur: { zh: "模糊半径", en: "blur radius" },
  spread: { zh: "扩展半径", en: "spread radius" },
};

function ShadowControl({ param, store, locale }: { param: ShadowParam; store: ParamStore; locale: Locale }) {
  const layers = store.get(param.name) as ShadowLayer[];

  const setNumeric = (i: number, key: ShadowNumKey, v: number) => {
    const cur = store.get(param.name) as ShadowLayer[];
    const next = cur.map((l, idx) => {
      if (idx !== i) return l;
      const updated: ShadowLayer = { ...l };
      if (key === "x") updated.x = v;
      else if (key === "y") updated.y = v;
      else if (key === "blur") updated.blur = v;
      else updated.spread = v;
      return updated;
    });
    store.set(param.name, next);
  };

  const setColor = (i: number, color: string) => {
    const cur = store.get(param.name) as ShadowLayer[];
    store.set(param.name, cur.map((l, idx) => (idx === i ? { ...l, color } : l)));
  };

  const removeLayer = (i: number) => {
    const cur = store.get(param.name) as ShadowLayer[];
    if (cur.length <= 1) return; // 至少保留一层
    store.set(param.name, cur.filter((_, idx) => idx !== i));
  };

  return (
    <div className="shadow-layers">
      {layers.map((layer, i) => {
        const hex = splitHex(layer.color);
        return (
          <div className="shadow-layer" key={i}>
            {(["x", "y", "blur", "spread"] as const).map((key) => (
              <Fragment key={key}>
                <span className="color-axis-label">{key}</span>
                <input
                  type="range"
                  min={SHADOW_RANGES[key].min}
                  max={SHADOW_RANGES[key].max}
                  step={SHADOW_RANGES[key].step}
                  value={layer[key]}
                  aria-label={`${param.name} #${i + 1} ${key}`}
                  aria-valuetext={
                    locale === "zh"
                      ? `${layer[key]}px（阴影第 ${i + 1} 层${SHADOW_AXIS_NAMES[key].zh}）`
                      : `${layer[key]}px (shadow layer ${i + 1} ${SHADOW_AXIS_NAMES[key].en})`
                  }
                  style={rangeVars(layer[key], SHADOW_RANGES[key].min, SHADOW_RANGES[key].max)}
                  onChange={(e) => setNumeric(i, key, Number(e.target.value))}
                />
                <span className="color-axis-val">{layer[key]}</span>
              </Fragment>
            ))}
            <span className="color-axis-label">color</span>
            {hex ? (
              <input
                type="color"
                value={hex.rgb}
                aria-label={`${param.name} #${i + 1} color`}
                onChange={(e) =>
                  // 取色器只出不透明 RGB:层色含 α 时显式保留(不静默丢 alpha)
                  setColor(i, hex.alpha ? `${e.target.value}${hex.alpha}` : e.target.value)
                }
              />
            ) : (
              <input
                type="text"
                className="param-num"
                style={{ width: 140, textAlign: "left" }}
                value={layer.color}
                aria-label={`${param.name} #${i + 1} color`}
                onChange={(e) => setColor(i, e.target.value)}
              />
            )}
            <button
              type="button"
              className="shadow-remove"
              aria-label={`remove layer ${i + 1}`}
              disabled={layers.length <= 1}
              onClick={() => removeLayer(i)}
            >
              ×
            </button>
            {/* 逐层 color 预设色板(可选;schema.presets 声明时渲染,横跨整层三列) */}
            <SwatchRow
              presets={param.presets ?? []}
              value={layer.color}
              onPick={(preset) => setColor(i, preset)}
              name={`${param.name} #${i + 1} color`}
            />
          </div>
        );
      })}
    </div>
  );
}
