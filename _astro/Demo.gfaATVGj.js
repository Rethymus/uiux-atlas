import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as i}from"./index.DLkBFFtG.js";import{g as D}from"./color.wuk2HjYX.js";import{D as L}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const V=`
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
`,Z={0:["a","b","c","d","e","f"],1:["b","c"],2:["a","b","g","e","d"],3:["a","b","g","c","d"],4:["f","g","b","c"],5:["a","f","g","c","d"],6:["a","f","g","e","c","d"],7:["a","b","c"],8:["a","b","c","d","e","f","g"],9:["a","b","c","d","f","g"]};function q({entryId:x,schema:h}){const o=D(x,h),d=()=>({digitCount:o.get("digitCount"),leadingZero:o.get("leadingZero"),decimalMode:o.get("decimalMode")}),[j,f]=i.useState(d);i.useEffect(()=>{const e=o.subscribe(()=>f(d()));return f(d()),e},[o]);const{digitCount:l,leadingZero:S,decimalMode:r}=j,[m,k]=i.useState(0),[N,y]=i.useState("默认态:读数 0042 · 4 位 · 轻辉光"),[u,$]=i.useState([]),b=i.useRef(0),g=i.useRef(null),E=(e,s="path")=>{b.current++,$(p=>[...p.slice(-23),{id:b.current,text:e,kind:s}])};i.useEffect(()=>{g.current?.scrollTo({top:g.current.scrollHeight})},[u]);const n=(m*137+42)%1e4,v=r==="one"?(n/10).toFixed(1):String(n),R=String(r==="one"?Math.floor(n/10):n),M=r==="one"?String(n%10):"",a=R.padStart(l,"0").slice(-l).split("");r==="one"&&a.push(".",M.slice(-1));let w=a.length-1;for(let e=0;e<a.length;e++)if(a[e]!=="0"&&a[e]!=="."){w=e;break}const z=()=>{const e=m+1,s=(e*137+42)%1e4,p=r==="one"?(s/10).toFixed(1):String(s);k(e),y(`采样 ${p} · 即时替换无补间 · ${l} 位`),E(`采样 → ${p}(f(${e}))`,"event")};return t.jsxs(L,{entryId:x,schema:h,children:[t.jsx("style",{children:V}),t.jsxs("div",{className:"sg-stage",children:[t.jsxs("div",{className:"sg-field",children:[t.jsxs("div",{className:"sg-row",role:"img","aria-label":`读数 ${v}`,children:[t.jsx("span",{className:"sg-visually-hidden",children:v}),a.map((e,s)=>{if(e===".")return t.jsx("span",{className:"sg-dpslot","aria-hidden":"true",children:t.jsx("span",{className:"sg-dp on"})},`dp${s}`);const C=S==="blank"&&e==="0"&&s<w?[]:Z[e]??[];return t.jsx("span",{className:"sg-digit","aria-hidden":"true",children:["a","b","c","d","e","f","g"].map(c=>t.jsx("span",{className:`sg-seg sg-${c}${C.includes(c)?" on":""}`},c))},`${s}-${e}`)})]}),t.jsx("button",{type:"button",className:"sg-btn",onClick:z,children:"采样下一值"})]}),t.jsxs("div",{className:"sg-panel",role:"group","aria-label":"读数条 Readouts",children:[t.jsx("p",{className:"sg-panel-title",children:"读数条 Readouts"}),t.jsx("ul",{className:"sg-log",ref:g,children:u.map(e=>t.jsx("li",{"data-kind":e.kind,children:e.text},e.id))}),t.jsx("p",{className:"sg-status",role:"status",children:N})]})]})]})}export{q as default};
