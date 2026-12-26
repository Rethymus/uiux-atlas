import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as o}from"./index.DLkBFFtG.js";import{g as C}from"./color.wuk2HjYX.js";import{D}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const H=`
.gg-field { position: absolute; inset: 0; }
.gg-note {
  position: absolute;
  left: 12px;
  top: 36px;
  max-width: 24%;
  font-size: 11px;
  line-height: 1.5;
  opacity: 0.65;
}
/* 集章卡是普通卡片:面随主题,文字用 token——原先半透明白底继承主题浅色字,深色主题下洗白 */
.gg-card {
  position: absolute;
  left: 44%;
  top: 50%;
  translate: -50% -50%;
  width: 336px;
  padding: 16px 18px;
  border: 1px solid var(--border);
  border-radius: 14px;
  background: var(--surface);
  color: var(--text);
}
.gg-card h3 { margin: 0 0 10px; font-size: 14px; font-weight: 650; }
.gg-stamps { display: flex; flex-wrap: wrap; gap: 7px; margin-bottom: 12px; }
.gg-stamp {
  width: 30px;
  height: 30px;
  display: grid;
  place-items: center;
  border: 1.5px dashed var(--border);
  border-radius: 50%;
  font-size: 11px;
  color: var(--text-faint);
  background: transparent;
}
.gg-stamp[data-pre="true"] {
  border-style: solid;
  border-color: color-mix(in oklab, var(--warn) 65%, transparent);
  background: color-mix(in oklab, var(--warn) 16%, transparent);
  color: var(--warn);
  animation: gg-pop 0.25s ease-out both;
}
.gg-stamp[data-hit="true"] {
  border-style: solid;
  border-color: var(--accent);
  background: var(--accent-dim);
  color: var(--accent);
  font-weight: 700;
  animation: gg-pop 0.25s ease-out both;
}
.gg-progress {
  height: 10px;
  border-radius: 5px;
  background: var(--surface-2);
  overflow: hidden;
  margin-bottom: 4px;
}
.gg-progress > i {
  display: block;
  height: 100%;
  border-radius: 5px;
  background: var(--accent);
  transition: width 0.3s ease;
}
.gg-readout { margin: 0 0 10px; font-size: 12px; }
.gg-readout b { font-variant-numeric: tabular-nums; }
.gg-punch {
  width: 100%;
  border: 1px solid var(--accent);
  border-radius: 10px;
  padding: 9px 0;
  font-size: 13px;
  font-weight: 650;
  color: var(--text);
  background: var(--accent-dim);
  cursor: pointer;
}
.gg-punch[data-done="true"] {
  border-color: var(--ok);
  color: var(--ok);
  background: color-mix(in oklab, var(--ok) 14%, transparent);
}
.gg-done {
  margin: 0 0 10px;
  font-size: 12px;
  font-weight: 650;
  color: var(--ok);
  animation: gg-pop 0.3s ease-out both;
}
.gg-panel {
  position: absolute;
  right: 12px;
  top: 36px;
  width: 196px;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface);
  color: var(--text);
  font-size: 12px;
}
.gg-panel h4 { margin: 0 0 8px; font-size: 12px; }
.gg-bars {
  display: flex;
  align-items: flex-end;
  gap: 3px;
  height: 64px;
  padding-bottom: 2px;
  border-bottom: 1px solid var(--border);
  margin-bottom: 8px;
}
.gg-bars i {
  flex: 1;
  min-width: 6px;
  max-width: 14px;
  border-radius: 2px 2px 0 0;
  background: var(--accent);
  transition: height 0.3s ease;
}
.gg-stats { margin: 0; font-size: 11px; line-height: 1.6; color: var(--text-dim); font-variant-numeric: tabular-nums; }
.gg-cap { margin: 8px 0 0; font-size: 10px; line-height: 1.5; color: var(--text-dim); }
@keyframes gg-pop {
  from { transform: scale(0.5); opacity: 0.3; }
  to { transform: scale(1); opacity: 1; }
}
@media (max-width: 720px) {
  .gg-note { display: none; }
  .gg-card { left: 50%; }
  .gg-panel { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .gg-stamp, .gg-done { animation: none; }
  .gg-progress > i, .gg-bars i { transition: none; }
}
/* V27 窄屏档:场地改文档流纵向排——集章卡定宽 336px,比 360 档的舞台(294)还宽;卡片宽度收到舞台内,十枚章折成两行,
   左上角的说明入文档流排在卡片上方 */
@media (max-width: 900px) {
  .gg-field { position: static; width: 100%; display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 12px 16px 16px; }
  .gg-note, .gg-card { position: static; translate: none; }
  .gg-note { max-width: none; }
  .gg-card { width: min(336px, 100%); }
}
/* V27 补:右上角的读数面板(打卡间隔条形图)原先绝对定位,说明段改入文档流后在 721–900 档压在说明段上 → 一并入流排在卡片下方 */
@media (max-width: 900px) {
  .gg-panel { position: static; width: 196px; }
}
/* V27 补(成品目检):说明段入文档流后整行宽、靠左,下面的集章卡却是居中的——说明段居中 */
@media (max-width: 900px) {
  .gg-note { text-align: center; }
}
`;function R({entryId:m,schema:u}){const i=C(m,u),[t,k]=o.useState(()=>i.get("steps")),[p,y]=o.useState(()=>i.get("headStart")),[b,f]=o.useState(()=>performance.now()),[v,c]=o.useState(0),[a,x]=o.useState([]),[S,h]=o.useState(!1);o.useEffect(()=>i.subscribe(()=>{k(i.get("steps")),y(i.get("headStart"))}),[i]),o.useEffect(()=>{f(performance.now()),c(0),x([]),h(!1)},[t,p]);const s=p+v,g=s>=t,N=Math.max(0,t-s),w=Math.round(Math.min(s,t)/t*100),z=()=>{if(g){f(performance.now()),c(0),x([]),h(!1);return}const l=performance.now(),n=v===0?b:b+a.reduce((r,d)=>r+d,0);x(r=>[...r,Math.round(l-n)]),c(r=>r+1)};o.useEffect(()=>{g&&h(!0)},[g]);const M=a.length>0?a[a.length-1]:null,$=a.length>0?Math.min(...a):null,j=a.length>0?Math.max(...a):null,E=j??1;return e.jsx(D,{entryId:m,schema:u,children:e.jsxs("div",{className:"gg-field",children:[e.jsx("p",{className:"gg-note",children:"Hull 1932/1934 大鼠奔食;Kivetz/Urminsky/Zheng 购买加速与虚幻进度。连续打卡——看你的间隔在收尾是否变短。 Hull 1932/1934; Kivetz et al. Keep punching — watch your intervals shrink near the goal."}),e.jsxs("div",{className:"gg-card",children:[e.jsx("h3",{children:"咖啡集章卡 Punch Card"}),e.jsx("div",{className:"gg-stamps",children:Array.from({length:t},(l,n)=>{const r=n<p,d=!r&&n<s;return e.jsx("span",{className:"gg-stamp",role:"img","data-pre":r?"true":void 0,"data-hit":d?"true":void 0,title:r?"预盖(人为进度,已如实标注)":d?"已集 ✓":"空格","aria-label":r?`第 ${n+1} 格:预盖(人为进度)`:d?`第 ${n+1} 格:已集`:`第 ${n+1} 格:空`,children:r?"预":d?"✓":""},n)})}),e.jsx("div",{className:"gg-progress",role:"progressbar","aria-valuemin":0,"aria-valuemax":t,"aria-valuenow":Math.min(s,t),"aria-label":`集章进度 ${Math.min(s,t)}/${t}`,children:e.jsx("i",{style:{width:`${w}%`}})}),e.jsxs("p",{className:"gg-readout","aria-live":"polite",children:["已集 ",e.jsxs("b",{children:[Math.min(s,t),"/",t]})," · ",e.jsxs("b",{children:[w,"%"]})," · 还差 ",e.jsx("b",{children:N})," 章",g&&S?e.jsx("span",{className:"gg-done",children:" 达标!奖励到手 ✓"}):null]}),e.jsx("button",{type:"button",className:"gg-punch","data-done":g?"true":void 0,onClick:z,children:g?"再来一轮 Again":"打卡集章 Punch"})]}),e.jsxs("div",{className:"gg-panel",children:[e.jsx("h4",{children:"打卡间隔 Interval(ms)"}),e.jsxs("div",{className:"gg-bars","aria-hidden":"true",children:[a.map((l,n)=>e.jsx("i",{title:`${l} ms`,style:{height:`${Math.max(8,Math.round(l/E*100))}%`}},n)),a.length===0&&e.jsx("i",{style:{height:"8%",background:"transparent"}})]}),e.jsx("p",{className:"gg-stats",children:a.length===0?e.jsx(e.Fragment,{children:"尚无打卡 · 每次打卡记录距上一章的真实毫秒数(第 1 章相对本轮起点)。"}):e.jsxs(e.Fragment,{children:["第 ",a.length," 章间隔 ",e.jsx("b",{children:M})," ms",e.jsx("br",{}),"最短 ",e.jsx("b",{children:$})," · 最长 ",e.jsx("b",{children:j})]})}),e.jsx("p",{className:"gg-cap",children:"柱子随接近目标变短 = 你的目标梯度。间隔为 demo 实测值,非模拟数据。 Bars shrinking toward the goal = your own goal-gradient; real measurements, not simulated."})]}),e.jsx("style",{children:H})]})})}export{R as default};
