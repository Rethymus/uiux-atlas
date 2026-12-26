import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { Variants } from "motion/react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
}

interface StaggerParams {
  stagger: number;
  items: number;
  mode: string;
  seed: number;
}

const LABELS = [
  { zh: "账户", en: "Account", icon: "👤" },
  { zh: "消息", en: "Inbox", icon: "✉️" },
  { zh: "日历", en: "Calendar", icon: "📅" },
  { zh: "相册", en: "Photos", icon: "🖼️" },
  { zh: "文件", en: "Files", icon: "📁" },
  { zh: "标签", en: "Tags", icon: "🏷️" },
  { zh: "设置", en: "Settings", icon: "⚙️" },
  { zh: "帮助", en: "Help", icon: "❓" },
];

const css = `
.st-stage { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: center; gap: 12px; padding: 20px; }
.st-list {
  width: min(340px, 100%);
  margin: 0 auto;
  padding: 10px;
  list-style: none;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: var(--surface);
  display: grid;
  gap: 8px;
}
.st-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--border) 22%, transparent);
}
.st-idx {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 11px;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(135deg, oklch(0.62 0.16 250), oklch(0.5 0.18 300));
  flex: none;
}
.st-label { font-size: 13px; }
/* —— grid/edges/random 档:网格化排布,每格标注自己的延迟公式值 —— */
.st-list[data-gridmode] { width: min(400px, 100%); grid-template-columns: repeat(var(--st-cols, 3), 1fr); }
.st-cell {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 12px 6px 8px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--border) 22%, transparent);
  font-size: 13px;
  opacity: 0; /* WAAPI fill both 负责点亮;delay 期间由 backwards 填充保持隐藏 */
}
.st-cell .st-d {
  position: absolute;
  top: 3px;
  right: 5px;
  font-size: 10px;
  color: var(--text-dim);
  font-variant-numeric: tabular-nums;
}
.st-readout { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 8px 12px; font-size: 12px; color: var(--text-dim); }
.st-chip {
  padding: 2px 10px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface);
  font-variant-numeric: tabular-nums;
}
.st-actions { display: flex; justify-content: center; }
.st-btn {
  border: 1px solid var(--border);
  border-radius: 999px;
  padding: 7px 18px;
  font-size: 13px;
  cursor: pointer;
  color: var(--text);
  background: transparent;
}
.st-btn:hover { border-color: var(--accent); color: var(--accent); }
.st-hint { text-align: center; font-size: 12px; color: var(--text-faint); line-height: 1.5; }
/* V27 窄屏档:场景改文档流,舞台随内容长高(8 项清单 + 读出区在 320 高档放不下) */
@media (max-width: 900px) {
  .st-stage { position: static; width: 100%; padding: 12px; }
}
`;

/** mulberry32 种子随机:可复现的伪随机流(站内用);Motion 原实现用 Math.random 洗牌,不可复现——如实标注差异 */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** n 项的网格化参数(列数 = ceil(√n),行数 = ceil(n/列)) */
function gridOf(n: number): { cols: number; rows: number } {
  const cols = Math.max(1, Math.ceil(Math.sqrt(n)));
  return { cols, rows: Math.ceil(n / cols) };
}

/**
 * 延迟公式(stagger 单位数)——零依赖手写,只借算法:
 * 算法出处 Motion packages/motion-dom/src/utils/stagger.ts(blob bcfa5de,14.3.0 起提供 grid/edges/random)。
 * - sequence: 第 i 项 = i(线性点名,既有档)
 * - grid: hypot(列−起点列, 行−起点行),起点=首格(0,0)
 * - edges: min(到最近纵边, 到最近横边) → 四条边上的项延迟 0,四边同时起步向心收拢
 * - random: 种子 Fisher–Yates 洗牌后按新次序排位
 */
function delayUnits(mode: string, n: number, seed: number): number[] {
  const idx = Array.from({ length: n }, (_, i) => i);
  if (mode === "grid") {
    const { cols } = gridOf(n);
    return idx.map((i) => Math.hypot(i % cols, Math.floor(i / cols)));
  }
  if (mode === "edges") {
    const { cols, rows } = gridOf(n);
    return idx.map((i) => {
      const c = i % cols;
      const r = Math.floor(i / cols);
      return Math.min(Math.min(c, cols - 1 - c), Math.min(r, rows - 1 - r));
    });
  }
  if (mode === "random") {
    const rand = mulberry32(seed);
    const order = [...idx];
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    const rank: number[] = new Array(n);
    order.forEach((item, pos) => {
      rank[item] = pos;
    });
    return rank;
  }
  return idx; // sequence
}

