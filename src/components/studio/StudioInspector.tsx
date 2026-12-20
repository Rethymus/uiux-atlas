import { useMemo, useState } from "react";
import type { EntrySchema, Locale } from "@/lib/types";
import ParamPanel from "@/components/ParamPanel";
import { FRAMES, LIMITS, entryDisplayName, frameOf, instanceKey } from "@/lib/board.mjs";
import type { Board, BoardNode } from "@/lib/board.mjs";
import { entryUrl } from "@/lib/urls";
import { t } from "@/i18n/ui";
import { STUDIO_ENTRY_NOTES } from "@/data/studio-entry-notes.mjs";

type GeometryPatch = Partial<Pick<BoardNode, "x" | "y" | "w" | "h" | "hAuto">>;
type BoardPatch = Partial<Pick<Board, "name" | "bg" | "frame">>;

/** 本浏览器已保存板的索引项(板本体仍以 serializeBoard 的 JSON 串存在 localStorage) */
export interface SavedBoardMeta {
  id: string;
  name: string;
  savedAt: string;
  nodes: number;
}

interface StudioInspectorProps {
  board: Board;
  node: BoardNode | null;
  schema: EntrySchema | null | undefined;
  locale: Locale;
  saved: SavedBoardMeta[];
  onGeometry: (id: string, patch: GeometryPatch) => void;
  onBoard: (patch: BoardPatch) => void;
  onSelect: (id: string | null) => void;
  onRaise: (id: string) => void;
  onLower: (id: string) => void;
  onDuplicate: (id: string) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
  onSave: (name: string) => void;
  onLoadSaved: (id: string) => void;
  onDeleteSaved: (id: string) => void;
}

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

/** 数字框:聚焦时可自由键入,失焦 / 回车提交(取整并钳入范围),Esc 还原 */
function NumField({ label, name, value, min, max, onCommit }: { label: string; name: string; value: number; min: number; max: number; onCommit: (v: number) => void }) {
  const [text, setText] = useState(String(value));
  const [focused, setFocused] = useState(false);
  const commit = (): void => {
    const n = Number(text);
    if (text.trim() !== "" && Number.isFinite(n) && n !== value) onCommit(clamp(Math.round(n), min, max));
    setFocused(false);
  };
  return (
    <label className="wb-field">
      <span aria-hidden="true">{label}</span>
      <input
        className="wb-num"
        type="number"
        inputMode="numeric"
        aria-label={`${name} ${label}`}
        value={focused ? text : String(value)}
        min={min}
        max={max}
        onChange={(e) => setText(e.target.value)}
        onFocus={(e) => {
          setText(String(value));
          setFocused(true);
          e.target.select();
        }}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commit();
          } else if (e.key === "Escape") {
            setText(String(value));
            setFocused(false);
          }
        }}
      />
    </label>
  );
}

/**
 * 检查器(右栏):选中节点 → 几何 + 层序 + 该实例的参数面板(ParamPanel 原样复用,
 * entryId 传实例键,与节点里的 demo 共享同一份 ParamStore);未选中 → 画板设置、
 * 节点清单与本浏览器保存的板。
 */
