import { useEffect, useMemo, useRef, useState } from "react";
import type * as React from "react";
import type { Locale } from "@/lib/types";

type Edge = "bottom" | "top";

const EDGES: { id: Edge; zh: string; en: string }[] = [
  { id: "bottom", zh: "底部弹出", en: "Bottom" },
  { id: "top", zh: "顶部落下", en: "Top" },
];

/* 通知栈 demo 的官方默认值(= 各组合条目 schema.json params 默认,
   与「复制复刻 Prompt」导出的参数快照同源):
   toast-spring stiffness=300 · damping=25(mass=1,ζ≈0.722、过冲≈3.8%)/
   edge=bottom / lifetime=4000ms(sonner TOAST_LIFETIME 源码值);
   progress-motion pulse=1200ms(社区常见值,未证实)——demo 进度条取吐司
   lifetime 倒计时语义(Ant notification showProgress),不取 10s 任务轴;
   shake-decay amp=10px(animate.css shakeX 同量级)/ lambda=6s⁻¹
   (调研 10§4.3 采样示例:A₀=10px、λ=6 → 5 拍/0.5s,包络每拍 ×0.74);
   栈管理数值 = 16 号调研 §7-配方 f:Ant notification stack{threshold:3}/
   pauseOnHover(默认 true)/width 384;top/bottom 24px;
   M3 snackbar:最多一个动作、自动消失须配行内反馈或可操作化 */
const SPRING_K = 300; // stiffness(toast-spring 条目默认)
const SPRING_C = 25; // damping(mass=1 → ζ≈0.722、过冲≈3.8%)
const TOAST_LIFETIME_MS = 4000; // sonner TOAST_LIFETIME(条目默认)
const SHAKE_AMP = 10; // px(shake-decay 条目默认)
const SHAKE_LAMBDA = 6; // s⁻¹(shake-decay 条目默认)
const STACK_THRESHOLD = 3; // Ant notification stack.threshold=3(调研 §7-配方 f)
const STACK_KEEP_MAX = 6; // 内存上限(演示档:超出丢最旧;官方无上限数值,未证实)
const NOTIF_WIDTH = 384; // Ant notification width 官方值
const EDGE_OFFSET = 24; // Ant notification top/bottom 默认 24px
/** RM 纯 fade 档(演示值,同 SegmentedFormFlow 口径) */
const REDUCED_FADE_MS = 160;

/** 每拍间隔 0.1s(半周期);拍数 = 包络衰减到 5% 所需(ceiling(ln20/(λ·0.1s))) */
const BEAT_DT = 0.1;

/** 指数衰减 keyframes 采样:x(t)=A·e^(−λt)·sin(ω_d t) 极值点(事件级生成,非逐帧) */
function buildShake(amp: number, lambda: number) {
  const beats = Math.max(2, Math.ceil(Math.log(20) / (lambda * BEAT_DT)));
  const totalMs = beats * BEAT_DT * 1000;
  const stops: string[] = ["0% { transform: translateX(0); }"];
  for (let k = 0; k < beats; k++) {
    const t = (k + 0.5) * BEAT_DT;
    const pct = ((k + 0.5) / beats) * 100;
    const x = amp * Math.exp(-lambda * t);
    const sign = k % 2 === 0 ? -1 : 1;
    stops.push(`${pct.toFixed(1)}% { transform: translateX(${(sign * x).toFixed(2)}px); }`);
  }
  stops.push("100% { transform: translateX(0); }");
  return { keyframes: `@keyframes ns-shake { ${stops.join(" ")} }`, beats, totalMs };
}

const { keyframes: SHAKE_KEYFRAMES, beats: SHAKE_BEATS, totalMs: SHAKE_TOTAL_MS } = buildShake(SHAKE_AMP, SHAKE_LAMBDA);

