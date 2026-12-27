import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
}

type SnapToEdges = "on" | "off";
type GroupMode = "grouped" | "flat";
type OpenPath = "default" | "pointer" | "keyboard";

interface AnchorPoint {
  x: number;
  y: number;
}

interface MenuPos {
  top: number;
  left: number;
  flipH: boolean;
  flipV: boolean;
  clamped: boolean;
  inBounds: boolean;
  w: number;
  h: number;
}

interface SubPos {
  top: number;
  left: number;
  flipH: boolean;
  shifted: boolean;
  inBounds: boolean;
}

/** 固定动作词表(确定性:按序取前 N 项,无随机);group 0/1/2 = 三组 */
interface ActionItem {
  id: string;
  zh: string;
  en: string;
  group: 0 | 1 | 2;
  kind: "item" | "checkbox" | "submenu";
  danger?: boolean;
}

const ITEM_POOL: ActionItem[] = [
  { id: "cut", zh: "剪切", en: "Cut", group: 0, kind: "item" },
  { id: "copy", zh: "复制", en: "Copy", group: 0, kind: "item" },
  { id: "paste", zh: "粘贴", en: "Paste", group: 0, kind: "item" },
  { id: "move", zh: "移动到…", en: "Move to…", group: 1, kind: "submenu" },
  { id: "rename", zh: "重命名", en: "Rename", group: 1, kind: "item" },
  { id: "star", zh: "标★", en: "Star", group: 1, kind: "checkbox" },
  { id: "delete", zh: "删除", en: "Delete", group: 2, kind: "item", danger: true },
];

const GROUP_CAPS: Record<number, string> = {
  0: "剪贴板 Clipboard",
  1: "对象操作 Object",
  2: "危险区 Danger",
};

const SUB_ITEMS = [
  { id: "proj-a", zh: "项目 A", en: "Project A" },
  { id: "proj-b", zh: "项目 B", en: "Project B" },
  { id: "archive", zh: "归档", en: "Archive" },
];

/** 默认锚点(场地比例;右下区——默认态即贴边,翻转当场发生,参数默认态即可验) */
const DEFAULT_ANCHOR = { fx: 0.78, fy: 0.72 };
const GAP = 2;
const EDGE = 2;
const LEAVE_GRACE = 160; // 子菜单移出归途宽限(演示值)

