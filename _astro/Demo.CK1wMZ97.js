import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as n}from"./index.DLkBFFtG.js";import{D as h,d as m}from"./DemoStage.Dx5wmvI7.js";import{g as x}from"./color.wuk2HjYX.js";import"./shareLink.m3Dz0cQV.js";import"./platform-capabilities.B_ZGtmfQ.js";const y=`
/* 顶部 36px(叠加 DemoStage 24px = 60px)安全距:工具条首枚芯片不得压进左上角舞台铭牌(.stage-plate,y 13–40) */
.fp-stage { padding: 36px 12px 12px; }
.fp-toolbar { display: flex; flex-wrap: wrap; gap: 6px; margin-block-end: 8px; }
.fp-toolbar button { border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
  background: transparent; color: inherit; border-radius: 999px;
  padding: 3px 11px; font-size: 12px; cursor: pointer; }
/* 选中态改实底:60% 半透明蓝在浅色主题下混入舞台浅底只剩 2.59:1;实底 oklch(0.55 0.15 260) 对白字 4.90:1,深浅主题同过 AA */
.fp-toolbar button[aria-pressed="true"] {
  background: oklch(0.55 0.15 260); color: #fff;
  border-color: transparent; }
.fp-card {
  border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  border-radius: 10px; padding: 14px 18px;
}
.fp-kicker { margin: 0 0 8px; font-size: 11px; font-weight: 600;
  letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-dim); }
  /* 原 opacity 0.62 叠在继承字色上,浅色主题只有 4.24:1 → 改用站点次要 token(暗 8.5 / 亮 6.6:1) */
.fp-h2 { margin: 0 0 10px; font-size: var(--fp-head-size); line-height: 1.15;
  font-weight: var(--fp-head-weight); letter-spacing: -0.01em; }
.fp-lead { margin: 0 0 8px; font-size: 15px; line-height: 1.6; font-weight: 500; }
.fp-body { margin: 0 0 8px; font-size: 14px; line-height: 1.7; max-width: 56ch; }
.fp-quote { margin: 0 0 8px; padding-inline-start: 14px;
  border-inline-start: 3px solid color-mix(in srgb, currentColor 30%, transparent);
  font-size: 15px; line-height: 1.5; opacity: 0.85; }
.fp-caption { margin: 0; font-size: 12px; color: var(--text-dim); }
  /* 原 opacity 0.6 同 fp-kicker 问题 → 改用站点次要 token */
/* 衬线栈:零第三方依赖,泛型收尾;中文落宋体一类系统衬线,因平台而异 */
.fp-stage[data-pairing="serif-head"] .fp-h2,
.fp-stage[data-pairing="serif-head"] .fp-quote { font-family: Georgia, "Times New Roman", "Songti SC", SimSun, serif; }
.fp-stage[data-pairing="sans-head"] .fp-body,
.fp-stage[data-pairing="sans-head"] .fp-quote { font-family: Georgia, "Times New Roman", "Songti SC", SimSun, serif; }
/* 单字族:全部继承站点无衬线,层级只动字重/字号/色彩(Apple HIG 原则) */
.fp-stage[data-pairing="single"] .fp-h2 { font-family: inherit; }
.fp-badge { display: inline-flex; align-items: center; gap: 6px; font-size: 12px;
  padding: 2px 9px; border-radius: 999px;
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
  margin-block-end: 8px; }
.fp-badges { display: flex; flex-wrap: wrap; gap: 4px; margin-block-end: 2px; }
`,b=[{id:"serif-head",zh:"衬线标题 × 无衬线正文",en:"Serif head × sans body"},{id:"sans-head",zh:"无衬线标题 × 衬线正文",en:"Sans head × serif body"},{id:"single",zh:"单字族多字重",en:"Single family"}];function N({entryId:o,schema:p,locale:l}){const a=m(l),r=x(o,p),[u,g]=n.useState(0),[t,c]=n.useState(()=>r.get("pairing"));n.useEffect(()=>r.subscribe(()=>{c(r.get("pairing")),g(i=>i+1)}),[r]);const s=r.get("headingSize"),d=r.get("headingWeight"),f=t==="single"?a("单字族:Inter Variable,层级只动字号/字重(Apple HIG 一字族原则,已核)","Single family: Inter Variable; hierarchy via size/weight only (Apple HIG, verified)"):t==="sans-head"?a("无衬线标题 × 衬线正文(杂志正文路线,系统衬线栈)","Sans head × serif body (magazine route, system serif stack)"):a("衬线标题 × 无衬线正文(经典对比路线,系统衬线栈)","Serif head × sans body (classic contrast, system serif stack)");return e.jsxs(h,{entryId:o,schema:p,children:[e.jsxs("div",{className:"fp-stage","data-pairing":t,children:[e.jsx("div",{className:"fp-toolbar",role:"group","aria-label":a("搭配策略 Pairing strategy","Pairing strategy"),children:b.map(i=>e.jsx("button",{type:"button","aria-pressed":t===i.id,title:i.en,onClick:()=>r.set("pairing",i.id),children:a(i.zh,i.en)},i.id))}),e.jsxs("div",{className:"fp-badges",children:[e.jsx("span",{className:"fp-badge",children:f}),e.jsx("span",{className:"fp-badge",children:a(`标题 ${s}px / wght ${d} · 字号比 ${(s/14).toFixed(1)}×`,`Heading ${s}px / wght ${d} · ratio ${(s/14).toFixed(1)}×`)}),e.jsx("span",{className:"fp-badge",children:a("回退栈 Georgia → 宋体 → serif(泛型收尾)","Fallback Georgia → SimSun → serif (generic last)")})]}),e.jsxs("article",{className:"fp-card",children:[e.jsx("p",{className:"fp-kicker",children:a("Typography · 搭配研究","Typography · pairing study")}),e.jsx("h2",{className:"fp-h2",children:a("两种声音,一个层次 / Two voices, one hierarchy","Two voices, one hierarchy")}),e.jsx("p",{className:"fp-lead",children:a("搭配不是选两枚「好看」的字体,而是给页面分派两个声音:一个负责调性,一个负责阅读。","Pairing is not two pretty typefaces — it assigns two voices: one for tone, one for reading.")}),e.jsxs("p",{className:"fp-body",children:["The classic contract assigns the serif to display and the sans to reading — or the reverse, as magazines have done for a century. What matters is that the two voices differ enough to be told apart at a glance, and that hierarchy never rests on the family alone: size, weight and color carry it together (Apple HIG, verified).",a(" 搭配方法论细则属社区实践共识(Google Fonts Knowledge 正文未能核验,如实标注)。"," Pairing methodology details are community consensus (Google Fonts Knowledge body text unverified, honestly noted).")]}),e.jsx("blockquote",{className:"fp-quote",children:a("「Minimize the number of typefaces you use.」—— Apple HIG Typography:全站一个字族, 层级只动 size / weight / color。单字族策略即由此而来。",'"Minimize the number of typefaces you use." — Apple HIG Typography: one family site-wide, hierarchy moves only size / weight / color. The single-family strategy comes from this.')}),e.jsx("p",{className:"fp-caption",children:a("演示用系统衬线栈,零第三方依赖;可变字重由本站 Inter Variable(wght 100–900)真实驱动。","System serif stacks, zero dependencies; variable weight driven by this site's Inter Variable (wght 100–900).")})]})]}),e.jsx("style",{children:y})]})}export{N as default};
