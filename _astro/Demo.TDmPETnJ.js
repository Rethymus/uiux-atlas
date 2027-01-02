import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r}from"./index.DLkBFFtG.js";import{g as h}from"./color.wuk2HjYX.js";import{D as g,d as x}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const m=`
.icf-scene {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 12px;
}
.icf-lanes {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  width: min(560px, 100%);
}
@media (max-width: 520px) {
  .icf-lanes { grid-template-columns: 1fr; }
}
.icf-lane {
  position: relative;
  border: 1px solid rgba(15, 23, 42, 0.14);
  border-radius: 12px;
  background: #fff;
  padding: 10px 12px 12px;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}
.icf-lane[data-adopted="true"] {
  border-color: rgba(37, 99, 235, 0.55);
  box-shadow: 0 0 0 1px rgba(37, 99, 235, 0.25) inset;
}
.icf-lane-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}
.icf-lane-title { margin: 0; font-size: 12px; font-weight: 650; color: rgba(15, 23, 42, 0.78); }
.icf-badge {
  font-size: 10px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(37, 99, 235, 0.12);
  color: #1d4ed8;
  opacity: 0;
  transition: opacity 0.2s ease;
}
.icf-lane[data-adopted="true"] .icf-badge { opacity: 1; }
.icf-glyphs {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 18px;
  min-height: 64px;
  color: var(--icf-color, #0f172a);
}
/* 字体字形槽:机制同源(码位→字形→color,line-height 定位),用系统符号字形真实渲染 */
.icf-glyph {
  font-size: var(--icf-size, 24px);
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.icf-glyph svg {
  width: var(--icf-size, 24px);
  height: var(--icf-size, 24px);
  display: block;
}
.icf-tofu {
  font-size: var(--icf-size, 24px);
  line-height: 1;
  width: calc(var(--icf-size, 24px) * 0.82);
  height: calc(var(--icf-size, 24px) * 0.92);
  border: 1.5px solid currentColor;
  border-radius: 2px;
  display: inline-block;
  position: relative;
  opacity: 0.75;
}
.icf-tofu::before {
  content: "";
  position: absolute;
  inset: 18% 30%;
  border: 1px solid currentColor;
}
.icf-ligature {
  font-size: 12px;
  line-height: 1.4;
  font-family: var(--font-mono, monospace);
  color: rgba(15, 23, 42, 0.5);
}
.icf-lane-foot { margin: 10px 0 0; font-size: 11px; line-height: 1.6; color: rgba(15, 23, 42, 0.66); } /* 白底 5.9:1(V25) */
.icf-snippet {
  width: min(560px, 100%);
  margin: 0;
  font-family: var(--font-mono, monospace);
  font-size: 11px;
  line-height: 1.7;
  background: #f8fafc;
  border: 1px solid rgba(15, 23, 42, 0.12);
  border-radius: 10px;
  padding: 10px 12px;
  white-space: pre-wrap;
  word-break: break-all;
  color: rgba(15, 23, 42, 0.8);
}
.icf-verdict {
  width: min(560px, 100%);
  margin: 0;
  font-size: 12px;
  line-height: 1.7;
  color: rgba(15, 23, 42, 0.7);
  background: #f8fafc;
  border: 1px dashed rgba(15, 23, 42, 0.18);
  border-radius: 10px;
  padding: 8px 12px;
}
.icf-verdict b { color: rgba(15, 23, 42, 0.9); }
.icf-failnote {
  margin: 8px 0 0;
  font-size: 11px;
  line-height: 1.6;
  color: #c2410c;
  min-height: 0;
}
.icf-failnote[data-empty="true"] { visibility: hidden; }
@media (prefers-reduced-motion: reduce) {
  .icf-lane, .icf-badge { transition: none; }
}
`;function u(){return e.jsxs("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[e.jsx("path",{d:"M4 11l8-7 8 7"}),e.jsx("path",{d:"M6 10v10h12V10"})]})}function j(){return e.jsxs("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[e.jsx("circle",{cx:"12",cy:"12",r:"8"}),e.jsx("circle",{cx:"12",cy:"12",r:"2.5"})]})}function b(){return e.jsx("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:e.jsx("path",{d:"M12 4l2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.7-5 2.7 1.1-5.5L4 9.7l5.6-.7z"})})}const v=s=>`<svg viewBox="0 0 24 24" width="24" height="24"
  fill="none" stroke="currentColor" stroke-width="2">
  <path d="…"/>
</svg>
<!-- ${s("尺寸=width/height,染色=currentColor;内嵌文档,无外部失败态","size = width/height, tint = currentColor; inlined in the document, no external failure mode")} -->`,y=s=>`<i class="icon icon-home" aria-hidden="true"></i>
/* ${s("字形 = 字体里的一个码位;尺寸 = font-size,","a glyph = one code point in the font; size = font-size,")}
   ${s("垂直定位要跟 line-height / vertical-align 搏斗;","vertical positioning wrestles line-height / vertical-align;")}
   ${s("依赖 @font-face:加载失败 / CORS / 广告拦截 → 整批失效","depends on @font-face: load failure / CORS / ad blockers wipe out the whole set")} */`;function E({entryId:s,schema:t,locale:l}){const i=x(l),n=h(s,t),[o,d]=r.useState(()=>n.get("delivery")),[a,p]=r.useState(()=>n.get("failure"));r.useEffect(()=>n.subscribe(()=>{d(n.get("delivery")),p(n.get("failure"))}),[n]);const f=a==="font-missing"?e.jsxs(e.Fragment,{children:[e.jsx("span",{className:"icf-glyph",children:e.jsx("span",{className:"icf-tofu"})}),e.jsx("span",{className:"icf-glyph",children:e.jsx("span",{className:"icf-tofu"})}),e.jsx("span",{className:"icf-glyph",children:e.jsx("span",{className:"icf-tofu"})})]}):a==="emoji-crash"?e.jsxs(e.Fragment,{children:[e.jsx("span",{className:"icf-glyph",children:"⌂"}),e.jsx("span",{className:"icf-glyph",children:"⚙️"}),e.jsx("span",{className:"icf-glyph",children:"★"})]}):e.jsxs(e.Fragment,{children:[e.jsx("span",{className:"icf-glyph",children:"⌂"}),e.jsx("span",{className:"icf-glyph",children:"⚙"}),e.jsx("span",{className:"icf-glyph",children:"★"})]}),c=a==="font-missing"?i("仿真呈现:字体未加载 → tofu 方框 + 裸连字文本 home gear star(加载失败/CORS/广告拦截/Opera Mini 无 @font-face)","Simulated: font not loaded → tofu boxes + bare ligature text home gear star (load failure / CORS / ad blockers / Opera Mini without @font-face)"):a==="emoji-crash"?i("真实行为:⚙ + U+FE0F → 彩色系统 emoji 字形接管(私有区/码位撞 emoji,平台相关)","Real behavior: ⚙ + U+FE0F → a color system emoji glyph takes over (private-use code point collides with emoji, platform-dependent)"):"";return e.jsx(g,{entryId:s,schema:t,children:e.jsxs("div",{className:"icf-scene",children:[e.jsxs("div",{className:"icf-lanes",children:[e.jsxs("div",{className:"icf-lane","data-adopted":o==="font",children:[e.jsxs("div",{className:"icf-lane-head",children:[e.jsx("h3",{className:"icf-lane-title",children:i("Icon Font(机制演示)","Icon Font (mechanism demo)")}),e.jsx("span",{className:"icf-badge",children:i("采用中","Adopted")})]}),e.jsxs("div",{className:"icf-glyphs",children:[f,a==="font-missing"&&e.jsx("span",{className:"icf-ligature",children:"home gear star"})]}),e.jsx("p",{className:"icf-lane-foot",children:i("系统符号字形真实渲染(非图标字体文件);机制同源:码位→字形→color,受文本反锯齿与 line-height 定位影响。","Rendered with real system symbol glyphs (not an icon font file); same mechanism: code point → glyph → color, subject to text anti-aliasing and line-height positioning.")}),e.jsx("p",{className:"icf-failnote","data-empty":c==="",children:c})]}),e.jsxs("div",{className:"icf-lane","data-adopted":o==="svg",children:[e.jsxs("div",{className:"icf-lane-head",children:[e.jsx("h3",{className:"icf-lane-title",children:"Inline SVG"}),e.jsx("span",{className:"icf-badge",children:i("采用中","Adopted")})]}),e.jsxs("div",{className:"icf-glyphs",children:[e.jsx("span",{className:"icf-glyph",children:e.jsx(u,{})}),e.jsx("span",{className:"icf-glyph",children:e.jsx(j,{})}),e.jsx("span",{className:"icf-glyph",children:e.jsx(b,{})})]}),e.jsx("p",{className:"icf-lane-foot",children:i("真实矢量:24 网格、2px 圆头、stroke=currentColor;尺寸即 width/height,内嵌文档无字体失败态。","Real vectors: 24 grid, 2px round caps, stroke=currentColor; size is width/height, inlined in the document with no font failure mode.")})]})]}),e.jsx("pre",{className:"icf-snippet",children:o==="svg"?v(i):y(i)}),e.jsxs("p",{className:"icf-verdict",children:[e.jsx("b",{children:i("CSS-Tricks CAGEMATCH(2014)结论:","CSS-Tricks CAGEMATCH (2014) verdict:")}),i("能到 IE9+/Android 3+,inline SVG 几乎全面胜出;IE8 是 icon font 仍占优的场景。评论区的另一半:SVG 在缓存与 DOM 体积上也有代价。","Runs on IE9+/Android 3+, where inline SVG wins nearly across the board; IE8 is where icon fonts still hold an edge. The other half of the comment thread: SVG also pays in caching and DOM size.")]}),e.jsx("style",{children:m})]})})}export{E as default};
