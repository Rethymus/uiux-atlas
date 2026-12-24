import { useEffect, useRef, useState } from "react";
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
import { oklchToSrgb, parseColorInput, rgb01ToHex, srgbLuminance, srgbToOklch } from "@/lib/color";
/* L3:词汇/数据表单源 src/lib/param-vocab.ts(纯数据,逐字搬运,零行为改动) */
import {
  BEZIER_PRESETS,
  GROUP_TITLES,
  MOTION_FEEDBACK_NAMES,
  NON_ACCENT_COLOR_NAMES,
  OKLCH_AXES,
  PARAM_LABELS,
  PRIMARY_COLOR_NAMES,
  SHADOW_AXIS_NAMES,
  SHADOW_RANGES,
} from "@/lib/param-vocab";
import type { BezierTuple, ParamKind, ShadowNumKey } from "@/lib/param-vocab";

const clamp = (n: number, min: number, max: number): number => Math.min(max, Math.max(min, n));
const clamp01 = (n: number): number => clamp(n, 0, 1);

/**
 * step 吸附(min 对齐)+ 范围截断(清单 slider-numberbox-linkage / number-input-silent-contract):
 * 三条改值路径的 step 契约统一——滑杆原生 snap、ScrubName 手动 snap(复用本式)、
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
   无主色或低对比色回退全站 var(--accent)。(候选名表 PRIMARY_COLOR_NAMES /
   NON_ACCENT_COLOR_NAMES 单源 src/lib/param-vocab.ts) */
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
  const lum = srgbLuminance(parsed.rgb01);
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

/* ── 23a §4-7:回弹/脉冲/动效类参数识别(prefers-reduced-motion: reduce 换透明度反馈;
    名称表 MOTION_FEEDBACK_NAMES 单源 src/lib/param-vocab.ts)── */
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

/* ── 仪表台分组(spec §3:分组标题表 GROUP_TITLES 单源 src/lib/param-vocab.ts;
   ParamKind 类型同源) ── */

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

/* ── 滑杆/数字框 aria-label 人类可读化(a11y-range-label-006;词表 PARAM_LABELS
   单源 src/lib/param-vocab.ts,出处考证见该文件头)── */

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
        {/* 两柄同构,仅 方向/值域/文案/top 标记 有差;map 渲染,DOM/Tab 序恒定 min 先 max 后 */}
        {([
          { cls: "pp-dual-min", val: minIdx, vMin: 1, vMax: maxIdx, start: true,
            label: locale === "zh" ? "起始参数序号" : "Start parameter index", name: minParamName },
          { cls: "pp-dual-max", val: maxIdx, vMin: minIdx, vMax: total, start: false,
            label: locale === "zh" ? "结束参数序号" : "End parameter index", name: maxParamName },
        ]).map((h) => (
          <input
            key={h.cls} type="range" min={1} max={total} step={1} value={h.val}
            className={`pp-dual-input ${h.cls}`}
            aria-valuemin={h.vMin} aria-valuemax={h.vMax} aria-valuenow={h.val} aria-label={h.label}
            aria-valuetext={locale === "zh" ? `第 ${h.val} 项 ${h.name}（共 ${total} 项）` : `Item ${h.val} ${h.name} of ${total}`}
            data-overlap={overlap ? "true" : undefined}
            data-top={h.start && overlap && h.val === total ? "true" : undefined}
            onChange={(e) => {
              const next = Number(e.target.value);
              onChange(h.start
                ? [clamp(Math.min(next, h.vMax), 1, total), maxIdx]
                : [minIdx, clamp(Math.max(next, h.vMin), 1, total)]);
            }}
          />
        ))}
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
        const raw = d.startVal + (dx / 200) * (param.max - param.min) * fine; // 200px ≈ 刮完全程
        store.set(param.name, snapToStep(raw, param.min, param.max, param.step));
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

  useEffect(() => () => {
    window.clearTimeout(zoomTimerRef.current);
    window.clearTimeout(snapTimerRef.current);
  }, []);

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

