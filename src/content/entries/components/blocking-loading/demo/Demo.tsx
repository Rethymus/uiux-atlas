import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { getEntryStore } from "@/lib/store";
import { installRecorder } from "@/lib/demo-kit/deterministic-recorder";
import { specimenHost } from "@/lib/platform-capabilities";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps { entryId: string; schema: EntrySchema; }
type SpinnerMode = "on" | "off";
type CancelMode = "on" | "off";
type LogKind = "path" | "event";
interface LogEntry { id: number; text: string; kind: LogKind; }

/** 状态与读数的全部文案(实时路径与录制台本同源) */
const SAY = {
  mount: "默认态:遮罩可见 · 滚动锁生效 overlay visible · scroll locked",
  cancel: "用户取消 · 遮罩解除",
  cancelLog: "用户取消 · 遮罩解除 · 焦点归还",
  complete: "忙档结束 · 遮罩解除 · 滚动恢复 · 焦点归还触发钮",
  reloadStart: (sec: number) => `阻断遮罩重显 · 忙档 ${sec}s`,
  reloadLog: (sec: number) => `阻断遮罩重显 · 忙档 ${sec}s 开始`,
  completeLog: (sec: number) => `忙档结束(${sec}s)· 遮罩解除 · 焦点归还触发钮`,
  noExit: "取消钮关闭 · 手动态无出路 → 自动武装忙档计时器",
};

type RecEvent = "mount" | "cancel" | "reload" | "complete";
/** 确定性录制台本(?rec):每步 10ms;与 schema.behavior.timeline 是同一张表 */
const REC = { steps: 360, seed: 11, sec: 2, cues: [[0, "mount"], [30, "cancel"], [60, "reload"], [260, "complete"], [290, "reload"], [320, "cancel"]] as Array<[number, RecEvent]> };
const BLOCKED_AFTER: Record<RecEvent, boolean> = { mount: true, cancel: false, reload: true, complete: false };

/** 第 step 步的帧:状态是 step 的纯函数(不读时钟、不武装计时器);圆环角度 = 6° × step(1s 一圈 @60fps) */
function recFrame(step: number): { blocked: boolean; event: RecEvent; status: string; angle: number; log: LogEntry[] } {
  let event: RecEvent = "mount";
  let status = SAY.mount;
  const log: LogEntry[] = [];
  for (const [at, ev] of REC.cues) {
    if (at > step) break;
    event = ev;
    if (ev === "cancel") {
      status = SAY.cancel;
      log.push({ id: at + 1, text: SAY.cancelLog, kind: "event" });
    } else if (ev === "reload") {
      status = SAY.reloadStart(REC.sec);
      log.push({ id: at + 1, text: SAY.reloadLog(REC.sec), kind: "event" });
    } else if (ev === "complete") {
      status = SAY.complete;
      log.push({ id: at + 1, text: SAY.completeLog(REC.sec), kind: "event" });
    }
  }
  return { blocked: BLOCKED_AFTER[event], event, status, angle: (step * 6) % 360, log };
}

const css = `
.bl-stage { position: absolute; inset: 0; display: flex; flex-wrap: wrap; gap: 12px; padding: 14px 16px; }
.bl-content { position: relative; flex: 1 1 340px; min-height: 360px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; border: 1px solid var(--border); border-radius: 12px; background: var(--bg); overflow: hidden; }
.bl-caption { margin: 0; font-size: 12px; color: var(--text-mute); }
.bl-overlay { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; background: rgba(0,0,0,var(--bl-opacity,0.7)); z-index: 10; }
.bl-overlay:focus { outline: none; }
.bl-ring { width: 32px; height: 32px; border: 3px solid color-mix(in srgb, var(--border-strong) 45%, transparent); border-top-color: var(--accent); border-radius: 50%; }
.sp-busy .bl-ring { animation: bl-rotate 1s linear infinite; }
/* 录制模式:圆环不走文档时间线,按步设角(角度是 step 的纯函数,同一步像素可复现) */
html[data-rec="true"] .sp-busy .bl-ring { animation: none; transform: rotate(var(--bl-angle, 0deg)); }
@keyframes bl-rotate { to { transform: rotate(360deg); } }
.bl-text { margin: 0; font-size: 14px; color: #fff; } /* 遮罩固定黑色,字色不随主题(V26 前跟随 --text,浅色主题 1.67:1) */
.bl-btn { min-height: 44px; min-width: 128px; padding: 0 18px; border: 1px solid var(--border-strong); border-radius: 8px; background: var(--bg-elev); color: var(--text); font-size: 13px; cursor: pointer; } /* 站内没有 --bg-raised(原为透明底):改不透明表面,遮罩上的字才可读 (V25) */
.bl-btn:hover:not(:disabled) { border-color: var(--accent); }
.bl-btn:disabled { cursor: not-allowed; opacity: 0.55; }
.bl-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.bl-panel { flex: 0 0 300px; min-height: 360px; display: flex; flex-direction: column; gap: 8px; border: 1px solid var(--border); border-radius: 12px; background: var(--bg-raised); padding: 12px 14px; overflow: hidden; }
.bl-panel-title { margin: 0; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-mute); }
.bl-log { margin: 0; padding: 0; list-style: none; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 4px; }
.bl-log li { font-size: 12px; line-height: 1.5; color: var(--text-soft); font-variant-numeric: tabular-nums; }
.bl-log li[data-kind="event"] { color: var(--accent); }
.bl-status { margin: 0; font-size: 12px; color: var(--text); border-top: 1px solid var(--border); padding-top: 8px; }
/* V27 窄屏档(≤900px):.bl-stage 原为 absolute inset:0 铺满,不把舞台撑高——360px 内容(min-height 360)
   两行叠出 732px 全部悬在 320px 舞台外(768/900 单行时状态行也伸出底缘 42px 被裁)。改入文档流:
   舞台自身是 flex 行,行为时间线(.bh-timeline)与 .bl-stage 同排,故一并改纵向堆叠;盒子改矮
   (min-height 280),读数面板改可收缩(flex 1 1 240px),360 档两块上下叠放且完整可见 */
@media (max-width: 900px) {
  .demo-stage { flex-direction: column; align-items: stretch; }
  .bl-stage { position: static; }
  .bl-content { min-height: 280px; }
  .bl-panel { flex: 1 1 240px; min-height: 280px; }
}
`;

