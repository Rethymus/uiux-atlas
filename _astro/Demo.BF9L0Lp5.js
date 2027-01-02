import{j as s}from"./jsx-runtime.D_zvdyIk.js";import{r as $}from"./index.DLkBFFtG.js";import{g as z}from"./color.wuk2HjYX.js";import{D as M,d as S}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const d={carbon:{id:"carbon",label:"IBM Carbon",base:8,tokens:[["$spacing-01",2],["$spacing-02",4],["$spacing-03",8],["$spacing-04",12],["$spacing-05",16],["$spacing-06",24],["$spacing-07",32],["$spacing-08",40],["$spacing-09",48],["$spacing-10",64],["$spacing-11",80],["$spacing-12",96],["$spacing-13",160]]},fluent:{id:"fluent",label:"Microsoft Fluent 2",base:4,tokens:[["sizeNone",0],["size20",2],["size40",4],["size60",6],["size80",8],["size100",10],["size120",12],["size160",16],["size200",20],["size240",24],["size280",28],["size320",32],["size360",36],["size400",40],["size480",48],["size520",52],["size560",56]]},atlassian:{id:"atlassian",label:"Atlassian",base:8,tokens:[["space.0",0],["space.025",2],["space.050",4],["space.075",6],["space.100",8],["space.150",12],["space.200",16],["space.250",20],["space.300",24],["space.400",32],["space.500",40],["space.600",48],["space.800",64],["space.1000",80]]},antd:{id:"antd",label:"Ant Design",base:0,tokens:[["marginXXS",4],["marginXS",8],["marginSM",12],["margin",16],["marginMD",20],["marginLG",24],["marginXL",32],["marginXXL",48]]}},T=["carbon","fluent","atlassian","antd"],h=160,X=d.carbon.tokens.map(([,a])=>a).filter(a=>a>0&&T.every(t=>d[t].tokens.some(([,r])=>r===a)));function A(a,t){let r=a.tokens[0];for(const e of a.tokens)Math.abs(e[1]-t)<Math.abs(r[1]-t)&&(r=e);return{name:r[0],px:r[1],delta:r[1]-t}}const y=a=>a>0?`+${a}`:`${a}`,D=`
.spsc-stage { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 8px; padding: 48px 16px 12px; overflow: hidden; font-size: 11px; color: var(--text); }
.spsc-head { display: flex; flex-wrap: wrap; gap: 2px 10px; align-items: baseline; }
.spsc-head b { font-size: 12px; }
.spsc-head span { color: var(--text-dim); }
.spsc-main { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(300px, 46%) 1fr; gap: 14px; }
.spsc-left { display: flex; flex-direction: column; min-height: 0; }
.spsc-ladder { display: flex; flex-direction: column; flex: 1; min-height: 0; }
.spsc-lrow { flex: 1; min-height: 0; display: grid; grid-template-columns: 84px 1fr 32px; align-items: center; gap: 6px; }
.spsc-lname { font-family: var(--font-mono); font-size: 10px; color: var(--text-dim); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.spsc-lrow.spsc-near .spsc-lname { color: var(--text); font-weight: 600; }
.spsc-track { position: relative; height: 8px; border-radius: 4px; background: var(--fill-1); }
.spsc-bar { position: absolute; inset: 0 auto 0 0; border-radius: 4px; background: var(--accent-dim); }
.spsc-lrow.spsc-near .spsc-bar { background: var(--accent); }
.spsc-mark { position: absolute; top: -4px; bottom: -4px; width: 1px; background: var(--text); }
.spsc-lval { text-align: right; font-variant-numeric: tabular-nums; color: var(--text-dim); }
.spsc-lrow.spsc-near .spsc-lval { color: var(--text); font-weight: 600; }
.spsc-range { display: flex; align-items: center; gap: 8px; height: 44px; flex: none; }
.spsc-range > span:first-child { color: var(--text-dim); white-space: nowrap; }
.spsc-range input { flex: 1; min-width: 0; height: 44px; margin: 0; accent-color: var(--accent); }
.spsc-range .spsc-lval { min-width: 40px; }
.spsc-right { display: flex; flex-direction: column; gap: 8px; min-width: 0; min-height: 0; }
.spsc-readout { padding: 8px 10px; border: 1px solid var(--border); border-radius: var(--radius-m); background: var(--surface); display: flex; flex-direction: column; gap: 2px; flex: none; }
.spsc-readout b { font-size: 12px; }
.spsc-readout span { color: var(--text-dim); }
.spsc-readout.spsc-off b { color: var(--danger); }
.spsc-sample { flex: 1; min-height: 0; display: grid; place-items: center; border: 1px dashed var(--border); border-radius: var(--radius-m); overflow: hidden; padding: 10px; }
.spsc-cardwrap { display: flex; flex-direction: column; align-items: center; gap: 8px; min-width: 0; }
.spsc-card { display: flex; flex-direction: column; width: min(100%, 280px); background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-l); }
.spsc-inline { display: flex; align-items: center; flex-wrap: wrap; }
.spsc-avatar { width: 22px; height: 22px; border-radius: 50%; background: var(--accent-dim); flex: none; }
.spsc-chip { padding: 1px 8px; border-radius: var(--radius-pill); border: 1px solid var(--border); font-size: 10px; white-space: nowrap; }
.spsc-btn { padding: 3px 10px; border-radius: var(--radius-s); border: 1px solid var(--border); font-size: 10px; white-space: nowrap; }
.spsc-btn-primary { background: var(--accent); color: var(--bg); border-color: var(--accent); }
.spsc-cap { font-size: 10px; color: var(--text-dim); font-variant-numeric: tabular-nums; white-space: nowrap; }
.spsc-cap.spsc-off { color: var(--danger); }
.spsc-consensus { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 6px; flex: none; }
.spsc-consensus > span:first-child { color: var(--text-dim); }
.spsc-chip.spsc-hit { border-color: var(--accent); color: var(--text); font-weight: 600; }
.spsc-note { color: var(--text-dim); }
.spsc-stage { animation: spsc-in 0.4s ease-out both; }
@keyframes spsc-in { from { opacity: 0; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .spsc-stage { animation: none; } }
/* 画布下限(窄屏档舞台画布,见 global.css「窄屏档的演示舞台」):刻度梯(最小 300px)与「读数 + 样张」
   并排是本条的对照方式——手机档 294 宽的舞台里右列整列落到舞台外;不压扁,舞台横向可拖。
   单栏档(≤900px)舞台没有定高、只保底 320px,13 档刻度 + 滑杆 + 读数 + 样张要 500px 才放得下 */
.demo-stage { --stage-min-width: 560px; }
@media (max-width: 900px) { .demo-stage { min-height: 500px; } }
`;function P({entryId:a,schema:t,locale:r}){const e=S(r),o=z(a,t),v=()=>({system:o.get("system"),want:o.get("want"),snap:o.get("snap")}),[x,N]=$.useState(v);$.useEffect(()=>o.subscribe(()=>{N(v())}),[o]);const i=x.system in d?d[x.system]:d.carbon,p=Math.min(h,Math.max(0,x.want)),n=A(i,p),f=x.snap==="on",b=n.delta===0,l=f?n.px:p,u=!f&&!b,j=i.tokens.map(([,c])=>c),m=Math.min(...j),g=Math.max(...j);return s.jsx(M,{entryId:a,schema:t,children:s.jsxs("div",{className:"spsc-stage",children:[s.jsxs("div",{className:"spsc-head",children:[s.jsx("b",{children:i.label}),s.jsx("span",{children:i.base>0?e(`基准 ${i.base}px · ${i.tokens.length} 档 · ${m}–${g}px`,`Base ${i.base}px · ${i.tokens.length} steps · ${m}–${g}px`):e(`基准未声明 · ${i.tokens.length} 档 · ${m}–${g}px`,`Base not declared · ${i.tokens.length} steps · ${m}–${g}px`)})]}),s.jsxs("div",{className:"spsc-main",children:[s.jsxs("div",{className:"spsc-left",children:[s.jsx("div",{className:"spsc-ladder","aria-hidden":"true",children:i.tokens.map(([c,w])=>{const k=c===n.name;return s.jsxs("div",{className:"spsc-lrow"+(k?" spsc-near":""),children:[s.jsx("span",{className:"spsc-lname",children:c}),s.jsxs("span",{className:"spsc-track",children:[s.jsx("span",{className:"spsc-bar",style:{width:`${w/h*100}%`}}),s.jsx("span",{className:"spsc-mark",style:{left:`${p/h*100}%`}})]}),s.jsx("span",{className:"spsc-lval",children:w})]},c)})}),s.jsxs("div",{className:"spsc-range",children:[s.jsx("span",{children:e("想要的间距","Target spacing")}),s.jsx("input",{type:"range",min:0,max:h,step:1,value:p,"aria-label":e("想要的间距(像素)","Target spacing (pixels)"),onChange:c=>o.set("want",Number(c.target.value))}),s.jsxs("span",{className:"spsc-lval",children:[p,"px"]})]})]}),s.jsxs("div",{className:"spsc-right",children:[s.jsxs("p",{className:"spsc-readout"+(u?" spsc-off":""),children:[f?s.jsxs("b",{children:[n.name," = ",n.px,"px"]}):b?s.jsxs("b",{children:[p,"px = ",n.name]}):s.jsx("b",{children:e(`${p}px 不在刻度上 · off-scale`,`${p}px off-scale`)}),s.jsx("span",{children:b?e("原始值正好落在刻度上","Value lands exactly on the scale"):e(`最近令牌 ${n.name}(${n.px}px),与 ${p}px 差 ${y(n.delta)}px`,`Nearest token ${n.name} (${n.px}px), differs from ${p}px by ${y(n.delta)}px`)})]}),s.jsx("div",{className:"spsc-sample","aria-hidden":"true",children:s.jsxs("div",{className:"spsc-cardwrap",children:[s.jsxs("div",{className:"spsc-card",style:{padding:l,gap:l},children:[s.jsxs("div",{className:"spsc-inline",style:{gap:l},children:[s.jsx("span",{className:"spsc-avatar"}),s.jsx("b",{children:e("标题 Title","Title")})]}),s.jsx("p",{style:{margin:0},children:e("一行说明文字,长度控制在两行以内。","Description text, kept within two lines.")}),s.jsxs("div",{className:"spsc-inline",style:{gap:l},children:[s.jsx("span",{className:"spsc-chip",children:e("标签 tag","Tag")}),s.jsx("span",{className:"spsc-chip",children:e("标签 tag","Tag")})]}),s.jsxs("div",{className:"spsc-inline",style:{gap:l},children:[s.jsx("span",{className:"spsc-btn spsc-btn-primary",children:e("主操作","Primary")}),s.jsx("span",{className:"spsc-btn",children:e("次要","Secondary")})]})]}),s.jsxs("span",{className:"spsc-cap"+(u?" spsc-off":""),children:[e(`卡片留白 gap = ${l}px · ${n.name}`,`Card gap = ${l}px · ${n.name}`),u?e("(不在刻度上 off-scale)"," (off-scale)"):""]})]})}),s.jsxs("div",{className:"spsc-consensus",children:[s.jsx("span",{children:e("四家共有 all four","All four")}),X.map(c=>s.jsx("span",{className:"spsc-chip"+(c===l?" spsc-hit":""),children:c},c)),s.jsx("span",{className:"spsc-note",children:e("Apple HIG · M3:未公布离散刻度","Apple HIG · M3: no published discrete scale")})]})]})]}),s.jsx("style",{children:D})]})})}export{P as default};
