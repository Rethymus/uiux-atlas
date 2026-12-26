import{j as a}from"./jsx-runtime.D_zvdyIk.js";import{r as F}from"./index.DLkBFFtG.js";import{g as D,o as c,c as k}from"./color.wuk2HjYX.js";import{D as S}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const l=t=>{const o=t.replace("#","");return[0,2,4].map(r=>parseInt(o.slice(r,r+2),16)/255)},f=t=>"#"+t.map(o=>Math.round(o*255).toString(16).padStart(2,"0")).join("").toUpperCase(),s={canvas:"#FFFBFE",surface:"#FFFFFF",overlay:"#FFFFFF",fg:"#1C1B1F",badge:"#B3261E"},x=t=>f(l(t).map(o=>1-o)),i={canvas:x(s.canvas),surface:x(s.surface),overlay:x(s.overlay),fg:x(s.fg),badge:s.badge},A=`
.dp-scene {
  position: absolute; inset: 0; display: flex; gap: 14px; padding: 48px 16px 16px; /* V26 顶部安全区:左上角是铭牌(.stage-plate,下缘 40px),内容从 48px 起排 */
  --dp-canvas: var(--dp-canvas-v, #FFFBFE);
  --dp-surface: var(--dp-surface-v, #FFFFFF);
  --dp-fg: var(--dp-fg-v, #1C1B1F);
  --dp-accent: var(--dp-accent-v, #6750A4);
  --dp-on-accent: var(--dp-on-accent-v, #FFFFFF);
  --dp-badge: var(--dp-badge-v, #B3261E);
  --dp-shadow: var(--dp-shadow-v, 0 6px 16px rgba(0, 0, 0, 0.18));
  background: var(--dp-canvas); color: var(--dp-fg);
  border-radius: 14px;
}
.dp-window {
  flex: 1.35; min-width: 0; display: flex; flex-direction: column; gap: 10px;
}
.dp-bar {
  padding: 9px 14px; border-radius: 11px; font-size: 12px; font-weight: 650;
  background: var(--dp-surface); box-shadow: var(--dp-shadow);
  transition: background-color 0.25s ease, color 0.25s ease, box-shadow 0.25s ease;
  animation: dp-in 0.4s ease-out both;
}
.dp-card {
  flex: 1; padding: 14px 16px; border-radius: 13px;
  background: var(--dp-surface); box-shadow: var(--dp-shadow);
  display: flex; flex-direction: column; gap: 9px;
  transition: background-color 0.25s ease, color 0.25s ease, box-shadow 0.25s ease;
  animation: dp-in 0.4s ease-out 60ms both;
}
.dp-card h3 { margin: 0; font-size: 15px; }
.dp-card p { margin: 0; font-size: 12px; line-height: 1.6; opacity: 0.8; }
.dp-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.dp-btn {
  border: 0; border-radius: 999px; padding: 7px 16px; font-size: 12.5px; font-weight: 600; cursor: pointer;
  background: var(--dp-accent); color: var(--dp-on-accent);
  transition: background-color 0.25s ease, color 0.25s ease;
}
.dp-badgeChip {
  padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 650;
  color: var(--dp-badge); border: 1px solid color-mix(in srgb, var(--dp-badge) 55%, transparent);
  background: color-mix(in srgb, var(--dp-badge) 12%, transparent);
  transition: color 0.25s ease, border-color 0.25s ease, background-color 0.25s ease;
}
.dp-figure {
  height: 58px; border-radius: 10px; position: relative; overflow: hidden;
  background: linear-gradient(120deg, #ffffff 0%, #e8ecf4 55%, #dfe6f1 100%);
}
.dp-figure::after {
  content: ""; position: absolute; inset: 0; background: rgba(8, 6, 12, var(--dp-dim, 0));
  transition: background-color 0.25s ease;
}
.dp-figure[data-glow="true"]::before {
  content: "白底图未处理 → 暗底上发光"; position: absolute; z-index: 1; inset-inline: 0; top: 50%;
  translate: 0 -50%; text-align: center; font-size: 10.5px; font-weight: 650; color: #451a1a;
}
.dp-panel { flex: 1; min-width: 240px; display: flex; flex-direction: column; gap: 8px; font-size: 12px; }
.dp-metric {
  background: var(--dp-surface); border: 1px solid color-mix(in srgb, var(--dp-fg) 18%, transparent); border-radius: 11px; /* 读数卡跟随场景表面,不再写死白底 (V25) */
  padding: 9px 11px; display: flex; align-items: center; gap: 9px;
  animation: dp-in 0.4s ease-out 120ms both;
}
.dp-metric b { font-size: 16px; font-variant-numeric: tabular-nums; }
.dp-metric span { flex: 1; font-size: 11px; line-height: 1.45; opacity: 0.74; } /* 说明字由前景色降透明度得到,深浅两套都达标 (V25) */
.dp-badge { font-size: 10px; font-weight: 650; border-radius: 999px; padding: 2px 8px; font-variant-numeric: tabular-nums; }
.dp-badge[data-ok="true"] { background: oklch(0.86 0.09 150); color: oklch(0.35 0.09 150); }
.dp-badge[data-ok="false"] { background: oklch(0.88 0.07 25); color: oklch(0.42 0.15 25); }
.dp-controls { display: flex; flex-direction: column; gap: 6px; }
.dp-chips { display: flex; gap: 2px; padding: 3px; border-radius: 999px; background: #e6e9ee; align-self: flex-start; }
.dp-chips button {
  border: 0; border-radius: 999px; padding: 4px 12px; font-size: 11.5px; cursor: pointer;
  color: #374151; background: transparent;
}
.dp-chips button[aria-pressed="true"] { background: #fff; font-weight: 650; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.14); }
.dp-legend { display: flex; flex-wrap: wrap; gap: 4px; }
.dp-legend span {
  font-size: 10.5px; font-weight: 600; padding: 2px 8px; border-radius: 999px;
  border: 1px dashed rgba(0, 0, 0, 0.25); color: #5b6472;
}
.dp-legend span[data-on="true"] { border-style: solid; color: #0b1220; background: #fff; }
.dp-note { font-size: 11px; line-height: 1.5; margin: 0; opacity: 0.74; }
@keyframes dp-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
@media (max-width: 560px) {
  .dp-scene { flex-direction: column; overflow: auto; }
}
@media (max-width: 900px) {
  /* V27 窄屏(≤900px,桌面档不受影响):场景原先 absolute inset:0 不把舞台撑高,
     320px 定高装不下「窗口样例 + 读数面板」双列,768 档策略切换按钮伸出舞台下缘 3px。
     改文档流让舞台随内容长高;窄屏档舞台铭牌已由站点整档隐藏,48px 顶部安全区一并让位。
     面板 min-width 240 一并放开:561–700 视口下双列按可用宽度均分,不再硬挤。 */
  .dp-scene { position: static; padding: 16px; }
  .dp-panel { min-width: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .dp-bar, .dp-card, .dp-metric { animation: none; }
  .dp-bar, .dp-card, .dp-btn, .dp-badgeChip, .dp-figure, .dp-figure::after { transition: none; }
}
/* V27 补(成品目检):策略切换的三枚按钮(「浅色参照 / 直接反转 / 语义四模式」)在 212px 的面板里差约 20px 放不下,
   按钮文字折成「语义四模 / 式」;手机档三枚等分一行、不折行 */
@media (max-width: 640px) {
  .dp-chips { align-self: stretch; }
  .dp-chips button { flex: 1 1 0; min-width: 0; padding-inline: 4px; white-space: nowrap; }
}
`,B={base:0,raised:1,overlay:2};function G({entryId:t,schema:o}){const r=D(t,o),h=()=>({strategy:r.get("strategy"),elevation:r.get("elevation"),accentLight:r.get("accentLight"),accentDark:r.get("accentDark")}),[y,j]=F.useState(h);F.useEffect(()=>r.subscribe(()=>{j(h())}),[r]);const{strategy:n,elevation:m,accentLight:v,accentDark:N}=y,p=B[m],w=[c(.17,.012,297).rgb,c(.21,.014,297).rgb,c(.25,.016,297).rgb].map(f),E=f(c(.92,.01,297).rgb),z=f(c(.76,.075,25).rgb),e=n==="light"?{canvas:s.canvas,surface:p===0?s.canvas:p===1?s.surface:s.overlay,fg:s.fg,accent:v,onAccent:"#FFFFFF",badge:s.badge,shadow:"0 6px 16px rgba(0, 0, 0, 0.18)",dim:0,glow:!1}:n==="dark-inverted"?{canvas:i.canvas,surface:p===0?i.canvas:p===1?i.surface:i.overlay,fg:i.fg,accent:v,onAccent:i.fg,badge:i.badge,shadow:"0 6px 16px rgba(0, 0, 0, 0.55)",dim:0,glow:!0}:{canvas:w[0],surface:w[p],fg:E,accent:N,onAccent:"#381E72",badge:z,shadow:"0 6px 16px rgba(0, 0, 0, 0.32)",dim:.25,glow:!1},b=k(l(e.fg),l(e.surface)),u=k(l(e.accent),l(e.surface)),g=n==="dark-semantic",C={colorScheme:n==="light"?"light only":"dark","--dp-canvas-v":e.canvas,"--dp-surface-v":e.surface,"--dp-fg-v":e.fg,"--dp-accent-v":e.accent,"--dp-on-accent-v":e.onAccent,"--dp-badge-v":e.badge,"--dp-shadow-v":e.shadow,"--dp-dim":String(e.dim)};return a.jsxs(S,{entryId:t,schema:o,children:[a.jsxs("div",{className:"dp-scene",style:C,"data-strategy":n,children:[a.jsxs("div",{className:"dp-window",children:[a.jsx("div",{className:"dp-bar",children:"窗口栏 Window bar(base 层)"}),a.jsxs("div",{className:"dp-card",children:[a.jsx("h3",{children:n==="dark-semantic"?"语义暗色卡片":n==="dark-inverted"?"直接反转卡片":"浅色卡片"}),a.jsxs("p",{children:["表面 ",e.surface," · 文字 ",e.fg,n==="dark-inverted"&&" · 三档层级无差异,层级表达失效"]}),a.jsxs("div",{className:"dp-row",children:[a.jsx("button",{type:"button",className:"dp-btn",children:"主操作 Action"}),a.jsx("span",{className:"dp-badgeChip",children:"状态 Status"})]}),a.jsx("div",{className:"dp-figure","data-glow":e.glow,"aria-hidden":"true"})]})]}),a.jsxs("div",{className:"dp-panel",children:[a.jsxs("div",{className:"dp-metric",children:[a.jsxs("b",{children:[b.toFixed(2),":1"]}),a.jsx("span",{children:"正文/表面(WCAG;语义暗色三档实测 15.09 / 13.97 / 12.64,纯反转白黑 21:1 为过冲)"}),a.jsxs("span",{className:"dp-badge","data-ok":b>=4.5,children:["AA ",b>=4.5?"✓":"✗"]})]}),a.jsxs("div",{className:"dp-metric",children:[a.jsxs("b",{children:[u.toFixed(2),":1"]}),a.jsx("span",{children:"accent/表面(非文本 3:1 闸;语义暗色 #D0BCFF 对暗表面实测 11.25:1)"}),a.jsxs("span",{className:"dp-badge","data-ok":u>=3,children:["3:1 ",u>=3?"✓":"✗"]})]}),a.jsxs("div",{className:"dp-controls",children:[a.jsx("div",{className:"dp-chips",role:"group","aria-label":"策略 Strategy",children:["light","dark-inverted","dark-semantic"].map(d=>a.jsx("button",{type:"button","aria-pressed":n===d,onClick:()=>r.set("strategy",d),children:d==="light"?"浅色参照":d==="dark-inverted"?"直接反转":"语义四模式"},d))}),a.jsx("div",{className:"dp-chips",role:"group","aria-label":"层级 Elevation",children:["base","raised","overlay"].map(d=>a.jsx("button",{type:"button","aria-pressed":m===d,onClick:()=>r.set("elevation",d),children:d==="base"?"基面":d==="raised"?"抬升":"浮层"},d))})]}),a.jsxs("div",{className:"dp-legend","aria-label":"四模式清单",children:[a.jsx("span",{"data-on":g,children:"① 分层 base/elevated"}),a.jsx("span",{"data-on":g,children:"② 饱和度 提亮降饱和"}),a.jsx("span",{"data-on":g,children:"③ 阴影 → 表面提亮"}),a.jsx("span",{"data-on":g,children:"④ 品牌色换对 + 图片压暗"})]}),a.jsx("p",{className:"dp-note",children:"语义暗色的表面阶为演示值(官方逐档 elevation overlay 表未见于调研);M3 官方锚点:暗色 accent #D0BCFF / on-accent #381E72(调研 06§7)。Semantic dark surface values are a demo ladder; the official anchors are #D0BCFF / #381E72 (research 06 §7)."})]})]}),a.jsx("style",{children:A})]})}export{G as default};
