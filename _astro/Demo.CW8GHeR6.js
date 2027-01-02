import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as i}from"./index.DLkBFFtG.js";import{g as V}from"./color.wuk2HjYX.js";import{D as Z,d as F}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const P=`
.sg-stage { position: absolute; inset: 0; display: flex; flex-wrap: wrap; gap: 12px; padding: 14px 16px; }
.sg-field { position: relative; flex: 1 1 340px; min-height: 360px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; border: 1px solid var(--border); border-radius: 12px; background: var(--bg); overflow: hidden; }
.sg-row { display: flex; gap: 10px; align-items: flex-end; }
.sg-digit { position: relative; width: 34px; height: 60px; }
.sg-dpslot { position: relative; width: 14px; height: 60px; }
.sg-seg { position: absolute; background: color-mix(in srgb, var(--accent) 9%, transparent); border-radius: 3px; }
.sg-seg.on { background: var(--accent); box-shadow: 0 0 12px color-mix(in srgb, var(--accent) calc(var(--sg-glow, 0.4) * 100%), transparent); }
.sg-a { left: 5px; right: 5px; top: 0; height: 7px; }
.sg-b { right: 0; top: 5px; height: 22px; width: 7px; }
.sg-c { right: 0; bottom: 5px; height: 22px; width: 7px; }
.sg-d { left: 5px; right: 5px; bottom: 0; height: 7px; }
.sg-e { left: 0; bottom: 5px; height: 22px; width: 7px; }
.sg-f { left: 0; top: 5px; height: 22px; width: 7px; }
.sg-g { left: 5px; right: 5px; top: 26px; height: 7px; }
.sg-dp { position: absolute; right: 2px; bottom: 2px; width: 7px; height: 7px; border-radius: 50%; background: color-mix(in srgb, var(--accent) 9%, transparent); }
.sg-dp.on { background: var(--accent); box-shadow: 0 0 10px color-mix(in srgb, var(--accent) calc(var(--sg-glow, 0.4) * 100%), transparent); }
.sg-btn { min-height: 44px; min-width: 128px; padding: 0 18px; border: 1px solid var(--border-strong); border-radius: 8px; background: var(--bg-raised); color: var(--text); font-size: 13px; cursor: pointer; }
.sg-btn:hover { border-color: var(--accent); }
.sg-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.sg-visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.sg-panel { flex: 0 0 300px; min-height: 360px; display: flex; flex-direction: column; gap: 8px; border: 1px solid var(--border); border-radius: 12px; background: var(--bg-raised); padding: 12px 14px; overflow: hidden; }
.sg-panel-title { margin: 0; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-mute); }
.sg-log { margin: 0; padding: 0; list-style: none; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 4px; }
.sg-log li { font-size: 12px; line-height: 1.5; color: var(--text-soft); font-variant-numeric: tabular-nums; }
.sg-log li[data-kind="event"] { color: var(--accent); }
.sg-status { margin: 0; font-size: 12px; color: var(--text); border-top: 1px solid var(--border); padding-top: 8px; }
/* V27 窄屏档:舞台改文档流随内容长高——单栏档舞台只有 320 高,场地 / 读数面板 360px 的保底高度伸到台外,底部的操作行 / 日志被舞台裁掉
   (components/result-page 768 / 900 档操作按钮整行掉到台外,截图目检才发现);手机档场地(340)与面板(300)并排放不下,面板折到场地下方,
   不超出舞台宽、高度钉住(日志在面板内滚动) */
@media (max-width: 900px) {
  .sg-stage { position: static; width: 100%; }
}
@media (max-width: 640px) {
  .sg-panel { max-width: 100%; height: 240px; min-height: 0; }
}
/* V27 补:768 档(场地内容区 654px)里场地 340 + 面板 300 + 间距 12 + 边框 4 = 656,差 2px 就折行、读数面板孤零零落在场地下方;
   场地基准宽度收到 300px,768 / 900 两档并排放得下(更窄时照旧折行) */
@media (max-width: 900px) {
  .sg-field { flex-basis: 300px; }
}
/* V27 补:这条的场景也自带 16px 左右内边距——768 档场景内容区只有 604px,场地 300 + 面板 300 + 间距 12 = 612,差 8px 折行、读数面板孤零零落在
   场地下方(上一轮把缩略联系表看成了并排,成品原尺寸截图才看出来);内边距收到 8px(620px)并排放得下。场地的 flex-grow 给 999、面板给 1:
   并排时空余几乎全归场地(面板仍是 300),真放不下折行时面板独占一行、撑满行宽;面板最小高度 240(并排时仍随场地拉到同高) */
@media (max-width: 900px) {
  .sg-stage { padding-inline: 8px; }
  .sg-field { flex-grow: 999; }
  .sg-panel { flex-grow: 1; min-height: 240px; }
}
`,T={0:["a","b","c","d","e","f"],1:["b","c"],2:["a","b","g","e","d"],3:["a","b","g","c","d"],4:["f","g","b","c"],5:["a","f","g","c","d"],6:["a","f","g","e","c","d"],7:["a","b","c"],8:["a","b","c","d","e","f","g"],9:["a","b","c","d","f","g"]};function K({entryId:m,schema:f,locale:j}){const a=F(j),n=V(m,f),g=()=>({digitCount:n.get("digitCount"),leadingZero:n.get("leadingZero"),decimalMode:n.get("decimalMode")}),[$,u]=i.useState(g);i.useEffect(()=>{const e=n.subscribe(()=>u(g()));return u(g()),e},[n]);const{digitCount:l,leadingZero:k,decimalMode:p}=$,[b,N]=i.useState(0),[y,R]=i.useState(()=>a("默认态:读数 0042 · 4 位 · 轻辉光","Default: reading 0042 · 4 digits · soft glow")),[v,E]=i.useState([]),w=i.useRef(0),c=i.useRef(null),M=(e,s="path")=>{w.current++,E(o=>[...o.slice(-23),{id:w.current,text:e,kind:s}])};i.useEffect(()=>{c.current?.scrollTo({top:c.current.scrollHeight})},[v]);const d=(b*137+42)%1e4,x=p==="one"?(d/10).toFixed(1):String(d),z=String(p==="one"?Math.floor(d/10):d),C=p==="one"?String(d%10):"",r=z.padStart(l,"0").slice(-l).split("");p==="one"&&r.push(".",C.slice(-1));let S=r.length-1;for(let e=0;e<r.length;e++)if(r[e]!=="0"&&r[e]!=="."){S=e;break}const D=()=>{const e=b+1,s=(e*137+42)%1e4,o=p==="one"?(s/10).toFixed(1):String(s);N(e),R(a(`采样 ${o} · 即时替换无补间 · ${l} 位`,`Sampled ${o} · instant swap, no tween · ${l} digits`)),M(a(`采样 → ${o}(f(${e}))`,`Sample → ${o} (f(${e}))`),"event")};return t.jsxs(Z,{entryId:m,schema:f,children:[t.jsx("style",{children:P}),t.jsxs("div",{className:"sg-stage",children:[t.jsxs("div",{className:"sg-field",children:[t.jsxs("div",{className:"sg-row",role:"img","aria-label":a(`读数 ${x}`,`Reading ${x}`),children:[t.jsx("span",{className:"sg-visually-hidden",children:x}),r.map((e,s)=>{if(e===".")return t.jsx("span",{className:"sg-dpslot","aria-hidden":"true",children:t.jsx("span",{className:"sg-dp on"})},`dp${s}`);const L=k==="blank"&&e==="0"&&s<S?[]:T[e]??[];return t.jsx("span",{className:"sg-digit","aria-hidden":"true",children:["a","b","c","d","e","f","g"].map(h=>t.jsx("span",{className:`sg-seg sg-${h}${L.includes(h)?" on":""}`},h))},`${s}-${e}`)})]}),t.jsx("button",{type:"button",className:"sg-btn",onClick:D,children:a("采样下一值","Sample next value")})]}),t.jsxs("div",{className:"sg-panel",role:"group","aria-label":a("读数条 Readouts","Readouts"),children:[t.jsx("p",{className:"sg-panel-title",children:a("读数条 Readouts","Readouts")}),t.jsx("ul",{className:"sg-log",ref:c,children:v.map(e=>t.jsx("li",{"data-kind":e.kind,children:e.text},e.id))}),t.jsx("p",{className:"sg-status",role:"status",children:y})]})]})]})}export{K as default};
