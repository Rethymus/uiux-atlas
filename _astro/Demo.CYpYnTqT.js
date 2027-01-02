import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r}from"./index.DLkBFFtG.js";import{g as P}from"./color.wuk2HjYX.js";import{D as Y,d as _}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const T=500,G=7;function L(s,f,w,p){const i=3*s,m=3*(w-s)-i,n=1-i-m,b=3*f,x=3*(p-f)-b,E=1-b-x,F=a=>((n*a+m)*a+i)*a,v=a=>((E*a+x)*a+b)*a;return a=>{if(a<=0)return 0;if(a>=1)return 1;let k=0,o=1,d=a;for(let h=0;h<24;h+=1){const l=F(d);if(Math.abs(l-a)<1e-5)break;l<a?k=d:o=d,d=(k+o)/2}return v(d)}}const H=L(.3,0,.2,1),J=s=>`
/* 舞台主题令牌只作用于本舞台(不动站点主题);data-fx-theme 切换令牌组 */
.te-stage {
  position: absolute; inset: 0; overflow: hidden;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 12px; padding: var(--plate-h, 40px) 8px 8px;
  --te-bg-dark: #12161f;
  --te-bg-light: #eef1f6;
  --te-fg-dark: #e8ecf4;
  --te-fg-light: #1b2230;
  --te-liquid-dark: #1c2637;
  --te-liquid-light: #d8e1ee;
  --te-panel-dark: rgba(255, 255, 255, 0.06);
  --te-panel-light: rgba(15, 23, 42, 0.05);
  --te-line-dark: rgba(255, 255, 255, 0.16);
  --te-line-light: rgba(15, 23, 42, 0.16);
  background: var(--te-bg-dark);
  color: var(--te-fg-dark);
}
.te-stage[data-fx-theme="light"] {
  background: var(--te-bg-light);
  color: var(--te-fg-light);
}
/* 涌入层填充 = 目标主题底色,由 data-fx-target 决定 */
.te-stage[data-fx-target="dark"] { --te-flood-fill: var(--te-bg-dark); }
.te-stage[data-fx-target="light"] { --te-flood-fill: var(--te-bg-light); }
/* 常驻液面带:纯色遮罩的硬边被滤镜扭成沸腾液缘(双层渲染的普通元素层,spike S5) */
.te-band-body {
  position: absolute; left: -14%; right: -14%; top: 66%; bottom: -14%;
  background: var(--te-liquid-dark);
  filter: url("#${s}");
  pointer-events: none;
}
.te-stage[data-fx-theme="light"] .te-band-body { background: var(--te-liquid-light); }
.te-band-label {
  position: absolute; left: 14px; bottom: 12px; z-index: 2;
  margin: 0; font-size: 11px; letter-spacing: 0.04em; opacity: 0.72; pointer-events: none;
}
/* 涌入液层:体高 130%、top 100% 起步(整块藏在舞台下沿外),JS 逐帧 translateY 上涌 */
.te-flood { position: absolute; inset: 0; pointer-events: none; }
.te-flood-body {
  position: absolute; left: -14%; width: 128%; top: 100%; height: 130%;
  background: var(--te-flood-fill);
  filter: url("#${s}");
  will-change: transform;
}
.te-title { margin: 0; font-size: 16px; font-weight: 650; letter-spacing: 0.02em; }
.te-tags {
  display: flex; flex-wrap: wrap; justify-content: center; gap: 6px;
  font-size: 12px; font-variant-numeric: tabular-nums;
}
.te-tag {
  padding: 1px 10px; border-radius: 999px;
  border: 1px solid var(--te-line-dark); background: var(--te-panel-dark);
}
.te-stage[data-fx-theme="light"] .te-tag {
  border-color: var(--te-line-light); background: var(--te-panel-light);
}
.te-note { max-width: 560px; margin: 0; font-size: 12px; line-height: 1.6; opacity: 0.75; text-align: center; }
.te-toggle {
  position: absolute; top: 12px; right: 12px; z-index: 3;
  border: 1px solid var(--te-line-dark); border-radius: 999px;
  padding: 6px 14px; font-size: 12px; cursor: pointer;
  background: var(--te-panel-dark); color: inherit;
}
.te-stage[data-fx-theme="light"] .te-toggle {
  border-color: var(--te-line-light); background: var(--te-panel-light);
}
.te-toggle:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
.te-defs { position: absolute; }
`;function U({entryId:s,schema:f,locale:w}){const p=_(w),i=P(s,f),m=()=>({baseFrequency:i.get("baseFrequency"),scale:i.get("scale"),boil:i.get("boil")}),[n,b]=r.useState(m),[x,E]=r.useState("dark"),[F,v]=r.useState(null),[a,k]=r.useState(G),[o,d]=r.useState(!1),h=r.useRef("dark"),l=r.useRef(null),R=r.useRef(null),y=r.useRef(null),M=`te-turb-${s.replace(/[^a-zA-Z0-9_-]/g,"-")}`;r.useEffect(()=>i.subscribe(()=>{b(m())}),[i]),r.useEffect(()=>{const e=window.matchMedia("(prefers-reduced-motion: reduce)"),c=()=>d(e.matches);return c(),e.addEventListener("change",c),()=>e.removeEventListener("change",c)},[]),r.useEffect(()=>{if(o||n.boil<=0)return;let e=0,c=performance.now(),u=0;const S=1e3/n.boil,q=g=>{u+=g-c,c=g,u>=S&&(u%=S,k(N=>(N+1)%997)),e=requestAnimationFrame(q)};return e=requestAnimationFrame(q),()=>cancelAnimationFrame(e)},[o,n.boil]),r.useEffect(()=>()=>{l.current&&cancelAnimationFrame(l.current.raf)},[]);const j=e=>{h.current=e,E(e),v(null),y.current&&(y.current.style.transform="")},A=e=>{const c=R.current,u=y.current;if(!c||!u){j(e);return}const S=Math.max(1,u.getBoundingClientRect().height);v(e);const q=performance.now(),g={target:e,raf:0};l.current=g;const N=$=>{const z=Math.min(1,($-q)/T),B=H(z);if(u.style.transform=`translateY(${(-B*S).toFixed(2)}px)`,z>=1){l.current=null,j(e);return}g.raf=requestAnimationFrame(N)};g.raf=requestAnimationFrame(N)},D=()=>{const e=l.current;e&&(cancelAnimationFrame(e.raf),l.current=null,j(e.target))},C=()=>{D();const e=h.current==="dark"?"light":"dark";if(o){j(e);return}A(e)};return t.jsx(Y,{entryId:s,schema:f,children:t.jsxs("div",{ref:R,className:"te-stage","data-fx-stage":"","data-fx-theme":x,"data-fx-duration":o?"0":String(T),"data-fx-target":F??void 0,children:[t.jsx("p",{className:"te-title",children:p("湍流液缘 Turbulence Edge","Turbulence Edge")}),t.jsxs("div",{className:"te-tags",children:[t.jsxs("span",{className:"te-tag",children:["baseFrequency ",n.baseFrequency]}),t.jsxs("span",{className:"te-tag",children:["scale ",n.scale,"px"]}),t.jsxs("span",{className:"te-tag",children:["boil ",o?"0 (reduce)":n.boil,"/s"]}),t.jsxs("span",{className:"te-tag",children:["seed ",a]}),t.jsx("span",{className:"te-tag",children:o?"duration 0 (reduce)":`${T}ms`})]}),t.jsx("p",{className:"te-note",children:p("纯色遮罩硬边经 feTurbulence+feDisplacementMap 扭成液缘,seed 步进即沸腾 / The mask’s hard edge is warped by feTurbulence+feDisplacementMap; stepping the seed boils it. 位移 = scale × (噪声 − 0.5)。","The mask’s hard edge is warped into a liquid edge by feTurbulence+feDisplacementMap; stepping the seed boils it. Displacement = scale × (noise − 0.5).")}),t.jsx("div",{className:"te-band-body","aria-hidden":"true"}),t.jsx("p",{className:"te-band-label",children:"liquid edge · boiling seed"}),t.jsx("div",{className:"te-flood","aria-hidden":"true",children:t.jsx("div",{ref:y,className:"te-flood-body"})}),t.jsx("svg",{className:"te-defs",width:"0",height:"0","aria-hidden":"true",focusable:"false",children:t.jsx("defs",{children:t.jsxs("filter",{id:M,x:"-20%",y:"-20%",width:"140%",height:"140%",children:[t.jsx("feTurbulence",{type:"fractalNoise",baseFrequency:n.baseFrequency,numOctaves:2,seed:a,result:"n"}),t.jsx("feDisplacementMap",{in:"SourceGraphic",in2:"n",scale:n.scale,xChannelSelector:"R",yChannelSelector:"G"})]})})}),t.jsx("button",{type:"button",className:"te-toggle","data-fx-toggle":!0,onClick:C,children:p("切换主题 Toggle","Toggle")}),t.jsx("style",{children:J(M)})]})})}export{U as default};
