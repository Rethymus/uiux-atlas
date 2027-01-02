import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as p}from"./index.DLkBFFtG.js";import{g as R}from"./color.wuk2HjYX.js";import{D as E,d as L}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const A=(s,o)=>Math.round(s/o)*o,B=(s,o,f)=>A(s*o,f),D=.727,H=`
.rh-stage { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 4px; padding: 30px 14px 10px; overflow: hidden; }
.rh-block {
  position: relative; flex: 1; min-height: 0; overflow: hidden;
  border: 1px solid var(--border); border-radius: 10px; background: var(--surface);
  padding: 12px 14px;
}
.rh-rule { position: absolute; left: 0; right: 0; height: 1px; background: oklch(0.62 0.16 250 / 0.35); pointer-events: none; }
.rh-block p { margin: 0; font-variant-numeric: tabular-nums; color: var(--text); }
.rh-read { display: flex; flex-wrap: wrap; gap: 4px; font-size: 11px; color: var(--text-dim); font-variant-numeric: tabular-nums; }
.rh-tag { padding: 1px 8px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); white-space: nowrap; }
.rh-tag b { color: var(--text); font-weight: 600; }
.rh-tag[data-warn="1"] { border-color: oklch(0.62 0.19 25); color: oklch(0.55 0.19 25); }
.rh-foot { font-size: 11px; color: var(--text-faint); }
/* ── text-box-trim 开关样块(24 号前沿刷新 R1-C)── */
.rh-trim {
  border: 1px solid var(--border); border-radius: 10px; background: var(--surface);
  padding: 10px 14px 8px;
}
.rh-trim-head { margin: 0 0 6px; font-size: 11px; color: var(--text-dim); letter-spacing: 0.04em; }
.rh-trim-row { display: flex; flex-wrap: wrap; gap: 14px; align-items: center; }
.rh-title {
  margin: 0;
  font-weight: 650;
  letter-spacing: -0.01em;
  color: var(--text);
  border: 1px dashed oklch(0.62 0.16 250 / 0.45); /* 虚线框标出盒高:trim 前后差即读数 */
}
/* 整条声明检测:@supports (text-box: trim-both cap alphabetic) 为真才写,
   不支持环境声明本来就会被整条丢弃(高度两态相同,读数如实说明) */
@supports (text-box: trim-both cap alphabetic) {
  .rh-trim[data-trim="on"] .rh-title,
  .rh-trim[data-trim="on"] .rh-btn { text-box: trim-both cap alphabetic; }
}
.rh-btn {
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 6px 16px;
  font-size: inherit;
  cursor: pointer;
  color: #fff;
  background: oklch(0.52 0.16 250);
}
.rh-trim-read { font-size: 11px; color: var(--text-dim); font-variant-numeric: tabular-nums; }
.rh-stage { animation: rh-in 0.4s ease-out both; }
@keyframes rh-in { from { opacity: 0; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .rh-stage { animation: none; } }
`,P="字号乘倍率出密度,吸附到基线半格出秩序。Density from fs × m; order from the snap。宁可上行距,不破网格。";function F(){return typeof CSS<"u"&&typeof CSS.supports=="function"&&CSS.supports("text-box","trim-both cap alphabetic")}function G({entryId:s,schema:o,locale:f}){const t=L(f),n=R(s,o),j=()=>({fontSize:n.get("fontSize"),multiplier:n.get("multiplier"),unit:Number(n.get("unit")),trim:n.get("trim")}),[a,k]=p.useState(j),v=p.useRef(null),[i,M]=p.useState({hOff:0,hOn:0,atLh:0,computedTrim:""});p.useEffect(()=>n.subscribe(()=>{k(j())}),[n]);const S=a.fontSize*a.multiplier,r=B(a.fontSize,a.multiplier,a.unit),w=Math.round((r-S)*10)/10,$=Math.round(r/a.fontSize*1e3)/1e3,u=Math.max(1.5*a.fontSize,a.fontSize+8),y=r>=u-1e-9,T=14,c=a.trim==="on",d=F(),h=Math.max(20,Math.round(a.fontSize*2)),x=Math.round(h*D*10)/10,z=Math.round((r-x)*10)/10;p.useEffect(()=>{const m=v.current;if(!m)return;const l=m.offsetHeight;M(g=>{const N=g.atLh===r;return{hOff:c?N?g.hOff:0:l,hOn:c?l:N?g.hOn:0,atLh:r,computedTrim:getComputedStyle(m).textBoxTrim??""}})},[c,r,a.fontSize,d]);const b=Math.round((i.hOff-i.hOn)*10)/10,O=i.hOff>0&&i.hOn>0,C=d&&O&&Math.abs(b)<.5;return e.jsx(E,{entryId:s,schema:o,children:e.jsxs("div",{className:"rh-stage",children:[e.jsxs("div",{className:"rh-block","aria-hidden":"true",children:[Array.from({length:T},(m,l)=>e.jsx("span",{className:"rh-rule",style:{top:`${12+l*r}px`}},l)),e.jsx("p",{style:{fontSize:`${a.fontSize}px`,lineHeight:`${r}px`},children:P})]}),e.jsxs("div",{className:"rh-read",children:[e.jsxs("span",{className:"rh-tag",children:["raw: ",a.fontSize," × ",a.multiplier," = ",e.jsxs("b",{children:[Math.round(S*100)/100,"px"]})]}),e.jsxs("span",{className:"rh-tag",children:["snap(",a.unit,") → ",e.jsxs("b",{children:[r,"px"]})]}),e.jsxs("span",{className:"rh-tag",children:["Δ = ",e.jsxs("b",{children:[w>=0?"+":"",w,"px"]}),t("(宁上行距 / airier wins)","(airier wins)")]}),e.jsxs("span",{className:"rh-tag",children:[t("实际倍率 = ","Effective ratio = "),e.jsx("b",{children:$})]}),e.jsxs("span",{className:"rh-tag","data-warn":y?void 0:"1",children:[t(`CJK 下限 ≥ ${Math.round(u*10)/10}px:`,`CJK floor ≥ ${Math.round(u*10)/10}px:`),y?"✓":t("✗ 低于 CLREQ 下限","✗ below the CLREQ floor")]})]}),e.jsxs("div",{className:"rh-trim","data-trim":c?"on":"off",children:[e.jsx("p",{className:"rh-trim-head",children:t(`text-box-trim 实装开关 · trim toggle(标题 ${h}px/${r}px)`,`text-box-trim live toggle (title ${h}px/${r}px)`)}),e.jsxs("div",{className:"rh-trim-row",children:[e.jsx("p",{ref:v,className:"rh-title",style:{fontSize:`${h}px`,lineHeight:`${r}px`},children:t("标题 Title Aa","Title Aa")}),e.jsx("button",{type:"button",className:"rh-btn",style:{fontSize:`${a.fontSize}px`,lineHeight:`${r}px`},children:t("按钮 Button","Button")}),e.jsxs("span",{className:"rh-trim-read","aria-live":"polite",children:["@supports (text-box: trim-both cap alphabetic) ="," ",e.jsx("b",{children:String(d)})]})]}),e.jsx("div",{className:"rh-trim-read","aria-live":"polite",children:d?O?C?e.jsxs("span",{children:[t("声明被引擎","The declaration is "),e.jsx("b",{children:t("接受但未渲染该取值","accepted but this value is not rendered")}),t(`(Firefox 154 text-edge 取值 preview 口径)——两态盒高相同(${i.hOff}px)。`,` by the engine (Firefox 154 treats text-edge values as preview) — both states have the same box height (${i.hOff}px).`)]}):e.jsxs("span",{children:[t("关:","Off: "),i.hOff,"px",t(" → 开:"," → on: "),i.hOn,t("px,Δ = ","px, Δ = "),e.jsxs("b",{children:[b,"px"]}),t(";理论 ≈ lh − cap =","; theoretical ≈ lh − cap =")," ",r," − ",x,t("(cap≈0.727em 估算)= "," (cap ≈ 0.727em estimate) = "),e.jsxs("b",{children:[z,"px"]}),Math.abs(b-z)<=1.5?" ✓":t("(实测口径差异,如实呈现)"," (measured and theoretical differ; shown as-is)"),";computed textBoxTrim = ",e.jsx("b",{children:i.computedTrim||"—"})]}):e.jsx("span",{children:t("切换开关读取两态盒高(字号/行高变更后需重测)/ toggle the switch to measure both states (re-measure after size or leading changes)","Toggle the switch to measure both states (re-measure after size or leading changes)")}):e.jsxs("span",{"data-warn":"1",children:[t("本引擎不支持:两态盒高相同(","Not supported in this engine: both states have the same box height ("),i.hOff||i.hOn||"—",t("px),text-box 声明被整条丢弃;手调回退值:line-height: 1(盒高≈","px), the text-box declaration is dropped entirely; manual fallbacks: line-height: 1 (box ≈ "),h,t("px)或负 margin ≈ −","px) or negative margin ≈ −"),Math.round((r-x)/2*10)/10,t("px(上下各收 ","px (off "),Math.round((r-x)/2*10)/10,t("px)。Safari 26.5 竖排 text-box 失效,同样按不支持口径处理。","px on each side). Safari 26.5 vertical text also fails, handled the same way.")]})})]}),e.jsx("p",{className:"rh-foot",children:t("韵律线 = 吸附行高的等距投影;线与行盒重合即节奏成立。Rhythm rules = equidistant projection of the snapped leading.","Rhythm rules = equidistant projection of the snapped leading.")}),e.jsx("style",{children:H})]})})}export{G as default};
