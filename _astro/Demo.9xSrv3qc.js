import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as i}from"./index.DLkBFFtG.js";import{g}from"./color.wuk2HjYX.js";import{D as b,d as h}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const x=`
.pf-stage { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 8px; }
.pf-row { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; justify-content: center; }
.pf-btn {
  border: 1px solid transparent; border-radius: 10px;
  padding: 11px 22px; font-size: 14px; font-weight: 600; color: #fff;
  background: linear-gradient(180deg, oklch(0.58 0.16 255), oklch(0.5 0.16 255));
  cursor: pointer; user-select: none; touch-action: manipulation;
  /* 松手回弹:120ms + Arco decelerate(调研 10§1.3);按下瞬时由 data-response 控制 */
  transition: all var(--press-release-ms, 120ms) cubic-bezier(0.4, 0.8, 0.74, 1);
}
.pf-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
/* 按压瞬时(Arco 官方 :active{transition:none} 的等价实现) */
.pf-stage[data-response="instant"] .pf-btn[data-pressed="true"] { transition: none; }
/* scale+alpha 按压对(社区常见值,未证实) */
.pf-stage[data-mode="scale"] .pf-btn[data-pressed="true"] {
  transform: scale(var(--press-scale, 0.97));
  opacity: var(--press-alpha, 0.8);
}
/* 色彩阶进:库默认语义——只换底色/明度,不动 transform(AntD 五属性/Apple 官网 :active 同族) */
.pf-stage[data-mode="color"] .pf-btn[data-pressed="true"] { filter: brightness(0.88) saturate(1.05); }
.pf-stage[data-mode="color"] .pf-btn[data-hover="true"] { filter: brightness(1.07); }
.pf-ghost {
  border: 1px solid var(--border); border-radius: 10px;
  padding: 11px 22px; font-size: 14px; color: var(--text);
  background: var(--surface); cursor: pointer; user-select: none; touch-action: manipulation;
  transition: all var(--press-release-ms, 120ms) cubic-bezier(0.4, 0.8, 0.74, 1);
}
.pf-ghost:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.pf-stage[data-response="instant"] .pf-ghost[data-pressed="true"] { transition: none; }
.pf-stage[data-mode="scale"] .pf-ghost[data-pressed="true"] {
  transform: scale(var(--press-scale, 0.97));
  opacity: var(--press-alpha, 0.8);
}
.pf-stage[data-mode="color"] .pf-ghost[data-pressed="true"] { background: color-mix(in srgb, var(--border) 55%, var(--surface)); }
.pf-readout {
  display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--text-dim);
  font-variant-numeric: tabular-nums;
}
.pf-badge {
  padding: 2px 12px; border-radius: 999px; border: 1px solid var(--border);
  background: var(--surface); color: var(--text-dim); min-width: 9.5em; text-align: center;
  transition: color 0.1s linear, border-color 0.1s linear, background-color 0.1s linear;
}
.pf-badge[data-hot="true"] { background: var(--accent); border-color: transparent; color: var(--bg); }
.pf-hint { max-width: 560px; font-size: 12px; color: var(--text-faint); line-height: 1.6; text-align: center; }
@media (prefers-reduced-motion: reduce) {
  .pf-btn, .pf-ghost, .pf-badge { transition: none; }
  .pf-stage[data-mode="scale"] .pf-btn[data-pressed="true"],
  .pf-stage[data-mode="scale"] .pf-ghost[data-pressed="true"] { transform: none; }
}
`;function N({entryId:p,schema:d,locale:m}){const s=h(m),r=g(p,d),l=()=>({pressResponse:r.get("pressResponse"),mode:r.get("mode")}),[c,u]=i.useState(l),[o,a]=i.useState("idle");i.useEffect(()=>r.subscribe(()=>{u(l())}),[r]);const f=n=>({"data-pressed":o===n?"true":"false","data-hover":o===n?"true":"false",onPointerDown:t=>{t.currentTarget.setPointerCapture?.(t.pointerId),a(n)},onPointerUp:()=>a("idle"),onPointerCancel:()=>a("idle"),onKeyDown:t=>{(t.key===" "||t.key==="Enter")&&!t.repeat&&a(n)},onKeyUp:t=>{(t.key===" "||t.key==="Enter")&&a("idle")},onBlur:()=>a("idle")});return e.jsx(b,{entryId:p,schema:d,children:e.jsxs("div",{className:"pf-stage","data-response":c.pressResponse,"data-mode":c.mode,children:[e.jsxs("div",{className:"pf-row",children:[e.jsx("button",{type:"button",className:"pf-btn",...f("primary"),children:s("主操作 Primary","Primary")}),e.jsx("button",{type:"button",className:"pf-ghost",...f("ghost"),children:s("次操作 Secondary","Secondary")})]}),e.jsxs("div",{className:"pf-readout","aria-live":"off",children:[e.jsx("span",{children:"UIControl.isHighlighted:"}),e.jsx("span",{className:"pf-badge","data-hot":o!=="idle"?"true":"false",children:o!=="idle"?s("highlighted(按下中)","highlighted"):s("normal(释放)","normal")})]}),e.jsx("p",{className:"pf-hint",children:s("按住不放观察:按下瞬时生效(0ms),松手才走 --press-release-ms 缓出——状态成对、跟手即时 / Hold to observe: the press lands instantly, only the release eases back — a paired state with instant response.","Hold to observe: the press lands instantly (0ms), only the release eases back via --press-release-ms — a paired state with instant response.")}),e.jsx("style",{children:x})]})})}export{N as default};
