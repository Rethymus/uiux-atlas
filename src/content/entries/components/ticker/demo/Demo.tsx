import { useEffect, useRef, useState } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";
import { demoT, type DemoLocale } from "@/lib/demo-locale";

interface DemoProps { entryId: string; schema: EntrySchema; locale?: DemoLocale; }
type DeltaMode = "sign" | "arrow" | "color";
type FlashMode = "on" | "off";

const css = `
.tk-stage { position: absolute; inset: 0; display: flex; flex-wrap: wrap; gap: 12px; padding: 14px 16px; }
.tk-field { position: relative; flex: 1 1 340px; min-height: 360px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; border: 1px solid var(--border); border-radius: 12px; background: var(--bg); overflow: hidden; }
.tk-list { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 6px; width: min(360px, 90%); }
.tk-row { display: flex; align-items: center; gap: 12px; padding: 8px 12px; border: 1px solid var(--border); border-radius: 8px; background: var(--bg-raised); font-variant-numeric: tabular-nums; transition: none; }
.tk-row[data-flash="true"] { background: color-mix(in srgb, var(--accent) 22%, var(--bg-raised)); border-color: color-mix(in srgb, var(--accent) 45%, var(--border)); }
.tk-sym { font-size: 12px; letter-spacing: 0.06em; color: var(--text-mute); min-width: 64px; }
.tk-price { font-size: 15px; font-weight: 600; color: var(--text); }
.tk-delta { font-size: 12px; margin-left: auto; }
.tk-delta[data-dir="up"] { color: #2e9e5b; }
.tk-delta[data-dir="down"] { color: #d64545; }
.tk-delta[data-dir="flat"] { color: var(--text-mute); }
.tk-btn { min-height: 44px; min-width: 160px; padding: 0 18px; border: 1px solid var(--border-strong); border-radius: 8px; background: var(--bg-raised); color: var(--text); font-size: 13px; cursor: pointer; }
.tk-btn:hover { border-color: var(--accent); }
.tk-btn[data-busy="true"] { cursor: wait; opacity: 0.8; }
.tk-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.tk-hint { margin: 0; font-size: 12px; color: var(--text-mute); }
.tk-panel { flex: 0 0 300px; min-height: 360px; display: flex; flex-direction: column; gap: 8px; border: 1px solid var(--border); border-radius: 12px; background: var(--bg-raised); padding: 12px 14px; overflow: hidden; }
.tk-panel-title { margin: 0; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-mute); }
.tk-log { margin: 0; padding: 0; list-style: none; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 4px; }
.tk-log li { font-size: 12px; line-height: 1.5; color: var(--text-soft); font-variant-numeric: tabular-nums; }
.tk-log li[data-kind="event"] { color: var(--accent); }
.tk-status { margin: 0; font-size: 12px; color: var(--text); border-top: 1px solid var(--border); padding-top: 8px; }
/* V27 窄屏档:舞台改文档流随内容长高——单栏档舞台只有 320 高,场地 / 读数面板 360px 的保底高度伸到台外,底部的操作行 / 日志被舞台裁掉
   (components/result-page 768 / 900 档操作按钮整行掉到台外,截图目检才发现);手机档场地(340)与面板(300)并排放不下,面板折到场地下方,
   不超出舞台宽、高度钉住(日志在面板内滚动) */
@media (max-width: 900px) {
  .tk-stage { position: static; width: 100%; }
}
@media (max-width: 640px) {
  .tk-panel { max-width: 100%; height: 240px; min-height: 0; }
}
/* V27 补:768 档(场地内容区 654px)里场地 340 + 面板 300 + 间距 12 + 边框 4 = 656,差 2px 就折行、读数面板孤零零落在场地下方;
   场地基准宽度收到 300px,768 / 900 两档并排放得下(更窄时照旧折行) */
@media (max-width: 900px) {
  .tk-field { flex-basis: 300px; }
}
/* V27 补:这条的场景自带 16px 左右内边距,768 档场景内容区只有 604px——场地 300 + 面板 300 + 间距 12 = 612,差 8px 折行、
   读数面板孤零零落在场地下方;内边距收到 8px(620px)并排放得下 */
@media (max-width: 900px) {
  .tk-stage { padding-inline: 8px; }
}
/* V27 补:并排时空余几乎全归场地(面板仍是 300);真放不下折行时面板独占一行、撑满行宽,最小高度 240(并排时仍随场地拉到同高) */
@media (max-width: 900px) {
  .tk-field { flex-grow: 999; }
  .tk-panel { flex-grow: 1; min-height: 240px; }
}
`;

