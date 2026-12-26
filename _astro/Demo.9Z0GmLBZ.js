import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as l}from"./index.DLkBFFtG.js";import{g as E}from"./color.wuk2HjYX.js";import{D as j}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const F=[{id:"system",zh:"系统",en:"System"},{id:"light",zh:"浅色",en:"Light"},{id:"dark",zh:"深色",en:"Dark"}],S=`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 140'%3E%3Crect width='240' height='140' rx='10' fill='%23FDF3E3'/%3E%3Ccircle cx='190' cy='36' r='20' fill='%23F4C531'/%3E%3Cpath d='M0 112 L70 54 L128 112Z' fill='%23E4B363'/%3E%3Cpath d='M84 112 L152 42 L226 112Z' fill='%23C98A4B'/%3E%3Crect width='240' height='28' y='112' fill='%23B7D3A8'/%3E%3C/svg%3E")`,N=`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 140'%3E%3Crect width='240' height='140' rx='10' fill='%23141B2E'/%3E%3Ccircle cx='190' cy='36' r='16' fill='%23C7D2FE'/%3E%3Ccircle cx='118' cy='30' r='2' fill='%23E0E7FF'/%3E%3Ccircle cx='62' cy='48' r='1.5' fill='%23E0E7FF'/%3E%3Ccircle cx='150' cy='20' r='1.5' fill='%23E0E7FF'/%3E%3Cpath d='M0 112 L70 54 L128 112Z' fill='%23303E5F'/%3E%3Cpath d='M84 112 L152 42 L226 112Z' fill='%23222D49'/%3E%3Crect width='240' height='28' y='112' fill='%231E2A45'/%3E%3C/svg%3E")`,z=`
.ld-scene {
  /* 兼容回退变量:仅当 light-dark() 不被支持时被消费(见底部 @supports not) */
  --ld-fallback-accent: var(--ld-light);
  --ld-fallback-on-accent: #FFFFFF;
  /* <image> 形态素材与回退值 */
  --ld-img-day: ${S};
  --ld-img-night: ${N};
  --ld-fallback-art: var(--ld-img-day);
  color-scheme: light dark; /* system 档:跟随 OS 偏好 */
}
.ld-scene[data-scheme="light"] { color-scheme: light; }
.ld-scene[data-scheme="dark"]  { color-scheme: dark; }

/* OS 偏好翻转:只有支持媒体查询但不支持 light-dark() 的浏览器才会走到下面的 @supports not,
   在支持的浏览器里这段会被后面的 @supports 块整体覆写 */
@media (prefers-color-scheme: dark) {
  .ld-scene {
    --ld-fallback-accent: var(--ld-dark);
    --ld-fallback-on-accent: #381E72;
    --ld-fallback-art: var(--ld-img-night);
  }
}
@supports (color: light-dark(#fff, #000)) {
  .ld-scene {
    --ld-fallback-accent: light-dark(var(--ld-light), var(--ld-dark));
    --ld-fallback-on-accent: light-dark(#FFFFFF, #381E72);
  }
}
/* <image> 形态检测:通过则一条声明双图,否则回退卡只随真实 OS 偏好翻转 */
@supports (background-image: light-dark(url(a), url(b))) {
  .ld-scene { --ld-fallback-art: light-dark(var(--ld-img-day), var(--ld-img-night)); }
}

.ld-scene {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 28px;
  padding: 20px;
  /* 系统色(CSS Color 4 §6.2):响应元素 color-scheme,天然双态、零发明值;
     color-scheme 属性本身比 light-dark() 支持更早,故老浏览器下 OS 跟随依然生效 */
  background-color: Canvas;
  color: CanvasText;
}
.ld-chip {
  width: min(300px, 62%);
  padding: 22px 26px;
  border-radius: 18px;
  background-color: var(--ld-fallback-accent);
  color: var(--ld-fallback-on-accent);
  transition: background-color 0.25s ease, color 0.25s ease;
}
.ld-chip h3 { margin: 0 0 8px; font-size: 17px; font-weight: 650; }
.ld-chip p { margin: 0 0 14px; font-size: 12.5px; line-height: 1.6; opacity: 0.85; }
.ld-chip button {
  border: 0;
  padding: 7px 16px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  color: inherit;
  background: rgba(0, 0, 0, 0.18); /* 压暗而不是提亮:浅色 accent 上叠白再写白字只有 3.75:1 (V25) */
}
/* <image> 形态:渐变层 + 插图层同条声明,各自 light-dark(昼, 夜) */
.ld-art {
  width: min(300px, 62%);
  aspect-ratio: 12 / 7;
  border-radius: 18px;
  background-image:
    light-dark(
      linear-gradient(180deg, rgba(255, 255, 255, 0) 55%, rgba(244, 197, 49, 0.38)),
      linear-gradient(180deg, rgba(255, 255, 255, 0) 55%, rgba(99, 102, 241, 0.42))
    ),
    light-dark(var(--ld-img-day), var(--ld-img-night));
  background-size: cover, cover;
  border: 1px solid color-mix(in srgb, currentColor 25%, transparent);
}
/* 回退卡:不支持 <image> 形态时走 --ld-fallback-art(仅随真实 OS 偏好翻转) */
.ld-art-fallback {
  width: min(300px, 62%);
  aspect-ratio: 12 / 7;
  border-radius: 18px;
  background-image: var(--ld-fallback-art);
  background-size: cover;
  border: 1px solid color-mix(in srgb, currentColor 25%, transparent);
}
.ld-panel {
  width: min(280px, 34%);
  display: flex;
  flex-direction: column;
  gap: 9px;
  font-size: 12.5px;
}
.ld-code {
  font-family: ui-monospace, "JetBrains Mono", Consolas, monospace;
  font-size: 12px;
  line-height: 1.5;
  padding: 8px 10px;
  border-radius: 8px;
  background: color-mix(in srgb, currentColor 8%, transparent);
  border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  overflow-wrap: anywhere;
}
.ld-badge {
  align-self: flex-start;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
}
.ld-badge[data-ok="true"] { border-color: var(--accent, #6750A4); color: var(--accent, #6750A4); }
.ld-swatch {
  display: inline-block;
  width: 11px;
  height: 11px;
  border-radius: 3px;
  margin-right: 7px;
  vertical-align: -1px;
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
}
.ld-toolbar {
  position: absolute;
  right: 12px;
  top: 12px;
  display: flex;
  gap: 2px;
  padding: 3px;
  border-radius: 999px;
  background: color-mix(in srgb, currentColor 12%, transparent);
}
.ld-toolbar button {
  border: 0;
  border-radius: 999px;
  padding: 4px 12px;
  font-size: 12px;
  cursor: pointer;
  color: inherit;
  background: transparent;
}
.ld-toolbar button:focus-visible { outline: 2px solid var(--accent, #6750A4); outline-offset: 1px; }
.ld-toolbar button[aria-pressed="true"] {
  background: color-mix(in srgb, currentColor 20%, transparent);
  font-weight: 600;
}
.ld-toolbar + .ld-toolbar { top: 44px; }
@media (prefers-reduced-motion: reduce) {
  .ld-chip { transition: none; }
}
@media (max-width: 640px) {
  /* V27 窄屏(≤640px 视口,桌面档不受影响):「取色卡 62% + 读数列 34%」在 294px 舞台里
     互相挤压,读数代码块在 360 档伸出舞台 54px / 51px。改纵向堆叠(取色卡在上、读数在下),
     场景从 absolute inset:0 改文档流,舞台随内容长高。顶部 56px 让位给两排悬浮切换钮——
     场景改文档流后它们改锚定到舞台右上角,仍浮在场景内容之上。 */
  .ld-scene {
    position: static;
    flex-direction: column;
    align-items: stretch;
    padding: 56px 16px 16px;
  }
  .ld-chip, .ld-art, .ld-art-fallback { width: 100%; }
  .ld-panel { width: 100%; }
}
`;function V({entryId:p,schema:g}){const a=E(p,g),d=()=>({scheme:a.get("scheme"),light:a.get("lightValue"),dark:a.get("darkValue"),form:a.get("form")}),[i,h]=l.useState(d),[t,v]=l.useState(null),c=l.useRef(null),[m,y]=l.useState(""),[s,n]=l.useState(null);l.useEffect(()=>{const r=a.subscribe(()=>h(d()));return h(d()),r},[a]),l.useEffect(()=>{v(typeof CSS<"u"&&!!CSS.supports?.("background-image","light-dark(url(a), url(b))"))},[]),l.useEffect(()=>{if(i.form!=="image")return;const r=requestAnimationFrame(()=>{const f=c.current;if(!f)return;const k=getComputedStyle(f).backgroundImage;y(k);const C=k.toLowerCase();C.includes("f4c531")?n("day"):C.includes("c7d2fe")?n("night"):n(null)});return()=>cancelAnimationFrame(r)},[i.form,i.scheme,t]);const{scheme:o,light:u,dark:w,form:x}=i,b=o==="system"?"light dark":o;return e.jsxs(j,{entryId:p,schema:g,children:[e.jsxs("div",{className:"ld-scene","data-scheme":o,children:[x==="color"?e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"ld-chip",children:[e.jsx("h3",{children:"双值取色 light-dark()"}),e.jsx("p",{children:"切换上方三态,改写的只是 color-scheme。 Switching the three states rewrites only color-scheme."}),e.jsx("button",{type:"button",children:"主操作 Action"})]}),e.jsxs("div",{className:"ld-panel",children:[e.jsxs("span",{className:"ld-code",children:["color-scheme: ",b,";"]}),e.jsxs("span",{className:"ld-code",children:[e.jsx("span",{className:"ld-swatch",style:{background:u}}),"light-dark(",u,", ",w,")"]}),e.jsxs("span",{className:"ld-code",children:[e.jsx("span",{className:"ld-swatch",style:{background:"#FFFFFF"}}),e.jsx("span",{className:"ld-swatch",style:{background:"#381E72"}}),"on-primary 基线 / on-primary baseline"]}),e.jsx("span",{style:{fontSize:11.5,opacity:.72},children:"中性底为系统色 Canvas/CanvasText / Neutral surfaces use Canvas & CanvasText"})]})]}):e.jsxs(e.Fragment,{children:[t===!1?e.jsx("div",{className:"ld-art-fallback",ref:c,role:"img","aria-label":"回退路径:@media (prefers-color-scheme: dark) 分别声明 background-image / fallback: separate background-image under prefers-color-scheme"}):e.jsx("div",{className:"ld-art",ref:c,role:"img","aria-label":"background-image: light-dark(url(昼), url(夜)) 一条声明随 color-scheme 切换插画 / one declaration of background-image: light-dark(url(day), url(night)) switching with color-scheme"}),e.jsxs("div",{className:"ld-panel",children:[e.jsxs("span",{className:"ld-code",children:["color-scheme: ",b,";"]}),e.jsxs("span",{className:"ld-code",children:["background-image:",e.jsx("br",{}),"  light-dark(渐变昼, 渐变夜),",e.jsx("br",{}),"  light-dark(url(昼), url(夜));"]}),e.jsx("span",{className:"ld-badge","data-ok":t===null?void 0:String(t),children:t===null?"@supports 检测中…":t?"@supports (background-image: light-dark(url(a), url(b))) ✓ 原生 <image> 形态":"@supports 不通过 → 回退卡随真实 OS 偏好翻转(三态开关对它无效)"}),e.jsx("span",{className:"ld-badge","data-ok":s?"true":void 0,children:s==="day"?"computed → 昼图 day ✓":s==="night"?"computed → 夜图 night ✓":s===null?"computed 采样中…":"computed 未判出昼夜"}),e.jsx("span",{className:"ld-code",children:m?`${m.slice(0,96)}…`:"computed background-image 采样中…"}),e.jsxs("span",{style:{fontSize:11.5,opacity:.72},children:["渐变层与插图层同法各取一对 light-dark(WebKit Safari 27.0 官宣;Chrome 150 / Firefox 150 / Safari 27)",e.jsx("br",{}),"Gradient and illustration layers each take a light-dark() pair (WebKit Safari 27.0; Chrome 150 / Firefox 150 / Safari 27)"]})]})]}),e.jsx("div",{className:"ld-toolbar",role:"group","aria-label":"外观切换 Appearance switcher",children:F.map(r=>e.jsx("button",{type:"button","aria-pressed":o===r.id,title:r.en,onClick:()=>a.set("scheme",r.id),children:r.zh},r.id))}),e.jsx("div",{className:"ld-toolbar",role:"group","aria-label":"形态切换 Form switcher",children:[{id:"color",zh:"颜色",en:"Color"},{id:"image",zh:"图像",en:"Image"}].map(r=>e.jsx("button",{type:"button","aria-pressed":x===r.id,title:r.en,onClick:()=>a.set("form",r.id),children:r.zh},r.id))})]}),e.jsx("style",{children:z})]})}export{V as default};
