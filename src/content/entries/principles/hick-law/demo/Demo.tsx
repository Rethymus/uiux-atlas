import { useCallback, useEffect, useRef, useState } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import { demoT, type DemoLocale } from "@/lib/demo-locale";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

interface Stats {
  /** N -> 已记录反应时 */
  rt: Record<number, number[]>;
  errors: number;
}

/** css 改为工厂:激活目标上方的「点我」标签是文案,经 t() 后内插进 content(其余样式逐字不变) */
const makeCss = (hit: string) => `
.hk-field { position: absolute; inset: 0; }
/* 待选目标用「暗档弱化、亮档高亮」的 token 配色替代原来的半透明浅色圆——深色主题下不再洗白 */
.hk-target {
  position: absolute;
  width: 56px;
  height: 56px;
  margin: -28px 0 0 -28px;
  border: 1px solid var(--border);
  border-radius: 50%;
  background: var(--surface-2);
  color: var(--text-faint);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.12s ease, border-color 0.12s ease, color 0.12s ease;
}
.hk-target[data-active="true"] {
  border: 3px solid var(--ok);
  background: color-mix(in oklab, var(--ok) 22%, transparent);
  /* 数字用主题墨色:浅色档下 --ok 在绿色底纹上只有 3.4:1;高亮身份由描边/底纹/「点我」标签承载 */
  color: var(--text);
}
.hk-target[data-active="true"]::after {
  content: "${hit}";
  position: absolute;
  left: 50%;
  top: -22px;
  translate: -50% 0;
  font-size: 10px;
  white-space: nowrap;
  color: var(--ok);
}
.hk-status {
  position: absolute;
  left: 14px;
  top: 36px;
  font-size: 13px;
  font-weight: 650;
}
.hk-panel {
  position: absolute;
  right: 12px;
  top: 34px;
  width: 178px;
  display: grid;
  gap: 4px;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface);
  color: var(--text);
  font-size: 12px;
}
.hk-panel dt { color: var(--text-dim); }
.hk-panel dd { margin: 0 0 4px; font-weight: 650; font-variant-numeric: tabular-nums; }
.hk-table {
  margin: 4px 0 0;
  width: 100%;
  border-collapse: collapse;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}
.hk-table td { padding: 1px 2px; border-top: 1px solid var(--border); }
.hk-table td:last-child, .hk-table td:nth-child(2) { text-align: right; }
.hk-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  max-width: 42%;
  font-size: 11px;
  line-height: 1.5;
  color: var(--text-dim);
}
@media (max-width: 900px) {
  /* V31 窄屏:状态行、目标环、统计、说明改纵向文档流——统计恢复 12px 字号与整宽、
     不再压右侧圆;提示恢复显示。目标环的内联样式(margin 40px auto 0)在流内仍居中。
     V32:整块从 ≤480 扩到 ≤900,与 keyboard-navigation / serial-position / von-restorff 同批
     (481–900 的桌面绝对定位在单栏档的 320 高舞台里互相叠印) */
  .hk-field { position: static; width: 100%; display: flex; flex-direction: column; gap: 12px; padding: 12px 4px; }
  /* V32:目标环内联宽是 min(240px, 60%),360 档只有 142px,而目标仍是 56px——N=8 时八对圆两两相叠(实测最大 14px);
     单栏档里环占满内容宽(360 档 236px,桌面 240px),内联样式要 !important 才盖得过 */
  .hk-ring { width: min(240px, 100%) !important; }
  .hk-status { position: static; }
  .hk-panel { position: static; width: auto; font-size: 12px; }
  .hk-hint { position: static; max-width: none; }
}
@media (prefers-reduced-motion: reduce) {
  .hk-target { transition: none; }
}
`;

