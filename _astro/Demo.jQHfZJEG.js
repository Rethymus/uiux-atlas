import{j as a}from"./jsx-runtime.D_zvdyIk.js";import{r as x}from"./index.DLkBFFtG.js";import{g as C}from"./color.wuk2HjYX.js";import{D as M,d as B}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";function P(t,e,s){const o=s*Math.PI/180;return[t,e*Math.cos(o),e*Math.sin(o)]}function T([t,e,s]){const o=t+.3963377774*e+.2158037573*s,r=t-.1055613458*e-.0638541728*s,c=t-.0894841775*e-1.291485548*s,n=o**3,p=r**3,i=c**3;return[1.2270138511*n-.5577999757*p+.281256149*i,-.0405801784*n+1.1122568696*p-.0716766787*i,-.0763812845*n-.4214819784*p+1.5863226978*i]}function E([t,e,s]){return[3.2404542*t-1.5371385*e-.4985314*s,-.969266*t+1.8760108*e+.041556*s,.0556434*t-.2040259*e+1.0572252*s]}function L([t,e,s]){return[2.4934969119*t-.9313836179*e-.4027107845*s,-.8294889696*t+1.7696646797*e+.0236248852*s,.0358458302*t-.0761723893*e+.956884524*s]}const D=t=>{const e=Math.abs(t);return Math.sign(t)*(e<=.0031308?12.92*e:1.055*Math.cbrt(e)-.055)},$=t=>t.every(e=>e>=-1e-4&&e<=1+1e-4);function _(t,e,s){if($(N(t,e,s)))return e;let o=0,r=e;for(let c=0;c<24;c++){const n=(o+r)/2;$(N(t,n,s))?o=n:r=n}return o}function N(t,e,s){return E(T(P(t,e,s)))}function F(t,e,s){return L(T(P(t,e,s))).map(D)}const u=t=>Math.round(t*1e3)/1e3,V=`
.p3-scene { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 10px; padding: 16px; --p3-l: 0.8; }
.p3-pair { flex: 1; min-height: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.p3-swatch {
  position: relative; display: flex; flex-direction: column; justify-content: flex-end;
  gap: 4px; padding: 12px; border-radius: 12px; color: #10131a;
  border: 1px solid rgb(0 0 0 / 0.14); box-shadow: 0 2px 10px rgb(0 0 0 / 0.16);
  font-size: 12px; overflow: hidden;
}
.p3-swatch h4 { margin: 0; font-size: 13px; font-weight: 650; }
.p3-swatch code { font-family: ui-monospace, Consolas, monospace; font-size: 10.5px; background: rgb(255 255 255 / 0.62); padding: 2px 5px; border-radius: 5px; width: fit-content; overflow-wrap: anywhere; }
.p3-trio {
  font-family: ui-monospace, Consolas, monospace; font-size: 10.5px; line-height: 1.55;
  padding: 9px 11px; border-radius: 10px; background: rgb(16 19 26 / 0.92); color: #e8ecf5;
  white-space: pre; overflow: auto; flex: 0 0 auto;
}
.p3-meta { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; font-size: 12px; }
.p3-chip { padding: 2px 9px; border-radius: 999px; border: 1px solid rgb(128 138 160 / 0.35); background: color-mix(in srgb, var(--surface-2) 88%, transparent); font-variant-numeric: tabular-nums; }
.p3-chip-warn { color: var(--danger); border-color: currentColor; }
@media (max-width: 900px) {
  /* V27 窄屏档:场景改文档流(舞台随之变高)。此前 absolute inset 0 + 三件套代码块
     固定行数把内容压过 320px 舞台下限,p3-meta 末排 chip 伸出下缘 17px 被裁 */
  .demo-stage { flex-direction: column; align-items: stretch; }
  .p3-scene { position: static; padding: 14px 12px; }
  .p3-pair { flex: 0 0 auto; min-height: 150px; }
  .p3-meta { min-width: 0; }
  .p3-chip { max-width: 100%; }
}
@media (max-width: 480px) {
  .p3-scene { padding: 10px; }
  .p3-trio { font-size: 9.5px; }
}
/* V27 补:上面这块起初只到 ≤640,768 / 900 档(舞台 320 高)色块组被 229px 高的代码块挤成 26px 高、标题与代码行整行被裁——
   被裁的是 overflow: hidden 容器里的文字,门禁按「容器裁掉 = 看不见」不判,成品截图目检才发现 → 断点放到单栏档上沿 */
`;function Q({entryId:t,schema:e,locale:s}){const o=B(s),r=C(t,e),c=()=>({hue:r.get("hue"),chroma:r.get("chroma"),mode:r.get("mode")}),[n,p]=x.useState(c),[i,y]=x.useState(null);x.useEffect(()=>r.subscribe(()=>{p(c())}),[r]),x.useEffect(()=>{const j=window.matchMedia("(color-gamut: p3)");y(j.matches);const v=S=>y(S.matches);return j.addEventListener("change",v),()=>j.removeEventListener("change",v)},[]);const l=.8,{hue:g,chroma:d,mode:k}=n,f=_(l,d,g),z=f<d-5e-4,m=`oklch(${l} ${u(f)} ${g})`,b=F(l,d,g),w=`color(display-p3 ${u(b[0])} ${u(b[1])} ${u(b[2])})`,h=k==="p3",G=h?{background:w}:{background:m},R=[o("/* 渐进增强三件套(调研 06§3) */","/* progressive-enhancement trio (research 06§3) */"),".brand-accent {",o("  /* 1) sRGB 兜底:每台屏幕都能显示 */","  /* 1) sRGB fallback: renders on every screen */"),`  color: ${m};`,"}",o("/* 2) @supports 测 color() 语法  3) @media 测屏幕色域 */","/* 2) @supports tests color() syntax  3) @media tests the screen gamut */"),"@supports (color: color(display-p3 1 0 0)) {","  @media (color-gamut: p3) {","    .brand-accent {",`      color: ${w};`,"    }","  }","}"].join(`
`);return a.jsx(M,{entryId:t,schema:e,children:a.jsxs("div",{className:"p3-scene",children:[a.jsxs("div",{className:"p3-pair",children:[a.jsxs("div",{className:"p3-swatch",style:{background:m},children:[a.jsx("h4",{children:o("sRGB 兜底 sRGB fallback","sRGB fallback")}),a.jsx("code",{children:m}),z&&a.jsxs("span",{children:["chroma ",d.toFixed(2)," → ",f.toFixed(2),o("(降 chroma 保色相)"," (chroma reduced, hue kept)")]})]}),a.jsxs("div",{className:"p3-swatch",style:G,children:[a.jsx("h4",{children:o(`P3 增强层 ${h?"":"(已撤下)"}`,`P3 enhanced layer${h?"":" (withdrawn)"}`)}),h?a.jsx("code",{children:w}):a.jsx("span",{children:o("对照:同一颜色不带增强规则的观感","Reference: how the same color looks without the enhancement rule")})]})]}),a.jsx("pre",{className:"p3-trio",role:"group",tabIndex:0,"aria-label":o("同一条声明的三种写法 Trio of declarations","Trio of declarations"),children:R}),a.jsxs("div",{className:"p3-meta",children:[a.jsxs("span",{className:"p3-chip",children:["mode: ",k]}),a.jsx("span",{className:"p3-chip",children:o(`L 固定 ${l}(配黑字的可用明度)`,`L fixed at ${l} (usable lightness with black text)`)}),i===null?a.jsx("span",{className:"p3-chip",children:o("色域检测中… detecting…","Detecting gamut…")}):i?a.jsx("span",{className:"p3-chip",children:o("当前屏幕: P3 色域 / wide gamut — 右块更饱和","Current screen: wide gamut (P3) — the right swatch is more saturated")}):a.jsx("span",{className:"p3-chip p3-chip-warn",children:o("当前屏幕: sRGB — 两块近似(浏览器 gamut map)","Current screen: sRGB — the swatches look similar (browser gamut mapping)")})]}),a.jsx("style",{children:V})]})})}export{Q as default};
