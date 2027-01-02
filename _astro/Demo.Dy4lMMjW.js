import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as s}from"./index.DLkBFFtG.js";import{g as q}from"./color.wuk2HjYX.js";import{D as F}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const H=["苹果","铅笔","电台","窗帘","木桥","汽笛","帆船","镜子","灯塔","枕头","邮票","风筝"],U=`
.sp-field { position: absolute; inset: 0; }
.sp-stage {
  position: absolute;
  left: 50%;
  top: 38%;
  translate: -50% -50%;
  width: min(420px, calc(100% - 200px));
  min-height: 120px;
  display: grid;
  place-items: center;
  border: 1px solid oklch(0.5 0 0 / 0.25);
  border-radius: 14px;
  background: color-mix(in srgb, var(--surface) 85%, transparent);
  font-size: 26px;
  font-weight: 700;
  padding: 10px;
}
.sp-progress { font-size: 11px; color: var(--text-dim); font-weight: 400; margin-top: 6px; }
.sp-recall {
  position: absolute;
  left: 50%;
  bottom: 56px;
  translate: -50% 0;
  width: min(420px, calc(100% - 200px));
  display: flex;
  gap: 8px;
}
.sp-input {
  flex: 1;
  border: 1px solid oklch(0.5 0 0 / 0.4);
  border-radius: 10px;
  padding: 8px 12px;
  font-size: 14px;
}
.sp-btn {
  border: 0;
  border-radius: 10px;
  padding: 8px 16px;
  background: oklch(0.55 0.13 250);
  color: #fff;
  font-size: 13px;
  cursor: pointer;
}
.sp-btn[disabled] { opacity: 0.45; cursor: default; }
.sp-chart {
  position: absolute;
  right: 12px;
  top: 34px;
  width: 190px;
  padding: 10px 12px 6px;
  border: 1px solid oklch(0.5 0 0 / 0.25);
  border-radius: 12px;
  background: color-mix(in srgb, var(--surface) 80%, transparent);
  font-size: 11px;
}
.sp-chart h4 { margin: 0 0 4px; font-size: 12px; }
.sp-chart svg text { color: var(--text-dim); fill: currentColor; }
.sp-nums { font-variant-numeric: tabular-nums; line-height: 1.6; margin: 4px 0 0; }
.sp-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  max-width: 34%;
  font-size: 11px;
  line-height: 1.5;
  color: var(--text-dim);
}
.sp-live {
  position: absolute;
  left: -9999px;
  width: 1px; height: 1px; overflow: hidden;
}
@media (max-width: 900px) {
  /* V31 窄屏:改纵向文档流——演示框、回忆输入行、命中图、说明各占一段;命中图恢复显示,
     说明不再与演示框(含「开始一轮」按钮)叠印。
     V32:整块从 ≤480 扩到 ≤900——481–900 原先仍是绝对定位:回忆输入行压在说明上,
     记分后多出来的逐轮明细把命中图撑高、压进演示框(640 / 768 档实测) */
  .sp-field { position: static; width: 100%; display: flex; flex-direction: column; gap: 12px; padding: 12px 4px; }
  .sp-stage { position: static; translate: none; width: 100%; }
  .sp-recall { position: static; translate: none; width: 100%; }
  .sp-chart { position: static; width: 100%; }
  .sp-hint { position: static; max-width: none; }
}
`;function J({entryId:f,schema:g}){const a=q(f,g),[n,A]=s.useState(()=>a.get("items")),[b,D]=s.useState(()=>a.get("dwell")),[i,x]=s.useState("idle"),[h,w]=s.useState(null),[M,W]=s.useState([]),[y,j]=s.useState(""),[$,v]=s.useState([]),[p,S]=s.useState([]),[k,N]=s.useState(0),l=s.useRef([]),z=s.useRef(null),u=s.useRef(null);s.useEffect(()=>a.subscribe(()=>{A(a.get("items")),D(a.get("dwell"))}),[a]),s.useEffect(()=>()=>l.current.forEach(e=>window.clearTimeout(e)),[]);const E=()=>{l.current.forEach(o=>window.clearTimeout(o)),l.current=[];const e=[...H].sort(()=>Math.random()-.5).slice(0,n);W(e),j(""),v([]),x("run"),e.forEach((o,d)=>{const m=window.setTimeout(()=>{w({word:o,idx:d}),u.current&&(u.current.textContent=`第 ${d+1} 个:${o}`)},b*d);l.current.push(m)});const r=window.setTimeout(()=>{w(null),x("recall"),z.current?.focus()},b*n);l.current.push(r)},R=()=>{const e=y.split(/[\s,，、]+/).map(o=>o.trim()).filter(Boolean),r=M.map(o=>e.includes(o));v(r),S(o=>(o.length===n?o:new Array(n).fill(0)).map((m,P)=>m+(r[P]?1:0))),N(o=>o+1),x("scored")},B=()=>{S([]),N(0)},O=Math.max(1,...p),C=166,c=C/Math.max(n,1)-4,T=s.useMemo(()=>Array.from({length:n},(e,r)=>r),[n]);return t.jsx(F,{entryId:f,schema:g,children:t.jsxs("div",{className:"sp-field",children:[t.jsxs("div",{className:"sp-stage",children:[i==="idle"&&t.jsx("button",{type:"button",className:"sp-btn",onClick:E,children:"开始一轮 Start"}),i==="run"&&h&&t.jsxs("span",{children:[h.word,t.jsxs("span",{className:"sp-progress",children:[h.idx+1," / ",n]})]}),i==="recall"&&t.jsx("span",{style:{fontSize:14,color:"var(--text-dim)"},children:"凭记忆输入(任意顺序,空格分隔)"}),i==="scored"&&t.jsxs("span",{style:{fontSize:14},children:["命中 ",$.filter(Boolean).length,"/",n," ·"," ",t.jsx("button",{type:"button",className:"sp-btn",onClick:E,style:{padding:"4px 12px"},children:"再来一轮 Again"})]})]}),t.jsx("div",{className:"sp-recall",children:(i==="recall"||i==="scored")&&t.jsxs(t.Fragment,{children:[t.jsx("label",{htmlFor:"sp-in",style:{position:"absolute",width:1,height:1,overflow:"hidden",clip:"rect(0 0 0 0)"},children:"你记得的词 Words you recall"}),t.jsx("input",{id:"sp-in",ref:z,className:"sp-input",value:y,onChange:e=>j(e.target.value),onKeyDown:e=>e.key==="Enter"&&i==="recall"&&R(),placeholder:"如:苹果 灯塔 …"}),i==="recall"&&t.jsx("button",{type:"button",className:"sp-btn",onClick:R,children:"记分 Score"})]})}),t.jsxs("aside",{className:"sp-chart","aria-label":"按位置命中 Hits by position",children:[t.jsxs("h4",{children:["按位置命中(累计 ",k," 轮)"]}),t.jsx("svg",{width:"100%",viewBox:`0 0 ${C} 70`,role:"img","aria-label":"各位置命中次数柱状图",children:T.map(e=>{const r=(p[e]??0)/O*46;return t.jsxs("g",{children:[t.jsx("rect",{x:e*(c+4),y:50-r,width:c,height:Math.max(r,1),rx:"2",fill:"oklch(0.55 0.13 250)"}),t.jsx("text",{x:e*(c+4)+c/2,y:64,textAnchor:"middle",fontSize:"8",children:e+1})]},e)})}),t.jsx("p",{className:"sp-nums",children:p.length>0&&T.map(e=>`P${e+1}:${p[e]??0}`).join(" · ")}),k>0&&t.jsx("button",{type:"button",className:"sp-btn",style:{background:"var(--surface-2)",color:"var(--text)",padding:"3px 8px",fontSize:11},onClick:B,children:"清零统计 Reset"})]}),t.jsx("span",{ref:u,className:"sp-live","aria-live":"polite"}),t.jsx("p",{className:"sp-hint",children:"词语逐个闪现,结束后凭记忆输入;打满 3 轮以上,看右侧柱状图长出「两端高、中间塌」的 U 形。 Words flash one by one; type back from memory. After 3+ rounds the chart grows a U shape."}),t.jsx("style",{children:U})]})})}export{J as default};
