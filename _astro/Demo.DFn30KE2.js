import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as h}from"./index.DLkBFFtG.js";import{g as T}from"./color.wuk2HjYX.js";import{D as R}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const E=(s,o)=>Math.round(s/o)*o,$=(s,o,i)=>E(s*o,i),D=.727,H=`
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
`,L="字号乘倍率出密度,吸附到基线半格出秩序。Density from fs × m; order from the snap。宁可上行距,不破网格。";function A(){return typeof CSS<"u"&&typeof CSS.supports=="function"&&CSS.supports("text-box","trim-both cap alphabetic")}function K({entryId:s,schema:o}){const i=T(s,o),u=()=>({fontSize:i.get("fontSize"),multiplier:i.get("multiplier"),unit:Number(i.get("unit")),trim:i.get("trim")}),[e,N]=h.useState(u),b=h.useRef(null),[a,O]=h.useState({hOff:0,hOn:0,atLh:0,computedTrim:""});h.useEffect(()=>i.subscribe(()=>{N(u())}),[i]);const g=e.fontSize*e.multiplier,r=$(e.fontSize,e.multiplier,e.unit),j=Math.round((r-g)*10)/10,k=Math.round(r/e.fontSize*1e3)/1e3,v=Math.max(1.5*e.fontSize,e.fontSize+8),S=r>=v-1e-9,M=14,p=e.trim==="on",c=A(),l=Math.max(20,Math.round(e.fontSize*2)),d=Math.round(l*D*10)/10,w=Math.round((r-d)*10)/10;h.useEffect(()=>{const x=b.current;if(!x)return;const n=x.offsetHeight;O(f=>{const y=f.atLh===r;return{hOff:p?y?f.hOff:0:n,hOn:p?n:y?f.hOn:0,atLh:r,computedTrim:getComputedStyle(x).textBoxTrim??""}})},[p,r,e.fontSize,c]);const m=Math.round((a.hOff-a.hOn)*10)/10,z=a.hOff>0&&a.hOn>0,C=c&&z&&Math.abs(m)<.5;return t.jsx(R,{entryId:s,schema:o,children:t.jsxs("div",{className:"rh-stage",children:[t.jsxs("div",{className:"rh-block","aria-hidden":"true",children:[Array.from({length:M},(x,n)=>t.jsx("span",{className:"rh-rule",style:{top:`${12+n*r}px`}},n)),t.jsx("p",{style:{fontSize:`${e.fontSize}px`,lineHeight:`${r}px`},children:L})]}),t.jsxs("div",{className:"rh-read",children:[t.jsxs("span",{className:"rh-tag",children:["raw: ",e.fontSize," × ",e.multiplier," = ",t.jsxs("b",{children:[Math.round(g*100)/100,"px"]})]}),t.jsxs("span",{className:"rh-tag",children:["snap(",e.unit,") → ",t.jsxs("b",{children:[r,"px"]})]}),t.jsxs("span",{className:"rh-tag",children:["Δ = ",t.jsxs("b",{children:[j>=0?"+":"",j,"px"]}),"(宁上行距 / airier wins)"]}),t.jsxs("span",{className:"rh-tag",children:["实际倍率 = ",t.jsx("b",{children:k})]}),t.jsxs("span",{className:"rh-tag","data-warn":S?void 0:"1",children:["CJK 下限 ≥ ",Math.round(v*10)/10,"px:",S?"✓":"✗ 低于 CLREQ 下限"]})]}),t.jsxs("div",{className:"rh-trim","data-trim":p?"on":"off",children:[t.jsxs("p",{className:"rh-trim-head",children:["text-box-trim 实装开关 · trim toggle(标题 ",l,"px/",r,"px)"]}),t.jsxs("div",{className:"rh-trim-row",children:[t.jsx("p",{ref:b,className:"rh-title",style:{fontSize:`${l}px`,lineHeight:`${r}px`},children:"标题 Title Aa"}),t.jsx("button",{type:"button",className:"rh-btn",style:{fontSize:`${e.fontSize}px`,lineHeight:`${r}px`},children:"按钮 Button"}),t.jsxs("span",{className:"rh-trim-read","aria-live":"polite",children:["@supports (text-box: trim-both cap alphabetic) ="," ",t.jsx("b",{children:String(c)})]})]}),t.jsx("div",{className:"rh-trim-read","aria-live":"polite",children:c?z?C?t.jsxs("span",{children:["声明被引擎",t.jsx("b",{children:"接受但未渲染该取值"}),"(Firefox 154 text-edge 取值 preview 口径)——两态盒高相同(",a.hOff,"px)。"]}):t.jsxs("span",{children:["关:",a.hOff,"px → 开:",a.hOn,"px,Δ = ",t.jsxs("b",{children:[m,"px"]}),";理论 ≈ lh − cap ="," ",r," − ",d,"(cap≈0.727em 估算)= ",t.jsxs("b",{children:[w,"px"]}),Math.abs(m-w)<=1.5?" ✓":"(实测口径差异,如实呈现)",";computed textBoxTrim = ",t.jsx("b",{children:a.computedTrim||"—"})]}):t.jsx("span",{children:"切换开关读取两态盒高(字号/行高变更后需重测)/ toggle the switch to measure both states (re-measure after size or leading changes)"}):t.jsxs("span",{"data-warn":"1",children:["本引擎不支持:两态盒高相同(",a.hOff||a.hOn||"—","px),text-box 声明被整条丢弃;手调回退值:line-height: 1(盒高≈",l,"px)或负 margin ≈ −",Math.round((r-d)/2*10)/10,"px(上下各收 ",Math.round((r-d)/2*10)/10,"px)。Safari 26.5 竖排 text-box 失效,同样按不支持口径处理。"]})})]}),t.jsx("p",{className:"rh-foot",children:"韵律线 = 吸附行高的等距投影;线与行盒重合即节奏成立。Rhythm rules = equidistant projection of the snapped leading."}),t.jsx("style",{children:H})]})})}export{K as default};
