import{j as i}from"./jsx-runtime.D_zvdyIk.js";import{r as u}from"./index.DLkBFFtG.js";import{g as z}from"./color.wuk2HjYX.js";import{D as C,d as S}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const R=20,v=150,L=[[0,0],[1,0],[1,1],[0,1]],P=n=>`${(n[0]*100).toFixed(3)}% ${(n[1]*100).toFixed(3)}%`,y=n=>`polygon(${n.map(P).join(", ")})`;function F(n,t){const c=[];for(let a=0;a<n.length;a++){const r=n[a],s=n[(a+1)%n.length],e=t(r),o=t(s);if(e>=0&&c.push(r),e>=0!=o>=0){const d=e/(e-o);c.push([r[0]+(s[0]-r[0])*d,r[1]+(s[1]-r[1])*d])}}return c}function $(n){const t=(n%4+4)%4;return t<1?[t,0]:t<2?[1,t-1]:t<3?[3-t,1]:[0,4-t]}function A(n,t){const c=[$(n)];for(let a=Math.ceil(n);a<=t;a++)a>n&&a<t&&c.push($(a));return c.push($(t)),c}function q(n,t){if(n==="checkerboard"){const c=t;return Math.max(2,Math.round(t/2))+c-2}return t-1}function I(n,t,c){const a=[];if(n==="blinds")for(let r=0;r<t;r++)a.push({key:`b${r}`,style:{left:0,width:"100%",top:`${(r*100/t).toFixed(3)}%`,height:`calc(${(100/t).toFixed(3)}% + 1px)`,"--rw-in":"inset(0 0 0 0)","--rw-out":r%2===0?"inset(0 0 100% 0)":"inset(100% 0 0 0)","--rw-delay":`${(r*c).toFixed(2)}ms`}});else if(n==="checkerboard"){const r=t,s=Math.max(2,Math.round(t/2));for(let e=0;e<s;e++)for(let o=0;o<r;o++)a.push({key:`c${e}-${o}`,style:{left:`${(o*100/r).toFixed(3)}%`,top:`${(e*100/s).toFixed(3)}%`,width:`calc(${(100/r).toFixed(3)}% + 1px)`,height:`calc(${(100/s).toFixed(3)}% + 1px)`,"--rw-in":"inset(0 0 0 0)","--rw-out":"inset(50% 50% 50% 50%)","--rw-delay":`${((e+o)*c).toFixed(2)}ms`}})}else if(n==="diagonal"){const r=2/t,s=.02;for(let e=0;e<t;e++){const o=e*r-s,d=(e+1)*r+s;let h=F(L,p=>d-p[0]-p[1]);h=F(h,p=>p[0]+p[1]-o);const g=(2-o)/2+s,w=h.map(([p,k])=>[p+g,k+g]);a.push({key:`d${e}`,style:{inset:0,"--rw-in":y(h),"--rw-out":y(w),"--rw-delay":`${(e*c).toFixed(2)}ms`}})}}else{const r=4/t,s=r*.04,e=[.5,.5];for(let o=0;o<t;o++){const d=A(o*r-s,(o+1)*r+s);a.push({key:`p${o}`,style:{inset:0,"--rw-in":y([e,...d]),"--rw-out":y([e,...d.map(()=>e)]),"--rw-delay":`${(o*c).toFixed(2)}ms`}})}}return a}const W=`
.rw-scene {
  position: absolute; inset: 0; overflow: hidden;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px;
  padding: 8px;
  background: var(--fx-bg); color: var(--fx-fg);
}
/* 主题变量只作用于舞台内部(data-fx-theme 开关),不动站点主题 */
.rw-scene[data-fx-theme="light"] {
  --fx-bg: #f2efe8; --fx-card: #ffffff; --fx-fg: #1f2430;
  --fx-muted: #626b7a; --fx-accent: #6d4fe0; --fx-line: #dcd7cd;
}
.rw-scene[data-fx-theme="dark"] {
  --fx-bg: #14161b; --fx-card: #21252d; --fx-fg: #eceff5;
  --fx-muted: #9aa2b1; --fx-accent: #b3a1ff; --fx-line: #3c434e;
}
.rw-scene::before {
  content: ""; position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(70% 90% at 20% 12%, color-mix(in srgb, var(--fx-accent) 13%, transparent), transparent 70%);
}
.rw-content { position: relative; display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center; padding: 0 16px; }
.rw-kicker { margin: 0; font-family: var(--font-mono); font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--fx-muted); }
.rw-title { margin: 0; font-size: clamp(20px, 4vw, 30px); font-weight: 700; letter-spacing: 0.01em; }
.rw-sub { margin: 0; font-size: 13px; line-height: 1.6; color: var(--fx-muted); max-width: 480px; }
.rw-chips { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 2px; }
.rw-chip {
  display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px;
  border: 1px solid var(--fx-line); border-radius: 999px;
  background: var(--fx-card); color: var(--fx-muted);
  font-family: var(--font-mono); font-size: 11px;
}
.rw-chip i { width: 12px; height: 12px; border-radius: 4px; border: 1px solid var(--fx-line); }
.rw-meta { margin: 0; font-family: var(--font-mono); font-size: 11px; color: var(--fx-muted); text-align: center; padding: 0 12px; }
.rw-toggle {
  position: absolute; top: 12px; right: 12px; z-index: 2;
  padding: 6px 14px; border: 1px solid var(--fx-line); border-radius: 999px;
  background: var(--fx-card); color: var(--fx-fg);
  font-size: 12px; cursor: pointer;
}
.rw-toggle:focus-visible { outline: 2px solid var(--fx-accent); outline-offset: 2px; }
/* 表演层:常驻 overlay + N 块液块;不挡点击、不承载信息 */
.rw-overlay { position: absolute; inset: 0; pointer-events: none; z-index: 1; }
.fx-cell {
  position: absolute;
  clip-path: var(--rw-in);
  /* 调研 20§6.3 原文缓动:无过冲减速曲线(揭示类禁过冲) */
  animation: rw-wipe var(--rw-cell-dur) cubic-bezier(0.3, 0, 0.2, 1) var(--rw-delay) forwards;
  will-change: clip-path;
}
@keyframes rw-wipe { to { clip-path: var(--rw-out); } }
.rw-overlay[data-from="light"] .fx-cell { background: #f2efe8; }
.rw-overlay[data-from="dark"] .fx-cell { background: #14161b; }
@media (max-width: 900px) {
  .rw-scene { position: relative; min-height: 320px; padding: var(--plate-h, 40px) 8px 10px; }
}
/* reduced-motion 双保险:JS 已直切不挂 overlay;万一挂上也绝不动画 */
@media (prefers-reduced-motion: reduce) {
  .rw-overlay { display: none; }
  .fx-cell { animation: none !important; }
}
`;function U({entryId:n,schema:t,locale:c}){const a=S(c),r=z(n,t),s=()=>({pattern:r.get("pattern"),duration:r.get("duration"),stripes:r.get("stripes")}),[e,o]=u.useState(s),[d,h]=u.useState("light"),[g,w]=u.useState(null),[p,k]=u.useState(!1),x=u.useRef(null),M=u.useRef(0);u.useEffect(()=>r.subscribe(()=>o(s())),[r]),u.useEffect(()=>{const l=window.matchMedia("(prefers-reduced-motion: reduce)"),f=()=>k(l.matches);return f(),l.addEventListener("change",f),()=>l.removeEventListener("change",f)},[]);const{cells:j,timing:m}=u.useMemo(()=>{const l=q(e.pattern,e.stripes);let f=R,b=e.duration-f*l;b<v&&(f=Math.max(8,(e.duration-v)/Math.max(l,1)),b=e.duration-f*l,b<v&&(b=v));const T=Math.round(b+f*l);return{cells:I(e.pattern,e.stripes,f),timing:{cascade:Math.round(f*10)/10,cellDur:Math.round(b),total:T}}},[e.pattern,e.stripes,e.duration]),N=j.length;u.useEffect(()=>{x.current!=null&&(window.clearTimeout(x.current),x.current=null),w(null)},[e.pattern,e.stripes,e.duration]),u.useEffect(()=>()=>{x.current!=null&&window.clearTimeout(x.current)},[]);const D=()=>{x.current!=null&&(window.clearTimeout(x.current),x.current=null)},E=()=>{const l=d==="light"?"dark":"light";if(D(),p){w(null),h(l);return}const f=++M.current;w({from:d,key:f}),h(l),x.current=window.setTimeout(()=>{x.current=null,w(null)},m.total)};return i.jsx(C,{entryId:n,schema:t,children:i.jsxs("div",{className:"rw-scene","data-fx-stage":"","data-fx-theme":d,"data-fx-duration":p?0:m.total,style:{"--rw-cell-dur":`${m.cellDur}ms`},children:[i.jsxs("div",{className:"rw-content",children:[i.jsx("p",{className:"rw-kicker",children:"Theme Reveal Wipes"}),i.jsx("p",{className:"rw-title",children:a("百叶窗 · 棋盘格 · 对角 · 多边形","Blinds · Checkerboard · Diagonal · Polygon")}),i.jsx("p",{className:"rw-sub",children:a("点击切换主题:旧主题被几何液块逐块擦除,露出底下已切换的新主题。","Click to switch themes: geometric liquid blocks wipe the old theme away piece by piece, revealing the new one beneath.")}),i.jsxs("div",{className:"rw-chips","aria-hidden":"true",children:[i.jsxs("span",{className:"rw-chip",children:[i.jsx("i",{style:{background:"var(--fx-card)"}}),"surface"]}),i.jsxs("span",{className:"rw-chip",children:[i.jsx("i",{style:{background:"var(--fx-accent)"}}),"accent"]}),i.jsxs("span",{className:"rw-chip",children:[i.jsx("i",{style:{background:"var(--fx-muted)"}}),"muted"]})]}),i.jsx("p",{className:"rw-meta",children:a(`${N} 块 · 单块 ${m.cellDur}ms · 级联 ${m.cascade}ms · 实际总时长 ${m.total}ms`,`${N} cells · per-cell ${m.cellDur}ms · cascade ${m.cascade}ms · total ${m.total}ms`)})]}),i.jsx("button",{type:"button",className:"rw-toggle","data-fx-toggle":!0,"aria-pressed":d==="dark",onClick:E,children:a("切换主题 Toggle theme","Toggle theme")}),g&&i.jsx("div",{className:"rw-overlay","data-from":g.from,"aria-hidden":"true",children:j.map(l=>i.jsx("span",{className:"fx-cell",style:l.style},l.key))},g.key),i.jsx("style",{children:W})]})})}export{U as default};
