import{j as n}from"./jsx-runtime.D_zvdyIk.js";import{r}from"./index.DLkBFFtG.js";import{g as te}from"./color.wuk2HjYX.js";import{D as re,d as ne}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const se=1500,z=.25,oe=.5,ae=.5,ce=8e3,F=(a,i)=>Math.min(i,Math.max(-i,a)),L=(a,i)=>{const l=i/(2*Math.sqrt(a)),o=l<1?Math.exp(-Math.PI*l/Math.sqrt(1-l*l))*100:0;return{zeta:Math.round(l*1e3)/1e3,overshoot:Math.round(o*10)/10}},ie=a=>`
.hc-stage { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 12px; padding: 20px; overflow: hidden; }
.hc-lane {
  position: relative;
  flex: 1;
  min-height: 64px;
  border-radius: 14px;
  background: color-mix(in srgb, var(--border) 30%, transparent);
  cursor: grab;
  user-select: none;
  touch-action: none;
}
.hc-lane:active { cursor: grabbing; }
.hc-lane:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.hc-marker {
  position: absolute;
  top: 6px;
  bottom: 6px;
  left: 50%;
  width: 0;
  border-left: 2px dashed var(--accent);
  opacity: 0.85;
  pointer-events: none;
}
.hc-marker::after {
  content: "${a}";
  position: absolute;
  top: -20px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 10px;
  white-space: nowrap;
  color: var(--accent);
}
.hc-puck {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 48px;
  height: 48px;
  margin: -24px 0 0 -24px;
  border-radius: 12px;
  background: linear-gradient(135deg, oklch(0.72 0.13 250), oklch(0.5 0.15 262));
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.3);
  pointer-events: none;
}
.hc-readout { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; font-size: 12px; color: var(--text-dim); }
.hc-chip {
  padding: 2px 10px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface);
  font-variant-numeric: tabular-nums;
}
.hc-chip-warn { border-color: oklch(0.65 0.16 60); color: oklch(0.55 0.14 60); }
.hc-actions { display: flex; align-items: center; gap: 10px; }
.hc-btn {
  border: 1px solid var(--border);
  border-radius: 999px;
  padding: 7px 18px;
  font-size: 13px;
  cursor: pointer;
  color: var(--text);
  background: transparent;
}
.hc-btn:hover { border-color: var(--accent); color: var(--accent); }
.hc-hint { margin: 0; font-size: 12px; color: var(--text-faint); line-height: 1.5; }
`;function me({entryId:a,schema:i,locale:l}){const o=ne(l),_=ie(o("目标 target","target")),f=te(a,i),I=()=>({stiffness:f.get("stiffness"),damping:f.get("damping"),handoff:f.get("handoff")}),[g,q]=r.useState(I),[w,V]=r.useState(!1),[K,O]=r.useState(()=>L(g.stiffness,g.damping)),[d,y]=r.useState(null),S=r.useRef(null),$=r.useRef(null),M=r.useRef(null),c=r.useRef(0),s=r.useRef(0),p=r.useRef(0),u=r.useRef(null),Z=r.useRef(0),v=r.useRef(g);v.current=g;const N=r.useRef(w);N.current=w;const P=r.useRef(1);r.useEffect(()=>f.subscribe(()=>{const e=I();q(e),O(L(e.stiffness,e.damping))}),[f]),r.useEffect(()=>{const e=window.matchMedia("(prefers-reduced-motion: reduce)"),t=()=>V(e.matches);return t(),e.addEventListener("change",t),()=>e.removeEventListener("change",t)},[]),r.useEffect(()=>()=>cancelAnimationFrame(p.current),[]);const G=()=>{const e=S.current;return e?Math.max(20,e.clientWidth/2-8-24):0},b=()=>{const e=$.current;e&&(e.style.transform=`translate3d(${c.current}px, 0, 0)`),M.current&&(M.current.textContent=`${Math.round(Math.abs(s.current))} px/s`)},D=e=>{cancelAnimationFrame(p.current);const t=v.current.handoff==="on";if(y({v:Math.round(Math.abs(e)),inherited:t}),N.current){c.current=0,s.current=0,b();return}s.current=t?e:0;const E=v.current.stiffness,h=v.current.damping,m=performance.now();let x=m;const R=j=>{const C=Math.min((j-x)/1e3,.03333333333333333);x=j;const J=-E*c.current-h*s.current;s.current+=J*C,c.current+=s.current*C,b();const Q=Math.abs(s.current)<oe&&Math.abs(c.current)<ae,ee=j-m>ce;!Q&&!ee?p.current=requestAnimationFrame(R):(c.current=0,s.current=0,b())};p.current=requestAnimationFrame(R)},T=()=>{const e=F(s.current,4e3);D(e)},U=e=>{cancelAnimationFrame(p.current),y(null),s.current=0,u.current={pointerId:e.pointerId,startX:e.clientX,startVal:c.current,lastX:e.clientX,lastT:performance.now()},e.currentTarget.setPointerCapture(e.pointerId)},W=e=>{const t=u.current;if(!t||t.pointerId!==e.pointerId)return;const E=Z.current||G(),h=F(t.startVal+(e.clientX-t.startX),E),m=performance.now(),x=m-t.lastT;if(x>0){const R=(h-t.lastX)/x*1e3;s.current=s.current*(1-z)+R*z,t.lastX=h,t.lastT=m}c.current=h,b()},Y=e=>{const t=u.current;!t||t.pointerId!==e.pointerId||(u.current=null,e.currentTarget.hasPointerCapture(e.pointerId)&&e.currentTarget.releasePointerCapture(e.pointerId),T())},B=()=>{u.current&&(u.current=null,T())},X=()=>{const e=P.current;P.current=-e,y(null),D(se*e)},H=e=>{e.key!=="Enter"&&e.key!==" "||(e.preventDefault(),X())},{zeta:k,overshoot:A}=K;return n.jsxs(re,{entryId:a,schema:i,children:[n.jsxs("div",{className:"hc-stage",children:[n.jsxs("div",{className:"hc-lane",ref:S,onPointerDown:U,onPointerMove:W,onPointerUp:Y,onPointerCancel:B,onKeyDown:H,role:"button",tabIndex:0,"aria-label":o("接力轨道:按住拖拽跟手,松手交给弹簧;回车触发固定速度甩动 / handoff lane: drag to track, release to spring; Enter flicks","handoff lane: drag to track, release to spring; Enter flicks"),children:[n.jsx("div",{className:"hc-marker"}),n.jsx("div",{className:"hc-puck",ref:$})]}),n.jsxs("div",{className:"hc-readout",children:[n.jsxs("span",{className:"hc-chip",children:["|v| ",n.jsx("span",{ref:M,children:"0 px/s"})]}),n.jsx("span",{className:"hc-chip",children:o(`ζ ${k} · 预计过冲 ${k>=1?"0(过阻尼 / over-damped)":`≈${A}%`}`,`ζ ${k} · expected overshoot ${k>=1?"0 (over-damped)":`≈${A}%`}`)}),d&&n.jsx("span",{className:`hc-chip${d.inherited?"":" hc-chip-warn"}`,children:d.inherited?o(`释放 ${d.v} px/s → 速度已交接 / velocity handed over`,`released at ${d.v} px/s → velocity handed over`):o(`释放 ${d.v} px/s → 归零重启(反例)/ restarted from rest`,`released at ${d.v} px/s → restarted from rest (counter-example)`)}),w&&n.jsx("span",{className:"hc-chip",children:o("reduced-motion: 释放直出落点 / release lands directly","reduced-motion: release lands directly")})]}),n.jsx("div",{className:"hc-actions",children:n.jsx("button",{type:"button",className:"hc-btn",onClick:X,children:o("甩一下 Flick","Flick")})}),n.jsx("p",{className:"hc-hint",children:o("慢慢拖再松手:方块几乎原地归位;快甩再松手:速度一起交棒,弹簧带着惯性冲过头再收住。切 handoff=off 对照——同样的甩动,回程明显「没劲」,这就是 duration-based「从静止重启」的代价 / drag slowly and let go: the block settles in place; flick hard and release: the velocity hands over and the spring overshoots before settling. Switch handoff=off for the contrast — the same flick returns lifeless: the cost of restarting from rest.","Drag slowly and release: the block settles back in place; flick hard and release: the velocity hands over and the spring overshoots before settling. Switch handoff=off for the contrast — the same flick returns noticeably lifeless: the cost of restarting from rest.")})]}),n.jsx("style",{children:_})]})}export{me as default};
