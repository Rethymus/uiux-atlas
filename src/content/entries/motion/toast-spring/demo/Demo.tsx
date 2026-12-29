import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { Transition } from "motion/react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";
import { demoT, type DemoLocale } from "@/lib/demo-locale";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

interface ToastParams {
  stiffness: number;
  damping: number;
  edge: string;
  lifetime: number;
  pace: string;
}

interface ToastItem {
  id: number;
  text: string;
}

const MAX_STACK = 3;

/** 环境动效节奏两档:常规 500ms / 环境 ≈2000ms(Glimmer,design.google/library/transparent-screens) */
const REGULAR_MS = 500;
const AMBIENT_MS = 2000;
type RhythmTier = "regular" | "ambient";

const css = `
.ts-stage { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 8px; }
.ts-launch {
  border: 1px solid transparent; border-radius: 999px; padding: 9px 22px;
  font-size: 13px; font-weight: 600; color: #fff; cursor: pointer;
  background: linear-gradient(180deg, oklch(0.58 0.16 255), oklch(0.5 0.16 255));
}
.ts-launch:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.ts-readout { font-size: 12px; color: var(--text-dim); font-variant-numeric: tabular-nums; display: flex; gap: 6px; flex-wrap: wrap; justify-content: center; }
.ts-tag { padding: 1px 10px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); }
.ts-stack {
  position: absolute; left: 50%; translate: -50% 0;
  display: flex; flex-direction: column; align-items: center; gap: 8px;
  width: min(300px, calc(100% - 28px)); z-index: 5; pointer-events: none;
}
.ts-stage[data-edge="bottom"] .ts-stack { bottom: 14px; }
.ts-stage[data-edge="top"] .ts-stack { top: 14px; }
.ts-toast {
  pointer-events: auto;
  display: flex; align-items: center; gap: 10px;
  width: 100%; padding: 10px 12px; border-radius: 11px;
  background: var(--surface); border: 1px solid var(--border);
  box-shadow: 0 6px 22px rgba(0, 0, 0, 0.3);
  font-size: 13px; color: var(--text);
}
.ts-dot { width: 9px; height: 9px; border-radius: 50%; background: oklch(0.68 0.16 150); flex: none; }
.ts-toast .ts-close {
  margin-left: auto; border: 0; background: transparent; color: var(--text-faint);
  font-size: 13px; cursor: pointer; padding: 2px 6px; border-radius: 6px;
}
.ts-toast .ts-close:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.ts-hint { max-width: 560px; font-size: 12px; color: var(--text-faint); line-height: 1.6; text-align: center; }
/* —— 环境节奏档(pace = rhythm):同一通知卡两档入场时长并排回放 —— */
.ts-rhythm { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; width: min(560px, 100%); margin: 0 auto; }
@media (max-width: 560px) { .ts-rhythm { grid-template-columns: 1fr; } }
.ts-card {
  position: relative; display: flex; align-items: center; gap: 10px;
  padding: 12px; border-radius: 11px;
  background: var(--surface); border: 1px solid var(--border);
  box-shadow: 0 6px 22px rgba(0, 0, 0, 0.3);
  font-size: 13px; color: var(--text);
  cursor: pointer; user-select: none;
  opacity: 0; /* 首帧隐藏,WAAPI 入场负责点亮;reduced-motion 时以 0ms 动画直出终态 */
}
.ts-card:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.ts-card .ts-fb {
  position: absolute; top: -10px; right: 10px;
  font-size: 10px; font-weight: 700; letter-spacing: 0.03em;
  padding: 2px 8px; border-radius: 999px;
  border: 1px solid var(--border); background: var(--surface); color: var(--text-dim);
  transition: none; /* 反馈必须即时:颜色变化不走过渡,pointerdown 同帧生效 */
  pointer-events: none;
}
.ts-card .ts-fb.is-hot {
  background: oklch(0.68 0.16 150); border-color: oklch(0.68 0.16 150);
  color: oklch(0.2 0.05 150);
}
`;

