import{j as o}from"./jsx-runtime.D_zvdyIk.js";import{r as n}from"./index.DLkBFFtG.js";import{D as B,d as G}from"./DemoStage.Dx5wmvI7.js";import{g as L}from"./color.wuk2HjYX.js";import{s as k,w as U}from"./window-mirror.Kv4FJ-Rb.js";import{a as K}from"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const Z=`## 流式渲染协议 Streaming Protocol

AI 回答按 **token 流**渐进到达,渲染层要在不完整语法下保持版面稳定。

- 未闭合粗体:这句话在流中先是 **半截粗体,随后才闭合;
- 行内代码:吐字节奏由 smoothStream 的 \`delayInMs\` 控制;
- 半截链接:流中先出现 [Streamdown 官方文档](https://streamdown.ai/docs),闭合前要可渲染不可误导。

流结束后光标移除,已完成段落保持稳定(Streamdown 块级 memo)。`,J=`## Streaming Protocol

The AI answer arrives progressively as **token streams**; the renderer must keep the layout stable under incomplete syntax.

- Unclosed bold: this sentence is **half bold mid-stream and only closes later;
- Inline code: the typing rhythm is controlled by smoothStream's \`delayInMs\`;
- Half-open link: [Streamdown docs](https://streamdown.ai/docs) appears mid-stream and must stay renderable, not misleading, before it closes.

When the stream ends the caret is removed; finished paragraphs stay stable (Streamdown block memo).`,Y=r=>r(Z,J),V=/\n|[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]|[A-Za-z0-9][A-Za-z0-9'’\-]*|\s+|[^\s]/gu;function q(r){const l=K();return l?Array.from(new l("zh",{granularity:"word"}).segment(r),p=>p.segment):r.match(V)??[]}function N(r,l){const p=[];let t="",s=!1,f=!1,u=null;const a=(i,d,h)=>{d&&p.push({kind:i,text:d,href:h})},S=()=>u!==null?"text":f?"code":s?"bold":"text";for(let i=0;i<r.length;i++){const d=r[i];if(u!==null){if(d==="]"&&r[i+1]==="("){const h=r.indexOf(")",i+2);if(h!==-1){a("link",u.text,r.slice(i+2,h)),u=null,i=h;continue}}u.text+=d;continue}if(f){d==="`"?(a("code",t),t="",f=!1):t+=d;continue}if(d==="`"){a(S(),t),t="",f=!0;continue}if(d==="*"&&r[i+1]==="*"){a(S(),t),t="",s=!s,i++;continue}if(d==="["){a(S(),t),t="",u={text:""};continue}t+=d}return u!==null?l?a("linkOpen",u.text+t):a("text","["+u.text+t):f?l?a("code",t):a("text","`"+t):s?l?a("bold",t):a("text","**"+t):a("text",t),p}function F(r,l){const p=[];for(const t of r.split(`
`)){const s=t.trimEnd();if(!s){p.push({kind:"gap",toks:[]});continue}s.startsWith("## ")?p.push({kind:"h",toks:N(s.slice(3),l)}):s.startsWith("- ")?p.push({kind:"li",toks:N(s.slice(2),l)}):p.push({kind:"p",toks:N(s,l)})}return p}const Q=`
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
`;function at({entryId:r,schema:l,locale:p}){const t=G(p),s=L(r,l),[f,u]=n.useState(()=>s.get("caretType")),[a,S]=n.useState(()=>s.get("animStyle")),[i,d]=n.useState(()=>s.get("smoothDelayMs")),[h,z]=n.useState(()=>s.get("unclosedRepair")),[A,C]=n.useState(()=>s.get("lockBottom")),I=Y(t),c=n.useMemo(()=>q(I),[I]),[b,R]=n.useState(0),[x,w]=n.useState("streaming"),[E,j]=n.useState(!0),T=n.useRef(null);n.useEffect(()=>s.subscribe(()=>{u(s.get("caretType")),S(s.get("animStyle")),d(s.get("smoothDelayMs")),z(s.get("unclosedRepair")),C(s.get("lockBottom"))}),[s]),n.useEffect(()=>{if(x!=="streaming")return;const e=window.setInterval(()=>R(y=>Math.min(y+1,c.length)),Math.max(1,i));return()=>window.clearInterval(e)},[x,i,c.length]),n.useEffect(()=>{x==="streaming"&&b>=c.length&&w("done")},[x,b,c.length]),n.useEffect(()=>{const e=T.current;!e||A!=="on"||!E||(e.scrollTop=e.scrollHeight)},[b,E,A]);const D=()=>{const e=T.current;e&&j(e.scrollTop+e.clientHeight>=e.scrollHeight-4)},H=e=>{e.deltaY<0&&j(!1)},O=()=>{R(0),j(!0),w("streaming")};n.useEffect(()=>{if(!new URLSearchParams(window.location.search).has("rec"))return;const e=420,y=c.length/e;k("__READY",!0),k("__LOOP",{step:0,durationSteps:e,seed:7}),k("__TRACE",[]),k("__render",async m=>{const v=Math.min(e,Math.max(0,Math.round(m))),g=Math.min(c.length,Math.ceil(v*y));R(g),w(v>=e?"done":"streaming"),k("__LOOP",{step:v,durationSteps:e,seed:7});const M=U("__TRACE")??[];M.push({step:v,count:g,t:v*10}),k("__TRACE",M),await new Promise(P=>setTimeout(P,0))})},[c.length]);const W=n.useMemo(()=>F(c.slice(0,b).join(""),h==="on"),[c,b,h]),_=x==="streaming",$=_?t(`生成中 Generating… ${b}/${c.length} tokens`,`Generating… ${b}/${c.length} tokens`):x==="paused"?t("已停止 Stopped(可继续/重播)Stopped — resume or replay","Stopped — resume or replay"):t(`已完成 Done · ${c.length} tokens`,`Done · ${c.length} tokens`);return o.jsxs(B,{entryId:r,schema:l,children:[o.jsxs("div",{className:"srd-wrap","data-behavior-state":x,children:[o.jsxs("div",{className:"srd-tools",role:"group","aria-label":t("流控制 Stream controls","Stream controls"),children:[o.jsx("button",{type:"button",onClick:O,children:t("重播 Replay","Replay")}),_?o.jsx("button",{type:"button",onClick:()=>w("paused"),children:t("停止 Stop","Stop")}):o.jsx("button",{type:"button",onClick:()=>{w("streaming")},disabled:x==="done",children:t("继续 Resume","Resume")})]}),o.jsx("div",{ref:T,className:"srd-scroll",tabIndex:0,onScroll:D,onWheel:H,children:o.jsx("div",{className:"srd-body",role:"log","aria-label":t("AI 流式回答 AI streaming answer","AI streaming answer"),"data-live":_?"true":"false","data-caret":f,"data-anim":a==="off"?void 0:a,style:{"--srd-caret-char":f==="circle"?'"●"':'"▋"'},children:W.map((e,y)=>e.kind==="gap"?o.jsx("div",{className:"srd-gap","aria-hidden":"true"},y):o.jsx("p",{className:e.kind==="h"?"srd-h":e.kind==="li"?"srd-li":"",children:e.toks.map((m,v)=>{const g=`${y}-${v}`;return m.kind==="bold"?o.jsx("strong",{className:"srd-t",children:m.text},g):m.kind==="code"?o.jsx("code",{className:"srd-code srd-t",children:m.text},g):m.kind==="link"?o.jsx("span",{className:"srd-link srd-t",title:m.href,children:m.text},g):m.kind==="linkOpen"?o.jsx("span",{className:"srd-link-open srd-t",children:m.text},g):o.jsx("span",{className:"srd-t",children:m.text},g)})},y))})}),!E&&o.jsx("button",{type:"button",className:"srd-jump",onClick:()=>{const e=T.current;e&&(e.scrollTop=e.scrollHeight),j(!0)},children:t("↓ 回到底部 Jump to bottom","Jump to bottom")}),o.jsx("p",{className:"srd-status","aria-live":"polite",children:$})]}),o.jsx("style",{children:Q}),o.jsx("p",{className:"srd-hint",children:t("上滚即打断锁底 Scroll up to interrupt · 流中注意未闭合语法先按闭合态渲染 Watch unclosed syntax heal mid-stream","Scroll up to interrupt · Watch unclosed syntax heal mid-stream")})]})}export{at as default};
