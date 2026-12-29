import { useEffect, useRef, useState } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";
import { demoT, type DemoLocale } from "@/lib/demo-locale";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

interface GooParams {
  stdDeviation: number;
  alphaSlope: number;
  alphaIntercept: number;
  composite: string;
  duration: number;
}

type ThemeName = "dark" | "light";
type Side = "left" | "right";

/**
 * Gooey 演示:轨道内滑块在两端锚球间液态滑动(滑块 + 两枚跟随液滴,全部在一个
 * 套 goo 滤镜的容器里)。
 * stdDeviation / alphaSlope / alphaIntercept / composite / duration 为 JS 型参数——
 * 订阅 store 后驱动:前两者直接拼进 feColorMatrix 的 values(alpha 行 0 0 0 slope intercept,
 * RGB 行恒等保色),composite 换最后一级 feBlend/feComposite atop,duration 驱动 CSS 过渡。
 * - 切换钮:滑块立即向目标端滑出(CSS transition,进行中再次点击天然重定向),
 *   主题在滑到位瞬间原子提交;
 * - prefers-reduced-motion:滑移直落(时长视作 0,data-fx-duration 同步为 0);
 * - 滤镜失效时滑块仍正常滑动(功能零损失,只是无融合)。
 * 数值出处:stdDeviation 10 + alpha 18/-7 + atop 为 Bebber 原方逐字(调研 20§2.4);
 * 300ms + cubic-bezier(0.4,0,0.2,1) 取 §6.4 逐字配方;融合临界间隙 ≈ 1σ~1.3σ(spike 20a S6)。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const readParams = (): GooParams => ({
    stdDeviation: store.get("stdDeviation") as number,
    alphaSlope: store.get("alphaSlope") as number,
    alphaIntercept: store.get("alphaIntercept") as number,
    composite: store.get("composite") as string,
    duration: store.get("duration") as number,
  });
  const [params, setParams] = useState<GooParams>(readParams);
  const [theme, setTheme] = useState<ThemeName>("dark");
  const [side, setSide] = useState<Side>("left");
  const [reduced, setReduced] = useState(false);

  const paramsRef = useRef(params);
  paramsRef.current = params;
  const themeRef = useRef<ThemeName>("dark");
  const timerRef = useRef<number | null>(null);

  /** 滑块位姿即时切换(过渡可中断重定向);主题在到位瞬间原子提交 */
  const commit = (t: ThemeName) => {
    themeRef.current = t;
    setTheme(t);
    setSide(t === "dark" ? "left" : "right");
  };

  const onToggle = () => {
    // 上一段过渡的提交计时器取消:滑块由 CSS transition 从当前位姿平滑重定向,不停在半途
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const target: ThemeName = themeRef.current === "dark" ? "light" : "dark";
    setSide(target === "dark" ? "left" : "right");
    if (reduced || paramsRef.current.duration <= 0) {
      commit(target);
      return;
    }
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      commit(target);
    }, Math.max(0, paramsRef.current.duration));
  };

  // 参数面板 → demo:任一参数改动即时生效(滤镜属性重渲染、时长走 CSS 变量)
  useEffect(
    () =>
      store.subscribe(() => {
        setParams(readParams());
      }),
    // readParams 依赖 store,以本 effect 为准
    [store],
  );

  // prefers-reduced-motion:reduce → 时长视作 0,点击瞬时完成
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // 卸载兜底:取消提交计时器
  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  // 滤镜 id 带条目名,避免同页多实例冲突
  const filterId = `goo-${entryId.replace(/[^a-z0-9]+/gi, "-")}`;

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div
        className="gf-stage"
        data-fx-stage=""
        data-fx-theme={theme}
        data-fx-duration={reduced ? "0" : String(Math.max(0, Math.round(params.duration)))}
        data-reduced={reduced ? "true" : "false"}
        style={{ "--gf-dur": `${params.duration}ms` } as React.CSSProperties}
      >
        {/* goo 滤镜定义:alpha 行 0 0 0 slope intercept,RGB 三行恒等(原方逐字结构);
            filter region 外扩 + .gf-liquid inset:-24px 的出血层,双保险防 blur 在容器边被裁 */}
        <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
          <filter id={filterId} x="-30%" y="-40%" width="160%" height="180%">
            <feGaussianBlur in="SourceGraphic" stdDeviation={params.stdDeviation} result="blur" />
            <feColorMatrix
              in="blur"
              type="matrix"
              values={`1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${params.alphaSlope} ${params.alphaIntercept}`}
              result="goo"
            />
            {params.composite === "atop" ? (
              <feComposite in="SourceGraphic" in2="goo" operator="atop" />
            ) : (
              <feBlend in="SourceGraphic" in2="goo" />
            )}
          </filter>
        </svg>
        <div className="gf-page">
          <p className="gf-title">{t("Gooey 液态切换钮 Gooey Toggle", "Gooey Toggle")}</p>
          <div className="gf-chips" aria-hidden="true">
            <span className="gf-chip">stdDeviation {params.stdDeviation}px</span>
            <span className="gf-chip">
              alpha ×{params.alphaSlope} {params.alphaIntercept}
            </span>
            <span className="gf-chip">{params.composite === "atop" ? "feComposite atop" : "feBlend"}</span>
            <span className="gf-chip">{reduced ? "duration 0 (reduce)" : `${params.duration}ms`}</span>
            <span className="gf-chip">{side === "left" ? t("端:左 left", "left") : t("端:右 right", "right")}</span>
          </div>
          <p className="gf-note">
            {t(
              "滑块滑向另一端时膜颈拉伸、到位与锚球融合;融合临界间隙 ≈ 1σ~1.3σ / The knob stretches a goo neck toward the far anchor and fuses on arrival; the critical fusion gap is ≈ 1σ–1.3σ. Click again mid-slide — the slide retargets instantly.",
              "The knob stretches a goo neck toward the far anchor and fuses on arrival; the critical fusion gap is ≈ 1σ–1.3σ. Click again mid-slide — the slide retargets instantly.",
            )}
          </p>
        </div>
        <div className="gf-liquid-wrap">
          <div className="gf-track" aria-hidden="true">
            <div className="gf-liquid" data-side={side} style={{ filter: `url(#${filterId})` }}>
              <span className="gf-anchor gf-anchor-left" />
              <span className="gf-anchor gf-anchor-right" />
              <span className="gf-sat gf-sat-a" />
              <span className="gf-sat gf-sat-b" />
              <span className="gf-knob" />
            </div>
          </div>
        </div>
        <button type="button" className="gf-toggle" data-fx-toggle onClick={onToggle}>
          {t("切换主题 Toggle", "Toggle")}
        </button>
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}

