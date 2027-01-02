import{j as n}from"./jsx-runtime.D_zvdyIk.js";import{r}from"./index.DLkBFFtG.js";import{g as T}from"./color.wuk2HjYX.js";import{D as $,d as z}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const D=`
.mg-stage { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 12px; padding: 18px 20px; overflow: hidden; }
.mg-field {
  flex: 1;
  min-height: 0;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px dashed var(--border);
  border-radius: 14px;
  background: color-mix(in srgb, var(--surface) 55%, transparent);
  overflow: hidden;
}
.mg-btn {
  width: 132px;
  height: 132px;
  border: 0;
  border-radius: 50%;
  background: radial-gradient(circle at 32% 28%, oklch(0.78 0.12 250), oklch(0.56 0.17 262) 62%, oklch(0.46 0.16 268));
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.03em;
  cursor: pointer;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.25);
  will-change: translate;
}
.mg-btn:hover { box-shadow: 0 10px 28px rgba(0, 0, 0, 0.32); }
.mg-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
.mg-btn:active { filter: brightness(0.92); }
.mg-readout { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; font-size: 12px; color: var(--text-dim); }
.mg-chip {
  padding: 2px 10px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface);
  font-variant-numeric: tabular-nums;
}
.mg-chip-accent { border-color: var(--accent); color: var(--accent); }
.mg-chip-warn { border-color: oklch(0.65 0.16 60); color: var(--warn); } /* 站内警告 token 两套主题都达标(V25) */
.mg-hint { margin: 0; font-size: 12px; color: var(--text-faint); line-height: 1.5; }
/* 降级双保险(补研 12§5 CSS 片段) */
@media (prefers-reduced-motion: reduce), (hover: none) {
  .mg-btn { translate: none !important; }
}
`;function I({entryId:w,schema:R,locale:N}){const a=z(N),d=T(w,R),j=()=>({radius:d.get("radius"),lerp:d.get("lerp"),mode:d.get("mode")}),[u,k]=r.useState(j),[l,S]=r.useState(!1),[v,C]=r.useState(!1),L=r.useRef(null),x=r.useRef(null),o=r.useRef(null),f=r.useRef(null),h=r.useRef({x:0,y:0}),M=r.useRef({x:0,y:0}),g=r.useRef(0),b=r.useRef(!1),p=r.useRef(u);p.current=u;const F=r.useRef(l);F.current=l;const y=r.useRef(()=>{});r.useEffect(()=>d.subscribe(()=>{k(j())}),[d]),r.useEffect(()=>{const s=window.matchMedia("(prefers-reduced-motion: reduce)"),t=window.matchMedia("(hover: none)"),e=()=>{S(s.matches),C(t.matches)};return e(),s.addEventListener("change",e),t.addEventListener("change",e),()=>{s.removeEventListener("change",e),t.removeEventListener("change",e)}},[]);const c=u.mode==="magnet"&&!l&&!v;y.current=()=>{const s=p.current.lerp,t=M.current,e=h.current;t.x+=(e.x-t.x)*s,t.y+=(e.y-t.y)*s;const i=x.current;i&&(i.style.translate=`${t.x.toFixed(2)}px ${t.y.toFixed(2)}px`),o.current&&(o.current.textContent=`${Math.round(t.x)}, ${Math.round(t.y)} px`);const m=Math.abs(e.x)<.2&&Math.abs(e.y)<.2&&Math.abs(t.x-e.x)<.2&&Math.abs(t.y-e.y)<.2;if(f.current&&(f.current.textContent=m?a("回位 released","Released"):a("吸住 attracted","Attracted")),m&&e.x===0&&e.y===0){t.x=0,t.y=0,i&&(i.style.translate="0px 0px"),o.current&&(o.current.textContent="0, 0 px"),b.current=!1;return}g.current=requestAnimationFrame(()=>y.current())};const E=()=>{b.current||(b.current=!0,g.current=requestAnimationFrame(()=>y.current()))};r.useEffect(()=>{if(c)return;cancelAnimationFrame(g.current),b.current=!1,h.current={x:0,y:0},M.current={x:0,y:0};const s=x.current;s&&(s.style.translate="0px 0px"),o.current&&(o.current.textContent="0, 0 px"),f.current&&(f.current.textContent=a("关闭 off","Off"))},[c]),r.useEffect(()=>()=>cancelAnimationFrame(g.current),[]);const O=s=>{if(!c||s.pointerType==="touch")return;const t=x.current;if(!t)return;const e=t.getBoundingClientRect(),i=s.clientX-(e.left+e.width/2),m=s.clientY-(e.top+e.height/2),q=Math.hypot(i,m),P=Math.max(e.width,e.height)/2/(1-p.current.radius);q<P?h.current={x:i*p.current.radius,y:m*p.current.radius}:h.current={x:0,y:0},E()},A=()=>{h.current={x:0,y:0},c&&E()};return n.jsxs($,{entryId:w,schema:R,children:[n.jsxs("div",{className:"mg-stage",children:[n.jsx("div",{className:"mg-field",ref:L,onPointerMove:O,onPointerLeave:A,"data-plain":!c||void 0,children:n.jsx("button",{type:"button",className:"mg-btn",ref:x,children:a("磁吸 Magnetic","Magnetic")})}),n.jsxs("div",{className:"mg-readout",children:[n.jsxs("span",{className:"mg-chip",children:[a("偏移 offset","Offset")," ",n.jsx("span",{ref:o,children:"0, 0 px"})]}),n.jsxs("span",{className:"mg-chip",children:[a("状态 state","State")," ",n.jsx("span",{ref:f,children:c?a("待命 idle","Idle"):a("关闭 off","Off")})]}),n.jsxs("span",{className:"mg-chip",children:["radius ",u.radius," · lerp ",u.lerp]}),l&&n.jsx("span",{className:"mg-chip mg-chip-warn",children:a("prefers-reduced-motion: 磁吸关闭 / magnetism off","prefers-reduced-motion: magnetism off")}),v&&n.jsx("span",{className:"mg-chip mg-chip-warn",children:a("(hover: none) 触屏直出普通 hover / touch degrades","(hover: none) touch gets the plain hover")}),!c&&!l&&!v&&n.jsx("span",{className:"mg-chip mg-chip-accent",children:a("mode=plain:降级形态预览 / degraded preview","mode=plain: degraded preview")})]}),n.jsx("p",{className:"mg-hint",children:a("用鼠标在虚线框内移动:按钮在吸引半径内按 radius 比例被吸向指针,离开即 lerp 回位。触屏与 reduced-motion 用户看到的就是 plain 形态——炫技不伤人 / move the mouse inside the dashed field: inside the attraction radius the button leans toward the pointer by the radius factor, then lerps back on exit; touch and reduced-motion users simply get the plain hover — flourish without harm.","Move the mouse inside the dashed field: inside the attraction radius the button leans toward the pointer by the radius factor, then lerps back on exit; touch and reduced-motion users simply get the plain hover — flourish without harm.")})]}),n.jsx("style",{children:D})]})}export{I as default};
