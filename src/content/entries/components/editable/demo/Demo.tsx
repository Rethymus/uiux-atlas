import { useEffect, useRef, useState } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps { entryId: string; schema: EntrySchema; }
type SubmitBlur = "on" | "off";
type CancelEsc = "on" | "off";
type PreviewStyle = "hover-dashed" | "solid" | "none";

const css = `
.ed-stage { position: absolute; inset: 0; display: flex; flex-wrap: wrap; gap: 12px; padding: 14px 16px; }
.ed-field { position: relative; flex: 1 1 340px; min-height: 360px; display: flex; align-items: center; justify-content: center; border: 1px solid var(--border); border-radius: 12px; background: var(--bg); overflow: hidden; }
.ed-card { width: min(380px, 88%); display: flex; flex-direction: column; gap: 14px; padding: 20px 22px; border: 1px solid var(--border); border-radius: 10px; background: var(--bg-raised); }
.ed-label { margin: 0; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-mute); }
.ed-preview { margin: 0; font-size: 16px; font-weight: 600; color: var(--text); padding: 6px 8px; border-radius: 6px; cursor: pointer; min-height: 36px; display: flex; align-items: center; border-bottom: 2px solid transparent; }
.ed-preview:hover { background: color-mix(in srgb, var(--accent) 8%, transparent); }
.ed-preview:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.ed-preview[data-style="hover-dashed"]:hover { border-bottom: 2px dashed color-mix(in srgb, var(--accent) 60%, transparent); }
.ed-preview[data-style="solid"] { border-bottom: 2px solid color-mix(in srgb, var(--accent) 45%, transparent); }
.ed-input { height: 40px; padding: 0 8px; border: 1.5px solid var(--accent); border-radius: 6px; background: var(--bg); color: var(--text); font-size: 15px; font-weight: 600; width: 100%; }
.ed-input:focus { outline: none; box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 25%, transparent); }
.ed-counter { margin: 0; font-size: 12px; color: var(--text-mute); font-variant-numeric: tabular-nums; text-align: right; }
.ed-counter[data-warn="true"] { color: #d64545; }
.ed-budget { margin: 0; font-size: 12px; color: var(--text-mute); font-variant-numeric: tabular-nums; }
.ed-hint { margin: 0; font-size: 12px; color: var(--text-mute); }
.ed-panel { flex: 0 0 300px; min-height: 360px; display: flex; flex-direction: column; gap: 8px; border: 1px solid var(--border); border-radius: 12px; background: var(--bg-raised); padding: 12px 14px; overflow: hidden; }
.ed-panel-title { margin: 0; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-mute); }
.ed-log { margin: 0; padding: 0; list-style: none; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 4px; }
.ed-log li { font-size: 12px; line-height: 1.5; color: var(--text-soft); font-variant-numeric: tabular-nums; }
.ed-log li[data-kind="event"] { color: var(--accent); }
.ed-status { margin: 0; font-size: 12px; color: var(--text); border-top: 1px solid var(--border); padding-top: 8px; }
`;

export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const rp = () => ({
    submitOnBlur: store.get("submitOnBlur") as SubmitBlur,
    cancelOnEscape: store.get("cancelOnEscape") as CancelEsc,
    maxLength: store.get("maxLength") as number,
    previewStyle: store.get("previewStyle") as PreviewStyle,
  });
  const [pm, setPm] = useState(rp);
  useEffect(() => {
    const u = store.subscribe(() => setPm(rp()));
    setPm(rp());
    return u;
  }, [store]);
  const { submitOnBlur, cancelOnEscape, maxLength, previewStyle } = pm;

  const [value, setValue] = useState("设计系统工作台");
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState(false);
  const [last, setLast] = useState("默认态:预览态 · 悬停虚线预示");
  const [log, setLog] = useState<LogEntryTmp[]>([]);
  const lid = useRef(0);
  const logRef = useRef<HTMLUListElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  interface LogEntryTmp { id: number; text: string; kind: "path" | "event" }

  const addL = (text: string, kind: "path" | "event" = "path") => {
    lid.current++;
    setLog(p => [...p.slice(-23), { id: lid.current, text, kind }]);
  };

  useEffect(() => { logRef.current?.scrollTo({ top: logRef.current.scrollHeight }); }, [log]);

  const enterEdit = () => {
    setDraft(value);
    setEditing(true);
    setLast("进入编辑态 · 计数器在场");
    addL("进入编辑态(点击)");
  };

  const commit = (via: string) => {
    const next = draft.trim();
    if (!next) { addL("空值不提交 · 保留编辑态", "event"); return; }
    const prev = value;
    setValue(next);
    setEditing(false);
    setLast(`提交「${next}」(经 ${via}) · 旧值「${prev}」`);
    addL(`提交「${prev}」→「${next}」 · ${via}`, "event");
  };

  const revert = (via: string) => {
    setEditing(false);
    setLast(`撤销(经 ${via}) · 恢复「${value}」`);
    addL(`撤销 · 恢复「${value}」 · ${via}`, "event");
  };

  const onBlur = () => {
    if (!editing) return;
    if (submitOnBlur === "on") commit("失焦提交");
    else revert("失焦撤销");
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") { e.preventDefault(); commit("Enter 提交"); }
    else if (e.key === "Escape") {
      e.preventDefault();
      if (cancelOnEscape === "on") revert("Esc 撤销");
      else addL("Esc 无效(cancelOnEscape off)", "event");
    }
  };

  const warn = draft.length > maxLength * 0.8;

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <style>{css}</style>
      <div className="ed-stage">
        <div className="ed-field">
          <div className="ed-card">
            <p className="ed-label">资料卡 · 名称(点击即改)</p>
            {editing ? (
              <>
                <input
                  ref={inputRef} id="ed-in" className="ed-input" type="text" role="textbox"
                  aria-label="名称" aria-describedby="ed-counter"
                  maxLength={maxLength} value={draft}
                  onChange={e => setDraft(e.target.value)}
                  onKeyDown={onKeyDown} onBlur={onBlur}
                />
                <p className="ed-counter" id="ed-counter" data-warn={warn} aria-live="polite">
                  {draft.length} / {maxLength}{warn ? " · 接近上限" : ""}
                </p>
                <p className="ed-hint">Enter 提交 · {cancelOnEscape === "on" ? "Esc 撤销" : "Esc 已停用"} · 失焦{submitOnBlur === "on" ? "提交" : "撤销"}</p>
              </>
            ) : (
              <>
                <p
                  className="ed-preview" data-style={previewStyle}
                  role="button" tabIndex={0} aria-label={`编辑名称:当前值 ${value}`}
                  onClick={enterEdit}
                  onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); enterEdit(); } }}
                >
                  {value}
                </p>
                <p className="ed-budget">预算上限 {maxLength} 字(预览态即声明)</p>
              </>
            )}
          </div>
        </div>
        <div className="ed-panel" role="group" aria-label="读数条 Readouts">
          <p className="ed-panel-title">读数条 Readouts</p>
          <ul className="ed-log" ref={logRef}>
            {log.map(l => <li key={l.id} data-kind={l.kind}>{l.text}</li>)}
          </ul>
          <p className="ed-status" role="status">{last}</p>
        </div>
      </div>
    </DemoStage>
  );
}
