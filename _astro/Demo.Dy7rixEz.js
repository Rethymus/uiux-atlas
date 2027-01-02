import{j as n}from"./jsx-runtime.D_zvdyIk.js";import{r as f}from"./index.DLkBFFtG.js";import{g as C}from"./color.wuk2HjYX.js";import{D,d as M}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const w=[{zh:"Surface 表面",en:"Surface",varName:"--tf-card"},{zh:"On-Surface 表面文字",en:"On-Surface",varName:"--tf-fg"},{zh:"Primary 主色",en:"Primary",varName:"--tf-accent"},{zh:"Primary Container 主色容器",en:"Primary Container",varName:"--tf-accent-c"},{zh:"Surface Variant 表面变体",en:"Surface Variant",varName:"--tf-variant"},{zh:"Outline 描边",en:"Outline",varName:"--tf-line"}],r=w.length,V=`
.tf-scene {
  position: absolute; inset: 0; overflow: hidden;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px;
  padding: 8px;
  background: var(--fx-bg); color: var(--fx-fg);
}
/* 主题变量只作用于舞台内部(data-fx-theme 开关),不动站点主题 */
.tf-scene[data-fx-theme="light"] {
  --fx-bg: #f2efe8; --fx-card: #ffffff; --fx-fg: #1f2430;
  --fx-muted: #626b7a; --fx-accent: #6d4fe0; --fx-line: #dcd7cd;
}
.tf-scene[data-fx-theme="dark"] {
  --fx-bg: #14161b; --fx-card: #21252d; --fx-fg: #eceff5;
  --fx-muted: #9aa2b1; --fx-accent: #b3a1ff; --fx-line: #3c434e;
}
.tf-grid {
  display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px;
  width: min(520px, calc(100% - 24px));
  perspective: 900px; /* 六张卡共享一个灭点 */
}
.tf-card {
  display: flex; flex-direction: column; gap: 8px; padding: 12px;
  border: 1px solid var(--tf-line); border-radius: 14px;
  background: var(--tf-card); color: var(--tf-fg);
  transform: rotateY(0deg);
  transform-style: preserve-3d;
  backface-visibility: hidden;
}
/* 单面元素:两套配色变量表由 data-face 驱动(演示配色,文字对比按两套面分别核对) */
.tf-card[data-face="light"] {
  --tf-card: #ffffff; --tf-fg: #1f2430; --tf-line: #dcd7cd; --tf-muted: #626b7a;
  --tf-accent: #6d4fe0; --tf-accent-c: #e6ddff; --tf-variant: #ece8f0;
}
.tf-card[data-face="dark"] {
  --tf-card: #21252d; --tf-fg: #eceff5; --tf-line: #3c434e; --tf-muted: #9aa2b1;
  --tf-accent: #b3a1ff; --tf-accent-c: #3d3163; --tf-variant: #2b303a;
}
/* 两段翻转(曲线/不对称时序出处:调研 20§6.5,加速出 / 减速进 = M3 §5 原则):
   --tf-half-out 默认 200ms(40%)、--tf-half-in 默认 300ms(60%),随 duration 等比缩放 */
.tf-card[data-phase="out"] { animation: tf-out var(--tf-half-out) cubic-bezier(0.4, 0, 1, 1) forwards; }
.tf-card[data-phase="in"] { animation: tf-in var(--tf-half-in) cubic-bezier(0, 0, 0.2, 1) forwards; }
@keyframes tf-out { to { transform: rotateY(calc(var(--tf-sign) * 90deg)); } }
@keyframes tf-in {
  from { transform: rotateY(calc(var(--tf-sign) * 90deg)); }
  to { transform: rotateY(0deg); }
}
.tf-swatch { height: 34px; border-radius: 8px; border: 1px solid var(--tf-line); }
.tf-role { font-size: 12.5px; font-weight: 650; }
.tf-var { font-family: var(--font-mono); font-size: 10.5px; color: var(--tf-muted); }
.tf-meta { margin: 0; font-family: var(--font-mono); font-size: 11px; color: var(--fx-muted); text-align: center; padding: 0 12px; }
.tf-toggle {
  position: absolute; top: 12px; right: 12px; z-index: 2;
  padding: 6px 14px; border: 1px solid var(--fx-line); border-radius: 999px;
  background: var(--fx-card); color: var(--fx-fg);
  font-size: 12px; cursor: pointer;
}
.tf-toggle:focus-visible { outline: 2px solid var(--fx-accent); outline-offset: 2px; }
@media (max-width: 900px) {
  .tf-scene { position: relative; min-height: 320px; padding: var(--plate-h, 40px) 8px 10px; }
}
@media (max-width: 640px) {
  .tf-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
/* reduced-motion 双保险:JS 已瞬时换面;万一有相位残留也绝不动画 */
@media (prefers-reduced-motion: reduce) {
  .tf-card { animation: none !important; }
}
`;function H({entryId:E,schema:S,locale:k}){const v=M(k),l=C(E,S),$=()=>({stagger:l.get("stagger"),duration:l.get("duration"),direction:l.get("direction")}),[a,A]=f.useState($),[z,j]=f.useState("light"),[O,i]=f.useState(()=>Array(r).fill("idle")),[P,m]=f.useState(()=>Array(r).fill("light")),[g,R]=f.useState(!1),b=f.useRef([]),o=f.useRef("light");f.useEffect(()=>l.subscribe(()=>A($())),[l]),f.useEffect(()=>{const t=window.matchMedia("(prefers-reduced-motion: reduce)"),e=()=>R(t.matches);return e(),t.addEventListener("change",e),()=>t.removeEventListener("change",e)},[]);const p=()=>{b.current.forEach(t=>window.clearTimeout(t)),b.current=[]};f.useEffect(()=>()=>p(),[]);const x=Math.round(a.duration*.4),y=a.duration-x,N=a.duration+(r-1)*a.stagger,T=t=>a.direction==="left"?-1:a.direction==="right"||t%2===0?1:-1;f.useEffect(()=>{p(),i(Array(r).fill("idle")),m(Array(r).fill(o.current))},[a.stagger,a.duration,a.direction]),f.useEffect(()=>{g&&(p(),i(Array(r).fill("idle")),m(Array(r).fill(o.current)),j(o.current))},[g]);const L=()=>{const t=o.current,e=t==="light"?"dark":"light";if(o.current=e,p(),j(e),g){i(Array(r).fill("idle")),m(Array(r).fill(e));return}i(Array(r).fill("idle")),m(Array(r).fill(t)),w.forEach((h,d)=>{b.current.push(window.setTimeout(()=>{i(s=>s.map((c,u)=>u===d?"out":c))},d*a.stagger))})},Y=t=>{const e=t.target;if(!e.classList.contains("tf-card"))return;const h=Number(e.dataset.index);if(e.dataset.phase==="out"){const d=o.current;i(s=>s.map((c,u)=>u===h?"in":c)),m(s=>s.map((c,u)=>u===h?d:c))}else e.dataset.phase==="in"&&i(d=>d.map((s,c)=>c===h?"idle":s))};return n.jsx(D,{entryId:E,schema:S,children:n.jsxs("div",{className:"tf-scene","data-fx-stage":"","data-fx-theme":z,"data-fx-duration":g?0:N,style:{"--tf-half-out":`${x}ms`,"--tf-half-in":`${y}ms`},children:[n.jsx("div",{className:"tf-grid",onAnimationEnd:Y,children:w.map((t,e)=>n.jsxs("div",{className:"tf-card","data-index":e,"data-face":P[e],"data-phase":O[e],style:{"--tf-sign":T(e)},children:[n.jsx("i",{className:"tf-swatch",style:{background:`var(${t.varName})`}}),n.jsx("span",{className:"tf-role",children:v(t.zh,t.en)}),n.jsx("span",{className:"tf-var",children:t.varName})]},t.varName))}),n.jsx("p",{className:"tf-meta",children:v(`n=${r} · 单卡 ${a.duration}ms(转出 ${x} + 转回 ${y})· 错峰 ${a.stagger}ms · 总时长 ${N}ms = duration + (n−1)×stagger`,`n=${r} · ${a.duration}ms per card (out ${x} + in ${y}) · stagger ${a.stagger}ms · total ${N}ms = duration + (n−1)×stagger`)}),n.jsx("button",{type:"button",className:"tf-toggle","data-fx-toggle":!0,"aria-pressed":z==="dark",onClick:L,children:v("切换主题 Toggle theme","Toggle theme")}),n.jsx("style",{children:V})]})})}export{H as default};
