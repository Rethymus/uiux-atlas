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

const SHOW_MS = 2500;

const css = `
.vr-field { position: absolute; inset: 0; }
.vr-grid {
  position: absolute;
  left: 50%;
  top: 44%;
  translate: -50% -50%;
  display: grid;
  grid-template-columns: repeat(4, 56px);
  gap: 10px;
}
.vr-tile {
  width: 56px;
  height: 56px;
  border: 0;
  border-radius: 10px;
  background: oklch(0.6 0 0 / 0.45);
  cursor: pointer;
  padding: 0;
}
.vr-tile[data-masked="true"] { background: oklch(0.75 0 0 / 0.4); cursor: default; }
.vr-tile[data-odd="true"][data-cue="color"] { background: oklch(0.58 0.17 300); }
.vr-tile[data-odd="true"][data-cue="shape"] { border-radius: 50%; background: oklch(0.6 0 0 / 0.55); }
.vr-tile[data-odd="true"][data-cue="motion"] { animation: vr-pulse 1.4s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .vr-tile[data-odd="true"][data-cue="motion"] {
    animation: none;
    outline: 3px solid oklch(0.58 0.17 300);
    outline-offset: 2px;
  }
}
@keyframes vr-pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.12); }
}
.vr-status {
  position: absolute;
  left: 12px;
  top: 36px;
  max-width: 34%;
  font-size: 13px;
  font-weight: 650;
  line-height: 1.6;
}
.vr-score {
  position: absolute;
  right: 12px;
  top: 34px;
  width: 168px;
  padding: 10px 12px;
  border: 1px solid oklch(0.5 0 0 / 0.25);
  border-radius: 12px;
  background: color-mix(in srgb, var(--surface) 80%, transparent);
  font-size: 12px;
  line-height: 1.8;
  font-variant-numeric: tabular-nums;
}
.vr-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  max-width: 34%;
  font-size: 11px;
  line-height: 1.5;
  color: var(--text-dim);
}
@media (max-width: 900px) {
  /* V31 窄屏:状态行(含开始按钮)、瓦片网格、统计、说明各占一段,不再互相叠印;
     统计面板恢复显示。
     V32:整块从 ≤480 扩到 ≤900——640 档实测说明文字穿过瓦片网格的左下角。
     481–900 保留内联的列数(repeat(N,56px),默认 4 列)与 56px 瓦片,只改文档流并居中;
     481 以下另由下一块改 48px 自动换列 */
  .vr-field { position: static; width: 100%; display: flex; flex-direction: column; gap: 12px; padding: 12px 4px; }
  .vr-status { position: static; max-width: none; }
  .vr-grid { position: static; translate: none; justify-content: center; }
  .vr-score { position: static; width: auto; }
  .vr-hint { position: static; max-width: none; }
}
@media (max-width: 480px) {
  /* 列数用 !important 盖过内联 repeat(N,56px)(:154),按容器宽自动换列 */
  .vr-grid { grid-template-columns: repeat(auto-fill, 48px) !important; }
  .vr-tile { width: 48px; height: 48px; }
}
`;

export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const [tiles, setTiles] = useState(() => store.get("tiles") as number);
  const [cue, setCue] = useState(() => store.get("cue") as string);
  const [phase, setPhase] = useState<"idle" | "show" | "mask">("idle");
  const [oddIndex, setOddIndex] = useState(-1);
  const [feedback, setFeedback] = useState<null | { ok: boolean; at: number }>(null);
  const [stats, setStats] = useState<Record<string, { ok: number; total: number }>>({ color: { ok: 0, total: 0 }, shape: { ok: 0, total: 0 }, motion: { ok: 0, total: 0 } });
  const timers = useRef<number[]>([]);
  const cueRef = useRef(cue);

  cueRef.current = cue;

  useEffect(
    () =>
      store.subscribe(() => {
        setTiles(store.get("tiles") as number);
        setCue(store.get("cue") as string);
      }),
    [store],
  );

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const start = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    setFeedback(null);
    setOddIndex(Math.floor(Math.random() * tiles));
    setPhase("show");
    const timerId = window.setTimeout(() => setPhase("mask"), SHOW_MS);
    timers.current.push(timerId);
  };

  const answer = (i: number) => {
    if (phase !== "mask" || feedback) return;
    const ok = i === oddIndex;
    setFeedback({ ok, at: i });
    setStats((s) => ({
      ...s,
      [cueRef.current]: { ok: s[cueRef.current].ok + (ok ? 1 : 0), total: s[cueRef.current].total + 1 },
    }));
    const timerId = window.setTimeout(start, 1200);
    timers.current.push(timerId);
  };

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="vr-field">
        <p className="vr-status">
          {phase === "idle" && (
            <>
              {t("记住那个「不一样」的块", "Spot the one that differs")}
              <br />
              <button type="button" onClick={start} style={{ marginTop: 8, border: 0, borderRadius: 9, padding: "7px 16px", background: "oklch(0.55 0.13 250)", color: "#fff", cursor: "pointer", fontSize: 13 }}>
                {t("开始一轮 Start", "Start")}
              </button>
            </>
          )}
          {phase === "show" && t("仔细看… Watch closely…", "Watch closely…")}
          {phase === "mask" && !feedback && t("哪个位置不一样? Which position was different?", "Which position was different?")}
          {feedback && (
            <span style={{ color: feedback.ok ? "var(--ok)" : "var(--danger)" }}>
              {t(`${feedback.ok ? "✔ 正确 Correct" : "✕ 错了 Wrong"} — 下一轮…`, `${feedback.ok ? "✔ Correct" : "✕ Wrong"} — next round…`)}
            </span>
          )}
        </p>

        <div className="vr-grid" style={{ gridTemplateColumns: `repeat(${Math.max(2, Math.ceil(tiles / 4))}, 56px)` }} role="group" aria-label={t("异类记忆网格 Oddball memory grid", "Oddball memory grid")}>
          {Array.from({ length: tiles }, (_, i) => (
            /* 名字只给位置、不给「是不是异类」——那是本轮要记的信息;此前只在遮罩阶段有名字,
               展示 / 反馈阶段是无名按钮(axe button-name,V25) */
            <button
              key={i}
              type="button"
              className="vr-tile"
              data-cue={cue}
              data-odd={phase === "show" && i === oddIndex}
              data-masked={phase === "mask"}
              aria-label={t(`位置 ${i + 1}`, `Position ${i + 1}`)}
              onClick={() => answer(i)}
            />
          ))}
        </div>

        <aside className="vr-score" aria-label={t("按线索统计 By cue", "By cue")}>
          <b>{t("按线索统计 By cue", "By cue")}</b>
          {Object.entries(stats).map(([k, v]) => (
            <p key={k} style={{ margin: 0 }}>
              {k === cue ? "▶ " : ""}
              {k}: {v.ok}/{v.total}
            </p>
          ))}
        </aside>

        <p className="vr-hint">
          {t(
            "展示 2.5 秒后全部遮罩;分别用三种线索各打几轮,对比记忆命中率——与众不同者最容易被记住。 Watch 2.5s, then all mask. Play a few rounds per cue and compare — the different one is remembered.",
            "Watch 2.5s, then all mask. Play a few rounds per cue and compare — the different one is remembered.",
          )}
        </p>
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
