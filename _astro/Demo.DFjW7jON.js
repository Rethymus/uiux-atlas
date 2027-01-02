import{j as o}from"./jsx-runtime.D_zvdyIk.js";import{r as s}from"./index.DLkBFFtG.js";import{g as ve}from"./color.wuk2HjYX.js";import{D as be}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";function ee(v){return v==="top"?"bottom":v==="bottom"?"top":v==="left"?"right":"left"}function we(v){const[A,x="center"]=v.split("-");return[A,x]}const ye=`
.pp-stage {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 16px;
}
/* 主行:场地 + 读数面板并排(V26:控件行 / 提示行各自占一行文档流,不再绝对定位叠印) */
.pp-main {
  display: flex;
  gap: 12px;
  flex: 1 1 auto;
  min-height: 0;
}
.pp-field {
  position: relative;
  flex: 1 1 300px;
  min-height: 0;
  border: 1px dashed color-mix(in srgb, currentColor 30%, transparent);
  border-radius: 14px;
  overflow: hidden;
  background: color-mix(in srgb, currentColor 4%, transparent);
}
.pp-anchor { position: absolute; z-index: 6; }
/* 中心锚点下移到 78%:默认 top 方位下 215px 高的气泡完整落在触发器上方,不再钳制叠印 */
.pp-field[data-spot="center"] .pp-anchor { left: 50%; top: 78%; transform: translate(-50%, -50%); }
.pp-field[data-spot="corner-tl"] .pp-anchor { left: 18px; top: 18px; }
.pp-field[data-spot="corner-br"] .pp-anchor { right: 18px; bottom: 18px; }
.pp-trigger {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  padding: 10px 18px;
  border: 1px solid var(--border, #ccc);
  border-radius: 12px;
  background: var(--bg-elev, #fff);
  color: var(--text, #111);
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
.pp-trigger:hover { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.pp-trigger:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: 2px; }
.pp-trigger[aria-expanded="true"] {
  background: color-mix(in srgb, var(--accent, #6750a4) 16%, transparent);
  border-color: var(--accent, #6750a4);
  color: var(--accent-strong, #4b74d8); /* 浅色主题 accent 对 16% 淡底仅 3.41:1,用加深档(V26) */
}
/* 短说明层:纯 CSS 驱动(JS 失效仍在);popover 打开时由 data-open 退场 */
.pp-tip {
  position: absolute;
  bottom: calc(100% + 8px);
  left: 50%;
  transform: translateX(-50%);
  max-width: 220px;
  padding: 5px 10px;
  border-radius: 8px;
  background: color-mix(in srgb, var(--text, #111) 92%, transparent);
  color: var(--bg, #fff);
  font-size: 11.5px;
  line-height: 1.45;
  white-space: nowrap;
  opacity: 0;
  visibility: hidden;
  transition: opacity 120ms ease, visibility 120ms;
  pointer-events: none;
  z-index: 4;
}
.pp-anchor:hover .pp-tip,
.pp-anchor:focus-within .pp-tip { opacity: 1; visibility: visible; }
.pp-stage[data-open="true"] .pp-tip { opacity: 0; visibility: hidden; transition: none; }
/* 富内容浮层:绝对定位 + JS 测量(top/left 由状态写入) */
.pp-pop {
  position: absolute;
  z-index: 5;
  width: var(--pop-width, 260px);
  border: 1px solid var(--border, #ccc);
  border-radius: 12px;
  background: var(--bg-elev, #fff);
  color: var(--text, #111);
  box-shadow: 0 6px 24px color-mix(in srgb, currentColor 16%, transparent);
  opacity: 0;
  visibility: hidden;
  transform: scale(0.96);
  transition: opacity 140ms ease-out, transform 140ms ease-out, visibility 140ms;
  pointer-events: none;
}
.pp-pop[data-open="true"] {
  opacity: 1;
  visibility: visible;
  transform: none;
  pointer-events: auto;
}
.pp-pop-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 14px 0;
}
.pp-pop-head strong { font-size: 13px; }
.pp-pop-head em { font-style: normal; font-size: 10.5px; color: var(--text-faint, #666); }
.pp-pop-body { margin: 6px 14px 8px; font-size: 12px; line-height: 1.6; }
.pp-pop-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 14px 8px;
  padding: 8px 10px;
  border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  border-radius: 8px;
  font-size: 12px;
  cursor: pointer;
  min-height: 44px;
}
.pp-pop-row input { accent-color: var(--accent, #6750a4); }
.pp-pop-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 0 14px 12px;
}
.pp-pop-actions button,
.pp-controls button {
  min-height: 44px;
  min-width: 44px;
  border: 1px solid var(--border, #ccc);
  border-radius: 999px;
  background: var(--bg-elev, #fff);
  color: var(--text, #111);
  font: inherit;
  font-size: 12px;
  padding: 8px 14px;
  cursor: pointer;
}
.pp-pop-actions button:focus-visible,
.pp-controls button:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: 2px; }
.pp-pop-actions button:hover,
.pp-controls button:hover { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.pp-controls button[aria-pressed="true"] {
  background: color-mix(in srgb, var(--accent, #6750a4) 18%, transparent);
  border-color: var(--accent, #6750a4);
  color: var(--accent-strong, #4b74d8); /* 浅色主题 accent 对 18% 淡底仅 3.56:1,用加深档(V26) */
  font-weight: 600;
}
.pp-arrow {
  position: absolute;
  width: 10px;
  height: 10px;
  background: var(--bg-elev, #fff);
  transform: rotate(45deg);
  z-index: -1;
}
.pp-panel {
  flex: 1 1 210px;
  min-width: 200px;
  max-width: 320px;
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 12px;
  overflow: auto;
  min-height: 0;
}
.pp-badge {
  align-self: flex-start;
  padding: 1px 7px;
  border-radius: 999px;
  font-size: 10.5px;
  line-height: 1.35;
  font-weight: 600;
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
}
.pp-badge[data-ok="true"] { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.pp-badge[data-ok="false"] { border-color: #d64545; color: #d64545; }
.pp-status { margin: 0; min-height: 15px; font-size: 11px; color: var(--text-faint, #666); }
.pp-vs {
  border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  border-radius: 10px;
  padding: 6px 9px;
  font-size: 10.5px;
  line-height: 1.5;
}
.pp-vs strong { font-size: 10.5px; }
.pp-vs dl { margin: 3px 0 0; display: grid; grid-template-columns: 58px 1fr; gap: 1px 8px; }
.pp-vs dt { color: var(--text-faint, #666); }
.pp-vs dd { margin: 0; }
.pp-vs .vs-tip { color: var(--text-faint, #666); }
.pp-vs .vs-pop { color: var(--accent, #6750a4); font-weight: 600; }
/* 控件行:文档流自带一行(可换行),不再绝对定位压住读数芯片 */
.pp-controls {
  flex: none;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.pp-hint { margin: 0; flex: none; font-size: 10.5px; line-height: 1.45; opacity: 0.72; }
/* V27 窄屏档:舞台改文档流随内容长高(单栏档舞台只有 320 高:场地被压成一条、气泡放不下、读数与提示被裁);
   场地拿到整行宽度并保住桌面档的高度,气泡与触发器的相对位置不变 */
@media (max-width: 900px) {
  .pp-stage { position: static; width: 100%; }
  .pp-main { flex: none; }
  .pp-field { min-height: 350px; }
}
/* 手机档:并排放不下 → 读数面板挪到场地下方;气泡宽度不超过场地(变窄后折行更多,场地再高一些) */
@media (max-width: 640px) {
  .pp-stage { padding: 0; }
  .pp-main { flex-direction: column; }
  .pp-panel { flex: none; min-width: 0; max-width: none; }
  .pp-field { min-height: 390px; }
  .pp-pop { width: min(var(--pop-width, 260px), calc(100% - 16px)); }
}
@media (prefers-reduced-motion: reduce) {
  .pp-pop, .pp-tip { transition: none; }
}
`;function Ne({entryId:v,schema:A}){const x=ve(v,A),T=()=>({trigger:x.get("trigger"),placement:x.get("placement"),showArrow:x.get("showArrow"),lightDismiss:x.get("lightDismiss"),offset:x.get("offset"),width:x.get("width")}),[te,W]=s.useState(T);s.useEffect(()=>{const e=x.subscribe(()=>W(T()));return W(T()),e},[x]);const{trigger:L,placement:F,showArrow:oe,lightDismiss:S,offset:b,width:re}=te,q=s.useRef(null),j=s.useRef(null),C=s.useRef(null),[a,Y]=s.useState(!0),[O,ne]=s.useState("center"),[ie,G]=s.useState("—"),[se,I]=s.useState(!1),[Q,pe]=s.useState(!1),[ae,ce]=s.useState(!1);s.useEffect(()=>{const e=window.matchMedia("(prefers-reduced-motion: reduce)"),t=()=>ce(e.matches);return t(),e.addEventListener("change",t),()=>e.removeEventListener("change",t)},[]);const w=e=>{Y(t=>t&&!1),G(e)},V=()=>{Y(!0),G("—")},[n,le]=s.useState(null),U=()=>{const e=q.current,t=j.current,r=C.current;if(!e||!t||!r)return;const i=e.getBoundingClientRect(),d=t.getBoundingClientRect(),p=r.offsetWidth,h=r.offsetHeight;if(p<8||h<8)return;const E=d.left-i.left,k=d.top-i.top,B=E+d.width,M=k+d.height,J=E+d.width/2,X=k+d.height/2,K={top:k,bottom:i.height-M,left:E,right:i.width-B},xe=u=>(u==="top"||u==="bottom"?b+h:b+p)+2,[he,me]=we(F);let m=he,_=!1;if(K[m]<xe(m)){const u=ee(m);K[u]>K[m]&&(m=u,_=!0)}let f=me,c,l,R=!1,g=!1;if(m==="top"||m==="bottom"){l=m==="top"?k-b-h:M+b,c=f==="start"?E:f==="end"?B-p:J-p/2;const u=2,y=i.width-p-2;f==="start"&&c>y&&J>=i.width/2?(f="end",R=!0,c=B-p):f==="end"&&c<u&&J<i.width/2&&(f="start",R=!0,c=E),c<u?(c=u,g=!0):c>y&&(c=y,g=!0);const z=2,$=i.height-h-2;l<z?(l=z,g=!0):l>$&&(l=$,g=!0)}else{c=m==="left"?E-b-p:B+b,l=f==="start"?k:f==="end"?M-h:X-h/2;const u=2,y=i.height-h-2;f==="start"&&l>y&&X>=i.height/2?(f="end",R=!0,l=M-h):f==="end"&&l<u&&X<i.height/2&&(f="start",R=!0,l=k),l<u?(l=u,g=!0):l>y&&(l=y,g=!0);const z=2,$=i.width-p-2;c<z?(c=z,g=!0):c>$&&(c=$,g=!0)}const ge=c>=0&&l>=0&&c+p<=i.width+1&&l+h<=i.height+1;le({top:l,left:c,side:m,align:f,w:p,h,flipSide:_,flipAlign:R,clamped:g,inBounds:ge})},N=s.useRef(U);N.current=U;const H=s.useRef(null);s.useLayoutEffect(()=>{if(!a)return;N.current();const e=requestAnimationFrame(()=>{const t=requestAnimationFrame(()=>N.current());H.current=()=>cancelAnimationFrame(t)});return()=>{cancelAnimationFrame(e),H.current?.(),H.current=null}},[a,F,b,re,O]),s.useEffect(()=>{if(!a)return;const e=()=>N.current();return window.addEventListener("resize",e),()=>window.removeEventListener("resize",e)},[a]),s.useEffect(()=>{if(!a||typeof ResizeObserver>"u")return;const e=q.current,t=j.current,r=C.current;if(!e||!t||!r)return;const i=new ResizeObserver(()=>N.current());return i.observe(e),i.observe(t),i.observe(r),()=>i.disconnect()},[a]);const D=S==="on"||S==="outside-click",P=S==="on"||S==="esc";s.useEffect(()=>{if(!a||!D)return;const e=t=>{const r=t.target;r&&(C.current?.contains(r)||j.current?.contains(r))||w("点外关闭 outside-click")};return document.addEventListener("pointerdown",e),()=>document.removeEventListener("pointerdown",e)},[a,D]),s.useEffect(()=>{if(!a||!P)return;const e=t=>{t.key==="Escape"&&w("Esc 键 Esc key")};return document.addEventListener("keydown",e),()=>document.removeEventListener("keydown",e)},[a,P]),s.useEffect(()=>{if(L!=="hover")return;const e=j.current,t=C.current;if(!e||!t)return;let r=null;const i=()=>{r!==null&&window.clearTimeout(r),r=null},d=()=>{i(),r=window.setTimeout(()=>{r=null,V()},100)},p=()=>{i(),r=window.setTimeout(()=>w("hover 移出 pointer leave"),160)};return e.addEventListener("pointerenter",d),e.addEventListener("pointerleave",p),t.addEventListener("pointerenter",d),t.addEventListener("pointerleave",p),()=>{i(),e.removeEventListener("pointerenter",d),e.removeEventListener("pointerleave",p),t.removeEventListener("pointerenter",d),t.removeEventListener("pointerleave",p)}},[L]),s.useEffect(()=>{const e=j.current;if(!e)return;const t=()=>I(!0),r=()=>I(!1);return e.addEventListener("pointerenter",t),e.addEventListener("pointerleave",r),e.addEventListener("focusin",t),e.addEventListener("focusout",r),()=>{e.removeEventListener("pointerenter",t),e.removeEventListener("pointerleave",r),e.removeEventListener("focusin",t),e.removeEventListener("focusout",r)}},[]);const de=()=>{L!=="manual"&&(a?w("再点触发器 toggle"):V())},Z=(()=>{if(oe!=="on"||!n)return null;const e=ee(n.side),t={},r=e==="top"||e==="bottom"?"x":"y",i=r==="x"?n.w:n.h,d=n.align==="start"?14:n.align==="end"?i-24:i/2-5,p=Math.min(Math.max(d,8),i-18);return e==="bottom"?(t.bottom=-5,t.borderRight="1px solid var(--border, #ccc)",t.borderBottom="1px solid var(--border, #ccc)",r==="x"&&(t.left=p)):e==="top"?(t.top=-5,t.borderLeft="1px solid var(--border, #ccc)",t.borderTop="1px solid var(--border, #ccc)",r==="x"&&(t.left=p)):e==="right"?(t.right=-5,t.borderTop="1px solid var(--border, #ccc)",t.borderRight="1px solid var(--border, #ccc)",r==="y"&&(t.top=p)):(t.left=-5,t.borderLeft="1px solid var(--border, #ccc)",t.borderBottom="1px solid var(--border, #ccc)",r==="y"&&(t.top=p)),t})(),fe=`轻关闭 点外 ${D?"✓":"✗ 已禁用"} · Esc ${P?"✓":"✗ 已禁用"}`,ue=a?"退场(popover 在场)":se?"显示中":"待悬停 hover";return o.jsxs(be,{entryId:v,schema:A,children:[o.jsxs("div",{className:"pp-stage","data-open":a?"true":"false",children:[o.jsxs("div",{className:"pp-main",children:[o.jsxs("div",{className:"pp-field","data-spot":O,ref:q,children:[o.jsxs("span",{className:"pp-anchor",ref:j,children:[o.jsx("button",{type:"button",className:"pp-trigger","aria-haspopup":"dialog","aria-expanded":a,"aria-describedby":"pp-tip",onClick:de,children:"个人资料 Profile"}),o.jsx("span",{className:"pp-tip",id:"pp-tip",role:"tooltip",children:"快捷键 P · 打开资料面板 / Press P to open"})]}),o.jsxs("div",{className:"pp-pop",ref:C,"data-open":a?"true":"false",role:"dialog","aria-modal":"false","aria-labelledby":"pp-pop-title",style:n?{top:n.top,left:n.left}:void 0,children:[o.jsxs("div",{className:"pp-pop-head",children:[o.jsx("strong",{id:"pp-pop-title",children:"个人资料 Profile"}),o.jsx("em",{children:"气泡卡 popover"})]}),o.jsx("p",{className:"pp-pop-body",children:"富内容与真实控件都在这一层。Rich content and real controls live in this layer."}),o.jsxs("label",{className:"pp-pop-row",children:[o.jsx("input",{type:"checkbox",checked:Q,onChange:e=>pe(e.target.checked)}),"免打扰模式 Do not disturb"]}),o.jsxs("div",{className:"pp-pop-actions",children:[o.jsx("button",{type:"button",onClick:()=>w("显式动作 explicit action"),children:"关闭 Close"}),o.jsxs("button",{type:"button",onClick:()=>{w("显式动作 explicit action")},children:["保存 Save",Q?" · DND":""]})]}),Z&&o.jsx("span",{className:"pp-arrow","aria-hidden":"true",style:Z})]})]}),o.jsxs("div",{className:"pp-panel",role:"group",tabIndex:0,"aria-label":"读数条 Readouts",children:[o.jsxs("span",{className:"pp-badge","data-ok":a?"true":void 0,children:[a?"浮层打开 open":"浮层关闭 closed"," · trigger=",L]}),o.jsx("span",{className:"pp-badge","data-ok":n?String(n.inBounds):void 0,children:n?`方位 ${F} → 实际 ${n.side}-${n.align}${n.flipSide?" · flip 主轴":""}${n.flipAlign?" · flip 侧轴":""}${n.clamped?" · 钳制":""} · offset=${b}px${n.clamped?"(被钳制吸收)":""}`:"方位判定待打开后采样…"}),o.jsx("span",{className:"pp-badge","data-ok":n?String(n.inBounds):void 0,children:n&&n.inBounds?`实际位置在容器界内 ✓ top ${n.top.toFixed(0)}px · left ${n.left.toFixed(0)}px · ${n.w}×${n.h}`:n?"实际位置越界 ✗":"坐标待采样…"}),o.jsx("span",{className:"pp-badge","data-ok":P&&D?"true":"false",children:fe}),o.jsxs("span",{className:"pp-badge",children:["短说明 tooltip:",ue]}),o.jsxs("span",{className:"pp-badge",children:["RM ",ae?"生效:立即显隐(状态变化可见)":"未生效:140ms 过渡"]}),o.jsxs("p",{className:"pp-status",role:"status",children:["上次关闭:",ie]}),o.jsxs("div",{className:"pp-vs","aria-label":"tooltip 与 popover 划界对照 Tooltip vs popover boundary",children:[o.jsx("strong",{children:"同触发器两层 · Two layers, one trigger"}),o.jsxs("dl",{children:[o.jsx("dt",{className:"vs-tip",children:"tooltip"}),o.jsx("dd",{children:"hover/focus · 纯文本短句 · 移出即消 · 不承载必读信息"}),o.jsx("dt",{className:"vs-pop",children:"popover"}),o.jsx("dd",{children:"click/manual · 富内容 + 真实控件 · 点外/Esc 轻关闭(可禁) · 必读信息仍需页面载体"})]})]})]})]}),o.jsxs("div",{className:"pp-controls",role:"group","aria-label":"演示控制 Demo controls",children:[["hover","click","manual"].map(e=>o.jsx("button",{type:"button","aria-pressed":L===e,onClick:()=>x.set("trigger",e),children:e==="hover"?"悬停 hover":e==="click"?"点击 click":"命令 manual"},e)),[["on","点外+Esc"],["outside-click","仅点外"],["esc","仅 Esc"]].map(([e,t])=>o.jsx("button",{type:"button","aria-pressed":S===e,onClick:()=>x.set("lightDismiss",e),children:t},e)),[["center","触发器·中心"],["corner-tl","触发器·左上"],["corner-br","触发器·右下"]].map(([e,t])=>o.jsx("button",{type:"button","aria-pressed":O===e,onClick:()=>ne(e),children:t},e)),o.jsx("button",{type:"button",onClick:V,children:"open()"}),o.jsx("button",{type:"button",onClick:()=>w("close() 命令"),children:"close()"})]}),o.jsxs("p",{className:"pp-hint",children:["同一触发器:悬停出短说明(纯 CSS,popover 在场时退场),点击出富内容;翻转 = 主轴放不下换对侧 → 侧轴越界换对齐 → 钳制;禁掉轻关闭即走向 popconfirm / teaching popover 形态(②-①-②),显式关闭钮成为唯一出口。",o.jsx("br",{}),"One trigger: hover shows the short note (pure CSS, retiring while the popover is open), click opens the rich card; flip = opposite side on main-axis overflow, then opposite alignment on cross-axis overflow, then clamp; disabling light dismiss walks into the popconfirm / teaching-popover shape (②-①-②), where the explicit close button is the only exit."]})]}),o.jsx("style",{children:ye})]})}export{Ne as default};
