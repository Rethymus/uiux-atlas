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

interface BlobParams {
  duration: number;
  blobs: string;
}

type ThemeName = "dark" | "light";

/** 位姿表(相对舞台中心的 px 偏移):apart 分散位 / merged 聚拢位(重心叠、blur 区互融)。
 *  全部偏移控制在 ±96px 内:圆点半径 32 + blur 光晕 ~30px 后仍离舞台边 ≥ blur(出血前提,原方要点③) */
const POSES: Record<string, [number, number][]> = {
  "2-apart": [
    [-90, 0],
    [90, 0],
  ],
  "2-merged": [
    [-26, 0],
    [26, 0],
  ],
  "3-apart": [
    [-96, -52],
    [96, -52],
    [0, 78],
  ],
  "3-merged": [
    [-30, -8],
    [30, 8],
    [0, 30],
  ],
  "5-apart": [
    [-88, -56],
    [88, -56],
    [-88, 62],
    [88, 62],
    [0, 4],
  ],
  "5-merged": [
    [-34, -20],
    [34, -20],
    [-34, 22],
    [34, 22],
    [0, 2],
  ],
};

/**
 * 纯 CSS 形状融合演示:一个 filter:contrast() 的实底液体层 + N 颗 blur 高对比圆点。
 * duration / blobs 为 JS 型参数(订阅 store);contrast / blur 为 CSS 变量型参数
 * (经 DemoStage 注入 --cb-contrast / --cb-blur,demo 内 CSS 直接消费)。
 * - 切换钮:圆点立即在「分散↔聚拢」位姿间过渡(transform 过渡,再次点击天然重定向),
 *   主题在过渡完成瞬间原子提交;
 * - 两大前提(原方逐字,§2.7):液体层显式实底 + 墨色高对比——文字/控件全在滤镜层之外;
 * - prefers-reduced-motion:位置过渡直落(时长视作 0,data-fx-duration 同步为 0)。
 * 数值出处:contrast 20 / blur 15px / 显式实底 / 高对比 / padding 出血均取
 * Coyier《Shape Blobbing in CSS》逐字(调研 20§2.7);500ms 对齐 M3 大容器档(§5)。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const readParams = (): BlobParams => ({
    duration: store.get("duration") as number,
    blobs: store.get("blobs") as string,
  });
  const [params, setParams] = useState<BlobParams>(readParams);
  const [theme, setTheme] = useState<ThemeName>("dark");
  const [merged, setMerged] = useState(false);
  const [reduced, setReduced] = useState(false);

  const paramsRef = useRef(params);
  paramsRef.current = params;
  const themeRef = useRef<ThemeName>("dark");
  const timerRef = useRef<number | null>(null);

  /** 位姿即时切换(过渡可中断重定向);主题在过渡完成瞬间原子提交 */
  const commit = (t: ThemeName) => {
    themeRef.current = t;
    setTheme(t);
    setMerged(false);
  };

  const onToggle = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const target: ThemeName = themeRef.current === "dark" ? "light" : "dark";
    setMerged(true);
    if (reduced || paramsRef.current.duration <= 0) {
      commit(target);
      return;
    }
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      commit(target);
    }, Math.max(0, paramsRef.current.duration));
  };

  // 参数面板 → demo:任一参数改动即时生效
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

  const count = params.blobs === "2" ? 2 : params.blobs === "5" ? 5 : 3;
  const pose = POSES[`${count}-${merged ? "merged" : "apart"}`] ?? POSES["3-apart"];

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div
        className="cblob-stage"
        data-fx-stage=""
        data-fx-theme={theme}
        data-fx-duration={reduced ? "0" : String(Math.max(0, Math.round(params.duration)))}
        data-reduced={reduced ? "true" : "false"}
        style={{ "--cb-dur": `${params.duration}ms` } as React.CSSProperties}
      >
        {/* 液体层 = 唯一被 contrast() 的层:显式实底(原方要点①),层内只有高对比圆点(要点②) */}
        <div className="cblob-liquid" aria-hidden="true">
          {pose.map(([dx, dy], i) => (
            <span
              key={i}
              className="cblob-dot"
              style={{ transform: `translate(${dx}px, ${dy}px)` }}
            />
          ))}
        </div>
        <div className="cblob-page">
          <p className="cblob-title">{t("纯 CSS 形状融合 CSS Blobbing", "CSS Blobbing")}</p>
          <div className="cblob-chips" aria-hidden="true">
            <span className="cblob-chip">contrast {String(store.get("contrast"))}</span>
            <span className="cblob-chip">blur {String(store.get("blur"))}</span>
            <span className="cblob-chip">blobs {count}</span>
            <span className="cblob-chip">{reduced ? "duration 0 (reduce)" : `${params.duration}ms`}</span>
            <span className="cblob-chip">{merged ? t("聚拢中 congealing", "congealing") : t("分散 scattered", "scattered")}</span>
          </div>
          <p className="cblob-note">
            {t(
              "点击后圆点聚拢:模糊区互相抬升对比即粘连成一滴 / On click the dots congeal — their halos raise each other's contrast into one drop. Text stays outside the filtered layer; cost climbs with blob count.",
              "On click the dots congeal — their halos raise each other's contrast into one drop. Text stays outside the filtered layer; cost climbs with blob count.",
            )}
          </p>
        </div>
        <button type="button" className="cblob-toggle" data-fx-toggle onClick={onToggle}>
          {t("切换主题 Toggle", "Toggle")}
        </button>
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}

