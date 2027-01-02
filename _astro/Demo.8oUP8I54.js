import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as a}from"./index.DLkBFFtG.js";import{g as E}from"./color.wuk2HjYX.js";import{D as z,d as R}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const f={"2-apart":[[-90,0],[90,0]],"2-merged":[[-26,0],[26,0]],"3-apart":[[-96,-52],[96,-52],[0,78]],"3-merged":[[-30,-8],[30,8],[0,30]],"5-apart":[[-88,-56],[88,-56],[-88,62],[88,62],[0,4]],"5-merged":[[-34,-20],[34,-20],[-34,22],[34,22],[0,2]]};function B({entryId:b,schema:d,locale:v}){const n=R(v),c=E(b,d),g=()=>({duration:c.get("duration"),blobs:c.get("blobs")}),[r,k]=a.useState(g),[w,S]=a.useState("dark"),[p,u]=a.useState(!1),[i,j]=a.useState(!1),l=a.useRef(r);l.current=r;const h=a.useRef("dark"),o=a.useRef(null),m=t=>{h.current=t,S(t),u(!1)},N=()=>{o.current!==null&&(window.clearTimeout(o.current),o.current=null);const t=h.current==="dark"?"light":"dark";if(u(!0),i||l.current.duration<=0){m(t);return}o.current=window.setTimeout(()=>{o.current=null,m(t)},Math.max(0,l.current.duration))};a.useEffect(()=>c.subscribe(()=>{k(g())}),[c]),a.useEffect(()=>{const t=window.matchMedia("(prefers-reduced-motion: reduce)"),s=()=>j(t.matches);return s(),t.addEventListener("change",s),()=>t.removeEventListener("change",s)},[]),a.useEffect(()=>()=>{o.current!==null&&window.clearTimeout(o.current)},[]);const x=r.blobs==="2"?2:r.blobs==="5"?5:3,y=f[`${x}-${p?"merged":"apart"}`]??f["3-apart"];return e.jsx(z,{entryId:b,schema:d,children:e.jsxs("div",{className:"cblob-stage","data-fx-stage":"","data-fx-theme":w,"data-fx-duration":i?"0":String(Math.max(0,Math.round(r.duration))),"data-reduced":i?"true":"false",style:{"--cb-dur":`${r.duration}ms`},children:[e.jsx("div",{className:"cblob-liquid","aria-hidden":"true",children:y.map(([t,s],T)=>e.jsx("span",{className:"cblob-dot",style:{transform:`translate(${t}px, ${s}px)`}},T))}),e.jsxs("div",{className:"cblob-page",children:[e.jsx("p",{className:"cblob-title",children:n("纯 CSS 形状融合 CSS Blobbing","CSS Blobbing")}),e.jsxs("div",{className:"cblob-chips","aria-hidden":"true",children:[e.jsxs("span",{className:"cblob-chip",children:["contrast ",String(c.get("contrast"))]}),e.jsxs("span",{className:"cblob-chip",children:["blur ",String(c.get("blur"))]}),e.jsxs("span",{className:"cblob-chip",children:["blobs ",x]}),e.jsx("span",{className:"cblob-chip",children:i?"duration 0 (reduce)":`${r.duration}ms`}),e.jsx("span",{className:"cblob-chip",children:p?n("聚拢中 congealing","congealing"):n("分散 scattered","scattered")})]}),e.jsx("p",{className:"cblob-note",children:n("点击后圆点聚拢:模糊区互相抬升对比即粘连成一滴 / On click the dots congeal — their halos raise each other's contrast into one drop. Text stays outside the filtered layer; cost climbs with blob count.","On click the dots congeal — their halos raise each other's contrast into one drop. Text stays outside the filtered layer; cost climbs with blob count.")})]}),e.jsx("button",{type:"button",className:"cblob-toggle","data-fx-toggle":!0,onClick:N,children:n("切换主题 Toggle","Toggle")}),e.jsx("style",{children:$})]})})}const $=`
/* 舞台主题令牌只作用于本舞台(不动站点主题);data-fx-theme 切换令牌组 */
.cblob-stage {
  position: absolute; inset: 0; overflow: hidden;
  --cb-bg-dark: #12161f;
  --cb-bg-light: #eef1f6;
  --cb-fg-dark: #e8ecf4;
  --cb-fg-light: #1b2230;
  --cb-line-dark: rgba(255, 255, 255, 0.16);
  --cb-line-light: rgba(15, 23, 42, 0.16);
  --cb-panel-dark: rgba(255, 255, 255, 0.06);
  --cb-panel-light: rgba(15, 23, 42, 0.05);
  /* 墨色 = demo 设计值:对两主题底色都高对比(原方要点②,浅灰配白底不行) */
  --cb-ink-dark: #dfe8f6;
  --cb-ink-light: #22304a;
  background: var(--cb-bg-dark);
  color: var(--cb-fg-dark);
}
.cblob-stage[data-fx-theme="light"] { background: var(--cb-bg-light); color: var(--cb-fg-light); }
.cblob-stage[data-fx-theme="dark"] { --cb-ink: var(--cb-ink-dark); --cb-line: var(--cb-line-dark); --cb-panel: var(--cb-panel-dark); --cb-bg: var(--cb-bg-dark); }
.cblob-stage[data-fx-theme="light"] { --cb-ink: var(--cb-ink-light); --cb-line: var(--cb-line-light); --cb-panel: var(--cb-panel-light); --cb-bg: var(--cb-bg-light); }
/* 液体层:contrast 来自 --cb-contrast(cssVar 型参数,DemoStage 注入);
   显式实底 = 层背景必须与本主题舞台底一致(原方要点①),否则 contrast 无从生效 */
.cblob-liquid {
  position: absolute; inset: 0; z-index: 0;
  background: var(--cb-bg);
  filter: contrast(var(--cb-contrast, 20));
}
.cblob-dot {
  position: absolute; left: 50%; top: 50%; width: 64px; height: 64px;
  margin: -32px 0 0 -32px; border-radius: 50%;
  background: var(--cb-ink);
  filter: blur(var(--cb-blur, 15px));
  transition-property: transform; transition-duration: var(--cb-dur, 500ms);
  transition-timing-function: cubic-bezier(0.3, 0, 0.2, 1);
  will-change: transform;
}
.cblob-stage[data-reduced="true"] .cblob-dot { transition-duration: 0s; }
/* 文字与控件全部在滤镜层之外(contrast 会撕碎中间调内容) */
.cblob-page {
  position: absolute; left: 16px; right: 64px; top: calc(var(--plate-h, 40px) + 10px); z-index: 1;
  display: flex; flex-direction: column; gap: 8px; align-items: flex-start;
  pointer-events: none;
}
.cblob-title { margin: 0; font-size: 16px; font-weight: 650; letter-spacing: 0.02em; }
.cblob-chips { display: flex; flex-wrap: wrap; gap: 6px; font-size: 12px; font-variant-numeric: tabular-nums; }
.cblob-chip { padding: 1px 10px; border-radius: 999px; border: 1px solid var(--cb-line); background: var(--cb-panel); }
/* 英文页窄屏(≤560):标题只有一行,芯片行整体上移 27px,"blobs N" 正压在左上角的圆点上——半透明底让文字落在浅色圆点上
   (axe color-contrast 1.03:1)。英文页窄屏给芯片实底;中文页标题两行、芯片本就在圆点下方,不动 */
@media (max-width: 560px) {
  html[lang="en"] .cblob-chip { background: var(--cb-bg); }
}
.cblob-note { max-width: 560px; margin: 0; font-size: 12px; line-height: 1.6; opacity: 0.75; text-align: left; }
.cblob-toggle {
  position: absolute; top: 12px; right: 12px; z-index: 3;
  border: 1px solid var(--cb-line); border-radius: 999px;
  padding: 6px 14px; font-size: 12px; cursor: pointer;
  background: var(--cb-panel); color: inherit;
}
.cblob-toggle:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
`;export{B as default};
