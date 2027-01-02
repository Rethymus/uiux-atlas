import{j as a}from"./jsx-runtime.D_zvdyIk.js";import{r as i}from"./index.DLkBFFtG.js";import{g as q}from"./color.wuk2HjYX.js";import{D as T}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const G=b=>{const g=b.match(/\d/);return g?g.at(0)??null:null},J=`
.pin-stage {
  position: absolute;
  inset: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 14px 16px;
}
.pin-field {
  position: relative;
  flex: 1 1 300px;
  min-height: 360px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 22px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--bg-raised);
  overflow: hidden;
}
.pin-caption {
  margin: 0;
  font-size: 12px;
  color: var(--text-mute);
}
.pin-group {
  display: flex;
  align-items: center;
  gap: var(--pin-gap, 8px);
}
.pin-slot {
  width: var(--pin-size, 44px);
  height: var(--pin-size, 44px);
  border: 1.5px solid var(--border-strong);
  border-radius: var(--pin-radius, 10px);
  background: var(--bg);
  color: var(--text);
  font: 600 calc(var(--pin-size, 44px) * 0.42) / 1 var(--font-mono, ui-monospace, monospace);
  text-align: center;
  caret-color: var(--accent);
  padding: 0;
  transition: border-color 140ms ease, box-shadow 140ms ease;
}
.pin-slot:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 32%, transparent);
}
/* 无限呼吸动画已移除(2026-12-12):常驻动画让舞台静置不下来(demo 门禁 stage-unstable),
   焦点指示由静态聚焦环承担——可见反馈不依赖动画,RM/非 RM 同形 */
.pin-slot[data-filled="true"] {
  border-color: color-mix(in srgb, var(--accent) 55%, var(--border-strong));
}
.pin-actions {
  display: flex;
  gap: 10px;
}
.pin-btn {
  min-width: 88px;
  min-height: 44px;
  padding: 0 14px;
  border: 1px solid var(--border-strong);
  border-radius: 8px;
  background: var(--bg-raised);
  color: var(--text);
  font-size: 13px;
  cursor: pointer;
}
.pin-btn:hover { border-color: var(--accent); }
.pin-btn:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
.pin-verified {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 16px;
  border: 1px solid color-mix(in srgb, var(--ok, #3fae6a) 55%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, var(--ok, #3fae6a) 12%, transparent);
  color: var(--text);
  font-size: 13px;
}
.pin-verified .dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--ok, #3fae6a);
}
.pin-panel {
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
.pin-panel-title {
  margin: 0;
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-mute);
}
.pin-log {
  margin: 0;
  padding: 0;
  list-style: none;
  overflow-y: auto;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.pin-log li {
  font-size: 12px;
  line-height: 1.5;
  color: var(--text-soft);
  font-variant-numeric: tabular-nums;
}
.pin-log li[data-kind="event"] {
  color: var(--accent);
}
.pin-status {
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
  .pin-stage { position: static; width: 100%; }
}
@media (max-width: 640px) {
  .pin-panel { max-width: 100%; height: 240px; min-height: 0; }
  /* V31 窄屏:PIN 组允许换行(放不下才折)——修「6 格首尾被卡缘切半」;选 wrap 而非 min()
     收缩:槽格保留参数尺寸,digits=8 时同样成立 */
  .pin-group { flex-wrap: wrap; justify-content: center; max-width: 100%; }
}
/* V27 补:768 档(场地内容区 654px)里场地 340 + 面板 300 + 间距 12 + 边框 4 = 656,差 2px 就折行、读数面板孤零零落在场地下方;
   场地基准宽度收到 300px,768 / 900 两档并排放得下(更窄时照旧折行) */
@media (max-width: 900px) {
  .pin-field { flex-basis: 300px; }
}
/* V27 补:这条的场景也自带 16px 左右内边距——768 档场景内容区只有 604px,场地 300 + 面板 300 + 间距 12 = 612,差 8px 折行、读数面板孤零零落在
   场地下方(上一轮把缩略联系表看成了并排,成品原尺寸截图才看出来);内边距收到 8px(620px)并排放得下。场地的 flex-grow 给 999、面板给 1:
   并排时空余几乎全归场地(面板仍是 300),真放不下折行时面板独占一行、撑满行宽;面板最小高度 240(并排时仍随场地拉到同高) */
@media (max-width: 900px) {
  .pin-stage { padding-inline: 8px; }
  .pin-field { flex-grow: 999; }
  .pin-panel { flex-grow: 1; min-height: 240px; }
}
`;function te({entryId:b,schema:g}){const d=q(b,g),v=()=>({digits:d.get("digits"),mask:d.get("mask"),size:d.get("size"),gap:d.get("gap"),radius:d.get("radius")}),[E,k]=i.useState(v);i.useEffect(()=>{const e=d.subscribe(()=>k(v()));return k(v()),e},[d]);const{digits:S,mask:$,size:O,gap:Q,radius:U}=E,n=Number(S),[j,m]=i.useState(()=>Array.from({length:n},()=>"")),[C,h]=i.useState(!1),[F,D]=i.useState("默认态:六格验证码组待输入 default idle"),[N,L]=i.useState([]),R=i.useRef(0),w=i.useRef(new Map),y=i.useRef(null),p=(e,t="path")=>{R.current+=1,L(r=>[...r.slice(-23),{id:R.current,text:e,kind:t}])},c=e=>{requestAnimationFrame(()=>{w.current.get(e)?.focus()})},z=i.useRef(!1);i.useEffect(()=>{if(!z.current){z.current=!0;return}m(e=>{const t=e.slice(0,n).map(s=>/\d/.test(s)?s:""),r=t.filter(Boolean).length;for(;t.length<n;)t.push("");p(`digits 重排为 ${n} 位 · 已填前缀保留 ${r} 位 · 焦点落首个空位`);const o=t.findIndex(s=>!s);return c(o===-1?n-1:o),t}),h(!1)},[n]),i.useEffect(()=>{y.current?.scrollTo({top:y.current.scrollHeight})},[N]);const A=e=>{h(!0),D(`onFinish: 序列已填满 (${e})`),p(`onFinish: 序列已填满 · 触发路径=${e}`,"event")},V=(e,t,r)=>{m(o=>{const s=!!o.at(e),l=o.map((u,K)=>K===e?t:u),f=e+1,x=l.every(u=>u!=="");return c(f<n?f:n-1),p(s?`第 ${e+1} 位覆盖为 ${t} · 焦点跳下一格 (${r})`:`第 ${e+1} 位回填 ${t} · 焦点自动跳格 (${r})`),f>=n&&x&&A(r),l})},P=(e,t)=>{const r=G(t);r&&V(e,r,"键入 typed")},B=(e,t)=>{if(t.key==="ArrowLeft"&&e>0){t.preventDefault(),c(e-1),p(`方向键 ← 移至第 ${e} 位`);return}if(t.key==="ArrowRight"&&e<n-1){t.preventDefault(),c(e+1),p(`方向键 → 移至第 ${e+2} 位`);return}if(t.key==="Home"){t.preventDefault(),c(0);return}if(t.key==="End"){t.preventDefault(),c(n-1);return}t.key==="Backspace"&&(t.preventDefault(),m(r=>r.at(e)??""?(h(!1),p(`退格 · 第 ${e+1} 位清位 · 焦点留原地`),r.map((s,l)=>l===e?"":s)):e>0?(h(!1),p(`退格 · 空位回跳至第 ${e} 位并清位`),c(e-1),r.map((s,l)=>l===e-1?"":s)):r))},I=(e,t)=>{const o=(t.clipboardData.getData("text").match(/\d/g)??[]).slice(0,n-e);o.length!==0&&(t.preventDefault(),m(s=>{const l=e+o.length-1,f=s.map((x,u)=>u>=e&&u<=l?o.at(u-e)??x:x);return c(l),p(`粘贴 ${o.length} 位 · 按位分发至第 ${e+1}–${l+1} 位 · 焦点落最后填充位`,"event"),f.every(x=>x!=="")&&A("粘贴 paste"),f}))},M=()=>{m(Array.from({length:n},()=>"")),h(!1),D("已清空重填 reset"),p("清空全部 · 焦点回首位"),c(0)},H=j.filter(Boolean).length;return a.jsxs(T,{entryId:b,schema:g,children:[a.jsx("style",{children:J}),a.jsxs("div",{className:"pin-stage",children:[a.jsxs("div",{className:"pin-field",children:[a.jsxs("p",{className:"pin-caption",children:["输入矩阵 序列×①×即时 · ",n," 位定长 · 已填 ",H,"/",n]}),a.jsx("div",{className:"pin-group",role:"group","aria-label":`验证码,${n} 位数字`,children:j.map((e,t)=>a.jsx("input",{ref:r=>{r?w.current.set(t,r):w.current.delete(t)},className:"pin-slot",type:"text",inputMode:"numeric",maxLength:1,autoComplete:t===0?"one-time-code":"off",value:$==="asterisk"&&e?"*":e,"data-filled":e?"true":"false","aria-label":`第 ${t+1} 位,共 ${n} 位${e?`,已填${$==="asterisk"?"(已掩码)":""}`:""}`,onChange:r=>P(t,r.target.value),onKeyDown:r=>B(t,r),onPaste:r=>I(t,r),onFocus:r=>{r.target.value&&r.target.select()}},t))}),a.jsx("div",{className:"pin-actions",children:a.jsx("button",{type:"button",className:"pin-btn",onClick:M,children:"清空重填"})}),C&&a.jsxs("div",{className:"pin-verified","data-verified":"true",children:[a.jsx("span",{className:"dot","aria-hidden":"true"}),"验证通过(占位) · onFinish 已触发"]})]}),a.jsxs("div",{className:"pin-panel",role:"group","aria-label":"读数条 Readouts",children:[a.jsx("p",{className:"pin-panel-title",children:"读数条 Readouts"}),a.jsx("ul",{className:"pin-log",ref:y,children:N.map(e=>a.jsx("li",{"data-kind":e.kind,children:e.text},e.id))}),a.jsxs("p",{className:"pin-status",role:"status",children:["上次动作:",F]})]})]})]})}export{te as default};
