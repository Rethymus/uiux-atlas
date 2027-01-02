import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as m}from"./index.DLkBFFtG.js";import{g as E}from"./color.wuk2HjYX.js";import{D as R}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const f=[["搜索","Search"],["浏览","Browse"],["收藏","Save"],["分享","Share"],["导出","Export"],["通知","Notify"],["主题","Themes"],["多语言","Locale"],["离线","Offline"],["协作","Collab"]],_=380,D=210,r=34,l=31,k=22,a=170,L=118,y=140,M=`
.pp-field { position: absolute; inset: 0; }
.pp-note {
  position: absolute;
  left: 12px;
  top: 36px;
  max-width: 24%;
  font-size: 11px;
  line-height: 1.5;
  opacity: 0.65;
}
.pp-chart {
  position: absolute;
  left: 44%;
  top: 47%;
  translate: -50% -50%;
  width: min(380px, calc(100% - 210px));
}
.pp-chart svg { width: 100%; height: auto; display: block; }
.pp-bar { fill: oklch(0.6 0.04 250 / 0.55); transition: y 0.3s ease, height 0.3s ease; }
.pp-bar-hi { fill: oklch(0.55 0.13 250); }
.pp-cum {
  fill: none;
  stroke: oklch(0.62 0.15 145);
  stroke-width: 2;
  transition: d 0.3s ease;
}
.pp-ref { stroke: oklch(0.5 0 0 / 0.45); stroke-dasharray: 4 4; }
.pp-base { stroke: oklch(0.5 0 0 / 0.3); }
.pp-label { font-size: 9px; fill: var(--text-dim); }
.pp-axis { font-size: 9px; fill: var(--ok); }
.pp-inline {
  margin: 4px 0 0;
  font-size: 11px;
  line-height: 1.6;
  opacity: 0.8;
  font-variant-numeric: tabular-nums;
}
.pp-panel {
  position: absolute;
  right: 12px;
  top: 36px;
  width: 176px;
  padding: 10px 12px;
  border: 1px solid oklch(0.5 0 0 / 0.25);
  border-radius: 12px;
  background: color-mix(in srgb, var(--surface) 80%, transparent);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}
.pp-panel h4 { margin: 0 0 6px; font-size: 12px; }
.pp-panel .pp-big { font-size: 15px; font-weight: 700; }
.pp-panel ol { margin: 6px 0 0; padding: 0; list-style: none; }
.pp-panel li {
  display: flex;
  justify-content: space-between;
  gap: 6px;
  font-size: 11px;
  line-height: 1.7;
}
.pp-tag {
  font-size: 9px;
  padding: 0 4px;
  border-radius: 4px;
  border: 1px solid oklch(0.55 0.13 250);
  color: light-dark(var(--accent-strong), var(--accent));
}
.pp-cap { margin: 8px 0 0; font-size: 10px; line-height: 1.5; color: var(--text-dim); }
@media (prefers-reduced-motion: reduce) {
  .pp-bar, .pp-cum { transition: none; }
}
/* V27 窄屏档:场地改文档流——单栏档舞台只有 320 高,右侧读数面板(340 高)伸出舞台下沿 44px;面板与图表同行排,不再钉在四角 */
@media (max-width: 900px) {
  .pp-field { position: static; width: 100%; display: flex; flex-wrap: wrap; align-items: center; gap: 12px 24px; padding: 12px 16px 16px; }
  .pp-note, .pp-chart, .pp-panel { position: static; translate: none; }
  .pp-note { max-width: none; flex-basis: 100%; }
  .pp-chart { width: min(380px, 100%); }
  .pp-panel { width: 176px; max-width: 100%; }
}
/* V31 单栏宽屏档(视口 901–1279,舞台 942–1197 宽):说明 / 图表 / 读数面板各按四角绝对定位,舞台一宽三块间距散开、
   下半舞台空——场地限宽到桌面舞台的内容宽(842 − 两侧 24px 内边距)并居中,三块回到桌面构图 */
@media (min-width: 901px) and (max-width: 1279px) {
  .pp-field { left: 50%; right: auto; width: calc(842px - 2 * var(--space-6)); translate: -50% 0; }
}
`;function W({entryId:g,schema:u}){const i=E(g,u),[N,v]=m.useState(()=>i.get("skew")),[n,F]=m.useState(()=>i.get("budget"));m.useEffect(()=>i.subscribe(()=>{v(i.get("skew")),F(i.get("budget"))}),[i]);const b=f.map((t,s)=>Math.pow(s+1,-N)),S=b.reduce((t,s)=>t+s,0),c=b.map(t=>t/S*100),p=[];let j=0;for(const t of c)j+=t,p.push(j);const x=p[1],w=p.findIndex(t=>t>=80)+1,d=p[n-1],$=100-d,z=c[0],A=p.map((t,s)=>`${s===0?"M":"L"}${(r+s*l+l/2).toFixed(1)},${(a-t/100*y).toFixed(1)}`).join(" "),h=a-.8*y;return e.jsx(R,{entryId:g,schema:u,children:e.jsxs("div",{className:"pp-field",children:[e.jsx("p",{className:"pp-note",children:"「约 80% 的效果来自约 20% 的原因」——roughly 是法则原文的一部分。share ∝ 1/rank^skew 为 demo 教学模型。 'Roughly 80% of effects come from 20% of causes' — roughly included. share ∝ 1/rank^skew is a teaching model."}),e.jsxs("div",{className:"pp-chart",children:[e.jsxs("svg",{viewBox:`0 0 ${_} ${D}`,role:"img","aria-label":`10 项功能使用占比:前 2 项承载 ${x.toFixed(1)}%,预算 ${n} 项覆盖 ${d.toFixed(1)}%,达到 80% 需前 ${w} 项`,children:[e.jsx("line",{className:"pp-base",x1:r,y1:a,x2:350,y2:a}),e.jsx("line",{className:"pp-ref",x1:r,y1:h,x2:350,y2:h}),e.jsx("text",{className:"pp-axis",x:354,y:h+3,children:"80%"}),e.jsx("text",{className:"pp-axis",x:354,y:33,children:"100%"}),c.map((t,s)=>{const o=t/z*L,B=r+s*l+(l-k)/2;return e.jsx("rect",{className:`pp-bar${s<n?" pp-bar-hi":""}`,x:B,y:a-o,width:k,height:o,rx:3},s)}),e.jsx("path",{className:"pp-cum",d:A}),f.map(([t],s)=>e.jsx("text",{className:"pp-label",x:r+s*l+l/2,y:a+12,textAnchor:"middle",children:s+1},t)),e.jsx("text",{className:"pp-label",x:r-4,y:a+24,textAnchor:"start",children:"排名(按收益)rank by payoff"})]}),e.jsxs("p",{className:"pp-inline","aria-live":"polite",children:["前 2 项承载 ",e.jsxs("b",{children:[x.toFixed(1),"%"]})," · 80% 线:前 ",e.jsx("b",{children:w})," 项达到 · 预算 ",n," 项覆盖"," ",e.jsxs("b",{children:[d.toFixed(1),"%"]}),"(剩余 ",10-n," 项合计 ",$.toFixed(1),"%)"]})]}),e.jsxs("div",{className:"pp-panel",children:[e.jsx("h4",{children:"前 20% = 2 项承载"}),e.jsxs("p",{className:"pp-big",children:[x.toFixed(1),"%"]}),e.jsx("ol",{children:f.slice(0,5).map(([t,s],o)=>e.jsxs("li",{children:[e.jsxs("span",{children:[o+1,". ",t," ",s,o<n?e.jsx("span",{className:"pp-tag",children:" 预算内"}):null]}),e.jsxs("b",{children:[c[o].toFixed(1),"%"]})]},t))}),e.jsxs("p",{className:"pp-cap",children:["预算 2→4 项:覆盖 ",p[1].toFixed(1),"%→",p[3].toFixed(1),"%,增益骤减——收益递减即「集中投资少数」的量化理由。 Budget 2→4: ",p[1].toFixed(1),"%→",p[3].toFixed(1),"% — the flattening gain argues for concentration."]})]}),e.jsx("style",{children:M})]})})}export{W as default};