const SYMBOLS = ["ALPHA", "BRAVO", "DELTA", "ECHO", "KILO", "NOVA", "ORION", "ZULU"] as const;
const BASE = [102.5, 87.25, 512.0, 45.75, 233.9, 68.4, 190.2, 15.8];
const TICKS_TOTAL = 6;

export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const rp = () => ({
    symbolCount: store.get("symbolCount") as number,
    deltaMode: store.get("deltaMode") as DeltaMode,
    flashMode: store.get("flashMode") as FlashMode,
    tickInterval: store.get("tickInterval") as number,
  });
  const [pm, setPm] = useState(rp);
  useEffect(() => {
    const u = store.subscribe(() => setPm(rp()));
    setPm(rp());
    return u;
  }, [store]);
  const { symbolCount, deltaMode, flashMode, tickInterval } = pm;

  const [tick, setTick] = useState(0);           // 已完成拍数(闲档=0,即基准快照)
  const [streaming, setStreaming] = useState(false);
  const [flashRow, setFlashRow] = useState(-1);
  const [rm, setRm] = useState(false);
  const [last, setLast] = useState(t("默认态:静态快照 · 5 标的 · 忙档未发起", "Idle: static snapshot · 5 symbols · not started"));
  const [log, setLog] = useState<LogEntryTmp[]>([]);
  const lid = useRef(0);
  const logRef = useRef<HTMLUListElement>(null);
  const timerRef = useRef<number | undefined>(undefined);
  const flashTimerRef = useRef<number | undefined>(undefined);
  const streamingRef = useRef(false);
  const intervalRef = useRef(tickInterval);

  interface LogEntryTmp { id: number; text: string; kind: "path" | "event" }

  const addL = (text: string, kind: "path" | "event" = "path") => {
    lid.current++;
    setLog(p => [...p.slice(-23), { id: lid.current, text, kind }]);
  };

  useEffect(() => { logRef.current?.scrollTo({ top: logRef.current.scrollHeight }); }, [log]);

  useEffect(() => { intervalRef.current = tickInterval; }, [tickInterval]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setRm(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => () => {
    window.clearInterval(timerRef.current);
    window.clearTimeout(flashTimerRef.current);
  }, []);

  // 确定性涨跌:f(tick, idx) = ((tick*37 + idx*53) % 201 - 100) / 100 —— 百分比 -1.00..+1.00,零随机
  const pctFor = (t: number, idx: number) => ((t * 37 + idx * 53) % 201 - 100) / 100;
  const priceFor = (t: number, idx: number) => {
    let p = BASE[idx] ?? BASE[0]!;
    for (let k = 1; k <= t; k++) p = p * (1 + pctFor(k, idx) / 100);
    return p;
  };
  // 拍内变动行(最后一拍谁的绝对涨跌最大)
  const moverFor = (t: number, n: number) => {
    let best = 0; let bi = -1;
    for (let i = 0; i < n; i++) {
      const a = Math.abs(pctFor(t, i));
      if (a > best) { best = a; bi = i; }
    }
    return bi;
  };

  const stop = () => {
    window.clearInterval(timerRef.current);
    window.clearTimeout(flashTimerRef.current);
    setFlashRow(-1);
    setStreaming(false);
    streamingRef.current = false;
  };

  const start = () => {
    if (streamingRef.current) return;
    streamingRef.current = true;
    setStreaming(true);
    let done = 0;
    setLast(t(`流式发起 · ${TICKS_TOTAL} 拍 · 节拍 ${intervalRef.current}s`, `Streaming started · ${TICKS_TOTAL} ticks · ${intervalRef.current}s cadence`));
    addL(t(`流式发起(有界 ${TICKS_TOTAL} 拍)`, `Streaming started (bounded, ${TICKS_TOTAL} ticks)`), "event");
    timerRef.current = window.setInterval(() => {
      done += 1;
      setTick(done);
      const n = Math.min(symbolCount, SYMBOLS.length);
      const mv = moverFor(done, n);
      if (flashMode === "on" && !rm && mv >= 0) {
        setFlashRow(mv);
        window.clearTimeout(flashTimerRef.current);
        flashTimerRef.current = window.setTimeout(() => setFlashRow(-1), 400);
      }
      setLast(t(`第 ${done}/${TICKS_TOTAL} 拍 · 变动最大 ${SYMBOLS[mv] ?? ""}`, `Tick ${done}/${TICKS_TOTAL} · biggest mover ${SYMBOLS[mv] ?? ""}`));
      addL(t(`拍 ${done}:价格游走 · ${SYMBOLS[mv] ?? ""} 变动最大`, `Tick ${done}: price walk · ${SYMBOLS[mv] ?? ""} moved most`), "event");
      if (done >= TICKS_TOTAL) {
        stop();
        setLast(t("忙档结束(拍满自动停) · 回到静态快照", "Busy phase done (auto-stopped after all ticks) · back to static snapshot"));
        addL(t(`拍满 ${TICKS_TOTAL} · 自动停回静态`, `All ${TICKS_TOTAL} ticks done · auto-stopped back to static`), "event");
      }
    }, Math.max(400, intervalRef.current * 1000));
  };

  const n = Math.min(symbolCount, SYMBOLS.length);
  const dirFor = (p: number) => (p > 0 ? "up" : p < 0 ? "down" : "flat");
  const deltaText = (p: number) => {
    if (deltaMode === "sign") return `${p >= 0 ? "+" : ""}${p.toFixed(2)}%`;
    if (deltaMode === "arrow") return `${p >= 0 ? "▲" : p < 0 ? "▼" : "—"} ${Math.abs(p).toFixed(2)}%`;
    return `${p.toFixed(2)}%`;
  };

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <style>{css}</style>
      <div className="tk-stage">
        <div className="tk-field">
          <ul className="tk-list" aria-live="off" aria-label={t(`行情快照 · ${streaming ? "流式进行中" : "静态"}`, `Market snapshot · ${streaming ? "streaming" : "static"}`)}>
            {SYMBOLS.slice(0, n).map((sym, i) => {
              const prev = priceFor(Math.max(0, tick), i);
              const base0 = priceFor(0, i);
              const sinceBase = ((prev - base0) / base0) * 100;
              return (
                <li key={sym} className="tk-row" data-flash={flashRow === i}>
                  <span className="tk-sym">{sym}</span>
                  <span className="tk-price">{prev.toFixed(2)}</span>
                  <span className="tk-delta" data-dir={dirFor(sinceBase)}>
                    {deltaText(sinceBase)}
                  </span>
                </li>
              );
            })}
          </ul>
          <button type="button" className="tk-btn" data-busy={streaming} onClick={streaming ? stop : start}>
            {streaming ? t("流式进行中(点按提前停)", "Streaming (tap to stop early)") : t(`开启流式(${TICKS_TOTAL} 拍)`, `Start streaming (${TICKS_TOTAL} ticks)`)}
          </button>
          <p className="tk-hint">{t(`闲档静态零动画 · 忙档 ${TICKS_TOTAL} 拍自动停 · 确定性游走 f(tick, idx)`, `Idle: static, zero animation · busy: auto-stops after ${TICKS_TOTAL} ticks · deterministic walk f(tick, idx)`)}</p>
        </div>
        <div className="tk-panel" role="group" aria-label={t("读数条 Readouts", "Readouts")}>
          <p className="tk-panel-title">{t("读数条 Readouts", "Readouts")}</p>
          <ul className="tk-log" ref={logRef}>
            {log.map(l => <li key={l.id} data-kind={l.kind}>{l.text}</li>)}
          </ul>
          <p className="tk-status" role="status">{last}</p>
        </div>
      </div>
    </DemoStage>
  );
}
