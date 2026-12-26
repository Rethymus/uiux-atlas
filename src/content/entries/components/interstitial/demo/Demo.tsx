import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
}

type SkipMode = "after-delay" | "immediate" | "none";
type ContentType = "ad" | "onboarding" | "splash";
type ProgressStyle = "bar" | "circular" | "none";
type CloseAction = "skip" | "timeout" | "esc";

/** 圆环几何(演示值):r=52、周长 2πr,确定性常量,无随机数 */
const RING_R = 52;
const RING_C = 2 * Math.PI * RING_R;

const ACTION_ZH: Record<CloseAction, string> = { skip: "跳过", timeout: "倒计时归零", esc: "Esc 关闭" };
const ACTION_EN: Record<CloseAction, string> = { skip: "skip", timeout: "timeout", esc: "Esc" };

/**
 * 插页内容卡(演示数据):配色与文案均为演示值;装饰画布 aria-hidden,可读文字走真实文本。
 */
function CardCanvas({ kind }: { kind: ContentType }) {
  if (kind === "ad") {
    return (
      <svg className="it-canvas" viewBox="0 0 320 120" role="presentation" aria-hidden="true">
        <defs>
          <linearGradient id="it-ad-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#4a6fb3" />
            <stop offset="1" stopColor="#8fb4e3" />
          </linearGradient>
        </defs>
        <rect width="320" height="120" rx="10" fill="url(#it-ad-g)" />
        <circle cx="262" cy="34" r="18" fill="rgba(255,255,255,.4)" />
        <circle cx="52" cy="94" r="10" fill="rgba(255,255,255,.28)" />
        <text x="24" y="58" fontFamily="system-ui, sans-serif" fontSize="26" fontWeight="700" fill="rgba(255,255,255,.95)">
          限时活动
        </text>
        <rect x="24" y="78" width="96" height="26" rx="13" fill="rgba(255,255,255,.92)" />
        <text x="72" y="95" fontFamily="system-ui, sans-serif" fontSize="13" fontWeight="600" fill="#33507e" textAnchor="middle">
          了解更多
        </text>
      </svg>
    );
  }
  if (kind === "splash") {
    return (
      <svg className="it-canvas" viewBox="0 0 320 120" role="presentation" aria-hidden="true">
        <rect width="320" height="120" rx="10" fill="#101318" />
        <rect x="132" y="26" width="56" height="56" rx="14" transform="rotate(45 160 54)" fill="#7ea2d8" />
        <circle cx="160" cy="54" r="10" fill="#101318" />
        <text x="160" y="106" fontFamily="system-ui, sans-serif" fontSize="15" fontWeight="600" fill="rgba(255,255,255,.92)" textAnchor="middle">
          示例 App
        </text>
      </svg>
    );
  }
  return (
    <svg className="it-canvas" viewBox="0 0 320 120" role="presentation" aria-hidden="true">
      <rect width="320" height="120" rx="10" fill="#eef2f8" />
      {[26, 56, 86].map((y, i) => (
        <g key={y}>
          <circle cx="34" cy={y + 6} r="8" fill={["#4a8f6f", "#b3874a", "#7a5fb3"][i]} />
          <rect x="52" y={y} width={[180, 150, 168][i]} height="12" rx="6" fill="rgba(28,42,66,.28)" />
        </g>
      ))}
    </svg>
  );
}

