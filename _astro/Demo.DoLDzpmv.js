import{j as s}from"./jsx-runtime.D_zvdyIk.js";import{r as o}from"./index.DLkBFFtG.js";import{g as Z}from"./color.wuk2HjYX.js";import{D as ee}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const h=[{key:"home",zh:"首页",en:"Home",body:{zh:"当前项即「巢」:指针离开导航后,指示线动画回 origLeft/origWidth(原文默认行为)。",en:"The current item is the nest: once the pointer leaves the nav the line animates back to origLeft/origWidth (the original default)."}},{key:"guides",zh:"指南",en:"Guides",body:{zh:"悬停其它项只是「预览」:线以 40% 透明度滑过去,不改变任何选中状态。",en:"Hovering another item is only a preview: the line slides over at 40% opacity without changing any selection state."}},{key:"components",zh:"组件库",en:"Component library",body:{zh:"指示线由 JS 注入、绝对定位在链接层之下,pointer-events: none——悬到线上也不会振荡。",en:"The line is injected by JS, absolutely positioned beneath the link layer with pointer-events: none — hovering it never oscillates."}},{key:"principles",zh:"设计原则",en:"Design principles",body:{zh:"点击或方向键换项:新项成为巢;选中语义由 aria-selected 承载,线只是装饰层。",en:"Click or use arrow keys to switch: the new item becomes the nest; selection is carried by aria-selected, the line is decoration only."}},{key:"about",zh:"关于",en:"About",body:{zh:"三片式渲染:两端帽 translateX、中段 scaleX,只动 transform/opacity,圆角端帽不变形。",en:"Three-slice rendering: two end caps on translateX and a core on scaleX — transform/opacity only, rounded caps never distort."}}],W=100,L=.15,I=8,te=`
.ml-stage { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 20px; }
@media (max-width: 900px) {
  /* V27:单栏档铭牌已隐藏,顶边不再让位;min-width: 0 让舞台收得比导航的最小内容窄(导航自己横向滚动,
     此前舞台被撑到约 520 宽、居中溢出,提示行左右各被裁 21px) */
  .ml-stage { position: static; min-width: 0; padding: 12px; }
}
.ml-bar {
  width: min(640px, 100%);
  background: var(--surface);
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: 12px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08);
}
.ml-nav {
  position: relative;
  display: flex; align-items: stretch; gap: 4px;
  padding: 0 8px; margin: 0;
  overflow-x: auto; scrollbar-width: none;
}
.ml-nav::-webkit-scrollbar { display: none; }
.ml-nav[data-morph="underline"] { border-bottom: 1px solid var(--border-strong); padding-bottom: 2px; }
.ml-tab {
  position: relative; z-index: 2; flex: 0 0 auto;
  border: 0; background: none; cursor: pointer;
  padding: 10px 12px; font-size: 14px; font-family: inherit; font-weight: 500;
  color: var(--text-dim); white-space: nowrap; border-radius: 8px;
}
.ml-tab:hover { color: var(--text); }
.ml-tab[aria-selected="true"] { color: var(--text); font-weight: 650; }
/* 焦点环不在此覆盖:沿用 global.css 的 :focus-visible(2px accent + offset 1px),
   画在标签元素上、叠在指示线之上,与线的动画互不相干 */
.ml-line {
  position: absolute; left: 0; top: 0; width: 0; height: 0;
  z-index: 1; pointer-events: none;
}
.ml-nav[data-morph="underline"] .ml-line { top: auto; bottom: 0; height: var(--ml-thickness, 2px); }
.ml-nav[data-morph="pill"] .ml-line { top: ${I}px; bottom: ${I}px; height: auto; }
/* 首次测量落位前不可见,避免 0 宽残影 */
.ml-line:not([data-ready="true"]) { visibility: hidden; }
.ml-line[data-preview="true"] { opacity: var(--ml-hover-opacity, 0.4); }
.ml-line[data-preview="false"] { opacity: 1; }
.ml-core, .ml-cap { position: absolute; top: 0; left: 0; background: var(--ml-color, #fe4902); will-change: transform; }
.ml-core { width: ${W}px; height: 100%; transform-origin: left center; }
.ml-cap { width: var(--ml-cap, 2px); height: var(--ml-cap, 2px); }
/* pill 型端帽为正圆;underline 型端帽为方块(线端平齐) */
.ml-nav[data-morph="pill"] .ml-cap { border-radius: 50%; }
.ml-panel { padding: 14px 20px 16px; min-height: 92px; }
.ml-panel h4 { margin: 0 0 6px; font-size: 15px; font-weight: 650; }
.ml-panel p { margin: 0; font-size: 13px; line-height: 1.7; color: var(--text-dim); }
.ml-readout { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; font-size: 12px; color: var(--text-dim); font-variant-numeric: tabular-nums; }
.ml-tag { padding: 1px 10px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); }
.ml-hint { max-width: 560px; margin: 0; font-size: 12px; color: var(--text-faint); line-height: 1.6; text-align: left; }
@media (prefers-reduced-motion: reduce) {
  .ml-line, .ml-core, .ml-cap { transition: none !important; }
}
`;function ce({entryId:O,schema:D}){const l=Z(O,D),T=()=>({duration:l.get("duration"),easing:l.get("easing"),morph:l.get("morph"),engine:l.get("engine"),settle:l.get("settle")}),[x,q]=o.useState(T),[m,B]=o.useState(0),[w,J]=o.useState(!1),[C,V]=o.useState(!0),[R,H]=o.useState({idx:0,left:0,width:0,preview:!1}),k=o.useRef([]),d=o.useRef(null),j=o.useRef(null),y=o.useRef(null),v=o.useRef(null),p=o.useRef(null),N=o.useRef(2),u=o.useRef({x:0,w:0,o:1}),b=o.useRef({x:0,w:0,o:1,idx:0,preview:!1}),S=o.useRef(x);S.current=x;const E=o.useRef(w);E.current=w,o.useEffect(()=>l.subscribe(()=>{q(T())}),[l]),o.useEffect(()=>{if(typeof window>"u"||!window.matchMedia)return;const e=window.matchMedia("(prefers-reduced-motion: reduce)"),t=window.matchMedia("(hover: hover) and (pointer: fine)"),n=()=>{J(e.matches),V(t.matches)};return n(),e.addEventListener?.("change",n),t.addEventListener?.("change",n),()=>{e.removeEventListener?.("change",n),t.removeEventListener?.("change",n)}},[]);const z=(e,t)=>{const n=j.current,r=y.current,a=v.current;if(!n||!r||!a)return;const i=N.current,c=Math.max(.001,t-i);r.style.transform=`translateX(${e}px)`,a.style.transform=`translateX(${e+t-i}px)`,n.style.transform=`translateX(${e+i/2}px) scaleX(${c/W})`},_=()=>{const e=d.current;if(!e)return;const t=e.offsetHeight||2;N.current=t,e.style.setProperty("--ml-cap",`${t}px`)},G=()=>{const{duration:e,easing:t,engine:n}=S.current,r=n==="transition"&&!E.current,a=`cubic-bezier(${t.join(", ")})`,i=r?`transform ${e}ms ${a}`:"none",c=r?`opacity ${e}ms ${a}`:"none",f=d.current;f&&(f.style.transition=c);for(const F of[j.current,y.current,v.current])F&&(F.style.transition=i)},M=()=>{p.current!==null&&(cancelAnimationFrame(p.current),p.current=null)},K=()=>{const e=b.current;H({idx:e.idx,left:Math.round(e.x),width:Math.round(e.w),preview:e.preview})},A=e=>{const t=k.current[e];return t?{x:t.offsetLeft,w:t.offsetWidth}:{x:0,w:0}},Q=()=>{const e=y.current,t=v.current,n=d.current;if(!e||!t||!n||typeof DOMMatrixReadOnly>"u")return null;const r=new DOMMatrixReadOnly(getComputedStyle(e).transform),a=new DOMMatrixReadOnly(getComputedStyle(t).transform);return!Number.isFinite(r.m41)||!Number.isFinite(a.m41)?null:{x:r.m41,w:a.m41-r.m41+N.current,o:Number.parseFloat(getComputedStyle(n).opacity)||1}},U=()=>{if(p.current!==null)return;const e=()=>{p.current=null;const t=u.current,n=b.current,r=n.x-t.x,a=n.w-t.w,i=n.o-t.o,c=d.current;if(Math.abs(r)<.1&&Math.abs(a)<.1&&Math.abs(i)<.005){u.current={x:n.x,w:n.w,o:n.o},z(n.x,n.w),c&&(c.style.opacity=String(n.o));return}const f={x:t.x+r*L,w:t.w+a*L,o:t.o+i*L};u.current=f,z(f.x,f.w),c&&(c.style.opacity=String(f.o)),p.current=requestAnimationFrame(e)};p.current=requestAnimationFrame(e)},$=(e,t)=>{const{x:n,w:r}=A(e),a=t?Number(l.get("hoverOpacity")):1;b.current={x:n,w:r,o:a,idx:e,preview:t};const i=d.current;if(i)if(i.dataset.preview=t?"true":"false",H({idx:e,left:Math.round(n),width:Math.round(r),preview:t}),S.current.engine==="lerp"&&!E.current){if(p.current===null){const c=Q();u.current=c??{...u.current},i.style.opacity=String(u.current.o)}U()}else M(),i.style.opacity="",u.current={x:n,w:r,o:a},z(n,r)},X=()=>{const e=d.current;if(!e)return;M(),_(),e.style.transition="none";for(const i of[j.current,y.current,v.current])i&&(i.style.transition="none");const t=b.current,{x:n,w:r}=A(t.idx),a=t.preview?Number(l.get("hoverOpacity")):1;b.current={...t,x:n,w:r,o:a},u.current={x:n,w:r,o:a},e.style.opacity="",z(n,r),e.dataset.ready="true",e.offsetHeight,G()};o.useEffect(()=>{if(typeof ResizeObserver>"u")return;const e=new ResizeObserver(()=>X());for(const t of k.current)t&&e.observe(t);return d.current&&e.observe(d.current),()=>e.disconnect()},[]),o.useEffect(()=>{X(),K()},[x,w]),o.useEffect(()=>()=>M(),[]);const P=(e,t)=>{const n=Math.max(0,Math.min(h.length-1,e));B(n),t&&k.current[n]?.focus(),$(n,!1)},Y=e=>{let t=-1;e.key==="ArrowRight"?t=(m+1)%h.length:e.key==="ArrowLeft"?t=(m-1+h.length)%h.length:e.key==="Home"?t=0:e.key==="End"&&(t=h.length-1),t>=0&&(e.preventDefault(),P(t,!0))},g=h[m];return s.jsx(ee,{entryId:O,schema:D,children:s.jsxs("div",{className:"ml-stage",children:[s.jsxs("div",{className:"ml-bar",children:[s.jsxs("div",{className:"ml-nav",role:"tablist","aria-label":"站点分区 Site sections","data-morph":x.morph,onKeyDown:Y,onPointerLeave:()=>{x.settle==="nest"&&$(m,!1)},children:[h.map((e,t)=>s.jsx("button",{ref:n=>{k.current[t]=n},type:"button",role:"tab",id:`ml-tab-${e.key}`,className:"ml-tab",title:e.en,"aria-selected":m===t,"aria-controls":`ml-panel-${e.key}`,tabIndex:m===t?0:-1,onClick:()=>P(t,!1),onPointerEnter:n=>{!C||n.pointerType==="touch"||$(t,t!==m)},children:e.zh},e.key)),s.jsxs("span",{ref:d,className:"ml-line","aria-hidden":"true","data-preview":"false",children:[s.jsx("span",{ref:j,className:"ml-core"}),s.jsx("span",{ref:y,className:"ml-cap"}),s.jsx("span",{ref:v,className:"ml-cap"})]})]}),s.jsxs("div",{className:"ml-panel",role:"tabpanel",id:`ml-panel-${g.key}`,"aria-labelledby":`ml-tab-${g.key}`,tabIndex:0,children:[s.jsxs("h4",{children:[g.zh," ",g.en]}),s.jsxs("p",{children:[g.body.zh," ",g.body.en]})]})]}),s.jsxs("div",{className:"ml-readout",children:[s.jsxs("span",{className:"ml-tag",children:["目标 target #",R.idx+1]}),s.jsxs("span",{className:"ml-tag",children:["left ",R.left,"px"]}),s.jsxs("span",{className:"ml-tag",children:["width ",R.width,"px"]}),s.jsx("span",{className:"ml-tag",children:R.preview?"预览 preview":"当前项 current"}),s.jsx("span",{className:"ml-tag",children:w?"reduced-motion 直落":C?"悬停预览开":"触屏:无悬停预览"})]}),s.jsx("p",{className:"ml-hint",children:x.settle==="nest"?"悬停其它项 = 预览,离开 = 回巢;点击或方向键换当前项。线压在链接层之下且 pointer-events: none,只动 transform/opacity。 Hover previews, leaving returns to the nest; click or arrow keys to switch. The line sits beneath the links (pointer-events: none) and animates transform/opacity only.":"悬停其它项 = 预览,离开 = 粘滞在最后悬停项(settle=sticky);点击或方向键换当前项。线压在链接层之下且 pointer-events: none,只动 transform/opacity。 Hover previews, leaving stays on the last hovered item (settle=sticky); click or arrow keys to switch. The line sits beneath the links (pointer-events: none) and animates transform/opacity only."}),s.jsx("style",{children:te})]})})}export{ce as default};
