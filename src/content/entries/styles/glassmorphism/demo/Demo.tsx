import { useEffect, useState } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import { withBase } from "@/lib/urls";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
}

type Backdrop = "alps" | "nebula" | "gradient";

const BACKDROPS: { id: Backdrop; zh: string; en: string }[] = [
  { id: "alps", zh: "雪山", en: "Alps photo" },
  { id: "nebula", zh: "星空", en: "Nebula photo" },
  { id: "gradient", zh: "渐变", en: "Gradient" },
];

/** 嵌套圆角采样角:45°(对角线)+ 前后各两档,共 5 个(规格:45° 及至少 4 个采样角) */
const ARC_ANGLES = [15, 30, 45, 60, 75];

/**
 * 外弧(半径 R,圆心 C1)与内弧(半径 r,圆心 C2)沿共同法线的间距。
 * C2 相对 C1 的偏移 d = P + r − R(内层盒四边各内缩 P);
 * d = 0(即 r = R − P)时两弧同心,任意角间距恒等于 P —— 这正是平行条件。
 * 同一 token 套两层(r = R)时 d = P,角部间隙沿对角线方向外扩。
 * 出处:kill-ai-slop 图鉴(Apache-2.0)「Nested corners」条目的算术规则的几何推导。
 */
function arcGap(R: number, P: number, r: number, deg: number): number {
  const d = P + r - R;
  const rad = (deg * Math.PI) / 180;
  const c = Math.cos(rad) + Math.sin(rad);
  const disc = R * R - d * d * (1 - c * c);
  if (disc < 0) return NaN; // 射线不再与外弧相交(极端参数)
  return d * c + Math.sqrt(disc) - r;
}

