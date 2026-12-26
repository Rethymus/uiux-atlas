import{j as o}from"./jsx-runtime.D_zvdyIk.js";import{r}from"./index.DLkBFFtG.js";import{g as P}from"./color.wuk2HjYX.js";import{s as k,w as W}from"./window-mirror.Kv4FJ-Rb.js";import{a as B}from"./platform-capabilities.B_ZGtmfQ.js";import{D as $}from"./DemoStage.C_NDLoeZ.js";import"./shareLink.m3Dz0cQV.js";const L=`## 流式渲染协议 Streaming Protocol

AI 回答按 **token 流**渐进到达,渲染层要在不完整语法下保持版面稳定。

- 未闭合粗体:这句话在流中先是 **半截粗体,随后才闭合;
- 行内代码:吐字节奏由 smoothStream 的 \`delayInMs\` 控制;
- 半截链接:流中先出现 [Streamdown 官方文档](https://streamdown.ai/docs),闭合前要可渲染不可误导。

流结束后光标移除,已完成段落保持稳定(Streamdown 块级 memo)。`,K=/\n|[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]|[A-Za-z0-9][A-Za-z0-9'’\-]*|\s+|[^\s]/gu;function U(a){const l=B();return l?Array.from(new l("zh",{granularity:"word"}).segment(a),e=>e.segment):a.match(K)??[]}function _(a,l){const e=[];let s="",d=!1,f=!1,u=null;const n=(i,c,x)=>{c&&e.push({kind:i,text:c,href:x})},S=()=>u!==null?"text":f?"code":d?"bold":"text";for(let i=0;i<a.length;i++){const c=a[i];if(u!==null){if(c==="]"&&a[i+1]==="("){const x=a.indexOf(")",i+2);if(x!==-1){n("link",u.text,a.slice(i+2,x)),u=null,i=x;continue}}u.text+=c;continue}if(f){c==="`"?(n("code",s),s="",f=!1):s+=c;continue}if(c==="`"){n(S(),s),s="",f=!0;continue}if(c==="*"&&a[i+1]==="*"){n(S(),s),s="",d=!d,i++;continue}if(c==="["){n(S(),s),s="",u={text:""};continue}s+=c}return u!==null?l?n("linkOpen",u.text+s):n("text","["+u.text+s):f?l?n("code",s):n("text","`"+s):d?l?n("bold",s):n("text","**"+s):n("text",s),e}function G(a,l){const e=[];for(const s of a.split(`
`)){const d=s.trimEnd();if(!d){e.push({kind:"gap",toks:[]});continue}d.startsWith("## ")?e.push({kind:"h",toks:_(d.slice(3),l)}):d.startsWith("- ")?e.push({kind:"li",toks:_(d.slice(2),l)}):e.push({kind:"p",toks:_(d,l)})}return e}const Y=`
.srd-wrap { width: min(560px, calc(100% - 24px)); position: relative; }
.srd-scroll {
  height: 272px;
  overflow-y: auto;
  overscroll-behavior: contain;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--bg-elev);
  padding: 14px 18px;
  scrollbar-width: thin;
}
.srd-body { font-size: 13px; line-height: 1.75; color: var(--text); }
.srd-body p { margin: 0 0 6px; }
.srd-body .srd-gap { height: 6px; }
.srd-h { font-weight: 650; font-size: 15px; margin: 2px 0 8px; }
.srd-li { padding-left: 16px; position: relative; }
.srd-li::before { content: "•"; position: absolute; left: 4px; opacity: 0.6; }
.srd-code {
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 12px;
  padding: 1px 5px;
  border-radius: 5px;
  background: color-mix(in srgb, var(--accent) 10%, transparent);
}
.srd-link { color: var(--accent); text-decoration: underline; text-underline-offset: 2px; }
.srd-link-open {
  color: var(--accent);
  border-bottom: 1px dashed color-mix(in srgb, var(--accent) 60%, transparent);
  cursor: default;
}
/* 光标:最后一个子元素 ::after + data 属性选字符(Streamdown --streamdown-caret 同型实现) */
.srd-body[data-live="true"] > :last-child::after {
  content: var(--srd-caret-char, "▋");
  margin-left: 2px;
  color: var(--accent);
  animation: srd-blink 0.9s steps(1) infinite;
}
.srd-body[data-caret="none"][data-live="true"] > :last-child::after { content: none; }
@keyframes srd-blink { 50% { opacity: 0; } }
/* 逐段入场(fadeIn / blurIn / slideUp):fill-mode both——批量到达先隐后显不闪烁 */
.srd-body[data-anim="fadeIn"] .srd-t { animation: srd-fade var(--srd-anim-ms, 150ms) ease both; }
.srd-body[data-anim="blurIn"] .srd-t { animation: srd-blur var(--srd-anim-ms, 150ms) ease both; }
.srd-body[data-anim="slideUp"] .srd-t { animation: srd-slide var(--srd-anim-ms, 150ms) ease both; }
@keyframes srd-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes srd-blur { from { opacity: 0; filter: blur(4px); } to { opacity: 1; filter: blur(0); } }
@keyframes srd-slide { from { opacity: 0; translate: 0 6px; } to { opacity: 1; translate: 0 0; } }
.srd-tools {
  position: absolute;
  right: -4px;
  top: -38px;
  display: flex;
  gap: 6px;
}
.srd-tools button {
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--bg-elev);
  color: var(--text);
  font: inherit;
  font-size: 12px;
  padding: 4px 12px;
  cursor: pointer;
}
.srd-tools button:hover { border-color: var(--accent); color: var(--accent); }
.srd-tools button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.srd-jump {
  position: absolute;
  right: 10px;
  bottom: 44px;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--bg-elev);
  color: var(--text);
  font: inherit;
  font-size: 12px;
  padding: 4px 12px;
  cursor: pointer;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.12);
}
.srd-jump:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.srd-status { margin: 8px 2px 0; font-size: 12px; color: var(--text-faint); }
.srd-hint { position: absolute; left: 12px; bottom: 10px; margin: 0; font-size: 12px; color: var(--text-faint); }
@media (max-width: 900px) {
  /* V27 窄屏档:舞台自身是 flex 行 + 居中,行为时间线(.bh-timeline)与 .srd-wrap 同排,
     360 档把 wrap 挤到 ~143px,重播/停止钮与状态行从左缘伸出被裁——改纵向堆叠,
     wrap 占满整行、时间线移到下方;tools 的绝对定位(top: -38px)在定高不足的窄屏档
     伸出舞台顶(768/900 实测 13px),与左下说明段一并改入文档流 */
  .demo-stage { flex-direction: column; align-items: stretch; }
  .srd-wrap { width: 100%; }
  .srd-tools { position: static; margin-bottom: 6px; justify-content: flex-end; }
  .srd-hint { position: static; margin: 8px 2px 0; }
}
@media (prefers-reduced-motion: reduce) {
  .srd-body[data-anim] .srd-t { animation: none; }
  .srd-body[data-live="true"] > :last-child::after { animation: none; }
}
`;function tt({entryId:a,schema:l}){const e=P(a,l),[s,d]=r.useState(()=>e.get("caretType")),[f,u]=r.useState(()=>e.get("animStyle")),[n,S]=r.useState(()=>e.get("smoothDelayMs")),[i,c]=r.useState(()=>e.get("unclosedRepair")),[x,A]=r.useState(()=>e.get("lockBottom")),m=r.useMemo(()=>U(L),[]),[v,R]=r.useState(0),[h,w]=r.useState("streaming"),[N,j]=r.useState(!0),E=r.useRef(null);r.useEffect(()=>e.subscribe(()=>{d(e.get("caretType")),u(e.get("animStyle")),S(e.get("smoothDelayMs")),c(e.get("unclosedRepair")),A(e.get("lockBottom"))}),[e]),r.useEffect(()=>{if(h!=="streaming")return;const t=window.setInterval(()=>R(b=>Math.min(b+1,m.length)),Math.max(1,n));return()=>window.clearInterval(t)},[h,n,m.length]),r.useEffect(()=>{h==="streaming"&&v>=m.length&&w("done")},[h,v,m.length]),r.useEffect(()=>{const t=E.current;!t||x!=="on"||!N||(t.scrollTop=t.scrollHeight)},[v,N,x]);const I=()=>{const t=E.current;t&&j(t.scrollTop+t.clientHeight>=t.scrollHeight-4)},z=t=>{t.deltaY<0&&j(!1)},C=()=>{R(0),j(!0),w("streaming")};r.useEffect(()=>{if(!new URLSearchParams(window.location.search).has("rec"))return;const t=420,b=m.length/t;k("__READY",!0),k("__LOOP",{step:0,durationSteps:t,seed:7}),k("__TRACE",[]),k("__render",async p=>{const y=Math.min(t,Math.max(0,Math.round(p))),g=Math.min(m.length,Math.ceil(y*b));R(g),w(y>=t?"done":"streaming"),k("__LOOP",{step:y,durationSteps:t,seed:7});const M=W("__TRACE")??[];M.push({step:y,count:g,t:y*10}),k("__TRACE",M),await new Promise(H=>setTimeout(H,0))})},[m.length]);const D=r.useMemo(()=>G(m.slice(0,v).join(""),i==="on"),[m,v,i]),T=h==="streaming",O=T?`生成中 Generating… ${v}/${m.length} tokens`:h==="paused"?"已停止 Stopped(可继续/重播)Stopped — resume or replay":`已完成 Done · ${m.length} tokens`;return o.jsxs($,{entryId:a,schema:l,children:[o.jsxs("div",{className:"srd-wrap","data-behavior-state":h,children:[o.jsxs("div",{className:"srd-tools",role:"group","aria-label":"流控制 Stream controls",children:[o.jsx("button",{type:"button",onClick:C,children:"重播 Replay"}),T?o.jsx("button",{type:"button",onClick:()=>w("paused"),children:"停止 Stop"}):o.jsx("button",{type:"button",onClick:()=>{w("streaming")},disabled:h==="done",children:"继续 Resume"})]}),o.jsx("div",{ref:E,className:"srd-scroll",tabIndex:0,onScroll:I,onWheel:z,children:o.jsx("div",{className:"srd-body",role:"log","aria-label":"AI 流式回答 AI streaming answer","data-live":T?"true":"false","data-caret":s,"data-anim":f==="off"?void 0:f,style:{"--srd-caret-char":s==="circle"?'"●"':'"▋"'},children:D.map((t,b)=>t.kind==="gap"?o.jsx("div",{className:"srd-gap","aria-hidden":"true"},b):o.jsx("p",{className:t.kind==="h"?"srd-h":t.kind==="li"?"srd-li":"",children:t.toks.map((p,y)=>{const g=`${b}-${y}`;return p.kind==="bold"?o.jsx("strong",{className:"srd-t",children:p.text},g):p.kind==="code"?o.jsx("code",{className:"srd-code srd-t",children:p.text},g):p.kind==="link"?o.jsx("span",{className:"srd-link srd-t",title:p.href,children:p.text},g):p.kind==="linkOpen"?o.jsx("span",{className:"srd-link-open srd-t",children:p.text},g):o.jsx("span",{className:"srd-t",children:p.text},g)})},b))})}),!N&&o.jsx("button",{type:"button",className:"srd-jump",onClick:()=>{const t=E.current;t&&(t.scrollTop=t.scrollHeight),j(!0)},children:"↓ 回到底部 Jump to bottom"}),o.jsx("p",{className:"srd-status","aria-live":"polite",children:O})]}),o.jsx("style",{children:Y}),o.jsx("p",{className:"srd-hint",children:"上滚即打断锁底 Scroll up to interrupt · 流中注意未闭合语法先按闭合态渲染 Watch unclosed syntax heal mid-stream"})]})}export{tt as default};
