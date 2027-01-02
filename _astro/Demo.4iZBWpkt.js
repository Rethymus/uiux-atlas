import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as G}from"./index.DLkBFFtG.js";import{g as A}from"./color.wuk2HjYX.js";import{D,d as I}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const w=a=>a<=.04045?a/12.92:((a+.055)/1.055)**2.4,M=a=>a<=.0031308?a*12.92:1.055*Math.cbrt(a*a*a)-.055;function T(a,r,n){const s=a+.3963377774*r+.2158037573*n,i=a-.1055613458*r-.0638541728*n,x=a-.0894841775*r-1.291485548*n,d=s**3,p=i**3,c=x**3,l=[4.0767416621*d-3.3077115913*p+.2309699292*c,-1.2684380046*d+2.6097574011*p-.3413193965*c,-.0041960863*d-.7034186147*p+1.707614701*c];return[M(l[0]),M(l[1]),M(l[2])]}function F(a){const r=a.replace("#",""),n=parseInt(r.length===3?r.replace(/./g,s=>s+s):r.slice(0,6),16);return[n>>16&255,n>>8&255,n&255]}const P=[{hex:"#ff0000",zh:"纯红(核验值)",en:"pure red (verified)"},{hex:"#ffffff",zh:"白 → OKLab(1,0,0)",en:"white → OKLab(1,0,0)"},{hex:"#767676",zh:"AA 临界灰",en:"AA-critical gray"}],U=`
/* light-03(视觉精修 R5·浅色):曾 position:absolute + inset:0 + 顶距 30px——
   顶距小于舞台铭牌占位(plate 12px + ~24px 高 ≈ 36px),首行「sRGB 8bit」的
   条纹带顶端钻进铭牌下缘;且 inset:0 绕过了 .demo-stage 的 flex 居中与定高,
   ~190px 内容顶置、「反向链」以下 ~320px 全是空网格纸。现改静态块 + 定宽,
   由 .demo-stage 既有 flex 居中把「内容 + 底注」作为整体垂直居中(与命令面板
   等同页型的居中构图一致);顶距 52px ≥ 铭牌占位 + 裕量 */
.ok-stage { display: flex; flex-direction: column; gap: 2px; padding: 52px 16px 12px; inline-size: min(100%, 640px); margin-inline: auto; }
.ok-row {
  display: grid; grid-template-columns: 128px 1fr 22px; align-items: center; gap: 8px;
  padding: 2px 8px; border-radius: 8px; min-height: 0;
}
.ok-row:nth-child(odd) { background: color-mix(in srgb, var(--border) 16%, transparent); }
/* light-09(视觉精修 R5·浅色):三处 11px 曾低于本站纪律「faint/meta ≥12px」
   (global.css --text-faint 注释明示)——统一提到 var(--step--1)(12–13px),
   行 padding 3px→2px 抵消表格增高 */
.ok-name { font-size: var(--step--1); color: var(--text-dim); white-space: nowrap; }
.ok-vals { font-size: var(--step--1); color: var(--text); font-variant-numeric: tabular-nums; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
.ok-chip { width: 20px; height: 14px; border-radius: 4px; border: 1px solid var(--border); justify-self: end; }
.ok-foot { margin-top: 8px; display: flex; flex-wrap: wrap; gap: 6px; align-items: center; font-size: var(--step--1); color: var(--text-faint); font-variant-numeric: tabular-nums; }
.ok-tag { padding: 1px 9px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); }
.ok-chips { display: flex; gap: 4px; }
.ok-chips button {
  border: 1px solid var(--border); border-radius: 999px; background: transparent;
  padding: 2px 10px; font-size: var(--step--1); cursor: pointer; color: var(--text-dim);
}
.ok-chips button[aria-pressed="true"] { background: var(--accent); border-color: transparent; color: var(--bg); }
.ok-stage { animation: ok-in 0.4s ease-out both; }
@keyframes ok-in { from { opacity: 0; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .ok-stage { animation: none; } }
@media (max-width: 640px) {
  /* V27 窄屏(≤640px 视口,桌面档不受影响):294px 舞台扣掉四周 24px 内距后表格只有
     244px,「128px 名称列 + 22px 色块」把数值列压剩 ~32px,nowrap 数值文本盒伸出
     舞台右缘最多 83px、折行后又逐行省略号截断。表格左右各外扩 24px 抵消舞台内距
     (铺满舞台内容区,不越过 overflow:hidden 的裁剪边),数值列回到 ~78px;
     再允许数值在分隔符(逗号 / 间隔点)处折行,行随内容增高,数值按 token 完整可读。 */
  .ok-stage { inline-size: calc(100% + 48px); margin-inline: -24px; }
  .ok-vals { white-space: normal; }
}
`,e=(a,r=4)=>String(+a.toFixed(r));function Y({entryId:a,schema:r,locale:n}){const s=I(n),i=A(a,r),[x,d]=G.useState(()=>i.get("source").toUpperCase());G.useEffect(()=>i.subscribe(()=>{d(i.get("source").toUpperCase())}),[i]);const[p,c,l]=F(x),[R,y,L]=[p/255,c/255,l/255],[g,u,f]=[w(R),w(y),w(L)],z=.4122214708*g+.5363325363*u+.0514459929*f,S=.2119034982*g+.6806995451*u+.1073969566*f,C=.0883024619*g+.2817188376*u+.6299787005*f,[v,k,$]=[Math.cbrt(z),Math.cbrt(S),Math.cbrt(C)],[m,h,b]=[.2104542553*v+.793617785*k-.0040720468*$,1.9779984951*v-2.428592205*k+.4505937099*$,.0259040371*v+.7827717662*k-.808675766*$],N=Math.sqrt(h*h+b*b),j=N<=4e-6?NaN:(Math.atan2(b,h)*180/Math.PI+360)%360,[O,_,B]=T(m,h,b),E=Math.max(Math.abs(O-R),Math.abs(_-y),Math.abs(B-L)).toExponential(1),H=Number.isNaN(j)?`oklch(${e(m*100,1)}% ${e(N,4)} 0)`:`oklch(${e(m*100,1)}% ${e(N,4)} ${e(j,2)})`,K=[{name:"sRGB 8bit",vals:`${p}, ${c}, ${l}`,chip:x},{name:s("线性 sRGB(γ 解码)","Linear sRGB (γ)"),vals:`${e(g)}, ${e(u)}, ${e(f)}`},{name:s("LMS(矩阵①)","LMS (matrix ①)"),vals:`${e(z)}, ${e(S)}, ${e(C)}`},{name:s("LMS′(立方根)","LMS′ (cube root)"),vals:`${e(v)}, ${e(k)}, ${e($)}`},{name:s("OKLab(矩阵②)","OKLab (matrix ②)"),vals:`L ${e(m)} · a ${e(h)} · b ${e(b)}`},{name:s("OKLCH(柱坐标)","OKLCH (cylindrical)"),vals:`L ${e(m*100,1)}% · C ${e(N,4)} · H ${Number.isNaN(j)?"—":e(j,2)+"°"}`},{name:s("反向链 → sRGB","Inverse chain → sRGB"),vals:`${e(O*255,2)}, ${e(_*255,2)}, ${e(B*255,2)}`}];return t.jsx(D,{entryId:a,schema:r,children:t.jsxs("div",{className:"ok-stage",children:[K.map(o=>t.jsxs("div",{className:"ok-row",children:[t.jsx("span",{className:"ok-name",children:o.name}),t.jsx("code",{className:"ok-vals",children:o.vals}),o.chip?t.jsx("span",{className:"ok-chip",style:{background:o.chip},"aria-hidden":"true"}):t.jsx("span",{})]},o.name)),t.jsxs("div",{className:"ok-foot",children:[t.jsx("span",{className:"ok-tag",children:H}),t.jsx("span",{className:"ok-tag",children:s(`往返误差 max|Δ| = ${E}`,`Round-trip error max|Δ| = ${E}`)}),t.jsx("span",{className:"ok-chips",role:"group","aria-label":s("参考色 Reference colors","Reference colors"),children:P.map(o=>t.jsx("button",{type:"button","aria-pressed":x===o.hex,title:o.en,onClick:()=>i.set("source",o.hex),children:s(o.zh,o.en)},o.hex))})]}),t.jsx("style",{children:U})]})})}export{Y as default};
