import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as s}from"./index.DLkBFFtG.js";import{g as S}from"./color.wuk2HjYX.js";import{D as j,d as E}from"./DemoStage.Dx5wmvI7.js";import{u as N}from"./use-reduced-motion.p3D3Z0_d.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const g=/^(entry|exit|contain)/,k=`
.sd-scene { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 8px; }
.sd-scroller {
  position: relative; flex: 1; min-height: 0; overflow-y: auto;
  border: 1px solid var(--border); border-radius: 12px; background: var(--surface);
  scrollbar-width: thin; overscroll-behavior: contain;
}
.sd-scroller:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.sd-progress {
  position: sticky; top: 0; z-index: 2; height: 6px; margin: 8px 10px 0;
  border-radius: 999px; background: color-mix(in srgb, var(--border) 45%, transparent);
  overflow: hidden;
}
.sd-bar {
  height: 100%; border-radius: inherit;
  background: linear-gradient(90deg, oklch(0.62 0.16 250), oklch(0.72 0.16 165));
  transform: scaleX(0); transform-origin: 0 50%;
}
@supports (animation-timeline: scroll()) {
  .sd-bar {
    animation: sd-grow linear both;
    animation-timeline: scroll();   /* 最近的滚动容器;必须写在 animation 简写之后 */
    animation-duration: auto;
  }
}
@keyframes sd-grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
.sd-section { padding: 26px 22px 10px; font-size: 12px; color: var(--text-faint); line-height: 1.6; }
.sd-tall1 { min-height: 150px; }
.sd-tall2 { min-height: 170px; padding-bottom: 30px; }
.sd-card {
  margin: 12px 18px; padding: 16px 18px; border-radius: 12px;
  border: 1px solid var(--border);
  background: linear-gradient(135deg, color-mix(in srgb, var(--accent) 16%, var(--surface)), var(--surface));
}
@supports (animation-timeline: view()) {
  .sd-card { animation: sd-reveal linear both; animation-duration: auto; }
}
@keyframes sd-reveal {
  from { opacity: 0; transform: translateY(28px); }
  to { opacity: 1; transform: none; }
}
.sd-scene[data-reduced="true"] .sd-card { animation: none !important; opacity: 1 !important; transform: none !important; }
.sd-card h3 { margin: 0 0 6px; font-size: 15px; font-weight: 650; }
.sd-card p { margin: 0; font-size: 12px; line-height: 1.6; color: var(--text-dim); }
.sd-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-size: 12px; color: var(--text-dim); }
.sd-btn { border: 1px solid var(--border); border-radius: 999px; padding: 4px 13px; font-size: 12px; cursor: pointer; background: var(--surface); color: inherit; }
.sd-chip { padding: 2px 9px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-variant-numeric: tabular-nums; }
.sd-chip-warn { color: oklch(0.65 0.15 70); }
`;function P({entryId:p,schema:m,locale:h}){const r=E(h),n=S(p,m),[f,b]=s.useState(null),i=N()===!0,l=s.useRef(null),c=s.useRef(null),u=()=>({timeline:n.get("timeline"),rangeStart:n.get("rangeStart"),rangeEnd:n.get("rangeEnd")}),[a,v]=s.useState(u);s.useEffect(()=>n.subscribe(()=>{v(u())}),[n]);const d=a.timeline==="scroll()"&&(g.test(a.rangeStart)||g.test(a.rangeEnd)),t={timeline:a.timeline,rangeStart:d?"cover 0%":a.rangeStart,rangeEnd:d?"cover 100%":a.rangeEnd};s.useEffect(()=>{b(typeof CSS<"u"&&typeof CSS.supports=="function"&&CSS.supports("animation-timeline","view()"))},[]),s.useEffect(()=>{const o=c.current;o&&(o.style.setProperty("animation-timeline",t.timeline),o.style.setProperty("animation-range",`${t.rangeStart} ${t.rangeEnd}`))},[t.timeline,t.rangeStart,t.rangeEnd]);const w=()=>{const o=l.current,x=c.current;!o||!x||o.scrollTo({top:Math.max(0,x.offsetTop-44),behavior:i?"auto":"smooth"})},y=()=>{l.current?.scrollTo({top:0,behavior:i?"auto":"smooth"})};return e.jsx(j,{entryId:p,schema:m,children:e.jsxs("div",{className:"sd-scene","data-reduced":i,children:[e.jsxs("div",{className:"sd-scroller",ref:l,tabIndex:0,role:"region","aria-label":r("滚动驱动动画演示容器 scroll-driven animations demo container","Scroll-driven animations demo container"),children:[e.jsx("div",{className:"sd-progress",children:e.jsx("div",{className:"sd-bar"})}),e.jsx("p",{className:"sd-section sd-tall1",children:r("向下滚动 / Scroll down —— 顶部进度条固定消费 scroll()(整条容器的滚动进度); 中间的卡片消费 timeline/range 参数。","Scroll down — the top progress bar consumes scroll() (the whole container's scroll progress); the card in the middle consumes the timeline/range params.")}),e.jsxs("div",{className:"sd-card",ref:c,children:[e.jsx("h3",{children:r("Reveal 卡片 Reveal Card","Reveal Card")}),e.jsxs("p",{children:[r("我的动画进度来自 ","My animation progress comes from "),t.timeline==="scroll()"?r("容器的滚动比例","the container's scroll ratio"):r("我自己在滚动口里的可见进度","my own visibility in the scroller"),r(", 区间 ","; range "),t.rangeStart," → ",t.rangeEnd,r("。",".")]})]}),e.jsx("p",{className:"sd-section sd-tall2",children:r("继续滚动观察卡片退出 / keep scrolling to watch the card leave —— view() 模式下反向滚动会回放揭示过程。","Keep scrolling to watch the card leave — in view() mode scrolling back replays the reveal.")})]}),e.jsxs("div",{className:"sd-controls",children:[e.jsx("button",{type:"button",className:"sd-btn",onClick:w,children:r("滚到卡片 To card","To card")}),e.jsx("button",{type:"button",className:"sd-btn",onClick:y,children:r("回顶部 Top","Top")}),e.jsxs("span",{className:"sd-chip",children:["timeline: ",t.timeline]}),e.jsxs("span",{className:"sd-chip",children:["range: ",t.rangeStart," → ",t.rangeEnd]}),d&&e.jsx("span",{className:"sd-chip sd-chip-warn",children:r("scroll() 下 entry/exit/contain 仅 view() 有定义,已按 cover 全程处理 / substituted with full cover","entry/exit/contain only apply to view(); substituted with full cover")}),f===!1&&e.jsx("span",{className:"sd-chip sd-chip-warn",children:r("本浏览器不支持,卡片静态直出 / unsupported, card static","unsupported, card static")}),i&&e.jsx("span",{className:"sd-chip",children:r("reduced-motion: 卡片始终可见 / card always visible","reduced-motion: card always visible")})]}),e.jsx("style",{children:k})]})})}export{P as default};
