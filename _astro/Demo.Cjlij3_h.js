import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as m}from"./index.DLkBFFtG.js";import{g as w}from"./color.wuk2HjYX.js";import{D as h}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const d=16,g=[0,1,2,3,4,5],x=e=>Number(e.toFixed(4));function b(e){const o=e.minViewport/d,n=e.maxViewport/d-o;return g.map(r=>{const p=e.minSize*Math.pow(e.ratio,r),i=e.maxSize*Math.pow(e.ratio,r),l=n>0?(i-p)/n:0,c=p-l*o;return{n:r,min:p,max:i,slope:l,inter:c}})}function u(e){return`clamp(${x(e.min)}rem, ${x(e.inter)}rem + ${x(e.slope*100)}vw, ${x(e.max)}rem)`}function v(e,o){return Math.max(e.min,Math.min(e.inter+e.slope*(o/d),e.max))*d}const S=`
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
`;function $({entryId:e,schema:o}){const a=w(e,o),n=()=>b({minViewport:a.get("minViewport"),maxViewport:a.get("maxViewport"),minSize:a.get("minSize"),maxSize:a.get("maxSize"),ratio:a.get("ratio")}),[r,p]=m.useState(n),[i,l]=m.useState(768),c=m.useRef(null);return m.useEffect(()=>a.subscribe(()=>p(n())),[a]),m.useEffect(()=>{const s=c.current;if(s)for(const f of r)s.style.setProperty(`--step-${f.n}`,u(f))},[r]),t.jsxs(h,{entryId:e,schema:o,children:[t.jsxs("div",{className:"fts-wrap",children:[t.jsx("pre",{className:"fts-code",role:"group",tabIndex:0,"aria-label":"生成的 clamp 代码 generated clamp code",children:r.map(s=>`--step-${s.n}: ${u(s)};`).join(`
`)}),t.jsx("div",{className:"fts-preview",ref:c,children:r.map(s=>t.jsxs("div",{className:"fts-row",children:[t.jsxs("span",{className:"fts-label",children:["--step-",s.n]}),t.jsx("span",{className:"fts-sample",style:{fontSize:`calc(var(--step-${s.n}) * 0.75)`},children:"排版 Fluid Type Aa 123"}),t.jsxs("span",{className:"fts-px",children:["@",i,"px ≈ ",v(s,i).toFixed(1),"px"]})]},s.n))}),t.jsxs("label",{className:"fts-sim",children:[t.jsxs("span",{children:["模拟视口宽度 Simulated viewport ",t.jsxs("strong",{children:[i,"px"]})]}),t.jsx("input",{type:"range",min:320,max:1920,step:1,value:i,"aria-label":"模拟视口宽度 Simulated viewport width",onChange:s=>l(Number(s.target.value))})]}),t.jsx("p",{className:"fts-hint",children:"预览字号由生成的 clamp() 变量驱动,缩放浏览器窗口即可看到插值;右侧是模拟视口宽度下按同一公式换算的实际 px; 舞台内预览按 0.75× 显示(级差不变)。 Preview sizes come from the generated clamp() variables — resize the browser to see interpolation; badges show px computed by the same formula at the simulated width; the in-stage preview is shown at 0.75× (same ratios)."})]}),t.jsx("style",{children:S})]})}export{$ as default};
