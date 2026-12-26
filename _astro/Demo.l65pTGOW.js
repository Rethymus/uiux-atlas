import{j as s}from"./jsx-runtime.D_zvdyIk.js";import{r as h}from"./index.DLkBFFtG.js";import{g as C,o as p,c as b}from"./color.wuk2HjYX.js";import{D as S}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const c=a=>{const n=a.replace("#","");return[0,2,4].map(t=>parseInt(n.slice(t,t+2),16)/255)},x=a=>"#"+a.map(n=>Math.round(n*255).toString(16).padStart(2,"0")).join("").toUpperCase(),f=.97,y=.04,k=.13,j=.6,w=.17,g=(a,n,t)=>`oklch(${a} ${n} ${t})`,D=`
/* 顶部 48px 安全距:首个 alert 卡标题不得压进左上角舞台铭牌(.stage-plate,y 13–40) */
.st-scene { position: absolute; inset: 0; display: flex; gap: 14px; padding: 48px 16px 16px; }
.st-main { flex: 1.25; min-width: 0; display: flex; flex-direction: column; gap: 9px; }
.st-alert {
  --st-bg: oklch(0.97 0.04 140);
  --st-border: oklch(0.6 0.17 140);
  --st-fg: oklch(0.45 0.13 140);
  background: var(--st-bg);
  border: 1px solid var(--st-border);
  border-radius: 11px;
  padding: 10px 13px;
  color: var(--st-fg);
  display: flex; align-items: flex-start; gap: 9px;
  animation: st-in 0.4s ease-out both;
  transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}
.st-icon {
  width: 17px; height: 17px; flex: none; margin-top: 1px;
  border-radius: 50%; border: 2px solid currentColor; position: relative;
}
.st-icon::after {
  content: ""; position: absolute; inset: 3px; border-radius: 50%;
  background: currentColor; opacity: 0.35;
}
.st-body { min-width: 0; }
.st-body b { display: block; font-size: 12.5px; }
.st-body span { display: block; font-size: 11.5px; line-height: 1.5; } /* 正文不降透明度:0.85 会把 6.1:1 拉到 4.49 (V25) */
.st-hexes { font-size: 10px; font-variant-numeric: tabular-nums; margin-top: 2px; display: block; }
.st-panel { flex: 1; min-width: 260px; display: flex; flex-direction: column; gap: 8px; font-size: 12px; }
.st-grid, .st-sliders { color: #0b1220; } /* 白卡上的字写死深色,不随站点主题 (V25) */
.st-grid {
  background: #fff; border: 1px solid rgba(0, 0, 0, 0.1); border-radius: 11px;
  padding: 4px 0; overflow: hidden;
  animation: st-in 0.4s ease-out 100ms both;
}
.st-gridRow {
  display: grid; grid-template-columns: 74px 1fr 1fr; align-items: center; gap: 6px;
  padding: 7px 12px; font-variant-numeric: tabular-nums; font-size: 11.5px;
}
.st-gridRow + .st-gridRow { border-top: 1px solid rgba(0, 0, 0, 0.07); }
.st-gridRow b { font-size: 11.5px; }
.st-cell { display: flex; align-items: center; gap: 5px; }
.st-badge { font-size: 10px; font-weight: 650; border-radius: 999px; padding: 2px 7px; }
.st-badge[data-ok="true"] { background: oklch(0.86 0.09 150); color: oklch(0.35 0.09 150); }
.st-badge[data-ok="false"] { background: oklch(0.88 0.07 25); color: oklch(0.42 0.15 25); }
.st-sliders { display: flex; flex-direction: column; gap: 5px; background: #fff; border: 1px solid rgba(0, 0, 0, 0.1); border-radius: 11px; padding: 10px 12px; animation: st-in 0.4s ease-out 160ms both; }
.st-sliderRow { display: grid; grid-template-columns: 92px 1fr 44px; align-items: center; gap: 8px; font-size: 11.5px; }
.st-sliderRow input[type="range"] { width: 100%; accent-color: #334155; }
.st-sliderRow output { text-align: right; font-variant-numeric: tabular-nums; color: #5b6472; }
.st-note { font-size: 11px; color: var(--text-dim); line-height: 1.5; margin: 0; } /* 写死的 #5b6472 深色主题下只有 3.09:1 → 换站点 token(暗 8.5:1 / 亮 6.6:1) */
@keyframes st-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
@media (max-width: 900px) {
  /* V27 窄屏档:场景改文档流(舞台随之变高)。此前 absolute inset 0 钉死 320px 舞台下限,
     右列(判定表 + 滑杆组 + 说明)本身就有 ~410px,st-note / st-hexes 被裁 22–38px;
     顶部 48px 安全区同时让位——铭牌在单栏档已由站点隐藏 */
  .demo-stage { flex-direction: column; align-items: stretch; }
  .st-scene { position: static; padding: 16px; }
}
@media (max-width: 560px) {
  .st-scene { flex-direction: column; overflow: auto; }
  .st-panel { min-width: 0; }
  /* V27 窄屏档:判定行三列在 ~244px 里放不下,「3:1 ✓/✗」徽标被 .st-grid 的
     overflow: hidden 裁掉——单元格内换行,徽标落到比值下一行 */
  .st-cell { flex-wrap: wrap; }
}
@media (prefers-reduced-motion: reduce) {
  .st-alert, .st-grid, .st-sliders { animation: none; }
  .st-alert { transition: none; }
}
`,R={success:"成功 Success",info:"信息 Info",warning:"警告 Warning",danger:"危险 Danger"},L={success:"部署完成,全部检查通过。Deploy finished, all checks green.",info:"新版本已发布,详情见更新日志。A new version shipped, see the changelog.",warning:"配额将于 3 天后耗尽。Quota runs out in 3 days.",danger:"部署失败,已自动回滚。Deploy failed and was rolled back."};function I({entryId:a,schema:n}){const t=C(a,n),u=()=>({hueSuccess:t.get("hueSuccess"),hueInfo:t.get("hueInfo"),hueWarning:t.get("hueWarning"),hueDanger:t.get("hueDanger"),textLightness:t.get("textLightness")}),[o,v]=h.useState(u);h.useEffect(()=>t.subscribe(()=>{v(u())}),[t]);const r={success:o.hueSuccess,info:o.hueInfo,warning:o.hueWarning,danger:o.hueDanger},N=e=>{const i=x(p(f,y,e).rgb),l=x(p(o.textLightness,k,e).rgb),d=x(p(j,w,e).rgb);return{bg:i,fg:l,border:d,bgCss:g(f,y,e),fgCss:g(o.textLightness,k,e),borderCss:g(j,w,e),textRatio:b(c(l),c(i)),borderRatio:b(c(d),c(i))}},m=Object.keys(r).map(e=>({key:e,...N(r[e])}));return s.jsxs(S,{entryId:a,schema:n,children:[s.jsxs("div",{className:"st-scene",children:[s.jsx("div",{className:"st-main",children:m.map((e,i)=>s.jsxs("div",{className:"st-alert",role:"status",style:{"--st-bg":e.bgCss,"--st-border":e.borderCss,"--st-fg":e.fgCss,animationDelay:`${i*70}ms`},children:[s.jsx("span",{className:"st-icon","aria-hidden":"true"}),s.jsxs("span",{className:"st-body",children:[s.jsx("b",{children:R[e.key]}),s.jsx("span",{children:L[e.key]}),s.jsxs("span",{className:"st-hexes",children:["底 ",e.bg," · 边 ",e.border," · 字 ",e.fg]})]})]},e.key))}),s.jsxs("div",{className:"st-panel",children:[s.jsx("div",{className:"st-grid",children:m.map(e=>s.jsxs("div",{className:"st-gridRow",children:[s.jsx("b",{children:R[e.key].split(" ")[0]}),s.jsxs("span",{className:"st-cell",children:["字/底 ",e.textRatio.toFixed(2),":1",s.jsxs("span",{className:"st-badge","data-ok":e.textRatio>=4.5,children:["AA ",e.textRatio>=4.5?"✓":"✗"]})]}),s.jsxs("span",{className:"st-cell",children:["边/底 ",e.borderRatio.toFixed(2),":1",s.jsxs("span",{className:"st-badge","data-ok":e.borderRatio>=3,children:["3:1 ",e.borderRatio>=3?"✓":"✗"]})]})]},e.key))}),s.jsxs("div",{className:"st-sliders",children:[[{param:"hueSuccess",stateKey:"success",label:"success 色相"},{param:"hueInfo",stateKey:"info",label:"info 色相"},{param:"hueWarning",stateKey:"warning",label:"warning 色相"},{param:"hueDanger",stateKey:"danger",label:"danger 色相"}].map(({param:e,stateKey:i,label:l})=>s.jsxs("label",{className:"st-sliderRow",children:[s.jsx("span",{children:l}),s.jsx("input",{type:"range",min:0,max:360,step:1,value:r[i],onChange:d=>t.set(e,Number(d.target.value))}),s.jsxs("output",{children:[r[i],"°"]})]},e)),s.jsxs("label",{className:"st-sliderRow",children:[s.jsx("span",{children:"文字明度 L"}),s.jsx("input",{type:"range",min:.3,max:.6,step:.01,value:o.textLightness,onChange:e=>t.set("textLightness",Number(e.target.value))}),s.jsx("output",{children:o.textLightness.toFixed(2)})]})]}),s.jsx("p",{className:"st-note",children:"三件套常量为本会话标定值(底 L=0.97/C=0.04、边 L=0.6/C=0.17、字 C=0.13),默认四态全过: 文字 6.17–6.97:1、边框 3.20–3.76:1。判定不四舍五入(WCAG,调研 06§17);红绿语义另需色盲复核 (调研 06§19)——注意图标与文字承担语义冗余。"})]})]}),s.jsx("style",{children:D})]})}export{I as default};
