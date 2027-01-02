import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as t}from"./index.DLkBFFtG.js";import{g as d}from"./color.wuk2HjYX.js";import{D as b,d as p}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const x=`
.demo-stage {
  --neu-bg: #e0e5ec;
  --neu-offset: 9px;
  --neu-blur: 18px;
  --neu-dark: color-mix(in srgb, var(--neu-bg) 85%, black);
}
.neu-scene {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--neu-bg);
  animation: neu-in 0.4s ease-out both;
}
/* 凸起阴影对:暗影=底色加深15%(经典 #e0e5ec→#bec3c9),亮影=纯白 #ffffff */
.neu-raised {
  box-shadow:
    var(--neu-offset) var(--neu-offset) var(--neu-blur) var(--neu-dark),
    calc(-1 * var(--neu-offset)) calc(-1 * var(--neu-offset)) var(--neu-blur) #ffffff;
}
.neu-inset {
  box-shadow:
    inset var(--neu-offset) var(--neu-offset) var(--neu-blur) var(--neu-dark),
    inset calc(-1 * var(--neu-offset)) calc(-1 * var(--neu-offset)) var(--neu-blur) #ffffff;
}
[data-mode="raised"] .neu-card { box-shadow: var(--neu-offset) var(--neu-offset) var(--neu-blur) var(--neu-dark), calc(-1 * var(--neu-offset)) calc(-1 * var(--neu-offset)) var(--neu-blur) #ffffff; }
[data-mode="inset"] .neu-card { box-shadow: inset var(--neu-offset) var(--neu-offset) var(--neu-blur) var(--neu-dark), inset calc(-1 * var(--neu-offset)) calc(-1 * var(--neu-offset)) var(--neu-blur) #ffffff; }
.neu-card {
  width: min(320px, calc(100% - 32px));
  padding: 24px;
  border-radius: 20px; /* 调研区间 16–24px */
  background: var(--neu-bg);
  color: #3a4453;
  transition: box-shadow 0.15s ease;
}
.neu-card h3 { margin: 0 0 4px; font-size: 16px; font-weight: 650; letter-spacing: 0.01em; }
.neu-hint { margin: 0 0 18px; font-size: 12px; color: #4f5a6b; } /* 浅灰底 5.5:1(V25) */
.neu-label { display: block; margin: 0 0 6px; font-size: 12px; color: #57616f; }
.neu-input {
  width: 100%;
  box-sizing: border-box;
  padding: 10px 14px;
  border: 0;
  border-radius: 12px;
  background: var(--neu-bg);
  color: #3a4453;
  font-size: 13px;
  box-shadow:
    inset calc(var(--neu-offset) * 0.7) calc(var(--neu-offset) * 0.7) calc(var(--neu-blur) * 0.7) var(--neu-dark),
    inset calc(-1 * var(--neu-offset) * 0.7) calc(-1 * var(--neu-offset) * 0.7) calc(var(--neu-blur) * 0.7) #ffffff;
  outline: none;
}
.neu-input:focus-visible { box-shadow:
    inset calc(var(--neu-offset) * 0.7) calc(var(--neu-offset) * 0.7) calc(var(--neu-blur) * 0.7) var(--neu-dark),
    inset calc(-1 * var(--neu-offset) * 0.7) calc(-1 * var(--neu-offset) * 0.7) calc(var(--neu-blur) * 0.7) #ffffff,
    0 0 0 2px #5b7db1;
}
.neu-row { display: flex; gap: 14px; align-items: center; margin-top: 18px; }
.neu-btn {
  flex: 1;
  padding: 10px 0;
  border: 0;
  border-radius: 12px;
  background: var(--neu-bg);
  color: #3a4453;
  font-size: 13px;
  cursor: pointer;
  transition: box-shadow 0.15s ease;
}
.neu-btn:active { box-shadow:
    inset var(--neu-offset) var(--neu-offset) var(--neu-blur) var(--neu-dark),
    inset calc(-1 * var(--neu-offset)) calc(-1 * var(--neu-offset)) var(--neu-blur) #ffffff; }
.neu-btn:focus-visible { outline: 2px solid #5b7db1; outline-offset: 3px; }
/* 开关:轨道常驻压入(槽位),旋钮凸起 */
.neu-toggle { margin-left: auto; }
.neu-toggle input { position: absolute; opacity: 0; width: 1px; height: 1px; }
.neu-track {
  display: block;
  width: 54px;
  height: 30px;
  border-radius: 999px;
  background: var(--neu-bg);
  box-shadow:
    inset calc(var(--neu-offset) * 0.6) calc(var(--neu-offset) * 0.6) calc(var(--neu-blur) * 0.6) var(--neu-dark),
    inset calc(-1 * var(--neu-offset) * 0.6) calc(-1 * var(--neu-offset) * 0.6) calc(var(--neu-blur) * 0.6) #ffffff;
  cursor: pointer;
}
.neu-knob {
  width: 22px;
  height: 22px;
  margin: 4px;
  border-radius: 999px;
  background: var(--neu-bg);
  box-shadow: 3px 3px 6px var(--neu-dark), -3px -3px 6px #ffffff;
  transition: translate 0.2s ease;
}
.neu-toggle input:checked + .neu-track .neu-knob { translate: 24px 0; }
.neu-toggle input:focus-visible + .neu-track { outline: 2px solid #5b7db1; outline-offset: 3px; }
@keyframes neu-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
  .neu-scene { animation: none; }
  .neu-card, .neu-btn, .neu-knob { transition: none; }
}
`;function j({entryId:r,schema:o,locale:s}){const n=p(s),a=d(r,o),[u,f]=t.useState(()=>a.get("mode")),[c,i]=t.useState(!1);return t.useEffect(()=>a.subscribe(()=>{f(a.get("mode"))}),[a]),e.jsxs(b,{entryId:r,schema:o,children:[e.jsx("div",{className:"neu-scene","data-mode":u,children:e.jsxs("div",{className:"neu-card",children:[e.jsx("h3",{children:n("软塑料面板 Soft Panel","Soft Panel")}),e.jsx("p",{className:"neu-hint",children:n("点击按钮看凸起→压入 / Click a button to see raised → inset.","Click a button to see raised → inset.")}),e.jsx("label",{className:"neu-label",htmlFor:"neu-input-field",children:n("输入槽 Input well(常驻压入)","Input well (inset by default)")}),e.jsx("input",{id:"neu-input-field",className:"neu-input",type:"text",placeholder:"Inset by default…"}),e.jsxs("div",{className:"neu-row",children:[e.jsx("button",{type:"button",className:"neu-btn",children:n("按钮 A","Button A")}),e.jsx("button",{type:"button",className:"neu-btn",children:n("按钮 B","Button B")}),e.jsxs("span",{className:"neu-toggle",children:[e.jsx("input",{id:"neu-toggle-input",type:"checkbox",checked:c,onChange:l=>i(l.target.checked)}),e.jsxs("label",{className:"neu-track",htmlFor:"neu-toggle-input",children:[e.jsx("span",{className:"neu-knob","aria-hidden":"true"}),e.jsx("span",{className:"sr-only",children:n("开关 Toggle","Toggle")})]})]})]})]})}),e.jsx("style",{children:x})]})}export{j as default};
