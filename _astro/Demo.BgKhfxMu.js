import{j as m}from"./jsx-runtime.D_zvdyIk.js";import{r}from"./index.DLkBFFtG.js";import{g as _}from"./color.wuk2HjYX.js";import{D as B}from"./DemoStage.C_NDLoeZ.js";import{D as F}from"./clock.C45SNQFC.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";function N(t){let n=t>>>0;return()=>{n=n+1831565813|0;let e=Math.imul(n^n>>>15,1|n);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function O(t){const{durationSteps:n,autoPlay:e=!1,loop:p=!1,initialSpeed:c=1}=t,b=r.useRef(t.onTick);b.current=t.onTick;const x=r.useRef(null);x.current===null&&(x.current=new F({durationSteps:n,loop:p,initialSpeed:c,onStep:o=>{k(o),b.current?.(o)},onState:()=>d()}));const s=x.current,[h,k]=r.useState(s.step),[f,i]=r.useState(s.playing),[v,g]=r.useState(s.speed),[u,a]=r.useState(s.loop);function d(){i(s.playing),g(s.speed),a(s.loop)}return r.useEffect(()=>{e&&s.play()},[s]),r.useEffect(()=>{const o=x.current;return()=>{o?.dispose()}},[s]),{step:h,playing:f,speed:v,loop:u,durationSteps:s.duration,play:()=>s.play(),pause:()=>s.pause(),toggle:()=>s.toggle(),setSpeed:o=>s.setSpeed(o),setLoop:o=>{a(o),s.setLoop(o)},scrubTo:o=>{s.scrubTo(o),k(s.step)},restart:()=>s.restart()}}function H(){const[t,n]=r.useState(()=>typeof window>"u"||typeof window.matchMedia!="function"?!1:window.matchMedia("(prefers-reduced-motion: reduce)").matches);return r.useEffect(()=>{if(typeof window>"u"||typeof window.matchMedia!="function")return;const e=window.matchMedia("(prefers-reduced-motion: reduce)"),p=()=>n(e.matches);return p(),e.addEventListener("change",p),()=>e.removeEventListener("change",p)},[]),t}const I=["video/webm;codecs=vp9","video/webm;codecs=vp8","video/webm"];function q(t){try{return typeof MediaRecorder<"u"&&MediaRecorder.isTypeSupported(t)}catch{return!1}}function L(){if(typeof window>"u")return{supported:!1,reason:"非浏览器环境(SSR)"};if(typeof MediaRecorder>"u")return{supported:!1,reason:"MediaRecorder 不可用(浏览器不支持)"};if(typeof HTMLCanvasElement>"u"||typeof HTMLCanvasElement.prototype.captureStream!="function")return{supported:!1,reason:"canvas.captureStream 不可用(浏览器不支持)"};const t=I.find(n=>q(n));return t?{supported:!0,reason:"ok",mimeType:t}:{supported:!1,reason:"无受支持的 webm 编码档(isTypeSupported 全 false)"}}async function J(t,n){const e=Math.min(60,Math.max(1,n.seconds)),p=Math.min(120,Math.max(1,Math.floor(n.fps??60))),c=L();if(!c.supported||!c.mimeType)throw new Error(`recordCanvasToWebm: 环境不支持(${c.reason})`);const b=c.mimeType,x=t.captureStream(p),s=new MediaRecorder(x,{mimeType:b,videoBitsPerSecond:8e6}),h=[];s.ondataavailable=a=>{a.data&&a.data.size>0&&h.push(a.data)};const k=new Promise((a,d)=>{s.onstop=()=>a(),s.onerror=()=>d(new Error("MediaRecorder 录制失败(onerror)"))});s.start(250);const f=Date.now(),i=f+e*1e3;let v=!1;const g=()=>{v=!0};n.signal?.addEventListener("abort",g);try{for(;Date.now()<i&&!(v||(await new Promise(a=>setTimeout(a,Math.min(200,Math.max(1,i-Date.now())))),n.onProgress?.(Math.min(1,(Date.now()-f)/(e*1e3))),v)););}finally{n.signal?.removeEventListener("abort",g),n.onProgress?.(1),s.state!=="inactive"&&s.stop(),x.getTracks().forEach(a=>a.stop())}if(await k,h.length===0)return null;const u=new Blob(h,{type:b});return{blob:u,mimeType:b,bytes:u.size,seconds:e}}function X(t,n){const e=URL.createObjectURL(t),p=document.createElement("a");p.href=e,p.download=n,document.body.appendChild(p),p.click(),p.remove(),setTimeout(()=>URL.revokeObjectURL(e),4e3)}const G=[.5,1,2],D={.5:"0.5×",1:"1×",2:"2×"};function K(t){const{clock:n,seed:e,speed:p,getCanvas:c,recordSeconds:b=4,recordName:x="demo-kit"}=t,[s,h]=r.useState(null),[k,f]=r.useState(!1),[i,v]=r.useState(0),g=r.useRef(null);r.useEffect(()=>(h(L()),()=>g.current?.abort()),[]);const u=r.useCallback(l=>{if(!e)return;const w=Math.floor(Number(l.target.value));if(!Number.isFinite(w))return;const y=e.min??1,S=e.max??9999;e.onChange(Math.min(S,Math.max(y,w)))},[e]),a=r.useCallback(async()=>{const l=c?.();if(!l||k)return;const w=new AbortController;g.current=w,f(!0),v(0),n.scrubTo(0),n.play();try{const y=await J(l,{seconds:b,fps:60,signal:w.signal,onProgress:v});if(y&&y.bytes>0){const S=e?`-seed${e.value}`:"";X(y.blob,`${x}${S}.webm`)}}catch(y){console.info("[demo-kit] 录制失败:",y)}finally{g.current=null,f(!1),v(0)}},[c,n,b,x,e,k]),d=e?.min??1,o=e?.max??9999;return m.jsxs("div",{className:"dkc-bar",role:"group","aria-label":"演示控制 Demo playback controls",children:[m.jsx("button",{type:"button",className:"dkc-btn","data-dkc":"play","aria-pressed":n.playing,"aria-label":n.playing?"暂停 Pause":"播放 Play",title:n.playing?"暂停 Pause":"播放 Play",onClick:()=>n.toggle(),children:n.playing?"❚❚":"▶"}),m.jsx("button",{type:"button",className:"dkc-btn","data-dkc":"rewind","aria-label":"回到起点 Restart from step 0",title:"回到起点 Restart",onClick:()=>n.restart(),children:"⟲"}),p&&m.jsx("div",{className:"dkc-speeds",role:"group","aria-label":"速度 Speed",children:G.map(l=>m.jsx("button",{type:"button",className:"dkc-speed","data-dkc":"speed","data-speed":l,"aria-pressed":p.value===l,"aria-label":`速度 ${D[l]}`,onClick:()=>p.onChange(l),children:D[l]},l))}),m.jsx("input",{type:"range",className:"dkc-scrub","data-dkc":"scrub",min:0,max:n.durationSteps,step:1,value:n.step,"aria-label":`进度 scrub(step ${n.step}/${n.durationSteps})`,"aria-valuetext":`step ${n.step} of ${n.durationSteps}`,onChange:l=>n.scrubTo(Number(l.target.value))}),m.jsxs("span",{className:"dkc-step","data-dkc":"step","aria-hidden":"true",children:[String(n.step).padStart(3,"0"),"/",n.durationSteps]}),e&&m.jsxs("label",{className:"dkc-seed",children:[m.jsx("span",{className:"dkc-seed-tag","aria-hidden":"true",children:"seed"}),m.jsx("input",{type:"number",className:"dkc-seed-input","data-dkc":"seed",min:d,max:o,step:1,value:e.value,"aria-label":`随机种子 seed(${d}–${o})`,onChange:u})]}),s?.supported&&c&&m.jsx("button",{type:"button",className:"dkc-rec","data-dkc":"record","aria-label":k?`REC ${Math.round(i*100)}% — 录制中 recording`:`REC — 录制 ${b} 秒导出 webm Record ${b}s to webm`,title:s.reason==="ok"?`录制导出 webm(${b}s)`:s.reason,disabled:k,onClick:()=>void a(),children:k?`● ${Math.round(i*100)}%`:"● REC"}),m.jsx("style",{children:Q})]})}const Q=`
.dkc-bar {
  display: flex; align-items: center; flex-wrap: wrap;
  column-gap: 8px; row-gap: 16px; /* 行距 = 可见盒外上下扩边之和 + 1px(见上方说明 ③) */
  width: 100%; margin-top: 10px; padding: 8px 10px;
  border: 1px solid var(--border); border-radius: 10px;
  background: var(--surface); color: var(--text-dim);
}
.dkc-bar:focus-within { border-color: var(--accent); }
.dkc-btn, .dkc-speed, .dkc-rec {
  appearance: none; border: 1px solid var(--border); border-radius: 8px;
  background: var(--surface-2); color: var(--text-dim);
  min-width: 34px; height: 30px; padding: 0 10px;
  font: inherit; font-size: 13px; cursor: pointer;
  display: inline-flex; align-items: center; justify-content: center;
  position: relative;
}
.dkc-btn::after { content: ""; position: absolute; inset: -8px -4px; } /* play↔rewind 间距 8px:各取一半 */
.dkc-speed::after { content: ""; position: absolute; inset: -8px -2px; } /* 速度钮间距 4px:各取一半 */
.dkc-rec::after { content: ""; position: absolute; inset: -8px -2px; } /* 2px 横向只为盖住圆角四角 */
.dkc-btn { font-size: 11px; letter-spacing: 0.05em; }
.dkc-btn:hover, .dkc-speed:hover, .dkc-rec:hover { color: var(--text); border-color: var(--accent); }
.dkc-btn:focus-visible, .dkc-speed:focus-visible, .dkc-rec:focus-visible, .dkc-scrub:focus-visible, .dkc-seed-input:focus-visible {
  outline: 2px solid var(--accent); outline-offset: 2px;
}
.dkc-btn[aria-pressed="true"], .dkc-speed[aria-pressed="true"] {
  background: var(--accent-dim); border-color: var(--accent); color: var(--text);
}
.dkc-speeds { display: inline-flex; gap: 4px; }
.dkc-speed { min-width: 40px; font-variant-numeric: tabular-nums; }
.dkc-scrub { flex: 1 1 140px; min-width: 120px; accent-color: var(--accent); height: 44px; }
.dkc-step {
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 12px; font-variant-numeric: tabular-nums;
  color: var(--text-faint); min-width: 66px; text-align: center;
}
.dkc-seed { display: inline-flex; align-items: center; gap: 6px; position: relative; }
.dkc-seed::after { content: ""; position: absolute; inset: -7px 0; }
.dkc-seed-tag {
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-faint);
}
.dkc-seed-input {
  position: relative; z-index: 1; /* 盖在 .dkc-seed::after 之上:输入框本体与步进箭头直接可点 */
  width: 76px; height: 30px; padding: 0 8px;
  border: 1px solid var(--border); border-radius: 8px;
  background: var(--surface-2); color: var(--text);
  font: inherit; font-size: 13px; font-variant-numeric: tabular-nums;
}
.dkc-rec[disabled] { opacity: 0.6; cursor: progress; }
.dkc-rec { color: var(--text); font-variant-numeric: tabular-nums; }
`,$=240,A=720,Y=405,M=Math.PI*2,Z=`
/* demo-clock 舞台:canvas 横向铺满、内部逻辑 720×405(DPR 缩放出清晰位图);
   ≤900 单栏档顶部预留铭牌带 --plate-h,与 slot-spring 同纪律(绝对填充不压铭牌) */
.dc-stage { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; padding: 8px; }
@media (max-width: 900px) {
  .dc-stage { position: static; width: 100%; padding: var(--plate-h, 40px) 8px 8px; }
}
.dc-canvas-wrap { width: min(640px, calc(100% - 16px)); } /* V26:原 720px(高 405)时画布上沿被舞台裁掉 15px、第二段说明被下沿裁掉;收到 640px 后画布 + 控制条 + 两段说明整体落进舞台 */
.dc-stage > .dkc-bar { width: 100%; } /* 控制条与舞台内容同宽(见 JSX 里的说明) */
.dc-canvas {
  display: block; width: 100%; height: auto; aspect-ratio: 16 / 9;
  border: 1px solid var(--border); border-radius: 10px; background: var(--surface);
}
.dc-hint { max-width: 620px; margin: 0; font-size: 12px; color: var(--text-faint); line-height: 1.6; text-align: left; }
.dc-hint + .dc-hint { margin-top: 6px; }
.dc-hint-tag {
  display: inline-block; margin-right: 8px; padding: 1px 8px;
  border: 1px solid var(--border); border-radius: 999px; background: var(--surface);
  font-family: var(--font-mono); font-size: 11px; font-weight: 500;
  letter-spacing: 0.08em; text-transform: uppercase;
}
.dc-sr { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
`;function ee(t,n,e,p,c,b,x){t.clearRect(0,0,n,e);const s=n/2,h=e/2,k=Math.min(n,e);for(let f=0;f<b.waves;f+=1){const i=N((p^1374496523+f)>>>0),v=e*(.1+.06*i()),g=2+Math.floor(i()*4),u=i()*M,a=e*(.3+.16*f);t.globalAlpha=.85-.22*f,t.strokeStyle=f===0?x.accent:x.accentStrong,t.lineWidth=1.5,t.beginPath();for(let d=0;d<=n;d+=4){const o=d/n,l=a+v*Math.sin(o*M*g+u+c*.05*(f+1))+v*.35*Math.sin(o*M*(g*1.7)-c*.03);d===0?t.moveTo(d,l):t.lineTo(d,l)}t.stroke()}for(let f=0;f<b.particles;f+=1){const i=N((Math.imul(p,2654435761)^Math.imul(f+1,2246822507))>>>0),v=i()*M,g=k*(.16+.3*i()),u=(.004+.016*i())*(i()<.5?1:-1),a=.5+.2*i(),d=i()*M,o=1.2+2.4*i(),l=i()*M,y=i()<.35?x.accentStrong:x.accent,S=Math.cos(d),C=Math.sin(d);for(let R=b.ghosts;R>=0;R-=1){const T=c-R*2,E=v+T*u,P=Math.cos(E)*g,j=Math.sin(E)*g*a,z=s+P*S-j*C,W=h+P*C+j*S,U=R===0?1:(1-R/(b.ghosts+1))*.55,V=.55+.4*Math.abs(Math.sin(l+T*.02));t.globalAlpha=Math.min(1,U*V),t.fillStyle=y,t.beginPath(),t.arc(z,W,R===0?o:o*(1-R/(b.ghosts+2)),0,M),t.fill()}}t.globalAlpha=.5,t.strokeStyle=x.textFaint,t.lineWidth=1,t.beginPath(),t.moveTo(s-8,h),t.lineTo(s+8,h),t.moveTo(s,h-8),t.lineTo(s,h+8),t.stroke(),t.globalAlpha=.25,t.beginPath(),t.arc(s,h,k*.46,0,M),t.stroke(),t.globalAlpha=1}function ie({entryId:t,schema:n}){const e=_(t,n),p=()=>({seed:e.get("seed"),speed:Number(e.get("speed")),particles:e.get("particles"),ghosts:e.get("ghosts"),waves:e.get("waves")}),[c,b]=r.useState(p),x=H(),s=r.useRef(null),h=r.useRef(null);r.useEffect(()=>e.subscribe(()=>{b(p())}),[e]);const k=r.useRef({accent:"#6db2ff",accentStrong:"#9cc9ff",textFaint:"#8b96a3"}),f=r.useCallback(()=>{const u=s.current;if(!u||typeof getComputedStyle!="function")return;const a=getComputedStyle(u),d=a.getPropertyValue("--accent").trim(),o=a.getPropertyValue("--accent-strong").trim(),l=a.getPropertyValue("--text-faint").trim();d&&(k.current={accent:d,accentStrong:o,textFaint:l})},[]),i=r.useCallback(u=>{const a=h.current;if(!a)return;const d=a.getContext("2d");if(!d)return;const o=Math.min(2,Math.max(1,typeof window>"u"?1:window.devicePixelRatio||1)),l=a.clientWidth||A,w=Math.round(l*Y/A),y=Math.round(l*o),S=Math.round(w*o);(a.width!==y||a.height!==S)&&(a.width=y,a.height=S),f(),d.setTransform(o,0,0,o,0,0),ee(d,l,w,c.seed,u,c,k.current)},[c,f]),v=r.useRef(i);v.current=i;const g=O({durationSteps:$,loop:!0,autoPlay:!x,initialSpeed:c.speed,onTick:u=>v.current(u)});return r.useEffect(()=>{g.setSpeed(c.speed)},[c.speed]),r.useEffect(()=>{i(g.step)},[i]),r.useEffect(()=>{const u=s.current,a=h.current;if(!u||!a||typeof ResizeObserver!="function")return;const d=new ResizeObserver(()=>v.current(g.step));return d.observe(a),()=>d.disconnect()},[]),m.jsx(B,{entryId:t,schema:n,children:m.jsxs("div",{className:"dc-stage",children:[m.jsx("div",{className:"dc-canvas-wrap",ref:s,children:m.jsx("canvas",{ref:h,className:"dc-canvas",role:"img","aria-label":`确定性演示台:seed ${c.seed},${c.particles} 枚粒子 + ${c.waves} 层波形,固定步长 16.67ms`})}),m.jsx(K,{clock:g,seed:{value:c.seed,min:1,max:9999,onChange:u=>e.set("seed",u)},speed:{value:c.speed,onChange:u=>e.set("speed",String(u))},getCanvas:()=>h.current,recordSeconds:4,recordName:"demo-clock"}),m.jsx("p",{className:"dc-hint",children:"场景 = f(seed, step) 纯函数:粒子与波形全部由 mulberry32(seed) 派生流解析重绘,scrub 倒拖也逐帧精确; 时钟固定步长 16.67ms,0.5×/1×/2× 只改真实时间→步数的换算。"}),m.jsxs("p",{className:"dc-hint",children:[m.jsx("span",{className:"dc-hint-tag",children:"RM"}),"reduced-motion 默认暂停,点播放为显式观看;不支持 MediaRecorder 的浏览器自动隐藏 ● REC(Safari 旧版等), 录制导出 4 秒 webm(step 0 起)。 The scene is a pure function of (seed, step): every dot and wave redraws analytically — scrubbing backwards lands exactly, same seed + same step replays frame-identical."]}),m.jsxs("p",{className:"dc-sr",children:["演示时钟:固定步长 ",$," 步循环画布动画,seed 控制随机布局,scrub 可拖到任意帧,录制按钮导出 webm 视频。"]}),m.jsx("style",{children:Z})]})})}export{ie as default};
