import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as m}from"./index.DLkBFFtG.js";import{g}from"./color.wuk2HjYX.js";import{D as b,d as v}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const d=16,S=[0,1,2,3,4,5],c=e=>Number(e.toFixed(4));function j(e){const o=e.minViewport/d,i=e.maxViewport/d-o;return S.map(a=>{const n=e.minSize*Math.pow(e.ratio,a),r=e.maxSize*Math.pow(e.ratio,a),l=i>0?(r-n)/i:0,p=n-l*o;return{n:a,min:n,max:r,slope:l,inter:p}})}function w(e){return`clamp(${c(e.min)}rem, ${c(e.inter)}rem + ${c(e.slope*100)}vw, ${c(e.max)}rem)`}function y(e,o){return Math.max(e.min,Math.min(e.inter+e.slope*(o/d),e.max))*d}const z=`
.fts-wrap { width: 100%; display: flex; flex-direction: column; gap: 6px; padding-top: 20px; } /* V26 顶部安全区:代码块让开左上铭牌(下缘 40px);说明段同步收成三行,整体仍落进舞台 */
.fts-code {
  margin: 0;
  padding: 8px 12px;
  border: 1px solid color-mix(in srgb, currentColor 22%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, currentColor 7%, transparent);
  font: 11px/1.5 ui-monospace, "Cascadia Code", Menlo, Consolas, monospace;
  white-space: pre;
  overflow-x: auto;
}
.fts-preview {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px 12px;
  border: 1px dashed color-mix(in srgb, currentColor 30%, transparent);
  border-radius: 10px;
}
.fts-row { display: flex; align-items: baseline; gap: 10px; min-width: 0; }
.fts-label {
  flex: none;
  width: 58px;
  font: 11px/1.4 ui-monospace, Menlo, Consolas, monospace;
  color: var(--text-dim);
}
.fts-sample { line-height: 1.15; overflow-wrap: anywhere; min-width: 0; }
.fts-px {
  flex: none;
  margin-left: auto;
  font: 11px/1.4 ui-monospace, Menlo, Consolas, monospace;
  color: var(--text-dim);
  white-space: nowrap;
}
.fts-sim { display: flex; align-items: center; gap: 10px; font-size: 12px; }
.fts-sim input { flex: 1; min-width: 0; }
.fts-hint { margin: 0; font-size: 12px; color: var(--text-dim); line-height: 1.45; }
`;function E({entryId:e,schema:o,locale:x}){const i=v(x),a=g(e,o),n=()=>j({minViewport:a.get("minViewport"),maxViewport:a.get("maxViewport"),minSize:a.get("minSize"),maxSize:a.get("maxSize"),ratio:a.get("ratio")}),[r,l]=m.useState(n),[p,h]=m.useState(768),f=m.useRef(null);return m.useEffect(()=>a.subscribe(()=>l(n())),[a]),m.useEffect(()=>{const s=f.current;if(s)for(const u of r)s.style.setProperty(`--step-${u.n}`,w(u))},[r]),t.jsxs(b,{entryId:e,schema:o,children:[t.jsxs("div",{className:"fts-wrap",children:[t.jsx("pre",{className:"fts-code",role:"group",tabIndex:0,"aria-label":i("生成的 clamp 代码 generated clamp code","Generated clamp code"),children:r.map(s=>`--step-${s.n}: ${w(s)};`).join(`
`)}),t.jsx("div",{className:"fts-preview",ref:f,children:r.map(s=>t.jsxs("div",{className:"fts-row",children:[t.jsxs("span",{className:"fts-label",children:["--step-",s.n]}),t.jsx("span",{className:"fts-sample",style:{fontSize:`calc(var(--step-${s.n}) * 0.75)`},children:"排版 Fluid Type Aa 123"}),t.jsxs("span",{className:"fts-px",children:["@",p,"px ≈ ",y(s,p).toFixed(1),"px"]})]},s.n))}),t.jsxs("label",{className:"fts-sim",children:[t.jsxs("span",{children:[i("模拟视口宽度 Simulated viewport","Simulated viewport")," ",t.jsxs("strong",{children:[p,"px"]})]}),t.jsx("input",{type:"range",min:320,max:1920,step:1,value:p,"aria-label":i("模拟视口宽度 Simulated viewport width","Simulated viewport width"),onChange:s=>h(Number(s.target.value))})]}),t.jsx("p",{className:"fts-hint",children:i("预览字号由生成的 clamp() 变量驱动,缩放浏览器窗口即可看到插值;右侧是模拟视口宽度下按同一公式换算的实际 px; 舞台内预览按 0.75× 显示(级差不变)。 Preview sizes come from the generated clamp() variables — resize the browser to see interpolation; badges show px computed by the same formula at the simulated width; the in-stage preview is shown at 0.75× (same ratios).","Preview sizes come from the generated clamp() variables — resize the browser window to see the interpolation; the readouts show px computed by the same formula at the simulated width; the in-stage preview is shown at 0.75× (same ratios).")})]}),t.jsx("style",{children:z})]})}export{E as default};
