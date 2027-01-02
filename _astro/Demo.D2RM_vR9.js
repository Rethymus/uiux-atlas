import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as i}from"./index.DLkBFFtG.js";import{g as w}from"./color.wuk2HjYX.js";import{D as $,d as z}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const f={1:{zh:"Selection 语义:取值变化的单短脉冲(HIG)",en:"Selection: one short pulse on value changes (HIG)"},2:{zh:"Notification success 语义:两段脉冲(HIG)",en:"Notification success: two pulses (HIG)"},4:{zh:"Notification error 语义:四段脉冲(HIG)",en:"Notification error: four pulses (HIG)"}},E=`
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
`;function A({entryId:b,schema:u,locale:g}){const r=z(g),n=w(b,u),m=()=>({pulses:n.get("pulses"),on:n.get("on"),off:n.get("off")}),[o,x]=i.useState(m),[c,v]=i.useState(null),[y,l]=i.useState(!1),[k,N]=i.useState(0);i.useEffect(()=>n.subscribe(()=>{x(m())}),[n]),i.useEffect(()=>{v(typeof navigator<"u"&&typeof navigator.vibrate=="function")},[]);const h=Number(o.pulses),s=[];for(let a=0;a<h;a++)s.push(o.on),a<h-1&&s.push(o.off);const p=s.reduce((a,t)=>a+t,0),d=f[o.pulses]??f[2],j=()=>{l(!1),N(a=>a+1),c&&navigator.vibrate(s),requestAnimationFrame(()=>l(!0)),window.setTimeout(()=>l(!1),p)},S=()=>{c&&navigator.vibrate(0),l(!1)};return e.jsx($,{entryId:b,schema:u,children:e.jsxs("div",{className:"hb-scene","data-firing":y,style:{"--hb-total":`${p}ms`},children:[e.jsxs("div",{className:"hb-stage",children:[e.jsx("div",{className:"hb-track","aria-hidden":"true",children:s.map((a,t)=>e.jsx("div",{className:`hb-seg ${t%2===0?"hb-seg-on":"hb-seg-off"}`,style:{width:`${Math.max(10,Math.round(a/p*190))}px`},title:`${t%2===0?"vibrate":"pause"} ${a}ms`},t))}),e.jsx("div",{className:"hb-track","aria-hidden":"true",children:Array.from({length:h},(a,t)=>e.jsx("span",{className:"hb-dot",style:{animationDelay:`${t*(o.on+o.off)}ms`}},t))}),e.jsx("button",{type:"button",className:"hb-play",onClick:j,children:r("播放振动 Play haptic","Play haptic")}),e.jsx("button",{type:"button",className:"hb-cancel",onClick:S,children:r("取消 vibrate(0)","Cancel vibrate(0)")})]}),e.jsxs("div",{className:"hb-readout",children:[e.jsxs("span",{className:"hb-chip",children:["pattern = [",s.join(", "),"]"]}),e.jsxs("span",{className:"hb-chip",children:["total ",p,"ms"]}),e.jsx("span",{className:"hb-chip hb-chip-ok",children:r(`${d.zh} / ${d.en}`,d.en)}),c===!0&&e.jsx("span",{className:"hb-chip hb-chip-warn",children:r("navigator.vibrate 可用;桌面/静音/勿扰下可能无感(MDN)/ API present, but desktops/muted modes may stay silent","navigator.vibrate present, but desktops/muted modes may stay silent (MDN)")}),c===!1&&e.jsx("span",{className:"hb-chip hb-chip-warn",children:r("本环境无 navigator.vibrate(iOS Safari 等)——仅视觉脉冲示意 / no navigator.vibrate here (iOS Safari etc.) — visual pulse only","No navigator.vibrate here (iOS Safari etc.) — visual pulse only")}),e.jsx("span",{className:"hb-chip hb-chip-note",children:r("on/off 毫秒值为演示值(官方未给);需 sticky user activation(按钮即手势)/ on/off ms are demo values (none official); sticky user activation required (the button is the gesture)","on/off ms are demo values (none official); sticky user activation required (the button is the gesture)")})]}),e.jsx("style",{children:E})]},k)})}export{A as default};
