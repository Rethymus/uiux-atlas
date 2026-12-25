import { useEffect, useRef, useState } from "react";
import type {
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
} from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
}

type Side = "center" | "bottom" | "left" | "right";
type DismissMode = "modal" | "dismissible";
type Detent = "collapsed" | "half" | "full";

/** 下滑判定阈值(px,演示值):≥ 阈值判关闭落终态,< 阈值回弹终态 */
const DISMISS_THRESHOLD = 72;

const css = `
.sht-stage {
  position: absolute;
  inset: 0;
  overflow: hidden;
  /* 注意:此处不得自声明 --sheet-radius/--sheet-backdrop-blur——store 把参数注入 .demo-stage,
     在子元素上重声明会整级覆盖,使 cornerRadius/backdropBlur 两个滑杆失去视觉效果(复核 A 实测);
     回退值写在使用点的 var() 第二参。 */
}
.sht-page { position: absolute; inset: 0; padding: 14px 16px; opacity: 0.45; }
.sht-page .sln {
  height: 9px; border-radius: 5px; margin-bottom: 10px;
  background: color-mix(in srgb, currentColor 14%, transparent);
}
.sht-page .sln:nth-child(3n) { width: 72%; }
.sht-page .sln:nth-child(3n+1) { width: 88%; }
.sht-page .sln:nth-child(3n+2) { width: 64%; }
.sht-readout {
  position: absolute; left: 12px; top: 52px; bottom: 12px; width: min(240px, 38%); /* V26:读数条让开左上铭牌 */
  z-index: 10; display: flex; flex-direction: column; gap: 7px;
  font-size: 12px; overflow: auto;
}
.sht-badge {
  align-self: flex-start; max-width: 100%; padding: 3px 9px;
  border-radius: 999px; font-size: 11px; line-height: 1.5;
  border: 1px solid color-mix(in srgb, currentColor 26%, transparent);
  overflow-wrap: anywhere;
}
.sht-badge[data-matrix="true"] { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); font-weight: 600; }
.sht-badge[data-live="true"] { border-style: dashed; }
.sht-rm { margin: 0; font-size: 11px; line-height: 1.5; color: var(--accent, #6750a4); }
.sht-log {
  margin-top: auto;
  font-family: ui-monospace, "JetBrains Mono", Consolas, monospace;
  font-size: 10.5px; line-height: 1.55; padding: 7px 9px; border-radius: 8px;
  background: color-mix(in srgb, currentColor 7%, transparent);
  white-space: pre-wrap; overflow-wrap: anywhere;
}
.sht-controls {
  position: absolute; right: 12px; top: 12px; z-index: 40; /* 演示仪表浮于遮罩之上 */
  display: flex; flex-direction: column; gap: 6px; width: 138px;
}
.sht-controls button {
  min-height: 44px; /* 触屏目标 ≥44px */
  padding: 4px 10px; border-radius: 10px;
  border: 1px solid var(--border, #ccc);
  background: var(--bg-elev, #fff); color: var(--text, #111);
  font: inherit; font-size: 12px; cursor: pointer;
}
.sht-controls button:hover { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.sht-controls button:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: 2px; }
.sht-controls button[aria-pressed="true"] {
  background: color-mix(in srgb, var(--accent, #6750a4) 16%, transparent);
  border-color: var(--accent, #6750a4); color: light-dark(var(--accent-strong), var(--accent, #6750a4)); font-weight: 600;
}
.sht-mask {
  position: absolute; inset: 0; z-index: 30;
  background: rgba(0, 0, 0, var(--sht-mask-alpha, 0.45));
  opacity: 0; pointer-events: none;
  transition: opacity 0.25s cubic-bezier(0.2, 0, 0, 1);
}
.sht-mask.is-on { opacity: 1; pointer-events: auto; }
@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .sht-mask.is-on {
    -webkit-backdrop-filter: blur(var(--sheet-backdrop-blur, 8px));
    backdrop-filter: blur(var(--sheet-backdrop-blur, 8px));
  }
}
.sht-panel { /* 站内主文本 token 是 --text;--text-1 不存在,深色下退回 #111(V25) */
  position: absolute; z-index: 31;
  background: var(--bg-elev, #fff); color: var(--text, #111);
  border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.22);
  display: flex; flex-direction: column; outline: none;
  transition: transform 0.3s cubic-bezier(0.2, 0, 0, 1), opacity 0.2s cubic-bezier(0.2, 0, 0, 1);
}
.sht-panel[data-side="bottom"] { left: 0; right: 0; bottom: 0; height: var(--sht-size, 56%); border-radius: var(--sheet-radius, 16px) var(--sheet-radius, 16px) 0 0; transform: translateY(103%); }
.sht-panel[data-side="left"] { left: 0; top: 0; bottom: 0; width: var(--sht-size, 42%); border-radius: 0 var(--sheet-radius, 16px) var(--sheet-radius, 16px) 0; transform: translateX(-103%); }
.sht-panel[data-side="right"] { right: 0; top: 0; bottom: 0; width: var(--sht-size, 42%); border-radius: var(--sheet-radius, 16px) 0 0 var(--sheet-radius, 16px); transform: translateX(103%); }
.sht-panel[data-side="center"] { left: 50%; top: 50%; width: min(340px, 76%); max-height: 72%; border-radius: var(--sheet-radius, 16px); transform: translate(-50%, -46%); opacity: 0; }
.sht-panel[data-side="bottom"].is-open,
.sht-panel[data-side="left"].is-open,
.sht-panel[data-side="right"].is-open { transform: translate(0, 0); }
.sht-panel[data-side="center"].is-open { transform: translate(-50%, -50%); opacity: 1; }
.sht-handle {
  position: relative; border: 0; background: transparent; padding: 0; color: inherit;
  cursor: grab; touch-action: none; /* 拖拽把手期间不触发滚动 */
  display: flex; align-items: center; justify-content: center;
}
.sht-handle:active { cursor: grabbing; }
.sht-handle:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: -2px; border-radius: 8px; }
.sht-panel[data-side="bottom"] .sht-handle { height: 44px; } /* 触屏目标 ≥44px */
.sht-panel[data-side="bottom"] .sht-grip { width: 56px; height: 4px; border-radius: 2px; background: color-mix(in srgb, currentColor 32%, transparent); }
.sht-panel[data-side="right"] .sht-handle { position: absolute; left: 0; top: 50%; margin-top: -44px; width: 44px; height: 88px; }
.sht-panel[data-side="left"] .sht-handle { position: absolute; right: 0; top: 50%; margin-top: -44px; width: 44px; height: 88px; }
.sht-panel[data-side="left"] .sht-grip,
.sht-panel[data-side="right"] .sht-grip { width: 4px; height: 44px; border-radius: 2px; background: color-mix(in srgb, currentColor 32%, transparent); }
.sht-head {
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  padding: 8px 8px 8px 20px;
  border-bottom: 1px solid color-mix(in srgb, currentColor 12%, transparent);
}
.sht-head h3 { margin: 0; font-size: 14px; font-weight: 600; }
.sht-x {
  width: 44px; height: 44px; border: 0; background: transparent; border-radius: 10px;
  font-size: 18px; cursor: pointer; color: inherit; opacity: 0.6;
}
.sht-x:hover { opacity: 1; }
.sht-x:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: 2px; }
.sht-body { flex: 1; overflow: auto; padding: 12px 18px 16px; font-size: 12.5px; line-height: 1.7; }
.sht-body p { margin: 0 0 9px; }
/* 减动效:过渡直达终态;拖拽不跟手,位移由 role=status 读数播报 */
@media (prefers-reduced-motion: reduce) {
  .sht-panel, .sht-mask { transition: none; }
}
`;