const css = `
/* 舞台主题令牌只作用于本舞台(不动站点主题);data-fx-theme 切换令牌组 */
.cblob-stage {
  position: absolute; inset: 0; overflow: hidden;
  --cb-bg-dark: #12161f;
  --cb-bg-light: #eef1f6;
  --cb-fg-dark: #e8ecf4;
  --cb-fg-light: #1b2230;
  --cb-line-dark: rgba(255, 255, 255, 0.16);
  --cb-line-light: rgba(15, 23, 42, 0.16);
  --cb-panel-dark: rgba(255, 255, 255, 0.06);
  --cb-panel-light: rgba(15, 23, 42, 0.05);
  /* 墨色 = demo 设计值:对两主题底色都高对比(原方要点②,浅灰配白底不行) */
  --cb-ink-dark: #dfe8f6;
  --cb-ink-light: #22304a;
  background: var(--cb-bg-dark);
  color: var(--cb-fg-dark);
}
.cblob-stage[data-fx-theme="light"] { background: var(--cb-bg-light); color: var(--cb-fg-light); }
.cblob-stage[data-fx-theme="dark"] { --cb-ink: var(--cb-ink-dark); --cb-line: var(--cb-line-dark); --cb-panel: var(--cb-panel-dark); --cb-bg: var(--cb-bg-dark); }
.cblob-stage[data-fx-theme="light"] { --cb-ink: var(--cb-ink-light); --cb-line: var(--cb-line-light); --cb-panel: var(--cb-panel-light); --cb-bg: var(--cb-bg-light); }
/* 液体层:contrast 来自 --cb-contrast(cssVar 型参数,DemoStage 注入);
   显式实底 = 层背景必须与本主题舞台底一致(原方要点①),否则 contrast 无从生效 */
.cblob-liquid {
  position: absolute; inset: 0; z-index: 0;
  background: var(--cb-bg);
  filter: contrast(var(--cb-contrast, 20));
}
.cblob-dot {
  position: absolute; left: 50%; top: 50%; width: 64px; height: 64px;
  margin: -32px 0 0 -32px; border-radius: 50%;
  background: var(--cb-ink);
  filter: blur(var(--cb-blur, 15px));
  transition-property: transform; transition-duration: var(--cb-dur, 500ms);
  transition-timing-function: cubic-bezier(0.3, 0, 0.2, 1);
  will-change: transform;
}
.cblob-stage[data-reduced="true"] .cblob-dot { transition-duration: 0s; }
/* 文字与控件全部在滤镜层之外(contrast 会撕碎中间调内容) */
.cblob-page {
  position: absolute; left: 16px; right: 64px; top: calc(var(--plate-h, 40px) + 10px); z-index: 1;
  display: flex; flex-direction: column; gap: 8px; align-items: flex-start;
  pointer-events: none;
}
.cblob-title { margin: 0; font-size: 16px; font-weight: 650; letter-spacing: 0.02em; }
.cblob-chips { display: flex; flex-wrap: wrap; gap: 6px; font-size: 12px; font-variant-numeric: tabular-nums; }
.cblob-chip { padding: 1px 10px; border-radius: 999px; border: 1px solid var(--cb-line); background: var(--cb-panel); }
/* 英文页窄屏(≤560):标题只有一行,芯片行整体上移 27px,"blobs N" 正压在左上角的圆点上——半透明底让文字落在浅色圆点上
   (axe color-contrast 1.03:1)。英文页窄屏给芯片实底;中文页标题两行、芯片本就在圆点下方,不动 */
@media (max-width: 560px) {
  html[lang="en"] .cblob-chip { background: var(--cb-bg); }
}
.cblob-note { max-width: 560px; margin: 0; font-size: 12px; line-height: 1.6; opacity: 0.75; text-align: left; }
.cblob-toggle {
  position: absolute; top: 12px; right: 12px; z-index: 3;
  border: 1px solid var(--cb-line); border-radius: 999px;
  padding: 6px 14px; font-size: 12px; cursor: pointer;
  background: var(--cb-panel); color: inherit;
}
.cblob-toggle:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
`;
