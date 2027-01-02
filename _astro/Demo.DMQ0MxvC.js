import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as o}from"./index.DLkBFFtG.js";import{m as B}from"./react.B-ZMyTXB.js";import{g as G}from"./color.wuk2HjYX.js";import{D as U,d as Y}from"./DemoStage.Dx5wmvI7.js";import{u as _}from"./use-reduced-motion.p3D3Z0_d.js";import{u as q,a as z}from"./index.D2pAevM6.js";import{u as H}from"./use-motion-value-event.BzwpVzzV.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const f=40,I=10,J=6,Q=1500,w=(d,b,y)=>Math.min(y,Math.max(b,d)),Z=d=>`
.ig-stage { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: center; gap: 14px; padding: 20px; }
.ig-lane {
  position: relative;
  height: 72px;
  border-radius: 14px;
  background: color-mix(in srgb, var(--border) 30%, transparent);
  cursor: grab;
  user-select: none;
  touch-action: none;
}
.ig-lane:active { cursor: grabbing; }
.ig-lane:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.ig-wall {
  position: absolute;
  top: 4px;
  bottom: 4px;
  width: ${I}px;
  border-radius: 5px;
  background: linear-gradient(180deg, oklch(0.55 0.14 250), oklch(0.45 0.14 250));
}
.ig-wall-l { left: 0; }
.ig-wall-r { right: 0; }
.ig-marker {
  position: absolute;
  top: 8px;
  bottom: 8px;
  left: 50%;
  width: 0;
  border-left: 2px dashed var(--accent);
  opacity: 0.85;
  pointer-events: none;
}
.ig-marker::after {
  content: "${d}";
  position: absolute;
  top: -20px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 10px;
  white-space: nowrap;
  color: var(--accent);
}
.ig-ball {
  position: absolute;
  top: 50%;
  left: 50%;
  width: ${f}px;
  height: ${f}px;
  margin: -${f/2}px 0 0 -${f/2}px;
  border-radius: 50%;
  background: radial-gradient(circle at 32% 28%, oklch(0.85 0.12 85), oklch(0.62 0.2 40) 58%, oklch(0.48 0.19 30));
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.35);
  pointer-events: none;
}
.ig-readout { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; font-size: 12px; color: var(--text-dim); }
.ig-chip {
  padding: 2px 10px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface);
  font-variant-numeric: tabular-nums;
}
.ig-chip-warn { border-color: var(--accent); color: var(--accent); }
.ig-actions { display: flex; align-items: center; gap: 10px; }
.ig-btn {
  border: 1px solid var(--border);
  border-radius: 999px;
  padding: 7px 18px;
  font-size: 13px;
  cursor: pointer;
  color: var(--text);
  background: transparent;
}
.ig-btn:hover { border-color: var(--accent); color: var(--accent); }
.ig-hint { font-size: 12px; color: var(--text-faint); line-height: 1.5; }
`;function ue({entryId:d,schema:b,locale:y}){const c=Y(y),S=Z(c("落点 landing","landing")),h=G(d,b),P=()=>({power:h.get("power"),timeConstant:h.get("timeConstant")}),[k,X]=o.useState(P),[m,j]=o.useState(null),R=_()===!0,C=o.useRef(null),M=o.useRef(null),r=q(0),p=o.useRef(null),l=o.useRef(null),$=o.useRef(1),a=o.useRef(0),L=o.useRef(!1),u=o.useRef(k);u.current=k;const v=o.useRef(R);v.current=R,o.useEffect(()=>h.subscribe(()=>{X(P())}),[h]),o.useEffect(()=>()=>{p.current?.stop()},[]);const g=()=>{const e=C.current;return e?Math.max(20,e.clientWidth/2-I-J-f/2):0},N=(e,n)=>{const i=a.current||g(),s=e+u.current.power*n;return{x:w(s,-i,i),oob:Math.abs(s)>i}},E=()=>{const e=a.current||g(),n=r.get(),i=r.getVelocity();if(j(N(n,i)),p.current?.stop(),v.current){r.jump(N(n,i).x);return}p.current=z(r,0,{type:"inertia",power:u.current.power,timeConstant:u.current.timeConstant,min:-e,max:e,bounceStiffness:500,bounceDamping:10})},V=()=>{const e=a.current||g(),n=$.current;$.current=-n;const i=r.get(),s=Q*n;if(j(N(i,s)),p.current?.stop(),v.current){r.jump(w(i+u.current.power*s,-e,e));return}p.current=z(r,0,{type:"inertia",velocity:s,power:u.current.power,timeConstant:u.current.timeConstant,min:-e,max:e,bounceStiffness:500,bounceDamping:10})};o.useEffect(()=>{if(a.current=g(),!L.current){L.current=!0,r.jump(-a.current);return}!l.current&&!v.current&&E()},[k]),o.useEffect(()=>{const e=C.current;if(!e||typeof ResizeObserver>"u")return;const n=new ResizeObserver(i=>{if(i[0].contentRect.width<f+I*2)return;const s=a.current,x=g();if(x===s||l.current)return;a.current=x;const D=r.get(),W=Math.abs(Math.abs(D)-s)<=.5;r.jump(W?Math.sign(D||-1)*x:w(D,-x,x))});return n.observe(e),()=>n.disconnect()},[]),H(r,"change",()=>{M.current&&(M.current.textContent=`${Math.round(Math.abs(r.getVelocity()))} px/s`)});const T=e=>{p.current?.stop(),j(null),l.current={pointerId:e.pointerId,startX:e.clientX,startVal:r.get()},e.currentTarget.setPointerCapture(e.pointerId)},A=e=>{const n=l.current;if(!n||n.pointerId!==e.pointerId)return;const i=a.current||g();r.set(w(n.startVal+(e.clientX-n.startX),-i,i))},F=e=>{l.current?.pointerId===e.pointerId&&(l.current=null,e.currentTarget.hasPointerCapture(e.pointerId)&&e.currentTarget.releasePointerCapture(e.pointerId),E())},K=()=>{l.current=null,E()},O=e=>{e.key!=="Enter"&&e.key!==" "||(e.preventDefault(),V())};return t.jsxs(U,{entryId:d,schema:b,children:[t.jsxs("div",{className:"ig-stage",children:[t.jsxs("div",{className:"ig-lane",ref:C,onPointerDown:T,onPointerMove:A,onPointerUp:F,onPointerCancel:K,onKeyDown:O,role:"button",tabIndex:0,"aria-label":c("惯性轨道:按住拖拽跟手,松手惯性滑行;回车触发固定速度甩动 / inertia lane: drag to track the pointer, release to glide; Enter flicks with fixed velocity","inertia lane: drag to track the pointer, release to glide; Enter flicks with fixed velocity"),children:[t.jsx("div",{className:"ig-wall ig-wall-l"}),t.jsx("div",{className:"ig-wall ig-wall-r"}),m&&t.jsx("div",{className:"ig-marker",style:{transform:`translateX(${m.x}px)`}}),t.jsx(B.div,{className:"ig-ball",style:{x:r}})]}),t.jsxs("div",{className:"ig-readout",children:[t.jsxs("span",{className:"ig-chip",children:["|velocity| ",t.jsx("span",{ref:M,children:"0 px/s"})]}),m&&t.jsx("span",{className:`ig-chip${m.oob?" ig-chip-warn":""}`,children:m.oob?c("越界 → 边界弹簧拉回 / out of bounds → boundary spring","out of bounds → boundary spring"):c("落点在界内 / lands in bounds","lands in bounds")}),R&&t.jsx("span",{className:"ig-chip",children:c("reduced-motion: 释放直出落点 / release lands directly","reduced-motion: release lands directly")})]}),t.jsx("div",{className:"ig-actions",children:t.jsx("button",{type:"button",className:"ig-btn",onClick:V,children:c("甩一下 Flick","Flick")})}),t.jsx("p",{className:"ig-hint",children:c("按住球拖拽跟手,快速松手看惯性滑行;虚线是按「起点 + power × 释放速度」预测的落点,出界会被墙上的边界弹簧拉回 / drag the ball, release fast to glide; the dashed line is the predicted landing (origin + power × release velocity), out-of-bounds glides are caught by the wall's boundary spring.","Drag the ball, release fast to glide; the dashed line is the predicted landing (origin + power × release velocity), out-of-bounds glides are caught by the wall's boundary spring.")})]}),t.jsx("style",{children:S})]})}export{ue as default};
