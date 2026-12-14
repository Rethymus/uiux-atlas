import { useEffect, useRef, useState, type CSSProperties } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps { entryId: string; schema: EntrySchema; }
type SpinnerMode = "on" | "off";
type CancelMode = "on" | "off";

const css = `
.bl-stage { position: absolute; inset: 0; display: flex; flex-wrap: wrap; gap: 12px; padding: 14px 16px; }
.bl-content { position: relative; flex: 1 1 340px; min-height: 360px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; border: 1px solid var(--border); border-radius: 12px; background: var(--bg); overflow: hidden; }
.bl-caption { margin: 0; font-size: 12px; color: var(--text-mute); }
.bl-overlay { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; background: rgba(0,0,0,var(--bl-opacity,0.7)); z-index: 10; }
.bl-ring { width: 32px; height: 32px; border: 3px solid color-mix(in srgb, var(--border-strong) 45%, transparent); border-top-color: var(--accent); border-radius: 50%; }
.sp-busy .bl-ring { animation: bl-rotate 1s linear infinite; }
@keyframes bl-rotate { to { transform: rotate(360deg); } }
.bl-text { margin: 0; font-size: 14px; color: var(--text); }
.bl-btn { min-height: 44px; min-width: 128px; padding: 0 18px; border: 1px solid var(--border-strong); border-radius: 8px; background: var(--bg-raised); color: var(--text); font-size: 13px; cursor: pointer; }
.bl-btn:hover:not(:disabled) { border-color: var(--accent); }
.bl-btn:disabled { cursor: not-allowed; opacity: 0.55; }
.bl-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.bl-panel { flex: 0 0 300px; min-height: 360px; display: flex; flex-direction: column; gap: 8px; border: 1px solid var(--border); border-radius: 12px; background: var(--bg-raised); padding: 12px 14px; overflow: hidden; }
.bl-panel-title { margin: 0; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-mute); }
.bl-log { margin: 0; padding: 0; list-style: none; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 4px; }
.bl-log li { font-size: 12px; line-height: 1.5; color: var(--text-soft); font-variant-numeric: tabular-nums; }
.bl-log li[data-kind="event"] { color: var(--accent); }
.bl-status { margin: 0; font-size: 12px; color: var(--text); border-top: 1px solid var(--border); padding-top: 8px; }
`;

export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const readParams = () => ({
    overlayOpacity: store.get("overlayOpacity") as number,
    showSpinner: store.get("showSpinner") as SpinnerMode,
    allowCancel: store.get("allowCancel") as CancelMode,
  });
  const [params, setParams] = useState(readParams);
  useEffect(() => {
    const unsub = store.subscribe(() => setParams(readParams()));
    setParams(readParams());
    return unsub;
  }, [store]);

  const { overlayOpacity, showSpinner, allowCancel } = params;
  const busy = showSpinner === "on";

  const [blocked, setBlocked] = useState(true);
  const [rm, setRm] = useState(false);
  const [lastAction, setLastAction] = useState("默认态:遮罩可见 · 滚动锁生效 overlay visible · scroll locked");
  const [log, setLog] = useState<LogEntryTmp[]>([]);
  const logIdRef = useRef(0);
  const timerRef = useRef<number | undefined>(undefined);
  const logListRef = useRef<HTMLUListElement>(null);

  interface LogEntryTmp { id: number; text: string; kind: "path" | "event" }

  const addLog = (text: string, kind: "path" | "event" = "path") => {
    logIdRef.current += 1;
    setLog((prev) => [...prev.slice(-23), { id: logIdRef.current, text, kind }]);
  };

  useEffect(() => { logListRef.current?.scrollTo({ top: logListRef.current.scrollHeight }); }, [log]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setRm(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  // 滚动锁:遮罩可见时 body overflow hidden
  useEffect(() => {
    if (blocked) {
      document.body.style.overflow = "hidden";
      addLog("滚动锁生效 · body overflow hidden");
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [blocked]);

  const reload = () => {
    setBlocked(true);
    setLastAction(`阻断遮罩重显 · 忙档 2s`);
    addLog(`阻断遮罩重显 · 忙档 ${2}s 开始`, "event");
    timerRef.current = window.setTimeout(() => {
      setBlocked(false);
      setLastAction("忙档结束 · 遮罩解除 · 滚动恢复 · 焦点归还");
      addLog("忙档结束(2.0s)· 遮罩解除 · 焦点归还触发钮", "event");
    }, 2000);
  };

  const cancel = () => {
    window.clearTimeout(timerRef.current);
    setBlocked(false);
    setLastAction("用户取消 · 遮罩解除");
    addLog("用户取消 · 遮罩解除 · 焦点归还", "event");
  };

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <style>{css}</style>
      <div className={"bl-stage" + (busy ? " sp-busy" : "")} style={{ "--bl-opacity": String(overlayOpacity) } as CSSProperties}>
        <div className="bl-content">
          <p className="bl-caption">页面内容 · 遮罩可见时滚动锁生效</p>
          <button type="button" className="bl-btn" onClick={reload} disabled={blocked}>
            重新加载
          </button>
        </div>
        {blocked && (
          <div className="bl-overlay" role="status" aria-label="加载中,页面暂不可交互">
            {showSpinner === "on" && !rm && <div className="bl-ring" aria-hidden="true" />}
            <p className="bl-text">{rm ? "加载中(动画已按减动效偏好换文字直显)" : "加载中"}</p>
            {allowCancel === "on" && (
              <button type="button" className="bl-btn" onClick={cancel}>
                取消等待
              </button>
            )}
          </div>
        )}
        <div className="bl-panel" aria-label="读数条 Readouts">
          <p className="bl-panel-title">读数条 Readouts</p>
          <ul className="bl-log" ref={logListRef}>
            {log.map((l) => (
              <li key={l.id} data-kind={l.kind}>{l.text}</li>
            ))}
          </ul>
          <p className="bl-status" role="status">{lastAction}</p>
        </div>
      </div>
    </DemoStage>
  );
}