/**
 * 阻断式加载的状态机(V20 种子①;契约 = schema.behavior,打断模糊器按 data-behavior-state 逐行对拍)。
 * 两个状态:blocked(遮罩在场:滚动锁、焦点困在遮罩内)/ idle(遮罩撤除:滚动恢复、焦点归还触发钮)。
 * blocked 有两个来处——挂载即阻断的手动态(不设计时器,静置可见;出路只有取消)与重载触发的忙档
 * (计时器 = busyDuration 秒,到点自然完成)。不变量:计时器单源、任何 blocked 态至少一条出路
 * (手动态下关掉取消钮 → 自动武装计时器,不困死)、阻断期间重载无效。
 */
export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const readParams = () => ({
    overlayOpacity: store.get("overlayOpacity") as number,
    showSpinner: store.get("showSpinner") as SpinnerMode,
    allowCancel: store.get("allowCancel") as CancelMode,
    busyDuration: store.get("busyDuration") as number,
  });
  const [params, setParams] = useState(readParams);
  useEffect(() => {
    const unsub = store.subscribe(() => setParams(readParams()));
    setParams(readParams());
    return unsub;
  }, [store]);

  const { overlayOpacity, showSpinner, allowCancel, busyDuration } = params;
  const busy = showSpinner === "on";
  const busyDurationRef = useRef(busyDuration);
  busyDurationRef.current = busyDuration;

  const [blocked, setBlocked] = useState(true);
  const [rm, setRm] = useState(false);
  const [lastAction, setLastAction] = useState(SAY.mount);
  const [recAngle, setRecAngle] = useState(0);
  const [log, setLog] = useState<LogEntry[]>([]);
  const logIdRef = useRef(0);
  const timerRef = useRef<number | undefined>(undefined);
  const armedRef = useRef(false);
  const focusInOverlayRef = useRef(false);
  const returnFocusRef = useRef(false);
  const reloadRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const logListRef = useRef<HTMLUListElement>(null);

  const addLog = useCallback((text: string, kind: LogKind = "path") => {
    logIdRef.current += 1;
    setLog((prev) => [...prev.slice(-23), { id: logIdRef.current, text, kind }]);
  }, []);

  useEffect(() => { logListRef.current?.scrollTo({ top: logListRef.current.scrollHeight }); }, [log]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setRm(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // 滚动锁:遮罩可见时锁滚动。条目页上锁 body;嵌在白板节点里时锁节点自己的滚动区(标本宿主),不锁宿主页
  // (白板里的节点是标本,锁了宿主页,用户在白板上就滚不动了)
  useEffect(() => {
    const host = specimenHost(reloadRef.current) ?? document.body;
    if (blocked) {
      host.style.overflow = "hidden";
      addLog(host === document.body ? "滚动锁生效 · body overflow hidden" : "滚动锁生效 · 节点滚动区 overflow hidden");
    } else {
      host.style.overflow = "";
    }
    return () => { host.style.overflow = ""; };
  }, [blocked, addLog]);

  // 焦点困在遮罩内(focusin 事件委托):自「重载」触发接管焦点起,到遮罩撤除止,焦点出逃即被拉回。
  // 挂载即阻断的静置态不接管页面焦点——键盘用户 Tab 进取消钮仍可 Tab 出去(实测教训:静置态也困的话,
  // 条目页上的键盘用户会被标本永久困住,全站演示门禁的 Tab 走查也到不了参数面板)。
  useEffect(() => {
    if (!blocked) return;
    const onFocusIn = (e: FocusEvent) => {
      const overlay = overlayRef.current;
      if (!overlay || overlay.contains(e.target as Node) || !focusInOverlayRef.current) return;
      (overlay.querySelector<HTMLElement>("button") ?? overlay).focus();
    };
    document.addEventListener("focusin", onFocusIn);
    return () => document.removeEventListener("focusin", onFocusIn);
  }, [blocked]);

  // 计时器单源:任何时刻至多一个忙档计时器;解除与卸载都清零(idle 后舞台可静置)
  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const release = useCallback(
    (why: "complete" | "cancel", waitedSec: number) => {
      window.clearTimeout(timerRef.current);
      timerRef.current = undefined;
      armedRef.current = false;
      setBlocked(false);
      if (why === "complete") {
        setLastAction(SAY.complete);
        addLog(SAY.completeLog(waitedSec), "event");
      } else {
        setLastAction(SAY.cancel);
        addLog(SAY.cancelLog, "event");
      }
      // 焦点归还:遮罩里的焦点随遮罩一起消失(接管过,或此刻就落在遮罩内,如点了取消钮);
      // 此刻重载钮仍是 disabled,记一笔,等重渲染后交回。焦点不在遮罩里(如用户在右栏调参)则不动
      if (focusInOverlayRef.current || overlayRef.current?.contains(document.activeElement)) {
        focusInOverlayRef.current = false;
        returnFocusRef.current = true;
      }
    },
    [addLog],
  );

  useEffect(() => {
    if (blocked || !returnFocusRef.current) return;
    returnFocusRef.current = false;
    reloadRef.current?.focus();
  }, [blocked]);

  const arm = useCallback(() => {
    window.clearTimeout(timerRef.current);
    const sec = busyDurationRef.current;
    armedRef.current = true;
    timerRef.current = window.setTimeout(() => release("complete", sec), sec * 1000);
  }, [release]);

  const reload = () => {
    if (blocked) return; // 重入保护:阻断期间重载钮是原生 disabled,这里再兜一道
    const sec = busyDurationRef.current;
    setBlocked(true);
    setLastAction(SAY.reloadStart(sec));
    addLog(SAY.reloadLog(sec), "event");
    arm();
    // 触发即接管焦点:下一帧移入遮罩(有取消钮落取消钮,否则落遮罩本身)
    focusInOverlayRef.current = true;
    window.requestAnimationFrame(() => {
      const overlay = overlayRef.current;
      (overlay?.querySelector<HTMLElement>("button") ?? overlay)?.focus();
    });
  };

  const cancel = () => release("cancel", 0);

  // 不困死:手动阻断态(无计时器)下取消钮被参数关掉 → 自动武装忙档计时器,保证至少一条出路
  useEffect(() => {
    if (!blocked || armedRef.current || allowCancel !== "off") return;
    addLog(SAY.noExit, "event");
    arm();
  }, [blocked, allowCancel, arm, addLog]);

  // 确定性录制(?rec,demo-kit 共享录制面):render(step) 只按台本落状态,不武装任何计时器、不读时钟
  useEffect(
    () =>
      installRecorder({
        durationSteps: REC.steps,
        seed: REC.seed,
        render: async (step) => {
          const f = recFrame(step);
          setBlocked(f.blocked);
          setLastAction(f.status);
          setLog(f.log);
          setRecAngle(f.angle);
          return { step, state: f.blocked ? "blocked" : "idle", event: f.event };
        },
      }),
    [],
  );

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <style>{css}</style>
      <div
        className={"bl-stage" + (busy ? " sp-busy" : "")}
        style={{ "--bl-opacity": String(overlayOpacity), "--bl-angle": `${recAngle}deg` } as CSSProperties}
        data-behavior-state={blocked ? "blocked" : "idle"}
      >
        <div className="bl-content">
          <p className="bl-caption">页面内容 · 遮罩可见时滚动锁生效</p>
          <button type="button" className="bl-btn" onClick={reload} disabled={blocked} ref={reloadRef}>
            重新加载
          </button>
        </div>
        {blocked && (
          <div className="bl-overlay" role="status" aria-label="加载中,页面暂不可交互" tabIndex={-1} ref={overlayRef}>
            {showSpinner === "on" && !rm && <div className="bl-ring" aria-hidden="true" />}
            <p className="bl-text">{rm ? "加载中(动画已按减动效偏好换文字直显)" : "加载中"}</p>
            {allowCancel === "on" && (
              <button type="button" className="bl-btn" onClick={cancel}>
                取消等待
              </button>
            )}
          </div>
        )}
        <div className="bl-panel" role="group" aria-label="读数条 Readouts">
          <p className="bl-panel-title">读数条 Readouts</p>
          <ul className="bl-log" ref={logListRef}>
            {log.map((l) => (
              <li key={l.id} data-kind={l.kind}>{l.text}</li>
            ))}
          </ul>
          <p className="bl-status" role="status">{lastAction}</p>
        </div>
      </div>
    </DemoStage>
  );
}
