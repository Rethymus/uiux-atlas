import{j as s}from"./jsx-runtime.D_zvdyIk.js";import{r}from"./index.DLkBFFtG.js";import{g as V}from"./color.wuk2HjYX.js";import{D as X}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const l=[{zh:"对比两级节流的取舍",en:"Compare the two-level throttle trade-offs"},{zh:"给锁底滚动写验收要点",en:"Write acceptance criteria for sticky-bottom"},{zh:"未闭合语法自愈是怎么实现的",en:"How does unclosed-syntax healing work?"},{zh:"生成式 UI 的白名单边界在哪",en:"Where is generative UI's allowlist boundary?"}],_="回答已送达 Answer delivered(流式期间建议牌面静止,ready 后才换牌)。",q=`
.sgc-wrap { width: min(560px, calc(100% - 24px)); position: relative; }
.sgc-feed {
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--bg-elev);
  padding: 12px 16px;
  display: grid;
  gap: 8px;
}
.sgc-msg { margin: 0; font-size: 13px; line-height: 1.7; color: var(--text); }
.sgc-msg.ai { color: var(--text-dim, var(--text)); }
.sgc-msg.user {
  justify-self: end;
  background: color-mix(in srgb, var(--accent) 12%, transparent);
  border-radius: 10px;
  padding: 4px 10px;
  max-width: 80%;
}
.sgc-sent-mark { color: var(--accent); font-size: 11px; margin-left: 6px; }
/* chips 行:官方 Suggestions = 横向 ScrollArea(可拖动滚动条);居中防子项纵向拉伸 */
.sgc-row {
  display: flex;
  align-items: center;
  gap: 8px;
  overflow-x: auto;
  scrollbar-width: thin;
  padding: 2px 2px 6px;
  scroll-snap-type: x proximity;
}
.sgc-chip {
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--bg-elev);
  color: var(--text);
  font: inherit;
  font-size: 12.5px;
  padding: 5px 14px;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  /* 28ch:截断保险丝,同时保证满配 3 枚的布局宽度不越过舞台右缘(溢出仍走横向滚动区) */
  max-width: 28ch;
  scroll-snap-align: start;
  flex: none;
}
.sgc-chip:hover:not([aria-disabled="true"]) { border-color: var(--accent); color: var(--accent); }
.sgc-chip:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
/* 已发送态:✓ 徽标 + 禁用(状态不只靠颜色承载) */
.sgc-chip[aria-disabled="true"] {
  border-style: dashed;
  color: var(--text-faint);
  cursor: default;
  pointer-events: none;
}
.sgc-chip[aria-disabled="true"]:not([data-sent="true"]) { opacity: 0.55; }
.sgc-chip[data-flicker="true"] { animation: sgc-flick 0.35s steps(2) infinite; }
@keyframes sgc-flick { 50% { opacity: 0.4; } }
/* fill-composer 档的输入框中间态(自改写,非官方) */
.sgc-composer {
  display: flex;
  gap: 8px;
  align-items: center;
}
.sgc-composer input {
  flex: 1;
  min-width: 0;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg);
  color: var(--text);
  font: inherit;
  font-size: 12.5px;
  padding: 6px 10px;
}
.sgc-composer input:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.sgc-send {
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--bg-elev);
  color: var(--text);
  font: inherit;
  font-size: 12px;
  padding: 5px 14px;
  cursor: pointer;
}
.sgc-send:hover:not(:disabled) { border-color: var(--accent); color: var(--accent); }
.sgc-send:disabled { opacity: 0.45; cursor: default; }
.sgc-send:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.sgc-status { margin: 8px 2px 0; font-size: 12px; color: var(--text-faint); }
.sgc-tools { position: absolute; right: -4px; top: -38px; display: flex; gap: 6px; }
.sgc-tools button {
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--bg-elev);
  color: var(--text);
  font: inherit;
  font-size: 12px;
  padding: 4px 12px;
  cursor: pointer;
}
.sgc-tools button:hover { border-color: var(--accent); color: var(--accent); }
.sgc-tools button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.sgc-hint { margin: 8px 2px 0; font-size: 12px; color: var(--text-faint); }
/* V27 窄屏档(≤900px):舞台高度随内容收缩(桌面档定高 560、内容垂直居中,top:-38px 落在富余里;
   窄屏档富余消失,工具钮伸出舞台顶 13px 被裁)——改入文档流,右对齐挂在牌面上方 */
@media (max-width: 900px) {
  .sgc-tools { position: static; justify-content: flex-end; margin: 0 2px 6px; }
}
@media (prefers-reduced-motion: reduce) {
  .sgc-chip[data-flicker="true"] { animation: none; opacity: 0.6; }
}
`;function te({entryId:y,schema:w}){const o=V(y,w),[u,M]=r.useState(()=>o.get("maxChips")),[k,D]=r.useState(()=>o.get("chipMaxLength")),[c,E]=r.useState(()=>o.get("updatePolicy")),[S,T]=r.useState(()=>o.get("onClickBehavior")),[p,P]=r.useState(()=>o.get("postClickState")),[R,I]=r.useState(()=>o.get("scrollDirection")),[x,L]=r.useState(0),[i,m]=r.useState("streaming"),[j,C]=r.useState(0),[h,f]=r.useState(null),[U,v]=r.useState(!1),[n,d]=r.useState(""),[B,b]=r.useState([]),W=r.useRef(null);r.useEffect(()=>o.subscribe(()=>{M(o.get("maxChips")),D(o.get("chipMaxLength")),E(o.get("updatePolicy")),T(o.get("onClickBehavior")),P(o.get("postClickState")),I(o.get("scrollDirection"))}),[o]);const A=()=>{L(e=>e+1),m("streaming"),C(0),f(null),v(!1),d(""),b([])};r.useEffect(()=>{if(i!=="streaming")return;if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){m("ready");return}const e=window.setInterval(()=>C(a=>a+1),180),t=window.setTimeout(()=>m("ready"),2200);return()=>{window.clearInterval(e),window.clearTimeout(t)}},[x,i]);const G=e=>{const t=`${e.zh} ${e.en}`;return t.length>k?`${t.slice(0,Math.max(4,k-1))}…`:t},N=r.useMemo(()=>{const e=c==="live-stream"&&i==="streaming"?j:x;return l.map((t,a)=>l[(a+e)%l.length])},[c,i,j,x]),g=N.slice(0,u),z=N.length-g.length,H=U||p!=="hide"&&h!==null&&p==="disable",K=e=>{if(S==="fill-composer"){d(e);return}b(t=>[...t,e]),f(e),v(!0)},$=()=>{n.trim()&&(b(e=>[...e,n]),f(n),d(""),v(!0))},O=e=>h===e?"sent":"idle";return s.jsxs(X,{entryId:y,schema:w,children:[s.jsxs("div",{className:"sgc-wrap",children:[s.jsx("div",{className:"sgc-tools",role:"group","aria-label":"演示控制 Demo controls",children:s.jsx("button",{type:"button",onClick:A,children:"重播 Replay"})}),s.jsxs("div",{className:"sgc-feed","aria-live":"polite",children:[s.jsx("p",{className:"sgc-msg ai",children:i==="streaming"?"回答流式生成中 Streaming…":_}),B.map((e,t)=>s.jsxs("p",{className:"sgc-msg user",children:[e,s.jsx("span",{className:"sgc-sent-mark",children:"已发送 sent ✓"})]},`${t}-${e.slice(0,6)}`))]}),s.jsx("div",{ref:W,className:"sgc-row",role:"group","aria-label":"建议追问 Suggested follow-ups",style:R==="wrap"?{flexWrap:"wrap",overflowX:"visible"}:void 0,children:i==="ready"||c==="live-stream"?g.map(e=>{const t=G(e),a=O(t);return s.jsxs("button",{type:"button",className:"sgc-chip","data-sent":a==="sent"?"true":void 0,"data-flicker":c==="live-stream"&&i==="streaming"?"true":void 0,"aria-disabled":H||a==="sent"?"true":void 0,title:t,"aria-label":t,onClick:()=>K(t),children:[t,a==="sent"?" ✓":""]},t)}):null}),i==="ready"&&z>0&&s.jsxs("p",{className:"sgc-status",children:["+",z," 条在滚动区 in scroll area"]}),s.jsxs("div",{className:"sgc-composer",children:[s.jsx("input",{type:"text",value:n,placeholder:S==="fill-composer"?"建议填入后可编辑 editable fill…":"输入消息 Type a message…","aria-label":"输入框 Composer",onChange:e=>d(e.target.value),onKeyDown:e=>{e.key==="Enter"&&$()}}),s.jsx("button",{type:"button",className:"sgc-send",onClick:$,disabled:!n.trim(),children:"发送 Send"})]}),s.jsx("p",{className:"sgc-status","aria-live":"polite",children:i==="streaming"?c==="ready-gated"?"流式中 · 牌面静止(ready-gated)Streaming — row frozen (ready-gated)":"流式中 · 牌面逐 tick 抖动(live-stream 反面教材)Streaming — row jitters per tick (live-stream anti-pattern)":h?`已按「${p}」处理点击后态 Post-click state: ${p}`:`就绪 ready · 展示 ${g.length}/${l.length} 条(上限 ${u})Ready · showing ${g.length}/${l.length} (cap ${u})`}),s.jsx("p",{className:"sgc-hint",children:"点一条建议 → 点击即发送(官方用法);fill-composer 档先填输入框 · Click a chip → it sends immediately (official usage); fill-composer fills the composer first"})]}),s.jsx("style",{children:q})]})}export{te as default};
