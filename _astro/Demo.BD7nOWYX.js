import{j as a}from"./jsx-runtime.D_zvdyIk.js";import{r as n}from"./index.DLkBFFtG.js";import{g as T}from"./color.wuk2HjYX.js";import{D as z,d as D}from"./DemoStage.Dx5wmvI7.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const A=[{kind:"success",zh:"成功",en:"Success"},{kind:"error",zh:"失败",en:"Error"},{kind:"warning",zh:"警告",en:"Warning"},{kind:"info",zh:"信息",en:"Info"}],C=s=>({success:s("已保存到草稿箱 Saved to drafts","Saved to drafts"),error:s("网络错误,保存失败 Network error","Network error, failed to save"),warning:s("存储空间不足 Storage almost full","Storage almost full"),info:s("已同步 3 项更改 3 changes synced","3 changes synced")}),M=`
.demo-stage { --toast-accent: #1677ff; }
.tst-page {
  position: absolute; inset: 0;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px;
}
.tst-page-title { margin: 0; font-size: 13px; color: var(--text-faint); }
.tst-btns { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; }
/* dark-4(视觉精修 R5·dark):触发按钮随站点主题(--surface-2 底 / --text 字)——
   曾硬编码 #fff + rgba(0,0,0,.88)(AntD 浅色默认),在暗色页里是全视口最亮的
   元素、比 hero 和舞台内容都抢眼。几何尺寸(padding 7px 14px / 13px 字)保持
   AntD 复刻不动;提示卡片(.tst-card)是被复刻的产物,保留 antd 浅色白底以
   忠实原样式,由 .tst-hint 文案说明。hover 用全站交互语义 --accent(spec §2.1
   「全站可交互语义只有 --accent 一个蓝」;antd 蓝 #1677ff 只保留在被复刻卡片内) */
.tst-btn {
  border: 1px solid var(--border); border-radius: 8px; padding: 7px 14px;
  font-size: 13px; cursor: pointer; background: var(--surface-2); color: var(--text);
  position: relative;
}
/* dark-7(视觉精修 R5·dark):360 档该页的主要交互元素实高 ≈35px,低于全站
   §7 44px 触控纪律——::after 扩边处方(35+10=45px),视觉尺寸不动 */
.tst-btn::after {
  content: ""; position: absolute; inset: -5px;
}
.tst-btn:hover { border-color: var(--accent); color: var(--accent); }
.tst-hint { margin: 0; font-size: 12px; color: var(--text-faint); }
.tst-stack {
  position: absolute; inset: 0; z-index: 20;
  display: flex; flex-direction: column; gap: 10px; padding: 14px;
  pointer-events: none; overflow: hidden;
}
.tst-stack[data-placement="top-left"] { align-items: flex-start; justify-content: flex-start; }
.tst-stack[data-placement="top-center"] { align-items: center; justify-content: flex-start; }
.tst-stack[data-placement="top-right"] { align-items: flex-end; justify-content: flex-start; }
.tst-stack[data-placement="bottom-left"] { align-items: flex-start; justify-content: flex-end; }
.tst-stack[data-placement="bottom-center"] { align-items: center; justify-content: flex-end; }
.tst-stack[data-placement="bottom-right"] { align-items: flex-end; justify-content: flex-end; }
/* 弹簧宿主:逐帧直写 transform(调研 10 §7.4),--tst-from 仅作首帧占位
   (起点 = 自身高度 200% 外滑入,react-hot-toast 入场,调研 10 §5.1) */
.tst-item {
  position: relative;
  max-width: min(340px, 100%);
  pointer-events: auto;
  transform: translate3d(0, var(--tst-from, 0px), 0);
  will-change: transform;
}
/* 卡片层:视觉 + react-hot-toast 同款缩放/淡入(0.35s 过冲 bezier,调研 10 §5.1) */
.tst-card {
  display: flex; align-items: center; gap: 8px;
  padding: 9px 14px;
  background: #fff; border: 1px solid #f0f0f0; border-radius: 8px;
  box-shadow: 0 1px 2px 0 rgba(0,0,0,.05), 0 1px 6px -1px rgba(0,0,0,.03), 0 2px 4px 0 rgba(0,0,0,.03);
  font-size: 13px; color: rgba(0, 0, 0, 0.88);
  animation: tst-card-in 0.35s cubic-bezier(0.21, 1.02, 0.73, 1) both;
}
.tst-item[data-kind="success"] { --toast-accent: #52c41a; }
.tst-item[data-kind="error"] { --toast-accent: #ff4d4f; }
.tst-item[data-kind="warning"] { --toast-accent: #faad14; }
.tst-item[data-kind="info"] { --toast-accent: #1677ff; }
.tst-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--toast-accent); flex: none; }
@keyframes tst-card-in {
  from { transform: scale(0.6); opacity: 0.5; }
  to { transform: scale(1); opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
  .tst-item { transform: none; }
  .tst-card { animation: none; }
}
`;function $(){return typeof window<"u"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches}function F({toast:s,duration:u,stiffness:g,damping:d,isTop:t,onDone:h}){const b=n.useRef(null),l=n.useRef({x:Number.NaN,v:0}),f=n.useRef(0);return n.useEffect(()=>{const r=window.setTimeout(()=>h(s.id),u);return()=>window.clearTimeout(r)},[s.id,u,h]),n.useEffect(()=>{const r=b.current;if(!r)return;if(cancelAnimationFrame(f.current),$()){l.current={x:0,v:0},r.style.transform="translate3d(0, 0, 0)";return}let{x:o,v:c}=l.current;if(Number.isNaN(o)){const i=r.offsetHeight||44;o=t?-2*i:2*i,c=0}let k=performance.now();const w=.002,y=i=>{const m=Math.min((i-k)/1e3,.03333333333333333);k=i;const v=-g*o-d*c;c+=v*m,o+=c*m,r.style.transform=`translate3d(0, ${o}px, 0)`,l.current={x:o,v:c},Math.abs(c)>.01||Math.abs(o)>w?f.current=requestAnimationFrame(y):(l.current={x:0,v:0},r.style.transform="translate3d(0, 0, 0)")};return r.style.transform=`translate3d(0, ${o}px, 0)`,f.current=requestAnimationFrame(y),()=>cancelAnimationFrame(f.current)},[g,d,t]),a.jsx("div",{ref:b,className:"tst-item",role:"alert","data-kind":s.kind,style:{"--tst-from":`${t?"-":""}120px`},children:a.jsxs("div",{className:"tst-card",children:[a.jsx("span",{className:"tst-dot","aria-hidden":"true"}),s.text]})})}function K({entryId:s,schema:u,locale:g}){const d=D(g),t=T(s,u),[h,b]=n.useState(()=>t.get("duration")),[l,f]=n.useState(()=>t.get("placement")),[r,o]=n.useState(()=>t.get("maxCount")),[c,k]=n.useState(()=>t.get("stiffness")),[w,y]=n.useState(()=>t.get("damping")),[i,m]=n.useState([]),v=n.useRef(1),j=C(d);n.useEffect(()=>t.subscribe(()=>{b(t.get("duration")),f(t.get("placement")),o(t.get("maxCount")),k(t.get("stiffness")),y(t.get("damping"))}),[t]);const E=e=>{m(x=>{const p=[...x,{id:v.current,kind:e,text:j[e]}];return v.current+=1,p.length>r?p.slice(p.length-r):p})},N=n.useCallback(e=>{m(x=>x.filter(p=>p.id!==e))},[]);n.useEffect(()=>{if(i.length===0)return;const e=x=>{x.key==="Escape"&&m([])};return window.addEventListener("keydown",e),()=>window.removeEventListener("keydown",e)},[i.length]);const S=l.startsWith("top"),R=typeof document<"u"&&document.documentElement.lang.startsWith("en")?"Click to fire, Esc clears all; the entrance spring is driven by panel stiffness/damping. Toast cards keep AntD's light default style — they are the replicated artifact, not site chrome.":"点按钮触发,Esc 清空全部;入场弹簧由面板 stiffness/damping 驱动。提示卡片为 antd 浅色默认样式——它是被复刻的产物,不随站点主题。";return a.jsxs(z,{entryId:s,schema:u,children:[a.jsxs("div",{className:"tst-page",children:[a.jsx("p",{className:"tst-page-title",children:d("页面内容 Page content","Page content")}),a.jsx("div",{className:"tst-btns",role:"group","aria-label":d("触发全局提示 Trigger toasts","Trigger toasts"),children:A.map(e=>a.jsx("button",{type:"button",className:"tst-btn",onClick:()=>E(e.kind),children:d(`${e.zh} ${e.en}`,e.en)},e.kind))}),a.jsx("p",{className:"tst-hint",children:R})]}),a.jsx("div",{className:"tst-stack","data-placement":l,children:i.map(e=>a.jsx(F,{toast:e,duration:h,stiffness:c,damping:w,isTop:S,onDone:N},e.id))}),a.jsx("style",{children:M})]})}export{K as default};
