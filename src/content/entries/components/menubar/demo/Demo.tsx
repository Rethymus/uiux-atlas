import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
}

type Orientation = "horizontal" | "vertical";
type SubOpenMode = "on-hover" | "on-click";
type RoleMode = "menubar" | "tablist";
type FlipMode = "on" | "off";
type OpenPath = "demo-default" | "pointer" | "keyboard";

interface MenuItem {
  id: string;
  zh: string;
  en: string;
  kind: "item" | "checkbox";
  group: 0 | 1;
}

interface TopItem {
  id: string;
  zh: string;
  en: string;
  items: MenuItem[];
}

/** 固定词表(确定性:按序取前 N 项,无随机);帮助恒居右缘(demo 布局选择,让翻转默认态可验) */
const MENUS: TopItem[] = [
  {
    id: "file", zh: "文件", en: "File", items: [
      { id: "new", zh: "新建", en: "New", kind: "item", group: 0 },
      { id: "open", zh: "打开…", en: "Open…", kind: "item", group: 0 },
      { id: "recent", zh: "打开最近", en: "Open Recent", kind: "item", group: 0 },
      { id: "autosave", zh: "自动保存", en: "Auto-save", kind: "checkbox", group: 1 },
      { id: "export", zh: "导出…", en: "Export…", kind: "item", group: 1 },
    ],
  },
  {
    id: "edit", zh: "编辑", en: "Edit", items: [
      { id: "undo", zh: "撤销", en: "Undo", kind: "item", group: 0 },
      { id: "redo", zh: "重做", en: "Redo", kind: "item", group: 0 },
      { id: "cut", zh: "剪切", en: "Cut", kind: "item", group: 1 },
      { id: "copy", zh: "复制", en: "Copy", kind: "item", group: 1 },
      { id: "paste", zh: "粘贴", en: "Paste", kind: "item", group: 1 },
    ],
  },
  {
    id: "view", zh: "查看", en: "View", items: [
      { id: "zoom-in", zh: "放大", en: "Zoom In", kind: "item", group: 0 },
      { id: "zoom-out", zh: "缩小", en: "Zoom Out", kind: "item", group: 0 },
      { id: "grid", zh: "网格", en: "Grid", kind: "checkbox", group: 1 },
      { id: "fullscreen", zh: "全屏", en: "Full Screen", kind: "item", group: 1 },
    ],
  },
  {
    id: "window", zh: "窗口", en: "Window", items: [
      { id: "cascade", zh: "层叠", en: "Cascade", kind: "item", group: 0 },
      { id: "tile", zh: "平铺", en: "Tile", kind: "item", group: 0 },
      { id: "minimize", zh: "最小化", en: "Minimize", kind: "item", group: 1 },
    ],
  },
  {
    id: "help", zh: "帮助", en: "Help", items: [
      { id: "shortcuts", zh: "快捷键", en: "Shortcuts", kind: "item", group: 0 },
      { id: "docs", zh: "文档", en: "Docs", kind: "item", group: 0 },
      { id: "about", zh: "关于", en: "About", kind: "item", group: 1 },
    ],
  },
];

/** tablist 对照档的面板文案(确定性;同一根条换语义后面板就地换内容) */
const TAB_COPY: Record<string, { zh: string; en: string }> = {
  file: {
    zh: "文件面板:tablist 语义 = aria-selected + 面板就地换内容。没有浮层,没有 aria-expanded。",
    en: "File panel: tablist semantics = aria-selected + in-place panel swap. No overlay, no aria-expanded.",
  },
  edit: {
    zh: "编辑面板:方向键漫游即选中(自动激活)——menubar 的方向键只漫游焦点、不选值,语义在此分岔。",
    en: "Edit panel: roving arrows select as they move (automatic activation) — a menubar's arrows only move focus, the semantics fork here.",
  },
  view: {
    zh: "查看面板:同一根 roving tabindex 主干、同一套 Home/End——几何共享,语义分岔。",
    en: "View panel: the same roving-tabindex spine, the same Home/End — geometry shared, semantics forked.",
  },
  window: {
    zh: "窗口面板:tablist 无收层通道(没有 light dismiss),menubar 的浮层要点外/Esc 收。",
    en: "Window panel: a tablist has no retract channels (no light dismiss); a menubar's popup closes on outside-click/Esc.",
  },
  help: {
    zh: "帮助面板:读屏用户听到的是「页签」承诺(aria-selected),不是「菜单」承诺(aria-expanded)。",
    en: "Help panel: screen-reader users hear a tab promise (aria-selected), not a menu promise (aria-expanded).",
  },
};

const GAP = 2;
const EDGE = 2;
const LEAVE_GRACE = 160; // 指针移出条与层的归途宽限(演示值)
const POPUP_W = 180; // 弹层的样式宽(.mb-popup { width: 180px });定位引擎按它判翻转,不读被收窄后的实测宽
const POPUP_MIN = 96; // 收窄的下限:再窄「打开最近 Open Recent」这类标签就只剩两三个字一行

