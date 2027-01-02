import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r}from"./index.DLkBFFtG.js";import{r as T}from"./index.Ds4P5BjG.js";import{g as P,s as u}from"./color.wuk2HjYX.js";import{g as y}from"./platform-capabilities.B_ZGtmfQ.js";import{D,d as M}from"./DemoStage.Dx5wmvI7.js";import"./index.CBsppStC.js";import"./shareLink.m3Dz0cQV.js";const R=`
.tt-scene {
  position: absolute; inset: 0; display: flex; flex-direction: column;
  justify-content: center; gap: 10px; padding: 20px; color-scheme: light dark;
  /* 亮侧:M3 官方基线 surface #FFFBFE / on-surface #1C1B1F / primary #6750A4(调研 06§7) */
  --tt-bg: oklch(0.992 0.006 334);
  --tt-fg: oklch(0.225 0.008 297);
  --tt-accent: #6750A4;
  --tt-on-accent: #FFFFFF;
  background-color: var(--tt-bg);
  color: var(--tt-fg);
  transition: none; /* 换肤交给快照动画,不做 CSS 过渡双保险 */
}
.tt-scene[data-theme="dark"] {
  /* 暗侧 accent/on-accent 用 M3 官方基线 #D0BCFF / #381E72(调研 06§7);表面为演示值 */
  --tt-bg: oklch(0.17 0.012 297);
  --tt-fg: oklch(0.92 0.01 297);
  --tt-accent: #D0BCFF;
  --tt-on-accent: #381E72;
}
.tt-card {
  border: 1px solid color-mix(in srgb, var(--tt-fg) 16%, transparent);
  border-radius: 14px; padding: 16px 18px; display: flex; flex-direction: column; gap: 8px;
}
.tt-card h3 { margin: 0; font-size: 15px; font-weight: 650; }
.tt-card p { margin: 0; font-size: 12px; line-height: 1.6; opacity: 0.78; }
.tt-toggle {
  width: fit-content; border: 0; border-radius: 999px; padding: 7px 18px;
  font-size: 12.5px; font-weight: 600; cursor: pointer;
  background: var(--tt-accent); color: var(--tt-on-accent);
}
.tt-meta { display: flex; flex-wrap: wrap; gap: 6px; font-size: 12px; }
.tt-chip { padding: 2px 9px; border-radius: 999px; border: 1px solid color-mix(in srgb, currentColor 25%, transparent); background: color-mix(in srgb, currentColor 8%, transparent); font-variant-numeric: tabular-nums; }
.tt-chip-warn { color: oklch(0.55 0.18 30); }

/* ::view-transition 伪元素树挂在 <html> 下,不继承 .demo-stage 的变量 → duration/easing 由 demo 镜像到 :root */
::view-transition-old(root),
::view-transition-new(root) {
  animation-duration: var(--tt-duration, 500ms);
  animation-timing-function: var(--tt-easing, cubic-bezier(0.42, 0, 1, 1));
}
/* circle 档:阻断默认交叉淡化(Chrome 文档写法,调研 11§8)——旧快照置底、新快照被 clip-path 圆揭开 */
html[data-tt-reveal="circle"]::view-transition-old(root),
html[data-tt-reveal="circle"]::view-transition-new(root) {
  animation: none;
  mix-blend-mode: normal;
}
`;function Y({entryId:m,schema:h,locale:k}){const s=M(k),t=P(m,h),g=()=>({reveal:t.get("reveal"),duration:t.get("duration"),easing:t.get("easing")}),[l,j]=r.useState(g),[n,E]=r.useState("light"),[x,F]=r.useState(null),[f,v]=r.useState(!1),a=r.useRef(document.documentElement);r.useEffect(()=>t.subscribe(()=>{j(g())}),[t]),r.useEffect(()=>{const o=y();F(typeof o.startViewTransition=="function");const i=window.matchMedia("(prefers-reduced-motion: reduce)");v(i.matches);const c=d=>v(d.matches);return i.addEventListener("change",c),()=>i.removeEventListener("change",c)},[]),r.useEffect(()=>{const o=()=>{a.current.style.setProperty("--tt-duration",u(t.param("duration"),t.get("duration"))),a.current.style.setProperty("--tt-easing",u(t.param("easing"),t.get("easing")))};o();const i=t.subscribe(o);return()=>{i(),a.current.style.removeProperty("--tt-duration"),a.current.style.removeProperty("--tt-easing"),delete a.current.dataset.ttReveal}},[t]),r.useEffect(()=>(a.current.dataset.ttReveal=l.reveal,()=>{delete a.current.dataset.ttReveal}),[l.reveal]);const b=()=>y(),S=l.reveal==="direct"||x===!1||f,$=o=>{const i=n==="light"?"dark":"light",c=()=>T.flushSync(()=>E(i));if(S){c();return}if(l.reveal==="crossfade"){b().startViewTransition(c).finished.catch(()=>{});return}const d=o.clientX,p=o.clientY,N=Math.hypot(Math.max(d,window.innerWidth-d),Math.max(p,window.innerHeight-p));b().startViewTransition(c).ready.then(()=>{a.current.animate({clipPath:[`circle(0px at ${d}px ${p}px)`,`circle(${N}px at ${d}px ${p}px)`]},{duration:t.get("duration"),easing:u(t.param("easing"),t.get("easing")),pseudoElement:"::view-transition-new(root)"})}).catch(()=>{})},{reveal:w,duration:C}=l;return e.jsx(D,{entryId:m,schema:h,children:e.jsxs("div",{className:"tt-scene","data-theme":n,children:[e.jsxs("div",{className:"tt-card",children:[e.jsx("h3",{children:s(`换肤舞台 Theme stage · ${n}`,`Theme stage · ${n}`)}),e.jsx("p",{children:s("点下方按钮:换肤在快照回调内同步完成,圆形扩散只是快照表演。 Hit the button: the swap commits inside the snapshot callback; the circle is a snapshot performance.","Hit the button: the swap commits inside the snapshot callback; the circle is a snapshot performance.")}),e.jsx("button",{type:"button",className:"tt-toggle",onClick:$,children:s(`切到${n==="light"?"深色":"浅色"} Switch to ${n==="light"?"dark":"light"}`,`Switch to ${n==="light"?"dark":"light"}`)})]}),e.jsxs("div",{className:"tt-meta",children:[e.jsxs("span",{className:"tt-chip",children:["reveal: ",w]}),e.jsxs("span",{className:"tt-chip",children:["duration: ",C,"ms"]}),x===!1&&e.jsx("span",{className:"tt-chip tt-chip-warn",children:s("无 startViewTransition → 直切 / unsupported → hard cut","unsupported → hard cut")}),f&&e.jsx("span",{className:"tt-chip",children:s("reduced-motion → 直切 / hard cut","reduced-motion → hard cut")}),w==="direct"&&e.jsx("span",{className:"tt-chip",children:s("降级对照 / fallback control","fallback control")})]}),e.jsx("style",{children:R})]})})}export{Y as default};
