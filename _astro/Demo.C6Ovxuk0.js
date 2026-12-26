import{j as a}from"./jsx-runtime.D_zvdyIk.js";import{r as n}from"./index.DLkBFFtG.js";import{g as N}from"./color.wuk2HjYX.js";import{w as P}from"./urls.xI83nzwJ.js";import{D as R}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const A=[{id:"alps",zh:"雪山",en:"Alps photo"},{id:"nebula",zh:"星空",en:"Nebula photo"},{id:"gradient",zh:"渐变",en:"Gradient"}],k=[15,30,45,60,75];function S(o,l,r,x){const d=l+r-o,p=x*Math.PI/180,c=Math.cos(p)+Math.sin(p),s=o*o-d*d*(1-c*c);return s<0?NaN:d*c+Math.sqrt(s)-r}const z=`
.demo-stage {
  --glass-blur: 20px;
  --glass-fill: oklch(1 0 0 / 0.15);
  --glass-border: oklch(1 0 0 / 0.3);
  --glass-radius: 20px;
}
.gm-scene { position: absolute; inset: 0; overflow: hidden; }
.gm-bg { position: absolute; inset: 0; }
.gm-bg img,
.gm-gradient { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.gm-gradient {
  background:
    radial-gradient(60% 80% at 18% 22%, oklch(0.72 0.19 300 / 0.9), transparent 70%),
    radial-gradient(50% 70% at 82% 18%, oklch(0.78 0.15 85 / 0.85), transparent 68%),
    radial-gradient(70% 90% at 70% 85%, oklch(0.62 0.2 165 / 0.9), transparent 72%),
    oklch(0.32 0.08 265);
}
.gm-card {
  position: absolute;
  left: 50%;
  top: 50%;
  translate: -50% -50%;
  width: min(340px, calc(100% - 32px));
  padding: 24px 26px;
  background-color: var(--glass-fill);
  border: 1px solid var(--glass-border);
  border-radius: var(--glass-radius);
  -webkit-backdrop-filter: blur(var(--glass-blur));
  backdrop-filter: blur(var(--glass-blur));
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.25);
  /* dd-08(视觉评审·深色桌面):正文实测对比 3.73:1(<4.5 AA)——0.82 透明度把
     深色文字向亮背景洗淡。文字加深到 #131b2e(对实测最亮背景 (155,136,139)
     ≈5.2:1,AA 达标)且正文不再降透明度;深色变体在下方整卡反白,不受影响 */
  color: #131b2e;
  animation: gm-in 0.5s ease-out both;
}
.gm-card::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: rgba(17, 25, 40, 0.55);
  opacity: 0;
  transition: opacity 0.25s ease;
}
.gm-scene[data-variant="dark"] .gm-card { color: #f5f7fa; }
.gm-scene[data-variant="dark"] .gm-card::before { opacity: 1; }
.gm-card > * { position: relative; }
/* 标题降为 p 后,显式钉住原 h3 视觉(含对 .gm-card p 规则的 opacity/line-height 反制) */
.gm-card .gm-card-title { margin: 0 0 8px; font-size: 18px; font-weight: 650; line-height: 1.3; opacity: 1; }
/* dd-08:正文 opacity 1(原 0.82 是 3.73:1 不达标主因),颜色随 .gm-card 加深 */
.gm-card p { margin: 0 0 16px; font-size: 13px; line-height: 1.6; opacity: 1; }
/* VR-10(视觉评审·浅色与移动端):360px 下双语按钮文案「主操作/Action」被拆两行
   ——nowrap 保单行文案,wrap 允许整体换行兜底(窄卡不溢出) */
.gm-actions { display: flex; gap: 10px; flex-wrap: wrap; }
.gm-btn {
  border: 1px solid var(--glass-border);
  border-radius: calc(var(--glass-radius) / 2);
  padding: 7px 16px;
  font-size: 13px;
  cursor: pointer;
  color: inherit;
  white-space: nowrap;
}
.gm-btn-primary { background: rgba(30, 90, 220, 0.85); border-color: transparent; color: #fff; }
.gm-btn-ghost { background: transparent; }
.gm-toolbar {
  position: absolute;
  right: 12px;
  top: 12px;
  display: flex;
  gap: 2px;
  padding: 3px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.35);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
}
/* 窄屏(≤480px)钉到场景左下角:徽标在左上、卡片居中,左下是唯一空闲区 */
@media (max-width: 480px) {
  .gm-toolbar {
    top: auto;
    bottom: 12px;
    left: 12px;
    right: auto;
  }
}
.gm-toolbar button {
  border: 0;
  border-radius: 999px;
  padding: 4px 12px;
  font-size: 12px;
  cursor: pointer;
  color: rgba(255, 255, 255, 0.75);
  background: transparent;
  position: relative;
}
/* VR-09(视觉评审·浅色与移动端):背景切换钮命中区仅 ~26px(移动端该演示唯一
   可交互控件,误触率最高)——::after 扩热区至 ≈42px(全站 ::after 处方,
   spec §7);视觉药丸保持 26px 不变 */
.gm-toolbar button::after {
  content: "";
  position: absolute;
  inset: -8px;
}
.gm-toolbar button[aria-pressed="true"] { background: rgba(255, 255, 255, 0.25); color: #fff; }
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .gm-card { background-color: color-mix(in srgb, var(--glass-fill) 100%, #c7cfdb 65%); }
}
/* ── 嵌套圆角形态(24 号前沿刷新 R1-C):外框圆角 R、内边距 P 可调,──
   内层圆角 = max(0, R − P) 时两段弧才平行。对照形态「同一 token 套两层」
   是 AI 生成界面最常见破绽之一(kill-ai-slop 图鉴,Apache-2.0)。 */
.gm-scene[data-form="glass"] .gm-nested { display: none; }
.gm-scene[data-form="nested"] .gm-card { display: none; }
.gm-nested {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 18px 16px 44px;
}
.gm-nest-pair { display: flex; gap: 14px; flex-wrap: wrap; justify-content: center; }
.gm-nest-frame {
  margin: 0;
  width: min(250px, 100%);
  display: flex;
  flex-direction: column;
  gap: 6px;
  /* 嵌套形态为静态定位:复用绝对定位 .gm-card 的 gm-in(终态 translate:-50% -50%)
     会把位移永久固化(2026-12-09 复核实测左移 125px/上移 58px 被裁切)——
     本形态只做透明度入场 */
  animation: gm-fade 0.5s ease-out both;
}
.gm-nest-frame[data-kind="wrong"] { animation-delay: 0.08s; }
.gm-nest-outer {
  padding: var(--glass-pad);
  border: 1px solid var(--glass-border);
  border-radius: var(--glass-radius);
  background-color: var(--glass-fill);
  -webkit-backdrop-filter: blur(var(--glass-blur));
  backdrop-filter: blur(var(--glass-blur));
  color: #131b2e;
  animation: gm-fade 0.5s ease-out both;
}
.gm-nest-inner {
  padding: 12px 16px;
  border: 1px solid var(--glass-border);
  background: color-mix(in srgb, var(--glass-fill) 100%, #1a2130 55%);
  /* 内层不再叠 backdrop-filter:玻璃叠玻璃会让透出层互相发浑(本条目 avoid 清单) */
}
.gm-nest-frame[data-kind="correct"] .gm-nest-inner {
  border-radius: max(0px, calc(var(--glass-radius) - var(--glass-pad)));
}
/* 对照:同一个圆角 token 原样套在两层上——弧心错位 P,角部间隙外扩 */
.gm-nest-frame[data-kind="wrong"] .gm-nest-inner { border-radius: var(--glass-radius); }
.gm-nest-cap {
  margin: 0;
  font-size: 11px;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.82);
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.45);
}
.gm-nest-cap b { color: #fff; font-weight: 650; }
.gm-nest-readout {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  justify-content: center;
  max-width: min(560px, 100%);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}
.gm-nest-readout .gm-chip {
  padding: 2px 10px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.42);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  color: rgba(255, 255, 255, 0.85);
  white-space: nowrap;
}
.gm-nest-readout .gm-chip b { color: #fff; font-weight: 650; }
.gm-nest-readout [data-ok="1"] { color: rgb(190 255 205 / 0.95); }
.gm-nest-readout [data-ok="0"] { color: rgb(255 205 195 / 0.98); }
@media (max-width: 640px) {
  .gm-nested { padding-bottom: 66px; }
}
@keyframes gm-in {
  from { opacity: 0; translate: -50% calc(-50% + 10px); }
  to { opacity: 1; translate: -50% -50%; }
}
/* 嵌套形态专用:纯透明度入场(静态定位,禁用位移) */
@keyframes gm-fade {
  from { opacity: 0; }
  to { opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
  .gm-card { animation: none; }
  .gm-card::before { transition: none; }
  .gm-nest-frame, .gm-nest-outer { animation: none; }
}
`;function F({entryId:o,schema:l}){const r=N(o,l),[x,d]=n.useState(()=>r.get("variant")),[p,c]=n.useState(()=>r.get("form")),[s,v]=n.useState(()=>r.get("radius")),[t,j]=n.useState(()=>r.get("padding")),[b,w]=n.useState("alps");n.useEffect(()=>r.subscribe(()=>{d(r.get("variant")),c(r.get("form")),v(r.get("radius")),j(r.get("padding"))}),[r]);const g=Math.max(0,s-t),i=s<=0||t<=0||g<=0,y=k.map(e=>S(s,t,g,e)),u=Math.hypot(t,t),h=i?NaN:Math.max(...y.map(e=>Math.abs(e-t))),f=i?NaN:u-t,m=e=>Number.isFinite(e)?e.toFixed(1):"—";return a.jsxs(R,{entryId:o,schema:l,children:[a.jsxs("div",{className:"gm-scene","data-variant":x,"data-form":p,children:[a.jsx("div",{className:"gm-bg",children:b==="gradient"?a.jsx("div",{className:"gm-gradient"}):a.jsx("img",{src:P(`photos/glass-${b}.jpg`),alt:"","aria-hidden":"true",width:1600,height:1067,loading:"eager",fetchPriority:"high",decoding:"async"})}),a.jsxs("div",{className:"gm-card",children:[a.jsx("p",{className:"gm-card-title",children:"毛玻璃卡片 Glass Card"}),a.jsx("p",{children:"背景越丰富,玻璃越立体 / Glass only reads as glass over a rich backdrop."}),a.jsxs("div",{className:"gm-actions",children:[a.jsx("button",{type:"button",className:"gm-btn gm-btn-primary",children:"主操作 Action"}),a.jsx("button",{type:"button",className:"gm-btn gm-btn-ghost",children:"取消 Cancel"})]})]}),a.jsxs("div",{className:"gm-nested","aria-label":"嵌套圆角对照 Nested-corner comparison",children:[a.jsxs("div",{className:"gm-nest-pair",children:[a.jsxs("figure",{className:"gm-nest-frame","data-kind":"correct",children:[a.jsx("div",{className:"gm-nest-outer",children:a.jsx("div",{className:"gm-nest-inner",children:a.jsxs("p",{className:"gm-nest-cap",children:[a.jsx("b",{children:"内层 max(0, R−P)"})," / inner = max(0, R−P)"]})})}),a.jsxs("figcaption",{className:"gm-nest-cap",children:["正确:内层圆角 ",a.jsxs("b",{children:[g,"px"]})," / two arcs concentric"]})]}),a.jsxs("figure",{className:"gm-nest-frame","data-kind":"wrong",children:[a.jsx("div",{className:"gm-nest-outer",children:a.jsx("div",{className:"gm-nest-inner",children:a.jsxs("p",{className:"gm-nest-cap",children:[a.jsx("b",{children:"同一 token R"})," / same token on both"]})})}),a.jsx("figcaption",{className:"gm-nest-cap",children:"对照:弧心错位 P / arc centers drift apart by P"})]})]}),a.jsxs("div",{className:"gm-nest-readout","aria-live":"polite",children:[a.jsxs("span",{className:"gm-chip",children:["R = ",a.jsxs("b",{children:[s,"px"]})," · P = ",a.jsxs("b",{children:[t,"px"]})," → 内层圆角 = ",a.jsxs("b",{children:[g,"px"]})]}),a.jsx("span",{className:"gm-chip","data-ok":i?void 0:h<.5?"1":"0",children:i?"P ≥ R:内层退直角(max(0,·) 兜底) / P ≥ R clamps the inner radius to 0":`间距采样 ${k.join("/")}° 恒 = ${t}px(Δmax ${m(h)}px < 0.5 ✓ 两弧平行)`}),a.jsx("span",{className:"gm-chip","data-ok":i?void 0:f<.5?"1":"0",children:i?"调大 P 或 R 后重测角部间隙 / raise P or R to see the corner gap":`同一 token:弧心沿对角线错位 ${m(u)}px(理想 = P = ${m(t)}px,外扩 ${m(Math.max(0,f))}px,两弧在角部相交)✗ AI 生成界面最常见破绽`})]})]}),a.jsx("div",{className:"gm-toolbar",role:"group","aria-label":"背景切换 Backdrop switcher",children:A.map(e=>a.jsx("button",{type:"button","aria-pressed":b===e.id,title:e.en,onClick:()=>w(e.id),children:e.zh},e.id))})]}),a.jsx("style",{children:z})]})}export{F as default};
