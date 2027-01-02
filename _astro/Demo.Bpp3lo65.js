import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as a}from"./index.DLkBFFtG.js";import{D as b,d as j}from"./DemoStage.Dx5wmvI7.js";import{g as v}from"./color.wuk2HjYX.js";import"./shareLink.m3Dz0cQV.js";import"./platform-capabilities.B_ZGtmfQ.js";const y=`
.os-scene {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 12px;
}
.os-cells { display: flex; gap: 16px; flex-wrap: wrap; justify-content: center; }
.os-cell { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.os-cell svg {
  background: #f8fafc;
  border-radius: 10px;
  box-shadow: inset 0 0 0 1px rgba(15, 23, 42, 0.08);
}
.os-blur .os-cell svg { filter: blur(1.5px); }
.os-cell figcaption { font-size: 12px; color: var(--text-dim); white-space: nowrap; }
.os-blurbtn {
  border: 1px solid rgba(15, 23, 42, 0.18);
  background: #fff;
  border-radius: 999px;
  padding: 5px 14px;
  font-size: 12px;
  cursor: pointer;
  color: rgba(0, 0, 0, 0.65);
}
.os-blurbtn[aria-pressed="true"] {
  background: rgba(15, 23, 42, 0.88);
  color: #fff;
  border-color: transparent;
}
.os-note {
  max-width: 460px;
  font-size: 12px;
  line-height: 1.7;
  color: var(--text-dim);
  text-align: center;
}
.os-readout {
  font-family: var(--font-mono, monospace);
  font-size: 12px;
  color: var(--text-dim);
  text-align: center;
}
`;function c(){return e.jsxs("g",{"aria-hidden":"true",stroke:"rgba(100, 116, 139, 0.4)",strokeWidth:.5,strokeDasharray:"1 1.2",children:[e.jsx("line",{x1:12,y1:2,x2:12,y2:22}),e.jsx("line",{x1:2,y1:12,x2:22,y2:12})]})}function C({entryId:x,schema:d,locale:h}){const s=j(h),o=v(x,d),[r,f]=a.useState(()=>o.get("baseSize")),[p,g]=a.useState(()=>o.get("compensate")),[u,m]=a.useState(!1);a.useEffect(()=>o.subscribe(()=>{f(o.get("baseSize")),g(o.get("compensate"))}),[o]);const i=p==="on",t=l=>(l/24*r).toFixed(1),n={fill:"none",stroke:"rgba(15, 23, 42, 0.85)",strokeWidth:2,vectorEffect:"non-scaling-stroke",strokeLinecap:"round",strokeLinejoin:"round"};return e.jsx(b,{entryId:x,schema:d,children:e.jsxs("div",{className:u?"os-scene os-blur":"os-scene",children:[e.jsxs("div",{className:"os-cells",children:[e.jsxs("figure",{className:"os-cell",children:[e.jsxs("svg",{width:r,height:r,viewBox:"0 0 24 24","aria-hidden":"true",children:[e.jsx(c,{}),e.jsx("rect",{x:3,y:3,width:18,height:18,...n})]}),e.jsx("figcaption",{children:s(`方 18×18 → ${t(18)}px`,`Square 18×18 → ${t(18)}px`)})]}),e.jsxs("figure",{className:"os-cell",children:[e.jsxs("svg",{width:r,height:r,viewBox:"0 0 24 24","aria-hidden":"true",children:[e.jsx(c,{}),e.jsx("circle",{cx:12,cy:12,r:i?10:9,...n})]}),e.jsxs("figcaption",{children:[i?s("圆 Ø20 → ","Circle Ø20 → "):s("圆 Ø18 → ","Circle Ø18 → "),t(i?20:18),"px"]})]}),e.jsxs("figure",{className:"os-cell",children:[e.jsxs("svg",{width:r,height:r,viewBox:"0 0 24 24","aria-hidden":"true",children:[e.jsx(c,{}),e.jsx("g",{transform:i?"translate(0.5 0)":void 0,children:e.jsx("path",{d:"M8 7.5v9l7.5-4.5z",...n})})]}),e.jsx("figcaption",{children:i?s("三角 +0.5px 偏心","Triangle +0.5px offset"):s("三角 几何居中","Triangle geometric center")})]})]}),e.jsxs("div",{className:"os-readout","aria-live":"polite",children:["baseSize=",r,"px · compensate=",p," ·",i?s(` Δ圆=+${(Number(t(20))-Number(t(18))).toFixed(1)}px(+11.1%)`,` Δcircle=+${(Number(t(20))-Number(t(18))).toFixed(1)}px (+11.1%)`):s(" Δ圆=0(同尺寸对照)"," Δcircle=0 (same-size control)")]}),e.jsx("button",{type:"button",className:"os-blurbtn","aria-pressed":u,onClick:()=>m(l=>!l),children:s("模糊法验收 Blur test","Blur test")}),e.jsx("p",{className:"os-note",children:s("圆 Ø20 比方 18 大 2 个网格单位(≈ +11.1%,Material 官方键程);关掉补偿后并排模糊,圆明显显轻。 Lucide 规则:不对称图形可小幅偏离几何中心(演示取 0.5px,官方未给数值)。 Circle Ø20 overshoots the 18×18 square by 2 units (≈ +11.1%, official keylines); blur them uncompensated and the circle clearly reads lighter.","Circle Ø20 overshoots the 18×18 square by 2 units (≈ +11.1%, official keylines); blur them uncompensated and the circle clearly reads lighter.")}),e.jsx("style",{children:y})]})})}export{C as default};