const DETENT_PCT_BOTTOM: Record<Detent, number> = { collapsed: 32, half: 56, full: 86 };
const DETENT_PCT_SIDE: Record<Detent, number> = { collapsed: 30, half: 42, full: 54 };

const FORM_LABEL: Record<Side, string> = {
  center: "dialog 对照(居中锚)/ dialog contrast (centered)",
  bottom: "sheet(底部锚)/ sheet (bottom)",
  left: "drawer / side sheet(左锚)/ left-anchored",
  right: "drawer / side sheet(右锚)/ right-anchored",
};

/**
 * 页单演示(浮层实现于 DemoStage 内,absolute + z-index):
 * 同一内容 DOM 在 center(dialog 对照)/ bottom(sheet)/ left/right(drawer)四锚间复用;
 * dismissMode 裁决遮罩浓度与「点遮罩是否关闭」(modal=需确认 ③-③-②,dismissible=轻关 ③-③-①);
 * Esc 与把手 Enter/空格 = 下滑手势的键盘等价(两档常开);
 * prefers-reduced-motion 下过渡直达终态,拖拽位移改由 role=status 读数播报。
 */
export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const readParams = () => ({
    side: store.get("side") as Side,
    dismissMode: store.get("dismissMode") as DismissMode,
    detent: store.get("detent") as Detent,
    overlayDim: store.get("overlayDim") as number,
  });
  const [params, setParams] = useState(readParams);
  const [open, setOpen] = useState(true);
  const [rm, setRm] = useState(false);
  const [log, setLog] = useState<string[]>([
    "演示就绪 · 面板默认打开(切换形态/档位/遮罩档观察轴差)",
    "Ready · panel open by default (switch form / detent / dismiss mode to see the axis differences)",
  ]);
  const [liveD, setLiveD] = useState<number | null>(null);
  const [dragPx, setDragPx] = useState<number | null>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const dragState = useRef<{ x: number; y: number } | null>(null);
  const mountedRef = useRef(false);

  const { side, dismissMode, detent, overlayDim } = params;

  useEffect(() => {
    const unsubscribe = store.subscribe(() => setParams(readParams()));
    setParams(readParams());
    return unsubscribe;
  }, [store]);

  // 减动效检测:真实媒体查询驱动(与站内减动效终态条目同纪律)
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setRm(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  const pushLog = (msg: string) => setLog((prev) => [msg, ...prev].slice(0, 3));

  const close = (reason: string) => {
    setOpen(false);
    pushLog(reason);
    triggerRef.current?.focus();
  };

  // 打开时焦点进面板;初始挂载的默认打开不抢焦点
  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    if (open) panelRef.current?.focus();
  }, [open]);

  // Esc = 下滑手势的键盘等价(两档常开;日志按档位标注等价语义)
  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      close(
        dismissMode === "modal"
          ? "Esc → 下滑手势的键盘等价 → 关闭 / Esc → swipe-down equivalent → closed"
          : "Esc → 轻关 light dismiss → 关闭 / closed",
      );
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, dismissMode]);

  const onPanelKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (!open || e.key !== "Tab") return;
    // 困焦(focus wrap)只在 modal 档演示:dismissible 页单是轻单语义,焦点可离场
    // (复核门禁实测:常开+困焦会把 Tab 锁死在面板内,键盘用户到不了页面其余部分)
    if (dismissMode !== "modal") return;
    const panel = panelRef.current;
    if (!panel) return;
    const focusables = Array.from(
      panel.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((el) => !el.hasAttribute("disabled"));
    if (focusables.length === 0) {
      e.preventDefault();
      return;
    }
    const first = focusables[0] as HTMLElement;
    const last = focusables[focusables.length - 1] as HTMLElement;
    const active = document.activeElement;
    if (e.shiftKey && (active === first || active === panel)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  };

  // 遮罩点击:dismissible=轻关即闭;modal=忽略(需确认,日志播报因果)
  const onMaskClick = () => {
    if (dismissMode === "dismissible") {
      close("点遮罩 → light dismiss 轻关 → 关闭 / scrim tap → light-dismissed");
    } else {
      pushLog("点遮罩 → 忽略(dismissMode=modal 需确认)/ scrim tap ignored (modal)");
    }
  };

  const toggleOverlay = () => {
    if (open) {
      close("按钮 → 显式取消 → 关闭 / button → explicit cancel → closed");
    } else {
      setOpen(true);
      pushLog(`打开:${FORM_LABEL[side]} / open: ${FORM_LABEL[side]}`);
    }
  };

  const toggleDismiss = () => {
    const next: DismissMode = dismissMode === "modal" ? "dismissible" : "modal";
    store.set("dismissMode", next);
  };

  // 把手拖拽:跟手位移(减动效下不跟手、只播报读数),≥ 阈值判关闭否则回弹
  const dragDelta = (x: number, y: number) =>
    side === "bottom" ? y : side === "right" ? x : -x;

  const onHandlePointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!open || side === "center") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragState.current = { x: e.clientX, y: e.clientY };
  };
  const onHandlePointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const st = dragState.current;
    if (!st || !open) return;
    const d = Math.max(0, dragDelta(e.clientX - st.x, e.clientY - st.y));
    setLiveD(d);
    if (!rm) setDragPx(d);
  };
  const onHandlePointerUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const st = dragState.current;
    dragState.current = null;
    if (!st || !open) return;
    const d = Math.max(0, dragDelta(e.clientX - st.x, e.clientY - st.y));
    setLiveD(null);
    setDragPx(null);
    if (d >= DISMISS_THRESHOLD) {
      close(
        `把手下滑 ${Math.round(d)}px ≥ 阈值 ${DISMISS_THRESHOLD}px → 判定关闭(终态)/ swipe ${Math.round(d)}px ≥ ${DISMISS_THRESHOLD}px → dismissed`,
      );
    } else {
      pushLog(
        `把手下滑 ${Math.round(d)}px < 阈值 ${DISMISS_THRESHOLD}px → 回弹终态 / below threshold → restored`,
      );
    }
  };
  const onHandlePointerCancel = () => {
    dragState.current = null;
    setLiveD(null);
    setDragPx(null);
    if (open) pushLog("拖拽被打断 → 回弹终态 / drag cancelled → restored");
  };
  const onHandleKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    close("把手激活 → 模拟下滑手势 → 关闭(键盘等价)/ handle activated → simulated swipe → closed");
  };

  // 派生读数
  const alpha = dismissMode === "modal" ? overlayDim : Math.round(overlayDim * 0.4 * 100) / 100;
  const matrixText =
    side === "center"
      ? "矩阵 overlay ①-③-②(dialog 全模态对照格)"
      : side === "bottom" && dismissMode === "dismissible"
        ? "矩阵 overlay ③-③-①(bottom sheet dismissible)"
        : side === "bottom"
          ? "矩阵 overlay ③-③-②(sheet 本格)"
          : dismissMode === "dismissible"
            ? "矩阵 overlay ③-③-② 同格 · O3① 轻关档"
            : "矩阵 overlay ③-③-②(drawer / side sheet 同格)";
  const axesText =
    side === "center"
      ? "O1① 全模态 · O2③ 视口居中锚 · O3② 需确认"
      : `O1③ 半模态 · ${side === "bottom" ? "O2③ 视口底锚" : "O2③ 视口侧锚"} · ${dismissMode === "modal" ? "O3② 需确认" : "O3① 暂驻轻关"}`;
  const scrimClick =
    dismissMode === "modal" ? "点遮罩无效 / taps ignored" : "点遮罩即关 / tap to close";
  const maskText = open
    ? `遮罩 α=${alpha.toFixed(2)} · ${scrimClick}`
    : "面板关闭 · 遮罩收起 / closed · scrim down";
  const swipeChannel =
    side === "center"
      ? "无滑动通道 / no swipe channel"
      : side === "bottom"
        ? "横把手下滑 / horizontal handle"
        : "内缘把手下滑 / inner handle";
  const channelsText = open
    ? `关闭通道:${swipeChannel} · Esc · 按钮${dismissMode === "dismissible" ? " · 遮罩" : " · 遮罩✗"}`
    : "关闭通道待面板打开 / channels await open panel";
  const detentText =
    side === "center"
      ? "detent 不适用(dialog 自适应)/ n/a (dialog auto-sizes)"
      : side === "bottom"
        ? `档位 ${detent} → 高 ${DETENT_PCT_BOTTOM[detent]}%(演示值)`
        : `档位 ${detent} → 宽 ${DETENT_PCT_SIDE[detent]}%(演示值)`;

  const sizeVar =
    side === "bottom"
      ? ({ "--sht-size": `${DETENT_PCT_BOTTOM[detent]}%` } as CSSProperties)
      : side === "center"
        ? undefined
        : ({ "--sht-size": `${DETENT_PCT_SIDE[detent]}%` } as CSSProperties);
  const maskStyle = { "--sht-mask-alpha": String(alpha) } as CSSProperties;
  const dragStyle: CSSProperties | undefined =
    open && dragPx !== null && side !== "center"
      ? {
          transform:
            side === "bottom"
              ? `translateY(${dragPx}px)`
              : side === "right"
                ? `translateX(${dragPx}px)`
                : `translateX(${-dragPx}px)`,
          transition: "none",
        }
      : undefined;

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="sht-stage">
        <div className="sht-page" aria-hidden="true">
          {Array.from({ length: 14 }, (_, i) => (
            <div key={i} className="sln" />
          ))}
        </div>
        <div className="sht-readout" role="group" tabIndex={0} aria-label="读数条 Readouts">
          <span className="sht-badge" data-matrix="true">
            {matrixText}
          </span>
          <span className="sht-badge">{axesText}</span>
          <span className="sht-badge">{maskText}</span>
          <span className="sht-badge">{channelsText}</span>
          <span className="sht-badge">{detentText}</span>
          <span className="sht-badge" data-live={liveD !== null ? "true" : undefined}>
            {liveD !== null
              ? `拖拽位移 ${Math.round(liveD)}px / 阈值 ${DISMISS_THRESHOLD}px`
              : "把手:拖拽或 Enter/空格模拟下滑 / handle: drag or Enter/Space to simulate swipe"}
          </span>
          {rm && (
            <p className="sht-rm">
              减动效生效:过渡直达终态,拖拽位移以本读数播报 / reduced-motion: instant final
              states; drag distance is reported here.
            </p>
          )}
          <div className="sht-log" role="status" aria-live="polite">
            {log.map((line, i) => (
              <span key={`${i}-${line.slice(0, 10)}`} style={{ display: "block" }}>
                {line}
              </span>
            ))}
          </div>
        </div>
        <div className="sht-controls" role="group" aria-label="演示控制 Demo controls">
          <button ref={triggerRef} type="button" onClick={toggleOverlay}>
            {open ? "关闭面板 Close" : "打开面板 Open"}
          </button>
          <button
            type="button"
            aria-pressed={side === "center"}
            onClick={() => store.set("side", "center")}
          >
            dialog 形态
          </button>
          <button
            type="button"
            aria-pressed={side === "bottom"}
            onClick={() => store.set("side", "bottom")}
          >
            sheet 形态
          </button>
          <button
            type="button"
            aria-pressed={side === "left" || side === "right"}
            onClick={() => store.set("side", "right")}
          >
            drawer 形态
          </button>
          <button type="button" aria-pressed={dismissMode === "dismissible"} onClick={toggleDismiss}>
            {dismissMode === "modal" ? "切轻关 dismissible" : "切需确认 modal"}
          </button>
        </div>
        <div
          className={open ? "sht-mask is-on" : "sht-mask"}
          style={maskStyle}
          onClick={onMaskClick}
          aria-hidden="true"
        />
        <div
          ref={panelRef}
          className={open ? "sht-panel is-open" : "sht-panel"}
          data-side={side}
          style={{ ...sizeVar, ...dragStyle }}
          role="dialog"
          aria-modal={open ? "true" : "false"}
          aria-labelledby="sht-title"
          aria-hidden={!open}
          inert={!open}
          tabIndex={open ? -1 : undefined}
          onKeyDown={onPanelKeyDown}
        >
          {side !== "center" && (
            <button
              type="button"
              className="sht-handle"
              aria-label="下滑关闭把手:拖拽、或回车/空格模拟下滑 / swipe-down handle: drag, or Enter/Space to simulate"
              onPointerDown={onHandlePointerDown}
              onPointerMove={onHandlePointerMove}
              onPointerUp={onHandlePointerUp}
              onPointerCancel={onHandlePointerCancel}
              onKeyDown={onHandleKeyDown}
            >
              <span className="sht-grip" aria-hidden="true" />
            </button>
          )}
          <div className="sht-head">
            <h3 id="sht-title">同一内容 Shared content</h3>
            <button
              type="button"
              className="sht-x"
              aria-label="关闭 Close"
              onClick={() => close("按钮 → 显式取消 → 关闭 / button → explicit cancel → closed")}
            >
              ×
            </button>
          </div>
          <div className="sht-body" role="group" tabIndex={0} aria-label="面板内容(可滚动) Sheet body">
            <p>
              这块内容在 dialog / sheet / drawer 三种形态间完全复用:只换锚定、遮罩与关闭通道,
              不换 DOM。
            </p>
            <p>
              The same content re-anchors across dialog / sheet / drawer — anchoring, scrim and
              close channels change, the DOM does not.
            </p>
          </div>
        </div>
      </div>
      <style>{css}</style>
    </DemoStage>
  );
}
