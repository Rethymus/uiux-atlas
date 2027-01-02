import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as m}from"./index.DLkBFFtG.js";import{g as D}from"./color.wuk2HjYX.js";import{D as E,d as R}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const n=[32,45,38,52,47,61,58,73,69,84],b=n[n.length-1],y=320,g=120,l=8,j=Math.min(...n),S=Math.max(...n),L=t=>l+t*(y-l*2)/(n.length-1),P=t=>g-l-(t-j)/(S-j)*(g-l*2),W=`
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
`;function V(t){if(t.length<2)return"";let d=`M ${t[0].x} ${t[0].y}`;for(let i=1;i<t.length;i++){const s=t[i-1],r=t[i],o=(s.x+r.x)/2;d+=` C ${o} ${s.y}, ${o} ${r.y}, ${r.x} ${r.y}`}return d}function Z({entryId:t,schema:d,locale:i}){const s=R(i),r=D(t,d),o=()=>({strokeWidth:r.get("strokeWidth"),fillArea:r.get("fillArea"),dotMode:r.get("dotMode"),smoothing:r.get("smoothing")}),[N,$]=m.useState(o);m.useEffect(()=>{const a=r.subscribe(()=>$(o()));return $(o()),a},[r]);const{strokeWidth:h,fillArea:u,dotMode:c,smoothing:f}=N,p=n.map((a,x)=>({x:L(x),y:P(a)})),v=p.at(-1)??{x:0,y:0},w=f==="curve"?V(p):p.map((a,x)=>`${x===0?"M":"L"} ${a.x} ${a.y}`).join(" "),M=`${w} L ${v.x} ${g-l} L ${p[0].x} ${g-l} Z`,[A,z]=m.useState(s("默认态:线宽 2 · area · 末端点 default combo","Idle: width 2 · area · endpoint default combo")),k=m.useRef("");return m.useEffect(()=>{const a=s(`线宽 ${h} · ${u} · 点 ${c} · 线型 ${f}`,`Width ${h} · ${u} · dots ${c} · line ${f}`);k.current&&k.current!==a&&z(a),k.current=a},[h,u,c,f]),e.jsxs(E,{entryId:t,schema:d,children:[e.jsx("style",{children:W}),e.jsxs("div",{className:"sk-stage",children:[e.jsx("div",{className:"sk-field",children:e.jsxs("div",{className:"sk-card",children:[e.jsx("p",{className:"sk-caption",children:s("7 日访问量 · 迷你趋势","7-day visits · mini trend")}),e.jsx("p",{className:"sk-value",children:b}),e.jsxs("svg",{className:"sk-spark",viewBox:`0 0 ${y} ${g}`,role:"img","aria-label":s("7 日访问量迷你趋势:整体上升,最新值 84","7-day visits sparkline: rising overall, latest 84"),style:{"--sk-width":`${h}px`},children:[u==="area"&&e.jsx("path",{className:"area",d:M}),e.jsx("path",{className:"line",d:w}),c==="all"&&p.map((a,x)=>e.jsx("circle",{className:"pt-dot",cx:a.x,cy:a.y,r:2.5},x)),c==="endpoint"&&e.jsx("circle",{className:"end-dot",cx:v.x,cy:v.y,r:4})]}),e.jsx("p",{className:"sk-endlabel",children:s(`最新值 ${b} · 整体上升`,`Latest ${b} · rising overall`)})]})}),e.jsxs("div",{className:"sk-panel",role:"group","aria-label":s("读数条 Readouts","Readouts"),children:[e.jsx("p",{className:"sk-panel-title",children:s("读数条 Readouts","Readouts")}),e.jsxs("ul",{className:"sk-log",children:[e.jsxs("li",{children:[s("参数组合:","Param combo: "),k.current||s("线宽 2 · area · endpoint · curve","width 2 · area · endpoint · curve")]}),e.jsx("li",{"data-kind":"event",children:s("确定性序列 10 点 · 零随机 · 重渲同形","Deterministic 10-point series · zero randomness · same shape on re-render")})]}),e.jsx("p",{className:"sk-status",role:"status",children:A})]})]})]})}export{Z as default};
