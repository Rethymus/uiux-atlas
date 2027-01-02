import{j as a}from"./jsx-runtime.D_zvdyIk.js";import{r as s}from"./index.DLkBFFtG.js";import{g as at}from"./color.wuk2HjYX.js";import{D as st,d as ct}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const Q=64,L=34,ot=44,it=300;function lt(e,n,x,h){const p=3*e,y=3*(x-e)-p,$=1-p-y,M=3*n,o=3*(h-n)-M,_=1-M-o,v=r=>(($*r+y)*r+p)*r,j=r=>((_*r+o)*r+M)*r;return r=>{if(r<=0)return 0;if(r>=1)return 1;let R=0,C=1,f=r;for(let P=0;P<24;P+=1){const w=v(f);if(Math.abs(w-r)<1e-5)break;w<r?R=f:C=f,f=(R+C)/2}return j(f)}}const V=lt(.3,0,.2,1);function G(e,n){return Math.hypot(e.x-n.x,e.y-n.y)}function ut(e,n){return Math.atan2(n.y-e.y,n.x-e.x)}function T(e,n,x){return{x:e.x+x*Math.cos(n),y:e.y+x*Math.sin(n)}}function l(e){return e.toFixed(2)}function mt(e,n,x,h,p,y,$){const M=Math.PI/2,o=G(x,h),_=e+n*$;if(o>_||o<=Math.abs(e-n))return"";let v,j;o<e+n?(v=Math.acos((e*e+o*o-n*n)/(2*e*o)),j=Math.acos((n*n+o*o-e*e)/(2*n*o))):(v=0,j=0);const r=ut(x,h),R=Math.acos((e-n)/o),C=r+v+(R-v)*y,f=r-v-(R-v)*y,P=r+Math.PI-j-(Math.PI-j-R)*y,w=r-Math.PI+j+(Math.PI-j-R)*y,N=T(x,C,e),E=T(x,f,e),S=T(h,P,n),I=T(h,w,n),d=e+n,b=Math.min(y*p,G(N,S)/d)*Math.min(1,o*2/d),A=e*b,B=n*b,g=T(N,C-M,A),X=T(S,P+M,B),z=T(I,w-M,B),O=T(E,f+M,A),J=o>e;return[`M ${l(N.x)} ${l(N.y)}`,`C ${l(g.x)} ${l(g.y)} ${l(X.x)} ${l(X.y)} ${l(S.x)} ${l(S.y)}`,`A ${n} ${n} 0 ${J?1:0} 0 ${l(I.x)} ${l(I.y)}`,`C ${l(z.x)} ${l(z.y)} ${l(O.x)} ${l(O.y)} ${l(E.x)} ${l(E.y)}`].join(" ")}const dt=`
/* 舞台主题令牌只作用于本舞台(不动站点主题);data-fx-theme 切换令牌组 */
.mb-stage {
  position: absolute; inset: 0; overflow: hidden;
  --mb-bg-dark: #12161f;
  --mb-bg-light: #eef1f6;
  --mb-fg-dark: #e8ecf4;
  --mb-fg-light: #1b2230;
  --mb-line-dark: rgba(255, 255, 255, 0.16);
  --mb-line-light: rgba(15, 23, 42, 0.16);
  --mb-panel-dark: rgba(255, 255, 255, 0.06);
  --mb-panel-light: rgba(15, 23, 42, 0.05);
  /* 液体色 = demo 设计值:两主题下都对舞台底色高对比(膜与圆同色才读作一体) */
  --mb-liquid-dark: #d8e4f6;
  --mb-liquid-light: #26324a;
  background: var(--mb-bg-dark);
  color: var(--mb-fg-dark);
}
.mb-stage[data-fx-theme="light"] {
  background: var(--mb-bg-light);
  color: var(--mb-fg-light);
}
.mb-stage[data-fx-theme="dark"] { --mb-liquid: var(--mb-liquid-dark); --mb-line: var(--mb-line-dark); --mb-panel: var(--mb-panel-dark); }
.mb-stage[data-fx-theme="light"] { --mb-liquid: var(--mb-liquid-light); --mb-line: var(--mb-line-light); --mb-panel: var(--mb-panel-light); }
.mb-svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.mb-membrane, .mb-drop { fill: var(--mb-liquid); }
.mb-drop-child { cursor: grab; touch-action: none; }
.mb-drop-child:active { cursor: grabbing; }
.mb-page {
  position: absolute; left: 16px; right: 16px; bottom: 14px;
  display: flex; flex-direction: column; gap: 8px; align-items: flex-start;
  pointer-events: none;
}
.mb-title { margin: 0; font-size: 16px; font-weight: 650; letter-spacing: 0.02em; }
.mb-chips { display: flex; flex-wrap: wrap; gap: 6px; font-size: 12px; font-variant-numeric: tabular-nums; }
.mb-chip { padding: 1px 10px; border-radius: 999px; border: 1px solid var(--mb-line); background: var(--mb-panel); }
.mb-note { max-width: 560px; margin: 0; font-size: 12px; line-height: 1.6; opacity: 0.75; text-align: left; }
.mb-toggle {
  position: absolute; top: 12px; right: 12px; z-index: 3;
  border: 1px solid var(--mb-line); border-radius: 999px;
  padding: 6px 14px; font-size: 12px; cursor: pointer;
  background: var(--mb-panel); color: inherit;
}
.mb-toggle:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
`;function yt({entryId:e,schema:n,locale:x}){const h=ct(x),p=at(e,n),y=()=>({handleLenRate:p.get("handleLenRate"),v:p.get("v"),maxDistFactor:p.get("maxDistFactor"),duration:p.get("duration")}),[$,M]=s.useState(y),[o,_]=s.useState("dark"),[v,j]=s.useState(!1),r=s.useRef($);r.current=$;const R=s.useRef("dark"),C=s.useRef(!1),f=s.useRef(null),P=s.useRef(null),w=s.useRef(null),N=s.useRef(null),E=s.useRef(null),S=s.useRef(null),I=s.useRef(null),d=s.useRef({w:640,h:400,parent:{x:230,y:220},dock:{x:352,y:220},target:{x:460,y:130}}),u=s.useRef({x:352,y:220}),b=s.useRef(null),A=s.useRef(null),B=()=>Q+L*r.current.maxDistFactor,g=()=>{const t=u.current,c=d.current.parent;N.current&&(N.current.setAttribute("cx",String(t.x)),N.current.setAttribute("cy",String(t.y)));const m=r.current,i=G(c,t);E.current&&E.current.setAttribute("d",mt(Q,L,c,t,m.handleLenRate,m.v,m.maxDistFactor)),S.current&&(S.current.textContent=String(Math.round(i))),I.current&&(I.current.textContent=i>B()?h("已断膜 broken","broken"):h("膜连接 bridged","bridged"))},X=()=>{const t=f.current,c=P.current;if(!t||!c)return;const m=t.getBoundingClientRect(),i=Math.max(1,Math.round(m.width)),F=Math.max(1,Math.round(m.height)),k={x:Math.round(i*.36),y:Math.round(F*.55)},D={x:k.x+Q+L+24,y:k.y},Y=B()+ot,U={x:Math.min(k.x+Y*Math.SQRT1_2,i-L-8),y:Math.max(k.y-Y*Math.SQRT1_2,L+8)};d.current={w:i,h:F,parent:k,dock:D,target:U},c.setAttribute("viewBox",`0 0 ${i} ${F}`),w.current&&(w.current.setAttribute("cx",String(k.x)),w.current.setAttribute("cy",String(k.y)))},z=t=>{R.current=t,_(t),u.current={...d.current.dock},g()},O=()=>{const t=b.current;t&&(cancelAnimationFrame(t.raf),b.current=null,t.flip?z(t.target):(u.current={...d.current.dock},g()))},J=t=>{const c={...u.current},m=d.current.target,i=d.current.dock,F=Math.max(1,r.current.duration),k=performance.now(),D={raf:0,target:t,flip:!0};b.current=D;const Y=(H,q,Z)=>({x:H.x+(q.x-H.x)*Z,y:H.y+(q.y-H.y)*Z}),U=H=>{const q=Math.min(1,(H-k)/F);if(q<.45?u.current=Y(c,m,V(q/.45)):q<.6?u.current=m:u.current=Y(m,i,V((q-.6)/.4)),g(),q>=1){b.current=null,z(t);return}D.raf=requestAnimationFrame(U)};D.raf=requestAnimationFrame(U)},tt=()=>{if(C.current){u.current={...d.current.dock},g();return}const t={...u.current},c=d.current.dock,m=performance.now(),i={raf:0,target:R.current,flip:!1};b.current=i;const F=k=>{const D=Math.min(1,(k-m)/it);if(u.current={x:t.x+(c.x-t.x)*V(D),y:t.y+(c.y-t.y)*V(D)},g(),D>=1){b.current=null;return}i.raf=requestAnimationFrame(F)};i.raf=requestAnimationFrame(F)},et=()=>{O();const t=R.current==="dark"?"light":"dark";if(C.current||r.current.duration<=0){z(t);return}J(t)},K=(t,c)=>{const m=f.current;if(!m)return;const i=m.getBoundingClientRect();u.current={x:t-i.left,y:c-i.top},g()},nt=t=>{O(),A.current=t.pointerId,t.currentTarget.setPointerCapture(t.pointerId),K(t.clientX,t.clientY)},rt=t=>{A.current===t.pointerId&&K(t.clientX,t.clientY)},W=t=>{A.current===t.pointerId&&(A.current=null,G(d.current.parent,u.current)>B()&&tt())};return s.useEffect(()=>p.subscribe(()=>{M(y()),b.current||g()}),[p]),s.useEffect(()=>{const t=window.matchMedia("(prefers-reduced-motion: reduce)"),c=()=>{C.current=t.matches,j(t.matches)};return c(),t.addEventListener("change",c),()=>t.removeEventListener("change",c)},[]),s.useEffect(()=>{const t=f.current;if(!t)return;X(),u.current={...d.current.dock},g();const c=new ResizeObserver(()=>{X(),O(),A.current===null&&(u.current={...d.current.dock}),g()});return c.observe(t),()=>{c.disconnect(),b.current&&cancelAnimationFrame(b.current.raf)}},[]),a.jsx(st,{entryId:e,schema:n,children:a.jsxs("div",{ref:f,className:"mb-stage","data-fx-stage":"","data-fx-theme":o,"data-fx-duration":v?"0":String(Math.max(0,Math.round($.duration))),children:[a.jsxs("svg",{ref:P,className:"mb-svg","aria-hidden":"true",focusable:"false",children:[a.jsx("path",{ref:E,className:"mb-membrane"}),a.jsx("circle",{ref:w,className:"mb-drop",r:Q}),a.jsx("circle",{ref:N,className:"mb-drop mb-drop-child",r:L,onPointerDown:nt,onPointerMove:rt,onPointerUp:W,onPointerCancel:W})]}),a.jsxs("div",{className:"mb-page",children:[a.jsx("p",{className:"mb-title",children:h("液滴连接桥 Metaball Bridge","Metaball Bridge")}),a.jsxs("div",{className:"mb-chips","aria-hidden":"true",children:[a.jsxs("span",{className:"mb-chip",children:["r1 ",Q,"px"]}),a.jsxs("span",{className:"mb-chip",children:["r2 ",L,"px"]}),a.jsxs("span",{className:"mb-chip",children:["handleLenRate ",$.handleLenRate]}),a.jsxs("span",{className:"mb-chip",children:["v ",$.v]}),a.jsxs("span",{className:"mb-chip",children:["maxDist ",Math.round(B()),"px"]}),a.jsxs("span",{className:"mb-chip",children:["d ",a.jsx("span",{ref:S,children:"—"}),"px"]}),a.jsx("span",{className:"mb-chip",ref:I,children:"—"})]}),a.jsx("p",{className:"mb-note",children:h("小液滴可直接拖拽:靠近主液滴时膜颈融合,拉远超过 maxDist 即断裂 / Drag the small droplet: the membrane neck fuses on approach and snaps past maxDist. Click again mid-flight — the old run finishes instantly, the new one plays in full.","Drag the small droplet: the membrane neck fuses on approach and snaps past maxDist. Click again mid-flight — the old run finishes instantly, the new one plays in full.")})]}),a.jsx("button",{type:"button",className:"mb-toggle","data-fx-toggle":!0,onClick:et,children:h("切换主题 Toggle","Toggle")}),a.jsx("style",{children:dt})]})})}export{yt as default};
