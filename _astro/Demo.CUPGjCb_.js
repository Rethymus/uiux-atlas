import{j as e}from"./jsx-runtime.D_zvdyIk.js";import{r as a}from"./index.DLkBFFtG.js";import{m as z}from"./react.B-ZMyTXB.js";import{g as D}from"./color.wuk2HjYX.js";import{D as I,d as T}from"./DemoStage.Dx5wmvI7.js";import{u as G}from"./use-reduced-motion.p3D3Z0_d.js";import{u as q,a as C}from"./index.D2pAevM6.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const p=500,E=24,c=E/(2*Math.sqrt(p)),R=Math.sqrt(p)*Math.sqrt(1-c*c),A=c*Math.sqrt(p),h=.1;function X(d,o){const i=Math.max(2,Math.ceil(Math.log(20)/(o*h))),s=i*h*1e3,r=["0% { transform: translateX(0); }"];for(let n=0;n<i;n++){const t=(n+.5)*h,m=(n+.5)/i*100,l=d*Math.exp(-o*t),x=n%2===0?-1:1;r.push(`${m.toFixed(1)}% { transform: translateX(${(x*l).toFixed(2)}px); }`)}return r.push("100% { transform: translateX(0); }"),{keyframes:`@keyframes sd-shake { ${r.join(" ")} }`,beats:i,totalMs:s}}const B=`
.sd-stage { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: center; gap: 8px; padding: 6px 6px; }
.sd-form { display: flex; gap: 8px; align-items: center; justify-content: center; }
.sd-input {
  width: min(220px, 46%); padding: 8px 12px; font-size: 13px; color: var(--text);
  background: var(--surface); border: 1px solid var(--border); border-radius: 9px;
}
.sd-input:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.sd-submit {
  border: 0; border-radius: 9px; padding: 8px 18px; font-size: 13px; font-weight: 600;
  color: #fff; cursor: pointer;
  background: linear-gradient(180deg, oklch(0.58 0.16 255), oklch(0.5 0.16 255));
}
.sd-submit:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.sd-msg { min-height: 16px; text-align: center; font-size: 12px; color: var(--text-faint); }
.sd-msg[data-kind="error"] { color: oklch(0.62 0.2 25); }
.sd-msg[data-kind="ok"] { color: oklch(0.6 0.14 150); }
.sd-lane-label { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--text-dim); }
.sd-tag { padding: 1px 9px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); font-variant-numeric: tabular-nums; }
.sd-field {
  width: min(260px, 58%); height: 40px; border-radius: 9px; margin: 0 auto;
  border: 1.5px solid var(--border); background: var(--surface);
  display: flex; align-items: center; padding: 0 12px; font-size: 12px; color: var(--text-faint);
}
.sd-field[data-error="true"] { border-color: oklch(0.62 0.2 25); }
.sd-field[data-shake="true"] { animation: sd-shake var(--sd-total, 500ms) ease-in-out both; }
.sd-hint { max-width: 580px; font-size: 12px; color: var(--text-faint); line-height: 1.6; text-align: center; }
/* V27 窄屏档:场景改文档流,舞台随内容长高;轨道标签行/表单允许换行,错误框占满可用宽 */
@media (max-width: 900px) {
  .sd-stage { position: static; width: 100%; padding: 12px; }
  .sd-lane-label { flex-wrap: wrap; }
  .sd-form { flex-wrap: wrap; }
  .sd-field { width: min(260px, 100%); }
}
@media (prefers-reduced-motion: reduce) {
  .sd-field[data-shake="true"] { animation: none; }
}
`;function U({entryId:d,schema:o,locale:i}){const s=T(i),r=D(d,o),n=()=>({amp:r.get("amp"),lambda:r.get("lambda")}),[t,m]=a.useState(n),[l,x]=a.useState(0),[g,k]=a.useState({text:s("密码少于 4 位触发错误抖动 / a password under 4 chars triggers the shake","A password under 4 chars triggers the shake"),kind:"idle"}),[b,y]=a.useState(!1),v=a.useRef(null),F=G()===!0;a.useEffect(()=>r.subscribe(()=>{m(n())}),[r]);const{keyframes:P,beats:u,totalMs:j}=a.useMemo(()=>X(t.amp,t.lambda),[t.amp,t.lambda]),N=q(0),f=a.useRef(null);a.useEffect(()=>()=>{f.current?.stop()},[]);const S=()=>({type:"spring",stiffness:p,damping:E,velocity:-t.amp*R}),w=a.useRef(S);w.current=S;const M=()=>{(v.current?.value??"").trim().length<4?(y(!0),k({text:s("密码太短 · 抖动提示错误 / too short · shake signals the error","Too short · the shake signals the error"),kind:"error"}),F||(x(_=>_+1),f.current?.stop(),f.current=C(N,0,w.current()))):(y(!1),k({text:s("通过 · 无抖动 / accepted · no shake","Accepted · no shake"),kind:"ok"}))};return e.jsx(I,{entryId:d,schema:o,children:e.jsxs("div",{className:"sd-stage",children:[e.jsxs("div",{className:"sd-form",children:[e.jsx("input",{ref:v,className:"sd-input",type:"password",placeholder:s("密码 password","Password"),"aria-label":s("密码 password(4 位以上通过)","Password (4+ chars to pass)"),onKeyDown:$=>{$.key==="Enter"&&M()}}),e.jsx("button",{type:"button",className:"sd-submit",onClick:M,children:s("登录 Sign in","Sign in")})]}),e.jsx("div",{className:"sd-msg","data-kind":g.kind,role:"status",children:g.text}),e.jsxs("div",{className:"sd-lane-label",children:[e.jsx("span",{children:s("CSS keyframes(衰减版)","CSS keyframes (decaying)")}),e.jsxs("span",{className:"sd-tag",children:["A ",t.amp,"px"]}),e.jsxs("span",{className:"sd-tag",children:["λ ",t.lambda,"s⁻¹"]}),e.jsx("span",{className:"sd-tag",children:s(`${u} 拍 / ${j.toFixed(0)}ms`,`${u} beats / ${j.toFixed(0)}ms`)})]}),e.jsx("div",{className:"sd-field","data-error":b?"true":"false","data-shake":l>0?"true":"false","aria-hidden":"true",children:s("●●●●●●●● 水平抖动 horizontal shake","●●●●●●●● horizontal shake")},`kf-${l}-${u}-${t.amp}`),e.jsxs("div",{className:"sd-lane-label",children:[e.jsx("span",{children:s("弹簧速度注入(Motion velocity)","Spring velocity injection (Motion velocity)")}),e.jsx("span",{className:"sd-tag",children:"stiffness 500 / damping 24"}),e.jsxs("span",{className:"sd-tag",children:["ζ ",c.toFixed(3)]}),e.jsx("span",{className:"sd-tag",children:s(`λ≈${A.toFixed(1)}s⁻¹(固定)`,`λ≈${A.toFixed(1)}s⁻¹ (fixed)`)}),e.jsxs("span",{className:"sd-tag",children:["v₀ −",(t.amp*R).toFixed(0)]})]}),e.jsx("div",{className:"sd-field","data-error":b?"true":"false","aria-hidden":"true",children:e.jsx(z.div,{style:{x:N,display:"inline-block"},children:s("⌁ 速度注入 → 指数衰减 oscillation","⌁ velocity injection → exponential decay")})}),e.jsx("p",{className:"sd-hint",children:s("上轨按 x(t)=A·e^(−λt)·sin(ω_d t) 采样成衰减 keyframes(animate.css 的 ±10px 等幅版是它的不衰减特例); 下轨给欠阻尼弹簧注入初速度,让物理自己衰减——中断/连按天然连续。 两条轨参数体系不同:上轨 A/λ 可调,下轨由 500/24 定档 / Top lane samples the decaying keyframes from x(t)=A·e^(−λt)·sin(ω_d t); bottom lane injects velocity into an underdamped spring and lets physics decay it.","Top lane samples x(t)=A·e^(−λt)·sin(ω_d t) into decaying keyframes (animate.css's ±10px constant-amplitude version is its non-decaying special case); bottom lane injects velocity into an underdamped spring and lets physics decay it — interruptions and rapid retries continue naturally.")}),e.jsx("style",{children:`${P}
${B}`})]})})}export{U as default};
