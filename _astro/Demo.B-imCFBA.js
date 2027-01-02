import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r}from"./index.DLkBFFtG.js";import{g as p}from"./color.wuk2HjYX.js";import{D as m,d as x}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const f=`
.demo-stage {
  --grain-contrast: 170%;
  --grain-opacity: 0.16;
}
.gr-scene {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: stretch;
  justify-content: center;
  gap: 14px;
  padding: 18px;
  background: #14101d;
}
.gr-card {
  position: relative;
  flex: 1;
  max-width: 300px;
  margin: 0;
  overflow: hidden;
  border-radius: 12px;
  /* 渐变一端透明,让噪点透出(CSS-Tricks 叠加顺序) */
  background: linear-gradient(160deg, oklch(0.42 0.14 285), oklch(0.3 0.1 240) 55%, oklch(0.24 0.06 215));
}
.grain {
  position: absolute;
  inset: 0;
  opacity: var(--grain-opacity);
  filter: contrast(var(--grain-contrast)) brightness(1000%);
  mix-blend-mode: multiply;
  background-size: 180px 180px;
  pointer-events: none;
}
.gr-card figcaption {
  position: absolute;
  left: 10px;
  bottom: 8px;
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.85);
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.6);
}
.gr-note {
  position: absolute;
  left: 12px;
  bottom: 2px;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.55);
}
`;function w({entryId:i,schema:o,locale:c}){const s=x(c),e=p(i,o),[a,g]=r.useState(()=>e.get("baseFrequency")),[n,l]=r.useState(()=>e.get("numOctaves"));r.useEffect(()=>e.subscribe(()=>{g(e.get("baseFrequency")),l(e.get("numOctaves"))}),[e]);const d='url("data:image/svg+xml,'+encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${a}' numOctaves='${n}' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>`)+'")';return t.jsx(m,{entryId:i,schema:o,children:t.jsxs("div",{className:"gr-scene",style:{isolation:"isolate"},children:[t.jsx("figure",{className:"gr-card",children:t.jsx("figcaption",{children:s("无噪点:注意暗部色带 Banding","No grain: watch for banding")})}),t.jsxs("figure",{className:"gr-card",children:[t.jsx("div",{className:"grain","aria-hidden":"true",style:{backgroundImage:d}}),t.jsxs("figcaption",{children:[s("有噪点 Grain","Grain"),"(baseFrequency ",a.toFixed(2)," / octaves ",n,")"]})]}),t.jsx("p",{className:"gr-note",children:s("CSS-Tricks:fractalNoise 0.65/3 + contrast(170%) brightness(1000%);层 opacity 0.16 取 CodeFronts 轻量变体。","CSS-Tricks: fractalNoise 0.65/3 + contrast(170%) brightness(1000%); layer opacity 0.16 from the CodeFronts lightweight variant.")}),t.jsx("style",{children:f})]})})}export{w as default};
