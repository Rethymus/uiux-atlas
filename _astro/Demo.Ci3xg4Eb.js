import{j as r}from"./jsx-runtime.D_zvdyIk.js";import{r as a}from"./index.DLkBFFtG.js";import{g as C}from"./color.wuk2HjYX.js";import{D as z}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const R={success:{title:"提交成功",subtitle:"您的申请已提交,预计 1 个工作日内完成审核",actions:{primary:"查看订单",secondary:"返回首页"}},error:{title:"操作失败",subtitle:"服务器开小差了,请稍后重试",actions:{primary:"重试",secondary:"联系管理员"}},403:{title:"无权限访问",subtitle:"您没有访问此资源的权限,请联系管理员开通",actions:{primary:"返回首页",secondary:"联系管理员"}},404:{title:"页面不存在",subtitle:"您访问的页面不存在或已被移除",actions:{primary:"返回首页",secondary:"联系管理员"}}},S={403:403,404:404},E=`
.rp-stage {
  position: absolute;
  inset: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 14px 16px;
}
.rp-page {
  flex: 1 1 340px;
  min-height: 380px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface);
  overflow: hidden;
  text-align: center;
  padding: 18px 22px;
}
.rp-blocknote {
  margin: 0;
  font-size: 11px;
  color: var(--text-mute);
  letter-spacing: 0.06em;
}
.rp-illu {
  position: relative;
  width: var(--rp-illu, 200px);
  height: var(--rp-illu, 200px);
  display: flex;
  align-items: center;
  justify-content: center;
}
/* —— 几何插画(CSS 形状;aria-hidden,语义由标题承载)—— */
.rp-shape { position: absolute; inset: 0; }
/* success:圆环 + 对勾 */
.rp-shape[data-tier="success"] .ring {
  position: absolute; inset: 18%;
  border: 10px solid var(--rp-tone);
  border-radius: 50%;
}
.rp-shape[data-tier="success"] .mark-a,
.rp-shape[data-tier="success"] .mark-b {
  position: absolute; height: 10px; background: var(--rp-tone); border-radius: 5px;
}
.rp-shape[data-tier="success"] .mark-a { width: 26%; left: 26%; top: 52%; transform: rotate(45deg); }
.rp-shape[data-tier="success"] .mark-b { width: 42%; left: 42%; top: 44%; transform: rotate(-50deg); }
/* error:圆环 + 叉 */
.rp-shape[data-tier="error"] .ring {
  position: absolute; inset: 18%;
  border: 10px solid var(--rp-tone);
  border-radius: 50%;
}
.rp-shape[data-tier="error"] .mark-a,
.rp-shape[data-tier="error"] .mark-b {
  position: absolute; width: 44%; height: 10px; left: 28%; top: 48%; background: var(--rp-tone); border-radius: 5px;
}
.rp-shape[data-tier="error"] .mark-a { transform: rotate(45deg); }
.rp-shape[data-tier="error"] .mark-b { transform: rotate(-45deg); }
/* 403:锁体 + 锁梁 */
.rp-shape[data-tier="403"] .lock-body {
  position: absolute; left: 26%; right: 26%; top: 42%; bottom: 18%;
  background: var(--rp-tone);
  border-radius: 10px;
}
.rp-shape[data-tier="403"] .lock-hole {
  position: absolute; left: 46%; top: 56%; width: 8%; height: 22%;
  background: var(--surface);
  border-radius: 4px;
}
.rp-shape[data-tier="403"] .shackle {
  position: absolute; left: 32%; right: 32%; top: 14%; bottom: 58%;
  border: 10px solid var(--rp-tone);
  border-bottom: none;
  border-radius: 40px 40px 0 0;
}
/* 404:断链(两段链环错位断开) */
.rp-shape[data-tier="404"] .link-a,
.rp-shape[data-tier="404"] .link-b {
  position: absolute; width: 34%; height: 22%;
  border: 9px solid var(--rp-tone);
  border-radius: 14px;
}
.rp-shape[data-tier="404"] .link-a { left: 12%; top: 30%; transform: rotate(-24deg); }
.rp-shape[data-tier="404"] .link-b { right: 12%; bottom: 30%; transform: rotate(-24deg); opacity: 0.85; }
.rp-shape[data-tier="404"] .spark-a,
.rp-shape[data-tier="404"] .spark-b {
  position: absolute; width: 4%; height: 12%; background: var(--rp-tone); border-radius: 2px;
}
.rp-shape[data-tier="404"] .spark-a { left: 48%; top: 36%; transform: rotate(30deg); }
.rp-shape[data-tier="404"] .spark-b { left: 52%; top: 52%; transform: rotate(30deg); }
.rp-code-badge {
  position: absolute;
  right: 6%;
  bottom: 6%;
  padding: 3px 10px;
  border: 1.5px solid var(--rp-tone);
  border-radius: 999px;
  /* 深色下把 tone 就近提亮作字色(toneColor 参数可调任意色,四档预置色均通过);
     浅色保持原 tone(对白面 5.3:1) */
  color: light-dark(var(--rp-tone), color-mix(in srgb, var(--rp-tone) 62%, white));
  font: 600 14px/1.4 var(--font-mono, ui-monospace, monospace);
  background: var(--surface);
}
.rp-title {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: var(--text);
}
.rp-subtitle {
  margin: 0;
  font-size: 14px;
  color: var(--text-soft);
  max-width: 40ch;
}
.rp-actions {
  display: flex;
  gap: 12px;
  margin-top: 4px;
}
.rp-actions[data-layout="stack"] {
  flex-direction: column;
  align-items: center;
}
.rp-btn {
  min-width: 120px;
  min-height: 44px;
  padding: 0 20px;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
}
.rp-btn[data-kind="primary"] {
  border: 1px solid var(--rp-tone);
  background: var(--rp-tone);
  color: #fff;
}
.rp-btn[data-kind="secondary"] {
  border: 1px solid var(--border-strong);
  background: var(--bg);
  color: var(--text);
}
.rp-btn:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
.rp-panel {
  flex: 0 0 300px;
  min-height: 380px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface);
  padding: 12px 14px;
  overflow: hidden;
}
.rp-panel-title {
  margin: 0;
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-mute);
}
.rp-log {
  margin: 0;
  padding: 0;
  list-style: none;
  overflow-y: auto;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.rp-log li {
  font-size: 12px;
  line-height: 1.5;
  color: var(--text-soft);
  font-variant-numeric: tabular-nums;
}
.rp-status {
  margin: 0;
  font-size: 12px;
  color: var(--text);
  border-top: 1px solid var(--border);
  padding-top: 8px;
}
/* V27 窄屏档:舞台改文档流随内容长高——单栏档舞台只有 320 高,场地 / 读数面板 380px 的保底高度伸到台外,底部的操作行 / 日志被舞台裁掉
   (components/result-page 768 / 900 档操作按钮整行掉到台外,截图目检才发现);手机档场地(340)与面板(300)并排放不下,面板折到场地下方,
   不超出舞台宽、高度钉住(日志在面板内滚动) */
@media (max-width: 900px) {
  .rp-stage { position: static; width: 100%; }
}
@media (max-width: 640px) {
  .rp-panel { max-width: 100%; height: 240px; min-height: 0; }
}
/* V27 补:768 档(场地内容区 654px)里场地 340 + 面板 300 + 间距 12 + 边框 4 = 656,差 2px 就折行、读数面板孤零零落在场地下方;
   场地基准宽度收到 300px,768 / 900 两档并排放得下(更窄时照旧折行) */
@media (max-width: 900px) {
  .rp-page { flex-basis: 300px; }
}
/* V27 补:这条的场景也自带 16px 左右内边距——768 档场景内容区只有 604px,场地 300 + 面板 300 + 间距 12 = 612,差 8px 折行、读数面板孤零零落在
   场地下方(上一轮把缩略联系表看成了并排,成品原尺寸截图才看出来);内边距收到 8px(620px)并排放得下。场地的 flex-grow 给 999、面板给 1:
   并排时空余几乎全归场地(面板仍是 300),真放不下折行时面板独占一行、撑满行宽;面板最小高度 240(并排时仍随场地拉到同高) */
@media (max-width: 900px) {
  .rp-stage { padding-inline: 8px; }
  .rp-page { flex-grow: 999; }
  .rp-panel { flex-grow: 1; min-height: 240px; }
}
/* V27 补(版面转储):这条的场地类名是 .rp-page——上面两条写成 .rp-field 的规则一直没生效(768 档仍折行),已改名。
   手机档两枚按钮(各最小 120px + 间距 12)比卡片内容区(182px)宽,被卡片自己的 overflow 裁掉左右各 13px、圆角成了直角(门禁不报:
   中间容器的裁切按「有意为之」不判)→ 按钮允许收缩、内边距收到 8px,两枚并排仍放得下;「竖排」参数照旧生效 */
@media (max-width: 640px) {
  .rp-btn { min-width: 0; padding-inline: 8px; }
}
`;function I({entryId:c,schema:x}){const s=C(c,x),n=()=>({status:s.get("status"),illustrationSize:s.get("illustrationSize"),toneColor:s.get("toneColor"),actionsLayout:s.get("actionsLayout"),errorCode:s.get("errorCode")}),[y,u]=a.useState(n);a.useEffect(()=>{const t=s.subscribe(()=>u(n()));return u(n()),t},[s]);const{status:e,illustrationSize:L,toneColor:$,actionsLayout:j,errorCode:i}=y,o=R[e],m=S[e],g=m!==void 0&&i!==m,[w,h]=a.useState("默认态:404 档整页替换呈现 default 404 tier"),[b,N]=a.useState([]),f=a.useRef(0),l=a.useRef(null),k=t=>{f.current+=1,N(p=>[...p.slice(-23),{id:f.current,text:t}])};a.useEffect(()=>{l.current?.scrollTo({top:l.current.scrollHeight})},[b]);const d=a.useRef("");a.useEffect(()=>{const t=g?`状态档 ${e}(错误码 ${i}) · 档位与码不一致——数字不是语义`:`状态档 ${e}`;d.current&&d.current!==t&&k(t),d.current=t,h(t)},[e,i,g]);const v=t=>{const p=t==="primary"?o.actions.primary:o.actions.secondary;h(`动作:${p}(${e} 档演示层)`),k(`点击动作「${p}」 · ${e} 档(演示层:读数留档,不真实导航)`)};return r.jsxs(z,{entryId:c,schema:x,children:[r.jsx("style",{children:E}),r.jsxs("div",{className:"rp-stage",children:[r.jsxs("div",{className:"rp-page",children:[r.jsx("p",{className:"rp-blocknote",children:"整页替换 · 替换后无并行可交互面(F2=阻断)"}),r.jsxs("div",{className:"rp-illu",children:[r.jsxs("div",{className:"rp-shape","data-tier":e,"aria-hidden":"true",children:[(e==="success"||e==="error")&&r.jsxs(r.Fragment,{children:[r.jsx("span",{className:"ring"}),r.jsx("span",{className:"mark-a"}),r.jsx("span",{className:"mark-b"})]}),e==="403"&&r.jsxs(r.Fragment,{children:[r.jsx("span",{className:"shackle"}),r.jsx("span",{className:"lock-body"}),r.jsx("span",{className:"lock-hole"})]}),e==="404"&&r.jsxs(r.Fragment,{children:[r.jsx("span",{className:"link-a"}),r.jsx("span",{className:"link-b"}),r.jsx("span",{className:"spark-a"}),r.jsx("span",{className:"spark-b"})]})]}),e==="403"||e==="404"?r.jsx("span",{className:"rp-code-badge","aria-hidden":"true",children:i}):null]}),r.jsx("h1",{className:"rp-title",children:o.title}),r.jsx("p",{className:"rp-subtitle",children:o.subtitle}),r.jsxs("div",{className:"rp-actions","data-layout":j,children:[r.jsx("button",{type:"button",className:"rp-btn","data-kind":"primary",onClick:()=>v("primary"),children:o.actions.primary}),r.jsx("button",{type:"button",className:"rp-btn","data-kind":"secondary",onClick:()=>v("secondary"),children:o.actions.secondary})]})]}),r.jsxs("div",{className:"rp-panel",role:"group","aria-label":"读数条 Readouts",children:[r.jsx("p",{className:"rp-panel-title",children:"读数条 Readouts"}),r.jsx("ul",{className:"rp-log",ref:l,children:b.map(t=>r.jsx("li",{children:t.text},t.id))}),r.jsx("p",{className:"rp-status",role:"status",children:w})]})]})]})}export{I as default};
