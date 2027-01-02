import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as t}from"./index.DLkBFFtG.js";import{m as O}from"./react.B-ZMyTXB.js";import{g as V}from"./color.wuk2HjYX.js";import{D as q,d as T}from"./DemoStage.Dx5wmvI7.js";import{u as W}from"./use-reduced-motion.p3D3Z0_d.js";import{u as Z,a as E}from"./index.D2pAevM6.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const I=`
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
`;function te({entryId:R,schema:N,locale:z}){const r=T(z),d=V(R,N),M=()=>({animateProperty:d.get("animateProperty"),layerHint:d.get("layerHint"),interruptMode:d.get("interruptMode")}),[a,A]=t.useState(M),[x,k]=t.useState({avg:16.7,long:0}),u=W()===!0,P=t.useRef(null),y=t.useRef(null),g=t.useRef(null),l=Z(0),f=t.useRef(null),h=t.useRef(20),b=t.useRef(a);b.current=a;const w=t.useRef(u);w.current=u,t.useEffect(()=>d.subscribe(()=>{A(M())}),[d]),t.useEffect(()=>{if(u){k({avg:16.7,long:0});return}let n=0,i=performance.now(),c=0,s=0,o=0;const m=p=>{const H=p-i;i=p,H>25&&(o+=1),c+=H,s+=1,s>=60&&(k({avg:c/s,long:o}),c=0,s=0,o=0);const S=P.current,v=y.current;if(S&&v&&!w.current){const C=Math.max(10,S.clientWidth-46),L=p/2e3%1,$=C/2*(1-Math.cos(L*2*Math.PI)),B=b.current.animateProperty,D=b.current.layerHint==="translateZ"?" translateZ(0)":"";B==="left"?v.style.left=`${$}px`:(v.style.left="0px",v.style.transform=`translateX(${$}px)${D}`)}n=requestAnimationFrame(m)};return n=requestAnimationFrame(m),()=>cancelAnimationFrame(n)},[u]),t.useEffect(()=>{const n=y.current;n&&(n.style.willChange=a.layerHint==="will-change"?"transform":"auto")},[a.layerHint]),t.useEffect(()=>()=>{f.current?.stop()},[]);const j=()=>{const n=g.current;return n?Math.max(20,n.clientWidth-4-40):20},F=()=>{if(!g.current)return;const i=j();h.current=i;const s=l.get()>i/2?0:i;if(f.current?.stop(),w.current){l.jump(s);return}if(b.current.interruptMode==="tween")f.current=E(l,s,{duration:.7,ease:"easeOut"});else{const o={type:"spring",stiffness:300,damping:25,mass:1};f.current=E(l,s,o)}};return t.useEffect(()=>{const n=g.current;if(!n||typeof ResizeObserver>"u")return;h.current=j();const i=new ResizeObserver(c=>{if(c[0].contentRect.width<48)return;const s=h.current,o=j();if(o===s)return;h.current=o;const m=l.get(),p=Math.abs(m-s)<=.5?o:Math.min(m,o);p!==m&&(f.current?.stop(),l.jump(p))});return i.observe(n),()=>i.disconnect()},[]),e.jsx(q,{entryId:R,schema:N,children:e.jsxs("div",{className:"sm-stage",children:[e.jsxs("div",{className:"sm-lane-label",children:[e.jsxs("span",{children:[r("轨 A · 属性对照:动画 ","Lane A · property compare, animating "),e.jsx("b",{children:a.animateProperty==="left"?r("left(触发布局)","left (layout)"):r("transform(合成器)","transform (compositor)")})]}),e.jsx("span",{className:"sm-tag",children:r(`帧间隔均值 ${x.avg.toFixed(1)}ms`,`Avg frame interval ${x.avg.toFixed(1)}ms`)}),e.jsx("span",{className:"sm-tag",children:r(`>25ms 长帧 ${x.long}/60`,`>25ms long frames ${x.long}/60`)}),e.jsx("span",{className:"sm-tag",children:r(`提层 ${a.layerHint==="none"?"无":a.layerHint}`,`Layer hint ${a.layerHint==="none"?"none":a.layerHint}`)})]}),e.jsx("div",{className:"sm-lane",ref:P,"aria-hidden":"true",children:e.jsx("div",{className:"sm-box",ref:y})}),e.jsxs("div",{className:"sm-lane-label",children:[e.jsxs("span",{children:[r("轨 B · 中断接力:","Lane B · interrupt relay:"),e.jsx("b",{children:a.interruptMode==="tween"?r("tween(从静止重启)","tween (restarts from rest)"):r("spring(速度接力)","spring (velocity handoff)")})]}),e.jsx("button",{type:"button",className:"sm-btn sm-btn-ghost",onClick:F,children:r("中途切换目标 Re-target mid-flight","Re-target mid-flight")})]}),e.jsx("div",{className:"sm-lane",ref:g,"aria-hidden":"true",children:e.jsx(O.div,{className:"sm-interrupt",style:{x:l}})}),e.jsx("div",{className:"sm-actions",children:e.jsx("span",{className:"sm-tag",children:r("web.dev 实测:动 top/left 丢帧约 50%,transform 约 1%(Chrome FPS 面板)","web.dev measured: animating top/left drops ~50% of frames; transform ~1% (Chrome FPS panel)")})}),e.jsxs("p",{className:"sm-hint",children:[r("逐帧直写 el.style.transform(不经 CSS 变量);will-change 是最后手段——demo 仅作演示切换,生产上应动画前置、 animationend 后即撤 / Per-frame writes go straight to el.style.transform; will-change is a last resort — set before animating, remove on animationend.","Per-frame writes go straight to el.style.transform; will-change is a last resort — set before animating, remove on animationend."),u?r(" · reduced-motion: 静止直出"," · reduced-motion: static output"):""]}),e.jsx("style",{children:I})]})})}export{te as default};
