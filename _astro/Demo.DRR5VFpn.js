import{j as a}from"./jsx-runtime.D_zvdyIk.js";import{r as o}from"./index.DLkBFFtG.js";import{g as re}from"./color.wuk2HjYX.js";import{D as ne,d as ae}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const B=20,H=325,oe=`
.wp-stage {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  width: min(340px, calc(100% - 32px));
  user-select: none;
}
.wp-header {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
}
.wp-title {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--text, #e9edf3);
}
.wp-readout {
  font-size: 15px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: light-dark(var(--accent-strong), var(--accent));
  background: var(--accent-dim, rgba(109, 178, 255, 0.14));
  border: 1px solid color-mix(in srgb, var(--accent, #6db2ff) 28%, transparent);
  padding: 2px 10px;
  border-radius: 999px;
}
.wp-frame {
  position: relative;
  width: 224px;
  border-radius: 14px;
  background: var(--surface, #161b23);
  border: 1px solid var(--border-strong, #3a434f);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.22);
  overflow: visible;
}
.wp-viewport {
  position: relative;
  width: 100%;
  perspective: 900px;
  touch-action: none;
  cursor: grab;
  overflow: hidden;
  border-radius: 13px;
}
.wp-viewport:active {
  cursor: grabbing;
}
.wp-viewport:focus-visible {
  outline: 2px solid var(--accent, #6db2ff);
  outline-offset: 3px;
}
.wp-highlight {
  position: absolute;
  left: 10px;
  right: 10px;
  top: 50%;
  height: var(--wp-item-h, 40px);
  transform: translateY(-50%);
  border-top: 1px solid color-mix(in srgb, var(--accent, #6db2ff) 45%, transparent);
  border-bottom: 1px solid color-mix(in srgb, var(--accent, #6db2ff) 45%, transparent);
  background: var(--accent-dim, rgba(109, 178, 255, 0.14));
  border-radius: 8px;
  pointer-events: none;
  z-index: 1;
}
.wp-drum {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
  z-index: 2;
}
.wp-item {
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  height: var(--wp-item-h, 40px);
  margin-top: calc(var(--wp-item-h, 40px) * -0.5);
  border: 0;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 16px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: var(--text-dim, #a7b1bd);
  cursor: pointer;
  backface-visibility: hidden;
  padding: 0;
}
.wp-item.is-active {
  font-weight: 700;
  color: var(--text, #e9edf3);
}
.wp-item-sub {
  font-size: 11px;
  font-weight: 500;
  color: var(--text-faint, #8b96a3);
}
.wp-item.is-active .wp-item-sub {
  color: var(--accent, #6db2ff);
}
.wp-mask {
  position: absolute;
  left: 0;
  right: 0;
  pointer-events: none;
  z-index: 3;
}
.wp-mask-top {
  top: 0;
  background: linear-gradient(
    to bottom,
    color-mix(in srgb, var(--surface, #161b23) calc(var(--wp-mask-opacity, 0.8) * 100%), transparent) 12%,
    transparent 100%
  );
}
.wp-mask-bottom {
  bottom: 0;
  background: linear-gradient(
    to top,
    color-mix(in srgb, var(--surface, #161b23) calc(var(--wp-mask-opacity, 0.8) * 100%), transparent) 12%,
    transparent 100%
  );
}
.wp-meta {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  font-size: 11px;
  color: var(--text-dim, #a7b1bd);
}
.wp-chip {
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--surface-2, #1d232d);
  border: 1px solid var(--border, #2b323d);
  font-variant-numeric: tabular-nums;
}
.wp-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  margin: 0;
  font-size: 11px;
  color: var(--text-faint, #8b96a3);
}
@media (prefers-reduced-motion: reduce) {
  .wp-viewport {
    perspective: none;
  }
  .wp-drum {
    transform-style: flat;
  }
}
`;function k(w,u){return(w%u+u)%u}function v(w,u,y){return Math.max(u,Math.min(y,w))}function se(){const[w,u]=o.useState(!1);return o.useEffect(()=>{if(typeof window>"u"||!window.matchMedia)return;const y=window.matchMedia("(prefers-reduced-motion: reduce)"),p=()=>u(y.matches);return p(),y.addEventListener("change",p),()=>y.removeEventListener("change",p)},[]),w}function me({entryId:w,schema:u,locale:y}){const p=ae(y),m=re(w,u),[j,K]=o.useState(()=>Number(m.get("itemHeight"))),[z,V]=o.useState(()=>Number(m.get("visibleRows"))),[I,G]=o.useState(()=>Number(m.get("minuteStep"))),[s,X]=o.useState(()=>String(m.get("loop"))==="on"),l=se(),P=o.useMemo(()=>{const e=[];for(let t=0;t<60;t+=I)e.push(t);return e},[I]),r=P.length,[D,f]=o.useState(()=>P.length>1?1:0),h=o.useRef(D);h.current=D;const F=o.useRef(null),x=o.useRef(null),T=o.useRef({active:!1,pointerId:-1,startY:0,lastY:0,lastTime:0,velocity:0,moved:!1}),b=o.useCallback(()=>{x.current!==null&&(cancelAnimationFrame(x.current),x.current=null)},[]);o.useEffect(()=>m.subscribe(()=>{K(Number(m.get("itemHeight"))),V(Number(m.get("visibleRows"))),G(Number(m.get("minuteStep"))),X(String(m.get("loop"))==="on")}),[m]),o.useEffect(()=>{b(),f(e=>{const t=Math.round(e);return s?k(t,r):v(t,0,r-1)})},[r,s,b]),o.useEffect(()=>b,[b]);const g=o.useCallback((e,t=220)=>{b();const n=s?e:v(e,0,r-1);if(l||t<=0){f(s?k(Math.round(n),r):v(Math.round(n),0,r-1));return}const i=h.current,d=n-i;if(Math.abs(d)<.001){f(s?k(Math.round(n),r):v(Math.round(n),0,r-1));return}const M=performance.now(),c=N=>{const $=Math.min(1,(N-M)/t),C=1-Math.pow(1-$,3),E=i+d*C;f(E),$<1?x.current=requestAnimationFrame(c):(x.current=null,f(s?k(Math.round(n),r):v(Math.round(n),0,r-1)))};x.current=requestAnimationFrame(c)},[r,s,l,b]),Z=o.useCallback(e=>{b();const t=h.current;if(l||Math.abs(e)<.0015){g(Math.round(t),l?0:180);return}const n=t+e*H,i=s?Math.round(n):v(Math.round(n),0,r-1),d=i-t;if(Math.abs(d)<.01){f(s?k(i,r):i);return}const M=performance.now(),c=N=>{const $=N-M,C=Math.exp(-$/H),E=i-d*C;if(Math.abs(i-E)<.008||$>H*4.5){x.current=null,f(s?k(i,r):i);return}f(E),x.current=requestAnimationFrame(c)};x.current=requestAnimationFrame(c)},[g,r,s,l,b]),S=o.useCallback(e=>{const t=Math.round(h.current),n=s?t+e:v(t+e,0,r-1);g(n,l?0:170)},[g,r,s,l]),J=e=>{e.button!==0&&e.pointerType==="mouse"||(b(),e.currentTarget.focus(),e.currentTarget.setPointerCapture(e.pointerId),T.current={active:!0,pointerId:e.pointerId,startY:e.clientY,lastY:e.clientY,lastTime:performance.now(),velocity:0,moved:!1})},O=e=>{const t=T.current;if(!t.active||t.pointerId!==e.pointerId)return;const n=performance.now(),i=e.clientY-t.lastY;Math.abs(e.clientY-t.startY)>4&&(t.moved=!0);const d=Math.max(1,n-t.lastTime),M=-i/j;let c=h.current+M;s||(c<0&&(c=c*.35),c>r-1&&(c=r-1+(c-(r-1))*.35));const N=M/d;t.velocity=t.velocity*.55+N*.45,t.lastY=e.clientY,t.lastTime=n,f(c)},L=e=>{const t=T.current;if(!(!t.active||t.pointerId!==e.pointerId)){if(t.active=!1,e.currentTarget.hasPointerCapture(e.pointerId)&&e.currentTarget.releasePointerCapture(e.pointerId),!t.moved){const n=e.currentTarget.getBoundingClientRect(),i=n.top+n.height/2,d=Math.round((e.clientY-i)/j);d!==0?g(Math.round(h.current)+d,l?0:190):Math.abs(h.current-Math.round(h.current))>.001&&g(Math.round(h.current),l?0:140);return}Z(t.velocity)}};o.useEffect(()=>{const e=F.current;if(!e)return;const t=n=>{n.preventDefault();const i=n.deltaY>0?1:-1;S(i)};return e.addEventListener("wheel",t,{passive:!1}),()=>e.removeEventListener("wheel",t)},[S]);const Q=e=>{switch(e.key){case"ArrowUp":case"ArrowRight":e.preventDefault(),S(1);break;case"ArrowDown":case"ArrowLeft":e.preventDefault(),S(-1);break;case"PageUp":e.preventDefault(),S(3);break;case"PageDown":e.preventDefault(),S(-3);break;case"Home":e.preventDefault(),g(0,l?0:180);break;case"End":e.preventDefault(),g(r-1,l?0:180);break}},R=s?k(Math.round(D),r):v(Math.round(D),0,r-1),ee=P[R]??0,Y=String(ee).padStart(2,"0"),U=j/(2*Math.tan(B/2*Math.PI/180)),A=Math.floor(z/2)+1,te=Math.round(D),q=j*z,W=Math.max(j*.75,(q-j)/2),_=[];for(let e=-A;e<=A;e+=1){const t=te+e;if(!s&&(t<0||t>=r))continue;const n=s?k(t,r):t;_.push({virtualIdx:t,optionIdx:n,offset:t-D})}return a.jsxs(ne,{entryId:w,schema:u,children:[a.jsxs("div",{className:"wp-stage",children:[a.jsxs("div",{className:"wp-header",children:[a.jsx("p",{className:"wp-title",children:p("提醒分钟 Minute Wheel","Minute Wheel")}),a.jsxs("output",{className:"wp-readout","aria-live":"polite",children:["00:",Y]})]}),a.jsx("div",{className:"wp-frame",children:a.jsxs("div",{ref:F,className:"wp-viewport",style:{height:`${q}px`},role:"slider",tabIndex:0,"aria-label":p("分钟拾取轮 Minute wheel picker","Minute wheel picker"),"aria-orientation":"vertical","aria-valuemin":0,"aria-valuemax":r-1,"aria-valuenow":R,"aria-valuetext":p(`${Y} 分 · 第 ${R+1}/${r} 档 (${Y} min, stop ${R+1} of ${r})`,`${Y} min · stop ${R+1} of ${r}`),onPointerDown:J,onPointerMove:O,onPointerUp:L,onPointerCancel:L,onKeyDown:Q,children:[a.jsx("div",{className:"wp-highlight","aria-hidden":"true"}),a.jsx("div",{className:"wp-drum","aria-hidden":"true",children:_.map(({virtualIdx:e,optionIdx:t,offset:n})=>{const i=-n*B,d=Math.abs(n)<.5,M=v(1-Math.abs(n)/(A+.4),.12,1),c=l?`translateY(${n*j}px)`:`rotateX(${i.toFixed(2)}deg) translateZ(${U.toFixed(2)}px)`,N=String(P[t]??0).padStart(2,"0");return a.jsxs("div",{className:`wp-item${d?" is-active":""}`,style:{transform:c,opacity:M},children:[a.jsx("span",{children:N}),a.jsx("span",{className:"wp-item-sub",children:p("分 min","min")})]},e)})}),a.jsx("div",{className:"wp-mask wp-mask-top",style:{height:`${W}px`},"aria-hidden":"true"}),a.jsx("div",{className:"wp-mask wp-mask-bottom",style:{height:`${W}px`},"aria-hidden":"true"})]})}),a.jsxs("div",{className:"wp-meta",children:[a.jsxs("span",{className:"wp-chip",children:["R = ",U.toFixed(1),"px"]}),a.jsx("span",{className:"wp-chip",children:p(`${r} 档 · ${I}m`,`${r} stops · ${I}m`)}),a.jsx("span",{className:"wp-chip",children:s?p("循环 Loop","Loop"):p("限位 Clamp","Clamp")}),l&&a.jsx("span",{className:"wp-chip",children:p("RM 平面降级","RM flattened")})]})]}),a.jsx("style",{children:oe}),a.jsx("p",{className:"wp-hint",children:p("拖拽甩动 / 滚轮 / 点击邻项 · 键盘 ↑↓←→ 步进 · PgUp/Dn ±3 · Home/End","Drag to fling / wheel / click a neighbour · arrow keys step · PgUp/Dn ±3 · Home/End")})]})}export{me as default};
