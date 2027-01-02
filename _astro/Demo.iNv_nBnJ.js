import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as i}from"./index.DLkBFFtG.js";import{g as ye}from"./color.wuk2HjYX.js";import{D as we}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";function ke(d){return d==="top"?["top","center"]:d==="topLeft"?["top","start"]:d==="topRight"?["top","end"]:d==="bottom"?["bottom","center"]:d==="bottomLeft"?["bottom","start"]:d==="bottomRight"?["bottom","end"]:d==="left"?["left","center"]:["right","center"]}function ee(d){return d==="top"?"bottom":d==="bottom"?"top":d==="left"?"right":"left"}const je=`
.pc-stage {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 16px;
}
/* 主行:场地 + 读数面板并排(V26:控件行 / 提示行各自占一行文档流,不再绝对定位叠印) */
.pc-main {
  display: flex;
  gap: 12px;
  flex: 1 1 auto;
  min-height: 0;
}
.pc-field {
  position: relative;
  flex: 1 1 300px;
  min-height: 0;
  border: 1px dashed color-mix(in srgb, currentColor 30%, transparent);
  border-radius: 14px;
  overflow: hidden;
  background: color-mix(in srgb, currentColor 4%, transparent);
}
.pc-anchor { position: absolute; z-index: 6; }
.pc-field[data-spot="center"] .pc-anchor { left: 50%; top: 62%; transform: translate(-50%, -50%); }
.pc-field[data-spot="corner-tl"] .pc-anchor { left: 18px; top: 18px; }
.pc-field[data-spot="corner-br"] .pc-anchor { right: 18px; bottom: 18px; }
.pc-trigger {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  padding: 10px 18px;
  border: 1px solid #d64545;
  border-radius: 12px;
  background: color-mix(in srgb, #d64545 12%, var(--bg-elev, #fff));
  color: light-dark(#a11a1a, #ff9a9a); /* 红字压在红色淡底上,按主题取墨(V25) */
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
.pc-trigger:hover { background: color-mix(in srgb, #d64545 22%, var(--bg-elev, #fff)); }
.pc-trigger:focus-visible { outline: 2px solid #d64545; outline-offset: 2px; }
.pc-trigger[aria-expanded="true"] {
  background: color-mix(in srgb, #d64545 26%, var(--bg-elev, #fff));
}
/* 被确认删除的条目卡片:划线 + 褪色 + 标签(确认动作的真实后果,当场可见) */
.pc-item {
  position: absolute;
  left: 50%;
  top: 12%; /* 18% → 12%:默认 top 气泡(约 133px 高)不再压住条目卡(V26) */
  transform: translateX(-50%);
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  padding: 10px 16px;
  border: 1px solid var(--border, #ccc);
  border-radius: 12px;
  background: var(--bg-elev, #fff);
  font-size: 13px;
  font-weight: 600;
  transition: opacity 140ms ease;
}
.pc-item[data-deleted="true"] { opacity: 0.55; }
.pc-item[data-deleted="true"] .pc-item-name { text-decoration: line-through; }
.pc-item-tag {
  display: none;
  padding: 2px 9px;
  border-radius: 999px;
  border: 1px solid #d64545;
  color: #d64545;
  font-size: 10.5px;
  font-weight: 600;
}
.pc-item[data-deleted="true"] .pc-item-tag { display: inline-block; }
/* 气泡本体:绝对定位 + JS 测量(top/left 由状态写入);问句 + 图标 + 双按钮 */
.pc-pop {
  position: absolute;
  z-index: 5;
  width: var(--pc-width, 220px);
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
.pc-pop[data-open="true"] {
  opacity: 1;
  visibility: visible;
  transform: none;
  pointer-events: auto;
}
.pc-pop-body {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 12px 14px 4px;
  font-size: 12.5px;
  line-height: 1.6;
}
.pc-icon {
  flex: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  line-height: 1;
  margin-top: 1px;
}
.pc-icon[data-kind="warning"] {
  border: 1.5px solid #d64545;
  color: #d64545;
}
.pc-icon[data-kind="info"] {
  border: 1.5px solid var(--accent, #6750a4);
  color: var(--accent, #6750a4);
}
.pc-pop-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 6px 14px 12px;
}
.pc-pop-actions button,
.pc-controls button {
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
.pc-pop-actions button:focus-visible,
.pc-controls button:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: 2px; }
.pc-pop-actions button:hover { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.pc-pop-actions .pc-ok[data-oktype="danger"] {
  background: #c93040; /* 站内浅色 danger token,白字 5.3:1;原 #d64545 4.37 (V25) */
  border-color: #c93040;
  color: #fff;
}
.pc-pop-actions .pc-ok[data-oktype="danger"]:hover {
  background: color-mix(in srgb, #d64545 84%, #000);
  border-color: color-mix(in srgb, #d64545 84%, #000);
  color: #fff;
}
.pc-pop-actions .pc-ok[data-oktype="primary"] {
  background: var(--accent, #6750a4);
  border-color: var(--accent, #6750a4);
  color: #fff;
}
.pc-pop-actions .pc-ok[data-oktype="primary"]:hover {
  background: color-mix(in srgb, var(--accent, #6750a4) 84%, #000);
  border-color: color-mix(in srgb, var(--accent, #6750a4) 84%, #000);
  color: #fff;
}
.pc-pop-actions .pc-ok:disabled {
  background: color-mix(in srgb, currentColor 12%, transparent);
  border-color: color-mix(in srgb, currentColor 24%, transparent);
  color: color-mix(in srgb, currentColor 44%, transparent);
  cursor: not-allowed;
}
.pc-arrow {
  position: absolute;
  width: 10px;
  height: 10px;
  background: var(--bg-elev, #fff);
  transform: rotate(45deg);
  z-index: -1;
}
.pc-panel {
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
.pc-badge {
  align-self: flex-start;
  padding: 1px 7px;
  border-radius: 999px;
  font-size: 10.5px;
  line-height: 1.35;
  font-weight: 600;
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
}
.pc-badge[data-ok="true"] { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.pc-badge[data-ok="false"] { border-color: #d64545; color: #d64545; }
.pc-status { margin: 0; min-height: 15px; font-size: 11px; color: var(--text-faint, #666); }
.pc-vs {
  border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  border-radius: 10px;
  padding: 6px 9px;
  font-size: 10.5px;
  line-height: 1.5;
}
.pc-vs strong { font-size: 10.5px; }
.pc-vs dl { margin: 3px 0 0; display: grid; grid-template-columns: 82px 1fr; gap: 1px 8px; }
.pc-vs dt { color: var(--text-faint, #666); }
.pc-vs dd { margin: 0; }
.pc-vs .vs-popover { color: var(--text-faint, #666); }
/* 危险词用主题 danger token:深色 #ff6165 对舞台 6.3:1;浅色舞台(--bg-elev)上 token
   仅 4.34:1,再单独加深(V26 探针 类3/类1L) */
.pc-vs .vs-pc { color: var(--danger, #d64545); font-weight: 600; }
:root[data-theme="light"] .pc-vs .vs-pc { color: #a8232f; }
/* 控件行:文档流自带一行(可换行),不再绝对定位压住读数芯片 */
.pc-controls {
  flex: none;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.pc-controls button[aria-pressed="true"] {
  background: color-mix(in srgb, var(--accent, #6750a4) 18%, transparent);
  border-color: var(--accent, #6750a4);
  color: var(--accent-strong, #4b74d8); /* 浅色主题 accent 对 18% 淡底仅 3.56:1,用加深档(V26) */
  font-weight: 600;
}
.pc-hint { margin: 0; flex: none; font-size: 10.5px; line-height: 1.45; opacity: 0.72; }
/* V27 窄屏档:舞台改文档流随内容长高(单栏档舞台只有 320 高:场地被压成一条、气泡放不下被场地裁掉、
   读数与提示被舞台裁掉);场地拿到整行宽度并保住桌面档的高度,气泡与条目卡的相对位置不变 */
@media (max-width: 900px) {
  .pc-stage { position: static; width: 100%; }
  .pc-main { flex: none; }
  .pc-field { min-height: 398px; }
}
/* 手机档:并排放不下(场地 300 + 读数 200)→ 读数面板挪到场地下方,舞台不留内边距给气泡 */
@media (max-width: 640px) {
  .pc-stage { padding: 0; }
  .pc-main { flex-direction: column; }
  .pc-panel { flex: none; min-width: 0; max-width: none; }
  .pc-pop { width: min(var(--pc-width, 220px), calc(100% - 16px)); }
}
@media (prefers-reduced-motion: reduce) {
  .pc-pop, .pc-item { transition: none; }
}
`;function Le({entryId:d,schema:X}){const h=ye(d,X),D=()=>({iconType:h.get("iconType"),okType:h.get("okType"),confirmDisabled:h.get("confirmDisabled"),placement:h.get("placement"),offset:h.get("offset"),width:h.get("width")}),[te,H]=i.useState(D);i.useEffect(()=>{const o=h.subscribe(()=>H(D()));return H(D()),o},[h]);const{iconType:T,okType:oe,confirmDisabled:re,placement:$,offset:v,width:ne}=te,B=i.useRef(null),E=i.useRef(null),z=i.useRef(null),[l,J]=i.useState(!0),[K,W]=i.useState(!1),[A,ie]=i.useState("center"),[ae,M]=i.useState("默认打开 open by default"),[Y,se]=i.useState(0),[G,ce]=i.useState(0),[pe,de]=i.useState(!1);i.useEffect(()=>{const o=window.matchMedia("(prefers-reduced-motion: reduce)"),t=()=>de(o.matches);return t(),o.addEventListener("change",t),()=>o.removeEventListener("change",t)},[]);const Q=o=>{J(!0),M(o)},O=o=>{J(t=>t&&!1),M(o)},le=()=>{W(!0),O("确认 onConfirm:条目已删除")},fe=()=>{O("取消 onCancel:仅关闭,条目保留")},[n,xe]=i.useState(null),U=()=>{const o=B.current,t=E.current,c=z.current;if(!o||!t||!c)return;const r=o.getBoundingClientRect(),u=t.getBoundingClientRect(),p=c.offsetWidth,m=c.offsetHeight;if(p<8||m<8)return;const w=u.left-r.left,k=u.top-r.top,S=w+u.width,L=k+u.height,V=w+u.width/2,P=k+u.height/2,I={top:k,bottom:r.height-L,left:w,right:r.width-S},ge=x=>(x==="top"||x==="bottom"?v+m:v+p)+2,[be,he]=ke($);let g=be,_=!1;if(I[g]<ge(g)){const x=ee(g);I[x]>I[g]&&(g=x,_=!0)}let f=he,a,s,C=!1,b=!1;if(g==="top"||g==="bottom"){s=g==="top"?k-v-m:L+v,a=f==="start"?w:f==="end"?S-p:V-p/2;const x=2,y=r.width-p-2;f==="start"&&a>y&&V>=r.width/2?(f="end",C=!0,a=S-p):f==="end"&&a<x&&V<r.width/2&&(f="start",C=!0,a=w),a<x?(a=x,b=!0):a>y&&(a=y,b=!0);const N=2,R=r.height-m-2;s<N?(s=N,b=!0):s>R&&(s=R,b=!0)}else{a=g==="left"?w-v-p:S+v,s=f==="start"?k:f==="end"?L-m:P-m/2;const x=2,y=r.height-m-2;f==="start"&&s>y&&P>=r.height/2?(f="end",C=!0,s=L-m):f==="end"&&s<x&&P<r.height/2&&(f="start",C=!0,s=k),s<x?(s=x,b=!0):s>y&&(s=y,b=!0);const N=2,R=r.width-p-2;a<N?(a=N,b=!0):a>R&&(a=R,b=!0)}const ve=a>=0&&s>=0&&a+p<=r.width+1&&s+m<=r.height+1;xe({top:s,left:a,side:g,align:f,w:p,h:m,flipSide:_,flipAlign:C,clamped:b,inBounds:ve})},j=i.useRef(U);j.current=U;const q=i.useRef(null);i.useLayoutEffect(()=>{if(!l)return;j.current();const o=requestAnimationFrame(()=>{const t=requestAnimationFrame(()=>j.current());q.current=()=>cancelAnimationFrame(t)});return()=>{cancelAnimationFrame(o),q.current?.(),q.current=null}},[l,$,v,ne,A]),i.useEffect(()=>{if(!l)return;const o=()=>j.current();return window.addEventListener("resize",o),()=>window.removeEventListener("resize",o)},[l]),i.useEffect(()=>{if(!l||typeof ResizeObserver>"u")return;const o=B.current,t=E.current,c=z.current;if(!o||!t||!c)return;const r=new ResizeObserver(()=>j.current());return r.observe(o),r.observe(t),r.observe(c),()=>r.disconnect()},[l]),i.useEffect(()=>{if(!l)return;const o=c=>{const r=c.target;r&&(z.current?.contains(r)||E.current?.contains(r))||se(u=>u+1)},t=c=>{c.key==="Escape"&&ce(r=>r+1)};return document.addEventListener("pointerdown",o),document.addEventListener("keydown",t),()=>{document.removeEventListener("pointerdown",o),document.removeEventListener("keydown",t)}},[l]);const ue=()=>{if(l){M("触发器再点:持久档不切换(出口只有确认/取消)");return}Q("触发器点击 trigger click")},Z=(()=>{if(!n)return null;const o=ee(n.side),t={},c=o==="top"||o==="bottom"?"x":"y",r=c==="x"?n.w:n.h,u=n.align==="start"?14:n.align==="end"?r-24:r/2-5,p=Math.min(Math.max(u,8),r-18);return o==="bottom"?(t.bottom=-5,t.borderRight="1px solid var(--border, #ccc)",t.borderBottom="1px solid var(--border, #ccc)",c==="x"&&(t.left=p)):o==="top"?(t.top=-5,t.borderLeft="1px solid var(--border, #ccc)",t.borderTop="1px solid var(--border, #ccc)",c==="x"&&(t.left=p)):o==="right"?(t.right=-5,t.borderTop="1px solid var(--border, #ccc)",t.borderRight="1px solid var(--border, #ccc)",c==="y"&&(t.top=p)):(t.left=-5,t.borderLeft="1px solid var(--border, #ccc)",t.borderBottom="1px solid var(--border, #ccc)",c==="y"&&(t.top=p)),t})(),F=re==="disabled",me=F?"出口:取消(唯一)· 确认已禁用":"出口:确认 ✓ · 取消 ✓";return e.jsxs(we,{entryId:d,schema:X,children:[e.jsxs("div",{className:"pc-stage",children:[e.jsxs("div",{className:"pc-main",children:[e.jsxs("div",{className:"pc-field","data-spot":A,ref:B,children:[e.jsxs("div",{className:"pc-item","data-deleted":K?"true":"false",children:[e.jsx("span",{className:"pc-item-name",children:"条目 07 · Item 07"}),e.jsx("span",{className:"pc-item-tag",children:"已删除 Deleted"})]}),e.jsx("span",{className:"pc-anchor",ref:E,children:e.jsx("button",{type:"button",className:"pc-trigger","aria-haspopup":"dialog","aria-expanded":l,onClick:ue,children:"删除条目 Delete"})}),e.jsxs("div",{className:"pc-pop",ref:z,"data-open":l?"true":"false",role:"dialog","aria-modal":"false","aria-labelledby":"pc-q",style:n?{top:n.top,left:n.left}:void 0,children:[e.jsxs("div",{className:"pc-pop-body",children:[T!=="none"&&e.jsx("span",{className:"pc-icon","data-kind":T,"aria-hidden":"true",children:T==="warning"?"!":"i"}),e.jsx("span",{id:"pc-q",children:"确定删除这条内容吗?Delete this item?"})]}),e.jsxs("div",{className:"pc-pop-actions",children:[e.jsx("button",{type:"button",onClick:fe,children:"取消 Cancel"}),e.jsx("button",{type:"button",className:"pc-ok","data-oktype":oe,disabled:F,onClick:le,children:"确认删除 Delete"})]}),Z&&e.jsx("span",{className:"pc-arrow","aria-hidden":"true",style:Z})]})]}),e.jsxs("div",{className:"pc-panel",role:"group","aria-label":"读数条 Readouts",children:[e.jsxs("span",{className:"pc-badge","data-ok":l?"true":void 0,children:[l?"气泡打开 open":"气泡关闭 closed",K?" · 条目已删除 deleted":" · 条目保留 intact"]}),e.jsx("span",{className:"pc-badge","data-ok":n?String(n.inBounds):void 0,children:n?`方位 ${$} → 实际 ${n.side}-${n.align}${n.flipSide?" · flip 主轴":""}${n.flipAlign?" · flip 侧轴":""}${n.clamped?" · 钳制":""} · offset=${v}px`:"方位判定待打开后采样…"}),e.jsx("span",{className:"pc-badge","data-ok":n?String(n.inBounds):void 0,children:n&&n.inBounds?`实际位置在容器界内 ✓ top ${n.top.toFixed(0)}px · left ${n.left.toFixed(0)}px · ${n.w}×${n.h}`:n?"实际位置越界 ✗":"坐标待采样…"}),e.jsx("span",{className:"pc-badge","data-ok":F?"false":void 0,children:me}),e.jsxs("span",{className:"pc-badge","data-ok":Y+G>0?"false":void 0,children:["点外 ×",Y," · Esc ×",G," 已忽略(②-①-② 持久档)"]}),e.jsxs("span",{className:"pc-badge",children:["RM ",pe?"生效:立即显隐(状态变化可见)":"未生效:140ms 过渡"]}),e.jsxs("p",{className:"pc-status",role:"status",children:["上次动作:",ae]}),e.jsxs("div",{className:"pc-vs","aria-label":"popover 与 popconfirm 划界对照 Popover vs popconfirm boundary",children:[e.jsx("strong",{children:"同轴两格 · O3 一轴之隔 · One axis apart"}),e.jsxs("dl",{children:[e.jsx("dt",{className:"vs-popover",children:"popover ②-①-①"}),e.jsx("dd",{children:"点外/Esc 轻关闭 · 富内容无按钮组 · 暂驻档"}),e.jsx("dt",{className:"vs-pc",children:"popconfirm ②-①-②"}),e.jsx("dd",{children:"确认/取消显式动作关闭 · 问句 + 双按钮 · 持久档「必须有显式出口」"})]})]})]})]}),e.jsxs("div",{className:"pc-controls",role:"group","aria-label":"演示控制 Demo controls",children:[[["center","触发器·中心"],["corner-tl","触发器·左上"],["corner-br","触发器·右下"]].map(([o,t])=>e.jsx("button",{type:"button","aria-pressed":A===o,onClick:()=>ie(o),children:t},o)),e.jsx("button",{type:"button",onClick:()=>Q("open() 命令(受控通道)"),children:"open()"}),e.jsx("button",{type:"button",onClick:()=>O("close() 命令(显式命令)"),children:"close()"}),e.jsx("button",{type:"button",onClick:()=>W(!1),children:"恢复条目 Reset"})]}),e.jsxs("p",{className:"pc-hint",children:["气泡默认打开;点外与 Esc 只计数不关闭——出口只有确认/取消(确认被禁时只剩取消)。 点确认:条目当场划入已删除态 + 关;点取消:仅关、条目保留;触发器再点不切换(与 popover 的 toggle 划界)。 翻转 = 主轴放不下换对侧 → 侧轴越界换对齐 → 钳制;把触发器挪到左上角看 top → bottom 当场翻转。",e.jsx("br",{}),"The bubble is open by default; outside clicks and Esc are counted, not honored — the only exits are confirm/cancel (cancel alone once confirm is disabled). Confirm crosses the item into a deleted state and closes; cancel merely closes and keeps the item; re-clicking the trigger does not toggle (the boundary against popover). Flip = opposite side on main-axis overflow, then opposite alignment, then clamp — park the trigger top-left to watch top → bottom flip on the spot."]})]}),e.jsx("style",{children:je})]})}export{Le as default};
