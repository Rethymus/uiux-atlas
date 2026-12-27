import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
}

type TriggerMode = "hover" | "click" | "manual";
type LightDismiss = "on" | "outside-click" | "esc";
type Side = "top" | "bottom" | "left" | "right";
type Align = "start" | "center" | "end";
type AnchorSpot = "center" | "corner-tl" | "corner-br";

interface PopPos {
  top: number;
  left: number;
  side: Side;
  align: Align;
  w: number;
  h: number;
  flipSide: boolean;
  flipAlign: boolean;
  clamped: boolean;
  inBounds: boolean;
}

function opposite(side: Side): Side {
  return side === "top" ? "bottom" : side === "bottom" ? "top" : side === "left" ? "right" : "left";
}

function parsePlacement(p: string): [Side, Align] {
  const [side, align = "center"] = p.split("-") as [Side, Align | undefined];
  return [side, align];
}

const css = `
.pp-stage {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 16px;
}
/* 主行:场地 + 读数面板并排(V26:控件行 / 提示行各自占一行文档流,不再绝对定位叠印) */
.pp-main {
  display: flex;
  gap: 12px;
  flex: 1 1 auto;
  min-height: 0;
}
.pp-field {
  position: relative;
  flex: 1 1 300px;
  min-height: 0;
  border: 1px dashed color-mix(in srgb, currentColor 30%, transparent);
  border-radius: 14px;
  overflow: hidden;
  background: color-mix(in srgb, currentColor 4%, transparent);
}
.pp-anchor { position: absolute; z-index: 6; }
/* 中心锚点下移到 78%:默认 top 方位下 215px 高的气泡完整落在触发器上方,不再钳制叠印 */
.pp-field[data-spot="center"] .pp-anchor { left: 50%; top: 78%; transform: translate(-50%, -50%); }
.pp-field[data-spot="corner-tl"] .pp-anchor { left: 18px; top: 18px; }
.pp-field[data-spot="corner-br"] .pp-anchor { right: 18px; bottom: 18px; }
.pp-trigger {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  padding: 10px 18px;
  border: 1px solid var(--border, #ccc);
  border-radius: 12px;
  background: var(--bg-elev, #fff);
  color: var(--text, #111);
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
.pp-trigger:hover { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.pp-trigger:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: 2px; }
.pp-trigger[aria-expanded="true"] {
  background: color-mix(in srgb, var(--accent, #6750a4) 16%, transparent);
  border-color: var(--accent, #6750a4);
  color: var(--accent-strong, #4b74d8); /* 浅色主题 accent 对 16% 淡底仅 3.41:1,用加深档(V26) */
}
/* 短说明层:纯 CSS 驱动(JS 失效仍在);popover 打开时由 data-open 退场 */
.pp-tip {
  position: absolute;
  bottom: calc(100% + 8px);
  left: 50%;
  transform: translateX(-50%);
  max-width: 220px;
  padding: 5px 10px;
  border-radius: 8px;
  background: color-mix(in srgb, var(--text, #111) 92%, transparent);
  color: var(--bg, #fff);
  font-size: 11.5px;
  line-height: 1.45;
  white-space: nowrap;
  opacity: 0;
  visibility: hidden;
  transition: opacity 120ms ease, visibility 120ms;
  pointer-events: none;
  z-index: 4;
}
.pp-anchor:hover .pp-tip,
.pp-anchor:focus-within .pp-tip { opacity: 1; visibility: visible; }
.pp-stage[data-open="true"] .pp-tip { opacity: 0; visibility: hidden; transition: none; }
/* 富内容浮层:绝对定位 + JS 测量(top/left 由状态写入) */
.pp-pop {
  position: absolute;
  z-index: 5;
  width: var(--pop-width, 260px);
  border: 1px solid var(--border, #ccc);
  border-radius: 12px;
  background: var(--bg-elev, #fff);
  color: var(--text, #111);
  box-shadow: 0 6px 24px color-mix(in srgb, currentColor 16%, transparent);
  opacity: 0;
  visibility: hidden;
  transform: scale(0.96);
  transition: opacity 140ms ease-out, transform 140ms ease-out, visibility 140ms;
  pointer-events: none;
}
.pp-pop[data-open="true"] {
  opacity: 1;
  visibility: visible;
  transform: none;
  pointer-events: auto;
}
.pp-pop-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 14px 0;
}
.pp-pop-head strong { font-size: 13px; }
.pp-pop-head em { font-style: normal; font-size: 10.5px; color: var(--text-faint, #666); }
.pp-pop-body { margin: 6px 14px 8px; font-size: 12px; line-height: 1.6; }
.pp-pop-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 14px 8px;
  padding: 8px 10px;
  border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  border-radius: 8px;
  font-size: 12px;
  cursor: pointer;
  min-height: 44px;
}
.pp-pop-row input { accent-color: var(--accent, #6750a4); }
.pp-pop-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 0 14px 12px;
}
.pp-pop-actions button,
.pp-controls button {
  min-height: 44px;
  min-width: 44px;
  border: 1px solid var(--border, #ccc);
  border-radius: 999px;
  background: var(--bg-elev, #fff);
  color: var(--text, #111);
  font: inherit;
  font-size: 12px;
  padding: 8px 14px;
  cursor: pointer;
}
.pp-pop-actions button:focus-visible,
.pp-controls button:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: 2px; }
.pp-pop-actions button:hover,
.pp-controls button:hover { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.pp-controls button[aria-pressed="true"] {
  background: color-mix(in srgb, var(--accent, #6750a4) 18%, transparent);
  border-color: var(--accent, #6750a4);
  color: var(--accent-strong, #4b74d8); /* 浅色主题 accent 对 18% 淡底仅 3.56:1,用加深档(V26) */
  font-weight: 600;
}
.pp-arrow {
  position: absolute;
  width: 10px;
  height: 10px;
  background: var(--bg-elev, #fff);
  transform: rotate(45deg);
  z-index: -1;
}
.pp-panel {
  flex: 1 1 210px;
  min-width: 200px;
  max-width: 320px;
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 12px;
  overflow: auto;
  min-height: 0;
}
.pp-badge {
  align-self: flex-start;
  padding: 1px 7px;
  border-radius: 999px;
  font-size: 10.5px;
  line-height: 1.35;
  font-weight: 600;
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
}
.pp-badge[data-ok="true"] { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.pp-badge[data-ok="false"] { border-color: #d64545; color: #d64545; }
.pp-status { margin: 0; min-height: 15px; font-size: 11px; color: var(--text-faint, #666); }
.pp-vs {
  border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  border-radius: 10px;
  padding: 6px 9px;
  font-size: 10.5px;
  line-height: 1.5;
}
.pp-vs strong { font-size: 10.5px; }
.pp-vs dl { margin: 3px 0 0; display: grid; grid-template-columns: 58px 1fr; gap: 1px 8px; }
.pp-vs dt { color: var(--text-faint, #666); }
.pp-vs dd { margin: 0; }
.pp-vs .vs-tip { color: var(--text-faint, #666); }
.pp-vs .vs-pop { color: var(--accent, #6750a4); font-weight: 600; }
/* 控件行:文档流自带一行(可换行),不再绝对定位压住读数芯片 */
.pp-controls {
  flex: none;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.pp-hint { margin: 0; flex: none; font-size: 10.5px; line-height: 1.45; opacity: 0.72; }
/* V27 窄屏档:舞台改文档流随内容长高(单栏档舞台只有 320 高:场地被压成一条、气泡放不下、读数与提示被裁);
   场地拿到整行宽度并保住桌面档的高度,气泡与触发器的相对位置不变 */
@media (max-width: 900px) {
  .pp-stage { position: static; width: 100%; }
  .pp-main { flex: none; }
  .pp-field { min-height: 350px; }
}
/* 手机档:并排放不下 → 读数面板挪到场地下方;气泡宽度不超过场地(变窄后折行更多,场地再高一些) */
@media (max-width: 640px) {
  .pp-stage { padding: 0; }
  .pp-main { flex-direction: column; }
  .pp-panel { flex: none; min-width: 0; max-width: none; }
  .pp-field { min-height: 390px; }
  .pp-pop { width: min(var(--pop-width, 260px), calc(100% - 16px)); }
}
@media (prefers-reduced-motion: reduce) {
  .pp-pop, .pp-tip { transition: none; }
}
`;

