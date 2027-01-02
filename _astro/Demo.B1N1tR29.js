import{j as n}from"./jsx-runtime.D_zvdyIk.js";import{r as u}from"./index.DLkBFFtG.js";import{g as O}from"./color.wuk2HjYX.js";import{D as X,d as Y}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const M=Math.PI*2,P=72,o=4;function _(s,i,h,c){const t=3*s,l=3*(h-s)-t,a=1-t-l,m=3*i,p=3*(c-i)-m,w=1-m-p,f=e=>((a*e+l)*e+t)*e,d=e=>((w*e+p)*e+m)*e;return e=>{if(e<=0)return 0;if(e>=1)return 1;let x=0,b=1,g=e;for(let k=0;k<24;k+=1){const j=f(g);if(Math.abs(j-e)<1e-5)break;j<e?x=g:b=g,g=(x+b)/2}return d(g)}}const G=_(.3,0,.2,1);function H(s,i,h,c){const t=Math.max(h,.001),l=t*.375,a=Math.max(c,1),m=a*(2/3),p=M/a,w=M/m,f=M,d=f*1.618,e=Math.PI/2;return t*Math.sin(p*s-f*i)+l*Math.sin(w*s-d*i+e)}function J(s,i,h,c,t){const l=Math.max(t.amplitude,.001),a=t.direction==="up"||t.direction==="down",m=a?s:i,p=t.direction==="up"?i+l-h:t.direction==="down"||t.direction==="left"?-l+h:s+l-h,w=d=>p+H(d,c,l,t.wavelength),f=[];for(let d=0;d<=P;d+=1){const e=-o+(m+2*o)*d/P,x=w(e);f.push(a?`L ${e.toFixed(2)} ${x.toFixed(2)}`:`L ${x.toFixed(2)} ${e.toFixed(2)}`)}return t.direction==="up"?`M ${-o} ${i+o} ${f.join(" ")} L ${s+o} ${i+o} Z`:t.direction==="down"?`M ${-o} ${-o} ${f.join(" ")} L ${s+o} ${-o} Z`:t.direction==="left"?`M ${-o} ${-o} ${f.join(" ")} L ${-o} ${i+o} Z`:`M ${s+o} ${-o} ${f.join(" ")} L ${s+o} ${i+o} Z`}const K=`
/* 舞台主题令牌只作用于本舞台(不动站点主题);data-fx-theme 切换令牌组 */
.wf-stage {
  position: absolute; inset: 0; overflow: hidden;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 12px; padding: var(--plate-h, 40px) 8px 8px;
  --wf-bg-dark: #12161f;
  --wf-bg-light: #eef1f6;
  --wf-fg-dark: #e8ecf4;
  --wf-fg-light: #1b2230;
  --wf-panel-dark: rgba(255, 255, 255, 0.06);
  --wf-panel-light: rgba(15, 23, 42, 0.05);
  --wf-line-dark: rgba(255, 255, 255, 0.16);
  --wf-line-light: rgba(15, 23, 42, 0.16);
  background: var(--wf-bg-dark);
  color: var(--wf-fg-dark);
  transition: none;
}
.wf-stage[data-fx-theme="light"] {
  background: var(--wf-bg-light);
  color: var(--wf-fg-light);
}
/* 涌入层:fill = 目标主题底色,由 data-fx-target 决定 */
.wf-stage[data-fx-target="dark"] { --wf-flood-fill: var(--wf-bg-dark); }
.wf-stage[data-fx-target="light"] { --wf-flood-fill: var(--wf-bg-light); }
.wf-flood {
  position: absolute; inset: 0; width: 100%; height: 100%;
  pointer-events: none; display: none;
}
.wf-stage[data-fx-target] .wf-flood { display: block; }
.wf-flood-body { fill: var(--wf-flood-fill); }
/* display:contents 让内容元素直接成为舞台 flex 项(液面 svg 与按钮仍是绝对定位兄弟) */
.wf-page { display: contents; }
.wf-title { margin: 0; font-size: 16px; font-weight: 650; letter-spacing: 0.02em; }
.wf-cards { display: flex; gap: 8px; width: min(420px, 100%); }
.wf-card {
  flex: 1 1 0; height: 56px; border-radius: 10px;
  background: var(--wf-panel-dark); border: 1px solid var(--wf-line-dark);
}
.wf-stage[data-fx-theme="light"] .wf-card {
  background: var(--wf-panel-light); border-color: var(--wf-line-light);
}
.wf-tags {
  display: flex; flex-wrap: wrap; justify-content: center; gap: 6px;
  font-size: 12px; font-variant-numeric: tabular-nums;
}
.wf-tag {
  padding: 1px 10px; border-radius: 999px;
  border: 1px solid var(--wf-line-dark); background: var(--wf-panel-dark);
}
.wf-stage[data-fx-theme="light"] .wf-tag {
  border-color: var(--wf-line-light); background: var(--wf-panel-light);
}
.wf-note { max-width: 560px; margin: 0; font-size: 12px; line-height: 1.6; opacity: 0.75; text-align: center; }
.wf-toggle {
  position: absolute; top: 12px; right: 12px; z-index: 3;
  border: 1px solid var(--wf-line-dark); border-radius: 999px;
  padding: 6px 14px; font-size: 12px; cursor: pointer;
  background: var(--wf-panel-dark); color: inherit;
}
.wf-stage[data-fx-theme="light"] .wf-toggle {
  border-color: var(--wf-line-light); background: var(--wf-panel-light);
}
.wf-toggle:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
`;function rt({entryId:s,schema:i,locale:h}){const c=Y(h),t=O(s,i),l=()=>({amplitude:t.get("amplitude"),wavelength:t.get("wavelength"),duration:t.get("duration"),direction:t.get("direction")}),[a,m]=u.useState(l),[p,w]=u.useState("dark"),[f,d]=u.useState(null),[e,x]=u.useState(!1),b=u.useRef("dark"),g=u.useRef(null),k=u.useRef(null),j=u.useRef(null);u.useEffect(()=>t.subscribe(()=>{m(l())}),[t]),u.useEffect(()=>{const r=window.matchMedia("(prefers-reduced-motion: reduce)"),v=()=>x(r.matches);return v(),r.addEventListener("change",v),()=>r.removeEventListener("change",v)},[]),u.useEffect(()=>()=>{g.current&&cancelAnimationFrame(g.current.raf)},[]);const $=r=>{b.current=r,w(r),d(null)},z=r=>{const v=k.current,N=j.current;if(!v||!N){$(r);return}const F=v.getBoundingClientRect(),E=Math.max(1,F.width),R=Math.max(1,F.height),W=Math.max(1,a.duration),Z=Math.max(a.amplitude,.001),q=(a.direction==="up"||a.direction==="down"?R:E)+2*Z;d(r);const L=performance.now(),y={target:r,raf:0};g.current=y;const S=T=>{const A=Math.min(1,(T-L)/W),B=G(A),I=(T-L)/1e3;if(N.setAttribute("d",J(E,R,B*q,I,a)),A>=1){g.current=null,$(r);return}y.raf=requestAnimationFrame(S)};y.raf=requestAnimationFrame(S)},C=()=>{const r=g.current;r&&(cancelAnimationFrame(r.raf),g.current=null,$(r.target))},D=()=>{C();const r=b.current==="dark"?"light":"dark";if(e||a.duration<=0){$(r);return}z(r)};return n.jsx(X,{entryId:s,schema:i,children:n.jsxs("div",{ref:k,className:"wf-stage","data-fx-stage":"","data-fx-theme":p,"data-fx-duration":e?"0":String(Math.max(0,Math.round(a.duration))),"data-fx-target":f??void 0,children:[n.jsxs("div",{className:"wf-page",children:[n.jsx("p",{className:"wf-title",children:c("波浪涌入 Wave Flood","Wave Flood")}),n.jsxs("div",{className:"wf-cards","aria-hidden":"true",children:[n.jsx("div",{className:"wf-card"}),n.jsx("div",{className:"wf-card"}),n.jsx("div",{className:"wf-card"})]}),n.jsxs("div",{className:"wf-tags",children:[n.jsxs("span",{className:"wf-tag",children:["A ",a.amplitude,"px"]}),n.jsxs("span",{className:"wf-tag",children:["λ ",a.wavelength,"px"]}),n.jsxs("span",{className:"wf-tag",children:["k≈",(M/Math.max(a.wavelength,1)).toFixed(4)," rad/px"]}),n.jsx("span",{className:"wf-tag",children:e?"duration 0 (reduce)":`${a.duration}ms`}),n.jsx("span",{className:"wf-tag",children:a.direction==="up"?c("↑ 自下向上","↑ from bottom"):a.direction==="down"?c("↓ 自上向下","↓ from top"):a.direction==="left"?c("→ 自左向右","→ from left"):c("← 自右向左","← from right")})]}),n.jsx("p",{className:"wf-note",children:c("点击后新主题色以波浪液面上涨覆盖,覆盖完成瞬间翻转主题 / The new theme floods in as a wave surface; the theme flips the instant coverage completes. Click again mid-wave: the old run finishes instantly, the new one plays in full.","The new theme floods in as a wave surface; the theme flips the instant coverage completes. Click again mid-wave: the old run finishes instantly, the new one plays in full.")})]}),n.jsx("svg",{className:"wf-flood","aria-hidden":"true",focusable:"false",children:n.jsx("path",{ref:j,className:"wf-flood-body"})}),n.jsx("button",{type:"button",className:"wf-toggle","data-fx-toggle":!0,onClick:D,children:c("切换主题 Toggle","Toggle")}),n.jsx("style",{children:K})]})})}export{rt as default};
