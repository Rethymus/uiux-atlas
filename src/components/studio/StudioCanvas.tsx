import { Suspense, lazy, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { DragEvent, KeyboardEvent, PointerEvent } from "react";
import { getEntryStore } from "@/lib/store";
import { LIMITS, NODE_BAR, STAGE, entryDisplayName, frameOf, instanceKey, overridesFromValues, stageNodeHeight, stageScale } from "@/lib/board.mjs";
import type { Board, BoardNode } from "@/lib/board.mjs";
import type { Locale, ParamValue } from "@/lib/types";
import { t } from "@/i18n/ui";
import { demoLoader, useEntrySchema } from "./studio-loaders";
import { ENTRY_DRAG_TYPE } from "./StudioPalette";

type GeometryPatch = Partial<Pick<BoardNode, "x" | "y" | "w" | "h" | "hAuto">>;

interface StudioCanvasProps {
  board: Board;
  selectedId: string | null;
  zoom: number;
  locale: Locale;
  onSelect: (id: string | null) => void;
  onGeometry: (id: string, patch: GeometryPatch) => void;
  onParams: (id: string, overrides: Record<string, ParamValue>) => void;
  onRemove: (id: string) => void;
  onDropEntry: (entryId: string, x: number, y: number) => void;
  onViewportSize: (size: { w: number; h: number }) => void;
}

/** 吸附容差(画布 px):指针落在线附近这么多像素内即吸住并出辅助线 */
const GUIDE_TOL = 6;
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

interface DragState {
  id: string;
  mode: "move" | "resize";
  px: number;
  py: number;
  ox: number;
  oy: number;
  ow: number;
  oh: number;
}

/** 一组边与一组参考线求最近吸附:返回平移量与命中的参考线(未命中 = 0 / null) */
function snapLine(edges: number[], lines: number[], tol: number): { shift: number; line: number | null } {
  let best: { shift: number; line: number } | null = null;
  for (const edge of edges) {
    for (const line of lines) {
      const d = line - edge;
      if (Math.abs(d) <= tol && (best === null || Math.abs(d) < Math.abs(best.shift))) best = { shift: d, line };
    }
  }
  return best ? { shift: best.shift, line: best.line } : { shift: 0, line: null };
}

/** 移动吸附:参考线 = 画布三边与中线 + 其他节点的左 / 中 / 右(上 / 中 / 下) */
function snapMove(x: number, y: number, w: number, h: number, others: BoardNode[], fw: number, fh: number) {
  const xLines = [0, fw / 2, fw];
  const yLines = [0, fh / 2, fh];
  for (const o of others) {
    xLines.push(o.x, o.x + o.w / 2, o.x + o.w);
    yLines.push(o.y, o.y + o.h / 2, o.y + o.h);
  }
  const sx = snapLine([x, x + w / 2, x + w], xLines, GUIDE_TOL);
  const sy = snapLine([y, y + h / 2, y + h], yLines, GUIDE_TOL);
  return {
    x: clamp(Math.round(x + sx.shift), 0, fw - w),
    y: clamp(Math.round(y + sy.shift), 0, fh - h),
    gx: sx.line,
    gy: sy.line,
  };
}

/**
 * 画布(中栏):可滚动的视口 + 按缩放比例变换的画布框 + 节点。
 * 拖动 / 拉伸走 Pointer Events + setPointerCapture(鼠标、触控、笔同一套);
 * 指针坐标一律换算回画布坐标(frame 的 getBoundingClientRect 已含缩放,除以 zoom 即还原)。
 */
export function StudioCanvas({
  board,
  selectedId,
  zoom,
  locale,
  onSelect,
  onGeometry,
  onParams,
  onRemove,
  onDropEntry,
  onViewportSize,
}: StudioCanvasProps) {
  const dict = t(locale).studio;
  const frame = frameOf(board);
  const frameRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const [dropHover, setDropHover] = useState(false);
  const [guides, setGuides] = useState<{ x: number | null; y: number | null }>({ x: null, y: null });
  const dragRef = useRef<DragState | null>(null);

  // layout effect:首帧绘制前就报出视口尺寸,「适应画布」直接以正确缩放上屏(不先按 100% 画一帧再跳)
  useLayoutEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    // 零尺寸不是视口尺寸(截图工具的仿真切换、瞬时隐藏都会报一次 0×0):忽略——
    // 实测教训:照单全收会让缩放先跌到 25% 下限再弹回,截到的帧时对时错
    const report = (): void => {
      if (el.clientWidth > 0 && el.clientHeight > 0) onViewportSize({ w: el.clientWidth, h: el.clientHeight });
    };
    report();
    const ro = new ResizeObserver(report);
    ro.observe(el);
    return () => ro.disconnect();
  }, [onViewportSize]);

  const framePoint = (clientX: number, clientY: number): { x: number; y: number } => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return { x: Math.round((clientX - rect.left) / zoom), y: Math.round((clientY - rect.top) / zoom) };
  };

  const beginDrag = (node: BoardNode, mode: "move" | "resize", e: PointerEvent<HTMLElement>): void => {
    const p = framePoint(e.clientX, e.clientY);
    dragRef.current = { id: node.id, mode, px: p.x, py: p.y, ox: node.x, oy: node.y, ow: node.w, oh: node.h };
    e.currentTarget.setPointerCapture(e.pointerId);
    onSelect(node.id);
  };

  const moveDrag = (e: PointerEvent<HTMLElement>): void => {
    const d = dragRef.current;
    if (!d) return;
    const node = board.nodes.find((n) => n.id === d.id);
    if (!node) return;
    const p = framePoint(e.clientX, e.clientY);
    const dx = p.x - d.px;
    const dy = p.y - d.py;
    if (d.mode === "resize") {
      const w = clamp(Math.round(d.ow + dx), LIMITS.minW, frame.w - d.ox);
      const h = clamp(Math.round(d.oh + dy), LIMITS.minH, frame.h - d.oy);
      // 拉出来的高落在舞台比例高的 6px 内 → 仍按比例跟随;明显偏离才锁定高度
      const fit = stageNodeHeight({ ...node, w });
      const follows = Math.abs(h - fit) <= GUIDE_TOL / zoom;
      if (w !== node.w || h !== node.h || node.hAuto !== follows) onGeometry(node.id, { w, h: follows ? fit : h, hAuto: follows });
      return;
    }
    const others = board.nodes.filter((n) => n.id !== d.id);
    const snapped = snapMove(d.ox + dx, d.oy + dy, d.ow, d.oh, others, frame.w, frame.h);
    setGuides((g) => (g.x === snapped.gx && g.y === snapped.gy ? g : { x: snapped.gx, y: snapped.gy }));
    if (snapped.x !== node.x || snapped.y !== node.y) onGeometry(node.id, { x: snapped.x, y: snapped.y });
  };

  const endDrag = (e: PointerEvent<HTMLElement>): void => {
    if (!dragRef.current) return;
    dragRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    setGuides({ x: null, y: null });
  };

  const onDragOver = (e: DragEvent<HTMLDivElement>): void => {
    if (!e.dataTransfer.types.includes(ENTRY_DRAG_TYPE)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
    if (!dropHover) setDropHover(true);
  };
  const onDragLeave = (e: DragEvent<HTMLDivElement>): void => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDropHover(false);
  };
  const onDrop = (e: DragEvent<HTMLDivElement>): void => {
    e.preventDefault();
    setDropHover(false);
    const entry = e.dataTransfer.getData(ENTRY_DRAG_TYPE);
    if (!entry) return;
    const p = framePoint(e.clientX, e.clientY);
    onDropEntry(entry, p.x, p.y);
  };

  return (
    <div
      className="wb-canvas-viewport"
      ref={viewportRef}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onPointerDown={(e) => {
        if (!(e.target as HTMLElement).closest(".wb-node")) onSelect(null);
      }}
    >
      <div
        className="wb-canvas-pad"
        style={{ width: frame.w * zoom + 48, height: frame.h * zoom + 48 }}
      >
        <div className="wb-frame-scale" style={{ width: frame.w * zoom, height: frame.h * zoom }}>
          <div
            ref={frameRef}
            className="wb-frame"
            data-drop={dropHover}
            style={{ width: frame.w, height: frame.h, transform: `scale(${zoom})`, background: board.bg === "transparent" ? undefined : board.bg }}
          >
            {board.nodes.map((node, index) => (
              <StudioNode
                key={node.id}
                node={node}
                index={index}
                selected={node.id === selectedId}
                locale={locale}
                frameW={frame.w}
                frameH={frame.h}
                onBarPointerDown={(n, e) => beginDrag(n, "move", e)}
                onResizePointerDown={(n, e) => beginDrag(n, "resize", e)}
                onPointerMove={moveDrag}
                onPointerUp={endDrag}
                onSelect={onSelect}
                onGeometry={onGeometry}
                onParams={onParams}
                onRemove={onRemove}
              />
            ))}
            {guides.x !== null && <span className="wb-guide wb-guide-x" style={{ left: guides.x }} aria-hidden="true" />}
            {guides.y !== null && <span className="wb-guide wb-guide-y" style={{ top: guides.y }} aria-hidden="true" />}
          </div>
        </div>
      </div>
      {board.nodes.length === 0 && (
        <p className="wb-empty-note">
          <strong>{dict.emptyTitle}</strong>
          {dict.emptyHint}
        </p>
      )}
    </div>
  );
}

