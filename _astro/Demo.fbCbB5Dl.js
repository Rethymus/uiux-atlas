import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as s}from"./index.DLkBFFtG.js";import{g as D}from"./shareLink.qrLZzbKf.js";import{D as T}from"./DemoStage.Dl2Mfz60.js";const A=`
.sp-stage {
  position: absolute;
  inset: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 14px 16px;
}
.sp-field {
  position: relative;
  flex: 1 1 300px;
  min-height: 360px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 18px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--bg-raised);
  overflow: hidden;
}
.sp-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 18px 26px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg);
  min-width: 220px;
}
.sp-indicator {
  width: var(--sp-size, 24px);
  height: var(--sp-size, 24px);
  position: relative;
}
/* ring:圆环旋转(Ant Spin 形)——忙档才有 animation,空闲静止帧 */
.sp-indicator[data-variant="ring"] .ring {
  position: absolute;
  inset: 0;
  border: var(--sp-thickness, 3px) solid color-mix(in srgb, var(--border-strong) 45%, transparent);
  border-top-color: var(--accent);
  border-radius: 50%;
}
.sp-busy .sp-indicator[data-variant="ring"] .ring {
  animation: sp-rotate var(--sp-speed, 1000ms) linear infinite;
}
@keyframes sp-rotate {
  to { transform: rotate(360deg); }
}
/* dots:三点轮闪(TDesign Loading 形)——忙档才闪 */
.sp-indicator[data-variant="dots"] {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: calc(var(--sp-size, 24px) * 0.18);
}
.sp-indicator[data-variant="dots"] .dot {
  width: calc(var(--sp-size, 24px) * 0.28);
  height: calc(var(--sp-size, 24px) * 0.28);
  border-radius: 50%;
  background: var(--accent);
}
.sp-busy .sp-indicator[data-variant="dots"] .dot {
  animation: sp-blink var(--sp-speed, 1000ms) ease-in-out infinite;
}
.sp-indicator[data-variant="dots"] .dot:nth-child(2) { animation-delay: calc(var(--sp-speed, 1000ms) * 0.16); }
.sp-indicator[data-variant="dots"] .dot:nth-child(3) { animation-delay: calc(var(--sp-speed, 1000ms) * 0.32); }
@keyframes sp-blink {
  0%, 100% { opacity: 0.25; transform: translateY(0); }
  40% { opacity: 1; transform: translateY(-30%); }
}
/* bar:条带扫动(Fluent 惯例形)——忙档才扫 */
.sp-indicator[data-variant="bar"] {
  display: flex;
  align-items: center;
}
.sp-indicator[data-variant="bar"] .bar {
  width: 100%;
  height: var(--sp-thickness, 3px);
  border-radius: 2px;
  background: color-mix(in srgb, var(--border-strong) 45%, transparent);
  position: relative;
  overflow: hidden;
}
.sp-indicator[data-variant="bar"] .bar::after {
  content: "";
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 40%;
  border-radius: 2px;
  background: var(--accent);
}
.sp-busy .sp-indicator[data-variant="bar"] .bar::after {
  animation: sp-sweep calc(var(--sp-speed, 1000ms) * 0.9) ease-in-out infinite;
}
@keyframes sp-sweep {
  0% { left: -40%; }
  100% { left: 100%; }
}
.sp-subtitle {
  margin: 0;
  font-size: 13px;
  color: var(--text-soft);
}
.sp-data {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
}
.sp-data .row {
  height: 12px;
  border-radius: 4px;
  background: color-mix(in srgb, var(--accent) 22%, transparent);
}
.sp-btn {
  min-width: 128px;
  min-height: 44px;
  padding: 0 18px;
  border: 1px solid var(--border-strong);
  border-radius: 8px;
  background: var(--bg-raised);
  color: var(--text);
  font-size: 13px;
  cursor: pointer;
}
.sp-btn:hover:not(:disabled) { border-color: var(--accent); }
.sp-btn:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}
.sp-btn:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  /* RM:旋转/轮闪/扫动改「加载中」文字直显(信息不消失,运动换形)——.sp-busy 下图形本体隐藏 */
  .sp-busy .sp-indicator {
    display: none;
  }
}
.sp-panel {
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
.sp-panel-title {
  margin: 0;
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-mute);
}
.sp-log {
  margin: 0;
  padding: 0;
  list-style: none;
  overflow-y: auto;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.sp-log li {
  font-size: 12px;
  line-height: 1.5;
  color: var(--text-soft);
  font-variant-numeric: tabular-nums;
}
.sp-log li[data-kind="event"] {
  color: var(--accent);
}
.sp-status {
  margin: 0;
  font-size: 12px;
  color: var(--text);
  border-top: 1px solid var(--border);
  padding-top: 8px;
}
`;function Y({entryId:l,schema:c}){const t=D(l,c),o=()=>({size:t.get("size"),thickness:t.get("thickness"),variant:t.get("variant"),speed:t.get("speed")}),[j,x]=s.useState(o);s.useEffect(()=>{const a=t.subscribe(()=>x(o()));return x(o()),a},[t]);const{size:k,thickness:N,variant:r,speed:d}=j,[i,u]=s.useState(!1),[m,b]=s.useState(!1),[f,z]=s.useState(!1),[R,g]=s.useState("默认态:空闲静止帧 idle still frame"),[v,E]=s.useState([]),h=s.useRef(0),y=s.useRef(void 0),p=s.useRef(null),w=(a,n="path")=>{h.current+=1,E($=>[...$.slice(-23),{id:h.current,text:a,kind:n}])};s.useEffect(()=>{p.current?.scrollTo({top:p.current.scrollHeight})},[v]),s.useEffect(()=>{const a=window.matchMedia("(prefers-reduced-motion: reduce)"),n=()=>z(a.matches);return n(),a.addEventListener("change",n),()=>a.removeEventListener("change",n)},[]),s.useEffect(()=>()=>window.clearTimeout(y.current),[]);const S=()=>{i||(u(!0),b(!1),g(`忙档开始 · ${r} 词形 · 周期 ${d}ms`),w(`忙档开始 · ${r} 词形 · 周期 ${d}ms`,"event"),y.current=window.setTimeout(()=>{u(!1),b(!0),g("忙档结束 · 内容落位 busy 2.0s done"),w("忙档结束(2.0s)· 内容落位 · aria-busy 解除","event")},2e3))},L=f?"加载中(动画已按减动效偏好换文字直显)":"加载中";return e.jsxs(T,{entryId:l,schema:c,children:[e.jsx("style",{children:A}),e.jsxs("div",{className:i?"sp-stage sp-busy":"sp-stage","data-rm":f?"true":void 0,children:[e.jsx("div",{className:"sp-field",children:e.jsxs("div",{className:"sp-card","aria-busy":i?"true":"false",children:[e.jsxs("div",{className:"sp-indicator","data-variant":r,"aria-hidden":"true",style:{"--sp-size":`${k}px`,"--sp-thickness":`${N}px`,"--sp-speed":`${d}ms`},children:[r==="ring"&&e.jsx("span",{className:"ring"}),r==="dots"&&e.jsxs(e.Fragment,{children:[e.jsx("span",{className:"dot"}),e.jsx("span",{className:"dot"}),e.jsx("span",{className:"dot"})]}),r==="bar"&&e.jsx("span",{className:"bar"})]}),e.jsx("p",{className:"sp-subtitle",children:i?L:m?"已加载完成":"空闲 idle"}),m&&e.jsxs("div",{className:"sp-data","data-done":"true",children:[e.jsx("span",{className:"row",style:{width:"92%"}}),e.jsx("span",{className:"row",style:{width:"78%"}}),e.jsx("span",{className:"row",style:{width:"85%"}})]}),e.jsx("button",{type:"button",className:"sp-btn",disabled:i,onClick:S,children:"重新加载"})]})}),e.jsxs("div",{className:"sp-panel","aria-label":"读数条 Readouts",children:[e.jsx("p",{className:"sp-panel-title",children:"读数条 Readouts"}),e.jsx("ul",{className:"sp-log",ref:p,children:v.map(a=>e.jsx("li",{"data-kind":a.kind,children:a.text},a.id))}),e.jsx("p",{className:"sp-status",role:"status",children:R})]})]})]})}export{Y as default};
