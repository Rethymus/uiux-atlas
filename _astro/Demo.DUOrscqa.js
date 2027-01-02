import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as o}from"./index.DLkBFFtG.js";import{D as k,d as E}from"./DemoStage.Dx5wmvI7.js";import{g as w}from"./color.wuk2HjYX.js";import"./shareLink.m3Dz0cQV.js";import"./platform-capabilities.B_ZGtmfQ.js";const S=s=>[s("收件箱 Inbox","Inbox"),s("日程 Calendar","Calendar"),s("备忘 Notes","Notes"),s("待办 Tasks","Tasks"),s("归档 Archive","Archive")],g={up:"translateY(14px)",down:"translateY(-14px)",left:"translateX(14px)",right:"translateX(-14px)",fade:"none"},C=`
.ch-scene { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 10px; padding: 14px; }
.ch-stage {
  position: relative; flex: 1; min-height: 0; overflow: hidden;
  border: 1px solid var(--border); border-radius: 12px;
  background: color-mix(in srgb, var(--accent) 5%, var(--surface));
  display: flex; align-items: center; justify-content: center;
}
.ch-list { display: flex; flex-direction: column; gap: 8px; width: min(320px, calc(100% - 32px)); }
.ch-item {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 14px; border-radius: 10px;
  border: 1px solid var(--border); background: var(--surface);
  box-shadow: 0 2px 8px rgb(0 0 0 / 0.08);
}
.ch-dot { width: 8px; height: 8px; border-radius: 999px; background: color-mix(in srgb, var(--accent) 70%, transparent); }
.ch-item span { font-size: 13px; }
.ch-in { animation: ch-enter var(--ch-dur, 250ms) cubic-bezier(0, 0, 0, 1) both; }
.ch-out { animation: ch-exit var(--ch-dur, 200ms) cubic-bezier(0.3, 0, 1, 1) both; }
@keyframes ch-enter {
  from { opacity: 0; transform: var(--ch-from); }
  to { opacity: 1; transform: none; }
}
@keyframes ch-exit {
  from { opacity: 1; transform: none; }
  to { opacity: 0; transform: var(--ch-from); }
}
.ch-scene[data-reduced="true"] .ch-item { --ch-from: none; }
.ch-readout { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; font-size: 12px; color: var(--text-dim); }
.ch-chip {
  padding: 2px 10px; border-radius: 999px; border: 1px solid var(--border);
  background: var(--surface); font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-variant-numeric: tabular-nums;
}
.ch-chip-official { border-color: color-mix(in srgb, var(--accent) 55%, var(--border)); color: var(--accent); }
.ch-btn {
  border: 1px solid var(--border); border-radius: 999px; padding: 4px 13px;
  font-size: 12px; cursor: pointer; background: var(--surface); color: inherit;
}
`;function P({entryId:s,schema:l,locale:b}){const t=E(b),n=w(s,l),p=()=>({stagger:n.get("stagger"),direction:n.get("direction")}),[c,v]=o.useState(p),[i,h]=o.useState("in"),[y,m]=o.useState(0),[x,j]=o.useState(!1);o.useEffect(()=>n.subscribe(()=>{v(p()),h("in"),m(r=>r+1)}),[n]),o.useEffect(()=>{const r=window.matchMedia("(prefers-reduced-motion: reduce)"),a=()=>j(r.matches);return a(),r.addEventListener("change",a),()=>r.removeEventListener("change",a)},[]);const u=S(t),d=u.length,N=c.stagger*(d-1),f=r=>{h(r),m(a=>a+1)};return e.jsx(k,{entryId:s,schema:l,children:e.jsxs("div",{className:"ch-scene","data-reduced":x,children:[e.jsx("div",{className:"ch-stage",children:e.jsx("ul",{className:"ch-list","aria-label":t("编排演示列表 Choreography demo list","Choreography demo list"),children:u.map((r,a)=>e.jsxs("li",{className:`ch-item ${i==="in"?"ch-in":"ch-out"}`,style:{"--ch-from":g[c.direction]??g.up,"--ch-dur":i==="in"?"250ms":"200ms",animationDelay:`${(i==="in"?a:d-1-a)*c.stagger}ms`},children:[e.jsx("span",{className:"ch-dot","aria-hidden":"true"}),e.jsx("span",{children:r})]},`${i}-${y}-${a}`))})}),e.jsxs("div",{className:"ch-readout",children:[e.jsx("button",{type:"button",className:"ch-btn",onClick:()=>f("in"),children:t("播放入场 Enter","Enter")}),e.jsx("button",{type:"button",className:"ch-btn",onClick:()=>f("out"),children:t("播放退场 Exit","Exit")}),e.jsxs("span",{className:"ch-chip",children:["delay = i × ",c.stagger,"ms"]}),e.jsxs("span",{className:"ch-chip",children:["spread = ",c.stagger," × ",d-1," = ",N,"ms"]}),e.jsx("span",{className:"ch-chip ch-chip-official",children:t("入 250ms std-decel / 出 200ms std-accel(官方配对)","In 250ms std-decel / out 200ms std-accel (official pairing)")}),e.jsxs("span",{className:"ch-chip",children:["direction: ",c.direction]}),x&&e.jsx("span",{className:"ch-chip",children:t("reduced-motion: 纯 opacity 交错淡入 / opacity-only stagger","reduced-motion: opacity-only stagger")})]}),e.jsx("style",{children:C})]})})}export{P as default};
