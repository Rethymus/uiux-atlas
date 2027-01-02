import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as t}from"./index.DLkBFFtG.js";import{m as T}from"./react.B-ZMyTXB.js";import{D as I,d as B}from"./DemoStage.Dx5wmvI7.js";import{g as U}from"./color.wuk2HjYX.js";import{u as V}from"./use-reduced-motion.p3D3Z0_d.js";import{u as z,a as A}from"./index.D2pAevM6.js";import"./shareLink.m3Dz0cQV.js";import"./platform-capabilities.B_ZGtmfQ.js";const p=36,h=10,$=8,C={bouncy:.3,snappy:.15,smooth:0},L=.5,_=(u,d,b)=>Math.min(b,Math.max(d,u)),G=`
.ss-stage { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: center; gap: 10px; padding: 6px 4px; }
.ss-lane-label { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--text-dim); }
.ss-tag { padding: 1px 9px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); font-variant-numeric: tabular-nums; }
.ss-lane {
  position: relative; height: 56px; border-radius: 13px;
  background: color-mix(in srgb, var(--border) 30%, transparent);
  cursor: pointer; user-select: none; touch-action: manipulation;
}
.ss-lane:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.ss-end { position: absolute; top: 6px; bottom: 6px; width: ${h}px; border-radius: 5px; background: linear-gradient(180deg, oklch(0.55 0.14 250), oklch(0.45 0.14 250)); }
.ss-end-l { left: 0; } .ss-end-r { right: 0; }
.ss-ball {
  position: absolute; top: 50%; left: ${h+$}px; width: ${p}px; height: ${p}px; margin-top: -${p/2}px;
  border-radius: 50%;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.35);
  pointer-events: none;
}
.ss-ball-preset { background: radial-gradient(circle at 32% 28%, oklch(0.86 0.1 165), oklch(0.62 0.16 165) 60%, oklch(0.45 0.14 165)); }
.ss-ball-custom { background: radial-gradient(circle at 32% 28%, oklch(0.85 0.12 85), oklch(0.62 0.2 40) 58%, oklch(0.48 0.19 30)); }
.ss-footer { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 12px; color: var(--text-dim); }
.ss-launch {
  border: 1px solid var(--border); border-radius: 999px; padding: 5px 16px;
  font-size: 12px; cursor: pointer; background: var(--accent); color: var(--bg); border-color: transparent;
}
.ss-hint { font-size: 12px; color: var(--text-faint); line-height: 1.5; }
/* V27 窄屏档:场景改文档流,舞台随内容长高;读数标签行允许换行(长参数芯片伸出舞台) */
@media (max-width: 900px) {
  .ss-stage { position: static; width: 100%; padding: 12px; }
  .ss-lane-label { flex-wrap: wrap; }
}
`;function ee({entryId:u,schema:d,locale:b}){const i=B(b),l=U(u,d),P=()=>({response:l.get("response"),dampingFraction:l.get("dampingFraction"),preset:l.get("preset")}),[r,O]=t.useState(P),m=V()===!0,v=t.useRef(null),j=z(0),R=z(0),f=t.useRef(null),c=t.useRef(0),n=t.useRef(0),y=t.useRef(!0),M=t.useRef(!1),F=t.useRef(m);F.current=m;const x=t.useMemo(()=>{const s=(2*Math.PI/r.response)**2,a=4*Math.PI*r.dampingFraction/r.response;return{stiffness:s,damping:a}},[r.response,r.dampingFraction]),D=s=>s==="preset"?{type:"spring",duration:L,bounce:C[r.preset]??.15}:{type:"spring",stiffness:x.stiffness,damping:x.damping,mass:1},N=t.useRef(D);N.current=D,t.useEffect(()=>l.subscribe(()=>{O(P())}),[l]),t.useEffect(()=>(y.current=!0,()=>{y.current=!1,f.current?.stop()}),[]);const g=()=>{const s=v.current;return s?Math.max(20,s.clientWidth-h*2-$*2-p):0},k=s=>{if(!y.current)return;const a=n.current||g();n.current=a;const o=_(s,0,a);if(c.current=o,F.current){f.current?.stop(),j.jump(o),R.jump(o);return}f.current?.stop(),f.current=A(R,o,N.current("custom")),A(j,o,N.current("preset"))};t.useEffect(()=>{n.current=g(),M.current||(M.current=!0,c.current=n.current),k(c.current)},[r,m]),t.useEffect(()=>{const s=v.current;if(!s||typeof ResizeObserver>"u")return;const a=new ResizeObserver(o=>{if(o[0].contentRect.width<p+h*2)return;const S=n.current,E=g();E!==S&&(n.current=E,k(c.current>=S-.5?E:c.current))});return a.observe(s),()=>a.disconnect()},[]);const w=()=>k(c.current>0?0:n.current||g());return e.jsx(I,{entryId:u,schema:d,children:e.jsxs("div",{className:"ss-stage",children:[e.jsxs("div",{className:"ss-lane-label",children:[e.jsx("span",{children:i("预设 Preset","Preset")}),e.jsxs("span",{className:"ss-tag",children:[r.preset," · bounce ",C[r.preset]," · ",L,"s"]})]}),e.jsxs("div",{className:"ss-lane",ref:v,role:"button",tabIndex:0,"aria-label":i("发射弹簧 launch the springs","Launch the springs"),onClick:w,onKeyDown:s=>{(s.key==="Enter"||s.key===" ")&&(s.preventDefault(),w())},children:[e.jsx("div",{className:"ss-end ss-end-l"}),e.jsx("div",{className:"ss-end ss-end-r"}),e.jsx(T.div,{className:"ss-ball ss-ball-preset",style:{x:j}})]}),e.jsxs("div",{className:"ss-lane-label",children:[e.jsx("span",{children:i("自定义 Custom","Custom")}),e.jsxs("span",{className:"ss-tag",children:["stiffness ≈ ",Math.round(x.stiffness)," · damping ≈ ",x.damping.toFixed(1)," · mass 1"]})]}),e.jsxs("div",{className:"ss-lane","aria-hidden":"true",children:[e.jsx("div",{className:"ss-end ss-end-l"}),e.jsx("div",{className:"ss-end ss-end-r"}),e.jsx(T.div,{className:"ss-ball ss-ball-custom",style:{x:R}})]}),e.jsxs("div",{className:"ss-footer",children:[e.jsx("button",{type:"button",className:"ss-launch",onClick:w,children:i("发射 Launch","Launch")}),m&&e.jsx("span",{className:"ss-tag",children:i("reduced-motion: 直出终态 / final state only","reduced-motion: final state only")})]}),e.jsx("p",{className:"ss-hint",children:i("上轨按 Apple 官方预设定义(duration 0.5s + bounce 0.3/0.15/0),下轨由 response/dampingFraction 换算驱动; 两轨同目标同发射,手感差异即两套参数体系的差异 / Top lane follows Apple's official preset definitions; bottom lane is driven by the response/dampingFraction conversion. Same target, same launch — the gap is the parameter systems'.","Top lane follows Apple's official preset definitions; bottom lane is driven by the response/dampingFraction conversion. Same target, same launch — the gap is the parameter systems'.")}),e.jsx("style",{children:G})]})})}export{ee as default};
