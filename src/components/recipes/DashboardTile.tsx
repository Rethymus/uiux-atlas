import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/types";

type Density = "comfortable" | "compact";

const DENSITIES: { id: Density; zh: string; en: string }[] = [
  { id: "comfortable", zh: "舒适", en: "Comfortable" },
  { id: "compact", zh: "紧凑", en: "Compact" },
];

/* 仪表盘数据卡 demo 的官方默认值(= 各组合条目 schema.json params 默认,
   与「复制复刻 Prompt」导出的参数快照同源):
   bento-grid cols=4/repeat(4,minmax(0,1fr)) · rowHeight 180px · gap 16px · radius 24px
   (superdesign.dev 调研配方;「bento grid」术语本身四家均无 → 未证实,16 号调研 §9);
   dataviz-dashboard-density comfortable:gap 8px(Grafana GRID_CELL_VMARGIN)/
   rowHeight 30px(GRID_CELL_HEIGHT)/字号阶梯 45/12/12/10(Power BI 官方示例);
   compact 演示档:间距减半 4px/行高 ×0.8=24px/callout 45→32/label 10→9(未证实);
   skeleton-loading pulse=1200ms(社区常见值,未证实)/direction=horizontal;
   magnetic-hover radius=0.45 · lerp=0.15(补研 12§5 实现片段默认) */
