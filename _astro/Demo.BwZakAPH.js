import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as x}from"./index.DLkBFFtG.js";import{D as C,d as F}from"./DemoStage.Dx5wmvI7.js";import{g as T}from"./color.wuk2HjYX.js";import"./shareLink.m3Dz0cQV.js";import"./platform-capabilities.B_ZGtmfQ.js";const m=[[11,.006],[12,0],[13,-.006],[15,-.016],[17,-.026],[20,-.023],[22,-.012],[24,.003],[28,.014],[34,.012],[40,.01],[48,.008],[56,.006],[64,.004],[72,.002],[80,0],[96,0]];function D(r){const t=m;if(r<=t[0][0])return t[0][1];for(let i=1;i<t.length;i++)if(r<=t[i][0]){const[s,a]=t[i-1],[p,d]=t[i];return a+(r-s)/(p-s)*(d-a)}return t[t.length-1][1]}const E=[[12,1.3334],[17,1.2354],[19,1.2105],[28,1.1429],[40,1.1],[48,1.0835],[56,1.0714],[96,1.0714]];function H(r){const t=E;if(r<=t[0][0])return t[0][1];for(let i=1;i<t.length;i++)if(r<=t[i][0]){const[s,a]=t[i-1],[p,d]=t[i];return a+(r-s)/(p-s)*(d-a)}return t[t.length-1][1]}const l=260,n=84;function h(){return m.map(([r,t])=>[(r-8)/92*l,n/2-t*(n/.055)])}const M=h().map(([r,t])=>`${r.toFixed(1)},${t.toFixed(1)}`).join(" "),R=`
.dt-stage { padding: 12px; display: flex; flex-direction: column; gap: 10px; }
.dt-spec {
  border: 1px solid color-mix(in srgb, currentColor 16%, transparent);
  border-radius: 10px; padding: 16px 18px; overflow: hidden;
}
.dt-line {
  font-size: var(--dt-size); font-weight: var(--dt-weight);
  line-height: 1.12; letter-spacing: var(--dt-tracking);
  font-family: inherit; margin: 0; white-space: nowrap;
}
.dt-stage[data-mode="auto"] .dt-line { letter-spacing: var(--dt-auto, 0em); }
.dt-caption { margin: 8px 0 0; font-size: 12px; color: var(--text-dim); }
.dt-panels { display: flex; flex-wrap: wrap; gap: 10px; align-items: stretch; }
.dt-chart { border: 1px solid color-mix(in srgb, currentColor 16%, transparent);
  border-radius: 10px; padding: 10px 12px; }
.dt-chart svg { display: block; }
.dt-chart .dot { transition: cx 0.15s ease, cy 0.15s ease; }
.dt-read { display: flex; flex-direction: column; gap: 5px; flex: 1; min-width: 210px; }
.dt-badge { display: inline-flex; align-items: center; gap: 6px; font-size: 12px;
  padding: 3px 10px; border-radius: 999px; width: fit-content;
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
  font-variant-numeric: tabular-nums; }
.dt-badge strong { font-weight: 650; }
.dt-note { margin: 0; font-size: 12px; opacity: 0.7; line-height: 1.6; }
@media (prefers-reduced-motion: reduce) {
  .dt-chart .dot { transition: none; }
}
/* V27 窄屏档:.dt-stage 是 .demo-stage(行向 flex 容器)的栅格项,宽度按最小内容算——nowrap 的样张行约 590px,把舞台撑到 617 宽、
   居中溢出左右各 160px。改为占满舞台宽并允许收缩:面板组自行折行,样张行可换行(字距 / 字号的对照仍成立) */
@media (max-width: 900px) {
  .dt-stage { flex: 1; min-width: 0; }
  .dt-chart svg { max-width: 100%; height: auto; }
  .dt-line { white-space: normal; overflow-wrap: anywhere; }
}
/* V31 单栏宽屏档(视口 901–1279,舞台 942–1197 宽):样张左锚定、右侧空,底部说明行过长——内容限宽到桌面舞台的内容宽
   (842 − 两侧 24px 内边距)并居中,构图与桌面一致 */
@media (min-width: 901px) and (max-width: 1279px) {
  .dt-stage { max-width: calc(842px - 2 * var(--space-6)); }
}
`;function V({entryId:r,schema:t,locale:i}){const s=F(i),a=T(r,t),[p,d]=x.useState(0),[o,w]=x.useState(()=>a.get("trackingMode"));x.useEffect(()=>a.subscribe(()=>{w(a.get("trackingMode")),d(g=>g+1)}),[a]);const c=a.get("size"),v=a.get("weight"),u=a.get("manualTracking"),f=x.useMemo(()=>D(c),[c]),y=o==="auto"?f:u,b=H(c).toFixed(4),j=h()[m.findIndex(([g])=>g>=c)]??h()[h().length-1],k=(c-8)/92*l,N=n/2-u*(n/.055),S=o==="auto"?j[0]:k,z=o==="auto"?j[1]:N;return e.jsxs(C,{entryId:r,schema:t,children:[e.jsxs("div",{className:"dt-stage","data-mode":o,style:{"--dt-auto":`${f.toFixed(4)}em`},children:[e.jsxs("div",{className:"dt-panels",children:[e.jsx("div",{className:"dt-chart","aria-hidden":"true",children:e.jsxs("svg",{width:l,height:n,role:"img",children:[e.jsx("line",{x1:"0",x2:l,y1:n/2,y2:n/2,stroke:"currentColor",strokeOpacity:"0.25",strokeDasharray:"3 3"}),e.jsx("polyline",{points:M,fill:"none",stroke:"currentColor",strokeOpacity:"0.8",strokeWidth:"1.5"}),e.jsx("circle",{className:"dot",cx:S,cy:z,r:"4",fill:"oklch(0.62 0.17 255)",stroke:"none"}),e.jsx("text",{x:"4",y:n-2,fontSize:"9",fill:"currentColor",opacity:"0.85",children:"8px"}),e.jsx("text",{x:l-26,y:n-2,fontSize:"9",fill:"currentColor",opacity:"0.85",children:"96px"}),e.jsx("text",{x:"4",y:"10",fontSize:"9",fill:"currentColor",opacity:"0.85",children:"+em"}),e.jsx("text",{x:"4",y:n/2-3,fontSize:"9",fill:"currentColor",opacity:"0.85",children:"0"})]})}),e.jsxs("div",{className:"dt-read",children:[e.jsxs("span",{className:"dt-badge",children:["trackingMode ",e.jsx("strong",{children:o})]}),e.jsxs("span",{className:"dt-badge",children:[s("应用字距 ","Applied tracking "),e.jsxs("strong",{children:[y>=0?"+":"",y.toFixed(4),"em"]}),o==="auto"?s("(SF 曲线插值)","(SF curve)"):s("(手动)","(manual)")]}),e.jsxs("span",{className:"dt-badge",children:[s("字号 ","Size "),e.jsxs("strong",{children:[c,"px"]}),s(" · 字重 "," · Weight "),e.jsx("strong",{children:v}),s("(wght 轴)"," (wght axis)")]}),e.jsxs("span",{className:"dt-badge",children:[s("建议行高比 ","Suggested line-height "),e.jsx("strong",{children:b}),s("(apple.com 实测锚点插值)"," (interpolated from apple.com anchors)")]}),e.jsxs("span",{className:"dt-badge",children:[s("本站 hero 档 ","This site's hero step "),e.jsx("strong",{children:"48px / −0.02em / 1.12"})]}),e.jsxs("span",{className:"dt-badge",children:[s("apple.com 56px 档 ","apple.com 56px step "),e.jsx("strong",{children:"600 / −0.005em / 1.0714"})]})]})]}),e.jsxs("div",{className:"dt-spec",children:[e.jsx("p",{className:"dt-line",children:"Display 展示级排版 0123"}),e.jsx("p",{className:"dt-caption",children:s("字号越大字距越紧、行高比越低——样张行高固定 1.12(本站 hero 同款); auto 模式下字距随上方游标在 SF 官方曲线上移动。 注意原生曲线与网页实践在 48–56px 段的分歧(+0.006 vs −0.005/−0.02em),两套数值并列如实展示。","Bigger sizes → tighter tracking, lower line-height ratio — the specimen line is fixed at 1.12 (same as this site's hero); in auto mode tracking follows the cursor along the official SF curve. Note the native curve and web practice diverge at 48–56px (+0.006 vs −0.005/−0.02em); both are shown side by side as-is.")})]}),e.jsx("p",{className:"dt-note",children:s("曲线锚点:SF Pro tracking(HIG Typography §Tracking values,66 行实抓,调研 01§2.2; 17pt −26‱ 全曲线最紧、80pt+ 归零);行高比锚点:apple.com 网页实测(01§2.3); 本站手法:--step-5 clamp + lh 1.12 + ls −0.02em(src/styles/global.css:163、883-888)。 pt 档按 1x 折算近似,曲线用于教学感知而非像素复刻。","Curve anchors: SF Pro tracking (HIG Typography §Tracking values, 66 rows scraped, research 01§2.2; 17pt −26‱ tightest overall, 80pt+ back to zero); line-height anchors: apple.com measurements (01§2.3); this site's recipe: --step-5 clamp + lh 1.12 + ls −0.02em (src/styles/global.css:163, 883-888). pt steps approximated at 1x; the curve teaches perception, not pixel replication.")})]}),e.jsx("style",{children:R})]})}export{V as default};
