import { useEffect, useState } from "react";
import type { Locale } from "@/lib/types";

/* 首启引导 demo 的官方默认值(= 各组合条目 schema.json params 默认,
   与「复制复刻 Prompt」导出的参数快照同源):
   choreography stagger=40ms(社区常见值,未证实)/direction=up;
   入场 250ms std-decel cubic-bezier(0,0,0,1)/退场 200ms std-accel
   cubic-bezier(0.3,0,1,1) = M3 官方配对表(调研 04§1.4);
   empty simple=off(antd Empty.PRESENTED_IMAGE_DEFAULT 121×116)/
   footerAction=on(children CTA 编辑性默认,非官方 props);
   goal-gradient steps=10/headStart=1(预盖 1 章人为进度,补研 12§16-9);
   编排纪律 = TDesign「首次加载不用顺序动画」:首屏直出,交错只给
   用户触发的步进转场;空状态→内容换载零位移(Ant Empty children CTA)。 */
const STAGGER_MS = 40; // choreography 条目默认(未证实:官方无交错间隔推荐值)
const ENTER_MS = 250; // M3 std-decel 官方档
const EXIT_MS = 200; // M3 std-accel 官方档
const GOAL_STEPS = 10; // goal-gradient steps 条目默认
const HEAD_START = 1; // goal-gradient headStart 条目默认(人为进度)
/** RM 纯 fade 档(演示值) */
const REDUCED_FADE_MS = 160;
/** 方向 up 的初态位移(choreography 条目 FROM.up) */
const FROM_UP = "translateY(14px)";

const STEPS = [
  { zh: "欢迎", en: "Welcome" },
  { zh: "试一试", en: "Try it" },
  { zh: "完成", en: "Done" },
];

