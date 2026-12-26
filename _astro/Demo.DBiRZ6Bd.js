import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as t}from"./index.DLkBFFtG.js";import{g as S}from"./color.wuk2HjYX.js";import{s as x,w as c}from"./window-mirror.Kv4FJ-Rb.js";import{D as E}from"./DemoStage.C_NDLoeZ.js";import{useLiquidTheme as _}from"./liquid-theme.0Q6nIaKy.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const C=[{id:"pour",zh:"流出"},{id:"splash",zh:"落底"},{id:"rise",zh:"上涨"},{id:"finish",zh:"收尾"}];function F(){c("__liquidFx")||x("__liquidFx",{events:[],progress:[],end:[]})}const R=`
/* 舞台主题令牌只作用于本舞台(data-fx-theme 切换令牌组;值 = 站点 token 的
   深/浅两套原值,design-spec §2.1 语义分层;不动站点主题)。 */
.lqr-stage {
  position: absolute; inset: 0; overflow: hidden;
  font-size: 12px;
  /* light-02/light-05(视觉精修 R5·浅色):舞台改 flex 纵向布局取代「head 与 page
     双 absolute」——旧构图里 .lqr-head(absolute,无高度约束)的双语注释第 2–4 行
     被 .lqr-page 卡片(top = plate+96px,DOM 靠后)直接盖住截断;现在 head/page/
     soundbar 全部静态流式,注释永不裁切,音效条也不再悬浮压住卡片底边
     (light-05:作舞台底部独立工具行,折行时自然撑高,无需按行数预留) */
  display: flex; flex-direction: column; gap: 8px;
  padding: calc(var(--plate-h, 40px) + 8px) 16px 12px;
  --lq-bg: #0b0e13;          /* spec §2.1 --bg 深色 */
  --lq-bg-elev: #10141b;     /* --bg-elev */
  --lq-surface: #161b23;     /* --surface */
  --lq-surface-2: #1d232d;   /* --surface-2 */
  --lq-border: #2b323d;      /* --border */
  --lq-border-strong: #3a434f; /* --border-strong */
  --lq-text: #e9edf3;        /* --text */
  --lq-text-dim: #a7b1bd;    /* --text-dim */
  --lq-text-faint: #8b96a3;  /* --text-faint */
  --lq-fill-1: rgba(233, 237, 243, 0.04); /* --fill-1 */
  --lq-fill-2: rgba(233, 237, 243, 0.08); /* --fill-2 */
  --lq-accent: #6db2ff;      /* --accent */
  --lq-accent-strong: #9cc9ff; /* --accent-strong */
  --lq-accent-dim: rgba(109, 178, 255, 0.14); /* --accent-dim */
  --lq-chart-line: var(--lq-accent);
  --lq-chart-bar: var(--lq-accent-dim);
  background: var(--lq-bg);
  color: var(--lq-text);
}
.lqr-stage[data-fx-theme="light"] {
  --lq-bg: #f3f5f8;          /* spec §2.1 浅色表 --bg */
  --lq-bg-elev: #eaeef3;
  --lq-surface: #ffffff;
  --lq-surface-2: #eef1f5;
  --lq-border: #dde2ea;
  --lq-border-strong: #bcc4d1;
  --lq-text: #1d242f;
  --lq-text-dim: #47546b;
  --lq-text-faint: #5e6b81;
  --lq-fill-1: rgba(29, 36, 47, 0.05);
  --lq-fill-2: rgba(29, 36, 47, 0.09);
  --lq-accent: #1a69d2;
  --lq-accent-strong: #124ea6;
  --lq-accent-dim: rgba(26, 105, 210, 0.1);
}
.lqr-head {
  display: flex; flex-direction: column; gap: 6px; align-items: flex-start; pointer-events: none;
}
.lqr-title { margin: 0; font-size: 16px; font-weight: 650; letter-spacing: 0.02em; }
.lqr-chips { display: flex; flex-wrap: wrap; gap: 6px; font-size: 12px; font-variant-numeric: tabular-nums; }
.lqr-chip { padding: 1px 10px; border-radius: 999px; border: 1px solid var(--lq-border); background: var(--lq-surface); }
.lqr-note { max-width: 520px; margin: 0; font-size: 12px; line-height: 1.5; color: var(--lq-text-dim); text-align: left; }
.lqr-page {
  flex: 1 1 0; min-height: 0;
  display: grid; gap: 8px;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr);
  grid-template-rows: minmax(0, 1.1fr) minmax(0, 1fr);
}
.lqr-card {
  border: 1px solid var(--lq-border); border-radius: 12px; background: var(--lq-surface);
  padding: 10px 12px; display: flex; flex-direction: column; gap: 6px; min-width: 0; min-height: 0; overflow: hidden;
}
.lqr-card h4 { margin: 0; font-size: 13px; font-weight: 600; }
.lqr-card p { margin: 0; font-size: 12px; line-height: 1.55; color: var(--lq-text-dim); }
.lqr-kpi { font-size: 20px; font-weight: 650; font-variant-numeric: tabular-nums; color: var(--lq-accent-strong); }
.lqr-chart { flex: 1; min-height: 0; }
.lqr-chart svg { display: block; width: 100%; height: 100%; }
.lqr-form { grid-column: 2 / 4; }
.lqr-field { display: flex; align-items: center; gap: 8px; min-height: 24px; }
.lqr-field label { min-width: 64px; color: var(--lq-text-dim); }
.lqr-field input[type="text"], .lqr-field select {
  height: 26px; padding: 0 8px; border: 1px solid var(--lq-border-strong); border-radius: 8px;
  background: var(--lq-bg-elev); color: var(--lq-text); font-size: 12px; min-width: 0; flex: 1;
}
.lqr-field input[type="range"] { flex: 1; accent-color: var(--lq-accent); }
.lqr-field input[type="checkbox"] { accent-color: var(--lq-accent); }
.lqr-toggle {
  position: absolute; top: 12px; right: 12px; z-index: 3;
  border: 1px solid var(--lq-border-strong); border-radius: 999px;
  padding: 6px 14px; font-size: 12px; cursor: pointer;
  background: var(--lq-surface); color: inherit; transition: background-color var(--dur-1, 150ms) var(--ease-standard, ease);
}
.lqr-toggle:hover { background: var(--lq-fill-1); }
.lqr-toggle:focus-visible { outline: 2px solid var(--lq-accent); outline-offset: 2px; }
.lqr-soundbar {
  /* light-05:舞台底部独立工具行(flex 流内 align-self:end),不再悬浮压在
     Card B/C 底边上;360px 档折成两行时自然向下撑高,卡片网格随之收缩 */
  align-self: flex-end;
  display: flex; align-items: center; flex-wrap: wrap; gap: 6px;
  border: 1px solid var(--lq-border); border-radius: 12px;
  background: var(--lq-bg-elev); padding: 8px 10px; max-width: 100%;
}
.lqr-soundbar .lqr-sb-label { color: var(--lq-text-faint); font-size: 12px; }
.lqr-sbtn {
  border: 1px solid var(--lq-border-strong); border-radius: 8px; background: var(--lq-surface);
  color: inherit; font-size: 12px; padding: 3px 9px; cursor: pointer;
}
.lqr-sbtn:hover { background: var(--lq-fill-1); }
.lqr-sbtn[aria-pressed="true"] { background: var(--lq-accent-dim); border-color: var(--lq-accent); color: var(--lq-accent-strong); }
.lqr-sbtn:focus-visible { outline: 2px solid var(--lq-accent); outline-offset: 2px; }
.lqr-vol { width: 96px; accent-color: var(--lq-accent); }
.lqr-vol:disabled { opacity: 0.45; }
@media (max-width: 760px) {
  .lqr-page { grid-template-columns: minmax(0, 1fr); grid-template-rows: none; grid-auto-rows: minmax(96px, auto); }
  .lqr-form { grid-column: auto; }
}
`;function O({entryId:s,schema:h}){const n=S(s,h),u=()=>({duration:n.get("duration"),sway:n.get("sway"),waveAmp:n.get("waveAmp"),droplets:n.get("droplets")}),[i,j]=t.useState(u),[o,g]=t.useState("dark"),[p,w]=t.useState(!1),[d,m]=t.useState(!1),[k,f]=t.useState(.7),q=t.useRef(null),b=t.useRef(null),v=_({theme:o,onThemeChange:r=>g(r),scopeRef:q,originRef:b,duration:p?0:i.duration,tuning:{sway:i.sway,waveAmp:i.waveAmp,droplets:i.droplets},hooks:{onPhase(r,l){c("__liquidFx")?.events.push({phase:r,runId:l.runId,instant:l.instant,t:performance.now()})},onProgress(r,l){c("__liquidFx")?.progress.push({progress:r,runId:l,t:performance.now()})},onEnd(r){c("__liquidFx")?.end.push({reason:r.reason,runId:r.runId,target:r.target,t:performance.now()})}}}),{toggle:N,sound:a}=v;t.useEffect(()=>{x("__liquidReveal",v.reveal)},[]),t.useEffect(()=>{a&&x("__liquidSound",a.stats),F()},[a]),t.useEffect(()=>{a&&(m(a.settings.enabled),f(a.settings.volume))},[a]),t.useEffect(()=>n.subscribe(()=>{j(u())}),[n]),t.useEffect(()=>{const r=window.matchMedia("(prefers-reduced-motion: reduce)"),l=()=>w(r.matches);return l(),r.addEventListener("change",l),()=>r.removeEventListener("change",l)},[]),t.useEffect(()=>{const r=document.documentElement.dataset.theme;(r==="light"||r==="dark")&&g(l=>l===r?l:r)},[]);const z=p?"0":String(Math.max(0,Math.round(i.duration))),y=o==="dark"?"to-light":"to-dark";return e.jsx(E,{entryId:s,schema:h,children:e.jsxs("div",{ref:q,className:"lqr-stage","data-fx-stage":"","data-fx-theme":o,"data-fx-duration":z,children:[e.jsxs("div",{className:"lqr-head",children:[e.jsx("p",{className:"lqr-title",children:"液体主题切换 Liquid Theme Reveal"}),e.jsxs("div",{className:"lqr-chips","aria-hidden":"true",children:[e.jsx("span",{className:"lqr-chip",children:p?"duration 0 (reduce)":`${i.duration}ms`}),e.jsxs("span",{className:"lqr-chip",children:["sway ",i.sway,"px"]}),e.jsxs("span",{className:"lqr-chip",children:["waveAmp ",i.waveAmp,"px"]}),e.jsxs("span",{className:"lqr-chip",children:["droplets ",i.droplets]}),e.jsxs("span",{className:"lqr-chip",children:["data-fx-theme = ",o]})]}),e.jsx("p",{className:"lqr-note",children:"液柱 → 飞溅 → 波浪液面上涨:液体经过处卡片、文字、边框与图表即刻切到新主题, 未覆盖处保持原主题;表单里随便输入,切换后内容原样保留。/ Column → splash → rising wave: cards, text, borders and charts switch as the liquid passes, untouched areas keep the old theme — anything you type here survives the reveal."})]}),e.jsxs("div",{className:"lqr-page","aria-hidden":"false",children:[e.jsxs("div",{className:"lqr-card",children:[e.jsx("h4",{children:"概览 Overview"}),e.jsx("span",{className:"lqr-kpi",children:"1,024"}),e.jsx("p",{children:"这张卡的底色、文字与边框随揭示层逐帧切换(联合轮廓经过即切换)。"})]}),e.jsxs("div",{className:"lqr-card lqr-form",children:[e.jsx("h4",{children:"表单与业务状态 Form state"}),e.jsxs("div",{className:"lqr-field",children:[e.jsx("label",{htmlFor:`lqr-name-${s.replace(/[^a-z0-9]+/gi,"-")}`,children:"名称 Name"}),e.jsx("input",{id:`lqr-name-${s.replace(/[^a-z0-9]+/gi,"-")}`,type:"text",defaultValue:"液体的旅程",placeholder:"切换后我还在"})]}),e.jsxs("div",{className:"lqr-field",children:[e.jsx("label",{htmlFor:`lqr-tier-${s.replace(/[^a-z0-9]+/gi,"-")}`,children:"档位 Tier"}),e.jsxs("select",{id:`lqr-tier-${s.replace(/[^a-z0-9]+/gi,"-")}`,defaultValue:"b",children:[e.jsx("option",{value:"a",children:"标准 Standard"}),e.jsx("option",{value:"b",children:"专业 Pro"}),e.jsx("option",{value:"c",children:"旗舰 Ultra"})]})]}),e.jsxs("div",{className:"lqr-field",children:[e.jsx("label",{htmlFor:`lqr-check-${s.replace(/[^a-z0-9]+/gi,"-")}`,children:"同步 Sync"}),e.jsx("input",{id:`lqr-check-${s.replace(/[^a-z0-9]+/gi,"-")}`,type:"checkbox",defaultChecked:!0})]}),e.jsxs("div",{className:"lqr-field",children:[e.jsx("label",{htmlFor:`lqr-range-${s.replace(/[^a-z0-9]+/gi,"-")}`,children:"阈值 Threshold"}),e.jsx("input",{id:`lqr-range-${s.replace(/[^a-z0-9]+/gi,"-")}`,type:"range",min:0,max:100,defaultValue:62})]})]}),e.jsxs("div",{className:"lqr-card",children:[e.jsx("h4",{children:"图表 Chart"}),e.jsx("div",{className:"lqr-chart",children:e.jsxs("svg",{viewBox:"0 0 220 96",role:"img","aria-label":"柱状与折线组合图,颜色随主题切换",children:[[18,34,26,46,38,56].map((r,l)=>e.jsx("rect",{className:"lqr-bar",x:10+l*34,y:86-r,width:18,height:r,rx:3,fill:"var(--lq-chart-bar)",stroke:"var(--lq-border)"},l)),e.jsx("polyline",{points:"19,64 53,48 87,58 121,36 155,44 189,24",fill:"none",stroke:"var(--lq-chart-line)",strokeWidth:"2.5",strokeLinecap:"round",strokeLinejoin:"round"}),[64,48,58,36,44,24].map((r,l)=>e.jsx("circle",{cx:19+l*34,cy:r,r:3,fill:"var(--lq-chart-line)"},l))]})})]}),e.jsxs("div",{className:"lqr-card",children:[e.jsx("h4",{children:"卡片 Card B"}),e.jsx("p",{children:"液缘是逐帧重算的联合轮廓(液柱 + 液滴 + 飞溅 + 波面),不是圆形扩散、不是渐变淡入、 也不是整页同切——未被液体覆盖的区域一直保持旧主题。"})]}),e.jsxs("div",{className:"lqr-card",children:[e.jsx("h4",{children:"卡片 Card C"}),e.jsx("p",{children:"揭示层 = ::view-transition-new(root) 快照被 SVG clipPath 裁剪;两层由浏览器快照呈现, 尺寸、滚动位置与 sticky/fixed 自动对齐。"})]})]}),e.jsx("button",{ref:b,type:"button",className:"lqr-toggle","data-fx-toggle":!0,onClick:r=>N(r.currentTarget),children:"切换主题 Toggle"}),e.jsxs("div",{className:"lqr-soundbar",role:"group","aria-label":"音效设置与阶段试听",children:[e.jsxs("button",{type:"button",className:"lqr-sbtn","aria-pressed":d,onClick:()=>{a&&(a.setEnabled(!a.settings.enabled),m(a.settings.enabled))},children:["音效 ",d?"开":"关"]}),e.jsx("label",{className:"lqr-sb-label",htmlFor:`lqr-vol-${s.replace(/[^a-z0-9]+/gi,"-")}`,children:"音量"}),e.jsx("input",{id:`lqr-vol-${s.replace(/[^a-z0-9]+/gi,"-")}`,className:"lqr-vol",type:"range",min:0,max:1,step:.05,value:k,disabled:!d,onChange:r=>{const l=Number(r.currentTarget.value);f(l),a?.setVolume(l)}}),e.jsx("span",{className:"lqr-sb-label",children:"试听:"}),C.map(r=>e.jsx("button",{type:"button",className:"lqr-sbtn",disabled:!d,onClick:()=>a?.preview(r.id,y),children:r.zh},r.id))]}),e.jsx("style",{children:R})]})})}export{O as default};
