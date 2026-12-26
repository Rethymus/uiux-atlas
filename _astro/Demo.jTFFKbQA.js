import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as o}from"./index.DLkBFFtG.js";import{g as P}from"./color.wuk2HjYX.js";import{w as _}from"./urls.xI83nzwJ.js";import{D as J}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const Q=[{id:"gradient",zh:"渐变",en:"Gradient"},{id:"nebula",zh:"星空",en:"Nebula photo"},{id:"alps",zh:"雪山",en:"Alps photo"}],U=`
/* @property 注册角度:未注册的自定义属性不可插值——旋转的前提(Baseline 2024-07) */
@property --hg-spin {
  syntax: "<angle>";
  inherits: false;
  initial-value: 0deg;
}
.hg-scene { position: absolute; inset: 0; overflow: hidden; }
.hg-bg, .hg-bg img, .hg-gradient { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.hg-gradient {
  background:
    radial-gradient(60% 80% at 18% 22%, oklch(0.55 0.16 300 / 0.85), transparent 70%),
    radial-gradient(50% 70% at 82% 18%, oklch(0.5 0.14 30 / 0.8), transparent 68%),
    radial-gradient(70% 90% at 70% 85%, oklch(0.45 0.15 165 / 0.85), transparent 72%),
    oklch(0.22 0.05 265);
}
/* 光晕描边卡:环=双 mask 挖空;光=同源渐变的模糊孪生层(调研 17 §5.3) */
.hg-card {
  position: absolute;
  left: 50%;
  top: 50%;
  translate: -50% -50%;
  width: min(320px, calc(100% - 48px));
  padding: 22px 24px;
  border-radius: 18px;
  /* V26:卡面改为自带深色底(原 6% 白只靠背后照片兜底,浅色主题/亮照片下白字失对比);
     光晕环与玻璃模糊仍是主体,面固定深色、字固定浅色 */
  background: light-dark(rgb(15 22 34 / 0.88), rgb(15 22 34 / 0.7));
  -webkit-backdrop-filter: blur(12px) saturate(1.4);
  backdrop-filter: blur(12px) saturate(1.4);
  color: #f5f7fa;
  animation: hg-in 0.45s ease-out both;
}
.hg-card::before,
.hg-card::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  background: conic-gradient(
    from calc(var(--hg-angle) + var(--hg-spin)),
    rgb(255 176 32 / 0.9),
    rgb(255 86 168 / 0.9),
    rgb(86 128 255 / 0.9),
    rgb(255 176 32 / 0.9)
  );
  /* 挖空成细环:双 mask + exclude/xor(双写覆盖 Chromium/Safari/Firefox) */
  padding: var(--hg-ring);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  animation: hg-spin 6s linear infinite;
}
/* 锐利层:1px 级环 + 轻微 drop-shadow(线) */
.hg-card::before { filter: drop-shadow(0 0 6px rgb(255 150 80 / 0.45)); z-index: 1; }
/* 模糊孪生层:外溢 3px、blur、降透明度,垫在卡后(光) */
.hg-card::after {
  inset: -3px;
  padding: calc(var(--hg-ring) + 2px);
  filter: blur(var(--hg-blur));
  opacity: calc(var(--hg-op) / 100%);
  z-index: -1;
}
.hg-card > * { position: relative; }
.hg-card .hg-title { margin: 0 0 8px; font-size: 17px; font-weight: 650; line-height: 1.3; }
.hg-card p { margin: 0 0 14px; font-size: 12px; line-height: 1.6; opacity: 0.85; }
.hg-actions { display: flex; gap: 10px; flex-wrap: wrap; }
.hg-btn {
  border: 1px solid rgb(255 255 255 / 0.3);
  border-radius: 10px;
  padding: 6px 16px;
  font-size: 12px;
  cursor: pointer;
  color: #f5f7fa;
  background: transparent;
}
.hg-btn-primary { background: rgba(30, 90, 220, 0.85); border-color: transparent; color: #fff; }
.hg-toolbar {
  position: absolute;
  right: 12px;
  top: 12px;
  display: flex;
  gap: 2px;
  padding: 3px;
  border-radius: 999px;
  background: light-dark(rgb(12 16 24 / 0.86), rgb(12 16 24 / 0.72)); /* V26:浅色舞台上 72% 合成底偏亮(白字 4.27:1) */
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
}
.hg-toolbar button {
  border: 0;
  border-radius: 999px;
  padding: 4px 12px;
  font-size: 12px;
  cursor: pointer;
  color: rgba(255, 255, 255, 0.75);
  background: transparent;
}
.hg-toolbar button[aria-pressed="true"] { background: rgba(255, 255, 255, 0.25); color: #fff; }
.hg-note {
  position: absolute;
  left: 16px;
  bottom: 8px;
  margin: 0;
  max-width: 62%;
  font-size: 11px;
  padding: 3px 10px;
  border-radius: 8px;
  background: rgb(15 20 30 / 0.66);
  color: rgb(255 255 255 / 0.85);
}
@media (max-width: 480px) {
  .hg-note { display: none; }
  .hg-toolbar { top: auto; bottom: 12px; left: 12px; right: auto; }
}
@keyframes hg-spin {
  to { --hg-spin: 360deg; }
}
@keyframes hg-in {
  from { opacity: 0; translate: -50% calc(-50% + 8px); }
  to { opacity: 1; translate: -50% -50%; }
}
/* reduce:环静止在 90° 相位(保留静态光,不黑掉) */
@media (prefers-reduced-motion: reduce) {
  .hg-card { animation: none; }
  .hg-card::before,
  .hg-card::after {
    animation: none;
    --hg-spin: 90deg;
  }
}

/* ── 巡边光束形态(24 号前沿刷新 R1-C;Ant Design 6.4.0 官方 BorderBeam 的实现口径)──
   方形渐变层(边长 = size)沿容器边框巡游,遮罩只露出与边框重叠的部分,
   圆角 border-radius: inherit 跟随容器;官方约束 size < 2 × min(宽,高)。 */
.hg-card[data-form="beam"] {
  border-radius: var(--bb-radius);
  overflow: hidden; /* 光束裁进卡内;outset > 0 时放开让光外溢 */
}
.hg-card[data-form="beam"][data-outset="1"] { overflow: visible; }
/* halo 形态的双伪层在 beam 形态下关闭(避免 conic 环叠加) */
.hg-card[data-form="beam"]::before,
.hg-card[data-form="beam"]::after { content: none; }
/* 遮罩层:只露出与边框重叠的部分;beam 方块作为其子层被同一 mask 裁进环带 */
.bb-ring {
  position: absolute;
  inset: calc(var(--bb-outset) * -1);
  border-radius: inherit; /* 官方实现口径:圆角跟随容器(断言 2 的对象) */
  padding: calc(var(--bb-outset) + var(--bb-lw));
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  overflow: hidden;
  pointer-events: none;
  z-index: 1;
}
.bb-square {
  position: absolute;
  left: 0;
  top: 0;
  width: var(--bb-size);
  height: var(--bb-size);
  background: radial-gradient(
    closest-side,
    rgb(255 210 140 / 0.95),
    rgb(255 176 32 / 0.75) 42%,
    rgb(255 86 168 / 0.45) 62%,
    transparent 78%
  );
  /* 方形层沿边框矩形巡游(offset-path 基本形状,Baseline 2024 族;round 跟随容器圆角) */
  offset-path: rect(0 100% 100% 0 round var(--bb-radius));
  offset-distance: 0%;
  offset-rotate: 0deg;
  animation: bb-run var(--bb-dur) linear infinite;
}
@keyframes bb-run {
  to { offset-distance: 100%; }
}
/* 回退:不支持 offset-path: rect() 时光束停在起点静态显示(容器不受影响) */
@supports not (offset-path: rect(0 100% 100% 0 round 12px)) {
  .bb-square {
    offset-path: none;
    animation: none;
    left: calc(var(--bb-size) / -2);
    top: calc(var(--bb-size) / -2);
    opacity: 0.75;
  }
}
/* reduce:光束完全不可见(AntD 官方无障碍行为),容器本身不受影响 */
@media (prefers-reduced-motion: reduce) {
  .bb-ring { visibility: hidden; }
}
/* beam 形态读数条(左下,halo 说明文字只在 halo 形态渲染) */
.bb-readout {
  position: absolute;
  left: 16px;
  bottom: 8px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
  max-width: min(560px, calc(100% - 130px));
  font: 11px/1.5 ui-monospace, Menlo, Consolas, monospace;
  font-variant-numeric: tabular-nums;
}
.bb-readout:empty { display: none; }
.bb-chip {
  padding: 1px 9px;
  border-radius: 999px;
  background: rgb(12 16 24 / 0.66);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  color: rgba(255, 255, 255, 0.85);
  white-space: nowrap;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
}
.bb-chip b { color: #fff; font-weight: 650; }
.bb-chip[data-ok="1"] { color: rgb(190 255 205 / 0.95); }
.bb-chip[data-warn="1"] { color: rgb(255 205 140 / 0.98); }
.bb-chip[data-ok="0"] { color: rgb(255 205 195 / 0.98); }
@media (max-width: 480px) {
  .bb-readout { bottom: 56px; max-width: calc(100% - 24px); }
}
`;function oe({entryId:f,schema:v}){const r=P(f,v),[b,M]=o.useState("gradient"),[l,C]=o.useState(()=>r.get("form")),[h,$]=o.useState(()=>r.get("size")),[d,E]=o.useState(()=>r.get("count")),[w,A]=o.useState(()=>r.get("duration")),[k,D]=o.useState(()=>r.get("cornerRadius")),[F,q]=o.useState(()=>r.get("outset")),y=o.useRef(null),j=o.useRef(null),[p,L]=o.useState(()=>typeof window<"u"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches),[a,O]=o.useState({box:null,cardRadius:"",ringRadius:"",phases:[]});o.useEffect(()=>{const e=window.matchMedia("(prefers-reduced-motion: reduce)"),i=()=>L(e.matches);return e.addEventListener?.("change",i),()=>e.removeEventListener?.("change",i)},[]);const u=()=>{const e=y.current,i=j.current;if(!e||!i)return;const n=e.getBoundingClientRect(),H=getComputedStyle(e),V=getComputedStyle(i),W=Math.max(.001,r.get("duration")),K=Array.from(i.querySelectorAll(".bb-square"),m=>{const x=getComputedStyle(m).animationDelay,B=parseFloat(x);return((Number.isFinite(B)?-B:0)/W*360%360+360)%360}).sort((m,x)=>m-x);O({box:{w:Math.round(n.width),h:Math.round(n.height)},cardRadius:H.borderTopLeftRadius,ringRadius:V.borderTopLeftRadius,phases:K})};o.useEffect(()=>r.subscribe(()=>{C(r.get("form")),$(r.get("size")),E(r.get("count")),A(r.get("duration")),D(r.get("cornerRadius")),q(r.get("outset")),u()}),[r]),o.useEffect(()=>{if(l!=="beam")return;u();const e=()=>u();return window.addEventListener("resize",e,{passive:!0}),()=>window.removeEventListener("resize",e)},[l,h,d,w,k,p]);const s=l==="beam",g=a.box?Math.min(a.box.w,a.box.h):0,R=s&&a.box!==null&&h>=2*g,T=s&&a.cardRadius!==""&&a.cardRadius===a.ringRadius,z=360/Math.max(1,d),c=a.phases.length>=2?a.phases.slice(1).map((e,i)=>{const n=e-a.phases[i];return n>0?n:n+360}):[],N=c.length>0&&c.every(e=>Math.abs(e-z)<=2),S=e=>e.endsWith("px")?parseFloat(e):NaN,G=Number.isFinite(S(a.cardRadius))&&Math.abs(S(a.cardRadius)-k)<.5;return t.jsx(J,{entryId:f,schema:v,children:t.jsxs("div",{className:"hg-scene",children:[t.jsx("div",{className:"hg-bg","aria-hidden":"true",children:b==="gradient"?t.jsx("div",{className:"hg-gradient"}):t.jsx("img",{src:_(`photos/glass-${b}.jpg`),alt:"","aria-hidden":"true",width:1600,height:1067,loading:"lazy",decoding:"async"})}),t.jsxs("div",{className:"hg-card",ref:y,"data-form":l,"data-outset":s&&F>0?"1":void 0,children:[s&&t.jsx("span",{className:"bb-ring",ref:j,"aria-hidden":"true",style:{display:p?"none":void 0},children:Array.from({length:d},(e,i)=>t.jsx("span",{className:"bb-square",style:{animationDelay:`${(-(w/d*i)).toFixed(3)}s`}},i))}),t.jsx("p",{className:"hg-title",children:s?"巡边光束 BorderBeam":"光晕描边 Halo Border"}),t.jsx("p",{children:s?"方形渐变层沿边框巡游,遮罩只露重叠 / A square gradient layer travels the border; the mask exposes the overlap.":"锐利层做线,模糊层做光 / The sharp layer is the line; the blurred layer is the light."}),t.jsxs("div",{className:"hg-actions",children:[t.jsx("button",{type:"button",className:"hg-btn hg-btn-primary",children:"主操作 Action"}),t.jsx("button",{type:"button",className:"hg-btn",children:"取消 Cancel"})]})]}),t.jsx("div",{className:"hg-toolbar",role:"group","aria-label":"背景切换 Backdrop switcher",children:Q.map(e=>t.jsx("button",{type:"button","aria-pressed":b===e.id,title:e.en,onClick:()=>M(e.id),children:e.zh},e.id))}),s?t.jsxs("div",{className:"bb-readout","aria-live":"polite",children:[t.jsxs("span",{className:"bb-chip","data-warn":a.box&&R?"1":void 0,children:["size ",t.jsxs("b",{children:[h,"px"]}),a.box?R?` ≥ 2×min(${a.box.w}, ${a.box.h}) = ${2*g}px → 报警:上下边同亮(官方约束 size < 2×min)`:`< 2×min(${a.box.w}, ${a.box.h}) = ${2*g}px ✓`:" 测量中…"]}),t.jsxs("span",{className:"bb-chip","data-ok":T&&G?"1":a.cardRadius?"0":void 0,children:["容器 radius ",t.jsx("b",{children:a.cardRadius||"—"})," = 光束层 ",t.jsx("b",{children:a.ringRadius||"—"}),a.cardRadius?"(border-radius: inherit;改 cornerRadius 参数,两值同步变化)":""]}),t.jsx("span",{className:"bb-chip","data-ok":p?"1":void 0,children:p?"prefers-reduced-motion: reduce → 光束已隐藏(官方行为,容器不受影响)":"reduce 未生效:光束巡游中;reduce 生效时本层 visibility: hidden"}),t.jsx("span",{className:"bb-chip","data-ok":c.length>0?N?"1":"0":void 0,children:c.length>0?`count ${d} → 相邻角向相位差 ${c.map(e=>e.toFixed(1)).join("/")}°,理想 ${z.toFixed(0)}°(误差 ≤ 2°${N?" ✓":" ✗"})`:"count = 1:无相邻相位差可测 / a single beam has no adjacent spacing"})]}):t.jsx("p",{className:"hg-note",children:"调 angle 换起始相位、glowBlur 换光的弥散;光晕层不拦截指针。/ Turn angle for a new phase, glowBlur for the light's spread; the halo never catches the pointer."}),t.jsx("style",{children:U})]})})}export{oe as default};
