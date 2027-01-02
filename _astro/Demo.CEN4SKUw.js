import{j as o}from"./jsx-runtime.D_zvdyIk.js";import{r as n}from"./index.DLkBFFtG.js";import{g as q}from"./color.wuk2HjYX.js";import{D as J,d as K}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const a=[{h:46,tone:0},{h:88,tone:1},{h:30,tone:2},{h:120,tone:0},{h:64,tone:3},{h:40,tone:1},{h:96,tone:4},{h:28,tone:2},{h:150,tone:0},{h:54,tone:5},{h:36,tone:1},{h:110,tone:2},{h:44,tone:3},{h:72,tone:0},{h:26,tone:4},{h:130,tone:1},{h:58,tone:5},{h:34,tone:2},{h:92,tone:3},{h:48,tone:0},{h:140,tone:4},{h:62,tone:1},{h:30,tone:5},{h:84,tone:2}],A=["#3d6fd6","#3fae6a","#d6a53d","#d66060","#8b5fd0","#3db2c4"],y=8,j=14,Q=a.reduce((x,f)=>x+f.h,0)+y*(a.length-1)+j*2,W=`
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
`;function st({entryId:x,schema:f,locale:C}){const s=K(C),m=q(x,f),v=()=>({position:m.get("position"),renderMode:m.get("renderMode"),viewportStyle:m.get("viewportStyle"),width:m.get("width"),opacity:m.get("opacity")}),[F,k]=n.useState(v);n.useEffect(()=>{const e=m.subscribe(()=>k(v()));return k(v()),e},[m]);const{position:M,renderMode:T,viewportStyle:D,width:X,opacity:Z}=F,c=n.useRef(null),u=n.useRef(null),w=n.useRef(null),[P,O]=n.useState([]),[U,b]=n.useState(s("默认态:视口框跟随文档滚动 viewport follows scroll","default state: viewport follows scroll")),R=n.useRef(0),H=n.useRef(null),S=e=>{R.current+=1,O(t=>[...t.slice(-23),{id:R.current,text:e}])};n.useEffect(()=>{H.current?.scrollTo({top:H.current.scrollHeight})},[P]);const N=()=>{c.current;const e=u.current,r=(e?e.clientHeight:360)/Q;return a.map((p,d)=>({top:(j+a.slice(0,d).reduce((l,i)=>l+i.h+y,0))*r,h:Math.max(p.h*r,2),color:A[p.tone]}))},[Y,z]=n.useState(()=>N()),[E,$]=n.useState({top:0,h:0,ratio:0}),B=e=>{const t=c.current,r=u.current;if(!t||!r)return;const d=r.clientHeight/Math.max(t.scrollHeight,1),h=t.scrollTop*d,l=Math.max(t.clientHeight*d,10);$({top:h,h:l,ratio:t.clientHeight/Math.max(t.scrollHeight,1)})};n.useLayoutEffect(()=>{z(N()),B()},[T]);const I=()=>{const e=c.current,t=u.current;if(!e||!t)return;const r=t.clientHeight/Math.max(e.scrollHeight,1);$({top:e.scrollTop*r,h:Math.max(e.clientHeight*r,10),ratio:e.clientHeight/Math.max(e.scrollHeight,1)}),b(s(`滚动跟随 · 视口 ${(e.clientHeight/Math.max(e.scrollHeight,1)*100).toFixed(0)}%`,`scroll-follow · viewport ${(e.clientHeight/Math.max(e.scrollHeight,1)*100).toFixed(0)}%`))},V=e=>{const t=c.current,r=u.current;if(!t||!r)return;e.preventDefault(),e.currentTarget.setPointerCapture(e.pointerId);const p=t.scrollHeight/r.clientHeight;w.current={startY:e.clientY,startScroll:t.scrollTop};const d=l=>{const i=w.current;!i||!t||(t.scrollTop=i.startScroll+(l.clientY-i.startY)*p,b(s(`拖拽跳位 · 视口 ${(t.clientHeight/Math.max(t.scrollHeight,1)*100).toFixed(0)}%`,`drag-jump · viewport ${(t.clientHeight/Math.max(t.scrollHeight,1)*100).toFixed(0)}%`)))},h=()=>{w.current=null,S(s(`拖拽跳位结束 · scrollTop=${Math.round(c.current?.scrollTop??0)}px`,`drag-jump end · scrollTop=${Math.round(c.current?.scrollTop??0)}px`)),window.removeEventListener("pointermove",d),window.removeEventListener("pointerup",h)};window.addEventListener("pointermove",d),window.addEventListener("pointerup",h)},_=e=>{const t=c.current,r=u.current;if(!t||!r)return;const p=r.getBoundingClientRect(),h=(e.clientY-p.top)/p.height*t.scrollHeight-t.clientHeight/2;t.scrollTop=Math.max(0,Math.min(t.scrollHeight-t.clientHeight,h));let l=j,i=a.length;const G=t.scrollTop+t.clientHeight/2;for(let g=0;g<a.length;g++){if(l+=a[g].h/2,G<=l){i=g+1;break}l+=a[g].h/2+y}b(s(`点击跳位 → 段落 #${i}`,`click-jump → paragraph #${i}`)),S(s(`点击跳位 → 段落 #${i} · scrollTop=${Math.round(t.scrollTop)}px`,`click-jump → paragraph #${i} · scrollTop=${Math.round(t.scrollTop)}px`))},L=o.jsxs("div",{ref:u,className:"mm-rail","aria-hidden":"true","data-rail":"true",onPointerDown:_,children:[o.jsx("div",{className:`mm-thumb${T==="lines"?" lines":""}`,children:Y.map((e,t)=>o.jsx("span",{className:"blk",style:{top:e.top,height:e.h,background:e.color}},t))}),o.jsx("div",{className:"mm-viewport","data-style":D,style:{top:E.top,height:E.h,pointerEvents:D==="fill"?"auto":"none"},onPointerDown:V})]});return o.jsxs(J,{entryId:x,schema:f,children:[o.jsx("style",{children:W}),o.jsxs("div",{className:"mm-stage",children:[M==="left"&&L,o.jsxs("div",{className:"mm-doc-wrap",children:[o.jsx("div",{ref:c,className:"mm-doc",role:"group",tabIndex:0,"aria-label":s("示例文档(可滚动,focus 后可用 PageUp/PageDown/方向键)","Sample document (scrollable; PageUp/PageDown/arrow keys work after focus)"),onScroll:I,children:a.map((e,t)=>o.jsx("div",{className:"mm-para",style:{height:e.h,background:A[e.tone]}},t))}),o.jsx("p",{className:"mm-doc-hint",children:s("文档可聚焦 · PageUp/PageDown/方向键滚动,视口框实时跟随 · 拖/点缩略轨即跳位","Document is focusable · PageUp/PageDown/arrow keys scroll, viewport box follows live · drag or click the rail to jump")})]}),M==="right"&&L,o.jsxs("div",{className:"mm-panel",role:"group","aria-label":s("读数条 Readouts","Readouts"),children:[o.jsx("p",{className:"mm-panel-title",children:s("读数条 Readouts","Readouts")}),o.jsx("ul",{className:"mm-log",ref:H,children:P.map(e=>o.jsx("li",{children:e.text},e.id))}),o.jsx("p",{className:"mm-status",role:"status",children:U})]})]})]})}export{st as default};