export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const css = makeCss(t("点我 Hit", "Hit"));
  const store = getEntryStore(entryId, schema);
  const [choices, setChoices] = useState(() => store.get("choices") as number);
  const [pause, setPause] = useState(() => store.get("pause") as number);
  // 默认就呈现「一轮进行中」:初始高亮目标 0(确定性,参考图稳定),提示语「点击高亮目标」有着落
  const [active, setActive] = useState(0);
  const [lastRt, setLastRt] = useState<number | null>(null);
  const [stats, setStats] = useState<Stats>({ rt: {}, errors: 0 });
  const t0 = useRef(0);
  const timer = useRef(0);
  const stateRef = useRef({ choices, active: 0 });

  stateRef.current = { choices, active };

  useEffect(
    () =>
      store.subscribe(() => {
        setChoices(store.get("choices") as number);
        setPause(store.get("pause") as number);
      }),
    [store],
  );

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // 挂载 / choices 变动时开新轮:重置计时起点并回到确定性的高亮目标 0(无新增动画)
  useEffect(() => {
    window.clearTimeout(timer.current);
    setActive(0);
    stateRef.current.active = 0;
    t0.current = performance.now();
  }, [choices]);

  const nextRound = useCallback(
    (n: number) => {
      if (n < 2) return;
      timer.current = window.setTimeout(() => {
        const next = Math.floor(Math.random() * n);
        t0.current = performance.now();
        stateRef.current.active = next;
        setActive(next);
      }, pause);
    },
    [pause],
  );

  const hit = (i: number) => {
    if (i !== stateRef.current.active) {
      setStats((s) => ({ ...s, errors: s.errors + 1 }));
      return;
    }
    if (i < 0) return;
    const ms = performance.now() - t0.current;
    setLastRt(ms);
    setActive(-1);
    stateRef.current.active = -1;
    setStats((s) => ({
      ...s,
      rt: { ...s.rt, [choices]: [...(s.rt[choices] ?? []), ms] },
    }));
    nextRound(choices);
  };

  const median = (arr: number[]) => {
    const a = [...arr].sort((x, y) => x - y);
    const mid = Math.floor(a.length / 2);
    return a.length % 2 ? a[mid] : (a[mid - 1] + a[mid]) / 2;
  };

  const ns = Object.keys(stats.rt).map(Number).sort((a, b) => a - b);

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="hk-field">
        <p className="hk-status">
          {lastRt == null ? t("点击高亮目标 Click the highlighted target", "Click the highlighted target") : t(`上次 ${Math.round(lastRt)} ms`, `Last ${Math.round(lastRt)} ms`)}
        </p>
        <div className="hk-ring" style={{ position: "relative", width: "min(240px, 60%)", aspectRatio: "1", margin: "40px auto 0" }}>
          {Array.from({ length: choices }, (_, i) => {
            const angle = ((360 / choices) * i - 90) * (Math.PI / 180);
            const x = 50 + 42 * Math.cos(angle);
            const y = 50 + 42 * Math.sin(angle);
            return (
              <button
                key={i}
                type="button"
                className="hk-target"
                data-active={active === i}
                style={{ left: `${x}%`, top: `${y}%` }}
                onClick={() => hit(i)}
              >
                {i + 1}
              </button>
            );
          })}
        </div>

        <dl className="hk-panel">
          <dt>{t("上次反应时 Last RT", "Last RT")}</dt>
          <dd>{lastRt == null ? "—" : `${Math.round(lastRt)} ms`}</dd>
          <dt>{t("误点 Errors", "Errors")}</dt>
          <dd>{stats.errors}</dd>
          {ns.length > 0 && (
            <>
              <dt>{t("按 N 统计中位 RT / 样本", "Median RT / samples per N")}</dt>
              <table className="hk-table">
                <tbody>
                  {ns.map((n) => (
                    <tr key={n}>
                      <td>N={n}</td>
                      <td>{Math.round(median(stats.rt[n]))}ms</td>
                      <td>n={stats.rt[n].length}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </dl>

        <p className="hk-hint">
          {t(
            "先在 N=2 打 5 轮,再把 choices 拉到 N=8 打 5 轮,对比中位反应时——选项翻倍,决策变慢。 Run 5 rounds at N=2, then N=8, and compare median RTs.",
            "Run 5 rounds at N=2, then N=8, and compare median RTs — doubling the options slows the decision.",
          )}
        </p>
      </div>
      <style>{css}</style>
    </DemoStage>
  );
}