const css = `
.it-stage { position: absolute; inset: 0; display: flex; align-items: stretch; justify-content: center; gap: 18px; padding: 16px; }
.it-host { position: relative; flex: 1 1 auto; max-width: 640px; border: 1px dashed color-mix(in srgb, currentColor 30%, transparent); border-radius: 14px; overflow: hidden; background: color-mix(in srgb, currentColor 4%, transparent); padding: 14px 16px; display: flex; flex-direction: column; gap: 10px; }
.it-h1 { height: 15px; width: 52%; border-radius: 5px; background: color-mix(in srgb, currentColor 28%, transparent); margin: 2px 0 6px; }
.it-line { height: 9px; border-radius: 4px; background: color-mix(in srgb, currentColor 13%, transparent); margin: 7px 0; }
.it-app { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 4px; }
.it-app-tile { height: 64px; border-radius: 10px; border: 1px solid color-mix(in srgb, currentColor 20%, transparent); background: color-mix(in srgb, currentColor 7%, transparent); }
.it-wall-title { margin: 0; font-size: 12px; font-weight: 600; opacity: .8; }
.it-reopen { align-self: flex-start; min-height: 44px; min-width: 44px; border: 1px solid var(--border, #ccc); border-radius: 10px; background: var(--bg-elev, #fff); color: var(--text, #111); font: inherit; font-size: 12px; padding: 0 14px; cursor: pointer; }
.it-reopen:hover { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.it-reopen:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: 2px; }

/* 插页层:不透明深底全屏接管(O1①),开启/关闭无过渡直落终态 */
.it-overlay { position: absolute; inset: 0; z-index: 80; display: flex; align-items: center; justify-content: center; background: var(--it-backdrop, #0c0c0f); }
.it-overlay:focus { outline: none; }
.it-card { position: relative; width: min(340px, 86%); display: flex; flex-direction: column; gap: 10px; padding: 14px; border-radius: 14px; background: #fff; color: #17171c; box-shadow: 0 12px 32px rgba(0,0,0,.45); }
.it-canvas { display: block; width: 100%; height: auto; border-radius: 10px; }
.it-card-cap { margin: 0; font-size: 11.5px; line-height: 1.55; color: #565a64; text-align: center; }

/* 倒计时视觉三档:bar / circular / none;步进过渡 1s linear,RM 下关闭直落步进终态 */
.it-track { height: 8px; border-radius: 999px; background: rgba(23,23,28,.14); overflow: hidden; }
.it-fill { height: 100%; border-radius: 999px; background: var(--accent, #6750a4); transition: width 1s linear; }
.it-ring-wrap { position: relative; display: flex; align-items: center; justify-content: center; align-self: center; }
.it-ring-bg { fill: none; stroke: rgba(23,23,28,.14); stroke-width: 8; }
.it-ring-fg { fill: none; stroke: var(--accent, #6750a4); stroke-width: 8; stroke-linecap: round; transition: stroke-dashoffset 1s linear; }
.it-ring-hub { position: absolute; font-size: 22px; font-weight: 700; color: #17171c; font-variant-numeric: tabular-nums; }
.it-sec { align-self: center; padding: 2px 12px; border-radius: 999px; font-size: 13px; font-weight: 700; font-variant-numeric: tabular-nums; background: rgba(23,23,28,.08); border: 1px solid rgba(23,23,28,.16); }

.it-actions { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.it-btn { min-height: 44px; min-width: 44px; border: 1px solid rgba(23,23,28,.24); border-radius: 999px; background: #fff; color: #17171c; font: inherit; font-size: 13px; font-weight: 600; padding: 0 16px; cursor: pointer; }
.it-btn:hover:not(:disabled) { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.it-btn:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: 2px; }
.it-btn:disabled { opacity: .45; cursor: default; }

.it-live { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }

.it-panel { width: min(284px, 37%); display: flex; flex-direction: column; gap: 5px; font-size: 12px; overflow: auto; }
.it-overlay .it-panel { position: absolute; left: 12px; top: 12px; z-index: 95; width: min(300px, 46%); pointer-events: none; }
.it-badge { align-self: flex-start; padding: 1px 8px; border-radius: 999px; font-size: 11px; font-weight: 600; border: 1px solid color-mix(in srgb, currentColor 30%, transparent); }
.it-badge[data-ok="true"] { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.it-overlay .it-badge { color: rgba(255,255,255,.9); border-color: rgba(255,255,255,.4); background: rgba(18,18,22,.6); }
.it-overlay .it-badge[data-ok="true"] { color: #fff; border-color: rgba(255,255,255,.7); }
.it-code { font-family: ui-monospace, "JetBrains Mono", Consolas, monospace; font-size: 11px; line-height: 1.4; padding: 7px 9px; border-radius: 8px; background: color-mix(in srgb, currentColor 8%, transparent); border: 1px solid color-mix(in srgb, currentColor 18%, transparent); overflow-wrap: anywhere; white-space: pre-wrap; }
.it-hint { margin: 0; font-size: 11px; line-height: 1.4; opacity: .72; } /* 收紧行距:读数列整体落进舞台,说明段完整可见 */
.it-overlay .it-code { color: rgba(255,255,255,.85); background: rgba(18,18,22,.6); border-color: rgba(255,255,255,.25); }
.it-overlay .it-hint { color: rgba(255,255,255,.8); opacity: 1; }
/* V27 窄屏档:宿主页与读数列纵向堆叠(并排会把读数列压成 min-content 细条、伸出舞台被裁),
   舞台改文档流随内容长高(.it-overlay 的包含块落到 .demo-stage,开启态仍整台接管) */
@media (max-width: 900px) {
  .it-stage { position: static; width: 100%; flex-direction: column; padding: 12px; }
  .it-host { max-width: none; }
  .it-panel { width: 100%; }
}
@media (prefers-reduced-motion: reduce) {
  .it-fill, .it-ring-fg { transition: none; }
}
`;

