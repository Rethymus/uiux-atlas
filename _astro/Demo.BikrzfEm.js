import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as a}from"./index.DLkBFFtG.js";import{g as I}from"./color.wuk2HjYX.js";import{D as J}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const L=`
.rmf-stage {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 12px;
  padding: 16px 22px;
}
.rmf-board {
  display: flex;
  gap: 12px;
  justify-content: center;
  min-height: 96px;
  align-items: stretch;
}
/* 卡片常态 = 关键帧起点(透明 + 下移 40px)——naive 实现的空白页就冻在这里 */
.rmf-tile {
  flex: 0 1 150px;
  border: 1px solid var(--border, #ccc);
  border-radius: 12px;
  background: var(--bg-elev, #fff);
  padding: 12px 14px;
  font-size: 12px;
  /* 站内文本 token 是 --text / --text-faint(原先写的 --text-1 不存在,深色下退回 #111、
     在 --bg-elev 上 1.02:1 不可读;axe color-contrast,V25) */
  color: var(--text, #111);
  opacity: 0;
  transform: translateY(40px);
}
.rmf-tile strong { display: block; margin-bottom: 4px; font-size: 12.5px; }
/* 播放分支:交错入场,both 让动画结束后自然落位终态 */
.rmf-stage[data-anim="on"] .rmf-tile {
  animation: rmf-rise var(--rmf-duration, 600ms) cubic-bezier(0.2, 0, 0, 1) both;
}
.rmf-stage[data-anim="on"] .rmf-tile:nth-child(2) { animation-delay: calc(var(--rmf-stagger, 120ms) * 1); }
.rmf-stage[data-anim="on"] .rmf-tile:nth-child(3) { animation-delay: calc(var(--rmf-stagger, 120ms) * 2); }
@keyframes rmf-rise {
  from { opacity: 0; transform: translateY(40px); }
  to { opacity: 1; transform: none; }
}
/* 终态分支(本条目的立论):三个声明缺一不可 */
.rmf-stage[data-anim="off"] .rmf-tile {
  animation: none;
  opacity: 1;
  transform: none;
}
/* 真实系统偏好兜底:JS 失效时终态仍然成立(仅 auto 档,不覆盖站内播放) */
@media (prefers-reduced-motion: reduce) {
  .rmf-stage[data-sim="system"][data-override="auto"] .rmf-tile {
    animation: none;
    opacity: 1;
    transform: none;
  }
}
/* 反面教材(naive):reduce 分支只写 animation: none → 冻结在首帧 = 空白页 */
.rmf-stage[data-naive="true"][data-anim="off"] .rmf-tile { opacity: 0; transform: translateY(40px); }
.rmf-status {
  margin: 0;
  min-height: 18px;
  font-size: 12.5px;
  color: var(--text-faint, #666);
}
.rmf-panel { display: flex; flex-wrap: wrap; gap: 6px; font-size: 11.5px; }
.rmf-badge {
  padding: 2px 9px;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
  font-weight: 600;
}
.rmf-badge[data-ok="true"] { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.rmf-badge[data-ok="false"] { border-color: #d64545; color: #d64545; }
/* 延迟编排读数条:把 staggerMs/durationMs 的编排计划画成像素条——
   任何模式(含 reduce 终态)下滑杆都有真实可见反馈,终态语义不受影响 */
.rmf-plan { display: grid; gap: 4px; margin-top: 10px; font-size: 11px; }
.rmf-plan-row { display: grid; grid-template-columns: 72px 1fr 64px; align-items: center; gap: 8px; }
.rmf-plan-row em { font-style: normal; color: var(--text-faint, #666); font-variant-numeric: tabular-nums; }
.rmf-plan-track { height: 6px; border-radius: 999px; background: color-mix(in srgb, currentColor 12%, transparent); overflow: hidden; }
.rmf-plan-fill { height: 100%; border-radius: 999px; background: var(--accent, #6750a4); }
.rmf-controls {
  position: absolute;
  right: 12px;
  top: 12px;
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
  justify-content: flex-end;
  max-width: 60%;
}
.rmf-controls button {
  border: 1px solid var(--border, #ccc);
  border-radius: 999px;
  background: var(--bg-elev, #fff);
  color: var(--text, #111);
  font: inherit;
  font-size: 12px;
  padding: 4px 12px;
  cursor: pointer;
}
.rmf-controls button:hover { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.rmf-controls button:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: 2px; }
.rmf-controls button[aria-pressed="true"] {
  background: color-mix(in srgb, var(--accent, #6750a4) 18%, transparent);
  border-color: var(--accent, #6750a4);
  color: var(--accent, #6750a4);
  font-weight: 600;
}
.rmf-hint { margin: 0; font-size: 11.5px; line-height: 1.6; opacity: 0.72; }
/* V27 窄屏档:舞台改文档流随内容长高——单栏档舞台只有 320 高,三张卡片 + 状态 + 徽章 + 编排读数 + 说明合计约 540 高,
   居中后卡片被舞台上沿裁掉 93px、说明被裁掉 90px;右上角的演示控制钮改入文档流排在编排读数之后 */
@media (max-width: 900px) {
  .rmf-stage { position: static; width: 100%; justify-content: flex-start; padding: 12px 16px 16px; }
  .rmf-controls { position: static; max-width: none; justify-content: flex-start; }
}
/* V27 手机档:三张卡并排在 246px 里每张只有 62px、文字折成一两个字一行 → 纵向逐张排(交错入场照旧) */
@media (max-width: 640px) {
  .rmf-board { flex-direction: column; }
}
`,b=[{zh:"读取偏好",en:"Read the preference"},{zh:"呈现终态",en:"Render the final state"},{zh:"提供站内播放",en:"Offer in-site play"}];function H({entryId:y,schema:v}){const n=I(y,v),f=()=>({simulate:n.get("simulate"),override:n.get("override")}),[p,j]=a.useState(f),[k,C]=a.useState(!1),[o,E]=a.useState(!1),[w,A]=a.useState(0),S=a.useRef(null),[M,P]=a.useState([]),[N,D]=a.useState(null),u=()=>({staggerMs:n.get("staggerMs"),durationMs:n.get("durationMs")}),[c,z]=a.useState(u);a.useEffect(()=>{const t=n.subscribe(()=>{j(f()),z(u())});return j(f()),z(u()),t},[n]),a.useEffect(()=>{if(p.simulate!=="system")return;const t=window.matchMedia("(prefers-reduced-motion: reduce)"),r=()=>C(t.matches);return r(),t.addEventListener("change",r),()=>t.removeEventListener("change",r)},[p.simulate]);const{simulate:i,override:s}=p,m=i==="reduce"||i==="system"&&k,x=!m||s==="play";a.useEffect(()=>{const t=requestAnimationFrame(()=>{const r=S.current;if(!r)return;const l=Array.from(r.querySelectorAll(".rmf-tile"));P(l.map(h=>{const R=getComputedStyle(h);return{opacity:R.opacity,transform:R.transform}}));const d=l[0];D(d?d.getAnimations().length:null)});return()=>cancelAnimationFrame(t)},[i,s,o,w,k]);const g=m&&s==="auto"&&!o?M.length===3&&M.every(t=>t.opacity==="1"&&(t.transform==="none"||t.transform==="matrix(1, 0, 0, 1, 0, 0)")):null,q=m?s==="play"?"站内覆盖:动画恢复播放,系统设置未变 · In-site override: playing, system setting untouched":o?"反面教材:只写 animation: none,卡片冻结在透明首帧——这就是空白页 · Counter-example: animation: none alone freezes the cards at a transparent first frame":"已按减动效偏好呈现终态(非首帧) · Final state shown per your reduced-motion preference (not the first frame)":"动画播放中 · Motion playing",F=()=>A(t=>t+1);return e.jsxs(J,{entryId:y,schema:v,children:[e.jsxs("div",{className:"rmf-stage","data-sim":i,"data-override":s,"data-anim":x?"on":"off","data-naive":o?"true":void 0,children:[e.jsx("div",{className:"rmf-board",ref:S,"aria-hidden":"true",children:b.map(t=>e.jsxs("div",{className:"rmf-tile",children:[e.jsx("strong",{children:t.zh}),t.en]},t.en))},w),e.jsx("p",{className:"rmf-status",role:"status",children:q}),e.jsxs("div",{className:"rmf-panel",role:"group","aria-label":"读数条 Readouts",children:[e.jsx("span",{className:"rmf-badge",children:m?`reduce 生效(${i==="system"?"真实媒体查询":"模拟"})`:"允许动效"}),g!==null&&e.jsx("span",{className:"rmf-badge","data-ok":String(g),children:g?"3/3 卡片 opacity 1 · transform none ✓":"存在未落终态的卡片 ✗"}),x&&e.jsxs("span",{className:"rmf-badge",children:["运行中动画 ",N??"—"," · 播放后自然落位终态"]}),!x&&!o&&e.jsxs("span",{className:"rmf-badge",children:["getAnimations: ",N??"—","(0 = 无动画运行)"]})]}),e.jsx("div",{className:"rmf-plan","aria-hidden":"true",children:b.map((t,r)=>{const l=r*(c.staggerMs||0),d=Math.max(1,(b.length-1)*(c.staggerMs||0)+(c.durationMs||0)),h=Math.min(100,Math.round((l+(c.durationMs||0))/d*100));return e.jsxs("div",{className:"rmf-plan-row",children:[e.jsx("span",{children:t.zh}),e.jsx("span",{className:"rmf-plan-track",children:e.jsx("span",{className:"rmf-plan-fill",style:{width:`${h}%`}})}),e.jsxs("em",{children:["延迟 ",l,"ms"]})]},t.en)})}),e.jsxs("div",{className:"rmf-controls",role:"group","aria-label":"演示控制 Demo controls",children:[e.jsx("button",{type:"button",onClick:F,children:"重播 Replay"}),e.jsx("button",{type:"button","aria-pressed":s==="play",onClick:()=>n.set("override",s==="play"?"auto":"play"),children:"播放动画 Play"}),e.jsx("button",{type:"button","aria-pressed":o,onClick:()=>E(t=>!t),children:"反面教材 naive"})]}),e.jsxs("p",{className:"rmf-hint",children:["终态分支必须三个声明一起写:animation: none + opacity 1 + transform none;system 档由真实 @media (prefers-reduced-motion: reduce) 兜底,JS 失效时终态仍成立。",e.jsx("br",{}),"The final-state branch needs all three declarations together: animation: none + opacity 1 + transform none; the system tier is backed by the real @media (prefers-reduced-motion: reduce) block, so the final state holds even if JS fails."]})]}),e.jsx("style",{children:L})]})}export{H as default};
