import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as n}from"./index.DLkBFFtG.js";import{D as I,d as D}from"./DemoStage.Dx5wmvI7.js";import{g as q}from"./color.wuk2HjYX.js";import"./shareLink.m3Dz0cQV.js";import"./platform-capabilities.B_ZGtmfQ.js";const B=`
.tn-wrap { width: 100%; display: flex; flex-direction: column; gap: 12px; }
.tn-panel { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.tn-badge { display: inline-flex; align-items: center; gap: 6px; font-size: 12px;
  padding: 3px 10px; border-radius: 999px;
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
  font-variant-numeric: tabular-nums; }
.tn-badge[data-pass="true"] { background: color-mix(in srgb, oklch(0.72 0.15 150) 22%, transparent); }
.tn-badge[data-pass="false"] { background: color-mix(in srgb, oklch(0.68 0.19 30) 18%, transparent); }
.tn-board {
  border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  border-radius: 10px; overflow: hidden;
}
.tn-row {
  display: grid; grid-template-columns: 1fr auto; gap: 12px;
  align-items: baseline; padding: 8px 14px;
  border-block-end: 1px solid color-mix(in srgb, currentColor 12%, transparent);
}
.tn-row:last-child { border-block-end: 0; }
.tn-label { font-size: 13px; opacity: 0.72; }
.tn-num {
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 17px; font-weight: 600;
  font-variant-numeric: var(--tn-numeric);
  white-space: nowrap; min-width: 13ch; text-align: right;
}
.tn-board[data-zero="on"] .tn-num { font-variant-numeric: var(--tn-numeric) slashed-zero; }
.tn-probe {
  display: grid; grid-template-columns: auto 1fr auto; gap: 10px;
  align-items: baseline; font-size: 13px; padding: 8px 14px;
  border: 1px dashed color-mix(in srgb, currentColor 25%, transparent);
  border-radius: 10px;
}
.tn-probe .tn-num { font-size: 14px; font-weight: 400; min-width: 0; text-align: left; }
.tn-note { margin: 0; font-size: 12px; opacity: 0.7; line-height: 1.6; }
`,x=(()=>{let i=42;return()=>(i=i*1664525+1013904223>>>0)/4294967296})();function $({entryId:i,schema:b,locale:S}){const t=D(S),o=q(i,b),[F,z]=n.useState(0),[c,M]=n.useState(()=>[12830457,90210,12.4]),[u,R]=n.useState(!0),[r,k]=n.useState({a:0,b:0,delta:0,jitMin:1/0,jitMax:0}),f=n.useRef(null),g=n.useRef(null),j=n.useRef(null),a=n.useRef({min:1/0,max:0}),w=n.useRef(""),d=o.get("numericStyle"),v=o.get("slashedZero"),p=o.get("countSpeed");n.useEffect(()=>o.subscribe(()=>z(s=>s+1)),[o]),n.useEffect(()=>{const s=window.matchMedia("(prefers-reduced-motion: reduce)"),m=!s.matches&&u;if(R(!s.matches),!m)return;const l=Math.max(100,1e3-p*100),O=window.setInterval(()=>{M(([T,E,C])=>[T+Math.floor(x()*900)+100,E+Math.floor(x()*7),Math.min(99.9,Math.max(-99.9,C+(x()-.48)*.2))])},l);return()=>window.clearInterval(O)},[p,u]),n.useLayoutEffect(()=>{w.current!==d&&(w.current=d,a.current={min:1/0,max:0});const s=f.current?.getBoundingClientRect().width??0,m=g.current?.getBoundingClientRect().width??0,l=j.current?.getBoundingClientRect().width??0;l>0&&(a.current.min=Math.min(a.current.min,l),a.current.max=Math.max(a.current.max,l)),k({a:s,b:m,delta:Math.abs(s-m),jitMin:a.current.min,jitMax:a.current.max})},[d,c]);const y=r.jitMax-r.jitMin,N=r.delta<.5,h=s=>`${Number.isFinite(s)?s.toFixed(1):"—"} px`;return e.jsxs(I,{entryId:i,schema:b,children:[e.jsxs("div",{className:"tn-wrap",children:[e.jsxs("div",{className:"tn-panel",children:[e.jsxs("span",{className:"tn-badge","data-pass":N,children:[N?t("✓ 等宽生效 Equal-width","✓ Equal-width"):t("✗ 宽度不一 Uneven widths","✗ Uneven widths")," Δ = ",r.delta.toFixed(1)," px"]}),e.jsxs("span",{className:"tn-badge","data-pass":y<.5,children:[u?t("计数中 counting","counting"):t("已暂停 paused","paused")," · ",t("列宽波动 jitter","jitter")," ",h(y)]}),e.jsxs("span",{className:"tn-badge",children:["font-variant-numeric: ",d,v==="on"?" slashed-zero":""]}),e.jsxs("span",{className:"tn-badge",children:["countSpeed: ",p," · period ",Math.max(100,1e3-p*100),"ms"]})]}),e.jsxs("div",{className:"tn-board","data-zero":v,children:[e.jsxs("div",{className:"tn-row",children:[e.jsx("span",{className:"tn-label",children:t("营收 Revenue","Revenue")}),e.jsxs("span",{className:"tn-num",ref:j,children:["¥ ",c[0].toLocaleString("en-US")]})]}),e.jsxs("div",{className:"tn-row",children:[e.jsx("span",{className:"tn-label",children:t("订单 Orders","Orders")}),e.jsx("span",{className:"tn-num",children:c[1].toLocaleString("en-US")})]}),e.jsxs("div",{className:"tn-row",children:[e.jsx("span",{className:"tn-label",children:t("环比 Delta","Delta")}),e.jsxs("span",{className:"tn-num",children:["+",c[2].toFixed(1)," %"]})]}),e.jsxs("div",{className:"tn-row",children:[e.jsx("span",{className:"tn-label",children:t("O / 0 对照(斜杠零开关)","O / 0 comparison (slashed-zero toggle)")}),e.jsx("span",{className:"tn-num",children:t("O0 · 编号 0070 · ¥1,200.00","O0 · No. 0070 · ¥1,200.00")})]})]}),e.jsxs("div",{className:"tn-probe",children:[e.jsx("span",{children:t("静态探针 Static probe","Static probe")}),e.jsx("span",{className:"tn-num",ref:f,children:"1111111111"}),e.jsx("span",{children:h(r.a)}),e.jsx("span",{}),e.jsx("span",{className:"tn-num",ref:g,children:"1234567890"}),e.jsx("span",{children:h(r.b)})]}),e.jsx("p",{className:"tn-note",children:t("探针实测当前字体(Inter Variable,含 tnum 特性表,调研 05§24)在两种数字串下的渲染宽度: 等宽风格 Δ≈0、列宽波动≈0;比例宽度风格 Δ 与波动由字形决定。斜杠零由 slashed-zero OpenType 特性提供,字体不含该表时声明无效但无害。 The probe measures rendered widths under the current font (Inter Variable ships the tnum table, research 05 §24): equal-width styles give Δ≈0 and zero jitter; proportional styles vary by glyph. The slashed zero comes from the slashed-zero OpenType feature — inert but harmless when the font lacks the table.","The probe measures rendered widths under the current font (Inter Variable ships the tnum table, research 05 §24): equal-width styles give Δ≈0 and zero jitter; proportional styles vary by glyph. The slashed zero comes from the slashed-zero OpenType feature — inert but harmless when the font lacks the table.")})]}),e.jsx("style",{children:B})]})}export{$ as default};
