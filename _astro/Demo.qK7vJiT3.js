import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as p}from"./index.DLkBFFtG.js";import{g as $}from"./color.wuk2HjYX.js";import{D as Z,d as U}from"./DemoStage.Dx5wmvI7.js";import{u as L}from"./use-reduced-motion.p3D3Z0_d.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const u=Math.PI/180;function y(n,m,o,e,s){const d=1.3333333333333333*Math.tan((s-e)/4)*o,r=c=>Number(c.toFixed(2)),x=c=>n+o*Math.cos(c),i=c=>m+o*Math.sin(c),N=c=>-Math.sin(c),g=c=>Math.cos(c);return[r(x(e)+d*N(e)),r(i(e)+d*g(e)),r(x(s)-d*N(s)),r(i(s)-d*g(s)),r(x(s)),r(i(s))]}const E=[y(24,24,12,-90*u,-180*u),y(24,24,12,-180*u,-270*u),y(24,24,12,-270*u,-360*u),y(24,24,12,-360*u,-450*u)],_=Math.sqrt(180),W=Math.atan2(12,-6),H=Math.atan2(-12,-6)+2*Math.PI,J=[E[0],E[1],y(30,24,_,W,Math.PI),y(30,24,_,Math.PI,H)],z=[24,12,...E.flat()],D=[24,12,...J.flat()],A=n=>`M ${n[0]} ${n[1]} C ${n.slice(2).join(" ")} Z`,P=A(z),q=A(D),B=Array.from({length:8},(n,m)=>{const o=m*45*u,e=s=>Number(s.toFixed(2));return{x1:e(24+13*Math.cos(o)),y1:e(24+13*Math.sin(o)),x2:e(24+17.5*Math.cos(o)),y2:e(24+17.5*Math.sin(o))}}),R=(n,m,o)=>{const e=1-o;return 3*e*e*o*n+3*e*o*o*m+o*o*o},V=(n,m,o,e,s)=>{if(n<=0)return 0;if(n>=1)return 1;let d=0,r=1;for(let x=0;x<24;x++){const i=(d+r)/2;R(m,e,i)<n?d=i:r=i}return R(o,s,(d+r)/2)},Y=`
/* —— 舞台本地主题变量:只作用于 .tt-scene 内部,不写 :root、不动站点主题 —— */
.tt-scene {
  --tt-bg: #f7f2e7;
  --tt-fg: #3a3220;
  --tt-dim: rgba(58, 50, 32, 0.8); /* 次级文字 0.62 时浅色场景 3.76:1(V25) */
  --tt-track: #e5dfcf;
  --tt-line: rgba(58, 50, 32, 0.28);
  --tt-sun: #f6a821;
  --tt-moon: #9aa7ff;
  /* duration / bounce 为 JS 型参数,由组件以内联样式写入 --ttm-* */
  --ttm-duration: 300ms;
  --ttm-ease: cubic-bezier(0.34, 1.336, 0.64, 1);
  position: absolute; inset: 0;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 13px; padding: 8px;
  background: var(--tt-bg); color: var(--tt-fg);
  transition: background-color var(--ttm-duration) var(--ttm-ease), color var(--ttm-duration) var(--ttm-ease);
}
.tt-scene[data-fx-theme="dark"] {
  --tt-bg: #141a2e;
  --tt-fg: #e8ecff;
  --tt-dim: rgba(232, 236, 255, 0.8);
  --tt-track: #26325a;
  --tt-line: rgba(232, 236, 255, 0.3);
}
/* ≤900 单栏档:舞台随内容生长,顶部预留铭牌带 --plate-h(同 slot-spring 处方) */
@media (max-width: 900px) {
  .tt-scene { position: static; width: 100%; padding: var(--plate-h, 40px) 8px 8px; }
}

/* —— 主行:日 · 按钮 · 月 —— */
.tt-row { display: flex; align-items: center; gap: 14px; }
.tt-side { font-size: 15px; color: var(--tt-dim); transition: color var(--ttm-duration) var(--ttm-ease); }
.tt-side[data-on="true"] { color: var(--tt-fg); font-weight: 650; }

