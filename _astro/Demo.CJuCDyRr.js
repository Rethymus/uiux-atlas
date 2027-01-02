import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as o}from"./index.DLkBFFtG.js";import{g as F}from"./color.wuk2HjYX.js";import{D as B}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const I=`
.demo-stage { --kn-ring-width: 3px; }
.kn-field { position: absolute; inset: 0; }
.kn-skip {
  position: absolute;
  left: 50%;
  top: 8px;
  translate: -50% -200%;
  z-index: 5;
  border: 1px solid var(--accent);
  border-radius: 9px;
  padding: 7px 16px;
  background: var(--accent-dim);
  color: var(--text);
  font-size: 12px;
  cursor: pointer;
  transition: translate 0.15s ease;
}
.kn-skip:focus-visible { translate: -50% 0; }
/* 场景卡是普通卡片:面随主题,文字用 token——原先半透明白底继承主题浅色字,深色主题下洗白 */
.kn-scene {
  position: absolute;
  left: 50%;
  top: 50%;
  translate: -50% -50%;
  width: min(300px, calc(100% - 210px));
  padding: 16px 18px;
  border: 1px solid var(--border);
  border-radius: 14px;
  background: var(--surface);
  color: var(--text);
  font-size: 13px;
}
.kn-scene h3 { margin: 0 0 10px; font-size: 14px; }
.kn-toolbar { display: flex; gap: 6px; }
.kn-tb-btn {
  border: 1px solid var(--border);
  border-radius: 9px;
  padding: 6px 10px;
  background: var(--surface-2);
  color: var(--text);
  font-size: 12.5px;
  cursor: pointer;
}
.kn-tb-btn[tabindex="-1"] { opacity: 0.72; }
.kn-tabbar { display: flex; gap: 4px; margin-bottom: 8px; }
.kn-tab {
  border: 1px solid var(--border);
  border-bottom: 0;
  border-radius: 8px 8px 0 0;
  padding: 5px 12px;
  background: var(--surface-2);
  color: var(--text);
  font-size: 12.5px;
  cursor: pointer;
}
.kn-tab[aria-selected="true"] { background: var(--accent-dim); border-color: var(--accent); color: var(--text); font-weight: 650; }
.kn-panelbox { border: 1px solid var(--border); border-radius: 0 8px 8px 8px; padding: 10px; min-height: 56px; font-size: 12px; }
/* strong 焦点环(仅 ring=strong 时) */
.kn-field[data-ring="strong"] .kn-tb-btn:focus-visible,
.kn-field[data-ring="strong"] .kn-tab:focus-visible,
.kn-field[data-ring="strong"] .kn-open:focus-visible,
.kn-field[data-ring="strong"] .kn-skip:focus-visible,
.kn-field[data-ring="strong"] .kn-dialog-btn:focus-visible,
.kn-field[data-ring="strong"] .kn-x:focus-visible {
  outline: var(--kn-ring-width) solid oklch(0.45 0.16 260);
  outline-offset: 2px;
}
.kn-open {
  margin-top: 12px;
  border: 1px solid var(--accent);
  border-radius: 9px;
  padding: 7px 14px;
  background: var(--accent-dim);
  color: var(--text);
  font-size: 12.5px;
  cursor: pointer;
}
/* dialog */
.kn-backdrop {
  position: absolute;
  inset: 0;
  background: oklch(0.2 0.02 260 / 0.45);
  display: grid;
  place-items: center;
  z-index: 4;
}
.kn-dialog {
  width: min(260px, 80%);
  padding: 16px;
  border-radius: 12px;
  background: var(--surface);
  color: var(--text);
  border: 1px solid var(--border);
  font-size: 12.5px;
  box-shadow: 0 12px 40px oklch(0.2 0.02 260 / 0.4);
}
.kn-dialog h4 { margin: 0 0 8px; font-size: 13px; }
.kn-dialog-row { display: flex; gap: 6px; margin-top: 10px; }
.kn-dialog-btn,
.kn-x {
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 5px 12px;
  background: var(--surface-2);
  color: var(--text);
  font-size: 12px;
  cursor: pointer;
}
.kn-x { margin-left: auto; }
.kn-log {
  position: absolute;
  right: 12px;
  top: 34px;
  width: 176px;
  max-height: calc(100% - 60px);
  overflow: auto;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface);
  color: var(--text);
  font-size: 11px;
  line-height: 1.7;
}
.kn-log b { font-size: 12px; }
.kn-log ul { margin: 4px 0 0; padding: 0; list-style: none; font-variant-numeric: tabular-nums; }
.kn-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  max-width: 34%;
  font-size: 11px;
  line-height: 1.5;
  color: var(--text-dim);
}
.kn-live {
  position: absolute;
  left: -9999px;
  width: 1px; height: 1px; overflow: hidden;
}
@media (max-width: 900px) {
  /* V31 窄屏:取消绝对定位画布,改纵向文档流——按键日志恢复显示,说明不再与场景卡叠印。
     V32:整块从 ≤480 扩到 ≤900——481–900 原先仍是绝对定位画布:640 档默认态场景卡的下缘就压住说明首行,
     768 档「标签页」场景(卡更高)同样压说明(实测) */
  .kn-field { position: static; width: 100%; display: flex; flex-direction: column; gap: 10px; padding: 12px; }
  .kn-scene { position: static; translate: none; width: 100%; }
  .kn-log { position: static; width: 100%; max-height: 132px; }
  .kn-hint { position: static; max-width: none; }
}
@media (prefers-reduced-motion: reduce) {
  .kn-skip { transition: none; }
}
`;function J({entryId:g,schema:f}){const a=F(g,f),[s,z]=o.useState(()=>a.get("scene")),[D,N]=o.useState(()=>a.get("ring")),[k,m]=o.useState(0),[d,h]=o.useState(0),[R,v]=o.useState(!1),[y,T]=o.useState([]),j=o.useRef(null),p=o.useRef(null),x=o.useRef(null),w=o.useRef(0);w.current=k,o.useEffect(()=>a.subscribe(()=>{z(a.get("scene")),N(a.get("ring"))}),[a]);const i=(t,n)=>{T(r=>[{key:t,effect:n},...r].slice(0,6)),x.current&&(x.current.textContent=`${t}: ${n}`)},l=["加粗 Bold","斜体 Italic","链接 Link"],S=t=>{const n=(w.current+t+l.length)%l.length;m(n),i(t>0?"→":"←",`焦点移动 focus → ${l[n]}`),requestAnimationFrame(()=>{document.getElementById(`kn-tb-${n}`)?.focus()})},A=t=>{t.key==="ArrowRight"&&(t.preventDefault(),S(1)),t.key==="ArrowLeft"&&(t.preventDefault(),S(-1))},c=["概览 Overview","数据 Data","设置 Settings"],C=t=>{if(t.key==="ArrowRight"||t.key==="ArrowLeft"){t.preventDefault();const n=t.key==="ArrowRight"?1:-1,r=(d+n+c.length)%c.length;h(r),i(t.key,`选中并移动 focus → ${c[r]}`),requestAnimationFrame(()=>document.getElementById(`kn-tab-${r}`)?.focus())}},$=t=>{if(t.key==="Escape"){t.preventDefault(),b();return}if(t.key==="Tab"){t.preventDefault();const n=p.current?.querySelectorAll("button");if(!n||n.length<2)return;const r=n[0],u=n[n.length-1],E=document.activeElement;t.shiftKey?(E===r?u:r).focus():(E===u?r:u).focus()}},K=()=>{v(!0),i("Enter","打开对话框 open · Tab 已困焦 trapped"),requestAnimationFrame(()=>{p.current?.querySelector("button")?.focus()})},b=()=>{v(!1),i("Esc","关闭并归还焦点 focus returned → 触发按钮 opener"),j.current?.focus()};return e.jsx(B,{entryId:g,schema:f,children:e.jsxs("div",{className:"kn-field","data-ring":D,children:[e.jsx("button",{type:"button",className:"kn-skip",onClick:()=>document.getElementById("kn-scene-main")?.focus(),children:"跳到主内容 Skip to main content"}),e.jsxs("div",{id:"kn-scene-main",className:"kn-scene",tabIndex:-1,onKeyDown:s==="toolbar"?A:s==="tabs"?C:void 0,children:[s==="toolbar"&&e.jsxs(e.Fragment,{children:[e.jsx("h3",{children:"工具栏 Toolbar(roving focus)"}),e.jsx("div",{className:"kn-toolbar",role:"toolbar","aria-label":"格式工具栏 Format toolbar",children:l.map((t,n)=>e.jsx("button",{id:`kn-tb-${n}`,type:"button",className:"kn-tb-btn",tabIndex:n===k?0:-1,onClick:()=>{m(n),i("Enter",`激活 activate → ${t}`)},children:t},t))}),e.jsx("p",{style:{fontSize:11,opacity:.65,margin:"8px 0 0"},children:"Tab 只进一次,方向键在内部移动(07§35)。"})]}),s==="tabs"&&e.jsxs(e.Fragment,{children:[e.jsx("h3",{children:"标签页 Tabs(选中随焦点)"}),e.jsx("div",{className:"kn-tabbar",role:"tablist","aria-label":"示例标签 Sample tabs",children:c.map((t,n)=>e.jsx("button",{id:`kn-tab-${n}`,type:"button",role:"tab","aria-selected":n===d,tabIndex:n===d?0:-1,className:"kn-tab",onClick:()=>{h(n),i("Enter",`激活 activate → ${t}`)},children:t},t))}),e.jsx("div",{className:"kn-panelbox",role:"tabpanel",children:"面板已预载 → 方向键切换时选中随焦点;焦点环与选中填充是两种视觉(focus ≠ selection,07§35)。"})]}),s==="dialog"&&e.jsxs(e.Fragment,{children:[e.jsx("h3",{children:"对话框 Dialog(困焦与归还)"}),e.jsx("p",{style:{fontSize:12,margin:"0 0 0"},children:"打开对话框后:Tab 循环困焦、Esc 关闭、焦点自动回到「打开」按钮(07§36 键位表)。"}),e.jsx("button",{ref:j,type:"button",className:"kn-open",onClick:K,children:"打开对话框 Open"})]})]}),R&&e.jsx("div",{className:"kn-backdrop",onKeyDown:$,children:e.jsxs("div",{className:"kn-dialog",role:"dialog","aria-modal":"true","aria-label":"确认操作 Confirm",ref:p,children:[e.jsx("h4",{children:"确认删除该项?"}),e.jsx("p",{style:{margin:0,opacity:.75},children:"此操作可撤销(演示)。"}),e.jsxs("div",{className:"kn-dialog-row",children:[e.jsx("button",{type:"button",className:"kn-dialog-btn",onClick:b,children:"确认 Confirm"}),e.jsx("button",{type:"button",className:"kn-x",onClick:b,children:"取消 Cancel"})]})]})}),e.jsxs("aside",{className:"kn-log","aria-hidden":"false","aria-label":"按键日志 Key log",children:[e.jsx("b",{children:"按键日志 Key log"}),e.jsxs("ul",{children:[y.length===0&&e.jsx("li",{style:{color:"var(--text-dim)"},children:"用键盘试试… try the keyboard…"}),y.map((t,n)=>e.jsxs("li",{children:[e.jsxs("b",{children:["[",t.key,"]"]})," ",t.effect]},n))]})]}),e.jsx("span",{ref:x,className:"kn-live","aria-live":"polite"}),e.jsx("p",{className:"kn-hint",children:"全程别碰鼠标:Tab、方向键、Enter、Esc 走完每个场景;切 ring=strong 看自定义焦点环。 Ditch the mouse: Tab, arrows, Enter, Esc complete every scene; try ring=strong for the custom ring."}),e.jsx("style",{children:I})]})})}export{J as default};
