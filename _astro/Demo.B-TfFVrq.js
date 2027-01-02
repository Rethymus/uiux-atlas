import{j as n}from"./jsx-runtime.D_zvdyIk.js";import{r as t}from"./index.DLkBFFtG.js";import{m as O}from"./react.B-ZMyTXB.js";import{g as W}from"./color.wuk2HjYX.js";import{D as P,d as V}from"./DemoStage.Dx5wmvI7.js";import{u as I}from"./use-reduced-motion.p3D3Z0_d.js";import{u as K,a as U}from"./index.D2pAevM6.js";import{u as _}from"./use-motion-value-event.BzwpVzzV.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const d=34,D=10,G=6,X=.3,k=(b,v,w)=>Math.min(w,Math.max(v,b)),q=`
.ms-stage { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: center; gap: 14px; padding: 20px; }
.ms-track {
  position: relative;
  height: 64px;
  border-radius: 14px;
  background: color-mix(in srgb, var(--border) 30%, transparent);
  cursor: pointer;
  user-select: none;
  touch-action: manipulation;
}
.ms-wall {
  position: absolute;
  top: 4px;
  bottom: 4px;
  width: ${D}px;
  border-radius: 5px;
  background: linear-gradient(180deg, oklch(0.55 0.14 250), oklch(0.45 0.14 250));
}
.ms-wall-l { left: 0; }
.ms-wall-r { right: 0; }
.ms-ball {
  position: absolute;
  top: 50%;
  left: 50%;
  width: ${d}px;
  height: ${d}px;
  margin: -${d/2}px 0 0 -${d/2}px;
  border-radius: 50%;
  background: radial-gradient(circle at 32% 28%, oklch(0.85 0.12 85), oklch(0.62 0.2 40) 58%, oklch(0.48 0.19 30));
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.35);
  pointer-events: none;
}
.ms-readout { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; font-size: 12px; color: var(--text-dim); }
.ms-chip {
  padding: 2px 10px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface);
  font-variant-numeric: tabular-nums;
}
.ms-hint { font-size: 12px; color: var(--text-faint); line-height: 1.5; }
.ms-track:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
`;function oe({entryId:b,schema:v,locale:w}){const g=V(w),u=W(b,v),T=()=>({mode:u.get("mode"),stiffness:u.get("stiffness"),damping:u.get("damping"),mass:u.get("mass"),bounce:u.get("bounce")}),[a,L]=t.useState(T),p=I()===!0,y=t.useRef(null),j=t.useRef(null),c=K(0),l=t.useRef(null),m=t.useRef(0),s=t.useRef(0),R=t.useRef(!0),A=t.useRef(!1),E=t.useRef(p);E.current=p;const $=t.useMemo(()=>a.mode==="durationBased"?{type:"spring",bounce:a.bounce,duration:X}:{type:"spring",stiffness:a.stiffness,damping:a.damping,mass:a.mass},[a]),z=t.useRef($);z.current=$,t.useEffect(()=>u.subscribe(()=>{L(T())}),[u]),t.useEffect(()=>(R.current=!0,()=>{R.current=!1,l.current?.stop()}),[]);const f=()=>{const e=y.current;return e?Math.max(10,e.clientWidth/2-D-G-d/2):0},h=e=>{if(!R.current)return;const r=s.current||f();s.current=r;const o=k(e,-r,r);m.current=o,l.current?.stop();const i=U(c,o,z.current);l.current=i,i.then(()=>{!R.current||E.current||l.current===i&&h(o>=0?-r:r)})};t.useEffect(()=>{if(s.current=f(),p){l.current?.stop(),c.jump(k(m.current,-s.current,s.current));return}if(!A.current){A.current=!0,c.jump(-s.current),h(s.current);return}h(m.current)},[a,p]),t.useEffect(()=>{const e=y.current;if(!e||typeof ResizeObserver>"u")return;const r=new ResizeObserver(o=>{if(o[0].contentRect.width<d+D*2)return;const i=s.current,x=f();if(x===i)return;s.current=x;const M=m.current,N=Math.abs(Math.abs(M)-i)<=.5?Math.sign(M||1)*x:k(M,-x,x);if(m.current=N,E.current){l.current?.stop(),c.jump(N);return}h(N)});return r.observe(e),()=>r.disconnect()},[]),_(c,"change",()=>{j.current&&(j.current.textContent=`${Math.round(Math.abs(c.getVelocity()))} px/s`)});const S=e=>{const r=y.current;if(!r)return;const o=r.getBoundingClientRect(),i=e.clientX-o.left-o.width/2;C(i)},C=e=>{const r=s.current||f(),o=k(e,-r,r);if(m.current=o,p){l.current?.stop(),c.jump(o);return}h(o)},B=e=>{e.key!=="Enter"&&e.key!==" "||(e.preventDefault(),C(m.current>=0?-(s.current||f()):s.current||f()))};return n.jsxs(P,{entryId:b,schema:v,children:[n.jsxs("div",{className:"ms-stage",children:[n.jsxs("div",{className:"ms-track",ref:y,onClick:S,onKeyDown:B,role:"button",tabIndex:0,"aria-label":g("弹簧目标:点击轨道改目标,回车弹向对侧墙 / spring target: click the lane to retarget, Enter bounces to the opposite wall","Spring target: click the lane to retarget; Enter bounces to the opposite wall"),children:[n.jsx("div",{className:"ms-wall ms-wall-l"}),n.jsx("div",{className:"ms-wall ms-wall-r"}),n.jsx(O.div,{className:"ms-ball",style:{x:c}})]}),n.jsxs("div",{className:"ms-readout",children:[n.jsxs("span",{className:"ms-chip",children:["|velocity| ",n.jsx("span",{ref:j,children:"0 px/s"})]}),n.jsx("span",{className:"ms-chip",children:a.mode==="physics"?g("打断后续接当前速度 / resumes from current velocity","resumes from current velocity"):g("打断后速度归零重启 / velocity resets on interrupt","velocity resets on interrupt")}),p&&n.jsx("span",{className:"ms-chip",children:g("reduced-motion: 直出终态 / final state only","reduced-motion: final state only")})]}),n.jsx("p",{className:"ms-hint",children:g("点击轨道任意位置改目标 / click anywhere on the lane to retarget。 文档标注默认 stiffness=1 + damping=10 为强过阻尼、近乎冻结——把 stiffness 拖到约 150 感受经典弹簧;The doc-annotated stiffness=1 is heavily overdamped — raise it to ~150.","Click anywhere on the lane to retarget. The doc-annotated default stiffness=1 + damping=10 is heavily overdamped, nearly frozen — raise stiffness to ~150 for a classic spring.")})]}),n.jsx("style",{children:q})]})}export{oe as default};
