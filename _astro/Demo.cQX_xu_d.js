import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as i}from"./index.DLkBFFtG.js";import{g as B}from"./color.wuk2HjYX.js";import{D as V}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const m=()=>({started:!1,startedAt:null,done:!1,doneAt:null,misclicks:0,pending:!1}),C=["查询余额 Balance","取款 Withdraw","存款 Deposit","转账 Transfer"],x=0,j=900,D=`
.au-field { position: absolute; inset: 0; }
.au-note {
  position: absolute;
  left: 12px;
  top: 44px;
  max-width: 150px;
  font-size: 11px;
  line-height: 1.5;
  color: var(--text-dim);
}
.au-cards {
  position: absolute;
  left: 50%;
  top: 46%;
  translate: -50% -50%;
  display: flex;
  gap: 18px;
  align-items: stretch;
  flex-wrap: wrap;
  justify-content: center;
  /* 显式宽度:abspos 收缩适配可用宽只有右半幅,两张卡会被挤成竖排溢出舞台 */
  width: min(500px, calc(100% - 32px));
}
.au-card {
  position: relative;
  width: 236px;
  padding: 14px 16px 12px;
  border: 1px solid oklch(0.5 0 0 / 0.35);
  border-radius: 2px;
  background: oklch(1 0 0 / 0.85);
  color: oklch(0.25 0.02 250);
}
.au-card h3 {
  margin: 0 0 4px;
  font-size: 13px;
  font-weight: 650;
  letter-spacing: 0.02em;
}
.au-task { margin: 0 0 10px; font-size: 11px; color: #47546b; }
.au-menu { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.au-menu button {
  border: 1px solid oklch(0.5 0 0 / 0.35);
  border-radius: 2px;
  background: transparent;
  padding: 9px 4px;
  font-size: 12px;
  color: inherit;
  cursor: pointer;
  transition: background 0.2s ease, border-color 0.2s ease;
}
.au-status {
  margin: 10px 0 8px;
  font-size: 11px;
  color: #47546b;
  min-height: 1.5em;
}
.au-rate { display: flex; align-items: center; gap: 8px; font-size: 11px; }
/* 评分行的标签不参与收缩:面板窄时它被压成一个字一行(「感知易用性」折成 2×2 + 1,V26 目检) */
.au-rate > span { flex: none; white-space: nowrap; }
.au-rate input[type="range"] { flex: 1; accent-color: oklch(0.5 0.05 250); }
.au-rate b { min-width: 2.4em; text-align: right; }
.au-again {
  margin-top: 8px;
  border: 1px solid oklch(0.5 0 0 / 0.35);
  border-radius: 2px;
  background: transparent;
  padding: 3px 10px;
  font-size: 11px;
  color: inherit;
  cursor: pointer;
}

/* —— 精修 / 高定档:只改装饰层,按钮布局不变 —— */
.au-card[data-beauty="refined"],
.au-card[data-beauty="premium"] {
  border-color: color-mix(in srgb, var(--au-accent) 45%, transparent);
  border-radius: 14px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.1);
}
.au-card[data-beauty="refined"] h3::after,
.au-card[data-beauty="premium"] h3::after {
  content: "";
  display: block;
  width: 42px;
  height: 3px;
  margin-top: 4px;
  border-radius: 2px;
  background: var(--au-accent);
}
.au-card[data-beauty="refined"] .au-menu button,
.au-card[data-beauty="premium"] .au-menu button {
  border-radius: 8px;
  border-color: color-mix(in srgb, var(--au-accent) 28%, transparent);
}
.au-card[data-beauty="refined"] .au-menu button:hover,
.au-card[data-beauty="premium"] .au-menu button:hover {
  background: color-mix(in srgb, var(--au-accent) 12%, transparent);
}
.au-card[data-beauty="premium"] {
  border-radius: 18px;
  padding-top: 18px;
  padding-bottom: 16px;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.14);
}
.au-card[data-beauty="premium"] h3 { font-size: 14px; }
.au-card[data-beauty="premium"]::before {
  content: "";
  position: absolute;
  inset: 0 0 auto 0;
  height: 46px;
  border-radius: 17px 17px 0 0;
  background: linear-gradient(color-mix(in srgb, var(--au-accent) 16%, transparent), transparent);
  pointer-events: none;
}
.au-card[data-beauty="refined"] > *,
.au-card[data-beauty="premium"] > * { position: relative; }

/* 成功态:两侧同样式,只靠 accent 上色 */
.au-menu button[data-done="true"] {
  background: color-mix(in srgb, var(--au-accent) 20%, transparent);
  border-color: var(--au-accent);
  font-weight: 650;
}
.au-menu button[data-pending="true"] { opacity: 0.55; cursor: progress; }

.au-compare {
  position: absolute;
  left: 50%;
  bottom: 10px;
  translate: -50% 0;
  width: min(520px, calc(100% - 32px));
  padding: 8px 12px;
  border: 1px solid oklch(0.5 0 0 / 0.25);
  border-radius: 12px;
  background: oklch(1 0 0 / 0.92);
  color: #1d242f; /* 固定浅色对照面板:墨色写死,不随站点主题(V25 约定) */
  font-size: 12px;
  text-align: center;
}
.au-compare .au-cap { display: block; margin-top: 2px; font-size: 10px; color: #5b6472; }

@media (max-width: 560px) {
  .au-note { display: none; }
  .au-card { width: min(236px, calc(100% - 24px)); }
}
@media (prefers-reduced-motion: reduce) {
  .au-menu button { transition: none; }
}
/* V27 窄屏档:场地改文档流纵向排——单栏档舞台只有 320 高,两张卡在 360 档上下叠放约 580 高,居中后上卡被裁 142px、
   对比条被裁;说明 / 卡组 / 对比条依次入文档流(说明 ≤560 仍按原规则隐藏) */
@media (max-width: 900px) {
  .au-field { position: static; width: 100%; display: flex; flex-direction: column; align-items: center; gap: 14px; padding: 12px 16px 16px; }
  .au-note, .au-cards, .au-compare { position: static; translate: none; }
  .au-note { max-width: none; }
  .au-compare { width: 100%; }
}
/* V27 手机档:评分行(标签 + 滑杆 + 读数)在 202px 宽的卡内放不下,读数被顶出卡片右缘 → 滑杆可收缩,放不下再折行。
   V31:断点抬到 900——768 档卡内容宽约 204px,同样的 min-content 超出让读数「3/7」被右缘切半字 */
@media (max-width: 900px) {
  .au-rate { flex-wrap: wrap; }
  .au-rate input[type="range"] { min-width: 0; }
}
`;function H({entryId:b,schema:h}){const s=B(b,h),[A,T]=i.useState(()=>s.get("beauty")),[g,N]=i.useState(()=>s.get("handicap")),[o,d]=i.useState({plain:m(),refined:m()}),[u,z]=i.useState({plain:3,refined:3}),f=i.useRef([]);i.useEffect(()=>s.subscribe(()=>{T(s.get("beauty")),N(s.get("handicap"))}),[s]),i.useEffect(()=>()=>f.current.forEach(a=>window.clearTimeout(a)),[]);const M=(a,r)=>{const c=o[a];if(c.done||c.pending)return;const n=c.startedAt??performance.now();if(r!==x){d(t=>({...t,[a]:{...t[a],started:!0,startedAt:n,misclicks:t[a].misclicks+1}}));return}if(g==="slow-response"){d(p=>({...p,[a]:{...p[a],started:!0,startedAt:n,pending:!0}}));const t=window.setTimeout(()=>{d(p=>({...p,[a]:{...p[a],done:!0,doneAt:performance.now(),pending:!1}}))},j);f.current.push(t);return}d(t=>({...t,[a]:{...t[a],started:!0,startedAt:n,done:!0,doneAt:performance.now(),pending:!1}}))},l=a=>a.done&&a.startedAt!==null&&a.doneAt!==null?Math.round(a.doneAt-a.startedAt):null,S=o.plain.done&&o.refined.done,y=l(o.plain),w=l(o.refined),k=u.refined-u.plain,E=y!==null&&w!==null?w-y:null,R=o.refined.misclicks-o.plain.misclicks,v=a=>{const r=o[a],c=l(r);return e.jsxs("section",{className:"au-card","data-beauty":a==="refined"?A:void 0,"aria-label":a==="plain"?"素坯终端 ATM-A":"精修终端 ATM-B",children:[e.jsx("h3",{children:a==="plain"?"素坯终端 ATM-A":"精修终端 ATM-B"}),e.jsx("p",{className:"au-task",children:"任务 Task:查询余额 Balance check"}),e.jsx("div",{className:"au-menu",children:C.map((n,t)=>e.jsx("button",{type:"button",onClick:()=>M(a,t),"data-done":t===x&&r.done?"true":void 0,"data-pending":t===x&&r.pending?"true":void 0,style:g==="small-target"?{padding:"2px 4px",fontSize:10}:void 0,children:n},n))}),e.jsx("p",{className:"au-status","aria-live":"polite",children:r.pending?`处理中…(迟缓反馈 ${j}ms)`:r.done?`已完成 ✓ 用时 ${c} ms · 误点 ${r.misclicks}`:`用时 — ms · 误点 ${r.misclicks}`}),e.jsxs("label",{className:"au-rate",children:[e.jsx("span",{children:"感知易用性"}),e.jsx("input",{type:"range",min:1,max:7,step:1,value:u[a],onChange:n=>z(t=>({...t,[a]:Number(n.target.value)}))}),e.jsxs("b",{children:[u[a],"/7"]})]}),e.jsx("button",{type:"button",className:"au-again",onClick:()=>d(n=>({...n,[a]:m()})),children:"重测 Retry"})]})};return e.jsx(V,{entryId:b,schema:h,children:e.jsxs("div",{className:"au-field",children:[e.jsx("p",{className:"au-note",children:"Kurosu & Kashimura(1995):26 种 ATM 界面 × 252 人。先完成两侧任务,再分别打感知分—— 看感知分差与实测差异谁更偏心美观。 Kurosu & Kashimura (1995): 26 ATM layouts × 252 participants. Finish both tasks, rate both, and see which gap favors the pretty one."}),e.jsxs("div",{className:"au-cards",children:[v("plain"),v("refined")]}),e.jsx("div",{className:"au-compare","aria-live":"polite",children:S?e.jsxs(e.Fragment,{children:["感知分差 ",k>=0?"+":"",k," · 实测用时差 ",E," ms(负=精修更快)· 误点差 ",R,e.jsx("span",{className:"au-cap",children:"对照实验结论:感知分差常偏向精修侧,即便实测打平——美观红利(12 补研 §14)。 Perceived gap usually favors the refined side even when measured performance ties — the aesthetic dividend."})]}):e.jsx(e.Fragment,{children:"完成两侧任务后,这里给出感知分差 vs 实测差异 / Complete both sides to compare perceived vs measured."})}),e.jsx("style",{children:D})]})})}export{H as default};
