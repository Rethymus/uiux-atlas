import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as a}from"./index.DLkBFFtG.js";import{g as fe}from"./color.wuk2HjYX.js";import{D as ue}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const U=[{key:"home",zh:"首页",current:!0},{key:"search",zh:"搜索",current:!1},{key:"saved",zh:"收藏",current:!1},{key:"docs",zh:"文档",current:!1},{key:"chart",zh:"图表",current:!1},{key:"settings",zh:"设置",current:!1}];function xe({name:c}){switch(c){case"search":return e.jsxs(e.Fragment,{children:[e.jsx("circle",{cx:"10.6",cy:"10.6",r:"5.6"}),e.jsx("path",{d:"M14.8 14.8 20 20"})]});case"saved":return e.jsx("path",{d:"M12 4.6 14.1 9.7 19.6 10.1 15.4 13.7 16.7 19.1 12 16.2 7.3 19.1 8.6 13.7 4.4 10.1 9.9 9.7Z"});case"docs":return e.jsx("path",{d:"M7 3.6h6.8L18 7.8v12.6H7zM13.6 3.6v4.4H18M9.6 12h5.2M9.6 15.4h5.2"});case"chart":return e.jsx("path",{d:"M3.6 20.2h16.8M6.4 20.2v-6.4M12 20.2V9.4M17.6 20.2V5.8"});case"settings":return e.jsxs(e.Fragment,{children:[e.jsx("circle",{cx:"12",cy:"12",r:"3.1"}),e.jsx("path",{d:"M12 3.2v2.4M12 18.4v2.4M3.2 12h2.4M18.4 12h2.4M5.8 5.8l1.7 1.7M16.5 16.5l1.7 1.7M5.8 18.2l1.7-1.7M16.5 7.5l1.7-1.7"})]});default:return e.jsx("path",{d:"M4 11.2 12 4.4l8 6.8M6.4 10v9.6h11.2V10M10.2 19.6v-4.8h3.6v4.8"})}}function te(c,x,l){return x==="gaussian"?Math.exp(-(c*c)/(2*l*l)):c>=l?0:x==="cosine"?.5*(1+Math.cos(Math.PI*c/l)):1-c/l}const r={w:220,h:72,l:8,r:8,t:8,b:16,dMax:240,sMax:1.5},_=c=>r.l+Math.min(c,r.dMax)/r.dMax*(r.w-r.l-r.r),ee=c=>r.h-r.b-Math.min(c,r.sMax)/r.sMax*(r.h-r.t-r.b);function pe({profile:c,sigma:x,maxScale:l,samples:p}){const m=[];for(let i=0;i<=r.dMax;i+=4)m.push(`${_(i).toFixed(1)},${ee(l*te(i,c,x)).toFixed(1)}`);return e.jsxs("div",{className:"dk-curve","aria-hidden":"true",children:[e.jsxs("svg",{className:"dk-curve-svg",width:r.w,height:r.h,viewBox:`0 0 ${r.w} ${r.h}`,focusable:"false",children:[e.jsx("line",{x1:r.l,y1:r.h-r.b,x2:r.w-r.r,y2:r.h-r.b,stroke:"rgba(233, 237, 243, 0.22)",strokeWidth:1}),e.jsx("polyline",{fill:"none",stroke:"var(--accent)",strokeWidth:2,strokeLinejoin:"round",strokeLinecap:"round",points:m.join(" ")}),p?.map((i,z)=>e.jsx("circle",{cx:_(i.d),cy:ee(i.scale-1),r:3,fill:"var(--text)"},z)),e.jsx("text",{x:r.l,y:r.h-4,children:"0"}),e.jsxs("text",{x:r.w-r.r,y:r.h-4,textAnchor:"end",children:[r.dMax,"px"]})]}),e.jsxs("div",{className:"dk-curve-info",children:[e.jsxs("span",{children:[e.jsx("strong",{children:c})," · σ ",x,"px · 峰值 ",(1+l).toFixed(2),"×"]}),e.jsx("span",{className:"dk-curve-sub",children:"横轴 = 图标中心到指针的距离 · 纵轴 = 放大增量"})]})]})}const he=`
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
`;function ye({entryId:c,schema:x}){const l=fe(c,x),p=a.useRef(l);p.current=l;const m=a.useCallback(()=>({profile:p.current.get("profile"),sigma:Number(p.current.get("sigma")),maxScale:Number(p.current.get("maxScale")),spread:p.current.get("spread"),axis:p.current.get("axis")}),[]),[i,z]=a.useState(m),[re,se]=a.useState(!1),[H,ne]=a.useState(!1),[ae,S]=a.useState(null),[ie,E]=a.useState(""),j=a.useRef(null),g=a.useRef(null),F=a.useRef([]),k=a.useRef([]),w=a.useRef(null),f=a.useRef(0),W=a.useRef({w:0,h:0}),L=a.useRef(i);L.current=i;const u=re&&!H;a.useEffect(()=>l.subscribe(()=>z(m())),[l,m]),a.useEffect(()=>{const t=g.current;t&&(t.style.transition="none",t.style.transform="")},[i.axis]),a.useEffect(()=>{if(typeof window>"u")return;const t=window.matchMedia("(hover: hover) and (pointer: fine)"),n=window.matchMedia("(prefers-reduced-motion: reduce)"),s=()=>{se(t.matches),ne(n.matches)};return s(),t.addEventListener("change",s),n.addEventListener("change",s),()=>{t.removeEventListener("change",s),n.removeEventListener("change",s)}},[]);const A=a.useCallback(()=>{f.current&&(window.cancelAnimationFrame(f.current),f.current=0),w.current=null;for(const n of k.current)n&&(n.style.transition="none",n.style.transform="");const t=g.current;t&&(t.style.transition="none",t.style.transform=""),S(null),E("")},[]),P=a.useCallback(()=>{f.current&&(window.cancelAnimationFrame(f.current),f.current=0),w.current=null;const t="transform var(--dk-settle, 200ms) cubic-bezier(0.2, 0, 0, 1)";for(const s of k.current)s&&(s.style.transition=t,s.style.transform="");const n=g.current;n&&(n.style.transition=t,n.style.transform=""),S(null),E("")},[]),T=()=>{for(const s of k.current)s&&(s.style.transition="none");const t=g.current;t&&(t.style.transition="none");const n=j.current;n&&(W.current={w:n.offsetWidth,h:n.offsetHeight})},B=a.useCallback(()=>{f.current=0;const t=j.current,n=w.current;if(!t||!n)return;const{profile:s,sigma:M,maxScale:le,spread:O,axis:de}=L.current,v=de==="side",V=F.current,I=k.current,N=[],R=[],X=[];let $=0,C=-1,Y=1/0,q=!1;for(let o=0;o<V.length;o+=1){const d=V[o];if(!d){N.push(0),R.push(1);continue}const h=v?d.offsetTop+d.offsetHeight/2:d.offsetLeft+d.offsetWidth/2,K=v?d.offsetHeight:d.offsetWidth,y=Math.abs((v?n.y:n.x)-h),D=1+le*te(y,s,M),Q=K*(D-1);N.push(Q),R.push(D),X.push({d:y,scale:D}),$+=Q,y<Y&&(Y=y,C=o,q=y<=K/2)}let G=0;for(let o=0;o<I.length;o+=1){const d=I[o];if(d){const h=O==="push"?G+N[o]/2-$/2:0;d.style.transform=v?`translateY(${h}px) scale(${R[o]})`:`translateX(${h}px) scale(${R[o]})`}G+=N[o]}const Z=g.current,b=W.current;if(Z&&b.w>0&&b.h>0){const o=O==="push"?$:0,d=v?1:(b.w+o)/b.w,h=v?(b.h+o)/b.h:1;Z.style.transform=d===1&&h===1?"":`scale(${d}, ${h})`}S(X);const J=C>=0&&q?U[C]?.zh??"":"";E(o=>o===J?o:J)},[]);a.useEffect(()=>{u||A()},[u,A]),a.useEffect(()=>()=>{f.current&&window.cancelAnimationFrame(f.current)},[]);const oe=(t,n)=>{const s=j.current;if(!s)return;const M=s.getBoundingClientRect();w.current={x:t-M.left,y:n-M.top},f.current||(f.current=window.requestAnimationFrame(B))},ce=t=>{if(!t.matches(":focus-visible"))return;const n=k.current.indexOf(t),s=F.current[n];s&&(T(),w.current=L.current.axis==="side"?{x:0,y:s.offsetTop+s.offsetHeight/2}:{x:s.offsetLeft+s.offsetWidth/2,y:0},B())};return e.jsx(ue,{entryId:c,schema:x,children:e.jsxs("div",{className:"dk-stage","data-live":u,"data-axis":i.axis,children:[e.jsx("p",{className:"dk-caption","aria-hidden":"true",children:ie}),e.jsx("nav",{className:"dk-nav","aria-label":"Dock 快捷导航 dock navigation",onPointerEnter:()=>{u&&T()},onPointerMove:t=>{u&&oe(t.clientX,t.clientY)},onPointerLeave:()=>{u&&P()},onFocus:t=>{u&&ce(t.target)},onBlur:()=>{u&&P()},children:e.jsxs("ul",{className:"dk-dock",ref:j,children:[e.jsx("span",{className:"dk-bar","aria-hidden":"true",ref:g}),U.map((t,n)=>e.jsxs("li",{className:"dk-slot",ref:s=>{F.current[n]=s},children:[e.jsxs("a",{className:"dk-item",href:`#dk-${t.key}`,"aria-current":t.current?"page":void 0,ref:s=>{k.current[n]=s},onClick:s=>s.preventDefault(),children:[e.jsx("svg",{className:"dk-glyph",viewBox:"0 0 24 24","aria-hidden":"true",focusable:"false",fill:"none",stroke:"currentColor",strokeWidth:1.7,strokeLinecap:"round",strokeLinejoin:"round",children:e.jsx(xe,{name:t.key})}),e.jsx("span",{className:"dk-sr",children:t.zh}),t.current&&e.jsx("span",{className:"dk-dot","aria-hidden":"true"})]}),e.jsx("span",{className:"dk-label","aria-hidden":"true",children:t.zh})]},t.key))]})}),e.jsx(pe,{profile:i.profile,sigma:i.sigma,maxScale:i.maxScale,samples:ae}),e.jsxs("div",{className:"dk-readout",children:[e.jsx("span",{className:"dk-tag",children:i.profile}),e.jsxs("span",{className:"dk-tag",children:["σ ",i.sigma,"px"]}),e.jsxs("span",{className:"dk-tag",children:["峰值 ",(1+i.maxScale).toFixed(2),"×"]}),e.jsx("span",{className:"dk-tag",children:i.spread==="push"?"推开邻位":"原地放大"}),e.jsx("span",{className:"dk-tag",children:u?"指针场已启用":H?"RM · 放大关闭":"触屏 / 无悬停 · 静态"})]}),e.jsx("p",{className:"dk-hint",children:"指针在 Dock 上横移:图标按到指针的距离放大,邻位被推开让位;Tab 逐项聚焦时放大跟随焦点。触屏与 prefers-reduced-motion 下为静态图标条,标签常显。"}),e.jsx("style",{children:he})]})})}export{ye as default};
