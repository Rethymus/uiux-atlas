import{j as s}from"./jsx-runtime.D_zvdyIk.js";import{r as w}from"./index.DLkBFFtG.js";import{g as C}from"./color.wuk2HjYX.js";import{D as M}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const k=Math.cbrt;function A(p,l,o){const a=o*Math.PI/180,e=[p,l*Math.cos(a),l*Math.sin(a)],x=e[0]+.3963377774*e[1]+.2158037573*e[2],d=e[0]-.1055613458*e[1]-.0638541728*e[2],i=e[0]-.0894841775*e[1]-1.291485548*e[2],r=x**3,t=d**3,c=i**3,n=[4.0767416621*r-3.3077115913*t+.2309699292*c,-1.2684380046*r+2.6097574011*t-.3413193965*c,-.0041960863*r-.7034186147*t+1.707614701*c].map(u=>{const m=Math.max(0,Math.min(1,u));return m<=.0031308?12.92*m:1.055*k(m)-.055});return[Math.round(n[0]*255),Math.round(n[1]*255),Math.round(n[2]*255)]}function j(p,l){const o=([i,r,t])=>{const c=h=>{const n=h/255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4};return .2126*c(i)+.7152*c(r)+.0722*c(t)},a=o(p),e=o(l),[x,d]=a>=e?[a,e]:[e,a];return(x+.05)/(d+.05)}function z(p){return p<=90?"warm":"cool"}const E=`
.psy-scene { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 10px; padding: 16px; }
.psy-mood {
  flex: 1; min-height: 0; border-radius: 14px; padding: 16px 20px;
  display: flex; flex-direction: column; justify-content: center; gap: 8px;
  border: 1px solid rgb(0 0 0 / 0.12); box-shadow: 0 2px 10px rgb(0 0 0 / 0.14);
  transition: background-color 0.25s ease, color 0.25s ease;
}
.psy-mood h3 { margin: 0; font-size: 17px; font-weight: 700; }
.psy-mood p { margin: 0; font-size: 12.5px; line-height: 1.6; opacity: 0.85; }
.psy-cta {
  width: fit-content; border: 0; border-radius: 999px; padding: 7px 16px;
  font-size: 12.5px; font-weight: 600; cursor: pointer;
  background: rgb(12 14 18 / 0.86); color: #fff; /* 按钮底永远是深色,字不再跟随卡片情绪色 (V25) */
}
.psy-panel {
  flex: 0 0 auto; display: flex; flex-direction: column; gap: 6px;
  font-size: 12px; line-height: 1.55;
}
.psy-row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.psy-chip { padding: 2px 9px; border-radius: 999px; border: 1px solid rgb(128 138 160 / 0.35); background: color-mix(in srgb, var(--surface-2) 88%, transparent); font-variant-numeric: tabular-nums; }
.psy-pass { color: var(--ok); font-weight: 600; }
.psy-fail { color: var(--danger); font-weight: 600; }
.psy-edit {
  font-size: 11px; padding: 7px 10px; border-radius: 8px;
  border: 1px dashed rgb(128 138 160 / 0.55); opacity: 0.85;
}
.psy-edit strong { font-weight: 650; }
@media (max-width: 480px) {
  .psy-scene { padding: 10px; }
  .psy-mood { padding: 12px 14px; }
}
@media (max-width: 900px) {
  /* V27 窄屏(≤900px,桌面档不受影响):场景原先 absolute inset:0 不把舞台撑高,
     320px 定高装不下「情绪卡 + 读数面板」,卡片正文与编辑性总结在 360 档伸出舞台下缘
     6px / 2px 被裁。改文档流让舞台随内容长高;窄屏档舞台铭牌已由站点整档隐藏。 */
  .psy-scene { position: static; }
}
@media (prefers-reduced-motion: reduce) {
  .psy-mood { transition: none; }
}
`,v={warm:{zh:"暖色带(红≈20°/黄≈90°)——编辑性说法:常关联紧迫、食欲、行动号召(未证实;可证实的只有「强调色承担 CTA 焦点」的职责分工,见 60-30-10)。",en:"Warm band (red≈20°/yellow≈90°) — editorial lore: associated with urgency, appetite, calls to action (unverified; the only verifiable claim is the accent owning 'CTA focus' in 60-30-10)."},cool:{zh:"冷色带(绿≈140°/蓝≈220°/紫≈320°)——编辑性说法:常关联信任、专业、冷静(未证实;金融科技偏爱蓝是业界观察,非实证结论)。",en:"Cool band (green≈140°/blue≈220°/purple≈320°) — editorial lore: associated with trust, professionalism, calm (unverified; fintech's blue preference is an industry observation, not an evidence-backed conclusion)."}};function T({entryId:p,schema:l}){const o=C(p,l),a=()=>({textColor:o.get("textColor"),lightness:o.get("lightness"),chroma:o.get("chroma"),hue:o.get("hue")}),[e,x]=w.useState(a);w.useEffect(()=>o.subscribe(()=>x(a())),[o]);const{textColor:d,lightness:i,chroma:r,hue:t}=e,c=`oklch(${i} ${r} ${t})`,h=A(i,r,t),n=j([0,0,0],h),u=j([255,255,255],h),m=d==="white"?u:n,f=z(t),g=y=>{const b=y>=4.5,N=y>=7;return s.jsxs("span",{className:b?"psy-pass":"psy-fail",children:[y.toFixed(2),":1 · ",N?"AAA":b?"AA":"不达标 fail"]})};return s.jsx(M,{entryId:p,schema:l,children:s.jsxs("div",{className:"psy-scene",children:[s.jsxs("div",{className:"psy-mood",style:{backgroundColor:c,color:d==="white"?"#fff":"#000"},children:[s.jsx("h3",{children:"情绪探针 Mood probe"}),s.jsx("p",{children:"对比度是硬约束,情绪是软叙事。Contrast is the hard constraint; mood is the soft narrative."}),s.jsx("button",{type:"button",className:"psy-cta",children:"行动号召 CTA"})]}),s.jsxs("div",{className:"psy-panel",children:[s.jsxs("div",{className:"psy-row",children:[s.jsxs("span",{className:"psy-chip",children:["L ",i.toFixed(2)," · C ",r.toFixed(2)," · H ",t,"°"]}),s.jsx("span",{className:"psy-chip",children:f==="warm"?"暖 warm":"冷 cool"}),s.jsxs("span",{className:"psy-chip",children:["黑字 black ",g(n)]}),s.jsxs("span",{className:"psy-chip",children:["白字 white ",g(u)]}),s.jsxs("span",{className:"psy-chip",children:["当前 live ",g(m)]})]}),s.jsxs("div",{className:"psy-edit",children:[s.jsx("strong",{children:"编辑性总结,未证实 / Editorial, unverified:"}),v[f].zh," — ",v[f].en]}),s.jsx("div",{className:"psy-row",children:s.jsxs("span",{className:"psy-chip psy-pass",children:["可证实 L≥0.87 配黑字对比度都好(Evil Martians)— 当前 L ",i.toFixed(2)," ",i>=.87?"✓ 规则成立":"✗ 已离开规则区"]})})]}),s.jsx("style",{children:E})]})})}export{T as default};