const css = `
.oj-scene { position: absolute; inset: 0; overflow: hidden; display: flex; align-items: center; justify-content: center; padding: 16px; }
.oj-card {
  width: min(430px, 100%);
  display: flex;
  flex-direction: column;
  border: 1px solid var(--border);
  border-radius: 14px;
  background: var(--surface);
  padding: 14px 16px 16px;
  box-shadow: 0 6px 16px -8px rgba(0, 0, 0, 0.12), 0 9px 28px 0 rgba(0, 0, 0, 0.05); /* Ant @shadow-2 下拉面板档 */
}
/* 步骤头:aria-current=step;可跳过且不再弹(Apple Onboarding)走右上「跳过」 */
.oj-head { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
.oj-dots {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.oj-dot {
  width: 22px; height: 6px; border-radius: 999px;
  background: color-mix(in srgb, var(--text) 14%, transparent);
}
.oj-dot[data-state="process"] { background: var(--accent); }
.oj-dot[data-state="finish"] { background: color-mix(in srgb, var(--accent) 45%, transparent); }
.oj-skip {
  position: relative;
  margin-left: auto;
  border: 0;
  background: transparent;
  padding: 4px 6px;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  color: var(--text-faint);
}
.oj-skip::after { content: ""; position: absolute; inset: -6px; } /* 热区 ≥42px */
.oj-skip:hover { color: var(--text); }
.oj-skip:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
/* ── 步骤体编排:首屏直出(TDesign 禁顺序动画),步进转场才交错(choreography)── */
.oj-body { min-height: 148px; position: relative; }
.oj-panel { display: flex; flex-direction: column; gap: 10px; }
/* 首屏直出:整块 200ms 纯 fade,无交错 */
.oj-panel[data-fresh="true"] { animation: oj-fade 200ms ease-out both; }
/* 步进入场:子项 delay = i × 40ms,方向 up(translateY 14px → 0),250ms std-decel */
.oj-panel[data-anim="in"] > * { animation: oj-in ${ENTER_MS}ms cubic-bezier(0, 0, 0, 1) both; }
/* 步进出场:整块退场(Ant「出场整块消失不排队」),200ms std-accel */
.oj-panel[data-anim="out"] { animation: oj-out ${EXIT_MS}ms cubic-bezier(0.3, 0, 1, 1) both; }
.oj-scene[data-reduced="true"] .oj-panel > *,
.oj-scene[data-reduced="true"] .oj-panel[data-fresh="true"] { animation-name: oj-fade; }
.oj-scene[data-reduced="true"] .oj-panel > * { transform: none !important; }
@keyframes oj-in { from { opacity: 0; transform: ${FROM_UP}; } to { opacity: 1; transform: none; } }
@keyframes oj-out { from { opacity: 1; } to { opacity: 0; } }
@keyframes oj-fade { from { opacity: 0; } to { opacity: 1; } }
.oj-title { margin: 0; font-size: 15px; font-weight: 650; color: var(--text); }
.oj-desc { margin: 0; font-size: 12.5px; line-height: 1.6; color: var(--text-dim); }
/* 交互式教学(Apple:可交互方式教学优于说明书):真开关,试用后下一步才放行 */
.oj-try {
  display: flex; align-items: center; gap: 10px;
  border: 1px solid var(--border); border-radius: 10px;
  padding: 10px 12px; background: var(--bg-elev);
}
.oj-try input { accent-color: var(--accent); width: 16px; height: 16px; }
.oj-try span { font-size: 13px; color: var(--text); }
.oj-try small { margin-left: auto; font-size: 11px; color: var(--text-faint); font-variant-numeric: tabular-nums; }
.oj-nudge { margin: 0; font-size: 12px; color: var(--accent); }
/* 页脚:目标 ≥48px(M3 交互目标口径;视觉 36px + ::after 热区补足) */
.oj-foot { display: flex; justify-content: flex-end; gap: 10px; margin-top: 12px; }
.oj-btn {
  position: relative;
  border: 1px solid var(--border-strong);
  border-radius: 10px;
  padding: 8px 18px;
  font-size: 13px;
  cursor: pointer;
  color: var(--text);
  background: transparent;
  white-space: nowrap;
}
.oj-btn::after { content: ""; position: absolute; inset: -5px; } /* 热区 ≥48px */
.oj-btn:hover { border-color: var(--accent); }
.oj-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.oj-btn-primary { background: #1e5adc; border-color: transparent; color: #fff; } /* 实色:半透明落在浅底上白字只有 4.4:1(V25) */
.oj-btn-primary:hover { background: #1a4fc4; }
/* ── 工作台:集章卡(goal-gradient steps=10/headStart=1)+ 空状态↔内容(空状态组件)── */
.oj-stamps { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.oj-stamp {
  width: 26px; height: 26px;
  display: grid; place-items: center;
  border: 1.5px dashed color-mix(in srgb, var(--text) 30%, transparent);
  border-radius: 999px;
  font-size: 10px;
  color: color-mix(in srgb, var(--text) 45%, transparent);
  background: transparent;
}
.oj-stamp[data-pre="true"] {
  border-style: solid;
  border-color: color-mix(in srgb, var(--accent) 60%, transparent);
  background: color-mix(in srgb, var(--accent) 16%, transparent);
  color: var(--accent);
}
.oj-stamp[data-hit="true"] {
  border-style: solid;
  border-color: oklch(0.62 0.14 155 / 0.75);
  background: oklch(0.62 0.14 155 / 0.16);
  color: oklch(0.55 0.13 155);
}
.oj-scene[data-reduced="false"] .oj-stamp[data-anim="true"] { animation: oj-pop 250ms cubic-bezier(0, 0, 0, 1) both; }
@keyframes oj-pop { from { transform: scale(0.6); opacity: 0; } to { transform: none; opacity: 1; } }
.oj-progress { height: 8px; border-radius: 999px; background: color-mix(in srgb, var(--text) 10%, transparent); overflow: hidden; }
.oj-progress > i { display: block; height: 100%; border-radius: inherit; background: var(--accent); transition: width 300ms ease; }
.oj-readout { margin: 0; font-size: 12px; color: var(--text-dim); font-variant-numeric: tabular-nums; }
.oj-readout b { color: var(--text); font-weight: 600; }
/* 空状态卡(Ant Empty 解剖:插画 + 标题 + 说明 + children CTA):占位尺寸 = 内容尺寸,换载零位移 */
.oj-empty {
  display: flex; flex-direction: column; align-items: center; gap: 8px;
  padding: 18px 16px 16px; text-align: center;
  border: 1px dashed var(--border-strong);
  border-radius: 12px;
  background: var(--bg-elev);
  min-height: 118px;
}
.oj-art { width: 62px; height: 48px; border-radius: 8px; position: relative; background: color-mix(in srgb, var(--text) 6%, transparent); overflow: hidden; }
.oj-art::before { content: ""; position: absolute; inset: 10px 12px auto; height: 5px; border-radius: 3px; background: color-mix(in srgb, var(--text) 25%, transparent); }
.oj-art::after { content: ""; position: absolute; left: 12px; right: 22px; bottom: 10px; height: 5px; border-radius: 3px; background: color-mix(in srgb, var(--text) 12%, transparent); }
.oj-empty strong { font-size: 13.5px; color: var(--text); }
.oj-empty p { margin: 0; font-size: 12px; line-height: 1.5; color: var(--text-dim); }
.oj-cta {
  position: relative;
  margin-top: 2px;
  border: 0;
  border-radius: 8px;
  padding: 10px 20px;
  font-size: 13px;
  font-weight: 600;
  color: #fff;
  cursor: pointer;
  background: rgba(30, 90, 220, 0.85);
  min-height: 48px; /* M3 交互目标 48dp 口径 */
}
.oj-cta::after { content: ""; position: absolute; inset: -4px; }
.oj-cta:hover { background: rgba(30, 90, 220, 0.95); }
.oj-cta:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
/* 内容到达:快速淡入覆盖、零位移(占位尺寸 = 内容尺寸) */
.oj-rows { display: flex; flex-direction: column; gap: 8px; min-height: 118px; }
.oj-row {
  display: flex; align-items: center; gap: 10px;
  border: 1px solid var(--border); border-radius: 10px;
  padding: 10px 12px; font-size: 12.5px; color: var(--text); background: var(--surface);
}
.oj-scene[data-reduced="false"] .oj-row { animation: oj-fade 200ms ease-out both; }
.oj-row b { font-weight: 600; }
.oj-row small { margin-left: auto; color: var(--text-faint); font-variant-numeric: tabular-nums; }
/* ── 工具栏 / 铭牌(mono 元数据纪律)── */
.oj-toolbar {
  position: absolute;
  right: 12px;
  top: 12px;
  margin: 0;
  display: flex;
  gap: 2px;
  padding: 5px 12px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--bg) 72%, transparent);
  border: 1px solid var(--border);
  color: var(--text-dim);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  pointer-events: none;
}
.oj-layers {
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
.oj-layers b { font-weight: 600; color: var(--text); }
@media (max-width: 860px) {
  .oj-toolbar { display: none; } /* 纯信息徽标:窄舞台让位给卡片,避免压住「跳过」钮 */
  .oj-layers { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .oj-progress > i { transition: none; }
}
`;