const css = `
.demo-stage {
  --glass-blur: 20px;
  --glass-fill: oklch(1 0 0 / 0.15);
  --glass-border: oklch(1 0 0 / 0.3);
  --glass-radius: 20px;
}
.gm-scene { position: absolute; inset: 0; overflow: hidden; }
.gm-bg { position: absolute; inset: 0; }
.gm-bg img,
.gm-gradient { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.gm-gradient {
  background:
    radial-gradient(60% 80% at 18% 22%, oklch(0.72 0.19 300 / 0.9), transparent 70%),
    radial-gradient(50% 70% at 82% 18%, oklch(0.78 0.15 85 / 0.85), transparent 68%),
    radial-gradient(70% 90% at 70% 85%, oklch(0.62 0.2 165 / 0.9), transparent 72%),
    oklch(0.32 0.08 265);
}
.gm-card {
  position: absolute;
  left: 50%;
  top: 50%;
  translate: -50% -50%;
  width: min(340px, calc(100% - 32px));
  padding: 24px 26px;
  background-color: var(--glass-fill);
  border: 1px solid var(--glass-border);
  border-radius: var(--glass-radius);
  -webkit-backdrop-filter: blur(var(--glass-blur));
  backdrop-filter: blur(var(--glass-blur));
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.25);
  /* dd-08(视觉评审·深色桌面):正文实测对比 3.73:1(<4.5 AA)——0.82 透明度把
     深色文字向亮背景洗淡。文字加深到 #131b2e(对实测最亮背景 (155,136,139)
     ≈5.2:1,AA 达标)且正文不再降透明度;深色变体在下方整卡反白,不受影响 */
  color: #131b2e;
  animation: gm-in 0.5s ease-out both;
}
.gm-card::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: rgba(17, 25, 40, 0.55);
  opacity: 0;
  transition: opacity 0.25s ease;
}
.gm-scene[data-variant="dark"] .gm-card { color: #f5f7fa; }
.gm-scene[data-variant="dark"] .gm-card::before { opacity: 1; }
.gm-card > * { position: relative; }
/* 标题降为 p 后,显式钉住原 h3 视觉(含对 .gm-card p 规则的 opacity/line-height 反制) */
.gm-card .gm-card-title { margin: 0 0 8px; font-size: 18px; font-weight: 650; line-height: 1.3; opacity: 1; }
/* dd-08:正文 opacity 1(原 0.82 是 3.73:1 不达标主因),颜色随 .gm-card 加深 */
.gm-card p { margin: 0 0 16px; font-size: 13px; line-height: 1.6; opacity: 1; }
/* VR-10(视觉评审·浅色与移动端):360px 下双语按钮文案「主操作/Action」被拆两行
   ——nowrap 保单行文案,wrap 允许整体换行兜底(窄卡不溢出) */
.gm-actions { display: flex; gap: 10px; flex-wrap: wrap; }
.gm-btn {
  border: 1px solid var(--glass-border);
  border-radius: calc(var(--glass-radius) / 2);
  padding: 7px 16px;
  font-size: 13px;
  cursor: pointer;
  color: inherit;
  white-space: nowrap;
}
.gm-btn-primary { background: rgba(30, 90, 220, 0.85); border-color: transparent; color: #fff; }
.gm-btn-ghost { background: transparent; }
.gm-toolbar {
  position: absolute;
  right: 12px;
  top: 12px;
  display: flex;
  gap: 2px;
  padding: 3px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.35);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
}
/* 窄屏(≤480px)钉到场景左下角:徽标在左上、卡片居中,左下是唯一空闲区 */
@media (max-width: 480px) {
  .gm-toolbar {
    top: auto;
    bottom: 12px;
    left: 12px;
    right: auto;
  }
}
.gm-toolbar button {
  border: 0;
  border-radius: 999px;
  padding: 4px 12px;
  font-size: 12px;
  cursor: pointer;
  color: rgba(255, 255, 255, 0.75);
  background: transparent;
  position: relative;
}
/* VR-09(视觉评审·浅色与移动端):背景切换钮命中区仅 ~26px(移动端该演示唯一
   可交互控件,误触率最高)——::after 扩热区至 ≈42px(全站 ::after 处方,
   spec §7);视觉药丸保持 26px 不变 */
.gm-toolbar button::after {
  content: "";
  position: absolute;
  inset: -8px;
}
.gm-toolbar button[aria-pressed="true"] { background: rgba(255, 255, 255, 0.25); color: #fff; }
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .gm-card { background-color: color-mix(in srgb, var(--glass-fill) 100%, #c7cfdb 65%); }
}
/* ── 嵌套圆角形态(24 号前沿刷新 R1-C):外框圆角 R、内边距 P 可调,──
   内层圆角 = max(0, R − P) 时两段弧才平行。对照形态「同一 token 套两层」
   是 AI 生成界面最常见破绽之一(kill-ai-slop 图鉴,Apache-2.0)。 */
.gm-scene[data-form="glass"] .gm-nested { display: none; }
.gm-scene[data-form="nested"] .gm-card { display: none; }
.gm-nested {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 18px 16px 44px;
}
.gm-nest-pair { display: flex; gap: 14px; flex-wrap: wrap; justify-content: center; }
.gm-nest-frame {
  margin: 0;
  width: min(250px, 100%);
  display: flex;
  flex-direction: column;
  gap: 6px;
  /* 嵌套形态为静态定位:复用绝对定位 .gm-card 的 gm-in(终态 translate:-50% -50%)
     会把位移永久固化(2026-12-09 复核实测左移 125px/上移 58px 被裁切)——
     本形态只做透明度入场 */
  animation: gm-fade 0.5s ease-out both;
}
.gm-nest-frame[data-kind="wrong"] { animation-delay: 0.08s; }
.gm-nest-outer {
  padding: var(--glass-pad);
  border: 1px solid var(--glass-border);
  border-radius: var(--glass-radius);
  background-color: var(--glass-fill);
  -webkit-backdrop-filter: blur(var(--glass-blur));
  backdrop-filter: blur(var(--glass-blur));
  color: #131b2e;
  animation: gm-fade 0.5s ease-out both;
}
.gm-nest-inner {
  padding: 12px 16px;
  border: 1px solid var(--glass-border);
  background: color-mix(in srgb, var(--glass-fill) 100%, #1a2130 55%);
  /* 内层不再叠 backdrop-filter:玻璃叠玻璃会让透出层互相发浑(本条目 avoid 清单) */
}
.gm-nest-frame[data-kind="correct"] .gm-nest-inner {
  border-radius: max(0px, calc(var(--glass-radius) - var(--glass-pad)));
}
/* 对照:同一个圆角 token 原样套在两层上——弧心错位 P,角部间隙外扩 */
.gm-nest-frame[data-kind="wrong"] .gm-nest-inner { border-radius: var(--glass-radius); }
.gm-nest-cap {
  margin: 0;
  font-size: 11px;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.82);
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.45);
}
.gm-nest-cap b { color: #fff; font-weight: 650; }
.gm-nest-readout {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  justify-content: center;
  max-width: min(560px, 100%);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}
.gm-nest-readout .gm-chip {
  padding: 2px 10px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.42);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  color: rgba(255, 255, 255, 0.85);
  white-space: nowrap;
}
.gm-nest-readout .gm-chip b { color: #fff; font-weight: 650; }
.gm-nest-readout [data-ok="1"] { color: rgb(190 255 205 / 0.95); }
.gm-nest-readout [data-ok="0"] { color: rgb(255 205 195 / 0.98); }
@media (max-width: 640px) {
  .gm-nested { padding-bottom: 66px; }
}
@keyframes gm-in {
  from { opacity: 0; translate: -50% calc(-50% + 10px); }
  to { opacity: 1; translate: -50% -50%; }
}
/* 嵌套形态专用:纯透明度入场(静态定位,禁用位移) */
@keyframes gm-fade {
  from { opacity: 0; }
  to { opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
  .gm-card { animation: none; }
  .gm-card::before { transition: none; }
  .gm-nest-frame, .gm-nest-outer { animation: none; }
}
`;

