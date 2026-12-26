import{j as n}from"./jsx-runtime.D_zvdyIk.js";import{r}from"./index.DLkBFFtG.js";import{g as _}from"./color.wuk2HjYX.js";import{D as G}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const J=`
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
`,c=["ALPHA","BRAVO","DELTA","ECHO","KILO","NOVA","ORION","ZULU"],z=[102.5,87.25,512,45.75,233.9,68.4,190.2,15.8],i=6;function at({entryId:w,schema:j}){const l=_(w,j),x=()=>({symbolCount:l.get("symbolCount"),deltaMode:l.get("deltaMode"),flashMode:l.get("flashMode"),tickInterval:l.get("tickInterval")}),[I,y]=r.useState(x);r.useEffect(()=>{const t=l.subscribe(()=>y(x()));return y(x()),t},[l]);const{symbolCount:R,deltaMode:$,flashMode:O,tickInterval:u}=I,[A,C]=r.useState(0),[d,N]=r.useState(!1),[V,m]=r.useState(-1),[B,D]=r.useState(!1),[H,f]=r.useState("默认态:静态快照 · 5 标的 · 忙档未发起"),[M,K]=r.useState([]),S=r.useRef(0),g=r.useRef(null),h=r.useRef(void 0),p=r.useRef(void 0),k=r.useRef(!1),b=r.useRef(u),v=(t,e="path")=>{S.current++,K(a=>[...a.slice(-23),{id:S.current,text:t,kind:e}])};r.useEffect(()=>{g.current?.scrollTo({top:g.current.scrollHeight})},[M]),r.useEffect(()=>{b.current=u},[u]),r.useEffect(()=>{const t=window.matchMedia("(prefers-reduced-motion: reduce)"),e=()=>D(t.matches);return e(),t.addEventListener("change",e),()=>t.removeEventListener("change",e)},[]),r.useEffect(()=>()=>{window.clearInterval(h.current),window.clearTimeout(p.current)},[]);const E=(t,e)=>((t*37+e*53)%201-100)/100,T=(t,e)=>{let a=z[e]??z[0];for(let s=1;s<=t;s++)a=a*(1+E(s,e)/100);return a},P=(t,e)=>{let a=0,s=-1;for(let o=0;o<e;o++){const F=Math.abs(E(t,o));F>a&&(a=F,s=o)}return s},L=()=>{window.clearInterval(h.current),window.clearTimeout(p.current),m(-1),N(!1),k.current=!1},U=()=>{if(k.current)return;k.current=!0,N(!0);let t=0;f(`流式发起 · ${i} 拍 · 节拍 ${b.current}s`),v(`流式发起(有界 ${i} 拍)`,"event"),h.current=window.setInterval(()=>{t+=1,C(t);const e=Math.min(R,c.length),a=P(t,e);O==="on"&&!B&&a>=0&&(m(a),window.clearTimeout(p.current),p.current=window.setTimeout(()=>m(-1),400)),f(`第 ${t}/${i} 拍 · 变动最大 ${c[a]??""}`),v(`拍 ${t}:价格游走 · ${c[a]??""} 变动最大`,"event"),t>=i&&(L(),f("忙档结束(拍满自动停) · 回到静态快照"),v(`拍满 ${i} · 自动停回静态`,"event"))},Math.max(400,b.current*1e3))},q=Math.min(R,c.length),Y=t=>t>0?"up":t<0?"down":"flat",Z=t=>$==="sign"?`${t>=0?"+":""}${t.toFixed(2)}%`:$==="arrow"?`${t>=0?"▲":t<0?"▼":"—"} ${Math.abs(t).toFixed(2)}%`:`${t.toFixed(2)}%`;return n.jsxs(G,{entryId:w,schema:j,children:[n.jsx("style",{children:J}),n.jsxs("div",{className:"tk-stage",children:[n.jsxs("div",{className:"tk-field",children:[n.jsx("ul",{className:"tk-list","aria-live":"off","aria-label":`行情快照 · ${d?"流式进行中":"静态"}`,children:c.slice(0,q).map((t,e)=>{const a=T(Math.max(0,A),e),s=T(0,e),o=(a-s)/s*100;return n.jsxs("li",{className:"tk-row","data-flash":V===e,children:[n.jsx("span",{className:"tk-sym",children:t}),n.jsx("span",{className:"tk-price",children:a.toFixed(2)}),n.jsx("span",{className:"tk-delta","data-dir":Y(o),children:Z(o)})]},t)})}),n.jsx("button",{type:"button",className:"tk-btn","data-busy":d,onClick:d?L:U,children:d?"流式进行中(点按提前停)":`开启流式(${i} 拍)`}),n.jsxs("p",{className:"tk-hint",children:["闲档静态零动画 · 忙档 ",i," 拍自动停 · 确定性游走 f(tick, idx)"]})]}),n.jsxs("div",{className:"tk-panel",role:"group","aria-label":"读数条 Readouts",children:[n.jsx("p",{className:"tk-panel-title",children:"读数条 Readouts"}),n.jsx("ul",{className:"tk-log",ref:g,children:M.map(t=>n.jsx("li",{"data-kind":t.kind,children:t.text},t.id))}),n.jsx("p",{className:"tk-status",role:"status",children:H})]})]})]})}export{at as default};
