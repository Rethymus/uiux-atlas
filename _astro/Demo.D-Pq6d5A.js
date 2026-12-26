import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as t}from"./index.DLkBFFtG.js";import{m as D}from"./react.B-ZMyTXB.js";import{g as V}from"./color.wuk2HjYX.js";import{D as $}from"./DemoStage.C_NDLoeZ.js";import{u as q}from"./use-reduced-motion.p3D3Z0_d.js";import{u as B,a as S}from"./index.D2pAevM6.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const W=`
.sm-stage { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: center; gap: 8px; padding: 8px 6px; }
.sm-lane-label { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-size: 12px; color: var(--text-dim); }
.sm-tag { padding: 1px 9px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); font-variant-numeric: tabular-nums; }
.sm-tag b { color: var(--text); font-weight: 600; }
.sm-lane {
  position: relative; height: 34px; border-radius: 9px;
  background: color-mix(in srgb, var(--border) 28%, transparent);
}
.sm-box {
  position: absolute; top: 4px; bottom: 4px; left: 0; width: 46px; border-radius: 7px;
  background: linear-gradient(180deg, oklch(0.68 0.13 250), oklch(0.52 0.15 250));
  will-change: auto;
}
.sm-interrupt {
  position: absolute; top: 50%; left: 4px; width: 40px; height: 26px; margin-top: -13px;
  border-radius: 7px;
  background: radial-gradient(circle at 32% 28%, oklch(0.85 0.12 85), oklch(0.62 0.2 40) 58%, oklch(0.48 0.19 30));
}
.sm-actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.sm-btn {
  border: 1px solid transparent; border-radius: 999px; padding: 5px 16px;
  font-size: 12px; cursor: pointer; background: var(--accent); color: var(--bg);
}
.sm-btn-ghost { background: var(--surface); color: var(--text); border-color: var(--border); }
.sm-hint { max-width: 580px; font-size: 12px; color: var(--text-faint); line-height: 1.6; text-align: center; }
/* V27 窄屏档:场景改文档流,舞台随内容长高(标签行本就允许换行) */
@media (max-width: 900px) {
  .sm-stage { position: static; width: 100%; padding: 12px; }
}
/* V27 补(成品目检):「web.dev 实测 …」这枚标签在手机档折成三行,999px 圆角的胶囊成了圆团、字号随 .sm-actions 是 16px,
   比上下文都大;手机档按普通圆角标签排、13px、与提示段一起居中 */
@media (max-width: 640px) {
  .sm-actions { justify-content: center; }
  .sm-actions .sm-tag { font-size: 13px; line-height: 1.5; border-radius: 12px; }
}
`;function Q({entryId:h,schema:b}){const n=V(h,b),v=()=>({animateProperty:n.get("animateProperty"),layerHint:n.get("layerHint"),interruptMode:n.get("interruptMode")}),[s,E]=t.useState(v),[y,j]=t.useState({avg:16.7,long:0}),o=q()===!0,w=t.useRef(null),x=t.useRef(null),R=t.useRef(null),i=B(0),m=t.useRef(null),p=t.useRef(s);p.current=s;const f=t.useRef(o);f.current=o,t.useEffect(()=>n.subscribe(()=>{E(v())}),[n]),t.useEffect(()=>{if(o){j({avg:16.7,long:0});return}let r=0,l=performance.now(),d=0,a=0,c=0;const N=g=>{const k=g-l;l=g,k>25&&(c+=1),d+=k,a+=1,a>=60&&(j({avg:d/a,long:c}),d=0,a=0,c=0);const M=w.current,u=x.current;if(M&&u&&!f.current){const z=Math.max(10,M.clientWidth-46),A=g/2e3%1,P=z/2*(1-Math.cos(A*2*Math.PI)),F=p.current.animateProperty,C=p.current.layerHint==="translateZ"?" translateZ(0)":"";F==="left"?u.style.left=`${P}px`:(u.style.left="0px",u.style.transform=`translateX(${P}px)${C}`)}r=requestAnimationFrame(N)};return r=requestAnimationFrame(N),()=>cancelAnimationFrame(r)},[o]),t.useEffect(()=>{const r=x.current;r&&(r.style.willChange=s.layerHint==="will-change"?"transform":"auto")},[s.layerHint]),t.useEffect(()=>()=>{m.current?.stop()},[]);const H=()=>{const r=R.current;if(!r)return;const l=Math.max(20,r.clientWidth-4-40),a=i.get()>l/2?0:l;if(m.current?.stop(),f.current){i.jump(a);return}if(p.current.interruptMode==="tween")m.current=S(i,a,{duration:.7,ease:"easeOut"});else{const c={type:"spring",stiffness:300,damping:25,mass:1};m.current=S(i,a,c)}};return e.jsx($,{entryId:h,schema:b,children:e.jsxs("div",{className:"sm-stage",children:[e.jsxs("div",{className:"sm-lane-label",children:[e.jsxs("span",{children:["轨 A · 属性对照:动画 ",e.jsx("b",{children:s.animateProperty==="left"?"left(触发布局)":"transform(合成器)"})]}),e.jsxs("span",{className:"sm-tag",children:["帧间隔均值 ",y.avg.toFixed(1),"ms"]}),e.jsxs("span",{className:"sm-tag",children:[">25ms 长帧 ",y.long,"/60"]}),e.jsxs("span",{className:"sm-tag",children:["提层 ",s.layerHint==="none"?"无":s.layerHint]})]}),e.jsx("div",{className:"sm-lane",ref:w,"aria-hidden":"true",children:e.jsx("div",{className:"sm-box",ref:x})}),e.jsxs("div",{className:"sm-lane-label",children:[e.jsxs("span",{children:["轨 B · 中断接力:",e.jsx("b",{children:s.interruptMode==="tween"?"tween(从静止重启)":"spring(速度接力)"})]}),e.jsx("button",{type:"button",className:"sm-btn sm-btn-ghost",onClick:H,children:"中途切换目标 Re-target mid-flight"})]}),e.jsx("div",{className:"sm-lane",ref:R,"aria-hidden":"true",children:e.jsx(D.div,{className:"sm-interrupt",style:{x:i}})}),e.jsx("div",{className:"sm-actions",children:e.jsx("span",{className:"sm-tag",children:"web.dev 实测:动 top/left 丢帧约 50%,transform 约 1%(Chrome FPS 面板)"})}),e.jsxs("p",{className:"sm-hint",children:["逐帧直写 el.style.transform(不经 CSS 变量);will-change 是最后手段——demo 仅作演示切换,生产上应动画前置、 animationend 后即撤 / Per-frame writes go straight to el.style.transform; will-change is a last resort — set before animating, remove on animationend.",o?" · reduced-motion: 静止直出":""]}),e.jsx("style",{children:W})]})})}export{Q as default};
