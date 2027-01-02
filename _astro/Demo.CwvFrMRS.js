import{j as r}from"./jsx-runtime.D_zvdyIk.js";import{r as e}from"./index.DLkBFFtG.js";import{g as f}from"./color.wuk2HjYX.js";import{D as b,d as y}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const j=`
.lp-scene {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 48px 16px 16px; /* V26 顶部安全区:左上角是铭牌(.stage-plate,下缘 40px),内容从 48px 起排 */
  overflow: auto;
}
.lp-cards {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 12px;
  align-content: start;
}
.lp-card {
  position: relative;
  border: 1px solid color-mix(in srgb, currentColor 24%, transparent);
  background: color-mix(in srgb, currentColor 5%, transparent);
  animation: lp-in 0.4s ease-out both;
}
/* 物理卡:同数值的物理方向声明——dir 翻转后纹丝不动 */
.lp-card--physical {
  padding-top: var(--lp-pad-block, 16px);
  padding-bottom: var(--lp-pad-block, 16px);
  padding-left: var(--lp-pad-inline, 24px);
  padding-right: var(--lp-pad-inline, 24px);
  border-top-left-radius: var(--lp-radius, 12px);
}
/* 逻辑卡:一套声明,dir/writing-mode 变了自动翻 */
.lp-card--logical {
  padding-block: var(--lp-pad-block, 16px);
  padding-inline: var(--lp-pad-inline, 24px);
  border-start-start-radius: var(--lp-radius, 12px);
}
.lp-card h4 { margin: 0 0 6px; font-size: 14px; }
.lp-card .lp-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  line-height: 1.5;
}
.lp-avatar {
  flex: none;
  width: 30px;
  height: 30px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  font-size: 13px;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(135deg, oklch(0.62 0.16 250), oklch(0.66 0.15 300));
}
.lp-action {
  margin-inline-start: auto;   /* 推到「行末侧」而非右侧(调研 12§2 片段) */
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
  border-radius: 7px;
  padding: 3px 10px;
  font-size: 11px;
  cursor: pointer;
  background: color-mix(in srgb, currentColor 8%, transparent);
  color: inherit;
  white-space: nowrap;
}
.lp-tag {
  display: inline-block;
  margin-block-start: 8px;
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 999px;
  background: color-mix(in srgb, oklch(0.62 0.15 250) 18%, transparent);
}
.lp-tag--start { background: color-mix(in srgb, oklch(0.62 0.15 160) 20%, transparent); }
.lp-readout {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  opacity: 0.85;
}
.lp-readout strong { font-weight: 650; color: light-dark(var(--accent-strong), var(--accent)); }
.lp-hint { font-size: 11px; color: var(--text-dim); margin: 0; }
@keyframes lp-in {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }
}
@media (prefers-reduced-motion: reduce) {
  .lp-card { animation: none; }
}
`;function C({entryId:l,schema:p,locale:c}){const a=y(c),t=f(l,p),[i,g]=e.useState(()=>t.get("dir")),[x,u]=e.useState(()=>t.get("padInline")),[o,h]=e.useState({physLeft:"…",physInlineStart:"…",logicalInlineStart:"…"}),n=e.useRef(null),s=e.useRef(null);return e.useEffect(()=>t.subscribe(()=>{g(t.get("dir")),u(t.get("padInline"))}),[t]),e.useEffect(()=>{const d=n.current?getComputedStyle(n.current):null,m=s.current?getComputedStyle(s.current):null;h({physLeft:d?.getPropertyValue("padding-left")??"…",physInlineStart:d?.getPropertyValue("padding-inline-start")??"…",logicalInlineStart:m?.getPropertyValue("padding-inline-start")??"…"})},[i,x]),r.jsxs(b,{entryId:l,schema:p,children:[r.jsxs("div",{className:"lp-scene",dir:i,children:[r.jsxs("div",{className:"lp-cards",children:[r.jsxs("div",{className:"lp-card lp-card--physical",ref:n,children:[r.jsx("h4",{children:a("物理属性卡 Physical","Physical")}),r.jsxs("div",{className:"lp-row",children:[r.jsx("span",{className:"lp-avatar","aria-hidden":"true",children:a("陈","C")}),r.jsx("span",{children:"padding-left / border-top-left-radius"}),r.jsx("button",{type:"button",className:"lp-action",children:a("操作","Action")})]}),r.jsx("span",{className:"lp-tag",children:a("dir 翻转后:不跟随","After dir flip: stays put")})]}),r.jsxs("div",{className:"lp-card lp-card--logical",ref:s,children:[r.jsx("h4",{children:a("逻辑属性卡 Logical","Logical")}),r.jsxs("div",{className:"lp-row",children:[r.jsx("span",{className:"lp-avatar","aria-hidden":"true",children:a("林","L")}),r.jsx("span",{children:"padding-inline / border-start-start-radius"}),r.jsx("button",{type:"button",className:"lp-action",children:a("操作","Action")})]}),r.jsx("span",{className:"lp-tag lp-tag--start",children:a("dir 翻转后:行首侧整体镜像","After dir flip: start side mirrors")})]})]}),r.jsxs("p",{className:"lp-readout",children:[r.jsxs("span",{children:["dir = ",r.jsx("strong",{children:i})]}),r.jsxs("span",{children:[a("物理卡 padding-left = ","Physical padding-left = "),r.jsx("strong",{children:o.physLeft})]}),r.jsxs("span",{children:[a("逻辑卡 padding-inline-start = ","Logical padding-inline-start = "),r.jsx("strong",{children:o.logicalInlineStart}),a("(getComputedStyle 实测)"," (measured via getComputedStyle)")]})]}),r.jsx("p",{className:"lp-hint",children:a("两卡数值完全相同(默认 24px/16px/12px,出自调研 12§2 片段);RTL 档下逻辑卡的行首内边距与起角翻到另一侧, 「操作」按钮也被 margin-inline-start: auto 推到对侧——物理卡全部原地不动。","Both cards use identical values (defaults 24px/16px/12px, from research 12§2); in RTL the logical card's inline-start padding and start corner flip to the other side, and the Action button is pushed across by margin-inline-start: auto — the physical card never moves.")})]}),r.jsx("style",{children:j})]})}export{C as default};
