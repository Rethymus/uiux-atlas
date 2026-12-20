import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { EntrySchema, Locale, ParamValue } from "@/lib/types";
import { buildPrompt } from "@/lib/prompt";
import { normalizePaletteIndex } from "@/lib/palette-search.mjs";
import type { PaletteItem } from "@/lib/palette-types";
import {
  FRAMES,
  LIMITS,
  SHARE_PREFIX,
  buildBoardPrompt,
  buildShareUrl,
  createBoard,
  decodeBoardShare,
  frameOf,
  makeNode,
  nextNodeId,
  serializeBoard,
  tidyBoard,
  toBoardFile,
  validateBoard,
} from "@/lib/board.mjs";
import type { Board, BoardNode, BoardVerdict } from "@/lib/board.mjs";
import { STUDIO_TEMPLATES } from "@/data/studio-templates.mjs";
import { entryUrl, studioUrl, withBase } from "@/lib/urls";
import { downloadText, writeClipboard } from "@/lib/clipboard";
import { t } from "@/i18n/ui";
import { loadSchema } from "./studio-loaders";
import { StudioPalette } from "./StudioPalette";
import { StudioCanvas } from "./StudioCanvas";
import { StudioInspector } from "./StudioInspector";
import type { SavedBoardMeta } from "./StudioInspector";
import { StudioExport } from "./StudioExport";
import type { ExportMode } from "./StudioExport";
import { STUDIO_CSS } from "./studio-css";

type GeometryPatch = Partial<Pick<BoardNode, "x" | "y" | "w" | "h" | "hAuto">>;
type BoardPatch = Partial<Pick<Board, "name" | "bg" | "frame">>;
type Status = { text: string; level: "info" | "warn" | "error" };
type SchemaMap = Record<string, EntrySchema | null>;
type SavedStore = Record<string, { name: string; savedAt: string; nodes: number; json: string }>;

/** 上次编辑的板(自动保存);值 = serializeBoard 的 JSON 串 */
const CURRENT_KEY = "atlas-studio-current";
/** 命名保存的板:{ [id]: { name, savedAt, nodes, json } } */
const SAVED_KEY = "atlas-studio-saved";
/** 画布四周留白(px,缩放后);「适应画布」的换算用它 */
const CANVAS_GUTTER = 48;

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
const fileStem = (name: string): string =>
  name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, "-")
    .replace(/^-+|-+$/g, "") || "board";
/** 适应画布:整块画板缩进视口(宽高取较紧的一边),封顶 100%、下限 25%、步进 5% */
const fitZoom = (vw: number, vh: number, fw: number, fh: number): number =>
  Math.min(1, Math.max(0.25, Math.round(Math.min((vw - CANVAS_GUTTER) / fw, (vh - CANVAS_GUTTER) / fh) * 20) / 20));

function readSaved(): SavedStore {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as SavedStore) : {};
  } catch {
    return {};
  }
}

function savedMetas(store: SavedStore): SavedBoardMeta[] {
  return Object.entries(store)
    .map(([id, s]) => ({ id, name: s.name, savedAt: s.savedAt, nodes: s.nodes }))
    .sort((a, b) => b.savedAt.localeCompare(a.savedAt));
}

/**
 * 白板(/studio/ 的岛屿;client:only,整页交互都在客户端,无服务端状态):
 *   条目库(左)→ 画布(中)→ 检查器 / 导出(右)。
 * 数据形状与编译器全在 src/lib/board.mjs(与 MCP、门禁同一份);这里只做状态编排:
 *   · 板是唯一事实源;节点 demo 的参数经 store 订阅回写成稀疏覆盖表;
 *   · 上板顺序:分享链接 → 本浏览器上次编辑 → 首个模板;
 *   · 自动保存(400ms 去抖)+ 命名保存 + 板文件导入导出 + 分享链接。
 */
