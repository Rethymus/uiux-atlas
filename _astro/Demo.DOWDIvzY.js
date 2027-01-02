import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as i}from"./index.DLkBFFtG.js";import{D as xe,d as se}from"./DemoStage.Dx5wmvI7.js";import{g as he}from"./color.wuk2HjYX.js";import"./shareLink.m3Dz0cQV.js";import"./platform-capabilities.B_ZGtmfQ.js";const me=a=>[{key:"home",label:a("首页","Home"),current:!0},{key:"search",label:a("搜索","Search"),current:!1},{key:"saved",label:a("收藏","Saved"),current:!1},{key:"docs",label:a("文档","Docs"),current:!1},{key:"chart",label:a("图表","Chart"),current:!1},{key:"settings",label:a("设置","Settings"),current:!1}];function ge({name:a}){switch(a){case"search":return e.jsxs(e.Fragment,{children:[e.jsx("circle",{cx:"10.6",cy:"10.6",r:"5.6"}),e.jsx("path",{d:"M14.8 14.8 20 20"})]});case"saved":return e.jsx("path",{d:"M12 4.6 14.1 9.7 19.6 10.1 15.4 13.7 16.7 19.1 12 16.2 7.3 19.1 8.6 13.7 4.4 10.1 9.9 9.7Z"});case"docs":return e.jsx("path",{d:"M7 3.6h6.8L18 7.8v12.6H7zM13.6 3.6v4.4H18M9.6 12h5.2M9.6 15.4h5.2"});case"chart":return e.jsx("path",{d:"M3.6 20.2h16.8M6.4 20.2v-6.4M12 20.2V9.4M17.6 20.2V5.8"});case"settings":return e.jsxs(e.Fragment,{children:[e.jsx("circle",{cx:"12",cy:"12",r:"3.1"}),e.jsx("path",{d:"M12 3.2v2.4M12 18.4v2.4M3.2 12h2.4M18.4 12h2.4M5.8 5.8l1.7 1.7M16.5 16.5l1.7 1.7M5.8 18.2l1.7-1.7M16.5 7.5l1.7-1.7"})]});default:return e.jsx("path",{d:"M4 11.2 12 4.4l8 6.8M6.4 10v9.6h11.2V10M10.2 19.6v-4.8h3.6v4.8"})}}function re(a,m,d){return m==="gaussian"?Math.exp(-(a*a)/(2*d*d)):a>=d?0:m==="cosine"?.5*(1+Math.cos(Math.PI*a/d)):1-a/d}const s={w:220,h:72,l:8,r:8,t:8,b:16,dMax:240,sMax:1.5},ee=a=>s.l+Math.min(a,s.dMax)/s.dMax*(s.w-s.l-s.r),te=a=>s.h-s.b-Math.min(a,s.sMax)/s.sMax*(s.h-s.t-s.b);function ke({profile:a,sigma:m,maxScale:d,samples:f,locale:k}){const j=se(k),x=[];for(let u=0;u<=s.dMax;u+=4)x.push(`${ee(u).toFixed(1)},${te(d*re(u,a,m)).toFixed(1)}`);return e.jsxs("div",{className:"dk-curve","aria-hidden":"true",children:[e.jsxs("svg",{className:"dk-curve-svg",width:s.w,height:s.h,viewBox:`0 0 ${s.w} ${s.h}`,focusable:"false",children:[e.jsx("line",{x1:s.l,y1:s.h-s.b,x2:s.w-s.r,y2:s.h-s.b,stroke:"rgba(233, 237, 243, 0.22)",strokeWidth:1}),e.jsx("polyline",{fill:"none",stroke:"var(--accent)",strokeWidth:2,strokeLinejoin:"round",strokeLinecap:"round",points:x.join(" ")}),f?.map((u,c)=>e.jsx("circle",{cx:ee(u.d),cy:te(u.scale-1),r:3,fill:"var(--text)"},c)),e.jsx("text",{x:s.l,y:s.h-4,children:"0"}),e.jsxs("text",{x:s.w-s.r,y:s.h-4,textAnchor:"end",children:[s.dMax,"px"]})]}),e.jsxs("div",{className:"dk-curve-info",children:[e.jsxs("span",{children:[e.jsx("strong",{children:a})," · σ ",m,"px",j(" · 峰值 "," · peak "),(1+d).toFixed(2),"×"]}),e.jsx("span",{className:"dk-curve-sub",children:j("横轴 = 图标中心到指针的距离 · 纵轴 = 放大增量","x: distance from icon center to pointer · y: magnification boost")})]})]})}const ve=`
.dk-stage { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 8px; }
@media (max-width: 900px) {
  .dk-stage { position: static; width: 100%; padding: var(--plate-h, 40px) 8px 8px; }
}
.dk-caption { height: 20px; margin: 0; font-size: 13px; font-weight: 650; color: var(--text); }
.dk-nav { padding: 6px 10px; border-radius: 22px; }

/* Dock 列表:position: relative 让槽位的 offsetLeft/Top 以它为参照;底板是独立的装饰层 */
.dk-dock {
  position: relative; display: flex; align-items: flex-end; gap: 8px;
  margin: 0; padding: 8px 10px; list-style: none;
}
/* 底板:推开时按增量宽度做 scale(只写 transform),与图标的居中扩张同步 */
.dk-bar {
  position: absolute; inset: 0; border-radius: 18px;
  border: 1px solid var(--border);
  background: color-mix(in srgb, var(--surface) 86%, transparent);
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.24);
  transform-origin: 50% 50%; pointer-events: none;
}
.dk-stage[data-axis="side"] .dk-dock { flex-direction: column; align-items: flex-start; }

/* 槽位 = 静止几何;放大态下 48×48 的固定盒(48 为演示值),链接绝对填充 */
.dk-slot { position: relative; display: flex; flex-direction: column; align-items: center; gap: 2px; }
.dk-stage[data-live="true"] .dk-slot { display: block; width: 48px; height: 48px; }
.dk-stage[data-axis="side"]:not([data-live="true"]) .dk-slot { flex-direction: row; gap: 6px; }
.dk-item {
  position: relative; display: grid; place-items: center;
  width: 48px; height: 48px; border-radius: 12px;
  color: var(--text-dim); text-decoration: none;
  transform-origin: 50% 100%;
}
.dk-stage[data-axis="side"] .dk-item { transform-origin: 0% 50%; }
.dk-stage[data-live="true"] .dk-item { position: absolute; left: 0; top: 0; will-change: transform; }
.dk-item:hover { background: var(--fill-1); color: var(--text); }
.dk-item:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.dk-glyph { width: 28px; height: 28px; display: block; }

/* 可访问名称载体:视觉隐藏的链接文字 */
.dk-sr {
  position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0;
  overflow: hidden; clip: rect(0 0 0 0); clip-path: inset(50%);
  white-space: nowrap; border: 0;
}
/* 当前页小圆点:装饰,语义只由 aria-current 承载 */
.dk-dot {
  position: absolute; left: 50%; bottom: 3px; width: 4px; height: 4px;
  margin-left: -2px; border-radius: 50%; background: var(--accent);
}
/* 标签:静态形态常显;放大形态下改由顶部说明行承载 */
.dk-label { font-size: 11px; line-height: 1.3; color: var(--text-dim); white-space: nowrap; }
.dk-stage[data-live="true"] .dk-label { display: none; }

.dk-curve {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 12px;
  width: min(520px, 100%); padding: 8px 10px; box-sizing: border-box;
  border-radius: 10px; background: var(--surface-2); border: 1px solid var(--border);
}
.dk-curve-svg { flex: 0 0 auto; display: block; }
.dk-curve-svg text { fill: var(--text-faint); font-size: 9px; font-family: var(--font-mono); }
.dk-curve-info {
  flex: 1 1 160px; display: flex; flex-direction: column; gap: 2px;
  font-size: 11.5px; line-height: 1.35; color: var(--text-dim);
  font-variant-numeric: tabular-nums;
}
.dk-curve-info strong { color: var(--text); font-weight: 600; }
.dk-curve-sub { color: var(--text-faint); }
.dk-readout {
  display: flex; flex-wrap: wrap; justify-content: center; gap: 6px;
  font-size: 12px; color: var(--text-dim); font-variant-numeric: tabular-nums;
}
.dk-tag { padding: 1px 10px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); white-space: nowrap; }
.dk-hint {
  max-width: 560px; margin: 0; font-size: 12px; line-height: 1.6;
  color: var(--text-faint); text-align: left;
}
/* 窄屏(≤480px):槽位缩小并按 3 列换行,静止与放大形态都不出舞台 */
@media (max-width: 480px) {
  .dk-dock { flex-wrap: wrap; justify-content: center; gap: 6px; max-width: 150px; }
  .dk-stage[data-axis="side"] .dk-dock { flex-direction: column; flex-wrap: nowrap; align-items: flex-start; }
  .dk-stage[data-live="true"] .dk-slot { width: 40px; height: 40px; }
  .dk-item { width: 40px; height: 40px; }
  .dk-glyph { width: 24px; height: 24px; }
}
`;function Re({entryId:a,schema:m,locale:d}){const f=se(d),k=he(a,m),j=me(f),x=i.useRef(k);x.current=k;const u=i.useCallback(()=>({profile:x.current.get("profile"),sigma:Number(x.current.get("sigma")),maxScale:Number(x.current.get("maxScale")),spread:x.current.get("spread"),axis:x.current.get("axis")}),[]),[c,ne]=i.useState(u),[ae,ie]=i.useState(!1),[T,oe]=i.useState(!1),[ce,L]=i.useState(null),[le,C]=i.useState(""),R=i.useRef(null),v=i.useRef(null),$=i.useRef([]),b=i.useRef([]),M=i.useRef(null),p=i.useRef(0),W=i.useRef({w:0,h:0}),D=i.useRef(c);D.current=c;const h=ae&&!T;i.useEffect(()=>k.subscribe(()=>ne(u())),[k,u]),i.useEffect(()=>{const t=v.current;t&&(t.style.transition="none",t.style.transform="")},[c.axis]),i.useEffect(()=>{if(typeof window>"u")return;const t=window.matchMedia("(hover: hover) and (pointer: fine)"),n=window.matchMedia("(prefers-reduced-motion: reduce)"),r=()=>{ie(t.matches),oe(n.matches)};return r(),t.addEventListener("change",r),n.addEventListener("change",r),()=>{t.removeEventListener("change",r),n.removeEventListener("change",r)}},[]);const A=i.useCallback(()=>{p.current&&(window.cancelAnimationFrame(p.current),p.current=0),M.current=null;for(const n of b.current)n&&(n.style.transition="none",n.style.transform="");const t=v.current;t&&(t.style.transition="none",t.style.transform=""),L(null),C("")},[]),B=i.useCallback(()=>{p.current&&(window.cancelAnimationFrame(p.current),p.current=0),M.current=null;const t="transform var(--dk-settle, 200ms) cubic-bezier(0.2, 0, 0, 1)";for(const r of b.current)r&&(r.style.transition=t,r.style.transform="");const n=v.current;n&&(n.style.transition=t,n.style.transform=""),L(null),C("")},[]),I=()=>{for(const r of b.current)r&&(r.style.transition="none");const t=v.current;t&&(t.style.transition="none");const n=R.current;n&&(W.current={w:n.offsetWidth,h:n.offsetHeight})},O=i.useCallback(()=>{p.current=0;const t=R.current,n=M.current;if(!t||!n)return;const{profile:r,sigma:S,maxScale:ue,spread:V,axis:pe}=D.current,w=pe==="side",X=$.current,Y=b.current,E=[],F=[],q=[];let z=0,H=-1,G=1/0,Z=!1;for(let o=0;o<X.length;o+=1){const l=X[o];if(!l){E.push(0),F.push(1);continue}const g=w?l.offsetTop+l.offsetHeight/2:l.offsetLeft+l.offsetWidth/2,U=w?l.offsetHeight:l.offsetWidth,N=Math.abs((w?n.y:n.x)-g),P=1+ue*re(N,r,S),_=U*(P-1);E.push(_),F.push(P),q.push({d:N,scale:P}),z+=_,N<G&&(G=N,H=o,Z=N<=U/2)}let J=0;for(let o=0;o<Y.length;o+=1){const l=Y[o];if(l){const g=V==="push"?J+E[o]/2-z/2:0;l.style.transform=w?`translateY(${g}px) scale(${F[o]})`:`translateX(${g}px) scale(${F[o]})`}J+=E[o]}const K=v.current,y=W.current;if(K&&y.w>0&&y.h>0){const o=V==="push"?z:0,l=w?1:(y.w+o)/y.w,g=w?(y.h+o)/y.h:1;K.style.transform=l===1&&g===1?"":`scale(${l}, ${g})`}L(q);const Q=H>=0&&Z?j[H]?.label??"":"";C(o=>o===Q?o:Q)},[]);i.useEffect(()=>{h||A()},[h,A]),i.useEffect(()=>()=>{p.current&&window.cancelAnimationFrame(p.current)},[]);const de=(t,n)=>{const r=R.current;if(!r)return;const S=r.getBoundingClientRect();M.current={x:t-S.left,y:n-S.top},p.current||(p.current=window.requestAnimationFrame(O))},fe=t=>{if(!t.matches(":focus-visible"))return;const n=b.current.indexOf(t),r=$.current[n];r&&(I(),M.current=D.current.axis==="side"?{x:0,y:r.offsetTop+r.offsetHeight/2}:{x:r.offsetLeft+r.offsetWidth/2,y:0},O())};return e.jsx(xe,{entryId:a,schema:m,children:e.jsxs("div",{className:"dk-stage","data-live":h,"data-axis":c.axis,children:[e.jsx("p",{className:"dk-caption","aria-hidden":"true",children:le}),e.jsx("nav",{className:"dk-nav","aria-label":f("Dock 快捷导航 dock navigation","Dock navigation"),onPointerEnter:()=>{h&&I()},onPointerMove:t=>{h&&de(t.clientX,t.clientY)},onPointerLeave:()=>{h&&B()},onFocus:t=>{h&&fe(t.target)},onBlur:()=>{h&&B()},children:e.jsxs("ul",{className:"dk-dock",ref:R,children:[e.jsx("span",{className:"dk-bar","aria-hidden":"true",ref:v}),j.map((t,n)=>e.jsxs("li",{className:"dk-slot",ref:r=>{$.current[n]=r},children:[e.jsxs("a",{className:"dk-item",href:`#dk-${t.key}`,"aria-current":t.current?"page":void 0,ref:r=>{b.current[n]=r},onClick:r=>r.preventDefault(),children:[e.jsx("svg",{className:"dk-glyph",viewBox:"0 0 24 24","aria-hidden":"true",focusable:"false",fill:"none",stroke:"currentColor",strokeWidth:1.7,strokeLinecap:"round",strokeLinejoin:"round",children:e.jsx(ge,{name:t.key})}),e.jsx("span",{className:"dk-sr",children:t.label}),t.current&&e.jsx("span",{className:"dk-dot","aria-hidden":"true"})]}),e.jsx("span",{className:"dk-label","aria-hidden":"true",children:t.label})]},t.key))]})}),e.jsx(ke,{profile:c.profile,sigma:c.sigma,maxScale:c.maxScale,samples:ce,locale:d}),e.jsxs("div",{className:"dk-readout",children:[e.jsx("span",{className:"dk-tag",children:c.profile}),e.jsxs("span",{className:"dk-tag",children:["σ ",c.sigma,"px"]}),e.jsxs("span",{className:"dk-tag",children:[f("峰值 ","Peak "),(1+c.maxScale).toFixed(2),"×"]}),e.jsx("span",{className:"dk-tag",children:c.spread==="push"?f("推开邻位","Push neighbors"):f("原地放大","Scale in place")}),e.jsx("span",{className:"dk-tag",children:h?f("指针场已启用","Pointer field active"):T?f("RM · 放大关闭","RM · magnify off"):f("触屏 / 无悬停 · 静态","Touch / no hover · static")})]}),e.jsx("p",{className:"dk-hint",children:f("指针在 Dock 上横移:图标按到指针的距离放大,邻位被推开让位;Tab 逐项聚焦时放大跟随焦点。触屏与 prefers-reduced-motion 下为静态图标条,标签常显。","Sweep the pointer across the dock: icons grow by distance, neighbors push aside; Tab focus drives it too. Touch and prefers-reduced-motion get a static strip with labels.")}),e.jsx("style",{children:ve})]})})}export{Re as default};
