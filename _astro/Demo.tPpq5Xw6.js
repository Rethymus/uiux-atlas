import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as s}from"./index.DLkBFFtG.js";import{g as J}from"./color.wuk2HjYX.js";import{D as K,d as O}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const o=[32,45,38,52,47,61,58,73,69,84],Q=4238,A=4820-Q,F=12.4,V=280,b=64,f=6,L=Math.min(...o),Y=Math.max(...o),z=i=>f+i*(V-f*2)/(o.length-1),T=i=>b-f-(i-L)/(Y-L)*(b-f*2),u={none:"",percent:"%",millis:"ms"},c=(i,p)=>new Intl.NumberFormat("en-US",{minimumFractionDigits:p,maximumFractionDigits:p}).format(i),Z=`
.st-stage {
  position: absolute;
  inset: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 14px 16px;
}
.st-field {
  position: relative;
  flex: 1 1 340px;
  min-height: 360px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--bg-raised);
  overflow: hidden;
}
.st-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 18px 24px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg);
  min-width: 300px;
}
.st-caption {
  margin: 0;
  font-size: 12px;
  color: var(--text-mute);
}
.st-number {
  margin: 0;
  font-size: 44px;
  font-weight: 700;
  line-height: 1.1;
  color: var(--text);
  font-variant-numeric: tabular-nums;
}
.st-number .suffix {
  font-size: 0.5em;
  font-weight: 500;
  color: var(--text-soft);
  margin-left: 6px;
}
.st-delta {
  margin: 0;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}
.st-delta[data-dir="up"] {
  color: light-dark(#0f7a3d, var(--ok)); /* 深色主题原 2.6:1;按主题取墨(V25) */
}
.st-delta[data-dir="flat"] {
  color: var(--text-mute);
}
.st-delta .arrow {
  font-weight: 700;
}
.st-spark {
  width: 100%;
  height: auto;
  display: block;
}
.st-spark polyline {
  fill: none;
  stroke: color-mix(in srgb, var(--accent) 55%, transparent);
  stroke-width: 1.5;
}
.st-panel {
  flex: 0 0 300px;
  min-height: 360px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--bg-raised);
  padding: 12px 14px;
  overflow: hidden;
}
.st-panel-title {
  margin: 0;
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-mute);
}
.st-log {
  margin: 0;
  padding: 0;
  list-style: none;
  overflow-y: auto;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.st-log li {
  font-size: 12px;
  line-height: 1.5;
  color: var(--text-soft);
  font-variant-numeric: tabular-nums;
}
.st-status {
  margin: 0;
  font-size: 12px;
  color: var(--text);
  border-top: 1px solid var(--border);
  padding-top: 8px;
}
/* V27 窄屏档:舞台改文档流随内容长高——单栏档舞台只有 320 高,场地 / 读数面板 360px 的保底高度伸到台外,底部的操作行 / 日志被舞台裁掉
   (components/result-page 768 / 900 档操作按钮整行掉到台外,截图目检才发现);手机档场地(340)与面板(300)并排放不下,面板折到场地下方,
   不超出舞台宽、高度钉住(日志在面板内滚动) */
@media (max-width: 900px) {
  .st-stage { position: static; width: 100%; }
}
@media (max-width: 640px) {
  .st-panel { max-width: 100%; height: 240px; min-height: 0; }
}
/* V27 手机档:统计卡最小宽度 300px,比 360 档的场地(262)还宽,居中后被场地的 overflow 裁掉左右各 19px(大数字首位被裁;成品目检发现) */
@media (max-width: 640px) {
  .st-card { min-width: 0; max-width: 100%; }
}
/* V27 补:768 档(场地内容区 654px)里场地 340 + 面板 300 + 间距 12 + 边框 4 = 656,差 2px 就折行、读数面板孤零零落在场地下方;
   场地基准宽度收到 300px,768 / 900 两档并排放得下(更窄时照旧折行) */
@media (max-width: 900px) {
  .st-field { flex-basis: 300px; }
}
/* V27 补(版面转储):卡片最小宽 300px + 场景自带 16px 左右内边距,768 档场景内容区只有 604px——场地 300 + 面板 300 + 间距 12 = 612,
   差 8px 折行、舞台被拉到 810 高(上一轮把缩略联系表看成了并排)。内边距收到 8px;卡片定宽 300、放不下时收到场地内;
   场地的 flex-grow 给 999、面板给 1(并排时面板仍是 300,真折行时面板独占一行);面板最小高度 240 */
@media (max-width: 900px) {
  .st-stage { padding-inline: 8px; }
  .st-field { flex-grow: 999; }
  .st-card { min-width: 0; width: 300px; max-width: 100%; }
  .st-panel { flex-grow: 1; min-height: 240px; }
}
`;function ot({entryId:i,schema:p,locale:I}){const r=O(I),l=J(i,p),h=()=>({value:l.get("value"),unit:l.get("unit"),decimals:l.get("decimals"),deltaMode:l.get("deltaMode")}),[P,j]=s.useState(h);s.useEffect(()=>{const e=l.subscribe(()=>j(h()));return j(h()),e},[l]);const{value:n,unit:x,decimals:U,deltaMode:$}=P,d=Number(U),[y,N]=s.useState(n),m=s.useRef(null),[R,q]=s.useState(!1),[B,k]=s.useState(()=>r("默认态:4,820 · delta ↑ 12.4% default combo","Default state: 4,820 · delta ↑ 12.4%")),[E,_]=s.useState([]),M=s.useRef(0),g=s.useRef(null);s.useEffect(()=>{const e=window.matchMedia("(prefers-reduced-motion: reduce)"),a=()=>q(e.matches);return a(),e.addEventListener("change",a),()=>e.removeEventListener("change",a)},[]),s.useEffect(()=>()=>{m.current!==null&&cancelAnimationFrame(m.current)},[]);const C=(e,a="path")=>{M.current+=1,_(w=>[...w.slice(-23),{id:M.current,text:e,kind:a}])};s.useEffect(()=>{g.current?.scrollTo({top:g.current.scrollHeight})},[E]),s.useEffect(()=>{N(e=>{if(e===n)return e;if(R)return k(r(`直显终值 ${c(n,d)}${u[x]}(RM 跳过补间)`,`Final value shown ${c(n,d)}${u[x]} (RM skips tween)`)),n;const a=e,w=performance.now(),X=400,S=W=>{const D=Math.min(1,(W-w)/X),G=1-Math.pow(1-D,3);N(Math.round(a+(n-a)*G)),D<1?m.current=requestAnimationFrame(S):(m.current=null,k(r(`补间完成 · ${c(n,d)}${u[x]}`,`Tween complete · ${c(n,d)}${u[x]}`)),C(r(`value 补间 ${Math.round(a)} → ${n} · 400ms 有界后静止`,`value tween ${Math.round(a)} → ${n} · settles after bounded 400ms`)))};return m.current=requestAnimationFrame(S),e})},[n,R]);const H=o.map((e,a)=>`${z(a)},${T(e)}`).join(" "),v=u[x];return t.jsxs(K,{entryId:i,schema:p,children:[t.jsx("style",{children:Z}),t.jsxs("div",{className:"st-stage",children:[t.jsx("div",{className:"st-field",children:t.jsxs("div",{className:"st-card",children:[t.jsx("p",{className:"st-caption",children:r("今日访问量","Visits today")}),t.jsxs("p",{className:"st-number","aria-label":`${c(y,d)}${v}`,children:[c(y,d),v&&t.jsx("span",{className:"suffix","aria-hidden":"true",children:v})]}),$!=="none"&&t.jsxs("p",{className:"st-delta","data-dir":"up",children:[t.jsx("span",{className:"arrow","aria-hidden":"true",children:"↑"}),t.jsx("span",{children:$==="percent"?r(`${F}% vs 昨日`,`${F}% vs yesterday`):r(`${A} vs 昨日`,`${A} vs yesterday`)})]}),t.jsxs("svg",{className:"st-spark",viewBox:`0 0 ${V} ${b}`,"aria-hidden":"true",children:[t.jsx("polyline",{points:H}),t.jsx("circle",{cx:z(o.length-1),cy:T(o[o.length-1]),r:3,fill:"var(--accent)"})]})]})}),t.jsxs("div",{className:"st-panel",role:"group","aria-label":r("读数条 Readouts","Readouts"),children:[t.jsx("p",{className:"st-panel-title",children:r("读数条 Readouts","Readouts")}),t.jsx("ul",{className:"st-log",ref:g,children:E.map(e=>t.jsx("li",{"data-kind":e.kind,children:e.text},e.id))}),t.jsx("p",{className:"st-status",role:"status",children:B})]})]})]})}export{ot as default};