const css = `
.dt-scene { position: absolute; inset: 0; overflow: hidden; padding: 48px 12px 12px; display: flex; flex-direction: column; gap: 10px; } /* V26 顶部安全区:左上角是铭牌(.stage-plate,下缘 40px),内容从 48px 起排 */
/* ── 容器层 · bento 网格(styles/bento-grid 官方默认)── */
.dt-bento {
  position: relative;
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));   /* cols=4 */
  grid-auto-rows: 180px;                              /* rowHeight=180px:全部格子的节奏单位 */
  gap: 16px;                                          /* gap=16px:统一间隙是 bento 识别特征 */
}
.dt-cell {
  position: relative;
  min-width: 0;
  border: 1px solid var(--border);
  border-radius: 24px;                                /* radius=24px(标志值,区间 20–28px) */
  background: var(--surface);
  overflow: hidden;
}
/* 面板内密度 = dataviz-dashboard-density comfortable 官方默认 */
.dt-cell {
  --dvz-gap: 8px;    /* Grafana GRID_CELL_VMARGIN=8 */
  --dvz-row: 30px;   /* Grafana GRID_CELL_HEIGHT=30;KPI 面板 = 3 格 = 90px */
  --dvz-callout: 45px; /* Power BI 字号阶梯 45/12/12/10 */
  --dvz-label: 12px;
  --dvz-small: 10px;
  padding: calc(var(--dvz-gap) * 2);
  display: flex;
  flex-direction: column;
  gap: var(--dvz-gap);
}
.dt-scene[data-density="compact"] .dt-cell {
  --dvz-gap: 4px;    /* 演示档:间距减半 */
  --dvz-row: 24px;   /* 行高 ×0.8 */
  --dvz-callout: 32px; /* callout 45→32 */
  --dvz-small: 9px;  /* label 10→9(9px 逼近 AA 可读下限;官方无 compact 惯例,未证实) */
}
.dt-hero { grid-column: span 2; grid-row: span 2; }
.dt-kpi { grid-column: span 1; }
.dt-spark { grid-column: span 1; }
.dt-list { grid-column: span 2; }
.dt-label {
  margin: 0;
  font-size: var(--dvz-label);
  line-height: 1.35;
  color: var(--text-dim);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dt-callout {
  margin: 0;
  font-size: var(--dvz-callout);
  font-weight: 640;
  line-height: 1.1;
  letter-spacing: -0.01em;
  color: var(--text);
  font-variant-numeric: tabular-nums;
}
.dt-delta { margin: 0; font-size: var(--dvz-small); line-height: 1.35; color: oklch(0.72 0.14 155); font-variant-numeric: tabular-nums; }
.dt-spark svg { display: block; width: 100%; height: 100%; }
.dt-rows { display: flex; flex-direction: column; gap: var(--dvz-gap); min-height: 0; overflow: hidden; }
.dt-row {
  flex: none;
  height: var(--dvz-row);            /* 行高单元 = --dvz-row(30px/24px) */
  display: flex;
  align-items: center;
  gap: var(--dvz-gap);
  border-bottom: 1px solid var(--border);
  font-size: var(--dvz-small);
  color: var(--text-dim);
  font-variant-numeric: tabular-nums;
}
.dt-row b { font-weight: 550; color: var(--text); }
.dt-row .dt-row-val { margin-left: auto; }
.dt-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: var(--dvz-small);
  color: var(--text-dim);
}
/* ── 点缀层 · 磁吸按钮(motion/magnetic-hover 官方默认 radius 0.45 / lerp 0.15;
      触屏/减动效直出普通按压态,键盘聚焦走 focus-visible 不位移)── */
.dt-magnet {
  align-self: flex-start;
  position: relative;
  margin-top: auto;
  border: 1px solid var(--border-strong);
  border-radius: 10px;
  padding: 7px 16px;
  font-size: 13px;
  cursor: pointer;
  color: var(--text);
  background: var(--surface-2);
  white-space: nowrap;
  will-change: transform;
}
.dt-magnet::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: transparent; pointer-events: none; }
.dt-magnet:hover::after { background: color-mix(in srgb, var(--text) 8%, transparent); }   /* M3 hover +8%(内容色) */
.dt-magnet:active::after { background: color-mix(in srgb, var(--text) 10%, transparent); } /* M3 press +10% */
/* CSS 双保险:reduced-motion / 触屏无 hover 时磁吸位移整体失效 */
@media (prefers-reduced-motion: reduce), (hover: none) {
  .dt-magnet { transform: none !important; }
}
/* ── 密度工具栏(右上;ProTable「密度切换是一等工具栏能力」语义)── */
.dt-toolbar {
  position: absolute;
  right: 12px;
  top: 12px;
  display: flex;
  gap: 2px;
  padding: 3px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--bg) 72%, transparent);
  border: 1px solid var(--border);
}
.dt-toolbar button {
  position: relative;
  border: 0;
  border-radius: 999px;
  padding: 4px 12px;
  font-size: 12px;
  cursor: pointer;
  color: var(--text-dim);
  background: transparent;
}
.dt-toolbar button::after { content: ""; position: absolute; inset: -8px; } /* 热区 ≥42px */
.dt-toolbar button[aria-pressed="true"] { background: var(--surface-2); color: var(--text); }
/* ── 骨架层(motion/skeleton-loading):占位尺寸=真实卡片尺寸(同一 bento 模板),
      扫光脉动 1200ms 水平档(--skeleton-duration 官方默认);内容到达快速淡入、零位移 ── */
.dt-skel { position: relative; overflow: hidden; background: var(--surface-2); border-radius: 8px; }
.dt-skel::after {
  content: "";
  position: absolute;
  inset: 0;
  transform: translateX(-100%);
  background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--text) 7%, transparent), transparent);
  animation: dt-sweep var(--skeleton-duration, 1200ms) linear infinite; /* pulse=1200ms,horizontal */
}
@keyframes dt-sweep { to { transform: translateX(0); } }
.dt-skel-hero { flex: 1; }
.dt-skel-kpi { height: 34px; }
.dt-skel-row { height: 12px; }
.dt-skel-spark { flex: 1; }
.dt-cell[data-loading="true"] > :not(.dt-skel) { display: none; }
.dt-cell[data-loading="true"] { justify-content: stretch; gap: var(--dvz-gap); }
/* 内容到达:快速淡入覆盖(演示档 200ms = Ant motionDurationMid 口径;骨架→内容零位移) */
.dt-real { animation: dt-in 200ms ease-out both; }
@keyframes dt-in { from { opacity: 0; } to { opacity: 1; } }
/* ── 四层铭牌(mono 元数据纪律,同 GlassCardPro)── */
.dt-layers {
  position: absolute;
  left: 12px;
  bottom: 12px;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 8px 10px;
  border-radius: 10px;
  background: color-mix(in srgb, var(--bg) 78%, transparent);
  border: 1px solid var(--border);
  color: var(--text-dim);
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 11px;
  line-height: 1.45;
  pointer-events: none;
}
.dt-layers b { font-weight: 600; color: var(--text); }
.dt-status {
  position: absolute;
  left: 164px; /* V26:让开左上铭牌(宽 144px) */
  top: 12px;
  margin: 0;
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 11px;
  color: var(--text-dim);
}
/* bento 回退:不支持 Grid 的环境退化为纵向堆叠等宽卡片(条目 fallback 口径) */
@supports not (display: grid) {
  .dt-bento { display: flex; flex-direction: column; }
  .dt-cell { min-height: 96px; }
}
@media (max-width: 720px) {
  .dt-bento { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .dt-hero { grid-column: span 2; }
  .dt-list { grid-column: span 2; }
  .dt-layers { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .dt-skel::after { animation: none; transform: none; } /* 脉动停用,色块保持静态基色 */
  .dt-real { animation: none; }
}
`;

