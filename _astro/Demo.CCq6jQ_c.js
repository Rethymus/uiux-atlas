import{j as n}from"./jsx-runtime.D_zvdyIk.js";import{r as s}from"./index.DLkBFFtG.js";import{g as B}from"./color.wuk2HjYX.js";import{D as G,d as U}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const $=6,H=["linear-gradient(135deg, oklch(0.68 0.13 250), oklch(0.5 0.15 262))","linear-gradient(135deg, oklch(0.72 0.13 165), oklch(0.52 0.14 172))","linear-gradient(135deg, oklch(0.74 0.13 60), oklch(0.56 0.15 48))","linear-gradient(135deg, oklch(0.66 0.14 305), oklch(0.5 0.15 318))","linear-gradient(135deg, oklch(0.7 0.13 12), oklch(0.52 0.15 22))","linear-gradient(135deg, oklch(0.68 0.12 200), oklch(0.5 0.13 212))"],J=a=>({idle:a("待命 idle","Idle"),first:a("① First 记录初态","① First: capture"),last:a("② Last 到达终态","② Last: new layout"),invert:a("③ Invert 反向抵消","③ Invert: offset"),play:a("④ Play 播放归零","④ Play: settle"),done:a("完成 done","Done")}),K=`
.demo-stage {
  --flip-duration: 350ms;
  --flip-ease: cubic-bezier(0.2, 0.7, 0.3, 1);
}
.ft-stage { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 10px; padding: 18px 20px; overflow: hidden; }
.ft-grid {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-auto-rows: 1fr;
  gap: 10px;
}
.ft-tile {
  position: relative;
  border: 0;
  border-radius: 12px;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.02em;
  cursor: pointer;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.18);
}
.ft-tile[data-hero="true"] { grid-column: span 2; }
.ft-tile:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.ft-readout {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 10px;
  font-size: 12px;
  color: var(--text-dim);
}
.ft-chip {
  padding: 2px 10px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface);
  font-variant-numeric: tabular-nums;
}
.ft-chip-accent { border-color: var(--accent); color: var(--accent); }
.ft-actions { display: flex; align-items: center; gap: 10px; }
.ft-btn {
  border: 1px solid var(--border);
  border-radius: 999px;
  padding: 6px 16px;
  font-size: 12px;
  cursor: pointer;
  color: var(--text);
  background: transparent;
}
.ft-btn:disabled { opacity: 0.45; cursor: not-allowed; }
.ft-btn:not(:disabled):hover { border-color: var(--accent); color: var(--accent); }
.ft-hint { margin: 0; font-size: 12px; color: var(--text-faint); line-height: 1.5; }
`;function ee({entryId:a,schema:L,locale:z}){const f=U(z),C=J(f),p=B(a,L),[m,A]=s.useState(()=>p.get("mode")),[u,x]=s.useState(()=>Array.from({length:$},(e,t)=>t)),[N,P]=s.useState(null),[o,i]=s.useState("idle"),[h,g]=s.useState(null),[y,D]=s.useState(!1),c=s.useRef(new Map),b=s.useRef(new Map),v=s.useRef(new Map),k=s.useRef(m);k.current=m;const w=s.useRef(y);w.current=y;const R=s.useRef(u);R.current=u;const l=s.useRef(N);l.current=N,s.useEffect(()=>p.subscribe(()=>{A(p.get("mode"))}),[p]),s.useEffect(()=>{const e=window.matchMedia("(prefers-reduced-motion: reduce)"),t=()=>D(e.matches);return t(),e.addEventListener("change",t),()=>e.removeEventListener("change",t)},[]);const E=e=>{e.current.clear();for(const[t,r]of c.current)e.current.set(t,r.getBoundingClientRect())},F=()=>{for(const[e,t]of c.current){const r=b.current.get(e),d=v.current.get(e);if(!r||!d)continue;const I=r.left-d.left,S=r.top-d.top,M=d.width===0?1:r.width/d.width;t.style.transition="none",t.style.transformOrigin="top left",t.style.transform=I===0&&S===0&&M===1?"":`translate(${I}px, ${S}px) scale(${M})`}},j=s.useRef(()=>{});j.current=()=>{for(const[,r]of c.current)r.style.transition=w.current?"none":"transform var(--flip-duration, 350ms) var(--flip-ease, cubic-bezier(0.2, 0.7, 0.3, 1))",r.style.transform="";i("play");const e=c.current.get(R.current[0]);if(!e||w.current){i("done");return}const t=r=>{r.propertyName==="transform"&&(e.removeEventListener("transitionend",t),e.style.transition="",i("done"))};e.addEventListener("transitionend",t)},s.useLayoutEffect(()=>{if(o!=="last"||!l.current)return;E(v);const e=l.current[0],t=b.current.get(e),r=v.current.get(e);t&&r&&g({dx:Math.round((t.left-r.left)*10)/10,dy:Math.round((t.top-r.top)*10)/10,scale:r.width===0?1:Math.round(t.width/r.width*1e3)/1e3}),k.current==="auto"&&(F(),i("invert"),requestAnimationFrame(()=>requestAnimationFrame(()=>j.current())))},[o]);const T=e=>{if(o!=="idle"&&o!=="done")return;const t=R.current;if(t[0]===e)return;E(b);const r=[e,...t.filter(d=>d!==e)];g(null),P(r),l.current=r,k.current==="step"?i("first"):(x(r),i("last"))},_=()=>{if(o==="first"&&l.current){x(l.current),i("last");return}if(o==="last"){F(),i("invert");return}o==="invert"&&j.current()},q=()=>{for(const[,e]of c.current)e.style.transition="none",e.style.transform="";x(Array.from({length:$},(e,t)=>t)),P(null),l.current=null,g(null),i("idle")},O=u[0];return n.jsxs(G,{entryId:a,schema:L,children:[n.jsxs("div",{className:"ft-stage",children:[n.jsx("div",{className:"ft-grid",children:u.map(e=>n.jsx("button",{type:"button",ref:t=>{t?c.current.set(e,t):c.current.delete(e)},className:"ft-tile","data-hero":e===O?"true":void 0,style:{background:H[e]},onClick:()=>T(e),"aria-label":f(`卡片 ${e+1}:移到首位并放大 / tile ${e+1}: move to front and enlarge`,`tile ${e+1}: move to front and enlarge`),children:`#${e+1}`},e))}),n.jsxs("div",{className:"ft-readout",children:[n.jsx("span",{className:"ft-chip ft-chip-accent",children:C[o]}),h&&n.jsxs(n.Fragment,{children:[n.jsxs("span",{className:"ft-chip",children:["dx ",h.dx," px"]}),n.jsxs("span",{className:"ft-chip",children:["dy ",h.dy," px"]}),n.jsxs("span",{className:"ft-chip",children:["scale ",h.scale]})]}),y&&n.jsx("span",{className:"ft-chip",children:f("reduced-motion: 跳过 Play 直出终态 / Play skipped","reduced-motion: Play skipped")})]}),n.jsxs("div",{className:"ft-actions",children:[m==="step"?n.jsx("button",{type:"button",className:"ft-btn",onClick:_,disabled:o==="idle"||o==="done"||o==="play",children:f("下一步 Step","Step")}):null,n.jsx("button",{type:"button",className:"ft-btn",onClick:q,disabled:o==="first"||o==="last"||o==="invert",children:f("重置 Reset","Reset")})]}),n.jsx("p",{className:"ft-hint",children:f("点击任意卡片 = FLIP 重排(它移到首位并放大,其余让位);step 模式用「下一步」逐阶段走 First→Last→Invert→Play,读数是主卡的反算值 dx = 初态.left − 终态.left、scale = 初态宽 ÷ 终态宽 / click any tile to FLIP-reorder (it moves to the front and enlarges); in step mode walk First→Last→Invert→Play one phase per click — the readout shows the hero's dx, dy and scale.","Click any tile to FLIP-reorder (it moves to the front and enlarges); in step mode walk First→Last→Invert→Play one phase per click — the readout shows the hero's dx, dy and scale.")})]}),n.jsx("style",{children:K})]})}export{ee as default};
