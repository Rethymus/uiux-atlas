import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as p}from"./index.DLkBFFtG.js";import{g as A}from"./shareLink.qrLZzbKf.js";import{D as E}from"./DemoStage.Dl2Mfz60.js";const n=[32,45,38,52,47,61,58,73,69,84],j=n[n.length-1],y=320,m=120,i=8,$=Math.min(...n),S=Math.max(...n),z=s=>i+s*(y-i*2)/(n.length-1),D=s=>m-i-(s-$)/(S-$)*(m-i*2),L=`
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
`;function P(s){if(s.length<2)return"";let l=`M ${s[0].x} ${s[0].y}`;for(let a=1;a<s.length;a++){const r=s[a-1],o=s[a],c=(r.x+o.x)/2;l+=` C ${c} ${r.y}, ${c} ${o.y}, ${o.x} ${o.y}`}return l}function H({entryId:s,schema:l}){const a=A(s,l),r=()=>({strokeWidth:a.get("strokeWidth"),fillArea:a.get("fillArea"),dotMode:a.get("dotMode"),smoothing:a.get("smoothing")}),[o,c]=p.useState(r);p.useEffect(()=>{const t=a.subscribe(()=>c(r()));return c(r()),t},[a]);const{strokeWidth:g,fillArea:k,dotMode:u,smoothing:h}=o,d=n.map((t,x)=>({x:z(x),y:D(t)})),v=d.at(-1)??{x:0,y:0},b=h==="curve"?P(d):d.map((t,x)=>`${x===0?"M":"L"} ${t.x} ${t.y}`).join(" "),N=`${b} L ${v.x} ${m-i} L ${d[0].x} ${m-i} Z`,[w,M]=p.useState("默认态:线宽 2 · area · 末端点 default combo"),f=p.useRef("");return p.useEffect(()=>{const t=`线宽 ${g} · ${k} · 点 ${u} · 线型 ${h}`;f.current&&f.current!==t&&M(t),f.current=t},[g,k,u,h]),e.jsxs(E,{entryId:s,schema:l,children:[e.jsx("style",{children:L}),e.jsxs("div",{className:"sk-stage",children:[e.jsx("div",{className:"sk-field",children:e.jsxs("div",{className:"sk-card",children:[e.jsx("p",{className:"sk-caption",children:"7 日访问量 · 迷你趋势"}),e.jsx("p",{className:"sk-value",children:j}),e.jsxs("svg",{className:"sk-spark",viewBox:`0 0 ${y} ${m}`,role:"img","aria-label":"7 日访问量迷你趋势:整体上升,最新值 84",style:{"--sk-width":`${g}px`},children:[k==="area"&&e.jsx("path",{className:"area",d:N}),e.jsx("path",{className:"line",d:b}),u==="all"&&d.map((t,x)=>e.jsx("circle",{className:"pt-dot",cx:t.x,cy:t.y,r:2.5},x)),u==="endpoint"&&e.jsx("circle",{className:"end-dot",cx:v.x,cy:v.y,r:4})]}),e.jsxs("p",{className:"sk-endlabel",children:["最新值 ",j," · 整体上升"]})]})}),e.jsxs("div",{className:"sk-panel","aria-label":"读数条 Readouts",children:[e.jsx("p",{className:"sk-panel-title",children:"读数条 Readouts"}),e.jsxs("ul",{className:"sk-log",children:[e.jsxs("li",{children:["参数组合:",f.current||"线宽 2 · area · endpoint · curve"]}),e.jsx("li",{"data-kind":"event",children:"确定性序列 10 点 · 零随机 · 重渲同形"})]}),e.jsx("p",{className:"sk-status",role:"status",children:w})]})]})]})}export{H as default};
