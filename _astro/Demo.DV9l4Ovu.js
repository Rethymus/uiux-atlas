import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as s}from"./index.DLkBFFtG.js";import{g as j}from"./color.wuk2HjYX.js";import{D as w}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const u={1:{zh:"Selection 语义:取值变化的单短脉冲(HIG)",en:"Selection: one short pulse on value changes (HIG)"},2:{zh:"Notification success 语义:两段脉冲(HIG)",en:"Notification success: two pulses (HIG)"},4:{zh:"Notification error 语义:四段脉冲(HIG)",en:"Notification error: four pulses (HIG)"}},S=`
.hb-scene { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 12px; padding: 14px; }
.hb-stage {
  position: relative; flex: 1; min-height: 0;
  border: 1px solid var(--border); border-radius: 12px;
  background: color-mix(in srgb, var(--accent) 5%, var(--surface));
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px;
}
.hb-play {
  border: 0; border-radius: 12px; padding: 10px 26px;
  font-size: 14px; font-weight: 600; cursor: pointer;
  background: color-mix(in srgb, var(--accent) 60%, black); color: #fff; /* 压暗到白字 ≥ 5.5:1(V25) */
}
.hb-play:active { transform: translateY(1px); }
.hb-cancel {
  border: 1px solid var(--border); border-radius: 999px; padding: 5px 14px;
  font-size: 12px; cursor: pointer; background: var(--surface); color: inherit;
}
.hb-track { display: flex; align-items: center; gap: 3px; height: 34px; }
.hb-seg { height: 100%; border-radius: 4px; }
.hb-seg-on { background: color-mix(in srgb, var(--accent) 75%, transparent); }
.hb-seg-off { background: color-mix(in srgb, var(--border) 70%, transparent); }
.hb-dot { width: 12px; height: 12px; border-radius: 999px; background: color-mix(in srgb, var(--accent) 70%, transparent); }
.hb-scene[data-firing="true"] .hb-dot { animation: hb-beat var(--hb-total, 400ms) linear both; }
@keyframes hb-beat {
  0% { transform: scale(1); opacity: 0.5; }
  4% { transform: scale(1.9); opacity: 1; }
  9% { transform: scale(1); opacity: 0.55; }
  100% { transform: scale(1); opacity: 0.5; }
}
/* reduced-motion:节拍保留、缩放去掉。全局规则会把时长压到 0.01ms,动画直接落到末帧(圆点毫无变化),
   「没振动也能看见」的视觉退路就没了——这里把时长按回模式总长(!important 压过全局规则),关键帧只动透明度与颜色 */
@media (prefers-reduced-motion: reduce) {
  .hb-scene[data-firing="true"] .hb-dot {
    animation-name: hb-beat-rm;
    animation-duration: var(--hb-total, 400ms) !important;
  }
}
@keyframes hb-beat-rm {
  0% { opacity: 0.5; background: color-mix(in srgb, var(--accent) 70%, transparent); }
  4% { opacity: 1; background: color-mix(in srgb, var(--accent) 70%, white); }
  9% { opacity: 0.55; background: color-mix(in srgb, var(--accent) 70%, transparent); }
  100% { opacity: 0.5; }
}
.hb-readout { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; font-size: 12px; color: var(--text-dim); }
.hb-chip {
  padding: 2px 10px; border-radius: 999px; border: 1px solid var(--border);
  background: var(--surface); font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-variant-numeric: tabular-nums;
}
.hb-chip-ok { border-color: color-mix(in srgb, var(--accent) 55%, var(--border)); color: var(--accent); }
.hb-chip-warn { color: var(--warn); } /* 站内警告 token 两套主题都达标(V25) */
.hb-chip-note { max-width: 100%; white-space: normal; line-height: 1.5; font-family: inherit; }
`;function $({entryId:h,schema:b}){const n=j(h,b),d=()=>({pulses:n.get("pulses"),on:n.get("on"),off:n.get("off")}),[t,f]=s.useState(d),[i,x]=s.useState(null),[g,c]=s.useState(!1),[v,y]=s.useState(0);s.useEffect(()=>n.subscribe(()=>{f(d())}),[n]),s.useEffect(()=>{x(typeof navigator<"u"&&typeof navigator.vibrate=="function")},[]);const p=Number(t.pulses),o=[];for(let a=0;a<p;a++)o.push(t.on),a<p-1&&o.push(t.off);const l=o.reduce((a,r)=>a+r,0),m=u[t.pulses]??u[2],k=()=>{c(!1),y(a=>a+1),i&&navigator.vibrate(o),requestAnimationFrame(()=>c(!0)),window.setTimeout(()=>c(!1),l)},N=()=>{i&&navigator.vibrate(0),c(!1)};return e.jsx(w,{entryId:h,schema:b,children:e.jsxs("div",{className:"hb-scene","data-firing":g,style:{"--hb-total":`${l}ms`},children:[e.jsxs("div",{className:"hb-stage",children:[e.jsx("div",{className:"hb-track","aria-hidden":"true",children:o.map((a,r)=>e.jsx("div",{className:`hb-seg ${r%2===0?"hb-seg-on":"hb-seg-off"}`,style:{width:`${Math.max(10,Math.round(a/l*190))}px`},title:`${r%2===0?"vibrate":"pause"} ${a}ms`},r))}),e.jsx("div",{className:"hb-track","aria-hidden":"true",children:Array.from({length:p},(a,r)=>e.jsx("span",{className:"hb-dot",style:{animationDelay:`${r*(t.on+t.off)}ms`}},r))}),e.jsx("button",{type:"button",className:"hb-play",onClick:k,children:"播放振动 Play haptic"}),e.jsx("button",{type:"button",className:"hb-cancel",onClick:N,children:"取消 vibrate(0)"})]}),e.jsxs("div",{className:"hb-readout",children:[e.jsxs("span",{className:"hb-chip",children:["pattern = [",o.join(", "),"]"]}),e.jsxs("span",{className:"hb-chip",children:["total ",l,"ms"]}),e.jsxs("span",{className:"hb-chip hb-chip-ok",children:[m.zh," / ",m.en]}),i===!0&&e.jsx("span",{className:"hb-chip hb-chip-warn",children:"navigator.vibrate 可用;桌面/静音/勿扰下可能无感(MDN)/ API present, but desktops/muted modes may stay silent"}),i===!1&&e.jsx("span",{className:"hb-chip hb-chip-warn",children:"本环境无 navigator.vibrate(iOS Safari 等)——仅视觉脉冲示意 / no navigator.vibrate here (iOS Safari etc.) — visual pulse only"}),e.jsx("span",{className:"hb-chip hb-chip-note",children:"on/off 毫秒值为演示值(官方未给);需 sticky user activation(按钮即手势)/ on/off ms are demo values (none official); sticky user activation required (the button is the gesture)"})]}),e.jsx("style",{children:S})]},v)})}export{$ as default};
