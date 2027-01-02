import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as a}from"./index.DLkBFFtG.js";import{g as T}from"./color.wuk2HjYX.js";import{D as E,d as C}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const M=2500,O=`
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
@media (max-width: 900px) {
  /* V31 窄屏:状态行(含开始按钮)、瓦片网格、统计、说明各占一段,不再互相叠印;
     统计面板恢复显示。
     V32:整块从 ≤480 扩到 ≤900——640 档实测说明文字穿过瓦片网格的左下角。
     481–900 保留内联的列数(repeat(N,56px),默认 4 列)与 56px 瓦片,只改文档流并居中;
     481 以下另由下一块改 48px 自动换列 */
  .vr-field { position: static; width: 100%; display: flex; flex-direction: column; gap: 12px; padding: 12px 4px; }
  .vr-status { position: static; max-width: none; }
  .vr-grid { position: static; translate: none; justify-content: center; }
  .vr-score { position: static; width: auto; }
  .vr-hint { position: static; max-width: none; }
}
@media (max-width: 480px) {
  /* 列数用 !important 盖过内联 repeat(N,56px)(:154),按容器宽自动换列 */
  .vr-grid { grid-template-columns: repeat(auto-fill, 48px) !important; }
  .vr-tile { width: 48px; height: 48px; }
}
`;function I({entryId:m,schema:h,locale:k}){const r=C(k),s=T(m,h),[p,v]=a.useState(()=>s.get("tiles")),[c,w]=a.useState(()=>s.get("cue")),[i,x]=a.useState("idle"),[f,y]=a.useState(-1),[n,g]=a.useState(null),[j,S]=a.useState({color:{ok:0,total:0},shape:{ok:0,total:0},motion:{ok:0,total:0}}),d=a.useRef([]),l=a.useRef(c);l.current=c,a.useEffect(()=>s.subscribe(()=>{v(s.get("tiles")),w(s.get("cue"))}),[s]),a.useEffect(()=>()=>d.current.forEach(o=>window.clearTimeout(o)),[]);const b=()=>{d.current.forEach(e=>window.clearTimeout(e)),d.current=[],g(null),y(Math.floor(Math.random()*p)),x("show");const o=window.setTimeout(()=>x("mask"),M);d.current.push(o)},W=o=>{if(i!=="mask"||n)return;const e=o===f;g({ok:e,at:o}),S(u=>({...u,[l.current]:{ok:u[l.current].ok+(e?1:0),total:u[l.current].total+1}}));const N=window.setTimeout(b,1200);d.current.push(N)};return t.jsx(E,{entryId:m,schema:h,children:t.jsxs("div",{className:"vr-field",children:[t.jsxs("p",{className:"vr-status",children:[i==="idle"&&t.jsxs(t.Fragment,{children:[r("记住那个「不一样」的块","Spot the one that differs"),t.jsx("br",{}),t.jsx("button",{type:"button",onClick:b,style:{marginTop:8,border:0,borderRadius:9,padding:"7px 16px",background:"oklch(0.55 0.13 250)",color:"#fff",cursor:"pointer",fontSize:13},children:r("开始一轮 Start","Start")})]}),i==="show"&&r("仔细看… Watch closely…","Watch closely…"),i==="mask"&&!n&&r("哪个位置不一样? Which position was different?","Which position was different?"),n&&t.jsx("span",{style:{color:n.ok?"var(--ok)":"var(--danger)"},children:r(`${n.ok?"✔ 正确 Correct":"✕ 错了 Wrong"} — 下一轮…`,`${n.ok?"✔ Correct":"✕ Wrong"} — next round…`)})]}),t.jsx("div",{className:"vr-grid",style:{gridTemplateColumns:`repeat(${Math.max(2,Math.ceil(p/4))}, 56px)`},role:"group","aria-label":r("异类记忆网格 Oddball memory grid","Oddball memory grid"),children:Array.from({length:p},(o,e)=>t.jsx("button",{type:"button",className:"vr-tile","data-cue":c,"data-odd":i==="show"&&e===f,"data-masked":i==="mask","aria-label":r(`位置 ${e+1}`,`Position ${e+1}`),onClick:()=>W(e)},e))}),t.jsxs("aside",{className:"vr-score","aria-label":r("按线索统计 By cue","By cue"),children:[t.jsx("b",{children:r("按线索统计 By cue","By cue")}),Object.entries(j).map(([o,e])=>t.jsxs("p",{style:{margin:0},children:[o===c?"▶ ":"",o,": ",e.ok,"/",e.total]},o))]}),t.jsx("p",{className:"vr-hint",children:r("展示 2.5 秒后全部遮罩;分别用三种线索各打几轮,对比记忆命中率——与众不同者最容易被记住。 Watch 2.5s, then all mask. Play a few rounds per cue and compare — the different one is remembered.","Watch 2.5s, then all mask. Play a few rounds per cue and compare — the different one is remembered.")}),t.jsx("style",{children:O})]})})}export{I as default};
