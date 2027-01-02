import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as s}from"./index.DLkBFFtG.js";import{g as z}from"./color.wuk2HjYX.js";import{D as y,d as S}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const h={short:{token:"short",ms:[50,100,150,200],guidance:{zh:"小工具类:选择控件、芯片、小面积状态变化",en:"Small utility: selection controls, chips, small state changes"},example:{4:{zh:"官方示例:选择控件 200ms + Standard easing",en:"Official example: selection controls, 200ms + Standard easing"}}},medium:{token:"medium",ms:[250,300,350,400],guidance:{zh:"中等面积转场:卡片组、面板进出",en:"Medium-area transitions: card groups, panels"},example:{4:{zh:"官方示例:FAB→Sheet 400ms",en:"Official example: FAB→Sheet at 400ms"}}},long:{token:"long",ms:[450,500,550,600],guidance:{zh:"大面积转场:全屏化容器、大面板",en:"Large-area transitions: full-screen containers, large panels"},example:{2:{zh:"官方示例:Card→全屏 500ms + Emphasized",en:"Official example: Card→fullscreen at 500ms + Emphasized"}}},XL:{token:"extra-long",ms:[700,800,900,1e3],guidance:{zh:"环境类转场:仅限无用户输入的场景(官方口径)",en:"Ambient transitions: no user input, per official guidance"},example:{}}},N=`
.mtk-scene { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 10px; padding: 14px; }
.mtk-stage {
  position: relative; flex: 1; min-height: 0; overflow: hidden;
  border: 1px solid var(--border); border-radius: 12px;
  background:
    radial-gradient(80% 100% at 20% 0%, color-mix(in srgb, var(--accent) 10%, var(--surface)), var(--surface));
  display: flex; align-items: center; justify-content: center;
}
.mtk-card {
  width: min(300px, calc(100% - 40px));
  padding: 14px 16px; border-radius: 12px;
  border: 1px solid var(--border);
  background: var(--surface);
  box-shadow: 0 6px 18px rgb(0 0 0 / 0.12);
}
.mtk-card h3 { margin: 0 0 4px; font-size: 14px; font-weight: 650; }
.mtk-card p { margin: 0; font-size: 12px; line-height: 1.55; color: var(--text-dim); }
.mtk-run {
  animation: mtk-in var(--mtk-dur, 200ms) cubic-bezier(0.2, 0, 0, 1) both;
}
@keyframes mtk-in {
  from { opacity: 0.25; transform: translateY(14px) scale(0.97); }
  to { opacity: 1; transform: none; }
}
.mtk-scene[data-reduced="true"] .mtk-run { animation: none; }
.mtk-readout { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; font-size: 12px; color: var(--text-dim); }
.mtk-chip {
  padding: 2px 10px; border-radius: 999px; border: 1px solid var(--border);
  background: var(--surface); font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-variant-numeric: tabular-nums;
}
.mtk-chip-official { border-color: color-mix(in srgb, var(--accent) 55%, var(--border)); color: var(--accent); }
.mtk-chip-warn { color: oklch(0.65 0.15 70); }
`;function A({entryId:l,schema:p,locale:f}){const r=S(f),o=z(l,p),u=()=>({tier:o.get("tier"),step:o.get("step")}),[t,g]=s.useState(u),[k,b]=s.useState(0),[x,v]=s.useState(!1);s.useEffect(()=>o.subscribe(()=>{g(u()),b(i=>i+1)}),[o]),s.useEffect(()=>{const i=window.matchMedia("(prefers-reduced-motion: reduce)"),d=()=>v(i.matches);return d(),i.addEventListener("change",d),()=>i.removeEventListener("change",d)},[]);const a=h[t.tier]??h.short,j=Math.min(Math.max(Number(t.step)-1,0),3),n=a.ms[j],m=s.useMemo(()=>`md.sys.motion.duration.${a.token}${t.step}`,[a.token,t.step]),c=a.example[Number(t.step)];return e.jsx(y,{entryId:l,schema:p,children:e.jsxs("div",{className:"mtk-scene","data-reduced":x,children:[e.jsx("div",{className:"mtk-stage",children:e.jsxs("div",{className:"mtk-card mtk-run",style:{"--mtk-dur":`${n}ms`},children:[e.jsx("h3",{children:r("采样卡片 Sample card","Sample card")}),e.jsx("p",{children:r(`入场时长 = ${m} = ${n}ms;曲线固定 Standard cubic-bezier(0.2, 0, 0, 1)。 Entrance duration follows the selected official token.`,`Entrance duration = ${m} = ${n}ms, curve fixed at Standard cubic-bezier(0.2, 0, 0, 1).`)})]},`${t.tier}-${t.step}-${k}`)}),e.jsxs("div",{className:"mtk-readout",children:[e.jsxs("span",{className:"mtk-chip",children:[m," = ",n,"ms"]}),e.jsxs("span",{className:"mtk-chip",children:["tier: ",t.tier," / step: ",t.step]}),c&&e.jsx("span",{className:"mtk-chip mtk-chip-official",children:r(`${c.zh} / ${c.en}`,c.en)}),e.jsx("span",{className:"mtk-chip",children:r(`${a.guidance.zh} / ${a.guidance.en}`,a.guidance.en)}),n>600&&e.jsx("span",{className:"mtk-chip mtk-chip-warn",children:r(">600ms:官方仅限无用户输入的环境转场 / official: ambient, no user input",">600ms: official — ambient only, no user input")}),x&&e.jsx("span",{className:"mtk-chip",children:r("reduced-motion: 直出终态 / final state rendered directly","reduced-motion: final state rendered directly")})]}),e.jsx("style",{children:N})]})})}export{A as default};
