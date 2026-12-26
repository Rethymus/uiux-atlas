import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as o}from"./index.DLkBFFtG.js";import{g as E}from"./color.wuk2HjYX.js";import{D as T}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const N=2500,C=`
.vr-field { position: absolute; inset: 0; }
.vr-grid {
  position: absolute;
  left: 50%;
  top: 44%;
  translate: -50% -50%;
  display: grid;
  grid-template-columns: repeat(4, 56px);
  gap: 10px;
}
.vr-tile {
  width: 56px;
  height: 56px;
  border: 0;
  border-radius: 10px;
  background: oklch(0.6 0 0 / 0.45);
  cursor: pointer;
  padding: 0;
}
.vr-tile[data-masked="true"] { background: oklch(0.75 0 0 / 0.4); cursor: default; }
.vr-tile[data-odd="true"][data-cue="color"] { background: oklch(0.58 0.17 300); }
.vr-tile[data-odd="true"][data-cue="shape"] { border-radius: 50%; background: oklch(0.6 0 0 / 0.55); }
.vr-tile[data-odd="true"][data-cue="motion"] { animation: vr-pulse 1.4s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .vr-tile[data-odd="true"][data-cue="motion"] {
    animation: none;
    outline: 3px solid oklch(0.58 0.17 300);
    outline-offset: 2px;
  }
}
@keyframes vr-pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.12); }
}
.vr-status {
  position: absolute;
  left: 12px;
  top: 36px;
  max-width: 34%;
  font-size: 13px;
  font-weight: 650;
  line-height: 1.6;
}
.vr-score {
  position: absolute;
  right: 12px;
  top: 34px;
  width: 168px;
  padding: 10px 12px;
  border: 1px solid oklch(0.5 0 0 / 0.25);
  border-radius: 12px;
  background: color-mix(in srgb, var(--surface) 80%, transparent);
  font-size: 12px;
  line-height: 1.8;
  font-variant-numeric: tabular-nums;
}
.vr-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  max-width: 34%;
  font-size: 11px;
  line-height: 1.5;
  color: var(--text-dim);
}
@media (max-width: 480px) {
  .vr-score { display: none; }
  .vr-grid { grid-template-columns: repeat(4, 48px); }
  .vr-tile { width: 48px; height: 48px; }
}
`;function B({entryId:p,schema:m}){const a=E(p,m),[c,b]=o.useState(()=>a.get("tiles")),[l,k]=o.useState(()=>a.get("cue")),[s,h]=o.useState("idle"),[x,v]=o.useState(-1),[i,f]=o.useState(null),[w,j]=o.useState({color:{ok:0,total:0},shape:{ok:0,total:0},motion:{ok:0,total:0}}),n=o.useRef([]),d=o.useRef(l);d.current=l,o.useEffect(()=>a.subscribe(()=>{b(a.get("tiles")),k(a.get("cue"))}),[a]),o.useEffect(()=>()=>n.current.forEach(r=>window.clearTimeout(r)),[]);const g=()=>{n.current.forEach(t=>window.clearTimeout(t)),n.current=[],f(null),v(Math.floor(Math.random()*c)),h("show");const r=window.setTimeout(()=>h("mask"),N);n.current.push(r)},y=r=>{if(s!=="mask"||i)return;const t=r===x;f({ok:t,at:r}),j(u=>({...u,[d.current]:{ok:u[d.current].ok+(t?1:0),total:u[d.current].total+1}}));const S=window.setTimeout(g,1200);n.current.push(S)};return e.jsx(T,{entryId:p,schema:m,children:e.jsxs("div",{className:"vr-field",children:[e.jsxs("p",{className:"vr-status",children:[s==="idle"&&e.jsxs(e.Fragment,{children:["记住那个「不一样」的块",e.jsx("br",{}),e.jsx("button",{type:"button",onClick:g,style:{marginTop:8,border:0,borderRadius:9,padding:"7px 16px",background:"oklch(0.55 0.13 250)",color:"#fff",cursor:"pointer",fontSize:13},children:"开始一轮 Start"})]}),s==="show"&&"仔细看… Watch closely…",s==="mask"&&!i&&"哪个位置不一样? Which position was different?",i&&e.jsxs("span",{style:{color:i.ok?"var(--ok)":"var(--danger)"},children:[i.ok?"✔ 正确 Correct":"✕ 错了 Wrong"," — 下一轮…"]})]}),e.jsx("div",{className:"vr-grid",style:{gridTemplateColumns:`repeat(${Math.max(2,Math.ceil(c/4))}, 56px)`},role:"group","aria-label":"异类记忆网格 Oddball memory grid",children:Array.from({length:c},(r,t)=>e.jsx("button",{type:"button",className:"vr-tile","data-cue":l,"data-odd":s==="show"&&t===x,"data-masked":s==="mask","aria-label":`位置 ${t+1}`,onClick:()=>y(t)},t))}),e.jsxs("aside",{className:"vr-score","aria-label":"按线索统计 By cue",children:[e.jsx("b",{children:"按线索统计 By cue"}),Object.entries(w).map(([r,t])=>e.jsxs("p",{style:{margin:0},children:[r===l?"▶ ":"",r,": ",t.ok,"/",t.total]},r))]}),e.jsx("p",{className:"vr-hint",children:"展示 2.5 秒后全部遮罩;分别用三种线索各打几轮,对比记忆命中率——与众不同者最容易被记住。 Watch 2.5s, then all mask. Play a few rounds per cue and compare — the different one is remembered."}),e.jsx("style",{children:C})]})})}export{B as default};
