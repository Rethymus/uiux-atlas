import { useEffect, useRef, useState } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import { demoT, type DemoLocale } from "@/lib/demo-locale";
import DemoStage from "@/components/DemoStage";

interface DemoProps { entryId: string; schema: EntrySchema; locale?: DemoLocale; }
type Leading = "keep" | "blank";
type Decimal = "off" | "one";

const css = `
.sg-stage { position: absolute; inset: 0; display: flex; flex-wrap: wrap; gap: 12px; padding: 14px 16px; }
.sg-field { position: relative; flex: 1 1 340px; min-height: 360px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; border: 1px solid var(--border); border-radius: 12px; background: var(--bg); overflow: hidden; }
.sg-row { display: flex; gap: 10px; align-items: flex-end; }
.sg-digit { position: relative; width: 34px; height: 60px; }
.sg-dpslot { position: relative; width: 14px; height: 60px; }
.sg-seg { position: absolute; background: color-mix(in srgb, var(--accent) 9%, transparent); border-radius: 3px; }
.sg-seg.on { background: var(--accent); box-shadow: 0 0 12px color-mix(in srgb, var(--accent) calc(var(--sg-glow, 0.4) * 100%), transparent); }
.sg-a { left: 5px; right: 5px; top: 0; height: 7px; }
.sg-b { right: 0; top: 5px; height: 22px; width: 7px; }
.sg-c { right: 0; bottom: 5px; height: 22px; width: 7px; }
.sg-d { left: 5px; right: 5px; bottom: 0; height: 7px; }
.sg-e { left: 0; bottom: 5px; height: 22px; width: 7px; }
.sg-f { left: 0; top: 5px; height: 22px; width: 7px; }
.sg-g { left: 5px; right: 5px; top: 26px; height: 7px; }
.sg-dp { position: absolute; right: 2px; bottom: 2px; width: 7px; height: 7px; border-radius: 50%; background: color-mix(in srgb, var(--accent) 9%, transparent); }
.sg-dp.on { background: var(--accent); box-shadow: 0 0 10px color-mix(in srgb, var(--accent) calc(var(--sg-glow, 0.4) * 100%), transparent); }
.sg-btn { min-height: 44px; min-width: 128px; padding: 0 18px; border: 1px solid var(--border-strong); border-radius: 8px; background: var(--bg-raised); color: var(--text); font-size: 13px; cursor: pointer; }
.sg-btn:hover { border-color: var(--accent); }
.sg-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.sg-visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.sg-panel { flex: 0 0 300px; min-height: 360px; display: flex; flex-direction: column; gap: 8px; border: 1px solid var(--border); border-radius: 12px; background: var(--bg-raised); padding: 12px 14px; overflow: hidden; }
.sg-panel-title { margin: 0; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-mute); }
.sg-log { margin: 0; padding: 0; list-style: none; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 4px; }
.sg-log li { font-size: 12px; line-height: 1.5; color: var(--text-soft); font-variant-numeric: tabular-nums; }
.sg-log li[data-kind="event"] { color: var(--accent); }
.sg-status { margin: 0; font-size: 12px; color: var(--text); border-top: 1px solid var(--border); padding-top: 8px; }
/* V27 窄屏档:舞台改文档流随内容长高——单栏档舞台只有 320 高,场地 / 读数面板 360px 的保底高度伸到台外,底部的操作行 / 日志被舞台裁掉
   (components/result-page 768 / 900 档操作按钮整行掉到台外,截图目检才发现);手机档场地(340)与面板(300)并排放不下,面板折到场地下方,
   不超出舞台宽、高度钉住(日志在面板内滚动) */
@media (max-width: 900px) {
  .sg-stage { position: static; width: 100%; }
}
@media (max-width: 640px) {
  .sg-panel { max-width: 100%; height: 240px; min-height: 0; }
}
/* V27 补:768 档(场地内容区 654px)里场地 340 + 面板 300 + 间距 12 + 边框 4 = 656,差 2px 就折行、读数面板孤零零落在场地下方;
   场地基准宽度收到 300px,768 / 900 两档并排放得下(更窄时照旧折行) */
@media (max-width: 900px) {
  .sg-field { flex-basis: 300px; }
}
/* V27 补:这条的场景也自带 16px 左右内边距——768 档场景内容区只有 604px,场地 300 + 面板 300 + 间距 12 = 612,差 8px 折行、读数面板孤零零落在
   场地下方(上一轮把缩略联系表看成了并排,成品原尺寸截图才看出来);内边距收到 8px(620px)并排放得下。场地的 flex-grow 给 999、面板给 1:
   并排时空余几乎全归场地(面板仍是 300),真放不下折行时面板独占一行、撑满行宽;面板最小高度 240(并排时仍随场地拉到同高) */
@media (max-width: 900px) {
  .sg-stage { padding-inline: 8px; }
  .sg-field { flex-grow: 999; }
  .sg-panel { flex-grow: 1; min-height: 240px; }
}
`;