interface StudioNodeProps {
  node: BoardNode;
  index: number;
  selected: boolean;
  locale: Locale;
  frameW: number;
  frameH: number;
  onBarPointerDown: (node: BoardNode, e: PointerEvent<HTMLElement>) => void;
  onResizePointerDown: (node: BoardNode, e: PointerEvent<HTMLElement>) => void;
  onPointerMove: (e: PointerEvent<HTMLElement>) => void;
  onPointerUp: (e: PointerEvent<HTMLElement>) => void;
  onSelect: (id: string | null) => void;
  onGeometry: (id: string, patch: GeometryPatch) => void;
  onParams: (id: string, overrides: Record<string, ParamValue>) => void;
  onRemove: (id: string) => void;
}

/**
 * 节点 = 顶部条(拖动 / 选中 / 键盘移动)+ 条目页舞台的等比缩略 + 右下拉伸柄。
 * demo 原样挂载,唯一的不同是 entryId 换成实例键 "entry@nodeId":
 * ParamStore 按这个字符串建表,所以同一条目的多个节点各有一份参数,面板与 demo 天然对上。
 */
function StudioNode({
  node,
  index,
  selected,
  locale,
  frameW,
  frameH,
  onBarPointerDown,
  onResizePointerDown,
  onPointerMove,
  onPointerUp,
  onSelect,
  onGeometry,
  onParams,
  onRemove,
}: StudioNodeProps) {
  const dict = t(locale).studio;
  const schema = useEntrySchema(node.entry);
  const Demo = useMemo(() => {
    const loader = demoLoader(node.entry);
    return loader ? lazy(loader) : null;
  }, [node.entry]);
  const key = instanceKey(node.entry, node.id);

  // 节点高不量内容:创建(makeNode)与导入(validateBoard)时都按舞台比例从宽算定,
  // 拉伸宽时同步改高;这里不再回填几何。

  // 面板调参 → 回写板的稀疏覆盖表(每个实例订阅一次)
  useEffect(() => {
    if (!schema) return;
    const store = getEntryStore(key, schema);
    return store.subscribe(() => onParams(node.id, overridesFromValues(schema, store.snapshot())));
  }, [schema, key, node.id, onParams]);

  // 外部覆盖(模板 / 导入 / 复制)落进 store;与 store 现状一致则不动——自己回写的不回灌
  const paramsJson = JSON.stringify(node.params ?? {});
  useEffect(() => {
    if (!schema) return;
    const store = getEntryStore(key, schema);
    if (JSON.stringify(overridesFromValues(schema, store.snapshot())) === paramsJson) return;
    store.reset();
    const params = JSON.parse(paramsJson) as Record<string, ParamValue>;
    for (const [name, value] of Object.entries(params)) store.set(name, value);
  }, [schema, key, paramsJson]);

  const onBarKeyDown = (e: KeyboardEvent<HTMLButtonElement>): void => {
    if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      onRemove(node.id);
      return;
    }
    const step = e.shiftKey ? 10 : 1;
    const dx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
    const dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
    if (dx === 0 && dy === 0) return;
    e.preventDefault();
    onGeometry(node.id, { x: clamp(node.x + dx, 0, frameW - node.w), y: clamp(node.y + dy, 0, frameH - node.h) });
  };

  const displayName = schema ? entryDisplayName(schema, locale) : node.entry;
  const aria = dict.nodeAria.replace("{id}", node.id).replace("{name}", displayName);
  const geometry = `${node.x},${node.y} · ${node.w}×${node.h}`;

  return (
    <div
      className="wb-node"
      role="group"
      aria-label={aria}
      data-node-id={node.id}
      data-selected={selected}
      data-x={node.x}
      data-y={node.y}
      data-w={node.w}
      data-h={node.h}
      data-hauto={node.hAuto ? "true" : "false"}
      style={{ left: node.x, top: node.y, width: node.w, height: node.h, zIndex: 10 + index }}
    >
      <button
        type="button"
        className="wb-node-bar"
        aria-current={selected ? "true" : undefined}
        onPointerDown={(e) => onBarPointerDown(node, e)}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onFocus={() => onSelect(node.id)}
        onKeyDown={onBarKeyDown}
      >
        <span className="wb-node-id" aria-hidden="true">
          {node.id}
        </span>
        <span className="wb-node-name">{displayName}</span>
        <span className="wb-node-geo" aria-hidden="true">
          {geometry}
        </span>
      </button>
      <div className="wb-node-body" data-atlas-specimen="" onPointerDown={() => onSelect(node.id)}>
        <div
          className="wb-scale"
          style={{
            width: STAGE.w,
            height: node.hAuto ? STAGE.h : Math.max(80, (node.h - NODE_BAR - 2) / stageScale(node)),
            transform: `scale(${stageScale(node)})`,
          }}
        >
          {schema && Demo ? (
            <Suspense fallback={<div className="wb-node-loading" role="status">{dict.loadingDemo}</div>}>
              {/* V33:locale 透传——板上节点的演示文案跟随白板页面语言(与条目页 DemoHost 同一口径) */}
              <Demo entryId={key} schema={schema} locale={locale} />
            </Suspense>
          ) : (
            <div className="wb-node-loading" role="status">
              {schema === null ? dict.missingDemo : dict.loadingDemo}
            </div>
          )}
        </div>
      </div>
      <button
        type="button"
        className="wb-node-resize"
        aria-label={dict.resizeAria.replace("{id}", node.id)}
        onPointerDown={(e) => onResizePointerDown(node, e)}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      />
    </div>
  );
}
