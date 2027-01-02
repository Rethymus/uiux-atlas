import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as j}from"./index.DLkBFFtG.js";import{g as k}from"./color.wuk2HjYX.js";import{D as A,d as z}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const $=Math.cbrt;function E(i,c,l){const e=l*Math.PI/180,s=[i,c*Math.cos(e),c*Math.sin(e)],d=s[0]+.3963377774*s[1]+.2158037573*s[2],x=s[0]-.1055613458*s[1]-.0638541728*s[2],m=s[0]-.0894841775*s[1]-1.291485548*s[2],r=d**3,o=x**3,a=m**3,n=[4.0767416621*r-3.3077115913*o+.2309699292*a,-1.2684380046*r+2.6097574011*o-.3413193965*a,-.0041960863*r-.7034186147*o+1.707614701*a].map(u=>{const h=Math.max(0,Math.min(1,u));return h<=.0031308?12.92*h:1.055*$(h)-.055});return[Math.round(n[0]*255),Math.round(n[1]*255),Math.round(n[2]*255)]}function C(i,c){const l=([m,r,o])=>{const a=p=>{const n=p/255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4};return .2126*a(m)+.7152*a(r)+.0722*a(o)},e=l(i),s=l(c),[d,x]=e>=s?[e,s]:[s,e];return(d+.05)/(x+.05)}function L(i){return i<=90?"warm":"cool"}const F=`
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
`,b={warm:{zh:"暖色带(红≈20°/黄≈90°)——编辑性说法:常关联紧迫、食欲、行动号召(未证实;可证实的只有「强调色承担 CTA 焦点」的职责分工,见 60-30-10)。",en:"Warm band (red≈20°/yellow≈90°) — editorial lore: associated with urgency, appetite, calls to action (unverified; the only verifiable claim is the accent owning 'CTA focus' in 60-30-10)."},cool:{zh:"冷色带(绿≈140°/蓝≈220°/紫≈320°)——编辑性说法:常关联信任、专业、冷静(未证实;金融科技偏爱蓝是业界观察,非实证结论)。",en:"Cool band (green≈140°/blue≈220°/purple≈320°) — editorial lore: associated with trust, professionalism, calm (unverified; fintech's blue preference is an industry observation, not an evidence-backed conclusion)."}};function V({entryId:i,schema:c,locale:l}){const e=z(l),s=k(i,c),d=()=>({textColor:s.get("textColor"),lightness:s.get("lightness"),chroma:s.get("chroma"),hue:s.get("hue")}),[x,m]=j.useState(d);j.useEffect(()=>s.subscribe(()=>m(d())),[s]);const{textColor:r,lightness:o,chroma:a,hue:p}=x,n=`oklch(${o} ${a} ${p})`,u=E(o,a,p),h=C([0,0,0],u),w=C([255,255,255],u),N=r==="white"?w:h,f=L(p),g=y=>{const v=y>=4.5,M=y>=7;return t.jsxs("span",{className:v?"psy-pass":"psy-fail",children:[y.toFixed(2),":1 · ",M?"AAA":v?"AA":e("不达标 fail","Fail")]})};return t.jsx(A,{entryId:i,schema:c,children:t.jsxs("div",{className:"psy-scene",children:[t.jsxs("div",{className:"psy-mood",style:{backgroundColor:n,color:r==="white"?"#fff":"#000"},children:[t.jsx("h3",{children:e("情绪探针 Mood probe","Mood probe")}),t.jsx("p",{children:e("对比度是硬约束,情绪是软叙事。Contrast is the hard constraint; mood is the soft narrative.","Contrast is the hard constraint; mood is the soft narrative.")}),t.jsx("button",{type:"button",className:"psy-cta",children:e("行动号召 CTA","CTA")})]}),t.jsxs("div",{className:"psy-panel",children:[t.jsxs("div",{className:"psy-row",children:[t.jsxs("span",{className:"psy-chip",children:["L ",o.toFixed(2)," · C ",a.toFixed(2)," · H ",p,"°"]}),t.jsx("span",{className:"psy-chip",children:f==="warm"?e("暖 warm","Warm"):e("冷 cool","Cool")}),t.jsxs("span",{className:"psy-chip",children:[e("黑字 black ","Black "),g(h)]}),t.jsxs("span",{className:"psy-chip",children:[e("白字 white ","White "),g(w)]}),t.jsxs("span",{className:"psy-chip",children:[e("当前 live ","Live "),g(N)]})]}),t.jsxs("div",{className:"psy-edit",children:[t.jsx("strong",{children:e("编辑性总结,未证实 / Editorial, unverified:","Editorial, unverified:")}),e(`${b[f].zh} — ${b[f].en}`,b[f].en)]}),t.jsx("div",{className:"psy-row",children:t.jsx("span",{className:"psy-chip psy-pass",children:e(`可证实 L≥0.87 配黑字对比度都好(Evil Martians)— 当前 L ${o.toFixed(2)} ${o>=.87?"✓ 规则成立":"✗ 已离开规则区"}`,`Verifiable: at L≥0.87 black text always passes (Evil Martians) — current L ${o.toFixed(2)} ${o>=.87?"✓ rule holds":"✗ out of the rule zone"}`)})})]}),t.jsx("style",{children:F})]})})}export{V as default};
