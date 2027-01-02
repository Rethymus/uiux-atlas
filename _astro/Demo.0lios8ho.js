import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r}from"./index.DLkBFFtG.js";import{g as L}from"./color.wuk2HjYX.js";import{D as N,d as k}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const z=`
.ar-scene {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 16px;
}
.ar-box {
  width: var(--ar-width, 320px);
  max-width: 100%;
  aspect-ratio: var(--ar-ratio, 16 / 9);
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, currentColor 28%, transparent);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.18);
  animation: ar-in 0.45s ease-out both;
  position: relative;
}
.ar-box img {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: var(--ar-fit, cover);
}
.ar-guide {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    linear-gradient(color-mix(in srgb, oklch(0.62 0.15 250 / 0.55), transparent) 0 0) top left / 100% 1px no-repeat,
    linear-gradient(color-mix(in srgb, oklch(0.62 0.15 250 / 0.55), transparent) 0 0) bottom left / 100% 1px no-repeat;
}
.ar-readout {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
  justify-content: center;
  font-size: 12px;
  opacity: 0.85;
  font-variant-numeric: tabular-nums;
}
.ar-readout strong { font-weight: 650; }
.ar-hint { font-size: 11px; color: var(--text-dim); margin: 0; text-align: center; max-width: 520px; }
@keyframes ar-in {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: none; }
}
@media (prefers-reduced-motion: reduce) {
  .ar-box { animation: none; }
}
`;function M(s){const i=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#7fb2e8"/>
      <stop offset="1" stop-color="#dceaf6"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="900" fill="url(#sky)"/>
  <circle cx="960" cy="220" r="120" fill="#ffd76e"/>
  <path d="M0 640 L300 460 L560 620 L820 420 L1200 660 L1200 900 L0 900 Z" fill="#5e8f5a"/>
  <path d="M0 760 L340 600 L700 780 L1200 640 L1200 900 L0 900 Z" fill="#41693f"/>
  <text x="40" y="80" font-family="monospace" font-size="52" fill="#22303f" font-weight="bold">4:3 · 1200×900</text>
  <text x="40" y="850" font-family="monospace" font-size="40" fill="#ffffff" opacity="0.9">${s}</text>
</svg>`;return`data:image/svg+xml,${encodeURIComponent(i)}`}function G({entryId:s,schema:i,locale:p}){const o=k(p),e=L(s,i),[a,f]=r.useState(()=>e.get("ratio")),[x,h]=r.useState(()=>e.get("fit")),[c,m]=r.useState(()=>e.get("width")),[g,u]=r.useState(0),l=r.useRef(null);r.useEffect(()=>e.subscribe(()=>{f(e.get("ratio")),h(e.get("fit")),m(e.get("width"))}),[e]),r.useEffect(()=>{const n=l.current;if(!n)return;const d=new ResizeObserver(v=>{for(const y of v)u(Math.round(y.contentRect.height))});return d.observe(n),()=>d.disconnect()},[]);const[b,w]=a.split("/").map(n=>Number(n.trim())||1),j=Math.round(c*w/b);return t.jsxs(N,{entryId:s,schema:i,children:[t.jsxs("div",{className:"ar-scene",children:[t.jsxs("div",{className:"ar-box",ref:l,children:[t.jsx("img",{src:M(o("左下角与右上角在 cover 裁切时最先被切掉","Bottom-left and top-right corners get cropped first under cover")),alt:o("4:3 演示样图:山景与太阳,标注内在尺寸 1200×900","4:3 sample image: mountains and sun, intrinsic size 1200×900"),width:1200,height:900}),t.jsx("span",{className:"ar-guide","aria-hidden":"true"})]}),t.jsxs("p",{className:"ar-readout",children:[t.jsxs("span",{children:["width ",t.jsxs("strong",{children:[c,"px"]})]}),t.jsxs("span",{children:["aspect-ratio ",t.jsx("strong",{children:a})]}),t.jsxs("span",{children:["object-fit ",t.jsx("strong",{children:x})]}),t.jsxs("span",{children:[o("实测高度 ","Measured height "),t.jsxs("strong",{children:[g,"px"]})]}),t.jsx("span",{"aria-hidden":"true",children:"≈"}),t.jsxs("span",{children:[o("换算 ","Computed "),t.jsxs("strong",{children:[j,"px"]})]})]}),t.jsx("p",{className:"ar-hint",children:o("样图内在比例 4:3 ≠ 比例盒默认 16:9:cover 裁掉两端、contain 上下留边、fill 横向压扁。 高度为 auto、由比例推导(至少一边 auto 比例才生效,MDN)。","The sample is intrinsically 4:3 while the box defaults to 16:9: cover crops both ends, contain letterboxes top and bottom, fill squashes horizontally. Height is auto, derived from the ratio (aspect-ratio needs at least one auto dimension, per MDN).")})]}),t.jsx("style",{children:z})]})}export{G as default};
