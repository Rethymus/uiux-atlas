import{j as n}from"./jsx-runtime.D_zvdyIk.js";import{r as l}from"./index.DLkBFFtG.js";import{g as K}from"./shareLink.qrLZzbKf.js";import{D as V}from"./DemoStage.Cw_spzkB.js";const H=[{id:"src",label:"src",children:[{id:"components",label:"components",children:[{id:"param-panel",label:"ParamPanel.tsx"},{id:"demo-stage",label:"DemoStage.tsx"},{id:"prompt-export",label:"PromptExport.tsx"}]},{id:"lib",label:"lib",children:[{id:"store",label:"store.ts"},{id:"param-vocab",label:"param-vocab.ts"},{id:"color",label:"color.ts"}]},{id:"styles",label:"styles",children:[{id:"global-css",label:"global.css"}]},{id:"pages",label:"pages",children:[{id:"entry-page",label:"entry.astro"}]}]},{id:"docs",label:"docs",children:[{id:"handover",label:"HANDOVER.md"},{id:"visual-baseline",label:"visual-baseline"}]},{id:"astro-config",label:"astro.config.mjs"},{id:"package-json",label:"package.json"}],v=(()=>{const i=[],x=(d,f,m)=>{for(const c of d)i.push({node:c,depth:f,parent:m}),c.children&&x(c.children,f+1,c.id)};return x(H,0,null),i})(),N=new Map(v.map(i=>[i.node.id,i.parent])),g=new Map(v.map(i=>[i.node.id,i.node])),q=`
.tv-stage {
  position: absolute;
  inset: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 14px 16px;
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
  padding: 6px 0;
  outline: none;
}
.tv-tree:focus-visible {
  box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--accent) 45%, transparent);
}
.tv-row {
  display: flex;
  align-items: center;
  gap: 8px;
  height: var(--tv-row, 40px);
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
`;function X({entryId:i,schema:x}){const d=K(i,x),f=()=>({indent:d.get("indent"),rowHeight:d.get("rowHeight"),guideStyle:d.get("guideStyle"),iconSet:d.get("iconSet"),expandAnim:d.get("expandAnim")}),[m,c]=l.useState(f);l.useEffect(()=>{const e=d.subscribe(()=>c(f()));return c(f()),e},[d]);const{indent:D,rowHeight:U,guideStyle:T,iconSet:S,expandAnim:O}=m,[b,z]=l.useState(()=>new Set(["src","components","lib","styles","pages","docs"])),[h,F]=l.useState("components"),[I,w]=l.useState("默认态:展开两层 · 选中 components"),[A,M]=l.useState([]),E=l.useRef(0),y=l.useRef(new Map),k=l.useRef(null),p=e=>{E.current+=1,M(t=>[...t.slice(-23),{id:E.current,text:e}])};l.useEffect(()=>{k.current?.scrollTo({top:k.current.scrollHeight})},[A]);const R=v.filter(e=>{const t=[];let a=N.get(e.node.id)??null;for(;a;)t.push(a),a=N.get(a)??null;return t.every(o=>b.has(o))}),u=R.map(e=>e.node.id),j=e=>!!g.get(e)?.children,_=(e,t)=>{const a=o=>{let r=0;for(const s of v)s.parent===o&&(r+=1,t.has(s.node.id)&&(r+=a(s.node.id)));return r};return a(e)},$=(e,t)=>{const a=g.get(e)?.label??e;z(o=>{const r=new Set(o);if(r.has(e))r.delete(e),p(`折叠 ${a} (${t})`),w(`折叠 ${a} (${t})`);else{r.add(e);const s=_(null,r);p(`展开 ${a} → 可见 ${s} 节点 (${t})`),w(`展开 ${a} → 可见 ${s} 节点 (${t})`)}return r})},L=(e,t)=>{const a=g.get(e)?.label??e;F(e),w(`选中 ${a} (${t})`),p(`选中 ${a} (${t})`)},C=e=>{const t=h??u.at(0)??"",a=u.indexOf(t),o=r=>{requestAnimationFrame(()=>y.current.get(r)?.focus())};if(e.key==="ArrowDown"&&a<u.length-1){e.preventDefault();const r=u.at(a+1)??t;o(r),p(`键盘 ↓ → ${g.get(r)?.label??r}`);return}if(e.key==="ArrowUp"&&a>0){e.preventDefault();const r=u.at(a-1)??t;o(r),p(`键盘 ↑ → ${g.get(r)?.label??r}`);return}if(e.key==="ArrowRight"){if(e.preventDefault(),j(t)&&!b.has(t))$(t,"键盘 →");else{const r=v.find(s=>s.parent===t);r&&(o(r.node.id),p(`键盘 → 进首子节点 ${r.node.label}`))}return}if(e.key==="ArrowLeft"){if(e.preventDefault(),j(t)&&b.has(t))$(t,"键盘 ←");else{const r=N.get(t);r&&(o(r),p(`键盘 ← 回父节点 ${g.get(r)?.label??r}`))}return}if(e.key==="Home"){e.preventDefault(),o(u.at(0)??"");return}if(e.key==="End"){e.preventDefault(),o(u.at(-1)??"");return}e.key==="Enter"&&(e.preventDefault(),L(t,"键盘 Enter"))},B=R.map(({node:e,depth:t})=>{const a=j(e.id),o=b.has(e.id);return n.jsxs("div",{ref:r=>{r?y.current.set(e.id,r):y.current.delete(e.id)},role:"treeitem",tabIndex:-1,"aria-expanded":a?o:void 0,"aria-selected":h===e.id,className:"tv-row","data-selected":h===e.id?"true":"false",onClick:()=>L(e.id,"点击"),children:[n.jsx("span",{className:"tv-indent","aria-hidden":"true",style:{width:t*D},children:Array.from({length:t}).map((r,s)=>n.jsx("i",{className:"tv-guide-cell","data-guide":T,style:{width:D}},s))}),a?n.jsx("button",{type:"button",className:"tv-indicator","data-kind":S,"data-open":o?"true":"false","aria-label":`${o?"折叠":"展开"} ${e.label}`,tabIndex:-1,onClick:r=>{r.stopPropagation(),$(e.id,S==="folder"?"点击文件夹图标":"点击箭头")}}):n.jsx("span",{className:"tv-indicator",style:{visibility:"hidden"},"aria-hidden":"true"}),n.jsx("span",{className:"tv-label","data-dir":a?"true":"false",children:e.label})]},e.id)}),P=e=>e.map(t=>{const a=!!t.children,o=b.has(t.id),r=B.find(s=>s.key===t.id);return n.jsxs("div",{children:[r,a&&n.jsx("div",{role:"group",className:"tv-group","data-open":o?"true":"false",children:n.jsx("div",{className:"tv-group-inner",children:P(t.children??[])})})]},t.id)});return n.jsxs(V,{entryId:i,schema:x,children:[n.jsx("style",{children:q}),n.jsxs("div",{className:"tv-stage","data-anim":O==="off"?"off":void 0,children:[n.jsx("div",{className:"tv-field",children:n.jsx("div",{className:"tv-tree",role:"tree","aria-label":"项目文件树",tabIndex:0,onKeyDown:C,children:P(H)})}),n.jsxs("div",{className:"tv-panel","aria-label":"读数条 Readouts",children:[n.jsx("p",{className:"tv-panel-title",children:"读数条 Readouts"}),n.jsx("ul",{className:"tv-log",ref:k,children:A.map(e=>n.jsx("li",{children:e.text},e.id))}),n.jsx("p",{className:"tv-status",role:"status",children:I})]})]})]})}export{X as default};
