import{j as a}from"./jsx-runtime.D_zvdyIk.js";import{r as i}from"./index.DLkBFFtG.js";import{g as T}from"./color.wuk2HjYX.js";import{D as B}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const h=[{key:"overview",zh:"概览",en:"Overview",body:"切换标签时,新面板带着方向位移进场:向右切,自右滑入;向左切,自左滑入。",rows:["位移 60px · 200ms · ease-in-out(Semi 官方值)","起始透明度 0 → 1","方向恒沿标签轴"]},{key:"spec",zh:"规格",en:"Spec",body:"四个方向 keyframe 与 Semi 源码一一对应:leftShow / rightShow / topShow / bottomShow。",rows:["leftShow:translateX 60px → 0(自右进入)","rightShow:translateX −60px → 0(自左进入)","topShow / bottomShow:translateY ±60px"]},{key:"motion",zh:"动效",en:"Motion",body:"指示条与面板共用同一组时长与曲线;面板内容首帧即在 DOM 中,动画只在视觉层。",rows:["animation-fill-mode: forwards","延迟 0s","reduced-motion:位移归零,只剩淡入"]},{key:"keys",zh:"键盘",en:"Keyboard",body:"方向键在标签间漫游并选中随焦点(内容已预载);Home / End 跳首尾。",rows:["← →(横排)/ ↑ ↓(左置)漫游","Home / End 首尾","指示条 aria-hidden,选中只由 aria-selected 承载"]}],t={w:220,h:100,x:24,y:12,rw:120,rh:34,k:.4};function C({vertical:o,shifted:x,distance:s,duration:p,fade:b}){const w=s*t.k,f=o?0:w,u=o?w:0,c=o?"自下滑入":"自右滑入";return a.jsxs("svg",{className:"tp-spec-svg",width:t.w,height:t.h,viewBox:`0 0 ${t.w} ${t.h}`,focusable:"false",children:[a.jsx("defs",{children:a.jsx("marker",{id:"tpanel-arrow",viewBox:"0 0 10 10",refX:"8",refY:"5",markerWidth:"6",markerHeight:"6",orient:"auto",children:a.jsx("path",{d:"M0 0 10 5 0 10z",fill:"var(--accent)"})})}),x&&a.jsx("rect",{x:t.x+f,y:t.y+u,width:t.rw,height:t.rh,rx:6,fill:"var(--accent)",fillOpacity:b*.3,stroke:"var(--accent)",strokeDasharray:"4 3"}),a.jsx("rect",{x:t.x,y:t.y,width:t.rw,height:t.rh,rx:6,fill:"var(--surface)",stroke:"var(--border-strong)"}),a.jsx("text",{x:t.x+t.rw/2,y:t.y+t.rh/2+4,textAnchor:"middle",children:"终态"}),x&&a.jsxs(a.Fragment,{children:[a.jsx("line",{x1:o?t.x+t.rw/2:t.x+f,y1:o?t.y+u:t.y+t.rh/2,x2:o?t.x+t.rw/2:t.x,y2:o?t.y:t.y+t.rh/2,stroke:"var(--accent)",strokeWidth:1.5,markerEnd:"url(#tpanel-arrow)"}),a.jsxs("text",{x:o?t.x+t.rw/2+6:t.x+f/2,y:o?t.y+u/2+4:t.y-5,textAnchor:o?"start":"middle",children:[s,"px"]})]}),a.jsx("text",{x:t.w-8,y:t.h-8,textAnchor:"end",children:x?`${c} · ${p}ms`:`只淡入 · ${p}ms`}),a.jsxs("text",{x:t.w-8,y:t.h-22,textAnchor:"end",children:["opacity ",b.toFixed(2)," → 1"]})]})}const W=`
.tp-stage { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 8px; }
@media (max-width: 900px) {
  .tp-stage { position: static; width: 100%; padding: var(--plate-h, 40px) 8px 8px; }
}
.tp-frame {
  width: min(560px, 100%); display: flex; flex-direction: column;
  background: var(--surface); border: 1px solid var(--border); border-radius: 12px; overflow: hidden;
}
.tp-stage[data-horizontal="false"] .tp-frame { flex-direction: row; align-items: stretch; }
.tp-list {
  position: relative; display: flex; gap: 2px; margin: 0; padding: 4px 8px; flex-shrink: 0;
  border-bottom: 1px solid var(--border);
}
.tp-stage[data-horizontal="false"] .tp-list {
  flex-direction: column; padding: 8px 4px; min-width: 112px;
  border-bottom: 0; border-right: 1px solid var(--border);
}
/* 窄屏(≤480px):左置标签条没有并排的余地,退成顶部横排;横竖由 data-horizontal 统一驱动 */
@media (max-width: 480px) {
  .tp-stage[data-horizontal="false"] .tp-frame { flex-direction: column; }
  .tp-stage[data-horizontal="false"] .tp-list {
    flex-direction: row; flex-wrap: wrap; padding: 4px 8px; min-width: 0;
    border-bottom: 1px solid var(--border); border-right: 0;
  }
}
.tp-tab {
  border: 0; background: none; cursor: pointer; padding: 8px 14px; border-radius: 8px;
  font-size: 14px; font-family: inherit; color: var(--text-dim); white-space: nowrap;
}
.tp-tab:hover { color: var(--accent-strong); }
.tp-tab[aria-selected="true"] { color: var(--text); font-weight: 650; }
/* 焦点环画在标签上,独立于指示条 */
.tp-tab:focus-visible { outline: 2px solid var(--accent); outline-offset: -2px; }
/* 滑动指示条:装饰,选中只由 aria-selected 承载 */
.tp-ink {
  position: absolute; left: 0; top: 0; width: 0; height: 2px; border-radius: 2px;
  background: var(--accent); pointer-events: none;
  transition: transform var(--tp-duration, 200ms) ease-in-out,
    width var(--tp-duration, 200ms) ease-in-out,
    height var(--tp-duration, 200ms) ease-in-out;
}
.tp-panel { flex: 1; min-height: 176px; margin: 0; padding: 16px 20px; }
.tp-panel:focus-visible { outline: 2px solid var(--accent); outline-offset: -2px; }
@media (min-width: 901px) and (max-height: 700px) {
  .tp-panel { min-height: 140px; }
  .tp-hint { display: none; }
}

/* 面板进场:时长 / 位移 / 起始透明度经 --tp-* 注入;曲线与延迟照 Semi(ease-in-out, 0s) */
.tp-pane { animation: tp-in-fade var(--tp-duration, 200ms) ease-in-out 0s both; }
.tp-pane[data-dir="right"] { animation-name: tp-in-right; }
.tp-pane[data-dir="left"] { animation-name: tp-in-left; }
.tp-pane[data-dir="below"] { animation-name: tp-in-below; }
.tp-pane[data-dir="above"] { animation-name: tp-in-above; }
@keyframes tp-in-right {
  from { opacity: var(--tp-fade, 0); transform: translateX(var(--tp-distance, 60px)); }
  to { opacity: 1; transform: translateX(0); }
}
@keyframes tp-in-left {
  from { opacity: var(--tp-fade, 0); transform: translateX(calc(-1 * var(--tp-distance, 60px))); }
  to { opacity: 1; transform: translateX(0); }
}
@keyframes tp-in-below {
  from { opacity: var(--tp-fade, 0); transform: translateY(var(--tp-distance, 60px)); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes tp-in-above {
  from { opacity: var(--tp-fade, 0); transform: translateY(calc(-1 * var(--tp-distance, 60px))); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes tp-in-fade {
  from { opacity: var(--tp-fade, 0); transform: none; }
  to { opacity: 1; transform: none; }
}
.tp-title { margin: 0 0 8px; font-size: 15px; font-weight: 650; color: var(--text); }
.tp-body { margin: 0 0 10px; font-size: 13px; line-height: 1.7; color: var(--text-dim); }
.tp-row {
  display: flex; align-items: center; gap: 8px;
  font-size: 13px; padding: 6px 10px; border-radius: 6px;
  background: var(--surface-2); color: var(--text-dim); margin-bottom: 6px;
}
.tp-row::before { content: ""; width: 6px; height: 6px; border-radius: 999px; background: var(--accent); flex-shrink: 0; }

/* 进场示意图 / 读数 / 底注(窄屏下说明列换到示意图下方) */
.tp-spec {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 12px;
  width: min(420px, 100%); padding: 8px 10px; box-sizing: border-box;
  border-radius: 10px; background: var(--surface-2); border: 1px solid var(--border);
}
.tp-spec-svg { flex: 0 1 auto; max-width: 100%; display: block; }
.tp-spec-svg text { fill: var(--text-dim); font-size: 10px; font-family: var(--font-mono); font-variant-numeric: tabular-nums; }
.tp-spec-info {
  flex: 1 1 160px; display: flex; flex-direction: column; gap: 2px;
  font-size: 11.5px; line-height: 1.35; color: var(--text-dim); font-variant-numeric: tabular-nums;
}
.tp-spec-info strong { color: var(--text); font-weight: 600; }
.tp-spec-sub { color: var(--text-faint); }
.tp-readout {
  display: flex; flex-wrap: wrap; justify-content: center; gap: 6px;
  font-size: 12px; color: var(--text-dim); font-variant-numeric: tabular-nums;
}
.tp-tag { padding: 1px 10px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); white-space: nowrap; }
.tp-hint {
  max-width: 560px; margin: 0; font-size: 12px; line-height: 1.6;
  color: var(--text-faint); text-align: left;
}
@media (prefers-reduced-motion: reduce) {
  /* 位移归零:只剩透明度淡入;指示条直落 */
  .tp-pane { animation-name: tp-in-fade !important; }
  .tp-ink { transition: none; }
}
`;function Z({entryId:o,schema:x}){const s=T(o,x),p=i.useRef(s);p.current=s;const[b,w]=i.useState(()=>s.get("position")),[f,u]=i.useState(()=>s.get("axis")),[c,D]=i.useState(()=>({distance:Number(s.get("distance")),duration:Number(s.get("duration")),fade:Number(s.get("fade"))})),[v,L]=i.useState(!1),[M,X]=i.useState(!1),[l,Y]=i.useState(0),[m,H]=i.useState("fade"),[g,O]=i.useState(0),[y,F]=i.useState({x:0,size:0}),[I,K]=i.useState(0),k=i.useRef([]),N=i.useRef(null),z=i.useRef(0);i.useEffect(()=>s.subscribe(()=>{w(p.current.get("position")),u(p.current.get("axis")),D({distance:Number(p.current.get("distance")),duration:Number(p.current.get("duration")),fade:Number(p.current.get("fade"))})}),[s]),i.useEffect(()=>{if(typeof window>"u")return;const e=window.matchMedia("(prefers-reduced-motion: reduce)"),r=()=>L(e.matches);return r(),e.addEventListener("change",r),()=>e.removeEventListener("change",r)},[]),i.useEffect(()=>{if(typeof window>"u")return;const e=window.matchMedia("(max-width: 480px)"),r=()=>X(e.matches);return r(),e.addEventListener("change",r),()=>e.removeEventListener("change",r)},[]);const d=b==="top"||M;i.useEffect(()=>{const e=k.current[l];e&&F(d?{x:e.offsetLeft,size:e.offsetWidth}:{x:e.offsetTop,size:e.offsetHeight})},[l,d,I]),i.useEffect(()=>{const e=N.current;if(typeof ResizeObserver>"u"||!e)return;const r=new ResizeObserver(()=>K(n=>n+1));r.observe(e);for(const n of k.current)n&&r.observe(n);return()=>r.disconnect()},[l,d]);const P=(e,r,n,j,S)=>{if(S||j==="fade")return"fade";const $=r>e;return j==="fixed"?n?"right":"below":n?$?"right":"left":$?"below":"above"},E=e=>{const r=z.current;e!==r&&(z.current=e,H(P(r,e,d,f,v)),O(n=>n+1),Y(e)),k.current[e]?.focus()},R=g>0?m!=="fade":f!=="fade"&&!v,A=m==="fade"?"只淡入":`自${m==="right"?"右":m==="left"?"左":m==="below"?"下":"上"}滑入`;return a.jsx(B,{entryId:o,schema:x,children:a.jsxs("div",{className:"tp-stage","data-horizontal":d,"data-rm":v,children:[a.jsxs("div",{className:"tp-frame",children:[a.jsxs("div",{className:"tp-list",ref:N,role:"tablist","aria-label":"详情分区 Detail sections","aria-orientation":d?void 0:"vertical",onKeyDown:e=>{const r=z.current;let n=-1;const j=d?"ArrowRight":"ArrowDown",S=d?"ArrowLeft":"ArrowUp";e.key===j?n=(r+1)%h.length:e.key===S?n=(r-1+h.length)%h.length:e.key==="Home"?n=0:e.key==="End"&&(n=h.length-1),n>=0&&(e.preventDefault(),E(n))},children:[h.map((e,r)=>a.jsx("button",{type:"button",role:"tab",id:`tpanel-tab-${e.key}`,ref:n=>{k.current[r]=n},"aria-selected":r===l,"aria-controls":`tpanel-panel-${e.key}`,tabIndex:r===l?0:-1,className:"tp-tab",onClick:()=>E(r),children:e.zh},e.key)),a.jsx("span",{className:"tp-ink","aria-hidden":"true",style:d?{transform:`translateX(${y.x}px)`,width:y.size,top:"auto",bottom:-1}:{transform:`translateY(${y.x}px)`,height:y.size,width:2,left:"auto",right:-1}})]}),h.map((e,r)=>a.jsx("div",{role:"tabpanel",id:`tpanel-panel-${e.key}`,"aria-labelledby":`tpanel-tab-${e.key}`,tabIndex:0,className:"tp-panel",hidden:r!==l,children:r===l&&a.jsxs("div",{className:"tp-pane","data-dir":g>0?m:void 0,onAnimationEnd:n=>{n.currentTarget.style.animation="none"},children:[a.jsxs("p",{className:"tp-title",children:[e.zh," ",e.en]}),a.jsx("p",{className:"tp-body",children:e.body}),e.rows.map(n=>a.jsx("div",{className:"tp-row",children:n},n))]},g)},e.key))]}),a.jsxs("div",{className:"tp-spec","aria-hidden":"true",children:[a.jsx(C,{vertical:!d&&R,shifted:R,distance:c.distance,duration:c.duration,fade:c.fade}),a.jsxs("div",{className:"tp-spec-info",children:[a.jsxs("span",{children:["上次进场:",a.jsx("strong",{children:g>0?A:"尚未切换"})]}),a.jsx("span",{className:"tp-spec-sub",children:"示意图画的是「向右 / 向下切」:虚线框 = 第 0 帧,实线框 = 终态"})]})]}),a.jsxs("div",{className:"tp-readout",children:[a.jsxs("span",{className:"tp-tag",children:["方向 ",g>0?A:"—"]}),a.jsxs("span",{className:"tp-tag",children:[c.distance,"px → 0"]}),a.jsxs("span",{className:"tp-tag",children:[c.duration,"ms · ease-in-out"]}),a.jsxs("span",{className:"tp-tag",children:["opacity ",c.fade.toFixed(2)," → 1"]}),v&&a.jsx("span",{className:"tp-tag",children:"RM · 位移归零"})]}),a.jsx("p",{className:"tp-hint",children:"点击标签或用方向键 / Home / End 切换:新面板沿标签轴从新标签所在一侧滑入。指示条是装饰, 选中只由 aria-selected 承载;prefers-reduced-motion 下位移归零、只保留淡入。"}),a.jsx("style",{children:W})]})})}export{Z as default};
