import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as s}from"./index.DLkBFFtG.js";import{g as z}from"./color.wuk2HjYX.js";import{D as C,d as $}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const L=l=>`
.hk-field { position: absolute; inset: 0; }
/* 待选目标用「暗档弱化、亮档高亮」的 token 配色替代原来的半透明浅色圆——深色主题下不再洗白 */
.hk-target {
  position: absolute;
  width: 56px;
  height: 56px;
  margin: -28px 0 0 -28px;
  border: 1px solid var(--border);
  border-radius: 50%;
  background: var(--surface-2);
  color: var(--text-faint);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.12s ease, border-color 0.12s ease, color 0.12s ease;
}
.hk-target[data-active="true"] {
  border: 3px solid var(--ok);
  background: color-mix(in oklab, var(--ok) 22%, transparent);
  /* 数字用主题墨色:浅色档下 --ok 在绿色底纹上只有 3.4:1;高亮身份由描边/底纹/「点我」标签承载 */
  color: var(--text);
}
.hk-target[data-active="true"]::after {
  content: "${l}";
  position: absolute;
  left: 50%;
  top: -22px;
  translate: -50% 0;
  font-size: 10px;
  white-space: nowrap;
  color: var(--ok);
}
.hk-status {
  position: absolute;
  left: 14px;
  top: 36px;
  font-size: 13px;
  font-weight: 650;
}
.hk-panel {
  position: absolute;
  right: 12px;
  top: 34px;
  width: 178px;
  display: grid;
  gap: 4px;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface);
  color: var(--text);
  font-size: 12px;
}
.hk-panel dt { color: var(--text-dim); }
.hk-panel dd { margin: 0 0 4px; font-weight: 650; font-variant-numeric: tabular-nums; }
.hk-table {
  margin: 4px 0 0;
  width: 100%;
  border-collapse: collapse;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}
.hk-table td { padding: 1px 2px; border-top: 1px solid var(--border); }
.hk-table td:last-child, .hk-table td:nth-child(2) { text-align: right; }
.hk-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  max-width: 42%;
  font-size: 11px;
  line-height: 1.5;
  color: var(--text-dim);
}
@media (max-width: 900px) {
  /* V31 窄屏:状态行、目标环、统计、说明改纵向文档流——统计恢复 12px 字号与整宽、
     不再压右侧圆;提示恢复显示。目标环的内联样式(margin 40px auto 0)在流内仍居中。
     V32:整块从 ≤480 扩到 ≤900,与 keyboard-navigation / serial-position / von-restorff 同批
     (481–900 的桌面绝对定位在单栏档的 320 高舞台里互相叠印) */
  .hk-field { position: static; width: 100%; display: flex; flex-direction: column; gap: 12px; padding: 12px 4px; }
  /* V32:目标环内联宽是 min(240px, 60%),360 档只有 142px,而目标仍是 56px——N=8 时八对圆两两相叠(实测最大 14px);
     单栏档里环占满内容宽(360 档 236px,桌面 240px),内联样式要 !important 才盖得过 */
  .hk-ring { width: min(240px, 100%) !important; }
  .hk-status { position: static; }
  .hk-panel { position: static; width: auto; font-size: 12px; }
  .hk-hint { position: static; max-width: none; }
}
@media (prefers-reduced-motion: reduce) {
  .hk-target { transition: none; }
}
`;function O({entryId:l,schema:g,locale:j}){const n=$(j),N=L(n("点我 Hit","Hit")),i=z(l,g),[a,R]=s.useState(()=>i.get("choices")),[k,y]=s.useState(()=>i.get("pause")),[b,h]=s.useState(0),[c,M]=s.useState(null),[p,v]=s.useState({rt:{},errors:0}),u=s.useRef(0),x=s.useRef(0),d=s.useRef({choices:a,active:0});d.current={choices:a,active:b},s.useEffect(()=>i.subscribe(()=>{R(i.get("choices")),y(i.get("pause"))}),[i]),s.useEffect(()=>()=>window.clearTimeout(x.current),[]),s.useEffect(()=>{window.clearTimeout(x.current),h(0),d.current.active=0,u.current=performance.now()},[a]);const T=s.useCallback(r=>{r<2||(x.current=window.setTimeout(()=>{const e=Math.floor(Math.random()*r);u.current=performance.now(),d.current.active=e,h(e)},k))},[k]),E=r=>{if(r!==d.current.active){v(o=>({...o,errors:o.errors+1}));return}if(r<0)return;const e=performance.now()-u.current;M(e),h(-1),d.current.active=-1,v(o=>({...o,rt:{...o.rt,[a]:[...o.rt[a]??[],e]}})),T(a)},S=r=>{const e=[...r].sort((m,f)=>m-f),o=Math.floor(e.length/2);return e.length%2?e[o]:(e[o-1]+e[o])/2},w=Object.keys(p.rt).map(Number).sort((r,e)=>r-e);return t.jsxs(C,{entryId:l,schema:g,children:[t.jsxs("div",{className:"hk-field",children:[t.jsx("p",{className:"hk-status",children:c==null?n("点击高亮目标 Click the highlighted target","Click the highlighted target"):n(`上次 ${Math.round(c)} ms`,`Last ${Math.round(c)} ms`)}),t.jsx("div",{className:"hk-ring",style:{position:"relative",width:"min(240px, 60%)",aspectRatio:"1",margin:"40px auto 0"},children:Array.from({length:a},(r,e)=>{const o=(360/a*e-90)*(Math.PI/180),m=50+42*Math.cos(o),f=50+42*Math.sin(o);return t.jsx("button",{type:"button",className:"hk-target","data-active":b===e,style:{left:`${m}%`,top:`${f}%`},onClick:()=>E(e),children:e+1},e)})}),t.jsxs("dl",{className:"hk-panel",children:[t.jsx("dt",{children:n("上次反应时 Last RT","Last RT")}),t.jsx("dd",{children:c==null?"—":`${Math.round(c)} ms`}),t.jsx("dt",{children:n("误点 Errors","Errors")}),t.jsx("dd",{children:p.errors}),w.length>0&&t.jsxs(t.Fragment,{children:[t.jsx("dt",{children:n("按 N 统计中位 RT / 样本","Median RT / samples per N")}),t.jsx("table",{className:"hk-table",children:t.jsx("tbody",{children:w.map(r=>t.jsxs("tr",{children:[t.jsxs("td",{children:["N=",r]}),t.jsxs("td",{children:[Math.round(S(p.rt[r])),"ms"]}),t.jsxs("td",{children:["n=",p.rt[r].length]})]},r))})})]})]}),t.jsx("p",{className:"hk-hint",children:n("先在 N=2 打 5 轮,再把 choices 拉到 N=8 打 5 轮,对比中位反应时——选项翻倍,决策变慢。 Run 5 rounds at N=2, then N=8, and compare median RTs.","Run 5 rounds at N=2, then N=8, and compare median RTs — doubling the options slows the decision.")})]}),t.jsx("style",{children:N})]})}export{O as default};
