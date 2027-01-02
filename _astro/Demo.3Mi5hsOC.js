import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as o}from"./index.DLkBFFtG.js";import{g as k}from"./color.wuk2HjYX.js";import{D as j,d as w}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const z=`
.vr-stage { position: relative; padding: 12px; }
.vr-toolbar { display: flex; flex-wrap: wrap; gap: 6px; margin-block-end: 10px; }
.vr-toolbar button { border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
  background: transparent; color: inherit; border-radius: 999px;
  padding: 4px 12px; font-size: 12px; cursor: pointer; }
.vr-toolbar button[aria-pressed="true"] {
  background: oklch(0.46 0.15 260); color: #fff; /* V26:原 60% 透明,浅色舞台上洗浅(白字 2.59:1) */
  border-color: transparent; }
.vr-frame { position: relative; overflow: hidden; border-radius: 10px;
  border: 1px solid color-mix(in srgb, currentColor 18%, transparent); }
/* 韵律线:每 --vr-unit 一条淡线;行盒叠加由各块自身的渐变背景完成 */
.vr-lines { position: absolute; inset: 0; pointer-events: none;
  background: repeating-linear-gradient(to bottom,
    oklch(0.62 0.14 260 / 0.16) 0 1px, transparent 1px var(--vr-unit)); }
.vr-col { position: relative; padding: var(--vr-unit) calc(var(--vr-unit) * 1.5); }
.vr-col > p { font-size: var(--vr-body); line-height: var(--vr-unit); margin: 0;
  background: repeating-linear-gradient(to bottom,
    oklch(0.72 0.15 150 / 0.14) 0 calc(var(--vr-unit) - 1px),
    transparent calc(var(--vr-unit) - 1px) var(--vr-unit)); }
.vr-h2 { font-size: var(--vr-head); margin: 0; }
.vr-quote { margin: 0; font-size: var(--vr-body); line-height: var(--vr-unit);
  padding-inline-start: calc(var(--vr-unit) * 0.5);
  border-inline-start: 3px solid color-mix(in srgb, currentColor 30%, transparent);
  background: repeating-linear-gradient(to bottom,
    oklch(0.78 0.13 85 / 0.16) 0 calc(var(--vr-unit) - 1px),
    transparent calc(var(--vr-unit) - 1px) var(--vr-unit)); }
.vr-cap { font-size: 12px; opacity: 0.6; margin: 0; }
/* rhythm 模式:间距取单元倍数;标题行高由 TSX 内联(单元 ÷ 字号) */
.vr-stage[data-mode="rhythm"] .vr-h2 { margin-block-end: var(--vr-unit); }
.vr-stage[data-mode="rhythm"] .vr-col > p { margin-block-end: calc(var(--vr-unit) * 1.5); }
.vr-stage[data-mode="rhythm"] .vr-quote { margin-block: var(--vr-unit); }
.vr-stage[data-mode="rhythm"] .vr-cap { margin-block-start: var(--vr-unit); }
/* free 对照:任意值——韵律破坏现场 */
.vr-stage[data-mode="free"] .vr-h2 { line-height: 1.1; margin: 0 0 13px; }
.vr-stage[data-mode="free"] .vr-col > p { line-height: 1.45; margin: 0 0 7px; }
.vr-stage[data-mode="free"] .vr-quote { line-height: 1.45; margin: 5px 0; }
.vr-stage[data-mode="free"] .vr-cap { margin-top: 11px; }
.vr-stage[data-mode="free"] .vr-col > p,
.vr-stage[data-mode="free"] .vr-quote { background: none; }
.vr-meta { display: flex; flex-wrap: wrap; gap: 6px; margin-block-start: 10px; }
.vr-badge { display: inline-flex; align-items: center; gap: 6px; font-size: 12px;
  padding: 3px 10px; border-radius: 999px;
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
  font-variant-numeric: tabular-nums; }
.vr-badge[data-ok="true"] { background: color-mix(in srgb, oklch(0.72 0.15 150) 22%, transparent); }
.vr-badge[data-ok="false"] { background: color-mix(in srgb, oklch(0.68 0.19 30) 16%, transparent); }
.vr-note { margin: 0; font-size: 12px; opacity: 0.7; line-height: 1.6; }
`;function L({entryId:h,schema:c,locale:v}){const r=w(v),a=k(h,c),[u,b]=o.useState(0),[i,x]=o.useState(()=>a.get("mode")),d=o.useRef(null),[s,y]=o.useState(""),t=a.get("baseUnit"),f=a.get("bodySize"),n=a.get("headingSize");o.useEffect(()=>a.subscribe(()=>{x(a.get("mode")),b(l=>l+1)}),[a]),o.useLayoutEffect(()=>{const l=(t/n).toFixed(4);y(l),i==="rhythm"?d.current?.style.setProperty("line-height",l):d.current?.style.removeProperty("line-height")},[t,n,i,u]);const p=t/f,m=p>=1.5,g=i==="rhythm";return e.jsxs(j,{entryId:h,schema:c,children:[e.jsxs("div",{className:"vr-stage","data-mode":i,children:[e.jsxs("div",{className:"vr-toolbar",role:"group","aria-label":r("韵律模式 Rhythm mode","Rhythm mode"),children:[e.jsx("button",{type:"button","aria-pressed":i==="rhythm",onClick:()=>a.set("mode","rhythm"),children:r("套用韵律 Rhythm","Apply rhythm")}),e.jsx("button",{type:"button","aria-pressed":i==="free",onClick:()=>a.set("mode","free"),children:r("自由排版对照 Free","Free-form control")})]}),e.jsxs("div",{className:"vr-meta",children:[e.jsxs("span",{className:"vr-badge","data-ok":m,children:[r("行高比 ","Line-height ratio "),p.toFixed(2),"×",m?" ✓ ≥1.5(WCAG 1.4.12)":r(" ✗ 低于 1.5 阈值"," ✗ below 1.5")]}),e.jsxs("span",{className:"vr-badge","data-ok":g,children:[r("标题行高 ","Heading line-height "),i==="rhythm"?r(`${s}(= ${t}÷${n},占 1 单元)`,`${s} (= ${t}÷${n}, 1 unit)`):r("1.1(脱离单元)","1.1 (off-grid)")]}),e.jsxs("span",{className:"vr-badge","data-ok":g,children:[r("段距 ","Paragraph spacing "),i==="rhythm"?r(`${t*1.5}px = 1.5×单元`,`${t*1.5}px = 1.5× unit`):r("7px(非倍数)","7px (not a multiple)")]})]}),e.jsxs("div",{className:"vr-frame",children:[e.jsx("div",{className:"vr-lines","aria-hidden":"true"}),e.jsxs("div",{className:"vr-col",children:[e.jsx("h2",{className:"vr-h2",ref:d,children:r("韵律是可听的排版 / Rhythm you can hear","Rhythm you can hear")}),e.jsx("p",{children:r(`把正文行高定为基本单元:行盒逐行叠加像乐谱,间距是单元的整数倍。 标题行高用单元反推——${t} ÷ ${n} = ${s},标题行盒恰好落进一格。`,`Set the body line-height to the base unit: line boxes stack like a music score and spacing lands on multiples of the unit. The heading line-height is derived back from the unit — ${t} ÷ ${n} = ${s}, so the heading's line box lands exactly in one cell.`)}),e.jsx("blockquote",{className:"vr-quote",children:r("「空间如时间,比例化间隔远胜任意值。」—— Bringhurst,经 Rutter 24ways 2006 转述","“Space is like time: proportioned intervals beat arbitrary values.” — Bringhurst, via Rutter, 24ways 2006")}),e.jsx("p",{children:r("切到 free 模式:13px/7px 的任意间距、1.1 的标题行高——绿色行盒条带不再咬合蓝色韵律线, 文本块开始「发闷」。韵律失效从不是报错,而是这种说不清的拥挤。","Switch to free mode: arbitrary 13px/7px spacing and a 1.1 heading line-height — the green line-box stripes stop meshing with the blue rhythm lines, and the text blocks start to feel muddy. A broken rhythm never throws an error; it shows up as this inexplicable crowding.")}),e.jsx("p",{className:"vr-cap",children:r(`Rutter, Compose to a Vertical Rhythm · 单元 ${t}px = 正文行高 · 行盒条带周期 = 单元(教学可视化)`,`Rutter, Compose to a Vertical Rhythm · unit ${t}px = body line-height · stripe period = the unit (teaching visualization)`)})]})]}),e.jsx("p",{className:"vr-note",children:r("行盒条带为教学可视化(周期 = 单元的 repeating-linear-gradient),绿色=正文、黄色=引语; 蓝色韵律线每单元一条。行高全部为无单位比值,保证用户缩放不破坏节奏。 Line-box stripes are a teaching visualization (repeating-linear-gradient with a period of the unit), green = body, amber = quote; blue rhythm lines run every unit. All line-heights are unitless so user zoom never breaks the rhythm.","Line-box stripes are a teaching visualization (repeating-linear-gradient with a period of the unit), green = body, amber = quote; blue rhythm lines run every unit. All line-heights are unitless so user zoom never breaks the rhythm.")})]}),e.jsx("style",{children:z})]})}export{L as default};
