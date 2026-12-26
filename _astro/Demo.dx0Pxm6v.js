import{j as i}from"./jsx-runtime.D_zvdyIk.js";import{r as c}from"./index.DLkBFFtG.js";import{g as ne}from"./color.wuk2HjYX.js";import{D as se}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const h=[{key:"home",zh:"首页",en:"Home",body:{zh:"当前项的下划线已描画完整;其它项的线处于「未起笔」态。",en:"The current item's underline is fully drawn; the other lines sit in their not-yet-started state."}},{key:"guides",zh:"指南",en:"Guides",body:{zh:"换项时旧线向前擦除、新线沿行进方向从无到有描画。",en:"On a change the old line erases forward while the new one draws itself in along the direction of travel."}},{key:"components",zh:"组件库",en:"Component library",body:{zh:"长度取自 getTotalLength();实段取 L、间隙扩为 L+4×线宽防圆头露点、初始 dashoffset 取 L+线宽(pathLength=1 下同比例归一),offset 归零即描画。",en:"The length comes from getTotalLength(); with dash L, gap L+4×strokeWidth (preventing round-cap leaks) and initial offset L+strokeWidth (normalized under pathLength=1), easing offset to zero draws the line."}},{key:"principles",zh:"设计原则",en:"Design principles",body:{zh:"按方向键换项:描画方向随行进方向翻转,焦点环独立于描画。",en:"Change items with the arrow keys: the draw direction flips with travel, and the focus ring is independent of the drawing."}},{key:"about",zh:"关于",en:"About",body:{zh:"波浪与手绘路径沿曲线生长——SVG 通路相对 scaleX 直线的价值所在。",en:"Wave and hand-drawn paths grow along their curves — the SVG route's advantage over a scaleX straight line."}}],w=100,Q="cubic-bezier(0.3, 0, 1, 1)",ae=12;function oe(k,f,d,$){const l=d/2;if(k==="wave"){const p=Math.max(0,(d-$)/2.1),u=f/4;return`M0 ${l} Q ${u/2} ${l-p} ${u} ${l} T ${2*u} ${l} T ${3*u} ${l} T ${4*u} ${l}`}if(k==="hand"){const p=Math.max(0,(d-$)/2.1);return`M0 ${l+p*.4} C ${f*.22} ${l-p}, ${f*.36} ${l+p}, ${f*.56} ${l-p*.7} S ${f*.86} ${l+p*.8}, ${f} ${l-p*.3}`}return`M0 ${l} H ${f}`}const ie=`
.ud-stage { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 20px; }
@media (max-width: 900px) {
  /* V27:单栏档铭牌已隐藏,顶边不再让位;min-width: 0 让舞台收得比导航的最小内容窄(导航自己横向滚动,
     此前舞台被撑到约 316 宽、居中溢出,提示行左右各被裁 11px) */
  .ud-stage { position: static; min-width: 0; padding: 12px; }
}
.ud-bar-card {
  width: min(640px, 100%);
  background: var(--surface);
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: 12px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08);
}
.ud-nav {
  position: relative;
  display: flex; align-items: stretch; gap: 4px;
  padding: 0 8px 8px; margin: 0;
  overflow-x: auto; scrollbar-width: none;
  /* 轴线画在标签底边;background-attachment: local 让它随内容一起横向滚动;
     底部 8px 内边距留给 svg 的下半段(滚动容器会裁掉溢出部分) */
  background: linear-gradient(var(--border-strong), var(--border-strong)) left bottom 8px / 100% 1px no-repeat;
  background-attachment: local;
}
.ud-nav::-webkit-scrollbar { display: none; }
.ud-tab {
  position: relative; flex: 0 0 auto;
  border: 0; background: none; cursor: pointer;
  padding: 10px 10px 12px; font-size: 14px; font-family: inherit; font-weight: 500;
  color: var(--text-dim); white-space: nowrap; border-radius: 8px 8px 0 0;
}
.ud-tab:hover { color: var(--text); }
.ud-tab[aria-selected="true"] { color: var(--text); font-weight: 650; }
/* 焦点环不在此覆盖:沿用 global.css 的 :focus-visible(2px accent + offset 1px) */
.ud-svg { position: absolute; left: 0; bottom: -6px; width: 100%; height: 12px; display: block; overflow: visible; pointer-events: none; }
.ud-path { fill: none; stroke: var(--ud-color, #1677ff); stroke-width: var(--ud-stroke, 2px); stroke-dasharray: 1; stroke-dashoffset: 1; }
.ud-tab[aria-selected="true"] .ud-path { stroke-dashoffset: 0; }
.ud-bar {
  position: absolute; bottom: -1px; left: 0; width: 100%; height: var(--ud-stroke, 2px);
  background: var(--ud-color, #1677ff);
  transform: scaleX(0); pointer-events: none;
}
.ud-tab[aria-selected="true"] .ud-bar { transform: scaleX(1); }
.ud-panel { padding: 14px 20px 16px; min-height: 92px; }
.ud-panel h4 { margin: 0 0 6px; font-size: 15px; font-weight: 650; }
.ud-panel p { margin: 0; font-size: 13px; line-height: 1.7; color: var(--text-dim); }
.ud-actions { display: flex; align-items: center; gap: 10px; }
.ud-replay {
  border: 1px solid var(--border-strong); background: var(--surface); color: var(--text);
  font: inherit; font-size: 13px; padding: 6px 14px; border-radius: 999px; cursor: pointer;
}
.ud-replay:disabled { opacity: 0.45; cursor: not-allowed; }
.ud-readout { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; font-size: 12px; color: var(--text-dim); font-variant-numeric: tabular-nums; }
.ud-tag { padding: 1px 10px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); }
.ud-hint { max-width: 560px; margin: 0; font-size: 12px; color: var(--text-faint); line-height: 1.6; text-align: left; }
@media (prefers-reduced-motion: reduce) {
  .ud-path, .ud-bar { transition: none !important; }
}
`;function he({entryId:k,schema:f}){const d=ne(k,f),$=()=>({strokeWidth:d.get("strokeWidth"),drawDuration:d.get("drawDuration"),drawEasing:d.get("drawEasing"),relay:d.get("relay"),path:d.get("path"),engine:d.get("engine"),replay:d.get("replay")}),[l,p]=c.useState($),[u,_]=c.useState(0),[z,J]=c.useState(!1),[N,S]=c.useState({len:0,dir:"→",mode:"首次描画 first draw"}),X=c.useRef([]),M=c.useRef([]),C=c.useRef([]),O=c.useRef([]),W=c.useRef([]),U=c.useRef(h.map(()=>({svg:null,path:null,bar:null,L:0,flip:!1}))),D=c.useRef(null),x=c.useRef(0),q=c.useRef(!0),A=c.useRef(!1),F=c.useRef(!1),m=c.useRef(l);m.current=l;const R=c.useRef(z);R.current=z,c.useEffect(()=>d.subscribe(()=>{p($())}),[d]),c.useEffect(()=>{if(typeof window>"u"||!window.matchMedia)return;const e=window.matchMedia("(prefers-reduced-motion: reduce)"),t=()=>J(e.matches);return t(),e.addEventListener?.("change",t),()=>e.removeEventListener?.("change",t)},[]);const E=()=>{D.current!==null&&(clearTimeout(D.current),D.current=null)},g=e=>{const t=U.current[e];return t.svg=C.current[e]??null,t.path=O.current[e]??null,t.bar=W.current[e]??null,t},v=(e,t,r)=>{e.path&&(e.path.style.transition=r,e.path.style.strokeDashoffset=String(t))},G=()=>`cubic-bezier(${m.current.drawEasing.join(", ")})`,L=(e,t)=>e.L>0?1+t/e.L:1,Y=(e,t)=>e.L>0?1+4*t/e.L:1,B=()=>{const{strokeWidth:e,path:t,engine:r}=m.current,s=Math.max(ae,e+6);for(let a=0;a<h.length;a++){const b=M.current[a],o=g(a);if(!b)continue;const P=b.offsetLeft,y=b.offsetWidth,K=a===x.current;r==="svg"&&o.svg&&o.path?(o.svg.setAttribute("width",String(y)),o.svg.setAttribute("height",String(s)),o.svg.setAttribute("viewBox",`0 0 ${y} ${s}`),o.svg.style.left=`${P}px`,o.svg.style.bottom=`${-s/2}px`,o.svg.style.width=`${y}px`,o.svg.style.height=`${s}px`,o.path.setAttribute("d",oe(t,y,s,e)),o.path.style.strokeLinecap=t==="straight"?"butt":"round",o.L=o.path.getTotalLength(),o.path.style.strokeDasharray=`1 ${Y(o,e)}`,K||v(o,L(o,e),"none")):o.bar&&(o.bar.style.left=`${P}px`,o.bar.style.width=`${y}px`,o.L=y,K||(o.bar.style.transition="none",o.bar.style.transform="scaleX(0)"))}const n=g(x.current);S(a=>({...a,len:n.L}))},Z=e=>{const t=m.current.strokeWidth;for(let r=0;r<h.length;r++){const s=g(r),n=e&&r===x.current;s.path&&v(s,n?0:L(s,t),"none"),s.bar&&(s.bar.style.transition="none",s.bar.style.transform=n?"scaleX(1)":"scaleX(0)")}},H=(e,t)=>{const r=m.current.strokeWidth,s=g(e);if(s.path){const n=t!==s.flip?-1:1;v(s,n*L(s,r),`stroke-dashoffset ${w}ms ${Q}`)}if(s.bar){const n=new DOMMatrixReadOnly(getComputedStyle(s.bar).transform);Math.abs(n.m11-1)<.01&&(s.bar.style.transformOrigin=t?"right center":"left center"),s.bar.style.transition=`transform ${w}ms ${Q}`,s.bar.style.transform="scaleX(0)"}},T=(e,t,r)=>{const s=m.current,n=g(e);if(n.path){const a=L(n,s.strokeWidth),b=Math.abs(Number.parseFloat(getComputedStyle(n.path).strokeDashoffset));(!Number.isFinite(b)||b>=a-.005)&&(n.flip=!t,n.svg&&(n.svg.style.transform=n.flip?"scaleX(-1)":""),v(n,a,"none"),n.path.getBoundingClientRect()),v(n,0,`stroke-dashoffset ${s.drawDuration}ms ${G()} ${r}ms`)}n.bar&&(n.flip=!t,n.bar.style.transformOrigin=n.flip?"right center":"left center",n.bar.style.transition=`transform ${s.drawDuration}ms ${G()} ${r}ms`,n.bar.style.transform="scaleX(1)")},ee=(e,t,r)=>{const s=m.current.strokeWidth,n=g(e),a=g(t);if(n.path){const b=r!==n.flip?-1:1;v(n,b*L(n,s),"none")}n.bar&&(n.bar.style.transition="none",n.bar.style.transform="scaleX(0)"),a.flip=!r,a.path&&(a.svg&&(a.svg.style.transform=a.flip?"scaleX(-1)":""),v(a,0,"none")),a.bar&&(a.bar.style.transformOrigin=a.flip?"right center":"left center",a.bar.style.transition="none",a.bar.style.transform="scaleX(1)")},V=(e,t)=>{const r=Math.max(0,Math.min(h.length-1,e));E(),t&&X.current[r]?.focus();const s=x.current;if(r===s)return;const n=r>s;x.current=r,q.current=n,_(r);const a=m.current;if(R.current||a.replay==="once"&&A.current){ee(s,r,n),S({len:g(r).L,dir:n?"→":"←",mode:R.current?"reduced-motion 直出":"once:瞬时换线"});return}A.current=!0,H(s,n),T(r,n,a.relay==="sequential"?w:0),S({len:g(r).L,dir:n?"→":"←",mode:a.relay==="sequential"?`先擦 ${w}ms 后画`:"同时交叉"})},te=()=>{if(R.current)return;E();const e=x.current,t=q.current;H(e,t),D.current=window.setTimeout(()=>T(e,t,0),w)};c.useEffect(()=>{if(typeof ResizeObserver>"u")return;let e=!1;const t=new ResizeObserver(()=>{e||(e=!0,requestAnimationFrame(()=>{e=!1,B()}))});for(const r of M.current)r&&t.observe(r);return()=>t.disconnect()},[]),c.useEffect(()=>{E();const e=!F.current;if(B(),Z(!e),F.current=!0,e&&!R.current){const t=x.current,r=requestAnimationFrame(()=>{T(t,!0,0),A.current=!0,S(s=>({...s,dir:"→",mode:"首次描画 first draw"}))});return()=>cancelAnimationFrame(r)}},[l,z]),c.useEffect(()=>()=>E(),[]);const re=e=>{let t=-1;e.key==="ArrowRight"?t=(u+1)%h.length:e.key==="ArrowLeft"?t=(u-1+h.length)%h.length:e.key==="Home"?t=0:e.key==="End"&&(t=h.length-1),t>=0&&(e.preventDefault(),V(t,!0))},j=h[u],I=l.engine==="svg";return i.jsx(se,{entryId:k,schema:f,children:i.jsxs("div",{className:"ud-stage",children:[i.jsxs("div",{className:"ud-bar-card",children:[i.jsx("div",{className:"ud-nav",role:"tablist","aria-label":"站点分区 Site sections",onKeyDown:re,children:h.map((e,t)=>i.jsxs("button",{ref:r=>{X.current[t]=r},type:"button",role:"tab",id:`ud-tab-${e.key}`,className:"ud-tab",title:e.en,"aria-selected":u===t,"aria-controls":"ud-panel",tabIndex:u===t?0:-1,onClick:()=>V(t,!1),children:[i.jsx("span",{className:"ud-label",ref:r=>{M.current[t]=r},children:e.zh}),I?i.jsx("svg",{className:"ud-svg",viewBox:"0 0 100 12",preserveAspectRatio:"none","aria-hidden":"true",focusable:"false",ref:r=>{C.current[t]=r},children:i.jsx("path",{className:"ud-path",d:"M0 6 H100",pathLength:1,ref:r=>{O.current[t]=r}})}):i.jsx("span",{className:"ud-bar","aria-hidden":"true",ref:r=>{W.current[t]=r}})]},e.key))}),i.jsxs("div",{className:"ud-panel",role:"tabpanel",id:"ud-panel","aria-labelledby":`ud-tab-${j.key}`,tabIndex:0,children:[i.jsxs("h4",{children:[j.zh," ",j.en]}),i.jsxs("p",{children:[j.body.zh," ",j.body.en]})]})]}),i.jsx("div",{className:"ud-actions",children:i.jsx("button",{type:"button",className:"ud-replay",onClick:te,disabled:z,children:"重播描画 Replay draw"})}),i.jsxs("div",{className:"ud-readout",children:[i.jsx("span",{className:"ud-tag",children:I?`路径长度 getTotalLength ${N.len.toFixed(1)}px`:`直条宽度 width ${N.len.toFixed(1)}px (无 SVG)`}),i.jsxs("span",{className:"ud-tag",children:["描画 ",l.drawDuration,"ms"]}),i.jsxs("span",{className:"ud-tag",children:["擦除 ",w,"ms"]}),i.jsxs("span",{className:"ud-tag",children:["方向 ",N.dir]}),i.jsx("span",{className:"ud-tag",children:N.mode})]}),i.jsx("p",{className:"ud-hint",children:"点击标签或按方向键换项:旧线擦除,新线沿行进方向描画;向右走从左端起笔,向左走从右端起笔。 Click a tab or press the arrow keys: the old line erases and the new one draws along the direction of travel — from the left end going right, from the right end going left."}),i.jsx("style",{children:ie})]})})}export{he as default};
