import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as n}from"./index.DLkBFFtG.js";import{g as J}from"./color.wuk2HjYX.js";import{D as U}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const v=[{w:1600,h:900,c1:"#4a6fb3",c2:"#8fb4e3",label:"A",zh:"横幅",en:"wide"},{w:900,h:900,c1:"#3f8f6f",c2:"#9fd8bf",label:"B",zh:"方幅",en:"square"},{w:720,h:1080,c1:"#b3743f",c2:"#e8c39a",label:"C",zh:"竖幅",en:"tall"},{w:1600,h:700,c1:"#7a4fb3",c2:"#cbb0e8",label:"D",zh:"超宽",en:"ultra-wide"},{w:1080,h:720,c1:"#b33f5e",c2:"#ebadc0",label:"E",zh:"横幅",en:"wide"}],c=v.length;function H(a){const d=Math.min(a.w,a.h),s=`<svg xmlns="http://www.w3.org/2000/svg" width="${a.w}" height="${a.h}" viewBox="0 0 ${a.w} ${a.h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a.c1}"/><stop offset="1" stop-color="${a.c2}"/></linearGradient></defs><rect width="${a.w}" height="${a.h}" fill="url(#g)"/><circle cx="${Math.round(a.w*.76)}" cy="${Math.round(a.h*.22)}" r="${Math.round(d*.09)}" fill="rgba(255,255,255,.45)"/><circle cx="${Math.round(a.w*.2)}" cy="${Math.round(a.h*.82)}" r="${Math.round(d*.05)}" fill="rgba(255,255,255,.3)"/><text x="${a.w/2}" y="${a.h/2}" font-family="system-ui, sans-serif" font-size="${Math.round(d*.4)}" font-weight="700" fill="rgba(255,255,255,.92)" text-anchor="middle" dominant-baseline="central">${a.label}</text><text x="${a.w/2}" y="${Math.round(a.h*.82)}" font-family="system-ui, sans-serif" font-size="${Math.round(d*.085)}" fill="rgba(255,255,255,.85)" text-anchor="middle">${a.w}×${a.h}</text></svg>`;return"data:image/svg+xml,"+encodeURIComponent(s)}const G=v.map(H),Q=`
.lb-stage { position: absolute; inset: 0; display: flex; align-items: stretch; justify-content: center; gap: 18px; padding: 16px; }
.lb-host { position: relative; flex: 1 1 auto; max-width: 640px; border: 1px dashed color-mix(in srgb, currentColor 30%, transparent); border-radius: 14px; overflow: hidden; background: color-mix(in srgb, currentColor 4%, transparent); padding: 14px 16px; display: flex; flex-direction: column; gap: 10px; }
.lb-h1 { height: 15px; width: 52%; border-radius: 5px; background: color-mix(in srgb, currentColor 28%, transparent); margin: 2px 0 6px; }
.lb-line { height: 9px; border-radius: 4px; background: color-mix(in srgb, currentColor 13%, transparent); margin: 7px 0; }
.lb-wall-title { margin: 0; font-size: 12px; font-weight: 600; opacity: .8; }
.lb-wall-grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; }
.lb-thumb { padding: 0; border: 1px solid color-mix(in srgb, currentColor 24%, transparent); border-radius: 10px; overflow: hidden; height: 84px; cursor: pointer; background: none; }
.lb-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
.lb-thumb:hover { border-color: var(--accent, #6750a4); }
.lb-thumb:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: 2px; }
.lb-thumb:disabled { cursor: default; }
.lb-reopen { align-self: flex-start; min-height: 44px; min-width: 44px; border: 1px solid var(--border, #ccc); border-radius: 10px; background: var(--bg-elev, #fff); color: var(--text, #111); font: inherit; font-size: 12px; padding: 0 14px; cursor: pointer; }
.lb-reopen:hover { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.lb-reopen:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: 2px; }

.lb-lightbox { position: absolute; inset: 0; z-index: 80; display: flex; align-items: center; justify-content: center; }
.lb-backdrop { position: absolute; inset: 0; }
.lb-frame { position: relative; width: min(var(--lb-max, 560px), 100%); aspect-ratio: 3 / 2; overflow: hidden; border-radius: 10px; background: #0c0c0f; transition: transform .26s ease; }
.lb-frame[data-reveal="from"] { transform: scale(var(--lb-reveal, 0.72)); }
.lb-media { width: 100%; height: 100%; display: block; }
.lb-lightbox[data-fit="contain"] .lb-media { object-fit: contain; }
.lb-lightbox[data-fit="cover"] .lb-media { object-fit: cover; }

.lb-chrome { position: absolute; z-index: 90; display: flex; align-items: center; justify-content: center; min-height: 44px; min-width: 44px; padding: 0; border: 1px solid rgba(255,255,255,.45); border-radius: 999px; background: rgba(18,18,22,.78); color: #fff; font: inherit; font-size: 17px; line-height: 1; cursor: pointer; }
.lb-chrome:hover { border-color: #fff; }
.lb-chrome:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
.lb-chrome:disabled { opacity: .35; cursor: default; }
.lb-close { top: 12px; right: 12px; }
.lb-prev { left: 10px; top: 50%; transform: translateY(-50%); }
.lb-next { right: 10px; top: 50%; transform: translateY(-50%); }

.lb-meta { position: absolute; left: 0; right: 0; bottom: 14px; z-index: 90; display: flex; flex-direction: column; align-items: center; gap: 5px; pointer-events: none; }
.lb-counter { padding: 2px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; color: #fff; background: rgba(18,18,22,.72); border: 1px solid rgba(255,255,255,.35); }
.lb-caption { margin: 0; font-size: 11.5px; line-height: 1.5; color: rgba(255,255,255,.9); text-align: center; text-shadow: 0 1px 2px rgba(0,0,0,.8); padding: 0 12px; }
.lb-live { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }

.lb-panel { width: min(230px, 34%); display: flex; flex-direction: column; gap: 8px; font-size: 12px; overflow: auto; }
.lb-lightbox .lb-panel { position: absolute; left: 12px; top: 12px; z-index: 95; width: min(300px, 44%); pointer-events: none; }
.lb-badge { align-self: flex-start; padding: 2px 9px; border-radius: 999px; font-size: 11px; font-weight: 600; border: 1px solid color-mix(in srgb, currentColor 30%, transparent); }
.lb-badge[data-ok="true"] { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.lb-lightbox .lb-badge { color: #fff; border-color: rgba(255,255,255,.4); background: rgba(18,18,22,.6); }
.lb-code { font-family: ui-monospace, "JetBrains Mono", Consolas, monospace; font-size: 11px; line-height: 1.55; padding: 7px 9px; border-radius: 8px; background: color-mix(in srgb, currentColor 8%, transparent); border: 1px solid color-mix(in srgb, currentColor 18%, transparent); overflow-wrap: anywhere; white-space: pre-wrap; }
.lb-hint { margin: 0; font-size: 11.5px; line-height: 1.6; opacity: .72; }
.lb-lightbox .lb-code { color: rgba(255,255,255,.85); background: rgba(18,18,22,.6); border-color: rgba(255,255,255,.25); }
.lb-lightbox .lb-hint { color: rgba(255,255,255,.8); opacity: 1; }
/* V27 窄屏档:宿主页与读数列纵向堆叠(并排时读数列被压成细条、文字一字一行、伸出舞台被裁),
   舞台改文档流随内容长高(.lb-lightbox 的包含块落到 .demo-stage,开灯时仍整台接管) */
@media (max-width: 900px) {
  .lb-stage { position: static; width: 100%; flex-direction: column; padding: 12px; }
  .lb-host { max-width: none; }
  .lb-panel { width: 100%; }
}
/* V30 单栏宽屏档下沿(视口 901–923,舞台 819–841):宿主页吃掉余宽后读数列只剩 139px(桌面 842 时 150px),
   默认态的说明多折一行半、伸出舞台下缘 26px。这一段让读数列保住 min(230px, 34%) 的宽度,宿主页收缩
   (缩略图墙是等分栅格,缩得下);≥924 舞台不窄于桌面,本就放得下 */
@media (min-width: 901px) and (max-width: 923px) {
  .lb-host { min-width: 0; }
  .lb-panel { flex-shrink: 0; }
}
/* 手机档:缩略图墙 5 列在 222 宽的宿主页里每格只剩 31px,改 3 列两行 */
@media (max-width: 640px) {
  .lb-wall-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (prefers-reduced-motion: reduce) { .lb-frame { transition: none; } }
`;function oe({entryId:a,schema:d}){const s=J(a,d),w=()=>({fit:s.get("fitMode"),dim:s.get("backdropDim"),revealScale:s.get("revealScale"),loop:s.get("loop"),counter:s.get("showCounter"),maxWidth:s.get("maxWidth")}),[T,k]=n.useState(w),[o,N]=n.useState(!1),[i,z]=n.useState(0),[$,y]=n.useState(!1),[C,R]=n.useState(null),[S,E]=n.useState(null),M=n.useRef(null),D=n.useRef(null),A=n.useRef(null),F=n.useRef(null),I=n.useRef(null),{fit:L,dim:p,revealScale:x,loop:m,counter:V,maxWidth:h}=T,r=v[i];n.useEffect(()=>{const t=s.subscribe(()=>k(w()));return k(w()),t},[s]),n.useEffect(()=>{o&&F.current?.focus({preventScroll:!0})},[o]),n.useEffect(()=>{if(!o||!$)return;let t=0;const l=requestAnimationFrame(()=>{t=requestAnimationFrame(()=>y(!1))});return()=>{cancelAnimationFrame(l),cancelAnimationFrame(t)}},[o,$]),n.useEffect(()=>{if(!o){R(null),E(null);return}const t=()=>{const l=A.current,b=D.current;l&&R(getComputedStyle(l).objectFit),b&&E(`${Math.round(b.getBoundingClientRect().width)}px`)};return t(),window.addEventListener("resize",t),()=>window.removeEventListener("resize",t)},[o,i,L,h]);const q=()=>{N(!1),y(!1),I.current?.focus()},B=t=>{z(Math.min(Math.max(t,0),c-1)),N(!0),y(!0)},f=t=>{z(l=>m==="loop"?(l+t+c)%c:Math.min(Math.max(l+t,0),c-1))},Y=t=>{if(t.key==="Escape"){t.preventDefault(),q();return}if(t.key==="ArrowLeft"){t.preventDefault(),f(-1);return}if(t.key==="ArrowRight"){t.preventDefault(),f(1);return}if(t.key==="Tab"){const l=M.current;if(!l)return;const b=Array.from(l.querySelectorAll("button:not([disabled])"));if(b.length===0)return;const O=b[0],P=b[b.length-1],g=document.activeElement,W=g instanceof Node&&l.contains(g);t.shiftKey&&(g===O||!W)?(t.preventDefault(),P.focus()):!t.shiftKey&&(g===P||!W)&&(t.preventDefault(),O.focus())}},u=m==="stop"&&i===0,j=m==="stop"&&i===c-1,K=e.jsxs("div",{className:"lb-panel",role:"group",tabIndex:0,"aria-label":"读数条 Readouts",children:[e.jsx("span",{className:"lb-badge","data-ok":o?"true":void 0,children:o?`灯箱开启 · 第 ${i+1}/${c} 张 · Lightbox open · image ${i+1}/${c}`:"灯箱已关闭 Closed — 点缩略图或重开钮 tap a thumbnail or reopen"}),e.jsxs("span",{className:"lb-badge","data-ok":C?"true":void 0,children:["实测 object-fit = ",C??"—"," (measured)"]}),e.jsx("span",{className:"lb-badge","data-ok":o&&(u||j)?"true":void 0,children:o&&(u||j)?`端点 ${u?"首张":"末张"} · ${m==="stop"?"钮已禁用 stop: arrow disabled":"loop:→ 将回绕 will wrap"}`:`翻页 ${m==="loop"?"loop 端点回绕 wraps at ends":"stop 端点禁用 ends disabled"}`}),e.jsxs("span",{className:"lb-code",children:[o?`帧实测宽 ${S??"—"} = min(--lb-max ${h}px, 舞台)· 缩放起点 ${x} · 深底 α ${p}`:`--lb-max ${h}px · 缩放起点 ${x} · 深底 α ${p}`,`
`,o?`frame ${S??"—"} = min(--lb-max ${h}px, stage) · reveal start ${x} · scrim α ${p}`:`--lb-max ${h}px · reveal start ${x} · scrim α ${p}`]}),e.jsxs("p",{className:"lb-hint",children:["默认即开:深底接管、contain 黑边 / cover 裁切、←→ 与左右钮翻页、Esc/关闭钮关闭(点背景不关)、计数器 chip 可关而 role=status 读数常驻。",e.jsx("br",{}),"Open by default: dark takeover, contain bars / cover crop, ←→ and arrow buttons page, Esc / close button closes (backdrop taps do not), the counter chip can hide while the role=status readout stays."]})]});return e.jsxs(U,{entryId:a,schema:d,children:[e.jsxs("div",{className:"lb-stage",children:[e.jsxs("div",{className:"lb-host",children:[e.jsxs("div",{className:"lb-doc","aria-hidden":"true",children:[e.jsx("div",{className:"lb-h1"}),e.jsx("div",{className:"lb-line",style:{width:"92%"}}),e.jsx("div",{className:"lb-line",style:{width:"84%"}})]}),e.jsxs("div",{className:"lb-wall","aria-hidden":o||void 0,children:[e.jsx("p",{className:"lb-wall-title",children:"演示图库 · 缩略图墙(点开即灯箱)Demo gallery · thumbnail wall (tap to open the lightbox)"}),e.jsx("div",{className:"lb-wall-grid",children:v.map((t,l)=>e.jsx("button",{type:"button",className:"lb-thumb",disabled:o,onClick:()=>B(l),"aria-label":`打开第 ${l+1} 张:演示图 ${t.label}(${t.zh})Open image ${l+1}: demo ${t.label} (${t.en})`,children:e.jsx("img",{src:G[l],alt:"","aria-hidden":"true"})},t.label))})]}),!o&&e.jsx("button",{type:"button",className:"lb-reopen",ref:I,onClick:()=>B(i),children:"重新打开灯箱 Reopen lightbox"})]}),!o&&K,o&&e.jsxs("div",{className:"lb-lightbox",ref:M,role:"dialog","aria-modal":"true","aria-label":"图片灯箱 Image lightbox","data-fit":L,onKeyDown:Y,style:{"--lb-reveal":String(x)},children:[e.jsx("div",{className:"lb-backdrop",style:{background:`rgba(0, 0, 0, ${p})`},"aria-hidden":"true"}),e.jsx("div",{className:"lb-frame",ref:D,"data-reveal":$?"from":void 0,children:e.jsx("img",{ref:A,className:"lb-media",src:G[i],alt:`演示图 ${r.label}:${r.zh},${r.w}×${r.h} 比例(演示值) Demo image ${r.label}: ${r.en}, ${r.w}×${r.h} (demo values)`})}),e.jsx("button",{type:"button",className:"lb-chrome lb-prev",onClick:()=>f(-1),disabled:u,"aria-label":"上一张(←)Previous image (←)",children:"‹"}),e.jsx("button",{type:"button",className:"lb-chrome lb-next",onClick:()=>f(1),disabled:j,"aria-label":"下一张(→)Next image (→)",children:"›"}),e.jsx("button",{type:"button",className:"lb-chrome lb-close",ref:F,onClick:q,"aria-label":"关闭灯箱(Esc)Close lightbox (Esc)",children:"×"}),e.jsxs("div",{className:"lb-meta",children:[V==="on"&&e.jsxs("span",{className:"lb-counter","aria-hidden":"true",children:[i+1," / ",c]}),e.jsxs("p",{className:"lb-caption",children:["演示图 ",r.label," · ",r.w,"×",r.h,"(",r.zh,";比例与配色均为演示值)",e.jsx("br",{}),"Demo image ",r.label," · ",r.w,"×",r.h," (",r.en,"; ratios and colors are demo values)"]})]}),e.jsxs("p",{className:"lb-live",role:"status",children:["第 ",i+1," 张,共 ",c," 张 · Image ",i+1," of ",c]}),K]})]}),e.jsx("style",{children:Q})]})}export{oe as default};
