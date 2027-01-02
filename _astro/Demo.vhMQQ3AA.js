import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as i}from"./index.DLkBFFtG.js";import{g as D}from"./color.wuk2HjYX.js";import{D as H,d as I}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const N={"bottom center":"bottom","top center":"top","right center":"right","left center":"left"},A={"bottom center":"top center","top center":"bottom center","right center":"left center","left center":"right center"},_={"bottom center":"margin-top","top center":"margin-bottom","right center":"margin-left","left center":"margin-right"},G=`
.ap-wrap { width: 100%; display: flex; flex-direction: column; gap: 12px; }
.ap-stage {
  position: relative;
  height: 260px;
  border: 1px solid color-mix(in srgb, currentColor 25%, transparent);
  border-radius: 12px;
  overflow: hidden;
  background:
    repeating-linear-gradient(45deg, color-mix(in srgb, currentColor 4%, transparent) 0 12px, transparent 12px 24px);
}
.ap-btn {
  position: absolute;
  /* 离右缘 96px:浮层宽 230px、默认 area = bottom center 居中落在按钮下方,按钮贴角时浮层伸出舞台右缘 25px 被裁(V26) */
  right: 96px;
  bottom: 16px;
  anchor-name: --ap-btn;   /* 命名锚点(不支持的浏览器忽略此声明) */
  border: 1px solid color-mix(in srgb, currentColor 35%, transparent);
  border-radius: 999px;
  padding: 8px 18px;
  font-size: 13px;
  font-weight: 650;
  cursor: pointer;
  background: color-mix(in srgb, oklch(0.66 0.13 250) 35%, color-mix(in srgb, Canvas 88%, transparent));
  color: inherit;
}
.ap-btn:focus-visible { outline: 2px solid oklch(0.62 0.15 250); outline-offset: 2px; }
.ap-pop {
  position: fixed;
  position-anchor: --ap-btn;          /* 关联锚点 */
  position-area: bottom center;        /* 声明式九宫格(引擎不支持时整组声明无效,走 JS 回退) */
  margin-top: var(--ap-offset);
  position-visibility: anchors-visible;  /* legacy plural alias */
  position-visibility: anchor-visible;   /* singular: Safari 27.0 / Chrome 157 onward */
  width: min(230px, 60vw);
  padding: 10px 12px;
  border: 1px solid color-mix(in srgb, currentColor 32%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, Canvas 92%, currentColor);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.16);
  font-size: 12px;
  line-height: 1.55;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease;
}
.ap-pop[data-open="true"] { opacity: 1; pointer-events: auto; }
.ap-pop b { display: block; font-size: 12.5px; margin-bottom: 2px; }
.ap-pop[data-path="js"] {
  /* JS 回退路径:absolute 定位,坐标由 React 计算(声明见下方生成 style) */
  position: absolute;
  position-anchor: auto;
  position-area: auto;
  position-visibility: visible;
}
.ap-readout {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: center;
  font: 12px/1.5 ui-monospace, Menlo, Consolas, monospace;
}
.ap-chip {
  padding: 2px 10px;
  border-radius: 999px;
  font: 11px/1.5 ui-monospace, Menlo, Consolas, monospace;
  transition: background-color 0.25s ease;
}
.ap-chip-native { background: color-mix(in srgb, oklch(0.68 0.15 160) 30%, transparent); }
.ap-chip-js { background: color-mix(in srgb, oklch(0.68 0.14 75) 30%, transparent); }
.ap-hint { margin: 0; font-size: 12px; opacity: 0.7; line-height: 1.6; }
.ap-hint code {
  font: 11.5px/1.5 ui-monospace, Menlo, Consolas, monospace;
  background: color-mix(in srgb, currentColor 8%, transparent);
  border-radius: 5px;
  padding: 1px 5px;
}
@media (prefers-reduced-motion: reduce) {
  .ap-pop { transition: none; }
  .ap-chip { transition: none; }
}
`;function X({entryId:k,schema:R,locale:$}){const c=I($),l=D(k,R),[n,J]=i.useState(()=>l.get("area")),[a,z]=i.useState(()=>l.get("offset")),[d,B]=i.useState(()=>l.get("tryFallback")),[g,M]=i.useState(!0),[m,E]=i.useState(null),[O,T]=i.useState(0),v=i.useRef(null),y=i.useRef(null),S=i.useRef(null);i.useEffect(()=>l.subscribe(()=>{J(l.get("area")),z(l.get("offset")),B(l.get("tryFallback"))}),[l]);const p=typeof CSS<"u"&&typeof CSS.supports=="function"?CSS.supports("anchor-name: --a"):!1;i.useEffect(()=>{if(p||!g){E(null);return}const h=v.current,u=y.current,x=S.current;if(!h||!u||!x)return;const o=h.getBoundingClientRect(),e=u.getBoundingClientRect(),f=x.offsetWidth,b=x.offsetHeight,w=N[n]??"bottom";let r,s;if(w==="bottom"?(r=e.left-o.left+e.width/2-f/2,s=e.bottom-o.top+a):w==="top"?(r=e.left-o.left+e.width/2-f/2,s=e.top-o.top-b-a):w==="right"?(r=e.right-o.left+a,s=e.top-o.top+e.height/2-b/2):(r=e.left-o.left-f-a,s=e.top-o.top+e.height/2-b/2),(r<0||s<0||r+f>o.width||s+b>o.height)&&d==="on"){const P=A[n]??"top center",C=N[P]??"top";C==="top"?(r=e.left-o.left+e.width/2-f/2,s=e.top-o.top-b-a):C==="bottom"?(r=e.left-o.left+e.width/2-f/2,s=e.bottom-o.top+a):C==="right"?(r=e.right-o.left+a,s=e.top-o.top+e.height/2-b/2):(r=e.left-o.left-f-a,s=e.top-o.top+e.height/2-b/2)}E({left:Math.max(4,r),top:Math.max(4,s)})},[p,g,n,a,d,O]),i.useEffect(()=>{if(p||!g)return;const h=v.current,u=y.current,x=S.current;if(typeof ResizeObserver>"u"||!h||!u||!x)return;const o=new ResizeObserver(()=>T(e=>e+1));return o.observe(h),o.observe(u),o.observe(x),()=>o.disconnect()},[p,g]);const F=_[n]??"margin-top",j=A[n]??"top center";return t.jsx(H,{entryId:k,schema:R,children:t.jsxs("div",{className:"ap-wrap",children:[t.jsxs("div",{ref:v,className:"ap-stage",children:[t.jsx("button",{ref:y,type:"button",className:"ap-btn","aria-expanded":g,"aria-describedby":"ap-pop-body",onClick:()=>M(h=>!h),children:c("帮助 Help","Help")}),t.jsxs("div",{ref:S,className:"ap-pop",id:"ap-pop-body",role:"note","data-open":g?"true":"false","data-path":p?"css":"js",style:!p&&m?{left:m.left,top:m.top}:{[F]:"var(--ap-offset)"},children:[t.jsx("b",{children:c("锚点浮层 Anchored pop","Anchored popover")}),t.jsx("span",{children:p?c(`position-area: ${n};${d==="on"?` 溢出翻面 → ${j}(@position-try)。`:" 未启用溢出换位。"}`,`position-area: ${n};${d==="on"?` flips on overflow → ${j} (@position-try).`:" overflow flip not enabled."}`):c(`JS 回退:getBoundingClientRect + ${n} 语义换算`,`JS fallback: getBoundingClientRect + ${n} semantics`)+(d==="on"?c(",溢出翻面对侧。",", flipping to the opposite side on overflow."):c(",不翻面。",", no flip."))})]}),t.jsx("style",{children:`
.ap-pop[data-path="css"] {
  position-area: ${n};
  ${F}: var(--ap-offset);
  ${d==="on"?"position-try-fallbacks: --ap-flip;":""}
}
${d==="on"?`@position-try --ap-flip { position-area: ${j}; }`:""}
`})]}),t.jsxs("div",{className:"ap-readout","aria-live":"polite",children:[t.jsxs("span",{children:["area = ",n]}),t.jsxs("span",{children:["offset = ",a,"px"]}),t.jsxs("span",{children:["tryFallback = ",d]}),t.jsx("span",{className:`ap-chip ${p?"ap-chip-native":"ap-chip-js"}`,children:p?c("本浏览器:原生 anchor 定位(纯 CSS)","This browser: native anchor positioning (pure CSS)"):c("本浏览器:JS 回退(getBoundingClientRect)","This browser: JS fallback (getBoundingClientRect)")})]}),t.jsx("p",{className:"ap-hint",children:$==="en"?t.jsxs(t.Fragment,{children:["Native path: ",t.jsx("code",{children:"anchor-name: --ap-btn"})," names the anchor → ",t.jsx("code",{children:"position-area"})," pins it → ",t.jsx("code",{children:"@position-try"})," flips on overflow → ",t.jsx("code",{children:"position-visibility: anchor-visible"})," (legacy plural anchors-visible) hides conditionally, all CSS. Switch area / toggle tryFallback to watch the flip; support: Chrome/Edge 125, Safari 26 (position-visibility in 26.2), Firefox 147 (research 11 §1)."]}):t.jsxs(t.Fragment,{children:["原生路径:",t.jsx("code",{children:"anchor-name: --ap-btn"})," 命名锚点 → ",t.jsx("code",{children:"position-area"})," 贴合 → ",t.jsx("code",{children:"@position-try"})," 溢出翻面 → ",t.jsx("code",{children:"position-visibility: anchor-visible"}),"(旧复数名 anchors-visible 为 legacy alias)条件隐藏,零 JS。 切 area 四向 / 开关 tryFallback 观察换位;支持面:Chrome/Edge 125、Safari 26(position-visibility 增补 26.2)、Firefox 147(调研 11§1)。 Native path: ",t.jsx("code",{children:"anchor-name: --ap-btn"})," names the anchor → ",t.jsx("code",{children:"position-area"})," pins it → ",t.jsx("code",{children:"@position-try"})," flips on overflow → ",t.jsx("code",{children:"position-visibility: anchor-visible"})," (legacy plural anchors-visible) hides conditionally, all CSS. Switch area / toggle tryFallback to watch the flip; support: Chrome/Edge 125, Safari 26 (position-visibility in 26.2), Firefox 147 (research 11 §1)."]})}),t.jsx("style",{children:G})]})})}export{X as default};
