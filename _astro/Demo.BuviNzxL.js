import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as l}from"./index.DLkBFFtG.js";import{g as b}from"./color.wuk2HjYX.js";import{D as u,d as k}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const w=`
.fav-scene {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;
  width: 100%;
  padding: 8px;
}
/* —— 模拟浏览器标签条:随 scheme 一起翻暗,还原真实观感 —— */
.fav-chrome {
  width: min(560px, 100%);
  border-radius: 12px 12px 0 0;
  padding: 8px 10px 0;
  background: #d7dde5;
  transition: background 0.25s ease;
}
.fav-chrome[data-dark="true"] { background: #2a2d33; }
.fav-tabs { display: flex; gap: 6px; }
.fav-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 150px;
  padding: 4px 10px;
  border-radius: 8px 8px 0 0;
  font-size: 11px;
  background: #f4f6f9;
  color: rgba(15, 23, 42, 0.72);
  white-space: nowrap;
  overflow: hidden;
}
.fav-tab[data-active="true"] { background: #ffffff; color: rgba(15, 23, 42, 0.9); }
.fav-chrome[data-dark="true"] .fav-tab { background: #3a3e46; color: rgba(255, 255, 255, 0.6); }
.fav-chrome[data-dark="true"] .fav-tab[data-active="true"] { background: #4a4f59; color: #fff; }
.fav-tab svg, .fav-tab .fav-ico {
  flex: none;
  width: 16px;
  height: 16px;
  display: block;
}
.fav-chrome-body {
  height: 30px;
  border-radius: 0;
  background: #ffffff;
  display: flex;
  align-items: center;
  padding-inline: 14px;
  font-size: 12px;
  color: rgba(15, 23, 42, 0.6);
}
.fav-chrome[data-dark="true"] .fav-chrome-body { background: #1d2026; color: rgba(255, 255, 255, 0.55); }
/* —— 三档图标面板 —— */
.fav-panels {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  justify-content: center;
  width: min(560px, 100%);
}
.fav-card {
  border: 1px solid rgba(15, 23, 42, 0.12);
  border-radius: 12px;
  background: #fff;
  padding: 8px 10px 9px;
  width: 172px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}
.fav-card h4 { margin: 0; font-size: 11px; font-weight: 650; color: rgba(15, 23, 42, 0.7); text-align: center; }
.fav-card p { margin: 0; font-size: 10.5px; line-height: 1.45; color: rgba(15, 23, 42, 0.66); text-align: center; } /* 白底 5.9:1(V25) */
/* apple-touch:180 画布,显示 96px(×0.533);内边距随 --fav-padding 同比缩放 */
.fav-touch {
  position: relative;
  width: 96px;
  height: 96px;
  border-radius: 18px;
  background: var(--fav-accent, #0f0f0f);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
.fav-touch-pad {
  position: absolute;
  inset: calc(var(--fav-padding, 20px) * 96 / 180);
  border: 1px dashed rgba(255, 255, 255, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
}
.fav-touch svg { width: 44%; height: 44%; }
/* maskable:512 画布,显示 96px;安全圆 409/512 ≈ 0.8 */
.fav-mask-wrap { position: relative; width: 96px; height: 96px; }
.fav-mask {
  width: 100%;
  height: 100%;
  border-radius: 14px;
  background: color-mix(in srgb, var(--fav-accent, #0f0f0f) 14%, #ffffff);
  display: flex;
  align-items: center;
  justify-content: center;
}
.fav-mask svg { width: 62%; height: 62%; }
.fav-safe {
  position: absolute;
  left: 50%;
  top: 50%;
  translate: -50% -50%;
  width: calc(96px * 409 / 512);
  height: calc(96px * 409 / 512);
  border: 1.5px dashed rgba(37, 99, 235, 0.7);
  border-radius: 50%;
  pointer-events: none;
}
.fav-safe[data-off="true"] { display: none; }
.fav-circle {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  background: color-mix(in srgb, var(--fav-accent, #0f0f0f) 14%, #ffffff);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
.fav-circle svg { width: 62%; height: 62%; }
.fav-warn {
  width: min(560px, 100%);
  margin: 0;
  font-size: 11px;
  line-height: 1.65;
  color: var(--warn);
  min-height: 0;
}
.fav-warn[data-empty="true"] { display: none; }
/* —— <head> 接线清单 + 备注:并排收进舞台 —— */
.fav-bottom {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  width: 100%;
}
.fav-code {
  flex: 1.15;
  min-width: 0;
  margin: 0;
  font-family: var(--font-mono, monospace);
  font-size: 11px;
  line-height: 1.5;
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 8px 10px;
  white-space: pre-wrap;
  color: var(--text-dim);
}
.fav-notes { flex: 1; min-width: 0; margin: 0; padding-inline: 0; font-size: 11px; line-height: 1.55; color: var(--text-dim); width: 100%; }
/* 英文页标签文案更长("RSS fallback favicon.ico" 167px,超过 150px 上限会被裁):上限放到 190px;中文页不受影响 */
html[lang="en"] .fav-tab { max-width: 190px; }
@media (max-width: 640px) {
  .fav-bottom { flex-direction: column; }
}
@media (prefers-reduced-motion: reduce) {
  .fav-chrome { transition: none; }
}
`;function t({fill:r}){return e.jsx("svg",{viewBox:"0 0 64 64","aria-hidden":"true",focusable:"false",children:e.jsx("path",{d:"M36 8 L14 36 L30 36 L26 56 L50 26 L33 26 Z",fill:r})})}const y=r=>`<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">

<!-- icon.svg:${r("内嵌 <style>,系统深色模式自动反色","inline <style>, auto-inverts with system dark mode")} -->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <style>@media (prefers-color-scheme: dark){
    .g{fill:#f0f0f0}
  }</style>
  <path class="g" fill="#0f0f0f" d="…"/>
</svg>`;function E({entryId:r,schema:c,locale:p}){const a=k(p),i=b(r,c),[h,x]=l.useState(()=>i.get("scheme")),[m,v]=l.useState(()=>i.get("maskable"));l.useEffect(()=>i.subscribe(()=>{x(i.get("scheme")),v(i.get("maskable"))}),[i]);const s=h==="dark",d=s?"#f0f0f0":i.get("accent"),n=i.get("padding"),f=n<12,o=m==="show",g=y(a);return e.jsx(u,{entryId:r,schema:c,children:e.jsxs("div",{className:"fav-scene",children:[e.jsxs("div",{className:"fav-chrome","data-dark":s,children:[e.jsxs("div",{className:"fav-tabs",children:[e.jsxs("div",{className:"fav-tab","data-active":"true",children:[e.jsx(t,{fill:d}),a("本站 icon.svg(16px)","Site icon.svg (16px)")]}),e.jsxs("div",{className:"fav-tab",children:[e.jsx("span",{className:"fav-ico",style:{display:"inline-flex",alignItems:"center",justifyContent:"center",background:"#64748b",borderRadius:3},children:e.jsx(t,{fill:"#ffffff"})}),a("RSS 回落 favicon.ico","RSS fallback favicon.ico")]}),e.jsxs("div",{className:"fav-tab",children:[e.jsx("span",{className:"fav-ico",style:{display:"inline-flex",alignItems:"center",justifyContent:"center",background:s?"#0f0f0f":"#f4f4f5",borderRadius:3},children:e.jsx(t,{fill:s?"#f0f0f0":"#0f0f0f"})}),a("staging(反色)","staging (inverted)")]})]}),e.jsx("div",{className:"fav-chrome-body",children:a("favicon 随系统深色模式自动换色 — 演示以 scheme 开关模拟 OS 偏好","favicon swaps with system dark mode — simulated here with the scheme toggle")})]}),e.jsxs("div",{className:"fav-panels",children:[e.jsxs("div",{className:"fav-card",children:[e.jsx("h4",{children:"apple-touch-icon · 180×180"}),e.jsxs("div",{className:"fav-touch",children:[e.jsx(t,{fill:s?"#f0f0f0":"#ffffff"}),e.jsx("div",{className:"fav-touch-pad"})]}),e.jsx("p",{children:a(`内边距 ${n}px(建议 20px)+ 品牌背景色;虚线框内是遮罩安全范围`,`Padding ${n}px (recommended 20px) + brand background; the dashed box is the mask-safe area`)})]}),e.jsxs("div",{className:"fav-card",children:[e.jsx("h4",{children:"icon-mask.png · 512×512"}),e.jsxs("div",{className:"fav-mask-wrap",children:[e.jsx("div",{className:"fav-mask",children:e.jsx(t,{fill:s?"#f0f0f0":d})}),e.jsx("div",{className:"fav-safe","data-off":!o})]}),e.jsx("p",{children:a("安全区 409×409 中央圆(比值 ≈0.8);glyph 必须整体落在圆内","Safe area = the 409×409 center circle (ratio ≈0.8); the glyph must fit inside")})]}),e.jsxs("div",{className:"fav-card",children:[e.jsx("h4",{children:a("启动器圆形裁切预览","Launcher circular-crop preview")}),e.jsx("div",{className:"fav-circle",children:e.jsx(t,{fill:s?"#f0f0f0":d})}),e.jsx("p",{children:o?a('已标 purpose:"maskable":按安全区设计,裁切不破相','Marked purpose:"maskable": designed to the safe area, survives cropping'):a("未标 maskable:各启动器遮罩盲裁,四角内容随时被切","Not marked maskable: launchers blind-crop, corners can be clipped any time")})]})]}),e.jsxs("p",{className:"fav-warn","data-empty":!f&&o,children:[f?a(`内边距 ${n}px < 12px:系统遮罩一旦更激进的圆角就会裁进 glyph(Evil Martians 建议 ≈20px)`,`Padding ${n}px < 12px: a more aggressive mask shape would clip into the glyph (Evil Martians suggest ≈20px)`):"",!f&&!o?a('未显示安全区 = 「没标 purpose:"maskable"」的裸图状态','No safe-area ring = the bare image state of missing purpose:"maskable"'):""]}),e.jsxs("div",{className:"fav-bottom",children:[e.jsx("pre",{className:"fav-code",children:g}),e.jsxs("ul",{className:"fav-notes",children:[e.jsx("li",{children:a('favicon.ico 固定 32×32、放根目录:RSS 阅读器只认 /favicon.ico 路径;sizes="32x32" 顺带修 Chrome 忽略 SVG 的 bug;','favicon.ico stays 32×32 at the site root: RSS readers only look for /favicon.ico; sizes="32x32" also fixes Chrome ignoring the SVG;')}),e.jsx("li",{children:a('manifest.webmanifest 仅 PWA 需要;icon-192.png 给常规场景,512×512 那张声明 purpose:"maskable";','manifest.webmanifest is only needed for PWA; icon-192.png for everyday use, and the 512×512 icon declares purpose:"maskable";')}),e.jsx("li",{children:a('rel="shortcut icon" 从来不是有效写法,现代浏览器只认 rel="icon"。','rel="shortcut icon" was never valid; modern browsers only recognize rel="icon".')})]})]}),e.jsx("style",{children:w})]})})}export{E as default};
