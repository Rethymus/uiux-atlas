import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as m}from"./index.DLkBFFtG.js";import{g as u}from"./color.wuk2HjYX.js";import{D as b,d as F}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const l={dominant:"#FFFFFF",secondary:"#E9EBEE",accent:"#1B62E4"},y=`
.r60-stage {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 48px 18px 18px; /* V26 顶部安全区:左上角是铭牌(.stage-plate,下缘 40px),内容从 48px 起排 */
}
.r60-strip {
  display: flex;
  height: 34px;
  border-radius: 10px;
  overflow: hidden;
  font-size: 11.5px;
  font-weight: 600;
}
.r60-seg {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  white-space: nowrap;
  overflow: hidden;
  transition: flex-grow 0.3s ease;
  font-variant-numeric: tabular-nums;
}
.r60-total {
  font-size: 11.5px;
  color: var(--text-dim);
  font-variant-numeric: tabular-nums;
}
.r60-frame {
  flex: 1;
  min-height: 0;
  display: flex;
  gap: 6px;
  border-radius: 14px;
  border: 1px solid #d7dbe2;
  padding: 8px;
  background: #F6F7F9;
}
.r60-band {
  border-radius: 10px;
  transition: flex-grow 0.3s ease;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  overflow: hidden;
}
.r60-band-label {
  font-size: 11px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.r60-line { height: 9px; border-radius: 5px; background: rgba(0, 0, 0, 0.1); }
.r60-line.w60 { width: 60%; }
.r60-line.w40 { width: 40%; }
.r60-card { height: 34px; border-radius: 8px; background: #FFFFFF; border: 1px solid rgba(0, 0, 0, 0.08); }
.r60-cta {
  align-self: flex-start;
  padding: 6px 14px;
  border-radius: 999px;
  border: 0;
  background: #FFFFFF;
  color: #1B62E4;
  font-size: 12px;
  font-weight: 700;
}
.r60-dot { width: 22px; height: 22px; border-radius: 50%; background: rgba(255, 255, 255, 0.4); }
@media (prefers-reduced-motion: reduce) {
  .r60-seg, .r60-band { transition: none; }
}
`,j=s=>[{key:"dominant",zh:s("主导 Dominant","Dominant")},{key:"secondary",zh:s("辅助 Secondary","Secondary")},{key:"accent",zh:s("强调 Accent","Accent")}];function S({entryId:s,schema:x,locale:g}){const n=F(g),r=u(s,x),f=j(n),[,h]=m.useState(0);m.useEffect(()=>r.subscribe(()=>{h(a=>a+1)}),[r]);const o=r.get("dominant"),i=r.get("secondary"),c=r.get("accent"),t=o+i+c,d=a=>t===0?0:a/t*100;return e.jsxs(b,{entryId:s,schema:x,children:[e.jsxs("div",{className:"r60-stage",children:[e.jsx("div",{className:"r60-strip",children:f.map(a=>{const p=r.get(a.key);return e.jsxs("div",{className:"r60-seg",style:{flexGrow:Math.max(t,0)===0?0:p,background:l[a.key],color:a.key==="accent"?"#FFFFFF":"#374151"},children:[a.zh," ",d(p).toFixed(1),"%"]},a.key)})}),e.jsxs("div",{className:"r60-total",children:[o," + ",i," + ",c," = ",t,t!==100?n(" → 已归一化 / normalized"," → normalized"):""]}),e.jsxs("div",{className:"r60-frame",children:[e.jsxs("section",{className:"r60-band",style:{flexGrow:o,background:l.dominant},children:[e.jsxs("span",{className:"r60-band-label",style:{color:"#374151"},children:[n("主导画布 Canvas","Dominant canvas")," · ",d(o).toFixed(1),"%"]}),e.jsx("span",{className:"r60-line w60"}),e.jsx("span",{className:"r60-line w40"}),e.jsx("span",{className:"r60-line w60"})]}),e.jsxs("section",{className:"r60-band",style:{flexGrow:i,background:l.secondary},children:[e.jsxs("span",{className:"r60-band-label",style:{color:"#374151"},children:[n("辅助面板 Panel","Secondary panel")," · ",d(i).toFixed(1),"%"]}),e.jsx("span",{className:"r60-card"}),e.jsx("span",{className:"r60-card"})]}),e.jsxs("section",{className:"r60-band",style:{flexGrow:c,background:l.accent},children:[e.jsxs("span",{className:"r60-band-label",style:{color:"#FFFFFF"},children:[n("强调 Accent","Accent")," · ",d(c).toFixed(1),"%"]}),e.jsx("span",{className:"r60-cta",children:"CTA"}),e.jsx("span",{className:"r60-dot"})]})]})]}),e.jsx("style",{children:y})]})}export{S as default};
