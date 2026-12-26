import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r}from"./index.DLkBFFtG.js";import{g as z}from"./color.wuk2HjYX.js";import{D as B}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const $={"bottom center":"bottom","top center":"top","right center":"right","left center":"left"},F={"bottom center":"top center","top center":"bottom center","right center":"left center","left center":"right center"},D={"bottom center":"margin-top","top center":"margin-bottom","right center":"margin-left","left center":"margin-right"},O=`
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
`;function q({entryId:y,schema:v}){const p=z(y,v),[s,N]=r.useState(()=>p.get("area")),[a,A]=r.useState(()=>p.get("offset")),[l,J]=r.useState(()=>p.get("tryFallback")),[h,M]=r.useState(!0),[x,j]=r.useState(null),S=r.useRef(null),C=r.useRef(null),k=r.useRef(null);r.useEffect(()=>p.subscribe(()=>{N(p.get("area")),A(p.get("offset")),J(p.get("tryFallback"))}),[p]);const c=typeof CSS<"u"&&typeof CSS.supports=="function"?CSS.supports("anchor-name: --a"):!1;r.useEffect(()=>{if(c||!h){j(null);return}const b=S.current,E=C.current,g=k.current;if(!b||!E||!g)return;const o=b.getBoundingClientRect(),t=E.getBoundingClientRect(),d=g.offsetWidth,f=g.offsetHeight,u=$[s]??"bottom";let i,n;if(u==="bottom"?(i=t.left-o.left+t.width/2-d/2,n=t.bottom-o.top+a):u==="top"?(i=t.left-o.left+t.width/2-d/2,n=t.top-o.top-f-a):u==="right"?(i=t.right-o.left+a,n=t.top-o.top+t.height/2-f/2):(i=t.left-o.left-d-a,n=t.top-o.top+t.height/2-f/2),(i<0||n<0||i+d>o.width||n+f>o.height)&&l==="on"){const P=F[s]??"top center",m=$[P]??"top";m==="top"?(i=t.left-o.left+t.width/2-d/2,n=t.top-o.top-f-a):m==="bottom"?(i=t.left-o.left+t.width/2-d/2,n=t.bottom-o.top+a):m==="right"?(i=t.right-o.left+a,n=t.top-o.top+t.height/2-f/2):(i=t.left-o.left-d-a,n=t.top-o.top+t.height/2-f/2)}j({left:Math.max(4,i),top:Math.max(4,n)})},[c,h,s,a,l]);const w=D[s]??"margin-top",R=F[s]??"top center";return e.jsx(B,{entryId:y,schema:v,children:e.jsxs("div",{className:"ap-wrap",children:[e.jsxs("div",{ref:S,className:"ap-stage",children:[e.jsx("button",{ref:C,type:"button",className:"ap-btn","aria-expanded":h,"aria-describedby":"ap-pop-body",onClick:()=>M(b=>!b),children:"帮助 Help"}),e.jsxs("div",{ref:k,className:"ap-pop",id:"ap-pop-body",role:"note","data-open":h?"true":"false","data-path":c?"css":"js",style:!c&&x?{left:x.left,top:x.top}:{[w]:"var(--ap-offset)"},children:[e.jsx("b",{children:"锚点浮层 Anchored pop"}),e.jsx("span",{children:c?`position-area: ${s};${l==="on"?` 溢出翻面 → ${R}(@position-try)。`:" 未启用溢出换位。"}`:`JS 回退:getBoundingClientRect + ${s} 语义换算${l==="on"?",溢出翻面对侧。":",不翻面。"}`})]}),e.jsx("style",{children:`
.ap-pop[data-path="css"] {
  position-area: ${s};
  ${w}: var(--ap-offset);
  ${l==="on"?"position-try-fallbacks: --ap-flip;":""}
}
${l==="on"?`@position-try --ap-flip { position-area: ${R}; }`:""}
`})]}),e.jsxs("div",{className:"ap-readout","aria-live":"polite",children:[e.jsxs("span",{children:["area = ",s]}),e.jsxs("span",{children:["offset = ",a,"px"]}),e.jsxs("span",{children:["tryFallback = ",l]}),e.jsx("span",{className:`ap-chip ${c?"ap-chip-native":"ap-chip-js"}`,children:c?"本浏览器:原生 anchor 定位(纯 CSS)":"本浏览器:JS 回退(getBoundingClientRect)"})]}),e.jsxs("p",{className:"ap-hint",children:["原生路径:",e.jsx("code",{children:"anchor-name: --ap-btn"})," 命名锚点 → ",e.jsx("code",{children:"position-area"})," 贴合 → ",e.jsx("code",{children:"@position-try"})," 溢出翻面 → ",e.jsx("code",{children:"position-visibility: anchor-visible"}),"(旧复数名 anchors-visible 为 legacy alias)条件隐藏,零 JS。 切 area 四向 / 开关 tryFallback 观察换位;支持面:Chrome/Edge 125、Safari 26(position-visibility 增补 26.2)、Firefox 147(调研 11§1)。 Native path: ",e.jsx("code",{children:"anchor-name: --ap-btn"})," names the anchor → ",e.jsx("code",{children:"position-area"})," pins it → ",e.jsx("code",{children:"@position-try"})," flips on overflow → ",e.jsx("code",{children:"position-visibility: anchor-visible"})," (legacy plural anchors-visible) hides conditionally, all CSS. Switch area / toggle tryFallback to watch the flip; support: Chrome/Edge 125, Safari 26 (position-visibility in 26.2), Firefox 147 (research 11 §1)."]}),e.jsx("style",{children:O})]})})}export{q as default};
