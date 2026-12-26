import { useEffect, useMemo, useRef, useState } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
}

type TwinMode = "twin" | "unique";

/** seeded PRNG:JS 回退路径用(与 demo-clock 纪律一致:随机可复现,不触碰 Math.random 裸调用) */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const css = `
.cr-stage {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: stretch;
  justify-content: center;
  gap: 18px;
  padding: 48px 16px 16px; /* V26 顶部安全区:散布场让开左上铭牌(贴纸掷到 top 0–5% 时会落进铭牌下) */
}
.cr-field {
  position: relative;
  flex: 1 1 auto;
  max-width: 640px;
  height: 400px;
  border: 1px dashed color-mix(in srgb, currentColor 30%, transparent);
  border-radius: 14px;
  overflow: hidden;
  background: color-mix(in srgb, currentColor 4%, transparent);
}
.cr-sticker {
  position: absolute;
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 650;
  color: var(--bg, #fff);
  background: var(--accent, #6750a4);
  border: 1px solid color-mix(in srgb, currentColor 22%, transparent);
}
.cr-sticker[data-twin="true"] { background: color-mix(in srgb, var(--accent, #6750a4) 70%, #ffffff); color: var(--text-1, #111); }
.cr-panel {
  width: min(230px, 34%);
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 12px;
  overflow: auto;
}
.cr-badge {
  align-self: flex-start;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
}
.cr-badge[data-ok="true"] { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.cr-code {
  font-family: ui-monospace, "JetBrains Mono", Consolas, monospace;
  font-size: 11px;
  line-height: 1.55;
  padding: 7px 9px;
  border-radius: 8px;
  background: color-mix(in srgb, currentColor 8%, transparent);
  border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}
.cr-hint { margin: 0; font-size: 11.5px; line-height: 1.6; opacity: 0.72; }
.cr-controls {
  position: absolute;
  right: 12px;
  top: 12px;
  display: flex;
  gap: 4px;
}
.cr-controls button {
  border: 1px solid var(--border, #ccc);
  border-radius: 999px;
  background: var(--bg-elev, #fff);
  color: var(--text, #111); /* 站内主文本 token 是 --text;--text-1 不存在(V25) */
  font: inherit;
  font-size: 12px;
  padding: 4px 12px;
  cursor: pointer;
}
.cr-controls button:hover { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.cr-controls button:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: 2px; }
.cr-controls button[aria-pressed="true"] { background: color-mix(in srgb, var(--accent, #6750a4) 18%, transparent); border-color: var(--accent, #6750a4); color: light-dark(var(--accent-strong), var(--accent, #6750a4)); font-weight: 600; }
/* 本条零动画:prefers-reduced-motion 下视觉不变(散布即终态) */
/* V27 窄屏档:散布场与读数列纵向堆叠(并排时读数列被压成细条、文字一字一行、代码块伸出舞台),舞台改文档流随内容长高;
   铭牌已隐藏,顶边不再留 48px 让位;重掷 / 复位钮改入文档流排在最前 */
@media (max-width: 900px) {
  .cr-stage { position: static; width: 100%; flex-direction: column; padding: 12px; }
  .cr-field { flex: none; max-width: none; }
  .cr-panel { width: 100%; }
  .cr-controls { position: static; order: -1; }
}
`;

/** 生成原生路径的规则文本:每枚贴纸两行 random();孪生两枚共享同一 <random-key>。 */
function buildRules(count: number, upper: number, step: number, twin: TwinMode, nonce: number): string {
  const sfx = `-${nonce}`;
  const topCap = Math.min(upper, 88);
  const leftCap = Math.min(upper, 78);
  const lines: string[] = [];
  for (let i = 0; i < count; i++) {
    const isTwin = twin === "twin" && i < 2;
    const kt = isTwin ? `--cr-twin-t${sfx}` : `--cr-i${i}-t${sfx}`;
    const kl = isTwin ? `--cr-twin-l${sfx}` : `--cr-i${i}-l${sfx}`;
    lines.push(
      `.cr-sticker[data-i="${i}"] { top: random(${kt}, 0%, ${topCap}%, ${step}%); left: random(${kl}, 0%, ${leftCap}%, ${step}%); }`,
    );
  }
  return lines.join("\n");
}

/**
 * CSS random() 演示:原生路径把 random(…) 规则文本随参数重建后交给浏览器求值
 * (重掷 = 翻转 <random-key> 后缀,触发重新求值);@supports 不通过时用
 * seeded mulberry32 在 JS 写内联坐标,同区间 / 同步长 / 同 key 语义。
 * 坐标事实由读数条文本承载(computed top/left + 孪生相等 + 区间判定)。
 */