/**
 * 全屏插页演示:宿主页 ↔ 全屏插层。
 * 默认关:宿主页 + 打开钮 + 读数条全可见(舞台不空);aria-modal=true 的困焦只在
 * 打开态生效,关态 Tab 可达参数面板(demo 门禁,与 lightbox 默认关同一纪律)。
 * 打开路径一步:点「打开插页」进全屏接管,倒计时自动启动(用户路径才跑时间驱动
 * 行为,与 lightbox revealScale 同纪律)——interval 逐秒递减(不读 Date.now)、
 * 阈值启用跳过、归零自动关(徽章标 timeout)。
 * 跳过钮三档真实:after-delay 播过 skipFrom% 后禁用转启用(禁用态即反馈)、
 * immediate 挂载即可点、none 不渲染(读数标注 Esc 出口,demo 的无障碍出口)。
 * 点背景不关(全屏接管无「外」可点,O3① 取「超时自动消失」支);
 * Esc=跳过的键盘等价;Tab 困焦于插页 chrome(开始/重开钮常启用,困焦集永不为空),
 * 关闭焦点归还打开/重开钮。
 * 进度三档(bar/circular/none):填充占比与 dashoffset 用 getBoundingClientRect /
 * getComputedStyle 实测;none 档秒数 chip 与 role=status 读数仍在(信息不依赖单通道)。
 * RM 下进度过渡关闭直落步进终态,开启/关闭无过渡,倒计时=内容本身继续更新。
 */
