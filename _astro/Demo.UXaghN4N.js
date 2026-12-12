import{j as n}from"./jsx-runtime.D_zvdyIk.js";import{r as o}from"./index.DLkBFFtG.js";import{g as Pe}from"./shareLink.qrLZzbKf.js";import{D as Se}from"./DemoStage.Cw_spzkB.js";const Oe=[{id:"file",zh:"文件",en:"File",items:[{id:"new",zh:"新建",en:"New",kind:"item",group:0},{id:"open",zh:"打开…",en:"Open…",kind:"item",group:0},{id:"recent",zh:"打开最近",en:"Open Recent",kind:"item",group:0},{id:"autosave",zh:"自动保存",en:"Auto-save",kind:"checkbox",group:1},{id:"export",zh:"导出…",en:"Export…",kind:"item",group:1}]},{id:"edit",zh:"编辑",en:"Edit",items:[{id:"undo",zh:"撤销",en:"Undo",kind:"item",group:0},{id:"redo",zh:"重做",en:"Redo",kind:"item",group:0},{id:"cut",zh:"剪切",en:"Cut",kind:"item",group:1},{id:"copy",zh:"复制",en:"Copy",kind:"item",group:1},{id:"paste",zh:"粘贴",en:"Paste",kind:"item",group:1}]},{id:"view",zh:"查看",en:"View",items:[{id:"zoom-in",zh:"放大",en:"Zoom In",kind:"item",group:0},{id:"zoom-out",zh:"缩小",en:"Zoom Out",kind:"item",group:0},{id:"grid",zh:"网格",en:"Grid",kind:"checkbox",group:1},{id:"fullscreen",zh:"全屏",en:"Full Screen",kind:"item",group:1}]},{id:"window",zh:"窗口",en:"Window",items:[{id:"cascade",zh:"层叠",en:"Cascade",kind:"item",group:0},{id:"tile",zh:"平铺",en:"Tile",kind:"item",group:0},{id:"minimize",zh:"最小化",en:"Minimize",kind:"item",group:1}]},{id:"help",zh:"帮助",en:"Help",items:[{id:"shortcuts",zh:"快捷键",en:"Shortcuts",kind:"item",group:0},{id:"docs",zh:"文档",en:"Docs",kind:"item",group:0},{id:"about",zh:"关于",en:"About",kind:"item",group:1}]}],de={file:{zh:"文件面板:tablist 语义 = aria-selected + 面板就地换内容。没有浮层,没有 aria-expanded。",en:"File panel: tablist semantics = aria-selected + in-place panel swap. No overlay, no aria-expanded."},edit:{zh:"编辑面板:方向键漫游即选中(自动激活)——menubar 的方向键只漫游焦点、不选值,语义在此分岔。",en:"Edit panel: roving arrows select as they move (automatic activation) — a menubar's arrows only move focus, the semantics fork here."},view:{zh:"查看面板:同一根 roving tabindex 主干、同一套 Home/End——几何共享,语义分岔。",en:"View panel: the same roving-tabindex spine, the same Home/End — geometry shared, semantics forked."},window:{zh:"窗口面板:tablist 无收层通道(没有 light dismiss),menubar 的浮层要点外/Esc 收。",en:"Window panel: a tablist has no retract channels (no light dismiss); a menubar's popup closes on outside-click/Esc."},help:{zh:"帮助面板:读屏用户听到的是「页签」承诺(aria-selected),不是「菜单」承诺(aria-expanded)。",en:"Help panel: screen-reader users hear a tab promise (aria-selected), not a menu promise (aria-expanded)."}},K=2,E=2,Be=160,He=`
.mb-stage {
  position: absolute;
  inset: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 14px 16px;
}
.mb-field {
  position: relative;
  flex: 1 1 320px;
  min-height: 400px;
  border: 1px dashed color-mix(in srgb, currentColor 30%, transparent);
  border-radius: 14px;
  overflow: hidden;
  background: color-mix(in srgb, currentColor 4%, transparent);
  display: flex;
}
.mb-field[data-orientation="horizontal"] { flex-direction: column; }
.mb-field[data-orientation="vertical"] { flex-direction: row; }
/* mock 应用画布:常驻条的主内容区(条嵌在应用窗口布局里,不是浮层) */
.mb-canvas {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 10px;
  border: 1px dashed color-mix(in srgb, currentColor 24%, transparent);
  border-radius: 10px;
  font-size: 11px;
  opacity: 0.55;
  text-align: center;
  padding: 8px;
  min-height: 0;
}
/* 常驻条:布局常驻件(static flow,不 absolute;条本体永远可见) */
.mb-bar {
  display: flex;
  flex-wrap: nowrap;
  align-items: stretch;
  padding: 4px;
  gap: 2px;
  border-bottom: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  background: color-mix(in srgb, currentColor 3%, transparent);
  flex: none;
  z-index: 8;
}
.mb-field[data-orientation="vertical"] .mb-bar {
  flex-direction: column;
  border-bottom: 0;
  border-right: 1px solid color-mix(in srgb, currentColor 18%, transparent);
}
.mb-bar .mb-top {
  min-height: 44px;
  min-width: 44px;
  padding: 8px 12px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 12.5px;
  white-space: nowrap;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
}
.mb-field[data-orientation="vertical"] .mb-top { justify-content: flex-start; }
.mb-bar .mb-top[data-help="true"] { margin-left: auto; }
.mb-field[data-orientation="vertical"] .mb-top[data-help="true"] { margin-left: 0; margin-top: auto; }
.mb-bar .mb-top:hover:not(:focus-visible) { background: color-mix(in srgb, var(--accent, #6750a4) 12%, transparent); }
.mb-bar .mb-top:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: -2px; }
.mb-bar .mb-top[aria-expanded="true"], .mb-bar .mb-top[data-sub-open="true"] {
  background: color-mix(in srgb, var(--accent, #6750a4) 16%, transparent);
}
.mb-top .mb-caret { font-size: 10px; opacity: 0.65; }
/* 弹出子菜单:绝对定位浮层,锚在触发项几何上(触发器锚,②-①-① 纪律) */
.mb-popup {
  position: absolute;
  z-index: 9;
  width: 180px;
  padding: 4px;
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
.mb-popup[data-open="true"] { opacity: 1; visibility: visible; transform: none; pointer-events: auto; }
.mb-sep { display: block; height: 1px; margin: 4px 6px; background: color-mix(in srgb, currentColor 16%, transparent); }
.mb-mitem {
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
.mb-mitem:hover:not(:focus-visible) { background: color-mix(in srgb, var(--accent, #6750a4) 12%, transparent); }
.mb-mitem:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: -2px; }
.mb-mitem .mb-check { font-size: 11px; color: var(--accent, #6750a4); min-width: 16px; }
/* tablist 对照档:面板就地换内容(无浮层) */
.mb-tabpanel {
  flex: 1;
  margin: 10px;
  border: 1px dashed color-mix(in srgb, var(--accent, #6750a4) 40%, transparent);
  border-radius: 10px;
  padding: 10px 12px;
  font-size: 12px;
  line-height: 1.65;
  min-height: 0;
}
.mb-tabpanel strong { display: block; margin-bottom: 4px; }
/* 读数条 */
.mb-panel {
  flex: 1 1 210px;
  min-width: 200px;
  max-width: 320px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 12px;
  overflow: auto;
}
.mb-badge {
  align-self: flex-start;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
}
.mb-badge[data-ok="true"] { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.mb-badge[data-ok="false"] { border-color: #d64545; color: #d64545; }
.mb-status { margin: 0; min-height: 17px; font-size: 11.5px; color: var(--text-faint, #666); }
.mb-vs {
  border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  border-radius: 10px;
  padding: 8px 10px;
  font-size: 11px;
  line-height: 1.65;
}
.mb-vs strong { font-size: 11px; }
.mb-vs dl { margin: 4px 0 0; display: grid; grid-template-columns: 128px 1fr; gap: 1px 8px; }
.mb-vs dt { color: var(--text-faint, #666); }
.mb-vs dd { margin: 0; }
.mb-vs .vs-dd { color: var(--accent, #6750a4); font-weight: 600; }
.mb-controls {
  position: absolute;
  right: 12px;
  top: 12px;
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 4px;
  max-width: 56%;
  z-index: 10;
}
.mb-controls button {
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
.mb-controls button:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: 2px; }
.mb-controls button:hover { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.mb-controls button[aria-pressed="true"] {
  background: color-mix(in srgb, var(--accent, #6750a4) 18%, transparent);
  border-color: var(--accent, #6750a4);
  color: var(--accent, #6750a4);
  font-weight: 600;
}
.mb-hint { margin: 0; font-size: 11.5px; line-height: 1.6; opacity: 0.72; }
@media (prefers-reduced-motion: reduce) {
  .mb-popup { transition: none; }
}
`;function Ge({entryId:Q,schema:ee}){const d=Pe(Q,ee),q=()=>({orientation:d.get("orientation"),submenuOpen:d.get("submenuOpen"),submenuDelay:d.get("submenuDelay"),role:d.get("role"),itemCount:d.get("itemCount"),submenuFlip:d.get("submenuFlip")}),[ue,te]=o.useState(q);o.useEffect(()=>{const e=d.subscribe(()=>te(q()));return te(q()),e},[d]);const{orientation:g,submenuOpen:G,submenuDelay:T,role:A,itemCount:L,submenuFlip:j}=ue,pe=o.useRef(null),ne=o.useRef(null),U=o.useRef(null),b=g==="horizontal",c=Oe.slice(0,L),s=A==="menubar",[r,y]=o.useState(0),[F,me]=o.useState("demo-default"),[f,h]=o.useState(0),[P,re]=o.useState(0),[l,oe]=o.useState(null),[be,ie]=o.useState("—"),[fe,z]=o.useState("—"),[V,he]=o.useState({}),[xe,ge]=o.useState(!1),[ae,ve]=o.useState(0),u=r!==null?c[r]??null:null;o.useEffect(()=>{const e=window.matchMedia("(prefers-reduced-motion: reduce)"),t=()=>ge(e.matches);return t(),e.addEventListener("change",t),()=>e.removeEventListener("change",t)},[]);const $=e=>{y(t=>t===null?t:null),z(e)},S=(e,t,i)=>{y(e),me(t),re(0),z("—"),i&&ve(a=>a+1)};o.useEffect(()=>{!s&&r!==null&&(y(null),z("role=tablist 对照档:无浮层语义"))},[s,r]),o.useEffect(()=>{r!==null&&r>=c.length&&(y(null),z(`顶项被裁(itemCount=${L} < ${r+1})`))},[c.length,L,r]);const k=o.useRef(new Map),O=o.useRef(new Map),W=e=>{h(e),k.current.get(e)?.focus()},B=e=>{re(e),O.current.get(e)?.focus()};o.useLayoutEffect(()=>{ae===0||r===null||O.current.get(0)?.focus()},[ae,r]);const se=()=>{const e=pe.current,t=U.current,i=r!==null?k.current.get(r):null;if(!e||!t||!i||r===null)return;const a=e.getBoundingClientRect(),w=i.getBoundingClientRect(),p=t.offsetWidth,D=t.offsetHeight;if(p<8||D<8)return;const Z=w.left-a.left,_=w.right-a.left,Ae=w.top-a.top,Le=w.bottom-a.top;let m,x,X=!1,J=!1;if(b){if(m=Z,x=Le+K,j==="on"){m+p>a.width-E&&_-p>a.width-(m+p)&&(m=_-p,X=!0);const R=a.height-D-E;x>R&&(x=Math.max(E,R),J=!0)}}else if(m=_+K,x=Ae,j==="on"){m+p>a.width-E&&Z-K-p>a.width-(m+p)&&(m=Z-K-p,X=!0);const R=a.height-D-E;x>R&&(x=Math.max(E,R),J=!0)}const Fe=m>=0&&x>=0&&m+p<=a.width+1&&x+D<=a.height+1;oe({top:x,left:m,flipH:X,shifted:J,inBounds:Fe,w:p,h:D})},H=o.useRef(se);H.current=se;const Y=o.useRef(null);o.useLayoutEffect(()=>{if(r===null||!s){oe(null);return}H.current();const e=requestAnimationFrame(()=>{const t=requestAnimationFrame(()=>H.current());Y.current=()=>cancelAnimationFrame(t)});return()=>{cancelAnimationFrame(e),Y.current?.(),Y.current=null}},[r,s,g,j,L]),o.useEffect(()=>{if(r===null)return;const e=()=>H.current();return window.addEventListener("resize",e),()=>window.removeEventListener("resize",e)},[r]),o.useEffect(()=>{if(r===null||!s)return;const e=t=>{if(t.button!==0)return;const i=t.target;i&&(ne.current?.contains(i)||U.current?.contains(i))||$("点外关闭 outside-click")};return document.addEventListener("pointerdown",e),()=>document.removeEventListener("pointerdown",e)},[r,s]),o.useEffect(()=>{if(r===null||!s)return;const e=t=>{if(t.key!=="Escape")return;const i=r;y(null),z("Esc 键 Esc key"),i!==null&&(h(i),k.current.get(i)?.focus())};return document.addEventListener("keydown",e),()=>document.removeEventListener("keydown",e)},[r,s]);const ke=e=>{if(e.kind==="checkbox"){const i=!V[e.id];he(a=>({...a,[e.id]:i})),ie(`已切换「${e.zh} ${e.en}」· aria-checked=${i}`)}else ie(`已激活「${e.zh} ${e.en}」(演示动作 demo action)`);$(`选中「${e.zh} ${e.en}」item-activation`);const t=r;t!==null&&(h(t),k.current.get(t)?.focus())},le=b?"ArrowLeft":"ArrowUp",M=b?"ArrowRight":"ArrowDown",we=b?"ArrowDown":"ArrowRight",C=e=>{h(e),S(e,"keyboard",!0)},ye=e=>{const t=c.length;if(A==="tablist"){if(e.key===le||e.key===M){e.preventDefault();const i=e.key===M?1:-1;h(a=>(a+i+t)%t)}else e.key==="Home"?(e.preventDefault(),h(0)):e.key==="End"&&(e.preventDefault(),h(t-1));return}if(e.key===le||e.key===M){e.preventDefault();const i=e.key===M?1:-1,a=(f+i+t)%t;r!==null?C(a):W(a)}else e.key==="Home"?(e.preventDefault(),r!==null?C(0):W(0)):e.key==="End"?(e.preventDefault(),r!==null?C(t-1):W(t-1)):e.key===we||e.key==="Enter"||e.key===" "?(e.preventDefault(),S(f,"keyboard",!0)):e.key==="Tab"&&r!==null&&$("Tab 离开 Tab-out")},ze=e=>{if(r===null)return;const t=c[r];if(!t)return;const i=t.items.length;if(e.key==="ArrowDown")e.preventDefault(),B((P+1)%i);else if(e.key==="ArrowUp")e.preventDefault(),B((P-1+i)%i);else if(e.key==="Home")e.preventDefault(),B(0);else if(e.key==="End")e.preventDefault(),B(i-1);else if(e.key==="ArrowRight")e.preventDefault(),C((r+1)%c.length);else if(e.key==="ArrowLeft")if(e.preventDefault(),b)C((r-1+c.length)%c.length);else{const a=r;y(null),z("← 回顶层 Left-to-parent"),h(a),k.current.get(a)?.focus()}},v=o.useRef(null),N=o.useRef(null),I=()=>{v.current!==null&&window.clearTimeout(v.current),N.current!==null&&window.clearTimeout(N.current),v.current=null,N.current=null};o.useEffect(()=>I,[]);const Ee=e=>{if(!s||(I(),r===e))return;(G==="on-hover"||r!==null)&&(v.current=window.setTimeout(()=>{v.current=null,S(e,"pointer",!1)},T))},ce=()=>{v.current!==null&&(window.clearTimeout(v.current),v.current=null),r!==null&&F==="pointer"&&(I(),N.current=window.setTimeout(()=>{N.current=null,$("移出宽限收起 leave-grace")},Be))},je=()=>{I()},$e=e=>t=>{if(A==="tablist"){h(e);return}t.stopPropagation(),r===e&&F==="pointer"?$("再次点击收起 toggle"):S(e,"pointer",!1)},Ce=F==="pointer"?"指针 pointer":F==="keyboard"?"键盘 keyboard":"演示默认 demo-default",Ne=s?"role=menubar":"role=tablist(对照档)",De=b?"主轴 ←/→ · 开层 Enter/Space/↓":"主轴 ↑/↓ · 开层 Enter/Space/→",Re=l?b?l.flipH?"右对齐 flip 横":"正下左对齐":l.flipH?"左侧 flip 横":"右侧顶对齐":"—",Te=b?"触发项正下左对齐":"触发项右侧顶对齐";return n.jsxs(Se,{entryId:Q,schema:ee,children:[n.jsxs("div",{className:"mb-stage",children:[n.jsxs("div",{className:"mb-field","data-orientation":g,children:[n.jsx("div",{className:"mb-bar",ref:ne,role:s?"menubar":"tablist","aria-orientation":g,"aria-label":s?"应用菜单条 App menubar":"页签对照条 Tab list (contrast)",onKeyDown:ye,children:c.map((e,t)=>{const i=s&&r===t;return n.jsxs("button",{type:"button",id:`mb-top-${e.id}`,ref:a=>{a?k.current.set(t,a):k.current.delete(t)},role:s?"menuitem":"tab","aria-haspopup":s?"menu":void 0,"aria-expanded":s?i:void 0,"aria-selected":s?void 0:f===t,"aria-controls":s?void 0:"mb-tabpanel",tabIndex:f===t?0:-1,className:"mb-top","data-help":e.id==="help"?"true":void 0,"data-sub-open":i?"true":void 0,onPointerEnter:()=>Ee(t),onPointerLeave:ce,onClick:$e(t),children:[e.zh," ",e.en,s&&n.jsx("span",{className:"mb-caret","aria-hidden":"true",children:"▾"})]},e.id)})}),s?u?n.jsx("div",{className:"mb-popup",ref:U,role:"menu","aria-label":`${u.zh} ${u.en}`,"data-open":l?"true":"false",style:l?{top:l.top,left:l.left}:void 0,onKeyDown:ze,onPointerEnter:je,onPointerLeave:ce,children:u.items.map((e,t)=>{const i=t>0?u.items[t-1]:null,a=i&&i.group!==e.group;return n.jsxs(o.Fragment,{children:[a&&n.jsx("span",{role:"separator",className:"mb-sep"}),n.jsxs("button",{type:"button",ref:w=>{w?O.current.set(t,w):O.current.delete(t)},role:e.kind==="checkbox"?"menuitemcheckbox":"menuitem","aria-checked":e.kind==="checkbox"?!!V[e.id]:void 0,tabIndex:P===t?0:-1,className:"mb-mitem",onClick:()=>ke(e),children:[e.kind==="checkbox"&&n.jsx("span",{className:"mb-check","aria-hidden":"true",children:V[e.id]?"☑":"☐"}),e.zh," ",e.en]})]},e.id)})}):null:n.jsxs("div",{className:"mb-tabpanel",id:"mb-tabpanel",role:"tabpanel","aria-labelledby":`mb-top-${c[f]?.id??""}`,children:[n.jsxs("strong",{children:[c[f]?.zh," ",c[f]?.en]}),de[c[f]?.id??""]?.zh,n.jsx("br",{}),de[c[f]?.id??""]?.en]}),s&&n.jsx("div",{className:"mb-canvas","aria-hidden":"true",children:"mock 应用画布 app canvas —— 常驻条嵌在布局里(非浮层),弹层浮在画布之上;聚焦顶项后 Enter/开层键开子菜单"})]}),n.jsxs("div",{className:"mb-panel","aria-label":"读数条 Readouts",children:[n.jsxs("span",{className:"mb-badge","data-ok":"true",children:["常驻条 persistent · ",Ne," · ",g," · 顶项 ",c.length,"/5(帮助恒居右缘,演示布局)"]}),n.jsx("span",{className:"mb-badge","data-ok":s?r!==null:void 0,children:s?`展开层:${u?`${u.zh} ${u.en}`:"无"} · 开层路径 ${Ce}${u?` · 层内焦点第 ${P+1}/${u.items.length} 项`:""}`:"展开层:无(tablist 无浮层语义 · 面板就地换内容)"}),n.jsx("span",{className:"mb-badge","data-ok":l?String(l.inBounds):void 0,children:l?`请求 ${Te} → 实际 ${Re}${l.shifted?" · 垂直钳制":""} · submenuFlip=${j}`:s?"方位判定待开层后采样…":"方位判定不适用(tablist 无浮层)"}),n.jsx("span",{className:"mb-badge","data-ok":l?String(l.inBounds):void 0,children:l&&l.inBounds?`在场地界内 ✓ top ${l.top.toFixed(0)}px · left ${l.left.toFixed(0)}px · ${l.w}×${l.h}(锚=触发项 ${u?u.zh:"—"} 的几何)`:l?"越界 ✗(submenuFlip=off,越界部分被场地裁切)":s?"坐标待采样…":"坐标不适用"}),n.jsx("span",{className:"mb-badge","data-ok":"true",children:s?`指针延时 ${T}ms(键盘无延时)· ${G==="on-hover"?"on-hover:悬驻即候":"on-click:先点开后悬停切换"}`:"方向键漫游即选中(自动激活)· 无浮层无收层通道"}),n.jsx("span",{className:"mb-badge","data-ok":"true",children:s?`${g} · ${De} · 层内 ${b?"←/→ 切顶项并开其层":"→ 切下一顶项 · ← 回顶层焦点归父项"}`:`${g} · ${b?"←/→":"↑/↓"} 漫游即选中 · Home/End 跳首尾`}),n.jsxs("span",{className:"mb-badge",children:["roving tabindex · 条上焦点 顶项 ",f+1,"/",c.length," · RM"," ",xe?"生效:立即显隐(翻转/读数可见)":"未生效:140ms 过渡"]}),n.jsxs("p",{className:"mb-status",role:"status",children:["上次动作:",be]}),n.jsxs("p",{className:"mb-status",role:"status",children:["上次关闭:",fe]}),n.jsxs("div",{className:"mb-vs","aria-label":"O2/O3 双轴差对照 O2/O3 axis difference",children:[n.jsx("strong",{children:"O2/O3 双轴差 · menubar ②-③-③ vs dropdown ②-①-① vs context menu ②-②-①"}),n.jsxs("dl",{children:[n.jsx("dt",{className:"vs-dd",children:"menubar"}),n.jsx("dd",{children:"条=常驻件(O2 视口锚 × O3 持久③)· 弹层=触发项锚+暂驻(归 ②-①-①)"}),n.jsx("dt",{className:"vs-dd",children:"dropdown"}),n.jsx("dd",{children:"单浮层锚触发器 × 暂驻①——条不存在,浮层即全部"}),n.jsx("dt",{className:"vs-dd",children:"context menu"}),n.jsx("dd",{children:"锚=指针坐标(clientX/Y)× 暂驻①——无触发器可贴"}),n.jsx("dt",{children:"共同内核"}),n.jsx("dd",{children:"role=menu/menuitem + roving tabindex + Esc/点外关闭"}),n.jsx("dt",{children:"双挂 dialect"}),n.jsx("dd",{children:"menubar broader 双亲 = overlay + window-panel(25a 注记 4)——条持久与层暂驻同体,双挂的几何根源"})]})]})]}),n.jsxs("div",{className:"mb-controls",role:"group","aria-label":"演示控制 Demo controls",children:[["horizontal","vertical"].map(e=>n.jsx("button",{type:"button","aria-pressed":g===e,onClick:()=>d.set("orientation",e),children:e==="horizontal"?"横向 h":"纵向 v"},e)),["on-hover","on-click"].map(e=>n.jsx("button",{type:"button","aria-pressed":G===e,onClick:()=>d.set("submenuOpen",e),children:e==="on-hover"?"悬驻开":"点开后悬停"},e)),["menubar","tablist"].map(e=>n.jsx("button",{type:"button","aria-pressed":A===e,onClick:()=>d.set("role",e),children:e==="menubar"?"menubar":"tablist 对照"},e)),["on","off"].map(e=>n.jsx("button",{type:"button","aria-pressed":j===e,onClick:()=>d.set("submenuFlip",e),children:e==="on"?"翻转 on":"直摆 off"},e))]}),n.jsxs("p",{className:"mb-hint",children:["常驻条永远在场;默认「文件」层展开(演示默认,读数如实标注)。「帮助」贴右缘——聚焦后 Enter/开层键开层, 弹层请求角越界当场翻到右对齐(submenuFlip=off 则直摆被裁、判「越界 ✗」)。方向键主轴随横竖翻转; 悬驻「编辑」",T,"ms 开层,键盘无延时;Esc 收层焦点归还,Tab 出条收层。",n.jsx("br",{}),`The bar is always present; the File layer opens by default (demo default, honestly labeled). Help hugs the right edge — focus it, press Enter/the open key, and the popup's overflow flips to right-align (submenuFlip=off places raw and is genuinely clipped, verdict "out of bounds"). The arrow main axis flips with orientation; hovering Edit opens after `,T,"ms, instantly from the keyboard; Esc retracts with focus returned, Tab-out retracts."]})]}),n.jsx("style",{children:He})]})}export{Ge as default};
