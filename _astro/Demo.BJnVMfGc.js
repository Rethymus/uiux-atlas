import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r}from"./index.DLkBFFtG.js";import{g as E}from"./color.wuk2HjYX.js";import{D as C}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const R=`
.demo-stage {
  --ml-chunk-gap: 0.75em;
}
.ml-wrap {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
}
/* 实验卡是普通卡片:面随主题,文字用 token——原先半透明白底继承主题浅色字,深色主题下洗白 */
.ml-card {
  width: min(420px, calc(100% - 220px));
  padding: 20px 24px;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: var(--surface);
  color: var(--text);
  font-size: 13px;
}
.ml-digits {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 14px 0;
  min-height: 44px;
  align-items: center;
}
.ml-digit {
  width: 34px;
  height: 44px;
  display: grid;
  place-items: center;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--surface-2);
  font-size: 22px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.ml-digit-group-gap {
  width: var(--ml-chunk-gap);
}
.ml-actions {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
}
.ml-btn {
  border: 1px solid var(--accent);
  border-radius: 10px;
  padding: 8px 14px;
  background: var(--accent-dim);
  color: var(--text);
  font-size: 13px;
  cursor: pointer;
}
.ml-btn[disabled] { opacity: 0.45; cursor: default; }
.ml-input {
  flex: 1;
  min-width: 140px;
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 8px 10px;
  font-size: 16px;
  letter-spacing: 0.1em;
  background: var(--surface-2);
  color: var(--text);
}
.ml-score {
  margin: 10px 0 0;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}
.ml-cell {
  display: inline-grid;
  place-items: center;
  width: 24px;
  height: 30px;
  margin-right: 3px;
  border: 1px solid var(--border);
  border-radius: 6px;
  font-size: 13px;
}
.ml-cell[data-hit="true"] {
  background: color-mix(in oklab, var(--ok) 22%, transparent);
  border-color: var(--ok);
  color: var(--ok);
}
.ml-cell[data-hit="false"] {
  background: color-mix(in oklab, var(--danger) 18%, transparent);
  border-color: var(--danger);
  color: var(--danger);
}
.ml-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  max-width: 38%;
  font-size: 11px;
  line-height: 1.5;
  color: var(--text-dim);
}
.ml-toolbar {
  position: absolute;
  right: 12px;
  top: 34px;
  width: 168px;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface);
  color: var(--text);
  font-size: 12px;
  line-height: 1.6;
}
@media (max-width: 480px) {
  .ml-toolbar { display: none; }
  .ml-card { width: calc(100% - 28px); }
}
`;function B({entryId:m,schema:x}){const o=E(m,x),[n,k]=r.useState(()=>o.get("digits")),[h,y]=r.useState(()=>o.get("chunk")),[i,l]=r.useState("idle"),[u,g]=r.useState(""),[b,f]=r.useState([]),[S,N]=r.useState(0),[c,z]=r.useState([]),d=r.useRef(0),v=r.useRef(null);r.useEffect(()=>o.subscribe(()=>{k(o.get("digits")),y(o.get("chunk"))}),[o]),r.useEffect(()=>()=>window.clearTimeout(d.current),[]);const w=()=>{const t="0123456789",s=[];for(let a=0;a<n;a++)s.push(t[Math.floor(Math.random()*10)]);z(s),g(""),f([]),l("showing"),window.clearTimeout(d.current),d.current=window.setTimeout(()=>{l("recall"),v.current?.focus()},3e3)},j=()=>{const t=u.replace(/\D/g,"").slice(0,n);f(c.map((a,p)=>({d:a,hit:t[p]===a})));const s=c.filter((a,p)=>t[p]===a).length;N(a=>Math.max(a,s)),l("scored")},D=b.filter(t=>t.hit).length;return e.jsxs(C,{entryId:m,schema:x,children:[e.jsxs("div",{className:"ml-wrap",children:[e.jsxs("div",{className:"ml-card",children:[e.jsx("strong",{children:"回忆实验 Recall"}),e.jsxs("div",{className:"ml-digits","aria-label":"待记忆数字串 Digit string to memorize",children:[i==="idle"&&e.jsx("span",{style:{color:"var(--text-dim)"},children:"点「开始一轮」生成数字串 / Press Start to generate"}),i==="showing"&&c.map((t,s)=>e.jsxs("span",{style:{display:"contents"},children:[s>0&&h>=1&&s%h===0&&e.jsx("span",{className:"ml-digit-group-gap","aria-hidden":"true"}),e.jsx("span",{className:"ml-digit",children:t})]},s)),i==="recall"&&e.jsx("span",{style:{color:"var(--text-dim)"},children:"凭记忆输入 / Type from memory"}),i==="scored"&&b.map((t,s)=>e.jsx("span",{className:"ml-cell","data-hit":t.hit,children:t.d},s))]}),e.jsxs("div",{className:"ml-actions",children:[i==="idle"&&e.jsx("button",{type:"button",className:"ml-btn",onClick:w,children:"开始一轮 Start"}),i==="showing"&&e.jsx("span",{children:"3 秒后隐藏… hiding in 3s"}),i==="recall"&&e.jsxs(e.Fragment,{children:[e.jsx("label",{htmlFor:"ml-recall",style:{position:"absolute",width:1,height:1,overflow:"hidden",clip:"rect(0 0 0 0)"},children:"你记得的数字 Digits you recall"}),e.jsx("input",{id:"ml-recall",ref:v,className:"ml-input",value:u,onChange:t=>g(t.target.value),onKeyDown:t=>t.key==="Enter"&&j(),placeholder:"如 493020…",inputMode:"numeric"}),e.jsx("button",{type:"button",className:"ml-btn",onClick:j,children:"记分 Score"})]}),i==="scored"&&e.jsxs(e.Fragment,{children:[e.jsxs("span",{className:"ml-score",children:["命中 ",D,"/",n," · 最佳 best ",S,"/",n]}),e.jsx("button",{type:"button",className:"ml-btn",onClick:w,children:"再来一轮 Again"})]})]})]}),e.jsxs("aside",{className:"ml-toolbar","aria-label":"怎么玩 How to",children:[e.jsx("strong",{children:"怎么玩 How to"}),e.jsx("p",{style:{margin:"4px 0 0"},children:"先把 chunk 设为 0(不分组)打一轮,再把 chunk 调到 3 打一轮——同样的 10 个数字,分块后工作记忆只需持 4 项。 Set chunk to 0 (unchunked) for one round, then chunk=3 — the same 10 digits become 4 items."})]}),e.jsx("p",{className:"ml-hint",children:"展示固定 3 秒(demo 节奏);按位计分,绿色=命中,红色=错漏。Display is fixed at 3s; per-position scoring."})]}),e.jsx("style",{children:R})]})}export{B as default};
