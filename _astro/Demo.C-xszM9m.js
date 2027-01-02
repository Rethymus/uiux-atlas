import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as a}from"./index.DLkBFFtG.js";import{g as X}from"./color.wuk2HjYX.js";import{D as q,d as C}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const x=1e3,j=2e3,O=`
.demo-stage { --prog-pulse: 1200ms; }
.pm-stage { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 10px; padding: 18px 20px; overflow: hidden; }
.pm-card {
  flex: 1;
  min-height: 0;
  width: min(400px, 100%);
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 18px 20px;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: var(--surface);
}
.pm-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 12px; color: var(--text-dim); }
.pm-reload {
  border: 1px solid var(--border);
  border-radius: 999px;
  padding: 4px 14px;
  font-size: 12px;
  cursor: pointer;
  color: var(--text);
  background: transparent;
  white-space: nowrap;
}
.pm-reload:hover { border-color: var(--accent); color: var(--accent); }
.pm-body { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: center; gap: 12px; }

/* —— 骨架段 —— */
.pm-sk { display: flex; flex-direction: column; gap: 10px; }
.pm-sk-row { display: flex; align-items: center; gap: 12px; }
.pm-sk-avatar { width: 44px; height: 44px; border-radius: 50%; flex: 0 0 auto; }
.pm-sk-line { height: 14px; border-radius: 7px; flex: 1; }
.pm-sk-line.w60 { flex-basis: 60%; }
.pm-sk-block {
  position: relative;
  overflow: hidden;
  background: color-mix(in srgb, var(--text-dim) 18%, transparent);
}
.pm-sk-block::after {
  content: "";
  position: absolute;
  inset: 0;
  transform: translateX(-100%);
  background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--surface) 70%, transparent), transparent);
  animation: pm-sweep var(--prog-pulse, 1200ms) linear infinite;
}

/* —— 循环扫光段(不确定) —— */
.pm-track { position: relative; height: 8px; border-radius: 999px; background: color-mix(in srgb, var(--text-dim) 18%, transparent); overflow: hidden; }
.pm-loop {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 40%;
  border-radius: 999px;
  background: linear-gradient(90deg, transparent, var(--accent), transparent);
  transform: translateX(-100%);
  animation: pm-loop var(--prog-pulse, 1200ms) cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
.pm-track[data-determinate="true"] { overflow: visible; }
.pm-fill { position: absolute; top: 0; bottom: 0; left: 0; border-radius: 999px; background: var(--accent); }

/* —— 完成段 —— */
.pm-done { display: flex; flex-direction: column; gap: 10px; }
.pm-done-row { display: flex; align-items: center; gap: 12px; }
.pm-done-avatar { width: 44px; height: 44px; border-radius: 50%; flex: 0 0 auto; background: linear-gradient(135deg, oklch(0.7 0.13 165), oklch(0.52 0.13 172)); }
.pm-done-text { flex: 1; display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: var(--text); }
.pm-done-text small { color: var(--text-dim); font-size: 12px; }
.pm-done-block { height: 14px; border-radius: 7px; flex: 1; }
.pm-ready { animation: pm-in 200ms cubic-bezier(0.2, 0, 0, 1) both; }

.pm-readout { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; font-size: 12px; color: var(--text-dim); }
.pm-chip {
  padding: 2px 10px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface);
  font-variant-numeric: tabular-nums;
}
.pm-chip-accent { border-color: var(--accent); color: var(--accent); }
.pm-hint { margin: 0; font-size: 12px; color: var(--text-faint); line-height: 1.5; }

@keyframes pm-sweep { to { transform: translateX(100%); } }
@keyframes pm-loop { to { transform: translateX(350%); } }
@keyframes pm-in { from { opacity: 0; } }

/* reduced-motion:脉动/扫光/淡入全停;数值(百分比/文字)由 rAF 推进,不受影响。
   循环段停成轨道中央的一段静止滑块:只写 animation: none 的话,滑块留在关键帧起点
   (轨道左外侧,被 overflow 裁掉),这一形态就成了空轨道——「不确定」的指示反而没了 */
@media (prefers-reduced-motion: reduce) {
  .pm-sk-block::after, .pm-loop, .pm-ready { animation: none; }
  .pm-sk-block::after { display: none; }
  .pm-loop { transform: translateX(75%); }
}
`;function J({entryId:w,schema:N,locale:S}){const t=C(S),l=X(w,N),[d,E]=a.useState(()=>l.get("total")),[i,A]=a.useState(()=>l.get("phase")),[f,L]=a.useState(!1),[n,z]=a.useState("skeleton"),[D,R]=a.useState(0),p=a.useRef(null),h=a.useRef(null),v=a.useRef(null),g=a.useRef(null),b=a.useRef(0),P=a.useRef(f);P.current=f,a.useEffect(()=>l.subscribe(()=>{E(l.get("total")),A(l.get("phase")),R(s=>s+1)}),[l]),a.useEffect(()=>{const s=window.matchMedia("(prefers-reduced-motion: reduce)"),c=()=>L(s.matches);return c(),s.addEventListener("change",c),()=>s.removeEventListener("change",c)},[]),a.useEffect(()=>{const s=performance.now();let c=null;const M=F=>{const o=F-s;let r,m=-1,k=0;if(i==="skeleton")r="skeleton";else if(i==="indeterminate")r="indeterminate";else if(i==="percent")m=Math.min(100,o/d*100),k=d-o,r=m>=100?"done":"percent";else if(o<x)r="skeleton";else if(o<x+j)r="indeterminate";else{const u=Math.max(1,d-x-j);m=Math.min(100,(o-x-j)/u*100),k=d-o,r=m>=100?"done":"percent"}if(m>=0){const u=Math.max(0,Math.min(100,m));if(h.current&&(h.current.style.width=`${u}%`),v.current&&v.current.setAttribute("aria-valuenow",String(Math.round(u))),g.current){const y=Math.max(0,Math.round(k/1e3));g.current.textContent=t(`${Math.round(u)}% · 预计还需 ~${y}s / ~${y}s left`,`${Math.round(u)}% · ~${y}s left`)}}r!==c&&(c=r,z(r),p.current&&(r==="done"?p.current.setAttribute("aria-busy","false"):p.current.setAttribute("aria-busy","true"))),r!=="done"&&!(i==="skeleton"&&o>x*3)&&!(i==="indeterminate"&&o>x*3)&&(b.current=requestAnimationFrame(M))};return b.current=requestAnimationFrame(M),()=>{cancelAnimationFrame(b.current),p.current&&p.current.setAttribute("aria-busy","true")}},[D,i,d]);const $={skeleton:t("骨架 skeleton · 不确定(什么都不知道)","Skeleton · indeterminate (nothing known yet)"),indeterminate:t("循环扫光 looped bar · 在加载,但不知要多久","Looped bar · loading, duration unknown"),percent:t("百分比 percent · 知道还剩多少","Percent · remaining is known"),done:t("完成 done · 内容快速淡入","Done · content fades in fast")},T=i==="auto"?t("0–1s 骨架 → 1–3s 循环(2–10s 区间语义)→ 之后百分比(≥10s 语义)","0–1s skeleton → 1–3s loop (2–10s band) → percent after (≥10s)"):t("强制形态对照 / pinned form for comparison","Pinned form for comparison");return e.jsxs(q,{entryId:w,schema:N,children:[e.jsxs("div",{className:"pm-stage",children:[e.jsxs("div",{className:"pm-card",ref:p,"aria-busy":"true",children:[e.jsxs("div",{className:"pm-head",children:[e.jsx("span",{"aria-live":"polite",children:n==="done"?t("加载完成 Done / 加载完成 Done","Done"):n==="percent"?e.jsxs(e.Fragment,{children:[t("正在加载 Loading… ","Loading… "),e.jsx("span",{ref:g,children:"0%"})]}):t("正在加载 Loading…","Loading…")}),e.jsx("button",{type:"button",className:"pm-reload",onClick:()=>R(s=>s+1),children:t("重播 Replay","Replay")})]}),e.jsxs("div",{className:"pm-body",children:[n==="skeleton"&&e.jsxs("div",{className:"pm-sk","aria-hidden":"true",children:[e.jsxs("div",{className:"pm-sk-row",children:[e.jsx("div",{className:"pm-sk-avatar pm-sk-block"}),e.jsx("div",{className:"pm-sk-line pm-sk-block",style:{flexBasis:"42%"}})]}),e.jsx("div",{className:"pm-sk-line pm-sk-block",style:{flexBasis:"88%"}}),e.jsx("div",{className:"pm-sk-line pm-sk-block w60"})]}),(n==="indeterminate"||n==="percent")&&e.jsx("div",{children:e.jsx("div",{className:"pm-track","data-determinate":n==="percent"?"true":void 0,role:n==="percent"?"progressbar":void 0,"aria-valuemin":n==="percent"?0:void 0,"aria-valuemax":n==="percent"?100:void 0,"aria-valuenow":n==="percent"?0:void 0,ref:v,children:n==="indeterminate"?e.jsx("div",{className:"pm-loop"}):e.jsx("div",{className:"pm-fill",ref:h,style:{width:"0%"}})})}),n==="done"&&e.jsx("div",{className:`pm-done${f?"":" pm-ready"}`,children:e.jsxs("div",{className:"pm-done-row",children:[e.jsx("div",{className:"pm-done-avatar","aria-hidden":"true"}),e.jsxs("div",{className:"pm-done-text",children:[e.jsx("strong",{children:t("内容已就绪 Content ready","Content ready")}),e.jsx("small",{children:t("骨架 → 循环 → 百分比 → 快速淡入,形态随确定性演进 / forms evolve as certainty grows","Skeleton → loop → percent → quick fade-in, forms evolve as certainty grows")}),e.jsx("div",{className:"pm-done-block",style:{background:"color-mix(in srgb, var(--text-dim) 14%, transparent)"}})]})]})})]})]}),e.jsxs("div",{className:"pm-readout",children:[e.jsx("span",{className:"pm-chip pm-chip-accent",children:$[n]}),e.jsxs("span",{className:"pm-chip",children:["total ",d/1e3,"s · pulse 1200ms"]}),e.jsx("span",{className:"pm-chip",children:T}),f&&e.jsx("span",{className:"pm-chip",children:t("reduced-motion: 动画停、数值照走 / motion off, values on","reduced-motion: motion off, values on")})]}),e.jsx("p",{className:"pm-hint",children:t("NN/g 阈值编排:<1s 即时状态即可、1s+ 必须给指示、循环动画适合 2–10s、≥10s 用百分比 + 文字 + 完成时间估计;不确定段不编造 aria-valuenow,确定段才同步数值。目标梯度效应:越接近终点,收尾的确定感越重要 / NN/g orchestration: instant under 1s, an indicator past 1s, loops for 2–10s, percent + text + ETA at 10s+; the indeterminate phase invents no aria-valuenow, the determinate one syncs it. Goal-gradient: near the end, certainty is the motivator.","NN/g orchestration: instant under 1s, an indicator past 1s, loops for 2–10s, percent + text + ETA at 10s+; the indeterminate phase invents no aria-valuenow, the determinate one syncs it. Goal-gradient: near the end, certainty is the motivator.")})]}),e.jsx("style",{children:O})]})}export{J as default};
