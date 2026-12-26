import{j as r}from"./jsx-runtime.D_zvdyIk.js";import{r as f}from"./index.DLkBFFtG.js";import{g as j}from"./color.wuk2HjYX.js";import{D as w}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const x=[{id:"m3",label:"Material 3",kind:"panes",classes:[{name:"Compact",from:0,range:"< 600dp"},{name:"Medium",from:600,range:"600–839dp"},{name:"Expanded",from:840,range:"840–1199dp"},{name:"Large",from:1200,range:"1200–1599dp"},{name:"Extra-large",from:1600,range:"1600dp+"}],panes:["1","1(推荐)或 2","1 或 2(推荐)","1 或 2(推荐)","1 到 3(推荐)"]},{id:"fluent",label:"Fluent 2",kind:"framework",classes:[{name:"small",from:320,range:"320–479"},{name:"medium",from:480,range:"480–639"},{name:"large",from:640,range:"640–1023"},{name:"x-large",from:1024,range:"1024–1365"},{name:"xx-large",from:1366,range:"1366–1919"},{name:"xxx-large",from:1920,range:"1920+"}]},{id:"carbon",label:"Carbon",kind:"columns",cols:[4,8,16,16,16],margin:[0,16,16,16,24],classes:[{name:"Small",from:320,range:"≥ 320px"},{name:"Medium",from:672,range:"≥ 672px"},{name:"Large",from:1056,range:"≥ 1056px"},{name:"X-Large",from:1312,range:"≥ 1312px"},{name:"Max",from:1584,range:"≥ 1584px"}]},{id:"atlassian",label:"Atlassian",kind:"columns",cols:[2,6,6,12,12,12],gutter:[12,12,12,16,16,16],margin:[16,16,16,32,32,32],classes:[{name:"xxs",from:320,range:"320–479px"},{name:"xs",from:480,range:"480–767px"},{name:"s",from:768,range:"768–1023px"},{name:"m",from:1024,range:"1024–1439px"},{name:"l",from:1440,range:"1440–1767px"},{name:"xl",from:1768,range:"1768px+"}]},{id:"antd",label:"Ant Design",kind:"grid24",classes:[{name:"xs",from:0,range:"< 576px"},{name:"sm",from:576,range:"≥ 576px"},{name:"md",from:768,range:"≥ 768px"},{name:"lg",from:992,range:"≥ 992px"},{name:"xl",from:1200,range:"≥ 1200px"},{name:"xxl",from:1600,range:"≥ 1600px"},{name:"xxxl",from:1920,range:"≥ 1920px"}]},{id:"apple",label:"Apple HIG",kind:"sizeclass",classes:[]}],g=2e3,N=[1,2,2,2,3],h=280,d=e=>`${e/g*100}%`;function k(e,t){let n=null,l=-1;return e.classes.forEach((i,o)=>{i.from<=t&&(n=i,l=o)}),n?{cls:n,index:l}:null}function y(e,t){if(e.kind==="columns"&&e.cols&&e.margin){const n=e.cols[t],l=e.margin[t];return e.gutter?`${n} 列 · 槽 ${e.gutter[t]}px · 边距 ${l}px`:`${n} 列 · padding 16px · margin ${l}px`}return e.kind==="panes"?`pane 数(官方建议):${e.panes?.[t]}`:e.kind==="framework"?"12 列框架为常见做法;各档列数、槽、边距未公布":e.kind==="grid24"?"24 栅格;槽推荐 (16 + 8n) px;各档 span 自行分配":"compact / regular:尺寸类由系统按设备、窗口与多任务状态给出"}function $({sys:e,index:t,viewport:n}){const l=h/n;if(e.kind==="columns"&&e.cols&&e.margin){const i=e.cols[t]??0,o=Math.max(1,(e.margin[t]??0)*l),s=e.gutter?(e.gutter[t]??0)*l:0;return r.jsx("div",{className:"brk-frame",style:{padding:`0 ${o}px`},children:r.jsx("div",{className:"brk-cols",style:{gridTemplateColumns:`repeat(${i}, minmax(0, 1fr))`,gap:`${s}px`},children:Array.from({length:i},(m,p)=>r.jsx("span",{className:"brk-col"+(p%2?" brk-col-alt":"")},p))})})}if(e.kind==="panes"){const i=N[t]??1;return r.jsx("div",{className:"brk-frame",children:r.jsx("div",{className:"brk-cols",style:{gridTemplateColumns:`repeat(${i}, minmax(0, 1fr))`,gap:"6px"},children:Array.from({length:i},(o,s)=>r.jsx("span",{className:"brk-col brk-pane"},s))})})}return e.kind==="framework"?r.jsx("div",{className:"brk-frame",children:r.jsx("div",{className:"brk-cols brk-cols-dash",style:{gridTemplateColumns:"repeat(12, minmax(0, 1fr))",gap:"2px"},children:Array.from({length:12},(i,o)=>r.jsx("span",{className:"brk-col brk-col-dash"},o))})}):e.kind==="grid24"?r.jsx("div",{className:"brk-frame",style:{padding:"0 8px"},children:r.jsx("div",{className:"brk-cols",style:{gridTemplateColumns:"repeat(24, minmax(0, 1fr))",gap:"2px"},children:Array.from({length:24},(i,o)=>r.jsx("span",{className:"brk-col"+(o%2?" brk-col-alt":"")},o))})}):r.jsx("div",{className:"brk-frame brk-frame-hatch"})}const A=`
.brk-stage { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 8px; padding: 48px 16px 12px; overflow: hidden; font-size: 11px; color: var(--text); }
.brk-top { display: flex; align-items: center; gap: 8px; height: 44px; flex: none; }
.brk-top > span:first-child { color: var(--text-dim); white-space: nowrap; }
.brk-top input { flex: 1; min-width: 0; height: 44px; margin: 0; accent-color: var(--accent); }
.brk-top .brk-vpval { min-width: 46px; text-align: right; font-variant-numeric: tabular-nums; font-weight: 600; }
.brk-ruler { position: relative; flex: none; }
.brk-band { position: relative; height: 62px; }
.brk-seg { position: absolute; top: 0; bottom: 0; display: flex; flex-direction: column; justify-content: center; gap: 1px; padding: 0 6px; overflow: hidden; white-space: nowrap; border-right: 1px solid var(--border-strong); background: var(--fill-1); }
.brk-seg:nth-child(even) { background: var(--fill-2); }
.brk-seg b { font-size: 11px; }
.brk-seg span { font-size: 10px; color: var(--text-dim); }
.brk-seg.brk-narrow span { display: none; }
.brk-seg.brk-narrow b { font-size: 10px; }
.brk-seg.brk-active { background: var(--accent); }
.brk-seg.brk-active b, .brk-seg.brk-active span { color: var(--bg); }
.brk-frame-hatch { background: repeating-linear-gradient(135deg, var(--fill-1) 0 6px, var(--fill-2) 6px 12px); }
.brk-hatch { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: repeating-linear-gradient(135deg, var(--fill-1) 0 6px, var(--fill-2) 6px 12px); }
.brk-lanes { display: flex; flex-direction: column; gap: 2px; margin-top: 4px; }
.brk-lane { display: grid; grid-template-columns: 84px 1fr; align-items: center; gap: 6px; height: 15px; color: var(--text-dim); }
.brk-lane-name { font-size: 10px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.brk-lane-track { position: relative; height: 100%; border-bottom: 1px solid var(--border); }
.brk-lane-track i { position: absolute; top: 0; bottom: 0; width: 1px; background: currentColor; }
.brk-lane.brk-active { color: var(--accent); }
.brk-lane.brk-active .brk-lane-name { color: var(--text); font-weight: 600; }
.brk-axis { position: relative; height: 16px; margin-top: 2px; color: var(--text-dim); font-size: 10px; font-variant-numeric: tabular-nums; }
.brk-axis span { position: absolute; top: 0; transform: translateX(-50%); }
.brk-axis span:first-child { transform: none; }
.brk-axis span:last-child { transform: translateX(-100%); }
.brk-marker { position: absolute; top: -4px; bottom: -2px; width: 2px; margin-left: -1px; background: var(--text); pointer-events: none; }
.brk-marker span { position: absolute; top: -15px; left: 4px; font-size: 10px; font-weight: 600; font-variant-numeric: tabular-nums; color: var(--text); white-space: nowrap; }
.brk-marker.brk-right span { left: auto; right: 4px; }
.brk-bottom { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); gap: 14px; }
.brk-schem { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; min-height: 0; border: 1px dashed var(--border); border-radius: var(--radius-m); padding: 8px; overflow: hidden; }
.brk-frame { box-sizing: border-box; width: min(${h}px, 100%); height: 104px; border: 1px solid var(--border-strong); background: var(--surface); display: flex; align-items: stretch; }
.brk-cols { flex: 1; min-width: 0; display: grid; }
.brk-col { background: var(--accent-dim); border-radius: 2px; }
.brk-col-alt { background: var(--fill-2); }
.brk-col-dash { background: none; border: 1px dashed var(--accent-dim); }
.brk-pane { border-radius: var(--radius-s); }
.brk-cap { font-size: 10px; color: var(--text-dim); text-align: center; }
.brk-readout { display: flex; flex-direction: column; gap: 4px; min-height: 0; overflow: hidden; }
.brk-readout > b { font-size: 12px; }
.brk-readout ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 2px; font-variant-numeric: tabular-nums; }
.brk-readout li { display: grid; grid-template-columns: 84px 1fr; gap: 6px; padding: 1px 6px; border-radius: var(--radius-s); }
.brk-readout li span:last-child { color: var(--text-dim); }
.brk-readout li.brk-active { background: var(--fill-2); }
.brk-readout li.brk-active span { color: var(--text); font-weight: 600; }
.brk-note { color: var(--text-dim); }
.brk-stage { animation: brk-in 0.4s ease-out both; }
@keyframes brk-in { from { opacity: 0; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .brk-stage { animation: none; } }
/* 画布下限(窄屏档舞台画布,见 global.css「窄屏档的演示舞台」):0–2000px 的轴、六条对照道与底部
   「示意图 | 读数」并排是横向构图——手机档 294 宽的舞台里读数整列落到舞台外;不压扁,舞台横向可拖。
   单栏档(≤900px)舞台没有定高、只保底 320px,底部那行连说明要 500px 才放得下 */
.demo-stage { --stage-min-width: 560px; }
@media (max-width: 900px) { .demo-stage { min-height: 500px; } }
`;function T({entryId:e,schema:t}){const n=j(e,t),l=()=>({system:n.get("system"),viewport:n.get("viewport"),compare:n.get("compare")}),[i,o]=f.useState(l);f.useEffect(()=>n.subscribe(()=>{o(l())}),[n]);const s=x.find(a=>a.id===i.system)??x[0],m=Math.min(g,Math.max(0,i.viewport)),p=k(s,m),u=i.compare==="on";return r.jsx(w,{entryId:e,schema:t,children:r.jsxs("div",{className:"brk-stage",children:[r.jsxs("div",{className:"brk-top",children:[r.jsx("span",{children:"视口宽度 viewport"}),r.jsx("input",{type:"range",min:320,max:1920,step:1,value:m,"aria-label":"视口宽度(像素)",onChange:a=>n.set("viewport",Number(a.target.value))}),r.jsxs("span",{className:"brk-vpval",children:[m,"px"]})]}),r.jsxs("div",{className:"brk-ruler",children:[r.jsx("div",{className:"brk-band","aria-hidden":"true",children:s.classes.length===0?r.jsx("div",{className:"brk-hatch",children:r.jsx("span",{children:"compact ↔ regular:由系统给出,无固定阈值"})}):s.classes.map((a,c)=>{const b=s.classes[c+1]?.from??g,v=(b-a.from)/g<.07;return r.jsxs("div",{className:"brk-seg"+(v?" brk-narrow":"")+(p&&p.index===c?" brk-active":""),style:{left:d(a.from),width:`calc(${d(b)} - ${d(a.from)})`},children:[r.jsx("b",{children:a.name}),r.jsx("span",{children:a.range})]},a.name)})}),u&&r.jsx("div",{className:"brk-lanes","aria-hidden":"true",children:x.map(a=>r.jsxs("div",{className:"brk-lane"+(a.id===s.id?" brk-active":""),children:[r.jsx("span",{className:"brk-lane-name",children:a.label}),r.jsx("span",{className:"brk-lane-track",children:a.classes.map(c=>r.jsx("i",{style:{left:d(c.from)}},c.name))})]},a.id))}),r.jsx("div",{className:"brk-axis","aria-hidden":"true",children:[0,400,800,1200,1600,2e3].map(a=>r.jsx("span",{style:{left:d(a)},children:a},a))}),r.jsx("div",{className:"brk-marker"+(m>1700?" brk-right":""),style:{left:d(m)},"aria-hidden":"true",children:r.jsxs("span",{children:[m,"px"]})})]}),r.jsxs("div",{className:"brk-bottom",children:[r.jsxs("div",{className:"brk-schem","aria-hidden":"true",children:[r.jsx($,{sys:s,index:p?p.index:0,viewport:m}),r.jsx("span",{className:"brk-cap",children:y(s,p?p.index:0)})]}),r.jsxs("div",{className:"brk-readout",children:[r.jsxs("b",{children:["在 ",m,"px 处,六家各归哪一档"]}),r.jsx("ul",{children:x.map(a=>{const c=k(a,m);return r.jsxs("li",{className:a.id===s.id?"brk-active":"",children:[r.jsx("span",{children:a.label}),r.jsx("span",{children:c?`${c.cls.name} · ${c.cls.range}`:"尺寸类随设备,无像素断点"})]},a.id)})}),r.jsx("span",{className:"brk-note",children:"同一宽度,六家给出不同答案;两套体系的断点不能混用。"})]})]}),r.jsx("style",{children:A})]})})}export{T as default};
