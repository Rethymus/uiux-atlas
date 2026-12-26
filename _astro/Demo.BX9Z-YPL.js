import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as p}from"./index.DLkBFFtG.js";import{g as A}from"./color.wuk2HjYX.js";import{D as E}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const o=[32,45,38,52,47,61,58,73,69,84],j=o[o.length-1],$=320,m=120,n=8,w=Math.min(...o),S=Math.max(...o),z=t=>n+t*($-n*2)/(o.length-1),D=t=>m-n-(t-w)/(S-w)*(m-n*2),L=`
.sk-stage {
  position: absolute;
  inset: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 14px 16px;
}
.sk-field {
  position: relative;
  flex: 1 1 340px;
  min-height: 360px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--bg-raised);
  overflow: hidden;
}
.sk-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 16px 20px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg);
  min-width: 300px;
}
.sk-caption {
  margin: 0;
  font-size: 12px;
  color: var(--text-mute);
}
.sk-value {
  margin: 0;
  font-size: 30px;
  font-weight: 700;
  color: var(--text);
  font-variant-numeric: tabular-nums;
}
.sk-spark {
  width: 100%;
  height: auto;
  display: block;
}
.sk-spark .line {
  fill: none;
  stroke: var(--accent);
  stroke-width: var(--sk-width, 2px);
  stroke-linecap: round;
  stroke-linejoin: round;
}
.sk-spark .area {
  fill: color-mix(in srgb, var(--accent) 18%, transparent);
  stroke: none;
}
.sk-spark .end-dot {
  fill: var(--accent);
  stroke: var(--bg);
  stroke-width: 1.5;
}
.sk-spark .pt-dot {
  fill: var(--text-mute);
}
.sk-endlabel {
  margin: 0;
  font-size: 12px;
  color: var(--text-soft);
  font-variant-numeric: tabular-nums;
}
.sk-panel {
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
.sk-panel-title {
  margin: 0;
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-mute);
}
.sk-log {
  margin: 0;
  padding: 0;
  list-style: none;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.sk-log li {
  font-size: 12px;
  line-height: 1.5;
  color: var(--text-soft);
  font-variant-numeric: tabular-nums;
}
.sk-log li[data-kind="event"] {
  color: var(--accent);
}
.sk-status {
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
  .sk-stage { position: static; width: 100%; }
}
@media (max-width: 640px) {
  .sk-panel { max-width: 100%; height: 240px; min-height: 0; }
}
/* V27 补:768 档(场地内容区 654px)里场地 340 + 面板 300 + 间距 12 + 边框 4 = 656,差 2px 就折行、读数面板孤零零落在场地下方;
   场地基准宽度收到 300px,768 / 900 两档并排放得下(更窄时照旧折行) */
@media (max-width: 900px) {
  .sk-field { flex-basis: 300px; }
}
/* V27 补(版面转储):卡片最小宽 300px + 场景自带 16px 左右内边距,768 档场景内容区只有 604px——场地 300 + 面板 300 + 间距 12 = 612,
   差 8px 折行、舞台被拉到 810 高(上一轮把缩略联系表看成了并排)。内边距收到 8px;卡片定宽 300、放不下时收到场地内;
   场地的 flex-grow 给 999、面板给 1(并排时面板仍是 300,真折行时面板独占一行);面板最小高度 240 */
@media (max-width: 900px) {
  .sk-stage { padding-inline: 8px; }
  .sk-field { flex-grow: 999; }
  .sk-card { min-width: 0; width: 300px; max-width: 100%; }
  .sk-panel { flex-grow: 1; min-height: 240px; }
}
`;function P(t){if(t.length<2)return"";let l=`M ${t[0].x} ${t[0].y}`;for(let a=1;a<t.length;a++){const r=t[a-1],i=t[a],d=(r.x+i.x)/2;l+=` C ${d} ${r.y}, ${d} ${i.y}, ${i.x} ${i.y}`}return l}function I({entryId:t,schema:l}){const a=A(t,l),r=()=>({strokeWidth:a.get("strokeWidth"),fillArea:a.get("fillArea"),dotMode:a.get("dotMode"),smoothing:a.get("smoothing")}),[i,d]=p.useState(r);p.useEffect(()=>{const s=a.subscribe(()=>d(r()));return d(r()),s},[a]);const{strokeWidth:u,fillArea:f,dotMode:g,smoothing:k}=i,c=o.map((s,x)=>({x:z(x),y:D(s)})),v=c.at(-1)??{x:0,y:0},b=k==="curve"?P(c):c.map((s,x)=>`${x===0?"M":"L"} ${s.x} ${s.y}`).join(" "),y=`${b} L ${v.x} ${m-n} L ${c[0].x} ${m-n} Z`,[N,M]=p.useState("默认态:线宽 2 · area · 末端点 default combo"),h=p.useRef("");return p.useEffect(()=>{const s=`线宽 ${u} · ${f} · 点 ${g} · 线型 ${k}`;h.current&&h.current!==s&&M(s),h.current=s},[u,f,g,k]),e.jsxs(E,{entryId:t,schema:l,children:[e.jsx("style",{children:L}),e.jsxs("div",{className:"sk-stage",children:[e.jsx("div",{className:"sk-field",children:e.jsxs("div",{className:"sk-card",children:[e.jsx("p",{className:"sk-caption",children:"7 日访问量 · 迷你趋势"}),e.jsx("p",{className:"sk-value",children:j}),e.jsxs("svg",{className:"sk-spark",viewBox:`0 0 ${$} ${m}`,role:"img","aria-label":"7 日访问量迷你趋势:整体上升,最新值 84",style:{"--sk-width":`${u}px`},children:[f==="area"&&e.jsx("path",{className:"area",d:y}),e.jsx("path",{className:"line",d:b}),g==="all"&&c.map((s,x)=>e.jsx("circle",{className:"pt-dot",cx:s.x,cy:s.y,r:2.5},x)),g==="endpoint"&&e.jsx("circle",{className:"end-dot",cx:v.x,cy:v.y,r:4})]}),e.jsxs("p",{className:"sk-endlabel",children:["最新值 ",j," · 整体上升"]})]})}),e.jsxs("div",{className:"sk-panel",role:"group","aria-label":"读数条 Readouts",children:[e.jsx("p",{className:"sk-panel-title",children:"读数条 Readouts"}),e.jsxs("ul",{className:"sk-log",children:[e.jsxs("li",{children:["参数组合:",h.current||"线宽 2 · area · endpoint · curve"]}),e.jsx("li",{"data-kind":"event",children:"确定性序列 10 点 · 零随机 · 重渲同形"})]}),e.jsx("p",{className:"sk-status",role:"status",children:N})]})]})]})}export{I as default};
