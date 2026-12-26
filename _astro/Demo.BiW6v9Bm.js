import{j as n}from"./jsx-runtime.D_zvdyIk.js";import{r as l}from"./index.DLkBFFtG.js";import{g as B}from"./color.wuk2HjYX.js";import{D as K}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const H=[{id:"src",label:"src",children:[{id:"components",label:"components",children:[{id:"param-panel",label:"ParamPanel.tsx"},{id:"demo-stage",label:"DemoStage.tsx"},{id:"prompt-export",label:"PromptExport.tsx"}]},{id:"lib",label:"lib",children:[{id:"store",label:"store.ts"},{id:"param-vocab",label:"param-vocab.ts"},{id:"color",label:"color.ts"}]},{id:"styles",label:"styles",children:[{id:"global-css",label:"global.css"}]},{id:"pages",label:"pages",children:[{id:"entry-page",label:"entry.astro"}]}]},{id:"docs",label:"docs",children:[{id:"handover",label:"HANDOVER.md"},{id:"visual-baseline",label:"visual-baseline"}]},{id:"astro-config",label:"astro.config.mjs"},{id:"package-json",label:"package.json"}],v=(()=>{const s=[],g=(d,u,b)=>{for(const c of d)s.push({node:c,depth:u,parent:b}),c.children&&g(c.children,u+1,c.id)};return g(H,0,null),s})(),N=new Map(v.map(s=>[s.node.id,s.parent])),f=new Map(v.map(s=>[s.node.id,s.node])),q=`
.tv-stage {
  position: absolute;
  inset: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 44px 16px 8px; /* 顶部安全区:树首行避开左上铭牌 */
}
.tv-field {
  position: relative;
  flex: 1 1 320px;
  min-height: 380px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--bg-raised);
  overflow: hidden;
}
.tv-tree {
  height: 100%;
  overflow-y: auto;
  padding: 2px 0; /* 收紧纵向内衬:18 行整树落进舞台,不裁行 */
  outline: none;
}
.tv-tree:focus-visible {
  box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--accent) 45%, transparent);
}
.tv-row {
  display: flex;
  align-items: center;
  gap: 8px;
  height: var(--tv-row, 28px);
  margin: 0 10px 0 0;
  border-radius: 7px;
  cursor: pointer;
  position: relative;
  user-select: none;
}
.tv-row[data-selected="true"] {
  background: color-mix(in srgb, var(--accent) 16%, transparent);
}
.tv-row:focus {
  outline: 2px solid var(--accent);
  outline-offset: -2px;
}
.tv-indent {
  align-self: stretch;
  position: relative;
  flex: none;
  display: flex;
}
.tv-guide-cell {
  display: inline-block;
  align-self: stretch;
  flex: none;
}
.tv-guide-cell[data-guide="line"] {
  border-left: 1px solid color-mix(in srgb, var(--border-strong) 70%, transparent);
}
.tv-guide-cell[data-guide="none"] {
  border-left: 1px solid transparent;
}
.tv-indicator {
  flex: none;
  width: 18px;
  height: 18px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  padding: 0;
  cursor: pointer;
}
.tv-indicator[data-kind="chevron"]::before {
  content: "";
  display: block;
  border-left: 5px solid var(--text-mute);
  border-top: 4px solid transparent;
  border-bottom: 4px solid transparent;
  transition: transform 140ms ease;
}
.tv-indicator[data-kind="chevron"][data-open="true"]::before {
  transform: rotate(90deg);
}
.tv-indicator[data-kind="folder"]::before {
  content: "";
  display: block;
  width: 13px;
  height: 10px;
  border: 1.5px solid var(--text-mute);
  border-bottom-left-radius: 2px;
  border-bottom-right-radius: 2px;
}
.tv-indicator[data-kind="folder"][data-open="true"]::before {
  border-top-color: var(--accent);
}
.tv-indicator:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 1px;
}
.tv-label {
  font-size: 13px;
  color: var(--text);
  white-space: nowrap;
}
.tv-label[data-dir="true"] {
  font-weight: 600;
}
.tv-group {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 160ms ease;
}
.tv-group[data-open="true"] {
  grid-template-rows: 1fr;
}
.tv-group > .tv-group-inner {
  overflow: hidden;
  min-height: 0;
}
@media (prefers-reduced-motion: reduce) {
  .tv-group {
    transition: none; /* RM:展开/折叠立即显隐——树形变化仍是可见反馈,不做 stage-no-change */
  }
}
.tv-stage[data-anim="off"] .tv-group {
  transition: none; /* expandAnim=off 教学档:立即显隐 */
}
.tv-panel {
  flex: 0 0 300px;
  min-height: 380px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--bg-raised);
  padding: 12px 14px;
  overflow: hidden;
}
.tv-panel-title {
  margin: 0;
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-mute);
}
.tv-log {
  margin: 0;
  padding: 0;
  list-style: none;
  overflow-y: auto;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.tv-log li {
  font-size: 12px;
  line-height: 1.5;
  color: var(--text-soft);
  font-variant-numeric: tabular-nums;
}
.tv-status {
  margin: 0;
  font-size: 12px;
  color: var(--text);
  border-top: 1px solid var(--border);
  padding-top: 8px;
}
/* V27 窄屏档:舞台改文档流随内容长高——单栏档舞台只有 320 高,场地 / 读数面板 380px 的保底高度伸到台外,底部的操作行 / 日志被舞台裁掉
   (components/result-page 768 / 900 档操作按钮整行掉到台外,截图目检才发现);手机档场地(340)与面板(300)并排放不下,面板折到场地下方,
   不超出舞台宽、高度钉住(日志在面板内滚动) */
@media (max-width: 900px) {
  .tv-stage { position: static; width: 100%; padding: 14px 16px; /* 铭牌已隐藏,顶部不再留安全区 */ }
}
@media (max-width: 640px) {
  .tv-panel { max-width: 100%; height: 240px; min-height: 0; }
}
/* V27 补:768 档(场地内容区 654px)里场地 340 + 面板 300 + 间距 12 + 边框 4 = 656,差 2px 就折行、读数面板孤零零落在场地下方;
   场地基准宽度收到 300px,768 / 900 两档并排放得下(更窄时照旧折行) */
@media (max-width: 900px) {
  .tv-field { flex-basis: 300px; }
}
/* V27 补:这条的场景也自带 16px 左右内边距——768 档场景内容区只有 604px,场地 300 + 面板 300 + 间距 12 = 612,差 8px 折行、读数面板孤零零落在
   场地下方(上一轮把缩略联系表看成了并排,成品原尺寸截图才看出来);内边距收到 8px(620px)并排放得下。场地的 flex-grow 给 999、面板给 1:
   并排时空余几乎全归场地(面板仍是 300),真放不下折行时面板独占一行、撑满行宽;面板最小高度 240(并排时仍随场地拉到同高) */
@media (max-width: 900px) {
  .tv-stage { padding-inline: 8px; }
  .tv-field { flex-grow: 999; }
  .tv-panel { flex-grow: 1; min-height: 240px; }
}
`;function Z({entryId:s,schema:g}){const d=B(s,g),u=()=>({indent:d.get("indent"),rowHeight:d.get("rowHeight"),guideStyle:d.get("guideStyle"),iconSet:d.get("iconSet"),expandAnim:d.get("expandAnim")}),[b,c]=l.useState(u);l.useEffect(()=>{const e=d.subscribe(()=>c(u()));return c(u()),e},[d]);const{indent:D,rowHeight:U,guideStyle:T,iconSet:S,expandAnim:O}=b,[m,V]=l.useState(()=>new Set(["src","components","lib","styles","pages","docs"])),[h,z]=l.useState("components"),[F,w]=l.useState("默认态:展开两层 · 选中 components"),[A,I]=l.useState([]),E=l.useRef(0),y=l.useRef(new Map),k=l.useRef(null),p=e=>{E.current+=1,I(t=>[...t.slice(-23),{id:E.current,text:e}])};l.useEffect(()=>{k.current?.scrollTo({top:k.current.scrollHeight})},[A]);const R=v.filter(e=>{const t=[];let a=N.get(e.node.id)??null;for(;a;)t.push(a),a=N.get(a)??null;return t.every(i=>m.has(i))}),x=R.map(e=>e.node.id),j=e=>!!f.get(e)?.children,M=(e,t)=>{const a=i=>{let r=0;for(const o of v)o.parent===i&&(r+=1,t.has(o.node.id)&&(r+=a(o.node.id)));return r};return a(e)},$=(e,t)=>{const a=f.get(e)?.label??e;V(i=>{const r=new Set(i);if(r.has(e))r.delete(e),p(`折叠 ${a} (${t})`),w(`折叠 ${a} (${t})`);else{r.add(e);const o=M(null,r);p(`展开 ${a} → 可见 ${o} 节点 (${t})`),w(`展开 ${a} → 可见 ${o} 节点 (${t})`)}return r})},L=(e,t)=>{const a=f.get(e)?.label??e;z(e),w(`选中 ${a} (${t})`),p(`选中 ${a} (${t})`)},_=e=>{const t=h??x.at(0)??"",a=x.indexOf(t),i=r=>{requestAnimationFrame(()=>y.current.get(r)?.focus())};if(e.key==="ArrowDown"&&a<x.length-1){e.preventDefault();const r=x.at(a+1)??t;i(r),p(`键盘 ↓ → ${f.get(r)?.label??r}`);return}if(e.key==="ArrowUp"&&a>0){e.preventDefault();const r=x.at(a-1)??t;i(r),p(`键盘 ↑ → ${f.get(r)?.label??r}`);return}if(e.key==="ArrowRight"){if(e.preventDefault(),j(t)&&!m.has(t))$(t,"键盘 →");else{const r=v.find(o=>o.parent===t);r&&(i(r.node.id),p(`键盘 → 进首子节点 ${r.node.label}`))}return}if(e.key==="ArrowLeft"){if(e.preventDefault(),j(t)&&m.has(t))$(t,"键盘 ←");else{const r=N.get(t);r&&(i(r),p(`键盘 ← 回父节点 ${f.get(r)?.label??r}`))}return}if(e.key==="Home"){e.preventDefault(),i(x.at(0)??"");return}if(e.key==="End"){e.preventDefault(),i(x.at(-1)??"");return}e.key==="Enter"&&(e.preventDefault(),L(t,"键盘 Enter"))},C=R.map(({node:e,depth:t})=>{const a=j(e.id),i=m.has(e.id);return n.jsxs("div",{ref:r=>{r?y.current.set(e.id,r):y.current.delete(e.id)},role:"treeitem",tabIndex:-1,"aria-expanded":a?i:void 0,"aria-selected":h===e.id,className:"tv-row","data-selected":h===e.id?"true":"false",onClick:()=>L(e.id,"点击"),children:[n.jsx("span",{className:"tv-indent","aria-hidden":"true",style:{width:t*D},children:Array.from({length:t}).map((r,o)=>n.jsx("i",{className:"tv-guide-cell","data-guide":T,style:{width:D}},o))}),a?n.jsx("button",{type:"button",className:"tv-indicator","data-kind":S,"data-open":i?"true":"false","aria-label":`${i?"折叠":"展开"} ${e.label}`,tabIndex:-1,onClick:r=>{r.stopPropagation(),$(e.id,S==="folder"?"点击文件夹图标":"点击箭头")}}):n.jsx("span",{className:"tv-indicator",style:{visibility:"hidden"},"aria-hidden":"true"}),n.jsx("span",{className:"tv-label","data-dir":a?"true":"false",children:e.label})]},e.id)}),P=e=>e.map(t=>{const a=!!t.children,i=m.has(t.id),r=C.find(o=>o.key===t.id);return n.jsxs("div",{children:[r,a&&n.jsx("div",{role:"group",className:"tv-group","data-open":i?"true":"false",children:n.jsx("div",{className:"tv-group-inner",children:P(t.children??[])})})]},t.id)});return n.jsxs(K,{entryId:s,schema:g,children:[n.jsx("style",{children:q}),n.jsxs("div",{className:"tv-stage","data-anim":O==="off"?"off":void 0,children:[n.jsx("div",{className:"tv-field",children:n.jsx("div",{className:"tv-tree",role:"tree","aria-label":"项目文件树",tabIndex:0,onKeyDown:_,children:P(H)})}),n.jsxs("div",{className:"tv-panel",role:"group","aria-label":"读数条 Readouts",children:[n.jsx("p",{className:"tv-panel-title",children:"读数条 Readouts"}),n.jsx("ul",{className:"tv-log",ref:k,children:A.map(e=>n.jsx("li",{children:e.text},e.id))}),n.jsx("p",{className:"tv-status",role:"status",children:F})]})]})]})}export{Z as default};
