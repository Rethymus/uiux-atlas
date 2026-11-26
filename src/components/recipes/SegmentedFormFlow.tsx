import { useEffect, useRef, useState } from "react";
import type * as React from "react";
import type { Locale } from "@/lib/types";

const STEPS = [
  { zh: "账户信息", en: "Account" },
  { zh: "部署参数", en: "Params" },
  { zh: "确认创建", en: "Confirm" },
];

/* 分段表单流 demo 的官方默认值(= 各组合条目 schema.json params 默认,
   与「复制复刻 Prompt」导出的参数快照同源):
   stepper current=1(演示教学值,官方未记载)/errorAt=none/percent(process 步进度环,
   0% 不画环)/orientation=horizontal;<532px 自动转竖排(antd responsive 阈值);
   m3-state-layers hover 8%/focus 10%/press 10%(内容色,一次一层);
   toast-spring stiffness=300 · damping=25(mass=1,ζ≈0.722、过冲≈3.8%)/
   edge=bottom/lifetime=4000ms(sonner TOAST_LIFETIME 源码值);
   keyboard-navigation roving tabindex + 方向键/Esc 释放并归还焦点/主按钮绑 Return */
const css = `
.sfp-scene { position: absolute; inset: 0; overflow: hidden; padding: 16px; display: flex; justify-content: center; }
.sfp-form {
  width: min(560px, 100%);
  display: flex;
  flex-direction: column;
  gap: 14px;
  border: 1px solid var(--border);
  border-radius: 14px;
  background: var(--surface);
  padding: 16px 18px;
}
/* ── 步骤条(components/stepper):四态推算 current;errorAt 显式标错步 ── */
.sfp-steps { display: flex; align-items: flex-start; margin: 0; padding: 0; list-style: none; }
.sfp-step { display: flex; align-items: center; flex: 1; min-width: 0; }
.sfp-step:last-child { flex: 0 0 auto; }
.sfp-step-head { display: inline-flex; align-items: center; gap: 8px; flex: none; min-width: 0; }
.sfp-step-dot {
  position: relative;
  flex: none;
  width: 32px;
  height: 32px;
  border-radius: 999px;
  border: 2px solid var(--border-strong);
  background: var(--surface);
  color: var(--text-dim);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
/* M3 内容色状态层:一次一层、颜色取内容色 */
.sfp-step-dot::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: transparent; pointer-events: none; }
.sfp-step-dot:hover::after { background: color-mix(in srgb, var(--text) 8%, transparent); }
.sfp-step-dot:focus-visible::after { background: color-mix(in srgb, var(--text) 10%, transparent); }
.sfp-step-dot:active::after { background: color-mix(in srgb, var(--text) 10%, transparent); }
.sfp-step[data-state="finish"] .sfp-step-dot,
.sfp-step[data-state="process"] .sfp-step-dot { border-color: var(--accent); color: var(--accent); }
.sfp-step[data-state="error"] .sfp-step-dot { border-color: #ff4d4f; color: #ff4d4f; } /* colorError,调研 06§2.2 */
.sfp-ring { position: absolute; inset: -2px; width: calc(100% + 4px); height: calc(100% + 4px); transform: rotate(-90deg); pointer-events: none; }
.sfp-ring circle { fill: none; stroke-width: 2; }
.sfp-ring-track { stroke: transparent; }
.sfp-ring-fill { stroke: var(--accent); stroke-linecap: round; }
.sfp-step-label {
  font-size: 13px;
  color: var(--text-dim);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.sfp-step[data-state="process"] .sfp-step-label { color: var(--text); font-weight: 550; }
.sfp-step[data-state="error"] .sfp-step-label { color: #ff4d4f; }
.sfp-step-line { flex: 1; height: 2px; min-width: 12px; margin-left: 10px; background: var(--border-strong); border-radius: 1px; }
.sfp-step-line[data-done="true"] { background: var(--accent); }
.sfp-step:last-child .sfp-step-line { display: none; }
/* antd Steps responsive:宽度 <532px 自动转垂直 */
@media (max-width: 532px) {
  .sfp-steps { flex-direction: column; gap: 0; }
  .sfp-step { flex: none; flex-direction: column; align-items: flex-start; }
  .sfp-step-line { flex: none; width: 2px; height: 20px; min-width: 0; margin: 4px 0 4px 15px; }
}
/* ── 表单字段 ── */
.sfp-body { min-height: 148px; display: flex; flex-direction: column; gap: 12px; }
.sfp-field { display: flex; flex-direction: column; gap: 6px; }
.sfp-field > label { font-size: 13px; font-weight: 550; color: var(--text); }
.sfp-input {
  border: 1px solid var(--border-strong);
  border-radius: 10px;
  padding: 8px 12px;
  font-size: 14px;
  color: var(--text);
  background: var(--bg-elev);
  font-family: inherit;
}
.sfp-input:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.sfp-input[aria-invalid="true"] { border-color: #ff4d4f; }
.sfp-err { margin: 0; font-size: 12px; color: #ff4d4f; }
.sfp-choice { display: flex; align-items: center; gap: 8px; font-size: 13.5px; color: var(--text); }
.sfp-choice input { accent-color: var(--accent); width: 15px; height: 15px; }
.sfp-note { margin: 0; font-size: 12.5px; line-height: 1.6; color: var(--text-dim); }
.sfp-summary { margin: 0; padding: 10px 12px; border: 1px solid var(--border); border-radius: 10px; background: var(--bg-elev); font-size: 13px; line-height: 1.7; color: var(--text-dim); }
.sfp-summary b { color: var(--text); font-weight: 550; }
.sfp-foot { display: flex; justify-content: flex-end; gap: 10px; }
/* ── M3 内容色状态层(materials/m3-state-layers 官方默认 hover8/focus10/press10)── */
.sfp-btn {
  position: relative;
  border: 1px solid var(--border-strong);
  border-radius: 10px;
  padding: 8px 18px;
  font-size: 13.5px;
  cursor: pointer;
  color: var(--text);
  background: transparent;
  white-space: nowrap;
}
.sfp-btn::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: transparent; pointer-events: none; }
.sfp-btn:hover::after { background: color-mix(in srgb, var(--text) 8%, transparent); }    /* M3 hover +8% */
.sfp-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.sfp-btn:focus-visible::after { background: color-mix(in srgb, var(--text) 10%, transparent); } /* M3 focus +10% */
.sfp-btn:active::after { background: color-mix(in srgb, var(--text) 10%, transparent); }  /* M3 press +10% */
.sfp-btn:disabled { opacity: 0.45; cursor: not-allowed; }
.sfp-btn:disabled::after { background: transparent !important; }
.sfp-btn-primary { background: rgba(30, 90, 220, 0.85); border-color: transparent; color: #fff; }
.sfp-btn-primary:hover::after { background: rgba(255, 255, 255, 0.08); }   /* 内容色 = #fff */
.sfp-btn-primary:focus-visible::after { background: rgba(255, 255, 255, 0.10); }
.sfp-btn-primary:active::after { background: rgba(255, 255, 255, 0.10); }
/* ── 吐司弹簧(motion/toast-spring 官方默认 k300/c25/edge bottom/lifetime 4000ms)── */
.sfp-toast-wrap { position: absolute; left: 0; right: 0; bottom: 14px; display: flex; justify-content: center; pointer-events: none; }
.sfp-toast {
  pointer-events: auto;
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: min(420px, calc(100% - 32px));
  padding: 10px 12px 10px 14px;
  border: 1px solid var(--border-strong);
  border-radius: 12px;
  background: var(--surface-2);
  box-shadow: 0 6px 16px -8px rgba(0, 0, 0, 0.12), 0 9px 28px 0 rgba(0, 0, 0, 0.05); /* Ant @shadow-2 下拉面板档 */
  will-change: transform;
  transition: opacity 160ms ease;
}
.sfp-toast-wrap[data-reduced="true"][data-leaving="true"] .sfp-toast { opacity: 0; } /* RM:入出场退化纯 fade */
.sfp-toast-dot {
  flex: none;
  width: 20px;
  height: 20px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #fff;
  background: oklch(0.62 0.14 155);
}
.sfp-toast p { margin: 0; font-size: 13px; line-height: 1.5; color: var(--text); overflow: hidden; text-overflow: ellipsis; }
.sfp-toast-x {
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
.sfp-toast-x:hover { color: var(--text); }
/* ── 四层铭牌(mono 元数据纪律)── */
.sfp-layers {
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
.sfp-layers b { font-weight: 600; color: var(--text); }
.sfp-toast-open .sfp-layers { opacity: 0; } /* 吐司弹出时让位,避免遮挡 */
@media (max-width: 720px) {
  .sfp-layers { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .sfp-toast { transition: none; }
}
`;

