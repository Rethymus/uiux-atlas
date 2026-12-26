import{j as a}from"./jsx-runtime.D_zvdyIk.js";import{r as n}from"./index.DLkBFFtG.js";import{g as I}from"./color.wuk2HjYX.js";import{D as K}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const V=[{key:"home",zh:"首页",current:!1},{key:"guide",zh:"指南",current:!0},{key:"components",zh:"组件",current:!1},{key:"motion",zh:"动效",current:!1}],$=["页头停在这篇文档的顶部。向下滚动越过阈值,它会收缩并材质化;滚回阈值以内,它恢复原样。","收缩只改高度这一个布局属性,属于状态切换而不是循环动画;边界线只在滚动之后出现,静止时页头与正文之间没有任何描边。","材质化把页头背景换成半透明加模糊,正文从它下方穿过时被柔化,页头于是被读作「功能层」而不是内容的一部分。","切到 hide 档可以观察 Headroom 式判定:下行且单次位移超过容差才隐藏,上行或回到顶部立即显形。","容差是防抖的全部来源:相邻两帧的滚动距离没有超过它,方向就不成立,状态保持不变。","按 Tab 让焦点落进页头的任一链接,隐藏的页头会立即显形——键盘用户永远不会把焦点送进看不见的区域。","滚动容器本身可以聚焦,聚焦后用方向键即可滚动;下方另有按钮提供等价的滚动操作。","文末。向上滚动或点「回到顶部」,页头回到展开态。"],g=240,G=`
/* 舞台布局:≥901px 绝对填充,≤900px 单档随内容生长(让出左上铭牌带) */
.san-stage { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 8px; }
@media (max-width: 900px) {
  .san-stage { position: static; width: 100%; padding: var(--plate-h, 40px) 8px 8px; }
}
.san-page {
  position: relative; width: min(520px, 100%); height: 300px; overflow: hidden;
  border-radius: 12px; border: 1px solid rgba(15, 23, 42, 0.18);
  background: #ffffff; color: #1f2937;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.22);
}
@media (min-width: 901px) and (max-height: 680px) {
  .san-page { height: 240px; }
  .san-hint { display: none; }
}
.san-scroller {
  position: relative; height: 100%; overflow-y: auto; overscroll-behavior: contain;
  scrollbar-width: thin; scrollbar-color: rgba(15, 23, 42, 0.28) transparent;
}
.san-scroller:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

/* 页头:先靠 sticky 停住,脚本只改 data-* 状态 */
.san-header {
  position: sticky; top: 0; z-index: 2;
  display: flex; align-items: center; gap: 16px; height: 64px; padding: 0 16px;
  background: #ffffff;
  transition:
    height var(--san-duration, 200ms) cubic-bezier(0.2, 0, 0, 1),
    transform var(--san-duration, 200ms) cubic-bezier(0.2, 0, 0, 1),
    background-color var(--san-duration, 200ms) cubic-bezier(0.2, 0, 0, 1);
}
/* 已滚动态:三档逐级叠加——收缩 / 材质化 / 隐藏显形 */
.san-page[data-scrolled="true"] .san-header { height: var(--san-collapsed, 48px); }
.san-page[data-scrolled="true"][data-mode="materialize"] .san-header,
.san-page[data-scrolled="true"][data-mode="hide"] .san-header {
  background: rgba(255, 255, 255, 0.72); /* 72% 为演示值 */
  -webkit-backdrop-filter: blur(var(--san-blur, 16px));
  backdrop-filter: blur(var(--san-blur, 16px));
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  /* 无模糊支持:材质化退实底,边界线仍在 */
  .san-page[data-scrolled="true"][data-mode="materialize"] .san-header,
  .san-page[data-scrolled="true"][data-mode="hide"] .san-header { background: #ffffff; }
}
/* hide 档:Headroom unpinned → 整体上移隐藏;焦点落入页头强制显形 */
.san-page[data-mode="hide"][data-hidden="true"]:not([data-focus="true"]) .san-header {
  transform: translateY(-102%);
}
.san-page[data-hidden="true"][data-focus="true"] .san-header {
  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.16);
}
/* 1px 边界线:纯装饰,只在滚动后存在 */
.san-edge {
  position: absolute; left: 0; right: 0; bottom: 0; height: 1px;
  background: rgba(15, 23, 42, 0.2); opacity: 0; pointer-events: none;
  transition: opacity var(--san-duration, 200ms) cubic-bezier(0.2, 0, 0, 1);
}
.san-page[data-scrolled="true"][data-mode="materialize"] .san-edge,
.san-page[data-scrolled="true"][data-mode="hide"] .san-edge { opacity: 1; }

/* 链接与品牌:浅色卡片上沿用站内浅色主题的文本/强调值(白底对比达标) */
.san-brand {
  font-size: 15px; font-weight: 700; letter-spacing: 0.04em;
  color: #1d242f; text-decoration: none; border-radius: 8px; padding: 2px 4px;
}
.san-list { display: flex; gap: 2px; margin: 0; padding: 0; list-style: none; }
.san-link {
  display: inline-flex; align-items: center; height: 32px; padding: 0 10px;
  border-radius: 8px; font-size: 14px; white-space: nowrap;
  color: #47546b; text-decoration: none;
}
.san-link:hover { color: #1a69d2; background: rgba(26, 105, 210, 0.08); }
.san-link[aria-current="page"] { color: #1a69d2; font-weight: 650; }
.san-brand:focus-visible,
.san-link:focus-visible { outline: 2px solid #1a69d2; outline-offset: -2px; }

/* 正文与阈值标记 */
.san-doc { position: relative; margin: 0; padding: 14px 18px 28px; }
.san-doc > p { margin: 0 0 10px; font-size: 13px; line-height: 1.7; color: #47546b; }
.san-doc > .san-title { font-weight: 700; color: #1d242f; }
.san-threshold {
  position: absolute; left: 0; right: 0;
  border-top: 1px dashed #c2410c; pointer-events: none;
}
.san-threshold > span {
  position: absolute; right: 12px; top: -9px; padding: 0 6px; border-radius: 4px;
  background: #ffffff; color: #9a3412;
  font-family: var(--font-mono); font-size: 11px; line-height: 18px;
  font-variant-numeric: tabular-nums;
}

/* 读数 / 操作 / 底注 */
.san-readout {
  display: flex; flex-wrap: wrap; justify-content: center; gap: 6px;
  font-size: 12px; color: var(--text-dim); font-variant-numeric: tabular-nums;
}
.san-tag { padding: 1px 10px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); white-space: nowrap; }
.san-tag[data-on="true"] { border-color: var(--accent); color: var(--text); }
.san-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
.san-btn {
  min-height: 32px; padding: 4px 12px; border-radius: 8px; cursor: pointer;
  border: 1px solid var(--border-strong); background: var(--surface); color: var(--text);
  font-size: 12px; font-family: inherit;
}
.san-btn:hover { background: var(--surface-2); }
.san-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.san-hint {
  max-width: 560px; margin: 0; font-size: 12px; line-height: 1.6;
  color: var(--text-faint); text-align: left;
}
@media (prefers-reduced-motion: reduce) {
  /* 收缩/材质化直切;隐藏 → 常驻 */
  .san-header, .san-edge { transition: none; }
  .san-page[data-mode="hide"][data-hidden="true"] .san-header { transform: none; }
}
/* 窄屏(≤480px):页头只留导航,品牌让位 */
@media (max-width: 480px) {
  .san-header { padding: 0 8px; gap: 8px; }
  .san-brand { display: none; }
}
`;function Z({entryId:w,schema:j}){const o=I(w,j),[l,T]=n.useState(()=>o.get("mode")),[c,E]=n.useState(()=>Number(o.get("threshold"))),[h,C]=n.useState(()=>Number(o.get("tolerance"))),[i,D]=n.useState(!1),[t,b]=n.useState({y:0,dir:"still",scrolled:!1,hidden:!1,focused:!1}),f=n.useRef(null),N=n.useRef(0),u=n.useRef(0),M=n.useRef({scrolled:!1,hidden:!1}),z=n.useRef({mode:l,threshold:c,tolerance:h,reduced:i});z.current={mode:l,threshold:c,tolerance:h,reduced:i};const x=n.useRef(o);x.current=o,n.useEffect(()=>o.subscribe(()=>{T(x.current.get("mode")),E(Number(x.current.get("threshold"))),C(Number(x.current.get("tolerance")))}),[o]),n.useEffect(()=>{if(typeof window>"u")return;const e=window.matchMedia("(prefers-reduced-motion: reduce)"),s=()=>D(e.matches);return s(),e.addEventListener("change",s),()=>e.removeEventListener("change",s)},[]);const v=n.useCallback(()=>{u.current=0;const e=f.current;if(!e)return;const{mode:s,threshold:q,tolerance:H,reduced:P}=z.current,d=Math.round(e.scrollTop),k=N.current,m=d>k?"down":d<k?"up":"still",y=d<=q,S=Math.abs(d-k)>H,r=M.current;s==="hide"&&!P?m==="down"&&!y&&S?r.hidden=!0:(m==="up"&&S||y)&&(r.hidden=!1):r.hidden=!1,r.scrolled=!y,N.current=d,b(p=>p.y===d&&p.dir===m&&p.scrolled===r.scrolled&&p.hidden===r.hidden?p:{...p,y:d,dir:m,scrolled:r.scrolled,hidden:r.hidden})},[]);n.useEffect(()=>(v(),()=>{u.current&&window.cancelAnimationFrame(u.current)}),[v,l,c,h,i]);const A=()=>{u.current||(u.current=window.requestAnimationFrame(v))},R=e=>{const s=f.current;s&&s.scrollBy({top:e,behavior:i?"auto":"smooth"})},L=()=>{const e=f.current;e&&e.scrollTo({top:0,behavior:i?"auto":"smooth"})},B=()=>b(e=>e.focused?e:{...e,focused:!0}),F=()=>b(e=>({...e,focused:!1})),Y=t.scrolled?t.hidden?"隐藏 unpinned":l==="shrink"?"已收缩 shrunk":l==="materialize"?"已材质化 materialized":"显形 pinned":"顶部 top";return a.jsx(K,{entryId:w,schema:j,children:a.jsxs("div",{className:"san-stage",children:[a.jsx("div",{className:"san-page","data-mode":l,"data-scrolled":t.scrolled,"data-hidden":t.hidden,"data-focus":t.focused,"data-rm":i,children:a.jsxs("div",{className:"san-scroller",ref:f,tabIndex:0,role:"region","aria-label":"可滚动文档 scrollable document",onScroll:A,children:[a.jsxs("header",{className:"san-header",onFocus:B,onBlur:e=>{e.currentTarget.contains(e.relatedTarget)||F()},children:[a.jsx("a",{className:"san-brand",href:"#san-home",onClick:e=>e.preventDefault(),children:"图集"}),a.jsx("nav",{"aria-label":"文档导航 document navigation",children:a.jsx("ul",{className:"san-list",children:V.map(e=>a.jsx("li",{children:a.jsx("a",{className:"san-link",href:`#san-${e.key}`,"aria-current":e.current?"page":void 0,onClick:s=>s.preventDefault(),children:e.zh})},e.key))})}),a.jsx("span",{className:"san-edge","aria-hidden":"true"})]}),a.jsxs("article",{className:"san-doc",children:[a.jsx("p",{className:"san-title",children:"滚动这篇文档:页头会随方向变形"}),a.jsx("div",{className:"san-threshold","aria-hidden":"true",style:{top:c},children:a.jsxs("span",{children:["阈值 threshold ",c,"px"]})}),$.map(e=>a.jsx("p",{children:e},e))]})]})}),a.jsxs("div",{className:"san-readout",children:[a.jsxs("span",{className:"san-tag",children:["scrollY ",t.y,"px"]}),a.jsxs("span",{className:"san-tag",children:["方向 ",t.dir==="down"?"↓ 下行":t.dir==="up"?"↑ 上行":"— 静止"]}),a.jsx("span",{className:"san-tag","data-on":t.scrolled,children:Y}),a.jsxs("span",{className:"san-tag",children:["阈值 ",c,"px"]}),a.jsxs("span",{className:"san-tag",children:["容差 ",h,"px"]}),i&&a.jsx("span",{className:"san-tag",children:"RM · 隐藏关闭"})]}),a.jsxs("div",{className:"san-actions",children:[a.jsxs("button",{type:"button",className:"san-btn",onClick:()=>R(g),children:["向下滚 ↓ ",g,"px"]}),a.jsxs("button",{type:"button",className:"san-btn",onClick:()=>R(-g),children:["向上滚 ↑ ",g,"px"]}),a.jsx("button",{type:"button",className:"san-btn",onClick:L,children:"回到顶部"})]}),a.jsx("p",{className:"san-hint",children:"在文档里滚动(滚轮 / 触控板 / 聚焦后方向键),或点上方按钮;hide 档下按 Tab 让焦点落入页头链接,隐藏的页头会立即显形。虚线是阈值标记:它被页头盖住的那一刻,页头进入已滚动态。"}),a.jsx("style",{children:G})]})})}export{Z as default};
