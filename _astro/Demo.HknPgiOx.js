import{j as r}from"./jsx-runtime.D_zvdyIk.js";import{r as n}from"./index.DLkBFFtG.js";import{g as i}from"./color.wuk2HjYX.js";import{D as f}from"./DemoStage.C_NDLoeZ.js";import"./platform-capabilities.B_ZGtmfQ.js";import"./shareLink.m3Dz0cQV.js";const p=`
/* 顶部 44px 安全距:首段小标题不得压进左上角舞台铭牌(.stage-plate,y 13–40 且宽达 377px);
   四段卡片(含相对颜色行)须整体落在 560px 舞台内,内距/间隙按新预算收紧 */
.cf-scene { position: absolute; inset: 0; overflow: auto; padding: 44px 16px 8px; display: flex; flex-direction: column; gap: 6px; font-size: 12px; }
.cf-sec {
  border: 1px solid rgba(0, 0, 0, 0.1); border-radius: 12px; background: #fff; color: #1c1b1f; /* 白色分区的字写死深色,不随站点主题 (V25) */
  padding: 7px 12px; display: flex; flex-direction: column; gap: 4px;
  animation: cf-in 0.4s ease-out both;
}
.cf-sec b.cf-title { font-size: 12.5px; }
.cf-sec p { margin: 0; font-size: 11px; color: #5b6472; line-height: 1.5; }
.cf-strip { display: flex; flex-wrap: wrap; gap: 8px; }
.cf-chip {
  min-width: 96px; flex: 1; border-radius: 10px; padding: 6px 10px;
  display: flex; flex-direction: column; gap: 2px; font-size: 10.5px; line-height: 1.35;
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.08);
}
.cf-chip small { font-variant-numeric: tabular-nums; } /* 子标签不再降透明度:叠在品牌色上会把对比度拉到 AA 以下 (V25) */
/* ── 派生条:每条先写静态兜底,再在 @supports 内覆写(补研 12§8 回退纪律)── */
.cf-base    { background: #0088F2; color: #ffffff; }
.cf-hover   { background: #0072CC; color: #ffffff; }
.cf-active  { background: #005FA8; color: #ffffff; }
.cf-soft    { background: #e5f2ff; color: #0b3a63; }
.cf-border  { background: #ffffff; color: #0b63b8; border: 2px solid rgba(0, 136, 242, 0.4); } /* 白底上的品牌色文字加深到 AA (V25) */
.cf-onbrand { background: #deeeff; color: #0b3a63; }
@supports (color: color-mix(in oklab, red, blue)) {
  .cf-base   { background: var(--cf-brand); }
  .cf-hover  { background: color-mix(in oklab, var(--cf-brand), black calc(var(--cf-hover-mix))); }
  .cf-active { background: color-mix(in oklab, var(--cf-brand), black calc(var(--cf-hover-mix) * 2)); }
  .cf-soft   { background: color-mix(in oklab, var(--cf-brand) calc(var(--cf-soft-bg)), transparent); color: #0b3a63; }
  .cf-border { border: 2px solid color-mix(in oklab, var(--cf-brand) calc(var(--cf-border-mix)), transparent); color: color-mix(in oklab, var(--cf-brand), black 26%); }
  .cf-onbrand{ background: color-mix(in oklab, var(--cf-brand), white 85%); color: #0b3a63; }
}
/* ── 空间实验室:data-space 四档显式规则(var 直接进插值空间位置的兼容性不作假设)── */
.cf-labRow { display: flex; flex-wrap: wrap; gap: 8px; }
.cf-swatch { flex: 1; min-width: 108px; border-radius: 10px; padding: 12px 10px 6px; text-align: center; font-size: 10.5px; color: #1c1b1f; box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.08); position: relative; }
.cf-swatch small { display: block; font-size: 9.5px; }
.cf-mixCur  { background: #93a6b5; }
.cf-mixSrgb { background: color-mix(in srgb, #0088F2, oklch(0.72 0.19 140) 50%); }
.cf-mixLong { background: #8a4bd0; }
@supports (color: color-mix(in oklab, red, blue)) {
  .cf-mixCur  { background: color-mix(in oklab, var(--cf-brand), oklch(0.72 0.19 140) 50%); }
  .cf-scene[data-space="srgb"]        .cf-mixCur { background: color-mix(in srgb, var(--cf-brand), oklch(0.72 0.19 140) 50%); }
  .cf-scene[data-space="oklch"]       .cf-mixCur { background: color-mix(in oklch, var(--cf-brand), oklch(0.72 0.19 140) 50%); }
  .cf-scene[data-space="srgb-linear"] .cf-mixCur { background: color-mix(in srgb-linear, var(--cf-brand), oklch(0.72 0.19 140) 50%); }
  .cf-mixLong { background: color-mix(in oklch longer hue, var(--cf-brand), oklch(0.72 0.19 140) 50%); }
}
/* ── 百分比归一化(补研 12§11 三规则)── */
.cf-normRow { display: flex; flex-wrap: wrap; gap: 8px; }
.cf-norm {
  flex: 1; min-width: 96px; border-radius: 10px; padding: 12px 10px 6px; text-align: center;
  font-size: 10.5px; color: #1c1b1f; box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.08);
  background:
    repeating-conic-gradient(rgba(0, 0, 0, 0.08) 0% 25%, transparent 0% 50%) 0 0 / 14px 14px,
    #ffffff;
}
.cf-normA { background: #ffffff; }
.cf-normB { background: #ffffff; }
.cf-normC { background: #ffffff; }
@supports (color: color-mix(in oklab, red, blue)) {
  .cf-normA { background: color-mix(in oklab, var(--cf-brand), white); }
  .cf-normB { background: color-mix(in oklab, var(--cf-brand) 25%, white); }
  .cf-normC { background:
    repeating-conic-gradient(rgba(0, 0, 0, 0.08) 0% 25%, transparent 0% 50%) 0 0 / 14px 14px,
    color-mix(in oklab, var(--cf-brand) 30%, white 30%); }
}
/* ── 相对颜色行:整体 @supports 探测(MDN 原文探针,补研 12§8)── */
.cf-relWrap { display: none; }
.cf-relBtn {
  border: 0; border-radius: 999px; padding: 6px 16px; font-size: 12.5px; font-weight: 600; cursor: pointer;
  background: #0088F2; color: #fff;
}
.cf-relBtn:hover { background: #0072CC; }
.cf-alpha {
  border-radius: 10px; padding: 10px 12px; font-size: 11px; color: #0b3a63;
  background: repeating-conic-gradient(rgba(0, 0, 0, 0.08) 0% 25%, transparent 0% 50%) 0 0 / 14px 14px, #ffffff;
}
@supports (color: rgb(from red r g calc(b + 30%))) {
  .cf-relWrap { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
  .cf-relBtn { background: var(--cf-brand); }
  .cf-relBtn:hover { background: rgb(from var(--cf-brand) calc(r * 0.85) calc(g * 0.85) calc(b * 0.85)); }
  .cf-alpha { background: repeating-conic-gradient(rgba(0, 0, 0, 0.08) 0% 25%, transparent 0% 50%) 0 0 / 14px 14px, rgb(from var(--cf-brand) r g b / calc(alpha - 0.25)); }
}
.cf-relOff {
  display: flex; padding: 9px 12px; border-radius: 10px; background: #fff4e5; color: #7a4b00; font-size: 11px;
}
@supports (color: rgb(from red r g calc(b + 30%))) {
  .cf-relOff { display: none; }
}
.cf-chips { display: flex; gap: 2px; padding: 3px; border-radius: 999px; background: #e6e9ee; align-self: flex-start; }
.cf-chips button {
  border: 0; border-radius: 999px; padding: 3px 11px; font-size: 11.5px; cursor: pointer;
  color: #374151; background: transparent;
}
.cf-chips button[aria-pressed="true"] { background: #fff; font-weight: 650; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.14); }
.cf-note { font-size: 11px; color: #5b6472; line-height: 1.5; margin: 0; }
@keyframes cf-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) {
  .cf-sec { animation: none; }
  .cf-relBtn { transition: none; }
}
`;function h({entryId:o,schema:s}){const a=i(o,s),[e,l]=n.useState(()=>a.get("space"));return n.useEffect(()=>a.subscribe(()=>{l(a.get("space"))}),[a]),r.jsxs(f,{entryId:o,schema:s,children:[r.jsxs("div",{className:"cf-scene","data-space":e,children:[r.jsxs("div",{className:"cf-sec",style:{animationDelay:"0ms"},children:[r.jsx("b",{className:"cf-title",children:"派生条:一个 --brand 变量 → 全套交互态 Derived strip: one --brand → all states"}),r.jsxs("div",{className:"cf-strip",children:[r.jsxs("span",{className:"cf-chip cf-base",children:["base",r.jsx("small",{children:"var(--cf-brand)"})]}),r.jsxs("span",{className:"cf-chip cf-hover",children:["hover",r.jsxs("small",{children:["mix black ","calc(var(--cf-hover-mix))"]})]}),r.jsxs("span",{className:"cf-chip cf-active",children:["active",r.jsx("small",{children:"black ×2(24%)"})]}),r.jsxs("span",{className:"cf-chip cf-soft",children:["soft bg",r.jsx("small",{children:"mix transparent"})]}),r.jsxs("span",{className:"cf-chip cf-border",children:["border",r.jsx("small",{children:"40% 掺 transparent"})]}),r.jsxs("span",{className:"cf-chip cf-onbrand",children:["on-brand",r.jsx("small",{children:"white 85%"})]})]}),r.jsx("p",{children:"配方取自补研 12§11 片段;on-brand 文字对品牌底本会话实测 3.06:1——过 UI/大字档、不过正文 AA, 派生色必须复核(阈值见 WCAG,调研 06§17)。"})]}),r.jsxs("div",{className:"cf-sec",style:{animationDelay:"60ms"},children:[r.jsx("b",{className:"cf-title",children:"空间实验室 Space lab:同一条 mix(brand 50%, 绿 oklch(0.72 0.19 140))"}),r.jsx("div",{className:"cf-chips",role:"group","aria-label":"插值空间 Interpolation space",children:["oklab","srgb","oklch","srgb-linear"].map(c=>r.jsx("button",{type:"button","aria-pressed":e===c,onClick:()=>a.set("space",c),children:c},c))}),r.jsxs("div",{className:"cf-labRow",children:[r.jsxs("span",{className:"cf-swatch cf-mixCur",children:["in ",e,r.jsx("small",{children:"当前空间 current space"})]}),r.jsxs("span",{className:"cf-swatch cf-mixSrgb",children:["in srgb(固定)",r.jsx("small",{children:"对照:默认空间易发灰 defaults gray"})]}),r.jsxs("span",{className:"cf-swatch cf-mixLong",children:["in oklch longer hue",r.jsx("small",{children:"色相插值策略 hue strategy(调研 06§4)"})]})]}),r.jsx("p",{children:"选型指引(MDN,补研 12§11):模拟色光 → xyz/srgb-linear;感知均匀 → oklab/lab;避免变灰 → oklch/lch; 匹配 sRGB 设备 → srgb。不写 in 默认 sRGB 插值。"})]}),r.jsxs("div",{className:"cf-sec",style:{animationDelay:"120ms"},children:[r.jsx("b",{className:"cf-title",children:"百分比归一化 Percentage normalization(补研 12§11)"}),r.jsxs("div",{className:"cf-normRow",children:[r.jsxs("span",{className:"cf-norm cf-normA",children:["双省 → 各 50%",r.jsx("small",{children:"mix(brand, white)"})]}),r.jsxs("span",{className:"cf-norm cf-normB",children:["单省 → 补足 100%",r.jsx("small",{children:"mix(brand 25%, white) = 25/75"})]}),r.jsxs("span",{className:"cf-norm cf-normC",children:["和 <100% → alpha 乘数",r.jsx("small",{children:"mix(brand 30%, white 30%) = 60% 不透明"})]})]}),r.jsx("p",{children:"第三格垫了棋盘格透出半透明;p1+p2<100% 等效向 transparent 混入,两者 0% 则整条无效。 与 transparent 混合只能降不透明度,提升/运算 alpha 用相对颜色。"})]}),r.jsxs("div",{className:"cf-sec",style:{animationDelay:"180ms"},children:[r.jsx("b",{className:"cf-title",children:"相对颜色 Relative color:rgb(from …) 通道运算"}),r.jsxs("div",{className:"cf-relWrap",children:[r.jsx("button",{type:"button",className:"cf-relBtn",children:"hover 我:hover = rgb(from brand calc(r*.85) …)"}),r.jsx("span",{className:"cf-alpha",children:"alpha 运算:rgb(from var(--cf-brand) r g b / calc(alpha - 0.25))——棋盘格透出降 alpha 结果"})]}),r.jsx("div",{className:"cf-relOff",children:"当前浏览器不支持相对颜色语法,已隐藏演示行(@supports 探测,MDN 原文探针)。"}),r.jsx("p",{children:"rgb 通道在 calc 内解析为 0–255 数字:calc(g + 25) 合法、calc(g + 25%) 无效(补研 12§11); Safari 16.4 旧语法要求通道带百分比,用 @supports 分支(补研 12§8)。Evil Martians 的 oklch calc(l + 0.1) hover 工作流同思路(调研 06§2)。"})]})]}),r.jsx("style",{children:p})]})}export{h as default};
