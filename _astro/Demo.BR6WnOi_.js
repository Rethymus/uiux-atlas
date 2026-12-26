import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as s}from"./index.DLkBFFtG.js";import{g as S}from"./color.wuk2HjYX.js";import{D as z}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const E=`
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
  content: "点我 Hit";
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
@media (max-width: 480px) {
  .hk-panel { top: auto; bottom: 10px; right: 10px; width: 150px; font-size: 11px; }
  .hk-hint { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .hk-target { transition: none; }
}
`;function P({entryId:m,schema:f}){const n=S(m,f),[a,j]=s.useState(()=>n.get("choices")),[g,w]=s.useState(()=>n.get("pause")),[b,d]=s.useState(0),[c,N]=s.useState(null),[l,k]=s.useState({rt:{},errors:0}),h=s.useRef(0),p=s.useRef(0),i=s.useRef({choices:a,active:0});i.current={choices:a,active:b},s.useEffect(()=>n.subscribe(()=>{j(n.get("choices")),w(n.get("pause"))}),[n]),s.useEffect(()=>()=>window.clearTimeout(p.current),[]),s.useEffect(()=>{window.clearTimeout(p.current),d(0),i.current.active=0,h.current=performance.now()},[a]);const R=s.useCallback(r=>{r<2||(p.current=window.setTimeout(()=>{const e=Math.floor(Math.random()*r);h.current=performance.now(),i.current.active=e,d(e)},g))},[g]),y=r=>{if(r!==i.current.active){k(o=>({...o,errors:o.errors+1}));return}if(r<0)return;const e=performance.now()-h.current;N(e),d(-1),i.current.active=-1,k(o=>({...o,rt:{...o.rt,[a]:[...o.rt[a]??[],e]}})),R(a)},M=r=>{const e=[...r].sort((u,x)=>u-x),o=Math.floor(e.length/2);return e.length%2?e[o]:(e[o-1]+e[o])/2},v=Object.keys(l.rt).map(Number).sort((r,e)=>r-e);return t.jsxs(z,{entryId:m,schema:f,children:[t.jsxs("div",{className:"hk-field",children:[t.jsx("p",{className:"hk-status",children:c==null?"点击高亮目标 Click the highlighted target":`上次 ${Math.round(c)} ms`}),t.jsx("div",{className:"hk-ring",style:{position:"relative",width:"min(240px, 60%)",aspectRatio:"1",margin:"40px auto 0"},children:Array.from({length:a},(r,e)=>{const o=(360/a*e-90)*(Math.PI/180),u=50+42*Math.cos(o),x=50+42*Math.sin(o);return t.jsx("button",{type:"button",className:"hk-target","data-active":b===e,style:{left:`${u}%`,top:`${x}%`},onClick:()=>y(e),children:e+1},e)})}),t.jsxs("dl",{className:"hk-panel",children:[t.jsx("dt",{children:"上次反应时 Last RT"}),t.jsx("dd",{children:c==null?"—":`${Math.round(c)} ms`}),t.jsx("dt",{children:"误点 Errors"}),t.jsx("dd",{children:l.errors}),v.length>0&&t.jsxs(t.Fragment,{children:[t.jsx("dt",{children:"按 N 统计中位 RT / 样本"}),t.jsx("table",{className:"hk-table",children:t.jsx("tbody",{children:v.map(r=>t.jsxs("tr",{children:[t.jsxs("td",{children:["N=",r]}),t.jsxs("td",{children:[Math.round(M(l.rt[r])),"ms"]}),t.jsxs("td",{children:["n=",l.rt[r].length]})]},r))})})]})]}),t.jsx("p",{className:"hk-hint",children:"先在 N=2 打 5 轮,再把 choices 拉到 N=8 打 5 轮,对比中位反应时——选项翻倍,决策变慢。 Run 5 rounds at N=2, then N=8, and compare median RTs."})]}),t.jsx("style",{children:E})]})}export{P as default};
