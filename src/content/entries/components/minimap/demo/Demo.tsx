import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";
import { demoT, type DemoLocale } from "@/lib/demo-locale";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

type SidePos = "right" | "left";
type RenderMode = "blocks" | "lines";
type ViewportStyle = "fill" | "outline";

interface Para {
  h: number; // 高度(px,模拟段落行数)
  tone: number; // 色相索引(0-5)
}

/** 伪文档:二十余段长短不一的彩色块,模拟真实密度分布(确定性,不随渲染抖动) */
const PARAS: Para[] = [
  { h: 46, tone: 0 }, { h: 88, tone: 1 }, { h: 30, tone: 2 }, { h: 120, tone: 0 },
  { h: 64, tone: 3 }, { h: 40, tone: 1 }, { h: 96, tone: 4 }, { h: 28, tone: 2 },
  { h: 150, tone: 0 }, { h: 54, tone: 5 }, { h: 36, tone: 1 }, { h: 110, tone: 2 },
  { h: 44, tone: 3 }, { h: 72, tone: 0 }, { h: 26, tone: 4 }, { h: 130, tone: 1 },
  { h: 58, tone: 5 }, { h: 34, tone: 2 }, { h: 92, tone: 3 }, { h: 48, tone: 0 },
  { h: 140, tone: 4 }, { h: 62, tone: 1 }, { h: 30, tone: 5 }, { h: 84, tone: 2 },
];
const TONES = ["#3d6fd6", "#3fae6a", "#d6a53d", "#d66060", "#8b5fd0", "#3db2c4"];

const DOC_GAP = 8;
const DOC_PAD = 14;
const DOC_TOTAL = PARAS.reduce((s, p) => s + p.h, 0) + DOC_GAP * (PARAS.length - 1) + DOC_PAD * 2;

const css = `
.mm-stage {
  position: absolute;
  inset: 0;
  display: flex;
  gap: 12px;
  padding: 14px 16px;
}
.mm-doc-wrap {
  position: relative;
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.mm-doc {
  position: relative;
  flex: 1;
  overflow-y: auto;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--bg-raised);
  padding: 14px;
  scrollbar-width: thin;
}
.mm-doc:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
.mm-para {
  border-radius: 5px;
  margin-bottom: 8px;
  opacity: 0.92;
}
.mm-doc-hint {
  margin: 0;
  font-size: 12px;
  color: var(--text-mute);
}
.mm-rail {
  position: relative;
  width: var(--mm-width, 56px);
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg-raised);
  overflow: hidden;
  cursor: pointer;
  touch-action: none;
  user-select: none;
}
.mm-thumb {
  position: absolute;
  inset: 0;
  opacity: var(--mm-opacity, 0.85);
  pointer-events: none;
}
.mm-thumb .blk {
  position: absolute;
  left: 12%;
  width: 76%;
  border-radius: 2px;
}
.mm-thumb.lines .blk {
  border-radius: 0;
}
.mm-viewport {
  position: absolute;
  left: 0;
  width: 100%;
  pointer-events: none;
}
.mm-viewport[data-style="fill"] {
  background: color-mix(in srgb, var(--accent) 24%, transparent);
  border-left: 2.5px solid var(--accent);
  border-right: 2.5px solid var(--accent);
}
.mm-viewport[data-style="outline"] {
  border: 1.5px solid var(--accent);
}
.mm-panel {
  flex: 0 0 300px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--bg-raised);
  padding: 12px 14px;
  overflow: hidden;
}
.mm-panel-title {
  margin: 0;
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-mute);
}
.mm-log {
  margin: 0;
  padding: 0;
  list-style: none;
  overflow-y: auto;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.mm-log li {
  font-size: 12px;
  line-height: 1.5;
  color: var(--text-soft);
  font-variant-numeric: tabular-nums;
}
.mm-status {
  margin: 0;
  font-size: 12px;
  color: var(--text);
  border-top: 1px solid var(--border);
  padding-top: 8px;
}
/* V27 手机档:三栏并排放不下(读数面板定宽 300px,把文档挤成一条、状态行伸出舞台)→ 文档 + 小窗在上、
   读数面板在下,舞台改文档流随内容长高;文档区给定高(自身滚动),事件日志限高免得越滚越长 */
@media (max-width: 640px) {
  .mm-stage { position: static; width: 100%; flex-direction: column; padding: 12px; }
  .mm-doc-wrap { flex: none; height: 380px; min-height: 0; } /* 定高:文档区自身滚动(列向上 flex: 1 的 0% 基准会随内容长到两千多像素) */
  .mm-panel { flex: none; }
  .mm-log { max-height: 150px; }
}
`;

