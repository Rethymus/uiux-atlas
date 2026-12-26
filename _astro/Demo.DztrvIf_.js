import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as e}from"./index.DLkBFFtG.js";import{g as tt}from"./color.wuk2HjYX.js";import{D as et}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const d=[{zh:"解析问题与约束",en:"Parsing the question and constraints",ms:1400},{zh:"检索相关规范条目",en:"Retrieving relevant spec entries",ms:2200},{zh:"比对三套官方数值",en:"Comparing three official value sets",ms:3400},{zh:"整理结论与出处",en:"Organizing conclusions and sources",ms:2600},{zh:"撰写最终回答",en:"Drafting the final answer",ms:1500}],st=`
.sti-wrap { width: min(560px, calc(100% - 24px)); position: relative; }
.sti-card {
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--bg-elev);
  padding: 14px 18px;
  min-height: 200px;
}
.sti-q { margin: 0 0 10px; font-size: 13px; color: var(--text-dim, var(--text)); }
.sti-q strong { color: var(--text); }
.sti-head {
  display: flex; align-items: center; gap: 10px;
  width: 100%; border: 0; background: none; padding: 0;
  font: inherit; font-size: 13px; color: var(--text);
  cursor: pointer; text-align: left;
}
.sti-head:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; border-radius: 6px; }
.sti-chev { transition: rotate 0.2s ease; color: var(--text-faint); }
.sti-head[aria-expanded="true"] .sti-chev { rotate: 90deg; }
/* shimmer 思考标签:text-transparent + background-clip:text 渐变扫光(vercel/chatbot 同型) */
.sti-shimmer {
  background-image: linear-gradient(90deg, var(--text-faint) 42%, var(--text) 50%, var(--text-faint) 58%);
  background-size: calc(200% * var(--sti-spread, 2)) 100%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: sti-sweep var(--sti-shimmer-ms, 2000ms) linear infinite;
}
@keyframes sti-sweep { from { background-position: 100% 0; } to { background-position: -100% 0; } }
/* AntD 6.7.0 Typography 官方 cadence:motion + wait 两段(总周期 = calc(motion + wait));
   keyframes 停点百分比由 demo 按 motion 占比动态生成,扫完静置等待段 */
.sti-shimmer[data-cadence="motionWait"] {
  animation-name: sti-sweep-antd;
  animation-duration: calc(var(--sti-shimmer-ms, 2000ms) + var(--sti-wait-ms, 1000ms));
}
/* AntD 官方降级:不支持 background-clip: text 时退为整段文字的透明度呼吸(信息仍在) */
@supports not ((-webkit-background-clip: text) or (background-clip: text)) {
  .sti-shimmer {
    background: none;
    -webkit-background-clip: initial;
    background-clip: initial;
    color: var(--text-dim, var(--text));
    animation: sti-breathe 2.4s ease-in-out infinite;
  }
  .sti-shimmer[data-cadence="motionWait"] {
    animation: sti-breathe calc(var(--sti-shimmer-ms, 2000ms) + var(--sti-wait-ms, 1000ms)) ease-in-out infinite;
  }
}
@keyframes sti-breathe { 0%, 100% { opacity: 1; } 50% { opacity: 0.55; } }
/* 三点脉冲:submitted 空档(AI SDK 官方形态家族) */
.sti-dots { display: inline-flex; gap: 5px; align-items: center; }
.sti-dots i {
  width: 6px; height: 6px; border-radius: 50%;
  background: var(--accent);
  animation: sti-pulse 1.2s ease-in-out infinite;
}
.sti-dots i:nth-child(2) { animation-delay: 0.15s; }
.sti-dots i:nth-child(3) { animation-delay: 0.3s; }
@keyframes sti-pulse { 0%, 70%, 100% { opacity: 0.25; } 35% { opacity: 1; } }
/* spinner:submitted 档另一形态 */
.sti-spin {
  width: 14px; height: 14px; border-radius: 50%;
  border: 2px solid color-mix(in srgb, var(--accent) 30%, transparent);
  border-top-color: var(--accent);
  animation: sti-rotate 0.9s linear infinite;
}
@keyframes sti-rotate { to { rotate: 360deg; } }
/* 步骤卡:complete | active | pending(AI Elements ChainOfThought 状态机) */
.sti-steps { margin: 10px 0 0; padding: 0; list-style: none; font-size: 12.5px; color: var(--text); }
.sti-steps li { display: flex; gap: 8px; padding: 4px 0; align-items: baseline; }
.sti-dot { width: 8px; height: 8px; border-radius: 50%; flex: none; translate: 0 1px; }
.sti-steps li[data-state="done"] .sti-dot { background: var(--accent); }
.sti-steps li[data-state="active"] .sti-dot {
  background: color-mix(in srgb, var(--accent) 35%, transparent);
  box-shadow: inset 0 0 0 2px var(--accent);
}
.sti-steps li[data-state="pending"] { color: var(--text-faint); }
.sti-steps li[data-state="pending"] .sti-dot { background: var(--border); }
.sti-steps li[data-state="done"] { color: var(--text-dim, var(--text)); }
.sti-count { margin-left: auto; font-family: var(--font-mono, ui-monospace, monospace); font-size: 11px; color: var(--text-faint); }
.sti-elapsed { font-family: var(--font-mono, ui-monospace, monospace); font-size: 11px; color: var(--text-faint); }
.sti-foot { display: flex; align-items: center; gap: 10px; margin-top: 12px; }
.sti-status { margin: 0; font-size: 12px; color: var(--text-faint); }
.sti-stop {
  margin-left: auto;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--bg-elev);
  color: var(--text);
  font: inherit; font-size: 12px;
  padding: 4px 12px;
  cursor: pointer;
}
.sti-stop:hover { border-color: var(--accent); color: var(--accent); }
.sti-stop:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.sti-tools { position: absolute; right: -4px; top: -38px; display: flex; gap: 6px; }
.sti-tools button {
  border: 1px solid var(--border); border-radius: 999px;
  background: var(--bg-elev); color: var(--text);
  font: inherit; font-size: 12px; padding: 4px 12px; cursor: pointer;
}
.sti-tools button:hover { border-color: var(--accent); color: var(--accent); }
.sti-tools button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.sti-hint { margin: 8px 2px 0; font-size: 12px; color: var(--text-faint); }
.sti-diag { display: flex; flex-wrap: wrap; gap: 6px; margin: 8px 2px 0; }
.sti-diag span {
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  border: 1px solid color-mix(in srgb, currentColor 28%, transparent);
  color: var(--text-faint);
}
.sti-diag span[data-ok="true"] { border-color: var(--accent); color: var(--accent); }
/* V27 窄屏档(≤900px):舞台高度随内容收缩(桌面档定高 560、内容垂直居中,top:-38px 落在富余里;
   窄屏档富余消失,工具钮伸出舞台顶 12–13px 被裁)——改入文档流,右对齐挂在卡片上方 */
@media (max-width: 900px) {
  .sti-tools { position: static; justify-content: flex-end; margin: 0 2px 6px; }
}
@media (prefers-reduced-motion: reduce) {
  .sti-shimmer, .sti-shimmer[data-cadence="motionWait"] {
    animation: none;
    background: none;
    -webkit-background-clip: initial;
    background-clip: initial;
    color: var(--text-dim, var(--text));
  }
  .sti-dots i, .sti-spin { animation: none; }
}
`;function lt({entryId:y,schema:S}){const i=tt(y,S),[M,I]=e.useState(()=>i.get("pendingIndicator")),[q,F]=e.useState(()=>i.get("shimmerSpread")),[b,P]=e.useState(()=>i.get("stepAutoCollapseMs")),[N,V]=e.useState(()=>i.get("autoOpenOnStream")),[K,L]=e.useState(()=>i.get("stopVisible")),[m,B]=e.useState(()=>i.get("shimmerCadence")),[l,G]=e.useState(()=>i.get("shimmerWaitMs")),[r,H]=e.useState(!1),[z,J]=e.useState(0),[n,u]=e.useState("submitted"),[x,A]=e.useState(-1),[h,v]=e.useState(0),[C,g]=e.useState(!1),[T,D]=e.useState(!1),k=e.useRef(0),E=e.useRef(null),[f,O]=e.useState(null),[Q,$]=e.useState(null),[c,U]=e.useState(()=>i.get("shimmerDurationMs"));e.useEffect(()=>i.subscribe(()=>{I(i.get("pendingIndicator")),F(i.get("shimmerSpread")),P(i.get("stepAutoCollapseMs")),V(i.get("autoOpenOnStream")),L(i.get("stopVisible")),B(i.get("shimmerCadence")),G(i.get("shimmerWaitMs")),U(i.get("shimmerDurationMs"))}),[i]),e.useEffect(()=>{const s=window.matchMedia("(prefers-reduced-motion: reduce)"),a=()=>H(s.matches);return a(),s.addEventListener("change",a),()=>s.removeEventListener("change",a)},[]);const X=()=>{J(s=>s+1),u("submitted"),A(-1),v(0),D(!1),g(!1)};e.useEffect(()=>{k.current=Date.now();const s=[];s.push(window.setTimeout(()=>u("thinking"),600));let a=600;return d.forEach((o,p)=>{a+=o.ms,s.push(window.setTimeout(()=>{A(p+1<d.length?p+1:d.length),v(Math.ceil((Date.now()-k.current)/1e3))},a))}),s.push(window.setTimeout(()=>{u("done"),v(Math.ceil((Date.now()-k.current)/1e3))},a+300)),()=>s.forEach(o=>window.clearTimeout(o))},[z]),e.useEffect(()=>{if(n==="thinking"&&N==="on"&&g(!0),n==="done"&&b>0&&!T){const s=window.setTimeout(()=>{g(!1),D(!0)},b);return()=>window.clearTimeout(s)}},[n,N,b,T]),e.useEffect(()=>{if(n!=="thinking"){O(null),$(null);return}const s=requestAnimationFrame(()=>{const a=E.current;if(!a)return;const o=a.getAnimations();$(o.length);const p=o.length?o[0].effect?.getTiming().duration:null;O(typeof p=="number"?Math.round(p):null)});return()=>cancelAnimationFrame(s)},[n,m,c,l,z,r]);const R=d.reduce((s,a)=>a.ms+s,0),w=c+l,Y=`@keyframes sti-sweep-antd { 0% { background-position: 100% 0; } ${(w>0?c/w*100:100).toFixed(2)}% { background-position: -100% 0; } 100% { background-position: -100% 0; } }`,j=m==="motionWait"&&f!==null?f===w:null,W=n==="submitted"||n==="thinking",Z=W?"true":"false",_=n==="submitted"?"已发出、等流开始 submitted — loading dots / spinner":n==="thinking"?`思考中 Thinking… 步骤 ${Math.max(x,0)}/${d.length} · ${h}s`:`已完成 Done · Thought for ${Math.max(h,1)} seconds`;return t.jsxs(et,{entryId:y,schema:S,children:[t.jsxs("div",{className:"sti-wrap",children:[t.jsx("div",{className:"sti-tools",role:"group","aria-label":"演示控制 Demo controls",children:t.jsx("button",{type:"button",onClick:X,children:"重播 Replay"})}),t.jsxs("div",{className:"sti-card","aria-busy":Z,children:[t.jsxs("p",{className:"sti-q",children:[t.jsx("strong",{children:"问:"})," 三大设计体系的响应时间规范有什么差异?"]}),t.jsxs("button",{type:"button",className:"sti-head","aria-expanded":C,"aria-controls":"sti-steps",onClick:()=>g(s=>!s),children:[t.jsx("span",{className:"sti-chev","aria-hidden":"true",children:"▸"}),n==="submitted"?t.jsxs(t.Fragment,{children:[M==="dots"&&t.jsxs("span",{className:"sti-dots","aria-hidden":"true",children:[t.jsx("i",{}),t.jsx("i",{}),t.jsx("i",{})]}),M==="spinner"&&t.jsx("span",{className:"sti-spin","aria-hidden":"true"}),t.jsx("span",{children:"正在连接…"})]}):n==="thinking"?t.jsxs(t.Fragment,{children:[t.jsx("span",{className:"sti-shimmer",ref:E,"data-cadence":m,style:{"--sti-spread":String(q)},children:"Thinking…"}),t.jsxs("span",{className:"sti-elapsed",children:[h,"s"]})]}):t.jsxs(t.Fragment,{children:[t.jsxs("span",{children:["Thought for ",Math.max(h,1)," seconds"]}),t.jsx("span",{className:"sti-elapsed",children:"已收起 collapsed once"})]})]}),t.jsx("ul",{id:"sti-steps",className:"sti-steps",hidden:!C,children:d.map((s,a)=>{const o=n==="done"||a<x?"done":a===x?"active":"pending";return t.jsxs("li",{"data-state":o,children:[t.jsx("span",{className:"sti-dot","aria-hidden":"true"}),t.jsxs("span",{children:[s.zh," ",s.en]}),(n==="done"||a<x)&&t.jsx("span",{className:"sti-count","aria-hidden":"true",children:"done"})]},s.en)})}),t.jsxs("div",{className:"sti-foot",children:[t.jsx("p",{className:"sti-status","aria-live":"polite",children:_}),K==="on"&&W&&t.jsx("button",{type:"button",className:"sti-stop",onClick:()=>u("done"),children:"停止 Stop"})]})]}),n==="thinking"&&t.jsxs("div",{className:"sti-diag","aria-label":"断言读数 Assertion readouts",children:[t.jsx("span",{"data-ok":r?void 0:"true",children:r?`reduced-motion:动画数 ${Q??"—"}(应 0)· 文字不透明 opacity 1 ✓`:"可访问名 = 原文 Thinking… ✓(渐变层不改变文本节点)"}),m==="motionWait"?t.jsx("span",{"data-ok":j===null?void 0:String(j),children:r?"动画已停(AntD 官方 RM 语义:保持文字完全不透明)":`getAnimations 总周期 ${f??"…"}ms = motion ${c}ms + wait ${l}ms${j?" ✓":""}`}):t.jsx("span",{"data-ok":r?void 0:"true",children:r?"动画已停(静态标签)":`连续循环 ${f??"…"}ms(无等待段,vercel/chatbot 形态)`})]}),t.jsxs("p",{className:"sti-hint",children:["全程约 ",Math.round(R/1e3),"s(>10s 档):注意 1s 后才出现 shimmer/三点、结束时 1s 自动收起并留下用时读数;motionWait 档扫 ",c,"ms 静 ",l,"ms · Steps span ~",Math.round(R/1e3),"s (>10s tier): shimmer/dots appear past 1s, auto-collapse 1s after done; the motionWait tier sweeps ",c,"ms then rests ",l,"ms"]})]}),t.jsx("style",{children:st}),t.jsx("style",{children:Y})]})}export{lt as default};
