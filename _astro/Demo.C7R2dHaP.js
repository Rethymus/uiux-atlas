import{j as r}from"./jsx-runtime.D_zvdyIk.js";import{r as n}from"./index.DLkBFFtG.js";import{r as N}from"./index.Ds4P5BjG.js";import{g as I,s as S}from"./color.wuk2HjYX.js";import{g as D}from"./platform-capabilities.B_ZGtmfQ.js";import{i as O}from"./deterministic-recorder.BBlXngO9.js";import{D as $,d as A}from"./DemoStage.Dx5wmvI7.js";import"./index.CBsppStC.js";import"./shareLink.m3Dz0cQV.js";const M=o=>[{id:"coral",zh:o("珊瑚 Coral","Coral"),color:"oklch(0.72 0.16 30)"},{id:"amber",zh:o("琥珀 Amber","Amber"),color:"oklch(0.78 0.14 80)"},{id:"jade",zh:o("翡翠 Jade","Jade"),color:"oklch(0.7 0.14 160)"},{id:"lapis",zh:o("青金 Lapis","Lapis"),color:"oklch(0.6 0.14 260)"}],b={steps:300,seed:13,cues:[[0,"mount"],[60,"open"],[180,"back"]]};function B(o){let l="mount";for(const[a,f]of b.cues)a<=o&&(l=f);const h=l==="open";return{detail:h,phase:h?"entered":"idle",event:l}}const J=typeof window<"u"&&new URLSearchParams(window.location.search).has("rec"),q=`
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
`;function Z({entryId:o,schema:l,locale:h}){const a=A(h),f=M(a),s=I(o,l),y=()=>({mode:s.get("mode"),duration:s.get("duration"),easing:s.get("easing")}),[c,L]=n.useState(y),[w,x]=n.useState(null),[g,u]=n.useState("idle"),[k,T]=n.useState(null),[v,C]=n.useState(!1),i=n.useRef({}),j=n.useRef(null),p=n.useRef(null);n.useEffect(()=>{const e=window.matchMedia("(prefers-reduced-motion: reduce)"),t=()=>C(e.matches);return t(),e.addEventListener("change",t),()=>e.removeEventListener("change",t)},[]),n.useEffect(()=>s.subscribe(()=>{L(y())}),[s]),n.useEffect(()=>{const e=()=>{const m=document.documentElement;m.style.setProperty("--vt-duration",S(s.param("duration"),s.get("duration"))),m.style.setProperty("--vt-easing",S(s.param("easing"),s.get("easing")))};e();const t=s.subscribe(e);return()=>{t(),document.documentElement.style.removeProperty("--vt-duration"),document.documentElement.style.removeProperty("--vt-easing")}},[s]),n.useEffect(()=>{T(typeof D().startViewTransition=="function")},[]),n.useEffect(()=>{c.mode!=="morph"&&Object.values(i.current).forEach(e=>e?.classList.remove("vt-name"))},[c.mode]),n.useEffect(()=>{v&&p.current?.skipTransition?.()},[v]),n.useEffect(()=>()=>{const e=p.current;p.current=null,e?.skipTransition?.()},[]);const E=k===!0&&!v&&!J,z=()=>D(),R=(e,t,m)=>{p.current=e,e.finished.catch(()=>{}).finally(()=>{p.current===e&&(i.current[m]?.classList.remove("vt-name"),p.current=null,u(t))})},P=e=>{Object.values(i.current).forEach(m=>m?.classList.remove("vt-name")),c.mode==="morph"&&i.current[e]?.classList.add("vt-name");const t=()=>{N.flushSync(()=>x(e)),j.current?.focus()};if(!E){t(),i.current[e]?.classList.remove("vt-name"),u("entered");return}u("entering"),R(z().startViewTransition(t),"entered",e)},V=e=>{const t=()=>{N.flushSync(()=>x(null)),c.mode==="morph"&&i.current[e]?.classList.add("vt-name"),i.current[e]?.focus()};if(!E){t(),i.current[e]?.classList.remove("vt-name"),u("idle");return}u("exiting"),R(z().startViewTransition(t),"idle",e)},d=w?f.find(e=>e.id===w):null;return n.useEffect(()=>O({durationSteps:b.steps,seed:b.seed,render:async e=>{const t=B(e);return x(t.detail?"coral":null),u(t.phase),{step:e,state:t.phase,event:t.event}}}),[]),r.jsx($,{entryId:o,schema:l,children:r.jsxs("div",{className:"vt-scene","data-behavior-state":g,children:[d?r.jsxs("div",{ref:j,className:"vt-hero"+(c.mode==="morph"?" vt-name":""),style:{background:d.color},tabIndex:-1,role:"group","aria-label":a(`${d.zh} · 详情 Detail`,`${d.zh} detail`),children:[r.jsx("h3",{children:a(`${d.zh} · 详情 Detail`,`${d.zh} detail`)}),r.jsx("p",{children:a("morph 模式下,这张主图与列表里被点的卡片携带同一 view-transition-name—— 两者不是同一 DOM 节点,group 伪元素自动补间位置与宽高 / The hero and the clicked card share one view-transition-name; the group pseudo-element tweens position and size.","In morph mode the hero and the clicked card share one view-transition-name — they are not the same DOM node; the group pseudo-element tweens position and size.")}),r.jsx("button",{type:"button",className:"vt-back",onClick:()=>V(d.id),children:a("返回列表 Back to list","Back to list")})]}):r.jsx("div",{className:"vt-grid",role:"group","aria-label":a("卡片列表 card list","Card list"),children:f.map(e=>r.jsx("button",{type:"button",className:"vt-card",style:{background:e.color},ref:t=>{i.current[e.id]=t},onClick:()=>P(e.id),children:e.zh},e.id))}),r.jsxs("div",{className:"vt-meta",children:[r.jsxs("span",{className:"vt-chip","data-phase":g,children:["state: ",g]}),r.jsxs("span",{className:"vt-chip",children:["mode: ",c.mode]}),r.jsxs("span",{className:"vt-chip",children:["duration: ",c.duration,"ms"]}),r.jsxs("span",{className:"vt-chip",children:["easing: cubic-bezier(",c.easing.join(", "),")"]}),k===!1&&r.jsx("span",{className:"vt-chip vt-chip-warn",children:a("无 startViewTransition,直切 / unsupported, hard cut","no startViewTransition, hard cut")}),v&&r.jsx("span",{className:"vt-chip",children:a("reduced-motion: 直切 / hard cut","reduced-motion: hard cut")})]}),r.jsx("style",{children:q})]})})}export{Z as default};
