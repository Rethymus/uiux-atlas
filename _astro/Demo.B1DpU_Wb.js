import{j as i}from"./jsx-runtime.D_zvdyIk.js";import{r as s}from"./index.DLkBFFtG.js";import{r as Z}from"./index.Ds4P5BjG.js";import{g as ge}from"./color.wuk2HjYX.js";import{g as ee}from"./platform-capabilities.B_ZGtmfQ.js";import{D as xe}from"./DemoStage.Dx5wmvI7.js";import"./index.CBsppStC.js";import"./shareLink.m3Dz0cQV.js";const ne={none:0,small:8,medium:12,large:16,full:999},w=["l","m","r"],h=[{key:"overview",zh:"概览",en:"Overview",body:{zh:"胶囊是一枚共享元素:左圆、中段矩形、右圆三片各带一个 view-transition-name,切换时由浏览器补间到新标签的位姿。",en:"The pill is a shared element: a left cap, a middle rectangle and a right cap each carry a view-transition-name, and the browser tweens them into the new tab's pose on switch."},rows:["四枚不等宽标签:胶囊在两个宽度之间 morph / uneven tabs, the pill morphs between widths","圆帽等尺寸只平移,中段矩形只横拉 / caps translate, the middle only stretches","其余内容直切:只让三片动 / everything else hard-cuts"]},{key:"spec",zh:"设计规范",en:"Design spec",body:{zh:"名字必须同时唯一:任一时刻同一 view-transition-name 只能有一个持有者,否则整段过渡被跳过;回调要短,DOM 更新同步完成。",en:"Names must be unique at all times: only one element may hold a given view-transition-name, or the whole transition is skipped; keep the callback short and update the DOM synchronously."},rows:["300ms cubic-bezier(0.4, 0, 0.2, 1):Chrome 官方示例主段 / official example main segment","同一时刻仅一个过渡,新过渡把旧过渡推到结尾 / one transition at a time","圆角档位取 M3 corner radius scale / corner tier from the M3 scale"]},{key:"samples",zh:"示例",en:"Samples",body:{zh:"engine 切到 flip:同一条轨迹改由手写 FLIP 完成——量 First/Last、反向 transform、再播放;切到 transition:CSS 过渡兜底,零 WAAPI。",en:"Switch engine to flip: the same path is hand-rolled FLIP — measure First/Last, invert with a transform, then play; switch to transition: a CSS-transition fallback needing no WAAPI."},rows:["vt:浏览器拍快照并补间 group / the browser snapshots and tweens groups","flip:WAAPI 反向 transform 归位 / WAAPI inverted transform back to rest","transition:CSS 过渡兜底 / CSS transition fallback"]},{key:"api",zh:"接口参考",en:"API reference",body:{zh:"APG Tabs:roving tabindex,←/→ 在标签间漫游,Home/End 跳首尾;胶囊三片全部 aria-hidden,选中语义只由 aria-selected 承载。",en:"APG Tabs: roving tabindex, Left/Right roam across tabs, Home/End jump to the ends; all three pill pieces are aria-hidden and selection is carried by aria-selected alone."},rows:["活动标签 tabindex=0,其余 −1 / active tab tabindex=0, others −1","focus-visible 环画在按钮外沿 / focus ring on the button's outer edge","prefers-reduced-motion:直切 / reduced motion: hard cut"]}],R=4,te=44,L=te-R*2,be=`
.pm-stage {
  position: absolute; inset: 0; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 8px; padding: 6px 8px; /* V26:间距收紧,说明段落进舞台下沿 */
}
@media (max-width: 900px) {
  /* V27:单栏档铭牌已隐藏,顶边不再让位 */
  .pm-stage { position: static; width: 100%; padding: 8px; }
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
/* V27 画布下限(机制不限档位;V30 起双栏档舞台恒 842 ≥ 下限,可拖只在窄屏档出现):四个标签(不换行)约 308px 宽,360 档框架内容区只有 170px,
   第四个标签「接口参考」整块落在舞台外;胶囊是标签列表的兄弟节点、不能靠列表自身滚动(滚了胶囊不跟着走)→ 舞台横向可拖 */
.demo-stage { --stage-min-width: 440px; }
`;function ze({entryId:S,schema:V}){const g=ge(S,V),B=()=>({engine:g.get("engine"),duration:g.get("duration"),shape:g.get("shape"),easing:g.get("easing")}),[d,ie]=s.useState(B),x=s.useRef(d);x.current=d;const[b,z]=s.useState(0),E=s.useRef(0);E.current=b;const[y,se]=s.useState(!1),M=s.useRef(y);M.current=y;const[O,re]=s.useState(!1),[F,oe]=s.useState(null),H=s.useRef(null);H.current=F;const[,ae]=s.useState(0),[u,ce]=s.useState(null),N=s.useRef(null),f=s.useRef({l:null,m:null,r:null}),k=s.useRef({}),A=s.useRef([]),v=s.useRef(null),o=`pm-${S.replace(/[^a-z0-9]+/gi,"-")}`;s.useEffect(()=>g.subscribe(()=>{ie(B())}),[g]),s.useEffect(()=>{const e=window.matchMedia("(prefers-reduced-motion: reduce)"),n=()=>se(e.matches);n(),e.addEventListener("change",n);const t=typeof document<"u"&&typeof ee().startViewTransition=="function";oe(t),re(!0);const r=N.current,a=typeof ResizeObserver<"u"&&r?new ResizeObserver(()=>ae(c=>c+1)):null;if(a&&r){a.observe(r);for(const c of Object.values(k.current))c&&a.observe(c)}return()=>{e.removeEventListener("change",n),a?.disconnect(),_()}},[]);const W=()=>x.current.engine!=="vt"?x.current.engine:H.current===!0?"vt":typeof Element<"u"&&typeof Element.prototype.animate=="function"?"flip":"transition",le=e=>{const n=k.current[e];return n?{x:n.offsetLeft,y:n.offsetTop,w:n.offsetWidth,h:n.offsetHeight}:null};s.useLayoutEffect(()=>{if(!O)return;const e=le(h[b].key);ce(n=>n&&e&&n.x===e.x&&n.y===e.y&&n.w===e.w&&n.h===e.h?n:e)});const T=(e,n)=>({x:e.getBoundingClientRect().left-n.left,y:e.getBoundingClientRect().top-n.top,w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height}),pe=e=>{const n={};for(const t of w){const r=f.current[t];r&&(n[t]=T(r,e))}return n},q=(e,n,t)=>{const r=e.x-n.x;return t&&n.w>0?`translateX(${r}px) scaleX(${e.w/n.w})`:`translateX(${r}px)`},X=()=>{for(const e of w){const n=f.current[e];n&&(n.style.transition="",n.style.transform="")}},_=()=>{for(const e of A.current)e.cancel();A.current=[],v.current!==null&&(window.clearTimeout(v.current),v.current=null),X()},de=(e,n)=>{const{duration:t,easing:r}=x.current,a=`cubic-bezier(${r.join(", ")})`;for(const c of w){const l=f.current[c],p=e[c];if(!l||!p)continue;const $=q(p,T(l,n),c==="m");A.current.push(l.animate([{transform:$,easing:a},{transform:"none"}],{duration:t}))}},me=(e,n,t)=>{const{duration:r,easing:a}=x.current,c=`cubic-bezier(${a.join(", ")})`;for(const l of w){const p=f.current[l],$=e[l];!p||!$||(p.style.transition="none",p.style.transform=q($,T(p,n),l==="m"))}t.offsetWidth;for(const l of w){const p=f.current[l];!p||!e[l]||(p.style.transition=`transform ${r}ms ${c}`,p.style.transform="none")}v.current=window.setTimeout(()=>{v.current=null,X()},r+80)},G=e=>{if(e===E.current)return;const n=N.current;if(!n||M.current||x.current.duration<=0){z(e);return}const t=W(),r=n.getBoundingClientRect(),a=t==="vt"?null:pe(r);if(_(),t==="vt"){ee().startViewTransition(()=>Z.flushSync(()=>z(e))).finished.catch(()=>{});return}Z.flushSync(()=>z(e)),a&&(t==="flip"?de(a,r):me(a,r,n))},ue=e=>{const n=E.current;let t=-1;e.key==="ArrowRight"?t=(n+1)%h.length:e.key==="ArrowLeft"?t=(n-1+h.length)%h.length:e.key==="Home"?t=0:e.key==="End"&&(t=h.length-1),t>=0&&(e.preventDefault(),G(t),k.current[h[t].key]?.focus())},m=Math.min(ne[d.shape]??0,L/2),C=u?u.x+R:0,fe=u?u.y+R:0,K=u?u.w-R*2:0,U=d.engine==="vt",P=e=>({"--pm-name":e}),D=(e,n,t)=>({left:e,width:n,height:L,top:fe,borderRadius:t,visibility:u&&n>0?"visible":"hidden"}),I=m>0?m+.5:0,J=U&&m>0?"true":"false",Q=W(),j=d.duration,Y=`cubic-bezier(${d.easing.join(", ")})`,he=`
::view-transition-group(${o}-l), ::view-transition-group(${o}-m), ::view-transition-group(${o}-r) {
  animation-duration: ${j}ms; animation-timing-function: ${Y};
}
::view-transition-old(${o}-l), ::view-transition-new(${o}-l),
::view-transition-old(${o}-m), ::view-transition-new(${o}-m),
::view-transition-old(${o}-r), ::view-transition-new(${o}-r) {
  animation-duration: ${j}ms; animation-timing-function: ${Y};
  height: 100%; /* 快照填满 group:圆帽等尺寸不缩放,中段矩形只横拉 */
}
/* 其余内容直切(Chrome 官方文档同款写法:不播淡入淡出,新视图压住旧视图) */
::view-transition-old(root), ::view-transition-new(root) {
  animation: none; mix-blend-mode: normal;
}`;return i.jsx(xe,{entryId:S,schema:V,children:i.jsxs("div",{className:"pm-stage",children:[i.jsx("style",{children:he}),i.jsxs("div",{className:"pm-frame",children:[i.jsxs("div",{className:"pm-bar",children:[O&&u&&i.jsxs("div",{className:"pm-liquid","aria-hidden":"true",children:[i.jsx("span",{ref:e=>{f.current.m=e},className:"pm-piece pm-mid","data-vt":U?"true":"false",style:{...D(C+m,K-m*2,"0"),...P(`${o}-m`)}}),m>0&&i.jsxs(i.Fragment,{children:[i.jsx("span",{ref:e=>{f.current.l=e},className:"pm-piece pm-cap","data-vt":J,style:{...D(C,I,`${m}px 0 0 ${m}px`),...P(`${o}-l`)}}),i.jsx("span",{ref:e=>{f.current.r=e},className:"pm-piece pm-cap","data-vt":J,style:{...D(C+K-I,I,`0 ${m}px ${m}px 0`),...P(`${o}-r`)}})]})]}),i.jsx("div",{ref:N,className:"pm-list",role:"tablist","aria-label":"共享元素胶囊 Shared-element pill",onKeyDown:ue,children:h.map((e,n)=>i.jsx("button",{ref:t=>{k.current[e.key]=t},type:"button",role:"tab",id:`pm-tab-${e.key}`,"aria-selected":b===n,"aria-controls":`pm-panel-${e.key}`,tabIndex:b===n?0:-1,className:"pm-tab",title:e.en,onClick:()=>G(n),children:e.zh},e.key))})]}),h.map((e,n)=>i.jsxs("div",{className:"pm-panel",role:"tabpanel",id:`pm-panel-${e.key}`,"aria-labelledby":`pm-tab-${e.key}`,tabIndex:0,hidden:b!==n,children:[i.jsxs("h4",{children:[e.zh," ",e.en]}),i.jsxs("p",{children:[e.body.zh,i.jsx("br",{}),e.body.en]}),e.rows.map(t=>i.jsx("div",{className:"pm-row",children:t},t))]},e.key))]}),i.jsxs("div",{className:"pm-readout",children:[i.jsxs("span",{className:"pm-chip",children:["engine: ",Q]}),d.engine==="vt"&&F===!1&&i.jsxs("span",{className:"pm-chip",children:["无 startViewTransition → ",Q," 兜底 / fallback"]}),i.jsxs("span",{className:"pm-chip",children:["duration ",j,"ms → ",y?"0 (reduce)":`${j}ms`]}),i.jsxs("span",{className:"pm-chip",children:["cubic-bezier(",d.easing.join(", "),")"]}),i.jsxs("span",{className:"pm-chip",children:["shape: ",d.shape," · r ",Math.min(ne[d.shape]??0,L/2)]}),y&&i.jsx("span",{className:"pm-chip",children:"reduced-motion: 直切 / hard cut"})]}),i.jsx("p",{className:"pm-hint",children:"点击或用 ←/→ 切换:胶囊作为共享元素在两个不等宽标签之间 morph,圆帽全程正圆。engine 切到 flip / transition 可对照三条通路; 连续快速点击时 View Transitions 把上一段直接推到结尾,FLIP 则从当前位姿续接。 Click or press ←/→: the pill morphs between two uneven tabs as a shared element, caps staying round. Switch engine to flip or transition to compare the three routes; under rapid clicks View Transitions skips the previous one to its end while FLIP continues from the current pose."}),i.jsx("style",{children:be})]})})}export{ze as default};
