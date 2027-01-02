import{j as r}from"./jsx-runtime.D_zvdyIk.js";import{r as p}from"./index.DLkBFFtG.js";import{g as $}from"./color.wuk2HjYX.js";import{D as N,d as S}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const w=34,E=.0017;function M(a,d){const i=.004166666666666667,t=.008,o=[{t:0,p:0}];let s=0,l=0,e=0,x=t,h=0;for(;e<6;){const f=-a*(s-1)-d*l;if(l+=f*i,s+=l*i,e+=i,e>=x&&(o.push({t:e,p:s}),x+=t),Math.abs(s-1)<.002&&Math.abs(l)<.02?h+=i:h=0,h>=.02)break}return o.push({t:e,p:1}),o}function P(a,d){if(a.length<=2)return a;const i=new Array(a.length).fill(!1);i[0]=!0,i[a.length-1]=!0;const t=[[0,a.length-1]];for(;t.length>0;){const o=t.pop();if(!o)break;const[s,l]=o;if(l-s<2)continue;const e=a[s],x=a[l],h=x.t-e.t,f=x.p-e.p,k=Math.hypot(h,f)||1e-9;let b=0,u=-1;for(let g=s+1;g<l;g++){const c=a[g],y=Math.abs(f*(c.t-e.t)-h*(c.p-e.p))/k;y>b&&(b=y,u=g)}b>d&&u>0&&(i[u]=!0,t.push([s,u],[u,l]))}return a.filter((o,s)=>i[s])}function R(a,d){const i=a.length,t=[];for(let o=0;o<i;o++){const s=a[o];if(o===0){t.push("0");continue}if(o===i-1){t.push("1");continue}const l=String(Math.round(s.p*1e3)/1e3),e=d>0?s.t/d*100:0,x=o/(i-1)*100;Math.abs(e-x)>.05?t.push(`${l} ${e.toFixed(2)}%`):t.push(l)}return`linear(${t.join(", ")})`}const z=a=>`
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
  left: calc(100% - ${w}px);
  border-left: 2px dashed var(--accent);
}
.le-goal::after {
  content: "${a}";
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
  width: ${w}px;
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
`;function F({entryId:a,schema:d,locale:i}){const t=S(i),o=z(t("终点 target","target")),s=$(a,d),l=()=>({stiffness:s.get("stiffness"),damping:s.get("damping")}),[e,x]=p.useState(l),[h,f]=p.useState(0),[k,b]=p.useState(!1),u=p.useRef(null),g=p.useRef(null);p.useEffect(()=>s.subscribe(()=>{x(l())}),[s]),p.useEffect(()=>{const n=window.matchMedia("(prefers-reduced-motion: reduce)"),m=()=>b(n.matches);return m(),n.addEventListener("change",m),()=>n.removeEventListener("change",m)},[]);const c=p.useMemo(()=>{const n=M(e.stiffness,e.damping),m=P(n,E),v=n[n.length-1].t,j=Math.max(.2,Math.round(v*100)/100);return{easing:R(m,v),points:m.length,duration:j}},[e]);p.useEffect(()=>{const n=u.current;n&&(n.style.setProperty("--spring-easing",c.easing),n.style.setProperty("--le-duration",`${c.duration}s`))},[c]),p.useEffect(()=>{const n=()=>{const m=g.current,v=u.current;!m||!v||v.style.setProperty("--le-travel",`${Math.max(20,m.clientWidth-w)}px`)};return n(),window.addEventListener("resize",n),()=>window.removeEventListener("resize",n)},[]);const y=`/* spring(k=${e.stiffness}, c=${e.damping}, mass=1) → ${c.points} pts · ${c.duration}s */
--spring-easing: ${c.easing};

.box {
  animation: slide ${c.duration}s var(--spring-easing) both;
}`;return r.jsxs(N,{entryId:a,schema:d,children:[r.jsxs("div",{className:"le-stage",ref:u,children:[r.jsxs("div",{className:"le-tracks",children:[r.jsxs("div",{className:"le-track",ref:g,children:[r.jsx("span",{className:"le-tag",children:t("linear() 弹簧 spring via linear()","spring via linear()")}),r.jsx("span",{className:"le-goal","aria-hidden":"true"}),r.jsx("div",{className:"le-box le-box-spring","aria-hidden":"true"})]}),r.jsxs("div",{className:"le-track",children:[r.jsx("span",{className:"le-tag",children:t("ease 对照 comparison","ease comparison")}),r.jsx("span",{className:"le-goal","aria-hidden":"true"}),r.jsx("div",{className:"le-box le-box-ease","aria-hidden":"true"})]})]},`${h}-${e.stiffness}-${e.damping}-${k?"r":"m"}`),r.jsx("pre",{className:"le-code",role:"group",tabIndex:0,"aria-label":t("linear() 代码 linear() code","linear() code"),children:y}),r.jsxs("div",{className:"le-readout",children:[r.jsxs("span",{className:"le-chip",children:[c.points," pts · ",c.duration,"s"]}),k&&r.jsx("span",{className:"le-chip",children:t("reduced-motion: 直出终态 final state only","reduced-motion: final state only")})]}),r.jsx("div",{className:"le-actions",children:r.jsx("button",{type:"button",className:"le-btn",onClick:()=>f(n=>n+1),children:t("重播 Replay","Replay")})}),r.jsx("p",{className:"le-hint",children:t("上轨 = 生成的 linear()(纯 CSS 播放),下轨 = 同动画的 ease 对照;overshoot 会越过虚线 / top track = the generated linear() played by pure CSS, bottom = the same animation with ease; overshoot crosses the dashed line。","Top track = the generated linear() played by pure CSS, bottom = the same animation with ease; overshoot crosses the dashed line.")})]}),r.jsx("style",{children:o})]})}export{F as default};
