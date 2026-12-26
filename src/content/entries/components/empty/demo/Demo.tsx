import { useEffect, useRef, useState } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps { entryId: string; schema: EntrySchema; }
type Kind = "no-data" | "no-result" | "offline";
type ImageMode = "illustration" | "simple" | "text";
type ActionMode = "none" | "primary" | "dual";

const css = `
.es-stage { position: absolute; inset: 0; display: flex; flex-wrap: wrap; gap: 12px; padding: 14px 16px; }
.es-field { position: relative; flex: 1 1 340px; min-height: 360px; display: flex; align-items: center; justify-content: center; border: 1px solid var(--border); border-radius: 12px; background: var(--bg); overflow: hidden; }
.es-panel-chrome { width: min(400px, 92%); border: 1px solid var(--border); border-radius: 10px; background: var(--bg-raised); overflow: hidden; }
.es-chrome-bar { display: flex; align-items: center; gap: 8px; padding: 8px 14px; border-bottom: 1px solid var(--border); font-size: 11px; color: var(--text-mute); letter-spacing: 0.06em; }
.es-chrome-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--border-strong); }
.es-card { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 10px; padding: var(--es-pad, 24px); }
.es-art { color: var(--text-mute); }
.es-art[data-mode="illustration"] { color: color-mix(in srgb, var(--accent) 55%, var(--text-mute)); }
.es-title { margin: 0; font-size: 16px; font-weight: 600; color: var(--text); }
.es-desc { margin: 0; font-size: 13px; color: var(--text-mute); }
.es-actions { display: flex; gap: 10px; margin-top: 4px; }
.es-btn { min-height: 44px; min-width: 108px; padding: 0 16px; border: 1px solid var(--border-strong); border-radius: 8px; background: var(--bg-raised); color: var(--text); font-size: 13px; cursor: pointer; }
.es-btn[data-primary="true"] { background: color-mix(in srgb, var(--accent) 16%, var(--bg-raised)); border-color: color-mix(in srgb, var(--accent) 55%, var(--border-strong)); }
.es-btn:hover { border-color: var(--accent); }
.es-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.es-panel { flex: 0 0 300px; min-height: 360px; display: flex; flex-direction: column; gap: 8px; border: 1px solid var(--border); border-radius: 12px; background: var(--bg-raised); padding: 12px 14px; overflow: hidden; }
.es-panel-title { margin: 0; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-mute); }
.es-log { margin: 0; padding: 0; list-style: none; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 4px; }
.es-log li { font-size: 12px; line-height: 1.5; color: var(--text-soft); font-variant-numeric: tabular-nums; }
.es-log li[data-kind="event"] { color: var(--accent); }
.es-status { margin: 0; font-size: 12px; color: var(--text); border-top: 1px solid var(--border); padding-top: 8px; }
/* V27 窄屏档:舞台改文档流随内容长高——单栏档舞台只有 320 高,场地 / 读数面板 360px 的保底高度伸到台外,底部的操作行 / 日志被舞台裁掉
   (components/result-page 768 / 900 档操作按钮整行掉到台外,截图目检才发现);手机档场地(340)与面板(300)并排放不下,面板折到场地下方,
   不超出舞台宽、高度钉住(日志在面板内滚动) */
@media (max-width: 900px) {
  .es-stage { position: static; width: 100%; }
}
@media (max-width: 640px) {
  .es-panel { max-width: 100%; height: 240px; min-height: 0; }
}
/* V27 补:768 档(场地内容区 654px)里场地 340 + 面板 300 + 间距 12 + 边框 4 = 656,差 2px 就折行、读数面板孤零零落在场地下方;
   场地基准宽度收到 300px,768 / 900 两档并排放得下(更窄时照旧折行) */
@media (max-width: 900px) {
  .es-field { flex-basis: 300px; }
}
/* V27 补:这条的场景也自带 16px 左右内边距——768 档场景内容区只有 604px,场地 300 + 面板 300 + 间距 12 = 612,差 8px 折行、读数面板孤零零落在
   场地下方(上一轮把缩略联系表看成了并排,成品原尺寸截图才看出来);内边距收到 8px(620px)并排放得下。场地的 flex-grow 给 999、面板给 1:
   并排时空余几乎全归场地(面板仍是 300),真放不下折行时面板独占一行、撑满行宽;面板最小高度 240(并排时仍随场地拉到同高) */
@media (max-width: 900px) {
  .es-stage { padding-inline: 8px; }
  .es-field { flex-grow: 999; }
  .es-panel { flex-grow: 1; min-height: 240px; }
}
`;