export default function Studio({ locale }: { locale: Locale }) {
  const dict = t(locale).studio;
  const [ready, setReady] = useState(false);
  const [board, setBoard] = useState<Board>(() => createBoard("free"));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [view, setView] = useState<"edit" | "export">("edit");
  const [mode, setMode] = useState<ExportMode>("full");
  const [schemas, setSchemas] = useState<SchemaMap>({});
  const [palette, setPalette] = useState<{ state: "loading" | "ready" | "error"; items: PaletteItem[] }>({ state: "loading", items: [] });
  const [status, setStatus] = useState<Status | null>(null);
  const [zoom, setZoom] = useState(1);
  const [autoFit, setAutoFit] = useState(true);
  const [viewport, setViewport] = useState({ w: 0, h: 0 });
  const [saved, setSaved] = useState<SavedBoardMeta[]>([]);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // 回调里读最新板 / schema 用(回调自身保持引用稳定,子组件不必因每次编辑而重订阅)
  const boardRef = useRef(board);
  const schemasRef = useRef(schemas);
  useEffect(() => {
    boardRef.current = board;
    schemasRef.current = schemas;
  });

  const resolveEntry = useCallback((id: string): EntrySchema | null => schemasRef.current[id] ?? null, []);

  const mergeSchemas = useCallback((map: SchemaMap): void => {
    setSchemas((prev) => {
      const keys = Object.keys(map);
      if (keys.every((k) => k in prev && prev[k] === map[k])) return prev;
      return { ...prev, ...map };
    });
  }, []);

  /** 换板:落状态、清选中、把涉及条目的 schema 取齐 */
  const adoptBoard = useCallback(
    (next: Board, note?: Status): void => {
      setBoard(next);
      setSelectedId(null);
      setShareUrl(null);
      setStatus(note ?? null);
      void Promise.all(next.nodes.map((n) => loadSchema(n.entry))).then((list): void => {
        const map: SchemaMap = {};
        next.nodes.forEach((n, i) => {
          map[n.entry] = list[i];
        });
        mergeSchemas(map);
      });
    },
    [mergeSchemas],
  );

  /** 外部板 → 合法 Board:先按节点条目取齐 schema 再判(判的时候 schema 可能还没载入) */
  const loadThenValidate = useCallback(
    async (json: unknown): Promise<BoardVerdict> => {
      const nodes = (json as { nodes?: Array<{ entry?: unknown }> })?.nodes;
      const entries = Array.isArray(nodes)
        ? nodes.map((n) => n?.entry).filter((e): e is string => typeof e === "string")
        : [];
      const map: SchemaMap = {};
      await Promise.all(
        [...new Set(entries)].map(async (id) => {
          map[id] = await loadSchema(id);
        }),
      );
      mergeSchemas(map);
      return validateBoard(json, (id) => map[id] ?? null);
    },
    [mergeSchemas],
  );

  const importJson = useCallback(
    async (json: unknown, kind: "share" | "file"): Promise<void> => {
      const verdict = await loadThenValidate(json);
      if (!verdict.board) {
        const text = kind === "share" ? dict.statusShareFail : dict.statusImportFail;
        setStatus({ text: text.replace("{msg}", verdict.errors.join("; ")), level: "error" });
        return;
      }
      let note: Status | undefined;
      if (verdict.warnings.length > 0) {
        note = { text: dict.statusCorrected.replace("{n}", String(verdict.warnings.length)), level: "warn" };
      } else if (kind === "file") {
        note = {
          text: dict.statusImported.replace("{name}", verdict.board.name || dict.boardNamePlaceholder).replace("{n}", String(verdict.board.nodes.length)),
          level: "info",
        };
      }
      adoptBoard(verdict.board, note);
    },
    [loadThenValidate, adoptBoard, dict],
  );

  const refreshSaved = useCallback((): void => setSaved(savedMetas(readSaved())), []);

  // 上板:分享链接 → 上次编辑 → 首个模板;同时取条目库索引(仅挂载时执行一次)
  useEffect(() => {
    let alive = true;
    (async (): Promise<void> => {
      refreshSaved();
      try {
        const hash = window.location.hash;
        if (hash.startsWith(SHARE_PREFIX)) {
          window.history.replaceState(null, "", window.location.pathname + window.location.search);
          const first = decodeBoardShare(hash, () => null);
          if (first.json !== undefined) {
            await importJson(first.json, "share");
            if (alive) setReady(true);
            return;
          }
          if (alive) setStatus({ text: dict.statusShareFail.replace("{msg}", first.errors.join("; ")), level: "error" });
        } else {
          const raw = localStorage.getItem(CURRENT_KEY);
          if (raw) {
            const verdict = await loadThenValidate(JSON.parse(raw));
            if (verdict.board) {
              adoptBoard(verdict.board);
              if (alive) setReady(true);
              return;
            }
          }
        }
      } catch {
        // 上次编辑损坏或隐私模式禁存储:回落模板,不打断
      }
      if (!alive) return;
      adoptBoard(clone(STUDIO_TEMPLATES[0].board));
      setReady(true);
    })();
    fetch(withBase("registry/palette.json"))
      .then((r) => {
        if (!r.ok) throw new Error(`palette.json ${r.status}`);
        return r.json();
      })
      .then((json) => {
        if (alive) setPalette({ state: "ready", items: normalizePaletteIndex(json).entries });
      })
      .catch(() => {
        if (alive) setPalette((p) => ({ state: "error", items: p.items }));
      });
    return () => {
      alive = false;
    };
  }, []);

  // 自动保存(400ms 去抖);不盖掉导入 / 模板这类一次性回执
  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(CURRENT_KEY, serializeBoard(board));
        const savedText = dict.statusSaved;
        setStatus((s) => (s === null || s.text === savedText ? { text: savedText, level: "info" } : s));
      } catch {
        // 配额满 / 隐私模式:静默——下载板文件仍可带走
      }
    }, 400);
    return () => window.clearTimeout(timer);
  }, [board, ready, dict]);

  // 适应画布:视口尺寸或画布尺寸变了,且用户没手动改过缩放
  useEffect(() => {
    const f = frameOf(board);
    if (autoFit) setZoom(fitZoom(viewport.w, viewport.h, f.w, f.h));
  }, [viewport, autoFit, board.frame]);

  // 节点高度不量内容:模板与新节点的高都由 stageNodeHeight 从宽算出(校验也按同一式归一),
  // 所以没有「量完再整理」这一步;行距整理只走工具栏的手动按钮(tidyBoard)。

  /* ── 节点操作 ── */
  const onGeometry = useCallback((id: string, patch: GeometryPatch): void => {
    setBoard((b) => ({ ...b, nodes: b.nodes.map((n) => (n.id === id ? { ...n, ...patch } : n)) }));
  }, []);

  const onParams = useCallback((id: string, overrides: Record<string, ParamValue>): void => {
    const json = JSON.stringify(overrides);
    setBoard((b) => ({
      ...b,
      nodes: b.nodes.map((n) => {
        if (n.id !== id || json === JSON.stringify(n.params ?? {})) return n;
        const next = { ...n };
        if (Object.keys(overrides).length > 0) next.params = overrides;
        else delete next.params;
        return next;
      }),
    }));
  }, []);

  const addNode = useCallback(
    (entry: string, x?: number, y?: number): void => {
      const b = boardRef.current;
      if (b.nodes.length >= LIMITS.nodes) {
        setStatus({ text: dict.limitReached.replace("{n}", String(LIMITS.nodes)), level: "warn" });
        return;
      }
      const frame = frameOf(b);
      const w = Math.min(432, frame.w - CANVAS_GUTTER);
      // 默认落点:最靠下的节点之下;画布快满时从左上角起阶梯错开,不全叠在底边同一点
      const lowest = b.nodes.reduce((m, n) => Math.max(m, n.y + n.h), 24);
      const autoY = lowest + 40 <= frame.h - 120 ? lowest + 16 : 24 + (b.nodes.length % 7) * 28;
      const node = makeNode(b, entry, (x ?? frame.w / 2) - w / 2, (y ?? autoY) - 24, w);
      setBoard((prev) => (prev.nodes.length >= LIMITS.nodes ? prev : { ...prev, nodes: [...prev.nodes, node] }));
      setSelectedId(node.id);
      setView("edit");
      void loadSchema(entry).then((s): void => mergeSchemas({ [entry]: s }));
    },
    [dict, mergeSchemas],
  );

  const removeNode = useCallback((id: string): void => {
    setBoard((b) => ({ ...b, nodes: b.nodes.filter((n) => n.id !== id) }));
    setSelectedId((s) => (s === id ? null : s));
  }, []);

  const duplicateNode = useCallback((id: string): void => {
    const b = boardRef.current;
    const src = b.nodes.find((n) => n.id === id);
    if (!src || b.nodes.length >= LIMITS.nodes) return;
    const frame = frameOf(b);
    const node: BoardNode = {
      ...clone(src),
      id: nextNodeId(b),
      x: clamp(src.x + 16, 0, frame.w - src.w),
      y: clamp(src.y + 16, 0, Math.max(0, frame.h - src.h)),
    };
    setBoard((prev) => (prev.nodes.length >= LIMITS.nodes ? prev : { ...prev, nodes: [...prev.nodes, node] }));
    setSelectedId(node.id);
  }, []);

  const moveZ = useCallback((id: string, dir: -1 | 1): void => {
    setBoard((b) => {
      const i = b.nodes.findIndex((n) => n.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= b.nodes.length) return b;
      const nodes = [...b.nodes];
      [nodes[i], nodes[j]] = [nodes[j], nodes[i]];
      return { ...b, nodes };
    });
  }, []);

  const patchBoard = useCallback((patch: BoardPatch): void => {
    setBoard((b) => {
      const draft = { ...b, ...patch };
      if (!patch.frame) return draft;
      // 画布变小:节点经同一套校验钳入画布(与导入同一口径)
      return validateBoard(clone(draft), (id) => schemasRef.current[id] ?? null).board ?? b;
    });
  }, []);

  const applyTemplate = useCallback(
    (id: string): void => {
      const tpl = STUDIO_TEMPLATES.find((x) => x.id === id);
      if (!tpl) return;
      adoptBoard(clone(tpl.board), { text: dict.statusTemplate.replace("{name}", tpl.name[locale]), level: "info" });
      setAutoFit(true);
      setView("edit");
    },
    [adoptBoard, dict, locale],
  );

  const clearBoard = useCallback((): void => {
    const cur = boardRef.current;
    adoptBoard({ ...createBoard("free"), frame: cur.frame, name: cur.name }, { text: dict.statusCleared, level: "info" });
  }, [adoptBoard, dict]);

  /* ── 命名保存 ── */
  const saveCurrent = useCallback(
    (name: string): void => {
      const b = boardRef.current;
      const store = readSaved();
      store[Date.now().toString(36)] = {
        name,
        savedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
        nodes: b.nodes.length,
        json: serializeBoard(b),
      };
      try {
        localStorage.setItem(SAVED_KEY, JSON.stringify(store));
        refreshSaved();
      } catch {
        setStatus({ text: dict.copyFailed, level: "error" });
      }
    },
    [refreshSaved, dict],
  );
  const loadSaved = useCallback(
    async (id: string): Promise<void> => {
      const item = readSaved()[id];
      if (item) await importJson(JSON.parse(item.json), "file");
    },
    [importJson],
  );
  const deleteSaved = useCallback(
    (id: string): void => {
      const store = readSaved();
      delete store[id];
      try {
        localStorage.setItem(SAVED_KEY, JSON.stringify(store));
      } catch {
        // 写不进就只在本次会话里移除
      }
      refreshSaved();
    },
    [refreshSaved],
  );

  /* ── 导出 ── */
  // 条目 schema 尚未取齐时不出 prompt:宁可不导,也不导出缺节点的半成品
  const nodesPending = board.nodes.some((n) => !(n.entry in schemas));
  const prompt = useMemo(
    () =>
      view !== "export" || nodesPending
        ? null
        : buildBoardPrompt(board, {
            locale,
            mode,
            renderNode: buildPrompt,
            resolveEntry,
            entryUrl: (id, l) => new URL(entryUrl(l, id), window.location.origin).href,
            sourceUrl: new URL(studioUrl(locale), window.location.origin).href,
          }),
    [board, view, mode, locale, resolveEntry, schemas, nodesPending],
  );
  const stem = fileStem(board.name || dict.boardNamePlaceholder);

  const onShare = useCallback(async (): Promise<boolean> => {
    const url = buildShareUrl(window.location.href, boardRef.current);
    setShareUrl(url);
    try {
      return await writeClipboard(url);
    } catch {
      return false;
    }
  }, []);
  const onCopy = useCallback(async (): Promise<boolean> => {
    if (prompt === null) return false;
    try {
      return await writeClipboard(prompt);
    } catch {
      return false;
    }
  }, [prompt]);

  const frame = frameOf(board);
  const selected = board.nodes.find((n) => n.id === selectedId) ?? null;

  return (
    <div className="wb-app" data-wb-ready={ready} data-wb-lang={locale}>
      <style>{STUDIO_CSS}</style>
      {!ready ? (
        <p className="wb-status">{dict.loading}</p>
      ) : (
        <>
          <div className="wb-toolbar" role="group" aria-label={dict.title}>
            <input
              className="wb-name"
              type="text"
              aria-label={dict.boardName}
              placeholder={dict.boardNamePlaceholder}
              value={board.name}
              maxLength={LIMITS.name}
              onChange={(e) => patchBoard({ name: e.target.value })}
            />
            <label className="wb-group">
              <span className="wb-sr">{dict.template}</span>
              <select className="wb-select" value="" data-act="template" onChange={(e) => applyTemplate(e.target.value)}>
                <option value="">{dict.templatePick}</option>
                {STUDIO_TEMPLATES.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.name[locale]}
                  </option>
                ))}
              </select>
            </label>
            <label className="wb-group">
              <span className="wb-sr">{dict.frame}</span>
              <select
                className="wb-select"
                value={frame.id}
                data-act="frame"
                onChange={(e) => {
                  const preset = FRAMES.find((f) => f.id === e.target.value);
                  if (!preset) return;
                  patchBoard({ frame: { ...preset } });
                  setAutoFit(true);
                }}
              >
                {FRAMES.map((f) => (
                  <option key={f.id} value={f.id}>
                    {dict.frames[f.id]}
                  </option>
                ))}
              </select>
            </label>
            <div className="wb-group" role="group" aria-label={dict.zoomFit}>
              <button
                type="button"
                className="wb-btn"
                data-act="zoom-out"
                aria-label={dict.zoomOut}
                onClick={() => {
                  setAutoFit(false);
                  setZoom((z) => clamp(Math.round(z * 0.8 * 20) / 20, 0.25, 2));
                }}
              >
                −
              </button>
              <span className="wb-node-geo" data-wb-zoom>
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                className="wb-btn"
                data-act="zoom-in"
                aria-label={dict.zoomIn}
                onClick={() => {
                  setAutoFit(false);
                  setZoom((z) => clamp(Math.round(z * 1.25 * 20) / 20, 0.25, 2));
                }}
              >
                +
              </button>
              <button type="button" className="wb-btn" data-act="zoom-fit" aria-pressed={autoFit} onClick={() => setAutoFit(true)}>
                {dict.zoomFit}
              </button>
            </div>
            <button type="button" className="wb-btn" data-act="tidy" disabled={board.nodes.length === 0} onClick={() => setBoard((b) => tidyBoard(b))}>
              {dict.tidy}
            </button>
            <button type="button" className="wb-btn" data-act="import" onClick={() => fileRef.current?.click()}>
              {dict.importBoard}
            </button>
            <button
              type="button"
              className="wb-btn wb-btn-primary"
              data-act="export"
              aria-pressed={view === "export"}
              onClick={() => setView(view === "export" ? "edit" : "export")}
            >
              {dict.exportTitle}
            </button>
            <p className="wb-status" role="status" data-level={status?.level ?? "info"}>
              {status?.text ?? ""}
            </p>
            <input
              ref={fileRef}
              type="file"
              accept=".json,application/json"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                void file
                  .text()
                  .then((text) => JSON.parse(text) as unknown)
                  .then((json) => importJson(json, "file"))
                  .catch(() => setStatus({ text: dict.statusImportFail.replace("{msg}", "JSON"), level: "error" }));
              }}
            />
          </div>
          <StudioPalette items={palette.items} locale={locale} state={palette.state} onPick={(entry) => addNode(entry)} />
          <StudioCanvas
            board={board}
            selectedId={selectedId}
            zoom={zoom}
            locale={locale}
            onSelect={setSelectedId}
            onGeometry={onGeometry}
            onParams={onParams}
            onRemove={removeNode}
            onDropEntry={(entry, x, y) => addNode(entry, x, y)}
            onViewportSize={setViewport}
          />
          {view === "export" ? (
            <StudioExport
              prompt={prompt}
              nodeCount={board.nodes.length}
              shareUrl={shareUrl}
              mode={mode}
              locale={locale}
              onMode={setMode}
              onCopy={onCopy}
              onDownloadMd={() => {
                if (prompt !== null) downloadText(`${stem}.md`, prompt, "text/markdown;charset=utf-8");
              }}
              onDownloadBoard={() => downloadText(`${stem}.atlas-board.json`, toBoardFile(boardRef.current), "application/json;charset=utf-8")}
              onShare={onShare}
              onBack={() => setView("edit")}
            />
          ) : (
            <StudioInspector
              board={board}
              node={selected}
              schema={selected ? schemas[selected.entry] : undefined}
              locale={locale}
              saved={saved}
              onGeometry={onGeometry}
              onBoard={patchBoard}
              onSelect={setSelectedId}
              onRaise={(id) => moveZ(id, 1)}
              onLower={(id) => moveZ(id, -1)}
              onDuplicate={duplicateNode}
              onRemove={removeNode}
              onClear={clearBoard}
              onSave={saveCurrent}
              onLoadSaved={(id) => void loadSaved(id)}
              onDeleteSaved={deleteSaved}
            />
          )}
        </>
      )}
    </div>
  );
}
