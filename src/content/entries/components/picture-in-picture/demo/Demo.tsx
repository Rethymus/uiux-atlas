import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from "react";
import { getEntryStore } from "@/lib/store";
import { getDocumentPictureInPicture } from "@/lib/platform-capabilities";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
}

type Corner = "topLeft" | "topRight" | "bottomLeft" | "bottomRight";
type Aspect = "16:9" | "4:3" | "free";
type Path = "auto" | "simulated";
type OnTop = "force" | "auto";
type Ret = "auto-return" | "ask";

/** 档位宽度(演示值:规范未规定 PiP 档位) */
const TIER_WIDTH: Record<string, number> = { small: 320, medium: 400, large: 480 };
/** 播放进度(演示值,静态;本 demo 无时间轴,进度条不是信息唯一载体) */
const PROGRESS = 37;
/** free 档真实路径的高度推导系数(演示值:面板形态高度随内容,API 需要数值实参) */
const FREE_H = 0.55;

const CORNER_ZH: Record<Corner, string> = {
  topLeft: "左上",
  topRight: "右上",
  bottomLeft: "左下",
  bottomRight: "右下",
};

const CORNER_EN: Record<Corner, string> = {
  topLeft: "top-left",
  topRight: "top-right",
  bottomLeft: "bottom-left",
  bottomRight: "bottom-right",
};

function aspectHeight(w: number, aspect: Aspect): number {
  if (aspect === "16:9") return Math.round((w * 9) / 16);
  if (aspect === "4:3") return Math.round((w * 3) / 4);
  return Math.round(w * FREE_H);
}

/** 真实 Document PiP 窗口的自包含样式(不复制站点样式表,浅色固定;演示值) */
const REAL_CSS = `
body { margin: 0; font: 13px/1.5 system-ui, sans-serif; background: #fafafa; color: #111; }
.head { display: flex; align-items: center; gap: 8px; height: 52px; padding: 0 6px 0 12px; border-bottom: 1px solid #e2e2e2; }
.title { flex: 1; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
button { min-height: 44px; min-width: 44px; border: 1px solid #ccc; border-radius: 10px; background: #fff; color: #111; font: inherit; font-size: 12px; padding: 0 12px; cursor: pointer; }
button:hover { border-color: #6750a4; color: #6750a4; }
button:focus-visible { outline: 2px solid #6750a4; outline-offset: 2px; }
.media { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 18px 12px; }
.track { width: 72%; height: 6px; border-radius: 999px; background: #e2e2e2; overflow: hidden; }
.fill { display: block; width: 37%; height: 100%; background: #6750a4; }
.p { margin: 0 12px 12px; font-size: 11.5px; color: #555; }
`;

