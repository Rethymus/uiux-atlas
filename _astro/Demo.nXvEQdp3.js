import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as h}from"./index.DLkBFFtG.js";import{m as $}from"./react.B-ZMyTXB.js";import{g as L}from"./color.wuk2HjYX.js";import{D as U}from"./DemoStage.C_NDLoeZ.js";import{u as V}from"./use-reduced-motion.p3D3Z0_d.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const S=[{zh:"账户",en:"Account",icon:"👤"},{zh:"消息",en:"Inbox",icon:"✉️"},{zh:"日历",en:"Calendar",icon:"📅"},{zh:"相册",en:"Photos",icon:"🖼️"},{zh:"文件",en:"Files",icon:"📁"},{zh:"标签",en:"Tags",icon:"🏷️"},{zh:"设置",en:"Settings",icon:"⚙️"},{zh:"帮助",en:"Help",icon:"❓"}],W=`
.st-stage { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: center; gap: 12px; padding: 20px; }
.st-list {
  width: min(340px, 100%);
  margin: 0 auto;
  padding: 10px;
  list-style: none;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: var(--surface);
  display: grid;
  gap: 8px;
}
.st-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--border) 22%, transparent);
}
.st-idx {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 11px;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(135deg, oklch(0.62 0.16 250), oklch(0.5 0.18 300));
  flex: none;
}
.st-label { font-size: 13px; }
/* —— grid/edges/random 档:网格化排布,每格标注自己的延迟公式值 —— */
.st-list[data-gridmode] { width: min(400px, 100%); grid-template-columns: repeat(var(--st-cols, 3), 1fr); }
.st-cell {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 12px 6px 8px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--border) 22%, transparent);
  font-size: 13px;
  opacity: 0; /* WAAPI fill both 负责点亮;delay 期间由 backwards 填充保持隐藏 */
}
.st-cell .st-d {
  position: absolute;
  top: 3px;
  right: 5px;
  font-size: 10px;
  color: var(--text-dim);
  font-variant-numeric: tabular-nums;
}
.st-readout { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 8px 12px; font-size: 12px; color: var(--text-dim); }
.st-chip {
  padding: 2px 10px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface);
  font-variant-numeric: tabular-nums;
}
.st-actions { display: flex; justify-content: center; }
.st-btn {
  border: 1px solid var(--border);
  border-radius: 999px;
  padding: 7px 18px;
  font-size: 13px;
  cursor: pointer;
  color: var(--text);
  background: transparent;
}
.st-btn:hover { border-color: var(--accent); color: var(--accent); }
.st-hint { text-align: center; font-size: 12px; color: var(--text-faint); line-height: 1.5; }
/* V27 窄屏档:场景改文档流,舞台随内容长高(8 项清单 + 读出区在 320 高档放不下) */
@media (max-width: 900px) {
  .st-stage { position: static; width: 100%; padding: 12px; }
}
`;function T(d){let r=d>>>0;return()=>{r=r+1831565813|0;let a=Math.imul(r^r>>>15,1|r);return a=a+Math.imul(a^a>>>7,61|a)^a,((a^a>>>14)>>>0)/4294967296}}function v(d){const r=Math.max(1,Math.ceil(Math.sqrt(d)));return{cols:r,rows:Math.ceil(d/r)}}function _(d,r,a){const m=Array.from({length:r},(e,n)=>n);if(d==="grid"){const{cols:e}=v(r);return m.map(n=>Math.hypot(n%e,Math.floor(n/e)))}if(d==="edges"){const{cols:e,rows:n}=v(r);return m.map(c=>{const o=c%e,s=Math.floor(c/e);return Math.min(Math.min(o,e-1-o),Math.min(s,n-1-s))})}if(d==="random"){const e=T(a),n=[...m];for(let o=n.length-1;o>0;o--){const s=Math.floor(e()*(o+1));[n[o],n[s]]=[n[s],n[o]]}const c=new Array(r);return n.forEach((o,s)=>{c[o]=s}),c}return m}const q={sequence:{zh:"延迟(i) = i × stagger",en:"delay(i) = i × stagger"},grid:{zh:"延迟(r,c) = stagger × hypot(c−0, r−0),起点=首格",en:"delay(r,c) = stagger × hypot(c−0, r−0), origin = first cell"},edges:{zh:"延迟 = stagger × min(到最近纵边, 到最近横边),四边同时起步",en:"delay = stagger × min(dist to nearest vertical edge, horizontal edge); all edges start together"},random:{zh:"延迟 = stagger × 种子洗牌后的排位(同 seed 可复现)",en:"delay = stagger × rank after seeded shuffle (reproducible per seed)"}};function Z({entryId:d,schema:r}){const a=L(d,r),m=()=>({stagger:a.get("stagger"),items:Number(a.get("items")),mode:a.get("mode"),seed:a.get("seed")}),[e,n]=h.useState(m),[c,o]=h.useState(0),s=V()===!0,y=h.useRef([]),[g,z]=h.useState(null);h.useEffect(()=>a.subscribe(()=>{n(m()),z(null)}),[a]);const x=_(e.mode,e.items,e.seed),f=e.mode==="grid"||e.mode==="edges"||e.mode==="random",{cols:j,rows:N}=v(e.items),w=Math.max(...x,0),F=Math.round(e.stagger*w),A=q[e.mode]??q.sequence;h.useEffect(()=>{if(!f)return;let i=0;const p=s?"linear":"ease-out";return y.current.forEach((l,u)=>{if(!l)return;l.getAnimations().forEach(M=>M.cancel());const b=s?0:Math.round(x[u]*e.stagger);l.animate(s?[{opacity:0},{opacity:1}]:[{opacity:0,transform:"translateY(16px)"},{opacity:1,transform:"none"}],{duration:s?300:400,delay:b,easing:p,fill:"both"})}),i=requestAnimationFrame(()=>{i=requestAnimationFrame(()=>{let l=0,u=0;y.current.forEach((b,M)=>{if(!b)return;const k=b.getAnimations(),C=k.length?k[0].effect?.getComputedTiming().delay??0:0,D=s?0:Math.round(x[M]*e.stagger),E=Math.abs(C-D);u=Math.max(u,E),E<=.5&&l++}),z({checked:e.items,matched:l,maxErrMs:u})})}),()=>cancelAnimationFrame(i)},[e,c,s]);const R={hidden:{},show:{transition:{staggerChildren:e.stagger/1e3}}},P=s?{hidden:{opacity:0},show:{opacity:1,transition:{duration:.3,ease:"easeOut"}}}:{hidden:{opacity:0,y:16},show:{opacity:1,y:0,transition:{duration:.4,ease:"easeOut"}}},I=e.stagger*Math.max(0,e.items-1),O=`${c}-${e.mode}-${e.seed}-${e.items}-${e.stagger}-${s?"r":"m"}`;return t.jsxs(U,{entryId:d,schema:r,children:[t.jsxs("div",{className:"st-stage",children:[f?t.jsx("ul",{className:"st-list","data-gridmode":"",style:{"--st-cols":String(j)},"aria-label":`网格 ${j} 列 × ${N} 行,mode = ${e.mode}`,children:S.slice(0,e.items).map((i,p)=>t.jsxs("li",{className:"st-cell",ref:l=>{y.current[p]=l},children:[t.jsx("span",{"aria-hidden":"true",children:i.icon}),t.jsxs("span",{className:"st-d","aria-hidden":"true",children:["d=",s?0:Math.round(x[p]*e.stagger),"ms"]}),t.jsx("span",{className:"st-idx","aria-hidden":"true",children:p+1})]},i.en))}):t.jsx($.ul,{className:"st-list",variants:R,initial:"hidden",animate:"show",children:S.slice(0,e.items).map((i,p)=>t.jsxs($.li,{className:"st-item",variants:P,children:[t.jsx("span",{className:"st-idx","aria-hidden":"true",children:p+1}),t.jsxs("span",{className:"st-label",children:[i.icon," ",i.zh," ",i.en]})]},i.en))},O),t.jsxs("div",{className:"st-readout",children:[t.jsxs("span",{className:"st-chip",children:["mode = ",e.mode," · stagger ",e.stagger," ms"]}),f?t.jsxs(t.Fragment,{children:[t.jsxs("span",{className:"st-chip",children:["网格 ",j,"×",N," · 总铺开 = ",e.stagger," × ",w.toFixed(2)," = ",F," ms"]}),g&&t.jsxs("span",{className:"st-chip",children:["getAnimations() 逐项对账 ",g.matched,"/",g.checked," 一致(max|Δ| ",g.maxErrMs,"ms)",g.matched===g.checked?" ✓":""]}),s&&t.jsx("span",{className:"st-chip",children:"reduced-motion:延迟全取消 · delays cancelled"})]}):t.jsxs("span",{className:"st-chip",children:["stagger ",e.stagger," ms × ",e.items-1," = 总铺开 spread ",I," ms"]}),s&&!f&&t.jsx("span",{className:"st-chip",children:"reduced-motion: 纯淡入 no displacement"})]}),t.jsx("div",{className:"st-actions",children:t.jsx("button",{type:"button",className:"st-btn",onClick:()=>o(i=>i+1),children:"重播 Replay"})}),t.jsxs("p",{className:"st-hint",children:[e.mode==="sequence"?"第 i 项在 i × stagger 后启动;拖动 stagger 滑杆立即重播 / item i starts at i × stagger; dragging the slider replays instantly。":`${A.zh} / ${A.en};算法手写自 motion-dom stagger.ts(blob bcfa5de),WAAPI 驱动,逐项延迟对账 / handwritten from motion-dom stagger.ts (blob bcfa5de), driven by WAAPI, audited per item。`,e.mode==="random"&&" 本站用种子随机复现;Motion 原实现用 Math.random 洗牌,不可复现 / this site seeds the shuffle for reproducibility; upstream uses Math.random (stated as-is)。"]})]}),t.jsx("style",{children:W})]})}export{Z as default};
