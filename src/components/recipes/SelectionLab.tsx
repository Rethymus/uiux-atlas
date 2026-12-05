import { useState } from "react";

const modes = ["magnetic", "elastic", "liquid"] as const;
type Mode = (typeof modes)[number];

const css = `
.sl-recipe { display: grid; gap: 16px; }
.sl-tabs { display: grid; grid-template-columns: repeat(3,1fr); gap: 4px; padding: 4px; border: 1px solid var(--border); border-radius: var(--radius-m); background: var(--bg-elev); }
.sl-tabs button { min-height: 44px; border: 0; border-radius: var(--radius-s); background: transparent; color: var(--text-dim); font: 500 var(--step--1)/1 var(--font-sans); cursor: pointer; }
.sl-tabs button[aria-pressed="true"] { background: var(--seg-thumb); color: var(--text); }
.sl-tabs button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.sl-body { display: grid; grid-template-columns: minmax(0,.36fr) minmax(0,.64fr); gap: 16px; }
.sl-controls { display: grid; align-content: start; gap: 14px; padding: 18px; border: 1px solid var(--border); border-radius: var(--radius-l); background: var(--surface); }
.sl-controls label { color: var(--text-dim); font-size: var(--step--1); }
.sl-controls input[type="range"] { width: 100%; min-height: 44px; accent-color: var(--accent); }
.sl-controls input[type="number"] { width: 76px; min-height: 44px; border: 1px solid var(--border-strong); border-radius: var(--radius-s); background: var(--bg-elev); color: var(--text); text-align: center; }
.sl-stage { position: relative; min-height: 300px; overflow: hidden; border: 1px solid var(--border); border-radius: var(--radius-xl); background: var(--bg-elev); }
.sl-cards { position: absolute; inset: 54px 22px; display: grid; grid-template-columns: repeat(3,1fr); gap: 12px; align-items: center; }
.sl-card { display: grid; align-content: end; min-height: 170px; padding: 16px; border: 1px solid var(--border-strong); border-radius: 18px; background: var(--surface); transition: transform 200ms cubic-bezier(.2,0,0,1), border-radius 200ms cubic-bezier(.2,0,0,1); }
.sl-card[data-active="true"] { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 10%, var(--surface)); }
.sl-card b { font-size: var(--step-1); }
.sl-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.sl-actions button { min-height: 44px; padding: 0 14px; border: 1px solid var(--border-strong); border-radius: 999px; background: var(--surface); color: var(--text); cursor: pointer; }
.sl-actions .sl-primary { border-color: transparent; background: var(--accent); color: var(--bg); }
.sl-status { min-height: 20px; margin: 0; color: var(--text-faint); font: 500 var(--step--1)/1.4 var(--font-mono); }
@media (max-width: 900px) { .sl-body { grid-template-columns: 1fr; } }
@media (max-width: 640px) { .sl-cards { inset: 48px 12px; gap: 6px; } .sl-card { min-height: 140px; padding: 10px; } }
@media (prefers-reduced-motion: reduce) { .sl-card { transition: none !important; } }
`;

export default function SelectionLab() {
  const [mode, setMode] = useState<Mode>("magnetic");
  const [force, setForce] = useState(56);
  const [status, setStatus] = useState("magnetic · 56");
  const select = (next: Mode) => { setMode(next); setStatus(`${next} · ${force}`); };
  const change = (value: number) => { const v = Math.max(0, Math.min(100, value)); setForce(v); setStatus(`${mode} · ${v}`); };
  const pour = (event: React.MouseEvent<HTMLButtonElement>) => {
    window.dispatchEvent(new CustomEvent("atlas:theme-toggle", { detail: { origin: event.currentTarget } }));
  };
  return (
    <div className="sl-recipe">
      <div className="sl-tabs" role="group" aria-label="Selection mode">
        {modes.map((m) => <button key={m} type="button" aria-pressed={mode === m} onClick={() => select(m)}>{m}</button>)}
      </div>
      <div className="sl-body">
        <div className="sl-controls">
          <label htmlFor="sl-force">Feedback force</label>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <input id="sl-force" type="range" min="0" max="100" value={force} onChange={(e) => change(Number(e.target.value))} />
            <input type="number" min="0" max="100" value={force} aria-label="Feedback force value" onChange={(e) => change(Number(e.target.value))} />
          </div>
          <div className="sl-actions"><button className="sl-primary" type="button" onClick={pour}>Pour theme</button></div>
          <p className="sl-status" role="status">{status}</p>
        </div>
        <div className="sl-stage" aria-hidden="true">
          <div className="sl-cards">
            {modes.map((m, i) => {
              const active = m === mode;
              const f = force / 100;
              const x = active ? 0 : (i - modes.indexOf(mode)) * 8 * f;
              const y = active ? -10 * f : 2 * f;
              const radius = 18 + (active ? 10 * f : 0);
              return <span key={m} className="sl-card" data-active={active} style={{ transform: `translate(${x}px,${y}px)`, borderRadius: radius }}><b>{m}</b></span>;
            })}
          </div>
        </div>
      </div>
      <style>{css}</style>
    </div>
  );
}
