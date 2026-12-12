import{j as o}from"./jsx-runtime.D_zvdyIk.js";import{r as s}from"./index.DLkBFFtG.js";import{g as ve}from"./shareLink.qrLZzbKf.js";import{D as be}from"./DemoStage.Cw_spzkB.js";function ee(v){return v==="top"?"bottom":v==="bottom"?"top":v==="left"?"right":"left"}function we(v){const[R,x="center"]=v.split("-");return[R,x]}const ye=`
.pp-stage {
  position: absolute;
  inset: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 14px 16px;
}
.pp-field {
  position: relative;
  flex: 1 1 300px;
  min-height: 360px;
  border: 1px dashed color-mix(in srgb, currentColor 30%, transparent);
  border-radius: 14px;
  overflow: hidden;
  background: color-mix(in srgb, currentColor 4%, transparent);
}
.pp-anchor { position: absolute; z-index: 6; }
.pp-field[data-spot="center"] .pp-anchor { left: 50%; top: 50%; transform: translate(-50%, -50%); }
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
  color: var(--accent, #6750a4);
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
  color: var(--accent, #6750a4);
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
  gap: 6px;
  font-size: 12px;
  overflow: auto;
}
.pp-badge {
  align-self: flex-start;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
}
.pp-badge[data-ok="true"] { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.pp-badge[data-ok="false"] { border-color: #d64545; color: #d64545; }
.pp-status { margin: 0; min-height: 17px; font-size: 11.5px; color: var(--text-faint, #666); }
.pp-vs {
  border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  border-radius: 10px;
  padding: 8px 10px;
  font-size: 11px;
  line-height: 1.65;
}
.pp-vs strong { font-size: 11px; }
.pp-vs dl { margin: 4px 0 0; display: grid; grid-template-columns: 58px 1fr; gap: 1px 8px; }
.pp-vs dt { color: var(--text-faint, #666); }
.pp-vs dd { margin: 0; }
.pp-vs .vs-tip { color: var(--text-faint, #666); }
.pp-vs .vs-pop { color: var(--accent, #6750a4); font-weight: 600; }
.pp-controls {
  position: absolute;
  right: 12px;
  top: 12px;
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 4px;
  max-width: 62%;
  z-index: 7;
}
.pp-hint { margin: 0; font-size: 11.5px; line-height: 1.6; opacity: 0.72; }
@media (prefers-reduced-motion: reduce) {
  .pp-pop, .pp-tip { transition: none; }
}
`;function Se({entryId:v,schema:R}){const x=ve(v,R),T=()=>({trigger:x.get("trigger"),placement:x.get("placement"),showArrow:x.get("showArrow"),lightDismiss:x.get("lightDismiss"),offset:x.get("offset"),width:x.get("width")}),[te,W]=s.useState(T);s.useEffect(()=>{const e=x.subscribe(()=>W(T()));return W(T()),e},[x]);const{trigger:k,placement:F,showArrow:oe,lightDismiss:L,offset:b,width:re}=te,Y=s.useRef(null),S=s.useRef(null),$=s.useRef(null),[l,G]=s.useState(!0),[q,ne]=s.useState("center"),[ie,Q]=s.useState("—"),[se,U]=s.useState(!1),[V,pe]=s.useState(!1),[ae,ce]=s.useState(!1);s.useEffect(()=>{const e=window.matchMedia("(prefers-reduced-motion: reduce)"),t=()=>ce(e.matches);return t(),e.addEventListener("change",t),()=>e.removeEventListener("change",t)},[]);const w=e=>{G(t=>t&&!1),Q(e)},H=()=>{G(!0),Q("—")},[r,le]=s.useState(null),Z=()=>{const e=Y.current,t=S.current,n=$.current;if(!e||!t||!n)return;const i=e.getBoundingClientRect(),d=t.getBoundingClientRect(),p=n.offsetWidth,h=n.offsetHeight;if(p<8||h<8)return;const j=d.left-i.left,E=d.top-i.top,B=j+d.width,M=E+d.height,O=j+d.width/2,X=E+d.height/2,K={top:E,bottom:i.height-M,left:j,right:i.width-B},xe=f=>(f==="top"||f==="bottom"?b+h:b+p)+2,[he,ge]=we(F);let g=he,I=!1;if(K[g]<xe(g)){const f=ee(g);K[f]>K[g]&&(g=f,I=!0)}let u=ge,a,c,C=!1,m=!1;if(g==="top"||g==="bottom"){c=g==="top"?E-b-h:M+b,a=u==="start"?j:u==="end"?B-p:O-p/2;const f=2,y=i.width-p-2;u==="start"&&a>y&&O>=i.width/2?(u="end",C=!0,a=B-p):u==="end"&&a<f&&O<i.width/2&&(u="start",C=!0,a=j),a<f?(a=f,m=!0):a>y&&(a=y,m=!0);const N=2,z=i.height-h-2;c<N?(c=N,m=!0):c>z&&(c=z,m=!0)}else{a=g==="left"?j-b-p:B+b,c=u==="start"?E:u==="end"?M-h:X-h/2;const f=2,y=i.height-h-2;u==="start"&&c>y&&X>=i.height/2?(u="end",C=!0,c=M-h):u==="end"&&c<f&&X<i.height/2&&(u="start",C=!0,c=E),c<f?(c=f,m=!0):c>y&&(c=y,m=!0);const N=2,z=i.width-p-2;a<N?(a=N,m=!0):a>z&&(a=z,m=!0)}const me=a>=0&&c>=0&&a+p<=i.width+1&&c+h<=i.height+1;le({top:c,left:a,side:g,align:u,w:p,h,flipSide:I,flipAlign:C,clamped:m,inBounds:me})},A=s.useRef(Z);A.current=Z;const J=s.useRef(null);s.useLayoutEffect(()=>{if(!l)return;A.current();const e=requestAnimationFrame(()=>{const t=requestAnimationFrame(()=>A.current());J.current=()=>cancelAnimationFrame(t)});return()=>{cancelAnimationFrame(e),J.current?.(),J.current=null}},[l,F,b,re,q]),s.useEffect(()=>{if(!l)return;const e=()=>A.current();return window.addEventListener("resize",e),()=>window.removeEventListener("resize",e)},[l]);const D=L==="on"||L==="outside-click",P=L==="on"||L==="esc";s.useEffect(()=>{if(!l||!D)return;const e=t=>{const n=t.target;n&&($.current?.contains(n)||S.current?.contains(n))||w("点外关闭 outside-click")};return document.addEventListener("pointerdown",e),()=>document.removeEventListener("pointerdown",e)},[l,D]),s.useEffect(()=>{if(!l||!P)return;const e=t=>{t.key==="Escape"&&w("Esc 键 Esc key")};return document.addEventListener("keydown",e),()=>document.removeEventListener("keydown",e)},[l,P]),s.useEffect(()=>{if(k!=="hover")return;const e=S.current,t=$.current;if(!e||!t)return;let n=null;const i=()=>{n!==null&&window.clearTimeout(n),n=null},d=()=>{i(),n=window.setTimeout(()=>{n=null,H()},100)},p=()=>{i(),n=window.setTimeout(()=>w("hover 移出 pointer leave"),160)};return e.addEventListener("pointerenter",d),e.addEventListener("pointerleave",p),t.addEventListener("pointerenter",d),t.addEventListener("pointerleave",p),()=>{i(),e.removeEventListener("pointerenter",d),e.removeEventListener("pointerleave",p),t.removeEventListener("pointerenter",d),t.removeEventListener("pointerleave",p)}},[k]),s.useEffect(()=>{const e=S.current;if(!e)return;const t=()=>U(!0),n=()=>U(!1);return e.addEventListener("pointerenter",t),e.addEventListener("pointerleave",n),e.addEventListener("focusin",t),e.addEventListener("focusout",n),()=>{e.removeEventListener("pointerenter",t),e.removeEventListener("pointerleave",n),e.removeEventListener("focusin",t),e.removeEventListener("focusout",n)}},[]);const de=()=>{k!=="manual"&&(l?w("再点触发器 toggle"):H())},_=(()=>{if(oe!=="on"||!r)return null;const e=ee(r.side),t={},n=e==="top"||e==="bottom"?"x":"y",i=n==="x"?r.w:r.h,d=r.align==="start"?14:r.align==="end"?i-24:i/2-5,p=Math.min(Math.max(d,8),i-18);return e==="bottom"?(t.bottom=-5,t.borderRight="1px solid var(--border, #ccc)",t.borderBottom="1px solid var(--border, #ccc)",n==="x"&&(t.left=p)):e==="top"?(t.top=-5,t.borderLeft="1px solid var(--border, #ccc)",t.borderTop="1px solid var(--border, #ccc)",n==="x"&&(t.left=p)):e==="right"?(t.right=-5,t.borderTop="1px solid var(--border, #ccc)",t.borderRight="1px solid var(--border, #ccc)",n==="y"&&(t.top=p)):(t.left=-5,t.borderLeft="1px solid var(--border, #ccc)",t.borderBottom="1px solid var(--border, #ccc)",n==="y"&&(t.top=p)),t})(),ue=`轻关闭 点外 ${D?"✓":"✗ 已禁用"} · Esc ${P?"✓":"✗ 已禁用"}`,fe=l?"退场(popover 在场)":se?"显示中":"待悬停 hover";return o.jsxs(be,{entryId:v,schema:R,children:[o.jsxs("div",{className:"pp-stage","data-open":l?"true":"false",children:[o.jsxs("div",{className:"pp-field","data-spot":q,ref:Y,children:[o.jsxs("span",{className:"pp-anchor",ref:S,children:[o.jsx("button",{type:"button",className:"pp-trigger","aria-haspopup":"dialog","aria-expanded":l,"aria-describedby":"pp-tip",onClick:de,children:"个人资料 Profile"}),o.jsx("span",{className:"pp-tip",id:"pp-tip",role:"tooltip",children:"快捷键 P · 打开资料面板 / Press P to open"})]}),o.jsxs("div",{className:"pp-pop",ref:$,"data-open":l?"true":"false",role:"dialog","aria-modal":"false","aria-labelledby":"pp-pop-title",style:r?{top:r.top,left:r.left}:void 0,children:[o.jsxs("div",{className:"pp-pop-head",children:[o.jsx("strong",{id:"pp-pop-title",children:"个人资料 Profile"}),o.jsx("em",{children:"气泡卡 popover"})]}),o.jsx("p",{className:"pp-pop-body",children:"富内容与真实控件都在这一层。Rich content and real controls live in this layer."}),o.jsxs("label",{className:"pp-pop-row",children:[o.jsx("input",{type:"checkbox",checked:V,onChange:e=>pe(e.target.checked)}),"免打扰模式 Do not disturb"]}),o.jsxs("div",{className:"pp-pop-actions",children:[o.jsx("button",{type:"button",onClick:()=>w("显式动作 explicit action"),children:"关闭 Close"}),o.jsxs("button",{type:"button",onClick:()=>{w("显式动作 explicit action")},children:["保存 Save",V?" · DND":""]})]}),_&&o.jsx("span",{className:"pp-arrow","aria-hidden":"true",style:_})]})]}),o.jsxs("div",{className:"pp-panel","aria-label":"读数条 Readouts",children:[o.jsxs("span",{className:"pp-badge","data-ok":l?"true":void 0,children:[l?"浮层打开 open":"浮层关闭 closed"," · trigger=",k]}),o.jsx("span",{className:"pp-badge","data-ok":r?String(r.inBounds):void 0,children:r?`方位 ${F} → 实际 ${r.side}-${r.align}${r.flipSide?" · flip 主轴":""}${r.flipAlign?" · flip 侧轴":""}${r.clamped?" · 钳制":""} · offset=${b}px${r.clamped?"(被钳制吸收)":""}`:"方位判定待打开后采样…"}),o.jsx("span",{className:"pp-badge","data-ok":r?String(r.inBounds):void 0,children:r&&r.inBounds?`实际位置在容器界内 ✓ top ${r.top.toFixed(0)}px · left ${r.left.toFixed(0)}px · ${r.w}×${r.h}`:r?"实际位置越界 ✗":"坐标待采样…"}),o.jsx("span",{className:"pp-badge","data-ok":P&&D?"true":"false",children:ue}),o.jsxs("span",{className:"pp-badge",children:["短说明 tooltip:",fe]}),o.jsxs("span",{className:"pp-badge",children:["RM ",ae?"生效:立即显隐(状态变化可见)":"未生效:140ms 过渡"]}),o.jsxs("p",{className:"pp-status",role:"status",children:["上次关闭:",ie]}),o.jsxs("div",{className:"pp-vs","aria-label":"tooltip 与 popover 划界对照 Tooltip vs popover boundary",children:[o.jsx("strong",{children:"同触发器两层 · Two layers, one trigger"}),o.jsxs("dl",{children:[o.jsx("dt",{className:"vs-tip",children:"tooltip"}),o.jsx("dd",{children:"hover/focus · 纯文本短句 · 移出即消 · 不承载必读信息"}),o.jsx("dt",{className:"vs-pop",children:"popover"}),o.jsx("dd",{children:"click/manual · 富内容 + 真实控件 · 点外/Esc 轻关闭(可禁) · 必读信息仍需页面载体"})]})]})]}),o.jsxs("div",{className:"pp-controls",role:"group","aria-label":"演示控制 Demo controls",children:[["hover","click","manual"].map(e=>o.jsx("button",{type:"button","aria-pressed":k===e,onClick:()=>x.set("trigger",e),children:e==="hover"?"悬停 hover":e==="click"?"点击 click":"命令 manual"},e)),[["on","点外+Esc"],["outside-click","仅点外"],["esc","仅 Esc"]].map(([e,t])=>o.jsx("button",{type:"button","aria-pressed":L===e,onClick:()=>x.set("lightDismiss",e),children:t},e)),[["center","触发器·中心"],["corner-tl","触发器·左上"],["corner-br","触发器·右下"]].map(([e,t])=>o.jsx("button",{type:"button","aria-pressed":q===e,onClick:()=>ne(e),children:t},e)),o.jsx("button",{type:"button",onClick:H,children:"open()"}),o.jsx("button",{type:"button",onClick:()=>w("close() 命令"),children:"close()"})]}),o.jsxs("p",{className:"pp-hint",children:["同一触发器:悬停出短说明(纯 CSS,popover 在场时退场),点击出富内容;翻转 = 主轴放不下换对侧 → 侧轴越界换对齐 → 钳制;禁掉轻关闭即走向 popconfirm / teaching popover 形态(②-①-②),显式关闭钮成为唯一出口。",o.jsx("br",{}),"One trigger: hover shows the short note (pure CSS, retiring while the popover is open), click opens the rich card; flip = opposite side on main-axis overflow, then opposite alignment on cross-axis overflow, then clamp; disabling light dismiss walks into the popconfirm / teaching-popover shape (②-①-②), where the explicit close button is the only exit."]})]}),o.jsx("style",{children:ye})]})}export{Se as default};