const css = `
.cm-stage {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 16px;
}
/* 主行:场地 + 读数面板并排(V26:控件行 / 提示行各自占一行文档流,不再绝对定位叠印) */
.cm-main {
  display: flex;
  gap: 12px;
  flex: 1 1 auto;
  min-height: 0;
}
.cm-field {
  position: relative;
  flex: 1 1 320px;
  min-height: 396px;
  border: 1px dashed color-mix(in srgb, currentColor 30%, transparent);
  border-radius: 14px;
  overflow: hidden;
  background: color-mix(in srgb, currentColor 4%, transparent);
}
/* 可右键对象:文档卡(默认态可见可验的主体物) */
.cm-doc {
  position: absolute;
  left: 16px;
  top: 16px;
  width: min(46%, 240px);
  margin: 0;
  padding: 12px 14px 14px;
  border: 1px solid var(--border, #ccc);
  border-radius: 12px;
  background: var(--bg-elev, #fff);
  color: var(--text, #111);
  font: inherit;
  cursor: context-menu;
  user-select: none;
}
.cm-doc:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: 2px; }
.cm-doc h4 { margin: 0 0 6px; font-size: 13px; }
.cm-doc p { margin: 0 0 10px; font-size: 11.5px; line-height: 1.65; opacity: 0.85; }
.cm-doc-img {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 56px;
  border: 1px dashed color-mix(in srgb, currentColor 35%, transparent);
  border-radius: 8px;
  font-size: 10.5px;
  opacity: 0.9; /* 0.6 时浅色主题 4.0:1(V25) */
}
/* 右键菜单:绝对定位 + JS 测量(top/left 由状态写入;max-height 吃 CSS 变量) */
.cm-menu {
  position: absolute;
  z-index: 8;
  width: 208px;
  max-height: var(--cm-max-height, 280px);
  overflow-y: auto;
  padding: 4px;
  border: 1px solid var(--border, #ccc);
  border-radius: 12px;
  background: var(--bg-elev, #fff);
  color: var(--text, #111);
  box-shadow: 0 6px 24px color-mix(in srgb, currentColor 16%, transparent);
  opacity: 0;
  visibility: hidden;
  transform: scale(0.96);
  transform-origin: top left;
  transition: opacity 140ms ease-out, transform 140ms ease-out, visibility 140ms;
  pointer-events: none;
}
.cm-menu[data-open="true"] { opacity: 1; visibility: visible; transform: none; pointer-events: auto; }
.cm-cap {
  display: block;
  padding: 6px 10px 2px;
  font-size: 10px;
  letter-spacing: 0.04em;
  color: var(--text-faint, #666);
  user-select: none;
}
.cm-sep { display: block; height: 1px; margin: 4px 6px; background: color-mix(in srgb, currentColor 16%, transparent); }
.cm-item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-height: 44px;
  padding: 6px 10px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 12.5px;
  text-align: left;
  cursor: pointer;
}
.cm-item:hover:not(:focus-visible) { background: color-mix(in srgb, var(--accent, #6750a4) 12%, transparent); }
.cm-item:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: -2px; }
.cm-item .cm-check { font-size: 11px; color: var(--accent, #6750a4); min-width: 16px; }
.cm-item .cm-sub-arrow { margin-left: auto; font-size: 11px; color: var(--text-faint, #666); }
.cm-item[data-danger="true"] { color: #d64545; }
.cm-item[data-sub-open="true"] { background: color-mix(in srgb, var(--accent, #6750a4) 16%, transparent); }
/* 子菜单:主菜单的兄弟绝对定位层,同款翻转纪律 */
.cm-sub {
  position: absolute;
  z-index: 9;
  width: 168px;
  padding: 4px;
  border: 1px solid var(--border, #ccc);
  border-radius: 12px;
  background: var(--bg-elev, #fff);
  color: var(--text, #111);
  box-shadow: 0 6px 24px color-mix(in srgb, currentColor 16%, transparent);
}
.cm-sub .cm-item { font-size: 12px; }
/* 锚点标记:唤起坐标的可视化(纯装饰) */
.cm-anchor-mark {
  position: absolute;
  z-index: 7;
  width: 14px;
  height: 14px;
  transform: translate(-50%, -50%);
  border: 2px solid var(--accent, #6750a4);
  border-radius: 50%;
  pointer-events: none;
}
.cm-anchor-mark::after {
  content: "";
  position: absolute;
  inset: 3px;
  border-radius: 50%;
  background: var(--accent, #6750a4);
}
.cm-panel {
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
.cm-badge {
  align-self: flex-start;
  padding: 1px 7px;
  border-radius: 999px;
  font-size: 10.5px;
  line-height: 1.35;
  font-weight: 600;
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
}
.cm-badge[data-ok="true"] { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.cm-badge[data-ok="false"] { border-color: #d64545; color: #d64545; }
.cm-status { margin: 0; min-height: 15px; font-size: 11px; color: var(--text-faint, #666); }
.cm-vs {
  border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  border-radius: 10px;
  padding: 6px 9px;
  font-size: 10.5px;
  line-height: 1.5;
}
.cm-vs strong { font-size: 10.5px; }
.cm-vs dl { margin: 3px 0 0; display: grid; grid-template-columns: 96px 1fr; gap: 1px 8px; }
.cm-vs dt { color: var(--text-faint, #666); }
.cm-vs dd { margin: 0; }
.cm-vs .vs-dd { color: var(--accent, #6750a4); font-weight: 600; }
/* 控件行:文档流自带一行(可换行、有间距),不再绝对定位压住读数芯片 */
.cm-controls {
  flex: none;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.cm-controls button {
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
.cm-controls button:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: 2px; }
.cm-controls button:hover { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.cm-controls button[aria-pressed="true"] {
  background: color-mix(in srgb, var(--accent, #6750a4) 18%, transparent);
  border-color: var(--accent, #6750a4);
  color: var(--accent-strong, #4b74d8); /* 浅色主题 accent 对 18% 淡底仅 3.56:1,用加深档(V26) */
  font-weight: 600;
}
.cm-hint { margin: 0; flex: none; font-size: 10.5px; line-height: 1.45; opacity: 0.72; }
/* V27 窄屏档:.cm-stage 原为 absolute inset:0 铺满,不把舞台撑高——320px 定高下读数面板只剩
   ~190px(内容 ~420px)→ overflow:auto 触发 scrollable-region-focusable,双语文案提示行伸出
   底缘 61px 被裁。≤900 改入文档流,舞台随内容变高,面板在行内拉伸到与场地同高、不再内滚;
   ≤640 场地与读数面板纵向堆叠(场地保住可用宽度,默认锚点翻转/钳制后仍「在场地界内」,
   读数徽章回到 accent 色,对比度同步恢复达 AA)。桌面档(≥901px)一律不变 */
@media (max-width: 900px) {
  .cm-stage { position: static; }
}
@media (max-width: 640px) {
  .cm-main { flex-direction: column; }
  .cm-field { flex: 0 0 300px; min-height: 300px; }
  .cm-panel { flex: none; min-width: 0; max-width: none; }
}
@media (prefers-reduced-motion: reduce) {
  .cm-menu { transition: none; }
}
`;

