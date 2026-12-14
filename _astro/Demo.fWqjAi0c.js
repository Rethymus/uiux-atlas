import{j as t}from"./jsx-runtime.D_zvdyIk.js";import{r as o}from"./index.DLkBFFtG.js";import{g as D}from"./shareLink.qrLZzbKf.js";import{D as L}from"./DemoStage.Dl2Mfz60.js";const Z=`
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
`,F={0:["a","b","c","d","e","f"],1:["b","c"],2:["a","b","g","e","d"],3:["a","b","g","c","d"],4:["f","g","b","c"],5:["a","f","g","c","d"],6:["a","f","g","e","c","d"],7:["a","b","c"],8:["a","b","c","d","e","f","g"],9:["a","b","c","d","f","g"]};function _({entryId:x,schema:h}){const r=D(x,h),l=()=>({digitCount:r.get("digitCount"),leadingZero:r.get("leadingZero"),decimalMode:r.get("decimalMode")}),[j,u]=o.useState(l);o.useEffect(()=>{const e=r.subscribe(()=>u(l()));return u(l()),e},[r]);const{digitCount:p,leadingZero:S,decimalMode:a}=j,[f,k]=o.useState(0),[N,y]=o.useState("默认态:读数 0042 · 4 位 · 轻辉光"),[b,$]=o.useState([]),m=o.useRef(0),g=o.useRef(null),E=(e,s="path")=>{m.current++,$(d=>[...d.slice(-23),{id:m.current,text:e,kind:s}])};o.useEffect(()=>{g.current?.scrollTo({top:g.current.scrollHeight})},[b]);const n=(f*137+42)%1e4,v=a==="one"?(n/10).toFixed(1):String(n),R=String(a==="one"?Math.floor(n/10):n),M=a==="one"?String(n%10):"",i=R.padStart(p,"0").slice(-p).split("");a==="one"&&i.push(".",M.slice(-1));let w=i.length-1;for(let e=0;e<i.length;e++)if(i[e]!=="0"&&i[e]!=="."){w=e;break}const z=()=>{const e=f+1,s=(e*137+42)%1e4,d=a==="one"?(s/10).toFixed(1):String(s);k(e),y(`采样 ${d} · 即时替换无补间 · ${p} 位`),E(`采样 → ${d}(f(${e}))`,"event")};return t.jsxs(L,{entryId:x,schema:h,children:[t.jsx("style",{children:Z}),t.jsxs("div",{className:"sg-stage",children:[t.jsxs("div",{className:"sg-field",children:[t.jsxs("div",{className:"sg-row",role:"img","aria-label":`读数 ${v}`,children:[t.jsx("span",{className:"sg-visually-hidden",children:v}),i.map((e,s)=>{if(e===".")return t.jsx("span",{className:"sg-dpslot","aria-hidden":"true",children:t.jsx("span",{className:"sg-dp on"})},`dp${s}`);const C=S==="blank"&&e==="0"&&s<w?[]:F[e]??[];return t.jsx("span",{className:"sg-digit","aria-hidden":"true",children:["a","b","c","d","e","f","g"].map(c=>t.jsx("span",{className:`sg-seg sg-${c}${C.includes(c)?" on":""}`},c))},`${s}-${e}`)})]}),t.jsx("button",{type:"button",className:"sg-btn",onClick:z,children:"采样下一值"})]}),t.jsxs("div",{className:"sg-panel","aria-label":"读数条 Readouts",children:[t.jsx("p",{className:"sg-panel-title",children:"读数条 Readouts"}),t.jsx("ul",{className:"sg-log",ref:g,children:b.map(e=>t.jsx("li",{"data-kind":e.kind,children:e.text},e.id))}),t.jsx("p",{className:"sg-status",role:"status",children:N})]})]})]})}export{_ as default};
