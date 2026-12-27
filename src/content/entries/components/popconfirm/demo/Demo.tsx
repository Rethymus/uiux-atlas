import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
}

type IconType = "warning" | "info" | "none";
type OkType = "danger" | "primary";
type ConfirmDisabled = "enabled" | "disabled";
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

/** antd 词形 → side×align(top/topLeft/topRight/bottom/bottomLeft/bottomRight/left/right) */
function parsePlacement(p: string): [Side, Align] {
  if (p === "top") return ["top", "center"];
  if (p === "topLeft") return ["top", "start"];
  if (p === "topRight") return ["top", "end"];
  if (p === "bottom") return ["bottom", "center"];
  if (p === "bottomLeft") return ["bottom", "start"];
  if (p === "bottomRight") return ["bottom", "end"];
  if (p === "left") return ["left", "center"];
  return ["right", "center"];
}

function opposite(side: Side): Side {
  return side === "top" ? "bottom" : side === "bottom" ? "top" : side === "left" ? "right" : "left";
}

const css = `
.pc-stage {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 16px;
}
/* 主行:场地 + 读数面板并排(V26:控件行 / 提示行各自占一行文档流,不再绝对定位叠印) */
.pc-main {
  display: flex;
  gap: 12px;
  flex: 1 1 auto;
  min-height: 0;
}
.pc-field {
  position: relative;
  flex: 1 1 300px;
  min-height: 0;
  border: 1px dashed color-mix(in srgb, currentColor 30%, transparent);
  border-radius: 14px;
  overflow: hidden;
  background: color-mix(in srgb, currentColor 4%, transparent);
}
.pc-anchor { position: absolute; z-index: 6; }
.pc-field[data-spot="center"] .pc-anchor { left: 50%; top: 62%; transform: translate(-50%, -50%); }
.pc-field[data-spot="corner-tl"] .pc-anchor { left: 18px; top: 18px; }
.pc-field[data-spot="corner-br"] .pc-anchor { right: 18px; bottom: 18px; }
.pc-trigger {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  padding: 10px 18px;
  border: 1px solid #d64545;
  border-radius: 12px;
  background: color-mix(in srgb, #d64545 12%, var(--bg-elev, #fff));
  color: light-dark(#a11a1a, #ff9a9a); /* 红字压在红色淡底上,按主题取墨(V25) */
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
.pc-trigger:hover { background: color-mix(in srgb, #d64545 22%, var(--bg-elev, #fff)); }
.pc-trigger:focus-visible { outline: 2px solid #d64545; outline-offset: 2px; }
.pc-trigger[aria-expanded="true"] {
  background: color-mix(in srgb, #d64545 26%, var(--bg-elev, #fff));
}
/* 被确认删除的条目卡片:划线 + 褪色 + 标签(确认动作的真实后果,当场可见) */
.pc-item {
  position: absolute;
  left: 50%;
  top: 12%; /* 18% → 12%:默认 top 气泡(约 133px 高)不再压住条目卡(V26) */
  transform: translateX(-50%);
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  padding: 10px 16px;
  border: 1px solid var(--border, #ccc);
  border-radius: 12px;
  background: var(--bg-elev, #fff);
  font-size: 13px;
  font-weight: 600;
  transition: opacity 140ms ease;
}
.pc-item[data-deleted="true"] { opacity: 0.55; }
.pc-item[data-deleted="true"] .pc-item-name { text-decoration: line-through; }
.pc-item-tag {
  display: none;
  padding: 2px 9px;
  border-radius: 999px;
  border: 1px solid #d64545;
  color: #d64545;
  font-size: 10.5px;
  font-weight: 600;
}
.pc-item[data-deleted="true"] .pc-item-tag { display: inline-block; }
/* 气泡本体:绝对定位 + JS 测量(top/left 由状态写入);问句 + 图标 + 双按钮 */
.pc-pop {
  position: absolute;
  z-index: 5;
  width: var(--pc-width, 220px);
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
.pc-pop[data-open="true"] {
  opacity: 1;
  visibility: visible;
  transform: none;
  pointer-events: auto;
}
.pc-pop-body {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 12px 14px 4px;
  font-size: 12.5px;
  line-height: 1.6;
}
.pc-icon {
  flex: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  line-height: 1;
  margin-top: 1px;
}
.pc-icon[data-kind="warning"] {
  border: 1.5px solid #d64545;
  color: #d64545;
}
.pc-icon[data-kind="info"] {
  border: 1.5px solid var(--accent, #6750a4);
  color: var(--accent, #6750a4);
}
.pc-pop-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 6px 14px 12px;
}
.pc-pop-actions button,
.pc-controls button {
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
.pc-pop-actions button:focus-visible,
.pc-controls button:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: 2px; }
.pc-pop-actions button:hover { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.pc-pop-actions .pc-ok[data-oktype="danger"] {
  background: #c93040; /* 站内浅色 danger token,白字 5.3:1;原 #d64545 4.37 (V25) */
  border-color: #c93040;
  color: #fff;
}
.pc-pop-actions .pc-ok[data-oktype="danger"]:hover {
  background: color-mix(in srgb, #d64545 84%, #000);
  border-color: color-mix(in srgb, #d64545 84%, #000);
  color: #fff;
}
.pc-pop-actions .pc-ok[data-oktype="primary"] {
  background: var(--accent, #6750a4);
  border-color: var(--accent, #6750a4);
  color: #fff;
}
.pc-pop-actions .pc-ok[data-oktype="primary"]:hover {
  background: color-mix(in srgb, var(--accent, #6750a4) 84%, #000);
  border-color: color-mix(in srgb, var(--accent, #6750a4) 84%, #000);
  color: #fff;
}
.pc-pop-actions .pc-ok:disabled {
  background: color-mix(in srgb, currentColor 12%, transparent);
  border-color: color-mix(in srgb, currentColor 24%, transparent);
  color: color-mix(in srgb, currentColor 44%, transparent);
  cursor: not-allowed;
}
.pc-arrow {
  position: absolute;
  width: 10px;
  height: 10px;
  background: var(--bg-elev, #fff);
  transform: rotate(45deg);
  z-index: -1;
}
.pc-panel {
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
.pc-badge {
  align-self: flex-start;
  padding: 1px 7px;
  border-radius: 999px;
  font-size: 10.5px;
  line-height: 1.35;
  font-weight: 600;
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
}
.pc-badge[data-ok="true"] { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.pc-badge[data-ok="false"] { border-color: #d64545; color: #d64545; }
.pc-status { margin: 0; min-height: 15px; font-size: 11px; color: var(--text-faint, #666); }
.pc-vs {
  border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  border-radius: 10px;
  padding: 6px 9px;
  font-size: 10.5px;
  line-height: 1.5;
}
.pc-vs strong { font-size: 10.5px; }
.pc-vs dl { margin: 3px 0 0; display: grid; grid-template-columns: 82px 1fr; gap: 1px 8px; }
.pc-vs dt { color: var(--text-faint, #666); }
.pc-vs dd { margin: 0; }
.pc-vs .vs-popover { color: var(--text-faint, #666); }
/* 危险词用主题 danger token:深色 #ff6165 对舞台 6.3:1;浅色舞台(--bg-elev)上 token
   仅 4.34:1,再单独加深(V26 探针 类3/类1L) */
.pc-vs .vs-pc { color: var(--danger, #d64545); font-weight: 600; }
:root[data-theme="light"] .pc-vs .vs-pc { color: #a8232f; }
/* 控件行:文档流自带一行(可换行),不再绝对定位压住读数芯片 */
.pc-controls {
  flex: none;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.pc-controls button[aria-pressed="true"] {
  background: color-mix(in srgb, var(--accent, #6750a4) 18%, transparent);
  border-color: var(--accent, #6750a4);
  color: var(--accent-strong, #4b74d8); /* 浅色主题 accent 对 18% 淡底仅 3.56:1,用加深档(V26) */
  font-weight: 600;
}
.pc-hint { margin: 0; flex: none; font-size: 10.5px; line-height: 1.45; opacity: 0.72; }
/* V27 窄屏档:舞台改文档流随内容长高(单栏档舞台只有 320 高:场地被压成一条、气泡放不下被场地裁掉、
   读数与提示被舞台裁掉);场地拿到整行宽度并保住桌面档的高度,气泡与条目卡的相对位置不变 */
@media (max-width: 900px) {
  .pc-stage { position: static; width: 100%; }
  .pc-main { flex: none; }
  .pc-field { min-height: 398px; }
}
/* 手机档:并排放不下(场地 300 + 读数 200)→ 读数面板挪到场地下方,舞台不留内边距给气泡 */
@media (max-width: 640px) {
  .pc-stage { padding: 0; }
  .pc-main { flex-direction: column; }
  .pc-panel { flex: none; min-width: 0; max-width: none; }
  .pc-pop { width: min(var(--pc-width, 220px), calc(100% - 16px)); }
}
@media (prefers-reduced-motion: reduce) {
  .pc-pop, .pc-item { transition: none; }
}
`;