/** 骨架脉冲周期 = skeleton-loading 条目官方默认 1200ms(注入 --skeleton-duration) */
const SKELETON_PULSE_MS = 1200;
/** 首次加载模拟时长(演示档,取 1 个脉冲周期;Ant:骨架只用于第一次加载) */
const FIRST_LOAD_MS = 1200;
/** 磁吸参数 = magnetic-hover 条目官方默认 */
const MAGNET_RADIUS = 0.45;
const MAGNET_LERP = 0.15;

/** KPI 面板最小高度语义 = 3 行 × 行高(Grafana MIN_PANEL_HEIGHT=90px 口径) */
const KPI_MIN_ROWS = 3;

export default function DashboardTile({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const [loading, setLoading] = useState(true);
  const [density, setDensity] = useState<Density>("comfortable");
  const heroRef = useRef<HTMLDivElement>(null);
  const magnetRef = useRef<HTMLButtonElement>(null);

  /* 首次加载:骨架 1 个脉冲周期后换入真实内容(零位移,占位=真实尺寸) */
  useEffect(() => {
    if (!loading) return;
    const t = window.setTimeout(() => setLoading(false), FIRST_LOAD_MS);
    return () => window.clearTimeout(t);
  }, [loading]);

  /* 磁吸点缀:radius 0.45 / lerp 0.15 的逐帧插值;prefers-reduced-motion 或
     (hover: none) 时整体关闭(条目 fallback:大位移是前庭障碍典型触发源) */
  useEffect(() => {
    const hero = heroRef.current;
    const btn = magnetRef.current;
    if (!hero || !btn) return;
    const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqHover = window.matchMedia("(hover: none)");
    if (mqReduce.matches || mqHover.matches) return;
    let raf = 0;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    const tick = () => {
      cx += (tx - cx) * MAGNET_LERP; // lerp 0.15:每帧向目标逼近 15%
      cy += (ty - cy) * MAGNET_LERP;
      btn.style.transform = `translate(${cx.toFixed(2)}px, ${cy.toFixed(2)}px)`;
      raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      const b = btn.getBoundingClientRect();
      const dx = e.clientX - (b.left + b.width / 2);
      const dy = e.clientY - (b.top + b.height / 2);
      tx = dx * MAGNET_RADIUS; // 偏移 = 指针偏移 × radius 0.45
      ty = dy * MAGNET_RADIUS;
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
    };
    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerleave", onLeave);
    raf = requestAnimationFrame(tick);
    return () => {
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
      btn.style.transform = "";
    };
  }, [loading]);

  return (
    <div className="demo-stage">
      <span className="stage-plate" aria-hidden="true">
        <span className="stage-plate-dot" />
        Dashboard Tile
      </span>
      <div className="dt-scene" data-density={density}>
        <p className="dt-status" role="status">
          {loading
            ? zh
              ? "加载中…(骨架占位,尺寸 = 真实卡片)"
              : "Loading… (skeleton sized = real cards)"
            : zh
              ? "内容已就绪,零位移换载完成"
              : "Content ready; zero-shift swap done"}
        </p>
        {/* aria-busy 兜底:「正在加载」语义不只靠扫光动画传达(条目 fallback 纪律) */}
        <div className="dt-bento" aria-busy={loading}>
          {/* hero 格:bento 层级支配地位 + 磁吸按钮点缀 */}
          <div className="dt-cell dt-hero" data-loading={loading} ref={heroRef}>
            {loading ? (
              <>
                <div className="dt-skel dt-skel-row" style={{ width: "38%" }} />
                <div className="dt-skel dt-skel-kpi" style={{ width: "52%" }} />
                <div className="dt-skel dt-skel-hero" />
              </>
            ) : (
              <div className="dt-real" style={{ display: "flex", flexDirection: "column", gap: "var(--dvz-gap)", flex: 1, minHeight: 0 }}>
                <p className="dt-label">{zh ? "本周访客 Visitors · 7d" : "Visitors · 7d"}</p>
                <p className="dt-callout">84,213</p>
                <p className="dt-delta">+12.4% {zh ? "较上周 vs last week" : "vs last week"}</p>
                {/* 装饰性迷你折线(a11y-img-aria-hidden 同族:装饰图形 aria-hidden) */}
                <div className="dt-spark" style={{ flex: 1, minHeight: 0 }} aria-hidden="true">
                  <svg viewBox="0 0 200 56" preserveAspectRatio="none" role="presentation" focusable="false">
                    <polyline
                      points="0,44 20,40 40,42 60,33 80,35 100,26 120,28 140,18 160,21 180,12 200,8"
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth="2"
                    />
                    <polygon
                      points="0,44 20,40 40,42 60,33 80,35 100,26 120,28 140,18 160,21 180,12 200,8 200,56 0,56"
                      fill="color-mix(in srgb, var(--accent) 14%, transparent)"
                      stroke="none"
                    />
                  </svg>
                </div>
                <button type="button" className="dt-magnet" ref={magnetRef} onClick={() => setLoading(true)}>
                  {zh ? "重新加载 Reload" : "Reload"}
                </button>
              </div>
            )}
          </div>
          {/* KPI 格:面板最小高度语义 = 3 行 × --dvz-row(Grafana MIN_PANEL_HEIGHT=90px) */}
          <div className="dt-cell dt-kpi" data-loading={loading} style={{ minHeight: `calc(var(--dvz-row) * ${KPI_MIN_ROWS})` }}>
            {loading ? (
              <div className="dt-skel dt-skel-kpi" />
            ) : (
              <div className="dt-real" style={{ display: "flex", flexDirection: "column", gap: "var(--dvz-gap)" }}>
                <p className="dt-label">{zh ? "错误率 Error rate" : "Error rate"}</p>
                <p className="dt-callout" style={{ fontSize: `calc(var(--dvz-callout) * 0.62)` }}>
                  0.42%
                </p>
                <p className="dt-delta">−0.08pp</p>
              </div>
            )}
          </div>
          {/* 迷你柱格:柱高按 --dvz-row 比例,随密度档缩放 */}
          <div className="dt-cell dt-spark" data-loading={loading}>
            {loading ? (
              <div className="dt-skel dt-skel-spark" />
            ) : (
              <div className="dt-real" style={{ display: "flex", flexDirection: "column", gap: "var(--dvz-gap)", flex: 1, minHeight: 0 }}>
                <p className="dt-label">{zh ? "渠道转化 Conversion" : "Conversion"}</p>
                <div style={{ display: "flex", alignItems: "flex-end", gap: "var(--dvz-gap)", flex: 1, minHeight: 0 }} aria-hidden="true">
                  {[62, 84, 45, 73, 58, 91].map((v, i) => (
                    <span
                      key={i}
                      style={{
                        flex: 1,
                        height: `${v}%`,
                        background: "color-mix(in srgb, var(--accent) 72%, transparent)",
                        borderRadius: "3px 3px 0 0",
                        display: "block",
                      }}
                    />
                  ))}
                </div>
                <p className="dt-foot">
                  <span>P95 218ms</span>
                </p>
              </div>
            )}
          </div>
          {/* 列表格:行高单元 = --dvz-row,密度档整列缩放 */}
          <div className="dt-cell dt-list" data-loading={loading}>
            {loading ? (
              <>
                <div className="dt-skel dt-skel-row" style={{ width: "30%" }} />
                <div className="dt-skel" style={{ height: "var(--dvz-row)" }} />
                <div className="dt-skel" style={{ height: "var(--dvz-row)" }} />
                <div className="dt-skel" style={{ height: "var(--dvz-row)" }} />
              </>
            ) : (
              <div className="dt-real dt-rows">
                <p className="dt-label">{zh ? "服务状态 Services" : "Services"}</p>
                {[
                  { n: "api-gateway", s: "99.98%", r: "12ms" },
                  { n: "auth", s: "99.95%", r: "23ms" },
                  { n: "worker-queue", s: "99.91%", r: "41ms" },
                ].map((row) => (
                  <div className="dt-row" key={row.n}>
                    <b>{row.n}</b>
                    <span>{row.s}</span>
                    <span className="dt-row-val">{row.r}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        {/* 四层分工铭牌(mono 元数据纪律;默认值 = 条目 schema 官方默认) */}
        <p className="dt-layers" aria-hidden="true">
          <span>
            <b>1</b> bento: repeat(4,minmax(0,1fr)) · rows 180px · gap 16 · r24
          </span>
          <span>
            <b>2</b> density: gap {density === "comfortable" ? "8" : "4"}px · row {density === "comfortable" ? "30" : "24"}px · ladder 45/12/12/{density === "comfortable" ? "10" : "9"}
          </span>
          <span>
            <b>3</b> skeleton: 1200ms sweep · size = real · first-load only
          </span>
          <span>
            <b>4</b> magnet: r 0.45 · lerp 0.15 (accent)
          </span>
        </p>
        {/* 密度工具栏:切换只动间距/行高,字号阶梯基本不动 */}
        <div className="dt-toolbar" role="group" aria-label={zh ? "密度切换 Density" : "Density"}>
          {DENSITIES.map((d) => (
            <button key={d.id} type="button" aria-pressed={density === d.id} onClick={() => setDensity(d.id)}>
              {d.zh}
            </button>
          ))}
        </div>
      </div>
      <style>{css}</style>
    </div>
  );
}
