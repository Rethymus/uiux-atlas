import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as u}from"./index.DLkBFFtG.js";import{g as h}from"./color.wuk2HjYX.js";import{D as g,d as w}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const b=(i,n,o)=>i*Math.pow(n,o);function v(i,n,o,r,a=16,x=4,s){if(r<=o)return s;const l=i/a,c=n/a,d=(c-l)/((r-o)/a),t=l-o/a*d,m=p=>String(+p.toFixed(x));return`clamp(${m(l)}rem, ${m(t)}rem + ${m(100*d)}vw, ${m(c)}rem)`}const j=`
/* dd-05/RG-12 舞台定高(min(560px, 100vh−200px),global.css .workbench .demo-stage)配套:
   行区 space-evenly 随台高分布行距,steps 小时不再「上贴顶、脚注沉底、中段空洞」
   (VR-05);ms-foot 的 margin-top:auto 与 space-evenly 互斥,一并移除 */
.ms-stage { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: space-evenly; gap: 2px; padding: 30px 14px 10px; overflow: hidden; }
/* dd-03/dd-09(视觉评审·深色桌面):样张列 minmax(52px,auto) 随字号增宽,
   把公式列(1fr)逐级推右(≈340→372px),五行阶梯不成直线;且与样张列旧的
   径向百分比上限相互制约,「Aa 字」的 CJK「字」被截掉且无省略号。
   样张列定宽 220px(容纳 64px 上限字号的双语字样)、上限移除(max-width none),
   公式列左缘跨行对齐 */
.ms-row {
  display: grid; grid-template-columns: 62px 220px 1fr; align-items: baseline;
  gap: 10px; padding: 3px 6px; border-radius: 8px;
}
.ms-row:nth-child(odd) { background: color-mix(in srgb, var(--border) 16%, transparent); }
.ms-label { font-size: 11px; color: var(--text-dim); font-variant-numeric: tabular-nums; white-space: nowrap; }
.ms-sample { font-weight: 650; line-height: 1.1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: none; color: var(--text); }
.ms-math { font-size: 11px; color: var(--text-faint); font-variant-numeric: tabular-nums; min-width: 0; }
.ms-math code {
  display: block; font-size: 11px; color: var(--text-dim);
  font-variant-numeric: tabular-nums; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.ms-foot {
  display: flex; flex-wrap: wrap; gap: 6px; align-items: center;
  font-size: 11px; color: var(--text-faint); font-variant-numeric: tabular-nums;
}
.ms-tag { padding: 1px 9px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); }
.ms-stage { animation: ms-in 0.4s ease-out both; }
@keyframes ms-in { from { opacity: 0; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .ms-stage { animation: none; } }
`;function k({entryId:i,schema:n,locale:o}){const r=w(o),a=h(i,n),x=()=>({base:a.get("base"),ratio:Number(a.get("ratio")),steps:a.get("steps"),minVw:a.get("minViewport"),maxVw:a.get("maxViewport")}),[s,l]=u.useState(x);u.useEffect(()=>a.subscribe(()=>{l(x())}),[a]);const c=[];for(let t=-1;t<=s.steps;t++)c.push({n:t,size:b(s.base,s.ratio,t)});const d=Math.round(s.base)===18&&Math.abs(s.ratio-1.25)<1e-9?r("Utopia 黄金样本用独立函数 fluidClamp(18, 20, 360, 1240) 复现(18→20 是 base 增长对)","Utopia's golden sample, via the standalone fluidClamp(18, 20, 360, 1240) (18→20 is a base-growth pair)"):void 0;return e.jsx(g,{entryId:i,schema:n,children:e.jsxs("div",{className:"ms-stage",children:[c.map(({n:t,size:m})=>{const p=Math.round(m*100)/100,f=v(p,p*s.ratio,s.minVw,s.maxVw,16,4,r("minVw 必须小于 maxVw / minVw must be below maxVw","minVw must be below maxVw"));return e.jsxs("div",{className:"ms-row",children:[e.jsxs("span",{className:"ms-label",children:["step ",t>=0?`+${t}`:t]}),e.jsx("span",{className:"ms-sample",style:{fontSize:`${Math.min(p,64)}px`},children:"Aa 字"}),e.jsxs("span",{className:"ms-math",children:[e.jsxs("code",{children:[p,"px = ",s.base," × ",s.ratio,e.jsx("sup",{children:t})]}),e.jsx("code",{children:f})]})]},t)}),e.jsxs("div",{className:"ms-foot",children:[e.jsx("span",{className:"ms-tag",children:"size(n) = base × ratioⁿ"}),e.jsx("span",{className:"ms-tag",children:"slope = (max−min)/(maxVw−minVw)"}),e.jsxs("span",{className:"ms-tag",children:[s.minVw,"–",s.maxVw,"px ",r("视口","viewport")]}),d&&e.jsx("span",{className:"ms-tag",children:d})]}),e.jsx("style",{children:j})]})})}export{k as default};
