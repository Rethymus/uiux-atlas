import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r}from"./index.DLkBFFtG.js";import{m as R}from"./react.B-ZMyTXB.js";import{g as $}from"./color.wuk2HjYX.js";import{D as N,d as M}from"./DemoStage.Dx5wmvI7.js";import{u as F}from"./use-reduced-motion.p3D3Z0_d.js";import{u as c,a as S}from"./index.D2pAevM6.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const P=[{zeta:.3,zh:"强弹",en:"bouncy"},{zeta:.5,zh:"Motion 默认",en:"Motion default"},{zeta:.8,zh:"微弹克制",en:"restrained"},{zeta:1.1,zh:"过阻尼粘滞",en:"overdamped"}];function j(o){return o>=1?0:Math.exp(-Math.PI*o/Math.sqrt(1-o*o))*100}function w(o,d){const l=Math.sqrt(d);return Math.log(20)/(o*l)*1e3}const q=`
.dc-stage { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: center; gap: 4px; padding: 6px 4px; }
.dc-head { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; font-size: 12px; color: var(--text-dim); }
.dc-tag { padding: 1px 9px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); font-variant-numeric: tabular-nums; }
.dc-row { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 8px; }
.dc-meta { display: flex; flex-direction: column; gap: 2px; font-size: 11px; color: var(--text-dim); white-space: nowrap; }
.dc-meta b { font-size: 12px; color: var(--text); font-weight: 600; }
.dc-lane {
  position: relative; height: 26px; border-radius: 8px;
  background: color-mix(in srgb, var(--border) 28%, transparent);
}
.dc-goal { position: absolute; top: 4px; bottom: 4px; right: 0; width: 8px; border-radius: 4px; background: oklch(0.55 0.14 250); }
.dc-ball {
  position: absolute; top: 50%; left: 4px; width: 18px; height: 18px; margin-top: -9px;
  border-radius: 50%; box-shadow: 0 2px 7px rgba(0, 0, 0, 0.32); pointer-events: none;
}
.dc-ball-adjust { background: radial-gradient(circle at 32% 28%, oklch(0.85 0.12 85), oklch(0.62 0.2 40) 58%, oklch(0.48 0.19 30)); }
.dc-ball-ref { background: radial-gradient(circle at 32% 28%, oklch(0.86 0.1 165), oklch(0.62 0.16 165) 60%, oklch(0.45 0.14 165)); }
.dc-ball[data-over="1"] { background: radial-gradient(circle at 32% 28%, oklch(0.86 0.1 250), oklch(0.62 0.16 250) 60%, oklch(0.45 0.14 250)); }
.dc-footer { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; font-size: 12px; color: var(--text-faint); margin-top: 2px; }
.dc-launch {
  border: 1px solid transparent; border-radius: 999px; padding: 5px 16px;
  font-size: 12px; cursor: pointer; background: var(--accent); color: var(--bg);
}
.dc-hint { max-width: 580px; font-size: 12px; color: var(--text-faint); line-height: 1.5; text-align: center; }
/* V27 窄屏档:舞台改文档流随内容长高——单栏档舞台只有 320 高,读数标签行 + 演示行 + 页脚 + 说明比它高,居中后标签行被
   舞台上沿裁掉、页脚与说明整块掉到台外(三档都是;接管探针里这一条因 dev server 依赖过期没挂上演示、记成了假 PASS) */