const css = `
${SHAKE_KEYFRAMES}
.ns-scene { position: absolute; inset: 0; overflow: hidden; }
/* ── 发布表单:空标题提交 → 输入框摇晃衰减(shake-decay)── */
.ns-form {
  position: absolute;
  left: 50%;
  top: 34%;
  translate: -50% -50%;
  width: min(400px, calc(100% - 28px));
  display: flex;
  gap: 8px;
}
.ns-input {
  flex: 1;
  min-width: 0;
  border: 1px solid var(--border-strong);
  border-radius: 10px;
  padding: 9px 12px;
  font-size: 13px;
  color: var(--text);
  background: var(--surface);
  font-family: inherit;
}
.ns-input:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.ns-input[data-error="true"] { border-color: oklch(0.62 0.2 25); }
.ns-scene[data-reduced="false"] .ns-input[data-shake="true"] {
  animation: ns-shake var(--ns-shake-ms, ${SHAKE_TOTAL_MS}ms) ease-in-out both;
}
.ns-send {
  position: relative;
  flex: none;
  border: 1px solid transparent;
  border-radius: 10px;
  padding: 9px 18px;
  font-size: 13px;
  font-weight: 600;
  color: #fff;
  cursor: pointer;
  background: rgba(30, 90, 220, 0.85);
}
.ns-send:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.ns-err {
  position: absolute;
  left: 50%;
  top: calc(34% + 30px);
  translate: -50% 0;
  margin: 0;
  width: min(400px, calc(100% - 28px));
  font-size: 12px;
  color: oklch(0.62 0.2 25);
}
.ns-hint {
  position: absolute;
  left: 50%;
  top: calc(34% + 52px);
  translate: -50% 0;
  margin: 0;
  width: min(460px, calc(100% - 28px));
  text-align: center;
  font-size: 11.5px;
  line-height: 1.55;
  color: var(--text-faint);
}
/* ── 通知栈(吐司弹簧 + 进度倒计时):宽度 384(Ant notification)、
      距边 24px(Ant top/bottom 默认)、上限 3 条展开 + "+N" 收起牌(Ant stack threshold 3)── */
.ns-stack {
  position: absolute;
  left: 50%;
  translate: -50% 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  width: min(${NOTIF_WIDTH}px, calc(100% - 28px));
  z-index: 5;
  pointer-events: none;
}
.ns-scene[data-edge="bottom"] .ns-stack { bottom: ${EDGE_OFFSET}px; }
.ns-scene[data-edge="top"] .ns-stack { top: ${EDGE_OFFSET}px; }
.ns-toast {
  pointer-events: auto;
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  width: 100%;
  padding: 11px 12px 13px 14px;
  border: 1px solid var(--border-strong);
  border-radius: 12px;
  background: var(--surface-2);
  box-shadow: 0 6px 16px -8px rgba(0, 0, 0, 0.12), 0 9px 28px 0 rgba(0, 0, 0, 0.05); /* Ant @shadow-2 下拉面板档 */
  will-change: transform;
  transition: opacity ${REDUCED_FADE_MS}ms ease;
}
.ns-scene[data-reduced="true"] .ns-toast[data-leaving="true"] { opacity: 0; }
.ns-dot {
  flex: none;
  width: 20px;
  height: 20px;
  margin-top: 1px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #fff;
  background: oklch(0.62 0.14 155);
}
.ns-dot[data-kind="error"] { background: oklch(0.62 0.19 25); }
.ns-toast p { margin: 0; flex: 1; min-width: 0; font-size: 13px; line-height: 1.5; color: var(--text); overflow: hidden; text-overflow: ellipsis; }
/* M3 snackbar「最多一个动作」:整条通知只有 ✕ 一个动作 */
.ns-close {
  flex: none;
  position: relative;
  border: 0;
  background: transparent;
  color: var(--text-dim);
  font-size: 13px;
  cursor: pointer;
  padding: 4px;
  border-radius: 6px;
}
.ns-close::after { content: ""; position: absolute; inset: -4px; } /* 热区 ≥42px(spec §7) */
.ns-close:hover { color: var(--text); }
.ns-close:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
/* 进度倒计时条(Ant notification showProgress 语义):宽度 = 剩余寿命/lifetime,
   rAF 直写;悬停暂停计时同步暂停(pauseOnHover 默认 true) */
.ns-progress {
  position: absolute;
  left: 10px;
  right: 10px;
  bottom: 4px;
  height: 2px;
  border-radius: 999px;
  overflow: hidden;
  background: color-mix(in srgb, var(--text) 10%, transparent);
}
.ns-progress > i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: color-mix(in srgb, var(--accent) 85%, transparent);
}
/* "+N" 收起牌(Ant stack{threshold:3} 语义:超过 3 条收成堆叠) */
.ns-collapsed {
  pointer-events: auto;
  position: relative;
  border: 1px solid var(--border-strong);
  border-radius: 999px;
  padding: 4px 14px;
  font-size: 12px;
  cursor: pointer;
  color: var(--text-dim);
  background: color-mix(in srgb, var(--bg) 82%, transparent);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  font-variant-numeric: tabular-nums;
}
.ns-collapsed::after { content: ""; position: absolute; inset: -6px; }
.ns-collapsed:hover { color: var(--text); border-color: var(--accent); }
.ns-collapsed:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
/* ── 工具栏 / 铭牌(mono 元数据纪律,同批次样板)── */
.ns-toolbar {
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
.ns-toolbar button {
  position: relative;
  border: 0;
  border-radius: 999px;
  padding: 4px 12px;
  font-size: 12px;
  cursor: pointer;
  color: var(--text-dim);
  background: transparent;
}
.ns-toolbar button::after { content: ""; position: absolute; inset: -8px; } /* 热区 ≥42px */
.ns-toolbar button[aria-pressed="true"] { background: var(--surface-2); color: var(--text); }
.ns-layers {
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
.ns-layers b { font-weight: 600; color: var(--text); }
.ns-has-toasts .ns-layers { opacity: 0; } /* 弹出时让位 */
@media (max-width: 720px) {
  .ns-layers { display: none; }
  .ns-hint { display: none; }
}
`;

