import{j as i}from"./jsx-runtime.D_zvdyIk.js";import{r as n}from"./index.DLkBFFtG.js";import{r as be}from"./index.Ds4P5BjG.js";import{g as me}from"./color.wuk2HjYX.js";import{D as ye}from"./DemoStage.Dx5wmvI7.js";import"./index.CBsppStC.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const a=[{key:"overview",zh:"概览",en:"Overview",body:{zh:"Gooey 标签栏 = 普通标签轴 + 一层套 goo 滤镜的液态指示层;文字层始终在滤镜之外,颜色全程不变。",en:"Gooey tabs = a plain tab axis plus one liquid indicator layer running the goo filter; the text layer stays outside the filter and keeps one color throughout."},rows:["4 枚等宽标签,胶囊相对标签盒内缩 4px / equal-width tabs, pill inset 4px","液态层四周出血 28px,滤镜不触边 / 28px bleed so the filter never clips","选中态 = 胶囊位置 + 字重,文字颜色不变 / selection = pill position + weight"]},{key:"flow",zh:"机制",en:"Mechanism",body:{zh:"切换时胶囊以行进前缘为锚向后拉伸,原位残滴滞留后收缩,目标处先凝出一颗液滴,胶囊到达后把它吞并。",en:"On switch the pill stretches backward from its leading edge, a residue lingers then shrinks at the origin, and a droplet condenses at the target to be swallowed on arrival."},rows:["feGaussianBlur σ 10 → alpha 行 18 −7 → feComposite atop / Bebber base recipe","滑移 300ms cubic-bezier(0.4, 0, 0.2, 1) / slide curve","融合临界间隙 ≈ 1σ~1.3σ / critical fusion gap"]},{key:"fallback",zh:"降级",en:"Fallback",body:{zh:"无 SVG 滤镜支持时胶囊退化为普通滑移条;prefers-reduced-motion 下整链关闭,胶囊直落目标位。",en:"Without SVG filter support the pill degrades to a plain sliding bar; under prefers-reduced-motion the whole chain is off and the pill lands directly."},rows:["goo=off:只位移与宽度补间,无残滴与凝滴 / plain slide only","reduce:不挂滤镜、不播编排 / no filter, no choreography","两种降级都零功能损失 / zero functional loss either way"]},{key:"keys",zh:"键盘",en:"Keyboard",body:{zh:"APG Tabs:roving tabindex,←/→ 在标签间漫游,Home/End 跳首尾;内容已预载,故选中随焦点。",en:"APG Tabs: roving tabindex, Left/Right roam across tabs, Home/End jump to the ends; content is preloaded so selection follows focus."},rows:["活动标签 tabindex=0,其余 −1 / active tab tabindex=0, others −1","focus-visible 环画在按钮外沿,独立于液滴 / ring independent of the liquid","液态层 aria-hidden,不含可聚焦元素 / liquid layer aria-hidden"]}],J=4,$=28,R=28,ve=`
/* 舞台布局:≥901 档绝对填充并垂直居中;≤900 单栏档改 static,台面随内容生长,
   顶部预留铭牌带 --plate-h(对齐站内 slot-spring 演示的做法) */
.gt-stage {
  position: absolute; inset: 0; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 12px; padding: 8px;
}
@media (max-width: 900px) {
  .gt-stage { position: static; width: 100%; padding: var(--plate-h, 40px) 8px 8px; }
}
/* 自带配色(不随站点主题变):胶囊对底色 ≥3:1(非文本对比),文字对底色与对胶囊都 ≥4.5:1,
   所以文字颜色可以全程不变——液滴流到哪枚标签下都不出现瞬时低对比 */
