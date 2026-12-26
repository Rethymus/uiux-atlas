import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as s}from"./index.DLkBFFtG.js";import{g as B}from"./color.wuk2HjYX.js";import{D as H}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";function I(m){let c=m>>>0;return()=>{c+=1831565813;let t=c;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}}const L=`
.cr-stage {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: stretch;
  justify-content: center;
  gap: 18px;
  padding: 48px 16px 16px; /* V26 顶部安全区:散布场让开左上铭牌(贴纸掷到 top 0–5% 时会落进铭牌下) */
}
.cr-field {
  position: relative;
  flex: 1 1 auto;
  max-width: 640px;
  height: 400px;
  border: 1px dashed color-mix(in srgb, currentColor 30%, transparent);
  border-radius: 14px;
  overflow: hidden;
  background: color-mix(in srgb, currentColor 4%, transparent);
}
.cr-sticker {
  position: absolute;
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 650;
  color: var(--bg, #fff);
  background: var(--accent, #6750a4);
  border: 1px solid color-mix(in srgb, currentColor 22%, transparent);
}
.cr-sticker[data-twin="true"] { background: color-mix(in srgb, var(--accent, #6750a4) 70%, #ffffff); color: var(--text-1, #111); }
.cr-panel {
  width: min(230px, 34%);
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 12px;
  overflow: auto;
}
.cr-badge {
  align-self: flex-start;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
}
.cr-badge[data-ok="true"] { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.cr-code {
  font-family: ui-monospace, "JetBrains Mono", Consolas, monospace;
  font-size: 11px;
  line-height: 1.55;
  padding: 7px 9px;
  border-radius: 8px;
  background: color-mix(in srgb, currentColor 8%, transparent);
  border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}
.cr-hint { margin: 0; font-size: 11.5px; line-height: 1.6; opacity: 0.72; }
.cr-controls {
  position: absolute;
  right: 12px;
  top: 12px;
  display: flex;
  gap: 4px;
}
.cr-controls button {
  border: 1px solid var(--border, #ccc);
  border-radius: 999px;
  background: var(--bg-elev, #fff);
  color: var(--text, #111); /* 站内主文本 token 是 --text;--text-1 不存在(V25) */
  font: inherit;
  font-size: 12px;
  padding: 4px 12px;
  cursor: pointer;
}
.cr-controls button:hover { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.cr-controls button:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: 2px; }
.cr-controls button[aria-pressed="true"] { background: color-mix(in srgb, var(--accent, #6750a4) 18%, transparent); border-color: var(--accent, #6750a4); color: light-dark(var(--accent-strong), var(--accent, #6750a4)); font-weight: 600; }
/* 本条零动画:prefers-reduced-motion 下视觉不变(散布即终态) */
/* V27 窄屏档:散布场与读数列纵向堆叠(并排时读数列被压成细条、文字一字一行、代码块伸出舞台),舞台改文档流随内容长高;
   铭牌已隐藏,顶边不再留 48px 让位;重掷 / 复位钮改入文档流排在最前 */
@media (max-width: 900px) {
  .cr-stage { position: static; width: 100%; flex-direction: column; padding: 12px; }
  .cr-field { flex: none; max-width: none; }
  .cr-panel { width: 100%; }
  .cr-controls { position: static; order: -1; }
}
`;function W(m,c,t,g,M){const u=`-${M}`,f=Math.min(c,88),N=Math.min(c,78),n=[];for(let l=0;l<m;l++){const w=g==="twin"&&l<2,R=w?`--cr-twin-t${u}`:`--cr-i${l}-t${u}`,z=w?`--cr-twin-l${u}`:`--cr-i${l}-l${u}`;n.push(`.cr-sticker[data-i="${l}"] { top: random(${R}, 0%, ${f}%, ${t}%); left: random(${z}, 0%, ${N}%, ${t}%); }`)}return n.join(`
`)}function X({entryId:m,schema:c}){const t=B(m,c),g=()=>({upper:t.get("upperBound"),step:t.get("stepSize"),twinMode:t.get("twinMode"),count:Number(t.get("count"))}),[M,u]=s.useState(g),[f,N]=s.useState(1),[n,l]=s.useState(null),w=s.useRef(null),[R,z]=s.useState([]),[j,D]=s.useState(null),[S,J]=s.useState(null);s.useEffect(()=>{const o=t.subscribe(()=>u(g()));return u(g()),o},[t]),s.useEffect(()=>{l(typeof CSS<"u"&&!!CSS.supports?.("top","random(--cr-probe, 0%, 100%)"))},[]);const{upper:$,step:v,twinMode:a,count:d}=M,b=Math.min($,88),h=Math.min($,78),E=s.useMemo(()=>{if(n!==!1)return null;const o=I(793173+f*7919),r=i=>Math.min(v*Math.floor(o()*i/v),i),y=r(b),F=r(h),C=[];for(let i=0;i<d;i++){const k=a==="twin"&&i<2;C.push(k?{top:y,left:F}:{top:r(b),left:r(h)})}return C},[n,f,b,h,v,d,a]);s.useEffect(()=>{const o=requestAnimationFrame(()=>{const r=w.current;if(!r)return;const y=[];for(let p=0;p<Math.min(d,3);p++){const x=r.querySelector(`.cr-sticker[data-i="${p}"]`);if(!x)continue;const T=getComputedStyle(x);y.push({i:p,top:parseFloat(T.top),left:parseFloat(T.left)})}z(y);const F=r.clientHeight,C=r.clientWidth,i=p=>y.find(x=>x.i===p),k=i(0),q=i(1);D(a==="twin"&&k&&q?Math.abs(k.top-q.top)<.5&&Math.abs(k.left-q.left)<.5:null);const V=Array.from(r.querySelectorAll(".cr-sticker"));J(V.every(p=>{const x=getComputedStyle(p);return parseFloat(x.top)<=b/100*F+.5&&parseFloat(x.left)<=h/100*C+.5}))});return()=>cancelAnimationFrame(o)},[n,f,$,v,a,d,b,h]);const A=W(d,$,v,a,f),P=()=>N(o=>o+1);return e.jsxs(H,{entryId:m,schema:c,children:[e.jsxs("div",{className:"cr-stage",children:[e.jsx("div",{className:"cr-field",ref:w,role:"img","aria-label":`random() 随机散布的 ${d} 枚贴纸;前两枚共享同一 random-key / ${d} stickers scattered by random(); the first two share one random-key`,children:Array.from({length:d},(o,r)=>e.jsx("span",{className:"cr-sticker","aria-hidden":"true","data-i":r,"data-twin":a==="twin"&&r<2?"true":void 0,style:E?{top:`${E[r].top}%`,left:`${E[r].left}%`}:void 0,children:r+1},r))}),e.jsxs("div",{className:"cr-panel",role:"group",tabIndex:0,"aria-label":"读数条 Readouts",children:[e.jsx("span",{className:"cr-badge","data-ok":n===null?void 0:String(n),children:n===null?"路径检测中…":n?"原生路径 native random()":`JS 回退 seeded mulberry32(seed=${(793173+f*7919).toString(16)})`}),e.jsx("span",{className:"cr-badge","data-ok":S===null?void 0:String(S),children:S===null?"区间判定采样中…":S?`全部坐标 ∈ [0, ${b}%]×[0, ${h}%] ✓`:"存在越界坐标 ✗"}),e.jsx("span",{className:"cr-badge","data-ok":j===null?void 0:String(j),children:a==="twin"?j?"孪生两枚坐标逐像素相等 ✓":j===null?"孪生相等判定采样中…":"孪生坐标不相等 ✗":"独立 key 模式(不判孪生)"}),e.jsx("span",{className:"cr-code",children:R.map(o=>e.jsxs("span",{style:{display:"block"},children:["#",o.i+1," top ",o.top.toFixed(1),"px · left ",o.left.toFixed(1),"px"]},o.i))}),e.jsxs("span",{className:"cr-code",children:[n===!1?`/* JS 回退:内联 top/left */
`:"",A.split(`
`).slice(0,2).join(`
`)]}),e.jsxs("p",{className:"cr-hint",children:["重掷 = 翻转 <random-key> 后缀触发重新求值;纵轴实际上界 min(上界, 88%)、横轴 min(上界, 78%) 以防溢出;孪生两枚共享同一 key。",e.jsx("br",{}),"Re-roll = flip the <random-key> suffix to re-evaluate; the real bounds are min(bound, 88%) vertical / min(bound, 78%) horizontal to keep stickers in view; the twins share one key."]})]}),e.jsxs("div",{className:"cr-controls",role:"group","aria-label":"演示控制 Demo controls",children:[e.jsx("button",{type:"button",onClick:P,children:"重掷 Re-roll"}),e.jsx("button",{type:"button","aria-pressed":a==="twin",onClick:()=>t.set("twinMode",a==="twin"?"unique":"twin"),children:a==="twin"?"孪生 key":"独立 key"})]})]}),e.jsx("style",{children:L}),n!==!1&&e.jsx("style",{children:A})]})}export{X as default};
