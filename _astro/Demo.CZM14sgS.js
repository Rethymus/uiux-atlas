import{j as a}from"./jsx-runtime.D_zvdyIk.js";import{r as s}from"./index.DLkBFFtG.js";import{g as ue}from"./color.wuk2HjYX.js";import{D as fe}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const v=[{key:"overview",zh:"概览",en:"Overview"},{key:"details",zh:"明细",en:"Details"},{key:"settings",zh:"设置与偏好",en:"Settings"},{key:"about",zh:"关于",en:"About"}],ne=100,re=300,ae=25,B=4,he=64,xe=.75,me=.6,ie=Math.sqrt(re),se=ae/(2*ie),be=Math.PI/(ie*Math.sqrt(1-se*se))*1e3;function ye(w,g,u,E){const f=3*w-3*u+1,D=3*u-6*w,h=3*w,C=3*g-3*E+1,R=3*E-6*g,F=3*g,b=i=>((f*i+D)*i+h)*i,z=i=>((C*i+R)*i+F)*i,L=i=>(3*f*i+2*D)*i+h;return i=>{if(i<=0)return 0;if(i>=1)return 1;let o=i;for(let x=0;x<8;x++){const p=L(o);if(Math.abs(p)<1e-6)break;const m=b(o)-i;if(o-=m/p,Math.abs(m)<1e-5)break}if(o<0||o>1||!Number.isFinite(o)){let x=0,p=1;o=.5;for(let m=0;m<40;m++)o=(x+p)/2,b(o)<i?x=o:p=o}return z(Math.min(1,Math.max(0,o)))}}const ve=`
.si-stage { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 20px; }
@media (max-width: 900px) {
  .si-stage { position: static; padding: var(--plate-h, 40px) 12px 12px; }
}
.si-rail {
  position: relative;
  display: inline-flex; align-items: stretch; gap: 4px;
  padding: 4px; margin: 0;
  border-radius: 12px;
  background: color-mix(in srgb, var(--border) 30%, transparent);
  max-width: 100%;
}
.si-tab {
  position: relative; z-index: 2; flex: 0 0 auto;
  border: 0; background: transparent; cursor: pointer;
  padding: 0 clamp(10px, 2.6vw, 18px); height: 40px;
  font-size: 14px; font-family: inherit; font-weight: 500;
  color: var(--text-dim); white-space: nowrap; border-radius: 9px;
}
.si-tab:hover { color: var(--text); }
.si-tab[aria-selected="true"] { color: var(--accent-strong); font-weight: 650; }
/* 焦点环不在此覆盖:沿用 global.css 的 :focus-visible(2px accent + offset 1px) */
.si-line {
  position: absolute; left: 0; width: 0;
  top: var(--si-inset, 4px); bottom: var(--si-inset, 4px);
  z-index: 1; pointer-events: none;
}
.si-line:not([data-ready="true"]) { visibility: hidden; }
/* 胶囊 = accent 低透明叠在卡面上(明暗两主题下都清楚可辨),顶部 1px 内侧高光 */
.si-core, .si-cap {
  position: absolute; top: 0; left: 0;
  background: color-mix(in srgb, var(--accent) 26%, var(--surface));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12);
  will-change: transform;
}
.si-core { width: ${ne}px; height: 100%; transform-origin: left center; }
.si-cap { width: var(--si-cap, 40px); height: var(--si-cap, 40px); border-radius: 50%; }
.si-panel { width: min(440px, 100%); padding: 12px 16px; border: 1px solid var(--border); border-radius: 12px; background: var(--surface); min-height: 64px; }
.si-panel h4 { margin: 0 0 4px; font-size: 15px; font-weight: 650; }
.si-panel p { margin: 0; font-size: 13px; line-height: 1.7; color: var(--text-dim); }
.si-actions { display: flex; align-items: center; gap: 10px; }
.si-replay {
  border: 1px solid var(--border-strong); background: var(--surface); color: var(--text);
  font: inherit; font-size: 13px; padding: 6px 14px; border-radius: 999px; cursor: pointer;
}
.si-replay:disabled { opacity: 0.45; cursor: not-allowed; }
.si-readout { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; font-size: 12px; color: var(--text-dim); font-variant-numeric: tabular-nums; }
.si-tag { padding: 1px 10px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); }
.si-hint { max-width: 560px; margin: 0; font-size: 12px; color: var(--text-faint); line-height: 1.6; text-align: left; }
`;function Ne({entryId:w,schema:g}){const u=ue(w,g),E=()=>({stretch:u.get("stretch"),duration:u.get("duration"),easing:u.get("easing"),anchor:u.get("anchor"),physics:u.get("physics")}),[f,D]=s.useState(E),[h,C]=s.useState(0),[R,F]=s.useState(!1),[b,z]=s.useState({peak:1,valley:1,elapsed:0,note:"待换位 idle"}),[L,i]=s.useState(!1),o=s.useRef([]),x=s.useRef(null),p=s.useRef(null),m=s.useRef(null),_=s.useRef(null),G=s.useRef(null),H=s.useRef(40),k=s.useRef(null),M=s.useRef(null),K=s.useRef({x:0,w:0}),j=s.useRef(0),U=s.useRef(null),W=s.useRef(f);W.current=f;const P=s.useRef(R);P.current=R,s.useEffect(()=>u.subscribe(()=>{D(E())}),[u]),s.useEffect(()=>{if(typeof window>"u"||!window.matchMedia)return;const e=window.matchMedia("(prefers-reduced-motion: reduce)"),t=()=>F(e.matches);return t(),e.addEventListener?.("change",t),()=>e.removeEventListener?.("change",t)},[]);const A=(e,t)=>{K.current={x:e,w:t};const n=m.current,r=_.current,l=G.current;if(!n||!r||!l)return;const c=H.current,y=Math.max(.001,t-c);r.style.transform=`translateX(${e}px)`,l.style.transform=`translateX(${e+t-c}px)`,n.style.transform=`translateX(${e+c/2}px) scaleX(${y/ne})`},$=e=>{const t=o.current[e];return t?{x:t.offsetLeft,w:t.offsetWidth}:{x:0,w:0}},I=()=>{k.current!==null&&(cancelAnimationFrame(k.current),k.current=null)},V=()=>{const e=p.current;if(!e)return;const t=Math.max(2,e.offsetHeight||40);H.current=t,e.style.setProperty("--si-cap",`${t}px`)},oe=(e,t)=>{const n=Math.min(e.sim+he,t);for(;e.sim+B<=n+1e-9;){const r=B/1e3,l=-re*(e.p-1)-ae*e.v;e.v+=l*r,e.p+=e.v*r,e.sim+=B}},ce=(e,t)=>{const n=e.physics==="tween"?e.duration:be,r=e.x1-e.x0,l=e.stretch-1;if(t>=n){const O=Math.min(1,(t-n)/(n/2)),ee=e.physics==="tween"?1:e.p,te=e.w0+(e.w1-e.w0)*ee,q=Math.max(me*e.w1,te*(1-l*xe*Math.sin(Math.PI*O)*(1-O)));e.valley=Math.min(e.valley,q/e.w1);const de=e.physics==="tween"||Math.abs(1-e.p)<.002&&Math.abs(e.v*r)<1;return{left:e.x0+r*ee+(te-q)/2,width:q,done:O>=1&&de}}const c=t/n,y=e.physics==="tween"?e.ease(c):e.p,d=e.x0+r*y,N=e.w0+(e.w1-e.w0)*y,S=N+l*N*Math.sin(Math.PI*c);e.peak=Math.max(e.peak,S/N);let T;return e.anchor==="center"?T=d+N/2-S/2:e.anchor==="leading"?T=e.dir>0?d+N-S:d:T=e.dir>0?d:d+N-S,{left:T,width:S,done:!1}},Y=e=>{k.current=null;const t=M.current;if(!t)return;t.start<0&&(t.start=e);const n=e-t.start;t.physics==="spring"&&oe(t,n);const r=ce(t,n);if(A(r.left,Math.min(r.width,x.current?.offsetWidth??r.width)),r.done||n>2400){A(t.x1,t.w1),M.current=null,z({peak:t.peak,valley:t.valley,elapsed:Math.round(n),note:t.physics==="spring"?"spring 300/25":"tween"});return}k.current=requestAnimationFrame(Y)},Z=e=>{const t=$(e);if(!p.current)return;V(),I();const r=M.current,l=K.current;if(M.current=null,P.current||Math.abs(t.x-l.x)<.5&&Math.abs(t.w-l.w)<.5){A(t.x,t.w),z(d=>({...d,peak:1,valley:1,elapsed:0,note:P.current?"reduced-motion 直落":d.note}));return}const c=W.current;let y=0;if(r&&r.physics==="spring"){const d=t.x-l.x;Math.abs(d)>.5&&(y=r.v*(r.x1-r.x0)/d)}M.current={physics:c.physics==="spring"?"spring":"tween",x0:l.x,w0:l.w,x1:t.x,w1:t.w,dir:t.x>=l.x?1:-1,start:-1,duration:c.duration,ease:ye(c.easing[0],c.easing[1],c.easing[2],c.easing[3]),stretch:c.stretch,anchor:c.anchor,p:0,v:y,sim:0,peak:1,valley:1},z(d=>({...d,note:"换位中 moving"})),k.current=requestAnimationFrame(Y)},J=(e,t)=>{const n=Math.max(0,Math.min(v.length-1,e));n!==j.current&&(U.current=j.current,j.current=n,C(n),i(!0),Z(n)),t&&o.current[n]?.focus()},le=()=>{const e=U.current;if(e===null||e===j.current)return;const t=$(e);A(t.x,t.w),Z(j.current)},Q=()=>{I(),M.current=null,V();const e=$(j.current);A(e.x,e.w),p.current&&(p.current.dataset.ready="true")};s.useEffect(()=>{if(typeof ResizeObserver>"u")return;const e=new ResizeObserver(()=>Q());for(const t of o.current)t&&e.observe(t);return p.current&&e.observe(p.current),()=>e.disconnect()},[]),s.useEffect(()=>{Q()},[f,R]),s.useEffect(()=>()=>I(),[]);const pe=e=>{let t=-1;e.key==="ArrowRight"?t=(h+1)%v.length:e.key==="ArrowLeft"?t=(h-1+v.length)%v.length:e.key==="Home"?t=0:e.key==="End"&&(t=v.length-1),t>=0&&(e.preventDefault(),J(t,!0))},X=v[h];return a.jsx(fe,{entryId:w,schema:g,children:a.jsxs("div",{className:"si-stage",children:[a.jsxs("div",{ref:x,className:"si-rail",role:"tablist","aria-label":"视图分段 View segments",onKeyDown:pe,children:[a.jsxs("span",{ref:p,className:"si-line","aria-hidden":"true",children:[a.jsx("span",{ref:m,className:"si-core"}),a.jsx("span",{ref:_,className:"si-cap"}),a.jsx("span",{ref:G,className:"si-cap"})]}),v.map((e,t)=>a.jsx("button",{ref:n=>{o.current[t]=n},type:"button",role:"tab",id:`si-tab-${e.key}`,className:"si-tab",title:e.en,"aria-selected":h===t,"aria-controls":"si-panel",tabIndex:h===t?0:-1,onClick:()=>J(t,!1),children:e.zh},e.key))]}),a.jsxs("div",{className:"si-panel",role:"tabpanel",id:"si-panel","aria-labelledby":`si-tab-${X.key}`,tabIndex:0,children:[a.jsxs("h4",{children:[X.zh," ",X.en]}),a.jsx("p",{children:R?"reduced-motion:胶囊直落目标槽位,不位移不形变。 The capsule lands directly: no translation, no deformation.":"换位 = 位移 + 形变:先拉长再回弹;连点换位时从中断处续接。 A move = translation + deformation: stretch first, then rebound; rapid retargets continue from the interruption."})]}),a.jsx("div",{className:"si-actions",children:a.jsx("button",{type:"button",className:"si-replay",onClick:le,disabled:!L,children:"重播上一次换位 Replay last move"})}),a.jsxs("div",{className:"si-readout",children:[a.jsxs("span",{className:"si-tag",children:["拉伸峰 peak ×",b.peak.toFixed(2)]}),a.jsxs("span",{className:"si-tag",children:["回弹谷 valley ×",b.valley.toFixed(2)]}),a.jsxs("span",{className:"si-tag",children:["耗时 ",b.elapsed,"ms"]}),a.jsx("span",{className:"si-tag",children:b.note})]}),a.jsx("p",{className:"si-hint",children:f.anchor==="leading"?"点击标签或用方向键换位;胶囊前缘先行、中段拉伸(anchor=leading),到位后回弹收拢。端帽始终为正圆,全程只动 transform。 Click a tab or use the arrow keys; the capsule's leading edge goes first while its core stretches (anchor=leading), then it rebounds on arrival. The end caps stay round — transform only.":f.anchor==="center"?"点击标签或用方向键换位;胶囊两端对称拉伸(anchor=center),到位后居中回弹收拢。端帽始终为正圆,全程只动 transform。 Click a tab or use the arrow keys; the capsule stretches symmetrically from the center (anchor=center), then rebounds on arrival. The end caps stay round — transform only.":"点击标签或用方向键换位;胶囊后缘按曲线走、前缘先冲过头(anchor=trailing),到位后回弹收拢。端帽始终为正圆,全程只动 transform。 Click a tab or use the arrow keys; the capsule's trailing edge follows the curve while the front overshoots (anchor=trailing), then it rebounds on arrival. The end caps stay round — transform only."}),a.jsx("style",{children:ve})]})})}export{Ne as default};
