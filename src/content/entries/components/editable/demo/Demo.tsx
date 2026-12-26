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
/* V27 窄屏档:舞台改文档流随内容长高——单栏档舞台只有 320 高,场地 / 读数面板 360px 的保底高度伸到台外,底部的操作行 / 日志被舞台裁掉
   (components/result-page 768 / 900 档操作按钮整行掉到台外,截图目检才发现);手机档场地(340)与面板(300)并排放不下,面板折到场地下方,
   不超出舞台宽、高度钉住(日志在面板内滚动) */
@media (max-width: 900px) {
  .ed-stage { position: static; width: 100%; }
}
@media (max-width: 640px) {
  .ed-panel { max-width: 100%; height: 240px; min-height: 0; }
}
/* V27 补:768 档(场地内容区 654px)里场地 340 + 面板 300 + 间距 12 + 边框 4 = 656,差 2px 就折行、读数面板孤零零落在场地下方;
   场地基准宽度收到 300px,768 / 900 两档并排放得下(更窄时照旧折行) */
@media (max-width: 900px) {
  .ed-field { flex-basis: 300px; }
}
/* V27 补:这条的场景也自带 16px 左右内边距——768 档场景内容区只有 604px,场地 300 + 面板 300 + 间距 12 = 612,差 8px 折行、读数面板孤零零落在
   场地下方(上一轮把缩略联系表看成了并排,成品原尺寸截图才看出来);内边距收到 8px(620px)并排放得下。场地的 flex-grow 给 999、面板给 1:
   并排时空余几乎全归场地(面板仍是 300),真放不下折行时面板独占一行、撑满行宽;面板最小高度 240(并排时仍随场地拉到同高) */
@media (max-width: 900px) {
  .ed-stage { padding-inline: 8px; }
  .ed-field { flex-grow: 999; }
  .ed-panel { flex-grow: 1; min-height: 240px; }
}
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