.gt-frame {
  --gt-bg: #12161f;
  --gt-fg: #f4f7fb;
  --gt-line: rgba(255, 255, 255, 0.14);
  --gt-panel: rgba(255, 255, 255, 0.05);
  --gt-liquid: #3562e0;
  width: min(560px, 100%);
  padding: ${$}px ${$}px 20px;
  border: 1px solid var(--gt-line);
  border-radius: 14px;
  background: var(--gt-bg);
  color: var(--gt-fg);
}
.gt-bar { position: relative; }
/* 液态层:唯一套 goo 滤镜的容器,四周留出血区(原文三诫:滤镜加容器、留出血) */
.gt-liquid {
  position: absolute; inset: -${$}px; z-index: 0; pointer-events: none;
}
.gt-liquid-inner { position: absolute; inset: ${$}px; }
.gt-pill, .gt-residue, .gt-seed {
  position: absolute; left: 0; top: 0; display: block;
  border-radius: 999px; background: var(--gt-liquid);
}
.gt-residue, .gt-seed { visibility: hidden; }
.gt-seed { width: ${R}px; height: ${R}px; }
/* 文字层:不进滤镜,压在液态层之上 */
.gt-list { position: relative; z-index: 1; display: flex; }
.gt-tab {
  flex: 1 1 0; height: 44px; padding: 0 8px;
  border: 0; background: none; cursor: pointer;
  color: var(--gt-fg); font: 500 14px/1 var(--font-sans);
  border-radius: 10px; white-space: nowrap;
}
.gt-tab[aria-selected="true"] { font-weight: 700; }
.gt-tab:focus-visible { outline: 2px solid var(--gt-fg); outline-offset: 2px; }
.gt-panel {
  margin-top: 16px; min-height: 158px; padding: 14px 16px;
  border-radius: 10px; background: var(--gt-panel);
}
.gt-panel[hidden] { display: none; }
.gt-panel h4 { margin: 0 0 8px; font-size: 15px; font-weight: 650; }
.gt-panel > p { margin: 0 0 10px; font-size: 13px; line-height: 1.7; opacity: 0.86; }
.gt-row {
  display: flex; align-items: center; gap: 8px;
  font-size: 12px; padding: 6px 10px; border-radius: 6px;
  background: rgba(255, 255, 255, 0.06); margin-bottom: 6px;
}
.gt-row::before { content: ""; width: 6px; height: 6px; border-radius: 999px; background: var(--gt-liquid); flex-shrink: 0; }
/* 读数条:reduced-motion 下整链关闭时,参数改动仍可在这里读到 */
.gt-readout {
  display: flex; flex-wrap: wrap; justify-content: center; gap: 6px;
  font-size: 12px; color: var(--text-dim); font-variant-numeric: tabular-nums;
}
.gt-chip { padding: 1px 10px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); }
.gt-hint { max-width: 560px; margin: 0; font-size: 12px; color: var(--text-faint); line-height: 1.6; text-align: left; }
`;function Ee({entryId:S,schema:B}){const c=me(S,B),C=()=>({stdDeviation:c.get("stdDeviation"),duration:c.get("duration"),stretch:c.get("stretch"),goo:c.get("goo"),easing:c.get("easing")}),[l,Q]=n.useState(C),m=n.useRef(l);m.current=l;const[f,U]=n.useState(0),z=n.useRef(0);z.current=f;const[g,Y]=n.useState(!1),N=n.useRef(g);N.current=g;const[E,Z]=n.useState(!1),[q,_]=n.useState(null),L=n.useRef(null);L.current=q;const[,ee]=n.useState(0),[F,te]=n.useState(null),D=n.useRef(null),G=n.useRef(null),d=n.useRef(null),p=n.useRef(null),y=n.useRef({}),h=n.useRef([]);n.useEffect(()=>c.subscribe(()=>{Q(C())}),[c]),n.useEffect(()=>{const e=window.matchMedia("(prefers-reduced-motion: reduce)"),t=()=>Y(e.matches);t(),e.addEventListener("change",t),_(typeof CSS<"u"&&typeof CSS.supports=="function"?CSS.supports("filter","url(#gt-goo)"):!1),Z(!0);const s=D.current,r=typeof ResizeObserver<"u"&&s?new ResizeObserver(()=>ee(o=>o+1)):null;if(r&&s){r.observe(s);for(const o of Object.values(y.current))o&&r.observe(o)}return()=>{e.removeEventListener("change",t),r?.disconnect();for(const o of h.current)o.cancel();h.current=[]}},[]);const M=e=>{const t=y.current[e];return t?{x:t.offsetLeft,y:t.offsetTop,w:t.offsetWidth,h:t.offsetHeight}:null};n.useLayoutEffect(()=>{if(!E)return;const e=M(a[f].key);te(t=>t&&e&&t.x===e.x&&t.y===e.y&&t.w===e.w&&t.h===e.h?t:e)});const se=(e,t)=>{const s=e.getBoundingClientRect(),r=t.getBoundingClientRect();return{x:s.left-r.left,y:s.top-r.top,w:s.width,h:s.height}},A=(e,t)=>({x:e.x+t,y:e.y+t,w:Math.max(0,e.w-t*2),h:Math.max(0,e.h-t*2)}),ie=()=>m.current.goo==="on"&&L.current!==!1&&!N.current,P=()=>{d.current&&(d.current.style.visibility="hidden"),p.current&&(p.current.style.visibility="hidden")},ne=()=>{d.current&&(d.current.style.visibility="hidden")},re=()=>{p.current&&(p.current.style.visibility="hidden")},oe=()=>{for(const e of h.current)e.cancel();h.current=[],P()},O=(e,t,s)=>{const r=e.animate(t,s);return h.current.push(r),r},ae=(e,t)=>{const s=G.current,r=d.current,o=p.current;if(!s||!r||!o)return;const{duration:u,stretch:pe,easing:ue}=m.current,x=`cubic-bezier(${ue.join(", ")})`,V=ie(),v=t.x+t.w/2>=e.x+e.w/2,fe=v?e.x+e.w:e.x,ge=v?t.x+t.w:t.x,he=fe-ge,w=t.w>0?e.w/t.w:1,k=.45,b=j=>`translate(${t.x+he*j}px, ${t.y}px)`;if(s.style.transformOrigin=v?"right center":"left center",V){Object.assign(r.style,{left:`${e.x}px`,top:`${e.y}px`,width:`${e.w}px`,height:`${e.h}px`,transformOrigin:v?"right center":"left center",visibility:"visible"});const j=O(r,[{transform:"scale(1)",easing:"linear"},{transform:"scale(1)",easing:x,offset:k/1.25},{transform:"scale(0)"}],{duration:u*1.25,fill:"forwards"});j&&(j.onfinish=()=>ne());const K=t.x+t.w/2-R/2,W=t.y+t.h/2-R/2;o.style.transformOrigin="center",o.style.visibility="visible",O(o,[{transform:`translate(${K}px, ${W}px) scale(0)`,easing:x},{transform:`translate(${K}px, ${W}px) scale(1)`}],{duration:u*.35,fill:"forwards"})}const xe=(w+(1-w)*k)*pe,I=O(s,V?[{transform:`${b(1)} scaleX(${w})`,easing:x},{transform:`${b(1-k)} scaleX(${xe})`,easing:x,offset:k},{transform:`${b(0)} scaleX(1)`}]:[{transform:`${b(1)} scaleX(${w})`,easing:x},{transform:`${b(0)} scaleX(1)`}],{duration:u});I?I.onfinish=()=>re():P()},T=e=>{if(e===z.current)return;const t=D.current,s=G.current,o=!!t&&!!s&&!N.current&&m.current.duration>0&&typeof s.animate=="function"&&t&&s?se(s,t):null;oe(),be.flushSync(()=>U(e));const u=M(a[e].key);!o||!u||ae(o,A(u,J))},le=e=>{const t=z.current;let s=-1;e.key==="ArrowRight"?s=(t+1)%a.length:e.key==="ArrowLeft"?s=(t-1+a.length)%a.length:e.key==="Home"?s=0:e.key==="End"&&(s=a.length-1),s>=0&&(e.preventDefault(),T(s),y.current[a[s].key]?.focus())},X=`gt-goo-${S.replace(/[^a-z0-9]+/gi,"-")}`,H=l.goo==="on"&&q!==!1&&!g,ce=F?(()=>{const e=A(F,J);return{width:e.w,height:e.h,transform:`translate(${e.x}px, ${e.y}px)`}})():void 0,de=g?"reduce · 直落":H?"goo · SVG 滤镜":q===!1?"plain · 浏览器不支持 SVG 滤镜引用":"plain · 降级";return i.jsx(ye,{entryId:S,schema:B,children:i.jsxs("div",{className:"gt-stage",children:[E&&i.jsx("svg",{width:"0",height:"0","aria-hidden":"true",focusable:"false",style:{position:"absolute"},children:i.jsxs("filter",{id:X,x:"-15%",y:"-80%",width:"130%",height:"260%",children:[i.jsx("feGaussianBlur",{in:"SourceGraphic",stdDeviation:l.stdDeviation,result:"blur"}),i.jsx("feColorMatrix",{in:"blur",type:"matrix",values:"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7",result:"goo"}),i.jsx("feComposite",{in:"SourceGraphic",in2:"goo",operator:"atop"})]})}),i.jsxs("div",{className:"gt-frame",children:[i.jsxs("div",{className:"gt-bar",children:[E&&i.jsx("div",{className:"gt-liquid","aria-hidden":"true",style:H?{filter:`url(#${X})`}:void 0,children:i.jsxs("div",{className:"gt-liquid-inner",children:[i.jsx("span",{ref:d,className:"gt-residue"}),i.jsx("span",{ref:p,className:"gt-seed"}),i.jsx("span",{ref:G,className:"gt-pill",style:ce})]})}),i.jsx("div",{ref:D,className:"gt-list",role:"tablist","aria-label":"Gooey 标签栏 Gooey tabs",onKeyDown:le,children:a.map((e,t)=>i.jsx("button",{ref:s=>{y.current[e.key]=s},type:"button",role:"tab",id:`gt-tab-${e.key}`,"aria-selected":f===t,"aria-controls":`gt-panel-${e.key}`,tabIndex:f===t?0:-1,className:"gt-tab",title:e.en,onClick:()=>T(t),children:e.zh},e.key))})]}),a.map((e,t)=>i.jsxs("div",{className:"gt-panel",role:"tabpanel",id:`gt-panel-${e.key}`,"aria-labelledby":`gt-tab-${e.key}`,tabIndex:0,hidden:f!==t,children:[i.jsxs("h4",{children:[e.zh," ",e.en]}),i.jsxs("p",{children:[e.body.zh,i.jsx("br",{}),e.body.en]}),e.rows.map(s=>i.jsx("div",{className:"gt-row",children:s},s))]},e.key))]}),i.jsxs("div",{className:"gt-readout",children:[i.jsxs("span",{className:"gt-chip",children:["σ ",l.stdDeviation]}),i.jsx("span",{className:"gt-chip",children:"alpha 18/−7 · atop"}),i.jsx("span",{className:"gt-chip",children:g?"duration 0 (reduce)":`${l.duration}ms`}),i.jsxs("span",{className:"gt-chip",children:["cubic-bezier(",l.easing.join(", "),")"]}),i.jsxs("span",{className:"gt-chip",children:["stretch ×",l.stretch.toFixed(2)]}),i.jsx("span",{className:"gt-chip",children:de})]}),i.jsx("p",{className:"gt-hint",children:"点击或用 ←/→ 切换:胶囊滑向新标签,原位残滴收缩、目标处先凝出液滴,拉丝—丝断—滴合;飞行途中再点即从当前位姿续接。 Click or press ←/→: the pill slides to the new tab while the origin residue shrinks and a droplet condenses at the target; click again mid-flight to retarget from the current pose."}),i.jsx("style",{children:ve})]})})}export{Ee as default};
