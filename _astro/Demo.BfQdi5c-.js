import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as a}from"./index.DLkBFFtG.js";import{g as C}from"./color.wuk2HjYX.js";import{D as $}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const F=[{key:"recipient",label:"收件人 Recipient",system:"王小明 W. Xiao"},{key:"phone",label:"电话 Phone",system:"138****8888"},{key:"address",label:"地址 Address",system:"杭州市…区…号"},{key:"timeslot",label:"时段 Timeslot",system:"工作日 14:00–18:00"},{key:"packing",label:"包装 Packing",system:"标准纸箱"},{key:"note",label:"备注 Note",system:"放前台"},{key:"invoice",label:"发票 Invoice",system:"电子普票"},{key:"insurance",label:"保价 Insurance",system:"按申报价"}],D=`
.tl-field { position: absolute; inset: 0; }
/* 表单卡是普通卡片:面随主题,文字用 token——原先半透明白底继承主题浅色字,深色主题下洗白 */
.tl-card {
  position: absolute;
  left: 50%;
  top: 50%;
  translate: -50% -50%;
  width: min(340px, calc(100% - 200px));
  padding: 16px 18px;
  border: 1px solid var(--border);
  border-radius: 14px;
  background: var(--surface);
  color: var(--text);
  font-size: 12.5px;
}
.tl-form-title { margin: 0 0 10px; font-size: 14px; }
.tl-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 0;
  border-bottom: 1px dashed var(--border);
}
.tl-row label { font-weight: 600; }
.tl-value { font-size: 12px; color: var(--text-dim); }
.tl-fill {
  border: 1px solid color-mix(in oklab, var(--accent) 60%, transparent);
  border-radius: 8px;
  padding: 3px 10px;
  background: transparent;
  color: var(--accent);
  font-size: 12px;
  cursor: pointer;
}
.tl-lock {
  font-size: 11px;
  color: var(--ok);
  white-space: nowrap;
}
.tl-unlock {
  border: 0;
  background: transparent;
  color: var(--accent);
  font-size: 11px;
  cursor: pointer;
  text-decoration: underline;
}
.tl-actions { display: flex; gap: 8px; margin-top: 12px; flex-wrap: wrap; }
.tl-btn {
  border: 1px solid var(--accent);
  border-radius: 9px;
  padding: 7px 14px;
  background: var(--accent-dim);
  color: var(--text);
  font-size: 12.5px;
  cursor: pointer;
}
.tl-btn[disabled] { opacity: 0.45; cursor: default; }
.tl-meter {
  position: absolute;
  left: 12px;
  bottom: 12px;
  width: min(300px, calc(100% - 220px));
  font-size: 12px;
}
.tl-bar {
  display: flex;
  height: 14px;
  border-radius: 7px;
  overflow: hidden;
  margin-top: 5px;
  border: 1px solid oklch(0.5 0 0 / 0.25);
}
.tl-bar .user { background: oklch(0.62 0.15 300); transition: width 0.25s ease; }
.tl-bar .sys { background: oklch(0.62 0.13 150); transition: width 0.25s ease; }
.tl-legend { display: flex; gap: 14px; margin-top: 4px; font-size: 11px; opacity: 0.8; }
.tl-panel {
  position: absolute;
  right: 12px;
  top: 34px;
  width: 170px;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface);
  color: var(--text);
  font-size: 12px;
  line-height: 1.7;
  font-variant-numeric: tabular-nums;
}
.tl-hint {
  position: absolute;
  left: 12px;
  top: 36px;
  max-width: 32%;
  font-size: 11px;
  line-height: 1.5;
  opacity: 0.65;
}
@media (max-width: 480px) {
  .tl-panel, .tl-hint { display: none; }
  .tl-card { width: calc(100% - 24px); }
}
@media (prefers-reduced-motion: reduce) {
  .tl-bar .user, .tl-bar .sys { transition: none; }
}
/* V27 窄屏档:场地改文档流纵向排——单栏档舞台只有 320 高,表单卡(六行 + 操作钮)约 385 高,居中后上下各被裁掉一截;
   原先四角绝对定位的占比条 / 读数面板 / 说明依次落到卡片下方(≤480 仍按原规则隐藏面板与说明) */
@media (max-width: 900px) {
  .tl-field { position: static; width: 100%; display: flex; flex-direction: column; gap: 12px; padding: 12px 16px 16px; }
  .tl-card, .tl-meter, .tl-panel, .tl-hint { position: static; translate: none; width: 100%; }
  .tl-hint { max-width: none; }
}
`;function A({entryId:b,schema:h}){const n=C(b,h),[y,w]=a.useState(()=>n.get("mode")),[r,N]=a.useState(()=>n.get("fields")),[c,f]=a.useState({}),[k,g]=a.useState({}),[z,x]=a.useState(0),v=a.useRef([]);a.useEffect(()=>n.subscribe(()=>{w(n.get("mode")),N(n.get("fields"))}),[n]),a.useEffect(()=>()=>v.current.forEach(t=>window.clearTimeout(t)),[]);const i=a.useMemo(()=>F.slice(0,r),[r]),d=y==="assisted",o=d?Math.max(0,r-2):0;a.useEffect(()=>{const t={};i.forEach((s,l)=>{d&&l<o&&(t[s.key]=s.system)}),f(t),g({}),x(0)},[y,r]);const m=i.length-o,E=i.filter((t,s)=>c[t.key]&&!(d&&s<o&&!k[t.key])).length,j=(t,s)=>{f(l=>({...l,[t]:s})),x(l=>l+1)},S=()=>{i.forEach((t,s)=>{if(c[t.key]||d&&i.findIndex(p=>p.key===t.key)<o)return;const l=window.setTimeout(()=>j(t.key,`示例值 ${s+1}`),300*s);v.current.push(l)})},u=i.every(t=>c[t.key]);return e.jsx($,{entryId:b,schema:h,children:e.jsxs("div",{className:"tl-field",children:[e.jsx("p",{className:"tl-hint",children:"同一张表单两种模式:manual 全部手填,assisted 系统代填并锁定——复杂度没有消失,只是换了承担方。 One form, two modes: manual fills everything, assisted delegates to the system — complexity moves, it never vanishes."}),e.jsxs("div",{className:"tl-card",children:[e.jsx("p",{className:"tl-form-title",children:"寄件表单 Shipping form"}),i.map((t,s)=>{const l=d&&s<o&&!k[t.key];return e.jsxs("div",{className:"tl-row",children:[e.jsx("label",{htmlFor:`tl-${t.key}`,children:t.label}),c[t.key]?e.jsxs("span",{className:"tl-value",children:[c[t.key],l&&e.jsx("button",{type:"button",className:"tl-unlock",onClick:()=>{g(p=>({...p,[t.key]:!0})),x(p=>p+1)},children:"修改 change"})]}):l?e.jsx("span",{className:"tl-lock",children:"系统代填 by system"}):e.jsx("button",{type:"button",id:`tl-${t.key}`,className:"tl-fill",onClick:()=>j(t.key,`示例值 ${s+1}`),children:"填写 fill"})]},t.key)}),e.jsxs("div",{className:"tl-actions",children:[e.jsx("button",{type:"button",className:"tl-btn",onClick:S,disabled:u,children:"演示填写 Auto-fill demo"}),e.jsx("button",{type:"button",className:"tl-btn",disabled:!u,style:u?{background:"color-mix(in oklab, var(--ok) 22%, transparent)",borderColor:"var(--ok)",color:"var(--ok)"}:void 0,children:"提交 Submit"})]})]}),e.jsxs("div",{className:"tl-meter",children:[e.jsx("strong",{children:"复杂度承担 Complexity borne by"}),e.jsxs("div",{className:"tl-bar",role:"img","aria-label":`用户承担 ${m} 项,系统承担 ${o} 项`,children:[e.jsx("span",{className:"user",style:{width:`${m/i.length*100}%`}}),e.jsx("span",{className:"sys",style:{width:`${o/i.length*100}%`}})]}),e.jsxs("div",{className:"tl-legend",children:[e.jsxs("span",{children:["■ 用户 user ",m," 项"]}),e.jsxs("span",{children:["■ 系统 system ",o," 项"]}),e.jsxs("span",{children:["点击 ",z," 次"]})]})]}),e.jsxs("aside",{className:"tl-panel","aria-label":"当前模式 Current mode",children:[e.jsx("b",{children:"当前模式 Mode"}),e.jsxs("p",{style:{margin:0},children:[d?"assisted 系统代办":"manual 全手动",e.jsx("br",{}),"字段 fields: ",r,e.jsx("br",{}),"已就绪 ready: ",E,"/",r,e.jsx("br",{}),e.jsx("span",{style:{fontSize:11,opacity:.7},children:"assisted 里紫色=仍由用户承担;锁定项可「修改」解锁。"})]})]}),e.jsx("style",{children:D})]})})}export{A as default};
