import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as i}from"./index.DLkBFFtG.js";import{g as H}from"./color.wuk2HjYX.js";import{D as R,d as T}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const C=`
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
@media (max-width: 900px) {
  /* V31 窄屏:实验卡、玩法说明、提示改纵向文档流——「怎么玩」面板恢复
     (chunk 参数的 effect 文案不含「两轮对比」的实验步骤)。
     V32:整块从 ≤480 扩到 ≤900——481–900 原先卡片定宽 300px,回忆态的「输入框 + 记分」一行放不下,
     记分钮伸进右边的「怎么玩」卡(768 档实测叠印) */
  .ml-wrap { position: static; width: 100%; display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 12px 16px 16px; }
  .ml-card { width: min(420px, 100%); }
  .ml-toolbar { position: static; width: 100%; }
  .ml-hint { position: static; max-width: none; }
}
`;function K({entryId:x,schema:h,locale:N}){const t=T(N),n=H(x,h),[l,D]=i.useState(()=>n.get("digits")),[g,z]=i.useState(()=>n.get("chunk")),[o,c]=i.useState("idle"),[u,b]=i.useState(""),[f,w]=i.useState([]),[v,$]=i.useState(0),[d,E]=i.useState([]),p=i.useRef(0),k=i.useRef(null);i.useEffect(()=>n.subscribe(()=>{D(n.get("digits")),z(n.get("chunk"))}),[n]),i.useEffect(()=>()=>window.clearTimeout(p.current),[]);const j=()=>{const r="0123456789",s=[];for(let a=0;a<l;a++)s.push(r[Math.floor(Math.random()*10)]);E(s),b(""),w([]),c("showing"),window.clearTimeout(p.current),p.current=window.setTimeout(()=>{c("recall"),k.current?.focus()},3e3)},y=()=>{const r=u.replace(/\D/g,"").slice(0,l);w(d.map((a,m)=>({d:a,hit:r[m]===a})));const s=d.filter((a,m)=>r[m]===a).length;$(a=>Math.max(a,s)),c("scored")},S=f.filter(r=>r.hit).length;return e.jsxs(R,{entryId:x,schema:h,children:[e.jsxs("div",{className:"ml-wrap",children:[e.jsxs("div",{className:"ml-card",children:[e.jsx("strong",{children:t("回忆实验 Recall","Recall test")}),e.jsxs("div",{className:"ml-digits","aria-label":t("待记忆数字串 Digit string to memorize","Digit string to memorize"),children:[o==="idle"&&e.jsx("span",{style:{color:"var(--text-dim)"},children:t("点「开始一轮」生成数字串 / Press Start to generate","Press Start to generate the digits")}),o==="showing"&&d.map((r,s)=>e.jsxs("span",{style:{display:"contents"},children:[s>0&&g>=1&&s%g===0&&e.jsx("span",{className:"ml-digit-group-gap","aria-hidden":"true"}),e.jsx("span",{className:"ml-digit",children:r})]},s)),o==="recall"&&e.jsx("span",{style:{color:"var(--text-dim)"},children:t("凭记忆输入 / Type from memory","Type from memory")}),o==="scored"&&f.map((r,s)=>e.jsx("span",{className:"ml-cell","data-hit":r.hit,children:r.d},s))]}),e.jsxs("div",{className:"ml-actions",children:[o==="idle"&&e.jsx("button",{type:"button",className:"ml-btn",onClick:j,children:t("开始一轮 Start","Start")}),o==="showing"&&e.jsx("span",{children:t("3 秒后隐藏… hiding in 3s","Hiding in 3s…")}),o==="recall"&&e.jsxs(e.Fragment,{children:[e.jsx("label",{htmlFor:"ml-recall",style:{position:"absolute",width:1,height:1,overflow:"hidden",clip:"rect(0 0 0 0)"},children:t("你记得的数字 Digits you recall","Digits you recall")}),e.jsx("input",{id:"ml-recall",ref:k,className:"ml-input",value:u,onChange:r=>b(r.target.value),onKeyDown:r=>r.key==="Enter"&&y(),placeholder:t("如 493020…","e.g. 493020…"),inputMode:"numeric"}),e.jsx("button",{type:"button",className:"ml-btn",onClick:y,children:t("记分 Score","Score")})]}),o==="scored"&&e.jsxs(e.Fragment,{children:[e.jsx("span",{className:"ml-score",children:t(`命中 ${S}/${l} · 最佳 best ${v}/${l}`,`Hits ${S}/${l} · Best ${v}/${l}`)}),e.jsx("button",{type:"button",className:"ml-btn",onClick:j,children:t("再来一轮 Again","Again")})]})]})]}),e.jsxs("aside",{className:"ml-toolbar","aria-label":t("怎么玩 How to","How to"),children:[e.jsx("strong",{children:t("怎么玩 How to","How to")}),e.jsx("p",{style:{margin:"4px 0 0"},children:t("先把 chunk 设为 0(不分组)打一轮,再把 chunk 调到 3 打一轮——同样的 10 个数字,分块后工作记忆只需持 4 项。 Set chunk to 0 (unchunked) for one round, then chunk=3 — the same 10 digits become 4 items.","Set chunk to 0 (unchunked) for one round, then chunk=3 — the same 10 digits become 4 items.")})]}),e.jsx("p",{className:"ml-hint",children:t("展示固定 3 秒(demo 节奏);按位计分,绿色=命中,红色=错漏。Display is fixed at 3s; per-position scoring.","Display is fixed at 3s; per-position scoring, green = hit, red = miss.")})]}),e.jsx("style",{children:C})]})}export{K as default};