/**
 * 毛玻璃演示:毛玻璃卡片悬浮于彩色照片/渐变背景之上。
 * blur / fill / border / radius / padding 为 CSS 变量型参数(经 DemoStage 注入 .demo-stage);
 * variant / form 为 JS 型参数——订阅 store 后切换 data-variant / data-form,由 demo 内 CSS 消费。
 * nested 形态(24 号前沿刷新 R1-C):外框圆角 R、内边距 P 可调,内层圆角 = max(0, R−P),
 * 与「同一 token 套两层」的对照并列,读数断言两弧间距在 45° + 4 个采样角恒为 P(误差<0.5px)。
 */
export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const [variant, setVariant] = useState(() => store.get("variant") as string);
  const [form, setForm] = useState(() => store.get("form") as string);
  const [radius, setRadius] = useState(() => store.get("radius") as number);
  const [pad, setPad] = useState(() => store.get("padding") as number);
  const [backdrop, setBackdrop] = useState<Backdrop>("alps");

  useEffect(
    () =>
      store.subscribe(() => {
        setVariant(store.get("variant") as string);
        setForm(store.get("form") as string);
        setRadius(store.get("radius") as number);
        setPad(store.get("padding") as number);
      }),
    [store],
  );

  const innerR = Math.max(0, radius - pad);
  const degenerate = radius <= 0 || pad <= 0 || innerR <= 0;
  const gapsCorrect = ARC_ANGLES.map((a) => arcGap(radius, pad, innerR, a));
  // 同一 token(r=R):两弧圆心沿对角线错位 √2·P,角部两弧相交、间隙不再恒定——
  // 射线采样公式在该形态不成立(2026-12-09 复核),改报解析的弧心错位量。
  const offsetSame = Math.hypot(pad, pad);
  const devCorrect = degenerate
    ? NaN
    : Math.max(...gapsCorrect.map((g) => Math.abs(g - pad)));
  const devSame = degenerate ? NaN : offsetSame - pad;
  const fmt = (n: number) => (Number.isFinite(n) ? n.toFixed(1) : "—");

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="gm-scene" data-variant={variant} data-form={form}>
        <div className="gm-bg">
          {/* 装饰性背景照(a11y-img-aria-hidden-005):alt="" 之外再补
              aria-hidden="true",不依赖任何祖先隐藏(首页 hero 复用本 demo) */}
          {backdrop === "gradient" ? (
            <div className="gm-gradient" />
          ) : (
            <img
              src={withBase(`photos/glass-${backdrop}.jpg`)}
              alt=""
              aria-hidden="true"
              width={1600}
              height={1067}
              /* hg-02(视觉评审·首页回归 r4):首屏 hero 的衬底照(默认 alps)是
                 毛玻璃成立的对照面,lazy 曾让 r4 截图/弱网首帧露网格底——改
                 eager + 高抓取优先级(首页 hero 静态直出本 demo) */
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
          )}
        </div>
        <div className="gm-card">
          {/* 卡片标题用 p + 类名而非 h3(a11y-h3-skip-001 同族):demo 道具卡的
              标签不是页面文档结构标题——首页 hero(本 demo 静态直出)会形成
              h1→h3 跳级(WCAG 1.3.1),条目页水合后同理 */}
          <p className="gm-card-title">毛玻璃卡片 Glass Card</p>
          <p>
            背景越丰富,玻璃越立体 / Glass only reads as glass over a rich backdrop.
          </p>
          <div className="gm-actions">
            <button type="button" className="gm-btn gm-btn-primary">主操作 Action</button>
            <button type="button" className="gm-btn gm-btn-ghost">取消 Cancel</button>
          </div>
        </div>
        {/* 嵌套圆角形态(24 号前沿刷新 R1-C):左 = 正确配方 max(0, R−P),右 = 同一 token 套两层。
            标题同 gm-card 惯例用 p + 类名,不做页面结构标题(WCAG 1.3.1) */}
        <div className="gm-nested" aria-label="嵌套圆角对照 Nested-corner comparison">
          <div className="gm-nest-pair">
            <figure className="gm-nest-frame" data-kind="correct">
              <div className="gm-nest-outer">
                <div className="gm-nest-inner">
                  <p className="gm-nest-cap"><b>内层 max(0, R−P)</b> / inner = max(0, R−P)</p>
                </div>
              </div>
              <figcaption className="gm-nest-cap">
                正确:内层圆角 <b>{innerR}px</b> / two arcs concentric
              </figcaption>
            </figure>
            <figure className="gm-nest-frame" data-kind="wrong">
              <div className="gm-nest-outer">
                <div className="gm-nest-inner">
                  <p className="gm-nest-cap"><b>同一 token R</b> / same token on both</p>
                </div>
              </div>
              <figcaption className="gm-nest-cap">
                对照:弧心错位 P / arc centers drift apart by P
              </figcaption>
            </figure>
          </div>
          <div className="gm-nest-readout" aria-live="polite">
            <span className="gm-chip">
              R = <b>{radius}px</b> · P = <b>{pad}px</b> → 内层圆角 = <b>{innerR}px</b>
            </span>
            <span
              className="gm-chip"
              data-ok={degenerate ? undefined : devCorrect < 0.5 ? "1" : "0"}
            >
              {degenerate
                ? "P ≥ R:内层退直角(max(0,·) 兜底) / P ≥ R clamps the inner radius to 0"
                : `间距采样 ${ARC_ANGLES.join("/")}° 恒 = ${pad}px(Δmax ${fmt(devCorrect)}px < 0.5 ✓ 两弧平行)`}
            </span>
            <span
              className="gm-chip"
              data-ok={degenerate ? undefined : devSame < 0.5 ? "1" : "0"}
            >
              {degenerate
                ? "调大 P 或 R 后重测角部间隙 / raise P or R to see the corner gap"
                : `同一 token:弧心沿对角线错位 ${fmt(offsetSame)}px(理想 = P = ${fmt(pad)}px,外扩 ${fmt(Math.max(0, devSame))}px,两弧在角部相交)✗ AI 生成界面最常见破绽`}
            </span>
          </div>
        </div>
        <div className="gm-toolbar" role="group" aria-label="背景切换 Backdrop switcher">
          {BACKDROPS.map((b) => (
            <button
              key={b.id}
              type="button"
              aria-pressed={backdrop === b.id}
              title={b.en}
              onClick={() => setBackdrop(b.id)}
            >
              {b.zh}
            </button>
          ))}
        </div>
      </div>
      <style>{css}</style>
    </DemoStage>
  );
}