/**
 * Popover 演示:同一触发器两层(hover 短说明 tooltip / click 或 manual 富内容气泡卡),
 * trigger 三档共享同一浮层本体;定位 = JS 测量触发器与浮层几何 + 12 方位计算,
 * 溢出时翻转主轴/侧轴、必要时钳制(autoAdjustOverflow 的教学复刻,翻转进读数);
 * light dismiss = 点外 pointerdown + Esc keydown 双机制,分档禁用并如实读数,
 * popconfirm / teaching popover 的 ②-①-② 形态由禁档现场拼出。
 */
export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const readParams = () => ({
    trigger: store.get("trigger") as TriggerMode,
    placement: store.get("placement") as string,
    showArrow: store.get("showArrow") as "on" | "off",
    lightDismiss: store.get("lightDismiss") as LightDismiss,
    offset: store.get("offset") as number,
    width: store.get("width") as number,
  });
  const [params, setParams] = useState(readParams);
  useEffect(() => {
    const unsubscribe = store.subscribe(() => setParams(readParams()));
    setParams(readParams());
    return unsubscribe;
  }, [store]);

  const { trigger, placement, showArrow, lightDismiss, offset, width } = params;

  const fieldRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const popRef = useRef<HTMLDivElement>(null);

  const [open, setOpen] = useState(true); // 默认展开:offset/placement/lightDismiss 参数在默认态即可见可验(demo 门禁参数可见性)
  const [anchorSpot, setAnchorSpot] = useState<AnchorSpot>("center");
  const [reason, setReason] = useState("—");
  const [hovering, setHovering] = useState(false);
  const [muted, setMuted] = useState(false);
  const [rm, setRm] = useState(false);

  // RM 生效状态如实标注(真实媒体查询;开合改立即显隐,状态变化仍是可见反馈)
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setRm(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const close = (why: string) => {
    setOpen((was) => (was ? false : was));
    setReason(why);
  };
  const openPop = () => {
    setOpen(true);
    setReason("—");
  };

  // ── 定位引擎:12 方位 + 翻转防溢出(主轴放不下换对侧 → 侧轴越界换对齐 → 钳制) ──
  const [pos, setPos] = useState<PopPos | null>(null);
  const compute = () => {
    const field = fieldRef.current;
    const anchor = anchorRef.current;
    const pop = popRef.current;
    if (!field || !anchor || !pop) return;
    const fr = field.getBoundingClientRect();
    const ar = anchor.getBoundingClientRect();
    const w = pop.offsetWidth;
    const h = pop.offsetHeight;
    if (w < 8 || h < 8) return;
    const axL = ar.left - fr.left;
    const axT = ar.top - fr.top;
    const axR = axL + ar.width;
    const axB = axT + ar.height;
    const axCX = axL + ar.width / 2;
    const axCY = axT + ar.height / 2;
    const space = { top: axT, bottom: fr.height - axB, left: axL, right: fr.width - axR };
    const need = (s: Side) => (s === "top" || s === "bottom" ? offset + h : offset + w) + 2;
    const [reqSide, reqAlign] = parsePlacement(placement);
    let side = reqSide;
    let flipSide = false;
    if (space[side] < need(side)) {
      const opp = opposite(side);
      // 优先翻到放得下的对侧;两侧都放不下时翻到空间更大的一侧,随后钳制兜底
      if (space[opp] > space[side]) {
        side = opp;
        flipSide = true;
      }
    }
    let align = reqAlign;
    let left: number;
    let top: number;
    let flipAlign = false;
    let clamped = false;
    if (side === "top" || side === "bottom") {
      top = side === "top" ? axT - offset - h : axB + offset;
      left = align === "start" ? axL : align === "end" ? axR - w : axCX - w / 2;
      const min = 2;
      const max = fr.width - w - 2;
      if (align === "start" && left > max && axCX >= fr.width / 2) {
        align = "end";
        flipAlign = true;
        left = axR - w;
      } else if (align === "end" && left < min && axCX < fr.width / 2) {
        align = "start";
        flipAlign = true;
        left = axL;
      }
      if (left < min) {
        left = min;
        clamped = true;
      } else if (left > max) {
        left = max;
        clamped = true;
      }
      // 主轴钳制兜底:两侧都放不下时保浮层在场内(读数如实训「钳制」)
      const tMin = 2;
      const tMax = fr.height - h - 2;
      if (top < tMin) {
        top = tMin;
        clamped = true;
      } else if (top > tMax) {
        top = tMax;
        clamped = true;
      }
    } else {
      left = side === "left" ? axL - offset - w : axR + offset;
      top = align === "start" ? axT : align === "end" ? axB - h : axCY - h / 2;
      const min = 2;
      const max = fr.height - h - 2;
      if (align === "start" && top > max && axCY >= fr.height / 2) {
        align = "end";
        flipAlign = true;
        top = axB - h;
      } else if (align === "end" && top < min && axCY < fr.height / 2) {
        align = "start";
        flipAlign = true;
        top = axT;
      }
      if (top < min) {
        top = min;
        clamped = true;
      } else if (top > max) {
        top = max;
        clamped = true;
      }
      const lMin = 2;
      const lMax = fr.width - w - 2;
      if (left < lMin) {
        left = lMin;
        clamped = true;
      } else if (left > lMax) {
        left = lMax;
        clamped = true;
      }
    }
    const inBounds =
      left >= 0 && top >= 0 && left + w <= fr.width + 1 && top + h <= fr.height + 1;
    setPos({ top, left, side, align, w, h, flipSide, flipAlign, clamped, inBounds });
  };
  const computeRef = useRef(compute);
  computeRef.current = compute;
  const rafCleanup = useRef<(() => void) | null>(null);

  // 打开状态与定位输入(方位/间隙/宽度/锚点)变化即重算;useLayoutEffect 避免错位帧。
  // RM 下全局 0.01ms 过渡(global.css §9)会让锚点位移处于过渡中,same-task gBCR 读到旧值
  // (复核 B 实测:开态挪锚点浮层脱锚、读数陈旧)——双 rAF 后重测一次兜底。
  useLayoutEffect(() => {
    if (!open) return;
    computeRef.current();
    const raf1 = requestAnimationFrame(() => {
      const raf2 = requestAnimationFrame(() => computeRef.current());
      rafCleanup.current = () => cancelAnimationFrame(raf2);
    });
    return () => {
      cancelAnimationFrame(raf1);
      rafCleanup.current?.();
      rafCleanup.current = null;
    };
  }, [open, placement, offset, width, anchorSpot]);
  useEffect(() => {
    if (!open) return;
    const onResize = () => computeRef.current();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [open]);
  // V31:布局变化(字体换入 / 容器变宽)不触发 React 状态,气泡会脱锚——
  // 盯住场地 / 锚点 / 气泡自身的盒子变化补一次重算(window resize 之外的变化路径;
  // 无 RO 的环境跳过)。left/top 写入不改盒子,不会自触发成环。
  useEffect(() => {
    if (!open || typeof ResizeObserver === "undefined") return;
    const field = fieldRef.current;
    const anchor = anchorRef.current;
    const pop = popRef.current;
    if (!field || !anchor || !pop) return;
    const ro = new ResizeObserver(() => computeRef.current());
    ro.observe(field);
    ro.observe(anchor);
    ro.observe(pop);
    return () => ro.disconnect();
  }, [open]);

  // ── 轻关闭:点外(pointerdown)+ Esc(keydown),分档挂载/卸载 ──
  const outsideArmed = lightDismiss === "on" || lightDismiss === "outside-click";
  const escArmed = lightDismiss === "on" || lightDismiss === "esc";
  useEffect(() => {
    if (!open || !outsideArmed) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node | null;
      if (t && (popRef.current?.contains(t) || anchorRef.current?.contains(t))) return;
      close("点外关闭 outside-click");
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, outsideArmed]);
  useEffect(() => {
    if (!open || !escArmed) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close("Esc 键 Esc key");
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, escArmed]);

  // ── hover 档:意图延时 ~100ms 开、归途宽限 ~160ms 关(指针可走进浮层) ──
  useEffect(() => {
    if (trigger !== "hover") return;
    const anchor = anchorRef.current;
    const pop = popRef.current;
    if (!anchor || !pop) return;
    let timer: number | null = null;
    const clear = () => {
      if (timer !== null) window.clearTimeout(timer);
      timer = null;
    };
    const enter = () => {
      clear();
      // 意图延时 ~100ms:扫过不弹、驻留才弹(与 tooltip 的 hover 语义同源)
      timer = window.setTimeout(() => {
        timer = null;
        openPop();
      }, 100);
    };
    const leave = () => {
      clear();
      timer = window.setTimeout(() => close("hover 移出 pointer leave"), 160);
    };
    anchor.addEventListener("pointerenter", enter);
    anchor.addEventListener("pointerleave", leave);
    pop.addEventListener("pointerenter", enter);
    pop.addEventListener("pointerleave", leave);
    return () => {
      clear();
      anchor.removeEventListener("pointerenter", enter);
      anchor.removeEventListener("pointerleave", leave);
      pop.removeEventListener("pointerenter", enter);
      pop.removeEventListener("pointerleave", leave);
    };
  }, [trigger]);

  // 悬停读数(短说明层的实时状态;短说明本身由 CSS :hover/:focus-within 驱动)
  useEffect(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    const enter = () => setHovering(true);
    const leave = () => setHovering(false);
    anchor.addEventListener("pointerenter", enter);
    anchor.addEventListener("pointerleave", leave);
    anchor.addEventListener("focusin", enter);
    anchor.addEventListener("focusout", leave);
    return () => {
      anchor.removeEventListener("pointerenter", enter);
      anchor.removeEventListener("pointerleave", leave);
      anchor.removeEventListener("focusin", enter);
      anchor.removeEventListener("focusout", leave);
    };
  }, []);

  const onTriggerClick = () => {
    if (trigger === "manual") return;
    if (open) close("再点触发器 toggle");
    else openPop();
  };

  // 箭头:贴在浮层的触发器朝向边(opposite(side)),随对齐档滑动、钳制在浮层边缘内
  const arrowStyle: CSSProperties | null = (() => {
    if (showArrow !== "on" || !pos) return null;
    const face = opposite(pos.side);
    const st: CSSProperties = {};
    const along = face === "top" || face === "bottom" ? "x" : "y";
    const span = along === "x" ? pos.w : pos.h;
    const raw = pos.align === "start" ? 14 : pos.align === "end" ? span - 24 : span / 2 - 5;
    const p = Math.min(Math.max(raw, 8), span - 18);
    if (face === "bottom") {
      st.bottom = -5;
      st.borderRight = "1px solid var(--border, #ccc)";
      st.borderBottom = "1px solid var(--border, #ccc)";
      if (along === "x") st.left = p;
    } else if (face === "top") {
      st.top = -5;
      st.borderLeft = "1px solid var(--border, #ccc)";
      st.borderTop = "1px solid var(--border, #ccc)";
      if (along === "x") st.left = p;
    } else if (face === "right") {
      st.right = -5;
      st.borderTop = "1px solid var(--border, #ccc)";
      st.borderRight = "1px solid var(--border, #ccc)";
      if (along === "y") st.top = p;
    } else {
      st.left = -5;
      st.borderLeft = "1px solid var(--border, #ccc)";
      st.borderBottom = "1px solid var(--border, #ccc)";
      if (along === "y") st.top = p;
    }
    return st;
  })();

  const armedLabel = `轻关闭 点外 ${outsideArmed ? "✓" : "✗ 已禁用"} · Esc ${escArmed ? "✓" : "✗ 已禁用"}`;
  const tipLine = open ? "退场(popover 在场)" : hovering ? "显示中" : "待悬停 hover";

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="pp-stage" data-open={open ? "true" : "false"}>
        <div className="pp-main">
        <div className="pp-field" data-spot={anchorSpot} ref={fieldRef}>
          <span className="pp-anchor" ref={anchorRef}>
            <button
              type="button"
              className="pp-trigger"
              aria-haspopup="dialog"
              aria-expanded={open}
              aria-describedby="pp-tip"
              onClick={onTriggerClick}
            >
              个人资料 Profile
            </button>
            <span className="pp-tip" id="pp-tip" role="tooltip">
              快捷键 P · 打开资料面板 / Press P to open
            </span>
          </span>
          <div
            className="pp-pop"
            ref={popRef}
            data-open={open ? "true" : "false"}
            role="dialog"
            aria-modal="false"
            aria-labelledby="pp-pop-title"
            style={pos ? { top: pos.top, left: pos.left } : undefined}
          >
            <div className="pp-pop-head">
              <strong id="pp-pop-title">个人资料 Profile</strong>
              <em>气泡卡 popover</em>
            </div>
            <p className="pp-pop-body">
              富内容与真实控件都在这一层。Rich content and real controls live in this layer.
            </p>
            <label className="pp-pop-row">
              <input type="checkbox" checked={muted} onChange={(e) => setMuted(e.target.checked)} />
              免打扰模式 Do not disturb
            </label>
            <div className="pp-pop-actions">
              <button type="button" onClick={() => close("显式动作 explicit action")}>
                关闭 Close
              </button>
              <button
                type="button"
                onClick={() => {
                  close("显式动作 explicit action");
                }}
              >
                保存 Save{muted ? " · DND" : ""}
              </button>
            </div>
            {arrowStyle && <span className="pp-arrow" aria-hidden="true" style={arrowStyle} />}
          </div>
        </div>
        <div className="pp-panel" role="group" tabIndex={0} aria-label="读数条 Readouts">
          <span className="pp-badge" data-ok={open ? "true" : undefined}>
            {open ? "浮层打开 open" : "浮层关闭 closed"} · trigger={trigger}
          </span>
          <span className="pp-badge" data-ok={pos ? String(pos.inBounds) : undefined}>
            {pos
              ? `方位 ${placement} → 实际 ${pos.side}-${pos.align}${pos.flipSide ? " · flip 主轴" : ""}${pos.flipAlign ? " · flip 侧轴" : ""}${pos.clamped ? " · 钳制" : ""} · offset=${offset}px${pos.clamped ? "(被钳制吸收)" : ""}`
              : "方位判定待打开后采样…"}
          </span>
          <span className="pp-badge" data-ok={pos ? String(pos.inBounds) : undefined}>
            {pos && pos.inBounds
              ? `实际位置在容器界内 ✓ top ${pos.top.toFixed(0)}px · left ${pos.left.toFixed(0)}px · ${pos.w}×${pos.h}`
              : pos
                ? "实际位置越界 ✗"
                : "坐标待采样…"}
          </span>
          <span className="pp-badge" data-ok={escArmed && outsideArmed ? "true" : "false"}>
            {armedLabel}
          </span>
          <span className="pp-badge">短说明 tooltip:{tipLine}</span>
          <span className="pp-badge">RM {rm ? "生效:立即显隐(状态变化可见)" : "未生效:140ms 过渡"}</span>
          <p className="pp-status" role="status">上次关闭:{reason}</p>
          <div className="pp-vs" aria-label="tooltip 与 popover 划界对照 Tooltip vs popover boundary">
            <strong>同触发器两层 · Two layers, one trigger</strong>
            <dl>
              <dt className="vs-tip">tooltip</dt>
              <dd>hover/focus · 纯文本短句 · 移出即消 · 不承载必读信息</dd>
              <dt className="vs-pop">popover</dt>
              <dd>click/manual · 富内容 + 真实控件 · 点外/Esc 轻关闭(可禁) · 必读信息仍需页面载体</dd>
            </dl>
          </div>
        </div>
        </div>
        <div className="pp-controls" role="group" aria-label="演示控制 Demo controls">
          {(["hover", "click", "manual"] as TriggerMode[]).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={trigger === v}
              onClick={() => store.set("trigger", v)}
            >
              {v === "hover" ? "悬停 hover" : v === "click" ? "点击 click" : "命令 manual"}
            </button>
          ))}
          {(
            [
              ["on", "点外+Esc"],
              ["outside-click", "仅点外"],
              ["esc", "仅 Esc"],
            ] as Array<[LightDismiss, string]>
          ).map(([v, label]) => (
            <button
              key={v}
              type="button"
              aria-pressed={lightDismiss === v}
              onClick={() => store.set("lightDismiss", v)}
            >
              {label}
            </button>
          ))}
          {(
            [
              ["center", "触发器·中心"],
              ["corner-tl", "触发器·左上"],
              ["corner-br", "触发器·右下"],
            ] as Array<[AnchorSpot, string]>
          ).map(([v, label]) => (
            <button
              key={v}
              type="button"
              aria-pressed={anchorSpot === v}
              onClick={() => setAnchorSpot(v)}
            >
              {label}
            </button>
          ))}
          <button type="button" onClick={openPop}>
            open()
          </button>
          <button type="button" onClick={() => close("close() 命令")}>
            close()
          </button>
        </div>
        <p className="pp-hint">
          同一触发器:悬停出短说明(纯 CSS,popover 在场时退场),点击出富内容;翻转 = 主轴放不下换对侧 →
          侧轴越界换对齐 → 钳制;禁掉轻关闭即走向 popconfirm / teaching popover 形态(②-①-②),显式关闭钮成为唯一出口。
          <br />
          One trigger: hover shows the short note (pure CSS, retiring while the popover is open), click opens the rich card;
          flip = opposite side on main-axis overflow, then opposite alignment on cross-axis overflow, then clamp; disabling
          light dismiss walks into the popconfirm / teaching-popover shape (②-①-②), where the explicit close button is the only exit.
        </p>
      </div>
      <style>{css}</style>
    </DemoStage>
  );
}
