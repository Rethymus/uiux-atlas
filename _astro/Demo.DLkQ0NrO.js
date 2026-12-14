import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as s}from"./index.DLkBFFtG.js";import{g as X}from"./shareLink.qrLZzbKf.js";import{D as W}from"./DemoStage.Dl2Mfz60.js";const o=[32,45,38,52,47,61,58,73,69,84],G=4238,J=4820-G,K=12.4,L=280,b=64,u=6,A=Math.min(...o),O=Math.max(...o),D=a=>u+a*(L-u*2)/(o.length-1),F=a=>b-u-(a-A)/(O-A)*(b-u*2),v={none:"",percent:"%",millis:"ms"},p=(a,l)=>new Intl.NumberFormat("en-US",{minimumFractionDigits:l,maximumFractionDigits:l}).format(a),Q=`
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
  color: #3fae6a;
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
`;function se({entryId:a,schema:l}){const i=X(a,l),m=()=>({value:i.get("value"),unit:i.get("unit"),decimals:i.get("decimals"),deltaMode:i.get("deltaMode")}),[z,j]=s.useState(m);s.useEffect(()=>{const t=i.subscribe(()=>j(m()));return j(m()),t},[i]);const{value:r,unit:x,decimals:I,deltaMode:w}=z,d=Number(I),[N,y]=s.useState(r),c=s.useRef(null),[E,T]=s.useState(!1),[P,S]=s.useState("默认态:4,820 · delta ↑ 12.4% default combo"),[$,U]=s.useState([]),M=s.useRef(0),f=s.useRef(null);s.useEffect(()=>{const t=window.matchMedia("(prefers-reduced-motion: reduce)"),n=()=>T(t.matches);return n(),t.addEventListener("change",n),()=>t.removeEventListener("change",n)},[]),s.useEffect(()=>()=>{c.current!==null&&cancelAnimationFrame(c.current)},[]);const q=(t,n="path")=>{M.current+=1,U(h=>[...h.slice(-23),{id:M.current,text:t,kind:n}])};s.useEffect(()=>{f.current?.scrollTo({top:f.current.scrollHeight})},[$]),s.useEffect(()=>{y(t=>{if(t===r)return t;if(E)return S(`直显终值 ${p(r,d)}${v[x]}(RM 跳过补间)`),r;const n=t,h=performance.now(),_=400,R=C=>{const k=Math.min(1,(C-h)/_),H=1-Math.pow(1-k,3);y(Math.round(n+(r-n)*H)),k<1?c.current=requestAnimationFrame(R):(c.current=null,S(`补间完成 · ${p(r,d)}${v[x]}`),q(`value 补间 ${Math.round(n)} → ${r} · 400ms 有界后静止`))};return c.current=requestAnimationFrame(R),t})},[r,E]);const B=o.map((t,n)=>`${D(n)},${F(t)}`).join(" "),g=v[x];return e.jsxs(W,{entryId:a,schema:l,children:[e.jsx("style",{children:Q}),e.jsxs("div",{className:"st-stage",children:[e.jsx("div",{className:"st-field",children:e.jsxs("div",{className:"st-card",children:[e.jsx("p",{className:"st-caption",children:"今日访问量"}),e.jsxs("p",{className:"st-number","aria-label":`${p(N,d)}${g}`,children:[p(N,d),g&&e.jsx("span",{className:"suffix","aria-hidden":"true",children:g})]}),w!=="none"&&e.jsxs("p",{className:"st-delta","data-dir":"up",children:[e.jsx("span",{className:"arrow","aria-hidden":"true",children:"↑"}),e.jsx("span",{children:w==="percent"?`${K}% vs 昨日`:`${J} vs 昨日`})]}),e.jsxs("svg",{className:"st-spark",viewBox:`0 0 ${L} ${b}`,"aria-hidden":"true",children:[e.jsx("polyline",{points:B}),e.jsx("circle",{cx:D(o.length-1),cy:F(o[o.length-1]),r:3,fill:"var(--accent)"})]})]})}),e.jsxs("div",{className:"st-panel","aria-label":"读数条 Readouts",children:[e.jsx("p",{className:"st-panel-title",children:"读数条 Readouts"}),e.jsx("ul",{className:"st-log",ref:f,children:$.map(t=>e.jsx("li",{"data-kind":t.kind,children:t.text},t.id))}),e.jsx("p",{className:"st-status",role:"status",children:P})]})]})]})}export{se as default};