export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const readParams = () => ({
    dismissAfter: store.get("dismissAfter") as number,
    skipFrom: store.get("skipFrom") as number,
    showSkip: store.get("showSkip") as SkipMode,
    contentType: store.get("contentType") as ContentType,
    progressStyle: store.get("progressStyle") as ProgressStyle,
    backdropColor: store.get("backdropColor") as string,
  });
  const [params, setParams] = useState(readParams);
  const [open, setOpen] = useState(false); // 默认关:宿主页可见(舞台不空);困焦只在打开态生效,关态 Tab 可达面板(demo 门禁)
  const [running, setRunning] = useState(false);
  const [remaining, setRemaining] = useState(() => readParams().dismissAfter);
  const [action, setAction] = useState<CloseAction | null>(null);
  const [progressRead, setProgressRead] = useState<string | null>(null);

  const overlayRef = useRef<HTMLDivElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const reopenRef = useRef<HTMLButtonElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);

  const { dismissAfter, skipFrom, showSkip, contentType, progressStyle, backdropColor } = params;

  useEffect(() => {
    const unsubscribe = store.subscribe(() => setParams(readParams()));
    setParams(readParams());
    return unsubscribe;
  }, [store]);

  // 换一支插页(时长/内容变化)即重整:回到待启动、倒计时回满值(读数条如实可见)
  useEffect(() => {
    setRemaining(dismissAfter);
    setRunning(false);
  }, [dismissAfter, contentType]);

  // 真实倒计时:每秒递减 1(纯 interval,不读 Date.now);归零交给关闭 effect
  useEffect(() => {
    if (!open || !running) return;
    const iv = window.setInterval(() => setRemaining((r) => Math.max(0, r - 1)), 1000);
    return () => window.clearInterval(iv);
  }, [open, running]);

  // 归零自动关闭(O3①「超时自动消失」支)
  useEffect(() => {
    if (open && running && remaining === 0) close("timeout");
  }, [open, running, remaining]);

  // 打开即焦点进插页:跳过钮可用时进钮,否则进插页容器(aria-modal=true 的承诺;仅用户路径,挂载默认关不抢焦点)
  useEffect(() => {
    if (!open) return;
    const enabled = showSkip === "immediate";
    if (enabled) skipRef.current?.focus({ preventScroll: true });
    else overlayRef.current?.focus({ preventScroll: true });
  }, [open, showSkip]);

  // 关闭后焦点归还打开/重开钮(按钮随关闭重新挂载,effect 在 commit 后取到;跳过挂载首帧)
  const mountedRef = useRef(true);
  useEffect(() => {
    if (mountedRef.current) {
      mountedRef.current = false;
      return;
    }
    if (!open) reopenRef.current?.focus({ preventScroll: true });
  }, [open]);

  // 读数实测:bar 填充占比 / circular dashoffset;状态变化与窗口缩放后重采样
  useEffect(() => {
    if (!open) {
      setProgressRead(null);
      return;
    }
    const probe = () => {
      if (progressStyle === "bar") {
        const f = fillRef.current;
        const t = trackRef.current;
        if (f && t) {
          const tw = t.getBoundingClientRect().width;
          const fw = f.getBoundingClientRect().width;
          setProgressRead(tw > 0 ? `${Math.round((fw / tw) * 100)}%` : "—");
        }
      } else if (progressStyle === "circular") {
        const c = ringRef.current;
        if (c) {
          const off = Number.parseFloat(getComputedStyle(c).strokeDashoffset);
          setProgressRead(Number.isNaN(off) ? "—" : `${Math.round(off * 10) / 10}px`);
        }
      } else {
        setProgressRead("—");
      }
    };
    probe();
    window.addEventListener("resize", probe);
    return () => window.removeEventListener("resize", probe);
  }, [open, remaining, running, progressStyle, dismissAfter]);

  const close = (reason: CloseAction) => {
    setRunning(false);
    setOpen(false);
    setAction(reason);
  };

  const startCountdown = () => {
    setRemaining(dismissAfter);
    setRunning(true);
  };

  const reopen = () => {
    setAction(null);
    setRemaining(dismissAfter);
    setRunning(true); // 用户路径自动启动倒计时(与 lightbox「开场缩放只在用户路径」同纪律)
    setOpen(true);
  };

  // 跳过启用判定:已播比 = (dismissAfter - 剩余)/dismissAfter ≥ skipFrom%
  const elapsed = dismissAfter - remaining;
  const elapsedPct = Math.round((elapsed / dismissAfter) * 100);
  const skipEnabled = showSkip === "immediate" ? true : showSkip === "after-delay" ? elapsed / dismissAfter >= skipFrom / 100 : false;
  const skipIn = Math.max(0, Math.ceil((skipFrom / 100) * dismissAfter - elapsed));

  // 进度几何:bar=剩余占比;width/dashoffset 为「剩余比例」;RM 下过渡关闭=逐秒步进直落
  const fillPct = (remaining / dismissAfter) * 100;
  const ringOffset = RING_C * (1 - remaining / dismissAfter);

  // 键盘:Esc 关闭、Tab 在插页 chrome 内循环(与 aria-modal=true 一致)
  const onOverlayKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close("esc");
      return;
    }
    if (e.key === "Tab") {
      const dlg = overlayRef.current;
      if (!dlg) return;
      const focusables = Array.from(dlg.querySelectorAll<HTMLElement>("button:not([disabled])"));
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      const inside = active instanceof Node && dlg.contains(active);
      if (e.shiftKey && (active === first || !inside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !inside)) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  const actionText = action ? `${ACTION_ZH[action]} ${ACTION_EN[action]}` : "—";

  const panel = (
    <div className="it-panel" role="group" tabIndex={0} aria-label="读数条 Readouts">
      <span className="it-badge" data-ok={open ? "true" : undefined}>
        {open
          ? `插页开启 · 剩 ${remaining}s · ${running ? "倒计时中 running" : "待启动 armed"} · Interstitial open · ${remaining}s left · ${running ? "running" : "armed"}`
          : `插页已关闭(${actionText})· Interstitial closed (${actionText}) — 点打开钮 tap to open`}
      </span>
      <span className="it-badge" data-ok={showSkip !== "none" && skipEnabled ? "true" : undefined}>
        {showSkip === "none"
          ? "跳过钮不渲染:仅剩归零+Esc no skip button: auto-close + Esc only"
          : showSkip === "immediate"
            ? "跳过常开(immediate)skip enabled now"
            : skipEnabled
              ? `跳过已启用(已播 ${elapsedPct}% ≥ ${skipFrom}%)skip enabled (elapsed ${elapsedPct}% ≥ ${skipFrom}%)`
              : `跳过待启用(已播 ${elapsedPct}% < ${skipFrom}%,剩 ${skipIn}s)skip disabled (elapsed ${elapsedPct}% < ${skipFrom}%, ${skipIn}s to go)`}
      </span>
      <span className="it-badge" data-ok={action ? "true" : undefined}>
        {action ? `上次关闭:last close ${actionText}` : "尚未关闭 not closed yet"}
      </span>
      <span className="it-code">
        {`实测进度 measured progress = ${progressRead ?? "—"}(${progressStyle === "bar" ? "bar 填充占比 fill ratio" : progressStyle === "circular" ? "circular dashoffset" : "none 无进度视觉 no progress visual"})`}
        {"\n"}
        {`dismissAfter ${dismissAfter}s · skipFrom ${skipFrom}% · showSkip ${showSkip} · progressStyle ${progressStyle} · --it-backdrop ${backdropColor}`}
      </span>
      <p className="it-hint">
        默认关(宿主页可见):点「打开插页」进接管,倒计时自动启动——逐秒递减、阈值启用跳过、归零自动关;Esc 常开(demo 无障碍出口);点背景不关(全屏接管无「外」可点)。
        <br />
        Closed by default (host page visible): tap open to take over, the countdown auto-starts — per-second steps, threshold-enabled skip, auto-close at zero; Esc always on (the demo's accessibility exit); backdrop taps do not close (a full takeover has no "outside").
      </p>
    </div>
  );

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="it-stage">
        <div className="it-host" aria-hidden={open || undefined}>
          <div aria-hidden="true">
            <div className="it-h1" />
            <div className="it-line" style={{ width: "92%" }} />
            <div className="it-line" style={{ width: "84%" }} />
            <div className="it-line" style={{ width: "88%" }} />
          </div>
          <p className="it-wall-title">
            宿主页面 · 插页之下的内容(营销/占位,不承载页面唯一信息)Host page · the content beneath the interstitial (marketing/placeholder, never the page's only info)
          </p>
          <div className="it-app" aria-hidden="true">
            <div className="it-app-tile" />
            <div className="it-app-tile" />
            <div className="it-app-tile" />
          </div>
          {!open && (
            <button type="button" className="it-reopen" ref={reopenRef} onClick={reopen}>
              打开插页(倒计时自动启动)Open interstitial (countdown auto-starts)
            </button>
          )}
        </div>
        {!open && panel}
        {open && (
          <div
            className="it-overlay"
            ref={overlayRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="全屏插页 Full-screen interstitial"
            onKeyDown={onOverlayKeyDown}
          >
            <div className="it-card">
              <CardCanvas kind={contentType} />
              <p className="it-card-cap">
                {contentType === "ad"
                  ? "广告位示例 · 装饰 CTA 不可点(演示值)Ad slot demo · decorative CTA, not clickable (demo values)"
                  : contentType === "onboarding"
                    ? "新功能速览 · 单屏暂驻,没有「下一步」(演示值)What's new · single-screen transient, no 'next' (demo values)"
                    : "开屏占位 · 插页版带倒计时与跳过(演示值)Splash placeholder · the interstitial flavor carries countdown and skip (demo values)"}
              </p>
              {progressStyle === "bar" && (
                <>
                  <div className="it-track" ref={trackRef} aria-hidden="true">
                    <div className="it-fill" ref={fillRef} style={{ width: `${fillPct}%` }} />
                  </div>
                  <span className="it-sec" aria-hidden="true">{remaining}s</span>
                </>
              )}
              {progressStyle === "circular" && (
                <div className="it-ring-wrap" aria-hidden="true">
                  <svg width="120" height="120" viewBox="0 0 120 120">
                    <circle className="it-ring-bg" cx="60" cy="60" r={RING_R} />
                    <circle
                      className="it-ring-fg"
                      ref={ringRef}
                      cx="60"
                      cy="60"
                      r={RING_R}
                      strokeDasharray={RING_C}
                      style={{ strokeDashoffset: ringOffset } as CSSProperties}
                      transform="rotate(-90 60 60)"
                    />
                  </svg>
                  <span className="it-ring-hub">{remaining}s</span>
                </div>
              )}
              {progressStyle === "none" && <span className="it-sec" aria-hidden="true">{remaining}s</span>}
              <div className="it-actions">
                <button
                  type="button"
                  className="it-btn"
                  onClick={startCountdown}
                  aria-label={running ? "重新开始倒计时 Restart countdown" : "开始倒计时 Start countdown"}
                >
                  {running ? "重新开始 Restart" : "开始倒计时 Start countdown"}
                </button>
                {showSkip !== "none" && (
                  <button
                    type="button"
                    className="it-btn"
                    ref={skipRef}
                    onClick={() => close("skip")}
                    disabled={!skipEnabled}
                    aria-label={`跳过插页${showSkip === "after-delay" && !skipEnabled ? `(剩 ${skipIn}s 启用)` : ""} Skip interstitial${showSkip === "after-delay" && !skipEnabled ? ` (enables in ${skipIn}s)` : ""}`}
                  >
                    {showSkip === "after-delay" && !skipEnabled ? `跳过 ${skipIn} Skip ${skipIn}` : "跳过 Skip"}
                  </button>
                )}
              </div>
            </div>
            <p className="it-live" role="status">
              {running
                ? `剩 ${remaining} 秒后自动关闭 · Auto-closes in ${remaining}s`
                : `插页已开启,倒计时待启动 · Interstitial open, countdown armed`}
            </p>
            {panel}
          </div>
        )}
      </div>
      <style>{css}</style>
    </DemoStage>
  );
}