export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const readParams = () => ({
    upper: store.get("upperBound") as number,
    step: store.get("stepSize") as number,
    twinMode: store.get("twinMode") as TwinMode,
    count: Number(store.get("count") as string),
  });
  const [params, setParams] = useState(readParams);
  const [nonce, setNonce] = useState(1);
  const [native, setNative] = useState<boolean | null>(null);

  const fieldRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState<{ i: number; top: number; left: number }[]>([]);
  const [twinEqual, setTwinEqual] = useState<boolean | null>(null);
  const [inRange, setInRange] = useState<boolean | null>(null);

  useEffect(() => {
    const unsubscribe = store.subscribe(() => setParams(readParams()));
    setParams(readParams());
    return unsubscribe;
  }, [store]);

  // 路径检测:客户端判定,SSR 首帧不标注
  useEffect(() => {
    setNative(typeof CSS !== "undefined" && !!CSS.supports?.("top", "random(--cr-probe, 0%, 100%)"));
  }, []);

  const { upper, step, twinMode, count } = params;
  const topCap = Math.min(upper, 88);
  const leftCap = Math.min(upper, 78);

  // JS 回退路径:seeded 掷点(同 key 语义:twin 两枚共享同一组坐标)
  const fallbackPositions = useMemo(() => {
    if (native !== false) return null;
    const rand = mulberry32(0xc1a55 + nonce * 7919);
    const roll = (cap: number) => Math.min(step * Math.floor((rand() * cap) / step), cap);
    const twinT = roll(topCap);
    const twinL = roll(leftCap);
    const list: { top: number; left: number }[] = [];
    for (let i = 0; i < count; i++) {
      const isTwin = twinMode === "twin" && i < 2;
      list.push(isTwin ? { top: twinT, left: twinL } : { top: roll(topCap), left: roll(leftCap) });
    }
    return list;
  }, [native, nonce, topCap, leftCap, step, count, twinMode]);

  // 读数:computed top/left(px)→ 区间/相等判定(重掷、参数或路径变化后重新采样)
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const field = fieldRef.current;
      if (!field) return;
      const samples: { i: number; top: number; left: number }[] = [];
      for (let i = 0; i < Math.min(count, 3); i++) {
        const el = field.querySelector<HTMLElement>(`.cr-sticker[data-i="${i}"]`);
        if (!el) continue;
        const cs = getComputedStyle(el);
        samples.push({ i, top: parseFloat(cs.top), left: parseFloat(cs.left) });
      }
      setCoords(samples);
      const h = field.clientHeight;
      const w = field.clientWidth;
      const by = (i: number) => samples.find((s) => s.i === i);
      const a = by(0);
      const b = by(1);
      setTwinEqual(
        twinMode === "twin" && a && b
          ? Math.abs(a.top - b.top) < 0.5 && Math.abs(a.left - b.left) < 0.5
          : null,
      );
      const all = Array.from(field.querySelectorAll<HTMLElement>(".cr-sticker"));
      setInRange(
        all.every((el) => {
          const cs = getComputedStyle(el);
          return (
            parseFloat(cs.top) <= (topCap / 100) * h + 0.5 &&
            parseFloat(cs.left) <= (leftCap / 100) * w + 0.5
          );
        }),
      );
    });
    return () => cancelAnimationFrame(raf);
  }, [native, nonce, upper, step, twinMode, count, topCap, leftCap]);

  const ruleText = buildRules(count, upper, step, twinMode, nonce);
  const reroll = () => setNonce((n) => n + 1);

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="cr-stage">
        <div
          className="cr-field"
          ref={fieldRef}
          role="img"
          aria-label={`random() 随机散布的 ${count} 枚贴纸;前两枚共享同一 random-key / ${count} stickers scattered by random(); the first two share one random-key`}
        >
          {Array.from({ length: count }, (_, i) => (
            <span
              key={i}
              className="cr-sticker"
              aria-hidden="true"
              data-i={i}
              data-twin={twinMode === "twin" && i < 2 ? "true" : undefined}
              style={
                fallbackPositions
                  ? { top: `${fallbackPositions[i].top}%`, left: `${fallbackPositions[i].left}%` }
                  : undefined
              }
            >
              {i + 1}
            </span>
          ))}
        </div>
        <div className="cr-panel" role="group" tabIndex={0} aria-label="读数条 Readouts">
          <span className="cr-badge" data-ok={native === null ? undefined : String(native)}>
            {native === null
              ? "路径检测中…"
              : native
                ? "原生路径 native random()"
                : `JS 回退 seeded mulberry32(seed=${(0xc1a55 + nonce * 7919).toString(16)})`}
          </span>
          <span className="cr-badge" data-ok={inRange === null ? undefined : String(inRange)}>
            {inRange === null
              ? "区间判定采样中…"
              : inRange
                ? `全部坐标 ∈ [0, ${topCap}%]×[0, ${leftCap}%] ✓`
                : "存在越界坐标 ✗"}
          </span>
          <span className="cr-badge" data-ok={twinEqual === null ? undefined : String(twinEqual)}>
            {twinMode === "twin"
              ? twinEqual
                ? "孪生两枚坐标逐像素相等 ✓"
                : twinEqual === null
                  ? "孪生相等判定采样中…"
                  : "孪生坐标不相等 ✗"
              : "独立 key 模式(不判孪生)"}
          </span>
          <span className="cr-code">
            {coords.map((c) => (
              <span key={c.i} style={{ display: "block" }}>
                #{c.i + 1} top {c.top.toFixed(1)}px · left {c.left.toFixed(1)}px
              </span>
            ))}
          </span>
          <span className="cr-code">{native === false ? `/* JS 回退:内联 top/left */\n` : ""}{ruleText.split("\n").slice(0, 2).join("\n")}</span>
          <p className="cr-hint">
            重掷 = 翻转 &lt;random-key&gt; 后缀触发重新求值;纵轴实际上界 min(上界, 88%)、横轴 min(上界, 78%) 以防溢出;孪生两枚共享同一 key。
            <br />
            Re-roll = flip the &lt;random-key&gt; suffix to re-evaluate; the real bounds are min(bound, 88%) vertical / min(bound, 78%) horizontal to keep stickers in view; the twins share one key.
          </p>
        </div>
        <div className="cr-controls" role="group" aria-label="演示控制 Demo controls">
          <button type="button" onClick={reroll}>重掷 Re-roll</button>
          <button
            type="button"
            aria-pressed={twinMode === "twin"}
            onClick={() => store.set("twinMode", twinMode === "twin" ? "unique" : "twin")}
          >
            {twinMode === "twin" ? "孪生 key" : "独立 key"}
          </button>
        </div>
      </div>
      <style>{css}</style>
      {native !== false && <style>{ruleText}</style>}
    </DemoStage>
  );
}
