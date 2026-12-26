import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as s}from"./index.DLkBFFtG.js";import{g as H}from"./color.wuk2HjYX.js";import{D as X}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const i=[32,45,38,52,47,61,58,73,69,84],W=4238,G=4820-W,J=12.4,L=280,w=64,x=6,A=Math.min(...i),K=Math.max(...i),D=n=>x+n*(L-x*2)/(i.length-1),F=n=>w-x-(n-A)/(K-A)*(w-x*2),v={none:"",percent:"%",millis:"ms"},p=(n,l)=>new Intl.NumberFormat("en-US",{minimumFractionDigits:l,maximumFractionDigits:l}).format(n),O=`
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
`;function nt({entryId:n,schema:l}){const o=H(n,l),m=()=>({value:o.get("value"),unit:o.get("unit"),decimals:o.get("decimals"),deltaMode:o.get("deltaMode")}),[z,b]=s.useState(m);s.useEffect(()=>{const e=o.subscribe(()=>b(m()));return b(m()),e},[o]);const{value:r,unit:u,decimals:I,deltaMode:j}=z,d=Number(I),[N,y]=s.useState(r),c=s.useRef(null),[E,T]=s.useState(!1),[V,k]=s.useState("默认态:4,820 · delta ↑ 12.4% default combo"),[S,P]=s.useState([]),$=s.useRef(0),f=s.useRef(null);s.useEffect(()=>{const e=window.matchMedia("(prefers-reduced-motion: reduce)"),a=()=>T(e.matches);return a(),e.addEventListener("change",a),()=>e.removeEventListener("change",a)},[]),s.useEffect(()=>()=>{c.current!==null&&cancelAnimationFrame(c.current)},[]);const U=(e,a="path")=>{$.current+=1,P(h=>[...h.slice(-23),{id:$.current,text:e,kind:a}])};s.useEffect(()=>{f.current?.scrollTo({top:f.current.scrollHeight})},[S]),s.useEffect(()=>{y(e=>{if(e===r)return e;if(E)return k(`直显终值 ${p(r,d)}${v[u]}(RM 跳过补间)`),r;const a=e,h=performance.now(),B=400,M=_=>{const R=Math.min(1,(_-h)/B),C=1-Math.pow(1-R,3);y(Math.round(a+(r-a)*C)),R<1?c.current=requestAnimationFrame(M):(c.current=null,k(`补间完成 · ${p(r,d)}${v[u]}`),U(`value 补间 ${Math.round(a)} → ${r} · 400ms 有界后静止`))};return c.current=requestAnimationFrame(M),e})},[r,E]);const q=i.map((e,a)=>`${D(a)},${F(e)}`).join(" "),g=v[u];return t.jsxs(X,{entryId:n,schema:l,children:[t.jsx("style",{children:O}),t.jsxs("div",{className:"st-stage",children:[t.jsx("div",{className:"st-field",children:t.jsxs("div",{className:"st-card",children:[t.jsx("p",{className:"st-caption",children:"今日访问量"}),t.jsxs("p",{className:"st-number","aria-label":`${p(N,d)}${g}`,children:[p(N,d),g&&t.jsx("span",{className:"suffix","aria-hidden":"true",children:g})]}),j!=="none"&&t.jsxs("p",{className:"st-delta","data-dir":"up",children:[t.jsx("span",{className:"arrow","aria-hidden":"true",children:"↑"}),t.jsx("span",{children:j==="percent"?`${J}% vs 昨日`:`${G} vs 昨日`})]}),t.jsxs("svg",{className:"st-spark",viewBox:`0 0 ${L} ${w}`,"aria-hidden":"true",children:[t.jsx("polyline",{points:q}),t.jsx("circle",{cx:D(i.length-1),cy:F(i[i.length-1]),r:3,fill:"var(--accent)"})]})]})}),t.jsxs("div",{className:"st-panel",role:"group","aria-label":"读数条 Readouts",children:[t.jsx("p",{className:"st-panel-title",children:"读数条 Readouts"}),t.jsx("ul",{className:"st-log",ref:f,children:S.map(e=>t.jsx("li",{"data-kind":e.kind,children:e.text},e.id))}),t.jsx("p",{className:"st-status",role:"status",children:V})]})]})]})}export{nt as default};
