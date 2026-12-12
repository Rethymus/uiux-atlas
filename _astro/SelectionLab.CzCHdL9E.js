import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as n}from"./index.DLkBFFtG.js";const d=["magnetic","elastic","liquid"],f=`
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
`;function k(){const[a,p]=n.useState("magnetic"),[s,u]=n.useState(56),[x,l]=n.useState("magnetic · 56"),b=r=>{p(r),l(`${r} · ${s}`)},c=r=>{const t=Math.max(0,Math.min(100,r));u(t),l(`${a} · ${t}`)},m=r=>{window.dispatchEvent(new CustomEvent("atlas:theme-toggle",{detail:{origin:r.currentTarget}}))};return e.jsxs("div",{className:"sl-recipe",children:[e.jsx("div",{className:"sl-tabs",role:"group","aria-label":"Selection mode",children:d.map(r=>e.jsx("button",{type:"button","aria-pressed":a===r,onClick:()=>b(r),children:r},r))}),e.jsxs("div",{className:"sl-body",children:[e.jsxs("div",{className:"sl-controls",children:[e.jsx("label",{htmlFor:"sl-force",children:"Feedback force"}),e.jsxs("div",{style:{display:"flex",gap:12,alignItems:"center"},children:[e.jsx("input",{id:"sl-force",type:"range",min:"0",max:"100",value:s,onChange:r=>c(Number(r.target.value))}),e.jsx("input",{type:"number",min:"0",max:"100",value:s,"aria-label":"Feedback force value",onChange:r=>c(Number(r.target.value))})]}),e.jsx("div",{className:"sl-actions",children:e.jsx("button",{className:"sl-primary",type:"button",onClick:m,children:"Pour theme"})}),e.jsx("p",{className:"sl-status",role:"status",children:x})]}),e.jsx("div",{className:"sl-stage","aria-hidden":"true",children:e.jsx("div",{className:"sl-cards",children:d.map((r,t)=>{const i=r===a,o=s/100,g=i?0:(t-d.indexOf(a))*8*o,v=i?-10*o:2*o,h=18+(i?10*o:0);return e.jsx("span",{className:"sl-card","data-active":i,style:{transform:`translate(${g}px,${v}px)`,borderRadius:h},children:e.jsx("b",{children:r})},r)})})})]}),e.jsx("style",{children:f})]})}export{k as default};
