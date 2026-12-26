import{j as n}from"./jsx-runtime.D_zvdyIk.js";import{r}from"./index.DLkBFFtG.js";import{g as Ae}from"./color.wuk2HjYX.js";import{D as Me}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const Te=[{id:"cut",zh:"剪切",en:"Cut",group:0,kind:"item"},{id:"copy",zh:"复制",en:"Copy",group:0,kind:"item"},{id:"paste",zh:"粘贴",en:"Paste",group:0,kind:"item"},{id:"move",zh:"移动到…",en:"Move to…",group:1,kind:"submenu"},{id:"rename",zh:"重命名",en:"Rename",group:1,kind:"item"},{id:"star",zh:"标★",en:"Star",group:1,kind:"checkbox"},{id:"delete",zh:"删除",en:"Delete",group:2,kind:"item",danger:!0}],Fe={0:"剪贴板 Clipboard",1:"对象操作 Object",2:"危险区 Danger"},Be=[{id:"proj-a",zh:"项目 A",en:"Project A"},{id:"proj-b",zh:"项目 B",en:"Project B"},{id:"archive",zh:"归档",en:"Archive"}],H={fx:.78,fy:.72},p=2,f=2,Pe=160,He=`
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
`;function _e({entryId:Y,schema:J}){const m=Ae(Y,J),O=()=>({snapToEdges:m.get("snapToEdges"),submenuDelay:m.get("submenuDelay"),itemCount:m.get("itemCount"),groupMode:m.get("groupMode"),maxHeight:m.get("maxHeight")}),[pe,Q]=r.useState(O);r.useEffect(()=>{const e=m.subscribe(()=>Q(O()));return Q(O()),e},[m]);const{snapToEdges:S,submenuDelay:R,itemCount:T,groupMode:z,maxHeight:Z}=pe,k=r.useRef(null),C=r.useRef(null),F=r.useRef(null),$=r.useRef(null),D=r.useRef(null),[l,ee]=r.useState(!0),[c,te]=r.useState(null),[ne,me]=r.useState("default"),[fe,xe]=r.useState("默认锚点 default-anchor"),[he,I]=r.useState("—"),[ge,oe]=r.useState("—"),[K,be]=r.useState(!1),[x,h]=r.useState(!1),[ve,ke]=r.useState(!1);r.useEffect(()=>{const e=window.matchMedia("(prefers-reduced-motion: reduce)"),t=()=>ke(e.matches);return t(),e.addEventListener("change",t),()=>e.removeEventListener("change",t)},[]);const g=Te.slice(0,T),V=g.find(e=>e.kind==="submenu")??null,y=e=>{ee(t=>t&&!1),h(!1),oe(e)},q=(e,t,o,i)=>{ee(!0),te({x:e,y:t}),me(o),h(!1),oe("—"),xe(`${i} · (${Math.round(e)}, ${Math.round(t)})`)};r.useLayoutEffect(()=>{const e=k.current;if(!e||c)return;const t=e.getBoundingClientRect();te({x:t.width*H.fx,y:t.height*H.fy})},[c]);const ye=e=>{e.preventDefault();const t=k.current;if(!t)return;const o=t.getBoundingClientRect();q(e.clientX-o.left,e.clientY-o.top,"pointer","右键 right-click")},we=e=>{if(e.key==="F10"&&e.shiftKey||e.key==="ContextMenu"){e.preventDefault();const t=k.current,o=C.current;if(!t||!o)return;const i=t.getBoundingClientRect(),a=o.getBoundingClientRect();q(a.right-i.left-6,a.bottom-i.top-6,"keyboard","Shift+F10 / Menu 键")}},[s,je]=r.useState(null),[w,re]=r.useState(null),se=()=>{const e=k.current,t=F.current;if(!e||!t||!c)return;const o=e.getBoundingClientRect(),i=t.offsetWidth,a=t.offsetHeight;if(i<8||a<8)return;let d=c.x+p,u=c.y+p,L=!1,ce=!1,A=!1;if(S==="on"){const b=o.height-c.y,M=o.width-c.x;b<p+a&&c.y>b&&(u=c.y-p-a,ce=!0),M<p+i&&c.x>M&&(d=c.x-p-i,L=!0);const j=o.width-i-f,E=o.height-a-f;d<f?(d=f,A=!0):d>j&&(d=j,A=!0),u<f?(u=f,A=!0):u>E&&(u=E,A=!0)}const De=d>=0&&u>=0&&d+i<=o.width+1&&u+a<=o.height+1;je({top:u,left:d,flipH:L,flipV:ce,clamped:A,inBounds:De,w:i,h:a});const W=$.current,ae=D.current;if(W&&ae&&x){const b=W.offsetWidth,M=W.offsetHeight,j=ae.getBoundingClientRect(),E=j.right-o.left,le=j.left-o.left,Ne=j.top-o.top;let P=E+p,de=!1;S==="on"&&E+p+b>o.width&&le-p-b>o.width-(E+p+b)&&(P=le-p-b,de=!0);let v=Ne,X=!1;const ue=o.height-M-f;v<f?(v=f,X=!0):v>ue&&(v=ue,X=!0);const Le=P>=0&&v>=0&&P+b<=o.width+1&&v+M<=o.height+1;re({top:v,left:P,flipH:de,shifted:X,inBounds:Le})}else re(null)},B=r.useRef(se);B.current=se;const G=r.useRef(null);r.useLayoutEffect(()=>{if(!l)return;B.current();const e=requestAnimationFrame(()=>{const t=requestAnimationFrame(()=>B.current());G.current=()=>cancelAnimationFrame(t)});return()=>{cancelAnimationFrame(e),G.current?.(),G.current=null}},[l,c,S,T,z,Z,x]),r.useEffect(()=>{if(!l)return;const e=()=>B.current();return window.addEventListener("resize",e),()=>window.removeEventListener("resize",e)},[l]),r.useLayoutEffect(()=>{if(!l)return;F.current?.querySelector('[role="menuitem"], [role="menuitemcheckbox"]')?.focus()},[l]),r.useEffect(()=>{if(!l)return;const e=t=>{if(t.button!==0)return;const o=t.target;o&&(F.current?.contains(o)||$.current?.contains(o))||y("点外关闭 outside-click")};return document.addEventListener("pointerdown",e),()=>document.removeEventListener("pointerdown",e)},[l]),r.useEffect(()=>{if(!l)return;const e=t=>{t.key==="Escape"&&(x?(h(!1),D.current?.focus()):(y("Esc 键 Esc key"),C.current?.focus()))};return document.addEventListener("keydown",e),()=>document.removeEventListener("keydown",e)},[l,x]),r.useEffect(()=>{const e=D.current,t=$.current;if(!e||!t)return;let o=null,i=null;const a=()=>{o!==null&&window.clearTimeout(o),i!==null&&window.clearTimeout(i),o=null,i=null},d=()=>{a(),o=window.setTimeout(()=>{o=null,h(!0)},R)},u=()=>{a(),i=window.setTimeout(()=>{i=null,h(!1)},Pe)},L=()=>a();return e.addEventListener("pointerenter",d),e.addEventListener("pointerleave",u),t.addEventListener("pointerenter",L),()=>{a(),e.removeEventListener("pointerenter",d),e.removeEventListener("pointerleave",u),t.removeEventListener("pointerenter",L)}},[R,T]);const Ee=e=>{e.kind==="checkbox"?(I(`已切换「${e.zh} ${e.en}」· 标★=${!K}`),be(t=>!t)):I(`已激活「${e.zh} ${e.en}」(演示动作 demo action)`),y(`选中「${e.zh} ${e.en}」item-activation`),C.current?.focus()},Se=e=>{I(`已选「移动到… → ${e.zh} ${e.en}」(演示动作 demo action)`),y(`选中子菜单项「${e.zh} ${e.en}」`),C.current?.focus()},[N,ie]=r.useState(0),Re=r.useRef(N);Re.current=N;const _=r.useRef(new Map),U=e=>{ie(e),_.current.get(e)?.focus()},ze=()=>{h(!0),requestAnimationFrame(()=>{$.current?.querySelector("button")?.focus()})},Ce=e=>{const t=N<g.length?N:0,o=g[t];if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();const i=g.length;U(e.key==="ArrowDown"?(t+1)%i:(t-1+i)%i)}else e.key==="Home"?(e.preventDefault(),U(0)):e.key==="End"?(e.preventDefault(),U(g.length-1)):e.key==="ArrowRight"&&o?.kind==="submenu"?(e.preventDefault(),ze()):e.key==="Tab"&&y("Tab 离开 Tab-out")},$e=ne==="pointer"?"右键 right-click":ne==="keyboard"?"Shift+F10 / Menu 键":"默认锚点 default-anchor";return n.jsxs(Me,{entryId:Y,schema:J,children:[n.jsxs("div",{className:"cm-stage",children:[n.jsxs("div",{className:"cm-main",children:[n.jsxs("div",{className:"cm-field",ref:k,onContextMenu:ye,children:[n.jsxs("article",{className:"cm-doc",ref:C,tabIndex:0,"aria-label":"会议纪要文档卡:右键或 Shift+F10 打开操作菜单 Document card: right-click or Shift+F10 for the action menu",onKeyDown:we,children:[n.jsx("h4",{children:"会议纪要 Q3 路线 Meeting notes"}),n.jsx("p",{children:"这张卡是可右键对象:在卡上任意点右键弹出操作菜单;聚焦本卡后按 Shift+F10(或 Menu 键)唤起同一份菜单。Right-click anywhere on this card, or focus it and press Shift+F10."}),n.jsx("span",{className:"cm-doc-img","aria-hidden":"true",children:"图片占位 image"})]}),l&&c&&n.jsx("span",{className:"cm-anchor-mark","aria-hidden":"true",style:{left:c.x,top:c.y}}),n.jsx("div",{className:"cm-menu",ref:F,role:"menu","aria-label":"文档操作菜单 Document actions","data-open":l&&s?"true":"false",style:s?{top:s.top,left:s.left}:void 0,onKeyDown:Ce,children:g.map((e,t)=>{const o=t>0?g[t-1]:null,i=z==="grouped"&&(!o||o.group!==e.group),a=z==="grouped"&&o&&o.group!==e.group;return n.jsxs(r.Fragment,{children:[a&&n.jsx("span",{role:"separator",className:"cm-sep"}),i&&n.jsx("span",{role:"none",className:"cm-cap",children:Fe[e.group]}),n.jsxs("button",{type:"button",ref:d=>{d?_.current.set(t,d):_.current.delete(t),e.kind==="submenu"&&(D.current=d)},role:e.kind==="checkbox"?"menuitemcheckbox":"menuitem","aria-checked":e.kind==="checkbox"?K:void 0,"aria-haspopup":e.kind==="submenu"?"menu":void 0,"aria-expanded":e.kind==="submenu"?x:void 0,tabIndex:N===t?0:-1,className:"cm-item","data-danger":e.danger?"true":void 0,"data-sub-open":e.kind==="submenu"&&x?"true":void 0,onFocus:()=>ie(t),onClick:()=>{e.kind==="submenu"?h(!0):Ee(e)},children:[e.kind==="checkbox"&&n.jsx("span",{className:"cm-check","aria-hidden":"true",children:K?"★":"☆"}),e.zh," ",e.en,e.kind==="submenu"&&n.jsx("span",{className:"cm-sub-arrow","aria-hidden":"true",children:"▸"})]})]},e.id)})}),l&&x&&V&&n.jsx("div",{className:"cm-sub",ref:$,role:"menu","aria-label":"移动到… Move to…",style:w?{top:w.top,left:w.left}:void 0,onKeyDown:e=>{e.key==="ArrowLeft"&&(e.preventDefault(),h(!1),D.current?.focus())},children:Be.map(e=>n.jsxs("button",{type:"button",role:"menuitem",className:"cm-item",onClick:()=>Se(e),children:[e.zh," ",e.en]},e.id))})]}),n.jsxs("div",{className:"cm-panel",role:"group","aria-label":"读数条 Readouts",children:[n.jsxs("span",{className:"cm-badge","data-ok":l?"true":void 0,children:[l?"菜单打开 open":"菜单关闭 closed"," · 唤起路径 ",$e]}),n.jsx("span",{className:"cm-badge","data-ok":s?String(s.inBounds):void 0,children:s?`请求 右下角 → 实际 ${s.flipV?"上":"下"}${s.flipH?"左":"右"}${s.flipV?" · flip 竖":""}${s.flipH?" · flip 横":""}${s.clamped?" · 钳制":""} · snapToEdges=${S}`:"方位判定待定位后采样…"}),n.jsx("span",{className:"cm-badge","data-ok":s?String(s.inBounds):void 0,children:s&&s.inBounds?`在场地界内 ✓ top ${s.top.toFixed(0)}px · left ${s.left.toFixed(0)}px · ${s.w}×${s.h}(锚 ${c?`${Math.round(c.x)},${Math.round(c.y)}`:"—"} · ${fe})`:s?"越界 ✗(snapToEdges=off,越界部分被场地裁切)":"坐标待采样…"}),n.jsx("span",{className:"cm-badge","data-ok":V?"true":"false",children:V?`子菜单:${x?"展开中":"待驻留"} · 指针延时 ${R}ms(键盘无延时)${w?` · 展开向 ${w.flipH?"左 flip":"右"}${w.shifted?" · 垂直平移":""}`:""}`:`子菜单:无子菜单项(itemCount=${T} < 4)`}),n.jsxs("span",{className:"cm-badge",children:["菜单高测量 ",s?`${s.h}px`:"…"," ≤ maxHeight=",Z,"px · 项数 ",g.length," · ",z]}),n.jsxs("span",{className:"cm-badge",children:["RM ",ve?"生效:立即显隐(翻转/读数可见)":"未生效:140ms 过渡"]}),n.jsxs("p",{className:"cm-status",role:"status",children:["上次动作:",he]}),n.jsxs("p",{className:"cm-status",role:"status",children:["上次关闭:",ge]}),n.jsxs("div",{className:"cm-vs","aria-label":"触发器锚与坐标锚的 O2 轴差对照 O2 axis difference",children:[n.jsx("strong",{children:"O2 轴差 · dropdown ②-①-① vs context menu ②-②-①"}),n.jsxs("dl",{children:[n.jsx("dt",{className:"vs-dd",children:"dropdown"}),n.jsx("dd",{children:"锚=触发器元素 · placement 定浮层贴边 · click/hover 开关"}),n.jsx("dt",{className:"vs-dd",children:"context menu"}),n.jsx("dd",{children:"锚=指针坐标(clientX/Y)· 无 placement,以点为角展开 · 右键/长按/Shift+F10"}),n.jsx("dt",{children:"共同内核"}),n.jsx("dd",{children:"role=menu + roving tabindex + Esc/点外关闭"}),n.jsx("dt",{children:"方言 dialect"}),n.jsx("dd",{children:"Radix=ContextMenu(词表 pending · P-03)——本 demo 纯自实现,不依赖该库"})]})]})]})]}),n.jsxs("div",{className:"cm-controls",role:"group","aria-label":"演示控制 Demo controls",children:[["on","off"].map(e=>n.jsx("button",{type:"button","aria-pressed":S===e,onClick:()=>m.set("snapToEdges",e),children:e==="on"?"贴边翻转 on":"直摆 off"},e)),["grouped","flat"].map(e=>n.jsx("button",{type:"button","aria-pressed":z===e,onClick:()=>m.set("groupMode",e),children:e==="grouped"?"分组 grouped":"单层 flat"},e)),n.jsx("button",{type:"button",onClick:()=>{const e=k.current;if(!e)return;const t=e.getBoundingClientRect();q(t.width*H.fx,t.height*H.fy,"default","默认锚点 default-anchor")},children:"默认锚点"}),n.jsx("button",{type:"button",onClick:()=>y("close() 命令"),children:"close()"})]}),n.jsxs("p",{className:"cm-hint",children:["右键卡上任意点(或场地任意处)在指针处弹菜单;聚焦文档卡按 Shift+F10 / Menu 键——双路径同一菜单。 默认锚点在右下区 → 菜单当场向上向左翻转;snapToEdges=off 按请求角直摆、越界被场地裁切(读数判「越界 ✗」)。 「移动到…」悬停驻留 ",R,"ms 后子菜单展开,键盘方向键无延时立即展开。",n.jsx("br",{}),'Right-click anywhere to pop the menu at the pointer; focus the card and press Shift+F10 / the Menu key — two paths, one menu. The default anchor sits bottom-right, so the menu flips up-and-left on the spot; snapToEdges=off places raw and the overflow is genuinely clipped (verdict "out of bounds"). The submenu opens after a ',R,"ms dwell, instantly from the keyboard."]})]}),n.jsx("style",{children:He})]})}export{_e as default};