export function StudioInspector({
  board,
  node,
  schema,
  locale,
  saved,
  onGeometry,
  onBoard,
  onSelect,
  onRaise,
  onLower,
  onDuplicate,
  onRemove,
  onClear,
  onSave,
  onLoadSaved,
  onDeleteSaved,
}: StudioInspectorProps) {
  const dict = t(locale).studio;
  const frame = frameOf(board);
  const [saveName, setSaveName] = useState(board.name);

  // 板上真出现的样式互扰对(名单 = 生成文件 STUDIO_ENTRY_NOTES.conflicts):只在有的时候提示。
  // 影响的只是画布预览——导出的 Prompt 由条目参数编译,不读画布 DOM。
  const conflicts = useMemo(() => {
    const on = new Set(board.nodes.map((n) => n.entry));
    return STUDIO_ENTRY_NOTES.conflicts.filter((c) => {
      const [a, b] = c.split("|");
      return on.has(a) && on.has(b);
    });
  }, [board.nodes]);
  const conflictNote =
    conflicts.length > 0 && (
      <p className="wb-sub wb-warn" data-wb-conflicts={conflicts.length} role="status">
        {dict.conflictNotice.replace("{n}", String(conflicts.length)).replace("{list}", conflicts.slice(0, 3).map((c) => c.split("|")[2]).join(" / "))}
      </p>
    );

  if (node) {
    const displayName = schema ? entryDisplayName(schema, locale) : node.entry;
    const instances = board.nodes.filter((n) => n.entry === node.entry).length;
    const fixedId = node.entry in STUDIO_ENTRY_NOTES.sharedIds && instances > 1;
    const globalFx = STUDIO_ENTRY_NOTES.globalFx.includes(node.entry);
    const geometryName = dict.geometry;
    return (
      <aside className="wb-pane wb-inspector" aria-label={dict.inspectorNode}>
        {conflictNote}
        <div className="wb-sec">
          <p className="wb-sec-title">
            {dict.inspectorNode} {node.id}
          </p>
          <h2 className="wb-head-name">{displayName}</h2>
          <p className="wb-sub">{node.entry}</p>
          <a className="wb-link" href={entryUrl(locale, node.entry)} target="_blank" rel="noopener noreferrer">
            {dict.openEntry}
          </a>
          {fixedId && <p className="wb-sub">{dict.tipFixedId}</p>}
          {globalFx && <p className="wb-sub">{dict.tipGlobal}</p>}
        </div>
        <div className="wb-sec">
          <p className="wb-sec-title">{geometryName}</p>
          <div className="wb-fields">
            <NumField label="x" name={geometryName} value={node.x} min={0} max={frame.w - node.w} onCommit={(v) => onGeometry(node.id, { x: v })} />
            <NumField label="y" name={geometryName} value={node.y} min={0} max={frame.h - node.h} onCommit={(v) => onGeometry(node.id, { y: v })} />
            <NumField label="w" name={geometryName} value={node.w} min={LIMITS.minW} max={frame.w - node.x} onCommit={(v) => onGeometry(node.id, { w: v })} />
            <NumField label="h" name={geometryName} value={node.h} min={LIMITS.minH} max={frame.h - node.y} onCommit={(v) => onGeometry(node.id, { h: v, hAuto: false })} />
          </div>
          {!node.hAuto && (
            <button type="button" className="wb-btn" onClick={() => onGeometry(node.id, { hAuto: true })}>
              {dict.fitHeight}
            </button>
          )}
        </div>
        <div className="wb-sec">
          <div className="wb-actions">
            <button type="button" className="wb-btn" onClick={() => onRaise(node.id)}>
              {dict.raise}
            </button>
            <button type="button" className="wb-btn" onClick={() => onLower(node.id)}>
              {dict.lower}
            </button>
            <button type="button" className="wb-btn" onClick={() => onDuplicate(node.id)}>
              {dict.duplicate}
            </button>
            <button type="button" className="wb-btn wb-danger" onClick={() => onRemove(node.id)}>
              {dict.remove}
            </button>
          </div>
        </div>
        {schema ? (
          <ParamPanel key={instanceKey(node.entry, node.id)} entryId={instanceKey(node.entry, node.id)} schema={schema} locale={locale} />
        ) : (
          <p className="wb-sub">{schema === null ? dict.missingDemo : dict.loadingDemo}</p>
        )}
      </aside>
    );
  }

  return (
    <aside className="wb-pane wb-inspector" aria-label={dict.inspectorBoard}>
      {conflictNote}
      <div className="wb-sec">
        <p className="wb-sec-title">{dict.howTitle}</p>
        <ol className="wb-how">
          <li>{dict.how1}</li>
          <li>{dict.how2}</li>
          <li>{dict.how3}</li>
        </ol>
      </div>
      <div className="wb-sec">
        <p className="wb-sec-title">{dict.inspectorBoard}</p>
        <label className="wb-field">
          <span>{dict.frame}</span>
          <select
            className="wb-select"
            aria-label={dict.frame}
            value={frame.id}
            onChange={(e) => {
              const preset = FRAMES.find((f) => f.id === e.target.value);
              if (preset) onBoard({ frame: { ...preset } });
            }}
          >
            {FRAMES.map((f) => (
              <option key={f.id} value={f.id}>
                {dict.frames[f.id]}
              </option>
            ))}
          </select>
        </label>
        {frame.id === "free" && (
          <div className="wb-fields">
            <NumField label={dict.frameW} name={dict.frame} value={frame.w} min={240} max={LIMITS.maxSide} onCommit={(v) => onBoard({ frame: { ...frame, w: v } })} />
            <NumField label={dict.frameH} name={dict.frame} value={frame.h} min={240} max={LIMITS.maxSide} onCommit={(v) => onBoard({ frame: { ...frame, h: v } })} />
          </div>
        )}
        <label className="wb-field">
          <span>{dict.bg}</span>
          <input
            className="wb-num"
            type="color"
            aria-label={dict.bg}
            value={board.bg === "transparent" ? "#ffffff" : board.bg}
            onChange={(e) => onBoard({ bg: e.target.value })}
          />
        </label>
        <p className="wb-sub">{dict.nodesCount.replace("{n}", String(board.nodes.length))}</p>
      </div>
      <div className="wb-sec">
        <p className="wb-sec-title">{dict.boardNodes}</p>
        {board.nodes.length === 0 ? (
          <p className="wb-sub">{dict.noSelection}</p>
        ) : (
          <ul className="wb-node-list">
            {board.nodes.map((n) => (
              <li key={n.id}>
                <button type="button" onClick={() => onSelect(n.id)} data-node-id={n.id}>
                  <span>
                    {n.id} · {n.entry}
                  </span>
                  <span aria-hidden="true">
                    {n.x},{n.y}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="wb-sec">
        <p className="wb-sec-title">{dict.saveTitle}</p>
        <label className="wb-field">
          <span>{dict.boardName}</span>
          <input
            className="wb-num"
            type="text"
            aria-label={dict.saveName}
            value={saveName}
            maxLength={LIMITS.name}
            onChange={(e) => setSaveName(e.target.value)}
          />
        </label>
        <button type="button" className="wb-btn" onClick={() => onSave(saveName.trim() || board.name)}>
          {dict.save}
        </button>
        <p className="wb-sec-title">{dict.savedList}</p>
        {saved.length === 0 ? (
          <p className="wb-sub">{dict.savedEmpty}</p>
        ) : (
          <ul className="wb-node-list">
            {saved.map((s) => (
              <li key={s.id}>
                <button type="button" onClick={() => onLoadSaved(s.id)} data-saved-id={s.id}>
                  <span>{s.name || dict.boardNamePlaceholder}</span>
                  <span aria-hidden="true">{s.savedAt}</span>
                </button>
                <button type="button" className="wb-btn" onClick={() => onDeleteSaved(s.id)} aria-label={`${dict.deleteSaved} ${s.name}`}>
                  {dict.deleteSaved}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="wb-sec">
        <button
          type="button"
          className="wb-btn wb-danger"
          disabled={board.nodes.length === 0}
          onClick={() => {
            if (window.confirm(dict.clearConfirm)) onClear();
          }}
        >
          {dict.clearBoard}
        </button>
      </div>
    </aside>
  );
}