interface PopupPos {
  top: number;
  left: number;
  flipH: boolean;
  shifted: boolean;
  /** V32:两侧都放不下,层宽被收窄到落点一侧的余量(窄屏纵向条) */
  capped: boolean;
  inBounds: boolean;
  w: number;
  h: number;
}

const css = `
.mb-stage {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 48px 16px 12px; /* 顶边 48px 让开铭牌:横向条首项「文件 File」此前压在铭牌下(V26) */
}
/* 主行:场地 + 读数面板并排(V26:控件行 / 提示行各自占一行文档流,不再绝对定位叠印) */
.mb-main {
  display: flex;
  gap: 12px;
  flex: 1 1 auto;
  min-height: 0;
}
.mb-field {
  position: relative;
  flex: 1 1 320px;
  min-height: 0;
  border: 1px dashed color-mix(in srgb, currentColor 30%, transparent);
  border-radius: 14px;
  overflow: hidden;
  background: color-mix(in srgb, currentColor 4%, transparent);
  display: flex;
}
.mb-field[data-orientation="horizontal"] { flex-direction: column; }
.mb-field[data-orientation="vertical"] { flex-direction: row; }
/* mock 应用画布:常驻条的主内容区(条嵌在应用窗口布局里,不是浮层) */
.mb-canvas {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 10px;
  border: 1px dashed color-mix(in srgb, currentColor 24%, transparent);
  border-radius: 10px;
  font-size: 11px;
  color: var(--text-dim, #47546b); /* V26:去 0.55 降透明(探针 类4),改主题次级 token,仍视觉退后 */
  text-align: center;
  padding: 8px;
  min-height: 0;
}
/* 常驻条:布局常驻件(static flow,不 absolute;条本体永远可见) */
.mb-bar {
  display: flex;
  flex-wrap: nowrap;
  align-items: stretch;
  padding: 4px;
  gap: 2px;
  border-bottom: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  background: color-mix(in srgb, currentColor 3%, transparent);
  flex: none;
  z-index: 8;
}
.mb-field[data-orientation="vertical"] .mb-bar {
  flex-direction: column;
  border-bottom: 0;
  border-right: 1px solid color-mix(in srgb, currentColor 18%, transparent);
}
.mb-bar .mb-top {
  min-height: 44px;
  min-width: 44px;
  padding: 8px 12px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 12.5px;
  white-space: nowrap;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
}
.mb-field[data-orientation="vertical"] .mb-top { justify-content: flex-start; }
.mb-bar .mb-top[data-help="true"] { margin-left: auto; }
.mb-field[data-orientation="vertical"] .mb-top[data-help="true"] { margin-left: 0; margin-top: auto; }
.mb-bar .mb-top:hover:not(:focus-visible) { background: color-mix(in srgb, var(--accent, #6750a4) 12%, transparent); }
.mb-bar .mb-top:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: -2px; }
.mb-bar .mb-top[aria-expanded="true"], .mb-bar .mb-top[data-sub-open="true"] {
  background: color-mix(in srgb, var(--accent, #6750a4) 16%, transparent);
}
.mb-top .mb-caret { font-size: 10px; } /* V26:去 0.65 降透明(探针 类4),装饰性箭头继承条目字色即达 AA */
/* 弹出子菜单:绝对定位浮层,锚在触发项几何上(触发器锚,②-①-① 纪律) */
.mb-popup {
  position: absolute;
  z-index: 9;
  width: 180px;
  padding: 4px;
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
.mb-popup[data-open="true"] { opacity: 1; visibility: visible; transform: none; pointer-events: auto; }
.mb-sep { display: block; height: 1px; margin: 4px 6px; background: color-mix(in srgb, currentColor 16%, transparent); }
.mb-mitem {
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
.mb-mitem:hover:not(:focus-visible) { background: color-mix(in srgb, var(--accent, #6750a4) 12%, transparent); }
.mb-mitem:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: -2px; }
.mb-mitem .mb-check { font-size: 11px; color: var(--accent, #6750a4); min-width: 16px; }
/* tablist 对照档:面板就地换内容(无浮层) */
.mb-tabpanel {
  flex: 1;
  margin: 10px;
  border: 1px dashed color-mix(in srgb, var(--accent, #6750a4) 40%, transparent);
  border-radius: 10px;
  padding: 10px 12px;
  font-size: 12px;
  line-height: 1.65;
  min-height: 0;
}
.mb-tabpanel strong { display: block; margin-bottom: 4px; }
/* 读数条 */
.mb-panel {
  flex: 1 1 210px;
  min-width: 200px;
  max-width: 320px;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 12px;
  overflow: auto;
}
.mb-badge {
  align-self: flex-start;
  padding: 1px 7px;
  border-radius: 999px;
  font-size: 10.5px;
  line-height: 1.35;
  font-weight: 600;
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
}
.mb-badge[data-ok="true"] { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.mb-badge[data-ok="false"] { border-color: #d64545; color: #d64545; }
.mb-status { margin: 0; min-height: 15px; font-size: 11px; color: var(--text-faint, #666); }
.mb-vs {
  border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  border-radius: 10px;
  padding: 6px 9px;
  font-size: 10.5px;
  line-height: 1.5;
}
.mb-vs strong { font-size: 10.5px; }
.mb-vs dl { margin: 3px 0 0; display: grid; grid-template-columns: 96px 1fr; gap: 1px 8px; }
.mb-vs dt { color: var(--text-faint, #666); }
.mb-vs dd { margin: 0; }
.mb-vs .vs-dd { color: var(--accent, #6750a4); font-weight: 600; }
/* 控件行:文档流自带一行(可换行),不再绝对定位压住读数芯片 / 撞上菜单条(V26) */
.mb-controls {
  flex: none;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.mb-controls button {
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
.mb-controls button:focus-visible { outline: 2px solid var(--accent, #6750a4); outline-offset: 2px; }
.mb-controls button:hover { border-color: var(--accent, #6750a4); color: var(--accent, #6750a4); }
.mb-controls button[aria-pressed="true"] {
  background: color-mix(in srgb, var(--accent, #6750a4) 18%, transparent);
  border-color: var(--accent, #6750a4);
  color: var(--accent-strong, #4b74d8); /* 浅色主题 accent 对 18% 淡底仅 3.56:1,用加深档(V26) */
  font-weight: 600;
}
.mb-hint { margin: 0; flex: none; font-size: 10.5px; line-height: 1.45; opacity: 0.72; }
/* V27 窄屏档:舞台改文档流随内容长高(单栏档舞台只有 320 高:菜单条 + 画布 + 读数挤不下,提示行被裁);
   铭牌已隐藏,顶边不再留 48px;读数面板挪到场地下方(条本体最小内容宽约 474px,并排时场地放不下整条) */
@media (max-width: 900px) {
  .mb-stage { position: static; width: 100%; padding: 12px 16px; }
  .mb-main { flex: none; flex-direction: column; }
  .mb-field { min-height: 300px; }
  .mb-panel { flex: none; min-width: 0; max-width: none; }
}
/* V27 手机档:菜单条比场地宽(5 项约 474px),条自身横向滚动,条本体永远可见 */
@media (max-width: 640px) {
  .mb-stage { padding: 0; }
  /* V31 窄屏:菜单条仍是一条(menubar 的形就是单行横条;换成两行后常驻展开的「文件」弹层会盖住下一行的条目),
     照旧整条横滚——原先滚动条被关掉,360 档只见 3/5 项、没有任何「右边还有」的提示。补一条右缘 28px 渐隐带:
     mask 作用在滚动口上,条目从它下面滚过;支持 scroll() 时间线的浏览器里渐隐带随滚动位置移出(滚到头末项完整),
     不支持的浏览器停在起点那一帧(渐隐常在)。纵向条不横滚,不挂 */
  .mb-field[data-orientation="horizontal"] .mb-bar {
    overflow-x: auto;
    scrollbar-width: thin;
    mask-image: linear-gradient(to right, #000 calc(100% - 28px), transparent);
    mask-size: calc(100% + 28px) 100%;
    mask-repeat: no-repeat;
    mask-position: -28px 0;
  }
  @supports (animation-timeline: scroll()) {
    .mb-field[data-orientation="horizontal"] .mb-bar {
      animation: mb-edge-fade linear both;
      animation-timeline: scroll(self inline);
    }
  }
  .mb-top { flex: none; } /* 条目不收缩(收缩后 nowrap 的文字互相叠印) */
}
@keyframes mb-edge-fade {
  to { mask-position: 0 0; }
}
@media (prefers-reduced-motion: reduce) {
  .mb-popup { transition: none; }
}
`;

