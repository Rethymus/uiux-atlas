import{j as o}from"./jsx-runtime.D_zvdyIk.js";import{r as b}from"./index.DLkBFFtG.js";import{g as j}from"./color.wuk2HjYX.js";import{D as k}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";function N(s,i,a){const n=a*Math.PI/180,c=i*Math.cos(n),r=i*Math.sin(n),l=s+.3963377774*c+.2158037573*r,h=s-.1055613458*c-.0638541728*r,p=s-.0894841775*c-1.291485548*r,m=l*l*l,d=h*h*h,x=p*p*p,g=[4.0767416621*m-3.3077115913*d+.2309699292*x,-1.2684380046*m+2.6097574011*d-.3413193965*x,-.0041960863*m-.7034186147*d+1.707614701*x],f=g.some(t=>t<0-1e-9||t>1+1e-9),u=g.map(t=>Math.min(1,Math.max(0,t))),e=t=>t<=.0031308?12.92*t:1.055*Math.pow(t,1/2.4)-.055;return{rgb:u.map(t=>e(t)),clipped:f}}function A([s,i,a]){const n=c=>c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);return .2126*n(s)+.7152*n(i)+.0722*n(a)}const v=`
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
`,w=s=>`${s.toFixed(2)}:1`;function R({entryId:s,schema:i}){const a=j(s,i),[,n]=b.useState(0);b.useEffect(()=>a.subscribe(()=>{n(e=>e+1)}),[a]);const c=a.get("L"),r=a.get("C"),l=a.get("H"),h=`oklch(${c}% ${r} ${l})`,{rgb:p,clipped:m}=N(c/100,r,l),d=`rgb(${p.map(e=>Math.round(e*255)).join(" ")})`,x=A(p),g=(x+.05)/.05,f=1.05/(x+.05),u=e=>o.jsxs(o.Fragment,{children:[o.jsxs("span",{className:`oc-badge ${e>=4.5?"oc-pass":"oc-fail"}`,children:["AA ",e>=4.5?"✓":"✗"]}),o.jsxs("span",{className:`oc-badge ${e>=7?"oc-pass":"oc-fail"}`,children:["AAA ",e>=7?"✓":"✗"]})]});return o.jsxs(k,{entryId:s,schema:i,children:[o.jsxs("div",{className:"oc-stage",children:[o.jsxs("div",{className:"oc-swatch",style:{backgroundColor:d},children:[o.jsx("span",{className:"oc-sample oc-black",children:"黑字示例 / Black text"}),o.jsx("span",{className:"oc-aa oc-black",children:"正文按 4.5:1(AA)· 7:1(AAA)判定 / body text thresholds"}),o.jsx("span",{className:"oc-sample oc-white",children:"白字示例 / White text"}),o.jsx("span",{className:"oc-aa oc-white",children:"大字阈值减半:3:1(AA)· 4.5:1(AAA) / large-text thresholds"})]}),o.jsxs("div",{className:"oc-panel",children:[o.jsx("span",{className:"oc-code",children:h}),o.jsxs("span",{className:"oc-code",children:["≈ ",d]}),o.jsxs("div",{className:"oc-contrast",children:[o.jsx("span",{children:"对黑字 / vs black"}),o.jsx("span",{className:"oc-ratio",children:w(g)}),u(g)]}),o.jsxs("div",{className:"oc-contrast",children:[o.jsx("span",{children:"对白字 / vs white"}),o.jsx("span",{className:"oc-ratio",children:w(f)}),u(f)]}),m&&o.jsx("span",{className:"oc-clip",children:"超出 sRGB 色域:已按浏览器现状直接裁剪 RGB(色相会偏移);P3 覆盖规则请手写。 Out of sRGB gamut — clipped like browsers do; hand-write P3 overrides."})]})]}),o.jsx("style",{children:v})]})}export{R as default};
