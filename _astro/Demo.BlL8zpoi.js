import{j as i}from"./jsx-runtime.D_zvdyIk.js";import{r}from"./index.DLkBFFtG.js";import{r as Z}from"./index.Ds4P5BjG.js";import{g as ge}from"./shareLink.qrLZzbKf.js";import{g as ee}from"./platform-capabilities.BBb0oVkx.js";import{D as xe}from"./DemoStage.Dl2Mfz60.js";import"./index.CBsppStC.js";const ne={none:0,small:8,medium:12,large:16,full:999},w=["l","m","r"],h=[{key:"overview",zh:"概览",en:"Overview",body:{zh:"胶囊是一枚共享元素:左圆、中段矩形、右圆三片各带一个 view-transition-name,切换时由浏览器补间到新标签的位姿。",en:"The pill is a shared element: a left cap, a middle rectangle and a right cap each carry a view-transition-name, and the browser tweens them into the new tab's pose on switch."},rows:["四枚不等宽标签:胶囊在两个宽度之间 morph / uneven tabs, the pill morphs between widths","圆帽等尺寸只平移,中段矩形只横拉 / caps translate, the middle only stretches","其余内容直切:只让三片动 / everything else hard-cuts"]},{key:"spec",zh:"设计规范",en:"Design spec",body:{zh:"名字必须同时唯一:任一时刻同一 view-transition-name 只能有一个持有者,否则整段过渡被跳过;回调要短,DOM 更新同步完成。",en:"Names must be unique at all times: only one element may hold a given view-transition-name, or the whole transition is skipped; keep the callback short and update the DOM synchronously."},rows:["300ms cubic-bezier(0.4, 0, 0.2, 1):Chrome 官方示例主段 / official example main segment","同一时刻仅一个过渡,新过渡把旧过渡推到结尾 / one transition at a time","圆角档位取 M3 corner radius scale / corner tier from the M3 scale"]},{key:"samples",zh:"示例",en:"Samples",body:{zh:"engine 切到 flip:同一条轨迹改由手写 FLIP 完成——量 First/Last、反向 transform、再播放;切到 transition:CSS 过渡兜底,零 WAAPI。",en:"Switch engine to flip: the same path is hand-rolled FLIP — measure First/Last, invert with a transform, then play; switch to transition: a CSS-transition fallback needing no WAAPI."},rows:["vt:浏览器拍快照并补间 group / the browser snapshots and tweens groups","flip:WAAPI 反向 transform 归位 / WAAPI inverted transform back to rest","transition:CSS 过渡兜底 / CSS transition fallback"]},{key:"api",zh:"接口参考",en:"API reference",body:{zh:"APG Tabs:roving tabindex,←/→ 在标签间漫游,Home/End 跳首尾;胶囊三片全部 aria-hidden,选中语义只由 aria-selected 承载。",en:"APG Tabs: roving tabindex, Left/Right roam across tabs, Home/End jump to the ends; all three pill pieces are aria-hidden and selection is carried by aria-selected alone."},rows:["活动标签 tabindex=0,其余 −1 / active tab tabindex=0, others −1","focus-visible 环画在按钮外沿 / focus ring on the button's outer edge","prefers-reduced-motion:直切 / reduced motion: hard cut"]}],$=4,te=44,L=te-$*2,be=`
.pm-stage {
  position: absolute; inset: 0; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 12px; padding: 8px;
}
@media (max-width: 900px) {
  .pm-stage { position: static; width: 100%; padding: var(--plate-h, 40px) 8px 8px; }
}
/* 自带配色:文字对底色与对胶囊都 ≥4.5:1,文字颜色全程不变 */
.pm-frame {
  --pm-bg: #12161f;
  --pm-fg: #f4f7fb;
  --pm-line: rgba(255, 255, 255, 0.14);
  --pm-panel: rgba(255, 255, 255, 0.05);
  --pm-pill: #3562e0;
  width: min(600px, 100%);
  padding: 28px 28px 20px;
  border: 1px solid var(--pm-line);
  border-radius: 14px;
  background: var(--pm-bg);
  color: var(--pm-fg);
}
.pm-bar { position: relative; }
/* 胶囊三片:左圆帽 / 中段矩形 / 右圆帽;命名只在 engine=vt 时生效(变量为空即 none) */
.pm-piece {
  position: absolute; top: 0; left: 0; display: block;
  background: var(--pm-pill); pointer-events: none;
}
.pm-piece[data-vt="true"] { view-transition-name: var(--pm-name, none); }
.pm-mid { transform-origin: left center; }
.pm-list { position: relative; z-index: 1; display: flex; gap: 4px; }
.pm-tab {
  height: ${te}px; padding: 0 16px; border: 0; background: none; cursor: pointer;
  color: var(--pm-fg); font: 500 14px/1 var(--font-sans); border-radius: 10px; white-space: nowrap;
}
.pm-tab[aria-selected="true"] { font-weight: 700; }
.pm-tab:focus-visible { outline: 2px solid var(--pm-fg); outline-offset: 2px; }
.pm-panel {
  margin-top: 16px; min-height: 158px; padding: 14px 16px;
  border-radius: 10px; background: var(--pm-panel);
}
.pm-panel[hidden] { display: none; }
.pm-panel h4 { margin: 0 0 8px; font-size: 15px; font-weight: 650; }
.pm-panel > p { margin: 0 0 10px; font-size: 13px; line-height: 1.7; opacity: 0.86; }
.pm-row {
  display: flex; align-items: center; gap: 8px;
  font-size: 12px; padding: 6px 10px; border-radius: 6px;
  background: rgba(255, 255, 255, 0.06); margin-bottom: 6px;
}
.pm-row::before { content: ""; width: 6px; height: 6px; border-radius: 999px; background: var(--pm-pill); flex-shrink: 0; }
.pm-readout {
  display: flex; flex-wrap: wrap; justify-content: center; gap: 6px;
  font-size: 12px; color: var(--text-dim); font-variant-numeric: tabular-nums;
}
.pm-chip { padding: 1px 10px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); }
.pm-hint { max-width: 560px; margin: 0; font-size: 12px; color: var(--text-faint); line-height: 1.6; text-align: left; }
`;function Se({entryId:R,schema:B}){const g=ge(R,B),M=()=>({engine:g.get("engine"),duration:g.get("duration"),shape:g.get("shape"),easing:g.get("easing")}),[p,ie]=r.useState(M),x=r.useRef(p);x.current=p;const[b,S]=r.useState(0),z=r.useRef(0);z.current=b;const[y,se]=r.useState(!1),F=r.useRef(y);F.current=y;const[O,re]=r.useState(!1),[V,ae]=r.useState(null),H=r.useRef(null);H.current=V;const[,oe]=r.useState(0),N=r.useRef(null),m=r.useRef({l:null,m:null,r:null}),E=r.useRef({}),A=r.useRef([]),v=r.useRef(null),a=`pm-${R.replace(/[^a-z0-9]+/gi,"-")}`;r.useEffect(()=>g.subscribe(()=>{ie(M())}),[g]),r.useEffect(()=>{const e=window.matchMedia("(prefers-reduced-motion: reduce)"),n=()=>se(e.matches);n(),e.addEventListener("change",n);const t=typeof document<"u"&&typeof ee().startViewTransition=="function";ae(t),re(!0);const s=N.current,o=typeof ResizeObserver<"u"&&s?new ResizeObserver(()=>oe(f=>f+1)):null;return o&&s&&o.observe(s),()=>{e.removeEventListener("change",n),o?.disconnect(),_()}},[]);const W=()=>x.current.engine!=="vt"?x.current.engine:H.current===!0?"vt":typeof Element<"u"&&typeof Element.prototype.animate=="function"?"flip":"transition",ce=e=>{const n=E.current[e];return n?{x:n.offsetLeft,y:n.offsetTop,w:n.offsetWidth,h:n.offsetHeight}:null},T=(e,n)=>({x:e.getBoundingClientRect().left-n.left,y:e.getBoundingClientRect().top-n.top,w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height}),le=e=>{const n={};for(const t of w){const s=m.current[t];s&&(n[t]=T(s,e))}return n},q=(e,n,t)=>{const s=e.x-n.x;return t&&n.w>0?`translateX(${s}px) scaleX(${e.w/n.w})`:`translateX(${s}px)`},X=()=>{for(const e of w){const n=m.current[e];n&&(n.style.transition="",n.style.transform="")}},_=()=>{for(const e of A.current)e.cancel();A.current=[],v.current!==null&&(window.clearTimeout(v.current),v.current=null),X()},pe=(e,n)=>{const{duration:t,easing:s}=x.current,o=`cubic-bezier(${s.join(", ")})`;for(const f of w){const c=m.current[f],l=e[f];if(!c||!l)continue;const j=q(l,T(c,n),f==="m");A.current.push(c.animate([{transform:j,easing:o},{transform:"none"}],{duration:t}))}},de=(e,n,t)=>{const{duration:s,easing:o}=x.current,f=`cubic-bezier(${o.join(", ")})`;for(const c of w){const l=m.current[c],j=e[c];!l||!j||(l.style.transition="none",l.style.transform=q(j,T(l,n),c==="m"))}t.offsetWidth;for(const c of w){const l=m.current[c];!l||!e[c]||(l.style.transition=`transform ${s}ms ${f}`,l.style.transform="none")}v.current=window.setTimeout(()=>{v.current=null,X()},s+80)},G=e=>{if(e===z.current)return;const n=N.current;if(!n||F.current||x.current.duration<=0){S(e);return}const t=W(),s=n.getBoundingClientRect(),o=t==="vt"?null:le(s);if(_(),t==="vt"){ee().startViewTransition(()=>Z.flushSync(()=>S(e))).finished.catch(()=>{});return}Z.flushSync(()=>S(e)),o&&(t==="flip"?pe(o,s):de(o,s,n))},me=e=>{const n=z.current;let t=-1;e.key==="ArrowRight"?t=(n+1)%h.length:e.key==="ArrowLeft"?t=(n-1+h.length)%h.length:e.key==="Home"?t=0:e.key==="End"&&(t=h.length-1),t>=0&&(e.preventDefault(),G(t),E.current[h[t].key]?.focus())},ue=h[b],u=O?ce(ue.key):null,d=Math.min(ne[p.shape]??0,L/2),C=u?u.x+$:0,fe=u?u.y+$:0,K=u?u.w-$*2:0,U=p.engine==="vt",P=e=>({"--pm-name":e}),D=(e,n,t)=>({left:e,width:n,height:L,top:fe,borderRadius:t,visibility:u&&n>0?"visible":"hidden"}),I=d>0?d+.5:0,J=U&&d>0?"true":"false",Q=W(),k=p.duration,Y=`cubic-bezier(${p.easing.join(", ")})`,he=`
::view-transition-group(${a}-l), ::view-transition-group(${a}-m), ::view-transition-group(${a}-r) {
  animation-duration: ${k}ms; animation-timing-function: ${Y};
}
::view-transition-old(${a}-l), ::view-transition-new(${a}-l),
::view-transition-old(${a}-m), ::view-transition-new(${a}-m),
::view-transition-old(${a}-r), ::view-transition-new(${a}-r) {
  animation-duration: ${k}ms; animation-timing-function: ${Y};
  height: 100%; /* 快照填满 group:圆帽等尺寸不缩放,中段矩形只横拉 */
}
/* 其余内容直切(Chrome 官方文档同款写法:不播淡入淡出,新视图压住旧视图) */
::view-transition-old(root), ::view-transition-new(root) {
  animation: none; mix-blend-mode: normal;
}`;return i.jsx(xe,{entryId:R,schema:B,children:i.jsxs("div",{className:"pm-stage",children:[i.jsx("style",{children:he}),i.jsxs("div",{className:"pm-frame",children:[i.jsxs("div",{className:"pm-bar",children:[O&&u&&i.jsxs("div",{className:"pm-liquid","aria-hidden":"true",children:[i.jsx("span",{ref:e=>{m.current.m=e},className:"pm-piece pm-mid","data-vt":U?"true":"false",style:{...D(C+d,K-d*2,"0"),...P(`${a}-m`)}}),d>0&&i.jsxs(i.Fragment,{children:[i.jsx("span",{ref:e=>{m.current.l=e},className:"pm-piece pm-cap","data-vt":J,style:{...D(C,I,`${d}px 0 0 ${d}px`),...P(`${a}-l`)}}),i.jsx("span",{ref:e=>{m.current.r=e},className:"pm-piece pm-cap","data-vt":J,style:{...D(C+K-I,I,`0 ${d}px ${d}px 0`),...P(`${a}-r`)}})]})]}),i.jsx("div",{ref:N,className:"pm-list",role:"tablist","aria-label":"共享元素胶囊 Shared-element pill",onKeyDown:me,children:h.map((e,n)=>i.jsx("button",{ref:t=>{E.current[e.key]=t},type:"button",role:"tab",id:`pm-tab-${e.key}`,"aria-selected":b===n,"aria-controls":`pm-panel-${e.key}`,tabIndex:b===n?0:-1,className:"pm-tab",title:e.en,onClick:()=>G(n),children:e.zh},e.key))})]}),h.map((e,n)=>i.jsxs("div",{className:"pm-panel",role:"tabpanel",id:`pm-panel-${e.key}`,"aria-labelledby":`pm-tab-${e.key}`,tabIndex:0,hidden:b!==n,children:[i.jsxs("h4",{children:[e.zh," ",e.en]}),i.jsxs("p",{children:[e.body.zh,i.jsx("br",{}),e.body.en]}),e.rows.map(t=>i.jsx("div",{className:"pm-row",children:t},t))]},e.key))]}),i.jsxs("div",{className:"pm-readout",children:[i.jsxs("span",{className:"pm-chip",children:["engine: ",Q]}),p.engine==="vt"&&V===!1&&i.jsxs("span",{className:"pm-chip",children:["无 startViewTransition → ",Q," 兜底 / fallback"]}),i.jsxs("span",{className:"pm-chip",children:["duration ",k,"ms → ",y?"0 (reduce)":`${k}ms`]}),i.jsxs("span",{className:"pm-chip",children:["cubic-bezier(",p.easing.join(", "),")"]}),i.jsxs("span",{className:"pm-chip",children:["shape: ",p.shape," · r ",Math.min(ne[p.shape]??0,L/2)]}),y&&i.jsx("span",{className:"pm-chip",children:"reduced-motion: 直切 / hard cut"})]}),i.jsx("p",{className:"pm-hint",children:"点击或用 ←/→ 切换:胶囊作为共享元素在两个不等宽标签之间 morph,圆帽全程正圆。engine 切到 flip / transition 可对照三条通路; 连续快速点击时 View Transitions 把上一段直接推到结尾,FLIP 则从当前位姿续接。 Click or press ←/→: the pill morphs between two uneven tabs as a shared element, caps staying round. Switch engine to flip or transition to compare the three routes; under rapid clicks View Transitions skips the previous one to its end while FLIP continues from the current pose."}),i.jsx("style",{children:be})]})})}export{Se as default};
