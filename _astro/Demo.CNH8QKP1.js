import{j as o}from"./jsx-runtime.D_zvdyIk.js";import{r as n}from"./index.DLkBFFtG.js";import{g as _}from"./color.wuk2HjYX.js";import{D as G}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const l=[{h:46,tone:0},{h:88,tone:1},{h:30,tone:2},{h:120,tone:0},{h:64,tone:3},{h:40,tone:1},{h:96,tone:4},{h:28,tone:2},{h:150,tone:0},{h:54,tone:5},{h:36,tone:1},{h:110,tone:2},{h:44,tone:3},{h:72,tone:0},{h:26,tone:4},{h:130,tone:1},{h:58,tone:5},{h:34,tone:2},{h:92,tone:3},{h:48,tone:0},{h:140,tone:4},{h:62,tone:1},{h:30,tone:5},{h:84,tone:2}],A=["#3d6fd6","#3fae6a","#d6a53d","#d66060","#8b5fd0","#3db2c4"],H=8,y=14,q=l.reduce((x,g)=>x+g.h,0)+H*(l.length-1)+y*2,J=`
.mm-stage {
  position: absolute;
  inset: 0;
  display: flex;
  gap: 12px;
  padding: 14px 16px;
}
.mm-doc-wrap {
  position: relative;
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.mm-doc {
  position: relative;
  flex: 1;
  overflow-y: auto;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--bg-raised);
  padding: 14px;
  scrollbar-width: thin;
}
.mm-doc:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
.mm-para {
  border-radius: 5px;
  margin-bottom: 8px;
  opacity: 0.92;
}
.mm-doc-hint {
  margin: 0;
  font-size: 12px;
  color: var(--text-mute);
}
.mm-rail {
  position: relative;
  width: var(--mm-width, 56px);
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg-raised);
  overflow: hidden;
  cursor: pointer;
  touch-action: none;
  user-select: none;
}
.mm-thumb {
  position: absolute;
  inset: 0;
  opacity: var(--mm-opacity, 0.85);
  pointer-events: none;
}
.mm-thumb .blk {
  position: absolute;
  left: 12%;
  width: 76%;
  border-radius: 2px;
}
.mm-thumb.lines .blk {
  border-radius: 0;
}
.mm-viewport {
  position: absolute;
  left: 0;
  width: 100%;
  pointer-events: none;
}
.mm-viewport[data-style="fill"] {
  background: color-mix(in srgb, var(--accent) 24%, transparent);
  border-left: 2.5px solid var(--accent);
  border-right: 2.5px solid var(--accent);
}
.mm-viewport[data-style="outline"] {
  border: 1.5px solid var(--accent);
}
.mm-panel {
  flex: 0 0 300px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--bg-raised);
  padding: 12px 14px;
  overflow: hidden;
}
.mm-panel-title {
  margin: 0;
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-mute);
}
.mm-log {
  margin: 0;
  padding: 0;
  list-style: none;
  overflow-y: auto;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.mm-log li {
  font-size: 12px;
  line-height: 1.5;
  color: var(--text-soft);
  font-variant-numeric: tabular-nums;
}
.mm-status {
  margin: 0;
  font-size: 12px;
  color: var(--text);
  border-top: 1px solid var(--border);
  padding-top: 8px;
}
/* V27 手机档:三栏并排放不下(读数面板定宽 300px,把文档挤成一条、状态行伸出舞台)→ 文档 + 小窗在上、
   读数面板在下,舞台改文档流随内容长高;文档区给定高(自身滚动),事件日志限高免得越滚越长 */
@media (max-width: 640px) {
  .mm-stage { position: static; width: 100%; flex-direction: column; padding: 12px; }
  .mm-doc-wrap { flex: none; height: 380px; min-height: 0; } /* 定高:文档区自身滚动(列向上 flex: 1 的 0% 基准会随内容长到两千多像素) */
  .mm-panel { flex: none; }
  .mm-log { max-height: 150px; }
}
`;function rt({entryId:x,schema:g}){const d=_(x,g),f=()=>({position:d.get("position"),renderMode:d.get("renderMode"),viewportStyle:d.get("viewportStyle"),width:d.get("width"),opacity:d.get("opacity")}),[$,j]=n.useState(f);n.useEffect(()=>{const e=d.subscribe(()=>j(f()));return j(f()),e},[d]);const{position:k,renderMode:M,viewportStyle:D,width:K,opacity:Q}=$,p=n.useRef(null),h=n.useRef(null),v=n.useRef(null),[R,C]=n.useState([]),[O,b]=n.useState("默认态:视口框跟随文档滚动 viewport follows scroll"),S=n.useRef(0),w=n.useRef(null),T=e=>{S.current+=1,C(t=>[...t.slice(-23),{id:S.current,text:e}])};n.useEffect(()=>{w.current?.scrollTo({top:w.current.scrollHeight})},[R]);const N=()=>{p.current;const e=h.current,r=(e?e.clientHeight:360)/q;return l.map((a,c)=>({top:(y+l.slice(0,c).reduce((i,s)=>i+s.h+H,0))*r,h:Math.max(a.h*r,2),color:A[a.tone]}))},[Y,z]=n.useState(()=>N()),[P,E]=n.useState({top:0,h:0,ratio:0}),B=e=>{const t=p.current,r=h.current;if(!t||!r)return;const c=r.clientHeight/Math.max(t.scrollHeight,1),m=t.scrollTop*c,i=Math.max(t.clientHeight*c,10);E({top:m,h:i,ratio:t.clientHeight/Math.max(t.scrollHeight,1)})};n.useLayoutEffect(()=>{z(N()),B()},[M]);const F=()=>{const e=p.current,t=h.current;if(!e||!t)return;const r=t.clientHeight/Math.max(e.scrollHeight,1);E({top:e.scrollTop*r,h:Math.max(e.clientHeight*r,10),ratio:e.clientHeight/Math.max(e.scrollHeight,1)}),b(`滚动跟随 · 视口 ${(e.clientHeight/Math.max(e.scrollHeight,1)*100).toFixed(0)}%`)},I=e=>{const t=p.current,r=h.current;if(!t||!r)return;e.preventDefault(),e.currentTarget.setPointerCapture(e.pointerId);const a=t.scrollHeight/r.clientHeight;v.current={startY:e.clientY,startScroll:t.scrollTop};const c=i=>{const s=v.current;!s||!t||(t.scrollTop=s.startScroll+(i.clientY-s.startY)*a,b(`拖拽跳位 · 视口 ${(t.clientHeight/Math.max(t.scrollHeight,1)*100).toFixed(0)}%`))},m=()=>{v.current=null,T(`拖拽跳位结束 · scrollTop=${Math.round(p.current?.scrollTop??0)}px`),window.removeEventListener("pointermove",c),window.removeEventListener("pointerup",m)};window.addEventListener("pointermove",c),window.addEventListener("pointerup",m)},U=e=>{const t=p.current,r=h.current;if(!t||!r)return;const a=r.getBoundingClientRect(),m=(e.clientY-a.top)/a.height*t.scrollHeight-t.clientHeight/2;t.scrollTop=Math.max(0,Math.min(t.scrollHeight-t.clientHeight,m));let i=y,s=l.length;const V=t.scrollTop+t.clientHeight/2;for(let u=0;u<l.length;u++){if(i+=l[u].h/2,V<=i){s=u+1;break}i+=l[u].h/2+H}b(`点击跳位 → 段落 #${s}`),T(`点击跳位 → 段落 #${s} · scrollTop=${Math.round(t.scrollTop)}px`)},L=o.jsxs("div",{ref:h,className:"mm-rail","aria-hidden":"true","data-rail":"true",onPointerDown:U,children:[o.jsx("div",{className:`mm-thumb${M==="lines"?" lines":""}`,children:Y.map((e,t)=>o.jsx("span",{className:"blk",style:{top:e.top,height:e.h,background:e.color}},t))}),o.jsx("div",{className:"mm-viewport","data-style":D,style:{top:P.top,height:P.h,pointerEvents:D==="fill"?"auto":"none"},onPointerDown:I})]});return o.jsxs(G,{entryId:x,schema:g,children:[o.jsx("style",{children:J}),o.jsxs("div",{className:"mm-stage",children:[k==="left"&&L,o.jsxs("div",{className:"mm-doc-wrap",children:[o.jsx("div",{ref:p,className:"mm-doc",role:"group",tabIndex:0,"aria-label":"示例文档(可滚动,focus 后可用 PageUp/PageDown/方向键)",onScroll:F,children:l.map((e,t)=>o.jsx("div",{className:"mm-para",style:{height:e.h,background:A[e.tone]}},t))}),o.jsx("p",{className:"mm-doc-hint",children:"文档可聚焦 · PageUp/PageDown/方向键滚动,视口框实时跟随 · 拖/点缩略轨即跳位"})]}),k==="right"&&L,o.jsxs("div",{className:"mm-panel",role:"group","aria-label":"读数条 Readouts",children:[o.jsx("p",{className:"mm-panel-title",children:"读数条 Readouts"}),o.jsx("ul",{className:"mm-log",ref:w,children:R.map(e=>o.jsx("li",{children:e.text},e.id))}),o.jsx("p",{className:"mm-status",role:"status",children:O})]})]})]})}export{rt as default};
