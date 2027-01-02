import{j as o}from"./jsx-runtime.D_zvdyIk.js";import{r as w}from"./index.DLkBFFtG.js";import{g as A}from"./color.wuk2HjYX.js";import{D as k,d as v}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";function N(c,n,d){const s=d*Math.PI/180,e=n*Math.cos(s),x=n*Math.sin(s),i=c+.3963377774*e+.2158037573*x,r=c-.1055613458*e-.0638541728*x,l=c-.0894841775*e-1.291485548*x,h=i*i*i,p=r*r*r,m=l*l*l,g=[4.0767416621*h-3.3077115913*p+.2309699292*m,-1.2684380046*h+2.6097574011*p-.3413193965*m,-.0041960863*h-.7034186147*p+1.707614701*m],f=g.some(t=>t<0-1e-9||t>1+1e-9),u=g.map(t=>Math.min(1,Math.max(0,t))),b=t=>t<=.0031308?12.92*t:1.055*Math.pow(t,1/2.4)-.055;return{rgb:u.map(t=>b(t)),clipped:f}}function y([c,n,d]){const s=e=>e<=.04045?e/12.92:Math.pow((e+.055)/1.055,2.4);return .2126*s(c)+.7152*s(n)+.0722*s(d)}const M=`
.oc-stage { position: absolute; inset: 0; display: flex; align-items: stretch; gap: 16px; padding: 18px; }
.oc-swatch {
  flex: 1.2;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 6px;
  padding: 20px 24px;
  min-width: 0;
  transition: background-color 0.18s ease;
}
.oc-swatch .oc-sample { font-size: 17px; font-weight: 600; line-height: 1.4; }
.oc-swatch .oc-aa { font-size: 11.5px; opacity: 0.75; font-weight: 500; }
.oc-swatch .oc-black { color: #000; }
.oc-swatch .oc-white { color: #fff; }
.oc-panel {
  flex: 1;
  min-width: 220px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 9px;
  font-size: 12.5px;
  color: var(--text-dim);
}
.oc-code {
  font-family: ui-monospace, "JetBrains Mono", Consolas, monospace;
  font-size: 12.5px;
  color: var(--text);
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 7px 10px;
  overflow-wrap: anywhere;
}
.oc-contrast {
  display: flex;
  align-items: center;
  gap: 8px;
  font-variant-numeric: tabular-nums;
}
.oc-ratio { font-size: 15px; font-weight: 650; color: var(--text); }
.oc-badge {
  padding: 1.5px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  color: #fff;
}
.oc-pass { background: oklch(0.6 0.15 150); }
.oc-fail { background: oklch(0.55 0.19 25); }
.oc-clip {
  color: var(--text);
  background: color-mix(in srgb, oklch(0.75 0.15 85) 30%, transparent);
  border: 1px solid color-mix(in srgb, oklch(0.6 0.15 85) 55%, transparent);
  padding: 5px 9px;
  border-radius: 8px;
  font-size: 11.5px;
  line-height: 1.45;
}
@media (max-width: 640px) {
  /* V27 窄屏档:色块 + 信息面板由左右改上下堆叠。此前 .oc-panel 的 min-width: 220px
     在 294px 宽的舞台上把整列推出右缘(oc-code / oc-badge 伸出 9px);舞台自身是
     flex 行 + 居中,static 化后同时给 .demo-stage 改纵向拉伸,场景随内容变高,
     不再被 320px 下限裁底 */
  .demo-stage { flex-direction: column; align-items: stretch; }
  .oc-stage { position: static; flex-direction: column; gap: 12px; padding: 14px 16px; }
  .oc-swatch { flex: 0 0 auto; min-height: 118px; padding: 12px 14px; }
  .oc-panel { min-width: 0; flex: 1; }
  .oc-contrast { flex-wrap: wrap; }
}
@media (prefers-reduced-motion: reduce) {
  .oc-swatch { transition: none; }
}
`,j=c=>`${c.toFixed(2)}:1`;function E({entryId:c,schema:n,locale:d}){const s=v(d),e=A(c,n),[,x]=w.useState(0);w.useEffect(()=>e.subscribe(()=>{x(a=>a+1)}),[e]);const i=e.get("L"),r=e.get("C"),l=e.get("H"),h=`oklch(${i}% ${r} ${l})`,{rgb:p,clipped:m}=N(i/100,r,l),g=`rgb(${p.map(a=>Math.round(a*255)).join(" ")})`,f=y(p),u=(f+.05)/.05,b=1.05/(f+.05),t=a=>o.jsxs(o.Fragment,{children:[o.jsxs("span",{className:`oc-badge ${a>=4.5?"oc-pass":"oc-fail"}`,children:["AA ",a>=4.5?"✓":"✗"]}),o.jsxs("span",{className:`oc-badge ${a>=7?"oc-pass":"oc-fail"}`,children:["AAA ",a>=7?"✓":"✗"]})]});return o.jsxs(k,{entryId:c,schema:n,children:[o.jsxs("div",{className:"oc-stage",children:[o.jsxs("div",{className:"oc-swatch",style:{backgroundColor:g},children:[o.jsx("span",{className:"oc-sample oc-black",children:s("黑字示例 / Black text","Black text")}),o.jsx("span",{className:"oc-aa oc-black",children:s("正文按 4.5:1(AA)· 7:1(AAA)判定 / body text thresholds","body text: 4.5:1 (AA) · 7:1 (AAA)")}),o.jsx("span",{className:"oc-sample oc-white",children:s("白字示例 / White text","White text")}),o.jsx("span",{className:"oc-aa oc-white",children:s("大字阈值减半:3:1(AA)· 4.5:1(AAA) / large-text thresholds","large text: 3:1 (AA) · 4.5:1 (AAA)")})]}),o.jsxs("div",{className:"oc-panel",children:[o.jsx("span",{className:"oc-code",children:h}),o.jsxs("span",{className:"oc-code",children:["≈ ",g]}),o.jsxs("div",{className:"oc-contrast",children:[o.jsx("span",{children:s("对黑字 / vs black","vs black")}),o.jsx("span",{className:"oc-ratio",children:j(u)}),t(u)]}),o.jsxs("div",{className:"oc-contrast",children:[o.jsx("span",{children:s("对白字 / vs white","vs white")}),o.jsx("span",{className:"oc-ratio",children:j(b)}),t(b)]}),m&&o.jsx("span",{className:"oc-clip",children:s("超出 sRGB 色域:已按浏览器现状直接裁剪 RGB(色相会偏移);P3 覆盖规则请手写。 Out of sRGB gamut — clipped like browsers do; hand-write P3 overrides.","Out of sRGB gamut — clipped like browsers do; hand-write P3 overrides.")})]})]}),o.jsx("style",{children:M})]})}export{E as default};
