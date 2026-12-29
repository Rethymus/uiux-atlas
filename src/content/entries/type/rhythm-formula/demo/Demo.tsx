import { useEffect, useRef, useState } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";
import { demoT, type DemoLocale } from "@/lib/demo-locale";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

/** —— 零依赖韵律公式(调研 14§7.1,实跑核验:16×1.5=24;15×1.5=22.5→24) —— */

const snap = (v: number, u: number): number => Math.round(v / u) * u;
const baselineLH = (fs: number, m: number, u: number): number => snap(fs * m, u);

interface RhythmParams {
  fontSize: number;
  multiplier: number;
  unit: number;
}

/** Inter 的 cap-height ≈ 0.727em(字体度量公称值;读数按估算口径如实标注) */
const CAP_RATIO = 0.727;

const css = `
.rh-stage { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 4px; padding: 30px 14px 10px; overflow: hidden; }
.rh-block {
  position: relative; flex: 1; min-height: 0; overflow: hidden;
  border: 1px solid var(--border); border-radius: 10px; background: var(--surface);
  padding: 12px 14px;
}
.rh-rule { position: absolute; left: 0; right: 0; height: 1px; background: oklch(0.62 0.16 250 / 0.35); pointer-events: none; }
.rh-block p { margin: 0; font-variant-numeric: tabular-nums; color: var(--text); }
.rh-read { display: flex; flex-wrap: wrap; gap: 4px; font-size: 11px; color: var(--text-dim); font-variant-numeric: tabular-nums; }
.rh-tag { padding: 1px 8px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); white-space: nowrap; }
.rh-tag b { color: var(--text); font-weight: 600; }
.rh-tag[data-warn="1"] { border-color: oklch(0.62 0.19 25); color: oklch(0.55 0.19 25); }
.rh-foot { font-size: 11px; color: var(--text-faint); }
/* ── text-box-trim 开关样块(24 号前沿刷新 R1-C)── */
.rh-trim {
  border: 1px solid var(--border); border-radius: 10px; background: var(--surface);
  padding: 10px 14px 8px;
}
.rh-trim-head { margin: 0 0 6px; font-size: 11px; color: var(--text-dim); letter-spacing: 0.04em; }
.rh-trim-row { display: flex; flex-wrap: wrap; gap: 14px; align-items: center; }
.rh-title {
  margin: 0;
  font-weight: 650;
  letter-spacing: -0.01em;
  color: var(--text);
  border: 1px dashed oklch(0.62 0.16 250 / 0.45); /* 虚线框标出盒高:trim 前后差即读数 */
}
/* 整条声明检测:@supports (text-box: trim-both cap alphabetic) 为真才写,
   不支持环境声明本来就会被整条丢弃(高度两态相同,读数如实说明) */
@supports (text-box: trim-both cap alphabetic) {
  .rh-trim[data-trim="on"] .rh-title,
  .rh-trim[data-trim="on"] .rh-btn { text-box: trim-both cap alphabetic; }
}
.rh-btn {
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 6px 16px;
  font-size: inherit;
  cursor: pointer;
  color: #fff;
  background: oklch(0.52 0.16 250);
}
.rh-trim-read { font-size: 11px; color: var(--text-dim); font-variant-numeric: tabular-nums; }
.rh-stage { animation: rh-in 0.4s ease-out both; }
@keyframes rh-in { from { opacity: 0; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .rh-stage { animation: none; } }
`;

// demo-locale:keep 中英混排韵律样张,故意含中文(CJK 行高下限是本演示读数的一部分)
const SAMPLE_ZH =
  "字号乘倍率出密度,吸附到基线半格出秩序。Density from fs × m; order from the snap。宁可上行距,不破网格。";

/** 如实检测:@supports 整条声明(text-box 简写 + trim-both cap alphabetic 取值) */
function detectTextBoxTrim(): boolean {
  return (
    typeof CSS !== "undefined" &&
    typeof CSS.supports === "function" &&
    CSS.supports("text-box", "trim-both cap alphabetic")
  );
}