/** toast-spring 条目官方默认 */
const SPRING_K = 300; // stiffness
const SPRING_C = 25; // damping(mass=1 → ζ≈0.722、过冲≈3.8%)
const TOAST_LIFETIME_MS = 4000; // sonner TOAST_LIFETIME
/** 提交进度环时长:官方未记载表单步进弹簧/进度参数 → 演示值(未证实) */
const SUBMIT_FILL_MS = 900;
/** RM 纯 fade 档(演示值) */
const REDUCED_FADE_MS = 160;
/** 环周长(r=9) */
const RING_C = 2 * Math.PI * 9;

type Values = { name: string; env: "production" | "staging"; monitor: boolean; confirm: boolean };

export default function SegmentedFormFlow({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const [current, setCurrent] = useState(1); // stepper current 官方默认 1
  const [maxVisited, setMaxVisited] = useState(1);
  const [errorAt, setErrorAt] = useState(0); // 0 = none(条目默认)
  const [values, setValues] = useState<Values>({ name: "", env: "production", monitor: true, confirm: false });
  const [submitting, setSubmitting] = useState(false);
  const [percent, setPercent] = useState(0); // process 步进度环,0% 不画环
  const [focusIdx, setFocusIdx] = useState(0); // roving tabindex
  const [reduced, setReduced] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastLeaving, setToastLeaving] = useState(false);
  const [toastHover, setToastHover] = useState(false);

  const stepRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const nameRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLInputElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);
  const toastRef = useRef<HTMLDivElement>(null);
  const toastMsgRef = useRef("");
  const remainingRef = useRef(TOAST_LIFETIME_MS);
  const deadlineRef = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const showToast = () => {
    toastMsgRef.current = values.name.trim() || (zh ? "未命名项目" : "Untitled project");
    remainingRef.current = TOAST_LIFETIME_MS;
    setToastVisible(true);
    setToastLeaving(false);
  };

  const finishSubmit = () => {
    setPercent(0);
    setSubmitting(false);
    showToast();
  };

  /* ── 提交:process 步进度环(percent;官方未记载数值 → 演示档,未证实)── */
  useEffect(() => {
    if (!submitting) return;
    if (reduced) {
      // reduced-motion:不画环、不做提交动画,直接给结果反馈
      finishSubmit();
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - t0) / SUBMIT_FILL_MS, 1);
      setPercent(Math.round(p * 100));
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        finishSubmit();
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitting, reduced]);

  /* ── 弹簧入场(k300/c25,半隐式欧拉积分;RM 走纯 fade)── */
  useEffect(() => {
    if (!toastVisible || toastLeaving || reduced) return;
    const el = toastRef.current;
    if (!el) return;
    const startY = el.offsetHeight + 20;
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
  }, [toastVisible, toastLeaving, reduced]);

  /* ── 出场:同一条边退出且更快(弹簧回程 / RM 纯 fade)── */
  useEffect(() => {
    if (!toastLeaving) return;
    const finish = () => {
      setToastVisible(false);
      setToastLeaving(false);
      setToastHover(false);
      remainingRef.current = TOAST_LIFETIME_MS;
    };
    const el = toastRef.current;
    if (reduced || !el) {
      const t = window.setTimeout(finish, REDUCED_FADE_MS);
      return () => window.clearTimeout(t);
    }
    const startY = el.offsetHeight + 20;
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
      el.style.transform = `translateY(${Math.max(x, 0).toFixed(2)}px)`;
      if (x >= startY - 1) {
        finish();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toastLeaving, reduced]);

  /* ── lifetime 4000ms 自动消失;hover 暂停计时(条目口径:推荐增强)── */
  useEffect(() => {
    if (!toastVisible || toastLeaving) return;
    if (toastHover) {
      remainingRef.current = Math.max(deadlineRef.current - Date.now(), 0);
      return;
    }
    deadlineRef.current = Date.now() + remainingRef.current;
    const t = window.setTimeout(() => setToastLeaving(true), remainingRef.current);
    return () => window.clearTimeout(t);
  }, [toastVisible, toastLeaving, toastHover]);

  /* ── Esc 关吐司并归还焦点到提交按钮(键盘导航红线⑤⑥)── */
  useEffect(() => {
    if (!toastVisible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setToastLeaving(true);
      submitRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toastVisible]);

  const goNext = () => {
    if (current === 1 && !values.name.trim()) {
      setErrorAt(1); // Steps error:可标记到出错步
      nameRef.current?.focus();
      return;
    }
    setErrorAt(0);
    const next = Math.min(current + 1, STEPS.length);
    setCurrent(next);
    setMaxVisited((m) => Math.max(m, next));
    setFocusIdx(next - 1);
  };

  const goPrev = () => {
    setErrorAt(0);
    const prev = Math.max(current - 1, 1);
    setCurrent(prev);
    setFocusIdx(prev - 1);
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); // 主按钮绑 Return:表单原生提交路径
    if (current < STEPS.length) {
      goNext();
      return;
    }
    if (!values.confirm || submitting || toastVisible) return;
    setSubmitting(true); // 最后一步「再次确认」通过 → 提交(Ant 表单页模板铁律)
  };

  const onStepKey = (e: React.KeyboardEvent, idx: number) => {
    const dir =
      e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = Math.min(Math.max(idx + dir, 0), STEPS.length - 1);
    setFocusIdx(next);
    stepRefs.current[next]?.focus();
  };

  const stateOf = (i: number): "wait" | "process" | "finish" | "error" => {
    if (errorAt === i + 1) return "error"; // 显式 status 优先于 current 推算
    if (i + 1 < current) return "finish";
    if (i + 1 === current) return "process";
    return "wait";
  };

  const primaryLabel =
    current < STEPS.length ? (zh ? "下一步 →" : "Next →") : submitting ? (zh ? "提交中…" : "Submitting…") : zh ? "确认提交" : "Confirm submit";

  return (
    <div className={`demo-stage${toastVisible ? " sfp-toast-open" : ""}`}>
      <span className="stage-plate" aria-hidden="true">
        <span className="stage-plate-dot" />
        Segmented Form Flow
      </span>
      <div className="sfp-scene">
        <form className="sfp-form" onSubmit={onSubmit} noValidate>
          {/* 步骤头工具栏:roving tabindex + 方向键(keyboard-navigation 场景=toolbar) */}
          <ol className="sfp-steps" aria-label={zh ? "创建步骤" : "Setup steps"}>
            {STEPS.map((s, i) => {
              const st = stateOf(i);
              return (
                <li className="sfp-step" data-state={st} key={s.en}>
                  <span className="sfp-step-head">
                    <button
                      type="button"
                      className="sfp-step-dot"
                      tabIndex={i === focusIdx ? 0 : -1}
                      ref={(el) => {
                        stepRefs.current[i] = el;
                      }}
                      aria-current={st === "process" ? "step" : undefined}
                      aria-label={`${zh ? `第 ${i + 1} 步` : `Step ${i + 1}`}: ${zh ? s.zh : s.en}${st === "error" ? (zh ? "(出错)" : " (error)") : ""}`}
                      title={zh ? s.zh : s.en}
                      onClick={() => {
                        if (i + 1 <= maxVisited) {
                          setErrorAt(0);
                          setCurrent(i + 1);
                          setFocusIdx(i);
                        }
                      }}
                      onKeyDown={(e) => onStepKey(e, i)}
                    >
                      {st === "finish" ? "✓" : st === "error" ? "!" : i + 1}
                      {st === "process" && percent > 0 && (
                        <svg className="sfp-ring" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                          <circle className="sfp-ring-track" cx="12" cy="12" r="9" />
                          <circle
                            className="sfp-ring-fill"
                            cx="12"
                            cy="12"
                            r="9"
                            strokeDasharray={RING_C}
                            strokeDashoffset={RING_C * (1 - percent / 100)}
                          />
                        </svg>
                      )}
                    </button>
                    <span className="sfp-step-label">{zh ? s.zh : s.en}</span>
                  </span>
                  <span className="sfp-step-line" data-done={i + 1 < current} aria-hidden="true" />
                </li>
              );
            })}
          </ol>

          <div className="sfp-body">
            {current === 1 && (
              <>
                <div className="sfp-field">
                  <label htmlFor="sfp-name">{zh ? "项目名(必填)" : "Project name (required)"}</label>
                  <input
                    id="sfp-name"
                    ref={nameRef}
                    className="sfp-input"
                    value={values.name}
                    aria-invalid={errorAt === 1}
                    aria-describedby={errorAt === 1 ? "sfp-name-err" : undefined}
                    onChange={(e) => {
                      setValues((v) => ({ ...v, name: e.target.value }));
                      if (e.target.value.trim()) setErrorAt(0);
                    }}
                    placeholder={zh ? "如 uiux-atlas" : "e.g. uiux-atlas"}
                  />
                  {errorAt === 1 && (
                    <p className="sfp-err" id="sfp-name-err" role="alert">
                      {zh ? "项目名不能为空,已标记到出错步骤" : "Project name is required; the failing step is marked."}
                    </p>
                  )}
                </div>
                <p className="sfp-note">
                  {zh
                    ? "StepsForm 口径:每一步都是完整数据,最后一步合并提交。"
                    : "StepsForm semantics: each step holds complete data, merged and submitted at the end."}
                </p>
              </>
            )}
            {current === 2 && (
              <>
                <div className="sfp-field">
                  <label id="sfp-env-label">{zh ? "部署环境" : "Deploy env"}</label>
                  <div role="radiogroup" aria-labelledby="sfp-env-label" style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {(["production", "staging"] as const).map((env) => (
                      <label className="sfp-choice" key={env}>
                        <input
                          type="radio"
                          name="sfp-env"
                          checked={values.env === env}
                          onChange={() => setValues((v) => ({ ...v, env }))}
                        />
                        {env}
                      </label>
                    ))}
                  </div>
                </div>
                <label className="sfp-choice">
                  <input
                    type="checkbox"
                    checked={values.monitor}
                    onChange={(e) => setValues((v) => ({ ...v, monitor: e.target.checked }))}
                  />
                  {zh ? "启用监控告警" : "Enable monitoring alerts"}
                </label>
              </>
            )}
            {current === 3 && (
              <>
                <p className="sfp-summary">
                  {zh ? (
                    <>
                      项目名 <b>{values.name.trim() || "—"}</b> · 环境 <b>{values.env}</b> · 监控{" "}
                      <b>{values.monitor ? "开启" : "关闭"}</b>
                    </>
                  ) : (
                    <>
                      Name <b>{values.name.trim() || "—"}</b> · env <b>{values.env}</b> · monitoring{" "}
                      <b>{values.monitor ? "on" : "off"}</b>
                    </>
                  )}
                </p>
                <label className="sfp-choice">
                  <input
                    ref={confirmRef}
                    type="checkbox"
                    checked={values.confirm}
                    onChange={(e) => setValues((v) => ({ ...v, confirm: e.target.checked }))}
                  />
                  {zh ? "我已确认以上配置(最后一步前再次确认)" : "I confirm the configuration above (final pre-submit check)"}
                </label>
              </>
            )}
          </div>

          <div className="sfp-foot">
            {current > 1 && (
              <button type="button" className="sfp-btn" onClick={goPrev}>
                {zh ? "← 上一步" : "← Back"}
              </button>
            )}
            <button
              type="submit"
              className="sfp-btn sfp-btn-primary"
              ref={submitRef}
              disabled={current === STEPS.length && (!values.confirm || submitting)}
            >
              {primaryLabel}
            </button>
          </div>
        </form>

        {/* 弹簧吐司:底部弹入;悬停暂停计时;✕ 可关并归还焦点;Esc 关闭并归还焦点 */}
        {toastVisible && (
          <div
            className="sfp-toast-wrap"
            data-leaving={toastLeaving}
            data-reduced={reduced}
            onMouseEnter={() => setToastHover(true)}
            onMouseLeave={() => setToastHover(false)}
          >
            <div className="sfp-toast" role="status" ref={toastRef}>
              <span className="sfp-toast-dot" aria-hidden="true">
                ✓
              </span>
              <p>
                {zh
                  ? `项目「${toastMsgRef.current}」已创建(轻反馈档)`
                  : `Project "${toastMsgRef.current}" created (light-feedback tier)`}
              </p>
              <button
                type="button"
                className="sfp-toast-x"
                aria-label={zh ? "关闭通知" : "Dismiss notification"}
                onClick={() => {
                  setToastLeaving(true);
                  submitRef.current?.focus();
                }}
              >
                ✕
              </button>
            </div>
          </div>
        )}

        <p className="sfp-layers" aria-hidden="true">
          <span>
            <b>1</b> steps: 4-state · error mark · &lt;532px vertical
          </span>
          <span>
            <b>2</b> states: hover +8% · focus +10% · press +10% (content color)
          </span>
          <span>
            <b>3</b> toast: k300 · c25 (ζ≈.72) · bottom · 4000ms
          </span>
          <span>
            <b>4</b> keys: roving · Esc→restore · Return=primary
          </span>
        </p>
      </div>
      <style>{css}</style>
    </div>
  );
}
