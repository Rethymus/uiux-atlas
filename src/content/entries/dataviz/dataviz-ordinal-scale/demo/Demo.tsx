import { useEffect, useMemo, useState } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import { demoT, type DemoLocale, type DemoT } from "@/lib/demo-locale";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

type ModeId = "monochrome" | "multihue";

// ColorBrewer 官方 JSON 核验值:Blues 5 与 YlGnBu 5(官方 5 档整档,作锚点色)
// 文案常量(V33 本地化):label 随语言,mono 保持英文名(zh 页行为不变)→ 接收 t 的工厂
const makeSchemes = (t: DemoT): Record<ModeId, { label: string; mono: string; stops: string[] }> => ({
  monochrome: {
    label: t("Blues 单色线性", "Monochrome linear (Blues)"),
    mono: "Blues · monochrome linear",
    stops: ["#EFF3FF", "#BDD7E7", "#6BAED6", "#3182BD", "#08519C"],
  },
  multihue: {
    label: t("YlGnBu 多色渐进", "Multi-hue (YlGnBu)"),
    mono: "YlGnBu · multi-hue",
    stops: ["#FFFFCC", "#A1DAB4", "#41B6C4", "#2C7FB8", "#253494"],
  },
});

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// 在官方 5 锚点色之间做 sRGB 线性插值(仅为演示任意档数;
// 生产应取官方整档 JSON 或 d3-scale-chromatic 的均匀 B-spline 插值)
function sampleScale(stops: string[], t: number): string {
  const c = stops.map(hexToRgb);
  const x = Math.min(1, Math.max(0, t)) * (c.length - 1);
  const i = Math.min(c.length - 2, Math.floor(x));
  const f = x - i;
  const mix = c[i].map((v, k) => Math.round(v + (c[i + 1][k] - v) * f));
  return `rgb(${mix[0]} ${mix[1]} ${mix[2]})`;
}

const COLS = 9;
const ROWS = 7;
const CELL = 46;
const GAP = 3;
const PAD = 42;

// 确定性演示数据:sin/cos 场,值域 [0,1]
function cellValue(x: number, y: number): number {
  const v = (Math.sin((x + 1) * 0.62) + Math.cos((y + 1) * 0.81) + 2) / 4;
  return Math.min(1, Math.max(0, v));
}

const W = PAD * 2 + COLS * (CELL + GAP) - GAP + 8;
const H = PAD * 2 + ROWS * (CELL + GAP) - GAP + 64;

const css = `
.or-stage { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 8px; padding: 16px 18px 10px; }
.or-chart { flex: 1; min-height: 0; display: flex; justify-content: center; }
.or-chart svg { max-width: 100%; max-height: 100%; }
.or-readout { display: flex; flex-wrap: wrap; gap: 6px 8px; justify-content: center; font-size: 12px; color: var(--text-dim); }
.or-chip { padding: 2px 10px; border: 1px solid var(--border); border-radius: 999px; background: var(--surface); font-variant-numeric: tabular-nums; }
.or-chip b { color: var(--text); font-weight: 600; }
.or-chip code { font-family: var(--font-mono, monospace); font-size: 11px; color: var(--text); }
`;

/**
 * 序数色阶演示:9×7 热力格 × 阶数 3-9 × 单色线性/多色渐进,手绘 SVG。
 * steps / mode 均为 JS 型参数——订阅 store 后重算色阶并重绘。
 * demo 在官方 5 锚点色间线性插值仅为演示;MDX 写明生产应取官方整档或 d3 B-spline。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const schemes = makeSchemes(t);
  const store = getEntryStore(entryId, schema);
  const readParams = () => ({
    steps: store.get("steps") as number,
    mode: store.get("mode") as ModeId,
  });
  const [params, setParams] = useState(readParams);

  useEffect(
    () =>
      store.subscribe(() => {
        setParams(readParams());
      }),
    [store],
  );

  const scheme = schemes[params.mode];
  const steps = Math.max(3, Math.min(9, Math.round(params.steps)));

  // 离散分箱:值域 [0,1] 均分 steps 档,档中心取色阶样本
  const scale = useMemo(
    () => Array.from({ length: steps }, (_, i) => sampleScale(scheme.stops, i / (steps - 1))),
    [scheme, steps],
  );
  const binOf = (v: number) => Math.min(steps - 1, Math.floor(v * steps));

  const legendY = PAD + ROWS * (CELL + GAP) + 14;
  const legendCellW = 34;

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="or-stage">
        <div className="or-chart">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t("热力图演示序数色阶 Heatmap demonstrating an ordinal scale", "Heatmap demonstrating an ordinal scale")}>
            {Array.from({ length: ROWS }, (_, ry) =>
              Array.from({ length: COLS }, (_, cx) => {
                const v = cellValue(cx, ry);
                return (
                  <rect
                    key={`${cx}-${ry}`}
                    x={PAD + cx * (CELL + GAP)}
                    y={PAD + ry * (CELL + GAP)}
                    width={CELL}
                    height={CELL}
                    rx="4"
                    fill={scale[binOf(v)]}
                    stroke="var(--border)"
                    strokeWidth="1"
                  >
                    <title>{t(`v = ${v.toFixed(2)} · 档 bin ${binOf(v) + 1}/${steps}`, `v = ${v.toFixed(2)} · bin ${binOf(v) + 1}/${steps}`)}</title>
                  </rect>
                );
              }),
            )}
            {/* 图例条:与热力格共用同一色阶数组 */}
            <text x={PAD} y={legendY + 24} fontSize="11" fill="var(--text-dim)">
              {t("低 Low", "Low")}
            </text>
            {scale.map((c, i) => (
              <rect
                key={i}
                x={PAD + 34 + i * (legendCellW + 2)}
                y={legendY + 10}
                width={legendCellW}
                height={14}
                rx="2"
                fill={c}
                stroke="var(--border)"
                strokeWidth="1"
              />
            ))}
            <text x={W - PAD} y={legendY + 24} fontSize="11" fill="var(--text-dim)" textAnchor="end">
              {t("高 High", "High")}
            </text>
            <text x={W - PAD} y={PAD - 12} fontSize="11" fill="var(--text-dim)" textAnchor="end" fontFamily="var(--font-mono, monospace)">
              {scheme.mono}
            </text>
          </svg>
        </div>
        <div className="or-readout">
          <span className="cp-chip or-chip">
            {t("阶数 ", "Steps: ")}<b>{steps}</b>{t(" 档", "")}
          </span>
          <span className="or-chip">
            <b>{scheme.label}</b>
          </span>
          <span className="or-chip">
            {t("官方锚点 ", "Official anchors ")}<code>{scheme.stops[0]}</code> → <code>{scheme.stops[scheme.stops.length - 1]}</code>
          </span>
          <span className="or-chip">{t("demo 线性插值仅为演示 / linear interp is demo-only", "linear interp is demo-only")}</span>
        </div>
      </div>
      <style>{css}</style>
    </DemoStage>
  );
}