const css = `
/* 舞台主题令牌只作用于本舞台(不动站点主题);data-fx-theme 切换令牌组 */
.gf-stage {
  position: absolute; inset: 0; overflow: hidden;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 16px; padding: var(--plate-h, 40px) 8px 8px;
  --gf-bg-dark: #12161f;
  --gf-bg-light: #eef1f6;
  --gf-fg-dark: #e8ecf4;
  --gf-fg-light: #1b2230;
  --gf-line-dark: rgba(255, 255, 255, 0.16);
  --gf-line-light: rgba(15, 23, 42, 0.16);
  --gf-panel-dark: rgba(255, 255, 255, 0.06);
  --gf-panel-light: rgba(15, 23, 42, 0.05);
  /* 液体色 = demo 设计值:两主题下都对轨道底色高对比 */
  --gf-liquid-dark: #d8e4f6;
  --gf-liquid-light: #26324a;
  background: var(--gf-bg-dark);
  color: var(--gf-fg-dark);
}
.gf-stage[data-fx-theme="light"] { background: var(--gf-bg-light); color: var(--gf-fg-light); }
.gf-stage[data-fx-theme="dark"] { --gf-liquid: var(--gf-liquid-dark); --gf-line: var(--gf-line-dark); --gf-panel: var(--gf-panel-dark); }
.gf-stage[data-fx-theme="light"] { --gf-liquid: var(--gf-liquid-light); --gf-line: var(--gf-line-light); --gf-panel: var(--gf-panel-light); }
.gf-page {
  position: relative; z-index: 1;
  display: flex; flex-direction: column; gap: 7px; align-items: center;
  pointer-events: none;
}
.gf-title { margin: 0; font-size: 16px; font-weight: 650; letter-spacing: 0.02em; }
.gf-chips { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; font-size: 12px; font-variant-numeric: tabular-nums; }
.gf-chip { padding: 1px 10px; border-radius: 999px; border: 1px solid var(--gf-line); background: var(--gf-panel); }
.gf-note { max-width: 560px; margin: 0; font-size: 12px; line-height: 1.6; opacity: 0.75; text-align: center; }
/* 轨道(不进滤镜);.gf-liquid 是唯一套 goo 的容器(原方三诫:滤镜加容器、留出血区)
   —— inset:-24px 让容器比内容大一圈,blur 光晕不触容器边 */
.gf-liquid-wrap { flex: 0 0 auto; }
.gf-track {
  position: relative; width: 236px; height: 68px;
  border: 1px solid var(--gf-line); border-radius: 999px;
}
.gf-liquid { position: absolute; inset: -24px; }
.gf-liquid span { position: absolute; background: var(--gf-liquid); border-radius: 50%; will-change: translate; }
/* 以下坐标均相对出血容器(轨道坐标 + 24);两端锚球与滑块同径:到位即完全重合 = 融合 */
.gf-anchor { width: 52px; height: 52px; top: 31px; }
.gf-anchor-left { left: 31px; }
.gf-anchor-right { left: 200px; }
/* 滑块:translate 过渡(§6.4 逐字曲线);data-side 挂在 .gf-liquid 容器上统一驱动;
   行程 169px 到位恰与右锚球重合 */
.gf-knob { width: 52px; height: 52px; left: 31px; top: 31px;
  transition-property: translate; transition-duration: var(--gf-dur, 300ms);
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1); }
.gf-liquid[data-side="right"] .gf-knob { translate: 169px 0; }
/* 跟随液滴:延迟过渡制造「拖尾膜颈」,到位后与锚球贴合(间隙 ≤ 融合阈值 ≈ 1σ) */
.gf-sat-a { width: 20px; height: 20px; left: 58px; top: 47px;
  transition-property: translate; transition-duration: var(--gf-dur, 300ms); transition-delay: 55ms;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1); }
.gf-liquid[data-side="right"] .gf-sat-a { translate: 118px 0; }
.gf-sat-b { width: 12px; height: 12px; left: 88px; top: 51px;
  transition-property: translate; transition-duration: var(--gf-dur, 300ms); transition-delay: 110ms;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1); }
.gf-liquid[data-side="right"] .gf-sat-b { translate: 106px 0; }
.gf-stage[data-reduced="true"] .gf-knob,
.gf-stage[data-reduced="true"] .gf-sat-a,
.gf-stage[data-reduced="true"] .gf-sat-b { transition-duration: 0s; transition-delay: 0s; }
.gf-toggle {
  position: absolute; top: 12px; right: 12px; z-index: 3;
  border: 1px solid var(--gf-line); border-radius: 999px;
  padding: 6px 14px; font-size: 12px; cursor: pointer;
  background: var(--gf-panel); color: inherit;
}
.gf-toggle:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
`;
