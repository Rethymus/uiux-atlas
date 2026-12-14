import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as a}from"./index.DLkBFFtG.js";import{g as $}from"./shareLink.qrLZzbKf.js";import{D as C}from"./DemoStage.Dl2Mfz60.js";const P=/^[^\s@]+@[^\s@]+\.[^\s@]+$/,A={invalid:{detailed:"地址需包含 @ 与域名,例如 name@example.com",concise:"邮箱格式不正确"},valid:{detailed:"邮箱格式正确——可用于登录与找回",concise:"邮箱格式正确"}},D="邮箱用于登录与找回,不会公开",H=`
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
  color: #d64545;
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
`;function M({entryId:d,schema:c}){const s=$(d,c),n=()=>({detail:s.get("detail"),icon:s.get("icon"),helpText:s.get("helpText"),strategy:s.get("strategy")}),[b,p]=a.useState(n);a.useEffect(()=>{const t=s.subscribe(()=>p(n()));return p(n()),t},[s]);const{detail:h,icon:m,helpText:j,strategy:y}=b,[x,N]=a.useState("user@"),[i,k]=a.useState("invalid"),[E,z]=a.useState("默认态:预填非法值 · 错误消息内联可见"),[v,R]=a.useState([]),g=a.useRef(0),l=a.useRef(null),w=(t,o="path")=>{g.current+=1,R(r=>[...r.slice(-23),{id:g.current,text:t,kind:o}])};a.useEffect(()=>{l.current?.scrollTo({top:l.current.scrollHeight})},[v]);const u=(t,o)=>{const r=P.test(t)?"valid":"invalid";return k(r),z(`判定:${r==="valid"?"合法":"非法"}(${o})`),w(`判定:${r==="valid"?"合法 ✓":"非法 ✗"} · 触发=${o}`,"event"),r},S=t=>{N(t),y==="instant"&&u(t,"即时 keystroke")},L=()=>{u(x,"重新校验按钮")},T=A[i][h],f="vm-message-text";return e.jsxs(C,{entryId:d,schema:c,children:[e.jsx("style",{children:H}),e.jsxs("div",{className:"vm-stage",children:[e.jsx("div",{className:"vm-field",children:e.jsxs("div",{className:"vm-card",children:[e.jsx("label",{className:"vm-label",htmlFor:"vm-email",children:"邮箱 Email"}),e.jsx("input",{id:"vm-email",className:"vm-input",type:"text",value:x,"aria-invalid":i==="invalid"?"true":"false","aria-describedby":f,onChange:t=>S(t.target.value)}),e.jsxs("p",{id:f,className:"vm-message","data-verdict":i,"data-icon":m,children:[m==="on"&&e.jsx("span",{className:"vm-icon","aria-hidden":"true",children:i==="invalid"?"!":"✓"}),e.jsx("span",{children:T})]}),j==="on"&&e.jsx("p",{className:"vm-help",children:D}),e.jsx("button",{type:"button",className:"vm-btn",onClick:L,children:"重新校验"})]})}),e.jsxs("div",{className:"vm-panel","aria-label":"读数条 Readouts",children:[e.jsx("p",{className:"vm-panel-title",children:"读数条 Readouts"}),e.jsx("ul",{className:"vm-log",ref:l,children:v.map(t=>e.jsx("li",{"data-kind":t.kind,children:t.text},t.id))}),e.jsx("p",{className:"vm-status",role:"status",children:E})]})]})]})}export{M as default};
