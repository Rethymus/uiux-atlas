import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as a}from"./index.DLkBFFtG.js";import{g as V}from"./color.wuk2HjYX.js";import{D as $}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const C=/^[^\s@]+@[^\s@]+\.[^\s@]+$/,P={invalid:{detailed:"地址需包含 @ 与域名,例如 name@example.com",concise:"邮箱格式不正确"},valid:{detailed:"邮箱格式正确——可用于登录与找回",concise:"邮箱格式正确"}},A="邮箱用于登录与找回,不会公开",D=`
.vm-stage {
  position: absolute;
  inset: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 14px 16px;
}
.vm-field {
  position: relative;
  flex: 1 1 320px;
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
.vm-card {
  width: min(360px, 88%);
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 18px 20px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg);
}
.vm-label {
  margin: 0;
  font-size: 13px;
  color: var(--text);
}
.vm-input {
  height: 44px;
  padding: 0 12px;
  border: 1.5px solid var(--border-strong);
  border-radius: 8px;
  background: var(--bg);
  color: var(--text);
  font-size: 14px;
}
.vm-input:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 28%, transparent);
}
.vm-input[aria-invalid="true"] {
  border-color: #d64545;
}
.vm-message {
  margin: 0;
  display: flex;
  align-items: flex-start;
  gap: 6px;
  font-size: 12.5px;
  line-height: 1.5;
}
.vm-message[data-verdict="invalid"] {
  color: var(--danger); /* 提示落在随主题的舞台上:站内 danger token 两套主题都 ≥ 4.8:1(V25) */
}
.vm-message[data-verdict="valid"] {
  color: #3fae6a;
}
.vm-message .vm-icon {
  flex: none;
  font-weight: 700;
}
.vm-help {
  margin: 0;
  font-size: 12px;
  color: var(--text-mute);
}
.vm-btn {
  min-height: 44px;
  padding: 0 18px;
  border: 1px solid var(--border-strong);
  border-radius: 8px;
  background: var(--bg-raised);
  color: var(--text);
  font-size: 13px;
  cursor: pointer;
  align-self: flex-start;
}
.vm-btn:hover { border-color: var(--accent); }
.vm-btn:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
.vm-panel {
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
.vm-panel-title {
  margin: 0;
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-mute);
}
.vm-log {
  margin: 0;
  padding: 0;
  list-style: none;
  overflow-y: auto;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.vm-log li {
  font-size: 12px;
  line-height: 1.5;
  color: var(--text-soft);
  font-variant-numeric: tabular-nums;
}
.vm-status {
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
  .vm-stage { position: static; width: 100%; }
}
@media (max-width: 640px) {
  .vm-panel { max-width: 100%; height: 240px; min-height: 0; }
}
/* V27 补:768 档(场地内容区 654px)里场地 340 + 面板 300 + 间距 12 + 边框 4 = 656,差 2px 就折行、读数面板孤零零落在场地下方;
   场地基准宽度收到 300px,768 / 900 两档并排放得下(更窄时照旧折行) */
@media (max-width: 900px) {
  .vm-field { flex-basis: 300px; }
}
/* V27 补:这条的场景也自带 16px 左右内边距——768 档场景内容区只有 604px,场地 300 + 面板 300 + 间距 12 = 612,差 8px 折行、读数面板孤零零落在
   场地下方(上一轮把缩略联系表看成了并排,成品原尺寸截图才看出来);内边距收到 8px(620px)并排放得下。场地的 flex-grow 给 999、面板给 1:
   并排时空余几乎全归场地(面板仍是 300),真放不下折行时面板独占一行、撑满行宽;面板最小高度 240(并排时仍随场地拉到同高) */
@media (max-width: 900px) {
  .vm-stage { padding-inline: 8px; }
  .vm-field { flex-grow: 999; }
  .vm-panel { flex-grow: 1; min-height: 240px; }
}
`;function X({entryId:d,schema:p}){const i=V(d,p),n=()=>({detail:i.get("detail"),icon:i.get("icon"),helpText:i.get("helpText"),strategy:i.get("strategy")}),[h,c]=a.useState(n);a.useEffect(()=>{const t=i.subscribe(()=>c(n()));return c(n()),t},[i]);const{detail:b,icon:x,helpText:j,strategy:y}=h,[m,w]=a.useState("user@"),[s,N]=a.useState("invalid"),[k,E]=a.useState("默认态:预填非法值 · 错误消息内联可见"),[v,z]=a.useState([]),g=a.useRef(0),l=a.useRef(null),R=(t,o="path")=>{g.current+=1,z(r=>[...r.slice(-23),{id:g.current,text:t,kind:o}])};a.useEffect(()=>{l.current?.scrollTo({top:l.current.scrollHeight})},[v]);const u=(t,o)=>{const r=C.test(t)?"valid":"invalid";return N(r),E(`判定:${r==="valid"?"合法":"非法"}(${o})`),R(`判定:${r==="valid"?"合法 ✓":"非法 ✗"} · 触发=${o}`,"event"),r},S=t=>{w(t),y==="instant"&&u(t,"即时 keystroke")},L=()=>{u(m,"重新校验按钮")},T=P[s][b],f="vm-message-text";return e.jsxs($,{entryId:d,schema:p,children:[e.jsx("style",{children:D}),e.jsxs("div",{className:"vm-stage",children:[e.jsx("div",{className:"vm-field",children:e.jsxs("div",{className:"vm-card",children:[e.jsx("label",{className:"vm-label",htmlFor:"vm-email",children:"邮箱 Email"}),e.jsx("input",{id:"vm-email",className:"vm-input",type:"text",value:m,"aria-invalid":s==="invalid"?"true":"false","aria-describedby":f,onChange:t=>S(t.target.value)}),e.jsxs("p",{id:f,className:"vm-message","data-verdict":s,"data-icon":x,children:[x==="on"&&e.jsx("span",{className:"vm-icon","aria-hidden":"true",children:s==="invalid"?"!":"✓"}),e.jsx("span",{children:T})]}),j==="on"&&e.jsx("p",{className:"vm-help",children:A}),e.jsx("button",{type:"button",className:"vm-btn",onClick:L,children:"重新校验"})]})}),e.jsxs("div",{className:"vm-panel",role:"group","aria-label":"读数条 Readouts",children:[e.jsx("p",{className:"vm-panel-title",children:"读数条 Readouts"}),e.jsx("ul",{className:"vm-log",ref:l,children:v.map(t=>e.jsx("li",{"data-kind":t.kind,children:t.text},t.id))}),e.jsx("p",{className:"vm-status",role:"status",children:k})]})]})]})}export{X as default};
