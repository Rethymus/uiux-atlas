import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as t}from"./index.DLkBFFtG.js";import{g as E}from"./color.wuk2HjYX.js";import{D as F,d as C}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const k={auto:{block:100,swap:Number.POSITIVE_INFINITY},block:{block:3e3,swap:Number.POSITIVE_INFINITY},swap:{block:0,swap:Number.POSITIVE_INFINITY},fallback:{block:100,swap:3e3},optional:{block:100,swap:0}},c=3500,z=3600;function D(n,m,b){const{block:i,swap:s}=k[m],a=i??100;return n>=b&&n>=a?"loaded":n<a?"block":s===0||s!==Number.POSITIVE_INFINITY&&n>=a+s?"failed":"swap"}const O=`
.fd-wrap { width: 100%; display: flex; flex-direction: column; gap: 12px; }
.fd-timeline { position: relative; height: 30px; border-radius: 8px; overflow: hidden;
  background: color-mix(in srgb, currentColor 8%, transparent); }
.fd-seg { position: absolute; top: 0; bottom: 0; }
.fd-seg-block { background: repeating-linear-gradient(45deg,
  color-mix(in srgb, currentColor 14%, transparent) 0 6px, transparent 6px 12px); }
.fd-seg-swap { background: color-mix(in srgb, oklch(0.75 0.12 85) 35%, transparent); }
.fd-seg-fail { background: color-mix(in srgb, oklch(0.65 0.18 30) 30%, transparent); }
.fd-arrival { position: absolute; top: 0; bottom: 0; width: 2px; background: currentColor; }
.fd-needle { position: absolute; top: 3px; bottom: 3px; width: 2px; border-radius: 1px;
  background: oklch(0.55 0.15 260); }
.fd-scale { display: flex; justify-content: space-between; font-size: 10px; opacity: 0.65; }
.fd-card { padding: 16px 18px; border: 1px dashed color-mix(in srgb, currentColor 30%, transparent);
  border-radius: 10px; }
.fd-text { font-family: Georgia, "Times New Roman", serif; font-size: 17px; line-height: 1.6; }
.fd-text[data-loaded="true"] { font-family: "Courier New", ui-monospace, monospace; }
.fd-text[data-phase="block"] { color: transparent;
  background: repeating-linear-gradient(90deg,
    color-mix(in srgb, currentColor 16%, transparent) 0 34px, transparent 34px 44px);
  border-radius: 4px; user-select: none; }
.fd-phasebar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; font-size: 12px; }
.fd-phase { padding: 2px 10px; border-radius: 999px;
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent); }
.fd-btn { border: 1px solid color-mix(in srgb, currentColor 30%, transparent); border-radius: 999px;
  padding: 5px 14px; font-size: 12px; cursor: pointer; background: transparent; color: inherit; }
.fd-btn-primary { background: oklch(0.46 0.15 260); /* V26:原 75% 透明,浅色舞台上洗浅(白字 3.27:1) */
  border-color: transparent; color: #fff; }
.fd-note { margin: 0; font-size: 12px; opacity: 0.7; line-height: 1.6; }
@media (prefers-reduced-motion: reduce) {
  .fd-needle { display: none; }
}
`,g={block:{zh:"封锁期:文本不可见(FOIT)",en:"Block: text invisible (FOIT)"},swap:{zh:"交换期:后备字体可见(FOUT)",en:"Swap: fallback visible (FOUT)"},loaded:{zh:"已加载:webfont 换上",en:"Loaded: webfont swapped in"},failed:{zh:"放弃交换:整页保持后备字体",en:"Given up: fallback for the whole page"}};function V({entryId:n,schema:m,locale:b}){const i=C(b),s=E(n,m),[a,I]=t.useState(()=>s.get("display")),[d,v]=t.useState(()=>s.get("loadDelay")),[u,x]=t.useState(0),[j,w]=t.useState(0),h=t.useRef(0);t.useEffect(()=>s.subscribe(()=>{I(s.get("display")),v(s.get("loadDelay"))}),[s]),t.useEffect(()=>{w(l=>l+1)},[a,d]),t.useEffect(()=>{if(typeof matchMedia<"u"&&matchMedia("(prefers-reduced-motion: reduce)").matches){x(z);return}const S=performance.now(),N=T=>{const y=T-S;if(y>=c){x(c);return}x(y),h.current=requestAnimationFrame(N)};return h.current=requestAnimationFrame(N),()=>cancelAnimationFrame(h.current)},[j]);const p=D(u,a,d),o=k[a].block??100,f=k[a].swap,r=l=>`${Math.min(100,l/c*100)}%`;return e.jsxs(F,{entryId:n,schema:m,children:[e.jsxs("div",{className:"fd-wrap",children:[e.jsxs("div",{className:"fd-timeline","aria-hidden":"true",children:[e.jsx("div",{className:"fd-seg fd-seg-block",style:{left:0,width:r(o)}}),f===0?e.jsx("div",{className:"fd-seg fd-seg-fail",style:{left:r(o),right:0}}):f===Number.POSITIVE_INFINITY?e.jsx("div",{className:"fd-seg fd-seg-swap",style:{left:r(o),right:0}}):e.jsxs(e.Fragment,{children:[e.jsx("div",{className:"fd-seg fd-seg-swap",style:{left:r(o),width:r(Math.min(f,c-o))}}),o+f<c&&e.jsx("div",{className:"fd-seg fd-seg-fail",style:{left:r(o+f),right:0}})]}),d<=c&&e.jsx("div",{className:"fd-arrival",style:{left:r(d)}}),e.jsx("div",{className:"fd-needle",style:{left:r(u)}})]}),e.jsxs("div",{className:"fd-scale","aria-hidden":"true",children:[e.jsx("span",{children:"0ms"}),e.jsx("span",{children:"100ms"}),e.jsx("span",{children:"1s"}),e.jsx("span",{children:"2s"}),e.jsx("span",{children:"3s+"})]}),e.jsx("div",{className:"fd-card",children:e.jsx("p",{className:"fd-text","data-phase":p,"data-loaded":p==="loaded"?"true":"false",children:"The quick brown fox jumps over the lazy dog. 敏捷的棕色狐狸跳过懒狗 0123456789。"})}),e.jsxs("div",{className:"fd-phasebar",children:[e.jsx("span",{className:"fd-phase",children:i(`${g[p].zh} / ${g[p].en}`,g[p].en)}),e.jsx("span",{className:"fd-phase",children:i(`@${Math.round(u)}ms · 字体到达 ${d}ms`,`@${Math.round(u)}ms · font arrives at ${d}ms`)}),e.jsx("button",{type:"button",className:"fd-btn fd-btn-primary",onClick:()=>w(l=>l+1),children:i("重新加载 Reload","Reload")})]}),e.jsx("p",{className:"fd-note",children:i("演示为等价状态机,非真实网络;font-display 是 @font-face 描述符,不能经 CSS 变量在常规样式生效。数值表:swap 0ms/无限、fallback 100ms/3s、optional 100ms/无、block 封锁 2–3s(web.dev 原文核对,调研 05§21);auto 浏览器自定义,演示按 100ms 处理;block 档演示取上界 3s。 This is an equivalent state machine, not a real network; font-display is an @font-face descriptor and cannot ride CSS variables. Table: swap 0ms/infinite, fallback 100ms/3s, optional 100ms/none, block 2–3s (verified from web.dev, research 05 §21); auto is browser-defined, simulated here as 100ms; block uses the 3s upper bound.","This is an equivalent state machine, not a real network; font-display is an @font-face descriptor and cannot ride CSS variables. Table: swap 0ms/infinite, fallback 100ms/3s, optional 100ms/none, block 2–3s (verified from web.dev, research 05 §21); auto is browser-defined, simulated here as 100ms; block uses the 3s upper bound.")})]}),e.jsx("style",{children:O})]})}export{V as default};
