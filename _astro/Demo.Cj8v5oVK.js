import{j as n}from"./jsx-runtime.D_zvdyIk.js";import{r}from"./index.DLkBFFtG.js";import{g as Ae}from"./color.wuk2HjYX.js";import{D as Me}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const Te=[{id:"cut",zh:"剪切",en:"Cut",group:0,kind:"item"},{id:"copy",zh:"复制",en:"Copy",group:0,kind:"item"},{id:"paste",zh:"粘贴",en:"Paste",group:0,kind:"item"},{id:"move",zh:"移动到…",en:"Move to…",group:1,kind:"submenu"},{id:"rename",zh:"重命名",en:"Rename",group:1,kind:"item"},{id:"star",zh:"标★",en:"Star",group:1,kind:"checkbox"},{id:"delete",zh:"删除",en:"Delete",group:2,kind:"item",danger:!0}],Fe={0:"剪贴板 Clipboard",1:"对象操作 Object",2:"危险区 Danger"},Be=[{id:"proj-a",zh:"项目 A",en:"Project A"},{id:"proj-b",zh:"项目 B",en:"Project B"},{id:"archive",zh:"归档",en:"Archive"}],P={fx:.78,fy:.72},p=2,x=2,Oe=160,Pe=`
.cm-stage {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 16px;
}
/* 主行:场地 + 读数面板并排(V26:控件行 / 提示行各自占一行文档流,不再绝对定位叠印) */
.cm-main {
  display: flex;
  gap: 12px;
  flex: 1 1 auto;
  min-height: 0;
}
.cm-field {
  position: relative;
  flex: 1 1 320px;
  min-height: 396px;
  border: 1px dashed color-mix(in srgb, currentColor 30%, transparent);
  border-radius: 14px;
  overflow: hidden;
  background: color-mix(in srgb, currentColor 4%, transparent);
}
/* 可右键对象:文档卡(默认态可见可验的主体物) */
.cm-doc {
  position: absolute;
  left: 16px;
  top: 16px;
  width: min(46%, 240px);
  margin: 0;
  padding: 12px 14px 14px;
  border: 1px solid var(--border, #ccc);
  border-radius: 12px;
  background: var(--bg-elev, #fff);
  color: var(--text, #111);
  font: inherit;
  cursor: context-menu;
  user-select: none;
}
.cm-doc:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: 2px; }
.cm-doc h4 { margin: 0 0 6px; font-size: 13px; }
.cm-doc p { margin: 0 0 10px; font-size: 11.5px; line-height: 1.65; opacity: 0.85; }
.cm-doc-img {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 56px;
  border: 1px dashed color-mix(in srgb, currentColor 35%, transparent);
  border-radius: 8px;
  font-size: 10.5px;
  opacity: 0.9; /* 0.6 时浅色主题 4.0:1(V25) */
}
/* 右键菜单:绝对定位 + JS 测量(top/left 由状态写入;max-height 吃 CSS 变量) */
.cm-menu {
  position: absolute;
  z-index: 8;
  width: 208px;
  max-height: var(--cm-max-height, 280px);
  overflow-y: auto;
  padding: 4px;
  border: 1px solid var(--border, #ccc);
  border-radius: 12px;
  background: var(--bg-elev, #fff);
  color: var(--text, #111);
  box-shadow: 0 6px 24px color-mix(in srgb, currentColor 16%, transparent);
  opacity: 0;
  visibility: hidden;
  transform: scale(0.96);
  transform-origin: top left;
  transition: opacity 140ms ease-out, transform 140ms ease-out, visibility 140ms;
  pointer-events: none;
}
.cm-menu[data-open="true"] { opacity: 1; visibility: visible; transform: none; pointer-events: auto; }
.cm-cap {
  display: block;
  padding: 6px 10px 2px;
  font-size: 10px;
  letter-spacing: 0.04em;
  color: var(--text-faint, #666);
  user-select: none;
}
.cm-sep { display: block; height: 1px; margin: 4px 6px; background: color-mix(in srgb, currentColor 16%, transparent); }
.cm-item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-height: 44px;
  padding: 6px 10px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 12.5px;
  text-align: left;
  cursor: pointer;
}
.cm-item:hover:not(:focus-visible) { background: color-mix(in srgb, var(--accent, #6750a4) 12%, transparent); }
.cm-item:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: -2px; }
.cm-item .cm-check { font-size: 11px; color: var(--accent, #6750a4); min-width: 16px; }
.cm-item .cm-sub-arrow { margin-left: auto; font-size: 11px; color: var(--text-faint, #666); }
.cm-item[data-danger="true"] { color: #d64545; }
.cm-item[data-sub-open="true"] { background: color-mix(in srgb, var(--accent, #6750a4) 16%, transparent); }
/* 子菜单:主菜单的兄弟绝对定位层,同款翻转纪律 */
.cm-sub {
  position: absolute;
  z-index: 9;
  width: 168px;
  padding: 4px;
  border: 1px solid var(--border, #ccc);
  border-radius: 12px;
  background: var(--bg-elev, #fff);
  color: var(--text, #111);
  box-shadow: 0 6px 24px color-mix(in srgb, currentColor 16%, transparent);
}
.cm-sub .cm-item { font-size: 12px; }
/* 锚点标记:唤起坐标的可视化(纯装饰) */
.cm-anchor-mark {
  position: absolute;
  z-index: 7;
  width: 14px;
  height: 14px;
  transform: translate(-50%, -50%);
  border: 2px solid var(--accent, #6750a4);
  border-radius: 50%;
  pointer-events: none;
}
.cm-anchor-mark::after {
  content: "";
  position: absolute;
  inset: 3px;
  border-radius: 50%;
  background: var(--accent, #6750a4);
}
.cm-panel {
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
.cm-badge {
  align-self: flex-start;
  padding: 1px 7px;
  border-radius: 999px;
  font-size: 10.5px;
  line-height: 1.35;
  font-weight: 600;
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
}
.cm-badge[data-ok="true"] { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.cm-badge[data-ok="false"] { border-color: #d64545; color: #d64545; }
.cm-status { margin: 0; min-height: 15px; font-size: 11px; color: var(--text-faint, #666); }
.cm-vs {
  border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  border-radius: 10px;
  padding: 6px 9px;
  font-size: 10.5px;
  line-height: 1.5;
}
.cm-vs strong { font-size: 10.5px; }
.cm-vs dl { margin: 3px 0 0; display: grid; grid-template-columns: 96px 1fr; gap: 1px 8px; }
.cm-vs dt { color: var(--text-faint, #666); }
.cm-vs dd { margin: 0; }
.cm-vs .vs-dd { color: var(--accent, #6750a4); font-weight: 600; }
/* 控件行:文档流自带一行(可换行、有间距),不再绝对定位压住读数芯片 */
.cm-controls {
  flex: none;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.cm-controls button {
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
.cm-controls button:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: 2px; }
.cm-controls button:hover { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.cm-controls button[aria-pressed="true"] {
  background: color-mix(in srgb, var(--accent, #6750a4) 18%, transparent);
  border-color: var(--accent, #6750a4);
  color: var(--accent-strong, #4b74d8); /* 浅色主题 accent 对 18% 淡底仅 3.56:1,用加深档(V26) */
  font-weight: 600;
}
.cm-hint { margin: 0; flex: none; font-size: 10.5px; line-height: 1.45; opacity: 0.72; }
/* V27 窄屏档:.cm-stage 原为 absolute inset:0 铺满,不把舞台撑高——320px 定高下读数面板只剩
   ~190px(内容 ~420px)→ overflow:auto 触发 scrollable-region-focusable,双语文案提示行伸出
   底缘 61px 被裁。≤900 改入文档流,舞台随内容变高,面板在行内拉伸到与场地同高、不再内滚;
   ≤640 场地与读数面板纵向堆叠(场地保住可用宽度,默认锚点翻转/钳制后仍「在场地界内」,
   读数徽章回到 accent 色,对比度同步恢复达 AA)。桌面档(≥901px)一律不变 */
@media (max-width: 900px) {
  .cm-stage { position: static; }
}
@media (max-width: 640px) {
  .cm-main { flex-direction: column; }
  .cm-field { flex: 0 0 300px; min-height: 300px; }
  .cm-panel { flex: none; min-width: 0; max-width: none; }
}
@media (prefers-reduced-motion: reduce) {
  .cm-menu { transition: none; }
}
`;function _e({entryId:Y,schema:J}){const m=Ae(Y,J),H=()=>({snapToEdges:m.get("snapToEdges"),submenuDelay:m.get("submenuDelay"),itemCount:m.get("itemCount"),groupMode:m.get("groupMode"),maxHeight:m.get("maxHeight")}),[pe,Q]=r.useState(H);r.useEffect(()=>{const e=m.subscribe(()=>Q(H()));return Q(H()),e},[m]);const{snapToEdges:S,submenuDelay:z,itemCount:B,groupMode:C,maxHeight:Z}=pe,v=r.useRef(null),$=r.useRef(null),D=r.useRef(null),y=r.useRef(null),N=r.useRef(null),[a,ee]=r.useState(!0),[c,te]=r.useState(null),[ne,me]=r.useState("default"),[fe,xe]=r.useState("默认锚点 default-anchor"),[he,I]=r.useState("—"),[ge,oe]=r.useState("—"),[K,be]=r.useState(!1),[f,h]=r.useState(!1),[ve,ke]=r.useState(!1);r.useEffect(()=>{const e=window.matchMedia("(prefers-reduced-motion: reduce)"),t=()=>ke(e.matches);return t(),e.addEventListener("change",t),()=>e.removeEventListener("change",t)},[]);const g=Te.slice(0,B),V=g.find(e=>e.kind==="submenu")??null,w=e=>{ee(t=>t&&!1),h(!1),oe(e)},q=(e,t,o,s)=>{ee(!0),te({x:e,y:t}),me(o),h(!1),oe("—"),xe(`${s} · (${Math.round(e)}, ${Math.round(t)})`)};r.useLayoutEffect(()=>{const e=v.current;if(!e||c)return;const t=e.getBoundingClientRect();te({x:t.width*P.fx,y:t.height*P.fy})},[c]);const ye=e=>{e.preventDefault();const t=v.current;if(!t)return;const o=t.getBoundingClientRect();q(e.clientX-o.left,e.clientY-o.top,"pointer","右键 right-click")},we=e=>{if(e.key==="F10"&&e.shiftKey||e.key==="ContextMenu"){e.preventDefault();const t=v.current,o=$.current;if(!t||!o)return;const s=t.getBoundingClientRect(),l=o.getBoundingClientRect();q(l.right-s.left-6,l.bottom-s.top-6,"keyboard","Shift+F10 / Menu 键")}},[i,je]=r.useState(null),[j,re]=r.useState(null),se=()=>{const e=v.current,t=D.current;if(!e||!t||!c)return;const o=e.getBoundingClientRect(),s=t.offsetWidth,l=t.offsetHeight;if(s<8||l<8)return;let d=c.x+p,u=c.y+p,M=!1,ce=!1,T=!1;if(S==="on"){const b=o.height-c.y,F=o.width-c.x;b<p+l&&c.y>b&&(u=c.y-p-l,ce=!0),F<p+s&&c.x>F&&(d=c.x-p-s,M=!0);const E=o.width-s-x,R=o.height-l-x;d<x?(d=x,T=!0):d>E&&(d=E,T=!0),u<x?(u=x,T=!0):u>R&&(u=R,T=!0)}const De=d>=0&&u>=0&&d+s<=o.width+1&&u+l<=o.height+1;je({top:u,left:d,flipH:M,flipV:ce,clamped:T,inBounds:De,w:s,h:l});const W=y.current,ae=N.current;if(W&&ae&&f){const b=W.offsetWidth,F=W.offsetHeight,E=ae.getBoundingClientRect(),R=E.right-o.left,le=E.left-o.left,Ne=E.top-o.top;let O=R+p,de=!1;S==="on"&&R+p+b>o.width&&le-p-b>o.width-(R+p+b)&&(O=le-p-b,de=!0);let k=Ne,X=!1;const ue=o.height-F-x;k<x?(k=x,X=!0):k>ue&&(k=ue,X=!0);const Le=O>=0&&k>=0&&O+b<=o.width+1&&k+F<=o.height+1;re({top:k,left:O,flipH:de,shifted:X,inBounds:Le})}else re(null)},L=r.useRef(se);L.current=se;const G=r.useRef(null);r.useLayoutEffect(()=>{if(!a)return;L.current();const e=requestAnimationFrame(()=>{const t=requestAnimationFrame(()=>L.current());G.current=()=>cancelAnimationFrame(t)});return()=>{cancelAnimationFrame(e),G.current?.(),G.current=null}},[a,c,S,B,C,Z,f]),r.useEffect(()=>{if(!a)return;const e=()=>L.current();return window.addEventListener("resize",e),()=>window.removeEventListener("resize",e)},[a]),r.useEffect(()=>{if(!a||typeof ResizeObserver>"u")return;const e=v.current,t=D.current;if(!e||!t)return;const o=new ResizeObserver(()=>L.current());o.observe(e),o.observe(t);const s=y.current;return s&&o.observe(s),()=>o.disconnect()},[a,f]),r.useLayoutEffect(()=>{if(!a)return;D.current?.querySelector('[role="menuitem"], [role="menuitemcheckbox"]')?.focus()},[a]),r.useEffect(()=>{if(!a)return;const e=t=>{if(t.button!==0)return;const o=t.target;o&&(D.current?.contains(o)||y.current?.contains(o))||w("点外关闭 outside-click")};return document.addEventListener("pointerdown",e),()=>document.removeEventListener("pointerdown",e)},[a]),r.useEffect(()=>{if(!a)return;const e=t=>{t.key==="Escape"&&(f?(h(!1),N.current?.focus()):(w("Esc 键 Esc key"),$.current?.focus()))};return document.addEventListener("keydown",e),()=>document.removeEventListener("keydown",e)},[a,f]),r.useEffect(()=>{const e=N.current,t=y.current;if(!e||!t)return;let o=null,s=null;const l=()=>{o!==null&&window.clearTimeout(o),s!==null&&window.clearTimeout(s),o=null,s=null},d=()=>{l(),o=window.setTimeout(()=>{o=null,h(!0)},z)},u=()=>{l(),s=window.setTimeout(()=>{s=null,h(!1)},Oe)},M=()=>l();return e.addEventListener("pointerenter",d),e.addEventListener("pointerleave",u),t.addEventListener("pointerenter",M),()=>{l(),e.removeEventListener("pointerenter",d),e.removeEventListener("pointerleave",u),t.removeEventListener("pointerenter",M)}},[z,B]);const Ee=e=>{e.kind==="checkbox"?(I(`已切换「${e.zh} ${e.en}」· 标★=${!K}`),be(t=>!t)):I(`已激活「${e.zh} ${e.en}」(演示动作 demo action)`),w(`选中「${e.zh} ${e.en}」item-activation`),$.current?.focus()},Re=e=>{I(`已选「移动到… → ${e.zh} ${e.en}」(演示动作 demo action)`),w(`选中子菜单项「${e.zh} ${e.en}」`),$.current?.focus()},[A,ie]=r.useState(0),Se=r.useRef(A);Se.current=A;const _=r.useRef(new Map),U=e=>{ie(e),_.current.get(e)?.focus()},ze=()=>{h(!0),requestAnimationFrame(()=>{y.current?.querySelector("button")?.focus()})},Ce=e=>{const t=A<g.length?A:0,o=g[t];if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();const s=g.length;U(e.key==="ArrowDown"?(t+1)%s:(t-1+s)%s)}else e.key==="Home"?(e.preventDefault(),U(0)):e.key==="End"?(e.preventDefault(),U(g.length-1)):e.key==="ArrowRight"&&o?.kind==="submenu"?(e.preventDefault(),ze()):e.key==="Tab"&&w("Tab 离开 Tab-out")},$e=ne==="pointer"?"右键 right-click":ne==="keyboard"?"Shift+F10 / Menu 键":"默认锚点 default-anchor";return n.jsxs(Me,{entryId:Y,schema:J,children:[n.jsxs("div",{className:"cm-stage",children:[n.jsxs("div",{className:"cm-main",children:[n.jsxs("div",{className:"cm-field",ref:v,onContextMenu:ye,children:[n.jsxs("article",{className:"cm-doc",ref:$,tabIndex:0,"aria-label":"会议纪要文档卡:右键或 Shift+F10 打开操作菜单 Document card: right-click or Shift+F10 for the action menu",onKeyDown:we,children:[n.jsx("h4",{children:"会议纪要 Q3 路线 Meeting notes"}),n.jsx("p",{children:"这张卡是可右键对象:在卡上任意点右键弹出操作菜单;聚焦本卡后按 Shift+F10(或 Menu 键)唤起同一份菜单。Right-click anywhere on this card, or focus it and press Shift+F10."}),n.jsx("span",{className:"cm-doc-img","aria-hidden":"true",children:"图片占位 image"})]}),a&&c&&n.jsx("span",{className:"cm-anchor-mark","aria-hidden":"true",style:{left:c.x,top:c.y}}),n.jsx("div",{className:"cm-menu",ref:D,role:"menu","aria-label":"文档操作菜单 Document actions","data-open":a&&i?"true":"false",style:i?{top:i.top,left:i.left}:void 0,onKeyDown:Ce,children:g.map((e,t)=>{const o=t>0?g[t-1]:null,s=C==="grouped"&&(!o||o.group!==e.group),l=C==="grouped"&&o&&o.group!==e.group;return n.jsxs(r.Fragment,{children:[l&&n.jsx("span",{role:"separator",className:"cm-sep"}),s&&n.jsx("span",{role:"none",className:"cm-cap",children:Fe[e.group]}),n.jsxs("button",{type:"button",ref:d=>{d?_.current.set(t,d):_.current.delete(t),e.kind==="submenu"&&(N.current=d)},role:e.kind==="checkbox"?"menuitemcheckbox":"menuitem","aria-checked":e.kind==="checkbox"?K:void 0,"aria-haspopup":e.kind==="submenu"?"menu":void 0,"aria-expanded":e.kind==="submenu"?f:void 0,tabIndex:A===t?0:-1,className:"cm-item","data-danger":e.danger?"true":void 0,"data-sub-open":e.kind==="submenu"&&f?"true":void 0,onFocus:()=>ie(t),onClick:()=>{e.kind==="submenu"?h(!0):Ee(e)},children:[e.kind==="checkbox"&&n.jsx("span",{className:"cm-check","aria-hidden":"true",children:K?"★":"☆"}),e.zh," ",e.en,e.kind==="submenu"&&n.jsx("span",{className:"cm-sub-arrow","aria-hidden":"true",children:"▸"})]})]},e.id)})}),a&&f&&V&&n.jsx("div",{className:"cm-sub",ref:y,role:"menu","aria-label":"移动到… Move to…",style:j?{top:j.top,left:j.left}:void 0,onKeyDown:e=>{e.key==="ArrowLeft"&&(e.preventDefault(),h(!1),N.current?.focus())},children:Be.map(e=>n.jsxs("button",{type:"button",role:"menuitem",className:"cm-item",onClick:()=>Re(e),children:[e.zh," ",e.en]},e.id))})]}),n.jsxs("div",{className:"cm-panel",role:"group","aria-label":"读数条 Readouts",children:[n.jsxs("span",{className:"cm-badge","data-ok":a?"true":void 0,children:[a?"菜单打开 open":"菜单关闭 closed"," · 唤起路径 ",$e]}),n.jsx("span",{className:"cm-badge","data-ok":i?String(i.inBounds):void 0,children:i?`请求 右下角 → 实际 ${i.flipV?"上":"下"}${i.flipH?"左":"右"}${i.flipV?" · flip 竖":""}${i.flipH?" · flip 横":""}${i.clamped?" · 钳制":""} · snapToEdges=${S}`:"方位判定待定位后采样…"}),n.jsx("span",{className:"cm-badge","data-ok":i?String(i.inBounds):void 0,children:i&&i.inBounds?`在场地界内 ✓ top ${i.top.toFixed(0)}px · left ${i.left.toFixed(0)}px · ${i.w}×${i.h}(锚 ${c?`${Math.round(c.x)},${Math.round(c.y)}`:"—"} · ${fe})`:i?"越界 ✗(snapToEdges=off,越界部分被场地裁切)":"坐标待采样…"}),n.jsx("span",{className:"cm-badge","data-ok":V?"true":"false",children:V?`子菜单:${f?"展开中":"待驻留"} · 指针延时 ${z}ms(键盘无延时)${j?` · 展开向 ${j.flipH?"左 flip":"右"}${j.shifted?" · 垂直平移":""}`:""}`:`子菜单:无子菜单项(itemCount=${B} < 4)`}),n.jsxs("span",{className:"cm-badge",children:["菜单高测量 ",i?`${i.h}px`:"…"," ≤ maxHeight=",Z,"px · 项数 ",g.length," · ",C]}),n.jsxs("span",{className:"cm-badge",children:["RM ",ve?"生效:立即显隐(翻转/读数可见)":"未生效:140ms 过渡"]}),n.jsxs("p",{className:"cm-status",role:"status",children:["上次动作:",he]}),n.jsxs("p",{className:"cm-status",role:"status",children:["上次关闭:",ge]}),n.jsxs("div",{className:"cm-vs","aria-label":"触发器锚与坐标锚的 O2 轴差对照 O2 axis difference",children:[n.jsx("strong",{children:"O2 轴差 · dropdown ②-①-① vs context menu ②-②-①"}),n.jsxs("dl",{children:[n.jsx("dt",{className:"vs-dd",children:"dropdown"}),n.jsx("dd",{children:"锚=触发器元素 · placement 定浮层贴边 · click/hover 开关"}),n.jsx("dt",{className:"vs-dd",children:"context menu"}),n.jsx("dd",{children:"锚=指针坐标(clientX/Y)· 无 placement,以点为角展开 · 右键/长按/Shift+F10"}),n.jsx("dt",{children:"共同内核"}),n.jsx("dd",{children:"role=menu + roving tabindex + Esc/点外关闭"}),n.jsx("dt",{children:"方言 dialect"}),n.jsx("dd",{children:"Radix=ContextMenu(词表 pending · P-03)——本 demo 纯自实现,不依赖该库"})]})]})]})]}),n.jsxs("div",{className:"cm-controls",role:"group","aria-label":"演示控制 Demo controls",children:[["on","off"].map(e=>n.jsx("button",{type:"button","aria-pressed":S===e,onClick:()=>m.set("snapToEdges",e),children:e==="on"?"贴边翻转 on":"直摆 off"},e)),["grouped","flat"].map(e=>n.jsx("button",{type:"button","aria-pressed":C===e,onClick:()=>m.set("groupMode",e),children:e==="grouped"?"分组 grouped":"单层 flat"},e)),n.jsx("button",{type:"button",onClick:()=>{const e=v.current;if(!e)return;const t=e.getBoundingClientRect();q(t.width*P.fx,t.height*P.fy,"default","默认锚点 default-anchor")},children:"默认锚点"}),n.jsx("button",{type:"button",onClick:()=>w("close() 命令"),children:"close()"})]}),n.jsxs("p",{className:"cm-hint",children:["右键卡上任意点(或场地任意处)在指针处弹菜单;聚焦文档卡按 Shift+F10 / Menu 键——双路径同一菜单。 默认锚点在右下区 → 菜单当场向上向左翻转;snapToEdges=off 按请求角直摆、越界被场地裁切(读数判「越界 ✗」)。 「移动到…」悬停驻留 ",z,"ms 后子菜单展开,键盘方向键无延时立即展开。",n.jsx("br",{}),'Right-click anywhere to pop the menu at the pointer; focus the card and press Shift+F10 / the Menu key — two paths, one menu. The default anchor sits bottom-right, so the menu flips up-and-left on the spot; snapToEdges=off places raw and the overflow is genuinely clipped (verdict "out of bounds"). The submenu opens after a ',z,"ms dwell, instantly from the keyboard."]})]}),n.jsx("style",{children:Pe})]})}export{_e as default};
