import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as a}from"./index.DLkBFFtG.js";import{g as y}from"./color.wuk2HjYX.js";import{D as j,d as N}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const h="Weight you can feel",E=(n,o)=>{const c=n.split(" ");let r=0;return o==="words"?c.map(t=>[{text:t,index:r++}]):c.map(t=>[...t].map(l=>({text:l,index:r++})))},S=`
.demo-stage {
  --kinetic-rise: 600ms;
  --k-wght: 400;
  transition: --k-wght 0.5s;  /* 注册轴的过渡时长取补研 12§6 片段(transition --wght .5s) */
}
@property --k-wght {
  syntax: "<number>";
  inherits: true;
  initial-value: 400;
}
.kt-stage { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 12px; padding: 18px 20px; overflow: hidden; }
.kt-headline {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  align-content: center;
  gap: 0 0.3em;
  font-family: "Inter Variable", system-ui, sans-serif;
  font-size: clamp(30px, 6vw, 52px);
  line-height: 1.25;
  color: var(--text);
  font-variation-settings: "wght" var(--k-wght);
}
.kt-unit-mask { display: inline-block; overflow: hidden; padding-bottom: 0.08em; margin-bottom: -0.08em; }
.kt-unit {
  display: inline-block;
  animation: kt-rise var(--kinetic-rise, 600ms) cubic-bezier(0.2, 0.7, 0.3, 1) both;
}
@keyframes kt-rise {
  from { transform: translateY(110%); opacity: 0; }
  to   { transform: translateY(0); opacity: 1; }
}
.kt-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 12px; color: var(--text-dim); }
.kt-btn {
  border: 1px solid var(--border);
  border-radius: 999px;
  padding: 5px 16px;
  font-size: 12px;
  cursor: pointer;
  color: var(--text);
  background: transparent;
}
.kt-btn:hover { border-color: var(--accent); color: var(--accent); }
.kt-chip {
  padding: 2px 10px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface);
  font-variant-numeric: tabular-nums;
}
.kt-chip-accent { border-color: var(--accent); color: var(--accent); }
.kt-hint { margin: 0; font-size: 12px; color: var(--text-faint); line-height: 1.5; }
@media (prefers-reduced-motion: reduce) {
  .kt-unit { animation: none; }
  .demo-stage { transition: none; }
}
`;function M({entryId:n,schema:o,locale:c}){const r=N(c),t=y(n,o),[l,m]=a.useState(()=>t.get("stagger")),[d,g]=a.useState(()=>t.get("reveal")),[x,u]=a.useState(()=>t.get("wght")),[f,b]=a.useState(0),[k,v]=a.useState(!1);a.useEffect(()=>t.subscribe(()=>{m(t.get("stagger")),g(t.get("reveal")),u(t.get("wght"))}),[t]),a.useEffect(()=>{const s=window.matchMedia("(prefers-reduced-motion: reduce)"),i=()=>v(s.matches);return i(),s.addEventListener("change",i),()=>s.removeEventListener("change",i)},[]);const w=a.useMemo(()=>E(h,d),[d]);return e.jsxs(j,{entryId:n,schema:o,children:[e.jsxs("div",{className:"kt-stage",children:[e.jsx("h2",{className:"kt-headline","aria-label":h,children:w.map((s,i)=>e.jsx("span",{"aria-hidden":"true",className:"kt-word",style:{whiteSpace:"nowrap",display:"inline-flex"},children:s.map(p=>e.jsx("span",{className:"kt-unit-mask",children:e.jsx("span",{className:"kt-unit",style:{animationDelay:`${p.index*l}ms`},children:p.text})},p.index))},i))},f),e.jsxs("div",{className:"kt-toolbar",children:[e.jsx("button",{type:"button",className:"kt-btn",onClick:()=>b(s=>s+1),children:r("重播 Replay","Replay")}),e.jsxs("span",{className:"kt-chip",children:["wght → ",x]}),e.jsxs("span",{className:"kt-chip",children:["stagger ",l,"ms · rise 600ms · ",d]}),e.jsx("span",{className:"kt-chip kt-chip-accent",children:r("Inter Variable wght 轴 / wght axis","Inter Variable wght axis")}),k&&e.jsx("span",{className:"kt-chip",children:r("reduced-motion: 揭示与轴过渡关闭 / rise & axis transition off","reduced-motion: rise & axis transition off")})]}),e.jsx("p",{className:"kt-hint",children:r("拖动 wght 参数:标题字重经注册轴变量以 0.5s 平滑过渡(字体为打包的 Inter Variable);「重播」重跑逐字上升——每个字符在 overflow hidden 的 mask 里从下方升起,间隔按 stagger 交错 / drag the wght param and the headline weight glides over 0.5s on the registered axis (bundled Inter Variable); Replay re-runs the per-character rise — each char climbs out of an overflow-hidden mask, staggered by the interval.","Drag the wght param and the headline weight glides over 0.5s on the registered axis (bundled Inter Variable); Replay re-runs the per-character rise — each char climbs out of an overflow-hidden mask, staggered by the interval.")})]}),e.jsx("style",{children:S})]})}export{M as default};
