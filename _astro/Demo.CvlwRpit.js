import{j as s}from"./jsx-runtime.D_zvdyIk.js";import{r as a}from"./index.DLkBFFtG.js";import{g as J}from"./color.wuk2HjYX.js";import{D as Q,d as W}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const X=`
.tk-stage { position: absolute; inset: 0; display: flex; flex-wrap: wrap; gap: 12px; padding: 14px 16px; }
.tk-field { position: relative; flex: 1 1 340px; min-height: 360px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; border: 1px solid var(--border); border-radius: 12px; background: var(--bg); overflow: hidden; }
.tk-list { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 6px; width: min(360px, 90%); }
.tk-row { display: flex; align-items: center; gap: 12px; padding: 8px 12px; border: 1px solid var(--border); border-radius: 8px; background: var(--bg-raised); font-variant-numeric: tabular-nums; transition: none; }
.tk-row[data-flash="true"] { background: color-mix(in srgb, var(--accent) 22%, var(--bg-raised)); border-color: color-mix(in srgb, var(--accent) 45%, var(--border)); }
.tk-sym { font-size: 12px; letter-spacing: 0.06em; color: var(--text-mute); min-width: 64px; }
.tk-price { font-size: 15px; font-weight: 600; color: var(--text); }
.tk-delta { font-size: 12px; margin-left: auto; }
.tk-delta[data-dir="up"] { color: #2e9e5b; }
.tk-delta[data-dir="down"] { color: #d64545; }
.tk-delta[data-dir="flat"] { color: var(--text-mute); }
.tk-btn { min-height: 44px; min-width: 160px; padding: 0 18px; border: 1px solid var(--border-strong); border-radius: 8px; background: var(--bg-raised); color: var(--text); font-size: 13px; cursor: pointer; }
.tk-btn:hover { border-color: var(--accent); }
.tk-btn[data-busy="true"] { cursor: wait; opacity: 0.8; }
.tk-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.tk-hint { margin: 0; font-size: 12px; color: var(--text-mute); }
.tk-panel { flex: 0 0 300px; min-height: 360px; display: flex; flex-direction: column; gap: 8px; border: 1px solid var(--border); border-radius: 12px; background: var(--bg-raised); padding: 12px 14px; overflow: hidden; }
.tk-panel-title { margin: 0; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-mute); }
.tk-log { margin: 0; padding: 0; list-style: none; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 4px; }
.tk-log li { font-size: 12px; line-height: 1.5; color: var(--text-soft); font-variant-numeric: tabular-nums; }
.tk-log li[data-kind="event"] { color: var(--accent); }
.tk-status { margin: 0; font-size: 12px; color: var(--text); border-top: 1px solid var(--border); padding-top: 8px; }
/* V27 窄屏档:舞台改文档流随内容长高——单栏档舞台只有 320 高,场地 / 读数面板 360px 的保底高度伸到台外,底部的操作行 / 日志被舞台裁掉
   (components/result-page 768 / 900 档操作按钮整行掉到台外,截图目检才发现);手机档场地(340)与面板(300)并排放不下,面板折到场地下方,
   不超出舞台宽、高度钉住(日志在面板内滚动) */
@media (max-width: 900px) {
  .tk-stage { position: static; width: 100%; }
}
@media (max-width: 640px) {
  .tk-panel { max-width: 100%; height: 240px; min-height: 0; }
}
/* V27 补:768 档(场地内容区 654px)里场地 340 + 面板 300 + 间距 12 + 边框 4 = 656,差 2px 就折行、读数面板孤零零落在场地下方;
   场地基准宽度收到 300px,768 / 900 两档并排放得下(更窄时照旧折行) */
@media (max-width: 900px) {
  .tk-field { flex-basis: 300px; }
}
/* V27 补:这条的场景自带 16px 左右内边距,768 档场景内容区只有 604px——场地 300 + 面板 300 + 间距 12 = 612,差 8px 折行、
   读数面板孤零零落在场地下方;内边距收到 8px(620px)并排放得下 */
@media (max-width: 900px) {
  .tk-stage { padding-inline: 8px; }
}
/* V27 补:并排时空余几乎全归场地(面板仍是 300);真放不下折行时面板独占一行、撑满行宽,最小高度 240(并排时仍随场地拉到同高) */
@media (max-width: 900px) {
  .tk-field { flex-grow: 999; }
  .tk-panel { flex-grow: 1; min-height: 240px; }
}
`,c=["ALPHA","BRAVO","DELTA","ECHO","KILO","NOVA","ORION","ZULU"],F=[102.5,87.25,512,45.75,233.9,68.4,190.2,15.8],n=6;function nt({entryId:$,schema:y,locale:A}){const o=W(A),d=J($,y),m=()=>({symbolCount:d.get("symbolCount"),deltaMode:d.get("deltaMode"),flashMode:d.get("flashMode"),tickInterval:d.get("tickInterval")}),[O,R]=a.useState(m);a.useEffect(()=>{const t=d.subscribe(()=>R(m()));return R(m()),t},[d]);const{symbolCount:j,deltaMode:S,flashMode:C,tickInterval:f}=O,[V,B]=a.useState(0),[p,M]=a.useState(!1),[D,g]=a.useState(-1),[H,K]=a.useState(!1),[P,h]=a.useState(o("默认态:静态快照 · 5 标的 · 忙档未发起","Idle: static snapshot · 5 symbols · not started")),[N,U]=a.useState([]),T=a.useRef(0),k=a.useRef(null),b=a.useRef(void 0),x=a.useRef(void 0),v=a.useRef(!1),u=a.useRef(f),w=(t,e="path")=>{T.current++,U(r=>[...r.slice(-23),{id:T.current,text:t,kind:e}])};a.useEffect(()=>{k.current?.scrollTo({top:k.current.scrollHeight})},[N]),a.useEffect(()=>{u.current=f},[f]),a.useEffect(()=>{const t=window.matchMedia("(prefers-reduced-motion: reduce)"),e=()=>K(t.matches);return e(),t.addEventListener("change",e),()=>t.removeEventListener("change",e)},[]),a.useEffect(()=>()=>{window.clearInterval(b.current),window.clearTimeout(x.current)},[]);const E=(t,e)=>((t*37+e*53)%201-100)/100,L=(t,e)=>{let r=F[e]??F[0];for(let i=1;i<=t;i++)r=r*(1+E(i,e)/100);return r},q=(t,e)=>{let r=0,i=-1;for(let l=0;l<e;l++){const z=Math.abs(E(t,l));z>r&&(r=z,i=l)}return i},I=()=>{window.clearInterval(b.current),window.clearTimeout(x.current),g(-1),M(!1),v.current=!1},Y=()=>{if(v.current)return;v.current=!0,M(!0);let t=0;h(o(`流式发起 · ${n} 拍 · 节拍 ${u.current}s`,`Streaming started · ${n} ticks · ${u.current}s cadence`)),w(o(`流式发起(有界 ${n} 拍)`,`Streaming started (bounded, ${n} ticks)`),"event"),b.current=window.setInterval(()=>{t+=1,B(t);const e=Math.min(j,c.length),r=q(t,e);C==="on"&&!H&&r>=0&&(g(r),window.clearTimeout(x.current),x.current=window.setTimeout(()=>g(-1),400)),h(o(`第 ${t}/${n} 拍 · 变动最大 ${c[r]??""}`,`Tick ${t}/${n} · biggest mover ${c[r]??""}`)),w(o(`拍 ${t}:价格游走 · ${c[r]??""} 变动最大`,`Tick ${t}: price walk · ${c[r]??""} moved most`),"event"),t>=n&&(I(),h(o("忙档结束(拍满自动停) · 回到静态快照","Busy phase done (auto-stopped after all ticks) · back to static snapshot")),w(o(`拍满 ${n} · 自动停回静态`,`All ${n} ticks done · auto-stopped back to static`),"event"))},Math.max(400,u.current*1e3))},Z=Math.min(j,c.length),_=t=>t>0?"up":t<0?"down":"flat",G=t=>S==="sign"?`${t>=0?"+":""}${t.toFixed(2)}%`:S==="arrow"?`${t>=0?"▲":t<0?"▼":"—"} ${Math.abs(t).toFixed(2)}%`:`${t.toFixed(2)}%`;return s.jsxs(Q,{entryId:$,schema:y,children:[s.jsx("style",{children:X}),s.jsxs("div",{className:"tk-stage",children:[s.jsxs("div",{className:"tk-field",children:[s.jsx("ul",{className:"tk-list","aria-live":"off","aria-label":o(`行情快照 · ${p?"流式进行中":"静态"}`,`Market snapshot · ${p?"streaming":"static"}`),children:c.slice(0,Z).map((t,e)=>{const r=L(Math.max(0,V),e),i=L(0,e),l=(r-i)/i*100;return s.jsxs("li",{className:"tk-row","data-flash":D===e,children:[s.jsx("span",{className:"tk-sym",children:t}),s.jsx("span",{className:"tk-price",children:r.toFixed(2)}),s.jsx("span",{className:"tk-delta","data-dir":_(l),children:G(l)})]},t)})}),s.jsx("button",{type:"button",className:"tk-btn","data-busy":p,onClick:p?I:Y,children:p?o("流式进行中(点按提前停)","Streaming (tap to stop early)"):o(`开启流式(${n} 拍)`,`Start streaming (${n} ticks)`)}),s.jsx("p",{className:"tk-hint",children:o(`闲档静态零动画 · 忙档 ${n} 拍自动停 · 确定性游走 f(tick, idx)`,`Idle: static, zero animation · busy: auto-stops after ${n} ticks · deterministic walk f(tick, idx)`)})]}),s.jsxs("div",{className:"tk-panel",role:"group","aria-label":o("读数条 Readouts","Readouts"),children:[s.jsx("p",{className:"tk-panel-title",children:o("读数条 Readouts","Readouts")}),s.jsx("ul",{className:"tk-log",ref:k,children:N.map(t=>s.jsx("li",{"data-kind":t.kind,children:t.text},t.id))}),s.jsx("p",{className:"tk-status",role:"status",children:P})]})]})]})}export{nt as default};
