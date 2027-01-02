import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as n}from"./index.DLkBFFtG.js";import{g as v}from"./color.wuk2HjYX.js";import{D as y,d as j}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const N=`
.demo-stage {
  --bento-cols: 4;
  --bento-row: 180px;
  --bento-gap: 16px;
  --bento-radius: 24px;
}
.bg-scene {
  position: absolute;
  inset: 0;
  overflow-y: auto;
  box-sizing: border-box;
  padding: 24px;
  background: #ececf0;
  container-type: inline-size;
  container-name: bg-stage;
}
.bg-grid {
  display: grid;
  grid-template-columns: repeat(var(--bento-cols), minmax(0, 1fr));
  grid-auto-rows: var(--bento-row);
  gap: var(--bento-gap);
  grid-auto-flow: dense;
  max-width: 980px;
  margin: 0 auto;
}
/* ── gap decorations 形态(24 号前沿刷新 R1-C)──
   Chrome/Edge 149(2026-06-02)起可在 grid 容器上直接给间隙画线:
   row-rule / column-rule(及 *-rule-inset 等),支持 repeat() 粗细相间图案,
   线宽/颜色/inset 可动画,空单元格的间隙同样有线。Firefox / Safari 未支持,
   Baseline Limited。data-lines 由 JS 依 @supports 实测与 rules 参数决定。 */
.bg-grid {
  /* 线色非参数,固定中性灰(与 #f5f5f7 格同族的 Apple 系灰加深一档) */
  --bento-rule-c: oklch(0.52 0.02 260);
}
.bg-grid[data-lines="native"] {
  row-rule: var(--bento-rule-w) solid var(--bento-rule-c);
  column-rule: var(--bento-rule-w) solid var(--bento-rule-c);
  row-rule-inset: var(--bento-rule-inset);
  column-rule-inset: var(--bento-rule-inset);
}
/* 粗细相间图案(repeat() 语法):混合图案在 Chrome 149 stable 实测
   CSS.supports=false(发行说明未列该形态),由 data-pattern-ok 探测门控——
   不支持的引擎整条声明不写入,退回均匀线宽并在读数条如实标注 */
.bg-grid[data-lines="native"][data-pattern="alternating"][data-pattern-ok="true"] {
  row-rule-width: repeat(2, 1px) 4px;
  column-rule-width: repeat(2, 1px) 4px;
}
/* 经典回退(Comeau classic workaround):gap 压到线宽 + 容器底色当线。
   格子自带背景盖住容器色,只有缝隙露出「线」;空单元格处容器色直接暴露
   ——这正是该 workaround 的已知代价,demo 用与页面同色的空格保持两路线观感一致 */
.bg-grid[data-lines="gapbg"] {
  gap: var(--bento-rule-w);
  background: var(--bento-rule-c);
}
/* 空单元格:两路线下它的四周间隙都有线(native 是真间隙规则,
   gapbg 是容器底色从缝隙透出);格子底色与场景一致,读作「空槽」 */
.bg-hole {
  background: #ececf0;
  border-radius: var(--bento-radius);
}
/* 断点(调研:768px→2 列、480px→1 列并重置 span);demo 用容器查询随演示台宽度生效 */
@container bg-stage (max-width: 768px) {
  .bg-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .bg-cell { grid-column: span 2 !important; grid-row: span 1 !important; }
  .bg-hole { grid-column: span 2 !important; grid-row: span 1 !important; min-height: 90px; }
}
@container bg-stage (max-width: 480px) {
  .bg-grid { grid-template-columns: repeat(1, minmax(0, 1fr)); }
  .bg-cell { grid-column: auto !important; grid-row: auto !important; }
  .bg-hole { grid-column: auto !important; grid-row: auto !important; min-height: 90px; }
}
/* 单元格:大小编码优先级,每格一个事实;颜色只是内容,bento 是布局不是配色 */
.bg-cell {
  border-radius: var(--bento-radius);
  background: #f5f5f7;
  color: #1d1d1f;
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.05);
  animation: bg-in 0.45s ease-out both;
}
.bg-cell-dark { background: #161617; color: #f5f5f7; }
.bg-cell-blue { background: #eaf1fd; }
.bg-num { font-size: 26px; font-weight: 700; letter-spacing: -0.01em; line-height: 1.1; }
.bg-label { font-size: 11px; letter-spacing: 0.04em; color: #5c5c63; margin-top: 4px; } /* 浅蓝底 5.8:1(V25) */
.bg-cell-dark .bg-label { color: #a1a1a6; }
.bg-hero-num { font-size: 34px; }
.bg-hint {
  max-width: 980px;
  margin: 14px auto 0;
  font-size: 11px;
  color: #6e6e73;
}
/* gap decorations 读数条(mono 小字,如实显示 @supports 与 computed 值) */
.bg-readout {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  max-width: 980px;
  margin: 10px auto 0;
  font: 11px/1.6 ui-monospace, Menlo, Consolas, monospace;
  font-variant-numeric: tabular-nums;
}
.bg-readout:empty { display: none; }
.bg-chip {
  padding: 2px 10px;
  border-radius: 999px;
  border: 1px solid rgb(0 0 0 / 0.14);
  background: rgb(255 255 255 / 0.65);
  color: #3a3a3e;
  white-space: nowrap;
}
.bg-chip b { font-weight: 650; color: #1d1d1f; }
.bg-chip[data-ok="1"] { border-color: rgb(22 163 74 / 0.45); color: #10652f; }
.bg-chip[data-ok="0"] { border-color: rgb(220 38 38 / 0.4); color: #93221c; }
.bg-a { animation-delay: 0.04s; }
.bg-b { animation-delay: 0.08s; }
.bg-c { animation-delay: 0.12s; }
.bg-d { animation-delay: 0.16s; }
.bg-e { animation-delay: 0.2s; }
.bg-f { animation-delay: 0.24s; }
@keyframes bg-in {
  from { opacity: 0; translate: 0 8px; }
  to { opacity: 1; translate: 0 0; }
}
@media (prefers-reduced-motion: reduce) {
  .bg-cell { animation: none; }
}
`;function k(){const o=(s,g)=>typeof CSS<"u"&&typeof CSS.supports=="function"&&CSS.supports(s,g);return{shorthand:o("rule","1px solid red"),longhand:o("row-rule-width","1px")}}function P({entryId:o,schema:s,locale:g}){const a=j(g),r=v(o,s),[l,x]=n.useState(()=>r.get("rules")),[u,f]=n.useState(()=>r.get("rulePattern")),b=n.useRef(null),[i,w]=n.useState({ruleW:"",gap:"",inset:""}),m=()=>{const h=b.current;if(!h)return;const p=getComputedStyle(h);w({ruleW:p.columnRuleWidth||"",gap:p.columnGap||"",inset:p.columnRuleInset||p.rowRuleInset||""})};n.useEffect(()=>r.subscribe(()=>{x(r.get("rules")),f(r.get("rulePattern")),m()}),[r]);const c=k(),d=c.longhand||c.shorthand,t=l==="off"?"none":l==="native"||l==="auto"&&d?"native":"gapbg";return n.useEffect(m,[l,u,t]),e.jsxs(y,{entryId:o,schema:s,children:[e.jsxs("div",{className:"bg-scene",role:"group",tabIndex:0,"aria-label":a("便当网格场景(可滚动) Bento scene","Bento scene (scrollable)"),children:[e.jsxs("div",{className:"bg-grid",ref:b,"data-lines":t,"data-pattern":t==="native"?u:void 0,"data-pattern-ok":typeof CSS<"u"&&CSS.supports?.("row-rule-width","repeat(2, 1px) 4px")?"true":"false",children:[e.jsxs("div",{className:"bg-cell bg-cell-dark",style:{gridColumn:"span 2",gridRow:"span 2"},children:[e.jsx("span",{className:"bg-num bg-hero-num",children:"3×"}),e.jsx("span",{className:"bg-label",children:a("最重要的事实:全新芯片跑分 / The headline fact: new silicon, 3× faster","The headline fact: new silicon, 3× faster")})]}),e.jsxs("div",{className:"bg-cell bg-cell-blue bg-a",style:{gridColumn:"span 2"},children:[e.jsx("span",{className:"bg-num",children:"24h"}),e.jsx("span",{className:"bg-label",children:a("全天续航 All-day battery","All-day battery")})]}),e.jsxs("div",{className:"bg-cell bg-b",children:[e.jsx("span",{className:"bg-num",children:"8K"}),e.jsx("span",{className:"bg-label",children:a("视频录制 Video recording","Video recording")})]}),e.jsxs("div",{className:"bg-cell bg-c",children:[e.jsx("span",{className:"bg-num",children:"7"}),e.jsx("span",{className:"bg-label",children:a("Wi-Fi 代数 Wi-Fi generation","Wi-Fi generation")})]}),e.jsxs("div",{className:"bg-cell bg-d",style:{gridRow:"span 2"},children:[e.jsx("span",{className:"bg-num",children:"-40%"}),e.jsx("span",{className:"bg-label",children:a("机身碳足迹,纵向格承载纵向事实 / Carbon footprint — a tall cell for a vertical story","Carbon footprint — a tall cell for a vertical story")})]}),e.jsxs("div",{className:"bg-cell bg-e",children:[e.jsx("span",{className:"bg-num",children:"100%"}),e.jsx("span",{className:"bg-label",children:a("回收铝 Recycled aluminum","Recycled aluminum")})]}),e.jsxs("div",{className:"bg-cell bg-f",children:[e.jsx("span",{className:"bg-num",children:"P16"}),e.jsx("span",{className:"bg-label",children:a("隐私协处理器 Privacy processor","Privacy processor")})]}),t!=="none"&&e.jsx("div",{className:"bg-hole","aria-hidden":"true"})]}),t!=="none"&&e.jsxs("div",{className:"bg-readout","aria-live":"polite",children:[e.jsxs("span",{className:"bg-chip","data-ok":d?"1":"0",children:["@supports (row-rule-width: 1px) = ",String(c.longhand),' · CSS.supports("rule") = ',String(c.shorthand)]}),e.jsx("span",{className:"bg-chip","data-ok":t==="native"&&d?"1":void 0,children:t==="native"&&d?a("本浏览器支持 → 原生 row-rule / column-rule(空格四周同样有线)","This browser supports it → native row-rule / column-rule (empty cells get lines around them too)"):t==="native"?a("强制原生声明,但本浏览器未实现 → 声明失效、无线(如实显示,可切 auto/fallback)","Native declarations forced, but not implemented in this browser → they take no effect, no lines (shown honestly; switch auto/fallback)"):a("本浏览器未实现 → 退「1px gap + 容器底色当线」(Comeau classic workaround,空格处容器色暴露)","Not implemented here → falls back to '1px gap + container color as the line' (Comeau classic workaround; the container color shows through empty cells)")}),e.jsxs("span",{className:"bg-chip",children:["computed column-rule-width = ",e.jsx("b",{children:i.ruleW||a("—(未实现)","— (not implemented)")}),u==="alternating"&&t==="native"?typeof CSS<"u"&&CSS.supports?.("row-rule-width","repeat(2, 1px) 4px")?a("(repeat(2, 1px) 4px 粗细相间)","(repeat(2, 1px) 4px alternating)"):a("(本引擎不支持 repeat() 图案 → 已退均匀线宽;Chrome 149 stable 实测 false)","(repeat() pattern unsupported in this engine → uniform width fallback; Chrome 149 stable measured false)"):""]}),e.jsxs("span",{className:"bg-chip",children:["gap = ",e.jsx("b",{children:i.gap||"—"}),i.inset?` · rule-inset = ${i.inset}`:""," · ",a("拖动线宽滑杆,此处 computed 值前后变化即「线宽可动画」","Drag the width slider — a changing computed value here is the proof that the rule width is animatable")]})]}),e.jsxs("p",{className:"bg-hint",children:[a("缩窄窗口看断点降列(768px→2 列、480px→1 列) / Narrow the window for the breakpoints (768px→2 columns, 480px→1).","Narrow the window for the breakpoints (768px→2 columns, 480px→1)."),t!=="none"?a(" 分隔线形态右下读数如实显示支持与回退路线。/ The rules readout reports the detected route honestly."," The rules readout reports the detected route honestly."):""]})]}),e.jsx("style",{children:N})]})}export{P as default};