/* NumberBox/HexControl 共享:草稿文本 + committedRef——仅 store 值被外部改变(拖滑杆/复位/取色器)时回填文本,键入中的草稿不被回显打断 */
function useCommittedText(value: string) {
  const [text, setText] = useState(value);
  const committedRef = useRef(value);
  useEffect(() => {
    if (value !== committedRef.current) { committedRef.current = value; setText(value); }
  }, [value]);
  return [text, setText, committedRef] as const;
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
  const [text, setText, committedRef] = useCommittedText(String(value));
  const [invalid, setInvalid] = useState(false);
  const [flash, setFlash] = useState(false);
  const flashTimer = useRef<number | undefined>(undefined);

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
    committedRef.current = String(committed);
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

/* ── 四轴滑杆三元组行(L3 统一,零行为改动):轴名 + 原生 range(注入
   --val/--fill-percent 填充轨,global.css 消费)+ 等宽数值读数;aria 双语文案
   由调用方生成传入。消费方:OklchControl(L/C/H/α)与 ShadowControl(逐层
   数值轴),DOM 形态与抽取前一致。 ── */
function AxisSlider(props: {
  label: string;
  ariaLabel: string;
  valueText: string;
  min: number;
  max: number;
  step: number;
  value: number;
  display: string;
  onChange: (v: number) => void;
}) {
  return (
    <>
      <span className="color-axis-label">{props.label}</span>
      <input
        type="range"
        min={props.min}
        max={props.max}
        step={props.step}
        value={props.value}
        aria-label={props.ariaLabel}
        aria-valuetext={props.valueText}
        style={rangeVars(props.value, props.min, props.max)}
        onChange={(e) => props.onChange(Number(e.target.value))}
      />
      <span className="color-axis-val">{props.display}</span>
    </>
  );
}

function OklchControl({ param, store, locale }: { param: ColorParam; store: ParamStore; locale: Locale }) {
  const value = store.get(param.name) as string;
  const parts = parseOklch(value);
  if (!parts) return null; // 非法默认值:仅显示原始字符串,不做滑杆编辑

  const liveParts = () => parseOklch(store.get(param.name) as string) ?? parts;

  const setPart = (key: keyof OklchParts, v: number) => {
    store.set(param.name, formatOklch({ ...liveParts(), [key]: v }));
  };

  /* 清单 oklch-no-preview-picker:原生取色器桥接——取色器 hex 经
     parseColorInput/srgbToOklch 反解回 L/C/H 写回 oklch;取色器无 α 通道,
     保留当前 α(不静默丢 alpha);预览色块即时反映四轴合成结果 */
  const pickFromSwatch = (hex6: string) => {
    const parsed = parseColorInput(hex6);
    if (!parsed.ok) return;
    const { l, c, h } = srgbToOklch(parsed.rgb01[0], parsed.rgb01[1], parsed.rgb01[2]);
    store.set(
      param.name,
      formatOklch({ ...liveParts(), l: clamp(l * 100, 0, 100), c: clamp(c, 0, 0.5), h }),
    );
  };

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
        {/* L/C/H/α 官方域/步长/位数/双语 valuetext:OKLCH_AXES 单源 src/lib/param-vocab.ts */}
        {OKLCH_AXES.map((ax) => (
          <AxisSlider
            key={ax.key}
            label={ax.label}
            ariaLabel={`${param.name} ${ax.key}`}
            valueText={ax.valuetext(parts[ax.key], locale)}
            min={ax.min}
            max={ax.max}
            step={ax.step}
            value={parts[ax.key]}
            display={parts[ax.key].toFixed(ax.digits)}
            onChange={(v) => setPart(ax.key, v)}
          />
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
  const [text, setText, committedRef] = useCommittedText(value);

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

/* BezierTuple/BEZIER_PRESETS 单源 src/lib/param-vocab.ts(spec §2.6 站点缓动 token;
   清单 bezier-presets-coverage:拖乱后一键回常用曲线)。 */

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

  /* 手柄是可聚焦的 SVG circle:没有显式角色时 aria-label 被禁用(axe aria-prohibited-attr,V25)。
     曲线编辑器 = 一组二维滑杆:role="slider" + 0–1 取值,valuetext 把 x / y 两个分量都读出来 */
  const handleProps = (idx: 0 | 1) => ({
    className: "bezier-handle",
    role: "slider",
    tabIndex: 0,
    "aria-label": `${param.name} handle ${idx + 1}`,
    "aria-valuemin": 0,
    "aria-valuemax": 1,
    "aria-valuenow": value[idx * 2],
    "aria-valuetext": `x ${value[idx * 2].toFixed(2)}, y ${value[idx * 2 + 1].toFixed(2)}`,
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
      {/* 里面有两个可聚焦的 slider 手柄,所以是 group 而不是 img(img 的子树对读屏整体折叠) */}
      <svg ref={svgRef} className="bezier-svg" viewBox="0 0 100 100" role="group" aria-label={param.name}>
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

/* SHADOW_RANGES/ShadowNumKey/SHADOW_AXIS_NAMES 单源 src/lib/param-vocab.ts */

function ShadowControl({ param, store, locale }: { param: ShadowParam; store: ParamStore; locale: Locale }) {
  const layers = store.get(param.name) as ShadowLayer[];

  const getLayers = () => store.get(param.name) as ShadowLayer[];

  const setNumeric = (i: number, key: ShadowNumKey, v: number) => {
    store.set(param.name, getLayers().map((l, idx) => (idx === i ? { ...l, [key]: v } : l)));
  };

  const setColor = (i: number, color: string) => {
    store.set(param.name, getLayers().map((l, idx) => (idx === i ? { ...l, color } : l)));
  };

  const removeLayer = (i: number) => {
    const cur = getLayers();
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
              <AxisSlider
                key={key}
                label={key}
                ariaLabel={`${param.name} #${i + 1} ${key}`}
                valueText={
                  locale === "zh"
                    ? `${layer[key]}px（阴影第 ${i + 1} 层${SHADOW_AXIS_NAMES[key].zh}）`
                    : `${layer[key]}px (shadow layer ${i + 1} ${SHADOW_AXIS_NAMES[key].en})`
                }
                min={SHADOW_RANGES[key].min}
                max={SHADOW_RANGES[key].max}
                step={SHADOW_RANGES[key].step}
                value={layer[key]}
                display={String(layer[key])}
                onChange={(v) => setNumeric(i, key, v)}
              />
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
