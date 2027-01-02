import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as y}from"./index.DLkBFFtG.js";import{g as S,o as F,c as h}from"./color.wuk2HjYX.js";import{D as R,d as T}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const E=[0,10,20,30,40,50,60,70,80,90,95,99,100],p=a=>"#"+a.map(n=>Math.round(n*255).toString(16).padStart(2,"0")).join("").toUpperCase(),m=(a,n,i)=>F(a/100,n,i).rgb,j=a=>{const n=a.replace("#","");return[0,2,4].map(i=>parseInt(n.slice(i,i+2),16)/255)},G=`
.bc-scene { position: absolute; inset: 0; display: flex; gap: 14px; padding: 48px 16px 12px; overflow: auto; } /* V26 顶部安全区:左上角是铭牌(.stage-plate,下缘 40px),内容从 48px 起排 */
.bc-main { flex: 1.4; min-width: 0; display: flex; flex-direction: column; gap: 10px; }
.bc-brand {
  display: flex; align-items: center; gap: 12px; padding: 12px 14px;
  border-radius: 14px; border: 1px solid rgba(0, 0, 0, 0.1); font-size: 12px; background: #fff;
}
.bc-brandSwatch {
  width: 46px; height: 46px; border-radius: 12px; flex: none;
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.12);
  animation: bc-in 0.4s ease-out both;
}
.bc-brandMeta { display: flex; flex-direction: column; gap: 3px; font-variant-numeric: tabular-nums; }
.bc-brandMeta b { font-size: 13.5px; color: rgba(0, 0, 0, 0.88); } /* 白卡上的字写死深色:原先继承站点主题色,深色主题下浅字落在白卡上 (V25) */
.bc-brandMeta span { color: #5b6472; font-size: 11.5px; }
.bc-rampLabel { font-size: 11.5px; color: var(--text-dim); }
.bc-ramp { display: grid; grid-template-columns: repeat(13, 1fr); gap: 3px; }
.bc-tone { position: relative; border-radius: 7px; aspect-ratio: 0.82; display: flex; align-items: flex-end; justify-content: center; padding-bottom: 3px; font-size: 9px; font-weight: 600; font-variant-numeric: tabular-nums; animation: bc-in 0.4s ease-out both; }
/* V30:色阶数字用不透明的黑 / 白——原先白 .85 / 黑 .72,tone 60(品牌蓝 #0082EB)上的数字只有 4.05:1;
   用黑还是白在渲染时按「哪一边够 4.5:1」选(见 tone 阶的 darkText) */
.bc-tone[data-dark="true"] { color: #ffffff; }
.bc-tone[data-dark="false"] { color: #000000; }
.bc-tone[data-role]::after {
  content: attr(data-role);
  position: absolute; left: 50%; top: -16px; translate: -50% 0;
  white-space: nowrap; font-size: 9.5px; font-weight: 650; color: #0b1220;
  background: #ffffff; border: 1px solid rgba(0, 0, 0, 0.18); border-radius: 999px; padding: 1px 7px;
  z-index: 1;
}
.bc-note { font-size: 11.5px; color: var(--text-dim); line-height: 1.55; margin: 0; }
.bc-panel { flex: 1; min-width: 250px; display: flex; flex-direction: column; gap: 8px; font-size: 12px; }
.bc-row {
  display: flex; align-items: center; gap: 9px; padding: 8px 10px;
  border: 1px solid rgba(0, 0, 0, 0.1); border-radius: 11px; background: #fff;
  animation: bc-in 0.4s ease-out both;
}
.bc-rowSwatch { width: 34px; height: 34px; border-radius: 9px; flex: none; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.1); }
.bc-rowMain { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.bc-rowMain b { font-size: 12px; color: rgba(0, 0, 0, 0.88); }
.bc-rowMain span { font-size: 10.5px; color: #5b6472; font-variant-numeric: tabular-nums; }
.bc-badges { display: flex; flex-direction: column; gap: 3px; align-items: flex-end; }
.bc-badge { font-size: 10px; font-weight: 650; border-radius: 999px; padding: 2px 8px; font-variant-numeric: tabular-nums; }
.bc-badge[data-ok="true"] { background: oklch(0.86 0.09 150); color: oklch(0.35 0.09 150); }
.bc-badge[data-ok="false"] { background: oklch(0.88 0.07 25); color: oklch(0.42 0.15 25); }
@keyframes bc-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
@media (max-width: 560px) {
  .bc-scene { flex-direction: column; }
  .bc-tone[data-role]::after { font-size: 8px; padding: 1px 5px; top: -14px; }
}
@media (prefers-reduced-motion: reduce) {
  .bc-brandSwatch, .bc-tone, .bc-row { animation: none; }
}
`;function f(a){const n=h(j(a.fgHex),j(a.bgHex)),i=n>=4.5,t=n>=3;return e.jsxs("div",{className:"bc-row",style:{animationDelay:`${a.delay}ms`},children:[e.jsx("span",{className:"bc-rowSwatch",style:{backgroundColor:a.bgHex,color:a.fgHex},children:"Aa"}),e.jsxs("span",{className:"bc-rowMain",children:[e.jsx("b",{children:a.title}),e.jsxs("span",{children:[a.sub," · ",a.fgLabel," on ",a.bgHex," = ",n.toFixed(2),":1"]})]}),e.jsxs("span",{className:"bc-badges",children:[e.jsxs("span",{className:"bc-badge","data-ok":i,children:[a.t("正文 AA 4.5","Body AA 4.5")," ",i?"✓":"✗"]}),e.jsxs("span",{className:"bc-badge","data-ok":t,children:[a.t("大字/UI 3","Large/UI 3")," ",t?"✓":"✗"]})]})]})}function O({entryId:a,schema:n,locale:i}){const t=T(i),d=S(a,n),g=()=>({hue:d.get("hue"),lightness:d.get("lightness"),chroma:d.get("chroma"),theme:d.get("theme")}),[$,v]=y.useState(g);y.useEffect(()=>d.subscribe(()=>{v(g())}),[d]);const{hue:o,lightness:c,chroma:s,theme:l}=$,x=F(c,s,o),b=p(x.rgb),A=l==="dark"?80:Math.round(c*100),H=p(m(A,s,o)),C=l==="dark"?p(m(20,s,o)):"#FFFFFF",N=p(m(90,s,o)),L=p(m(30,s,o));return e.jsxs(R,{entryId:a,schema:n,children:[e.jsxs("div",{className:"bc-scene",role:"group",tabIndex:0,"aria-label":t("品牌色场景(可滚动) Brand scene","Brand scene (scrollable)"),children:[e.jsxs("div",{className:"bc-main",children:[e.jsxs("div",{className:"bc-brand",children:[e.jsx("span",{className:"bc-brandSwatch",style:{backgroundColor:x.clipped?b:`oklch(${c} ${s} ${o})`}}),e.jsxs("span",{className:"bc-brandMeta",children:[e.jsx("b",{children:t(`品牌种子 Brand seed · oklch(${c.toFixed(2)} ${s.toFixed(2)} ${o}°)`,`Brand seed · oklch(${c.toFixed(2)} ${s.toFixed(2)} ${o}°)`)}),e.jsxs("span",{children:["sRGB ≈ ",b,x.clipped?t(" · 越 sRGB 域,按浏览器现状裁剪(调研 06§2)"," · clipped to sRGB by the browser"):""," · ",t("tone 读数 ≈ ","tone ≈ "),Math.round(c*100)]})]})]}),e.jsx("span",{className:"bc-rampLabel",children:t("Tone 阶(13 档,固定 H/C 只变 tone;角标为语义角色位)Tone ramp (13 steps, fixed H/C)","Tone ramp (13 steps, fixed H/C; badges mark semantic roles)")}),e.jsx("div",{className:"bc-ramp",role:"img","aria-label":t(`品牌色 ${o}° 色相的 13 档 tone 阶`,`13-step tone ramp at hue ${o}°`),children:E.map((r,M)=>{const u=m(r,s,o),k=h(u,[0,0,0]),w=h(u,[1,1,1]),z=k>=4.5?!0:w>=4.5?!1:k>=w,B=l==="dark"&&r===80?"accent·dark":l==="light"&&Math.abs(r-c*100)<5?"accent":r===90?"container":void 0;return e.jsx("span",{className:"bc-tone","data-dark":!z,"data-role":B,title:`tone ${r}`,style:{backgroundColor:`oklch(${r/100} ${s} ${o})`,animationDelay:`${M*18}ms`},children:r},r)})}),e.jsx("p",{className:"bc-note",children:t("tone 数值直代 oklch L(tone=CIE L*,近似处理);13 档计数为官方(调研 06§5),逐档取值为 material-color-utilities 通行实现。角标 tone 80 = M3 暗色 accent 档位(调研 06§7)。 Tone numbers stand in for oklch L (tone = CIE L*, an approximation); 13 is the official count, the per-step values follow the common material-color-utilities layout.","Tone numbers stand in for oklch L (tone = CIE L*, an approximation); 13 is the official count, the per-step values follow the common material-color-utilities layout.")})]}),e.jsxs("div",{className:"bc-panel",children:[e.jsx(f,{t,title:l==="dark"?t("accent = tone 80 + 深字 tone 20","accent = tone 80 + dark text tone 20"):t("accent = 品牌 tone + 白字","accent = brand tone + white text"),sub:l==="dark"?t("暗色语境(机制同 M3 基线)","Dark context (mechanism of the M3 baseline)"):t("亮色语境 solid 按钮","Light context, solid button"),bgHex:H,fgHex:C,fgLabel:l==="dark"?"tone 20":"#FFFFFF",delay:0}),e.jsx(f,{t,title:t("container = tone 90 + 深字 tone 30","container = tone 90 + dark text tone 30"),sub:t("柔和容器(演示角色位)","Soft container (demo role)"),bgHex:N,fgHex:L,fgLabel:"tone 30",delay:60}),e.jsx(f,{t,title:t("品牌色本尊 + 白字","Brand color itself + white text"),sub:t(`sRGB ${b}${x.clipped?"(裁剪值)":""}`,`sRGB ${b}${x.clipped?" (clipped)":""}`),bgHex:b,fgHex:"#FFFFFF",fgLabel:"#FFFFFF",delay:120}),e.jsx("p",{className:"bc-note",children:t("判定用未舍入原值(WCAG,调研 06§17):白字只有 3.62:1 时过 3:1 大字/UI 档、不过正文 AA—— 这正是管线要逐组合复核的原因。Radix 以 APCA Lc60/90 定文本步(调研 06§8),本 demo 只跑 WCAG。","Ratios use unrounded values (WCAG, notes 06§17): white text at 3.62:1 passes the 3:1 large-text/UI bar but fails body AA — exactly why this pipeline audits every pairing. Radix sets text steps by APCA Lc60/90 (notes 06§8); this demo runs WCAG only.")})]})]}),e.jsx("style",{children:G})]})}export{O as default};
