import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as y}from"./index.DLkBFFtG.js";import{g as S,o as g,c as u}from"./color.wuk2HjYX.js";import{D as A}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const d=r=>{const a=r.replace("#","");return[0,2,4].map(e=>parseInt(a.slice(e,e+2),16)/255)},v=r=>"#"+r.map(a=>Math.round(a*255).toString(16).padStart(2,"0")).join("").toUpperCase(),j={blue:{l:.62,c:.19,h:250,oklch:"oklch(0.62 0.19 250)"},crimson:{l:.58,c:.2,h:20,oklch:"oklch(0.58 0.2 20)"},forest:{l:.6,c:.15,h:150,oklch:"oklch(0.6 0.15 150)"}};function N(r,a,e){const i=k=>k*Math.PI/180,n=r.c*Math.cos(i(r.h)),x=r.c*Math.sin(i(r.h)),s=a.c*Math.cos(i(a.h)),l=a.c*Math.sin(i(a.h)),o=e/100,h=r.l*o+a.l*(1-o),c=n*o+s*(1-o),p=x*o+l*(1-o);return{l:h,c:Math.hypot(c,p),h:(Math.atan2(p,c)*180/Math.PI+360)%360}}const w={l:1,c:0,h:0},M=`
.tk-scene {
  position: absolute; inset: 0; display: flex; gap: 14px; padding: 30px 16px 12px; background: #ffffff; color: #0b1220; /* 白底场景的字写死深色,不随站点主题 (V25) */
  /* ── 第 1 层 primitive(主题相关,data-theme 只换这一行)── */
  --tk-brand: #6b7280; /* 中性灰兜底,@supports 内按主题覆写 */
  /* ── 第 2 层 semantic(主题无关;color-mix 不支持时兜底保持中性灰,不冒认派生)── */
  --tk-primary: var(--tk-brand);
  --tk-primary-hover: #4b5563;
  --tk-primary-soft: #f3f4f6;
  --tk-border: rgba(107, 114, 128, 0.4);
  --tk-on-primary: #e5e7eb;
}
@supports (color: color-mix(in oklab, red, blue)) {
  /* 每套主题随 data-theme 同步声明 color-scheme。三套主题都是浅色,声明 light only 而非
     light dark——写 light dark 等于虚假声明支持暗色。触发条件:仅当用户在 Safari 27.3(beta)
     开启 Adaptive Dark Mode 且系统外观为深色时,未声明的浅色主题才会被整页二次暗化、品牌色
     被引擎算法改写(WebKit introducing-adaptive-dark-mode;css-color-adjust §2.5)。
     确有暗色配色的主题才声明 dark。 */
  .tk-scene[data-theme="blue"]    { --tk-brand: oklch(0.62 0.19 250); color-scheme: light only; }
  .tk-scene[data-theme="crimson"] { --tk-brand: oklch(0.58 0.2 20);  color-scheme: light only; }
  .tk-scene[data-theme="forest"]  { --tk-brand: oklch(0.6 0.15 150); color-scheme: light only; }
  .tk-scene {
    --tk-primary: var(--tk-brand);
    --tk-primary-hover: color-mix(in oklab, var(--tk-brand), black calc(var(--tk-hover-mix)));
    --tk-primary-soft: color-mix(in oklab, var(--tk-brand) calc(var(--tk-soft-bg)), transparent);
    --tk-border: color-mix(in oklab, var(--tk-brand) calc(var(--tk-border-mix)), transparent);
    --tk-on-primary: color-mix(in oklab, var(--tk-brand), white 85%);
  }
}
/* ── 第 3 层 component:零 hex,只消费语义变量 ── */
.tk-card {
  align-self: flex-start; /* V26:卡片按内容高、顶对齐——原先随右列拉伸到整栏高,下半张卡是空白 */
  flex: 1.15; min-width: 0; border: 1px solid var(--tk-border); border-radius: 13px;
  padding: 12px 14px; display: flex; flex-direction: column; gap: 8px; background: #ffffff;
  animation: tk-in 0.4s ease-out both;
  transition: border-color 0.25s ease;
}
.tk-head { display: flex; align-items: center; gap: 9px; }
.tk-dot { width: 18px; height: 18px; border-radius: 50%; background: var(--tk-primary); transition: background-color 0.25s ease; }
.tk-head b { font-size: 14px; }
.tk-card p { margin: 0; font-size: 12px; line-height: 1.6; color: #5b6472; }
.tk-chipRow { display: flex; gap: 6px; flex-wrap: wrap; }
.tk-chip {
  padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 600;
  background: var(--tk-primary-soft); color: #1c1b1f;
  border: 1px solid var(--tk-border);
  transition: background-color 0.25s ease, border-color 0.25s ease;
}
.tk-btn {
  width: fit-content; border: 0; border-radius: 999px; padding: 8px 18px;
  font-size: 12.5px; font-weight: 650; cursor: pointer;
  background: var(--tk-primary); color: var(--tk-on-primary);
  transition: background-color 0.25s ease;
}
.tk-btn:hover { background: var(--tk-primary-hover); }
.tk-panel { flex: 1; min-width: 265px; display: flex; flex-direction: column; gap: 4px; font-size: 12px; }
.tk-layer {
  background: #fff; border: 1px solid rgba(0, 0, 0, 0.1); border-radius: 11px; padding: 5px 10px;
  display: flex; flex-direction: column; gap: 1px;
  animation: tk-in 0.4s ease-out both;
}
.tk-layerTag { font-size: 10px; font-weight: 700; letter-spacing: 0.02em; color: #5b6472; }
.tk-layerTag[data-active="true"] { color: #0b1220; }
.tk-layerTag em { font-style: normal; color: #6b7280; font-weight: 500; } /* 白底 4.83:1;原 #9aa3b2 只有 2.5:1 (V25) */
.tk-code {
  font-family: ui-monospace, Consolas, monospace; font-size: 10px; color: #1c1b1f;
  white-space: pre-wrap; word-break: break-all; line-height: 1.35;
}
.tk-metric {
  display: flex; align-items: center; gap: 8px; background: #fff;
  border: 1px solid rgba(0, 0, 0, 0.1); border-radius: 11px; padding: 5px 10px;
  animation: tk-in 0.4s ease-out both;
}
.tk-metric b { font-size: 14px; font-variant-numeric: tabular-nums; }
.tk-metric span { flex: 1; color: #5b6472; font-size: 10px; line-height: 1.3; }
.tk-badge { font-size: 10px; font-weight: 650; border-radius: 999px; padding: 1px 6px; }
.tk-badge[data-ok="true"] { background: oklch(0.86 0.09 150); color: oklch(0.35 0.09 150); }
.tk-badge[data-ok="false"] { background: oklch(0.88 0.07 25); color: oklch(0.42 0.15 25); }
.tk-chips { display: flex; gap: 2px; padding: 3px; border-radius: 999px; background: #e6e9ee; align-self: flex-start; }
.tk-chips button {
  border: 0; border-radius: 999px; padding: 4px 12px; font-size: 11.5px; cursor: pointer;
  color: #374151; background: transparent;
}
.tk-chips button[aria-pressed="true"] { background: #fff; font-weight: 650; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.14); }
.tk-note { font-size: 10px; color: #5b6472; line-height: 1.35; margin: 0; }
.tk-off { display: none; padding: 8px 11px; border-radius: 10px; background: #fff4e5; color: #7a4b00; font-size: 11px; }
@supports not (color: color-mix(in oklab, red, blue)) {
  .tk-off { display: block; }
}
@keyframes tk-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
@media (max-width: 560px) {
  .tk-scene { flex-direction: column; overflow: auto; }
  .tk-panel { min-width: 0; }
}
@media (max-width: 900px) {
  /* V27 窄屏(≤900px,桌面档不受影响):场景原先 absolute inset:0 不把舞台撑高,
     320px 定高装不下「样例卡 + 三层 token 读数 + 对比度读数卡」,768 档 primitive 层
     标注、900 档 component 层代码分别伸出舞台下缘 4px / 19px。改文档流让舞台随内容
     长高;窄屏档舞台铭牌已由站点整档隐藏,30px 顶部安全区一并让位。 */
  .tk-scene { position: static; padding: 16px; }
  .tk-panel { min-width: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .tk-card, .tk-layer, .tk-metric { animation: none; }
  .tk-btn, .tk-dot, .tk-chip, .tk-card { transition: none; }
}
`;function I({entryId:r,schema:a}){const e=S(r,a),i=()=>({theme:e.get("theme"),softBg:e.get("softBg")}),[n,x]=y.useState(i);y.useEffect(()=>e.subscribe(()=>{x(i())}),[e]);const s=j[n.theme],l=v(g(s.l,s.c,s.h).rgb),o=N(s,w,15),h=v(g(o.l,o.c,o.h).rgb),c=N(s,w,n.softBg),p=v(g(c.l,c.c,c.h).rgb),k=u(d("#FFFFFF"),d(l)),b=u(d(h),d(l)),f=u(d("#1C1B1F"),d(p)),z=["--tk-primary: var(--tk-brand);","--tk-primary-hover: color-mix(in oklab,","  var(--tk-brand), black calc(var(--tk-hover-mix)));","--tk-primary-soft: color-mix(in oklab,","  var(--tk-brand) calc(var(--tk-soft-bg)), transparent);","--tk-border: color-mix(in oklab,","  var(--tk-brand) calc(var(--tk-border-mix)), transparent);","--tk-on-primary: color-mix(in oklab, var(--tk-brand), white 85%);"].join(`
`);return t.jsxs(A,{entryId:r,schema:a,children:[t.jsxs("div",{className:"tk-scene","data-theme":n.theme,children:[t.jsxs("div",{className:"tk-card",children:[t.jsxs("div",{className:"tk-head",children:[t.jsx("span",{className:"tk-dot","aria-hidden":"true"}),t.jsxs("b",{children:["多品牌换肤 Multi-brand theme · ",n.theme]})]}),t.jsx("p",{children:"卡片/按钮/徽章的 CSS 一个字都没改——上面只重挂了 primitive 层的 --tk-brand。 Not a byte of this card's CSS changed — only the primitive --tk-brand remounted above."}),t.jsxs("div",{className:"tk-chipRow",children:[t.jsx("span",{className:"tk-chip",children:"soft bg 语义底"}),t.jsx("span",{className:"tk-chip",children:"border 语义边"}),t.jsx("span",{className:"tk-chip",children:"on-primary 语义字"})]}),t.jsx("button",{type:"button",className:"tk-btn",children:"主操作(hover 试加深)Action"})]}),t.jsxs("div",{className:"tk-panel",children:[t.jsx("div",{className:"tk-chips",role:"group","aria-label":"主题 Theme(primitive 层)",children:Object.keys(j).map(m=>t.jsx("button",{type:"button","aria-pressed":n.theme===m,onClick:()=>e.set("theme",m),children:m},m))}),t.jsxs("div",{className:"tk-layer",children:[t.jsxs("span",{className:"tk-layerTag","data-active":"true",children:["① primitive ",t.jsxs("em",{children:["每主题一行 · brand ",l,n.theme==="blue"?"(越域裁剪)":""]})]}),t.jsx("span",{className:"tk-code",children:`--tk-brand: ${s.oklch};`})]}),t.jsxs("div",{className:"tk-layer",children:[t.jsxs("span",{className:"tk-layerTag",children:["② semantic ",t.jsx("em",{children:"主题无关 · color-mix 现场派生"})]}),t.jsx("span",{className:"tk-code",children:z})]}),t.jsxs("div",{className:"tk-layer",children:[t.jsxs("span",{className:"tk-layerTag",children:["③ component ",t.jsx("em",{children:"零 hex · 只消费语义变量"})]}),t.jsx("span",{className:"tk-code",children:`.tk-btn { background: var(--tk-primary);
  color: var(--tk-on-primary); }
.tk-btn:hover { background: var(--tk-primary-hover); }`})]}),t.jsxs("div",{className:"tk-metric",children:[t.jsxs("b",{children:[k.toFixed(2),":1"]}),t.jsx("span",{children:"白字 on 品牌底(三主题同配方实测 3.62 / 4.74 / 3.70——结论不跨主题搬运)"}),t.jsxs("span",{className:"tk-badge","data-ok":k>=4.5,children:["AA ",k>=4.5?"✓":"✗"]})]}),t.jsxs("div",{className:"tk-metric",children:[t.jsxs("b",{children:[b.toFixed(2),":1"]}),t.jsxs("span",{children:["on-brand(",h,")on 品牌底:过 UI/大字档、不过正文 AA(3.06–3.90,补研 12§11 配方)"]}),t.jsxs("span",{className:"tk-badge","data-ok":b>=4.5,children:["AA ",b>=4.5?"✓":"✗"]})]}),t.jsxs("div",{className:"tk-metric",children:[t.jsxs("b",{children:[f.toFixed(2),":1"]}),t.jsxs("span",{children:["深字(#1C1B1F)on soft 语义底(",p,"):淡底配深字是安全侧"]}),t.jsxs("span",{className:"tk-badge","data-ok":f>=4.5,children:["AA ",f>=4.5?"✓":"✗"]})]}),t.jsx("p",{className:"tk-off",children:"当前浏览器不支持 color-mix(),语义层退化为中性灰兜底 token(@supports 回退),不冒认任何主题派生色。"}),t.jsx("p",{className:"tk-note",children:"三套 primitive 值逐字取自补研 12§11 片段;三层架构为 Primer 实测分层 + Android「语义化分配 color role」同构(调研 06§10)。判定不四舍五入(调研 06§17);换主题 = 整组对比度重跑。"})]})]}),t.jsx("style",{children:M})]})}export{I as default};
