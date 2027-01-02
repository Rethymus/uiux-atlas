import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as n}from"./index.DLkBFFtG.js";import{D as j,d as z}from"./DemoStage.Dx5wmvI7.js";import{g as N}from"./color.wuk2HjYX.js";import{w as P}from"./urls.xI83nzwJ.js";import"./shareLink.m3Dz0cQV.js";import"./platform-capabilities.B_ZGtmfQ.js";const B=[{id:"gradient",zh:"渐变",en:"Gradient"},{id:"alps",zh:"雪山",en:"Alps photo"},{id:"nebula",zh:"星空",en:"Nebula photo"}],S=`
.demo-stage {
  --sh-intensity: 0.5;
  --sh-height: 6px;
  --sh-hairline: 0.5px;
  /* 光斑位置(动态版消费):默认顶光(元素上方) */
  --sh-x: 50%;
  --sh-y: -30%;
}
.sh-scene { position: absolute; inset: 0; overflow: hidden; }
.sh-bg, .sh-bg img, .sh-gradient { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.sh-gradient {
  background:
    radial-gradient(60% 80% at 18% 22%, oklch(0.72 0.19 300 / 0.9), transparent 70%),
    radial-gradient(50% 70% at 82% 18%, oklch(0.78 0.15 85 / 0.85), transparent 68%),
    radial-gradient(70% 90% at 70% 85%, oklch(0.62 0.2 165 / 0.9), transparent 72%),
    oklch(0.32 0.08 265);
}
/* 玻璃卡:深色玻璃配方(rgba(17,25,40,0.55),superdesign.dev,见 glassmorphism 条目);
   V26 加深至 0.78(浅色主题 0.9):半透明档在浅色主题 / 亮照片上合成底不再满足白字 4.5:1,面仍固定深色 */
.sh-card {
  position: absolute;
  left: 50%;
  top: 50%;
  translate: -50% -50%;
  width: min(320px, calc(100% - 48px));
  padding: 22px 24px;
  border-radius: 18px;
  background-color: light-dark(rgb(17 25 40 / 0.9), rgba(17, 25, 40, 0.78));
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.25);
  color: #f5f7fa;
}
/* 高光层:纯装饰、不参与事件 */
.sh-card::before {
  content: "";
  position: absolute;
  border-radius: inherit;
  pointer-events: none;
}
/* 静态版:顶缘天光带(inset 高光,配方:inset 0 0 auto 0 + height 6px + 白 0.5 渐变) */
.sh-scene[data-lighting="static"] .sh-card::before {
  inset: 0 0 auto 0;
  height: var(--sh-height);
  background: linear-gradient(hsl(0 0% 100% / var(--sh-intensity)), transparent);
}
/* 静态 hairline:顶缘同色细线(0.5px,调研 09 §1.4d 推导惯例) */
.sh-card {
  box-shadow:
    inset 0 var(--sh-hairline) 0 0 hsl(0 0% 100% / var(--sh-intensity)),
    0 8px 32px rgba(0, 0, 0, 0.25);
}
/* 动态版:radial 光斑,中心随指针写入的 --sh-x/--sh-y 移动 */
.sh-scene[data-lighting="pointer"] .sh-card::before {
  inset: 0;
  height: auto;
  background: radial-gradient(
    170px circle at var(--sh-x) var(--sh-y),
    hsl(0 0% 100% / var(--sh-intensity)),
    transparent 75%
  );
}
.sh-card h3 { margin: 0 0 8px; font-size: 17px; font-weight: 650; }
.sh-card p { margin: 0 0 14px; font-size: 12px; line-height: 1.6; opacity: 0.82; }
.sh-actions { display: flex; gap: 10px; }
.sh-btn {
  border: 1px solid hsl(0 0% 100% / 0.3);
  border-radius: 9px;
  padding: 6px 16px;
  font-size: 12px;
  cursor: pointer;
  color: #f5f7fa;
  background: transparent;
}
.sh-btn-primary { background: rgba(30, 90, 220, 0.85); border-color: transparent; }
.sh-toolbar {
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
.sh-toolbar button {
  border: 0;
  border-radius: 999px;
  padding: 4px 12px;
  font-size: 12px;
  cursor: pointer;
  color: rgba(255, 255, 255, 0.75);
  background: transparent;
}
.sh-toolbar button[aria-pressed="true"] { background: rgba(255, 255, 255, 0.25); color: #fff; }
.sh-note {
  position: absolute;
  left: 16px;
  bottom: 8px;
  margin: 0;
  max-width: 60%;
  font-size: 11px;
  padding: 3px 10px;
  border-radius: 8px;
  background: rgb(15 20 30 / 0.66);
  color: rgb(255 255 255 / 0.85);
}
@media (max-width: 480px) {
  .sh-note { display: none; }
}
@keyframes sh-in {
  from { opacity: 0; translate: -50% calc(-50% + 8px); }
  to { opacity: 1; translate: -50% -50%; }
}
.sh-card { animation: sh-in 0.4s ease-out both; }
@media (prefers-reduced-motion: reduce) {
  .sh-card { animation: none; }
}
`;function O({entryId:l,schema:p,locale:g}){const r=z(g),i=N(l,p),[a,x]=n.useState(()=>i.get("lighting")),[h,b]=n.useState("gradient"),d=n.useRef(null);n.useEffect(()=>i.subscribe(()=>{x(i.get("lighting"))}),[i]);const u=e=>{const s=d.current;if(!s)return;const o=s.getBoundingClientRect(),c=(k,v,w)=>Math.min(w,Math.max(v,k)),f=c((e.clientX-o.left)/o.width*100,-60,160),y=c((e.clientY-o.top)/o.height*100,-60,160);s.style.setProperty("--sh-x",`${f}%`),s.style.setProperty("--sh-y",`${y}%`)},m=()=>{const e=d.current;e&&(e.style.setProperty("--sh-x","50%"),e.style.setProperty("--sh-y","-30%"))};return t.jsx(j,{entryId:l,schema:p,children:t.jsxs("div",{className:"sh-scene","data-lighting":a,onPointerMove:a==="pointer"?u:void 0,onPointerLeave:a==="pointer"?m:void 0,children:[t.jsx("div",{className:"sh-bg","aria-hidden":"true",children:h==="gradient"?t.jsx("div",{className:"sh-gradient"}):t.jsx("img",{src:P(`photos/glass-${h}.jpg`),alt:"",width:1600,height:1067,loading:"lazy",decoding:"async"})}),t.jsxs("div",{ref:d,className:"sh-card",children:[t.jsx("h3",{children:r("顶缘受光 Top-edge light","Top-edge light")}),t.jsx("p",{children:r("光源固定,高光随元素与指针的相对位移移动 / One fixed light; the highlight follows relative motion.","One fixed light; the highlight follows relative motion.")}),t.jsxs("div",{className:"sh-actions",children:[t.jsx("button",{type:"button",className:"sh-btn sh-btn-primary",children:r("主操作 Action","Action")}),t.jsx("button",{type:"button",className:"sh-btn",children:r("取消 Cancel","Cancel")})]})]}),t.jsx("div",{className:"sh-toolbar",role:"group","aria-label":r("背景切换 Backdrop switcher","Backdrop switcher"),children:B.map(e=>t.jsx("button",{type:"button","aria-pressed":h===e.id,title:e.en,onClick:()=>b(e.id),children:r(e.zh,e.en)},e.id))}),t.jsx("p",{className:"sh-note",children:a==="pointer"?r("动态版:移动指针,光斑跟随(输入驱动);离开回位顶光。","Dynamic: move the pointer and the highlight follows (input-driven); it recenters on leave."):r("静态版:顶缘天光带 + 0.5px 同色 hairline;切到「随位移动态」体验光斑跟随。","Static: top-edge skylight band + 0.5px matching hairline; switch to the pointer mode to see the highlight follow.")}),t.jsx("style",{children:S})]})})}export{O as default};
