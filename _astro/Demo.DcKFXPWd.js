import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as s}from"./index.DLkBFFtG.js";import{g as D}from"./color.wuk2HjYX.js";import{D as T}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const A=`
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
/* V27 窄屏档:舞台改文档流随内容长高——单栏档舞台只有 320 高,场地 / 读数面板 360px 的保底高度伸到台外,底部的操作行 / 日志被舞台裁掉
   (components/result-page 768 / 900 档操作按钮整行掉到台外,截图目检才发现);手机档场地(340)与面板(300)并排放不下,面板折到场地下方,
   不超出舞台宽、高度钉住(日志在面板内滚动) */
@media (max-width: 900px) {
  .sp-stage { position: static; width: 100%; }
}
@media (max-width: 640px) {
  .sp-panel { max-width: 100%; height: 240px; min-height: 0; }
}
/* V27 补:768 档(场地内容区 654px)里场地 340 + 面板 300 + 间距 12 + 边框 4 = 656,差 2px 就折行、读数面板孤零零落在场地下方;
   场地基准宽度收到 300px,768 / 900 两档并排放得下(更窄时照旧折行) */
@media (max-width: 900px) {
  .sp-field { flex-basis: 300px; }
}
/* V27 补:这条的场景也自带 16px 左右内边距——768 档场景内容区只有 604px,场地 300 + 面板 300 + 间距 12 = 612,差 8px 折行、读数面板孤零零落在
   场地下方(上一轮把缩略联系表看成了并排,成品原尺寸截图才看出来);内边距收到 8px(620px)并排放得下。场地的 flex-grow 给 999、面板给 1:
   并排时空余几乎全归场地(面板仍是 300),真放不下折行时面板独占一行、撑满行宽;面板最小高度 240(并排时仍随场地拉到同高) */
@media (max-width: 900px) {
  .sp-stage { padding-inline: 8px; }
  .sp-field { flex-grow: 999; }
  .sp-panel { flex-grow: 1; min-height: 240px; }
}
`;function q({entryId:l,schema:c}){const t=D(l,c),o=()=>({size:t.get("size"),thickness:t.get("thickness"),variant:t.get("variant"),speed:t.get("speed")}),[j,x]=s.useState(o);s.useEffect(()=>{const a=t.subscribe(()=>x(o()));return x(o()),a},[t]);const{size:k,thickness:N,variant:r,speed:d}=j,[i,m]=s.useState(!1),[u,g]=s.useState(!1),[f,z]=s.useState(!1),[R,b]=s.useState("默认态:空闲静止帧 idle still frame"),[h,E]=s.useState([]),v=s.useRef(0),y=s.useRef(void 0),p=s.useRef(null),w=(a,n="path")=>{v.current+=1,E($=>[...$.slice(-23),{id:v.current,text:a,kind:n}])};s.useEffect(()=>{p.current?.scrollTo({top:p.current.scrollHeight})},[h]),s.useEffect(()=>{const a=window.matchMedia("(prefers-reduced-motion: reduce)"),n=()=>z(a.matches);return n(),a.addEventListener("change",n),()=>a.removeEventListener("change",n)},[]),s.useEffect(()=>()=>window.clearTimeout(y.current),[]);const S=()=>{i||(m(!0),g(!1),b(`忙档开始 · ${r} 词形 · 周期 ${d}ms`),w(`忙档开始 · ${r} 词形 · 周期 ${d}ms`,"event"),y.current=window.setTimeout(()=>{m(!1),g(!0),b("忙档结束 · 内容落位 busy 2.0s done"),w("忙档结束(2.0s)· 内容落位 · aria-busy 解除","event")},2e3))},L=f?"加载中(动画已按减动效偏好换文字直显)":"加载中";return e.jsxs(T,{entryId:l,schema:c,children:[e.jsx("style",{children:A}),e.jsxs("div",{className:i?"sp-stage sp-busy":"sp-stage","data-rm":f?"true":void 0,children:[e.jsx("div",{className:"sp-field",children:e.jsxs("div",{className:"sp-card","aria-busy":i?"true":"false",children:[e.jsxs("div",{className:"sp-indicator","data-variant":r,"aria-hidden":"true",style:{"--sp-size":`${k}px`,"--sp-thickness":`${N}px`,"--sp-speed":`${d}ms`},children:[r==="ring"&&e.jsx("span",{className:"ring"}),r==="dots"&&e.jsxs(e.Fragment,{children:[e.jsx("span",{className:"dot"}),e.jsx("span",{className:"dot"}),e.jsx("span",{className:"dot"})]}),r==="bar"&&e.jsx("span",{className:"bar"})]}),e.jsx("p",{className:"sp-subtitle",children:i?L:u?"已加载完成":"空闲 idle"}),u&&e.jsxs("div",{className:"sp-data","data-done":"true",children:[e.jsx("span",{className:"row",style:{width:"92%"}}),e.jsx("span",{className:"row",style:{width:"78%"}}),e.jsx("span",{className:"row",style:{width:"85%"}})]}),e.jsx("button",{type:"button",className:"sp-btn",disabled:i,onClick:S,children:"重新加载"})]})}),e.jsxs("div",{className:"sp-panel",role:"group","aria-label":"读数条 Readouts",children:[e.jsx("p",{className:"sp-panel-title",children:"读数条 Readouts"}),e.jsx("ul",{className:"sp-log",ref:p,children:h.map(a=>e.jsx("li",{"data-kind":a.kind,children:a.text},a.id))}),e.jsx("p",{className:"sp-status",role:"status",children:R})]})]})]})}export{q as default};
