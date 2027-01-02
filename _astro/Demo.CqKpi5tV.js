import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as a}from"./index.DLkBFFtG.js";import{g as E}from"./color.wuk2HjYX.js";import{D as M}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const F=`
.jk-field { position: absolute; inset: 0; }
/* 设置面板是普通卡片:面随主题,文字用 token——原先半透明白底继承主题浅色字,深色主题下洗白 */
.jk-panel {
  position: absolute;
  left: 50%;
  top: 50%;
  translate: -50% -50%;
  width: min(330px, calc(100% - 190px));
  padding: 18px 20px;
  border: 1px solid var(--border);
  border-radius: 14px;
  background: var(--surface);
  color: var(--text);
  font-size: 13px;
}
.jk-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 0;
  border-bottom: 1px solid var(--border);
}
.jk-row label { font-weight: 600; }
.jk-switch {
  position: relative;
  width: 44px;
  height: 26px;
  border: 0;
  border-radius: 999px;
  background: var(--border);
  cursor: pointer;
  transition: background 0.15s ease;
}
.jk-switch::after {
  content: "";
  position: absolute;
  left: 3px;
  top: 3px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #fff;
  translate: 0 0;
  transition: translate 0.15s ease;
}
.jk-switch[aria-checked="true"] { background: var(--accent); }
.jk-switch[aria-checked="true"]::after { translate: 18px 0; }
.jk-slider {
  width: 150px;
  accent-color: var(--accent);
}
.jk-slider[data-reversed="true"] { direction: rtl; }
.jk-save {
  display: block;
  margin: 14px 0 0 auto;
  border: 1px solid var(--accent);
  border-radius: 10px;
  padding: 8px 18px;
  background: var(--accent-dim);
  color: var(--text);
  font-size: 13px;
  cursor: pointer;
}
/* alien 反范式 */
.jk-panel[data-variant="alien"] .jk-row { direction: rtl; border-bottom-style: dashed; }
.jk-panel[data-variant="alien"] .jk-save {
  background: transparent;
  border-color: transparent;
  color: var(--text-dim);
  font-size: 11px;
  padding: 4px;
}
.jk-moon {
  border: 0;
  background: transparent;
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
  padding: 2px;
  border-radius: 8px;
}
.jk-moon[aria-pressed="true"] { background: oklch(0.4 0.06 265 / 0.25); }
.jk-note {
  margin: 12px 0 0;
  font-size: 11px;
  color: var(--danger);
}
.jk-task {
  position: absolute;
  left: 12px;
  top: 48px;
  max-width: 34%;
  font-size: 12px;
  line-height: 1.6;
}
.jk-task strong { display: block; font-size: 13px; }
.jk-task button {
  margin-top: 6px;
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 4px 10px;
  background: var(--surface-2);
  color: var(--text);
  font-size: 12px;
  cursor: pointer;
}
.jk-score {
  position: absolute;
  right: 12px;
  top: 34px;
  width: 168px;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface);
  color: var(--text);
  font-size: 12px;
  line-height: 1.7;
  font-variant-numeric: tabular-nums;
}
.jk-score b { font-size: 13px; }
.jk-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  max-width: 34%;
  font-size: 11px;
  line-height: 1.5;
  color: var(--text-dim);
}
@media (max-width: 900px) {
  /* V31 窄屏:设置面板从居中悬浮卡改为文档流堆叠——面板不再盖住任务文案与「开始计时」,
     360/768 两档同一根因,一并修掉;成绩与提示随之回到文档流 */
  .jk-field { position: static; width: 100%; display: flex; flex-direction: column; gap: 12px; padding: 12px 4px; }
  .jk-task { position: static; max-width: none; }
  .jk-panel { position: static; translate: none; width: min(330px, 100%); margin: 0 auto; }
  .jk-score { position: static; width: auto; }
  .jk-hint { position: static; max-width: none; }
}
@media (prefers-reduced-motion: reduce) {
  .jk-switch, .jk-switch::after { transition: none; }
}
`;function T({entryId:u,schema:m}){const r=E(u,m),[g,v]=a.useState(()=>r.get("variant")),[w,y]=a.useState(()=>r.get("hint")),[n,h]=a.useState(!1),[d,c]=a.useState(!1),[s,p]=a.useState(80),[N,j]=a.useState(0),[o,k]=a.useState(null),[l,S]=a.useState({familiar:null,alien:null}),b=a.useRef(0);a.useEffect(()=>r.subscribe(()=>{v(r.get("variant")),y(r.get("hint"))}),[r]);const i=g==="alien",f=d&&(i?s===100:s===0);a.useEffect(()=>{if(n&&f&&o==null){const t=performance.now()-b.current;k(t),h(!1),S(x=>({...x,[i?"alien":"familiar"]:x[i?"alien":"familiar"]==null?t:Math.min(x[i?"alien":"familiar"],t)}))}},[n,f,o,i]);const z=()=>{c(!1),p(i?100:80),j(0),k(null),b.current=performance.now(),h(!0)},C=()=>{n&&j(t=>t+1)};return e.jsxs(M,{entryId:u,schema:m,children:[e.jsxs("div",{className:"jk-field",children:[e.jsxs("div",{className:"jk-task",children:[e.jsx("strong",{children:"任务 Task"}),w==="show"?e.jsx("p",{style:{margin:0},children:"打开夜间模式,并把音量调到最小。 Enable night mode and set volume to minimum."}):e.jsx("p",{style:{margin:0,color:"var(--text-dim)"},children:"提示已隐藏,自己找 / Hint hidden — find it yourself"}),e.jsx("button",{type:"button",onClick:z,children:n?"重置 Reset":"开始计时 Start"}),n&&e.jsx("span",{"aria-live":"polite",children:"⏱ 计时中… timing"}),o!=null&&e.jsxs("span",{"aria-live":"polite",children:["✔ 用时 ",Math.round(o/100)/10,"s"]})]}),e.jsxs("div",{className:"jk-panel","data-variant":i?"alien":"familiar",children:[i?e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"jk-row",children:[e.jsx("button",{type:"button",className:"jk-moon","aria-pressed":d,"aria-label":"月亮(疑似夜间模式?)Moon (maybe night mode?)",onClick:()=>c(t=>!t),children:"🌙"}),e.jsx("span",{style:{fontSize:12,color:"var(--text-dim)"},children:"外观 Appearance?"})]}),e.jsxs("div",{className:"jk-row",children:[e.jsx("input",{type:"range",className:"jk-slider","data-reversed":"true",min:0,max:100,value:s,"aria-label":"声音(反向:左大声右静音)Sound (reversed: left loud, right quiet)",onChange:t=>p(Number(t.target.value))}),e.jsx("span",{style:{fontSize:12,color:"var(--text-dim)"},children:s})]}),e.jsx("button",{type:"button",className:"jk-save",onClick:C,children:"↩ some-text"})]}):e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"jk-row",children:[e.jsx("label",{htmlFor:"jk-night",children:"夜间模式 Night mode"}),e.jsx("button",{type:"button",id:"jk-night",className:"jk-switch",role:"switch","aria-checked":d,onClick:()=>c(t=>!t)})]}),e.jsxs("div",{className:"jk-row",children:[e.jsx("label",{htmlFor:"jk-vol",children:"音量 Volume"}),e.jsx("input",{type:"range",id:"jk-vol",className:"jk-slider",min:0,max:100,value:s,onChange:t=>p(Number(t.target.value))}),e.jsx("span",{style:{fontSize:12,color:"var(--text-dim)"},children:s})]}),e.jsx("button",{type:"button",className:"jk-save",children:"保存 Save"})]}),i&&e.jsx("p",{className:"jk-note",children:"⚠ 反范式演示:真实产品请给图标可读名称并遵循惯例。Anti-pattern exhibit."})]}),e.jsxs("aside",{className:"jk-score","aria-label":"最近成绩 Latest score",children:[e.jsx("b",{children:"最近成绩 Latest"}),e.jsxs("p",{style:{margin:0},children:["熟悉范式 familiar: ",l.familiar==null?"—":`${Math.round(l.familiar/100)/10}s`,e.jsx("br",{}),"反范式 alien: ",l.alien==null?"—":`${Math.round(l.alien/100)/10}s`,e.jsx("br",{}),"本次误触 misclicks: ",N]})]}),e.jsx("p",{className:"jk-hint",children:"同一任务分别用两种范式完成一次,对比计时——期望来自你用过的其他产品。 Complete the task once per paradigm and compare — expectations come from other products."})]}),e.jsx("style",{children:F})]})}export{T as default};
