import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as N}from"./index.DLkBFFtG.js";import{g as z,o as v,c as y}from"./color.wuk2HjYX.js";import{D as M,d as B}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const p=a=>{const o=a.replace("#","");return[0,2,4].map(i=>parseInt(o.slice(i,i+2),16)/255)},j=a=>"#"+a.map(o=>Math.round(o*255).toString(16).padStart(2,"0")).join("").toUpperCase(),w={blue:{l:.62,c:.19,h:250,oklch:"oklch(0.62 0.19 250)"},crimson:{l:.58,c:.2,h:20,oklch:"oklch(0.58 0.2 20)"},forest:{l:.6,c:.15,h:150,oklch:"oklch(0.6 0.15 150)"}};function A(a,o,i){const t=k=>k*Math.PI/180,s=a.c*Math.cos(t(a.h)),m=a.c*Math.sin(t(a.h)),n=o.c*Math.cos(t(o.h)),x=o.c*Math.sin(t(o.h)),r=i/100,c=a.l*r+o.l*(1-r),d=s*r+n*(1-r),l=m*r+x*(1-r);return{l:c,c:Math.hypot(d,l),h:(Math.atan2(l,d)*180/Math.PI+360)%360}}const S={l:1,c:0,h:0},F=`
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
/* V30 单栏宽屏档(视口 901–1279,舞台 819–1197):工作台单栏、舞台铭牌整档隐藏,给铭牌留的 30px 顶部安全区让位;
   舞台比桌面的 842 窄 1–23px 时右列的 token 代码多折一行,备注伸出舞台下缘 8px,这里补回来(≥924 本就放得下) */
@media (min-width: 901px) and (max-width: 1279px) {
  .tk-scene { padding-top: 16px; }
}
@media (prefers-reduced-motion: reduce) {
  .tk-card, .tk-layer, .tk-metric { animation: none; }
  .tk-btn, .tk-dot, .tk-chip, .tk-card { transition: none; }
}
`;function V({entryId:a,schema:o,locale:i}){const t=B(i),s=z(a,o),m=()=>({theme:s.get("theme"),softBg:s.get("softBg")}),[n,x]=N.useState(m);N.useEffect(()=>s.subscribe(()=>{x(m())}),[s]);const r=w[n.theme],c=j(v(r.l,r.c,r.h).rgb),d=A(r,S,15),l=j(v(d.l,d.c,d.h).rgb),k=A(r,S,n.softBg),b=j(v(k.l,k.c,k.h).rgb),f=y(p("#FFFFFF"),p(c)),g=y(p(l),p(c)),u=y(p("#1C1B1F"),p(b)),T=["--tk-primary: var(--tk-brand);","--tk-primary-hover: color-mix(in oklab,","  var(--tk-brand), black calc(var(--tk-hover-mix)));","--tk-primary-soft: color-mix(in oklab,","  var(--tk-brand) calc(var(--tk-soft-bg)), transparent);","--tk-border: color-mix(in oklab,","  var(--tk-brand) calc(var(--tk-border-mix)), transparent);","--tk-on-primary: color-mix(in oklab, var(--tk-brand), white 85%);"].join(`
`);return e.jsxs(M,{entryId:a,schema:o,children:[e.jsxs("div",{className:"tk-scene","data-theme":n.theme,children:[e.jsxs("div",{className:"tk-card",children:[e.jsxs("div",{className:"tk-head",children:[e.jsx("span",{className:"tk-dot","aria-hidden":"true"}),e.jsx("b",{children:t(`多品牌换肤 Multi-brand theme · ${n.theme}`,`Multi-brand theme · ${n.theme}`)})]}),e.jsx("p",{children:t("卡片/按钮/徽章的 CSS 一个字都没改——上面只重挂了 primitive 层的 --tk-brand。 Not a byte of this card's CSS changed — only the primitive --tk-brand remounted above.","Not a byte of this card's CSS changed — only the primitive --tk-brand remounted above.")}),e.jsxs("div",{className:"tk-chipRow",children:[e.jsx("span",{className:"tk-chip",children:t("soft bg 语义底","soft bg surface")}),e.jsx("span",{className:"tk-chip",children:t("border 语义边","border stroke")}),e.jsx("span",{className:"tk-chip",children:t("on-primary 语义字","on-primary text")})]}),e.jsx("button",{type:"button",className:"tk-btn",children:t("主操作(hover 试加深)Action","Action")})]}),e.jsxs("div",{className:"tk-panel",children:[e.jsx("div",{className:"tk-chips",role:"group","aria-label":t("主题 Theme(primitive 层)","Theme (primitive layer)"),children:Object.keys(w).map(h=>e.jsx("button",{type:"button","aria-pressed":n.theme===h,onClick:()=>s.set("theme",h),children:h},h))}),e.jsxs("div",{className:"tk-layer",children:[e.jsxs("span",{className:"tk-layerTag","data-active":"true",children:["① primitive ",e.jsxs("em",{children:[t(`每主题一行 · brand ${c}`,`Per theme · brand ${c}`),n.theme==="blue"?t("(越域裁剪)"," (gamut-clipped)"):""]})]}),e.jsx("span",{className:"tk-code",children:`--tk-brand: ${r.oklch};`})]}),e.jsxs("div",{className:"tk-layer",children:[e.jsxs("span",{className:"tk-layerTag",children:["② semantic ",e.jsx("em",{children:t("主题无关 · color-mix 现场派生","theme-agnostic · derived live via color-mix")})]}),e.jsx("span",{className:"tk-code",children:T})]}),e.jsxs("div",{className:"tk-layer",children:[e.jsxs("span",{className:"tk-layerTag",children:["③ component ",e.jsx("em",{children:t("零 hex · 只消费语义变量","zero hex · consumes semantic vars only")})]}),e.jsx("span",{className:"tk-code",children:`.tk-btn { background: var(--tk-primary);
  color: var(--tk-on-primary); }
.tk-btn:hover { background: var(--tk-primary-hover); }`})]}),e.jsxs("div",{className:"tk-metric",children:[e.jsxs("b",{children:[f.toFixed(2),":1"]}),e.jsx("span",{children:t("白字 on 品牌底(三主题同配方实测 3.62 / 4.74 / 3.70——结论不跨主题搬运)","White on brand (3.62 / 4.74 / 3.70 across themes — not transferable)")}),e.jsxs("span",{className:"tk-badge","data-ok":f>=4.5,children:["AA ",f>=4.5?"✓":"✗"]})]}),e.jsxs("div",{className:"tk-metric",children:[e.jsxs("b",{children:[g.toFixed(2),":1"]}),e.jsx("span",{children:t(`on-brand(${l})on 品牌底:过 UI/大字档、不过正文 AA(3.06–3.90,补研 12§11 配方)`,`on-brand (${l}) on brand: passes UI/large text, fails body AA`)}),e.jsxs("span",{className:"tk-badge","data-ok":g>=4.5,children:["AA ",g>=4.5?"✓":"✗"]})]}),e.jsxs("div",{className:"tk-metric",children:[e.jsxs("b",{children:[u.toFixed(2),":1"]}),e.jsx("span",{children:t(`深字(#1C1B1F)on soft 语义底(${b}):淡底配深字是安全侧`,`Dark text (#1C1B1F) on soft surface (${b}): the safe side`)}),e.jsxs("span",{className:"tk-badge","data-ok":u>=4.5,children:["AA ",u>=4.5?"✓":"✗"]})]}),e.jsx("p",{className:"tk-off",children:t("当前浏览器不支持 color-mix(),语义层退化为中性灰兜底 token(@supports 回退),不冒认任何主题派生色。","This browser doesn't support color-mix(); the semantic layer falls back to neutral-gray tokens (@supports fallback) — no theme-derived colors are claimed.")}),e.jsx("p",{className:"tk-note",children:t("三套 primitive 值逐字取自补研 12§11 片段;三层架构为 Primer 实测分层 + Android「语义化分配 color role」同构(调研 06§10)。判定不四舍五入(调研 06§17);换主题 = 整组对比度重跑。","Primitive values verbatim from research 12§11; three layers mirror Primer's layering + Android's color roles (06§10). Verdicts never rounded (06§17).")})]})]}),e.jsx("style",{children:F})]})}export{V as default};
