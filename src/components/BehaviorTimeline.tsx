import { useEffect, useRef, useState } from "react";
import type { BehaviorContract } from "@/lib/types";

/**
 * 行为时间轴(V20;条目 schema.behavior.timeline 存在时渲染于舞台下方):
 * 播放/暂停/逐帧步进/拖动 scrub——纯离散状态呈现(当前状态名 + role=status
 * 播报),零动画依赖(片上只有状态标签切换,RM 下照常可用)。播放推进按
 * timeline.states 声明的 tStart/tEnd,不做任何插值——状态机器不是动画秀。
 * 声明不存在时不渲染(旧条目零影响)。
 */
export function BehaviorTimeline({ behavior, locale }: { behavior: BehaviorContract; locale: "zh" | "en" }) {
  const tl = behavior.timeline;
  const states = behavior.states;
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const rafRef = useRef<number | undefined>(undefined);
  const tRef = useRef(0);
  const durationMs = tl?.durationMs ?? 0;

  // 当前状态:按 tStart/tEnd 命中;间隙归入前段(tEnd 闭区间语义在调用方声明)
  const current = tl
    ? [...tl.states].reverse().find((s) => t >= s.tStart && t <= s.tEnd) ?? tl.states[tl.states.length - 1]
    : undefined;
  const currentDef = states.find((s) => s.name === current?.name);

  useEffect(() => {
    if (!playing || !tl) return;
    const tick = () => {
      tRef.current += 50;
      if (tRef.current >= durationMs) {
        tRef.current = durationMs;
        setT(durationMs);
        setPlaying(false);
        return;
      }
      setT(tRef.current);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [playing, tl, durationMs]);

  if (!tl) return null;

  const stepBy = (delta: number) => {
    setPlaying(false);
    const next = Math.min(durationMs, Math.max(0, t + delta));
    tRef.current = next;
    setT(next);
  };

  const announce = `${locale === "zh" ? "当前状态" : "Current state"}: ${current?.name ?? "-"} (${Math.round(t)}ms)${current?.note ? ` — ${current.note}` : ""}`;
  const seek = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPlaying(false);
    const v = Number(e.target.value);
    tRef.current = v;
    setT(v);
  };

  return (
    <div className="bh-timeline" role="group" aria-label={locale === "zh" ? "行为时间轴" : "Behavior timeline"}>
      <button
        type="button" className="bh-btn" data-play="true"
        aria-label={playing ? (locale === "zh" ? "暂停" : "Pause") : locale === "zh" ? "播放" : "Play"}
        onClick={() => { if (!playing && t >= durationMs) { tRef.current = 0; setT(0); } setPlaying(!playing); }}
      >
        {playing ? "⏸" : "▶"}
      </button>
      <button type="button" className="bh-btn" aria-label={locale === "zh" ? "后退 50ms" : "Back 50ms"} onClick={() => stepBy(-50)}>⏮</button>
      <button type="button" className="bh-btn" aria-label={locale === "zh" ? "前进 50ms" : "Forward 50ms"} onClick={() => stepBy(50)}>⏭</button>
      <input
        className="bh-scrub" type="range" min={0} max={durationMs} step={10}
        value={t} onChange={seek}
        aria-label={locale === "zh" ? "时间轴拖动" : "Timeline scrub"}
      />
      <span className="bh-t" aria-hidden="true">{Math.round(t)}ms</span>
      <span className="bh-state" role="status">{announce}</span>
      <span className="visually-hidden-bh">
        {currentDef ? `${locale === "zh" ? "进入条件" : "enter"}: ${currentDef.enterCondition}; ${locale === "zh" ? "退出条件" : "exit"}: ${currentDef.exitCondition}` : ""}
      </span>
    </div>
  );
}
