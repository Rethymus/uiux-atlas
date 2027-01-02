import{j as o}from"./jsx-runtime.D_zvdyIk.js";import{r as j}from"./index.DLkBFFtG.js";import{D as y,d as C}from"./DemoStage.Dx5wmvI7.js";import{g as M}from"./color.wuk2HjYX.js";import"./shareLink.m3Dz0cQV.js";import"./platform-capabilities.B_ZGtmfQ.js";function $(n,x,g){const t=g*Math.PI/180,a=x*Math.cos(t),m=x*Math.sin(t),h=n+.3963377774*a+.2158037573*m,d=n-.1055613458*a-.0638541728*m,i=n-.0894841775*a-1.291485548*m,l=h*h*h,p=d*d*d,u=i*i*i,r=[4.0767416621*l-3.3077115913*p+.2309699292*u,-1.2684380046*l+2.6097574011*p-.3413193965*u,-.0041960863*l-.7034186147*p+1.707614701*u],b=r.some(s=>s<-1e-9||s>1+1e-9),c=r.map(s=>Math.min(1,Math.max(0,s))),w=s=>s<=.0031308?12.92*s:1.055*Math.pow(s,1/2.4)-.055;return{rgb:c.map(s=>w(s)),clipped:b}}const S=n=>`
.os-stage { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 14px; padding: 18px; }
.os-top { display: flex; gap: 14px; flex: 1; min-height: 0; }
.os-swatch-wrap { flex: 1.25; position: relative; border-radius: 14px; overflow: hidden; min-width: 0; }
/* 透明度棋盘格:alpha < 1 时透出 */
.os-checker {
  position: absolute; inset: 0;
  background:
    linear-gradient(45deg, #cfd5dd 25%, transparent 25%, transparent 75%, #cfd5dd 75%),
    linear-gradient(45deg, #cfd5dd 25%, #f2f4f7 25%, #f2f4f7 75%, #cfd5dd 75%);
  background-size: 16px 16px;
  background-position: 0 0, 8px 8px;
}
.os-fill { position: absolute; inset: 0; transition: background-color 0.18s ease; }
.os-swatch-label {
  position: absolute; left: 14px; bottom: 12px;
  font-size: 12px; font-weight: 600;
  padding: 3px 9px; border-radius: 999px;
  /* 标签浮在可调色块上(L/alpha 可被用户调到任何底色),给它一枚跟随主题的
     半透明底芯片,任何色块状态下都可读;探针也能取到真实合成底色 */
  background: color-mix(in srgb, var(--surface) 82%, transparent);
  color: var(--text);
}
.os-panel { flex: 1; min-width: 230px; display: flex; flex-direction: column; justify-content: center; gap: 8px; font-size: 12.5px; color: var(--text-dim); }
.os-code {
  font-family: ui-monospace, "JetBrains Mono", Consolas, monospace;
  font-size: 12.5px;
  color: var(--text);
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 7px 10px;
  overflow-wrap: anywhere;
}
.os-clip {
  color: var(--text);
  background: color-mix(in srgb, oklch(0.75 0.15 85) 30%, transparent);
  border: 1px solid color-mix(in srgb, oklch(0.6 0.15 85) 55%, transparent);
  padding: 6px 9px;
  border-radius: 8px;
  font-size: 11.5px;
  line-height: 1.5;
}
.os-ladder { display: flex; gap: 5px; height: 84px; flex: none; }
.os-step {
  flex: 1;
  position: relative;
  border-radius: 9px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-bottom: 6px;
  font-size: 10.5px;
  font-weight: 650;
  font-variant-numeric: tabular-nums;
  transition: background-color 0.18s ease, outline-color 0.18s ease;
  outline: 2px solid transparent;
  outline-offset: 2px;
  color: #0b0e13; /* 阶梯标签的墨色按亮度选,且不降透明度 (V25) */
}
.os-step[data-current="true"] { outline-color: var(--text); }
.os-step[data-current="true"]::after {
  content: "${n}";
  position: absolute;
  top: -16px;
  right: 0;
  font-size: 10px;
  font-weight: 600;
  color: var(--text-dim);
  white-space: nowrap;
}
.os-step[data-low="true"] > span { color: #fff; }
.os-caption { flex: none; font-size: 11.5px; color: var(--text-faint); }
@media (prefers-reduced-motion: reduce) {
  .os-fill, .os-step { transition: none; }
}
@media (max-width: 640px) {
  /* V27 窄屏(≤640px 视口,桌面档不受影响):「色块 1.25 + 读数列 min-width 230」在
     294px 舞台里把色块挤剩 ~12px 宽、读数代码块伸出舞台右缘。改纵向堆叠(色块在上、
     读数在下),场景从 absolute inset:0 改文档流,舞台随内容长高;色块是绝对定位铺陈的
     (棋盘格 + 填色 + 标签),文档流里给它固定高。 */
  .os-stage { position: static; }
  .os-top { flex-direction: column; }
  .os-swatch-wrap { height: 200px; flex: none; }
  .os-panel { min-width: 0; }
}
`;function T({entryId:n,schema:x,locale:g}){const t=C(g),a=M(n,x),m=S(t("◀ 当前 L","◀ Current L")),[,h]=j.useState(0);j.useEffect(()=>a.subscribe(()=>{h(e=>e+1)}),[a]);const d=a.get("L"),i=a.get("C"),l=a.get("H"),p=a.get("alpha"),u=`oklch(${d}% ${i} ${l} / ${p})`,{rgb:r,clipped:b}=$(d/100,i,l),c=e=>Math.round(e*255),w=`rgb(${c(r[0])} ${c(r[1])} ${c(r[2])})`,s=`rgb(${c(r[0])} ${c(r[1])} ${c(r[2])} / ${p})`,v=[10,20,30,40,50,60,70,80,90,100].map(e=>{const f=$(e/100,i,l),k=N=>Math.round(N*255);return{L:e,bg:`rgb(${k(f.rgb[0])} ${k(f.rgb[1])} ${k(f.rgb[2])})`,clipped:f.clipped,current:Math.abs(e-d)<5,low:e<=50}}),L=v.some(e=>e.clipped);return o.jsxs(y,{entryId:n,schema:x,children:[o.jsxs("div",{className:"os-stage",children:[o.jsxs("div",{className:"os-top",children:[o.jsxs("div",{className:"os-swatch-wrap",children:[o.jsx("div",{className:"os-checker"}),o.jsx("div",{className:"os-fill",style:{backgroundColor:s}}),o.jsx("span",{className:"os-swatch-label",children:t("alpha 棋盘格 / checkerboard shows alpha","Checkerboard shows alpha")})]}),o.jsxs("div",{className:"os-panel",children:[o.jsx("span",{className:"os-code",children:u}),o.jsxs("span",{className:"os-code",children:["≈ ",w]}),b&&o.jsx("span",{className:"os-clip",children:t("主色溢出 sRGB 色域:已按浏览器现状裁剪(色相偏移);P3 屏可用 @media (color-gamut: p3) 放开。 Out of sRGB gamut — clipped like browsers do; release chroma under @media (color-gamut: p3).","Out of sRGB gamut — clipped like browsers do; release chroma under @media (color-gamut: p3).")}),o.jsx("span",{className:"os-caption",children:t("等亮度阶梯 / equal-ΔL ladder below:同 C·H,仅 L 每 +10。","Equal-ΔL ladder below: same C·H, L steps +10.")})]})]}),o.jsx("div",{className:"os-ladder",role:"list","aria-label":t("同色相亮度阶梯 Same-hue lightness ladder","Same-hue lightness ladder"),children:v.map(e=>o.jsx("div",{role:"listitem",className:"os-step","data-current":e.current,"data-low":e.low,style:{backgroundColor:e.bg},title:`oklch(${e.L}% ${i} ${l})`,children:o.jsx("span",{children:e.L})},e.L))}),L&&o.jsx("span",{className:"os-clip",role:"note",children:t("阶梯中部分高亮度档溢出 sRGB(高 L 可用色度骤降)。Some bright ladder steps exceed sRGB — available chroma collapses near white.","Some bright ladder steps exceed sRGB — available chroma collapses near white.")})]}),o.jsx("style",{children:m})]})}export{T as default};
