import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as t}from"./index.DLkBFFtG.js";import{D as E,d as S}from"./DemoStage.Dx5wmvI7.js";import{g as I}from"./color.wuk2HjYX.js";import"./shareLink.m3Dz0cQV.js";import"./platform-capabilities.B_ZGtmfQ.js";const h=[{zh:"首页",en:"Home"},{zh:"资源",en:"Resources"},{zh:"组件",en:"Components"},{zh:"导航",en:"Navigation"},{zh:"面包屑",en:"Breadcrumb"}],D=`
.bc-scene { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; padding: 20px; }
.bc-frame {
  width: min(640px, 100%);
  background: #fff;
  color: rgba(0, 0, 0, 0.88); /* antd 中性文字 88%(06-antdesign.md §2.3-⑤) */
  border: 1px solid #f0f0f0;
  border-radius: 10px;
  box-shadow: 0 6px 16px 0 rgba(0,0,0,0.08), 0 3px 6px -4px rgba(0,0,0,0.12), 0 9px 28px 8px rgba(0,0,0,0.05);
  overflow: hidden;
  animation: bc-in 0.4s cubic-bezier(0.215, 0.61, 0.355, 1) both;
}
.bc-trail { padding: 14px 18px; border-bottom: 1px solid #f0f0f0; }
.bc-trail ol { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 4px; margin: 0; padding: 0; list-style: none; }
.bc-crumb {
  border: 0; background: none; cursor: pointer; font-family: inherit;
  font-size: 14px; padding: 2px 8px; border-radius: 6px; text-decoration: none;
  color: rgba(0, 0, 0, 0.65); /* colorTextSecondary 65%(§2.3-⑤) */
  transition: color 0.2s cubic-bezier(0.215, 0.61, 0.355, 1), background-color 0.2s cubic-bezier(0.215, 0.61, 0.355, 1);
}
.bc-crumb:hover { color: #1677ff; background: rgba(0, 0, 0, 0.04); } /* 主色 + 4% 中性填充 */
.bc-crumb:focus-visible { outline: 2px solid #1677ff; outline-offset: 1px; }
.bc-current { font-size: 14px; font-weight: 500; color: rgba(0, 0, 0, 0.88); padding: 2px 8px; }
.bc-sep { color: rgba(0, 0, 0, 0.45); font-size: 13px; user-select: none; }
.bc-expander {
  border: 1px solid #d9d9d9; background: #fff; border-radius: 6px;
  font-family: inherit; font-size: 14px; letter-spacing: 2px;
  padding: 1px 10px; cursor: pointer; color: rgba(0, 0, 0, 0.65); line-height: 1.5;
}
.bc-expander:hover { color: #1677ff; border-color: #1677ff; }
.bc-expander:focus-visible { outline: 2px solid #1677ff; outline-offset: 1px; }
.bc-collapse {
  border: 0; background: #e6f4ff; color: #1677ff; border-radius: 999px;
  font-family: inherit; font-size: 12px; padding: 2px 10px; cursor: pointer;
}
.bc-collapse:focus-visible { outline: 2px solid #1677ff; outline-offset: 1px; }
.bc-body { padding: 16px 18px 14px; }
.bc-body h4 { margin: 0 0 10px; font-size: 15px; font-weight: 650; }
.bc-skel { height: 10px; border-radius: 5px; background: #f0f0f0; margin-bottom: 8px; }
.bc-skel:last-of-type { width: 58%; }
.bc-hint {
  margin-top: 12px; display: inline-flex; align-items: center; gap: 6px;
  font-size: 12px; color: rgba(0, 0, 0, 0.65);
  background: #e6f4ff; border-radius: 999px; padding: 3px 12px;
}
@keyframes bc-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) {
  .bc-frame { animation: none; }
  .bc-crumb { transition: none; }
}
`;function A({entryId:p,schema:x,locale:g}){const n=S(g),a=I(p,x),[i,j]=t.useState(()=>a.get("separator")),[b,y]=t.useState(()=>a.get("maxItems")),[k,z]=t.useState(h.length),[f,c]=t.useState(!1),v=t.useRef(null);t.useEffect(()=>a.subscribe(()=>{j(a.get("separator")),y(a.get("maxItems"))}),[a]);const r=h.slice(0,k),N=!f&&r.length>b,o=r.length-2,m=s=>{z(s+1),c(!1)},C=()=>N?e.jsxs(e.Fragment,{children:[e.jsx("li",{children:e.jsx("button",{type:"button",className:"bc-crumb",title:r[0].en,onClick:()=>m(0),children:n(r[0].zh,r[0].en)})}),e.jsx("li",{className:"bc-sep","aria-hidden":"true",children:i}),e.jsx("li",{children:e.jsx("button",{type:"button",className:"bc-expander","aria-expanded":"false","aria-label":n(`展开被折叠的 ${o} 个层级 Expand ${o} collapsed levels`,`Expand ${o} collapsed levels`),title:n(`展开被折叠的 ${o} 个层级`,`Expand ${o} collapsed levels`),onClick:()=>c(!0),children:"…"})}),e.jsx("li",{className:"bc-sep","aria-hidden":"true",children:i}),e.jsx("li",{className:"bc-current","aria-current":"page",title:r[r.length-1].en,children:n(r[r.length-1].zh,r[r.length-1].en)})]}):e.jsxs(e.Fragment,{children:[r.map((s,d)=>{const u=d===r.length-1,$=u?e.jsx("span",{className:"bc-current","aria-current":"page",title:s.en,children:n(s.zh,s.en)}):e.jsx("button",{type:"button",className:"bc-crumb",title:s.en,onClick:()=>m(d),children:n(s.zh,s.en)}),w=e.jsx("li",{className:"bc-sep","aria-hidden":"true",children:i});return e.jsxs(t.Fragment,{children:[e.jsx("li",{children:$}),!u&&w]},`${s.zh}-${d}`)}),f&&r.length>b&&e.jsx("li",{children:e.jsx("button",{type:"button",className:"bc-collapse","aria-expanded":"true","aria-label":n("收起展开的层级 Collapse expanded levels","Collapse expanded levels"),onClick:()=>c(!1),children:n("收起 ↑","Collapse ↑")})})]}),l=r[r.length-1];return e.jsxs(E,{entryId:p,schema:x,children:[e.jsx("div",{className:"bc-scene",ref:v,children:e.jsxs("div",{className:"bc-frame",children:[e.jsx("nav",{className:"bc-trail","aria-label":n("面包屑 Breadcrumb","Breadcrumb demo"),children:e.jsx("ol",{children:C()})}),e.jsxs("div",{className:"bc-body",children:[e.jsx("h4",{children:n(`${l.zh} · ${l.en}`,`${l.en}`)}),e.jsx("div",{className:"bc-skel"}),e.jsx("div",{className:"bc-skel"}),e.jsx("div",{className:"bc-skel"}),e.jsx("span",{className:"bc-hint",children:n("点击上层任意节点回退 · 调面板 maxItems 看折叠 Click any ancestor to backtrack · try maxItems","Click any ancestor to backtrack · try maxItems")})]})]})}),e.jsx("style",{children:D})]})}export{A as default};
