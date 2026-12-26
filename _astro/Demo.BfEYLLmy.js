import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as x}from"./index.DLkBFFtG.js";import{g as b}from"./color.wuk2HjYX.js";import{D as j}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";function h(o){const s=o.trim().replace(/^#/,""),t=s.length===3?s.split("").map(a=>a+a).join(""):s;return/^[0-9a-fA-F]{6}$/.test(t)?{rgb:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)],ok:!0}:{rgb:[0,0,0],ok:!1}}function f([o,s,t]){const a=n=>{const i=n/255;return i<=.03928?i/12.92:Math.pow((i+.055)/1.055,2.4)};return .2126*a(o)+.7152*a(s)+.0722*a(t)}const k=`
.wc-stage {
  --wc-fg: #1C1B1F;
  --wc-bg: #FFFBFE;
  position: absolute;
  inset: 0;
  display: flex;
  align-items: stretch;
  gap: 16px;
  padding: 18px;
}
.wc-preview {
  flex: 1.1;
  border-radius: 16px;
  padding: 22px 26px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 10px;
  min-width: 0;
  transition: background-color 0.18s ease;
  /* CSS 变量型参数由 DemoStage 注入 .demo-stage,此处直接消费 */
  background-color: var(--wc-bg);
  color: var(--wc-fg);
}
.wc-sample-normal { font-size: 14px; line-height: 1.55; }
.wc-sample-large { font-size: 24px; line-height: 1.4; font-weight: 400; }
.wc-sample-large-bold { font-size: 18.66px; line-height: 1.4; font-weight: 700; }
.wc-nonText {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 12px;
}
.wc-check {
  width: 18px;
  height: 18px;
  border-radius: 5px;
  border: 2px solid currentColor; /* 非文本样本:前景描边,对相邻色按 3:1 判 */
  position: relative;
}
.wc-check::after {
  content: "";
  position: absolute;
  inset: 3px 2px 5px;
  border-right: 2px solid currentColor;
  border-bottom: 2px solid currentColor;
  transform: rotate(40deg);
}
.wc-panel {
  flex: 1;
  min-width: 230px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
  font-size: 12.5px;
}
.wc-ratioRow { display: flex; align-items: baseline; gap: 10px; font-variant-numeric: tabular-nums; }
.wc-ratio { font-size: 24px; font-weight: 700; }
.wc-lum { color: var(--text-dim); font-size: 11.5px; font-family: ui-monospace, Consolas, monospace; }
.wc-badges { display: flex; flex-wrap: wrap; gap: 6px; }
.wc-badge {
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  color: #fff;
  font-variant-numeric: tabular-nums;
}
.wc-pass { background: oklch(0.52 0.13 150); } /* 白字 5.2:1;原先 L60 只有 3.7:1(V25) */
.wc-fail { background: oklch(0.55 0.19 25); }
.wc-scale {
  display: flex;
  gap: 2px;
  padding: 3px;
  border-radius: 999px;
  background: #e6e9ee;
  align-self: flex-start;
}
.wc-scale button {
  border: 0;
  border-radius: 999px;
  padding: 4px 13px;
  font-size: 12px;
  cursor: pointer;
  color: #374151;
  background: transparent;
}
.wc-scale button[aria-pressed="true"] { background: #fff; font-weight: 600; box-shadow: 0 1px 3px rgba(0,0,0,0.14); }
.wc-note { font-size: 11.5px; color: var(--text-dim); line-height: 1.5; }
.wc-invalid { color: oklch(0.55 0.19 25); font-size: 12px; }
@media (max-width: 640px) {
  /* V27 窄屏档:样字区 + 判定面板由左右改上下堆叠。此前 .wc-panel 的 min-width: 230px
     在 294px 宽的舞台上把面板推出右缘(wc-note 伸出 20px);改文档流 + 纵向后
     场景随内容变高,不再裁底 */
  .demo-stage { flex-direction: column; align-items: stretch; }
  .wc-stage { position: static; flex-direction: column; gap: 14px; padding: 14px 16px; }
  .wc-preview { flex: 0 0 auto; min-height: 118px; padding: 14px 16px; }
  .wc-panel { min-width: 0; flex: 1; justify-content: flex-start; }
}
@media (prefers-reduced-motion: reduce) {
  .wc-preview { transition: none; }
}
`,v=[{key:"aa",label:"AA 4.5:1",threshold:4.5},{key:"aaa",label:"AAA 7:1",threshold:7},{key:"large",label:"大字 Large 3:1",threshold:3},{key:"nontext",label:"非文本 Non-text 3:1",threshold:3}];function A({entryId:o,schema:s}){const t=b(o,s),[a,n]=x.useState(()=>t.get("textScale")),[,i]=x.useState(0);x.useEffect(()=>t.subscribe(()=>{n(t.get("textScale")),i(r=>r+1)}),[t]);const u=t.get("foreground"),w=t.get("background"),g=h(u),m=h(w),l=g.ok&&m.ok,c=f(g.rgb),p=f(m.rgb),d=l?(Math.max(c,p)+.05)/(Math.min(c,p)+.05):0;return e.jsxs(j,{entryId:o,schema:s,children:[e.jsxs("div",{className:"wc-stage",children:[e.jsxs("div",{className:"wc-preview","data-scale":a,children:[a==="large"?e.jsxs(e.Fragment,{children:[e.jsx("span",{className:"wc-sample-large",children:"大字 Large text 24px"}),e.jsx("span",{className:"wc-sample-large-bold",children:"粗体大字 Bold 18.66px ≈ 14pt bold"})]}):e.jsx("span",{className:"wc-sample-normal",children:"正文样字 Body text —— WCAG 2.1 对比度四道阈值实时判定。 The four WCAG 2.1 contrast gates, judged live."}),e.jsxs("span",{className:"wc-nonText",children:[e.jsx("span",{className:"wc-check","aria-hidden":"true"}),"非文本样本 Non-text sample(3:1 / SC 1.4.11)"]})]}),e.jsxs("div",{className:"wc-panel",children:[e.jsxs("div",{className:"wc-ratioRow",children:[e.jsx("span",{className:"wc-ratio",children:l?`${d.toFixed(2)}:1`:"—"}),l&&e.jsxs("span",{className:"wc-lum",children:["L(fg)=",c.toFixed(3)," L(bg)=",p.toFixed(3)]})]}),e.jsx("div",{className:"wc-badges",children:l&&v.map(r=>e.jsxs("span",{className:`wc-badge ${d>=r.threshold?"wc-pass":"wc-fail"}`,children:[r.label," ",d>=r.threshold?"✓":"✗"]},r.key))}),e.jsxs("div",{className:"wc-scale",role:"group","aria-label":"字号档位 Text scale",children:[e.jsx("button",{type:"button","aria-pressed":a==="normal",onClick:()=>n("normal"),children:"正文 Normal"}),e.jsx("button",{type:"button","aria-pressed":a==="large",onClick:()=>n("large"),children:"大字 Large"})]}),e.jsx("p",{className:"wc-note",children:l?e.jsx(e.Fragment,{children:"判定用未舍入原值,显示保留两位(4.499:1 显示 4.50 但为 ✗)。 大字 = ≥18pt(≈24px)或 ≥14pt(≈18.66px)粗体,阈值减半。 Judged unrounded, displayed to two decimals. Large = ≥18pt (≈24px) or ≥14pt bold, halved thresholds."}):e.jsx("span",{className:"wc-invalid",children:"hex 无法解析 / unparseable hex — use #RRGGBB or #RGB"})})]})]}),e.jsx("style",{children:k})]})}export{A as default};
