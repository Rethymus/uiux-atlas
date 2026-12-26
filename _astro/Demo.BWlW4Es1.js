import{j as a}from"./jsx-runtime.D_zvdyIk.js";import{r as x}from"./index.DLkBFFtG.js";import{g as y}from"./color.wuk2HjYX.js";import{D as j}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const v=34,w=.0017;function N(r,u){const s=.004166666666666667,o=.008,e=[{t:0,p:0}];let n=0,l=0,i=0,d=o,m=0;for(;i<6;){const h=-r*(n-1)-u*l;if(l+=h*s,n+=l*s,i+=s,i>=d&&(e.push({t:i,p:n}),d+=o),Math.abs(n-1)<.002&&Math.abs(l)<.02?m+=s:m=0,m>=.02)break}return e.push({t:i,p:1}),e}function $(r,u){if(r.length<=2)return r;const s=new Array(r.length).fill(!1);s[0]=!0,s[r.length-1]=!0;const o=[[0,r.length-1]];for(;o.length>0;){const e=o.pop();if(!e)break;const[n,l]=e;if(l-n<2)continue;const i=r[n],d=r[l],m=d.t-i.t,h=d.p-i.p,b=Math.hypot(m,h)||1e-9;let c=0,g=-1;for(let t=n+1;t<l;t++){const p=r[t],f=Math.abs(h*(p.t-i.t)-m*(p.p-i.p))/b;f>c&&(c=f,g=t)}c>u&&g>0&&(s[g]=!0,o.push([n,g],[g,l]))}return r.filter((e,n)=>s[n])}function E(r,u){const s=r.length,o=[];for(let e=0;e<s;e++){const n=r[e];if(e===0){o.push("0");continue}if(e===s-1){o.push("1");continue}const l=String(Math.round(n.p*1e3)/1e3),i=u>0?n.t/u*100:0,d=e/(s-1)*100;Math.abs(i-d)>.05?o.push(`${l} ${i.toFixed(2)}%`):o.push(l)}return`linear(${o.join(", ")})`}const S=`
.le-stage {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 12px;
  padding: 20px;
}
.le-tracks { display: grid; gap: 18px; }
.le-track {
  position: relative;
  height: 44px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--border) 30%, transparent);
}
.le-goal {
  position: absolute;
  top: -6px;
  bottom: -6px;
  left: calc(100% - ${v}px);
  border-left: 2px dashed var(--accent);
}
.le-goal::after {
  content: "终点 target";
  position: absolute;
  top: -16px;
  left: -34px;
  font-size: 10px;
  white-space: nowrap;
  color: var(--accent);
}
.le-box {
  position: absolute;
  top: 50%;
  left: 0;
  width: ${v}px;
  height: 30px;
  margin-top: -15px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
  animation: le-slide var(--le-duration, 1s) var(--spring-easing, linear) both;
}
.le-box-spring { background: linear-gradient(135deg, oklch(0.66 0.16 250), oklch(0.5 0.18 300)); }
.le-box-ease {
  background: linear-gradient(135deg, oklch(0.74 0.1 85), oklch(0.6 0.12 60));
  animation-timing-function: ease;
}
.le-tag {
  position: absolute;
  top: -20px;
  left: 2px;
  font-size: 11px;
  color: var(--text-dim);
}
@keyframes le-slide {
  from { transform: translateX(0); }
  to { transform: translateX(var(--le-travel, 240px)); }
}
.le-code {
  margin: 0;
  max-height: 150px;
  overflow: auto;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface);
  font-size: 11px;
  line-height: 1.5;
  word-break: break-all;
  white-space: pre-wrap;
  color: var(--text-dim);
}
.le-readout { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; font-size: 12px; color: var(--text-dim); }
.le-chip {
  padding: 2px 10px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface);
  font-variant-numeric: tabular-nums;
}
.le-actions { display: flex; align-items: center; gap: 10px; }
.le-btn {
  border: 1px solid var(--border);
  border-radius: 999px;
  padding: 7px 18px;
  font-size: 13px;
  cursor: pointer;
  color: var(--text);
  background: transparent;
}
.le-btn:hover { border-color: var(--accent); color: var(--accent); }
.le-hint { font-size: 12px; color: var(--text-faint); line-height: 1.5; }
/* V27 窄屏档:场景改文档流,舞台随内容长高(绝对填充时过高的代码块/提示被舞台上下裁掉) */
@media (max-width: 900px) {
  .le-stage { position: static; width: 100%; padding: 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .le-box { animation: none; transform: translateX(var(--le-travel, 240px)); }
}
/* V27 补(成品目检):轨道标签在轨道上方靠左,终点线上的「终点 target」小字也在上方、贴着终点线——手机档轨道只有 220px 宽,
   标签(约 155px)与它叠在一起(门禁只看盒子出界,不看互相遮挡);手机档把终点小字挪到轨道下方 */
@media (max-width: 640px) {
  .le-goal::after { top: auto; bottom: -12px; }
}
`;function I({entryId:r,schema:u}){const s=y(r,u),o=()=>({stiffness:s.get("stiffness"),damping:s.get("damping")}),[e,n]=x.useState(o),[l,i]=x.useState(0),[d,m]=x.useState(!1),h=x.useRef(null),b=x.useRef(null);x.useEffect(()=>s.subscribe(()=>{n(o())}),[s]),x.useEffect(()=>{const t=window.matchMedia("(prefers-reduced-motion: reduce)"),p=()=>m(t.matches);return p(),t.addEventListener("change",p),()=>t.removeEventListener("change",p)},[]);const c=x.useMemo(()=>{const t=N(e.stiffness,e.damping),p=$(t,w),f=t[t.length-1].t,k=Math.max(.2,Math.round(f*100)/100);return{easing:E(p,f),points:p.length,duration:k}},[e]);x.useEffect(()=>{const t=h.current;t&&(t.style.setProperty("--spring-easing",c.easing),t.style.setProperty("--le-duration",`${c.duration}s`))},[c]),x.useEffect(()=>{const t=()=>{const p=b.current,f=h.current;!p||!f||f.style.setProperty("--le-travel",`${Math.max(20,p.clientWidth-v)}px`)};return t(),window.addEventListener("resize",t),()=>window.removeEventListener("resize",t)},[]);const g=`/* spring(k=${e.stiffness}, c=${e.damping}, mass=1) → ${c.points} pts · ${c.duration}s */
--spring-easing: ${c.easing};

.box {
  animation: slide ${c.duration}s var(--spring-easing) both;
}`;return a.jsxs(j,{entryId:r,schema:u,children:[a.jsxs("div",{className:"le-stage",ref:h,children:[a.jsxs("div",{className:"le-tracks",children:[a.jsxs("div",{className:"le-track",ref:b,children:[a.jsx("span",{className:"le-tag",children:"linear() 弹簧 spring via linear()"}),a.jsx("span",{className:"le-goal","aria-hidden":"true"}),a.jsx("div",{className:"le-box le-box-spring","aria-hidden":"true"})]}),a.jsxs("div",{className:"le-track",children:[a.jsx("span",{className:"le-tag",children:"ease 对照 comparison"}),a.jsx("span",{className:"le-goal","aria-hidden":"true"}),a.jsx("div",{className:"le-box le-box-ease","aria-hidden":"true"})]})]},`${l}-${e.stiffness}-${e.damping}-${d?"r":"m"}`),a.jsx("pre",{className:"le-code",role:"group",tabIndex:0,"aria-label":"linear() 代码 linear() code",children:g}),a.jsxs("div",{className:"le-readout",children:[a.jsxs("span",{className:"le-chip",children:[c.points," pts · ",c.duration,"s"]}),d&&a.jsx("span",{className:"le-chip",children:"reduced-motion: 直出终态 final state only"})]}),a.jsx("div",{className:"le-actions",children:a.jsx("button",{type:"button",className:"le-btn",onClick:()=>i(t=>t+1),children:"重播 Replay"})}),a.jsx("p",{className:"le-hint",children:"上轨 = 生成的 linear()(纯 CSS 播放),下轨 = 同动画的 ease 对照;overshoot 会越过虚线 / top track = the generated linear() played by pure CSS, bottom = the same animation with ease; overshoot crosses the dashed line。"})]}),a.jsx("style",{children:S})]})}export{I as default};
