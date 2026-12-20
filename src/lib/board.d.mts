import type { EntrySchema, Locale, ParamValue, SnapshotItem } from "./types";

export interface BoardNode {
  /** 节点 id,形如 "n1" */
  id: string;
  /** 条目 id,形如 "components/switch" */
  entry: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** true = 高度跟随内容(实测值同步回 h);手动拉伸后为 false */
  hAuto?: boolean;
  /** 稀疏覆盖表:只存与条目官方默认不同的参数 */
  params?: Record<string, ParamValue>;
}

export interface BoardFrame {
  id: "phone" | "tablet" | "desktop" | "free";
  w: number;
  h: number;
}

export interface Board {
  v: 1;
  name: string;
  frame: BoardFrame;
  /** 画布背景:transparent 或 hex / oklch 字面量 */
  bg: string;
  nodes: BoardNode[];
}

export interface BoardVerdict {
  board: Board | null;
  errors: string[];
  warnings: string[];
  /** 解析出的原始对象(仅分享链接解码返回;调用方据此预取条目 schema 后复判) */
  json?: unknown;
}

export interface LayoutRow {
  y: number;
  h: number;
  members: BoardNode[];
  gaps: number[];
  gap: number | null;
  kind: "single" | "row" | "stack";
}

export interface BoardPromptCtx {
  locale: Locale;
  mode?: "full" | "compact";
  renderNode?: (schema: EntrySchema, snapshot: SnapshotItem[], locale: Locale, entryUrl: string, entryId: string) => string;
  resolveEntry: (id: string) => EntrySchema | null;
  entryUrl?: (id: string, locale: Locale) => string;
  sourceUrl?: string;
}

export type { EntrySchema };
export const BOARD_VERSION: 1;
export const INSTANCE_SEP: string;
export const BOARD_FILE_TYPE: string;
export const SHARE_PREFIX: string;
export const DEFAULT_BG: string;
export const FRAMES: BoardFrame[];
/** 节点内演示舞台的原生尺寸 = 条目页演示舞台桌面档(842×560,实测) */
export const STAGE: { w: number; h: number };
/** 节点顶部条高度(px) */
export const NODE_BAR: number;
export function stageScale(node: BoardNode): number;
export function stageNodeHeight(node: BoardNode): number;
export const LIMITS: { nodes: number; name: number; minW: number; minH: number; maxSide: number; shareChars: number };
export function instanceKey(entry: string, nodeId: string): string;
export function isInstanceKey(key: unknown): boolean;
export function baseEntryId(key: string): string;
export function entryDisplayName(schema: EntrySchema, locale: Locale): string;
export function frameOf(board: Board | null | undefined): BoardFrame;
export function createBoard(frameId?: string, name?: string): Board;
export function nextNodeId(board: Board): string;
export function makeNode(board: Board, entry: string, x: number, y: number, w?: number): BoardNode;
export function effectiveSnapshot(node: BoardNode, schema: EntrySchema): SnapshotItem[];
export function nodeOverrides(node: BoardNode, schema: EntrySchema): SnapshotItem[];
export function overridesFromValues(schema: EntrySchema, values: Record<string, unknown>): Record<string, ParamValue>;
export function validateBoard(input: unknown, resolveEntry: (id: string) => EntrySchema | null): BoardVerdict;
export function serializeBoard(board: Board): string;
export function layoutTree(board: Board): { frame: BoardFrame; rows: LayoutRow[] };
export function framePadding(board: Board): { top: number; right: number; bottom: number; left: number };
/** 纵向整理:行聚类不变,首行不动,其后每行 = 上一行底部 + gap;x / 宽 / z 序不动 */
export function tidyBoard(board: Board, gap?: number): Board;
export function layoutLines(board: Board, locale?: Locale): string[];
export function wireframe(board: Board, maxCols?: number): string[];
export function compactNodePrompt(text: string): string;
export function buildBoardPrompt(board: Board, ctx: BoardPromptCtx): string;
export function boardSpec(board: Board, ctx: BoardPromptCtx): Record<string, unknown>;
export function encodeBoard(board: Board): string;
export function buildShareUrl(pageUrl: string, board: Board): string;
export function decodeBoardShare(input: string, resolveEntry: (id: string) => EntrySchema | null): BoardVerdict;
export function toBoardFile(board: Board): string;
export function fromBoardFile(text: string, resolveEntry: (id: string) => EntrySchema | null): BoardVerdict;
