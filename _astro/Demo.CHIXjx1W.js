import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as c}from"./index.DLkBFFtG.js";import{g as b}from"./color.wuk2HjYX.js";import{D as v,d as j}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const w=`
.demo-stage {
  --gp-gap: 36px;
  --gp-inner: 10px;
}
.gp-field { position: absolute; inset: 0; }
.gp-board {
  position: absolute;
  left: 50%;
  top: 50%;
  translate: -50% -50%;
  display: flex;
  gap: var(--gp-gap);
  transition: gap 0.2s ease;
}
.gp-group {
  display: flex;
  gap: var(--gp-inner);
  padding: 0;
  border: 0;
  background: transparent;
  transition: gap 0.2s ease;
}
.gp-cell {
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  border-radius: 10px;
  background: oklch(0.52 0.1 250); /* 白字 5.5:1;原 L62 只有 3.6:1(V25) */
  color: #fff;
  font-size: 12px;
  font-weight: 650;
}
.gp-readout {
  position: absolute;
  right: 12px;
  top: 34px;
  width: 168px;
  padding: 10px 12px;
  border: 1px solid oklch(0.5 0 0 / 0.25);
  border-radius: 12px;
  background: color-mix(in srgb, var(--surface) 80%, transparent);
  font-size: 12px;
  line-height: 1.7;
  font-variant-numeric: tabular-nums;
}
.gp-verdict[data-strong="true"] { color: var(--ok); }
.gp-verdict[data-strong="false"] { color: var(--danger); }
.gp-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  max-width: 34%;
  font-size: 11px;
  line-height: 1.5;
  color: var(--text-dim);
}
@media (max-width: 900px) {
  /* V31 窄屏:瓷片板、间距读数、说明改纵向文档流——读数不再压瓷片、说明不再穿过瓷片,
     360 与 768 的叠印同根因,一并修 */
  .gp-field { position: static; width: 100%; display: flex; flex-direction: column; gap: 12px; padding: 12px 4px; }
  /* V32:板与组都允许换行——gap 拉满(96px)时三组共 1032px,768 档 686px 的舞台放不下,
     第 9–12 枚被舞台的 overflow 裁掉(实测);放得下时换行不触发,版面不变 */
  .gp-board { position: static; translate: none; flex-wrap: wrap; justify-content: center; }
  .gp-group { flex-wrap: wrap; justify-content: center; }
  .gp-readout { position: static; width: auto; }
  .gp-hint { position: static; max-width: none; }
}
@media (max-width: 480px) {
  .gp-board { flex-direction: column; align-items: center; }
  .gp-group { flex-wrap: wrap; justify-content: center; }
}
@media (prefers-reduced-motion: reduce) {
  .gp-board, .gp-group { transition: none; }
}
`;function E({entryId:s,schema:g,locale:x}){const t=j(x),a=b(s,g),[u,m]=c.useState(()=>a.get("layout"));c.useEffect(()=>a.subscribe(()=>{m(a.get("layout"))}),[a]);const i=u==="uniform",f=i?{gap:"var(--gp-inner)"}:{gap:"var(--gp-gap)"},h=i?{gap:"var(--gp-inner)"}:void 0,n=a.get("gap"),r=a.get("inner"),o=r>0?n/r:1/0,d=i?!1:n>=r*2;return e.jsx(v,{entryId:s,schema:g,children:e.jsxs("div",{className:"gp-field",children:[e.jsx("div",{className:"gp-board",style:f,children:[0,1,2].map(p=>e.jsx("div",{className:"gp-group",style:h,"aria-label":t(`组 ${p+1},4 个元素`,`Group ${p+1}, 4 items`),children:[0,1,2,3].map(l=>e.jsx("span",{className:"gp-cell",children:p*4+l+1},l))},p))}),e.jsxs("aside",{className:"gp-readout","aria-label":t("间距读数 Spacing readout","Spacing readout"),children:[e.jsx("b",{children:t("间距读数 Spacing","Spacing")}),e.jsx("p",{style:{margin:0},children:i?e.jsxs(e.Fragment,{children:[t("均匀网格 uniform:全部等距","Uniform grid: all gaps equal"),e.jsx("br",{}),t("分组感知 ","Grouping perceived "),e.jsx("span",{className:"gp-verdict","data-strong":"false",children:t("无 none","none")})]}):e.jsxs(e.Fragment,{children:[t(`组间 gap: ${n}px`,`Between groups: ${n}px`),e.jsx("br",{}),t(`组内 inner: ${r}px`,`Within group: ${r}px`),e.jsx("br",{}),t(`比值 ratio: ${o===1/0?"∞":`${o.toFixed(1)} : 1`}`,`Ratio: ${o===1/0?"∞":`${o.toFixed(1)} : 1`}`),e.jsx("br",{}),t("分组感知","Grouping perceived")," ",e.jsx("span",{className:"gp-verdict","data-strong":d,children:d?t("成立 strong","strong"):t("崩解 weak","weak")})]})})]}),e.jsx("p",{className:"gp-hint",children:t("把 gap 拖小到等于 inner,三组退化成 12 个散点;切到 uniform 看阴性对照。 Drag gap down to equal inner and the groups dissolve; uniform is the negative control.","Drag gap down to equal inner and the groups dissolve; uniform is the negative control.")}),e.jsx("style",{children:w})]})})}export{E as default};