const MODE_FORMULA: Record<string, { zh: string; en: string }> = {
  sequence: {
    zh: "延迟(i) = i × stagger",
    en: "delay(i) = i × stagger",
  },
  grid: {
    zh: "延迟(r,c) = stagger × hypot(c−0, r−0),起点=首格",
    en: "delay(r,c) = stagger × hypot(c−0, r−0), origin = first cell",
  },
  edges: {
    zh: "延迟 = stagger × min(到最近纵边, 到最近横边),四边同时起步",
    en: "delay = stagger × min(dist to nearest vertical edge, horizontal edge); all edges start together",
  },
  random: {
    zh: "延迟 = stagger × 种子洗牌后的排位(同 seed 可复现)",
    en: "delay = stagger × rank after seeded shuffle (reproducible per seed)",
  },
};

/**
 * 错峰入场演示:mode 切换交错形态。
 * - sequence(默认,既有行为):容器变体 staggerChildren 编排(JS 型 stagger / items,订阅 store)。
 *   stagger 默认 40ms 为社区常见值,未证实——调研只记载 Motion 文档页含
 *   「delay and stagger」编排能力(调研 04§1.3),staggerChildren 单位为秒。
 * - grid / edges / random(Motion 14.3.0 stagger 新档的零依赖手写复刻,WAAPI 驱动):
 *   逐格标注公式延迟,回放后一帧用 getAnimations() 读回每项 delay 与公式对账;
 *   random 用 mulberry32 种子随机(上游用 Math.random 洗牌,如实标注差异)。
 * prefers-reduced-motion:sequence 去掉 16px 位移改纯淡入;新三档取消全部延迟(同时入场)。
 */
