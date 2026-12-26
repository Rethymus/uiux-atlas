import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r}from"./index.DLkBFFtG.js";import{g as O}from"./color.wuk2HjYX.js";import{D as Y}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const _=`
.cs-scene {
  position: absolute;
  inset: 0;
  display: flex;
  gap: 14px;
  padding: 48px 16px 16px; /* V26 顶部安全区:左上角是铭牌(.stage-plate,下缘 40px),内容从 48px 起排 */
  /* Tailwind 默认间距基准:scroll-fade 的带尺寸/收程均以 var(--spacing) 表达(源码口径) */
  --spacing: 0.25rem;
}
.cs-scroll {
  flex: 1;
  min-width: 0;
  overflow: auto;
  scrollbar-gutter: var(--sb-gutter, auto);
  border: 1px solid color-mix(in srgb, currentColor 22%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, currentColor 4%, transparent);
  padding: 6px 0;
  animation: cs-in 0.4s ease-out both;
}
.cs-scroll:focus-visible { outline: 2px solid oklch(0.62 0.15 250); outline-offset: 2px; }
/* standard 档:标准属性(css-scrollbars)。scrollbar-width ≠ auto 时 webkit 伪元素被浏览器忽略(互操作事实) */
.cs-scene[data-engine="standard"] .cs-scroll {
  scrollbar-width: var(--sb-width, thin);
  scrollbar-color: var(--sb-thumb, #6a5cff) var(--sb-track, transparent);
}
/* webkit 档:不写标准属性(computed 保持 auto),激活 ::-webkit-scrollbar 家族 */
.cs-scene[data-engine="webkit"] .cs-scroll::-webkit-scrollbar { width: 12px; height: 12px; }
.cs-scene[data-engine="webkit"] .cs-scroll::-webkit-scrollbar-thumb {
  background: var(--sb-thumb, #6a5cff);
  border-radius: 6px;
  border: 2px solid transparent;
  background-clip: content-box;
}
.cs-scene[data-engine="webkit"] .cs-scroll::-webkit-scrollbar-track { background: var(--sb-track, transparent); }
.cs-row {
  display: flex;
  align-items: baseline;
  gap: 10px;
  padding: 7px 14px;
  font-size: 13px;
  line-height: 1.5;
}
.cs-row b { font-variant-numeric: tabular-nums; color: light-dark(var(--text-dim), var(--text-faint)); font-weight: 500; min-width: 2.2em; }
.cs-row span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cs-side { flex: none; width: 240px; display: flex; flex-direction: column; gap: 10px; }
.cs-readout {
  font-size: 12px;
  line-height: 1.7;
  font-variant-numeric: tabular-nums;
  background: color-mix(in srgb, currentColor 6%, transparent);
  border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  border-radius: 8px;
  padding: 8px 10px;
}
.cs-readout strong { font-weight: 650; color: light-dark(var(--accent-strong), var(--accent)); }
.cs-warning {
  font-size: 12px;
  line-height: 1.6;
  border: 1px solid oklch(0.7 0.15 60 / 0.5);
  background: color-mix(in srgb, oklch(0.7 0.15 60) 14%, transparent);
  border-radius: 8px;
  padding: 8px 10px;
}
/* —— 滚动边缘渐隐(shadcn scroll-fade 复刻,fade=on 档;机制对齐源码)—— */
/* 注册 length-percentage 型变量,1ms 关键帧动画经 scroll(self y) 时间线改写它们(@property 必需) */
@property --sf-top { syntax: "<length-percentage>"; inherits: false; initial-value: 0px; }
@property --sf-bottom { syntax: "<length-percentage>"; inherits: false; initial-value: 0px; }
.cs-scroll[data-fade="on"] {
  --sf-band: var(--scroll-fade-size, min(12%, calc(var(--spacing) * 10)));
  --sf-reveal: var(--scroll-fade-reveal, calc(var(--spacing) * 24));
  mask-image: linear-gradient(
    to bottom,
    transparent 0,
    #000 var(--sf-top, 0px),
    #000 calc(100% - var(--sf-bottom, 0px)),
    transparent 100%
  );
  -webkit-mask-image: linear-gradient(
    to bottom,
    transparent 0,
    #000 var(--sf-top, 0px),
    #000 calc(100% - var(--sf-bottom, 0px)),
    transparent 100%
  );
  mask-repeat: no-repeat;
  /* scroll(self y) 只在纵向实际可滚动时激活——不溢出则两侧变量保持初值 0px,不渐隐 */
  animation: sf-top 1ms ease-in-out both, sf-bottom 1ms ease-in-out both;
  animation-timeline: scroll(self y), scroll(self y);
  animation-range: 0 var(--sf-reveal), calc(100% - var(--sf-reveal)) 100%;
}
@keyframes sf-top {
  from { --sf-top: 0px; }        /* scrollTop = 0:上缘不渐隐 */
  to { --sf-top: var(--sf-band); }
}
@keyframes sf-bottom {
  from { --sf-bottom: var(--sf-band); }
  to { --sf-bottom: 0px; }       /* scrollTop = max:下缘渐隐收到 0 */
}
/* 源码即此回退:不支持 scroll 时间线时把两个变量直接钉在渐隐带(上下渐隐常显) */
@supports not (animation-timeline: scroll()) {
  .cs-scroll[data-fade="on"] {
    animation: none;
    --sf-top: var(--sf-band);
    --sf-bottom: var(--sf-band);
  }
}
.cs-fadebar {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.cs-fbtn {
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
  border-radius: 999px;
  padding: 3px 10px;
  font-size: 11px;
  cursor: pointer;
  background: transparent;
  color: inherit;
}
.cs-fbtn:hover { border-color: oklch(0.62 0.15 250); color: oklch(0.62 0.15 250); }
.cs-fbtn:focus-visible { outline: 2px solid oklch(0.62 0.15 250); outline-offset: 1px; }
.cs-hint { font-size: 11px; color: var(--text-dim); margin: 0; line-height: 1.6; }
@keyframes cs-in {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }
}
@media (max-width: 640px) {
  .cs-scene { flex-direction: column; }
  .cs-side { width: auto; }
}
@media (prefers-reduced-motion: reduce) {
  /* 只取消入场动画;渐隐变量由 scroll 时间线驱动(跟随用户滚动,非自主动效),保留 */
  .cs-scroll:not([data-fade="on"]) { animation: none; }
}
/* V27 窄屏档:场景改文档流随内容长高(单栏档舞台只有 320 高,读数列的说明段伸出舞台下沿 34px);铭牌已隐藏、顶边不再留
   48px 安全区;滚动区定高 300px,读数列折到下方占满行宽 */
@media (max-width: 900px) {
  .cs-scene { position: static; width: 100%; flex-direction: column; padding: 12px 16px 16px; }
  .cs-scroll { flex: none; height: 300px; }
  .cs-side { width: auto; }
}
`,I=Array.from({length:36},(p,n)=>{const e=n+1,l=["对齐基线核对","滚动锚定生效","容器查询断点触发","间距 token 校验","字阶步进落位","吸顶阈值检测"];return{n:e,text:`${l[n%l.length]} · 条目 ${String(e).padStart(2,"0")} 的长内容行,拖动滚动条观察滑块与轨道配色`}});function f(p,n){const e=p.trim().toLowerCase();if(e.endsWith("px")||/^-?[\d.]+$/.test(e))return parseFloat(e);if(e.startsWith("min(")){const a=e.slice(4,-1).split(",").map(c=>f(c,n));return Math.min(...a)}if(e.startsWith("max(")){const a=e.slice(4,-1).split(",").map(c=>f(c,n));return Math.max(...a)}if(e.startsWith("calc("))return e.slice(5,-1).split("+").map(a=>f(a.trim(),n)).reduce((a,c)=>a+c,0);const l=e.match(/^(-?[\d.]+)%$/);return l?parseFloat(l[1])/100*n:NaN}function tt({entryId:p,schema:n}){const e=O(p,n),[l,b]=r.useState(()=>e.get("engine")),[a,c]=r.useState(()=>e.get("width")),[N,W]=r.useState(()=>e.get("thumb")),[V,$]=r.useState(()=>e.get("track")),[T,D]=r.useState(()=>e.get("gutter")),[h,L]=r.useState(()=>e.get("fade")),[g,P]=r.useState({width:!1,color:!1,gutter:!1}),[v,H]=r.useState({timeline:!1,mask:!1}),[E,R]=r.useState({top:"0px",bottom:"0px"}),[i,A]=r.useState(null),k=r.useRef(null);r.useEffect(()=>e.subscribe(()=>{b(e.get("engine")),c(e.get("width")),W(e.get("thumb")),$(e.get("track")),D(e.get("gutter")),L(e.get("fade")),A(null)}),[e]),r.useEffect(()=>{P({width:typeof CSS<"u"&&!!CSS.supports?.("scrollbar-width","thin"),color:typeof CSS<"u"&&!!CSS.supports?.("scrollbar-color","red blue"),gutter:typeof CSS<"u"&&!!CSS.supports?.("scrollbar-gutter","stable")}),H({timeline:typeof CSS<"u"&&!!CSS.supports?.("animation-timeline: scroll()"),mask:typeof CSS<"u"&&!!CSS.supports?.("mask-image","linear-gradient(black, transparent)")})},[]),r.useEffect(()=>{if(h!=="on")return;const s=k.current;if(!s)return;let o=0;const m=()=>{const u=getComputedStyle(s);R({top:u.getPropertyValue("--sf-top").trim()||"0px",bottom:u.getPropertyValue("--sf-bottom").trim()||"0px"})},x=()=>{cancelAnimationFrame(o),o=requestAnimationFrame(m)};return m(),s.addEventListener("scroll",x,{passive:!0}),()=>{s.removeEventListener("scroll",x),cancelAnimationFrame(o)}},[h,l]);const w=s=>{const o=k.current;if(!o)return;const m=o.scrollHeight-o.clientHeight,x=s==="top"?0:s==="bottom"?m:Math.round(m/2);o.scrollTop=x,requestAnimationFrame(()=>{requestAnimationFrame(()=>{const u=getComputedStyle(o),S=o.clientHeight+2,y=f(u.getPropertyValue("--sf-top")||"0px",S),F=f(u.getPropertyValue("--sf-bottom")||"0px",S),q=parseFloat(getComputedStyle(document.documentElement).fontSize)||16,d=Math.min(S*.12,q*2.5),C=!v.timeline,z=C||s==="bottom"?d:s==="top"?0:d,B=C||s==="top"?d:s==="bottom"?0:d,G=Number.isFinite(y)&&Number.isFinite(F)&&Math.abs(y-z)<=.75&&Math.abs(F-B)<=.75;A({state:s,scrollTop:x,top:y,bottom:F,expectTop:z,expectBottom:B,fallback:C,ok:G})})})},j=(()=>{const s=k.current,o=parseFloat(getComputedStyle(document.documentElement).fontSize)||16;return s?{band:Math.min(s.clientHeight*.12,o*2.5),reveal:o*6}:null})(),M=j?.band??null;return t.jsxs(Y,{entryId:p,schema:n,children:[t.jsxs("div",{className:"cs-scene","data-engine":l,children:[t.jsx("div",{ref:k,className:"cs-scroll",role:"region","aria-label":"滚动演示列表 Scroll demo list",tabIndex:0,"data-fade":h,children:I.map(s=>t.jsxs("div",{className:"cs-row",children:[t.jsx("b",{children:String(s.n).padStart(2,"0")}),t.jsx("span",{children:s.text})]},s.n))}),t.jsxs("div",{className:"cs-side",children:[l==="standard"?t.jsxs(t.Fragment,{children:[t.jsxs("div",{className:"cs-readout",children:[t.jsxs("div",{children:["engine = ",t.jsx("strong",{children:"standard"}),"(scrollbar-width + scrollbar-color)"]}),t.jsxs("div",{children:["scrollbar-width = ",t.jsx("strong",{children:a})]}),t.jsxs("div",{children:["scrollbar-color = ",t.jsx("strong",{children:N})," / ",t.jsx("strong",{children:V}),"(滑块 / 轨道)"]}),t.jsxs("div",{children:["scrollbar-gutter = ",t.jsx("strong",{children:T})]}),t.jsxs("div",{children:["本引擎支持检测:width ",t.jsx("strong",{children:g.width?"✓":"✗"})," / color ",t.jsx("strong",{children:g.color?"✓":"✗"})," / gutter ",t.jsx("strong",{children:g.gutter?"✓":"✗"})]})]}),a==="none"&&t.jsx("div",{className:"cs-warning",role:"alert",children:"MDN 警告:none 影响可及性/WCAG 2.1.1 键盘滚动——滚动条是「这里能滚」的操作暗示,慎用。"}),!g.color&&t.jsx("div",{className:"cs-warning",role:"alert",children:"本引擎不支持标准配色属性(如 Safari < 26.2,BCD),standard 档外观不会变化——切 webkit 档或升级引擎。"})]}):t.jsxs("div",{className:"cs-readout",children:[t.jsxs("div",{children:["engine = ",t.jsx("strong",{children:"webkit"}),"(::-webkit-scrollbar 伪元素)"]}),t.jsxs("div",{children:["滑块 ",t.jsx("strong",{children:N})," · 宽度固定 12px(演示基准值,未证实)"]}),t.jsx("div",{children:"互操作:本档不写 scrollbar-width,computed 保持 auto 才能激活伪元素"}),t.jsxs("div",{children:["Firefox 不实现 webkit 伪元素——本档在 Firefox 无效果;scrollbar-gutter 仍生效(",t.jsx("strong",{children:T}),")"]})]}),t.jsx("p",{className:"cs-hint",children:"两档声明同时写在样式表里,靠「scrollbar-width ≠ auto 时 webkit 全家被忽略」的互操作事实自然分流(调研 10§8.3); gutter=stable 时右侧即使内容不溢出也留槽。滚动区已设 tabindex=0,键盘方向键可滚动。"}),h==="on"&&t.jsxs("div",{className:"cs-readout",children:[t.jsxs("div",{children:["fade = ",t.jsx("strong",{children:"on"}),"(shadcn scroll-fade:mask 渐隐带 + scroll(self y) 时间线)"]}),t.jsxs("div",{children:["渐隐带 = min(12%, calc(var(--spacing) × 10)) = ",t.jsx("strong",{children:M===null?"—":`${M.toFixed(1)}px`}),"·收程 calc(var(--spacing) × 24) = ",t.jsx("strong",{children:j===null?"—":`${j.reveal.toFixed(0)}px`}),"(96px @16px root)"]}),t.jsxs("div",{children:["本引擎支持:animation-timeline ",t.jsx("strong",{children:v.timeline?"✓":"✗"})," / mask-image ",t.jsx("strong",{children:v.mask?"✓":"✗"}),!v.timeline&&" → 回退:上下渐隐常显"]}),t.jsxs("div",{children:["实时渐隐量:上缘 ",t.jsx("strong",{children:E.top})," · 下缘 ",t.jsx("strong",{children:E.bottom}),"(随滚动呼吸)"]}),t.jsxs("div",{className:"cs-fadebar",children:[t.jsx("button",{type:"button",className:"cs-fbtn",onClick:()=>w("top"),children:"断言 scrollTop=0"}),t.jsx("button",{type:"button",className:"cs-fbtn",onClick:()=>w("mid"),children:"断言中段"}),t.jsx("button",{type:"button",className:"cs-fbtn",onClick:()=>w("bottom"),children:"断言 scrollTop=max"})]}),i&&t.jsxs("div",{children:[i.state==="top"?"scrollTop=0":i.state==="mid"?"中段":"scrollTop=max","(",i.scrollTop,"px):上缘实测 ",t.jsxs("strong",{children:[i.top.toFixed(1),"px"]}),"/期望 ",i.expectTop.toFixed(1),"px · 下缘实测 ",t.jsxs("strong",{children:[i.bottom.toFixed(1),"px"]}),"/期望 ",i.expectBottom.toFixed(1),"px"," ",i.ok?"✓":"✗",i.fallback&&"(回退模式:常显,不随滚动变化)"]})]})]})]}),t.jsx("style",{children:_})]})}export{tt as default};