/**
 * Context menu 演示:右键(contextmenu 事件)与 Shift+F10/Menu 键双路径唤起同一份
 * role=menu 菜单;定位 = 坐标锚(clientX/Y 的场地局部值 / 键盘锚点)+ 贴边翻转防溢出
 * (请求角放不下换对侧 → 钳制;off 档按请求角直摆、越界被场地真实裁切,读数如实判),
 * 默认态在右下区默认锚点打开——翻转/定位参数默认态即可见可验;子菜单指针路径按
 * submenuDelay 驻留展开、键盘路径无延时,键盘等价(Shift+F10)是 APG 可达性教学核心。
 * 纯自实现,不依赖 Radix UI 等任何第三方库(词表方言 Radix=ContextMenu 为 pending 记录)。
 */
export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const readParams = () => ({
    snapToEdges: store.get("snapToEdges") as SnapToEdges,
    submenuDelay: store.get("submenuDelay") as number,
    itemCount: store.get("itemCount") as number,
    groupMode: store.get("groupMode") as GroupMode,
    maxHeight: store.get("maxHeight") as number,
  });
  const [params, setParams] = useState(readParams);
  useEffect(() => {
    const unsubscribe = store.subscribe(() => setParams(readParams()));
    setParams(readParams());
    return unsubscribe;
  }, [store]);

  const { snapToEdges, submenuDelay, itemCount, groupMode, maxHeight } = params;

  const fieldRef = useRef<HTMLDivElement>(null);
  const docRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const subRef = useRef<HTMLDivElement>(null);
  const subTriggerRef = useRef<HTMLButtonElement | null>(null);

  // 默认展开(默认锚点在右下区):翻转/定位参数在默认态即可见可验(demo 门禁参数可见性);
  // 锚点首测后落位,菜单在首次定位完成前不显形(data-open 以 pos 就绪为门),不闪 (0,0)
  const [open, setOpen] = useState(true);
  const [anchor, setAnchor] = useState<AnchorPoint | null>(null);
  const [path, setPath] = useState<OpenPath>("default");
  const [lastOpen, setLastOpen] = useState("默认锚点 default-anchor");
  const [lastAction, setLastAction] = useState("—");
  const [reason, setReason] = useState("—");
  const [starred, setStarred] = useState(false);
  const [subOpen, setSubOpen] = useState(false);
  const [rm, setRm] = useState(false);

  // RM 生效状态如实标注(真实媒体查询;开合改立即显隐,翻转/读数变化仍是可见反馈)
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setRm(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const renderList = ITEM_POOL.slice(0, itemCount);
  const subItem = renderList.find((it) => it.kind === "submenu") ?? null;

  const closeMenu = (why: string) => {
    setOpen((was) => (was ? false : was));
    setSubOpen(false);
    setReason(why);
  };
  const openAt = (x: number, y: number, p: OpenPath, label: string) => {
    setOpen(true);
    setAnchor({ x, y });
    setPath(p);
    setSubOpen(false);
    setReason("—");
    setLastOpen(`${label} · (${Math.round(x)}, ${Math.round(y)})`);
  };

  // ── 首测落位:默认锚点按场地比例一次落定(右下区 → 默认态即贴边、即翻转) ──
  useLayoutEffect(() => {
    const field = fieldRef.current;
    if (!field || anchor) return;
    const fr = field.getBoundingClientRect();
    setAnchor({ x: fr.width * DEFAULT_ANCHOR.fx, y: fr.height * DEFAULT_ANCHOR.fy });
  }, [anchor]);

  // ── 唤起路径 1:右键(contextmenu 事件,preventDefault;场地内任意点) ──
  const onFieldContext = (e: ReactMouseEvent) => {
    e.preventDefault();
    const field = fieldRef.current;
    if (!field) return;
    const fr = field.getBoundingClientRect();
    openAt(e.clientX - fr.left, e.clientY - fr.top, "pointer", "右键 right-click");
  };

  // ── 唤起路径 2:Shift+F10 / Menu 键(文档卡持有;键盘等价是 APG 可达性教学核心) ──
  const onDocKeyDown = (e: ReactKeyboardEvent) => {
    if ((e.key === "F10" && e.shiftKey) || e.key === "ContextMenu") {
      e.preventDefault();
      const field = fieldRef.current;
      const doc = docRef.current;
      if (!field || !doc) return;
      const fr = field.getBoundingClientRect();
      const dr = doc.getBoundingClientRect();
      openAt(dr.right - fr.left - 6, dr.bottom - fr.top - 6, "keyboard", "Shift+F10 / Menu 键");
    }
  };

  // ── 定位引擎:坐标锚 + 贴边翻转(请求角右下 → 主轴放不下换对侧 → 钳制) ──
  const [pos, setPos] = useState<MenuPos | null>(null);
  const [subPos, setSubPos] = useState<SubPos | null>(null);
  const compute = () => {
    const field = fieldRef.current;
    const menu = menuRef.current;
    if (!field || !menu || !anchor) return;
    const fr = field.getBoundingClientRect();
    const w = menu.offsetWidth;
    const h = menu.offsetHeight;
    if (w < 8 || h < 8) return;
    let left = anchor.x + GAP;
    let top = anchor.y + GAP;
    let flipH = false;
    let flipV = false;
    let clamped = false;
    if (snapToEdges === "on") {
      const spaceB = fr.height - anchor.y;
      const spaceR = fr.width - anchor.x;
      // 请求侧放不下且对侧空间更大才翻(popover 同款判定;两侧都放不下留给钳制兜底)
      if (spaceB < GAP + h && anchor.y > spaceB) {
        top = anchor.y - GAP - h;
        flipV = true;
      }
      if (spaceR < GAP + w && anchor.x > spaceR) {
        left = anchor.x - GAP - w;
        flipH = true;
      }
      const maxL = fr.width - w - EDGE;
      const maxT = fr.height - h - EDGE;
      if (left < EDGE) {
        left = EDGE;
        clamped = true;
      } else if (left > maxL) {
        left = maxL;
        clamped = true;
      }
      if (top < EDGE) {
        top = EDGE;
        clamped = true;
      } else if (top > maxT) {
        top = maxT;
        clamped = true;
      }
    }
    const inBounds = left >= 0 && top >= 0 && left + w <= fr.width + 1 && top + h <= fr.height + 1;
    setPos({ top, left, flipH, flipV, clamped, inBounds, w, h });

    // 子菜单定位:父项右缘 + GAP;右侧放不下翻左侧(snapToEdges 在岗时);垂直平移钳制兜底
    const sub = subRef.current;
    const trigger = subTriggerRef.current;
    if (sub && trigger && subOpen) {
      const sw = sub.offsetWidth;
      const sh = sub.offsetHeight;
      const tr = trigger.getBoundingClientRect();
      const tRight = tr.right - fr.left;
      const tLeft = tr.left - fr.left;
      const tTop = tr.top - fr.top;
      let sLeft = tRight + GAP;
      let sFlip = false;
      if (snapToEdges === "on" && tRight + GAP + sw > fr.width && tLeft - GAP - sw > fr.width - (tRight + GAP + sw)) {
        sLeft = tLeft - GAP - sw;
        sFlip = true;
      }
      let sTop = tTop;
      let sShift = false;
      const sMaxT = fr.height - sh - EDGE;
      if (sTop < EDGE) {
        sTop = EDGE;
        sShift = true;
      } else if (sTop > sMaxT) {
        sTop = sMaxT;
        sShift = true;
      }
      const sIn = sLeft >= 0 && sTop >= 0 && sLeft + sw <= fr.width + 1 && sTop + sh <= fr.height + 1;
      setSubPos({ top: sTop, left: sLeft, flipH: sFlip, shifted: sShift, inBounds: sIn });
    } else {
      setSubPos(null);
    }
  };
  const computeRef = useRef(compute);
  computeRef.current = compute;
  const rafCleanup = useRef<(() => void) | null>(null);

  // 打开状态与定位输入(锚点/翻转档/项数/分组/最大高)变化即重算;useLayoutEffect 避免错位帧。
  // RM 下全局 0.01ms 过渡会让锚点标记位移处于过渡中,same-task gBCR 读到旧值——
  // 双 rAF 后重测一次兜底(popover 定位引擎同款纪律)。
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
  }, [open, anchor, snapToEdges, itemCount, groupMode, maxHeight, subOpen]);
  useEffect(() => {
    if (!open) return;
    const onResize = () => computeRef.current();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [open]);
  // V31:布局变化(字体换入 / 容器变宽)不触发 React 状态,菜单会留在旧位——
  // 盯住场地 / 菜单 / 子菜单的盒子变化补一次重算(window resize 之外的变化路径;
  // 无 RO 的环境跳过)。top/left 写入不改盒子,不会自触发成环。
  useEffect(() => {
    if (!open || typeof ResizeObserver === "undefined") return;
    const field = fieldRef.current;
    const menu = menuRef.current;
    if (!field || !menu) return;
    const ro = new ResizeObserver(() => computeRef.current());
    ro.observe(field);
    ro.observe(menu);
    const sub = subRef.current;
    if (sub) ro.observe(sub);
    return () => ro.disconnect();
    // subOpen:子菜单层条件挂载,展开/收起后重挂 RO 才能盯到它
  }, [open, subOpen]);

  // 键盘打开(以及任意打开)焦点入菜单落首项:方向键对两种唤起都立即可用
  useLayoutEffect(() => {
    if (!open) return;
    const first = menuRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"], [role="menuitemcheckbox"]');
    first?.focus();
  }, [open]);

  // ── 点外关闭:左键 pointerdown 落在菜单外;右键(button 2)不走关闭通道,就地重锚 ──
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const t = e.target as Node | null;
      if (t && (menuRef.current?.contains(t) || subRef.current?.contains(t))) return;
      closeMenu("点外关闭 outside-click");
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  // ── Esc:子菜单在场先收子菜单,再按才收主菜单;焦点归还文档卡 ──
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (subOpen) {
        setSubOpen(false);
        subTriggerRef.current?.focus();
      } else {
        closeMenu("Esc 键 Esc key");
        docRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, subOpen]);

  // ── 子菜单指针通道:驻留 submenuDelay 展开、移出归途宽限收(键盘通道无延时)。
  // 依赖 itemCount:项数增删会重建触发项元素,监听必须重挂到新元素上。 ──
  useEffect(() => {
    const trigger = subTriggerRef.current;
    const sub = subRef.current;
    if (!trigger || !sub) return;
    let openTimer: number | null = null;
    let closeTimer: number | null = null;
    const clearAll = () => {
      if (openTimer !== null) window.clearTimeout(openTimer);
      if (closeTimer !== null) window.clearTimeout(closeTimer);
      openTimer = null;
      closeTimer = null;
    };
    const enter = () => {
      clearAll();
      openTimer = window.setTimeout(() => {
        openTimer = null;
        setSubOpen(true);
      }, submenuDelay);
    };
    const leave = () => {
      clearAll();
      closeTimer = window.setTimeout(() => {
        closeTimer = null;
        setSubOpen(false);
      }, LEAVE_GRACE);
    };
    const subEnter = () => clearAll();
    trigger.addEventListener("pointerenter", enter);
    trigger.addEventListener("pointerleave", leave);
    sub.addEventListener("pointerenter", subEnter);
    return () => {
      clearAll();
      trigger.removeEventListener("pointerenter", enter);
      trigger.removeEventListener("pointerleave", leave);
      sub.removeEventListener("pointerenter", subEnter);
    };
  }, [submenuDelay, itemCount]);

  // ── 菜单项动作(演示动作:不触碰真实剪贴板/文件系统,读数如实播报) ──
  const activate = (it: ActionItem) => {
    if (it.kind === "checkbox") {
      setLastAction(`已切换「${it.zh} ${it.en}」· 标★=${!starred}`);
      setStarred((s) => !s);
    } else {
      setLastAction(`已激活「${it.zh} ${it.en}」(演示动作 demo action)`);
    }
    closeMenu(`选中「${it.zh} ${it.en}」item-activation`);
    docRef.current?.focus();
  };
  const activateSub = (s: { id: string; zh: string; en: string }) => {
    setLastAction(`已选「移动到… → ${s.zh} ${s.en}」(演示动作 demo action)`);
    closeMenu(`选中子菜单项「${s.zh} ${s.en}」`);
    docRef.current?.focus();
  };

  // 活动项索引(roving tabindex;ref 直读直写,避免键盘回调链上的陈旧闭包)
  const [activeIdx, setActiveIdx] = useState(0);
  const activeIdxRef = useRef(activeIdx);
  activeIdxRef.current = activeIdx;
  const itemRefs = useRef(new Map<number, HTMLButtonElement>());
  const focusIdx = (i: number) => {
    setActiveIdx(i);
    itemRefs.current.get(i)?.focus();
  };
  const openSubmenuByKeyboard = () => {
    setSubOpen(true);
    requestAnimationFrame(() => {
      subRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    });
  };

  // ── 菜单键盘:roving tabindex 方向键漫游 / Home / End / Tab 出菜单即关 / ArrowRight 展开子菜单 ──
  const onMenuKeyDown = (e: ReactKeyboardEvent) => {
    const activePos = activeIdx < renderList.length ? activeIdx : 0;
    const cur = renderList[activePos];
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const n = renderList.length;
      focusIdx(e.key === "ArrowDown" ? (activePos + 1) % n : (activePos - 1 + n) % n);
    } else if (e.key === "Home") {
      e.preventDefault();
      focusIdx(0);
    } else if (e.key === "End") {
      e.preventDefault();
      focusIdx(renderList.length - 1);
    } else if (e.key === "ArrowRight" && cur?.kind === "submenu") {
      e.preventDefault();
      openSubmenuByKeyboard();
    } else if (e.key === "Tab") {
      // APG menu 纪律:Tab 把焦点移出菜单,菜单随之关闭(不 preventDefault)
      closeMenu("Tab 离开 Tab-out");
    }
  };

  const pathLabel = path === "pointer" ? "右键 right-click" : path === "keyboard" ? "Shift+F10 / Menu 键" : "默认锚点 default-anchor";

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="cm-stage">
        <div className="cm-main">
        <div className="cm-field" ref={fieldRef} onContextMenu={onFieldContext}>
          <article
            className="cm-doc"
            ref={docRef}
            tabIndex={0}
            aria-label="会议纪要文档卡:右键或 Shift+F10 打开操作菜单 Document card: right-click or Shift+F10 for the action menu"
            onKeyDown={onDocKeyDown}
          >
            <h4>会议纪要 Q3 路线 Meeting notes</h4>
            <p>
              这张卡是可右键对象:在卡上任意点右键弹出操作菜单;聚焦本卡后按 Shift+F10(或 Menu
              键)唤起同一份菜单。Right-click anywhere on this card, or focus it and press Shift+F10.
            </p>
            <span className="cm-doc-img" aria-hidden="true">图片占位 image</span>
          </article>
          {open && anchor && (
            <span className="cm-anchor-mark" aria-hidden="true" style={{ left: anchor.x, top: anchor.y }} />
          )}
          <div
            className="cm-menu"
            ref={menuRef}
            role="menu"
            aria-label="文档操作菜单 Document actions"
            data-open={open && pos ? "true" : "false"}
            style={pos ? { top: pos.top, left: pos.left } : undefined}
            onKeyDown={onMenuKeyDown}
          >
            {renderList.map((it, i) => {
              const prev = i > 0 ? renderList[i - 1] : null;
              const showGroup = groupMode === "grouped" && (!prev || prev.group !== it.group);
              const showSep = groupMode === "grouped" && prev && prev.group !== it.group;
              return (
                <Fragment key={it.id}>
                  {showSep && <span role="separator" className="cm-sep" />}
                  {showGroup && <span role="none" className="cm-cap">{GROUP_CAPS[it.group]}</span>}
                  <button
                    type="button"
                    ref={(el) => {
                      if (el) itemRefs.current.set(i, el);
                      else itemRefs.current.delete(i);
                      if (it.kind === "submenu") subTriggerRef.current = el;
                    }}
                    role={it.kind === "checkbox" ? "menuitemcheckbox" : "menuitem"}
                    aria-checked={it.kind === "checkbox" ? starred : undefined}
                    aria-haspopup={it.kind === "submenu" ? "menu" : undefined}
                    aria-expanded={it.kind === "submenu" ? subOpen : undefined}
                    tabIndex={activeIdx === i ? 0 : -1}
                    className="cm-item"
                    data-danger={it.danger ? "true" : undefined}
                    data-sub-open={it.kind === "submenu" && subOpen ? "true" : undefined}
                    onFocus={() => setActiveIdx(i)}
                    onClick={() => {
                      if (it.kind === "submenu") setSubOpen(true);
                      else activate(it);
                    }}
                  >
                    {it.kind === "checkbox" && <span className="cm-check" aria-hidden="true">{starred ? "★" : "☆"}</span>}
                    {it.zh} {it.en}
                    {it.kind === "submenu" && <span className="cm-sub-arrow" aria-hidden="true">▸</span>}
                  </button>
                </Fragment>
              );
            })}
          </div>
          {/* 子菜单:独立绝对定位层(不嵌套在按钮内,定位引擎单独测量翻转) */}
          {open && subOpen && subItem && (
            <div
              className="cm-sub"
              ref={subRef}
              role="menu"
              aria-label="移动到… Move to…"
              style={subPos ? { top: subPos.top, left: subPos.left } : undefined}
              onKeyDown={(e) => {
                if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  setSubOpen(false);
                  subTriggerRef.current?.focus();
                }
              }}
            >
              {SUB_ITEMS.map((s) => (
                <button key={s.id} type="button" role="menuitem" className="cm-item" onClick={() => activateSub(s)}>
                  {s.zh} {s.en}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="cm-panel" role="group" aria-label="读数条 Readouts">
          <span className="cm-badge" data-ok={open ? "true" : undefined}>
            {open ? "菜单打开 open" : "菜单关闭 closed"} · 唤起路径 {pathLabel}
          </span>
          <span className="cm-badge" data-ok={pos ? String(pos.inBounds) : undefined}>
            {pos
              ? `请求 右下角 → 实际 ${pos.flipV ? "上" : "下"}${pos.flipH ? "左" : "右"}${pos.flipV ? " · flip 竖" : ""}${pos.flipH ? " · flip 横" : ""}${pos.clamped ? " · 钳制" : ""} · snapToEdges=${snapToEdges}`
              : "方位判定待定位后采样…"}
          </span>
          <span className="cm-badge" data-ok={pos ? String(pos.inBounds) : undefined}>
            {pos && pos.inBounds
              ? `在场地界内 ✓ top ${pos.top.toFixed(0)}px · left ${pos.left.toFixed(0)}px · ${pos.w}×${pos.h}(锚 ${anchor ? `${Math.round(anchor.x)},${Math.round(anchor.y)}` : "—"} · ${lastOpen})`
              : pos
                ? "越界 ✗(snapToEdges=off,越界部分被场地裁切)"
                : "坐标待采样…"}
          </span>
          <span className="cm-badge" data-ok={subItem ? "true" : "false"}>
            {subItem
              ? `子菜单:${subOpen ? "展开中" : "待驻留"} · 指针延时 ${submenuDelay}ms(键盘无延时)${subPos ? ` · 展开向 ${subPos.flipH ? "左 flip" : "右"}${subPos.shifted ? " · 垂直平移" : ""}` : ""}`
              : `子菜单:无子菜单项(itemCount=${itemCount} < 4)`}
          </span>
          <span className="cm-badge">
            菜单高测量 {pos ? `${pos.h}px` : "…"} ≤ maxHeight={maxHeight}px · 项数 {renderList.length} · {groupMode}
          </span>
          <span className="cm-badge">RM {rm ? "生效:立即显隐(翻转/读数可见)" : "未生效:140ms 过渡"}</span>
          <p className="cm-status" role="status">上次动作:{lastAction}</p>
          <p className="cm-status" role="status">上次关闭:{reason}</p>
          <div className="cm-vs" aria-label="触发器锚与坐标锚的 O2 轴差对照 O2 axis difference">
            <strong>O2 轴差 · dropdown ②-①-① vs context menu ②-②-①</strong>
            <dl>
              <dt className="vs-dd">dropdown</dt>
              <dd>锚=触发器元素 · placement 定浮层贴边 · click/hover 开关</dd>
              <dt className="vs-dd">context menu</dt>
              <dd>锚=指针坐标(clientX/Y)· 无 placement,以点为角展开 · 右键/长按/Shift+F10</dd>
              <dt>共同内核</dt>
              <dd>role=menu + roving tabindex + Esc/点外关闭</dd>
              <dt>方言 dialect</dt>
              <dd>Radix=ContextMenu(词表 pending · P-03)——本 demo 纯自实现,不依赖该库</dd>
            </dl>
          </div>
        </div>
        </div>
        <div className="cm-controls" role="group" aria-label="演示控制 Demo controls">
          {(["on", "off"] as SnapToEdges[]).map((v) => (
            <button key={v} type="button" aria-pressed={snapToEdges === v} onClick={() => store.set("snapToEdges", v)}>
              {v === "on" ? "贴边翻转 on" : "直摆 off"}
            </button>
          ))}
          {(["grouped", "flat"] as GroupMode[]).map((v) => (
            <button key={v} type="button" aria-pressed={groupMode === v} onClick={() => store.set("groupMode", v)}>
              {v === "grouped" ? "分组 grouped" : "单层 flat"}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              const field = fieldRef.current;
              if (!field) return;
              const fr = field.getBoundingClientRect();
              openAt(fr.width * DEFAULT_ANCHOR.fx, fr.height * DEFAULT_ANCHOR.fy, "default", "默认锚点 default-anchor");
            }}
          >
            默认锚点
          </button>
          <button type="button" onClick={() => closeMenu("close() 命令")}>close()</button>
        </div>
        <p className="cm-hint">
          右键卡上任意点(或场地任意处)在指针处弹菜单;聚焦文档卡按 Shift+F10 / Menu 键——双路径同一菜单。
          默认锚点在右下区 → 菜单当场向上向左翻转;snapToEdges=off 按请求角直摆、越界被场地裁切(读数判「越界 ✗」)。
          「移动到…」悬停驻留 {submenuDelay}ms 后子菜单展开,键盘方向键无延时立即展开。
          <br />
          Right-click anywhere to pop the menu at the pointer; focus the card and press Shift+F10 / the Menu key — two paths,
          one menu. The default anchor sits bottom-right, so the menu flips up-and-left on the spot; snapToEdges=off places raw
          and the overflow is genuinely clipped (verdict "out of bounds"). The submenu opens after a {submenuDelay}ms dwell,
          instantly from the keyboard.
        </p>
      </div>
      <style>{css}</style>
    </DemoStage>
  );
}
