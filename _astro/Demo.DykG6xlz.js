import{j as a}from"./jsx-runtime.D_zvdyIk.js";import{r as m}from"./index.DLkBFFtG.js";import{g as $}from"./color.wuk2HjYX.js";import{D as E}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";function N(o,e,s){const t=s*Math.PI/180;return[o,e*Math.cos(t),e*Math.sin(t)]}function z([o,e,s]){const t=o+.3963377774*e+.2158037573*s,i=o-.1055613458*e-.0638541728*s,c=o-.0894841775*e-1.291485548*s,n=t**3,p=i**3,r=c**3;return[1.2270138511*n-.5577999757*p+.281256149*r,-.0405801784*n+1.1122568696*p-.0716766787*r,-.0763812845*n-.4214819784*p+1.5863226978*r]}function C([o,e,s]){return[3.2404542*o-1.5371385*e-.4985314*s,-.969266*o+1.8760108*e+.041556*s,.0556434*o-.2040259*e+1.0572252*s]}function G([o,e,s]){return[2.4934969119*o-.9313836179*e-.4027107845*s,-.8294889696*o+1.7696646797*e+.0236248852*s,.0358458302*o-.0761723893*e+.956884524*s]}const R=o=>{const e=Math.abs(o);return Math.sign(o)*(e<=.0031308?12.92*e:1.055*Math.cbrt(e)-.055)},v=o=>o.every(e=>e>=-1e-4&&e<=1+1e-4);function B(o,e,s){if(v(k(o,e,s)))return e;let t=0,i=e;for(let c=0;c<24;c++){const n=(t+i)/2;v(k(o,n,s))?t=n:i=n}return t}function k(o,e,s){return C(z(N(o,e,s)))}function L(o,e,s){return G(z(N(o,e,s))).map(R)}const h=o=>Math.round(o*1e3)/1e3,D=`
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
`;function A({entryId:o,schema:e}){const s=$(o,e),t=()=>({hue:s.get("hue"),chroma:s.get("chroma"),mode:s.get("mode")}),[i,c]=m.useState(t),[n,p]=m.useState(null);m.useEffect(()=>s.subscribe(()=>{c(t())}),[s]),m.useEffect(()=>{const w=window.matchMedia("(color-gamut: p3)");p(w.matches);const y=M=>p(M.matches);return w.addEventListener("change",y),()=>w.removeEventListener("change",y)},[]);const r=.8,{hue:x,chroma:l,mode:j}=i,u=B(r,l,x),P=u<l-5e-4,d=`oklch(${r} ${h(u)} ${x})`,g=L(r,l,x),f=`color(display-p3 ${h(g[0])} ${h(g[1])} ${h(g[2])})`,b=j==="p3",S=b?{background:f}:{background:d},T=["/* 渐进增强三件套(调研 06§3) */",".brand-accent {","  /* 1) sRGB 兜底:每台屏幕都能显示 */",`  color: ${d};`,"}","/* 2) @supports 测 color() 语法  3) @media 测屏幕色域 */","@supports (color: color(display-p3 1 0 0)) {","  @media (color-gamut: p3) {","    .brand-accent {",`      color: ${f};`,"    }","  }","}"].join(`
`);return a.jsx(E,{entryId:o,schema:e,children:a.jsxs("div",{className:"p3-scene",children:[a.jsxs("div",{className:"p3-pair",children:[a.jsxs("div",{className:"p3-swatch",style:{background:d},children:[a.jsx("h4",{children:"sRGB 兜底 sRGB fallback"}),a.jsx("code",{children:d}),P&&a.jsxs("span",{children:["chroma ",l.toFixed(2)," → ",u.toFixed(2),"(降 chroma 保色相)"]})]}),a.jsxs("div",{className:"p3-swatch",style:S,children:[a.jsxs("h4",{children:["P3 增强层 ",b?"":"(已撤下)"]}),b?a.jsx("code",{children:f}):a.jsx("span",{children:"对照:同一颜色不带增强规则的观感"})]})]}),a.jsx("pre",{className:"p3-trio",role:"group",tabIndex:0,"aria-label":"同一条声明的三种写法 Trio of declarations",children:T}),a.jsxs("div",{className:"p3-meta",children:[a.jsxs("span",{className:"p3-chip",children:["mode: ",j]}),a.jsxs("span",{className:"p3-chip",children:["L 固定 ",r,"(配黑字的可用明度)"]}),n===null?a.jsx("span",{className:"p3-chip",children:"色域检测中… detecting…"}):n?a.jsx("span",{className:"p3-chip",children:"当前屏幕: P3 色域 / wide gamut — 右块更饱和"}):a.jsx("span",{className:"p3-chip p3-chip-warn",children:"当前屏幕: sRGB — 两块近似(浏览器 gamut map)"})]}),a.jsx("style",{children:D})]})})}export{A as default};
