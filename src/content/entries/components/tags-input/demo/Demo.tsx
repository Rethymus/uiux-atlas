import { useEffect, useRef, useState } from "react";
import type { ClipboardEvent as ReactClipboardEvent, KeyboardEvent as ReactKeyboardEvent } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps { entryId: string; schema: EntrySchema; }
type PillShape = "rounded" | "pill";
type Sep = "enter" | "comma" | "space";
type Dup = "off" | "on";

const css = `
.ti-stage { position: absolute; inset: 0; display: flex; flex-wrap: wrap; gap: 12px; padding: 14px 16px; }
.ti-field { position: relative; flex: 1 1 340px; min-height: 360px; display: flex; flex-direction: column; align-items: center; justify-content: center; border: 1px solid var(--border); border-radius: 12px; background: var(--bg-raised); overflow: hidden; }
.ti-card { width: min(360px, 88%); display: flex; flex-direction: column; gap: 10px; padding: 18px 20px; border: 1px solid var(--border); border-radius: 10px; background: var(--bg); }
.ti-label { margin: 0; font-size: 13px; color: var(--text); }
.ti-count { font-size: 11px; color: var(--text-mute); font-variant-numeric: tabular-nums; }
.ti-list { display: flex; flex-wrap: wrap; gap: 6px; list-style: none; margin: 0; padding: 0; min-height: 36px; }
.ti-pill { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; font-size: 13px; color: var(--text); background: color-mix(in srgb, var(--accent) 14%, transparent); border: 1px solid color-mix(in srgb, var(--accent) 30%, transparent); }
.ti-pill[data-shape="pill"] { border-radius: 999px; }
.ti-pill[data-shape="rounded"] { border-radius: 6px; }
.ti-rm { border: none; background: transparent; color: var(--text-mute); cursor: pointer; padding: 2px 4px; font-size: 13px; line-height: 1; min-width: 24px; min-height: 24px; display: inline-flex; align-items: center; justify-content: center; }
.ti-rm:hover { color: var(--text); }
.ti-rm:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; border-radius: 4px; }
.ti-input { height: 40px; padding: 0 12px; border: 1.5px solid var(--border-strong); border-radius: 8px; background: var(--bg); color: var(--text); font-size: 14px; width: 100%; }
.ti-input:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 28%, transparent); }
.ti-hint { margin: 0; font-size: 12px; color: var(--text-mute); }
.ti-full { margin: 0; font-size: 12px; color: #d64545; }
.ti-btn { min-height: 44px; min-width: 100px; padding: 0 18px; border: 1px solid var(--border-strong); border-radius: 8px; background: var(--bg-raised); color: var(--text); font-size: 13px; cursor: pointer; }
.ti-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.ti-panel { flex: 0 0 300px; min-height: 360px; display: flex; flex-direction: column; gap: 8px; border: 1px solid var(--border); border-radius: 12px; background: var(--bg-raised); padding: 12px 14px; overflow: hidden; }
.ti-panel-title { margin: 0; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-mute); }
.ti-log { margin: 0; padding: 0; list-style: none; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 4px; }
.ti-log li { font-size: 12px; line-height: 1.5; color: var(--text-soft); font-variant-numeric: tabular-nums; }
.ti-log li[data-kind="event"] { color: var(--accent); }
.ti-status { margin: 0; font-size: 12px; color: var(--text); border-top: 1px solid var(--border); padding-top: 8px; }
/* V27 窄屏档:舞台改文档流随内容长高——单栏档舞台只有 320 高,场地 / 读数面板 360px 的保底高度伸到台外,底部的操作行 / 日志被舞台裁掉
   (components/result-page 768 / 900 档操作按钮整行掉到台外,截图目检才发现);手机档场地(340)与面板(300)并排放不下,面板折到场地下方,
   不超出舞台宽、高度钉住(日志在面板内滚动) */
@media (max-width: 900px) {
  .ti-stage { position: static; width: 100%; }
}
@media (max-width: 640px) {
  .ti-panel { max-width: 100%; height: 240px; min-height: 0; }
}
/* V27 补:768 档(场地内容区 654px)里场地 340 + 面板 300 + 间距 12 + 边框 4 = 656,差 2px 就折行、读数面板孤零零落在场地下方;
   场地基准宽度收到 300px,768 / 900 两档并排放得下(更窄时照旧折行) */
@media (max-width: 900px) {
  .ti-field { flex-basis: 300px; }
}
/* V27 补:这条的场景也自带 16px 左右内边距——768 档场景内容区只有 604px,场地 300 + 面板 300 + 间距 12 = 612,差 8px 折行、读数面板孤零零落在
   场地下方(上一轮把缩略联系表看成了并排,成品原尺寸截图才看出来);内边距收到 8px(620px)并排放得下。场地的 flex-grow 给 999、面板给 1:
   并排时空余几乎全归场地(面板仍是 300),真放不下折行时面板独占一行、撑满行宽;面板最小高度 240(并排时仍随场地拉到同高) */
@media (max-width: 900px) {
  .ti-stage { padding-inline: 8px; }
  .ti-field { flex-grow: 999; }
  .ti-panel { flex-grow: 1; min-height: 240px; }
}
`;