.tt-toggle {
  position: relative; border: 0; padding: 0; cursor: pointer;
  background: var(--tt-track); border-radius: 999px;
  transition: background-color var(--ttm-duration) var(--ttm-ease);
}
.tt-toggle:focus-visible { outline: 2px solid var(--tt-fg); outline-offset: 3px; }
.tt-toggle--goo { width: 64px; height: 32px; }
.tt-toggle--icon { width: 56px; height: 56px; border-radius: 50%; display: grid; place-items: center; }

/* goo 滤镜宿主:加在容器、留出血(inset −12px ≥ blur σ10 的外扩),Bebber 三诫 */
.tt-goo-liquid { position: absolute; inset: -12px; filter: url(#ttm-goo); pointer-events: none; }
.tt-dot { position: absolute; width: 10px; height: 10px; border-radius: 50%; }
.tt-dot-sun { left: 11px; top: 11px; background: var(--tt-sun); }   /* 圆心 (16,16) */
.tt-dot-moon { left: 43px; top: 11px; background: var(--tt-moon); } /* 圆心 (48,16) */
/* blob 是唯一动元素:translate 位移(CSS transition 重定目标 = 可中断);
   blob 色随主题从日液过渡到月液,feComposite atop 保色不糊 */
.tt-blob {
  position: absolute; left: 5px; top: 5px; width: 22px; height: 22px; border-radius: 50%;
  background: var(--tt-sun); translate: 0 0;
  transition: translate var(--ttm-duration) var(--ttm-ease), background-color var(--ttm-duration) var(--ttm-ease);
}
.tt-scene[data-fx-theme="dark"] .tt-blob { translate: 32px 0; background: var(--tt-moon); }

/* path 招:单条 path,颜色随主题,几何由 rAF 逐帧写 d */
.tt-morph-svg, .tt-icon-svg { display: block; }
.tt-morph-svg { color: var(--tt-sun); transition: color var(--ttm-duration) var(--ttm-ease); }
.tt-scene[data-fx-theme="dark"] .tt-morph-svg { color: var(--tt-moon); }
.tt-morph-path { fill: currentColor; }

/* rotateScale 招:双层图标,transform + opacity 交叉换位(transform-box: fill-box) */
.tt-rs-sun, .tt-rs-moon {
  transform-box: fill-box; transform-origin: center;
  transition: transform var(--ttm-duration) var(--ttm-ease), opacity var(--ttm-duration) var(--ttm-ease);
}
.tt-rs-sun { color: var(--tt-sun); opacity: 1; transform: rotate(0deg) scale(1); }
.tt-rs-moon { color: var(--tt-moon); opacity: 0; transform: rotate(-90deg) scale(0.4); }
.tt-scene[data-fx-theme="dark"] .tt-rs-sun { opacity: 0; transform: rotate(90deg) scale(0.4); }
.tt-scene[data-fx-theme="dark"] .tt-rs-moon { opacity: 1; transform: rotate(0deg) scale(1); }

/* —— 对照条:三招同 recipe 同步演示 —— */
.tt-mirrors { display: flex; align-items: flex-end; gap: 20px; }
.tt-mirror { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.tt-mirror-label { font-size: 11px; color: var(--tt-dim); font-family: var(--font-mono, monospace); }
.tt-mirror[data-active="true"] .tt-mirror-label { color: var(--tt-fg); font-weight: 650; }
.tt-mini-icon { width: 38px; height: 38px; }

.tt-mini-goo { position: relative; width: 48px; height: 24px; border-radius: 999px; background: var(--tt-track); transition: background-color var(--ttm-duration) var(--ttm-ease); }
.tt-mini-goo-liquid { position: absolute; inset: -7px; filter: url(#ttm-goo-sm); pointer-events: none; }
.tt-mini-dot { position: absolute; width: 6px; height: 6px; border-radius: 50%; }
.tt-mini-dot-sun { left: 9px; top: 9px; background: var(--tt-sun); }   /* 圆心 (12,12) */
.tt-mini-dot-moon { left: 33px; top: 9px; background: var(--tt-moon); } /* 圆心 (36,12) */
.tt-mini-blob {
  position: absolute; left: 4px; top: 4px; width: 16px; height: 16px; border-radius: 50%;
  background: var(--tt-sun); translate: 0 0;
  transition: translate var(--ttm-duration) var(--ttm-ease), background-color var(--ttm-duration) var(--ttm-ease);
}
.tt-scene[data-fx-theme="dark"] .tt-mini-blob { translate: 24px 0; background: var(--tt-moon); }

/* —— 读数与说明 —— */
.tt-readout { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; font-size: 12px; color: var(--tt-dim); font-variant-numeric: tabular-nums; }
.tt-tag { padding: 1px 10px; border-radius: 999px; border: 1px solid var(--tt-line); transition: border-color var(--ttm-duration) var(--ttm-ease); }
.tt-hint { max-width: 560px; margin: 0; font-size: 12px; line-height: 1.6; color: var(--tt-dim); text-align: left; }

/* 滤镜/裁剪 defs:width/height 置 0 而非 display:none(部分引擎不渲染隐藏 SVG 的滤镜) */
.tt-defs { position: absolute; width: 0; height: 0; overflow: hidden; }

/* reduced-motion:时长视作 0 —— !important 压过内联变量;data-fx-duration 亦置 "0",
   rAF 由 JS 直接落终态,三处一致(WCAG 2.3.3 C39) */
@media (prefers-reduced-motion: reduce) {
  .tt-scene { --ttm-duration: 0ms !important; }
}
`;function ot({entryId:n,schema:m,locale:o}){const e=U(o),s=$(n,m),d=()=>({morph:s.get("morph"),duration:s.get("duration"),bounce:s.get("bounce")}),[r,x]=p.useState(d),[i,N]=p.useState("light"),g=L()===!0;p.useEffect(()=>s.subscribe(()=>{x(d())}),[s]);const c=p.useRef(null),k=p.useRef(0),j=p.useRef(null),b=()=>{j.current!==null&&(cancelAnimationFrame(j.current),j.current=null)},M=a=>{const l=c.current;if(!l)return;const v=z.map((h,T)=>h+(D[T]-h)*a),C=A(v.map(h=>Number(h.toFixed(2))));l.querySelectorAll(".tt-morph-path").forEach(h=>{h.setAttribute("d",C)})},f=p.useMemo(()=>{const a=1+.56*r.bounce;return{x1:.34,y1:a,x2:.64,y2:1,css:`cubic-bezier(0.34, ${a.toFixed(3)}, 0.64, 1)`}},[r.bounce]),F=p.useMemo(()=>{let a=0;for(let l=0;l<=2e3;l++){const v=R(f.y1,1,l/2e3);v>a&&(a=v)}return Math.max(0,(a-1)*100)},[f.y1]);p.useEffect(()=>{const a=i==="dark"?1:0;if(g)return b(),k.current=a,M(a),b;const l=k.current;if(b(),l===a)return M(a),b;const v=performance.now(),C=Math.max(1,r.duration),h=T=>{const O=Math.min(1,(T-v)/C),G=l+(a-l)*V(O,f.x1,f.y1,f.x2,f.y2);k.current=G,M(G),j.current=O<1?requestAnimationFrame(h):null};return j.current=requestAnimationFrame(h),b},[i,r.duration,r.bounce,g]),p.useEffect(()=>b,[]);const S=()=>N(a=>a==="light"?"dark":"light"),I={"--ttm-duration":`${r.duration}ms`,"--ttm-ease":f.css},w=e("切换深浅主题 Toggle dark / light theme","Toggle dark / light theme");return t.jsx(Z,{entryId:n,schema:m,children:t.jsxs("div",{ref:c,className:"tt-scene","data-fx-stage":!0,"data-fx-theme":i,"data-fx-duration":g?"0":String(r.duration),style:I,children:[t.jsx("svg",{className:"tt-defs","aria-hidden":"true",focusable:"false",children:t.jsxs("defs",{children:[t.jsxs("filter",{id:"ttm-goo",x:"-60%",y:"-60%",width:"220%",height:"220%",children:[t.jsx("feGaussianBlur",{in:"SourceGraphic",stdDeviation:"10",result:"b"}),t.jsx("feColorMatrix",{in:"b",type:"matrix",values:"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7",result:"g"}),t.jsx("feComposite",{in:"SourceGraphic",in2:"g",operator:"atop"})]}),t.jsxs("filter",{id:"ttm-goo-sm",x:"-60%",y:"-60%",width:"220%",height:"220%",children:[t.jsx("feGaussianBlur",{in:"SourceGraphic",stdDeviation:"5",result:"b"}),t.jsx("feColorMatrix",{in:"b",type:"matrix",values:"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7",result:"g"}),t.jsx("feComposite",{in:"SourceGraphic",in2:"g",operator:"atop"})]})]})}),t.jsxs("div",{className:"tt-row",children:[t.jsx("span",{className:"tt-side","data-on":i==="light",children:e("日 Day","Day")}),r.morph==="gooey"&&t.jsx("button",{type:"button","data-fx-toggle":!0,className:"tt-toggle tt-toggle--goo","aria-pressed":i==="dark","aria-label":w,onClick:S,children:t.jsxs("span",{className:"tt-goo-liquid","aria-hidden":"true",children:[t.jsx("span",{className:"tt-dot tt-dot-sun"}),t.jsx("span",{className:"tt-dot tt-dot-moon"}),t.jsx("span",{className:"tt-blob"})]})}),r.morph==="path"&&t.jsx("button",{type:"button","data-fx-toggle":!0,className:"tt-toggle tt-toggle--icon","aria-pressed":i==="dark","aria-label":w,onClick:S,children:t.jsx("svg",{className:"tt-morph-svg",viewBox:"0 0 48 48",width:"40",height:"40","aria-hidden":"true",children:t.jsx("path",{className:"tt-morph-path",d:P})})}),r.morph==="rotateScale"&&t.jsx("button",{type:"button","data-fx-toggle":!0,className:"tt-toggle tt-toggle--icon","aria-pressed":i==="dark","aria-label":w,onClick:S,children:t.jsxs("svg",{className:"tt-icon-svg",viewBox:"0 0 48 48",width:"44",height:"44","aria-hidden":"true",children:[t.jsxs("g",{className:"tt-rs-sun",children:[t.jsx("circle",{cx:"24",cy:"24",r:"9",fill:"currentColor"}),B.map((a,l)=>t.jsx("line",{x1:a.x1,y1:a.y1,x2:a.x2,y2:a.y2,stroke:"currentColor",strokeWidth:"3",strokeLinecap:"round"},l))]}),t.jsx("g",{className:"tt-rs-moon",children:t.jsx("g",{transform:"translate(2.4 2.4) scale(0.9)",children:t.jsx("path",{d:q,fill:"currentColor"})})})]})}),t.jsx("span",{className:"tt-side","data-on":i==="dark",children:e("月 Moon","Moon")})]}),t.jsxs("div",{className:"tt-mirrors",role:"group","aria-label":e("三招对照 Three techniques side by side","Three techniques side by side"),children:[t.jsxs("div",{className:"tt-mirror","data-active":r.morph==="gooey",role:"img","aria-label":e("液滴融合:行进液滴与两极液滴分离与汇合 Gooey: droplets separate and merge","Gooey: traveling droplet separates from and merges with the pole droplets"),children:[t.jsx("span",{className:"tt-mini-goo","aria-hidden":"true",children:t.jsxs("span",{className:"tt-mini-goo-liquid",children:[t.jsx("span",{className:"tt-mini-dot tt-mini-dot-sun"}),t.jsx("span",{className:"tt-mini-dot tt-mini-dot-moon"}),t.jsx("span",{className:"tt-mini-blob"})]})}),t.jsx("span",{className:"tt-mirror-label","aria-hidden":"true",children:"goo"})]}),t.jsxs("div",{className:"tt-mirror","data-active":r.morph==="path",role:"img","aria-label":e("路径插值:两条同构 M+4C+Z path 逐坐标变形 Path morph: same-structure M+4C+Z paths","Path morph: same-structure M+4C+Z paths, interpolated per coordinate"),children:[t.jsx("svg",{className:"tt-mini-icon",viewBox:"0 0 48 48","aria-hidden":"true",children:t.jsx("path",{className:"tt-morph-path",d:P})}),t.jsx("span",{className:"tt-mirror-label","aria-hidden":"true",children:"path"})]}),t.jsxs("div",{className:"tt-mirror","data-active":r.morph==="rotateScale",role:"img","aria-label":e("旋转缩放:日/月双层图标旋转缩放换位 Rotate & scale: glyph layers swap","Rotate & scale: sun/moon glyph layers swap by rotation and scale"),children:[t.jsxs("svg",{className:"tt-mini-icon",viewBox:"0 0 48 48","aria-hidden":"true",children:[t.jsxs("g",{className:"tt-rs-sun",children:[t.jsx("circle",{cx:"24",cy:"24",r:"9",fill:"currentColor"}),B.map((a,l)=>t.jsx("line",{x1:a.x1,y1:a.y1,x2:a.x2,y2:a.y2,stroke:"currentColor",strokeWidth:"3",strokeLinecap:"round"},l))]}),t.jsx("g",{className:"tt-rs-moon",children:t.jsx("g",{transform:"translate(2.4 2.4) scale(0.9)",children:t.jsx("path",{d:q,fill:"currentColor"})})})]}),t.jsx("span",{className:"tt-mirror-label","aria-hidden":"true",children:"rotate·scale"})]})]}),t.jsxs("div",{className:"tt-readout",children:[t.jsxs("span",{className:"tt-tag",children:["morph ",r.morph]}),t.jsxs("span",{className:"tt-tag",children:["duration ",r.duration,"ms"]}),t.jsxs("span",{className:"tt-tag",children:["bounce ",r.bounce.toFixed(2)]}),t.jsx("span",{className:"tt-tag",children:e(`过冲 ≈${F.toFixed(1)}%`,`overshoot ≈${F.toFixed(1)}%`)}),t.jsxs("span",{className:"tt-tag",children:["data-fx-theme=",i]}),t.jsx("span",{className:"tt-tag",children:g?"reduced-motion: 0ms":e("duration 实时","duration live")})]}),t.jsx("p",{className:"tt-hint",children:e("点击按钮即翻转舞台 data-fx-theme,三招共用同一 duration/bounce 配方;动画进行中再点会从当前状态重定目标跑满时长 (CSS transition 原生重定目标、rAF 路径插值捕获当前进度续跑),不停在半途;prefers-reduced-motion 下时长视作 0、瞬时完成。 Clicking flips data-fx-theme; mid-animation re-clicks retarget from the current state — never stuck halfway.","Clicking flips the stage data-fx-theme; the three techniques share one duration/bounce recipe; mid-animation re-clicks retarget from the current state and run the full duration (CSS transition retargets natively, the rAF path morph resumes from current progress), never stuck halfway; under prefers-reduced-motion duration is 0 and it completes instantly.")}),t.jsx("p",{className:"tt-hint",children:e("goo 滤镜(blur 10 + alpha 18/−7 + atop)逐字取自 CSS-Tricks《The Gooey Effect》,滤镜加容器并留出血;300ms 对齐 M3 Standard 档;路径插值两条 path 同为 M+4C+Z、26 个数,逐坐标线性插值。页面级主题揭示见 color/theme-transition 与 motion/view-transitions 条目,多页衔接见 motion/page-transitions。","The goo filter (blur 10 + alpha 18/−7 + atop) is taken verbatim from CSS-Tricks' “The Gooey Effect”; the filter sits on the container with bleed; 300ms matches the M3 Standard tier. Both morph paths are M+4C+Z with 26 numbers, linearly interpolated per coordinate. For page-level theme reveals see color/theme-transition and motion/view-transitions; for multi-page handoff see motion/page-transitions.")}),t.jsx("style",{children:Y})]})})}export{ot as default};