@media (max-width: 900px) {
  .dc-stage { position: static; width: 100%; }
}
`;function _({entryId:o,schema:d,locale:l}){const s=M(l),p=$(o,d),g=()=>({zeta:p.get("zeta"),stiffness:p.get("stiffness")}),[a,k]=r.useState(g),f=F()===!0,x=[c(0),c(0),c(0),c(0),c(0)],h=r.useRef([]),u=r.useRef([]),v=r.useRef(f);v.current=f,r.useEffect(()=>p.subscribe(()=>{k(g())}),[p]);const z=r.useMemo(()=>[{zeta:a.zeta,label:s(`可调 ζ=${a.zeta.toFixed(2)}`,`Adjustable ζ=${a.zeta.toFixed(2)}`),adjustable:!0},...P.map(e=>({zeta:e.zeta,label:s(`${e.zh} ζ=${e.zeta.toFixed(2)}`,`${e.en} ζ=${e.zeta.toFixed(2)}`),adjustable:!1}))],[a.zeta,l]),y=()=>{const e=h.current[0];return e?Math.max(20,e.clientWidth-4-8-18):200},m=()=>{u.current.forEach(n=>n.stop()),u.current=[];const e=y();z.forEach((n,i)=>{if(v.current){x[i].jump(e);return}const E={type:"spring",stiffness:a.stiffness,damping:2*n.zeta*Math.sqrt(a.stiffness),mass:1};u.current.push(S(x[i],e,E))})},b=r.useRef(m);return b.current=m,r.useEffect(()=>{b.current()},[a,f]),r.useEffect(()=>{const e=h.current[0];if(!e||typeof ResizeObserver>"u")return;const n=new ResizeObserver(i=>{i[0].contentRect.width<30||b.current()});return n.observe(e),()=>n.disconnect()},[]),r.useEffect(()=>()=>{u.current.forEach(e=>e.stop())},[]),t.jsx(N,{entryId:o,schema:d,children:t.jsxs("div",{className:"dc-stage",children:[t.jsxs("div",{className:"dc-head",children:[t.jsx("span",{className:"dc-tag",children:s(`stiffness ${a.stiffness}(全轨共享)`,`stiffness ${a.stiffness} (all lanes)`)}),t.jsx("span",{className:"dc-tag",children:s("过冲 = e^(−πζ/√(1−ζ²))","overshoot = e^(−πζ/√(1−ζ²))")}),t.jsx("span",{className:"dc-tag",children:s("包络→5% = ln20/(ζω₀)","envelope→5% = ln20/(ζω₀)")})]}),z.map((e,n)=>t.jsxs("div",{className:"dc-row",children:[t.jsxs("div",{className:"dc-meta",children:[t.jsx("b",{children:e.label}),t.jsx("span",{children:s(`过冲 ${j(e.zeta).toFixed(1)}%${e.zeta>=1?e.zeta===1?" 临界":" 过阻尼":""}`,`overshoot ${j(e.zeta).toFixed(1)}%${e.zeta>=1?e.zeta===1?" critical":" overdamped":""}`)}),t.jsx("span",{children:s(`包络→5% ${w(e.zeta,a.stiffness).toFixed(0)}ms`,`envelope→5% ${w(e.zeta,a.stiffness).toFixed(0)}ms`)})]}),t.jsxs("div",{className:"dc-lane",ref:i=>{h.current[n]=i},"aria-hidden":"true",children:[t.jsx("div",{className:"dc-goal"}),t.jsx(R.div,{className:`dc-ball ${e.adjustable?"dc-ball-adjust":"dc-ball-ref"}`,style:{x:x[n]},"data-over":e.zeta>=1?"1":"0"})]})]},e.label)),t.jsxs("div",{className:"dc-footer",children:[t.jsx("button",{type:"button",className:"dc-launch",onClick:m,children:s("发射 Launch","Launch")}),t.jsx("span",{children:f?s("reduced-motion: 直落终态 / final state only","reduced-motion: final state only"):s("同一目标位 · 同一刚度 · 只有 ζ 不同","same target · same stiffness · only ζ differs")})]}),t.jsx("p",{className:"dc-hint",children:s("ζ 定「抖几下」(过冲比例),ω₀(√k)定「抖多快」——同一刚度下五档 ζ 即四种手感 / ζ decides how many wobbles (overshoot ratio), ω₀ how fast — five ζ tiers at one stiffness are four hand-feels.","ζ decides how many wobbles (overshoot ratio), ω₀ how fast — five ζ tiers at one stiffness are four hand-feels.")}),t.jsx("style",{children:q})]})})}export{_ as default};
