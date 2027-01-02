import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as d}from"./index.DLkBFFtG.js";import{g as h}from"./color.wuk2HjYX.js";import{D as x,d as b}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const k=`
.demo-stage {
  --gc-mouth: 24deg;
}
.gc-field { position: absolute; inset: 0; }
.gc-list {
  position: absolute;
  left: 12px;
  top: 52px; /* V26:让开左上铭牌 */
  width: min(220px, 46%);
  display: grid;
  gap: 4px;
}
.gc-title { font-size: 11px; opacity: 0.65; margin: 0 0 2px; }
.gc-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  font-size: 12.5px;
  color: var(--text);
  cursor: pointer;
  text-align: left;
}
.gc-ico {
  width: 18px;
  height: 18px;
  flex: none;
  border-radius: 4px;
  background: oklch(0.55 0 0 / 0.35);
}
/* 相似线索:双通道(颜色+形状) */
.gc-row[data-marked="true"] .gc-ico {
  border-radius: 50%;
  background: oklch(0.6 0.15 250);
}
.gc-row[data-marked="true"][data-cue="color"] { color: light-dark(var(--accent-strong), var(--accent)); }
.gc-row[data-marked="true"][data-cue="shape"] { color: oklch(0.32 0.03 250); }
.gc-row[data-marked="true"][data-cue="color"] .gc-ico { border-radius: 4px; background: oklch(0.6 0.15 250); }
.gc-row[data-marked="true"][data-cue="shape"] .gc-ico { border-radius: 50%; background: oklch(0.45 0 0 / 0.55); }
.gc-row:hover { background: oklch(0.5 0 0 / 0.08); }
.gc-caption { font-size: 11px; color: var(--text-dim); margin: 4px 0 0; }

.gc-closure {
  position: absolute;
  right: min(24px, 12%);
  top: 50%;
  translate: 0 -50%;
  width: 150px;
  aspect-ratio: 1;
}
.gc-pac {
  position: absolute;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  /* 缺口朝向中心:每个盘旋转一个方位角 */
  background: conic-gradient(from var(--gc-rot, 0deg), transparent var(--gc-mouth), oklch(0.45 0.05 260) var(--gc-mouth));
}
.gc-pac[data-pos="tl"] { left: 0; top: 0; --gc-rot: 135deg; }
.gc-pac[data-pos="tr"] { right: 0; top: 0; --gc-rot: 225deg; }
.gc-pac[data-pos="bl"] { left: 0; bottom: 0; --gc-rot: 45deg; }
.gc-pac[data-pos="br"] { right: 0; bottom: 0; --gc-rot: 315deg; }
.gc-illusory {
  position: absolute;
  inset: 30px;
  border: 0;
  pointer-events: none;
}
.gc-verdict {
  position: absolute;
  right: 12px;
  bottom: 12px;
  font-size: 11px;
  opacity: 0.7;
}
.gc-verdict[data-ok="false"] { color: oklch(0.55 0.19 25); opacity: 1; }
@media (max-width: 480px) {
  .gc-list { width: calc(100% - 24px); top: 52px; }
  .gc-closure { position: relative; margin: 16px auto 0; top: auto; translate: none; right: auto; display: block; }
}
`;function N({entryId:l,schema:p,locale:g}){const e=b(g),o=h(l,p),[n,u]=d.useState(()=>o.get("cue")),[r,m]=d.useState(()=>o.get("marked"));d.useEffect(()=>o.subscribe(()=>{u(o.get("cue")),m(o.get("marked"))}),[o]);const a=o.get("mouth"),s=a<=60;return t.jsx(x,{entryId:l,schema:p,children:t.jsxs("div",{className:"gc-field",children:[t.jsxs("div",{className:"gc-list",children:[t.jsx("p",{className:"gc-title",children:e(`相似 pane · 前 ${r} 行同类(可点击)`,`Similar pane · first ${r} rows of a kind (clickable)`)}),[0,1,2,3,4,5].map(c=>{const i=c<r;return t.jsxs("button",{type:"button",className:"gc-row","data-marked":i,"data-cue":n,tabIndex:i?0:-1,"aria-disabled":!i,children:[t.jsx("span",{className:"gc-ico","aria-hidden":"true"}),e(`条目 ${c+1} Item`,`Item ${c+1}`)]},c)}),t.jsx("p",{className:"gc-caption",children:n==="color"?e("color 线索:颜色+图标色 双通道","color cue: color + icon tint, a two-channel signal"):e("shape 线索:圆角→圆形 图标形状差","shape cue: rounded → circle, icon shape differs")})]}),t.jsxs("div",{className:"gc-closure",role:"img","aria-label":s?e(`闭合演示:四个缺口 ${a} 度的圆盘,可感知中间的正方形`,`Closure demo: four discs with ${a}° mouths; the central square is perceptible`):e(`闭合演示:四个缺口 ${a} 度的圆盘,补全已崩解`,`Closure demo: four discs with ${a}° mouths; closure has collapsed`),children:[t.jsx("span",{className:"gc-pac","data-pos":"tl",style:{"--gc-mouth":`${a}deg`}}),t.jsx("span",{className:"gc-pac","data-pos":"tr",style:{"--gc-mouth":`${a}deg`}}),t.jsx("span",{className:"gc-pac","data-pos":"bl",style:{"--gc-mouth":`${a}deg`}}),t.jsx("span",{className:"gc-pac","data-pos":"br",style:{"--gc-mouth":`${a}deg`}}),t.jsx("span",{className:"gc-illusory","aria-hidden":"true"})]}),t.jsx("p",{className:"gc-verdict","data-ok":s,children:s?e(`缺口 ${a}° → 大脑自动补全正方形(闭合)`,`${a}° mouth → the brain completes the square (closure)`):e(`缺口 ${a}° ≥ 60° → 闭合崩解,只见四个缺角圆`,`${a}° mouth ≥ 60° → closure collapses; only four notched discs remain`)}),t.jsx("style",{children:k})]})})}export{N as default};