export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const readParams = (): StaggerParams => ({
    stagger: store.get("stagger") as number,
    items: Number(store.get("items") as string),
    mode: store.get("mode") as string,
    seed: store.get("seed") as number,
  });

  const [params, setParams] = useState<StaggerParams>(readParams);
  const [runId, setRunId] = useState(0);
  const reduced = useReducedMotion() === true;
  const cellRefs = useRef<(HTMLLIElement | null)[]>([]);
  // 新三档:逐项延迟对账结果(实测 delay vs 公式值)
  const [audit, setAudit] = useState<{ checked: number; matched: number; maxErrMs: number } | null>(null);

  useEffect(
    () =>
      store.subscribe(() => {
        setParams(readParams());
        setAudit(null);
      }),
    [store],
  );

  const units = delayUnits(params.mode, params.items, params.seed);
  const isGridMode = params.mode === "grid" || params.mode === "edges" || params.mode === "random";
  const { cols, rows } = gridOf(params.items);
  const maxUnit = Math.max(...units, 0);
  const spread = Math.round(params.stagger * maxUnit);
  const formula = MODE_FORMULA[params.mode] ?? MODE_FORMULA.sequence;

  // 新三档:WAAPI 驱动入场 + 逐项对账(sequence 档保持既有 staggerChildren 路径,不受影响)
  useEffect(() => {
    if (!isGridMode) return;
    let raf = 0;
    const easing = reduced ? "linear" : "ease-out";
    cellRefs.current.forEach((el, i) => {
      if (!el) return;
      el.getAnimations().forEach((a) => a.cancel());
      const delay = reduced ? 0 : Math.round(units[i] * params.stagger);
      el.animate(
        reduced
          ? [{ opacity: 0 }, { opacity: 1 }]
          : [{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }],
        { duration: reduced ? 300 : 400, delay, easing, fill: "both" },
      );
    });
    // 下一帧从动画引擎读回每项 delay,与公式逐项对账(reduced-motion 时全部为 0)
    raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => {
        let matched = 0;
        let maxErr = 0;
        cellRefs.current.forEach((el, i) => {
          if (!el) return;
          const anims = el.getAnimations();
          const actual = anims.length ? (anims[0].effect?.getComputedTiming().delay ?? 0) : 0;
          const expected = reduced ? 0 : Math.round(units[i] * params.stagger);
          const err = Math.abs(actual - expected);
          maxErr = Math.max(maxErr, err);
          if (err <= 0.5) matched++;
        });
        setAudit({ checked: params.items, matched, maxErrMs: maxErr });
      });
    });
    return () => cancelAnimationFrame(raf);
    // params(store 快照,含 mode/seed/stagger/items)、runId 与 reduced 任一变化 → 整段重放重算
  }, [params, runId, reduced]);

  // 容器变体:只负责把错峰间隔下发给子项(staggerChildren 单位是秒;仅 sequence 档使用)
  const listVariants: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: params.stagger / 1000 } },
  };
  // 子项变体:reduce 时去掉位移,保留交错淡入的节奏(sequence 档)
  const itemVariants: Variants = reduced
    ? {
        hidden: { opacity: 0 },
        show: { opacity: 1, transition: { duration: 0.3, ease: "easeOut" } },
      }
    : {
        hidden: { opacity: 0, y: 16 },
        show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
      };

  const seqSpread = params.stagger * Math.max(0, params.items - 1);
  const replayKey = `${runId}-${params.mode}-${params.seed}-${params.items}-${params.stagger}-${reduced ? "r" : "m"}`;

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="st-stage">
        {isGridMode ? (
          <ul
            className="st-list"
            data-gridmode=""
            style={{ ["--st-cols" as string]: String(cols) }}
            aria-label={`网格 ${cols} 列 × ${rows} 行,mode = ${params.mode}`}
          >
            {LABELS.slice(0, params.items).map((it, i) => (
              <li
                className="st-cell"
                key={it.en}
                ref={(el) => {
                  cellRefs.current[i] = el;
                }}
              >
                <span aria-hidden="true">{it.icon}</span>
                <span className="st-d" aria-hidden="true">
                  d={reduced ? 0 : Math.round(units[i] * params.stagger)}ms
                </span>
                <span className="st-idx" aria-hidden="true">
                  {i + 1}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <motion.ul
            className="st-list"
            variants={listVariants}
            initial="hidden"
            animate="show"
            // 参数或重播变化 → 重挂载,整段编排从头重放
            key={replayKey}
          >
            {LABELS.slice(0, params.items).map((it, i) => (
              <motion.li className="st-item" variants={itemVariants} key={it.en}>
                <span className="st-idx" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="st-label">
                  {it.icon} {it.zh} {it.en}
                </span>
              </motion.li>
            ))}
          </motion.ul>
        )}
        <div className="st-readout">
          <span className="st-chip">
            mode = {params.mode} · stagger {params.stagger} ms
          </span>
          {isGridMode ? (
            <>
              <span className="st-chip">
                网格 {cols}×{rows} · 总铺开 = {params.stagger} × {maxUnit.toFixed(2)} = {spread} ms
              </span>
              {audit && (
                <span className="st-chip">
                  getAnimations() 逐项对账 {audit.matched}/{audit.checked} 一致(max|Δ| {audit.maxErrMs}ms)
                  {audit.matched === audit.checked ? " ✓" : ""}
                </span>
              )}
              {reduced && <span className="st-chip">reduced-motion:延迟全取消 · delays cancelled</span>}
            </>
          ) : (
            <span className="st-chip">
              stagger {params.stagger} ms × {params.items - 1} = 总铺开 spread {seqSpread} ms
            </span>
          )}
          {reduced && !isGridMode && (
            <span className="st-chip">reduced-motion: 纯淡入 no displacement</span>
          )}
        </div>
        <div className="st-actions">
          <button type="button" className="st-btn" onClick={() => setRunId((n) => n + 1)}>
            重播 Replay
          </button>
        </div>
        <p className="st-hint">
          {params.mode === "sequence"
            ? "第 i 项在 i × stagger 后启动;拖动 stagger 滑杆立即重播 / item i starts at i × stagger; dragging the slider replays instantly。"
            : `${formula.zh} / ${formula.en};算法手写自 motion-dom stagger.ts(blob bcfa5de),WAAPI 驱动,逐项延迟对账 / handwritten from motion-dom stagger.ts (blob bcfa5de), driven by WAAPI, audited per item。`}
          {params.mode === "random" &&
            " 本站用种子随机复现;Motion 原实现用 Math.random 洗牌,不可复现 / this site seeds the shuffle for reproducibility; upstream uses Math.random (stated as-is)。"}
        </p>
      </div>
      <style>{css}</style>
    </DemoStage>
  );
}
