import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r}from"./index.DLkBFFtG.js";import{g as C}from"./color.wuk2HjYX.js";import{D as F}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const K=`
.ed-stage { position: absolute; inset: 0; display: flex; flex-wrap: wrap; gap: 12px; padding: 14px 16px; }
.ed-field { position: relative; flex: 1 1 340px; min-height: 360px; display: flex; align-items: center; justify-content: center; border: 1px solid var(--border); border-radius: 12px; background: var(--bg); overflow: hidden; }
.ed-card { width: min(380px, 88%); display: flex; flex-direction: column; gap: 14px; padding: 20px 22px; border: 1px solid var(--border); border-radius: 10px; background: var(--bg-raised); }
.ed-label { margin: 0; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-mute); }
.ed-preview { margin: 0; font-size: 16px; font-weight: 600; color: var(--text); padding: 6px 8px; border-radius: 6px; cursor: pointer; min-height: 36px; display: flex; align-items: center; border-bottom: 2px solid transparent; }
.ed-preview:hover { background: color-mix(in srgb, var(--accent) 8%, transparent); }
.ed-preview:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.ed-preview[data-style="hover-dashed"]:hover { border-bottom: 2px dashed color-mix(in srgb, var(--accent) 60%, transparent); }
.ed-preview[data-style="solid"] { border-bottom: 2px solid color-mix(in srgb, var(--accent) 45%, transparent); }
.ed-input { height: 40px; padding: 0 8px; border: 1.5px solid var(--accent); border-radius: 6px; background: var(--bg); color: var(--text); font-size: 15px; font-weight: 600; width: 100%; }
.ed-input:focus { outline: none; box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 25%, transparent); }
.ed-counter { margin: 0; font-size: 12px; color: var(--text-mute); font-variant-numeric: tabular-nums; text-align: right; }
.ed-counter[data-warn="true"] { color: #d64545; }
.ed-budget { margin: 0; font-size: 12px; color: var(--text-mute); font-variant-numeric: tabular-nums; }
.ed-hint { margin: 0; font-size: 12px; color: var(--text-mute); }
.ed-panel { flex: 0 0 300px; min-height: 360px; display: flex; flex-direction: column; gap: 8px; border: 1px solid var(--border); border-radius: 12px; background: var(--bg-raised); padding: 12px 14px; overflow: hidden; }
.ed-panel-title { margin: 0; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-mute); }
.ed-log { margin: 0; padding: 0; list-style: none; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 4px; }
.ed-log li { font-size: 12px; line-height: 1.5; color: var(--text-soft); font-variant-numeric: tabular-nums; }
.ed-log li[data-kind="event"] { color: var(--accent); }
.ed-status { margin: 0; font-size: 12px; color: var(--text); border-top: 1px solid var(--border); padding-top: 8px; }
/* V27 窄屏档:舞台改文档流随内容长高——单栏档舞台只有 320 高,场地 / 读数面板 360px 的保底高度伸到台外,底部的操作行 / 日志被舞台裁掉
   (components/result-page 768 / 900 档操作按钮整行掉到台外,截图目检才发现);手机档场地(340)与面板(300)并排放不下,面板折到场地下方,
   不超出舞台宽、高度钉住(日志在面板内滚动) */
@media (max-width: 900px) {
  .ed-stage { position: static; width: 100%; }
}
@media (max-width: 640px) {
  .ed-panel { max-width: 100%; height: 240px; min-height: 0; }
}
/* V27 补:768 档(场地内容区 654px)里场地 340 + 面板 300 + 间距 12 + 边框 4 = 656,差 2px 就折行、读数面板孤零零落在场地下方;
   场地基准宽度收到 300px,768 / 900 两档并排放得下(更窄时照旧折行) */
@media (max-width: 900px) {
  .ed-field { flex-basis: 300px; }
}
/* V27 补:这条的场景也自带 16px 左右内边距——768 档场景内容区只有 604px,场地 300 + 面板 300 + 间距 12 = 612,差 8px 折行、读数面板孤零零落在
   场地下方(上一轮把缩略联系表看成了并排,成品原尺寸截图才看出来);内边距收到 8px(620px)并排放得下。场地的 flex-grow 给 999、面板给 1:
   并排时空余几乎全归场地(面板仍是 300),真放不下折行时面板独占一行、撑满行宽;面板最小高度 240(并排时仍随场地拉到同高) */
@media (max-width: 900px) {
  .ed-stage { padding-inline: 8px; }
  .ed-field { flex-grow: 999; }
  .ed-panel { flex-grow: 1; min-height: 240px; }
}
`;function I({entryId:m,schema:g}){const a=C(m,g),p=()=>({submitOnBlur:a.get("submitOnBlur"),cancelOnEscape:a.get("cancelOnEscape"),maxLength:a.get("maxLength"),previewStyle:a.get("previewStyle")}),[$,f]=r.useState(p);r.useEffect(()=>{const e=a.subscribe(()=>f(p()));return f(p()),e},[a]);const{submitOnBlur:h,cancelOnEscape:v,maxLength:o,previewStyle:z}=$,[n,D]=r.useState("设计系统工作台"),[d,b]=r.useState(""),[w,c]=r.useState(!1),[R,x]=r.useState("默认态:预览态 · 悬停虚线预示"),[y,O]=r.useState([]),j=r.useRef(0),u=r.useRef(null),L=r.useRef(null),i=(e,s="path")=>{j.current++,O(l=>[...l.slice(-23),{id:j.current,text:e,kind:s}])};r.useEffect(()=>{u.current?.scrollTo({top:u.current.scrollHeight})},[y]);const E=()=>{b(n),c(!0),x("进入编辑态 · 计数器在场"),i("进入编辑态(点击)")},N=e=>{const s=d.trim();if(!s){i("空值不提交 · 保留编辑态","event");return}const l=n;D(s),c(!1),x(`提交「${s}」(经 ${e}) · 旧值「${l}」`),i(`提交「${l}」→「${s}」 · ${e}`,"event")},k=e=>{c(!1),x(`撤销(经 ${e}) · 恢复「${n}」`),i(`撤销 · 恢复「${n}」 · ${e}`,"event")},B=()=>{w&&(h==="on"?N("失焦提交"):k("失焦撤销"))},V=e=>{e.key==="Enter"?(e.preventDefault(),N("Enter 提交")):e.key==="Escape"&&(e.preventDefault(),v==="on"?k("Esc 撤销"):i("Esc 无效(cancelOnEscape off)","event"))},S=d.length>o*.8;return t.jsxs(F,{entryId:m,schema:g,children:[t.jsx("style",{children:K}),t.jsxs("div",{className:"ed-stage",children:[t.jsx("div",{className:"ed-field",children:t.jsxs("div",{className:"ed-card",children:[t.jsx("p",{className:"ed-label",children:"资料卡 · 名称(点击即改)"}),w?t.jsxs(t.Fragment,{children:[t.jsx("input",{ref:L,id:"ed-in",className:"ed-input",type:"text",role:"textbox","aria-label":"名称","aria-describedby":"ed-counter",maxLength:o,value:d,onChange:e=>b(e.target.value),onKeyDown:V,onBlur:B}),t.jsxs("p",{className:"ed-counter",id:"ed-counter","data-warn":S,"aria-live":"polite",children:[d.length," / ",o,S?" · 接近上限":""]}),t.jsxs("p",{className:"ed-hint",children:["Enter 提交 · ",v==="on"?"Esc 撤销":"Esc 已停用"," · 失焦",h==="on"?"提交":"撤销"]})]}):t.jsxs(t.Fragment,{children:[t.jsx("p",{className:"ed-preview","data-style":z,role:"button",tabIndex:0,"aria-label":`编辑名称:当前值 ${n}`,onClick:E,onKeyDown:e=>{e.key==="Enter"&&(e.preventDefault(),E())},children:n}),t.jsxs("p",{className:"ed-budget",children:["预算上限 ",o," 字(预览态即声明)"]})]})]})}),t.jsxs("div",{className:"ed-panel",role:"group","aria-label":"读数条 Readouts",children:[t.jsx("p",{className:"ed-panel-title",children:"读数条 Readouts"}),t.jsx("ul",{className:"ed-log",ref:u,children:y.map(e=>t.jsx("li",{"data-kind":e.kind,children:e.text},e.id))}),t.jsx("p",{className:"ed-status",role:"status",children:R})]})]})]})}export{I as default};
