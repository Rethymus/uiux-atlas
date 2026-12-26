import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r}from"./index.DLkBFFtG.js";import{M as _,i as P,u as K,a as B,P as U,b as W,L as q,m as X}from"./react.B-ZMyTXB.js";import{g as Y}from"./color.wuk2HjYX.js";import{D as V}from"./DemoStage.C_NDLoeZ.js";import{u as J}from"./use-reduced-motion.p3D3Z0_d.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";function F(o,d){if(typeof o=="function")return o(d);o!=null&&(o.current=d)}function O(...o){return d=>{let n=!1;const c=o.map(a=>{const u=F(a,d);return!n&&typeof u=="function"&&(n=!0),u});if(n)return()=>{for(let a=0;a<c.length;a++){const u=c[a];typeof u=="function"?u():F(o[a],null)}}}}function Q(...o){return r.useCallback(O(...o),o)}class Z extends r.Component{getSnapshotBeforeUpdate(d){const n=this.props.childRef.current;if(P(n)&&d.isPresent&&!this.props.isPresent&&this.props.pop!==!1){const c=n.offsetParent,a=P(c)&&c.offsetWidth||0,u=P(c)&&c.offsetHeight||0,g=getComputedStyle(n),i=this.props.sizeRef.current;i.height=parseFloat(g.height),i.width=parseFloat(g.width),i.top=n.offsetTop,i.left=n.offsetLeft,i.right=a-i.width-i.left,i.bottom=u-i.height-i.top,i.direction=g.direction}return null}componentDidUpdate(){}render(){return this.props.children}}function ee({children:o,isPresent:d,anchorX:n,anchorY:c,root:a,pop:u}){const g=r.useId(),i=r.useRef(null),h=r.useRef({width:0,height:0,top:0,left:0,right:0,bottom:0,direction:"ltr"}),{nonce:w}=r.useContext(_),p=u!==!1?o.props?.ref??o?.ref:void 0,k=Q(i,p);return r.useInsertionEffect(()=>{const{width:f,height:b,top:v,left:C,right:m,bottom:R,direction:$}=h.current;if(d||u===!1||!i.current||!f||!b)return;const E=$==="rtl",j=n==="left"?E?`right: ${m}`:`left: ${C}`:E?`left: ${C}`:`right: ${m}`,S=c==="bottom"?`bottom: ${R}`:`top: ${v}`;i.current.dataset.motionPopId=g;const y=document.createElement("style");w&&(y.nonce=w);const N=a??document.head;return N.appendChild(y),y.sheet&&y.sheet.insertRule(`
          [data-motion-pop-id="${g}"] {
            position: absolute !important;
            width: ${f}px !important;
            height: ${b}px !important;
            ${j}px !important;
            ${S}px !important;
          }
        `),()=>{i.current?.removeAttribute("data-motion-pop-id"),N.contains(y)&&N.removeChild(y)}},[d]),t.jsx(Z,{isPresent:d,childRef:i,sizeRef:h,pop:u,children:u===!1?o:r.cloneElement(o,{ref:k})})}const te=({children:o,initial:d,isPresent:n,onExitComplete:c,custom:a,presenceAffectsLayout:u,mode:g,anchorX:i,anchorY:h,root:w})=>{const p=K(se),k=r.useId(),f=r.useRef(n),b=r.useRef(c);B(()=>{f.current=n,b.current=c});let v=!0,C=r.useMemo(()=>(v=!1,{id:k,initial:d,isPresent:n,custom:a,onExitComplete:m=>{p.set(m,!0);for(const R of p.values())if(!R)return;c&&c()},register:m=>(p.set(m,!1),()=>{p.delete(m),!f.current&&!p.size&&b.current?.()})}),[n,p,c]);return u&&v&&(C={...C}),r.useMemo(()=>{p.forEach((m,R)=>p.set(R,!1))},[n]),r.useEffect(()=>{!n&&!p.size&&c&&c()},[n]),o=t.jsx(ee,{pop:g==="popLayout",isPresent:n,anchorX:i,anchorY:h,root:w,children:o}),t.jsx(U.Provider,{value:C,children:o})};function se(){return new Map}const A=o=>o.key||"";function D(o){const d=[];return r.Children.forEach(o,n=>{r.isValidElement(n)&&d.push(n)}),d}const ne=({children:o,custom:d,initial:n=!0,onExitComplete:c,presenceAffectsLayout:a=!0,mode:u="sync",propagate:g=!1,anchorX:i="left",anchorY:h="top",root:w})=>{const[p,k]=W(g),f=r.useMemo(()=>D(o),[o]),b=g&&!p?[]:f.map(A),v=r.useRef(!0),C=r.useRef(f),m=K(()=>new Map),R=r.useRef(new Set),[$,E]=r.useState(f),[j,S]=r.useState(f);B(()=>{v.current=!1,C.current=f;for(let e=0;e<j.length;e++){const s=A(j[e]);b.includes(s)?(m.delete(s),R.current.delete(s)):m.get(s)!==!0&&m.set(s,!1)}},[j,b.length,b.join("-")]);const y=[];if(f!==$){let e=[...f];for(let s=0;s<j.length;s++){const l=j[s],x=A(l);b.includes(x)||(e.splice(s,0,l),y.push(l))}return u==="wait"&&y.length&&(e=y),S(D(e)),E(f),null}const{forceRender:N}=r.useContext(q);return t.jsx(t.Fragment,{children:j.map(e=>{const s=A(e),l=g&&!p?!1:f===j||b.includes(s),x=()=>{if(R.current.has(s))return;if(m.has(s))R.current.add(s),m.set(s,!0);else return;let M=!0;m.forEach(T=>{T||(M=!1)}),M&&(N?.(),S(C.current),g&&k?.(),c&&c())};return t.jsx(te,{isPresent:l,initial:!v.current||n?void 0:!1,custom:d,presenceAffectsLayout:a,mode:u,root:w,onExitComplete:l?void 0:x,anchorX:i,anchorY:h,children:e},s)})})},I=3,L=500,G=2e3,re=`
.ts-stage { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 8px; }
.ts-launch {
  border: 1px solid transparent; border-radius: 999px; padding: 9px 22px;
  font-size: 13px; font-weight: 600; color: #fff; cursor: pointer;
  background: linear-gradient(180deg, oklch(0.58 0.16 255), oklch(0.5 0.16 255));
}
.ts-launch:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.ts-readout { font-size: 12px; color: var(--text-dim); font-variant-numeric: tabular-nums; display: flex; gap: 6px; flex-wrap: wrap; justify-content: center; }
.ts-tag { padding: 1px 10px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); }
.ts-stack {
  position: absolute; left: 50%; translate: -50% 0;
  display: flex; flex-direction: column; align-items: center; gap: 8px;
  width: min(300px, calc(100% - 28px)); z-index: 5; pointer-events: none;
}
.ts-stage[data-edge="bottom"] .ts-stack { bottom: 14px; }
.ts-stage[data-edge="top"] .ts-stack { top: 14px; }
.ts-toast {
  pointer-events: auto;
  display: flex; align-items: center; gap: 10px;
  width: 100%; padding: 10px 12px; border-radius: 11px;
  background: var(--surface); border: 1px solid var(--border);
  box-shadow: 0 6px 22px rgba(0, 0, 0, 0.3);
  font-size: 13px; color: var(--text);
}
.ts-dot { width: 9px; height: 9px; border-radius: 50%; background: oklch(0.68 0.16 150); flex: none; }
.ts-toast .ts-close {
  margin-left: auto; border: 0; background: transparent; color: var(--text-faint);
  font-size: 13px; cursor: pointer; padding: 2px 6px; border-radius: 6px;
}
.ts-toast .ts-close:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.ts-hint { max-width: 560px; font-size: 12px; color: var(--text-faint); line-height: 1.6; text-align: center; }
/* —— 环境节奏档(pace = rhythm):同一通知卡两档入场时长并排回放 —— */
.ts-rhythm { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; width: min(560px, 100%); margin: 0 auto; }
@media (max-width: 560px) { .ts-rhythm { grid-template-columns: 1fr; } }
.ts-card {
  position: relative; display: flex; align-items: center; gap: 10px;
  padding: 12px; border-radius: 11px;
  background: var(--surface); border: 1px solid var(--border);
  box-shadow: 0 6px 22px rgba(0, 0, 0, 0.3);
  font-size: 13px; color: var(--text);
  cursor: pointer; user-select: none;
  opacity: 0; /* 首帧隐藏,WAAPI 入场负责点亮;reduced-motion 时以 0ms 动画直出终态 */
}
.ts-card:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.ts-card .ts-fb {
  position: absolute; top: -10px; right: 10px;
  font-size: 10px; font-weight: 700; letter-spacing: 0.03em;
  padding: 2px 8px; border-radius: 999px;
  border: 1px solid var(--border); background: var(--surface); color: var(--text-dim);
  transition: none; /* 反馈必须即时:颜色变化不走过渡,pointerdown 同帧生效 */
  pointer-events: none;
}
.ts-card .ts-fb.is-hot {
  background: oklch(0.68 0.16 150); border-color: oklch(0.68 0.16 150);
  color: oklch(0.2 0.05 150);
}
`;function fe({entryId:o,schema:d}){const n=Y(o,d),c=()=>({stiffness:n.get("stiffness"),damping:n.get("damping"),edge:n.get("edge"),lifetime:n.get("lifetime"),pace:n.get("pace")}),[a,u]=r.useState(c),[g,i]=r.useState([]),h=J()===!0,w=r.useRef(0),p=r.useRef(new Map),k=r.useRef({regular:null,ambient:null}),[f,b]=r.useState({regular:null,ambient:null}),[v,C]=r.useState({regular:null,ambient:null});r.useEffect(()=>n.subscribe(()=>{u(c())}),[n]),r.useEffect(()=>{const e=p.current;return()=>{for(const s of e.values())clearTimeout(s);e.clear()}},[]);const m=e=>{const s=p.current.get(e);s&&(clearTimeout(s),p.current.delete(e)),i(l=>l.filter(x=>x.id!==e))},R=e=>{const s=++w.current;i(x=>[...x.slice(-2),{id:s,text:e}]);const l=setTimeout(()=>m(s),a.lifetime);p.current.set(s,l)},$=a.edge==="top"?-1:1,E=()=>h?{duration:.2,ease:"linear"}:{type:"spring",stiffness:a.stiffness,damping:a.damping,mass:1},j=()=>h?{duration:.2,ease:"linear"}:{duration:.4,ease:[.06,.71,.55,1]},S=()=>{for(const e of["regular","ambient"]){const s=k.current[e];if(!s)continue;s.getAnimations().forEach(x=>x.cancel());const l=h?0:e==="regular"?L:G;s.animate([{opacity:0,transform:"translateY(14px)"},{opacity:1,transform:"none"}],{duration:l,easing:"cubic-bezier(0.2, 0, 0, 1)",fill:"both"})}requestAnimationFrame(()=>{const e=s=>{const x=k.current[s]?.getAnimations()??[];if(x.length===0)return 0;const M=x.map(T=>{const z=T.effect?.getTiming().duration;return typeof z=="number"?z:0});return Math.max(...M)};b({regular:e("regular"),ambient:e("ambient")})})};r.useEffect(()=>{a.pace==="rhythm"&&S()},[a.pace,h]);const y=(e,s)=>{const l=e.querySelector(".ts-fb");if(!l)return;const x=getComputedStyle(l).backgroundColor,M=performance.now();l.classList.add("is-hot");const T=getComputedStyle(l).backgroundColor!==x,z=performance.now();C(H=>({...H,[s]:T?z-M:null}))},N=(e,s,l)=>{const x=l!==null&&Math.round(l)===s;return t.jsxs("span",{className:"ts-tag",children:[e," 实测 ",l===null?"—":`${Math.round(l)}ms`," / 设定 ",s,"ms ",x?"✓":""]})};return t.jsx(V,{entryId:o,schema:d,children:t.jsxs("div",{className:"ts-stage","data-edge":a.edge,children:[a.pace==="rhythm"?t.jsxs(t.Fragment,{children:[t.jsxs("div",{className:"ts-rhythm",children:[t.jsxs("div",{ref:e=>{k.current.regular=e},className:"ts-card",tabIndex:0,onPointerDown:e=>y(e.currentTarget,"regular"),children:[t.jsx("span",{className:"ts-dot","aria-hidden":"true"}),t.jsx("span",{children:"已保存到云端 Saved to cloud"}),t.jsx("span",{className:"ts-fb",children:"输入反馈 FEEDBACK"})]}),t.jsxs("div",{ref:e=>{k.current.ambient=e},className:"ts-card",tabIndex:0,onPointerDown:e=>y(e.currentTarget,"ambient"),children:[t.jsx("span",{className:"ts-dot","aria-hidden":"true"}),t.jsx("span",{children:"已保存到云端 Saved to cloud"}),t.jsx("span",{className:"ts-fb",children:"输入反馈 FEEDBACK"})]})]}),t.jsxs("div",{className:"ts-readout","aria-live":"off",children:[N("常规 500ms",L,f.regular),N("环境 2000ms",G,f.ambient),t.jsxs("span",{className:"ts-tag",children:["反馈延迟 常规 ",v.regular===null?"—":`${v.regular.toFixed(1)}ms`," · 环境"," ",v.ambient===null?"—":`${v.ambient.toFixed(1)}ms`,"(≤100ms,点按卡片实测)"]}),h&&t.jsx("span",{className:"ts-tag",children:"reduced-motion: 入场时长 0,直接出现"})]}),t.jsx("button",{type:"button",className:"ts-launch",onClick:S,children:"重播两档入场 Replay both entrances"})]}):t.jsxs(t.Fragment,{children:[t.jsx("button",{type:"button",className:"ts-launch",onClick:()=>R("已保存到云端 Saved to cloud"),children:"触发成功 Toast Fire a success toast"}),t.jsxs("div",{className:"ts-readout","aria-live":"off",children:[t.jsxs("span",{className:"ts-tag",children:["stiffness ",a.stiffness]}),t.jsxs("span",{className:"ts-tag",children:["damping ",a.damping]}),t.jsxs("span",{className:"ts-tag",children:["lifetime ",a.lifetime,"ms"]}),t.jsx("span",{className:"ts-tag",children:h?"reduced-motion: 纯 fade":"spring 入场 · 0.4s 缓出退场"})]}),t.jsx("div",{className:"ts-stack",role:"status","aria-live":"polite",children:t.jsx(ne,{initial:!1,children:g.map(e=>t.jsxs(X.div,{className:"ts-toast",initial:h?{opacity:0}:{y:`${$*160}%`,scale:.6,opacity:.5},animate:h?{opacity:1,transition:E()}:{y:"0%",scale:1,opacity:1,transition:E()},exit:h?{opacity:0,transition:j()}:{y:`${$*160}%`,scale:.6,opacity:0,transition:j()},children:[t.jsx("span",{className:"ts-dot","aria-hidden":"true"}),t.jsx("span",{children:e.text}),t.jsx("button",{type:"button",className:"ts-close","aria-label":`关闭 ${e.text}`,onClick:()=>m(e.id),children:"✕"})]},e.id))})})]}),t.jsx("p",{className:"ts-hint",children:a.pace==="rhythm"?"环境动效节奏(Glimmer / design.google Transparent Screens):周边视野通知 ≈2s 才不被读作闪现,用户输入反馈仍须即时(≤100ms,两档一致),Apple HIG Motion 同向;点按卡片实测反馈角标变色延迟 / Ambient rhythm (Glimmer): peripheral notifications travel ~2s to avoid reading as a flash, while input feedback stays instant (≤100ms, identical across tiers); tap a card to measure the feedback latency.":`入场真弹簧(参数可调),退场 0.4s 纯缓出回边缘,${a.lifetime}ms 自动消失,堆叠上限 ${I} 条;toast 只承载非关键信息,与 components/toast(全局提示)条目互为姊妹条目 / True spring in, 0.4s ease-out back to the edge, auto-dismiss at ${a.lifetime}ms, stack capped at ${I}.`}),t.jsx("style",{children:re})]})})}export{fe as default};
