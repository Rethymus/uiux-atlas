import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as p}from"./index.DLkBFFtG.js";import{g as w}from"./color.wuk2HjYX.js";import{D as N,d as y}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const m=["lowest","low","container","high","highest"],h={lowest:"surface-container-lowest",low:"surface-container-low",container:"surface-container",high:"surface-container-high",highest:"surface-container-highest"},x={light:[.985,.96,.93,.9,.87],dark:[.06,.1,.14,.18,.22]},E=`
.ts-scene {
  position: absolute; inset: 0; display: flex; flex-direction: column; gap: 10px; padding: 16px;
  color-scheme: light dark;
  /* on-surface 取 M3 官方基线换算:亮 #1C1B1F → oklch(0.225 0.008 297)(调研 06§7);暗侧为演示值 */
  --ts-on-light: oklch(0.225 0.008 297);
  --ts-on-dark: oklch(0.92 0.01 297);
}
.ts-stack { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 8px; }
.ts-card {
  flex: 1; min-height: 0; border-radius: 12px; padding: 9px 13px;
  display: flex; flex-direction: column; justify-content: center; gap: 2px;
  border: 1px solid transparent;
  font-size: 12px;
  transition: transform 0.25s ease, border-color 0.25s ease, background-color 0.25s ease;
}
.ts-card h4 { margin: 0; font-size: 12.5px; font-weight: 650; }
.ts-card .ts-sub { opacity: 0.72; font-size: 11px; font-variant-numeric: tabular-nums; }
.ts-scene[data-mode="light"] .ts-card { color: var(--ts-on-light); }
.ts-scene[data-mode="dark"] .ts-card { color: var(--ts-on-dark); }
.ts-card[data-active="true"] {
  border-color: color-mix(in srgb, currentColor 45%, transparent);
  transform: translateX(6px);
}
.ts-card[data-active="true"] h4::after {
  content: " ← tier"; font-weight: 400; opacity: 0.7;
}
.ts-meta { display: flex; flex-wrap: wrap; gap: 6px; font-size: 12px; }
.ts-chip { padding: 2px 9px; border-radius: 999px; border: 1px solid rgb(128 138 160 / 0.35); background: color-mix(in srgb, var(--surface-2) 88%, transparent); font-variant-numeric: tabular-nums; }
.ts-note { font-size: 11px; opacity: 0.75; }
@media (max-width: 480px) {
  /* V31 窄屏:场景入文档流随内容长高,oklch 数值副行恢复——原先绝对定位 + 320 定高舞台
     装不下五张卡各两行,才把副行整行隐藏 */
  .ts-scene { position: static; width: 100%; padding: 10px; }
  .ts-card { padding: 6px 11px; }
}
@media (prefers-reduced-motion: reduce) {
  .ts-card { transition: none; }
  .ts-card[data-active="true"] { transform: none; }
}
`;function T({entryId:i,schema:c,locale:u}){const r=y(u),e=w(i,c),d=()=>({mode:e.get("mode"),tier:e.get("tier")}),[f,g]=p.useState(d);p.useEffect(()=>e.subscribe(()=>{g(d())}),[e]);const{mode:s,tier:a}=f,l=x[s]??x.light,b=e.get("hue"),v=e.get("chroma");return t.jsx(N,{entryId:i,schema:c,children:t.jsxs("div",{className:"ts-scene","data-mode":s,children:[t.jsx("div",{className:"ts-stack",children:m.map((o,k)=>{const n=l[k],j=a===o;return t.jsxs("div",{className:"ts-card","data-active":j,style:{backgroundColor:`oklch(${n} var(--ts-chroma) var(--ts-hue))`},children:[t.jsx("h4",{children:h[o]}),t.jsxs("span",{className:"ts-sub",children:["oklch(",n," · ",s,") · L×100 ≈ ",Math.round(n*100),r("(tone 模拟 / simulated)","(tone simulated)")]})]},o)})}),t.jsxs("div",{className:"ts-meta",children:[t.jsxs("span",{className:"ts-chip",children:["mode: ",s,r("(层级方向:提亮=前进)"," (brighter = forward)")]}),t.jsxs("span",{className:"ts-chip",children:["tier: ",h[a]??a," · oklch(",l[m.indexOf(a)]," ",v," ",b,")"]}),t.jsx("span",{className:"ts-note",children:r("五档角色名为官方(M3 博客,调研 02§B7);L 阶梯与 chroma 为演示值,官方逐档 tone 值未核实 / Tier names official; ladder values illustrative.","Tier names are official (M3 blog); the L ladder and chroma are illustrative; official per-tier tone values unverified.")})]}),t.jsx("style",{children:E})]})})}export{T as default};
