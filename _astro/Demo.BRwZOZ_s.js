import{j as r}from"./jsx-runtime.D_zvdyIk.js";import{r as t}from"./index.DLkBFFtG.js";import{D as B,d as D}from"./DemoStage.Dx5wmvI7.js";import{g as z}from"./color.wuk2HjYX.js";import"./shareLink.m3Dz0cQV.js";import"./platform-capabilities.B_ZGtmfQ.js";const E=`
.tag-scene {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  width: 100%;
  padding: 8px 12px;
}
.tag-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 10px;
  max-width: 460px;
}
/* 标签基座:fontSizeSM 12 / borderRadiusSM 4 / colorBorder #d9d9d9;
   高度与内边距为 demo 取值(22px / 0 7px,antd 源码档位未逐一核对) */
.tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 22px;
  padding: 0 7px;
  border: 1px solid transparent;
  border-radius: 4px;
  font-size: 12px;
  line-height: 1;
  white-space: nowrap;
  transition: opacity 0.18s ease, transform 0.18s ease;
}
.tag-scene[data-bordered="off"] .tag { border-color: transparent; }
.tag-closing { opacity: 0; transform: scale(0.85); }
/* 五色:Bg=阶1 / Border=阶3 / Text=阶9(@ant-design/colors 8.0.1 presets 官方阶值) */
.tag-red    { background: #fff1f0; border-color: #ffccc7; color: #820014; }
.tag-orange { background: #fff7e6; border-color: #ffd591; color: #873800; }
.tag-green  { background: #f6ffed; border-color: #b7eb8f; color: #135200; }
.tag-blue   { background: #e6f4ff; border-color: #91caff; color: #002c8c; }
/* 灰 = 无 color 默认形态:白底叠 2% 中性填充 / colorBorder / colorText 88% */
.tag-gray   { background: #fafafa; border-color: #d9d9d9; color: rgba(0, 0, 0, 0.88); }
/* 关闭按钮:必须带可访问名;颜色随标签文字(inherit) */
.tag-x {
  border: 0;
  background: none;
  padding: 0 0 0 2px;
  margin: 0 -1px 0 0;
  font-size: 13px;
  line-height: 1;
  color: inherit;
  opacity: 0.65;
  cursor: pointer;
  border-radius: 2px;
}
.tag-x:hover { opacity: 1; }
.tag-x:focus-visible { outline: 2px solid currentColor; outline-offset: 1px; opacity: 1; }
/* 五色对照(静态小样) */
.tag-legend { gap: 8px; opacity: 0.92; }
.tag-legend-label {
  font-size: 12px;
  color: var(--text-dim);
  margin-right: 2px;
}
/* 恢复入口:常驻渲染(禁用态),避免删除后焦点掉到 body */
.tag-reset {
  border: 1px solid #d9d9d9;
  background: #fff;
  border-radius: 4px;
  height: 24px;
  padding: 0 10px;
  font-size: 12px;
  color: rgba(0, 0, 0, 0.65);
  cursor: pointer;
}
.tag-reset:hover:not(:disabled) { border-color: #1677ff; color: #1677ff; }
.tag-reset:disabled { color: rgba(0, 0, 0, 0.25); border-color: #d9d9d9; cursor: not-allowed; }
.tag-reset:focus-visible { outline: 2px solid #1677ff; outline-offset: 2px; }
.tag-readout {
  font-family: var(--font-mono, monospace);
  font-size: 12px;
  color: var(--text-dim);
  text-align: center;
  overflow-wrap: anywhere;
}
@media (prefers-reduced-motion: reduce) {
  .tag { transition: none; }
}
`,$=o=>[{id:"todo",label:o("待办 Todo","Todo")},{id:"doing",label:o("进行中 Doing","Doing")},{id:"review",label:o("评审中 Review","Review")},{id:"done",label:o("已完成 Done","Done")}],G=o=>[{color:"red",label:o("红 Red","Red")},{color:"orange",label:o("橙 Orange","Orange")},{color:"green",label:o("绿 Green","Green")},{color:"blue",label:o("蓝 Blue","Blue")},{color:"gray",label:o("灰 Gray","Gray")}];function q({entryId:o,schema:g,locale:y}){const l=D(y),a=z(o,g),s=$(l),R=G(l),[f,j]=t.useState(()=>a.get("color")),[p,k]=t.useState(()=>a.get("closable")),[u,S]=t.useState(()=>a.get("bordered")),[n,b]=t.useState(()=>s.map(e=>e.id)),[x,m]=t.useState(null),h=t.useRef(void 0),c=t.useRef(null),v=t.useRef(new Map),w=t.useRef(null);t.useEffect(()=>{const e=a.subscribe(()=>{j(a.get("color")),k(a.get("closable")),S(a.get("bordered"))});return()=>{e(),window.clearTimeout(h.current)}},[a]),t.useEffect(()=>{if(!c.current)return;const e=c.current;c.current=null,e==="__reset__"?w.current?.focus():v.current.get(e)?.focus()},[n]);const T=e=>{if(x)return;const i=n.indexOf(e),d=n.filter(_=>_!==e),C=d[Math.min(i,d.length-1)];c.current=C??"__reset__",m(e),h.current=window.setTimeout(()=>{m(null),b(d)},180)},N=()=>b(s.map(e=>e.id));return r.jsxs(B,{entryId:o,schema:g,children:[r.jsxs("div",{className:"tag-scene","data-bordered":u,children:[r.jsxs("div",{className:"tag-row",role:"group","aria-label":l("可关闭标签组 Closable tag group","Closable tag group"),children:[s.map(e=>n.includes(e.id)?r.jsxs("span",{className:`tag tag-${f} ${x===e.id?"tag-closing":""}`,children:[e.label,p==="on"?r.jsx("button",{type:"button",className:"tag-x","aria-label":l(`移除标签 ${e.label} — Remove tag`,`Remove tag ${e.label}`),ref:i=>{v.current.set(e.id,i)},onClick:()=>T(e.id),children:"✕"}):null]},e.id):null),r.jsx("button",{type:"button",className:"tag-reset",disabled:n.length===s.length,ref:w,onClick:N,children:l("恢复全部 Restore","Restore")})]}),r.jsxs("div",{className:"tag-row tag-legend",children:[r.jsx("span",{className:"tag-legend-label",children:l("五色对照 Palette:","Palette:")}),R.map(e=>r.jsx("span",{className:`tag tag-${e.color}`,children:e.label},e.color))]}),r.jsxs("div",{className:"tag-readout","aria-live":"polite",children:["color=",f," · closable=",p," · bordered=",u," · remaining=",n.length,"/",s.length]})]}),r.jsx("style",{children:E})]})}export{q as default};