const SEG_MAP: Record<string, string[]> = {
  "0": ["a", "b", "c", "d", "e", "f"],
  "1": ["b", "c"],
  "2": ["a", "b", "g", "e", "d"],
  "3": ["a", "b", "g", "c", "d"],
  "4": ["f", "g", "b", "c"],
  "5": ["a", "f", "g", "c", "d"],
  "6": ["a", "f", "g", "e", "c", "d"],
  "7": ["a", "b", "c"],
  "8": ["a", "b", "c", "d", "e", "f", "g"],
  "9": ["a", "b", "c", "d", "f", "g"],
};

export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const rp = () => ({
    digitCount: store.get("digitCount") as number,
    leadingZero: store.get("leadingZero") as Leading,
    decimalMode: store.get("decimalMode") as Decimal,
  });
  const [pm, setPm] = useState(rp);
  useEffect(() => {
    const u = store.subscribe(() => setPm(rp()));
    setPm(rp());
    return u;
  }, [store]);
  const { digitCount, leadingZero, decimalMode } = pm;
  // glowIntensity 经 --sg-glow 由 store 落舞台根,CSS 直接消费

  const [step, setStep] = useState(0);
  const [last, setLast] = useState(() => t("默认态:读数 0042 · 4 位 · 轻辉光", "Default: reading 0042 · 4 digits · soft glow"));
  const [log, setLog] = useState<LogEntryTmp[]>([]);
  const lid = useRef(0);
  const logRef = useRef<HTMLUListElement>(null);

  interface LogEntryTmp { id: number; text: string; kind: "path" | "event" }

  const addL = (text: string, kind: "path" | "event" = "path") => {
    lid.current++;
    setLog(p => [...p.slice(-23), { id: lid.current, text, kind }]);
  };

  useEffect(() => { logRef.current?.scrollTo({ top: logRef.current.scrollHeight }); }, [log]);

  // 确定性序列:f(step) = (step*137+42) mod 10000 —— 零随机,场景是纯函数
  const raw = (step * 137 + 42) % 10000;
  const shown = decimalMode === "one" ? (raw / 10).toFixed(1) : String(raw);
  // 字符序列:整数部分按 digitCount 补位截断(溢出如实截断),one 档末位整数后插 dp+一位小数
  const intStr = decimalMode === "one" ? String(Math.floor(raw / 10)) : String(raw);
  const fracStr = decimalMode === "one" ? String(raw % 10) : "";
  const padded = intStr.padStart(digitCount, "0").slice(-digitCount);
  const chars: string[] = padded.split("");
  if (decimalMode === "one") chars.push(".", fracStr.slice(-1));

  // 前导零:首个非零数字位之前的「0」(blank 档全熄,位框保留)
  let firstSignificant = chars.length - 1;
  for (let i = 0; i < chars.length; i++) {
    if (chars[i] !== "0" && chars[i] !== ".") { firstSignificant = i; break; }
  }

  const sample = () => {
    const next = step + 1;
    const v = (next * 137 + 42) % 10000;
    const s = decimalMode === "one" ? (v / 10).toFixed(1) : String(v);
    setStep(next);
    setLast(t(`采样 ${s} · 即时替换无补间 · ${digitCount} 位`, `Sampled ${s} · instant swap, no tween · ${digitCount} digits`));
    addL(t(`采样 → ${s}(f(${next}))`, `Sample → ${s} (f(${next}))`), "event");
  };

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <style>{css}</style>
      <div className="sg-stage">
        <div className="sg-field">
          <div className="sg-row" role="img" aria-label={t(`读数 ${shown}`, `Reading ${shown}`)}>
            <span className="sg-visually-hidden">{shown}</span>
            {chars.map((ch, i) => {
              if (ch === ".") {
                return (
                  <span key={`dp${i}`} className="sg-dpslot" aria-hidden="true">
                    <span className="sg-dp on" />
                  </span>
                );
              }
              const hidden = leadingZero === "blank" && ch === "0" && i < firstSignificant;
              const on = hidden ? [] : (SEG_MAP[ch] ?? []);
              return (
                <span key={`${i}-${ch}`} className="sg-digit" aria-hidden="true">
                  {(["a", "b", "c", "d", "e", "f", "g"] as const).map(s => (
                    <span key={s} className={`sg-seg sg-${s}${on.includes(s) ? " on" : ""}`} />
                  ))}
                </span>
              );
            })}
          </div>
          <button type="button" className="sg-btn" onClick={sample}>{t("采样下一值", "Sample next value")}</button>
        </div>
        <div className="sg-panel" role="group" aria-label={t("读数条 Readouts", "Readouts")}>
          <p className="sg-panel-title">{t("读数条 Readouts", "Readouts")}</p>
          <ul className="sg-log" ref={logRef}>
            {log.map(l => <li key={l.id} data-kind={l.kind}>{l.text}</li>)}
          </ul>
          <p className="sg-status" role="status">{last}</p>
        </div>
      </div>
    </DemoStage>
  );
}
