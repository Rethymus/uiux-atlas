import{j as r}from"./jsx-runtime.D_zvdyIk.js";import{r as s}from"./index.DLkBFFtG.js";import{g as A}from"./color.wuk2HjYX.js";import{D as M,d as N}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const d=2,P=`
.sv-scene { position: absolute; inset: 0; display: flex; flex-direction: column; padding: 48px 16px 16px; gap: 10px; } /* V26 顶部安全区:左上角是铭牌(.stage-plate,下缘 40px),内容从 48px 起排 */
.sv-split {
  flex: 1;
  min-height: 0;
  display: flex;
  border: 1px solid color-mix(in srgb, currentColor 22%, transparent);
  border-radius: 12px;
  overflow: hidden;
  background: color-mix(in srgb, currentColor 4%, transparent);
}
.sv-pane-left {
  width: var(--sv-start, 40%);
  min-width: var(--sv-min, 20%);
  flex: none;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px;
  overflow: hidden;
  transition: width 0.15s ease;
}
.sv-divider {
  flex: none;
  width: 10px;
  cursor: ew-resize;
  touch-action: none;
  border: 0;
  padding: 0;
  position: relative;
  background: color-mix(in srgb, currentColor 8%, transparent);
}
.sv-divider::after {
  content: "";
  position: absolute;
  inset: 0 3px;
  border-left: 1px dotted color-mix(in srgb, currentColor 45%, transparent);
  border-right: 1px dotted color-mix(in srgb, currentColor 45%, transparent);
}
.sv-divider:hover, .sv-divider[data-dragging="true"] { background: color-mix(in srgb, currentColor 16%, transparent); }
.sv-divider:focus-visible { outline: 2px solid oklch(0.62 0.15 250); outline-offset: -2px; }
.sv-pane-right {
  flex: 1;
  min-width: 0;
  container-type: inline-size;
  container-name: sv-card;
  padding: 12px;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  overflow: hidden;
}
.sv-card {
  width: 100%;
  display: flex;
  flex-direction: row;
  gap: 10px;
  padding: 12px;
  border: 1px solid color-mix(in srgb, currentColor 25%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, currentColor 7%, transparent);
}
.sv-card-media {
  flex: none;
  width: 56px;
  height: 56px;
  border-radius: 8px;
  background: linear-gradient(135deg, oklch(0.68 0.16 250 / 0.9), oklch(0.72 0.18 160 / 0.85));
}
.sv-card h4 { margin: 0 0 4px; font-size: 14px; line-height: 1.3; }
.sv-card p { margin: 0; font-size: 12px; line-height: 1.5; opacity: 0.75; }
/* 容器查询联动:右栏过窄(≤ 280px)时卡片翻纵排——查询条件必须是字面量 */
@container sv-card (max-width: 280px) {
  .sv-card { flex-direction: column; }
  .sv-card-media { width: 100%; height: 44px; }
}
.sv-file {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 8px;
  border-radius: 7px;
  font-size: 12px;
  white-space: nowrap;
  overflow: hidden;
  color: inherit;
  border: 0;
  background: transparent;
  cursor: pointer;
  text-align: start;
}
.sv-file[aria-current="true"] { background: color-mix(in srgb, currentColor 12%, transparent); font-weight: 600; }
.sv-file:hover { background: color-mix(in srgb, currentColor 9%, transparent); }
.sv-file-dot { flex: none; width: 8px; height: 8px; border-radius: 3px; }
.sv-readout {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
  align-items: center;
  font-size: 12px;
  opacity: 0.8;
  font-variant-numeric: tabular-nums;
}
.sv-readout strong { font-weight: 650; }
.sv-hint { font-size: 11px; color: var(--text-dim); margin: 0; }
@media (max-width: 480px) {
  .sv-split { flex-direction: column; }
  .sv-pane-left { width: 100% !important; min-height: 0; }
  .sv-divider { width: auto; height: 10px; cursor: ns-resize; }
  .sv-divider::after {
    inset: 3px 0;
    border-left: 0;
    border-right: 0;
    border-top: 1px dotted color-mix(in srgb, currentColor 45%, transparent);
    border-bottom: 1px dotted color-mix(in srgb, currentColor 45%, transparent);
  }
  .sv-pane-right { container-type: inline-size; }
}
@media (prefers-reduced-motion: reduce) {
  .sv-pane-left { transition: none; }
}
`,K=[{id:"api.ts",color:"oklch(0.68 0.16 250)",note:"24 KB"},{id:"store.ts",color:"oklch(0.68 0.18 160)",note:"4 KB"},{id:"panel.tsx",color:"oklch(0.74 0.14 85)",note:"12 KB"},{id:"styles.css",color:"oklch(0.66 0.17 300)",note:"9 KB"},{id:"README.md",color:"oklch(0.6 0.05 260)",note:"2 KB"}];function O({entryId:p,schema:x,locale:b}){const n=N(b),t=A(p,x),[a,w]=s.useState(()=>t.get("startSize")),[o,j]=s.useState(()=>t.get("minSize")),[l,u]=s.useState(!1),[h,k]=s.useState("api.ts"),[y,z]=s.useState(0),g=s.useRef(null),f=s.useRef(null);s.useEffect(()=>t.subscribe(()=>{w(t.get("startSize")),j(t.get("minSize"))}),[t]),s.useEffect(()=>{const e=f.current;if(!e)return;const i=new ResizeObserver(C=>{for(const E of C)z(Math.round(E.contentRect.width))});return i.observe(e),()=>i.disconnect()},[]);const c=e=>Math.min(100-o,Math.max(o,e)),v=e=>{const i=g.current?.getBoundingClientRect();!i||i.width===0||t.set("startSize",c((e-i.left)/i.width*100))},S=e=>{e.preventDefault(),e.currentTarget.setPointerCapture(e.pointerId),u(!0),v(e.clientX)},D=e=>{l&&v(e.clientX)},m=e=>{l&&(u(!1),e.currentTarget.releasePointerCapture(e.pointerId))},R=e=>{const i=e.shiftKey?d*3:d;e.key==="ArrowLeft"?(e.preventDefault(),t.set("startSize",c(a-i))):e.key==="ArrowRight"?(e.preventDefault(),t.set("startSize",c(a+i))):e.key==="Home"?(e.preventDefault(),t.set("startSize",o)):e.key==="End"&&(e.preventDefault(),t.set("startSize",100-o))};return r.jsxs(M,{entryId:p,schema:x,children:[r.jsxs("div",{className:"sv-scene",children:[r.jsxs("div",{className:"sv-split",ref:g,children:[r.jsx("div",{className:"sv-pane-left",role:"group","aria-label":n("文件树 File tree","File tree"),children:K.map(e=>r.jsxs("button",{type:"button",className:"sv-file","aria-current":h===e.id,onClick:()=>k(e.id),children:[r.jsx("span",{className:"sv-file-dot",style:{background:e.color},"aria-hidden":"true"}),r.jsx("span",{children:e.id}),r.jsx("span",{style:{marginLeft:"auto",opacity:.75,fontSize:11},children:e.note})]},e.id))}),r.jsx("button",{type:"button",className:"sv-divider",role:"separator","aria-orientation":"vertical","aria-label":n("调整左右栏宽度 Resize panes","Resize panes"),"aria-valuemin":o,"aria-valuemax":100-o,"aria-valuenow":Math.round(a),"data-dragging":l,title:n("拖拽调整 / 方向键微调 / 双击复位","Drag to resize / arrow keys to fine-tune / double-click to reset"),onPointerDown:S,onPointerMove:D,onPointerUp:m,onPointerCancel:m,onKeyDown:R,onDoubleClick:()=>t.reset()}),r.jsx("div",{className:"sv-pane-right",ref:f,children:r.jsxs("div",{className:"sv-card",children:[r.jsx("div",{className:"sv-card-media","aria-hidden":"true"}),r.jsxs("div",{children:[r.jsx("h4",{children:h}),r.jsx("p",{children:n("拖动分隔条:栏宽过了 280px 容器断点,这张卡会在横排/纵排之间翻转——分栏与容器查询联动。","Drag the divider: past the 280px container breakpoint the card flips between row and column — split panes wired to container queries.")})]})]})})]}),r.jsxs("p",{className:"sv-readout",children:[r.jsxs("span",{children:[n("左栏 ","Left "),r.jsxs("strong",{children:[Math.round(a),"%"]})]}),r.jsxs("span",{children:[n("下限 ","Min "),r.jsxs("strong",{children:[o,"%"]})]}),r.jsxs("span",{children:[n("右栏实测 ","Right measured "),r.jsxs("strong",{children:[y,"px"]})]}),r.jsx("span",{"aria-hidden":"true",children:"·"}),r.jsx("span",{children:n(`方向键 ±${d}%(Shift ×3)/ Home·End 到夹紧极限 / 双击复位`,`Arrow keys ±${d}% (Shift ×3) / Home·End clamp / double-click resets`)})]}),r.jsx("p",{className:"sv-hint",children:n("ARIA separator 语义取自 react-resizable-panels README(调研 05§8);卡内 280px 断点为演示基准值,未证实。","ARIA separator semantics from the react-resizable-panels README; the in-card 280px breakpoint is a demo baseline, unverified.")})]}),r.jsx("style",{children:P})]})}export{O as default};
