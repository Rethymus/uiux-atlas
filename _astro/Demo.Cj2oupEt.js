import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as l}from"./index.DLkBFFtG.js";import{g}from"./color.wuk2HjYX.js";import{D as h,d as x}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const f=e=>[{name:e("林晚","Lin Wan"),hue:265},{name:e("陈默","Chen Mo"),hue:210},{name:e("王砚","Wang Yan"),hue:165},{name:e("赵珂","Zhao Ke"),hue:90},{name:e("周叙","Zhou Xu"),hue:40},{name:e("苏叶","Su Ye"),hue:330},{name:e("郑宁","Zheng Ning"),hue:15},{name:e("何澈","He Che"),hue:300}],b=`
.av-scene { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; }
/* 头像组:重叠 -8px(antd groupOverlapping = -marginXS,style/index.ts:220) */
.av-group { display: inline-flex; padding: 4px; animation: av-in 0.4s cubic-bezier(0.215, 0.61, 0.355, 1) both; }
.av-item, .av-more {
  width: var(--av-size, 32px);
  height: var(--av-size, 32px);
  border-radius: 50%;
  border: 2px solid #fff; /* antd groupBorderColor = colorBorderBg */
  display: inline-flex; align-items: center; justify-content: center;
  font-size: calc(var(--av-size, 32px) * 0.4375); /* 字号 14 / 尺寸 32(antd textFontSize) */
  font-weight: 500;
  color: rgba(0, 0, 0, 0.88);
  flex: none;
}
.av-item + .av-item, .av-item + .av-more { margin-inline-start: -8px; }
.av-scene[data-shape="square"] .av-item, .av-scene[data-shape="square"] .av-more { border-radius: 6px; } /* antd seed borderRadius */
.av-more {
  background: #f5f5f5; /* antd colorBgLayout */
  color: rgba(0, 0, 0, 0.65);
  font-size: calc(var(--av-size, 32px) * 0.34);
  font-variant-numeric: tabular-nums;
}
.av-note { font-size: 11px; color: var(--text-dim); text-align: center; }
.av-single { display: flex; gap: 14px; align-items: center; margin-top: 4px; }
.av-single .av-label { font-size: 12px; color: var(--text); }
@keyframes av-in { from { opacity: 0; translate: 0 8px; } to { opacity: 1; translate: 0 0; } }
@media (prefers-reduced-motion: reduce) { .av-group { animation: none; } }
`;function k({entryId:e,schema:m,locale:p}){const r=x(p),a=f(r),o=g(e,m),[d,u]=l.useState(()=>o.get("shape")),[c,v]=l.useState(()=>o.get("groupCount"));l.useEffect(()=>o.subscribe(()=>{u(o.get("shape")),v(o.get("groupCount"))}),[o]);const i=a.slice(0,c),n=a.length-c;return t.jsxs(h,{entryId:e,schema:m,children:[t.jsxs("div",{className:"av-scene","data-shape":d,children:[t.jsxs("div",{className:"av-group",role:"group","aria-label":r(`项目成员共 ${a.length} 人,当前展示 ${i.length} 位:${i.map(s=>s.name).join("、")}${n>0?`,另有 ${n} 人折叠`:""}`,`Project members: ${a.length} total, showing ${i.length}: ${i.map(s=>s.name).join(", ")}${n>0?`, ${n} more collapsed`:""}`),children:[i.map(s=>t.jsx("span",{className:"av-item",title:s.name,style:{background:`oklch(0.85 0.09 ${s.hue})`},children:s.name[0]},s.name)),n>0&&t.jsxs("span",{className:"av-more",title:r(`还有 ${n} 位成员`,`${n} more members`),children:["+",n]})]}),t.jsxs("div",{className:"av-single",children:[t.jsx("span",{className:"av-item",style:{background:`oklch(0.85 0.09 ${a[0].hue})`},"aria-hidden":"true",children:a[0].name[0]}),t.jsx("span",{className:"av-label",children:r(`独立头像同尺寸:${a[0].name} / Standalone avatar, same size`,`Standalone avatar, same size: ${a[0].name}`)})]}),t.jsx("div",{className:"av-note",children:r(`组内重叠固定 -8px · 溢出折叠 +${n} / overlap −8px · overflow +N — 共 ${a.length} 人`,`Overlap −8px · overflow +${n} — ${a.length} members total`)})]}),t.jsx("style",{children:b})]})}export{k as default};