/**
 * 行高韵律公式演示:fontSize/multiplier/unit(均为 JS 型参数,订阅 store)驱动,
 * 正文按真实 lh 渲染,韵律线按吸附行高铺;读数含原始/吸附/Δ/CJK 下限;无自主动画。
 * trim 档(24 号前沿刷新 R1-C):标题 + 按钮开关 text-box: trim-both cap alphabetic,
 * 实测盒高差 ≈ line-height − cap-height(cap 按 0.727em 估算,如实标注);
 * 支持环境再读 getComputedStyle().textBoxTrim == 'trim-both';不支持环境两态
 * 高度相同,读数给出手调 line-height / 负 margin 的回退值。Firefox 154 的
 * text-edge 取值仍属 preview(只解析不渲染),会出现「@supports 真但高度不变」,
 * 读数以「声明被接受但未渲染」如实区分。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const read = (): RhythmParams & { trim: string } => ({
    fontSize: store.get("fontSize") as number,
    multiplier: store.get("multiplier") as number,
    unit: Number(store.get("unit") as string),
    trim: store.get("trim") as string,
  });
  const [p, setP] = useState(read);
  const titleRef = useRef<HTMLParagraphElement>(null);
  const [measured, setMeasured] = useState<{
    hOff: number;
    hOn: number;
    atLh: number;
    computedTrim: string;
  }>({ hOff: 0, hOn: 0, atLh: 0, computedTrim: "" });

  useEffect(
    () =>
      store.subscribe(() => {
        setP(read());
      }),
    [store],
  );

  const raw = p.fontSize * p.multiplier;
  const lh = baselineLH(p.fontSize, p.multiplier, p.unit);
  const delta = Math.round((lh - raw) * 10) / 10;
  const effRatio = Math.round((lh / p.fontSize) * 1000) / 1000;
  const cjkFloor = Math.max(1.5 * p.fontSize, p.fontSize + 8);
  const cjkOk = lh >= cjkFloor - 1e-9;
  const lines = 14;

  const trimOn = p.trim === "on";
  const supported = detectTextBoxTrim();
  const titleFs = Math.max(20, Math.round(p.fontSize * 2));
  const capPx = Math.round(titleFs * CAP_RATIO * 10) / 10;
  const expectedDelta = Math.round((lh - capPx) * 10) / 10;

  // 盒高实测:trim 开关与字号/行高变化后重新读 offsetHeight(渲染完成后执行)。
  // 行高变了,另一态的旧读数随之作废(置 0),避免拿旧字号的高度算 Δ。
  useEffect(() => {
    const el = titleRef.current;
    if (!el) return;
    const h = el.offsetHeight;
    setMeasured((prev) => {
      const fresh = prev.atLh === lh;
      return {
        hOff: trimOn ? (fresh ? prev.hOff : 0) : h,
        hOn: trimOn ? h : fresh ? prev.hOn : 0,
        atLh: lh,
        // textBoxTrim 尚未进入稳定 DOM 类型库,按扩展字段读取
        computedTrim:
          (getComputedStyle(el) as CSSStyleDeclaration & { textBoxTrim?: string }).textBoxTrim ?? "",
      };
    });
  }, [trimOn, lh, p.fontSize, supported]);

  const actualDelta = Math.round((measured.hOff - measured.hOn) * 10) / 10;
  const hasBoth = measured.hOff > 0 && measured.hOn > 0;
  const firefoxPreviewCase = supported && hasBoth && Math.abs(actualDelta) < 0.5;

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="rh-stage">
        <div className="rh-block" aria-hidden="true">
          {Array.from({ length: lines }, (_, i) => (
            <span className="rh-rule" key={i} style={{ top: `${12 + i * lh}px` }} />
          ))}
          <p style={{ fontSize: `${p.fontSize}px`, lineHeight: `${lh}px` }}>{SAMPLE_ZH}</p>
        </div>
        <div className="rh-read">
          <span className="rh-tag">
            raw: {p.fontSize} × {p.multiplier} = <b>{Math.round(raw * 100) / 100}px</b>
          </span>
          <span className="rh-tag">
            snap({p.unit}) → <b>{lh}px</b>
          </span>
          <span className="rh-tag">
            Δ = <b>{delta >= 0 ? "+" : ""}{delta}px</b>{t("(宁上行距 / airier wins)", "(airier wins)")}
          </span>
          <span className="rh-tag">
            {t("实际倍率 = ", "Effective ratio = ")}<b>{effRatio}</b>
          </span>
          <span className="rh-tag" data-warn={cjkOk ? undefined : "1"}>
            {t(`CJK 下限 ≥ ${Math.round(cjkFloor * 10) / 10}px:`, `CJK floor ≥ ${Math.round(cjkFloor * 10) / 10}px:`)}
            {cjkOk ? "✓" : t("✗ 低于 CLREQ 下限", "✗ below the CLREQ floor")}
          </span>
        </div>
        {/* text-box-trim 开关:按钮 + 标题前后盒高差读数(≈ lh − cap-height) */}
        <div className="rh-trim" data-trim={trimOn ? "on" : "off"}>
          <p className="rh-trim-head">{t(`text-box-trim 实装开关 · trim toggle(标题 ${titleFs}px/${lh}px)`, `text-box-trim live toggle (title ${titleFs}px/${lh}px)`)}</p>
          <div className="rh-trim-row">
            <p
              ref={titleRef}
              className="rh-title"
              style={{ fontSize: `${titleFs}px`, lineHeight: `${lh}px` }}
            >
              {t("标题 Title Aa", "Title Aa")}
            </p>
            <button type="button" className="rh-btn" style={{ fontSize: `${p.fontSize}px`, lineHeight: `${lh}px` }}>
              {t("按钮 Button", "Button")}
            </button>
            <span className="rh-trim-read" aria-live="polite">
              @supports (text-box: trim-both cap alphabetic) ={" "}
              <b>{String(supported)}</b>
            </span>
          </div>
          <div className="rh-trim-read" aria-live="polite">
            {supported ? (
              hasBoth ? (
                firefoxPreviewCase ? (
                  <span>
                    {t("声明被引擎", "The declaration is ")}<b>{t("接受但未渲染该取值", "accepted but this value is not rendered")}</b>
                    {t(`(Firefox 154 text-edge 取值 preview 口径)——两态盒高相同(${measured.hOff}px)。`, ` by the engine (Firefox 154 treats text-edge values as preview) — both states have the same box height (${measured.hOff}px).`)}
                  </span>
                ) : (
                  <span>
                    {t("关:", "Off: ")}{measured.hOff}px{t(" → 开:", " → on: ")}{measured.hOn}{t("px,Δ = ", "px, Δ = ")}<b>{actualDelta}px</b>{t(";理论 ≈ lh − cap =", "; theoretical ≈ lh − cap =")}{" "}
                    {lh} − {capPx}{t("(cap≈0.727em 估算)= ", " (cap ≈ 0.727em estimate) = ")}<b>{expectedDelta}px</b>
                    {Math.abs(actualDelta - expectedDelta) <= 1.5 ? " ✓" : t("(实测口径差异,如实呈现)", " (measured and theoretical differ; shown as-is)")}
                    ;computed textBoxTrim = <b>{measured.computedTrim || "—"}</b>
                  </span>
                )
              ) : (
                <span>
                  {t("切换开关读取两态盒高(字号/行高变更后需重测)/ toggle the switch to measure both states (re-measure after size or leading changes)", "Toggle the switch to measure both states (re-measure after size or leading changes)")}
                </span>
              )
            ) : (
              <span data-warn="1">
                {t("本引擎不支持:两态盒高相同(", "Not supported in this engine: both states have the same box height (")}{measured.hOff || measured.hOn || "—"}
                {t("px),text-box 声明被整条丢弃;手调回退值:line-height: 1(盒高≈", "px), the text-box declaration is dropped entirely; manual fallbacks: line-height: 1 (box ≈ ")}{titleFs}
                {t("px)或负 margin ≈ −", "px) or negative margin ≈ −")}
                {Math.round(((lh - capPx) / 2) * 10) / 10}{t("px(上下各收 ", "px (off ")}{Math.round(((lh - capPx) / 2) * 10) / 10}{t("px)。Safari 26.5 竖排 text-box 失效,同样按不支持口径处理。", "px on each side). Safari 26.5 vertical text also fails, handled the same way.")}
              </span>
            )}
          </div>
        </div>
        <p className="rh-foot">
          {t("韵律线 = 吸附行高的等距投影;线与行盒重合即节奏成立。Rhythm rules = equidistant projection of the snapped leading.", "Rhythm rules = equidistant projection of the snapped leading.")}
        </p>
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
