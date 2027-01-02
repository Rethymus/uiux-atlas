import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as a}from"./index.DLkBFFtG.js";import{g as j}from"./color.wuk2HjYX.js";import{D as v,d as N}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const F=o=>({headline:o("平衡换行让标题的每一行都好看 Balanced headline","Balanced headline"),body:o("text-wrap: pretty 用更慢但更优的算法为长正文重新分配断点,把段落末行只剩一两个词的孤行减到最少;balance 则把短文本的各行字数尽量抹平,让标题的两三行长度趋同。两者的分工是:标题与短文本用 balance,长正文用 pretty,可编辑内容用 stable。","text-wrap: pretty re-breaks long body copy with a slower but better algorithm, keeping last lines down to a word or two; balance evens out the line lengths of short text so a headline's two or three lines converge. The split: balance for headlines and short text, pretty for long body copy, stable for editable content.")});function k(o){const l=o.querySelectorAll("[data-ch]"),n=[];let t=-1;for(const p of l){const c=Math.round(p.offsetTop);c!==t&&(n.push(0),t=c),n[n.length-1]+=1}return n}const $=`
.twb-wrap { width: 100%; display: flex; flex-direction: column; gap: 12px; }
.twb-support { display: flex; flex-wrap: wrap; gap: 8px; }
.twb-badge { font-size: 12px; padding: 3px 10px; border-radius: 999px;
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
  background: color-mix(in srgb, currentColor 8%, transparent); }
.twb-head {
  margin: 0;
  max-width: var(--tw-width);
  text-wrap: var(--tw-heading);
  font-size: 24px;
  font-weight: 700;
  line-height: 1.35;
}
.twb-body {
  margin: 0;
  max-width: var(--tw-width);
  text-wrap: var(--tw-body);
  line-height: 1.8;
  padding: 12px 14px;
  border: 1px dashed color-mix(in srgb, currentColor 30%, transparent);
  border-radius: 10px;
}
.twb-lines { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.twb-line { font-size: 11px; padding: 2px 9px; border-radius: 999px;
  border: 1px solid color-mix(in srgb, currentColor 25%, transparent);
  font-variant-numeric: tabular-nums; opacity: 0.85; }
.twb-line[data-last="true"] { border-style: solid; opacity: 1;
  background: color-mix(in srgb, oklch(0.7 0.14 85) 30%, transparent); }
.twb-note { margin: 0; font-size: 12px; opacity: 0.7; line-height: 1.7; }
/* V31 单栏宽屏档(视口 901–1279,舞台 942–1197 宽):样张左锚定、右侧大半舞台空着,底部说明行拉到 940px 以上——
   内容限宽到桌面舞台的内容宽(842 − 两侧 24px 内边距)并居中,构图与桌面一致 */
@media (min-width: 901px) and (max-width: 1279px) {
  .twb-wrap { max-width: calc(842px - 2 * var(--space-6)); }
}
`;function T({entryId:o,schema:l,locale:n}){const t=N(n),p=j(o,l),[c,w]=a.useState(0),x=a.useRef(null);a.useEffect(()=>p.subscribe(()=>w(r=>r+1)),[p]);const d=F(t),g=a.useMemo(()=>Array.from(d.headline),[d.headline]),[s,y]=a.useState([]),u=a.useCallback(()=>{const r=x.current;r&&y(k(r))},[]);a.useEffect(()=>{const r=requestAnimationFrame(()=>requestAnimationFrame(u));return()=>cancelAnimationFrame(r)},[u,c]);const[b,S]=a.useState(null),[m,C]=a.useState(null);a.useEffect(()=>{S(typeof CSS<"u"&&CSS.supports("text-wrap","balance")),C(typeof CSS<"u"&&CSS.supports("text-wrap","pretty"))},[]);const h=s.length?s[s.length-1]:0,f=s.length>=2&&h<=3;return e.jsxs(v,{entryId:o,schema:l,children:[e.jsxs("div",{className:"twb-wrap",children:[e.jsxs("div",{className:"twb-support",children:[e.jsxs("span",{className:"twb-badge",children:["balance ",e.jsx("strong",{children:b===null?"…":b?t("✓ 本浏览器支持","✓ supported here"):t("✗ 回退 auto","✗ falls back to auto")})]}),e.jsxs("span",{className:"twb-badge",children:["pretty ",e.jsx("strong",{children:m===null?"…":m?t("✓ 本浏览器支持","✓ supported here"):t("✗ Firefox 未支持,回退 auto","✗ unsupported in Firefox, falls back to auto")})]}),e.jsxs("span",{className:"twb-badge",children:[t("标题末行","Last line")," ",e.jsx("strong",{children:t(`${s.length} 行 · 末行 ${h} 字${f?" · 孤字!":""}`,`${s.length} lines · last ${h} chars${f?" · orphan!":""}`)})]})]}),e.jsx("h2",{className:"twb-head",ref:x,children:g.map((r,i)=>e.jsx("span",{"data-ch":r===" "?"sp":void 0,children:r},i))}),e.jsx("div",{className:"twb-lines","aria-hidden":"true",children:s.map((r,i)=>e.jsx("span",{className:"twb-line","data-last":i===s.length-1?"true":void 0,children:t(`L${i+1}: ${r} 字`,`L${i+1}: ${r} chars`)},i))}),e.jsx("p",{className:"twb-body",children:d.body}),e.jsx("p",{className:"twb-note",children:t("行数上限:balance 仅作用于 ≤6 行(Chromium)/≤10 行(Firefox)的文本块(MDN);分值支持 balance=Chrome 114/Firefox 121/Safari 17.5,pretty=Chrome 117/Safari 26/Firefox 未支持(BCD,调研 11§2)。收窄 width 观察孤字与孤行。 Line caps: balance applies only to blocks of ≤6 lines (Chromium) / ≤10 lines (Firefox) (MDN); per-value support balance=Chrome 114/Firefox 121/Safari 17.5, pretty=Chrome 117/Safari 26/Firefox unsupported (BCD, research 11 §2). Narrow the width to expose orphans.","Line caps: balance applies only to blocks of ≤6 lines (Chromium) / ≤10 lines (Firefox) (MDN); per-value support balance=Chrome 114/Firefox 121/Safari 17.5, pretty=Chrome 117/Safari 26/Firefox unsupported (BCD, research 11 §2). Narrow the width to expose orphans.")})]}),e.jsx("style",{children:$})]})}export{T as default};