/**
 * Toast 弹簧入场演示:真弹簧(Motion spring, stiffness/damping 可调)从边缘弹入,
 * 退场 0.4s 纯缓出(research 10§5.1 出场曲线),生命周期 lifetime 到点自动消失(sonner 同款)。
 * 全部参数为 JS 型——订阅 store 后组装 Transition 与堆叠方向。
 * 容器 role=status(aria-live=polite);reduced-motion 时入/出均退化为纯 fade。
 *
 * pace = rhythm(环境动效节奏, enhancements 批):同一张通知卡以常规 500ms / 环境 ≈2000ms
 * 两档并排回放(Glimmer,design.google/library/transparent-screens:周边视野通知 ≈2s 才不被
 * 读作闪现;Apple HIG Motion 同向)。断言:(1) getAnimations() 读到的入场时长等于设定值;
 * (2) 卡角「输入反馈」元素在 pointerdown 后 100ms 内变色(两档一致,transition:none 即时生效);
 * (3) reduced-motion 下入场时长为 0(0ms WAAPI 动画直出终态)。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const readParams = (): ToastParams => ({
    stiffness: store.get("stiffness") as number,
    damping: store.get("damping") as number,
    edge: store.get("edge") as string,
    lifetime: store.get("lifetime") as number,
    pace: store.get("pace") as string,
  });
  const [params, setParams] = useState<ToastParams>(readParams);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const reduced = useReducedMotion() === true;
  const idRef = useRef(0);
  const timersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());
  // rhythm 档:两档入场实测时长(getAnimations 读取)与反馈变色延迟(pointerdown 实测)
  const cardRefs = useRef<Record<RhythmTier, HTMLDivElement | null>>({ regular: null, ambient: null });
  const [durations, setDurations] = useState<Record<RhythmTier, number | null>>({ regular: null, ambient: null });
  const [feedback, setFeedback] = useState<Record<RhythmTier, number | null>>({ regular: null, ambient: null });

  useEffect(
    () =>
      store.subscribe(() => {
        setParams(readParams());
      }),
    [store],
  );

  // 卸载时清理全部计时器
  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const timer of timers.values()) clearTimeout(timer);
      timers.clear();
    };
  }, []);

  const dismiss = (id: number) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((list) => list.filter((x) => x.id !== id));
  };

  const fire = (text: string) => {
    const id = ++idRef.current;
    setToasts((list) => [...list.slice(-(MAX_STACK - 1)), { id, text }]);
    const timer = setTimeout(() => dismiss(id), params.lifetime);
    timersRef.current.set(id, timer);
  };

  const dir = params.edge === "top" ? -1 : 1;
  // reduced-motion = 纯 fade:y / scale 必须从变体里拿掉,只把 transition 换成 200ms 线性的话,
  // 位移与缩放照样被补间(实测:点击后 toast 的 transform 逐帧在变,translateY 160% → 155% …)
  const enterTransition = (): Transition =>
    reduced
      ? { duration: 0.2, ease: "linear" }
      : { type: "spring", stiffness: params.stiffness, damping: params.damping, mass: 1 };
  const exitTransition = (): Transition =>
    reduced ? { duration: 0.2, ease: "linear" } : { duration: 0.4, ease: [0.06, 0.71, 0.55, 1] };

  // —— 环境节奏档:两档入场(reduced-motion 时 0ms 直出)+ getAnimations 时长断言 ——
  const runRhythm = () => {
    for (const tier of ["regular", "ambient"] as const) {
      const el = cardRefs.current[tier];
      if (!el) continue;
      el.getAnimations().forEach((a) => a.cancel());
      const dur = reduced ? 0 : tier === "regular" ? REGULAR_MS : AMBIENT_MS;
      el.animate(
        [
          { opacity: 0, transform: "translateY(14px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: dur, easing: "cubic-bezier(0.2, 0, 0, 1)", fill: "both" },
      );
    }
    // 下一帧从动画引擎读回入场时长,断言 = 设定值(reduced-motion 读到 0)
    requestAnimationFrame(() => {
      const read = (tier: RhythmTier): number => {
        const el = cardRefs.current[tier];
        const anims = el?.getAnimations() ?? [];
        if (anims.length === 0) return 0;
        const values = anims.map((a) => {
          const raw = a.effect?.getTiming().duration;
          return typeof raw === "number" ? raw : 0;
        });
        return Math.max(...values);
      };
      setDurations({ regular: read("regular"), ambient: read("ambient") });
    });
  };

  // pace 切到 rhythm 或 reduced-motion 状态变化时自动回放一轮
  useEffect(() => {
    if (params.pace === "rhythm") runRhythm();
  }, [params.pace, reduced]);

  // 「用户输入反馈」:pointerdown 同帧变色(transition:none),实测延迟应 ≪ 100ms 且两档一致
  const measureFeedback = (el: HTMLElement, tier: RhythmTier) => {
    const fb = el.querySelector<HTMLElement>(".ts-fb");
    if (!fb) return;
    const baseline = getComputedStyle(fb).backgroundColor;
    const t0 = performance.now();
    fb.classList.add("is-hot");
    const changed = getComputedStyle(fb).backgroundColor !== baseline;
    const t1 = performance.now();
    setFeedback((prev) => ({ ...prev, [tier]: changed ? t1 - t0 : null }));
  };

  const rhythmChip = (label: string, target: number, got: number | null) => {
    const ok = got !== null && Math.round(got) === target;
    const gotText = got === null ? "—" : `${Math.round(got)}ms`;
    return (
      <span className="ts-tag">
        {t(
          `${label} 实测 ${gotText} / 设定 ${target}ms ${ok ? "✓" : ""}`,
          `${label} measured ${gotText} / set ${target}ms ${ok ? "✓" : ""}`,
        )}
      </span>
    );
  };

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="ts-stage" data-edge={params.edge}>
        {params.pace === "rhythm" ? (
          <>
            <div className="ts-rhythm">
              <div
                ref={(el) => {
                  cardRefs.current.regular = el;
                }}
                className="ts-card"
                tabIndex={0}
                onPointerDown={(e) => measureFeedback(e.currentTarget, "regular")}
              >
                <span className="ts-dot" aria-hidden="true" />
                <span>{t("已保存到云端 Saved to cloud", "Saved to cloud")}</span>
                <span className="ts-fb">{t("输入反馈 FEEDBACK", "Input feedback")}</span>
              </div>
              <div
                ref={(el) => {
                  cardRefs.current.ambient = el;
                }}
                className="ts-card"
                tabIndex={0}
                onPointerDown={(e) => measureFeedback(e.currentTarget, "ambient")}
              >
                <span className="ts-dot" aria-hidden="true" />
                <span>{t("已保存到云端 Saved to cloud", "Saved to cloud")}</span>
                <span className="ts-fb">{t("输入反馈 FEEDBACK", "Input feedback")}</span>
              </div>
            </div>
            <div className="ts-readout" aria-live="off">
              {rhythmChip(t("常规 500ms", "Regular 500ms"), REGULAR_MS, durations.regular)}
              {rhythmChip(t("环境 2000ms", "Ambient 2000ms"), AMBIENT_MS, durations.ambient)}
              <span className="ts-tag">
                {t(
                  `反馈延迟 常规 ${feedback.regular === null ? "—" : `${feedback.regular.toFixed(1)}ms`} · 环境 ${feedback.ambient === null ? "—" : `${feedback.ambient.toFixed(1)}ms`}(≤100ms,点按卡片实测)`,
                  `Feedback latency regular ${feedback.regular === null ? "—" : `${feedback.regular.toFixed(1)}ms`} · ambient ${feedback.ambient === null ? "—" : `${feedback.ambient.toFixed(1)}ms`} (≤100ms, tap a card)`,
                )}
              </span>
              {reduced && <span className="ts-tag">{t("reduced-motion: 入场时长 0,直接出现", "reduced-motion: 0ms entrance, appears instantly")}</span>}
            </div>
            <button type="button" className="ts-launch" onClick={runRhythm}>
              {t("重播两档入场 Replay both entrances", "Replay both entrances")}
            </button>
          </>
        ) : (
          <>
            <button type="button" className="ts-launch" onClick={() => fire(t("已保存到云端 Saved to cloud", "Saved to cloud"))}>
              {t("触发成功 Toast Fire a success toast", "Fire a success toast")}
            </button>
            <div className="ts-readout" aria-live="off">
              <span className="ts-tag">stiffness {params.stiffness}</span>
              <span className="ts-tag">damping {params.damping}</span>
              <span className="ts-tag">lifetime {params.lifetime}ms</span>
              <span className="ts-tag">{reduced ? t("reduced-motion: 纯 fade", "reduced-motion: fade only") : t("spring 入场 · 0.4s 缓出退场", "spring entrance · 0.4s ease-out exit")}</span>
            </div>
            <div className="ts-stack" role="status" aria-live="polite">
              <AnimatePresence initial={false}>
                {toasts.map((toast) => (
                  <motion.div
                    key={toast.id}
                    className="ts-toast"
                    initial={reduced ? { opacity: 0 } : { y: `${dir * 160}%`, scale: 0.6, opacity: 0.5 }}
                    animate={reduced ? { opacity: 1, transition: enterTransition() } : { y: "0%", scale: 1, opacity: 1, transition: enterTransition() }}
                    exit={
                      reduced
                        ? { opacity: 0, transition: exitTransition() }
                        : {
                            y: `${dir * 160}%`,
                            scale: 0.6,
                            opacity: 0,
                            transition: exitTransition(),
                          }
                    }
                  >
                    <span className="ts-dot" aria-hidden="true" />
                    <span>{toast.text}</span>
                    <button
                      type="button"
                      className="ts-close"
                      aria-label={t(`关闭 ${toast.text}`, `Close ${toast.text}`)}
                      onClick={() => dismiss(toast.id)}
                    >
                      ✕
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </>
        )}
        <p className="ts-hint">
          {params.pace === "rhythm"
            ? t(
                "环境动效节奏(Glimmer / design.google Transparent Screens):周边视野通知 ≈2s 才不被读作闪现,用户输入反馈仍须即时(≤100ms,两档一致),Apple HIG Motion 同向;点按卡片实测反馈角标变色延迟 / Ambient rhythm (Glimmer): peripheral notifications travel ~2s to avoid reading as a flash, while input feedback stays instant (≤100ms, identical across tiers); tap a card to measure the feedback latency.",
                "Ambient rhythm (Glimmer / design.google Transparent Screens): peripheral notifications travel ~2s to avoid reading as a flash, while input feedback stays instant (≤100ms, identical across tiers); tap a card to measure the feedback latency.",
              )
            : t(
                `入场真弹簧(参数可调),退场 0.4s 纯缓出回边缘,${params.lifetime}ms 自动消失,堆叠上限 ${MAX_STACK} 条;toast 只承载非关键信息,与 components/toast(全局提示)条目互为姊妹条目 / True spring in, 0.4s ease-out back to the edge, auto-dismiss at ${params.lifetime}ms, stack capped at ${MAX_STACK}.`,
                `True spring in, 0.4s ease-out back to the edge, auto-dismiss at ${params.lifetime}ms, stack capped at ${MAX_STACK}.`,
              )}
        </p>
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
