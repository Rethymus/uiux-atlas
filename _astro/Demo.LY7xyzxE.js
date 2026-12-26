import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r}from"./index.DLkBFFtG.js";import{g as w}from"./color.wuk2HjYX.js";import{D as N}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const C=`
.es-stage { position: absolute; inset: 0; display: flex; flex-wrap: wrap; gap: 12px; padding: 14px 16px; }
.es-field { position: relative; flex: 1 1 340px; min-height: 360px; display: flex; align-items: center; justify-content: center; border: 1px solid var(--border); border-radius: 12px; background: var(--bg); overflow: hidden; }
.es-panel-chrome { width: min(400px, 92%); border: 1px solid var(--border); border-radius: 10px; background: var(--bg-raised); overflow: hidden; }
.es-chrome-bar { display: flex; align-items: center; gap: 8px; padding: 8px 14px; border-bottom: 1px solid var(--border); font-size: 11px; color: var(--text-mute); letter-spacing: 0.06em; }
.es-chrome-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--border-strong); }
.es-card { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 10px; padding: var(--es-pad, 24px); }
.es-art { color: var(--text-mute); }
.es-art[data-mode="illustration"] { color: color-mix(in srgb, var(--accent) 55%, var(--text-mute)); }
.es-title { margin: 0; font-size: 16px; font-weight: 600; color: var(--text); }
.es-desc { margin: 0; font-size: 13px; color: var(--text-mute); }
.es-actions { display: flex; gap: 10px; margin-top: 4px; }
.es-btn { min-height: 44px; min-width: 108px; padding: 0 16px; border: 1px solid var(--border-strong); border-radius: 8px; background: var(--bg-raised); color: var(--text); font-size: 13px; cursor: pointer; }
.es-btn[data-primary="true"] { background: color-mix(in srgb, var(--accent) 16%, var(--bg-raised)); border-color: color-mix(in srgb, var(--accent) 55%, var(--border-strong)); }
.es-btn:hover { border-color: var(--accent); }
.es-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.es-panel { flex: 0 0 300px; min-height: 360px; display: flex; flex-direction: column; gap: 8px; border: 1px solid var(--border); border-radius: 12px; background: var(--bg-raised); padding: 12px 14px; overflow: hidden; }
.es-panel-title { margin: 0; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-mute); }
.es-log { margin: 0; padding: 0; list-style: none; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 4px; }
.es-log li { font-size: 12px; line-height: 1.5; color: var(--text-soft); font-variant-numeric: tabular-nums; }
.es-log li[data-kind="event"] { color: var(--accent); }
.es-status { margin: 0; font-size: 12px; color: var(--text); border-top: 1px solid var(--border); padding-top: 8px; }
/* V27 窄屏档:舞台改文档流随内容长高——单栏档舞台只有 320 高,场地 / 读数面板 360px 的保底高度伸到台外,底部的操作行 / 日志被舞台裁掉
   (components/result-page 768 / 900 档操作按钮整行掉到台外,截图目检才发现);手机档场地(340)与面板(300)并排放不下,面板折到场地下方,
   不超出舞台宽、高度钉住(日志在面板内滚动) */
@media (max-width: 900px) {
  .es-stage { position: static; width: 100%; }
}
@media (max-width: 640px) {
  .es-panel { max-width: 100%; height: 240px; min-height: 0; }
}
/* V27 补:768 档(场地内容区 654px)里场地 340 + 面板 300 + 间距 12 + 边框 4 = 656,差 2px 就折行、读数面板孤零零落在场地下方;
   场地基准宽度收到 300px,768 / 900 两档并排放得下(更窄时照旧折行) */
@media (max-width: 900px) {
  .es-field { flex-basis: 300px; }
}
/* V27 补:这条的场景也自带 16px 左右内边距——768 档场景内容区只有 604px,场地 300 + 面板 300 + 间距 12 = 612,差 8px 折行、读数面板孤零零落在
   场地下方(上一轮把缩略联系表看成了并排,成品原尺寸截图才看出来);内边距收到 8px(620px)并排放得下。场地的 flex-grow 给 999、面板给 1:
   并排时空余几乎全归场地(面板仍是 300),真放不下折行时面板独占一行、撑满行宽;面板最小高度 240(并排时仍随场地拉到同高) */
@media (max-width: 900px) {
  .es-stage { padding-inline: 8px; }
  .es-field { flex-grow: 999; }
  .es-panel { flex-grow: 1; min-height: 240px; }
}
`,f={"no-data":{title:"还没有数据",desc:"建一条记录,这里就是它的家",primary:"新建数据",secondary:"查看模板"},"no-result":{title:"没有匹配的结果",desc:"换个关键词,或清除筛选回到全部",primary:"清除筛选",secondary:"改写关键词"},offline:{title:"网络连接中断",desc:"检查网络后重试,数据没有丢失",primary:"重试连接",secondary:"查看状态页"}};function W({entryId:p,schema:x}){const i=w(p,x),n=()=>({emptyKind:i.get("emptyKind"),imageMode:i.get("imageMode"),actionMode:i.get("actionMode")}),[b,m]=r.useState(n);r.useEffect(()=>{const s=i.subscribe(()=>m(n()));return m(n()),s},[i]);const{emptyKind:o,imageMode:a,actionMode:g}=b,[v,d]=r.useState("默认态:无数据场景 · 插画 · 单主钮"),[h,y]=r.useState([]),u=r.useRef(0),l=r.useRef(null),c=(s,j="path")=>{u.current++,y(k=>[...k.slice(-23),{id:u.current,text:s,kind:j}])};r.useEffect(()=>{l.current?.scrollTo({top:l.current.scrollHeight})},[h]),r.useEffect(()=>{d(`场景切换:${o} · ${f[o].title}`),c(`emptyKind → ${o} · 文案与动作联动`,"event")},[o]);const t=f[o];return e.jsxs(N,{entryId:p,schema:x,children:[e.jsx("style",{children:C}),e.jsxs("div",{className:"es-stage",children:[e.jsx("div",{className:"es-field",children:e.jsxs("div",{className:"es-panel-chrome",children:[e.jsxs("div",{className:"es-chrome-bar",children:[e.jsx("span",{className:"es-chrome-dot"}),e.jsx("span",{className:"es-chrome-dot"}),e.jsx("span",{className:"es-chrome-dot"}),"数据面板 Data Panel"]}),e.jsxs("div",{className:"es-card","aria-live":"polite",children:[a!=="text"&&e.jsx("svg",{className:"es-art","data-mode":a,"aria-hidden":"true",width:a==="illustration"?96:44,height:a==="illustration"?72:30,viewBox:a==="illustration"?"0 0 96 72":"0 0 44 30",fill:"none",children:a==="illustration"?e.jsxs(e.Fragment,{children:[e.jsx("rect",{x:"8",y:"8",width:"80",height:"44",rx:"4",stroke:"currentColor",strokeWidth:"2"}),e.jsx("path",{d:"M8 36h22l6 8h24l6-8h22",stroke:"currentColor",strokeWidth:"2",strokeLinejoin:"round"}),e.jsx("circle",{cx:"30",cy:"20",r:"5",stroke:"currentColor",strokeWidth:"2"}),e.jsx("path",{d:"M20 30c3-4 17-4 20 0",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round"})]}):e.jsxs(e.Fragment,{children:[e.jsx("rect",{x:"4",y:"4",width:"36",height:"22",rx:"3",stroke:"currentColor",strokeWidth:"2"}),e.jsx("path",{d:"M4 17h10l4 5h8l4-5h10",stroke:"currentColor",strokeWidth:"2",strokeLinejoin:"round"})]})}),e.jsx("p",{className:"es-title",children:t.title}),e.jsx("p",{className:"es-desc",children:t.desc}),g!=="none"&&e.jsxs("div",{className:"es-actions",children:[e.jsx("button",{type:"button",className:"es-btn","data-primary":"true",onClick:()=>{d(`主动作「${t.primary}」 · 场景 ${o}`),c(`点击「${t.primary}」 · 出路可达`,"event")},children:t.primary}),g==="dual"&&e.jsx("button",{type:"button",className:"es-btn",onClick:()=>{d(`次动作「${t.secondary}」`),c(`点击「${t.secondary}」 · 低频出口`,"event")},children:t.secondary})]})]})]})}),e.jsxs("div",{className:"es-panel",role:"group","aria-label":"读数条 Readouts",children:[e.jsx("p",{className:"es-panel-title",children:"读数条 Readouts"}),e.jsx("ul",{className:"es-log",ref:l,children:h.map(s=>e.jsx("li",{"data-kind":s.kind,children:s.text},s.id))}),e.jsx("p",{className:"es-status",role:"status",children:v})]})]})]})}export{W as default};
