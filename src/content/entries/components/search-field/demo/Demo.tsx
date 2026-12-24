import { useEffect, useRef, useState } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps { entryId: string; schema: EntrySchema; }
type Match = "substring" | "prefix";
type Highlight = "on" | "off";
type Suggest = "on" | "off";

const css = `
.sf-stage { position: absolute; inset: 0; display: flex; flex-wrap: wrap; gap: 12px; padding: 14px 16px; }
.sf-field { position: relative; flex: 1 1 340px; min-height: 360px; display: flex; align-items: center; justify-content: center; border: 1px solid var(--border); border-radius: 12px; background: var(--bg); overflow: hidden; }
.sf-card { width: min(380px, 88%); display: flex; flex-direction: column; gap: 10px; padding: 18px 20px; border: 1px solid var(--border); border-radius: 10px; background: var(--bg-raised); }
.sf-label { margin: 0; font-size: 13px; color: var(--text); }
.sf-input { height: 44px; padding: 0 12px; border: 1.5px solid var(--border-strong); border-radius: 8px; background: var(--bg); color: var(--text); font-size: 14px; width: 100%; }
.sf-input:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 28%, transparent); }
.sf-count { margin: 0; font-size: 12px; color: var(--text-mute); font-variant-numeric: tabular-nums; }
.sf-list { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 4px; max-height: 220px; overflow-y: auto; }
.sf-list li { font-size: 13px; line-height: 1.6; color: var(--text); padding: 4px 8px; border-radius: 6px; background: color-mix(in srgb, var(--accent) 8%, transparent); }
.sf-list mark { background: color-mix(in srgb, var(--accent) 35%, transparent); color: var(--text); border-radius: 3px; padding: 0 2px; }
.sf-fold { margin: 0; font-size: 12px; color: var(--text-mute); }
.sf-empty { margin: 0; font-size: 13px; color: var(--text-mute); padding: 12px 8px; text-align: center; border: 1px dashed var(--border-strong); border-radius: 8px; }
.sf-empty button { min-height: 44px; min-width: 120px; margin-top: 8px; padding: 0 14px; border: 1px solid var(--border-strong); border-radius: 8px; background: var(--bg-raised); color: var(--text); font-size: 13px; cursor: pointer; }
.sf-empty button:hover { border-color: var(--accent); }
.sf-empty button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.sf-panel { flex: 0 0 300px; min-height: 360px; display: flex; flex-direction: column; gap: 8px; border: 1px solid var(--border); border-radius: 12px; background: var(--bg-raised); padding: 12px 14px; overflow: hidden; }
.sf-panel-title { margin: 0; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-mute); }
.sf-log { margin: 0; padding: 0; list-style: none; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 4px; }
.sf-log li { font-size: 12px; line-height: 1.5; color: var(--text-soft); font-variant-numeric: tabular-nums; }
.sf-log li[data-kind="event"] { color: var(--accent); }
.sf-status { margin: 0; font-size: 12px; color: var(--text); border-top: 1px solid var(--border); padding-top: 8px; }
`;

const ITEMS = ["按钮设计", "快捷按键", "按键布局", "按住拖拽", "弹簧动效", "弹窗覆盖", "输入框形态", "开关切换", "进度指示", "标签药丸", "表格分页", "面包屑导航"];

export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const rp = () => ({
    matchMode: store.get("matchMode") as Match,
    highlightMode: store.get("highlightMode") as Highlight,
    maxResults: store.get("maxResults") as number,
    emptySuggest: store.get("emptySuggest") as Suggest,
  });
  const [pm, setPm] = useState(rp);
  useEffect(() => {
    const u = store.subscribe(() => setPm(rp()));
    setPm(rp());
    return u;
  }, [store]);
  const { matchMode, highlightMode, maxResults, emptySuggest } = pm;

  const [query, setQuery] = useState("按");
  const [last, setLast] = useState("默认态:预填「按」 · 子串命中 4/12");
  const [log, setLog] = useState<LogEntryTmp[]>([]);
  const lid = useRef(0);
  const logRef = useRef<HTMLUListElement>(null);

  interface LogEntryTmp { id: number; text: string; kind: "path" | "event" }

  const addL = (text: string, kind: "path" | "event" = "path") => {
    lid.current++;
    setLog(p => [...p.slice(-23), { id: lid.current, text, kind }]);
  };

  useEffect(() => { logRef.current?.scrollTo({ top: logRef.current.scrollHeight }); }, [log]);

  const hits = ITEMS.filter(it => matchMode === "prefix" ? it.startsWith(query.trim()) : it.includes(query.trim()));
  const q = query.trim();
  const shown = hits.slice(0, maxResults);
  const folded = hits.length - shown.length;
  const zero = q.length > 0 && hits.length === 0;

  const onInput = (v: string) => {
    setQuery(v);
    const t = v.trim();
    const n = t.length === 0 ? ITEMS.length : ITEMS.filter(it => matchMode === "prefix" ? it.startsWith(t) : it.includes(t)).length;
    setLast(t.length === 0 ? `清空 · 全量 12 条` : `查询「${t}」 · ${matchMode === "prefix" ? "前缀" : "子串"}命中 ${n}/12`);
    addL(`键入「${t === "" ? "␀" : t}」 · 命中 ${n}`, n > 0 ? "path" : "event");
  };

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <style>{css}</style>
      <div className="sf-stage">
        <div className="sf-field">
          <div className="sf-card">
            <label className="sf-label" htmlFor="sf-in">清单查找(12 条设计条目)</label>
            <input id="sf-in" className="sf-input" type="search" role="searchbox"
              aria-describedby="sf-count"
              value={query} placeholder="键入即过滤,无提交钮"
              onChange={e => onInput(e.target.value)}
              onKeyDown={e => { if (e.key === "Escape") { onInput(""); } }}
            />
            <p className="sf-count" id="sf-count" aria-live="polite">
              {q === "" ? `全部 12 / 12` : `${hits.length} / 12 命中 · ${matchMode === "prefix" ? "前缀" : "子串"}`}
            </p>
            {q !== "" && (
              <ul className="sf-list" aria-live="polite">
                {shown.map(it => (
                  <li key={it}>
                    {highlightMode === "on" && q !== ""
                      ? it.split(q).map((seg, i, arr) => (
                        <span key={i}>{seg}{i < arr.length - 1 && <mark>{q}</mark>}</span>
                      ))
                      : it}
                  </li>
                ))}
              </ul>
            )}
            {folded > 0 && <p className="sf-fold">还有 {folded} 条未显示(上限 {maxResults})</p>}
            {zero && emptySuggest === "on" && (
              <div className="sf-empty">
                没有匹配——试试清空关键词,或换个词
                <div>
                  <button type="button" onClick={() => { onInput(""); addL("点击建议行 · 清空回到全量", "event"); }}>
                    清空关键词
                  </button>
                </div>
              </div>
            )}
            {zero && emptySuggest === "off" && <p className="sf-empty">没有匹配(off 档纯留白 · 反例对照)</p>}
          </div>
        </div>
        <div className="sf-panel" role="group" aria-label="读数条 Readouts">
          <p className="sf-panel-title">读数条 Readouts</p>
          <ul className="sf-log" ref={logRef}>
            {log.map(l => <li key={l.id} data-kind={l.kind}>{l.text}</li>)}
          </ul>
          <p className="sf-status" role="status">{last}</p>
        </div>
      </div>
    </DemoStage>
  );
}
