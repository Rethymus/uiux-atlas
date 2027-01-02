import{j as a}from"./jsx-runtime.D_zvdyIk.js";import{r as y}from"./index.DLkBFFtG.js";import{g as N}from"./color.wuk2HjYX.js";import{D as R,d as B}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const g=e=>e<=.04045?e/12.92:((e+.055)/1.055)**2.4;function j(e){const o=e.replace("#",""),n=parseInt(o.length===3?o.replace(/./g,t=>t+t):o.slice(0,6),16);return[n>>16&255,n>>8&255,n&255]}const $=e=>.2126*g(e[0]/255)+.7152*g(e[1]/255)+.0722*g(e[2]/255),E=(e,o)=>(Math.max(e,o)+.05)/(Math.min(e,o)+.05),M=[{fg:"#767676",bg:"#ffffff",zh:"临界灰 4.54:1",en:"critical gray 4.54:1"},{fg:"#6b6b6b",bg:"#ffffff",zh:"过线灰 ≈5.3:1",en:"passing gray ≈5.3:1"},{fg:"#8a8a8a",bg:"#ffffff",zh:"不及格灰 ≈3.5:1",en:"failing gray ≈3.5:1"}],S=`
.cr-stage { position: absolute; inset: 0; display: grid; grid-template-columns: minmax(120px, 1fr) minmax(0, 1.4fr); gap: 10px; padding: 30px 14px 10px; overflow: hidden; }
.cr-card {
  border: 1px solid var(--border); border-radius: 12px; overflow: hidden;
  display: flex; flex-direction: column;
  color: var(--cr-fg); background: var(--cr-bg);
}
.cr-preview { flex: 1; display: flex; align-items: center; justify-content: center; font-size: 44px; font-weight: 650; line-height: 1.1; }
.cr-preview small { font-size: 15px; font-weight: 400; margin-left: 8px; }
.cr-ratio {
  padding: 6px 10px; font-size: 13px; font-weight: 650; font-variant-numeric: tabular-nums;
  border-top: 1px solid color-mix(in srgb, var(--cr-fg) 22%, transparent);
}
.cr-steps { margin: 0; padding: 6px 10px; list-style: none; display: flex; flex-direction: column; gap: 2px; overflow: hidden; }
.cr-steps li {
  font-size: 11px; color: var(--text-dim); font-variant-numeric: tabular-nums;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.cr-verdicts { display: flex; flex-wrap: wrap; gap: 4px; padding: 6px 10px 8px; }
.cr-v { padding: 1px 8px; border-radius: 999px; border: 1px solid var(--border); font-size: 11px; font-variant-numeric: tabular-nums; color: var(--text-dim); }
.cr-v[data-pass="1"] { border-color: oklch(0.62 0.14 165); color: var(--ok); }
.cr-v[data-pass="0"] { border-color: oklch(0.62 0.19 25); color: var(--danger); }
.cr-foot { grid-column: 1 / -1; display: flex; flex-wrap: wrap; gap: 6px; align-items: center; font-size: 11px; color: var(--text-faint); }
.cr-chips { display: flex; gap: 4px; }
.cr-chips button { border: 1px solid var(--border); border-radius: 999px; background: transparent; padding: 2px 10px; font-size: 11px; cursor: pointer; color: var(--text-dim); }
.cr-stage { animation: cr-in 0.4s ease-out both; }
@keyframes cr-in { from { opacity: 0; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .cr-stage { animation: none; } }
/* 英文页 360 档:推导步骤的英文更长("L(lighter side bg) = 0.2126R+…" 274px),步骤栏只有 114px 宽、省略号会把结果 "= 0.18" 吃掉 →
   允许步骤内换行(宁可不美,也要把结果露出来);中文页不变 */
@media (max-width: 480px) {
  html[lang="en"] .cr-steps li { white-space: normal; overflow-wrap: anywhere; text-overflow: clip; }
}
`,s=(e,o=4)=>String(+e.toFixed(o));function T({entryId:e,schema:o,locale:n}){const t=B(n),i=N(e,o),b=()=>({fg:i.get("fg").toUpperCase(),bg:i.get("bg").toUpperCase()}),[{fg:h,bg:u},k]=y.useState(b);y.useEffect(()=>i.subscribe(()=>{k(b())}),[i]);const v=j(h),w=j(u),p=$(v),d=$(w),f=E(p,d),c=p>d,x=Math.max(p,d),m=Math.min(p,d),l=c?v:w,A=g(l[0]/255),L=[{label:t("AA 正文 4.5","AA body 4.5"),need:4.5},{label:t("AA 大字 3","AA large 3"),need:3},{label:t("AAA 正文 7","AAA body 7"),need:7},{label:t("AAA 大字 4.5","AAA large 4.5"),need:4.5}],z=[`sRGB → [0,1]: ${l[0]}/255 = ${s(l[0]/255)}`,t(`γ 解码: ${s(l[0]/255)} → ${s(A)}`,`γ decode: ${s(l[0]/255)} → ${s(A)}`),t(`L(较亮侧 ${c?"fg":"bg"}) = 0.2126R+0.7152G+0.0722B = ${s(x)}`,`L(lighter side ${c?"fg":"bg"}) = 0.2126R+0.7152G+0.0722B = ${s(x)}`),t(`L(较暗侧 ${c?"bg":"fg"}) = ${s(m)}`,`L(darker side ${c?"bg":"fg"}) = ${s(m)}`),`(${s(x+.05)}) / (${s(m+.05)}) = ${s(f,4)}:1`];return a.jsx(R,{entryId:e,schema:o,children:a.jsxs("div",{className:"cr-stage",children:[a.jsxs("div",{className:"cr-card",children:[a.jsxs("span",{className:"cr-preview",children:["Aa",a.jsx("small",{children:t("正文样 body","Body text")})]}),a.jsxs("span",{className:"cr-ratio",children:[s(f,4)," : 1"]})]}),a.jsxs("div",{children:[a.jsx("ol",{className:"cr-steps",children:z.map((r,C)=>a.jsx("li",{children:r},C))}),a.jsx("div",{className:"cr-verdicts",children:L.map(r=>a.jsxs("span",{className:"cr-v","data-pass":f>=r.need?"1":"0",title:`${r.label}:1`,children:[r.label," ",f>=r.need?"✓":"✗"]},r.label))})]}),a.jsxs("div",{className:"cr-foot",children:[a.jsx("span",{className:"cr-chips",role:"group","aria-label":t("快捷组合 Quick pairs","Quick pairs"),children:M.map(r=>a.jsx("button",{type:"button","aria-pressed":h===r.fg&&u===r.bg,title:r.en,onClick:()=>{i.set("fg",r.fg),i.set("bg",r.bg)},children:t(r.zh,r.en)},r.zh))}),a.jsx("span",{children:t("深底浅字场景建议以 APCA Lc 复核 / re-check light-on-dark with APCA Lc","Re-check light-on-dark with APCA Lc")})]}),a.jsx("style",{children:S})]})})}export{T as default};
