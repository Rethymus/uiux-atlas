import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r}from"./index.DLkBFFtG.js";import{g as C}from"./color.wuk2HjYX.js";import{D as E,d as L}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const T="Typography is the craft of endowing human language with a durable visual form. Good typography depends on quiet judgments made about each character, word and line of text; judgments the reader is not consciously aware of, but which accumulate into a texture of reading. The measure, or line length, is one of those quiet decisions: lines that run too long strain the eye's vertical tracking, while lines that break too soon chop the rhythm into fragments.",M="中文正文同样受行长约束。一行过长时,视线从行尾回到下一行首容易串行;一行过短则换行过频,阅读节奏被打碎。中西文混排时,ch 单位以数字 0 的宽度为基准,同一 ch 数在不同字体与字号下的物理宽度并不相同,需要结合实际度量核对。",g=45,v=90,a=20,c=120;function S(l){const d=l.querySelectorAll("[data-char]"),s=[];let n=-1;for(const p of d){const m=Math.round(p.offsetTop);m!==n&&(s.push(0),n=m),s[s.length-1]+=1}return s}const $=`
.m1-wrap { width: 100%; display: flex; flex-direction: column; gap: 12px; }
.m1-band { position: relative; height: 34px; border-radius: 8px; overflow: hidden;
  background: color-mix(in srgb, currentColor 8%, transparent); }
.m1-band-ok { position: absolute; top: 0; bottom: 0;
  left: ${((g-a)/(c-a)*100).toFixed(2)}%;
  width: ${((v-g)/(c-a)*100).toFixed(2)}%;
  background: color-mix(in srgb, oklch(0.72 0.15 150) 30%, transparent); }
.m1-band-tick { position: absolute; top: 0; bottom: 0; width: 0;
  border-left: 1px solid color-mix(in srgb, currentColor 45%, transparent); }
.m1-band-tick span { position: absolute; top: 2px; left: 4px; font-size: 10px; opacity: 0.75; white-space: nowrap; }
.m1-needle { position: absolute; top: 4px; bottom: 4px; width: 2px; border-radius: 1px;
  background: currentColor; transition: left 0.25s ease; }
.m1-column {
  max-width: min(100%, var(--measure-width));
  font-size: var(--measure-font);
  text-align: var(--measure-align);
  line-height: 1.7;
  padding: 14px 16px;
  border: 1px dashed color-mix(in srgb, currentColor 30%, transparent);
  border-radius: 10px;
  overflow-wrap: anywhere;
}
.m1-readout { display: flex; flex-wrap: wrap; gap: 8px 18px; align-items: center;
  font-size: 12px; opacity: 0.85; }
.m1-readout strong { font-variant-numeric: tabular-nums; }
.m1-verdict { font-size: 12px; padding: 2px 10px; border-radius: 999px; border: 1px solid color-mix(in srgb, currentColor 30%, transparent); }
.m1-langbar { align-self: flex-end; display: flex; gap: 2px; padding: 3px;
  border-radius: 999px; background: color-mix(in srgb, currentColor 12%, transparent); }
.m1-langbar button { border: 0; border-radius: 999px; padding: 4px 12px; font-size: 12px;
  cursor: pointer; color: inherit; background: transparent; }
.m1-langbar button[aria-pressed="true"] { background: color-mix(in srgb, currentColor 28%, transparent); }
.m1-note { margin: 0; font-size: 12px; opacity: 0.7; line-height: 1.6; }
@media (prefers-reduced-motion: reduce) {
  .m1-needle { transition: none; }
}
`;function R({entryId:l,schema:d,locale:s}){const n=L(s),p=C(l,d),[m,y]=r.useState(0),[u,j]=r.useState("en"),f=r.useRef(null);r.useEffect(()=>p.subscribe(()=>y(t=>t+1)),[p]);const w=r.useMemo(()=>Array.from(u==="en"?T:M),[u]),[i,k]=r.useState([]),h=r.useCallback(()=>{const t=f.current;t&&k(S(t))},[]);r.useEffect(()=>{const t=requestAnimationFrame(()=>requestAnimationFrame(h));return()=>cancelAnimationFrame(t)},[h,m]),r.useEffect(()=>{const t=f.current;if(!t)return;const o=new ResizeObserver(()=>h());return o.observe(t),()=>o.disconnect()},[h]);const N=i.length?Math.max(...i):0,x=i.length?Math.round(i.reduce((t,o)=>t+o,0)/i.length):0,b=u!=="en"?{zh:"中文样例:仅展示换行,不判定",en:"CJK sample: no verdict"}:x>v?{zh:"过长:垂直追踪吃力",en:"Too long: tracking strains"}:x<g?{zh:"过短:换行过频",en:"Too short: choppy"}:{zh:"适读区间内",en:"Within the readable band"},z=Math.min(100,Math.max(0,(x-a)/(c-a)*100));return e.jsxs(E,{entryId:l,schema:d,children:[e.jsxs("div",{className:"m1-wrap",children:[e.jsxs("div",{className:"m1-band","aria-hidden":"true",children:[e.jsx("div",{className:"m1-band-ok"}),e.jsx("div",{className:"m1-band-tick",style:{left:`${(g-a)/(c-a)*100}%`},children:e.jsx("span",{children:"45"})}),e.jsx("div",{className:"m1-band-tick",style:{left:`${(v-a)/(c-a)*100}%`},children:e.jsx("span",{children:"90"})}),e.jsx("div",{className:"m1-needle",style:{left:`${z}%`}})]}),e.jsx("p",{className:"m1-column",ref:f,children:w.map((t,o)=>e.jsx("span",{"data-char":t===" "?"sp":void 0,children:t},o))}),e.jsxs("div",{className:"m1-readout",children:[e.jsxs("span",{children:[n("行数 Lines","Lines")," ",e.jsx("strong",{children:i.length})]}),e.jsxs("span",{children:[n("最长行 Longest","Longest")," ",e.jsx("strong",{children:N})]}),e.jsxs("span",{children:[n("平均行 Average","Average")," ",e.jsx("strong",{children:x})]}),e.jsx("span",{className:"m1-verdict",children:n(`${b.zh} / ${b.en}`,b.en)})]}),e.jsx("p",{className:"m1-note",children:n("判定口径为拉丁文本「字符(含空格)」;45–90 出自 Butterick《Practical Typography》(已核实),65ch 默认为社区常见惯例(未证实)。 The verdict counts Latin characters incl. spaces; 45–90 is verified from Butterick's Practical Typography, while the 65ch default is a community convention (unverified).","The verdict counts Latin characters incl. spaces; 45–90 is verified from Butterick's Practical Typography, while the 65ch default is a community convention (unverified).")}),e.jsx("div",{className:"m1-langbar",role:"group","aria-label":n("样例语言 Sample language","Sample language"),children:[{id:"en",zh:"英文 EN",en:"English"},{id:"zh",zh:"中文 ZH",en:"Chinese"}].map(({id:t,zh:o,en:A})=>e.jsx("button",{type:"button","aria-pressed":u===t,onClick:()=>j(t),children:n(o,A)},t))})]}),e.jsx("style",{children:$})]})}export{R as default};