const KIND_COPY: Record<Kind, { title: string; desc: string; primary: string; secondary: string }> = {
  "no-data": { title: "还没有数据", desc: "建一条记录,这里就是它的家", primary: "新建数据", secondary: "查看模板" },
  "no-result": { title: "没有匹配的结果", desc: "换个关键词,或清除筛选回到全部", primary: "清除筛选", secondary: "改写关键词" },
  "offline": { title: "网络连接中断", desc: "检查网络后重试,数据没有丢失", primary: "重试连接", secondary: "查看状态页" },
};

export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const rp = () => ({
    emptyKind: store.get("emptyKind") as Kind,
    imageMode: store.get("imageMode") as ImageMode,
    actionMode: store.get("actionMode") as ActionMode,
  });
  const [pm, setPm] = useState(rp);
  useEffect(() => {
    const u = store.subscribe(() => setPm(rp()));
    setPm(rp());
    return u;
  }, [store]);
  const { emptyKind, imageMode, actionMode } = pm;

  const [last, setLast] = useState("默认态:无数据场景 · 插画 · 单主钮");
  const [log, setLog] = useState<LogEntryTmp[]>([]);
  const lid = useRef(0);
  const logRef = useRef<HTMLUListElement>(null);

  interface LogEntryTmp { id: number; text: string; kind: "path" | "event" }

  const addL = (text: string, kind: "path" | "event" = "path") => {
    lid.current++;
    setLog(p => [...p.slice(-23), { id: lid.current, text, kind }]);
  };

  useEffect(() => { logRef.current?.scrollTo({ top: logRef.current.scrollHeight }); }, [log]);

  useEffect(() => {
    setLast(`场景切换:${emptyKind} · ${KIND_COPY[emptyKind].title}`);
    addL(`emptyKind → ${emptyKind} · 文案与动作联动`, "event");
  }, [emptyKind]);

  const copy = KIND_COPY[emptyKind];

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <style>{css}</style>
      <div className="es-stage">
        <div className="es-field">
          <div className="es-panel-chrome">
            <div className="es-chrome-bar">
              <span className="es-chrome-dot" /><span className="es-chrome-dot" /><span className="es-chrome-dot" />
              数据面板 Data Panel
            </div>
            <div className="es-card" aria-live="polite">
              {imageMode !== "text" && (
                <svg
                  className="es-art" data-mode={imageMode} aria-hidden="true"
                  width={imageMode === "illustration" ? 96 : 44}
                  height={imageMode === "illustration" ? 72 : 30}
                  viewBox={imageMode === "illustration" ? "0 0 96 72" : "0 0 44 30"}
                  fill="none"
                >
                  {imageMode === "illustration" ? (
                    <>
                      <rect x="8" y="8" width="80" height="44" rx="4" stroke="currentColor" strokeWidth="2" />
                      <path d="M8 36h22l6 8h24l6-8h22" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
                      <circle cx="30" cy="20" r="5" stroke="currentColor" strokeWidth="2" />
                      <path d="M20 30c3-4 17-4 20 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </>
                  ) : (
                    <>
                      <rect x="4" y="4" width="36" height="22" rx="3" stroke="currentColor" strokeWidth="2" />
                      <path d="M4 17h10l4 5h8l4-5h10" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
                    </>
                  )}
                </svg>
              )}
              <p className="es-title">{copy.title}</p>
              <p className="es-desc">{copy.desc}</p>
              {actionMode !== "none" && (
                <div className="es-actions">
                  <button type="button" className="es-btn" data-primary="true"
                    onClick={() => { setLast(`主动作「${copy.primary}」 · 场景 ${emptyKind}`); addL(`点击「${copy.primary}」 · 出路可达`, "event"); }}>
                    {copy.primary}
                  </button>
                  {actionMode === "dual" && (
                    <button type="button" className="es-btn"
                      onClick={() => { setLast(`次动作「${copy.secondary}」`); addL(`点击「${copy.secondary}」 · 低频出口`, "event"); }}>
                      {copy.secondary}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="es-panel" role="group" aria-label="读数条 Readouts">
          <p className="es-panel-title">读数条 Readouts</p>
          <ul className="es-log" ref={logRef}>
            {log.map(l => <li key={l.id} data-kind={l.kind}>{l.text}</li>)}
          </ul>
          <p className="es-status" role="status">{last}</p>
        </div>
      </div>
    </DemoStage>
  );
}
