import{j as r}from"./jsx-runtime.D_zvdyIk.js";import{r as n}from"./index.DLkBFFtG.js";import{r as E}from"./index.Ds4P5BjG.js";import{g as V,s as z}from"./color.wuk2HjYX.js";import{g as R}from"./platform-capabilities.B_ZGtmfQ.js";import{i as C}from"./deterministic-recorder.BBlXngO9.js";import{D as I}from"./DemoStage.C_NDLoeZ.js";import"./index.CBsppStC.js";import"./shareLink.m3Dz0cQV.js";const N=[{id:"coral",zh:"珊瑚 Coral",color:"oklch(0.72 0.16 30)"},{id:"amber",zh:"琥珀 Amber",color:"oklch(0.78 0.14 80)"},{id:"jade",zh:"翡翠 Jade",color:"oklch(0.7 0.14 160)"},{id:"lapis",zh:"青金 Lapis",color:"oklch(0.6 0.14 260)"}],x={steps:300,seed:13,cues:[[0,"mount"],[60,"open"],[180,"back"]]};function O(p){let i="mount";for(const[m,o]of x.cues)m<=p&&(i=o);const s=i==="open";return{detail:s,phase:s?"entered":"idle",event:i}}const A=typeof window<"u"&&new URLSearchParams(window.location.search).has("rec"),M=`
.vt-scene { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 10px; padding: 4px 2px; }
.vt-grid { flex: 1; min-height: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.vt-card {
  display: flex; flex-direction: column; justify-content: flex-end;
  padding: 12px; border: 0; border-radius: 12px; cursor: pointer;
  color: #0b0e13; font-size: 13px; font-weight: 600; text-align: left; /* 卡片字加深到 4.9:1(V25) */
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.18);
}
.vt-card:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.vt-hero {
  flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-end;
  padding: 16px; border-radius: 14px;
  color: oklch(0.22 0.03 260);
  box-shadow: 0 4px 18px rgba(0, 0, 0, 0.22);
}
/* 主图是进入详情后的焦点落点(tabIndex=-1):键盘进入时给可见焦点环,鼠标进入不画 */
.vt-hero:focus-visible { outline: 3px solid oklch(0.22 0.03 260); outline-offset: -6px; }
.vt-hero h3 { margin: 0 0 4px; font-size: 16px; }
.vt-hero p { margin: 0 0 12px; font-size: 12px; line-height: 1.6; opacity: 0.75; }
.vt-back {
  align-self: flex-start; border: 0; border-radius: 999px; padding: 6px 16px;
  font-size: 12px; cursor: pointer;
  background: rgba(20, 24, 34, 0.72); color: #fff;
}
.vt-back:focus-visible { outline: 2px solid var(--bg); outline-offset: 2px; }
.vt-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-size: 12px; color: var(--text-dim); }
.vt-chip { padding: 2px 9px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); font-variant-numeric: tabular-nums; }
.vt-chip[data-phase="entering"], .vt-chip[data-phase="exiting"] { color: var(--accent); }
.vt-chip-warn { color: oklch(0.65 0.15 70); }
/* 快照动画全部可覆写:duration/easing 参数经此生效(伪元素树挂在 html 下,变量由 demo 镜像到 :root) */
::view-transition-group(*),
::view-transition-old(*),
::view-transition-new(*) {
  animation-duration: var(--vt-duration, 300ms);
  animation-timing-function: var(--vt-easing, cubic-bezier(0.4, 0, 0.2, 1));
}
/* morph 模式共享名:同一时刻至多一个元素持有(官方唯一性警告) */
.vt-name { view-transition-name: vt-card; }
`;function Q({entryId:p,schema:i}){const s=V(p,i),m=()=>({mode:s.get("mode"),duration:s.get("duration"),easing:s.get("easing")}),[o,S]=n.useState(m),[g,h]=n.useState(null),[v,c]=n.useState("idle"),[b,D]=n.useState(null),[f,L]=n.useState(!1),a=n.useRef({}),y=n.useRef(null),l=n.useRef(null);n.useEffect(()=>{const e=window.matchMedia("(prefers-reduced-motion: reduce)"),t=()=>L(e.matches);return t(),e.addEventListener("change",t),()=>e.removeEventListener("change",t)},[]),n.useEffect(()=>s.subscribe(()=>{S(m())}),[s]),n.useEffect(()=>{const e=()=>{const d=document.documentElement;d.style.setProperty("--vt-duration",z(s.param("duration"),s.get("duration"))),d.style.setProperty("--vt-easing",z(s.param("easing"),s.get("easing")))};e();const t=s.subscribe(e);return()=>{t(),document.documentElement.style.removeProperty("--vt-duration"),document.documentElement.style.removeProperty("--vt-easing")}},[s]),n.useEffect(()=>{D(typeof R().startViewTransition=="function")},[]),n.useEffect(()=>{o.mode!=="morph"&&Object.values(a.current).forEach(e=>e?.classList.remove("vt-name"))},[o.mode]),n.useEffect(()=>{f&&l.current?.skipTransition?.()},[f]),n.useEffect(()=>()=>{const e=l.current;l.current=null,e?.skipTransition?.()},[]);const w=b===!0&&!f&&!A,j=()=>R(),k=(e,t,d)=>{l.current=e,e.finished.catch(()=>{}).finally(()=>{l.current===e&&(a.current[d]?.classList.remove("vt-name"),l.current=null,c(t))})},P=e=>{Object.values(a.current).forEach(d=>d?.classList.remove("vt-name")),o.mode==="morph"&&a.current[e]?.classList.add("vt-name");const t=()=>{E.flushSync(()=>h(e)),y.current?.focus()};if(!w){t(),a.current[e]?.classList.remove("vt-name"),c("entered");return}c("entering"),k(j().startViewTransition(t),"entered",e)},T=e=>{const t=()=>{E.flushSync(()=>h(null)),o.mode==="morph"&&a.current[e]?.classList.add("vt-name"),a.current[e]?.focus()};if(!w){t(),a.current[e]?.classList.remove("vt-name"),c("idle");return}c("exiting"),k(j().startViewTransition(t),"idle",e)},u=g?N.find(e=>e.id===g):null;return n.useEffect(()=>C({durationSteps:x.steps,seed:x.seed,render:async e=>{const t=O(e);return h(t.detail?"coral":null),c(t.phase),{step:e,state:t.phase,event:t.event}}}),[]),r.jsx(I,{entryId:p,schema:i,children:r.jsxs("div",{className:"vt-scene","data-behavior-state":v,children:[u?r.jsxs("div",{ref:y,className:"vt-hero"+(o.mode==="morph"?" vt-name":""),style:{background:u.color},tabIndex:-1,role:"group","aria-label":`${u.zh} · 详情 Detail`,children:[r.jsxs("h3",{children:[u.zh," · 详情 Detail"]}),r.jsx("p",{children:"morph 模式下,这张主图与列表里被点的卡片携带同一 view-transition-name—— 两者不是同一 DOM 节点,group 伪元素自动补间位置与宽高 / The hero and the clicked card share one view-transition-name; the group pseudo-element tweens position and size."}),r.jsx("button",{type:"button",className:"vt-back",onClick:()=>T(u.id),children:"返回列表 Back to list"})]}):r.jsx("div",{className:"vt-grid",role:"group","aria-label":"卡片列表 card list",children:N.map(e=>r.jsx("button",{type:"button",className:"vt-card",style:{background:e.color},ref:t=>{a.current[e.id]=t},onClick:()=>P(e.id),children:e.zh},e.id))}),r.jsxs("div",{className:"vt-meta",children:[r.jsxs("span",{className:"vt-chip","data-phase":v,children:["state: ",v]}),r.jsxs("span",{className:"vt-chip",children:["mode: ",o.mode]}),r.jsxs("span",{className:"vt-chip",children:["duration: ",o.duration,"ms"]}),r.jsxs("span",{className:"vt-chip",children:["easing: cubic-bezier(",o.easing.join(", "),")"]}),b===!1&&r.jsx("span",{className:"vt-chip vt-chip-warn",children:"无 startViewTransition,直切 / unsupported, hard cut"}),f&&r.jsx("span",{className:"vt-chip",children:"reduced-motion: 直切 / hard cut"})]}),r.jsx("style",{children:M})]})})}export{Q as default};