interface ToastItem {
  id: number;
  text: string;
  kind: "success" | "error";
  leaving: boolean;
}

/** 单条通知:弹簧入场(k300/c25,同边退出)→ 进度倒计时(hover 暂停)→ 到点回边退出;
    收起堆叠里的隐藏条目保持挂载(display:none)以维持倒计时,展开即续显 */
function StackToast({
  item,
  dir,
  reduced,
  hidden,
  onLeaving,
  onGone,
  labels,
}: {
  item: ToastItem;
  dir: 1 | -1;
  reduced: boolean;
  hidden: boolean;
  onLeaving: (id: number) => void;
  onGone: (id: number) => void;
  labels: { dismiss: string };
}) {
  const ref = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const hoverRef = useRef(false);
  const remainingRef = useRef(TOAST_LIFETIME_MS);
  const deadlineRef = useRef(0);

  /* 进度倒计时 + 到点自动退出:计时器即 rAF 主循环(hover 暂停 = 冻结 deadline) */
  useEffect(() => {
    deadlineRef.current = Date.now() + remainingRef.current;
    let raf = 0;
    const tick = () => {
      if (!hoverRef.current) {
        const remain = deadlineRef.current - Date.now();
        remainingRef.current = Math.max(remain, 0);
        if (barRef.current) barRef.current.style.width = `${(remainingRef.current / TOAST_LIFETIME_MS) * 100}%`;
        if (remain <= 0) {
          onLeaving(item.id);
          return;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.id]);

  /* 悬停暂停计时(pauseOnHover 默认 true):离开时按剩余寿命续期 */
  const onPause = () => {
    hoverRef.current = true;
    remainingRef.current = Math.max(deadlineRef.current - Date.now(), 0);
  };
  const onResume = () => {
    hoverRef.current = false;
    deadlineRef.current = Date.now() + remainingRef.current;
  };

  /* 弹簧入场(k300/c25 半隐式欧拉;RM 走纯 fade,不做位移) */
  useEffect(() => {
    if (reduced || item.leaving) return;
    const el = ref.current;
    if (!el) return;
    const startY = dir * (el.offsetHeight + 20);
    let x = startY;
    let v = 0;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      const a = SPRING_K * (0 - x) - SPRING_C * v; // mass = 1
      v += a * dt;
      x += v * dt;
      el.style.transform = `translateY(${x.toFixed(2)}px)`;
      if (Math.abs(x) < 0.5 && Math.abs(v) < 20) {
        el.style.transform = "translateY(0px)";
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    el.style.transform = `translateY(${startY}px)`;
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.id, reduced]);

  /* 出场:从哪条边来、回哪条边去(弹簧回程;RM 纯 fade) */
  useEffect(() => {
    if (!item.leaving) return;
    const el = ref.current;
    if (reduced || !el) {
      const t = window.setTimeout(() => onGone(item.id), REDUCED_FADE_MS);
      return () => window.clearTimeout(t);
    }
    const startY = dir * (el.offsetHeight + 20);
    let x = 0;
    let v = 0;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      const a = SPRING_K * (startY - x) - SPRING_C * v;
      v += a * dt;
      x += v * dt;
      el.style.transform = `translateY(${(dir === 1 ? Math.max(x, 0) : Math.min(x, 0)).toFixed(2)}px)`;
      if (Math.abs(x - startY) < 1) {
        onGone(item.id);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.leaving, item.id, reduced]);

  return (
    <div
      className="ns-toast"
      data-leaving={item.leaving}
      ref={ref}
      onMouseEnter={onPause}
      onMouseLeave={onResume}
      style={hidden && !item.leaving ? { display: "none" } : undefined}
    >
      <span className="ns-dot" data-kind={item.kind} aria-hidden="true">
        {item.kind === "success" ? "✓" : "!"}
      </span>
      <p>{item.text}</p>
      <button
        type="button"
        className="ns-close"
        aria-label={labels.dismiss}
        onClick={() => onLeaving(item.id)}
      >
        ✕
      </button>
      <span className="ns-progress" aria-hidden="true">
        <i ref={barRef} style={{ width: "100%" }} />
      </span>
    </div>
  );
}

/**
 * 设计配方 demo「通知栈 Notification Stack」(16 号调研 §7-配方 f):
 *   ① 吐司弹簧(motion/toast-spring):k300/c25(ζ≈0.722、过冲≈3.8%)从 edge 弹入,
 *      同边退场、退场更快;lifetime 4000ms(sonner TOAST_LIFETIME)到点自动消失;
 *   ② 进度动效(motion/progress-motion):Ant notification showProgress 语义——
 *      倒计时进度条随剩余寿命收窄,悬停暂停(pauseOnHover 默认 true);
 *   ③ 摇晃衰减(motion/shake-decay):空标题提交 → 输入框 A=10px/λ=6s⁻¹ 指数衰减抖动
 *      (5 拍/0.5s,包络每拍 ×0.74;瞬态非持续振荡,避开 visionOS ~0.2Hz 敏感红线);
 *   ④ 栈管理(Ant notification 口径):width 384 / 距边 24px / stack{threshold:3} 收起牌 /
 *      每条最多一个动作(M3 snackbar);Esc 关最新一条并归还焦点。
 * 全部默认值 = 组合条目 schema.json 官方默认;零第三方依赖;
 * reduced-motion:入出场退化纯 fade、摇晃停(保留错误文案与描边)、倒计时数值语义不变。
 */
export default function NotificationStack({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const [edge, setEdge] = useState<Edge>("bottom"); // toast-spring edge 条目默认 bottom
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [expanded, setExpanded] = useState(false); // "+N" 收起牌展开态
  const [reduced, setReduced] = useState(false);
  const [shakeId, setShakeId] = useState(0); // 事件级重放摇晃(重生成 key)
  const [err, setErr] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const sendRef = useRef<HTMLButtonElement>(null);
  const idRef = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const dir: 1 | -1 = edge === "bottom" ? 1 : -1;

  /* 退场分派:可见条目走弹簧/fade 出场动画;收起堆叠里的隐藏条目到点/手动关
     直接移除(从未展示过的条目不做出场动画——栈是状态机,不是消息流)。
     expandAll 经 ref 读取,供 setState updater 与 Esc 监听共用且免陈旧闭包 */
  const expandedRef = useRef(expanded);
  expandedRef.current = expanded;
  const applyLeaving = (list: ToastItem[], id: number, expandAll: boolean): ToastItem[] => {
    const target = list.find((t) => t.id === id);
    if (!target || target.leaving) return list;
    const activeIdx = list.filter((t) => !t.leaving);
    const cap = expandAll ? activeIdx.length : STACK_THRESHOLD;
    const capIds = new Set(activeIdx.slice(0, cap).map((t) => t.id));
    if (!capIds.has(id)) return list.filter((t) => t.id !== id); // 隐藏态:静默移除
    return list.map((t) => (t.id === id ? { ...t, leaving: true } : t));
  };
  const markLeaving = (id: number) => {
    setToasts((list) => applyLeaving(list, id, expandedRef.current));
  };
  const removeToast = (id: number) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  };

  const push = (text: string, kind: ToastItem["kind"]) => {
    const id = ++idRef.current;
    setToasts((list) => {
      const next = [{ id, text, kind, leaving: false }, ...list]; // 新条置顶(newest first)
      return next.length > STACK_KEEP_MAX ? next.slice(0, STACK_KEEP_MAX) : next;
    });
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const text = inputRef.current?.value.trim() ?? "";
    if (!text) {
      // 空标题:摇晃衰减(字段级微观反馈;RM 只留错误文案与描边)
      setErr(true);
      if (!reduced) setShakeId((n) => n + 1);
      return;
    }
    setErr(false);
    push(text, "success");
    if (inputRef.current) inputRef.current.value = "";
  };

  const pushErrorSample = () => {
    push(zh ? "部署失败:region 不可用(重试 2/3)" : "Deploy failed: region unavailable (retry 2/3)", "error");
  };

  /* Esc 关最新一条并归还焦点到发送按钮(键盘纪律:关闭可键盘触达且归还焦点) */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setToasts((list) => {
        const target = list.find((t) => !t.leaving);
        if (!target) return list;
        sendRef.current?.focus();
        return applyLeaving(list, target.id, expandedRef.current);
      });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* 展开态下栈收缩为最新 3 条(Ant stack{threshold:3});"+N" 收起牌在超出时出现;
     可见条目退场时保持挂载以播完出场动画;收起堆叠中的隐藏条目保持挂载
     (display:none)维持倒计时,展开即续显 */
  const active = toasts.filter((t) => !t.leaving);
  const visibleIds = new Set((expanded ? active : active.slice(0, STACK_THRESHOLD)).map((t) => t.id));
  const shown = toasts.filter((t) => visibleIds.has(t.id) || t.leaving || active.includes(t));
  const collapsedCount = active.length - Math.min(active.length, expanded ? active.length : STACK_THRESHOLD);
  const ordered = dir === 1 ? [...shown].reverse() : shown; // 底边弹出:最新条贴近边缘

  const hint = useMemo(
    () =>
      zh
        ? "空标题提交 → 输入框摇晃衰减;有效标题 → 通知从边缘弹簧弹入、倒计时到点回边消失;悬停通知暂停计时。"
        : "Empty title → the input shakes with decay; a valid title springs a toast in from the edge that leaves back the same way when the countdown ends; hover a toast to pause its timer.",
    [zh],
  );

  return (
    <div className={`demo-stage${toasts.some((t) => !t.leaving) ? " ns-has-toasts" : ""}`}>
      <span className="stage-plate" aria-hidden="true">
        <span className="stage-plate-dot" />
        Notification Stack
      </span>
      <div className="ns-scene" data-edge={edge} data-reduced={reduced}>
        <form className="ns-form" onSubmit={onSubmit}>
          <input
            ref={inputRef}
            className="ns-input"
            data-error={err}
            data-shake={shakeId > 0}
            key={`ns-input-${shakeId}`}
            type="text"
            placeholder={zh ? "通知标题(必填)" : "Notification title (required)"}
            aria-label={zh ? "通知标题" : "Notification title"}
            aria-invalid={err}
            aria-describedby={err ? "ns-err" : undefined}
            onChange={() => {
              if (err) setErr(false);
            }}
          />
          <button type="submit" className="ns-send" ref={sendRef}>
            {zh ? "发送通知" : "Send"}
          </button>
        </form>
        {err && (
          <p className="ns-err" id="ns-err" role="alert">
            {zh
              ? `标题不能为空:输入框已摇晃(A ${SHAKE_AMP}px · λ ${SHAKE_LAMBDA}s⁻¹ · ${SHAKE_BEATS} 拍/${SHAKE_TOTAL_MS}ms)`
              : `Title required: input shook (A ${SHAKE_AMP}px · λ ${SHAKE_LAMBDA}s⁻¹ · ${SHAKE_BEATS} beats/${SHAKE_TOTAL_MS}ms)`}
          </p>
        )}
        <p className="ns-hint">{hint}</p>
        {/* 通知栈:role=status + aria-live=polite(条目 demo 同法) */}
        <div className="ns-stack" role="status" aria-live="polite">
          {collapsedCount > 0 && (
            <button
              type="button"
              className="ns-collapsed"
              aria-expanded={expanded}
              onClick={() => setExpanded((v) => !v)}
            >
              {expanded
                ? zh
                  ? `收起堆叠(${collapsedCount})`
                  : `Collapse stack (${collapsedCount})`
                : zh
                  ? `+${collapsedCount} 条已收起`
                  : `+${collapsedCount} stacked`}
            </button>
          )}
          {ordered.map((t) => (
            <StackToast
              key={t.id}
              item={t}
              dir={dir}
              reduced={reduced}
              hidden={!visibleIds.has(t.id) && !t.leaving}
              onLeaving={markLeaving}
              onGone={removeToast}
              labels={{ dismiss: zh ? "关闭通知" : "Dismiss notification" }}
            />
          ))}
        </div>
        {/* 边缘切换 + 错误样例(演示钩子,常驻可发现) */}
        <div className="ns-toolbar" role="group" aria-label={zh ? "弹入边缘 Edge" : "Entry edge"}>
          {EDGES.map((ed) => (
            <button
              key={ed.id}
              type="button"
              aria-pressed={edge === ed.id}
              title={ed.en}
              onClick={() => setEdge(ed.id)}
            >
              {ed.zh}
            </button>
          ))}
          <button
            type="button"
            onClick={pushErrorSample}
            title={zh ? "错误通知样例" : "Error toast sample"}
          >
            {zh ? "错误样例" : "Error sample"}
          </button>
        </div>
        {/* 四层铭牌(mono 元数据纪律;默认值 = 条目 schema 官方默认) */}
        <p className="ns-layers" aria-hidden="true">
          <span>
            <b>1</b> toast: k300 · c25 (ζ≈.72) · edge {edge} · 4000ms
          </span>
          <span>
            <b>2</b> progress: countdown bar · pauseOnHover · width 384
          </span>
          <span>
            <b>3</b> stack: threshold 3 · +N collapse · edge offset 24px
          </span>
          <span>
            <b>4</b> shake: A 10px · λ 6s⁻¹ · {SHAKE_BEATS} beats/{SHAKE_TOTAL_MS}ms
          </span>
        </p>
      </div>
      <style>{css}</style>
    </div>
  );
}
