import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
}

type Fit = "contain" | "cover";
type LoopMode = "loop" | "stop";
type CounterMode = "on" | "off";

/** 媒体序列(演示数据):比例各异以拉开 contain/cover 的差;比例与配色均为演示值 */
const ITEMS = [
  { w: 1600, h: 900, c1: "#4a6fb3", c2: "#8fb4e3", label: "A", zh: "横幅", en: "wide" },
  { w: 900, h: 900, c1: "#3f8f6f", c2: "#9fd8bf", label: "B", zh: "方幅", en: "square" },
  { w: 720, h: 1080, c1: "#b3743f", c2: "#e8c39a", label: "C", zh: "竖幅", en: "tall" },
  { w: 1600, h: 700, c1: "#7a4fb3", c2: "#cbb0e8", label: "D", zh: "超宽", en: "ultra-wide" },
  { w: 1080, h: 720, c1: "#b33f5e", c2: "#ebadc0", label: "E", zh: "横幅", en: "wide" },
] as const;

const N = ITEMS.length;

/** SVG data URI 自绘媒体:自包含、零网络、确定性捕获友好 */
function itemSrc(it: (typeof ITEMS)[number]): string {
  const m = Math.min(it.w, it.h);
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${it.w}" height="${it.h}" viewBox="0 0 ${it.w} ${it.h}">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" stop-color="${it.c1}"/><stop offset="1" stop-color="${it.c2}"/>` +
    `</linearGradient></defs>` +
    `<rect width="${it.w}" height="${it.h}" fill="url(#g)"/>` +
    `<circle cx="${Math.round(it.w * 0.76)}" cy="${Math.round(it.h * 0.22)}" r="${Math.round(m * 0.09)}" fill="rgba(255,255,255,.45)"/>` +
    `<circle cx="${Math.round(it.w * 0.2)}" cy="${Math.round(it.h * 0.82)}" r="${Math.round(m * 0.05)}" fill="rgba(255,255,255,.3)"/>` +
    `<text x="${it.w / 2}" y="${it.h / 2}" font-family="system-ui, sans-serif" font-size="${Math.round(m * 0.4)}" font-weight="700" fill="rgba(255,255,255,.92)" text-anchor="middle" dominant-baseline="central">${it.label}</text>` +
    `<text x="${it.w / 2}" y="${Math.round(it.h * 0.82)}" font-family="system-ui, sans-serif" font-size="${Math.round(m * 0.085)}" fill="rgba(255,255,255,.85)" text-anchor="middle">${it.w}×${it.h}</text>` +
    `</svg>`;
  return "data:image/svg+xml," + encodeURIComponent(svg);
}

const SRC = ITEMS.map(itemSrc);

/** 灯箱层样式;深底接管 + chrome 按深底惯例配色(dim=0 教学极端下对比度骤降,如实呈现) */
const css = `
.lb-stage { position: absolute; inset: 0; display: flex; align-items: stretch; justify-content: center; gap: 18px; padding: 16px; }
.lb-host { position: relative; flex: 1 1 auto; max-width: 640px; border: 1px dashed color-mix(in srgb, currentColor 30%, transparent); border-radius: 14px; overflow: hidden; background: color-mix(in srgb, currentColor 4%, transparent); padding: 14px 16px; display: flex; flex-direction: column; gap: 10px; }
.lb-h1 { height: 15px; width: 52%; border-radius: 5px; background: color-mix(in srgb, currentColor 28%, transparent); margin: 2px 0 6px; }
.lb-line { height: 9px; border-radius: 4px; background: color-mix(in srgb, currentColor 13%, transparent); margin: 7px 0; }
.lb-wall-title { margin: 0; font-size: 12px; font-weight: 600; opacity: .8; }
.lb-wall-grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; }
.lb-thumb { padding: 0; border: 1px solid color-mix(in srgb, currentColor 24%, transparent); border-radius: 10px; overflow: hidden; height: 84px; cursor: pointer; background: none; }
.lb-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
.lb-thumb:hover { border-color: var(--accent, #6750a4); }
.lb-thumb:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: 2px; }
.lb-thumb:disabled { cursor: default; }
.lb-reopen { align-self: flex-start; min-height: 44px; min-width: 44px; border: 1px solid var(--border, #ccc); border-radius: 10px; background: var(--bg-elev, #fff); color: var(--text, #111); font: inherit; font-size: 12px; padding: 0 14px; cursor: pointer; }
.lb-reopen:hover { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.lb-reopen:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: 2px; }

.lb-lightbox { position: absolute; inset: 0; z-index: 80; display: flex; align-items: center; justify-content: center; }
.lb-backdrop { position: absolute; inset: 0; }
.lb-frame { position: relative; width: min(var(--lb-max, 560px), 100%); aspect-ratio: 3 / 2; overflow: hidden; border-radius: 10px; background: #0c0c0f; transition: transform .26s ease; }
.lb-frame[data-reveal="from"] { transform: scale(var(--lb-reveal, 0.72)); }
.lb-media { width: 100%; height: 100%; display: block; }
.lb-lightbox[data-fit="contain"] .lb-media { object-fit: contain; }
.lb-lightbox[data-fit="cover"] .lb-media { object-fit: cover; }

.lb-chrome { position: absolute; z-index: 90; display: flex; align-items: center; justify-content: center; min-height: 44px; min-width: 44px; padding: 0; border: 1px solid rgba(255,255,255,.45); border-radius: 999px; background: rgba(18,18,22,.78); color: #fff; font: inherit; font-size: 17px; line-height: 1; cursor: pointer; }
.lb-chrome:hover { border-color: #fff; }
.lb-chrome:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
.lb-chrome:disabled { opacity: .35; cursor: default; }
.lb-close { top: 12px; right: 12px; }
.lb-prev { left: 10px; top: 50%; transform: translateY(-50%); }
.lb-next { right: 10px; top: 50%; transform: translateY(-50%); }

.lb-meta { position: absolute; left: 0; right: 0; bottom: 14px; z-index: 90; display: flex; flex-direction: column; align-items: center; gap: 5px; pointer-events: none; }
.lb-counter { padding: 2px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; color: #fff; background: rgba(18,18,22,.72); border: 1px solid rgba(255,255,255,.35); }
.lb-caption { margin: 0; font-size: 11.5px; line-height: 1.5; color: rgba(255,255,255,.9); text-align: center; text-shadow: 0 1px 2px rgba(0,0,0,.8); padding: 0 12px; }
.lb-live { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }

.lb-panel { width: min(230px, 34%); display: flex; flex-direction: column; gap: 8px; font-size: 12px; overflow: auto; }
.lb-lightbox .lb-panel { position: absolute; left: 12px; top: 12px; z-index: 95; width: min(300px, 44%); pointer-events: none; }
.lb-badge { align-self: flex-start; padding: 2px 9px; border-radius: 999px; font-size: 11px; font-weight: 600; border: 1px solid color-mix(in srgb, currentColor 30%, transparent); }
.lb-badge[data-ok="true"] { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.lb-lightbox .lb-badge { color: #fff; border-color: rgba(255,255,255,.4); background: rgba(18,18,22,.6); }
.lb-code { font-family: ui-monospace, "JetBrains Mono", Consolas, monospace; font-size: 11px; line-height: 1.55; padding: 7px 9px; border-radius: 8px; background: color-mix(in srgb, currentColor 8%, transparent); border: 1px solid color-mix(in srgb, currentColor 18%, transparent); overflow-wrap: anywhere; white-space: pre-wrap; }
.lb-hint { margin: 0; font-size: 11.5px; line-height: 1.6; opacity: .72; }
.lb-lightbox .lb-code { color: rgba(255,255,255,.85); background: rgba(18,18,22,.6); border-color: rgba(255,255,255,.25); }
.lb-lightbox .lb-hint { color: rgba(255,255,255,.8); opacity: 1; }
/* V27 窄屏档:宿主页与读数列纵向堆叠(并排时读数列被压成细条、文字一字一行、伸出舞台被裁),
   舞台改文档流随内容长高(.lb-lightbox 的包含块落到 .demo-stage,开灯时仍整台接管) */
@media (max-width: 900px) {
  .lb-stage { position: static; width: 100%; flex-direction: column; padding: 12px; }
  .lb-host { max-width: none; }
  .lb-panel { width: 100%; }
}
/* V30 单栏宽屏档下沿(视口 901–923,舞台 819–841):宿主页吃掉余宽后读数列只剩 139px(桌面 842 时 150px),
   默认态的说明多折一行半、伸出舞台下缘 26px。这一段让读数列保住 min(230px, 34%) 的宽度,宿主页收缩
   (缩略图墙是等分栅格,缩得下);≥924 舞台不窄于桌面,本就放得下 */
@media (min-width: 901px) and (max-width: 923px) {
  .lb-host { min-width: 0; }
  .lb-panel { flex-shrink: 0; }
}
/* 手机档:缩略图墙 5 列在 222 宽的宿主页里每格只剩 31px,改 3 列两行 */
@media (max-width: 640px) {
  .lb-wall-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (prefers-reduced-motion: reduce) { .lb-frame { transition: none; } }
`;

/**
 * 图片灯箱演示:缩略图墙 ↔ 全屏灯箱。
 * 默认开启(门禁:全屏接管形态的默认态就是「开着」):深底 + 媒体帧(contain/cover)
 * + 翻页 chrome 全可见;Esc / 关闭钮显式关闭(点背景不关,①-④-② 格落 O3②),
 * 焦点归还重开钮;Tab 困焦于灯箱 chrome,与 aria-modal=true 的承诺一致。
 * ←→ 与左右钮是同一状态两个入口;loop 端点回绕 / stop 端点禁用(禁用态即反馈)。
 * showCounter=off 仅隐藏视觉 chip,role=status 读数常驻(计数器不是信息唯一载体)。
 * revealScale 开场缩放只在用户打开时播放(默认开启首帧不带缩放,确定性捕获友好),
 * RM 下过渡关闭直落终态。object-fit 与帧宽用 computed style / getBoundingClientRect
 * 实测,不写口头断言。媒体为 SVG data URI 自绘,零网络。
 */
export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const readParams = () => ({
    fit: store.get("fitMode") as Fit,
    dim: store.get("backdropDim") as number,
    revealScale: store.get("revealScale") as number,
    loop: store.get("loop") as LoopMode,
    counter: store.get("showCounter") as CounterMode,
    maxWidth: store.get("maxWidth") as number,
  });
  const [params, setParams] = useState(readParams);
  const [open, setOpen] = useState(false); // 默认关:缩略图墙可见(舞台不空);aria-modal=true 困焦只在打开态生效,关态 Tab 可达面板(demo 门禁)
  const [index, setIndex] = useState(0);
  const [reveal, setReveal] = useState(false); // 仅用户打开路径播放;默认开启首帧 scale=1
  const [fitRead, setFitRead] = useState<string | null>(null);
  const [frameRead, setFrameRead] = useState<string | null>(null);

  const dlgRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const reopenRef = useRef<HTMLButtonElement>(null);

  const { fit, dim, revealScale, loop, counter, maxWidth } = params;
  const item = ITEMS[index];

  useEffect(() => {
    const unsubscribe = store.subscribe(() => setParams(readParams()));
    setParams(readParams());
    return unsubscribe;
  }, [store]);

  // 打开即焦点进灯箱(aria-modal=true 的承诺;preventScroll 防页面跳动)
  useEffect(() => {
    if (open) closeRef.current?.focus({ preventScroll: true });
  }, [open]);

  // 开场缩放:两帧后从起点落位(transform 过渡接管);RM 下过渡关闭即直落终态
  useEffect(() => {
    if (!open || !reveal) return;
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setReveal(false));
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [open, reveal]);

  // 读数实测:object-fit 与帧宽,状态变化与窗口缩放后重采样
  useEffect(() => {
    if (!open) {
      setFitRead(null);
      setFrameRead(null);
      return;
    }
    const probe = () => {
      const img = imgRef.current;
      const frame = frameRef.current;
      if (img) setFitRead(getComputedStyle(img).objectFit);
      if (frame) setFrameRead(`${Math.round(frame.getBoundingClientRect().width)}px`);
    };
    probe();
    window.addEventListener("resize", probe);
    return () => window.removeEventListener("resize", probe);
  }, [open, index, fit, maxWidth]);

  const closeLightbox = () => {
    setOpen(false);
    setReveal(false);
    reopenRef.current?.focus();
  };

  const openAt = (i: number) => {
    setIndex(Math.min(Math.max(i, 0), N - 1));
    setOpen(true);
    setReveal(true);
  };

  // 翻页:loop 回绕 / stop 钳制;端点反馈=对应钮禁用态,不加 toast
  const step = (dir: 1 | -1) => {
    setIndex((i) => (loop === "loop" ? (i + dir + N) % N : Math.min(Math.max(i + dir, 0), N - 1)));
  };

  // 键盘:←→ 翻页、Esc 关闭、Tab 在 chrome 内循环(与 aria-modal=true 一致)
  const onDialogKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      closeLightbox();
      return;
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
      return;
    }
    if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
      return;
    }
    if (e.key === "Tab") {
      const dlg = dlgRef.current;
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

  const atStart = loop === "stop" && index === 0;
  const atEnd = loop === "stop" && index === N - 1;

  const panel = (
    <div className="lb-panel" role="group" tabIndex={0} aria-label="读数条 Readouts">
      <span className="lb-badge" data-ok={open ? "true" : undefined}>
        {open
          ? `灯箱开启 · 第 ${index + 1}/${N} 张 · Lightbox open · image ${index + 1}/${N}`
          : "灯箱已关闭 Closed — 点缩略图或重开钮 tap a thumbnail or reopen"}
      </span>
      <span className="lb-badge" data-ok={fitRead ? "true" : undefined}>
        实测 object-fit = {fitRead ?? "—"} (measured)
      </span>
      <span className="lb-badge" data-ok={open && (atStart || atEnd) ? "true" : undefined}>
        {open && (atStart || atEnd)
          ? `端点 ${atStart ? "首张" : "末张"} · ${loop === "stop" ? "钮已禁用 stop: arrow disabled" : "loop:→ 将回绕 will wrap"}`
          : `翻页 ${loop === "loop" ? "loop 端点回绕 wraps at ends" : "stop 端点禁用 ends disabled"}`}
      </span>
      <span className="lb-code">
        {open
          ? `帧实测宽 ${frameRead ?? "—"} = min(--lb-max ${maxWidth}px, 舞台)· 缩放起点 ${revealScale} · 深底 α ${dim}`
          : `--lb-max ${maxWidth}px · 缩放起点 ${revealScale} · 深底 α ${dim}`}
        {"\n"}
        {open
          ? `frame ${frameRead ?? "—"} = min(--lb-max ${maxWidth}px, stage) · reveal start ${revealScale} · scrim α ${dim}`
          : `--lb-max ${maxWidth}px · reveal start ${revealScale} · scrim α ${dim}`}
      </span>
      <p className="lb-hint">
        默认即开:深底接管、contain 黑边 / cover 裁切、←→ 与左右钮翻页、Esc/关闭钮关闭(点背景不关)、计数器 chip 可关而 role=status 读数常驻。
        <br />
        Open by default: dark takeover, contain bars / cover crop, ←→ and arrow buttons page, Esc / close button closes (backdrop taps do not), the counter chip can hide while the role=status readout stays.
      </p>
    </div>
  );

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="lb-stage">
        <div className="lb-host">
          <div className="lb-doc" aria-hidden="true">
            <div className="lb-h1" />
            <div className="lb-line" style={{ width: "92%" }} />
            <div className="lb-line" style={{ width: "84%" }} />
          </div>
          <div className="lb-wall" aria-hidden={open || undefined}>
            <p className="lb-wall-title">
              演示图库 · 缩略图墙(点开即灯箱)Demo gallery · thumbnail wall (tap to open the lightbox)
            </p>
            <div className="lb-wall-grid">
              {ITEMS.map((it, i) => (
                <button
                  key={it.label}
                  type="button"
                  className="lb-thumb"
                  disabled={open}
                  onClick={() => openAt(i)}
                  aria-label={`打开第 ${i + 1} 张:演示图 ${it.label}(${it.zh})Open image ${i + 1}: demo ${it.label} (${it.en})`}
                >
                  <img src={SRC[i]} alt="" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
          {!open && (
            <button type="button" className="lb-reopen" ref={reopenRef} onClick={() => openAt(index)}>
              重新打开灯箱 Reopen lightbox
            </button>
          )}
        </div>
        {!open && panel}
        {open && (
          <div
            className="lb-lightbox"
            ref={dlgRef}
            role="dialog"
            aria-modal="true"
            aria-label="图片灯箱 Image lightbox"
            data-fit={fit}
            onKeyDown={onDialogKeyDown}
            style={{ "--lb-reveal": String(revealScale) } as CSSProperties}
          >
            <div className="lb-backdrop" style={{ background: `rgba(0, 0, 0, ${dim})` }} aria-hidden="true" />
            <div className="lb-frame" ref={frameRef} data-reveal={reveal ? "from" : undefined}>
              <img
                ref={imgRef}
                className="lb-media"
                src={SRC[index]}
                alt={`演示图 ${item.label}:${item.zh},${item.w}×${item.h} 比例(演示值) Demo image ${item.label}: ${item.en}, ${item.w}×${item.h} (demo values)`}
              />
            </div>
            <button
              type="button"
              className="lb-chrome lb-prev"
              onClick={() => step(-1)}
              disabled={atStart}
              aria-label="上一张(←)Previous image (←)"
            >
              ‹
            </button>
            <button
              type="button"
              className="lb-chrome lb-next"
              onClick={() => step(1)}
              disabled={atEnd}
              aria-label="下一张(→)Next image (→)"
            >
              ›
            </button>
            <button
              type="button"
              className="lb-chrome lb-close"
              ref={closeRef}
              onClick={closeLightbox}
              aria-label="关闭灯箱(Esc)Close lightbox (Esc)"
            >
              ×
            </button>
            <div className="lb-meta">
              {counter === "on" && (
                <span className="lb-counter" aria-hidden="true">
                  {index + 1} / {N}
                </span>
              )}
              <p className="lb-caption">
                演示图 {item.label} · {item.w}×{item.h}({item.zh};比例与配色均为演示值)
                <br />
                Demo image {item.label} · {item.w}×{item.h} ({item.en}; ratios and colors are demo values)
              </p>
            </div>
            <p className="lb-live" role="status">
              第 {index + 1} 张,共 {N} 张 · Image {index + 1} of {N}
            </p>
            {panel}
          </div>
        )}
      </div>
      <style>{css}</style>
    </DemoStage>
  );
}
