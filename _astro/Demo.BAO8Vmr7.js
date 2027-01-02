import{j as n}from"./jsx-runtime.D_zvdyIk.js";import{r as a}from"./index.DLkBFFtG.js";import{g as He}from"./color.wuk2HjYX.js";import{D as Ve}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const Me=[{id:"file",zh:"文件",en:"File",items:[{id:"new",zh:"新建",en:"New",kind:"item",group:0},{id:"open",zh:"打开…",en:"Open…",kind:"item",group:0},{id:"recent",zh:"打开最近",en:"Open Recent",kind:"item",group:0},{id:"autosave",zh:"自动保存",en:"Auto-save",kind:"checkbox",group:1},{id:"export",zh:"导出…",en:"Export…",kind:"item",group:1}]},{id:"edit",zh:"编辑",en:"Edit",items:[{id:"undo",zh:"撤销",en:"Undo",kind:"item",group:0},{id:"redo",zh:"重做",en:"Redo",kind:"item",group:0},{id:"cut",zh:"剪切",en:"Cut",kind:"item",group:1},{id:"copy",zh:"复制",en:"Copy",kind:"item",group:1},{id:"paste",zh:"粘贴",en:"Paste",kind:"item",group:1}]},{id:"view",zh:"查看",en:"View",items:[{id:"zoom-in",zh:"放大",en:"Zoom In",kind:"item",group:0},{id:"zoom-out",zh:"缩小",en:"Zoom Out",kind:"item",group:0},{id:"grid",zh:"网格",en:"Grid",kind:"checkbox",group:1},{id:"fullscreen",zh:"全屏",en:"Full Screen",kind:"item",group:1}]},{id:"window",zh:"窗口",en:"Window",items:[{id:"cascade",zh:"层叠",en:"Cascade",kind:"item",group:0},{id:"tile",zh:"平铺",en:"Tile",kind:"item",group:0},{id:"minimize",zh:"最小化",en:"Minimize",kind:"item",group:1}]},{id:"help",zh:"帮助",en:"Help",items:[{id:"shortcuts",zh:"快捷键",en:"Shortcuts",kind:"item",group:0},{id:"docs",zh:"文档",en:"Docs",kind:"item",group:0},{id:"about",zh:"关于",en:"About",kind:"item",group:1}]}],be={file:{zh:"文件面板:tablist 语义 = aria-selected + 面板就地换内容。没有浮层,没有 aria-expanded。",en:"File panel: tablist semantics = aria-selected + in-place panel swap. No overlay, no aria-expanded."},edit:{zh:"编辑面板:方向键漫游即选中(自动激活)——menubar 的方向键只漫游焦点、不选值,语义在此分岔。",en:"Edit panel: roving arrows select as they move (automatic activation) — a menubar's arrows only move focus, the semantics fork here."},view:{zh:"查看面板:同一根 roving tabindex 主干、同一套 Home/End——几何共享,语义分岔。",en:"View panel: the same roving-tabindex spine, the same Home/End — geometry shared, semantics forked."},window:{zh:"窗口面板:tablist 无收层通道(没有 light dismiss),menubar 的浮层要点外/Esc 收。",en:"Window panel: a tablist has no retract channels (no light dismiss); a menubar's popup closes on outside-click/Esc."},help:{zh:"帮助面板:读屏用户听到的是「页签」承诺(aria-selected),不是「菜单」承诺(aria-expanded)。",en:"Help panel: screen-reader users hear a tab promise (aria-selected), not a menu promise (aria-expanded)."}},W=2,D=2,Ie=160,h=180,fe=96,We=`
.mb-stage {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 48px 16px 12px; /* 顶边 48px 让开铭牌:横向条首项「文件 File」此前压在铭牌下(V26) */
}
/* 主行:场地 + 读数面板并排(V26:控件行 / 提示行各自占一行文档流,不再绝对定位叠印) */
.mb-main {
  display: flex;
  gap: 12px;
  flex: 1 1 auto;
  min-height: 0;
}
.mb-field {
  position: relative;
  flex: 1 1 320px;
  min-height: 0;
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
  color: var(--text-dim, #47546b); /* V26:去 0.55 降透明(探针 类4),改主题次级 token,仍视觉退后 */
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
.mb-top .mb-caret { font-size: 10px; } /* V26:去 0.65 降透明(探针 类4),装饰性箭头继承条目字色即达 AA */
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
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 12px;
  overflow: auto;
}
.mb-badge {
  align-self: flex-start;
  padding: 1px 7px;
  border-radius: 999px;
  font-size: 10.5px;
  line-height: 1.35;
  font-weight: 600;
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
}
.mb-badge[data-ok="true"] { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.mb-badge[data-ok="false"] { border-color: #d64545; color: #d64545; }
.mb-status { margin: 0; min-height: 15px; font-size: 11px; color: var(--text-faint, #666); }
.mb-vs {
  border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  border-radius: 10px;
  padding: 6px 9px;
  font-size: 10.5px;
  line-height: 1.5;
}
.mb-vs strong { font-size: 10.5px; }
.mb-vs dl { margin: 3px 0 0; display: grid; grid-template-columns: 96px 1fr; gap: 1px 8px; }
.mb-vs dt { color: var(--text-faint, #666); }
.mb-vs dd { margin: 0; }
.mb-vs .vs-dd { color: var(--accent, #6750a4); font-weight: 600; }
/* 控件行:文档流自带一行(可换行),不再绝对定位压住读数芯片 / 撞上菜单条(V26) */
.mb-controls {
  flex: none;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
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
  color: var(--accent-strong, #4b74d8); /* 浅色主题 accent 对 18% 淡底仅 3.56:1,用加深档(V26) */
  font-weight: 600;
}
.mb-hint { margin: 0; flex: none; font-size: 10.5px; line-height: 1.45; opacity: 0.72; }
/* V27 窄屏档:舞台改文档流随内容长高(单栏档舞台只有 320 高:菜单条 + 画布 + 读数挤不下,提示行被裁);
   铭牌已隐藏,顶边不再留 48px;读数面板挪到场地下方(条本体最小内容宽约 474px,并排时场地放不下整条) */
@media (max-width: 900px) {
  .mb-stage { position: static; width: 100%; padding: 12px 16px; }
  .mb-main { flex: none; flex-direction: column; }
  .mb-field { min-height: 300px; }
  .mb-panel { flex: none; min-width: 0; max-width: none; }
}
/* V27 手机档:菜单条比场地宽(5 项约 474px),条自身横向滚动,条本体永远可见 */
@media (max-width: 640px) {
  .mb-stage { padding: 0; }
  /* V31 窄屏:菜单条仍是一条(menubar 的形就是单行横条;换成两行后常驻展开的「文件」弹层会盖住下一行的条目),
     照旧整条横滚——原先滚动条被关掉,360 档只见 3/5 项、没有任何「右边还有」的提示。补一条右缘 28px 渐隐带:
     mask 作用在滚动口上,条目从它下面滚过;支持 scroll() 时间线的浏览器里渐隐带随滚动位置移出(滚到头末项完整),
     不支持的浏览器停在起点那一帧(渐隐常在)。纵向条不横滚,不挂 */
  .mb-field[data-orientation="horizontal"] .mb-bar {
    overflow-x: auto;
    scrollbar-width: thin;
    mask-image: linear-gradient(to right, #000 calc(100% - 28px), transparent);
    mask-size: calc(100% + 28px) 100%;
    mask-repeat: no-repeat;
    mask-position: -28px 0;
  }
  @supports (animation-timeline: scroll()) {
    .mb-field[data-orientation="horizontal"] .mb-bar {
      animation: mb-edge-fade linear both;
      animation-timeline: scroll(self inline);
    }
  }
  .mb-top { flex: none; } /* 条目不收缩(收缩后 nowrap 的文字互相叠印) */
}
@keyframes mb-edge-fade {
  to { mask-position: 0 0; }
}
@media (prefers-reduced-motion: reduce) {
  .mb-popup { transition: none; }
}
`;function Ze({entryId:te,schema:ne}){const d=He(te,ne),K=()=>({orientation:d.get("orientation"),submenuOpen:d.get("submenuOpen"),submenuDelay:d.get("submenuDelay"),role:d.get("role"),itemCount:d.get("itemCount"),submenuFlip:d.get("submenuFlip")}),[he,re]=a.useState(K);a.useEffect(()=>{const e=d.subscribe(()=>re(K()));return re(K()),e},[d]);const{orientation:x,submenuOpen:U,submenuDelay:A,role:P,itemCount:T,submenuFlip:k}=he,q=a.useRef(null),oe=a.useRef(null),O=a.useRef(null),m=x==="horizontal",c=Me.slice(0,T),s=P==="menubar",[r,z]=a.useState(0),[F,xe]=a.useState("demo-default"),[b,f]=a.useState(0),[L,ie]=a.useState(0),[l,ae]=a.useState(null),[ge,se]=a.useState("—"),[ve,E]=a.useState("—"),[G,ke]=a.useState({}),[we,ye]=a.useState(!1),[le,ze]=a.useState(0),p=r!==null?c[r]??null:null;a.useEffect(()=>{const e=window.matchMedia("(prefers-reduced-motion: reduce)"),t=()=>ye(e.matches);return t(),e.addEventListener("change",t),()=>e.removeEventListener("change",t)},[]);const j=e=>{z(t=>t===null?t:null),E(e)},S=(e,t,i)=>{z(e),xe(t),ie(0),E("—"),i&&ze(o=>o+1)};a.useEffect(()=>{!s&&r!==null&&(z(null),E("role=tablist 对照档:无浮层语义"))},[s,r]),a.useEffect(()=>{r!==null&&r>=c.length&&(z(null),E(`顶项被裁(itemCount=${T} < ${r+1})`))},[c.length,T,r]);const g=a.useRef(new Map),B=a.useRef(new Map),_=e=>{f(e),g.current.get(e)?.focus()},H=e=>{ie(e),B.current.get(e)?.focus()};a.useLayoutEffect(()=>{le===0||r===null||B.current.get(0)?.focus()},[le,r]);const ce=()=>{const e=q.current,t=O.current,i=r!==null?g.current.get(r):null;if(!e||!t||!i||r===null)return;const o=e.getBoundingClientRect();if(o.width<fe+16||o.height<48)return;const w=i.getBoundingClientRect(),Z=w.left-o.left,X=w.right-o.left,Le=w.top-o.top,Se=w.bottom-o.top;let u,y,J=!1,ue=!1;m?(u=Z,y=Se+W,k==="on"&&u+h>o.width-D&&X-h>o.width-(u+h)&&(u=X-h,J=!0)):(u=X+W,y=Le,k==="on"&&u+h>o.width-D&&Z-W-h>o.width-(u+h)&&(u=Z-W-h,J=!0));let me=!1;if(k==="on"){const C=o.width-D-u,ee=h>C?`${Math.max(fe,Math.floor(C))}px`:"";t.style.maxWidth!==ee&&(t.style.maxWidth=ee),me=ee!==""}else t.style.maxWidth&&(t.style.maxWidth="");const Q=t.offsetWidth,I=t.offsetHeight;if(Q<8||I<8)return;if(k==="on"){const C=o.height-I-D;y>C&&(y=Math.max(D,C),ue=!0)}const Be=u>=0&&y>=0&&u+Q<=o.width+1&&y+I<=o.height+1;ae({top:y,left:u,flipH:J,shifted:ue,capped:me,inBounds:Be,w:Q,h:I})},$=a.useRef(ce);$.current=ce;const Y=a.useRef(null);a.useLayoutEffect(()=>{if(r===null||!s){ae(null);return}$.current();const e=requestAnimationFrame(()=>{const t=requestAnimationFrame(()=>$.current());Y.current=()=>cancelAnimationFrame(t)});return()=>{cancelAnimationFrame(e),Y.current?.(),Y.current=null}},[r,s,x,k,T]),a.useEffect(()=>{if(r===null)return;const e=()=>$.current();return window.addEventListener("resize",e),()=>window.removeEventListener("resize",e)},[r]),a.useEffect(()=>{if(r===null||!s||typeof ResizeObserver>"u")return;const e=q.current,t=O.current,i=g.current.get(r);if(!e||!t||!i)return;const o=new ResizeObserver(()=>$.current());return o.observe(e),o.observe(t),o.observe(i),()=>o.disconnect()},[r,s]),a.useEffect(()=>{if(r===null||!s)return;const e=t=>{if(t.button!==0)return;const i=t.target;i&&(oe.current?.contains(i)||O.current?.contains(i))||j("点外关闭 outside-click")};return document.addEventListener("pointerdown",e),()=>document.removeEventListener("pointerdown",e)},[r,s]),a.useEffect(()=>{if(r===null||!s)return;const e=t=>{if(t.key!=="Escape")return;const i=r;z(null),E("Esc 键 Esc key"),i!==null&&(f(i),g.current.get(i)?.focus())};return document.addEventListener("keydown",e),()=>document.removeEventListener("keydown",e)},[r,s]);const Ee=e=>{if(e.kind==="checkbox"){const i=!G[e.id];ke(o=>({...o,[e.id]:i})),se(`已切换「${e.zh} ${e.en}」· aria-checked=${i}`)}else se(`已激活「${e.zh} ${e.en}」(演示动作 demo action)`);j(`选中「${e.zh} ${e.en}」item-activation`);const t=r;t!==null&&(f(t),g.current.get(t)?.focus())},de=m?"ArrowLeft":"ArrowUp",V=m?"ArrowRight":"ArrowDown",je=m?"ArrowDown":"ArrowRight",N=e=>{f(e),S(e,"keyboard",!0)},$e=e=>{const t=c.length;if(P==="tablist"){if(e.key===de||e.key===V){e.preventDefault();const i=e.key===V?1:-1;f(o=>(o+i+t)%t)}else e.key==="Home"?(e.preventDefault(),f(0)):e.key==="End"&&(e.preventDefault(),f(t-1));return}if(e.key===de||e.key===V){e.preventDefault();const i=e.key===V?1:-1,o=(b+i+t)%t;r!==null?N(o):_(o)}else e.key==="Home"?(e.preventDefault(),r!==null?N(0):_(0)):e.key==="End"?(e.preventDefault(),r!==null?N(t-1):_(t-1)):e.key===je||e.key==="Enter"||e.key===" "?(e.preventDefault(),S(b,"keyboard",!0)):e.key==="Tab"&&r!==null&&j("Tab 离开 Tab-out")},Ne=e=>{if(r===null)return;const t=c[r];if(!t)return;const i=t.items.length;if(e.key==="ArrowDown")e.preventDefault(),H((L+1)%i);else if(e.key==="ArrowUp")e.preventDefault(),H((L-1+i)%i);else if(e.key==="Home")e.preventDefault(),H(0);else if(e.key==="End")e.preventDefault(),H(i-1);else if(e.key==="ArrowRight")e.preventDefault(),N((r+1)%c.length);else if(e.key==="ArrowLeft")if(e.preventDefault(),m)N((r-1+c.length)%c.length);else{const o=r;z(null),E("← 回顶层 Left-to-parent"),f(o),g.current.get(o)?.focus()}},v=a.useRef(null),R=a.useRef(null),M=()=>{v.current!==null&&window.clearTimeout(v.current),R.current!==null&&window.clearTimeout(R.current),v.current=null,R.current=null};a.useEffect(()=>M,[]);const Re=e=>{if(!s||(M(),r===e))return;(U==="on-hover"||r!==null)&&(v.current=window.setTimeout(()=>{v.current=null,S(e,"pointer",!1)},A))},pe=()=>{v.current!==null&&(window.clearTimeout(v.current),v.current=null),r!==null&&F==="pointer"&&(M(),R.current=window.setTimeout(()=>{R.current=null,j("移出宽限收起 leave-grace")},Ie))},Ce=()=>{M()},De=e=>t=>{if(P==="tablist"){f(e);return}t.stopPropagation(),r===e&&F==="pointer"?j("再次点击收起 toggle"):S(e,"pointer",!1)},Ae=F==="pointer"?"指针 pointer":F==="keyboard"?"键盘 keyboard":"演示默认 demo-default",Pe=s?"role=menubar":"role=tablist(对照档)",Te=m?"主轴 ←/→ · 开层 Enter/Space/↓":"主轴 ↑/↓ · 开层 Enter/Space/→",Oe=l?m?l.flipH?"右对齐 flip 横":"正下左对齐":l.flipH?"左侧 flip 横":"右侧顶对齐":"—",Fe=m?"触发项正下左对齐":"触发项右侧顶对齐";return n.jsxs(Ve,{entryId:te,schema:ne,children:[n.jsxs("div",{className:"mb-stage",children:[n.jsxs("div",{className:"mb-main",children:[n.jsxs("div",{className:"mb-field",ref:q,"data-orientation":x,children:[n.jsx("div",{className:"mb-bar",ref:oe,role:s?"menubar":"tablist","aria-orientation":x,"aria-label":s?"应用菜单条 App menubar":"页签对照条 Tab list (contrast)",onKeyDown:$e,children:c.map((e,t)=>{const i=s&&r===t;return n.jsxs("button",{type:"button",id:`mb-top-${e.id}`,ref:o=>{o?g.current.set(t,o):g.current.delete(t)},role:s?"menuitem":"tab","aria-haspopup":s?"menu":void 0,"aria-expanded":s?i:void 0,"aria-selected":s?void 0:b===t,"aria-controls":s?void 0:"mb-tabpanel",tabIndex:b===t?0:-1,className:"mb-top","data-help":e.id==="help"?"true":void 0,"data-sub-open":i?"true":void 0,onPointerEnter:()=>Re(t),onPointerLeave:pe,onClick:De(t),children:[e.zh," ",e.en,s&&n.jsx("span",{className:"mb-caret","aria-hidden":"true",children:"▾"})]},e.id)})}),s?p?n.jsx("div",{className:"mb-popup",ref:O,role:"menu","aria-label":`${p.zh} ${p.en}`,"data-open":l?"true":"false",style:l?{top:l.top,left:l.left}:void 0,onKeyDown:Ne,onPointerEnter:Ce,onPointerLeave:pe,children:p.items.map((e,t)=>{const i=t>0?p.items[t-1]:null,o=i&&i.group!==e.group;return n.jsxs(a.Fragment,{children:[o&&n.jsx("span",{role:"separator",className:"mb-sep"}),n.jsxs("button",{type:"button",ref:w=>{w?B.current.set(t,w):B.current.delete(t)},role:e.kind==="checkbox"?"menuitemcheckbox":"menuitem","aria-checked":e.kind==="checkbox"?!!G[e.id]:void 0,tabIndex:L===t?0:-1,className:"mb-mitem",onClick:()=>Ee(e),children:[e.kind==="checkbox"&&n.jsx("span",{className:"mb-check","aria-hidden":"true",children:G[e.id]?"☑":"☐"}),e.zh," ",e.en]})]},e.id)})}):null:n.jsxs("div",{className:"mb-tabpanel",id:"mb-tabpanel",role:"tabpanel","aria-labelledby":`mb-top-${c[b]?.id??""}`,children:[n.jsxs("strong",{children:[c[b]?.zh," ",c[b]?.en]}),be[c[b]?.id??""]?.zh,n.jsx("br",{}),be[c[b]?.id??""]?.en]}),s&&n.jsx("div",{className:"mb-canvas","aria-hidden":"true",children:"mock 应用画布 app canvas —— 常驻条嵌在布局里(非浮层),弹层浮在画布之上;聚焦顶项后 Enter/开层键开子菜单"})]}),n.jsxs("div",{className:"mb-panel",role:"group","aria-label":"读数条 Readouts",tabIndex:0,children:[n.jsxs("span",{className:"mb-badge","data-ok":"true",children:["常驻条 persistent · ",Pe," · ",x," · 顶项 ",c.length,"/5(帮助恒居右缘,演示布局)"]}),n.jsx("span",{className:"mb-badge","data-ok":s?r!==null:void 0,children:s?`展开层:${p?`${p.zh} ${p.en}`:"无"} · 开层路径 ${Ae}${p?` · 层内焦点第 ${L+1}/${p.items.length} 项`:""}`:"展开层:无(tablist 无浮层语义 · 面板就地换内容)"}),n.jsx("span",{className:"mb-badge","data-ok":l?String(l.inBounds):void 0,children:l?`请求 ${Fe} → 实际 ${Oe}${l.shifted?" · 垂直钳制":""}${l.capped?" · 层宽收窄到场地余量":""} · submenuFlip=${k}`:s?"方位判定待开层后采样…":"方位判定不适用(tablist 无浮层)"}),n.jsx("span",{className:"mb-badge","data-ok":l?String(l.inBounds):void 0,children:l&&l.inBounds?`在场地界内 ✓ top ${l.top.toFixed(0)}px · left ${l.left.toFixed(0)}px · ${l.w}×${l.h}(锚=触发项 ${p?p.zh:"—"} 的几何)`:l?"越界 ✗(submenuFlip=off,越界部分被场地裁切)":s?"坐标待采样…":"坐标不适用"}),n.jsx("span",{className:"mb-badge","data-ok":"true",children:s?`指针延时 ${A}ms(键盘无延时)· ${U==="on-hover"?"on-hover:悬驻即候":"on-click:先点开后悬停切换"}`:"方向键漫游即选中(自动激活)· 无浮层无收层通道"}),n.jsx("span",{className:"mb-badge","data-ok":"true",children:s?`${x} · ${Te} · 层内 ${m?"←/→ 切顶项并开其层":"→ 切下一顶项 · ← 回顶层焦点归父项"}`:`${x} · ${m?"←/→":"↑/↓"} 漫游即选中 · Home/End 跳首尾`}),n.jsxs("span",{className:"mb-badge",children:["roving tabindex · 条上焦点 顶项 ",b+1,"/",c.length," · RM"," ",we?"生效:立即显隐(翻转/读数可见)":"未生效:140ms 过渡"]}),n.jsxs("p",{className:"mb-status",role:"status",children:["上次动作:",ge]}),n.jsxs("p",{className:"mb-status",role:"status",children:["上次关闭:",ve]}),n.jsxs("div",{className:"mb-vs","aria-label":"O2/O3 双轴差对照 O2/O3 axis difference",children:[n.jsx("strong",{children:"O2/O3 双轴差 · menubar ②-③-③ vs dropdown ②-①-① vs context menu ②-②-①"}),n.jsxs("dl",{children:[n.jsx("dt",{className:"vs-dd",children:"menubar"}),n.jsx("dd",{children:"条=常驻件(O2 视口锚 × O3 持久③)· 弹层=触发项锚+暂驻(归 ②-①-①)"}),n.jsx("dt",{className:"vs-dd",children:"dropdown"}),n.jsx("dd",{children:"单浮层锚触发器 × 暂驻①——条不存在,浮层即全部"}),n.jsx("dt",{className:"vs-dd",children:"context menu"}),n.jsx("dd",{children:"锚=指针坐标(clientX/Y)× 暂驻①——无触发器可贴"}),n.jsx("dt",{children:"共同内核"}),n.jsx("dd",{children:"role=menu/menuitem + roving tabindex + Esc/点外关闭"}),n.jsx("dt",{children:"双挂 dialect"}),n.jsx("dd",{children:"menubar broader 双亲 = overlay + window-panel(25a 注记 4)——条持久与层暂驻同体,双挂的几何根源"})]})]})]})]}),n.jsxs("div",{className:"mb-controls",role:"group","aria-label":"演示控制 Demo controls",children:[["horizontal","vertical"].map(e=>n.jsx("button",{type:"button","aria-pressed":x===e,onClick:()=>d.set("orientation",e),children:e==="horizontal"?"横向 h":"纵向 v"},e)),["on-hover","on-click"].map(e=>n.jsx("button",{type:"button","aria-pressed":U===e,onClick:()=>d.set("submenuOpen",e),children:e==="on-hover"?"悬驻开":"点开后悬停"},e)),["menubar","tablist"].map(e=>n.jsx("button",{type:"button","aria-pressed":P===e,onClick:()=>d.set("role",e),children:e==="menubar"?"menubar":"tablist 对照"},e)),["on","off"].map(e=>n.jsx("button",{type:"button","aria-pressed":k===e,onClick:()=>d.set("submenuFlip",e),children:e==="on"?"翻转 on":"直摆 off"},e))]}),n.jsxs("p",{className:"mb-hint",children:["常驻条永远在场;默认「文件」层展开(演示默认,读数如实标注)。「帮助」贴右缘——聚焦后 Enter/开层键开层, 弹层请求角越界当场翻到右对齐(submenuFlip=off 则直摆被裁、判「越界 ✗」)。方向键主轴随横竖翻转; 悬驻「编辑」",A,"ms 开层,键盘无延时;Esc 收层焦点归还,Tab 出条收层。",n.jsx("br",{}),`The bar is always present; the File layer opens by default (demo default, honestly labeled). Help hugs the right edge — focus it, press Enter/the open key, and the popup's overflow flips to right-align (submenuFlip=off places raw and is genuinely clipped, verdict "out of bounds"). The arrow main axis flips with orientation; hovering Edit opens after `,A,"ms, instantly from the keyboard; Esc retracts with focus returned, Tab-out retracts."]})]}),n.jsx("style",{children:We})]})}export{Ze as default};