/**
 * Popconfirm 演示:破坏性触发钮点开问句气泡(图标 + 问句 + 确认/取消双按钮),
 * 默认打开(demo 门禁:默认态可见可验)。②-①-② 持久档 = 轻关闭关闭:
 * 点外与 Esc 只计数、不关闭,出口只有确认/取消(受控 close() 命令另算显式命令)——
 * 确认执行真实动作(条目划入已删除态)+ 关,取消仅关;定位 = 与 popover 同一引擎
 * (JS 测量 + 8 方位 + 翻转防溢出,「请求 → 实际」进读数)。
 */
export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const readParams = () => ({
    iconType: store.get("iconType") as IconType,
    okType: store.get("okType") as OkType,
    confirmDisabled: store.get("confirmDisabled") as ConfirmDisabled,
    placement: store.get("placement") as string,
    offset: store.get("offset") as number,
    width: store.get("width") as number,
  });
  const [params, setParams] = useState(readParams);
  useEffect(() => {
    const unsubscribe = store.subscribe(() => setParams(readParams()));
    setParams(readParams());
    return unsubscribe;
  }, [store]);

  const { iconType, okType, confirmDisabled, placement, offset, width } = params;

  const fieldRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const popRef = useRef<HTMLDivElement>(null);

  const [open, setOpen] = useState(true); // 默认打开:问句/图标/双按钮/持久档读数在默认态即可见可验(demo 门禁参数可见性)
  const [deleted, setDeleted] = useState(false);
  const [anchorSpot, setAnchorSpot] = useState<AnchorSpot>("center");
  const [reason, setReason] = useState("默认打开 open by default");
  const [ignoredOutside, setIgnoredOutside] = useState(0);
  const [ignoredEsc, setIgnoredEsc] = useState(0);
  const [rm, setRm] = useState(false);

  // RM 生效状态如实标注(真实媒体查询;开合改立即显隐,状态变化仍是可见反馈)
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setRm(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const openPop = (why: string) => {
    setOpen(true);
    setReason(why);
  };
  const close = (why: string) => {
    setOpen((was) => (was ? false : was));
    setReason(why);
  };

  const onConfirm = () => {
    setDeleted(true); // 确认 = 执行真实动作:条目当场划入已删除态(不只是关气泡)
    close("确认 onConfirm:条目已删除");
  };
  const onCancel = () => {
    close("取消 onCancel:仅关闭,条目保留");
  };

  // ── 定位引擎:8 方位(antd 词形)+ 翻转防溢出(与 popover 同一教学引擎) ──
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

  // 打开状态与定位输入(方位/间隙/宽度/锚点)变化即重算;useLayoutEffect 避免错位帧;
  // RM 下全局 0.01ms 过渡会让锚点位移处于过渡中,双 rAF 后重测一次兜底(与 popover 同款)。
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

  // ── ②-①-② 持久档:点外与 Esc 不是出口——只计数,不关闭(与 popover 的对照实验) ──
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node | null;
      if (t && (popRef.current?.contains(t) || anchorRef.current?.contains(t))) return;
      setIgnoredOutside((n) => n + 1);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIgnoredEsc((n) => n + 1);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // 触发器:关 → 开;开 → 不切换(持久档只认显式动作,与 popover 的 toggle 划界)
  const onTriggerClick = () => {
    if (open) {
      setReason("触发器再点:持久档不切换(出口只有确认/取消)");
      return;
    }
    openPop("触发器点击 trigger click");
  };

  // 箭头:贴在气泡的触发器朝向边(opposite(side)),随对齐档滑动、钳制在气泡边缘内
  const arrowStyle: CSSProperties | null = (() => {
    if (!pos) return null;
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

  const confirmOff = confirmDisabled === "disabled";
  const exitLabel = confirmOff
    ? "出口:取消(唯一)· 确认已禁用"
    : "出口:确认 ✓ · 取消 ✓";

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="pc-stage">
        <div className="pc-main">
        <div className="pc-field" data-spot={anchorSpot} ref={fieldRef}>
          <div className="pc-item" data-deleted={deleted ? "true" : "false"}>
            <span className="pc-item-name">条目 07 · Item 07</span>
            <span className="pc-item-tag">已删除 Deleted</span>
          </div>
          <span className="pc-anchor" ref={anchorRef}>
            <button
              type="button"
              className="pc-trigger"
              aria-haspopup="dialog"
              aria-expanded={open}
              onClick={onTriggerClick}
            >
              删除条目 Delete
            </button>
          </span>
          <div
            className="pc-pop"
            ref={popRef}
            data-open={open ? "true" : "false"}
            role="dialog"
            aria-modal="false"
            aria-labelledby="pc-q"
            style={pos ? { top: pos.top, left: pos.left } : undefined}
          >
            <div className="pc-pop-body">
              {iconType !== "none" && (
                <span className="pc-icon" data-kind={iconType} aria-hidden="true">
                  {iconType === "warning" ? "!" : "i"}
                </span>
              )}
              <span id="pc-q">确定删除这条内容吗?Delete this item?</span>
            </div>
            <div className="pc-pop-actions">
              <button type="button" onClick={onCancel}>
                取消 Cancel
              </button>
              <button
                type="button"
                className="pc-ok"
                data-oktype={okType}
                disabled={confirmOff}
                onClick={onConfirm}
              >
                确认删除 Delete
              </button>
            </div>
            {arrowStyle && <span className="pc-arrow" aria-hidden="true" style={arrowStyle} />}
          </div>
        </div>
        <div className="pc-panel" role="group" aria-label="读数条 Readouts">
          <span className="pc-badge" data-ok={open ? "true" : undefined}>
            {open ? "气泡打开 open" : "气泡关闭 closed"}
            {deleted ? " · 条目已删除 deleted" : " · 条目保留 intact"}
          </span>
          <span className="pc-badge" data-ok={pos ? String(pos.inBounds) : undefined}>
            {pos
              ? `方位 ${placement} → 实际 ${pos.side}-${pos.align}${pos.flipSide ? " · flip 主轴" : ""}${pos.flipAlign ? " · flip 侧轴" : ""}${pos.clamped ? " · 钳制" : ""} · offset=${offset}px`
              : "方位判定待打开后采样…"}
          </span>
          <span className="pc-badge" data-ok={pos ? String(pos.inBounds) : undefined}>
            {pos && pos.inBounds
              ? `实际位置在容器界内 ✓ top ${pos.top.toFixed(0)}px · left ${pos.left.toFixed(0)}px · ${pos.w}×${pos.h}`
              : pos
                ? "实际位置越界 ✗"
                : "坐标待采样…"}
          </span>
          <span className="pc-badge" data-ok={confirmOff ? "false" : undefined}>
            {exitLabel}
          </span>
          <span className="pc-badge" data-ok={ignoredOutside + ignoredEsc > 0 ? "false" : undefined}>
            点外 ×{ignoredOutside} · Esc ×{ignoredEsc} 已忽略(②-①-② 持久档)
          </span>
          <span className="pc-badge">RM {rm ? "生效:立即显隐(状态变化可见)" : "未生效:140ms 过渡"}</span>
          <p className="pc-status" role="status">上次动作:{reason}</p>
          <div className="pc-vs" aria-label="popover 与 popconfirm 划界对照 Popover vs popconfirm boundary">
            <strong>同轴两格 · O3 一轴之隔 · One axis apart</strong>
            <dl>
              <dt className="vs-popover">popover ②-①-①</dt>
              <dd>点外/Esc 轻关闭 · 富内容无按钮组 · 暂驻档</dd>
              <dt className="vs-pc">popconfirm ②-①-②</dt>
              <dd>确认/取消显式动作关闭 · 问句 + 双按钮 · 持久档「必须有显式出口」</dd>
            </dl>
          </div>
        </div>
        </div>
        <div className="pc-controls" role="group" aria-label="演示控制 Demo controls">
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
          <button type="button" onClick={() => openPop("open() 命令(受控通道)")}>
            open()
          </button>
          <button type="button" onClick={() => close("close() 命令(显式命令)")}>
            close()
          </button>
          <button type="button" onClick={() => setDeleted(false)}>
            恢复条目 Reset
          </button>
        </div>
        <p className="pc-hint">
          气泡默认打开;点外与 Esc 只计数不关闭——出口只有确认/取消(确认被禁时只剩取消)。
          点确认:条目当场划入已删除态 + 关;点取消:仅关、条目保留;触发器再点不切换(与 popover 的 toggle 划界)。
          翻转 = 主轴放不下换对侧 → 侧轴越界换对齐 → 钳制;把触发器挪到左上角看 top → bottom 当场翻转。
          <br />
          The bubble is open by default; outside clicks and Esc are counted, not honored — the only exits are
          confirm/cancel (cancel alone once confirm is disabled). Confirm crosses the item into a deleted state and
          closes; cancel merely closes and keeps the item; re-clicking the trigger does not toggle (the boundary
          against popover). Flip = opposite side on main-axis overflow, then opposite alignment, then clamp — park the
          trigger top-left to watch top → bottom flip on the spot.
        </p>
      </div>
      <style>{css}</style>
    </DemoStage>
  );
}