/** 模拟路径的舞台样式;RM 下换角/改宽过渡关闭——位置与尺寸变化本身即反馈 */
const css = `
.pp-stage { position: absolute; inset: 0; display: flex; align-items: stretch; justify-content: center; gap: 18px; padding: 16px; }
.pp-host { position: relative; flex: 1 1 auto; max-width: 640px; border: 1px dashed color-mix(in srgb, currentColor 30%, transparent); border-radius: 14px; overflow: hidden; background: color-mix(in srgb, currentColor 4%, transparent); padding: 14px 16px; display: flex; flex-direction: column; gap: 10px; }
.pp-doc[aria-hidden="true"] { flex: none; }
.pp-h1 { height: 15px; width: 52%; border-radius: 5px; background: color-mix(in srgb, currentColor 28%, transparent); margin: 2px 0 6px; }
.pp-line { height: 9px; border-radius: 4px; background: color-mix(in srgb, currentColor 13%, transparent); margin: 7px 0; }
.pp-player { border: 1px solid color-mix(in srgb, currentColor 22%, transparent); border-radius: 12px; overflow: hidden; background: var(--bg-elev, #fff); flex: none; }
.pp-player-media { height: 168px; display: flex; align-items: center; justify-content: center; background: color-mix(in srgb, currentColor 7%, transparent); }
.pp-strip { display: flex; align-items: center; gap: 10px; min-height: 48px; padding: 4px 12px; font-size: 12px; }
.pp-strip-text { flex: 1; }
.pp-elev { position: absolute; left: 18px; bottom: 256px; width: 218px; border-radius: 12px; border: 1px solid color-mix(in srgb, currentColor 22%, transparent); background: var(--bg-elev, #fff); padding: 10px 12px; box-shadow: 0 4px 14px rgba(0,0,0,.16); z-index: 60; } /* bottom 18→256(V26):z 标签行(卡片顶部 25px)整体抬到默认 16:9 小窗上缘之上、留 10px 余量,完整可读;卡片下部仍真实压进小窗(遮挡实测重叠区保持 ✓;更高比例档小窗盖过整卡=反例面本体,读数如实播报) */
.pp-elev-tag { font-size: 10.5px; font-weight: 700; letter-spacing: .04em; opacity: .75; margin-bottom: 6px; }
.pp-mini { position: absolute; width: var(--pip-width, 400px); border-radius: 12px; border: 1px solid color-mix(in srgb, currentColor 24%, transparent); background: var(--bg-elev, #fff); box-shadow: 0 10px 28px rgba(0,0,0,.26); overflow: hidden; z-index: 40; transition: left .26s ease, right .26s ease, top .26s ease, bottom .26s ease, width .2s ease; }
.pp-mini[data-ontop="force"] { z-index: 80; }
.pp-mini[data-corner="topLeft"] { left: var(--pip-gap, 16px); top: var(--pip-gap, 16px); }
.pp-mini[data-corner="topRight"] { right: var(--pip-gap, 16px); top: var(--pip-gap, 16px); }
.pp-mini[data-corner="bottomLeft"] { left: var(--pip-gap, 16px); bottom: var(--pip-gap, 16px); }
.pp-mini[data-corner="bottomRight"] { right: var(--pip-gap, 16px); bottom: var(--pip-gap, 16px); }
.pp-mini[data-dragging="true"] { transition: none; }
.pp-mini-head { display: flex; align-items: center; gap: 6px; min-height: 52px; padding: 0 6px 0 12px; cursor: grab; border-bottom: 1px solid color-mix(in srgb, currentColor 16%, transparent); touch-action: none; user-select: none; }
.pp-mini-head:active { cursor: grabbing; }
.pp-mini-title { flex: 1; font-size: 12px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pp-mini-media { position: relative; background: color-mix(in srgb, currentColor 7%, transparent); }
.pp-mini[data-aspect="16:9"] .pp-mini-media { aspect-ratio: 16 / 9; }
.pp-mini[data-aspect="4:3"] .pp-mini-media { aspect-ratio: 4 / 3; }
.pp-mini[data-aspect="free"] .pp-mini-media { aspect-ratio: auto; min-height: 118px; }
.pp-media-face { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 9px; padding: 10px; }
.pp-mini[data-playing="false"] .pp-media-face { opacity: .55; }
.pp-track { width: 72%; height: 6px; border-radius: 999px; background: color-mix(in srgb, currentColor 18%, transparent); overflow: hidden; }
.pp-fill { display: block; width: 37%; height: 100%; background: var(--accent, #6750a4); }
.pp-progress-text { font-size: 11px; opacity: .78; }
.pp-btn { min-height: 44px; min-width: 44px; border: 1px solid var(--border, #ccc); border-radius: 10px; background: var(--bg-elev, #fff); color: var(--text, #111); font: inherit; font-size: 12px; padding: 0 12px; cursor: pointer; }
.pp-btn:hover { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.pp-btn:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: 2px; }
.pp-btn[aria-pressed="true"] { background: color-mix(in srgb, var(--accent, #6750a4) 18%, transparent); border-color: var(--accent, #6750a4); color: var(--accent-strong, #4b74d8); font-weight: 600; } /* 浅色淡底上用加深档(V26) */
.pp-ask { display: flex; gap: 4px; }
.pp-panel { width: min(230px, 34%); display: flex; flex-direction: column; gap: 8px; font-size: 12px; overflow: auto; }
.pp-badge { align-self: flex-start; padding: 2px 9px; border-radius: 999px; font-size: 11px; font-weight: 600; border: 1px solid color-mix(in srgb, currentColor 30%, transparent); }
.pp-badge[data-ok="true"] { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.pp-code { font-family: ui-monospace, "JetBrains Mono", Consolas, monospace; font-size: 11px; line-height: 1.55; padding: 7px 9px; border-radius: 8px; background: color-mix(in srgb, currentColor 8%, transparent); border: 1px solid color-mix(in srgb, currentColor 18%, transparent); overflow-wrap: anywhere; white-space: pre-wrap; }
.pp-hint { margin: 0; font-size: 11.5px; line-height: 1.6; opacity: .72; }
.pp-controls { position: static; display: flex; flex-wrap: wrap; gap: 4px; } /* V26:入读数面板文档流首位,不再绝对定位压住徽标 */
.pp-controls .pp-btn { border-radius: 999px; }
/* V27 窄屏档:宿主页与读数列纵向堆叠(并排时读数列被压成细条、文字一字一行、伸出舞台被裁),
   舞台改文档流随内容长高;宿主页保住桌面档的高度(小窗与抬升卡片是绝对定位,靠高度让位),
   小窗宽度不超过宿主页、抬升卡片整体落在小窗上方 */
@media (max-width: 900px) {
  .pp-stage { position: static; width: 100%; flex-direction: column; padding: 12px; }
  .pp-host { max-width: none; min-height: 520px; }
  .pp-panel { width: 100%; }
  .pp-mini { width: min(var(--pip-width, 400px), calc(100% - 2 * var(--pip-gap, 16px))); }
  .pp-elev { left: 12px; width: min(218px, calc(100% - 24px)); bottom: 310px; }
}
/* 手机档:宿主页只有 222 宽——播放条的说明占满一行、按钮折到下一行;小窗媒体面改两行排(按钮 + 进度条 / 进度文字),
   16:9 的媒体盒(约 105px 高)才装得下;小窗头部按钮收窄,标题与两枚按钮都留在窗内 */
@media (max-width: 640px) {
  .pp-strip { flex-wrap: wrap; }
  .pp-strip-text { flex-basis: 100%; }
  .pp-media-face { flex-direction: row; flex-wrap: wrap; justify-content: center; align-items: center; gap: 6px; }
  .pp-track { order: 2; flex: 1 1 0; width: auto; }
  .pp-progress-text { order: 3; flex-basis: 100%; text-align: center; }
  .pp-mini-head { padding: 0 4px 0 8px; gap: 2px; }
  .pp-mini-head .pp-btn { padding: 0 6px; font-size: 11px; }
  .pp-media-face { padding: 6px 8px; }
  .pp-progress-text { font-size: 10.5px; line-height: 1.35; }
}
@media (prefers-reduced-motion: reduce) { .pp-mini { transition: none; } }
`;

