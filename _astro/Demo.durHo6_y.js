import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as o}from"./index.DLkBFFtG.js";import{g as oe}from"./color.wuk2HjYX.js";import{D as ne}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const u=72,ie=`
.sht-stage {
  position: absolute;
  inset: 0;
  overflow: hidden;
  /* 注意:此处不得自声明 --sheet-radius/--sheet-backdrop-blur——store 把参数注入 .demo-stage,
     在子元素上重声明会整级覆盖,使 cornerRadius/backdropBlur 两个滑杆失去视觉效果(复核 A 实测);
     回退值写在使用点的 var() 第二参。 */
}
.sht-page { position: absolute; inset: 0; padding: 14px 16px; opacity: 0.45; }
.sht-page .sln {
  height: 9px; border-radius: 5px; margin-bottom: 10px;
  background: color-mix(in srgb, currentColor 14%, transparent);
}
.sht-page .sln:nth-child(3n) { width: 72%; }
.sht-page .sln:nth-child(3n+1) { width: 88%; }
.sht-page .sln:nth-child(3n+2) { width: 64%; }
.sht-readout {
  position: absolute; left: 12px; top: 52px; bottom: 12px; width: min(240px, 38%); /* V26:读数条让开左上铭牌 */
  z-index: 10; display: flex; flex-direction: column; gap: 7px;
  font-size: 12px; overflow: auto;
}
.sht-badge {
  align-self: flex-start; max-width: 100%; padding: 3px 9px;
  border-radius: 999px; font-size: 11px; line-height: 1.5;
  border: 1px solid color-mix(in srgb, currentColor 26%, transparent);
  overflow-wrap: anywhere;
}
.sht-badge[data-matrix="true"] { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); font-weight: 600; }
.sht-badge[data-live="true"] { border-style: dashed; }
.sht-rm { margin: 0; font-size: 11px; line-height: 1.5; color: var(--accent, #6750a4); }
.sht-log {
  margin-top: auto;
  font-family: ui-monospace, "JetBrains Mono", Consolas, monospace;
  font-size: 10.5px; line-height: 1.55; padding: 7px 9px; border-radius: 8px;
  background: color-mix(in srgb, currentColor 7%, transparent);
  white-space: pre-wrap; overflow-wrap: anywhere;
}
.sht-controls {
  position: absolute; right: 12px; top: 12px; z-index: 40; /* 演示仪表浮于遮罩之上 */
  display: flex; flex-direction: column; gap: 6px; width: 138px;
}
.sht-controls button {
  min-height: 44px; /* 触屏目标 ≥44px */
  padding: 4px 10px; border-radius: 10px;
  border: 1px solid var(--border, #ccc);
  background: var(--bg-elev, #fff); color: var(--text, #111);
  font: inherit; font-size: 12px; cursor: pointer;
}
.sht-controls button:hover { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.sht-controls button:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: 2px; }
.sht-controls button[aria-pressed="true"] {
  background: color-mix(in srgb, var(--accent, #6750a4) 16%, transparent);
  border-color: var(--accent, #6750a4); color: light-dark(var(--accent-strong), var(--accent, #6750a4)); font-weight: 600;
}
.sht-mask {
  position: absolute; inset: 0; z-index: 30;
  background: rgba(0, 0, 0, var(--sht-mask-alpha, 0.45));
  opacity: 0; pointer-events: none;
  transition: opacity 0.25s cubic-bezier(0.2, 0, 0, 1);
}
.sht-mask.is-on { opacity: 1; pointer-events: auto; }
@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .sht-mask.is-on {
    -webkit-backdrop-filter: blur(var(--sheet-backdrop-blur, 8px));
    backdrop-filter: blur(var(--sheet-backdrop-blur, 8px));
  }
}
.sht-panel { /* 站内主文本 token 是 --text;--text-1 不存在,深色下退回 #111(V25) */
  position: absolute; z-index: 31;
  background: var(--bg-elev, #fff); color: var(--text, #111);
  border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.22);
  display: flex; flex-direction: column; outline: none;
  transition: transform 0.3s cubic-bezier(0.2, 0, 0, 1), opacity 0.2s cubic-bezier(0.2, 0, 0, 1);
}
.sht-panel[data-side="bottom"] { left: 0; right: 0; bottom: 0; height: var(--sht-size, 56%); border-radius: var(--sheet-radius, 16px) var(--sheet-radius, 16px) 0 0; transform: translateY(103%); }
.sht-panel[data-side="left"] { left: 0; top: 0; bottom: 0; width: var(--sht-size, 42%); border-radius: 0 var(--sheet-radius, 16px) var(--sheet-radius, 16px) 0; transform: translateX(-103%); }
.sht-panel[data-side="right"] { right: 0; top: 0; bottom: 0; width: var(--sht-size, 42%); border-radius: var(--sheet-radius, 16px) 0 0 var(--sheet-radius, 16px); transform: translateX(103%); }
.sht-panel[data-side="center"] { left: 50%; top: 50%; width: min(340px, 76%); max-height: 72%; border-radius: var(--sheet-radius, 16px); transform: translate(-50%, -46%); opacity: 0; }
.sht-panel[data-side="bottom"].is-open,
.sht-panel[data-side="left"].is-open,
.sht-panel[data-side="right"].is-open { transform: translate(0, 0); }
.sht-panel[data-side="center"].is-open { transform: translate(-50%, -50%); opacity: 1; }
.sht-handle {
  position: relative; border: 0; background: transparent; padding: 0; color: inherit;
  cursor: grab; touch-action: none; /* 拖拽把手期间不触发滚动 */
  display: flex; align-items: center; justify-content: center;
}
.sht-handle:active { cursor: grabbing; }
.sht-handle:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: -2px; border-radius: 8px; }
.sht-panel[data-side="bottom"] .sht-handle { height: 44px; } /* 触屏目标 ≥44px */
.sht-panel[data-side="bottom"] .sht-grip { width: 56px; height: 4px; border-radius: 2px; background: color-mix(in srgb, currentColor 32%, transparent); }
.sht-panel[data-side="right"] .sht-handle { position: absolute; left: 0; top: 50%; margin-top: -44px; width: 44px; height: 88px; }
.sht-panel[data-side="left"] .sht-handle { position: absolute; right: 0; top: 50%; margin-top: -44px; width: 44px; height: 88px; }
.sht-panel[data-side="left"] .sht-grip,
.sht-panel[data-side="right"] .sht-grip { width: 4px; height: 44px; border-radius: 2px; background: color-mix(in srgb, currentColor 32%, transparent); }
.sht-head {
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  padding: 8px 8px 8px 20px;
  border-bottom: 1px solid color-mix(in srgb, currentColor 12%, transparent);
}
.sht-head h3 { margin: 0; font-size: 14px; font-weight: 600; }
.sht-x {
  width: 44px; height: 44px; border: 0; background: transparent; border-radius: 10px;
  font-size: 18px; cursor: pointer; color: inherit; opacity: 0.6;
}
.sht-x:hover { opacity: 1; }
.sht-x:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: 2px; }
.sht-body { flex: 1; overflow: auto; padding: 12px 18px 16px; font-size: 12.5px; line-height: 1.7; }
.sht-body p { margin: 0 0 9px; }
/* 减动效:过渡直达终态;拖拽不跟手,位移由 role=status 读数播报 */
@media (prefers-reduced-motion: reduce) {
  .sht-panel, .sht-mask { transition: none; }
}
`,T={collapsed:32,half:56,full:86},P={collapsed:30,half:42,full:54},R={center:"dialog 对照(居中锚)/ dialog contrast (centered)",bottom:"sheet(底部锚)/ sheet (bottom)",left:"drawer / side sheet(左锚)/ left-anchored",right:"drawer / side sheet(右锚)/ right-anchored"};function me({entryId:w,schema:k}){const l=oe(w,k),m=()=>({side:l.get("side"),dismissMode:l.get("dismissMode"),detent:l.get("detent"),overlayDim:l.get("overlayDim")}),[L,j]=o.useState(m),[a,D]=o.useState(!0),[E,H]=o.useState(!1),[K,X]=o.useState(["演示就绪 · 面板默认打开(切换形态/档位/遮罩档观察轴差)","Ready · panel open by default (switch form / detent / dismiss mode to see the axis differences)"]),[b,g]=o.useState(null),[x,f]=o.useState(null),$=o.useRef(null),v=o.useRef(null),p=o.useRef(null),C=o.useRef(!1),{side:r,dismissMode:n,detent:d,overlayDim:z}=L;o.useEffect(()=>{const e=l.subscribe(()=>j(m()));return j(m()),e},[l]),o.useEffect(()=>{const e=window.matchMedia("(prefers-reduced-motion: reduce)"),s=()=>H(e.matches);return s(),e.addEventListener("change",s),()=>e.removeEventListener("change",s)},[]);const h=e=>X(s=>[e,...s].slice(0,3)),c=e=>{D(!1),h(e),$.current?.focus()};o.useEffect(()=>{if(!C.current){C.current=!0;return}a&&v.current?.focus()},[a]),o.useEffect(()=>{if(!a)return;const e=s=>{s.key==="Escape"&&(s.preventDefault(),c(n==="modal"?"Esc → 下滑手势的键盘等价 → 关闭 / Esc → swipe-down equivalent → closed":"Esc → 轻关 light dismiss → 关闭 / closed"))};return document.addEventListener("keydown",e),()=>document.removeEventListener("keydown",e)},[a,n]);const _=e=>{if(!a||e.key!=="Tab"||n!=="modal")return;const s=v.current;if(!s)return;const i=Array.from(s.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')).filter(ae=>!ae.hasAttribute("disabled"));if(i.length===0){e.preventDefault();return}const S=i[0],O=i[i.length-1],y=document.activeElement;e.shiftKey&&(y===S||y===s)?(e.preventDefault(),O.focus()):!e.shiftKey&&y===O&&(e.preventDefault(),S.focus())},A=()=>{n==="dismissible"?c("点遮罩 → light dismiss 轻关 → 关闭 / scrim tap → light-dismissed"):h("点遮罩 → 忽略(dismissMode=modal 需确认)/ scrim tap ignored (modal)")},I=()=>{a?c("按钮 → 显式取消 → 关闭 / button → explicit cancel → closed"):(D(!0),h(`打开:${R[r]} / open: ${R[r]}`))},Y=()=>{const e=n==="modal"?"dismissible":"modal";l.set("dismissMode",e)},M=(e,s)=>r==="bottom"?s:r==="right"?e:-e,B=e=>{!a||r==="center"||(e.currentTarget.setPointerCapture(e.pointerId),p.current={x:e.clientX,y:e.clientY})},q=e=>{const s=p.current;if(!s||!a)return;const i=Math.max(0,M(e.clientX-s.x,e.clientY-s.y));g(i),E||f(i)},V=e=>{const s=p.current;if(p.current=null,!s||!a)return;const i=Math.max(0,M(e.clientX-s.x,e.clientY-s.y));g(null),f(null),i>=u?c(`把手下滑 ${Math.round(i)}px ≥ 阈值 ${u}px → 判定关闭(终态)/ swipe ${Math.round(i)}px ≥ ${u}px → dismissed`):h(`把手下滑 ${Math.round(i)}px < 阈值 ${u}px → 回弹终态 / below threshold → restored`)},F=()=>{p.current=null,g(null),f(null),a&&h("拖拽被打断 → 回弹终态 / drag cancelled → restored")},U=e=>{e.key!=="Enter"&&e.key!==" "||(e.preventDefault(),c("把手激活 → 模拟下滑手势 → 关闭(键盘等价)/ handle activated → simulated swipe → closed"))},N=n==="modal"?z:Math.round(z*.4*100)/100,J=r==="center"?"矩阵 overlay ①-③-②(dialog 全模态对照格)":r==="bottom"&&n==="dismissible"?"矩阵 overlay ③-③-①(bottom sheet dismissible)":r==="bottom"?"矩阵 overlay ③-③-②(sheet 本格)":n==="dismissible"?"矩阵 overlay ③-③-② 同格 · O3① 轻关档":"矩阵 overlay ③-③-②(drawer / side sheet 同格)",G=r==="center"?"O1① 全模态 · O2③ 视口居中锚 · O3② 需确认":`O1③ 半模态 · ${r==="bottom"?"O2③ 视口底锚":"O2③ 视口侧锚"} · ${n==="modal"?"O3② 需确认":"O3① 暂驻轻关"}`,Q=n==="modal"?"点遮罩无效 / taps ignored":"点遮罩即关 / tap to close",W=a?`遮罩 α=${N.toFixed(2)} · ${Q}`:"面板关闭 · 遮罩收起 / closed · scrim down",Z=a?`关闭通道:${r==="center"?"无滑动通道 / no swipe channel":r==="bottom"?"横把手下滑 / horizontal handle":"内缘把手下滑 / inner handle"} · Esc · 按钮${n==="dismissible"?" · 遮罩":" · 遮罩✗"}`:"关闭通道待面板打开 / channels await open panel",ee=r==="center"?"detent 不适用(dialog 自适应)/ n/a (dialog auto-sizes)":r==="bottom"?`档位 ${d} → 高 ${T[d]}%(演示值)`:`档位 ${d} → 宽 ${P[d]}%(演示值)`,te=r==="bottom"?{"--sht-size":`${T[d]}%`}:r==="center"?void 0:{"--sht-size":`${P[d]}%`},se={"--sht-mask-alpha":String(N)},re=a&&x!==null&&r!=="center"?{transform:r==="bottom"?`translateY(${x}px)`:r==="right"?`translateX(${x}px)`:`translateX(${-x}px)`,transition:"none"}:void 0;return t.jsxs(ne,{entryId:w,schema:k,children:[t.jsxs("div",{className:"sht-stage",children:[t.jsx("div",{className:"sht-page","aria-hidden":"true",children:Array.from({length:14},(e,s)=>t.jsx("div",{className:"sln"},s))}),t.jsxs("div",{className:"sht-readout",role:"group",tabIndex:0,"aria-label":"读数条 Readouts",children:[t.jsx("span",{className:"sht-badge","data-matrix":"true",children:J}),t.jsx("span",{className:"sht-badge",children:G}),t.jsx("span",{className:"sht-badge",children:W}),t.jsx("span",{className:"sht-badge",children:Z}),t.jsx("span",{className:"sht-badge",children:ee}),t.jsx("span",{className:"sht-badge","data-live":b!==null?"true":void 0,children:b!==null?`拖拽位移 ${Math.round(b)}px / 阈值 ${u}px`:"把手:拖拽或 Enter/空格模拟下滑 / handle: drag or Enter/Space to simulate swipe"}),E&&t.jsx("p",{className:"sht-rm",children:"减动效生效:过渡直达终态,拖拽位移以本读数播报 / reduced-motion: instant final states; drag distance is reported here."}),t.jsx("div",{className:"sht-log",role:"status","aria-live":"polite",children:K.map((e,s)=>t.jsx("span",{style:{display:"block"},children:e},`${s}-${e.slice(0,10)}`))})]}),t.jsxs("div",{className:"sht-controls",role:"group","aria-label":"演示控制 Demo controls",children:[t.jsx("button",{ref:$,type:"button",onClick:I,children:a?"关闭面板 Close":"打开面板 Open"}),t.jsx("button",{type:"button","aria-pressed":r==="center",onClick:()=>l.set("side","center"),children:"dialog 形态"}),t.jsx("button",{type:"button","aria-pressed":r==="bottom",onClick:()=>l.set("side","bottom"),children:"sheet 形态"}),t.jsx("button",{type:"button","aria-pressed":r==="left"||r==="right",onClick:()=>l.set("side","right"),children:"drawer 形态"}),t.jsx("button",{type:"button","aria-pressed":n==="dismissible",onClick:Y,children:n==="modal"?"切轻关 dismissible":"切需确认 modal"})]}),t.jsx("div",{className:a?"sht-mask is-on":"sht-mask",style:se,onClick:A,"aria-hidden":"true"}),t.jsxs("div",{ref:v,className:a?"sht-panel is-open":"sht-panel","data-side":r,style:{...te,...re},role:"dialog","aria-modal":a?"true":"false","aria-labelledby":"sht-title","aria-hidden":!a,inert:!a,tabIndex:a?-1:void 0,onKeyDown:_,children:[r!=="center"&&t.jsx("button",{type:"button",className:"sht-handle","aria-label":"下滑关闭把手:拖拽、或回车/空格模拟下滑 / swipe-down handle: drag, or Enter/Space to simulate",onPointerDown:B,onPointerMove:q,onPointerUp:V,onPointerCancel:F,onKeyDown:U,children:t.jsx("span",{className:"sht-grip","aria-hidden":"true"})}),t.jsxs("div",{className:"sht-head",children:[t.jsx("h3",{id:"sht-title",children:"同一内容 Shared content"}),t.jsx("button",{type:"button",className:"sht-x","aria-label":"关闭 Close",onClick:()=>c("按钮 → 显式取消 → 关闭 / button → explicit cancel → closed"),children:"×"})]}),t.jsxs("div",{className:"sht-body",role:"group",tabIndex:0,"aria-label":"面板内容(可滚动) Sheet body",children:[t.jsx("p",{children:"这块内容在 dialog / sheet / drawer 三种形态间完全复用:只换锚定、遮罩与关闭通道, 不换 DOM。"}),t.jsx("p",{children:"The same content re-anchors across dialog / sheet / drawer — anchoring, scrim and close channels change, the DOM does not."})]})]})]}),t.jsx("style",{children:ie})]})}export{me as default};
