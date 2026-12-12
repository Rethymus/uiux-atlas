import{j as r}from"./jsx-runtime.D_zvdyIk.js";import{r as l}from"./index.DLkBFFtG.js";import{g as w}from"./shareLink.qrLZzbKf.js";import{D as j}from"./DemoStage.Cw_spzkB.js";const F=[{id:"system",zh:"系统",en:"System"},{id:"light",zh:"浅色",en:"Light"},{id:"dark",zh:"深色",en:"Dark"}],S=`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 140'%3E%3Crect width='240' height='140' rx='10' fill='%23FDF3E3'/%3E%3Ccircle cx='190' cy='36' r='20' fill='%23F4C531'/%3E%3Cpath d='M0 112 L70 54 L128 112Z' fill='%23E4B363'/%3E%3Cpath d='M84 112 L152 42 L226 112Z' fill='%23C98A4B'/%3E%3Crect width='240' height='28' y='112' fill='%23B7D3A8'/%3E%3C/svg%3E")`,N=`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 140'%3E%3Crect width='240' height='140' rx='10' fill='%23141B2E'/%3E%3Ccircle cx='190' cy='36' r='16' fill='%23C7D2FE'/%3E%3Ccircle cx='118' cy='30' r='2' fill='%23E0E7FF'/%3E%3Ccircle cx='62' cy='48' r='1.5' fill='%23E0E7FF'/%3E%3Ccircle cx='150' cy='20' r='1.5' fill='%23E0E7FF'/%3E%3Cpath d='M0 112 L70 54 L128 112Z' fill='%23303E5F'/%3E%3Cpath d='M84 112 L152 42 L226 112Z' fill='%23222D49'/%3E%3Crect width='240' height='28' y='112' fill='%231E2A45'/%3E%3C/svg%3E")`,z=`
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
  background: rgba(255, 255, 255, 0.24);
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
`;function M({entryId:p,schema:g}){const a=w(p,g),d=()=>({scheme:a.get("scheme"),light:a.get("lightValue"),dark:a.get("darkValue"),form:a.get("form")}),[s,h]=l.useState(d),[t,v]=l.useState(null),c=l.useRef(null),[m,y]=l.useState(""),[i,n]=l.useState(null);l.useEffect(()=>{const e=a.subscribe(()=>h(d()));return h(d()),e},[a]),l.useEffect(()=>{v(typeof CSS<"u"&&!!CSS.supports?.("background-image","light-dark(url(a), url(b))"))},[]),l.useEffect(()=>{if(s.form!=="image")return;const e=requestAnimationFrame(()=>{const f=c.current;if(!f)return;const k=getComputedStyle(f).backgroundImage;y(k);const C=k.toLowerCase();C.includes("f4c531")?n("day"):C.includes("c7d2fe")?n("night"):n(null)});return()=>cancelAnimationFrame(e)},[s.form,s.scheme,t]);const{scheme:o,light:u,dark:E,form:x}=s,b=o==="system"?"light dark":o;return r.jsxs(j,{entryId:p,schema:g,children:[r.jsxs("div",{className:"ld-scene","data-scheme":o,children:[x==="color"?r.jsxs(r.Fragment,{children:[r.jsxs("div",{className:"ld-chip",children:[r.jsx("h3",{children:"双值取色 light-dark()"}),r.jsx("p",{children:"切换上方三态,改写的只是 color-scheme。 Switching the three states rewrites only color-scheme."}),r.jsx("button",{type:"button",children:"主操作 Action"})]}),r.jsxs("div",{className:"ld-panel",children:[r.jsxs("span",{className:"ld-code",children:["color-scheme: ",b,";"]}),r.jsxs("span",{className:"ld-code",children:[r.jsx("span",{className:"ld-swatch",style:{background:u}}),"light-dark(",u,", ",E,")"]}),r.jsxs("span",{className:"ld-code",children:[r.jsx("span",{className:"ld-swatch",style:{background:"#FFFFFF"}}),r.jsx("span",{className:"ld-swatch",style:{background:"#381E72"}}),"on-primary 基线 / on-primary baseline"]}),r.jsx("span",{style:{fontSize:11.5,opacity:.72},children:"中性底为系统色 Canvas/CanvasText / Neutral surfaces use Canvas & CanvasText"})]})]}):r.jsxs(r.Fragment,{children:[t===!1?r.jsx("div",{className:"ld-art-fallback",ref:c,role:"img","aria-label":"回退路径:@media (prefers-color-scheme: dark) 分别声明 background-image / fallback: separate background-image under prefers-color-scheme"}):r.jsx("div",{className:"ld-art",ref:c,role:"img","aria-label":"background-image: light-dark(url(昼), url(夜)) 一条声明随 color-scheme 切换插画 / one declaration of background-image: light-dark(url(day), url(night)) switching with color-scheme"}),r.jsxs("div",{className:"ld-panel",children:[r.jsxs("span",{className:"ld-code",children:["color-scheme: ",b,";"]}),r.jsxs("span",{className:"ld-code",children:["background-image:",r.jsx("br",{}),"  light-dark(渐变昼, 渐变夜),",r.jsx("br",{}),"  light-dark(url(昼), url(夜));"]}),r.jsx("span",{className:"ld-badge","data-ok":t===null?void 0:String(t),children:t===null?"@supports 检测中…":t?"@supports (background-image: light-dark(url(a), url(b))) ✓ 原生 <image> 形态":"@supports 不通过 → 回退卡随真实 OS 偏好翻转(三态开关对它无效)"}),r.jsx("span",{className:"ld-badge","data-ok":i?"true":void 0,children:i==="day"?"computed → 昼图 day ✓":i==="night"?"computed → 夜图 night ✓":i===null?"computed 采样中…":"computed 未判出昼夜"}),r.jsx("span",{className:"ld-code",children:m?`${m.slice(0,96)}…`:"computed background-image 采样中…"}),r.jsxs("span",{style:{fontSize:11.5,opacity:.72},children:["渐变层与插图层同法各取一对 light-dark(WebKit Safari 27.0 官宣;Chrome 150 / Firefox 150 / Safari 27)",r.jsx("br",{}),"Gradient and illustration layers each take a light-dark() pair (WebKit Safari 27.0; Chrome 150 / Firefox 150 / Safari 27)"]})]})]}),r.jsx("div",{className:"ld-toolbar",role:"group","aria-label":"外观切换 Appearance switcher",children:F.map(e=>r.jsx("button",{type:"button","aria-pressed":o===e.id,title:e.en,onClick:()=>a.set("scheme",e.id),children:e.zh},e.id))}),r.jsx("div",{className:"ld-toolbar",role:"group","aria-label":"形态切换 Form switcher",children:[{id:"color",zh:"颜色",en:"Color"},{id:"image",zh:"图像",en:"Image"}].map(e=>r.jsx("button",{type:"button","aria-pressed":x===e.id,title:e.en,onClick:()=>a.set("form",e.id),children:e.zh},e.id))})]}),r.jsx("style",{children:z})]})}export{M as default};
