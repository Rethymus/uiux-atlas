import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as E}from"./index.DLkBFFtG.js";import{g as B}from"./color.wuk2HjYX.js";import{D as G}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const w=a=>a<=.04045?a/12.92:((a+.055)/1.055)**2.4,M=a=>a<=.0031308?a*12.92:1.055*Math.cbrt(a*a*a)-.055;function K(a,o,s){const n=a+.3963377774*o+.2158037573*s,j=a-.1055613458*o-.0638541728*s,h=a-.0894841775*o-1.291485548*s,i=n**3,p=j**3,l=h**3,c=[4.0767416621*i-3.3077115913*p+.2309699292*l,-1.2684380046*i+2.6097574011*p-.3413193965*l,-.0041960863*i-.7034186147*p+1.707614701*l];return[M(c[0]),M(c[1]),M(c[2])]}function D(a){const o=a.replace("#",""),s=parseInt(o.length===3?o.replace(/./g,n=>n+n):o.slice(0,6),16);return[s>>16&255,s>>8&255,s&255]}const F=[{hex:"#ff0000",zh:"纯红(核验值)",en:"pure red (verified)"},{hex:"#ffffff",zh:"白 → OKLab(1,0,0)",en:"white → OKLab(1,0,0)"},{hex:"#767676",zh:"AA 临界灰",en:"AA-critical gray"}],I=`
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
`,e=(a,o=4)=>String(+a.toFixed(o));function Q({entryId:a,schema:o}){const s=B(a,o),[n,j]=E.useState(()=>s.get("source").toUpperCase());E.useEffect(()=>s.subscribe(()=>{j(s.get("source").toUpperCase())}),[s]);const[h,i,p]=D(n),[l,c,y]=[h/255,i/255,p/255],[b,g,u]=[w(l),w(c),w(y)],z=.4122214708*b+.5363325363*g+.0514459929*u,R=.2119034982*b+.6806995451*g+.1073969566*u,S=.0883024619*b+.2817188376*g+.6299787005*u,[f,k,v]=[Math.cbrt(z),Math.cbrt(R),Math.cbrt(S)],[x,d,m]=[.2104542553*f+.793617785*k-.0040720468*v,1.9779984951*f-2.428592205*k+.4505937099*v,.0259040371*f+.7827717662*k-.808675766*v],$=Math.sqrt(d*d+m*m),N=$<=4e-6?NaN:(Math.atan2(m,d)*180/Math.PI+360)%360,[C,L,_]=K(x,d,m),H=Math.max(Math.abs(C-l),Math.abs(L-c),Math.abs(_-y)).toExponential(1),O=Number.isNaN(N)?`oklch(${e(x*100,1)}% ${e($,4)} 0)`:`oklch(${e(x*100,1)}% ${e($,4)} ${e(N,2)})`,A=[{name:"sRGB 8bit",vals:`${h}, ${i}, ${p}`,chip:n},{name:"线性 sRGB(γ 解码)",vals:`${e(b)}, ${e(g)}, ${e(u)}`},{name:"LMS(矩阵①)",vals:`${e(z)}, ${e(R)}, ${e(S)}`},{name:"LMS′(立方根)",vals:`${e(f)}, ${e(k)}, ${e(v)}`},{name:"OKLab(矩阵②)",vals:`L ${e(x)} · a ${e(d)} · b ${e(m)}`},{name:"OKLCH(柱坐标)",vals:`L ${e(x*100,1)}% · C ${e($,4)} · H ${Number.isNaN(N)?"—":e(N,2)+"°"}`},{name:"反向链 → sRGB",vals:`${e(C*255,2)}, ${e(L*255,2)}, ${e(_*255,2)}`}];return t.jsx(G,{entryId:a,schema:o,children:t.jsxs("div",{className:"ok-stage",children:[A.map(r=>t.jsxs("div",{className:"ok-row",children:[t.jsx("span",{className:"ok-name",children:r.name}),t.jsx("code",{className:"ok-vals",children:r.vals}),r.chip?t.jsx("span",{className:"ok-chip",style:{background:r.chip},"aria-hidden":"true"}):t.jsx("span",{})]},r.name)),t.jsxs("div",{className:"ok-foot",children:[t.jsx("span",{className:"ok-tag",children:O}),t.jsxs("span",{className:"ok-tag",children:["往返误差 max|Δ| = ",H]}),t.jsx("span",{className:"ok-chips",role:"group","aria-label":"参考色 Reference colors",children:F.map(r=>t.jsx("button",{type:"button","aria-pressed":n===r.hex,title:r.en,onClick:()=>s.set("source",r.hex),children:r.zh},r.hex))})]}),t.jsx("style",{children:I})]})})}export{Q as default};