/**
 * Document PiP 演示:主播放区浮出为角落小窗。
 * 真实路径走 window.documentPictureInPicture.requestWindow(用户手势内调用),
 * 自包含样式 + 返回钮(win.close)+ pagehide 收态;"documentPictureInPicture"
 * 不在 window 上或调用失败时降级舞台内模拟小窗(四角拖拽吸附 + z 遮挡实测 +
 * 返回交互),路径徽标常驻。遮挡裁决用重叠区 elementFromPoint 取样,非口头断言。
 * 播放进度 37% 为静态演示值,本 demo 无时间轴——确定性捕获友好,RM 下过渡关闭。
 */
export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const readParams = () => ({
    pipPath: store.get("pipPath") as Path,
    size: store.get("size") as string,
    width: store.get("width") as number,
    aspect: store.get("aspectRatio") as Aspect,
    position: store.get("position") as Corner,
    alwaysOnTop: store.get("alwaysOnTop") as OnTop,
    ret: store.get("returnBehavior") as Ret,
  });
  const [params, setParams] = useState(readParams);
  const [support, setSupport] = useState<boolean | null>(null);
  const [simActive, setSimActive] = useState(true); // 默认模拟浮出:width/aspectRatio/position/cornerGap 默认态可见可验
  const [realActive, setRealActive] = useState(false);
  const [realNote, setRealNote] = useState<string | null>(null);
  const [askOpen, setAskOpen] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [drag, setDrag] = useState<{ left: number; top: number } | null>(null);
  const [geoText, setGeoText] = useState<string | null>(null);
  const [verdict, setVerdict] = useState<string | null>(null);

  const hostRef = useRef<HTMLDivElement>(null);
  const miniRef = useRef<HTMLDivElement>(null);
  const elevRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const floatBtnRef = useRef<HTMLButtonElement>(null);
  const pipWinRef = useRef<Window | null>(null);
  const dragState = useRef<{
    pid: number; px: number; py: number;
    ml: number; mt: number; mw: number; mh: number;
    hl: number; ht: number; hw: number; hh: number;
  } | null>(null);

  const { pipPath, width, aspect, position, alwaysOnTop, ret } = params;
  const pipOn = simActive || realActive;

  useEffect(() => {
    const unsubscribe = store.subscribe(() => setParams(readParams()));
    setParams(readParams());
    return unsubscribe;
  }, [store]);

  // size 档位驱动 width(复核 C 实测:TIER_WIDTH 此前是死代码,选 480 宽度纹丝不动):
  // 选中档位即把 width 写回 store(width 滑杆随之同步),与 schema effect 声明一致。
  useEffect(() => {
    const tier = TIER_WIDTH[params.size];
    if (tier !== undefined && store.get("width") !== tier) store.set("width", tier);
  }, [params.size, store]);

  // 能力检测:客户端判定,SSR 首帧不标注
  useEffect(() => {
    const api = getDocumentPictureInPicture();
    setSupport(!!api && typeof api.requestWindow === "function");
    return () => {
      // 卸载时若真实 PiP 窗口仍开着,代为关闭
      pipWinRef.current?.close();
      pipWinRef.current = null;
    };
  }, []);

  const sample = () => {
    const host = hostRef.current;
    const mini = miniRef.current;
    const elev = elevRef.current;
    if (!host) return;
    if (!simActive || !mini || !elev) {
      setVerdict(
        realActive
          ? "真实路径:置顶由 OS 保证(compact overlay 语义)"
          : "未浮出:点「悬浮播放」开始"
      );
      setGeoText(
        realActive
          ? `requestWindow 已开 width ${width} height ${aspectHeight(width, aspect)}`
          : null
      );
      return;
    }
    const mr = mini.getBoundingClientRect();
    setGeoText(
      `小窗 ${Math.round(mr.width)}×${Math.round(mr.height)}px @ ${CORNER_ZH[position]} ${CORNER_EN[position]}`
    );
    const er = elev.getBoundingClientRect();
    const ox = Math.min(mr.right, er.right) - Math.max(mr.left, er.left);
    const oy = Math.min(mr.bottom, er.bottom) - Math.max(mr.top, er.top);
    if (ox <= 0 || oy <= 0) {
      setVerdict("小窗与抬升卡片无重叠(拖到左下角可实测遮挡)");
      return;
    }
    // 采样点必须落在「重叠区 ∩ 视口」内:重叠中心在视口外时 elementFromPoint 返回 null,
    // 会被误判成「被盖住」(复核 C 实测:默认 1440×900 下重叠中心 y=916 → force 档假 ✗)。
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const sx0 = Math.max(mr.left, er.left);
    const sy0 = Math.max(mr.top, er.top);
    const sx1 = Math.min(mr.right, er.right, vw);
    const sy1 = Math.min(mr.bottom, er.bottom, vh);
    if (sx1 - sx0 <= 0 || sy1 - sy0 <= 0) {
      setVerdict("重叠区在视口外:滚动页面让小窗入画后再实测");
      return;
    }
    const cx = sx0 + (sx1 - sx0) / 2;
    const cy = sy0 + (sy1 - sy0) / 2;
    const hit = document.elementFromPoint(cx, cy);
    if (!hit) {
      setVerdict("采样点不可达(视口外),无法判定");
      return;
    }
    const onMini = mini === hit || mini.contains(hit);
    if (onMini) {
      setVerdict(
        alwaysOnTop === "force"
          ? "遮挡实测:小窗在上 ✓(force 置顶)"
          : "遮挡实测:小窗在上 ✓(层叠序恰好胜出,无保证)"
      );
    } else {
      setVerdict(
        alwaysOnTop === "auto"
          ? "遮挡实测:小窗被抬升卡片盖住 ✗(auto 反例)"
          : "遮挡实测:小窗被盖住 ✗"
      );
    }
  };

  // 读数采样:状态变化后立即一次,过渡(260ms)结束后再校一次;
  // 滚动/缩放会改变视口交集,须重采样(复核 C:滚动后读数与可见事实矛盾)
  useEffect(() => {
    const raf = requestAnimationFrame(sample);
    const t = window.setTimeout(sample, 340);
    const resample = () => sample();
    window.addEventListener("scroll", resample, { passive: true });
    window.addEventListener("resize", resample);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t);
      window.removeEventListener("scroll", resample);
      window.removeEventListener("resize", resample);
    };
  }, [simActive, realActive, drag, params]);

  // ---- 真实路径:构建 PiP 窗口内容(自包含,不依赖站点样式) ----
  const closeReal = () => {
    const win = pipWinRef.current;
    if (win) {
      win.close(); // pagehide 收态;直接关也在此兜底
      pipWinRef.current = null;
      setRealActive(false);
    }
    setAskOpen(false);
    floatBtnRef.current?.focus();
  };

  const buildRealWindow = (win: Window) => {
    const doc = win.document;
    const style = doc.createElement("style");
    style.textContent = REAL_CSS;
    doc.head.appendChild(style);
    doc.body.innerHTML = [
      '<div class="head"><span class="title">演示曲目 · 真实 Document PiP</span><button data-ret>返回主区</button></div>',
      '<div class="media"><button data-play aria-label="暂停播放">暂停</button><span class="track"><span class="fill"></span></span></div>',
      '<p class="p">进度 37%(演示值,静态)· This is a real Document PiP window, always on top by the OS.</p>',
    ].join("");
    const retBtn = doc.body.querySelector("button[data-ret]");
    retBtn?.addEventListener("click", () => closeReal());
    const playBtn = doc.body.querySelector("button[data-play]") as HTMLButtonElement | null;
    let p = true; // 闭包内的播放态(进度为静态演示值,不推进时间轴)
    playBtn?.addEventListener("click", () => {
      p = !p;
      playBtn.textContent = p ? "暂停" : "播放";
      playBtn.setAttribute("aria-label", p ? "暂停播放" : "继续播放");
    });
    win.addEventListener("pagehide", () => {
      // 用户点 PiP 窗口的系统关闭钮:清态 + 焦点归还
      pipWinRef.current = null;
      setRealActive(false);
      setAskOpen(false);
      floatBtnRef.current?.focus();
    });
  };

  const doFloat = () => {
    const h = aspectHeight(width, aspect);
    const forceSim = pipPath === "simulated";
    if (!forceSim && support) {
      const api = getDocumentPictureInPicture();
      try {
        if (api?.requestWindow) {
          api
            .requestWindow({ width, height: h, disallowReturnToOpener: false })
            .then((win) => {
              buildRealWindow(win);
              pipWinRef.current = win;
              setRealActive(true);
              setRealNote(null);
            })
            .catch(() => {
              // 真实调用失败(如用户拒绝):降级模拟,徽标注明,不静默吞错
              setRealNote("真实 API 调用失败,已降级模拟");
              setSimActive(true);
            });
          return;
        }
      } catch {
        setRealNote("真实 API 调用失败,已降级模拟");
        setSimActive(true);
        return;
      }
    }
    setRealNote(null);
    setPlaying(true);
    setAskOpen(false);
    setSimActive(true);
  };

  const doReturn = () => {
    if (realActive) {
      closeReal();
      return;
    }
    setSimActive(false);
    setAskOpen(false);
    floatBtnRef.current?.focus();
  };

  // 小窗内返回钮:ask 档先确认
  const requestReturn = () => {
    if (ret === "ask") setAskOpen(true);
    else doReturn();
  };

  // ---- 模拟路径:头把手拖拽(pointer capture)→ 松手按窗心吸附最近角 ----
  const onHeadPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const mini = miniRef.current;
    const host = hostRef.current;
    if (!mini || !host) return;
    const mr = mini.getBoundingClientRect();
    const hr = host.getBoundingClientRect();
    dragState.current = {
      pid: e.pointerId,
      px: e.clientX,
      py: e.clientY,
      ml: mr.left,
      mt: mr.top,
      mw: mr.width,
      mh: mr.height,
      hl: hr.left,
      ht: hr.top,
      hw: hr.width,
      hh: hr.height,
    };
    setDrag({ left: mr.left - hr.left, top: mr.top - hr.top });
    headRef.current?.setPointerCapture(e.pointerId);
  };

  const onHeadPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const s = dragState.current;
    if (!s || e.pointerId !== s.pid) return;
    const left = Math.min(Math.max(e.clientX - s.px + s.ml - s.hl, 4), s.hw - s.mw - 4);
    const top = Math.min(Math.max(e.clientY - s.py + s.mt - s.ht, 4), s.hh - s.mh - 4);
    setDrag({ left, top });
  };

  const onHeadPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const s = dragState.current;
    if (!s || e.pointerId !== s.pid) return;
    const cur = drag;
    dragState.current = null;
    setDrag(null);
    if (headRef.current?.hasPointerCapture?.(e.pointerId)) {
      headRef.current.releasePointerCapture(e.pointerId);
    }
    if (cur) {
      const cx = cur.left + s.mw / 2;
      const cy = cur.top + s.mh / 2;
      const corner: Corner =
        cx < s.hw / 2
          ? cy < s.hh / 2
            ? "topLeft"
            : "bottomLeft"
          : cy < s.hh / 2
            ? "topRight"
            : "bottomRight";
      store.set("position", corner);
    }
  };

  // 键盘等价路径:头把手聚焦后 ←→↑↓ 按方向换角
  const onHeadKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    let nc: Corner = position;
    if (e.key === "ArrowLeft" && nc.includes("Right")) nc = nc.replace("Right", "Left") as Corner;
    else if (e.key === "ArrowRight" && nc.includes("Left")) nc = nc.replace("Left", "Right") as Corner;
    else if (e.key === "ArrowUp" && nc.startsWith("bottom")) nc = ("top" + nc.slice(6)) as Corner;
    else if (e.key === "ArrowDown" && nc.startsWith("top")) nc = ("bottom" + nc.slice(3)) as Corner;
    if (nc !== position) {
      e.preventDefault();
      store.set("position", nc);
    }
  };

  const pathBadge = realActive
    ? "真实 Document PiP(OS 置顶小窗)"
    : simActive
      ? pipPath === "simulated"
        ? "模拟小窗(手动指定 simulated)"
        : "模拟小窗(浏览器不支持)"
      : realNote
        ? `模拟小窗(${realNote})`
        : "未浮出";

  const capBadge =
    support === null
      ? "documentPictureInPicture 检测中…"
      : support
        ? "documentPictureInPicture 可检测 ✓"
        : "documentPictureInPicture 不存在 ✗";

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="pp-stage">
        <div className="pp-host" ref={hostRef}>
          <div className="pp-doc" aria-hidden="true">
            <div className="pp-h1" />
            <div className="pp-line" style={{ width: "92%" }} />
            <div className="pp-line" style={{ width: "84%" }} />
          </div>
          <div className="pp-player">
            {pipOn ? (
              <div className="pp-strip" role="status">
                <span className="pp-strip-text">
                  主播放区已缩小:播放移入{realActive ? "真实" : "模拟"}小窗(进度 {PROGRESS}%)
                  <br />
                  Main area shrunk: playback moved into the {realActive ? "real" : "simulated"} window (progress {PROGRESS}%)
                </span>
                <button type="button" className="pp-btn" onClick={doReturn}>
                  返回主区 Return
                </button>
              </div>
            ) : (
              <div className="pp-player-media">
                <button
                  type="button"
                  className="pp-btn"
                  onClick={doFloat}
                  aria-label="悬浮播放 Float — 把播放器浮出为画中画小窗 Float the player into a picture-in-picture window"
                >
                  悬浮播放 Float
                </button>
              </div>
            )}
          </div>
          <div className="pp-doc" aria-hidden="true">
            <div className="pp-line" style={{ width: "90%" }} />
            <div className="pp-line" style={{ width: "76%" }} />
          </div>
          <div className="pp-elev" ref={elevRef} aria-hidden="true">
            <div className="pp-elev-tag">宿主抬升卡片 · z=60 · z=60</div>
            <div className="pp-line" style={{ width: "88%" }} />
            <div className="pp-line" style={{ width: "70%", marginBottom: 0 }} />
          </div>
          {simActive && (
            <div
              className="pp-mini"
              ref={miniRef}
              role="dialog"
              aria-label="画中画小窗:演示曲目 Picture-in-picture mini window: demo track"
              data-corner={position}
              data-aspect={aspect}
              data-ontop={alwaysOnTop}
              data-playing={playing ? "true" : "false"}
              data-dragging={drag ? "true" : undefined}
              style={drag ? { left: `${drag.left}px`, top: `${drag.top}px`, right: "auto", bottom: "auto" } : undefined}
            >
              <div
                className="pp-mini-head"
                ref={headRef}
                tabIndex={0}
                aria-label={`小窗头把手:按住拖动换位,方向键换角(当前 ${CORNER_ZH[position]})Drag handle: press and drag, or arrow keys switch corners (now ${CORNER_EN[position]})`}
                onPointerDown={onHeadPointerDown}
                onPointerMove={onHeadPointerMove}
                onPointerUp={onHeadPointerUp}
                onPointerCancel={onHeadPointerUp}
                onKeyDown={onHeadKeyDown}
              >
                <span className="pp-mini-title">演示曲目 · PiP(demo)</span>
                {askOpen ? (
                  <span className="pp-ask">
                    <button type="button" className="pp-btn" onClick={doReturn}>
                      返回 Return
                    </button>
                    <button type="button" className="pp-btn" onClick={() => setAskOpen(false)}>
                      取消 Cancel
                    </button>
                  </span>
                ) : (
                  <button type="button" className="pp-btn" onClick={requestReturn} aria-label="返回 Return — 回到主区 go back to the main area">
                    返回 Return
                  </button>
                )}
              </div>
              <div className="pp-mini-media">
                <div className="pp-media-face">
                  <button
                    type="button"
                    className="pp-btn"
                    onClick={() => setPlaying((p) => !p)}
                  >
                    {playing ? "暂停 Pause" : "播放 Play"}
                  </button>
                  <span className="pp-track" aria-hidden="true">
                    <span className="pp-fill" />
                  </span>
                  <span className="pp-progress-text">
                    进度 {PROGRESS}%(演示值,静态)· progress {PROGRESS}% (demo value, static)
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="pp-panel" role="group" tabIndex={0} aria-label="读数条 Readouts">
          <div className="pp-controls" role="group" aria-label="演示控制 Demo controls">
            <button type="button" className="pp-btn" ref={floatBtnRef} onClick={pipOn ? doReturn : doFloat}>
              {pipOn ? "返回主区 Return" : "悬浮播放 Float"}
            </button>
            <button
              type="button"
              className="pp-btn"
              aria-pressed={pipPath === "simulated"}
              onClick={() => store.set("pipPath", pipPath === "simulated" ? "auto" : "simulated")}
            >
              {pipPath === "simulated" ? "模拟路径" : "路径 auto"}
            </button>
          </div>
          <span className="pp-badge" data-ok={pipOn ? "true" : undefined}>
            {support === null && !pipOn ? "路径检测中…" : pathBadge}
          </span>
          <span className="pp-badge" data-ok={support === null ? undefined : String(support)}>
            {capBadge}
          </span>
          <span className="pp-badge" data-ok={verdict?.includes("✓") ? "true" : verdict?.includes("✗") ? "false" : undefined}>
            {verdict ?? "遮挡裁决采样中…"}
          </span>
          <span className="pp-code">{geoText ?? "小窗未浮出 — geometry pending"}</span>
          <p className="pp-hint">
            真实路径 requestWindow 传 width/height 实参(需用户手势);不支持时降级模拟小窗。模拟路径:头把手拖拽四角吸附、方向键换角、遮挡由 elementFromPoint 实测;alwaysOnTop=auto 时抬升卡片可盖住小窗(反例面)。
            <br />
            The real path passes width/height to requestWindow (needs a user gesture); unsupported browsers fall back to the simulated window. Simulated path: drag the header to snap to a corner, arrow keys switch corners, occlusion is probed with elementFromPoint; at alwaysOnTop=auto the elevated card can cover the window (the counter-example face).
          </p>
        </div>
      </div>
      <style>{css}</style>
    </DemoStage>
  );
}