export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const readParams = () => ({
    position: store.get("position") as SidePos,
    renderMode: store.get("renderMode") as RenderMode,
    viewportStyle: store.get("viewportStyle") as ViewportStyle,
    width: store.get("width") as number,
    opacity: store.get("opacity") as number,
  });
  const [params, setParams] = useState(readParams);
  useEffect(() => {
    const unsubscribe = store.subscribe(() => setParams(readParams()));
    setParams(readParams());
    return unsubscribe;
  }, [store]);

  const { position, renderMode, viewportStyle, width, opacity } = params;

  const docRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ startY: number; startScroll: number } | null>(null);
  const [log, setLog] = useState<{ id: number; text: string }[]>([]);
  const [lastAction, setLastAction] = useState(t("默认态:视口框跟随文档滚动 viewport follows scroll", "default state: viewport follows scroll"));
  const logIdRef = useRef(0);
  const logListRef = useRef<HTMLUListElement>(null);

  const addLog = (text: string) => {
    logIdRef.current += 1;
    setLog((prev) => [...prev.slice(-23), { id: logIdRef.current, text }]);
  };

  useEffect(() => {
    logListRef.current?.scrollTo({ top: logListRef.current.scrollHeight });
  }, [log]);

  /** 缩略几何:文档高 → 轨高线性折算;块高 2px 下限防微块不可见 */
  const thumbBlocks = () => {
    const doc = docRef.current;
    const rail = railRef.current;
    const railH = rail ? rail.clientHeight : 360;
    const k = railH / DOC_TOTAL;
    return PARAS.map((p, i) => {
      const top = (DOC_PAD + PARAS.slice(0, i).reduce((s, x) => s + x.h + DOC_GAP, 0)) * k;
      return { top, h: Math.max(p.h * k, 2), color: TONES[p.tone] };
    });
  };

  const [blocks, setBlocks] = useState(() => thumbBlocks());

  // 视口框几何:由文档 scrollTop + clientHeight 折算到轨坐标(唯一真源 = 文档滚动)
  const [viewport, setViewport] = useState({ top: 0, h: 0, ratio: 0 });

  const syncFromDoc = (source: string) => {
    const doc = docRef.current;
    const rail = railRef.current;
    if (!doc || !rail) return;
    const railH = rail.clientHeight;
    const k = railH / Math.max(doc.scrollHeight, 1);
    const top = doc.scrollTop * k;
    const h = Math.max(doc.clientHeight * k, 10);
    setViewport({ top, h, ratio: doc.clientHeight / Math.max(doc.scrollHeight, 1) });
    if (source) {
      const paraIdx = (() => {
        const y = doc.scrollTop + doc.clientHeight / 2;
        let acc = DOC_PAD;
        for (let i = 0; i < PARAS.length; i++) {
          acc += PARAS[i].h / 2;
          if (y <= acc) return i + 1;
          acc += PARAS[i].h / 2 + DOC_GAP;
        }
        return PARAS.length;
      })();
      setLastAction(t(
        `${source} · 视口 ${(doc.clientHeight / Math.max(doc.scrollHeight, 1) * 100).toFixed(0)}% · 中心段落 #${paraIdx}`,
        `${source} · viewport ${(doc.clientHeight / Math.max(doc.scrollHeight, 1) * 100).toFixed(0)}% · paragraph #${paraIdx}`,
      ));
    }
  };

  useLayoutEffect(() => {
    setBlocks(thumbBlocks());
    syncFromDoc("");
    // 首次布局 + 尺寸变化时重算缩略几何
  }, [renderMode]);

  // 文档滚动 → 视口框跟随(scroll 事件是唯一真源)
  const onDocScroll = () => {
    const doc = docRef.current;
    const rail = railRef.current;
    if (!doc || !rail) return;
    const k = rail.clientHeight / Math.max(doc.scrollHeight, 1);
    setViewport({
      top: doc.scrollTop * k,
      h: Math.max(doc.clientHeight * k, 10),
      ratio: doc.clientHeight / Math.max(doc.scrollHeight, 1),
    });
    setLastAction(t(
      `滚动跟随 · 视口 ${(doc.clientHeight / Math.max(doc.scrollHeight, 1) * 100).toFixed(0)}%`,
      `scroll-follow · viewport ${(doc.clientHeight / Math.max(doc.scrollHeight, 1) * 100).toFixed(0)}%`,
    ));
  };

  // 拖视口框 → 反向驱动文档滚动(pointer capture 防出界丢拖)
  const onViewportPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const doc = docRef.current;
    const rail = railRef.current;
    if (!doc || !rail) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const k = doc.scrollHeight / rail.clientHeight;
    dragRef.current = { startY: e.clientY, startScroll: doc.scrollTop };
    const onMove = (ev: PointerEvent) => {
      const d = dragRef.current;
      if (!d || !doc) return;
      doc.scrollTop = d.startScroll + (ev.clientY - d.startY) * k;
      setLastAction(t(
        `拖拽跳位 · 视口 ${(doc.clientHeight / Math.max(doc.scrollHeight, 1) * 100).toFixed(0)}%`,
        `drag-jump · viewport ${(doc.clientHeight / Math.max(doc.scrollHeight, 1) * 100).toFixed(0)}%`,
      ));
    };
    const onUp = () => {
      dragRef.current = null;
      addLog(t(
        `拖拽跳位结束 · scrollTop=${Math.round(docRef.current?.scrollTop ?? 0)}px`,
        `drag-jump end · scrollTop=${Math.round(docRef.current?.scrollTop ?? 0)}px`,
      ));
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  // 点缩略任意位置 → 跳位到对应文档位置
  const onRailPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const doc = docRef.current;
    const rail = railRef.current;
    if (!doc || !rail) return;
    const rect = rail.getBoundingClientRect();
    const ratio = (e.clientY - rect.top) / rect.height;
    const target = ratio * doc.scrollHeight - doc.clientHeight / 2;
    doc.scrollTop = Math.max(0, Math.min(doc.scrollHeight - doc.clientHeight, target));
    let acc = DOC_PAD;
    let paraIdx = PARAS.length;
    const y = doc.scrollTop + doc.clientHeight / 2;
    for (let i = 0; i < PARAS.length; i++) {
      acc += PARAS[i].h / 2;
      if (y <= acc) { paraIdx = i + 1; break; }
      acc += PARAS[i].h / 2 + DOC_GAP;
    }
    setLastAction(t(`点击跳位 → 段落 #${paraIdx}`, `click-jump → paragraph #${paraIdx}`));
    addLog(t(
      `点击跳位 → 段落 #${paraIdx} · scrollTop=${Math.round(doc.scrollTop)}px`,
      `click-jump → paragraph #${paraIdx} · scrollTop=${Math.round(doc.scrollTop)}px`,
    ));
  };

  const railEl = (
    <div
      ref={railRef}
      className="mm-rail"
      aria-hidden="true"
      data-rail="true"
      onPointerDown={onRailPointerDown}
    >
      <div className={`mm-thumb${renderMode === "lines" ? " lines" : ""}`}>
        {blocks.map((b, i) => (
          <span
            key={i}
            className="blk"
            style={{ top: b.top, height: b.h, background: b.color }}
          />
        ))}
      </div>
      <div
        className="mm-viewport"
        data-style={viewportStyle}
        style={{ top: viewport.top, height: viewport.h, pointerEvents: viewportStyle === "fill" ? "auto" : "none" }}
        onPointerDown={onViewportPointerDown}
      />
    </div>
  );

  return (
    // cssVar 型参数(width/opacity)由 DemoStage 的 store.setRoot 机制落到舞台根(SJ-04)
    <DemoStage entryId={entryId} schema={schema}>
      <style>{css}</style>
      <div className="mm-stage">
        {position === "left" && railEl}
        <div className="mm-doc-wrap">
          <div
            ref={docRef}
            className="mm-doc"
            role="group"
            tabIndex={0}
            aria-label={t("示例文档(可滚动,focus 后可用 PageUp/PageDown/方向键)", "Sample document (scrollable; PageUp/PageDown/arrow keys work after focus)")}
            onScroll={onDocScroll}
          >
            {PARAS.map((p, i) => (
              <div key={i} className="mm-para" style={{ height: p.h, background: TONES[p.tone] }} />
            ))}
          </div>
          <p className="mm-doc-hint">
            {t("文档可聚焦 · PageUp/PageDown/方向键滚动,视口框实时跟随 · 拖/点缩略轨即跳位", "Document is focusable · PageUp/PageDown/arrow keys scroll, viewport box follows live · drag or click the rail to jump")}
          </p>
        </div>
        {position === "right" && railEl}
        <div className="mm-panel" role="group" aria-label={t("读数条 Readouts", "Readouts")}>
          <p className="mm-panel-title">{t("读数条 Readouts", "Readouts")}</p>
          <ul className="mm-log" ref={logListRef}>
            {log.map((l) => (
              <li key={l.id}>{l.text}</li>
            ))}
          </ul>
          <p className="mm-status" role="status">
            {lastAction}
          </p>
        </div>
      </div>
    </DemoStage>
  );
}
