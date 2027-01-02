import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r}from"./index.DLkBFFtG.js";import{g as F}from"./color.wuk2HjYX.js";import{D as A,d as R}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const O=a=>[{id:"sel-opt-bj",value:a("北京 Beijing","Beijing")},{id:"sel-opt-sh",value:a("上海 Shanghai","Shanghai")},{id:"sel-opt-gz",value:a("广州 Guangzhou","Guangzhou")},{id:"sel-opt-sz",value:a("深圳 Shenzhen","Shenzhen")},{id:"sel-opt-hz",value:a("杭州 Hangzhou","Hangzhou")}],K=`
.sel-stage { width: min(280px, calc(100% - 48px)); }
.sel-wrap { position: relative; }
.sel-trigger {
  width: 100%;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  background: #fff;
  color: rgba(0, 0, 0, 0.88);
  cursor: pointer;
  transition: border-color 0.2s cubic-bezier(0.645, 0.045, 0.355, 1), box-shadow 0.2s cubic-bezier(0.645, 0.045, 0.355, 1);
}
.sel-trigger:hover { border-color: #1677ff; }
.sel-stage[data-size="sm"] .sel-trigger { height: 24px; font-size: 12px; padding: 0 8px; border-radius: 4px; }
.sel-stage[data-size="md"] .sel-trigger { height: 32px; font-size: 14px; padding: 0 12px; border-radius: 6px; }
.sel-stage[data-size="lg"] .sel-trigger { height: 40px; font-size: 16px; padding: 0 12px; border-radius: 6px; }
.sel-stage[data-status="default"] .sel-trigger { border-color: #d9d9d9; }
.sel-stage[data-status="error"] .sel-trigger { border-color: #ff4d4f; }
.sel-stage[data-status="warning"] .sel-trigger { border-color: #faad14; }
.sel-stage[data-clearable="on"] .sel-trigger { padding-right: 30px; }
.sel-trigger:focus-visible { outline: 2px solid #1677ff; outline-offset: -2px; }
.sel-trigger[aria-expanded="true"] { border-color: #1677ff; box-shadow: 0 0 0 2px color-mix(in srgb, #1677ff 25%, transparent); }
.is-placeholder { color: rgba(0, 0, 0, 0.25); }
.sel-arrow { font-size: 10px; color: rgba(0, 0, 0, 0.45); }
.sel-clear {
  position: absolute;
  top: 50%;
  translate: 0 -50%;
  right: 24px;
  z-index: 2;
  width: 18px;
  height: 18px;
  border: 0;
  border-radius: 50%;
  padding: 0;
  display: grid;
  place-items: center;
  font-size: 12px;
  line-height: 1;
  cursor: pointer;
  color: rgba(0, 0, 0, 0.45);
  background: rgba(0, 0, 0, 0.06);
}
.sel-clear:hover { color: rgba(0, 0, 0, 0.88); background: rgba(0, 0, 0, 0.12); }
.sel-list {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  width: 100%;
  margin: 0;
  padding: 4px;
  box-sizing: border-box;
  list-style: none;
  max-height: 256px;
  overflow: auto;
  background: #fff;
  border-radius: 6px;
  z-index: 10;
  box-shadow: 0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 9px 28px 8px rgba(0, 0, 0, 0.05);
  animation: sel-pop 0.2s cubic-bezier(0.645, 0.045, 0.355, 1) both;
}
@keyframes sel-pop {
  from { opacity: 0; translate: 0 -4px; }
  to { opacity: 1; translate: 0 0; }
}
.sel-opt {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 5px 8px;
  border-radius: 4px;
  font-size: 14px;
  color: rgba(0, 0, 0, 0.88);
  cursor: pointer;
}
.sel-opt:hover, .sel-opt.is-active { background: rgba(0, 0, 0, 0.04); }
.sel-opt[aria-selected="true"] { background: #E6F4FF; color: #1677ff; }
.sel-opt[aria-selected="true"]:hover, .sel-opt[aria-selected="true"].is-active { background: color-mix(in srgb, #E6F4FF 75%, #91CAFF); }
.sel-check { font-size: 12px; }
.sel-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  margin: 0;
  font-size: 12px;
  color: var(--text-dim);
}
@media (prefers-reduced-motion: reduce) {
  .sel-trigger { transition: none; }
  .sel-list { animation: none; }
}
`;function G({entryId:a,schema:b,locale:k}){const c=R(k),d=O(c),o=F(a,b),[j,E]=r.useState(()=>o.get("size")),[S,D]=r.useState(()=>o.get("status")),[h,C]=r.useState(()=>o.get("clearable")),[n,u]=r.useState(null),[s,g]=r.useState(!1),[i,x]=r.useState(0),m=r.useRef(null),f=r.useRef(null),v=r.useRef(null);r.useEffect(()=>o.subscribe(()=>{E(o.get("size")),D(o.get("status")),C(o.get("clearable"))}),[o]),r.useEffect(()=>{if(!s)return;const e=l=>{const w=m.current;w&&!w.contains(l.target)&&g(!1)};return document.addEventListener("pointerdown",e),()=>document.removeEventListener("pointerdown",e)},[s]),r.useEffect(()=>{!s||i<0||document.getElementById(d[i].id)?.scrollIntoView({block:"nearest"})},[s,i]);const z=()=>{v.current=n,x(Math.max(0,d.findIndex(e=>e.value===n))),g(!0)},p=(e=!1)=>{e&&u(v.current),g(!1)},y=e=>{u(d[e].value),p(),f.current?.focus()},N=e=>{if(e.key==="ArrowDown"||e.key==="ArrowUp"){if(e.preventDefault(),!s){z();return}x(l=>e.key==="ArrowDown"?Math.min(l+1,d.length-1):Math.max(l-1,0))}else e.key==="Enter"||e.key===" "?s&&(e.preventDefault(),i>=0&&y(i)):e.key==="Escape"?s&&(e.preventDefault(),p(!0)):e.key==="Tab"&&p()};return t.jsxs(A,{entryId:a,schema:b,children:[t.jsx("div",{className:"sel-stage","data-size":j,"data-status":S,"data-clearable":h,children:t.jsxs("div",{className:"sel-wrap",ref:m,children:[t.jsxs("button",{type:"button",ref:f,className:"sel-trigger",role:"combobox","aria-haspopup":"listbox","aria-expanded":s,"aria-controls":s?"sel-city-list":void 0,"aria-activedescendant":s&&i>=0?d[i].id:void 0,"aria-label":c("城市 City","City"),onClick:()=>s?p():z(),onKeyDown:N,children:[t.jsx("span",{className:n==null?"is-placeholder":void 0,children:n??c("请选择城市 Pick a city","Pick a city")}),t.jsx("span",{className:"sel-arrow","aria-hidden":"true",children:"▾"})]}),h==="on"&&n!=null&&t.jsx("button",{type:"button",className:"sel-clear","aria-label":c("清空选择 Clear selection","Clear selection"),onClick:()=>{u(null),f.current?.focus()},children:"×"}),s&&t.jsx("ul",{className:"sel-list",id:"sel-city-list",role:"listbox","aria-label":c("城市 Cities","Cities"),children:d.map((e,l)=>t.jsxs("li",{id:e.id,role:"option","aria-selected":n===e.value,className:`sel-opt${l===i?" is-active":""}`,onClick:()=>y(l),onMouseEnter:()=>x(l),children:[t.jsx("span",{children:e.value}),n===e.value&&t.jsx("span",{className:"sel-check","aria-hidden":"true",children:"✓"})]},e.id))})]})}),t.jsx("style",{children:K}),t.jsx("p",{className:"sel-hint",children:c("键盘 Keyboard:↓/↑ 高亮 · Enter 确认 · Esc 关闭并恢复 · 点击外部关闭","Keyboard: ↑/↓ to highlight · Enter to confirm · Esc to close and restore · click outside to close")})]})}export{G as default};
