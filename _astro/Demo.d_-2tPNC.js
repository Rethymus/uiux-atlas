import{j as i}from"./jsx-runtime.D_zvdyIk.js";import{r as s}from"./index.DLkBFFtG.js";import{g as K}from"./color.wuk2HjYX.js";import{D as P}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const F=`
.ti-stage { position: absolute; inset: 0; display: flex; flex-wrap: wrap; gap: 12px; padding: 14px 16px; }
.ti-field { position: relative; flex: 1 1 340px; min-height: 360px; display: flex; flex-direction: column; align-items: center; justify-content: center; border: 1px solid var(--border); border-radius: 12px; background: var(--bg-raised); overflow: hidden; }
.ti-card { width: min(360px, 88%); display: flex; flex-direction: column; gap: 10px; padding: 18px 20px; border: 1px solid var(--border); border-radius: 10px; background: var(--bg); }
.ti-label { margin: 0; font-size: 13px; color: var(--text); }
.ti-count { font-size: 11px; color: var(--text-mute); font-variant-numeric: tabular-nums; }
.ti-list { display: flex; flex-wrap: wrap; gap: 6px; list-style: none; margin: 0; padding: 0; min-height: 36px; }
.ti-pill { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; font-size: 13px; color: var(--text); background: color-mix(in srgb, var(--accent) 14%, transparent); border: 1px solid color-mix(in srgb, var(--accent) 30%, transparent); }
.ti-pill[data-shape="pill"] { border-radius: 999px; }
.ti-pill[data-shape="rounded"] { border-radius: 6px; }
.ti-rm { border: none; background: transparent; color: var(--text-mute); cursor: pointer; padding: 2px 4px; font-size: 13px; line-height: 1; min-width: 24px; min-height: 24px; display: inline-flex; align-items: center; justify-content: center; }
.ti-rm:hover { color: var(--text); }
.ti-rm:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; border-radius: 4px; }
.ti-input { height: 40px; padding: 0 12px; border: 1.5px solid var(--border-strong); border-radius: 8px; background: var(--bg); color: var(--text); font-size: 14px; width: 100%; }
.ti-input:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 28%, transparent); }
.ti-hint { margin: 0; font-size: 12px; color: var(--text-mute); }
.ti-full { margin: 0; font-size: 12px; color: #d64545; }
.ti-btn { min-height: 44px; min-width: 100px; padding: 0 18px; border: 1px solid var(--border-strong); border-radius: 8px; background: var(--bg-raised); color: var(--text); font-size: 13px; cursor: pointer; }
.ti-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.ti-panel { flex: 0 0 300px; min-height: 360px; display: flex; flex-direction: column; gap: 8px; border: 1px solid var(--border); border-radius: 12px; background: var(--bg-raised); padding: 12px 14px; overflow: hidden; }
.ti-panel-title { margin: 0; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-mute); }
.ti-log { margin: 0; padding: 0; list-style: none; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 4px; }
.ti-log li { font-size: 12px; line-height: 1.5; color: var(--text-soft); font-variant-numeric: tabular-nums; }
.ti-log li[data-kind="event"] { color: var(--accent); }
.ti-status { margin: 0; font-size: 12px; color: var(--text); border-top: 1px solid var(--border); padding-top: 8px; }
/* V27 窄屏档:舞台改文档流随内容长高——单栏档舞台只有 320 高,场地 / 读数面板 360px 的保底高度伸到台外,底部的操作行 / 日志被舞台裁掉
   (components/result-page 768 / 900 档操作按钮整行掉到台外,截图目检才发现);手机档场地(340)与面板(300)并排放不下,面板折到场地下方,
   不超出舞台宽、高度钉住(日志在面板内滚动) */
@media (max-width: 900px) {
  .ti-stage { position: static; width: 100%; }
}
@media (max-width: 640px) {
  .ti-panel { max-width: 100%; height: 240px; min-height: 0; }
}
/* V27 补:768 档(场地内容区 654px)里场地 340 + 面板 300 + 间距 12 + 边框 4 = 656,差 2px 就折行、读数面板孤零零落在场地下方;
   场地基准宽度收到 300px,768 / 900 两档并排放得下(更窄时照旧折行) */
@media (max-width: 900px) {
  .ti-field { flex-basis: 300px; }
}
/* V27 补:这条的场景也自带 16px 左右内边距——768 档场景内容区只有 604px,场地 300 + 面板 300 + 间距 12 = 612,差 8px 折行、读数面板孤零零落在
   场地下方(上一轮把缩略联系表看成了并排,成品原尺寸截图才看出来);内边距收到 8px(620px)并排放得下。场地的 flex-grow 给 999、面板给 1:
   并排时空余几乎全归场地(面板仍是 300),真放不下折行时面板独占一行、撑满行宽;面板最小高度 240(并排时仍随场地拉到同高) */
@media (max-width: 900px) {
  .ti-stage { padding-inline: 8px; }
  .ti-field { flex-grow: 999; }
  .ti-panel { flex-grow: 1; min-height: 240px; }
}
`;function M({entryId:h,schema:b}){const o=K(h,b),g=()=>({maxTags:o.get("maxTags"),pillShape:o.get("pillShape"),separator:o.get("separator"),allowDuplicates:o.get("allowDuplicates")}),[z,v]=s.useState(g);s.useEffect(()=>{const t=o.subscribe(()=>v(g()));return v(g()),t},[o]);const{maxTags:r,pillShape:S,separator:w,allowDuplicates:R}=z,[n,d]=s.useState(["邮箱","手机","办公电话"]),[x,j]=s.useState(""),[T,p]=s.useState("默认态:3 个预填标签 · 容量 5"),[y,E]=s.useState([]),$=s.useRef(0),m=s.useRef(null),B=s.useRef(null),l=(t,e="path")=>{$.current++,E(a=>[...a.slice(-23),{id:$.current,text:t,kind:e}])};s.useEffect(()=>{m.current?.scrollTo({top:m.current.scrollHeight})},[y]);const k=t=>{const e=t.trim();if(!e)return;if(R==="off"&&n.includes(e)){p(`「${e}」已存在 · 去重拒绝`),l(`去重拒绝「${e}」 · 输入保留`);return}if(n.length>=r){p(`已满 ${r} · 回车不再添加`),l(`已满 ${r} · 未添加`);return}const a=[...n,e];d(a),j(""),p(`添加「${e}」 · ${a.length}/${r}`),l(`添加「${e}」 · ${a.length}/${r}`,"event")},C=t=>{const e=n[t]??"";d(a=>a.filter((D,c)=>c!==t)),p(`删除「${e}」`),l(`删除「${e}」`)},L=t=>{if(t.key==="Enter")t.preventDefault(),k(x);else if(t.key==="Backspace"&&!x&&n.length>0){const e=n.at(-1)??"";d(a=>a.slice(0,-1)),p(`Backspace 回删「${e}」`),l(`Backspace 回删「${e}」`)}else w!=="enter"&&t.key===(w==="comma"?",":" ")&&(t.preventDefault(),k(x))},V=t=>{const e=t.clipboardData.getData("text");if(!e.includes(",")&&!e.includes(`
`))return;t.preventDefault();const a=e.split(/[,;\n]/).map(f=>f.trim()).filter(Boolean),D=r-n.length,c=a.slice(0,D),u=a.length-c.length;d(f=>[...f,...c]),p(`粘贴分发 ${c.length} 个${u>0?` · 超限拒 ${u}`:""}`),l(`粘贴分发 ${c.length} 个${u>0?` · 超限拒 ${u}`:""}`,"event")},N=n.length>=r;return i.jsxs(P,{entryId:h,schema:b,children:[i.jsx("style",{children:F}),i.jsxs("div",{className:"ti-stage",children:[i.jsx("div",{className:"ti-field",children:i.jsxs("div",{className:"ti-card",children:[i.jsxs("label",{className:"ti-label",htmlFor:"ti-in",children:["联系方式 ",i.jsxs("span",{className:"ti-count",children:[n.length," / ",r]})]}),i.jsx("ul",{className:"ti-list",role:"list","aria-label":"标签列表",children:n.map((t,e)=>i.jsxs("li",{role:"listitem",className:"ti-pill","data-shape":S,children:[i.jsx("span",{children:t}),i.jsx("button",{type:"button",className:"ti-rm","aria-label":`删除 ${t}`,onClick:()=>C(e),children:"×"})]},t+e))}),i.jsx("input",{ref:B,id:"ti-in",className:"ti-input",type:"text",value:x,placeholder:N?`已满 ${r} 个`:"键入后回车添加",onChange:t=>j(t.target.value),onKeyDown:L,onPaste:V}),N&&i.jsxs("p",{className:"ti-full",children:["已满 ",r," 个 · 删除一个后可继续"]}),i.jsx("button",{type:"button",className:"ti-btn",onClick:()=>{d([]),l("清空全部")},children:"清空"})]})}),i.jsxs("div",{className:"ti-panel",role:"group","aria-label":"读数条 Readouts",children:[i.jsx("p",{className:"ti-panel-title",children:"读数条 Readouts"}),i.jsx("ul",{className:"ti-log",ref:m,children:y.map(t=>i.jsx("li",{"data-kind":t.kind,children:t.text},t.id))}),i.jsx("p",{className:"ti-status",role:"status",children:T})]})]})]})}export{M as default};