export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const rp = () => ({
    maxTags: store.get("maxTags") as number,
    pillShape: store.get("pillShape") as PillShape,
    separator: store.get("separator") as Sep,
    allowDuplicates: store.get("allowDuplicates") as Dup,
  });
  const [pm, setPm] = useState(rp);
  useEffect(() => {
    const u = store.subscribe(() => setPm(rp()));
    setPm(rp());
    return u;
  }, [store]);
  const { maxTags, pillShape, separator, allowDuplicates } = pm;

  const [tags, setTags] = useState<string[]>(["邮箱", "手机", "办公电话"]);
  const [draft, setDraft] = useState("");
  const [last, setLast] = useState("默认态:3 个预填标签 · 容量 5");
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

  const addTag = (raw: string) => {
    const t = raw.trim();
    if (!t) return;
    if (allowDuplicates === "off" && tags.includes(t)) {
      setLast(`「${t}」已存在 · 去重拒绝`);
      addL(`去重拒绝「${t}」 · 输入保留`);
      return;
    }
    if (tags.length >= maxTags) {
      setLast(`已满 ${maxTags} · 回车不再添加`);
      addL(`已满 ${maxTags} · 未添加`);
      return;
    }
    const next = [...tags, t];
    setTags(next);
    setDraft("");
    setLast(`添加「${t}」 · ${next.length}/${maxTags}`);
    addL(`添加「${t}」 · ${next.length}/${maxTags}`, "event");
  };

  const rmTag = (i: number) => {
    const t = tags[i] ?? "";
    setTags(prev => prev.filter((_, k) => k !== i));
    setLast(`删除「${t}」`);
    addL(`删除「${t}」`);
  };

  const onKey = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") { e.preventDefault(); addTag(draft); }
    else if (e.key === "Backspace" && !draft && tags.length > 0) {
      const last = tags.at(-1) ?? "";
      setTags(p => p.slice(0, -1));
      setLast(`Backspace 回删「${last}」`);
      addL(`Backspace 回删「${last}」`);
    } else if (separator !== "enter" && e.key === (separator === "comma" ? "," : " ")) {
      e.preventDefault();
      addTag(draft);
    }
  };

  const onPaste = (e: ReactClipboardEvent<HTMLInputElement>) => {
    const txt = e.clipboardData.getData("text");
    if (!txt.includes(",") && !txt.includes("\n")) return;
    e.preventDefault();
    const parts = txt.split(/[,;\n]/).map(s => s.trim()).filter(Boolean);
    const room = maxTags - tags.length;
    const ok = parts.slice(0, room);
    const rej = parts.length - ok.length;
    setTags(prev => [...prev, ...ok]);
    setLast(`粘贴分发 ${ok.length} 个${rej > 0 ? ` · 超限拒 ${rej}` : ""}`);
    addL(`粘贴分发 ${ok.length} 个${rej > 0 ? ` · 超限拒 ${rej}` : ""}`, "event");
  };

  const full = tags.length >= maxTags;

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <style>{css}</style>
      <div className="ti-stage">
        <div className="ti-field">
          <div className="ti-card">
            <label className="ti-label" htmlFor="ti-in">
              联系方式 <span className="ti-count">{tags.length} / {maxTags}</span>
            </label>
            <ul className="ti-list" role="list" aria-label="标签列表">
              {tags.map((t, i) => (
                <li key={t + i} role="listitem" className="ti-pill" data-shape={pillShape}>
                  <span>{t}</span>
                  <button type="button" className="ti-rm" aria-label={`删除 ${t}`} onClick={() => rmTag(i)}>×</button>
                </li>
              ))}
            </ul>
            <input ref={inputRef} id="ti-in" className="ti-input" type="text"
              value={draft} placeholder={full ? `已满 ${maxTags} 个` : "键入后回车添加"}
              onChange={e => setDraft(e.target.value)}
              onKeyDown={onKey} onPaste={onPaste}
            />
            {full && <p className="ti-full">已满 {maxTags} 个 · 删除一个后可继续</p>}
            <button type="button" className="ti-btn" onClick={() => { setTags([]); addL("清空全部"); }}>
              清空
            </button>
          </div>
        </div>
        <div className="ti-panel" role="group" aria-label="读数条 Readouts">
          <p className="ti-panel-title">读数条 Readouts</p>
          <ul className="ti-log" ref={logRef}>
            {log.map(l => <li key={l.id} data-kind={l.kind}>{l.text}</li>)}
          </ul>
          <p className="ti-status" role="status">{last}</p>
        </div>
      </div>
    </DemoStage>
  );
}

