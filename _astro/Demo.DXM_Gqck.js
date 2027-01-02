import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as a}from"./index.DLkBFFtG.js";import{g as B}from"./color.wuk2HjYX.js";import{D as A}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const y=["1月","2月","3月","4月","5月","6月"],c=[{zh:"本年",en:"This year",hex:"#0072B2",values:[64,58,71,66,78,84]},{zh:"上年",en:"Last year",hex:"#E69F00",values:[42,47,39,52,48,56]}],w=560,L=300,i={top:26,right:14,bottom:36,left:42},H=w-i.left-i.right,O=L-i.top-i.bottom,$=100,I=100,_=`
.tl-stage { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 8px; padding: 16px 18px 10px; }
.tl-toolbar { display: flex; flex-wrap: wrap; gap: 6px 10px; justify-content: center; align-items: center; font-size: 12px; color: var(--text-dim); }
.tl-toolbar button {
  border: 1px solid var(--border);
  border-radius: 999px;
  padding: 3px 12px;
  font-size: 12px;
  cursor: pointer;
  color: var(--text-dim);
  background: var(--surface);
}
.tl-toolbar button[aria-pressed="true"] { background: var(--accent-dim); border-color: var(--accent); color: var(--text); }
.tl-panel {
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  justify-content: center;
}
.tl-legend { display: flex; gap: 14px; justify-content: center; font-size: 12.5px; color: var(--text); white-space: nowrap; /* 右侧列不折行:系列名保持「本年 This year」单行 */ }
.tl-row { display: flex; gap: 8px; align-items: center; justify-content: center; min-height: 0; }
.tl-row svg { max-height: 100%; max-width: 100%; }
.tl-bar { cursor: pointer; }
.tl-bar:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.tl-tip {
  position: absolute;
  z-index: 4;
  max-width: 200px;
  padding: 7px 10px;
  border: 1px solid var(--border-strong);
  border-radius: 8px;
  background: var(--surface);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
  font-size: 12px;
  line-height: 1.5;
  color: var(--text);
  pointer-events: auto;
}
.tl-tip b { font-variant-numeric: tabular-nums; }
.tl-hint { text-align: center; font-size: 11.5px; line-height: 1.5; color: var(--text-faint); }
`;function U({entryId:E,schema:P}){const h=B(E,P),z=()=>({legendPos:h.get("legendPos"),tooltipFollow:h.get("tooltipFollow")}),[f,M]=a.useState(z),[s,g]=a.useState(null),[k,R]=a.useState({x:0,y:0}),[F,W]=a.useState(null),m=a.useRef(null),d=a.useRef(null);a.useEffect(()=>h.subscribe(()=>{M(z())}),[h]),a.useEffect(()=>{if(!s)return;const e=o=>{o.key==="Escape"&&(d.current&&clearTimeout(d.current),g(null))};return window.addEventListener("keydown",e),()=>window.removeEventListener("keydown",e)},[s]),a.useLayoutEffect(()=>{const e=m.current;if(!e)return;const o=()=>{const n=e.offsetWidth;n<240||W(u=>u===n?u:n)};if(o(),typeof ResizeObserver>"u")return;const r=new ResizeObserver(o);return r.observe(e),()=>r.disconnect()},[]);const b=f.tooltipFollow==="on",S=()=>{d.current&&clearTimeout(d.current),d.current=setTimeout(()=>g(null),I)},j=()=>{d.current&&(clearTimeout(d.current),d.current=null)},l=e=>i.top+O*(1-e/$),x=H/y.length,p=Math.min(34,x/c.length*.62),T=(e,o)=>r=>{j(),g({si:e,qi:o});const n=m.current?.getBoundingClientRect();n&&R({x:r.clientX-n.left,y:r.clientY-n.top})},N=c.map(e=>t.jsxs("span",{style:{display:"inline-flex",alignItems:"center",gap:6},children:[t.jsx("span",{"aria-hidden":"true",style:{width:12,height:12,borderRadius:3,background:e.hex,border:"1px solid var(--border-strong)",display:"inline-block"}}),e.zh," ",e.en]},e.en)),v=s?c[s.si]:null,C=s?c[s.si].values[s.qi]:0;return t.jsxs(A,{entryId:E,schema:P,children:[t.jsxs("div",{className:"tl-stage",children:[t.jsxs("div",{className:"tl-toolbar",role:"group","aria-label":"图例与提示设置 Legend and tooltip settings",children:[["top","right","none"].map(e=>t.jsxs("button",{type:"button","aria-pressed":f.legendPos===e,onClick:()=>h.set("legendPos",e),children:["图例 ",e==="top"?"顶部 Top":e==="right"?"右侧 Right":"无 None"]},e)),t.jsxs("button",{type:"button","aria-pressed":b,onClick:()=>h.set("tooltipFollow",b?"off":"on"),children:["tooltip ",b?"跟随 Follow":"停靠 Docked"]})]}),t.jsxs("div",{className:"tl-panel",ref:m,onPointerLeave:()=>{S()},children:[f.legendPos==="top"&&t.jsx("div",{className:"tl-legend",children:N}),t.jsxs("div",{className:"tl-row",children:[t.jsxs("svg",{viewBox:`0 0 ${w} ${L}`,role:"img","aria-label":"分组柱状图 Grouped bar chart",style:f.legendPos==="right"?{flex:"1 1 auto",minHeight:0}:void 0,children:[[0,25,50,75,100].map(e=>t.jsx("line",{x1:i.left,x2:i.left+H,y1:l(e),y2:l(e),stroke:"currentColor",opacity:"0.12"},e)),t.jsx("text",{x:i.left-8,y:l(50)+4,textAnchor:"end",fontSize:"11",fill:"var(--text-dim)",children:"50"},"ylab"),y.map((e,o)=>t.jsxs("g",{children:[t.jsx("text",{x:i.left+x*o+x/2,y:l(0)+18,textAnchor:"middle",fontSize:"12",fill:"var(--text-dim)",children:e}),c.map((r,n)=>{const u=r.values[o],D=i.left+x*o+(x-p*c.length)/2+n*p;return t.jsx("rect",{className:"tl-bar",role:"img",tabIndex:0,x:D,y:l(u),width:p-2,height:l(0)-l(u),fill:r.hex,opacity:s&&!(s.si===n&&s.qi===o)?.55:1,"aria-label":`${r.zh} ${y[o]}:${u}`,onPointerMove:T(n,o),onPointerDown:T(n,o),onFocus:()=>{j(),g({si:n,qi:o}),m.current?.getBoundingClientRect()&&R({x:D+p,y:l(u)})},onBlur:S},r.en)}),f.legendPos==="none"&&o===0&&c.map((r,n)=>t.jsx("text",{x:i.left+x*0+(x-p*c.length)/2+n*p+(p-2)/2,y:l(c[n].values[0])-8,textAnchor:"middle",fontSize:"10.5",fill:r.hex==="#E69F00"?"var(--text)":r.hex,fontWeight:"600",children:r.zh},r.en))]},e))]}),f.legendPos==="right"&&t.jsx("div",{className:"tl-legend",style:{flexDirection:"column",gap:8},children:N})]}),v&&s&&t.jsxs("div",{className:"tl-tip",role:"status",onPointerEnter:j,style:b?{left:Math.min(Math.max(8,k.x+14),(F??w)-170),top:Math.max(4,k.y-46)}:{right:12,top:6},children:[t.jsxs("div",{children:[t.jsx("span",{"aria-hidden":"true",style:{display:"inline-block",width:10,height:10,borderRadius:3,background:v.hex,marginRight:6,border:"1px solid var(--border-strong)"}}),v.zh," ",v.en," · ",y[s.qi]]}),t.jsxs("div",{children:["值 value: ",t.jsx("b",{children:C})]}),t.jsx("div",{style:{color:"var(--text-faint)",fontSize:11},children:"Esc 关闭 · hideDelay 100ms"})]})]}),t.jsxs("p",{className:"tl-hint",children:["hover/点击柱体显示提示;Esc 可关;指针可移入提示本体;移出 100ms 后隐藏(ECharts 默认)。"," ","Hover/tap a bar; Esc dismisses; the pointer may enter the tooltip; it hides 100ms after pointer-out (ECharts default)。"]})]}),t.jsx("style",{children:_})]})}export{U as default};
