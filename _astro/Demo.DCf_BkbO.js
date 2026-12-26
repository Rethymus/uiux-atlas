import{j as a}from"./jsx-runtime.D_zvdyIk.js";import{r as o}from"./index.DLkBFFtG.js";import{g as tt}from"./color.wuk2HjYX.js";import{D as et}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const _=20,$=325,rt=`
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
`;function k(w,m){return(w%m+m)%m}function v(w,m,c){return Math.max(m,Math.min(c,w))}function nt(){const[w,m]=o.useState(!1);return o.useEffect(()=>{if(typeof window>"u"||!window.matchMedia)return;const c=window.matchMedia("(prefers-reduced-motion: reduce)"),d=()=>m(c.matches);return d(),c.addEventListener("change",d),()=>c.removeEventListener("change",d)},[]),w}function lt({entryId:w,schema:m}){const c=tt(w,m),[d,B]=o.useState(()=>Number(c.get("itemHeight"))),[C,K]=o.useState(()=>Number(c.get("visibleRows"))),[Y,V]=o.useState(()=>Number(c.get("minuteStep"))),[s,W]=o.useState(()=>String(c.get("loop"))==="on"),l=nt(),D=o.useMemo(()=>{const t=[];for(let e=0;e<60;e+=Y)t.push(e);return t},[Y]),r=D.length,[j,f]=o.useState(()=>D.length>1?1:0),h=o.useRef(j);h.current=j;const z=o.useRef(null),x=o.useRef(null),P=o.useRef({active:!1,pointerId:-1,startY:0,lastY:0,lastTime:0,velocity:0,moved:!1}),b=o.useCallback(()=>{x.current!==null&&(cancelAnimationFrame(x.current),x.current=null)},[]);o.useEffect(()=>c.subscribe(()=>{B(Number(c.get("itemHeight"))),K(Number(c.get("visibleRows"))),V(Number(c.get("minuteStep"))),W(String(c.get("loop"))==="on")}),[c]),o.useEffect(()=>{b(),f(t=>{const e=Math.round(t);return s?k(e,r):v(e,0,r-1)})},[r,s,b]),o.useEffect(()=>b,[b]);const g=o.useCallback((t,e=220)=>{b();const n=s?t:v(t,0,r-1);if(l||e<=0){f(s?k(Math.round(n),r):v(Math.round(n),0,r-1));return}const i=h.current,u=n-i;if(Math.abs(u)<.001){f(s?k(Math.round(n),r):v(Math.round(n),0,r-1));return}const M=performance.now(),p=y=>{const S=Math.min(1,(y-M)/e),A=1-Math.pow(1-S,3),R=i+u*A;f(R),S<1?x.current=requestAnimationFrame(p):(x.current=null,f(s?k(Math.round(n),r):v(Math.round(n),0,r-1)))};x.current=requestAnimationFrame(p)},[r,s,l,b]),G=o.useCallback(t=>{b();const e=h.current;if(l||Math.abs(t)<.0015){g(Math.round(e),l?0:180);return}const n=e+t*$,i=s?Math.round(n):v(Math.round(n),0,r-1),u=i-e;if(Math.abs(u)<.01){f(s?k(i,r):i);return}const M=performance.now(),p=y=>{const S=y-M,A=Math.exp(-S/$),R=i-u*A;if(Math.abs(i-R)<.008||S>$*4.5){x.current=null,f(s?k(i,r):i);return}f(R),x.current=requestAnimationFrame(p)};x.current=requestAnimationFrame(p)},[g,r,s,l,b]),N=o.useCallback(t=>{const e=Math.round(h.current),n=s?e+t:v(e+t,0,r-1);g(n,l?0:170)},[g,r,s,l]),X=t=>{t.button!==0&&t.pointerType==="mouse"||(b(),t.currentTarget.focus(),t.currentTarget.setPointerCapture(t.pointerId),P.current={active:!0,pointerId:t.pointerId,startY:t.clientY,lastY:t.clientY,lastTime:performance.now(),velocity:0,moved:!1})},Z=t=>{const e=P.current;if(!e.active||e.pointerId!==t.pointerId)return;const n=performance.now(),i=t.clientY-e.lastY;Math.abs(t.clientY-e.startY)>4&&(e.moved=!0);const u=Math.max(1,n-e.lastTime),M=-i/d;let p=h.current+M;s||(p<0&&(p=p*.35),p>r-1&&(p=r-1+(p-(r-1))*.35));const y=M/u;e.velocity=e.velocity*.55+y*.45,e.lastY=t.clientY,e.lastTime=n,f(p)},H=t=>{const e=P.current;if(!(!e.active||e.pointerId!==t.pointerId)){if(e.active=!1,t.currentTarget.hasPointerCapture(t.pointerId)&&t.currentTarget.releasePointerCapture(t.pointerId),!e.moved){const n=t.currentTarget.getBoundingClientRect(),i=n.top+n.height/2,u=Math.round((t.clientY-i)/d);u!==0?g(Math.round(h.current)+u,l?0:190):Math.abs(h.current-Math.round(h.current))>.001&&g(Math.round(h.current),l?0:140);return}G(e.velocity)}};o.useEffect(()=>{const t=z.current;if(!t)return;const e=n=>{n.preventDefault();const i=n.deltaY>0?1:-1;N(i)};return t.addEventListener("wheel",e,{passive:!1}),()=>t.removeEventListener("wheel",e)},[N]);const J=t=>{switch(t.key){case"ArrowUp":case"ArrowRight":t.preventDefault(),N(1);break;case"ArrowDown":case"ArrowLeft":t.preventDefault(),N(-1);break;case"PageUp":t.preventDefault(),N(3);break;case"PageDown":t.preventDefault(),N(-3);break;case"Home":t.preventDefault(),g(0,l?0:180);break;case"End":t.preventDefault(),g(r-1,l?0:180);break}},I=s?k(Math.round(j),r):v(Math.round(j),0,r-1),O=D[I]??0,E=String(O).padStart(2,"0"),F=d/(2*Math.tan(_/2*Math.PI/180)),T=Math.floor(C/2)+1,Q=Math.round(j),L=d*C,q=Math.max(d*.75,(L-d)/2),U=[];for(let t=-T;t<=T;t+=1){const e=Q+t;if(!s&&(e<0||e>=r))continue;const n=s?k(e,r):e;U.push({virtualIdx:e,optionIdx:n,offset:e-j})}return a.jsxs(et,{entryId:w,schema:m,children:[a.jsxs("div",{className:"wp-stage",children:[a.jsxs("div",{className:"wp-header",children:[a.jsx("p",{className:"wp-title",children:"提醒分钟 Minute Wheel"}),a.jsxs("output",{className:"wp-readout","aria-live":"polite",children:["00:",E]})]}),a.jsx("div",{className:"wp-frame",children:a.jsxs("div",{ref:z,className:"wp-viewport",style:{height:`${L}px`},role:"slider",tabIndex:0,"aria-label":"分钟拾取轮 Minute wheel picker","aria-orientation":"vertical","aria-valuemin":0,"aria-valuemax":r-1,"aria-valuenow":I,"aria-valuetext":`${E} 分 · 第 ${I+1}/${r} 档 (${E} min, stop ${I+1} of ${r})`,onPointerDown:X,onPointerMove:Z,onPointerUp:H,onPointerCancel:H,onKeyDown:J,children:[a.jsx("div",{className:"wp-highlight","aria-hidden":"true"}),a.jsx("div",{className:"wp-drum","aria-hidden":"true",children:U.map(({virtualIdx:t,optionIdx:e,offset:n})=>{const i=-n*_,u=Math.abs(n)<.5,M=v(1-Math.abs(n)/(T+.4),.12,1),p=l?`translateY(${n*d}px)`:`rotateX(${i.toFixed(2)}deg) translateZ(${F.toFixed(2)}px)`,y=String(D[e]??0).padStart(2,"0");return a.jsxs("div",{className:`wp-item${u?" is-active":""}`,style:{transform:p,opacity:M},children:[a.jsx("span",{children:y}),a.jsx("span",{className:"wp-item-sub",children:"分 min"})]},t)})}),a.jsx("div",{className:"wp-mask wp-mask-top",style:{height:`${q}px`},"aria-hidden":"true"}),a.jsx("div",{className:"wp-mask wp-mask-bottom",style:{height:`${q}px`},"aria-hidden":"true"})]})}),a.jsxs("div",{className:"wp-meta",children:[a.jsxs("span",{className:"wp-chip",children:["R = ",F.toFixed(1),"px"]}),a.jsxs("span",{className:"wp-chip",children:[r," 档 · ",Y,"m"]}),a.jsx("span",{className:"wp-chip",children:s?"循环 Loop":"限位 Clamp"}),l&&a.jsx("span",{className:"wp-chip",children:"RM 平面降级"})]})]}),a.jsx("style",{children:rt}),a.jsx("p",{className:"wp-hint",children:"拖拽甩动 / 滚轮 / 点击邻项 · 键盘 ↑↓←→ 步进 · PgUp/Dn ±3 · Home/End"})]})}export{lt as default};
