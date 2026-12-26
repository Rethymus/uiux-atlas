import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as a}from"./index.DLkBFFtG.js";import{g as K}from"./color.wuk2HjYX.js";import{D as U}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const S={info:[{title:"构建完成 Build finished",body:"main 分支 #482 构建通过 / build #482 passed on main"},{title:"新版本可用 Update available",body:"v2.4 已发布,查看变更 / v2.4 released — see the changelog"}],success:[{title:"备份完成 Backup done",body:"今日增量备份已上传 / today's incremental backup uploaded"},{title:"评论已审核 Comment approved",body:"待审队列清空 / review queue cleared"}],error:[{title:"同步失败,需处理 Sync failed",body:"3 个文件未同步:重试后再清除 / 3 files pending: retry before clearing"},{title:"审批被退回 Approval returned",body:"缺发票编号,需补填 / invoice number missing"}]},k=100,Y=`
.ntf-stage {
  position: absolute;
  inset: 0;
  display: flex; /* V26:左列(读数 + 控件)走文档流,不再与铭牌 / 按钮互相叠印 */
  /* 注意:此处不得自声明 --ntf-width——store 把参数注入 .demo-stage,
     在子元素上重声明会整级覆盖,使 width 滑杆失去视觉效果(sheet 条目复核 A 同款教训);
     回退值写在使用点的 var() 第二参。 */
}
.ntf-page { position: absolute; inset: 0; padding: 14px 16px; opacity: 0.4; }
.ntf-page .sln {
  height: 9px; border-radius: 5px; margin-bottom: 10px;
  background: color-mix(in srgb, currentColor 14%, transparent);
}
.ntf-page .sln:nth-child(3n) { width: 70%; }
.ntf-page .sln:nth-child(3n+1) { width: 88%; }
.ntf-page .sln:nth-child(3n+2) { width: 62%; }
/* 左列:顶部 48px 让开铭牌;读数在上(超高内部滚动),控件网格钉在列底 */
.ntf-left {
  position: relative; flex: none;
  width: min(320px, 44%);
  display: flex; flex-direction: column; gap: 6px;
  padding: 48px 0 14px 16px;
  min-height: 0; box-sizing: border-box;
}
.ntf-readout {
  flex: 0 1 auto; min-height: 0;
  display: flex; flex-direction: column; gap: 5px;
  font-size: 12px; overflow: auto;
}
.ntf-badge {
  align-self: flex-start; max-width: 100%; padding: 1px 7px;
  border-radius: 999px; font-size: 10.5px; line-height: 1.4;
  border: 1px solid color-mix(in srgb, currentColor 26%, transparent);
  overflow-wrap: anywhere;
}
.ntf-badge[data-matrix="true"] { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); font-weight: 600; }
.ntf-badge[data-live="true"] { border-style: dashed; }
.ntf-rm { margin: 0; font-size: 10.5px; line-height: 1.45; color: var(--accent, #6750a4); }
.ntf-log {
  font-family: ui-monospace, "JetBrains Mono", Consolas, monospace;
  font-size: 10px; line-height: 1.5; padding: 6px 8px; border-radius: 8px;
  background: color-mix(in srgb, currentColor 7%, transparent);
  white-space: pre-wrap; overflow-wrap: anywhere;
}
.ntf-controls {
  position: static; flex: none; margin-top: auto;
  display: grid; grid-template-columns: 1fr 1fr; gap: 6px; width: 100%;
}
.ntf-controls button {
  min-height: 44px; /* 触屏目标 ≥44px */
  padding: 4px 10px; border-radius: 10px;
  border: 1px solid var(--border, #ccc);
  background: var(--bg-elev, #fff); color: var(--text, #111); /* 站内主文本 token 是 --text;--text-1 不存在,深色下退回 #111(V25)*/
  font: inherit; font-size: 12px; cursor: pointer;
}
.ntf-controls button:hover { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.ntf-controls button:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: 2px; }
.ntf-controls button[aria-pressed="true"] {
  background: color-mix(in srgb, var(--accent, #6750a4) 16%, transparent);
  border-color: var(--accent, #6750a4); color: var(--accent-strong, #4b74d8); font-weight: 600; /* 浅色淡底上用加深档(V26) */
}
/* 通知栈:视口贴边锚(O2③),最新卡贴边、旧卡被推离(DOM 顺序由 stackPosition 决定) */
.ntf-stack {
  position: absolute; right: 14px; z-index: 20;
  width: var(--ntf-width, 320px);
  max-width: 58%;
  display: flex; flex-direction: column; gap: 10px;
}
.ntf-stack[data-position="top"] { top: 14px; --ntf-enter: -14px; }
.ntf-stack[data-position="bottom"] { bottom: 14px; --ntf-enter: 14px; }
.ntf-card {
  background: var(--bg-elev, #fff); color: var(--text, #111);
  border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.16);
  padding: 10px 12px 9px;
  font-size: 12px;
}
.ntf-card[data-kind="info"] { --ntf-accent: #1677ff; }
.ntf-card[data-kind="success"] { --ntf-accent: #52c41a; }
.ntf-card[data-kind="error"] { --ntf-accent: #d64545; }
/* 入场双通道:slide=自锚定边方向(随 stackPosition),scale=原位缩放;RM 直达终态 */
@keyframes ntf-in-slide {
  from { opacity: 0; transform: translateY(var(--ntf-enter, -14px)); }
  to { opacity: 1; transform: none; }
}
@keyframes ntf-in-scale {
  from { opacity: 0; transform: scale(0.94); }
  to { opacity: 1; transform: none; }
}
.ntf-card[data-motion="slide"] { animation: ntf-in-slide 0.26s cubic-bezier(0.2, 0, 0, 1); }
.ntf-card[data-motion="scale"] { animation: ntf-in-scale 0.26s cubic-bezier(0.2, 0, 0, 1); }
.ntf-head { display: flex; align-items: center; gap: 8px; }
.ntf-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--ntf-accent); flex: none; }
.ntf-title { margin: 0; flex: 1; font-size: 12.5px; font-weight: 600; line-height: 1.4; }
.ntf-x {
  width: 44px; height: 44px; /* 触屏目标 ≥44px */
  margin: -14px -14px -14px 0;
  border: 0; background: transparent; border-radius: 10px;
  font-size: 16px; cursor: pointer; color: inherit; opacity: 0.6;
}
.ntf-x:hover { opacity: 1; color: var(--ntf-accent); }
.ntf-x:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: 2px; }
.ntf-body { margin: 4px 0 0; line-height: 1.6; }
/* 时限条:auto 档剩余比例的可见化(纯装饰副本,aria-hidden;剩余时长以读数文本承载) */
.ntf-bar {
  height: 3px; border-radius: 2px; margin-top: 8px; overflow: hidden;
  background: color-mix(in srgb, currentColor 10%, transparent);
}
.ntf-bar-fill {
  height: 100%; border-radius: 2px; background: var(--ntf-accent);
  transition: width 0.12s linear;
}
/* 减动效:入场直达终态(绝不停在首帧);时限条改步进更新 */
@media (prefers-reduced-motion: reduce) {
  .ntf-card { animation: none; }
  .ntf-bar-fill { transition: none; }
}
`;function tt({entryId:M,schema:j}){const o=K(M,j),v=()=>({stackPosition:o.get("stackPosition"),maxStack:o.get("maxStack"),persistMode:o.get("persistMode"),autoDismissMs:o.get("autoDismissMs"),entryMotion:o.get("entryMotion"),width:o.get("width")}),[O,$]=a.useState(v);a.useEffect(()=>{const t=o.subscribe(()=>$(v()));return $(v()),t},[o]);const{stackPosition:f,maxStack:s,persistMode:i,autoDismissMs:x,entryMotion:N,width:z}=O,[E,P]=a.useState(!1);a.useEffect(()=>{const t=window.matchMedia("(prefers-reduced-motion: reduce)"),n=()=>P(t.matches);return n(),t.addEventListener("change",n),()=>t.removeEventListener("change",n)},[]);const D=a.useRef(3),T=a.useRef({info:0,success:1,error:0}),y=(t,n,c)=>{const m=T.current[n]++,r=S[n][m%S[n].length];return{id:t,kind:n,title:r.title,body:r.body,durationMs:c,remainingMs:c}},[l,p]=a.useState(()=>{const t=o.get("autoDismissMs");return[y(1,"info",t),y(2,"success",t)]}),[A,I]=a.useState(["演示就绪 · 两张示例卡在台(顶部贴边 · 在台 2/上限 3 · auto 计时中)","Ready · two seeded cards on stage (top edge · 2/3 on stage · auto timers running)"]),h=a.useRef(l);h.current=l;const g=a.useRef(x);g.current=x;const u=t=>I(n=>[t,...n].slice(0,3));a.useEffect(()=>{if(i!=="auto")return;const t=window.setInterval(()=>{const n=h.current.filter(r=>r.durationMs>0);if(n.length===0)return;const c=n.filter(r=>r.remainingMs-k<=0);if(c.length===0){p(r=>r.map(d=>d.durationMs>0?{...d,remainingMs:Math.max(0,d.remainingMs-k)}:d));return}const m=c.map(r=>r.id);p(r=>r.filter(d=>!m.includes(d.id))),u(`计时到 ${g.current}ms → 自动消失 ×${m.length}(O3① 暂驻)/ timer expired → auto-dismissed (O3①)`)},k);return()=>window.clearInterval(t)},[i]);const C=a.useRef(!0);a.useEffect(()=>{if(C.current){C.current=!1;return}if(i==="manual"){u("persistMode=manual → 计时停用,唯一出口=卡片显式清除钮(O3② 本格)/ manual: timers stopped, explicit clear is the only exit (O3②)");return}p(t=>t.map(n=>({...n,durationMs:g.current,remainingMs:g.current}))),u(`persistMode=auto · autoDismissMs=${g.current}ms → 在台卡片重新计时(O3① 暂驻)/ on-stage cards re-timed (O3①)`)},[i,x]);const R=a.useRef(!0);a.useEffect(()=>{if(R.current){R.current=!1;return}p(t=>t.length>s?t.slice(t.length-s):t),u(`maxStack → ${s} · 超限挤出最旧 / overflow evicts the oldest`)},[s]);const w=t=>{const n=h.current.length>=s?h.current[0]:null,c=D.current++,m=i==="auto"?x:0;p(r=>{const d=[...r,y(c,t,m)];return d.length>s?d.slice(d.length-s):d}),u(n?`推入 #${c} ${t} · 栈满 maxStack=${s} → 挤出最旧 #${n.id} / stack full → oldest evicted`:`推入 #${c} ${t} · 在台 ${Math.min(h.current.length+1,s)}/${s} / pushed, on stage`)},L=t=>{p(n=>n.filter(c=>c.id!==t.id)),u(`#${t.id} 显式清除 → 移除(manual 档唯一出口)/ #${t.id} manually cleared → removed`)},q=()=>{p([]),u("清空全部 → 显式动作 / cleared all → explicit action")},B=f==="top"?[...l].reverse():l,b=[...l].reverse().find(t=>t.durationMs>0),V=`O1② 非模态 · O2③ 视口贴边锚 · ${i==="manual"?"O3② 需手动清除(本格)":"O3① 暂驻计时(auto)"}`,_=i==="manual"?"矩阵 overlay ②-③-②(notification 本格)":"矩阵 overlay ②-③-② 同格 · auto → 现场拼出 ②-③-① toast 格语义",F=b?`最新计时卡 #${b.id} 剩余 ${(b.remainingMs/1e3).toFixed(1)}s / autoDismissMs=${x}ms(演示值)`:i==="manual"?"计时停用(manual)· 唯一出口=显式清除 / timers stopped (manual)":"在台无计时卡 / no timed card on stage",J=l.some(t=>t.durationMs===0)?`在台 ${l.length} / 上限 ${s} · 溢出策略:挤出最旧 · 含 manual 卡(不计时)`:`在台 ${l.length} / 上限 ${s} · 溢出策略:挤出最旧`;return e.jsxs(U,{entryId:M,schema:j,children:[e.jsxs("div",{className:"ntf-stage",children:[e.jsx("div",{className:"ntf-page","aria-hidden":"true",children:Array.from({length:14},(t,n)=>e.jsx("div",{className:"sln"},n))}),e.jsxs("div",{className:"ntf-left",children:[e.jsxs("div",{className:"ntf-readout",role:"group",tabIndex:0,"aria-label":"读数条 Readouts",children:[e.jsx("span",{className:"ntf-badge","data-matrix":"true",children:_}),e.jsx("span",{className:"ntf-badge",children:V}),e.jsx("span",{className:"ntf-badge",children:J}),e.jsx("span",{className:"ntf-badge","data-live":b?"true":void 0,children:F}),e.jsxs("span",{className:"ntf-badge",children:["width=",z,"px(--ntf-width)· 入场=",N," · 锚=",f]}),E&&e.jsx("p",{className:"ntf-rm",children:"减动效生效:入场直达终态,时限条步进更新,剩余时长以本读数播报 / reduced-motion: instant final states; the time bar updates stepwise and remaining time is reported here."}),e.jsx("div",{className:"ntf-log",role:"status","aria-live":"polite",children:A.map((t,n)=>e.jsx("span",{style:{display:"block"},children:t},`${n}-${t.slice(0,10)}`))})]}),e.jsxs("div",{className:"ntf-controls",role:"group","aria-label":"演示控制 Demo controls",children:[e.jsx("button",{type:"button",onClick:()=>w("info"),children:"推入 info Push"}),e.jsx("button",{type:"button",onClick:()=>w("success"),children:"推入 success Push"}),e.jsx("button",{type:"button",onClick:()=>w("error"),children:"推入 error Push"}),e.jsx("button",{type:"button","aria-pressed":i==="manual",onClick:()=>o.set("persistMode",i==="auto"?"manual":"auto"),children:i==="auto"?"切手动清除 manual":"切自动消失 auto"}),e.jsx("button",{type:"button","aria-pressed":f==="bottom",onClick:()=>o.set("stackPosition",f==="top"?"bottom":"top"),children:f==="top"?"切底部锚 bottom":"切顶部锚 top"}),e.jsx("button",{type:"button",onClick:q,children:"清空全部 Clear all"})]})]}),e.jsx("div",{className:"ntf-stack","data-position":f,"aria-label":"通知栈 Notification stack",children:B.map(t=>e.jsxs("section",{className:"ntf-card","data-kind":t.kind,"data-motion":N,role:t.kind==="error"?"alert":"status","aria-label":`${t.kind}:${t.title}`,children:[e.jsxs("div",{className:"ntf-head",children:[e.jsx("span",{className:"ntf-dot","aria-hidden":"true"}),e.jsx("h3",{className:"ntf-title",children:t.title}),e.jsx("button",{type:"button",className:"ntf-x","aria-label":`清除这条通知:${t.title} / Clear this notification: ${t.title}`,onClick:()=>L(t),children:"×"})]}),e.jsx("p",{className:"ntf-body",children:t.body}),t.durationMs>0&&e.jsx("span",{className:"ntf-bar","aria-hidden":"true",children:e.jsx("span",{className:"ntf-bar-fill",style:{width:`${t.remainingMs/t.durationMs*100}%`}})})]},t.id))})]}),e.jsx("style",{children:Y})]})}export{tt as default};