type Phase = "fresh" | "in" | "out";

/**
 * 设计配方 demo「首启引导 Onboarding Journey」(16 号调研 §7-配方 g):
 *   ① 编排动效(motion/choreography):首屏直出(TDesign「首次加载不用顺序动画」),
 *      用户触发的步进转场才交错——delay = i × 40ms、方向 up、入 250ms std-decel /
 *      出 200ms std-accel(M3 官方配对),出场整块消失不排队(Ant motion);
 *   ② 空状态(components/empty):引导完成后落在空工作台——插画 + 标题 + 说明 +
 *      children CTA(「创建第一个项目」),内容到达零位移换载(Apple Loading 占位即换);
 *   ③ 目标梯度(principles/goal-gradient):10 章集章卡,预盖 1 章人为进度(headStart=1
 *      「完成首启引导」),创建项目即集章,收尾冲刺语义由剩余章数读出(法则本身四家
 *      未成文收录,未证实);可跳过且不再弹(Apple Onboarding)走右上「跳过」。
 * 全部默认值 = 组合条目 schema.json 官方默认;零第三方依赖;
 * reduced-motion:交错退化为纯 opacity 淡入、集章弹跳停、换载零动画。
 */
export default function OnboardingJourney({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const [stage, setStage] = useState<"onboarding" | "workspace">("onboarding");
  const [step, setStep] = useState(1);
  const [phase, setPhase] = useState<Phase>("fresh"); // fresh=首屏直出(无交错)
  const [nonce, setNonce] = useState(0);
  const [tried, setTried] = useState(false); // 交互式教学:开关已试过
  const [nudge, setNudge] = useState(false);
  const [stamps, setStamps] = useState(HEAD_START); // 预盖人为进度 1 章
  const [projects, setProjects] = useState<string[]>([]);
  const [skipUsed, setSkipUsed] = useState(false);
  const [lastStamp, setLastStamp] = useState(0); // 触发 oj-pop 的章位
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  /* 步进转场:先整块退场(200ms)再换内容交错入场(RM 退化为直切) */
  const goTo = (next: number) => {
    if (reduced) {
      setStep(next);
      setPhase("fresh");
      setNonce((n) => n + 1);
      return;
    }
    setPhase("out");
    setNonce((n) => n + 1);
    window.setTimeout(() => {
      setStep(next);
      setPhase("in");
      setNonce((n) => n + 1);
    }, EXIT_MS);
  };

  const onNext = () => {
    if (step === 2 && !tried) {
      setNudge(true); // 交互式教学:先试开关再走(Apple「可交互方式教学」)
      return;
    }
    setNudge(false);
    if (step < STEPS.length) {
      goTo(step + 1);
      return;
    }
    setStage("workspace"); // 完成引导 → 工作台(空状态落地)
  };

  const onSkip = () => {
    setSkipUsed(true); // 可跳过;真实产品里此处写「不再弹出」标记(演示重放即重置)
    setStage("workspace");
  };

  const createProject = () => {
    const n = projects.length + 1;
    setProjects((list) => [...list, (zh ? `项目 0${n}` : `Project 0${n}`)]);
    setStamps((s) => Math.min(s + 1, GOAL_STEPS));
    setLastStamp(stamps + 1); // 新章位弹一下(oj-pop)
  };

  const replay = () => {
    setStage("onboarding");
    setStep(1);
    setPhase("fresh");
    setTried(false);
    setNudge(false);
    setStamps(HEAD_START);
    setProjects([]);
    setSkipUsed(false);
    setLastStamp(0);
    setNonce((n) => n + 1);
  };

  const remain = GOAL_STEPS - stamps;

  return (
    <div className="demo-stage">
      <span className="stage-plate" aria-hidden="true">
        <span className="stage-plate-dot" />
        Onboarding Journey
      </span>
      <div className="oj-scene" data-reduced={reduced}>
        <section className="oj-card" aria-label={zh ? "首启引导演示" : "Onboarding demo"}>
          {stage === "onboarding" ? (
            <>
              <div className="oj-head">
                <ol className="oj-dots" aria-label={zh ? "引导步骤进度" : "Onboarding progress"}>
                  {STEPS.map((s, i) => (
                    <li
                      key={s.en}
                      className="oj-dot"
                      data-state={i + 1 === step ? "process" : i + 1 < step ? "finish" : "wait"}
                      aria-current={i + 1 === step ? "step" : undefined}
                      title={zh ? s.zh : s.en}
                    />
                  ))}
                </ol>
                <button type="button" className="oj-skip" onClick={onSkip}>
                  {zh ? (skipUsed ? "已跳过(不再弹出)" : "跳过引导") : skipUsed ? "Skipped (won't reshow)" : "Skip"}
                </button>
              </div>
              <div className="oj-body" aria-busy={phase === "out"}>
                <div
                  className="oj-panel"
                  key={`${step}-${phase}-${nonce}`}
                  data-fresh={phase === "fresh"}
                  data-anim={phase === "out" ? "out" : undefined}
                >
                  {step === 1 && (
                    <>
                      <p className="oj-title">{zh ? "三步,把工作台变成你的" : "Three steps to make it yours"}</p>
                      <p className="oj-desc">
                        {zh
                          ? "引导在启动完成后进行(不在启动路径上加塞);上下文相关提示优于单一流程。本页为首屏,按 TDesign 纪律直出、不编排。"
                          : "Onboarding runs after launch (never inside it); contextual tips beat a single flow. This first screen renders directly per TDesign — no choreography on first paint."}
                      </p>
                    </>
                  )}
                  {step === 2 && (
                    <>
                      <p className="oj-title">{zh ? "先试一试,再继续" : "Try it, then move on"}</p>
                      <p className="oj-desc">
                        {zh
                          ? "Apple Onboarding:可交互方式教学优于说明书。翻一下这个开关,感受它管什么。"
                          : "Apple Onboarding: interactive teaching beats manuals. Flip this switch to feel what it controls."}
                      </p>
                      <label className="oj-try">
                        <input
                          type="checkbox"
                          checked={tried}
                          onChange={(e) => {
                            setTried(e.target.checked);
                            if (e.target.checked) setNudge(false);
                          }}
                        />
                        <span>{zh ? "开启专注模式" : "Enable focus mode"}</span>
                        <small>{tried ? (zh ? "已试用 ✓" : "tried ✓") : zh ? "未试用" : "not tried"}</small>
                      </label>
                      {nudge && <p className="oj-nudge">{zh ? "先翻一下上面的开关,再继续 →" : "Flip the switch above first →"}</p>}
                    </>
                  )}
                  {step === 3 && (
                    <>
                      <p className="oj-title">{zh ? "就绪。预置了一点进度" : "Ready. We preset a little progress"}</p>
                      <p className="oj-desc">
                        {zh
                          ? `集章卡共 ${GOAL_STEPS} 章,已为你预盖 ${HEAD_START} 章「完成首启引导」(人为进度):越接近目标,行动力越强。`
                          : `The stamp card holds ${GOAL_STEPS} stamps; ${HEAD_START} is pre-stamped for finishing onboarding (artificial progress): motivation rises as the goal nears.`}
                      </p>
                      <div className="oj-stamps" aria-hidden="true">
                        {Array.from({ length: GOAL_STEPS }, (_, i) => (
                          <span key={i} className="oj-stamp" data-pre={i < HEAD_START} data-hit={i < stamps && i >= HEAD_START}>
                            {i + 1}
                          </span>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
              <div className="oj-foot">
                <button type="button" className="oj-btn oj-btn-primary" onClick={onNext}>
                  {step === STEPS.length
                    ? zh
                      ? "开始使用 →"
                      : "Start using →"
                    : zh
                      ? "下一步 →"
                      : "Next →"}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="oj-head">
                <p className="oj-readout" role="status">
                  {zh ? (
                    <>
                      集章 <b>{stamps}/{GOAL_STEPS}</b> · 还差 <b>{Math.max(remain, 0)}</b> 章解锁高级看板
                    </>
                  ) : (
                    <>
                      Stamps <b>{stamps}/{GOAL_STEPS}</b> · <b>{Math.max(remain, 0)}</b> to unlock pro dashboards
                    </>
                  )}
                </p>
              </div>
              {/* 集章卡(目标梯度):进度指示 + 人为进度预盖(headStart=1) */}
              <div className="oj-stamps" aria-hidden="true">
                {Array.from({ length: GOAL_STEPS }, (_, i) => (
                  <span
                    key={`${i}-${stamps}`}
                    className="oj-stamp"
                    data-pre={i < HEAD_START}
                    data-hit={i < stamps && i >= HEAD_START}
                    data-anim={i + 1 === lastStamp && !reduced}
                  >
                    {i + 1}
                  </span>
                ))}
              </div>
              <div className="oj-progress" role="progressbar" aria-valuemin={0} aria-valuemax={GOAL_STEPS} aria-valuenow={stamps} aria-label={zh ? "集章进度" : "Stamp progress"} style={{ marginTop: "10px" }}>
                <i style={{ width: `${(stamps / GOAL_STEPS) * 100}%` }} />
              </div>
              {/* 空状态 ↔ 内容:占位尺寸 = 内容尺寸(min-height 118px),换载零位移 */}
              <div style={{ marginTop: "10px" }} aria-busy={false}>
                {projects.length === 0 ? (
                  <div className="oj-empty" role="status">
                    <div className="oj-art" aria-hidden="true" />
                    <strong>{zh ? "还没有项目" : "No projects yet"}</strong>
                    <p>
                      {zh
                        ? "创建第一个项目,开始集章。空态底部的引导操作 = children CTA(Ant Empty)。"
                        : "Create your first project to start collecting stamps. The bottom action = children CTA (Ant Empty)."}
                    </p>
                    <button type="button" className="oj-cta" onClick={createProject}>
                      {zh ? "创建第一个项目" : "Create first project"}
                    </button>
                  </div>
                ) : (
                  <div className="oj-rows" role="list" aria-label={zh ? "已创建项目" : "Projects"}>
                    {projects.map((name, i) => (
                      <div className="oj-row" role="listitem" key={name}>
                        <b>{name}</b>
                        <small>{zh ? `集章 ${Math.min(HEAD_START + i + 1, GOAL_STEPS)}/${GOAL_STEPS}` : `stamp ${Math.min(HEAD_START + i + 1, GOAL_STEPS)}/${GOAL_STEPS}`}</small>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="oj-foot">
                <button type="button" className="oj-btn" onClick={replay}>
                  {zh ? "⟲ 重放(演示)" : "⟲ Replay (demo)"}
                </button>
              </div>
            </>
          )}
        </section>
        {/* 状态徽标:RM 下标注降级形态(非交互,不进 Tab 序) */}
        <p className="oj-toolbar" aria-hidden="true">
          <span aria-hidden="true">
            {reduced
              ? zh
                ? "reduced-motion:纯淡入"
                : "reduced-motion: fade only"
              : zh
                ? "编排 on"
                : "choreography on"}
          </span>
        </p>
        {/* 四层铭牌(mono 元数据纪律;默认值 = 条目 schema 官方默认) */}
        <p className="oj-layers" aria-hidden="true">
          <span>
            <b>1</b> choreo: first paint direct · steps i×{STAGGER_MS}ms · 250/200ms (M3)
          </span>
          <span>
            <b>2</b> empty: art + title + desc + children CTA · zero-shift swap
          </span>
          <span>
            <b>3</b> gradient: {GOAL_STEPS} stamps · headStart {HEAD_START} (artificial)
          </span>
          <span>
            <b>4</b> skip: skippable, won&apos;t reshow (Apple Onboarding)
          </span>
        </p>
      </div>
      <style>{css}</style>
    </div>
  );
}