/**
 * Menubar 演示:常驻条(布局常驻件,永远可见)+ 弹出子菜单浮层(触发器锚,
 * 归 ②-①-① 纪律)双层结构;方向键主轴随 orientation 翻转,roving tabindex
 * 一根主干贯穿条与层;指针通道悬驻 submenuDelay 开层(on-click 档两段式),
 * openPath 门控防指针收掉键盘层;role=tablist 对照档 = 同一根条换 aria-selected
 * 语义(自动激活、面板就地换、无浮层)。弹层防溢出 submenuFlip 真实工作
 * (帮助贴右缘当场翻转)。纯自实现,不依赖第三方库。
 */
export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const readParams = () => ({
    orientation: store.get("orientation") as Orientation,
    submenuOpen: store.get("submenuOpen") as SubOpenMode,
    submenuDelay: store.get("submenuDelay") as number,
    role: store.get("role") as RoleMode,
    itemCount: store.get("itemCount") as number,
    submenuFlip: store.get("submenuFlip") as FlipMode,
  });
  const [params, setParams] = useState(readParams);
  useEffect(() => {
    const unsubscribe = store.subscribe(() => setParams(readParams()));
    setParams(readParams());
    return unsubscribe;
  }, [store]);

  const { orientation, submenuOpen, submenuDelay, role, itemCount, submenuFlip } = params;

  const fieldRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);

  const horizontal = orientation === "horizontal";
  const barItems = MENUS.slice(0, itemCount);
  const isMenu = role === "menubar";

  // 默认展开「文件」层:双层结构默认态即可见可验(demo 门禁;读数如实标注演示默认);
  // 条本体常驻可见。openPath 门控:键盘/演示默认开的层不被指针路过收掉。
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const [openPath, setOpenPath] = useState<OpenPath>("demo-default");
  const [activeBar, setActiveBar] = useState(0);
  const [activePopup, setActivePopup] = useState(0);
  const [pos, setPos] = useState<PopupPos | null>(null);
  const [lastAction, setLastAction] = useState("—");
  const [reason, setReason] = useState("—");
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [rm, setRm] = useState(false);
  // 键盘开层聚焦门控(focusTick>0 才抢焦点;指针/演示默认开层不抢)
  const [focusTick, setFocusTick] = useState(0);
  const openItem = openIdx !== null ? barItems[openIdx] ?? null : null;

  // RM 生效状态如实标注(真实媒体查询;开合改立即显隐,翻转/读数变化仍是可见反馈)
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setRm(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const closePopup = (why: string) => {
    setOpenIdx((was) => (was === null ? was : null));
    setReason(why);
  };
  const openPopup = (i: number, path: OpenPath, stealFocus: boolean) => {
    setOpenIdx(i);
    setOpenPath(path);
    setActivePopup(0);
    setReason("—");
    if (stealFocus) setFocusTick((t) => t + 1);
  };

  // role 切到 tablist 对照档:浮层语义不存在,层如实收起
  useEffect(() => {
    if (!isMenu && openIdx !== null) {
      setOpenIdx(null);
      setReason("role=tablist 对照档:无浮层语义");
    }
  }, [isMenu, openIdx]);

  // 顶项被 itemCount 裁掉:打开中的层如实收起并播报
  useEffect(() => {
    if (openIdx !== null && openIdx >= barItems.length) {
      setOpenIdx(null);
      setReason(`顶项被裁(itemCount=${itemCount} < ${openIdx + 1})`);
    }
  }, [barItems.length, itemCount, openIdx]);

  const barRefs = useRef(new Map<number, HTMLButtonElement>());
  const popupRefs = useRef(new Map<number, HTMLButtonElement>());
  const focusBar = (i: number) => {
    setActiveBar(i);
    barRefs.current.get(i)?.focus();
  };
  const focusPopup = (i: number) => {
    setActivePopup(i);
    popupRefs.current.get(i)?.focus();
  };

  // 键盘开层:焦点入层落首项(focusTick 门控;指针开层不抢焦点)
  useLayoutEffect(() => {
    if (focusTick === 0 || openIdx === null) return;
    popupRefs.current.get(0)?.focus();
  }, [focusTick, openIdx]);

  // ── 定位引擎:弹层锚触发项(触发器锚)+ 贴边翻转防溢出(②-①-① placement 纪律) ──
  const compute = () => {
    const field = fieldRef.current;
    const popup = popupRef.current;
    const trigger = openIdx !== null ? barRefs.current.get(openIdx) : null;
    if (!field || !popup || !trigger || openIdx === null) return;
    const fr = field.getBoundingClientRect();
    // V32:采集器截图途中有一次瞬时视口,ResizeObserver 会送来 0–8px 宽的场地(V31 §2.2 实测)——
    // 连弹层都放不下的盒子不按它算(否则下面的「收窄」会把层宽写成下限,恢复前被拍进去;参考图校核偶发不一致一次,实测)
    if (fr.width < POPUP_MIN + 16 || fr.height < 48) return;
    const tr = trigger.getBoundingClientRect();
    const tLeft = tr.left - fr.left;
    const tRight = tr.right - fr.left;
    const tTop = tr.top - fr.top;
    const tBottom = tr.bottom - fr.top;
    let left: number;
    let top: number;
    let flipH = false;
    let shifted = false;
    if (horizontal) {
      // 请求角:触发项正下、左对齐
      left = tLeft;
      top = tBottom + GAP;
      // 右溢出 → 右对齐到触发项右缘(对侧空间更大才翻)
      if (submenuFlip === "on" && left + POPUP_W > fr.width - EDGE && tRight - POPUP_W > fr.width - (left + POPUP_W)) {
        left = tRight - POPUP_W;
        flipH = true;
      }
    } else {
      // 请求角:触发项右侧、顶对齐
      left = tRight + GAP;
      top = tTop;
      if (submenuFlip === "on" && left + POPUP_W > fr.width - EDGE && tLeft - GAP - POPUP_W > fr.width - (left + POPUP_W)) {
        left = tLeft - GAP - POPUP_W;
        flipH = true;
      }
    }
    // V32:翻转之后仍伸出场地右缘(窄屏的纵向条:条贴左缘,场地比「条 + 180px 的层」窄,对侧也没有位置)→
    // 把层收窄到落点一侧的余量,项内换行,不再伸出场地被 overflow 裁掉(360 档纵向 + 帮助实测裁 57px)。
    // 只在值变了时写 style.maxWidth:弹层在 ResizeObserver 的观察名单里,每次重算都清空再写会自触发成环
    let capped = false;
    if (submenuFlip === "on") {
      const room = fr.width - EDGE - left;
      const cap = POPUP_W > room ? `${Math.max(POPUP_MIN, Math.floor(room))}px` : "";
      if (popup.style.maxWidth !== cap) popup.style.maxWidth = cap;
      capped = cap !== "";
    } else if (popup.style.maxWidth) popup.style.maxWidth = "";
    const w = popup.offsetWidth;
    const h = popup.offsetHeight;
    if (w < 8 || h < 8) return;
    if (submenuFlip === "on") {
      const maxT = fr.height - h - EDGE;
      if (top > maxT) {
        top = Math.max(EDGE, maxT);
        shifted = true;
      }
    }
    const inBounds = left >= 0 && top >= 0 && left + w <= fr.width + 1 && top + h <= fr.height + 1;
    setPos({ top, left, flipH, shifted, capped, inBounds, w, h });
  };
  const computeRef = useRef(compute);
  computeRef.current = compute;
  const rafCleanup = useRef<(() => void) | null>(null);

  // 打开状态与定位输入(锚项/朝向/翻转档/顶项数)变化即重算;双 rAF 后重测兜底
  // (RM 下全局 0.01ms 过渡会让位移处于过渡中,same-task gBCR 读到旧值——context-menu 同款纪律)
  useLayoutEffect(() => {
    if (openIdx === null || !isMenu) {
      setPos(null);
      return;
    }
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
  }, [openIdx, isMenu, orientation, submenuFlip, itemCount]);
  useEffect(() => {
    if (openIdx === null) return;
    const onResize = () => computeRef.current();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [openIdx]);
  // V31:布局变化(字体换入 / 容器变宽)不触发 React 状态,弹层会脱锚——
  // 盯住场地 / 弹层 / 锚项的盒子变化补一次重算(window resize 之外的变化路径;
  // 无 RO 的环境跳过)。top/left 写入不改盒子,不会自触发成环。
  useEffect(() => {
    if (openIdx === null || !isMenu || typeof ResizeObserver === "undefined") return;
    const field = fieldRef.current;
    const popup = popupRef.current;
    const trigger = barRefs.current.get(openIdx);
    if (!field || !popup || !trigger) return;
    const ro = new ResizeObserver(() => computeRef.current());
    ro.observe(field);
    ro.observe(popup);
    ro.observe(trigger);
    return () => ro.disconnect();
  }, [openIdx, isMenu]);

  // ── 点外收层:左键 pointerdown 落在条与层外(light dismiss,两种开层路径共有) ──
  useEffect(() => {
    if (openIdx === null || !isMenu) return;
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const t = e.target as Node | null;
      if (t && (barRef.current?.contains(t) || popupRef.current?.contains(t))) return;
      closePopup("点外关闭 outside-click");
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [openIdx, isMenu]);

  // ── Esc 收层:焦点归还顶项 ──
  useEffect(() => {
    if (openIdx === null || !isMenu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const i = openIdx;
      setOpenIdx(null);
      setReason("Esc 键 Esc key");
      if (i !== null) {
        setActiveBar(i);
        barRefs.current.get(i)?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [openIdx, isMenu]);

  // ── 弹层项动作(演示动作:读数如实播报,不触碰真实文件系统) ──
  const activateItem = (it: MenuItem) => {
    if (it.kind === "checkbox") {
      const next = !checked[it.id];
      setChecked((c) => ({ ...c, [it.id]: next }));
      setLastAction(`已切换「${it.zh} ${it.en}」· aria-checked=${next}`);
    } else {
      setLastAction(`已激活「${it.zh} ${it.en}」(演示动作 demo action)`);
    }
    closePopup(`选中「${it.zh} ${it.en}」item-activation`);
    const i = openIdx;
    if (i !== null) {
      setActiveBar(i);
      barRefs.current.get(i)?.focus();
    }
  };

  // ── 顶项键盘(menubar 档):主轴键随 orientation 翻转;层开时主轴键漫游并切换顶项 ──
  const mainPrev = horizontal ? "ArrowLeft" : "ArrowUp";
  const mainNext = horizontal ? "ArrowRight" : "ArrowDown";
  const openKey = horizontal ? "ArrowDown" : "ArrowRight";

  const switchTopByKeyboard = (i: number) => {
    setActiveBar(i);
    openPopup(i, "keyboard", true);
  };

  const onBarKeyDown = (e: ReactKeyboardEvent) => {
    const n = barItems.length;
    if (role === "tablist") {
      // tablist 对照档:方向键漫游即选中(自动激活;APG tabs 的横向惯例)
      if (e.key === mainPrev || e.key === mainNext) {
        e.preventDefault();
        const delta = e.key === mainNext ? 1 : -1;
        setActiveBar((a) => (a + delta + n) % n);
      } else if (e.key === "Home") {
        e.preventDefault();
        setActiveBar(0);
      } else if (e.key === "End") {
        e.preventDefault();
        setActiveBar(n - 1);
      }
      return;
    }
    if (e.key === mainPrev || e.key === mainNext) {
      e.preventDefault();
      const delta = e.key === mainNext ? 1 : -1;
      const i = (activeBar + delta + n) % n;
      if (openIdx !== null) switchTopByKeyboard(i);
      else focusBar(i);
    } else if (e.key === "Home") {
      e.preventDefault();
      if (openIdx !== null) switchTopByKeyboard(0);
      else focusBar(0);
    } else if (e.key === "End") {
      e.preventDefault();
      if (openIdx !== null) switchTopByKeyboard(n - 1);
      else focusBar(n - 1);
    } else if (e.key === openKey || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openPopup(activeBar, "keyboard", true);
    } else if (e.key === "Tab" && openIdx !== null) {
      // APG 纪律:Tab 把焦点移出条,层随之收起(不 preventDefault)
      closePopup("Tab 离开 Tab-out");
    }
  };

  // ── 层内键盘:↑/↓ 漫游 / Home / End;横向 ←/→ 切顶项;纵向 → 切下一顶项、← 回顶层 ──
  const onPopupKeyDown = (e: ReactKeyboardEvent) => {
    if (openIdx === null) return;
    const cur = barItems[openIdx];
    if (!cur) return;
    const n = cur.items.length;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      focusPopup((activePopup + 1) % n);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      focusPopup((activePopup - 1 + n) % n);
    } else if (e.key === "Home") {
      e.preventDefault();
      focusPopup(0);
    } else if (e.key === "End") {
      e.preventDefault();
      focusPopup(n - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      switchTopByKeyboard((openIdx + 1) % barItems.length);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      if (horizontal) {
        // 横向条:← 切上一顶项并开其层(桌面惯例)
        switchTopByKeyboard((openIdx - 1 + barItems.length) % barItems.length);
      } else {
        // 纵向条:← 回收当前层,焦点归父项(APG 垂直 menubar 纪律)
        const i = openIdx;
        setOpenIdx(null);
        setReason("← 回顶层 Left-to-parent");
        setActiveBar(i);
        barRefs.current.get(i)?.focus();
      }
    }
  };

  // ── 指针通道:悬驻延时开层 / 两段式 / 归途宽限。openPath 门控:键盘或演示默认
  // 开的层不被指针路过收掉;层已开时悬停别的顶项两档都切换(桌面惯例)。 ──
  const dwellTimer = useRef<number | null>(null);
  const graceTimer = useRef<number | null>(null);
  const clearTimers = () => {
    if (dwellTimer.current !== null) window.clearTimeout(dwellTimer.current);
    if (graceTimer.current !== null) window.clearTimeout(graceTimer.current);
    dwellTimer.current = null;
    graceTimer.current = null;
  };
  useEffect(() => clearTimers, []);
  const onTopEnter = (i: number) => {
    if (!isMenu) return;
    clearTimers();
    if (openIdx === i) return;
    const hoverEligible = submenuOpen === "on-hover" || openIdx !== null;
    if (hoverEligible) {
      dwellTimer.current = window.setTimeout(() => {
        dwellTimer.current = null;
        openPopup(i, "pointer", false);
      }, submenuDelay);
    }
  };
  const onTopLeave = () => {
    if (dwellTimer.current !== null) {
      window.clearTimeout(dwellTimer.current);
      dwellTimer.current = null;
    }
    // 归途宽限只收指针开的层(键盘/演示默认层由 openPath 门控保护)
    if (openIdx !== null && openPath === "pointer") {
      clearTimers();
      graceTimer.current = window.setTimeout(() => {
        graceTimer.current = null;
        closePopup("移出宽限收起 leave-grace");
      }, LEAVE_GRACE);
    }
  };
  const onPopupEnter = () => {
    clearTimers();
  };

  const onTopClick = (i: number) => (e: ReactMouseEvent) => {
    if (role === "tablist") {
      setActiveBar(i);
      return;
    }
    e.stopPropagation();
    if (openIdx === i && openPath === "pointer") {
      closePopup("再次点击收起 toggle");
    } else {
      openPopup(i, "pointer", false);
    }
  };

  const pathLabel =
    openPath === "pointer"
      ? "指针 pointer"
      : openPath === "keyboard"
        ? "键盘 keyboard"
        : "演示默认 demo-default";
  const roleLabel = isMenu ? "role=menubar" : "role=tablist(对照档)";
  const axisLabel = horizontal
    ? "主轴 ←/→ · 开层 Enter/Space/↓"
    : "主轴 ↑/↓ · 开层 Enter/Space/→";
  const popupFacing = pos
    ? horizontal
      ? pos.flipH
        ? "右对齐 flip 横"
        : "正下左对齐"
      : pos.flipH
        ? "左侧 flip 横"
        : "右侧顶对齐"
    : "—";
  const requested = horizontal ? "触发项正下左对齐" : "触发项右侧顶对齐";

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="mb-stage">
        <div className="mb-main">
        <div className="mb-field" ref={fieldRef} data-orientation={orientation}>
          <div
            className="mb-bar"
            ref={barRef}
            role={isMenu ? "menubar" : "tablist"}
            aria-orientation={orientation}
            aria-label={isMenu ? "应用菜单条 App menubar" : "页签对照条 Tab list (contrast)"}
            onKeyDown={onBarKeyDown}
          >
            {barItems.map((top, i) => {
              const subOpen = isMenu && openIdx === i;
              return (
                <button
                  key={top.id}
                  type="button"
                  id={`mb-top-${top.id}`}
                  ref={(el) => {
                    if (el) barRefs.current.set(i, el);
                    else barRefs.current.delete(i);
                  }}
                  role={isMenu ? "menuitem" : "tab"}
                  aria-haspopup={isMenu ? "menu" : undefined}
                  aria-expanded={isMenu ? subOpen : undefined}
                  aria-selected={isMenu ? undefined : activeBar === i}
                  aria-controls={isMenu ? undefined : "mb-tabpanel"}
                  tabIndex={activeBar === i ? 0 : -1}
                  className="mb-top"
                  data-help={top.id === "help" ? "true" : undefined}
                  data-sub-open={subOpen ? "true" : undefined}
                  onPointerEnter={() => onTopEnter(i)}
                  onPointerLeave={onTopLeave}
                  onClick={onTopClick(i)}
                >
                  {top.zh} {top.en}
                  {isMenu && <span className="mb-caret" aria-hidden="true">▾</span>}
                </button>
              );
            })}
          </div>
          {isMenu ? (
            openItem ? (
              <div
                className="mb-popup"
                ref={popupRef}
                role="menu"
                aria-label={`${openItem.zh} ${openItem.en}`}
                data-open={pos ? "true" : "false"}
                style={pos ? { top: pos.top, left: pos.left } : undefined}
                onKeyDown={onPopupKeyDown}
                onPointerEnter={onPopupEnter}
                onPointerLeave={onTopLeave}
              >
                {openItem.items.map((it, j) => {
                  const prev = j > 0 ? openItem.items[j - 1] : null;
                  const showSep = prev && prev.group !== it.group;
                  return (
                    <Fragment key={it.id}>
                      {showSep && <span role="separator" className="mb-sep" />}
                      <button
                        type="button"
                        ref={(el) => {
                          if (el) popupRefs.current.set(j, el);
                          else popupRefs.current.delete(j);
                        }}
                        role={it.kind === "checkbox" ? "menuitemcheckbox" : "menuitem"}
                        aria-checked={it.kind === "checkbox" ? Boolean(checked[it.id]) : undefined}
                        tabIndex={activePopup === j ? 0 : -1}
                        className="mb-mitem"
                        onClick={() => activateItem(it)}
                      >
                        {it.kind === "checkbox" && (
                          <span className="mb-check" aria-hidden="true">
                            {checked[it.id] ? "☑" : "☐"}
                          </span>
                        )}
                        {it.zh} {it.en}
                      </button>
                    </Fragment>
                  );
                })}
              </div>
            ) : null
          ) : (
            <div
              className="mb-tabpanel"
              id="mb-tabpanel"
              role="tabpanel"
              aria-labelledby={`mb-top-${barItems[activeBar]?.id ?? ""}`}
            >
              <strong>
                {barItems[activeBar]?.zh} {barItems[activeBar]?.en}
              </strong>
              {TAB_COPY[barItems[activeBar]?.id ?? ""]?.zh}
              <br />
              {TAB_COPY[barItems[activeBar]?.id ?? ""]?.en}
            </div>
          )}
          {isMenu && (
            <div className="mb-canvas" aria-hidden="true">
              mock 应用画布 app canvas —— 常驻条嵌在布局里(非浮层),弹层浮在画布之上;聚焦顶项后 Enter/开层键开子菜单
            </div>
          )}
        </div>
        <div className="mb-panel" role="group" aria-label="读数条 Readouts" tabIndex={0}>
          <span className="mb-badge" data-ok="true">
            常驻条 persistent · {roleLabel} · {orientation} · 顶项 {barItems.length}/5(帮助恒居右缘,演示布局)
          </span>
          <span className="mb-badge" data-ok={isMenu ? openIdx !== null : undefined}>
            {isMenu
              ? `展开层:${openItem ? `${openItem.zh} ${openItem.en}` : "无"} · 开层路径 ${pathLabel}${openItem ? ` · 层内焦点第 ${activePopup + 1}/${openItem.items.length} 项` : ""}`
              : "展开层:无(tablist 无浮层语义 · 面板就地换内容)"}
          </span>
          <span className="mb-badge" data-ok={pos ? String(pos.inBounds) : undefined}>
            {pos
              ? `请求 ${requested} → 实际 ${popupFacing}${pos.shifted ? " · 垂直钳制" : ""}${pos.capped ? " · 层宽收窄到场地余量" : ""} · submenuFlip=${submenuFlip}`
              : isMenu
                ? "方位判定待开层后采样…"
                : "方位判定不适用(tablist 无浮层)"}
          </span>
          <span className="mb-badge" data-ok={pos ? String(pos.inBounds) : undefined}>
            {pos && pos.inBounds
              ? `在场地界内 ✓ top ${pos.top.toFixed(0)}px · left ${pos.left.toFixed(0)}px · ${pos.w}×${pos.h}(锚=触发项 ${openItem ? openItem.zh : "—"} 的几何)`
              : pos
                ? "越界 ✗(submenuFlip=off,越界部分被场地裁切)"
                : isMenu
                  ? "坐标待采样…"
                  : "坐标不适用"}
          </span>
          <span className="mb-badge" data-ok="true">
            {isMenu
              ? `指针延时 ${submenuDelay}ms(键盘无延时)· ${submenuOpen === "on-hover" ? "on-hover:悬驻即候" : "on-click:先点开后悬停切换"}`
              : "方向键漫游即选中(自动激活)· 无浮层无收层通道"}
          </span>
          <span className="mb-badge" data-ok="true">
            {isMenu
              ? `${orientation} · ${axisLabel} · 层内 ${horizontal ? "←/→ 切顶项并开其层" : "→ 切下一顶项 · ← 回顶层焦点归父项"}`
              : `${orientation} · ${horizontal ? "←/→" : "↑/↓"} 漫游即选中 · Home/End 跳首尾`}
          </span>
          <span className="mb-badge">
            roving tabindex · 条上焦点 顶项 {activeBar + 1}/{barItems.length} · RM{" "}
            {rm ? "生效:立即显隐(翻转/读数可见)" : "未生效:140ms 过渡"}
          </span>
          <p className="mb-status" role="status">上次动作:{lastAction}</p>
          <p className="mb-status" role="status">上次关闭:{reason}</p>
          <div className="mb-vs" aria-label="O2/O3 双轴差对照 O2/O3 axis difference">
            <strong>O2/O3 双轴差 · menubar ②-③-③ vs dropdown ②-①-① vs context menu ②-②-①</strong>
            <dl>
              <dt className="vs-dd">menubar</dt>
              <dd>条=常驻件(O2 视口锚 × O3 持久③)· 弹层=触发项锚+暂驻(归 ②-①-①)</dd>
              <dt className="vs-dd">dropdown</dt>
              <dd>单浮层锚触发器 × 暂驻①——条不存在,浮层即全部</dd>
              <dt className="vs-dd">context menu</dt>
              <dd>锚=指针坐标(clientX/Y)× 暂驻①——无触发器可贴</dd>
              <dt>共同内核</dt>
              <dd>role=menu/menuitem + roving tabindex + Esc/点外关闭</dd>
              <dt>双挂 dialect</dt>
              <dd>menubar broader 双亲 = overlay + window-panel(25a 注记 4)——条持久与层暂驻同体,双挂的几何根源</dd>
            </dl>
          </div>
        </div>
        </div>
        <div className="mb-controls" role="group" aria-label="演示控制 Demo controls">
          {(["horizontal", "vertical"] as Orientation[]).map((v) => (
            <button key={v} type="button" aria-pressed={orientation === v} onClick={() => store.set("orientation", v)}>
              {v === "horizontal" ? "横向 h" : "纵向 v"}
            </button>
          ))}
          {(["on-hover", "on-click"] as SubOpenMode[]).map((v) => (
            <button key={v} type="button" aria-pressed={submenuOpen === v} onClick={() => store.set("submenuOpen", v)}>
              {v === "on-hover" ? "悬驻开" : "点开后悬停"}
            </button>
          ))}
          {(["menubar", "tablist"] as RoleMode[]).map((v) => (
            <button key={v} type="button" aria-pressed={role === v} onClick={() => store.set("role", v)}>
              {v === "menubar" ? "menubar" : "tablist 对照"}
            </button>
          ))}
          {(["on", "off"] as FlipMode[]).map((v) => (
            <button key={v} type="button" aria-pressed={submenuFlip === v} onClick={() => store.set("submenuFlip", v)}>
              {v === "on" ? "翻转 on" : "直摆 off"}
            </button>
          ))}
        </div>
        <p className="mb-hint">
          常驻条永远在场;默认「文件」层展开(演示默认,读数如实标注)。「帮助」贴右缘——聚焦后 Enter/开层键开层,
          弹层请求角越界当场翻到右对齐(submenuFlip=off 则直摆被裁、判「越界 ✗」)。方向键主轴随横竖翻转;
          悬驻「编辑」{submenuDelay}ms 开层,键盘无延时;Esc 收层焦点归还,Tab 出条收层。
          <br />
          The bar is always present; the File layer opens by default (demo default, honestly labeled). Help hugs the right
          edge — focus it, press Enter/the open key, and the popup's overflow flips to right-align (submenuFlip=off places raw
          and is genuinely clipped, verdict "out of bounds"). The arrow main axis flips with orientation; hovering Edit opens
          after {submenuDelay}ms, instantly from the keyboard; Esc retracts with focus returned, Tab-out retracts.
        </p>
      </div>
      <style>{css}</style>
    </DemoStage>
  );
}
