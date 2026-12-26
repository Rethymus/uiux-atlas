// V21|白板(Studio)·板书:数据形状 + 校验 + 布局编译 + 复刻 Prompt 编译 + 分享编解码。
// 纯 .mjs 零依赖,一份实现三处共用:React 岛屿(/studio/)、MCP(build_board_prompt)、
// 门禁(scripts/check-studio.mjs)。条目级 prompt 不在这里渲染——调用方注入
// renderNode(站点侧 = src/lib/prompt.ts 的 buildPrompt,MCP 侧 = server.mjs 内联渲染),
// 本模块只管「板」这一层:画布、布局关系、逐节点参数快照、板级验收。
//
// 数据形状(先定形状再写逻辑):
//   Board = { v:1, name, frame:{ id, w, h }, bg, nodes:Node[] }
//   Node  = { id, entry:"components/switch", x, y, w, h, hAuto?, params? }
//   · params 是稀疏覆盖表:只存与条目官方默认不同的项。未列出的参数永远跟随官方
//     默认——板子小、分享链接短,条目默认值修订后旧板自动受益。
//   · 实例键 "entry@nodeId":ParamStore / DemoTour 注册表按 entryId 字符串建表,
//     节点把实例键当 entryId 传给 Demo,274 个 Demo 一行不改即同页多实例、各调各的。
//   · hAuto = true 时高度跟随内容(实测值同步回 h);用户手动拉伸后变 false 并锁定。

import { serializeParamValue, coerceParamValue } from "./param-value.mjs";
import { coerceBackground } from "./color-guard.mjs";

export const BOARD_VERSION = 1;
export const INSTANCE_SEP = "@";
/** 板文件类型标记(文件 = { type, v, savedAt, board }) */
export const BOARD_FILE_TYPE = "uiux-atlas-board";
/** 分享链接 hash 前缀(与条目页参数分享的 #s= 互不干扰:DemoStage 只解析 #s=) */
export const SHARE_PREFIX = "#b=";
export const DEFAULT_BG = "transparent";

export const FRAMES = [
  { id: "phone", w: 390, h: 844 },
  { id: "tablet", w: 834, h: 1112 },
  { id: "desktop", w: 1440, h: 900 },
  { id: "free", w: 960, h: 716 },
];

/**
 * 节点内演示舞台的原生尺寸 = 条目页演示舞台的桌面档尺寸(.workbench .demo-stage:
 * 宽 842 = 1280+ 视口下左栏实宽,高 560 = min(560px, 100vh − 200px);2026-12-20 在
 * 1440×900 与 1280×800 两个视口实测同值)。节点内部按这个尺寸原样渲染 demo,再整体
 * 等比缩放到节点宽——274 个 demo 全是按这个舞台设计的,任何节点尺寸下都不会截断或重排。
 * (曾经试过「按内容撑高 + 满铺型给下限」:272 条里 201 条的场景层绝对定位铺满舞台,
 * 靠猜高度必然出错——毛玻璃节点塌成 24px、多选框卡片被切。门禁核对本值 = 条目页实测值。)
 */
export const STAGE = { w: 842, h: 560 };
/** 节点顶部条高度(px,CSS --wb-bar 同值);节点高 = 条 + 上下边框 2px + 舞台缩略高 */
export const NODE_BAR = 30;

/** 节点框 → 舞台缩放比(节点内宽 = w − 左右边框 2px) */
export function stageScale(node) {
  return (node.w - 2) / STAGE.w;
}

/** 跟随舞台比例的节点高度(hAuto) */
export function stageNodeHeight(node) {
  return NODE_BAR + 2 + Math.round(STAGE.h * stageScale(node));
}

export const LIMITS = {
  nodes: 24,
  name: 60,
  minW: 48,
  minH: 24,
  maxSide: 3840,
  /** 分享链接 payload 上限(字符);超限说明板子损坏或不是本站链接 */
  shareChars: 100_000,
};

const NODE_ID_RE = /^[a-z][a-z0-9_-]{0,31}$/;
const isNum = (v) => typeof v === "number" && Number.isFinite(v);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export const instanceKey = (entry, nodeId) => `${entry}${INSTANCE_SEP}${nodeId}`;
export const isInstanceKey = (key) => typeof key === "string" && key.includes(INSTANCE_SEP);
export const baseEntryId = (key) => {
  const i = key.indexOf(INSTANCE_SEP);
  return i < 0 ? key : key.slice(0, i);
};

/** 条目展示名:zh 站「中文名 (name)」,en 站 name */
export function entryDisplayName(schema, locale) {
  if (locale === "en" || !schema.nameZh || schema.nameZh === schema.name) return schema.name;
  return `${schema.nameZh} (${schema.name})`;
}

export function frameOf(board) {
  const f = board?.frame;
  if (f?.id === "free") {
    return { id: "free", w: clamp(Math.round(isNum(f.w) ? f.w : 960), 240, LIMITS.maxSide), h: clamp(Math.round(isNum(f.h) ? f.h : 716), 240, LIMITS.maxSide) };
  }
  return { ...(FRAMES.find((x) => x.id === f?.id) ?? FRAMES[0]) };
}

export function createBoard(frameId = "phone", name = "") {
  const frame = FRAMES.find((x) => x.id === frameId) ?? FRAMES[0];
  return { v: BOARD_VERSION, name, frame: { ...frame }, bg: DEFAULT_BG, nodes: [] };
}

export function nextNodeId(board) {
  let max = 0;
  for (const n of board.nodes) {
    const m = /^n(\d+)$/.exec(n.id);
    if (m) max = Math.max(max, Number(m[1]));
  }
  return `n${max + 1}`;
}

/** 新节点:位置落画布内,w 给定;hAuto 节点高 = 舞台等比缩略高 */
export function makeNode(board, entry, x, y, w = 320) {
  const frame = frameOf(board);
  const width = clamp(Math.round(w), LIMITS.minW, frame.w);
  const node = {
    id: nextNodeId(board),
    entry,
    x: clamp(Math.round(x), 0, frame.w - width),
    y: clamp(Math.round(y), 0, Math.max(0, frame.h - LIMITS.minH)),
    w: width,
    h: 80,
    hAuto: true,
  };
  node.h = Math.min(stageNodeHeight(node), frame.h);
  node.y = clamp(node.y, 0, Math.max(0, frame.h - node.h));
  return node;
}

/* ── 参数快照 ─────────────────────────────────────────────────────────────── */

/** 节点在该参数上的有效值:覆盖项(合法)优先,否则官方默认 */
function pickValue(node, p) {
  const raw = node.params?.[p.name];
  if (raw === undefined) return p.default;
  const v = coerceParamValue(p, raw);
  return v === null ? p.default : v;
}

/** 有效快照:全部参数(覆盖项优先) */
export function effectiveSnapshot(node, schema) {
  return schema.params.map((p) => ({ name: p.name, value: serializeParamValue(p, pickValue(node, p)) }));
}

/** 覆盖项快照:只含与官方默认不同的参数(序列化后逐字比较) */
export function nodeOverrides(node, schema) {
  const out = [];
  for (const p of schema.params) {
    const value = serializeParamValue(p, pickValue(node, p));
    if (value !== serializeParamValue(p, p.default)) out.push({ name: p.name, value });
  }
  return out;
}

/** 一组原始值 → 稀疏覆盖表(丢弃等于官方默认的项与非法项) */
export function overridesFromValues(schema, values) {
  const out = {};
  if (!values || typeof values !== "object") return out;
  for (const p of schema.params) {
    if (!(p.name in values)) continue;
    const v = coerceParamValue(p, values[p.name]);
    if (v === null) continue;
    if (serializeParamValue(p, v) !== serializeParamValue(p, p.default)) out[p.name] = v;
  }
  return out;
}

/* ── 校验与归一 ───────────────────────────────────────────────────────────── */

/**
 * 外部板(分享链接 / 文件 / MCP 入参)→ 合法 Board。
 * 结构性错误(版本不符、节点 id 重复、条目不存在、几何非数)进 errors,有错不出板;
 * 可修复项(越界几何钳入画布、非法参数被丢弃)进 warnings,板照常产出。
 * resolveEntry(entryId) → schema | null。
 */
export function validateBoard(input, resolveEntry) {
  const errors = [];
  const warnings = [];
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { board: null, errors: ["board: 不是对象 / not an object"], warnings };
  }
  if (input.v !== BOARD_VERSION) errors.push(`v: 应为 ${BOARD_VERSION},收到 ${JSON.stringify(input.v)}`);

  const frameSrc = input.frame && typeof input.frame === "object" ? input.frame : {};
  let frame;
  if (frameSrc.id === "free") {
    if (!isNum(frameSrc.w) || !isNum(frameSrc.h)) errors.push("frame: free 画布须给出 w / h");
    frame = frameOf({ frame: frameSrc });
  } else {
    frame = frameOf({ frame: frameSrc });
    if (frame.id !== frameSrc.id) errors.push(`frame.id: 未知画布 "${JSON.stringify(frameSrc.id)}"`);
  }

  const bgIn = input.bg === undefined ? DEFAULT_BG : coerceBackground(input.bg);
  if (bgIn === null) {
    warnings.push(`bg: 非法背景值,已回退透明 / invalid background, reset to transparent`);
  }
  const bg = bgIn ?? DEFAULT_BG;

  const name = typeof input.name === "string" ? input.name.trim().slice(0, LIMITS.name) : "";
  const nodes = [];
  const seen = new Set();
  if (!Array.isArray(input.nodes)) {
    errors.push("nodes: 应为数组 / expected an array");
  } else {
    if (input.nodes.length > LIMITS.nodes) errors.push(`nodes: 超过上限 ${LIMITS.nodes}`);
    input.nodes.forEach((raw, i) => {
      const tag = `nodes[${i}]`;
      if (!raw || typeof raw !== "object") {
        errors.push(`${tag}: 不是节点对象`);
        return;
      }
      if (!NODE_ID_RE.test(String(raw.id))) {
        errors.push(`${tag}: 非法节点 id "${String(raw.id)}"`);
        return;
      }
      if (seen.has(raw.id)) {
        errors.push(`${tag}: 节点 id 重复 "${raw.id}"`);
        return;
      }
      seen.add(raw.id);
      const schema = typeof raw.entry === "string" ? resolveEntry(raw.entry) : null;
      if (!schema) {
        errors.push(`${tag}: 条目不存在 "${String(raw.entry)}"`);
        return;
      }
      if (![raw.x, raw.y, raw.w, raw.h].every(isNum)) {
        errors.push(`${tag}: x / y / w / h 须为有限数`);
        return;
      }
      const w = clamp(Math.round(raw.w), LIMITS.minW, frame.w);
      // 跟随舞台比例的节点:高由宽决定,外部给的 h 不采纳(单源 = stageNodeHeight,
      // 站点 / MCP / 手写板同一个数);手动拉伸过的 hAuto:false 才按给定值钳入画布
      const h = raw.hAuto === false ? clamp(Math.round(raw.h), LIMITS.minH, frame.h) : Math.min(stageNodeHeight({ w }), frame.h);
      const x = clamp(Math.round(raw.x), 0, frame.w - w);
      const y = clamp(Math.round(raw.y), 0, frame.h - h);
      if (x !== raw.x || y !== raw.y || w !== raw.w || h !== raw.h) {
        warnings.push(`${tag}: 几何已归一为 ${x},${y} ${w}×${h}(越界钳入画布;hAuto 节点高 = 顶条 + 舞台等比高)/ geometry normalized`);
      }
      const params = {};
      const src = raw.params && typeof raw.params === "object" && !Array.isArray(raw.params) ? raw.params : {};
      for (const [key, value] of Object.entries(src)) {
        const p = schema.params.find((q) => q.name === key);
        const coerced = p ? coerceParamValue(p, value) : null;
        if (coerced === null) {
          warnings.push(`${tag}.${key}: 参数不存在或值非法,已丢弃`);
          continue;
        }
        if (serializeParamValue(p, coerced) !== serializeParamValue(p, p.default)) params[key] = coerced;
      }
      nodes.push({ id: raw.id, entry: raw.entry, x, y, w, h, hAuto: raw.hAuto !== false, ...(Object.keys(params).length ? { params } : {}) });
    });
  }
  if (errors.length > 0) return { board: null, errors, warnings };
  return { board: { v: BOARD_VERSION, name, frame, bg, nodes }, errors, warnings };
}

/** 落盘 / 分享用:去掉 undefined 字段的稳定 JSON(键序 = 书写序,双次序列化逐字节一致) */
export function serializeBoard(board) {
  return JSON.stringify({
    v: BOARD_VERSION,
    name: board.name ?? "",
    frame: frameOf(board),
    bg: board.bg ?? DEFAULT_BG,
    nodes: board.nodes.map(({ id, entry, x, y, w, h, hAuto, params }) => ({
      id, entry, x, y, w, h, hAuto: hAuto !== false, ...(params && Object.keys(params).length ? { params } : {}),
    })),
  });
}

/* ── 布局编译 ─────────────────────────────────────────────────────────────── */

/** 纵向重叠占较矮者的比例(不相交 = 0) */
function vOverlap(a, b) {
  const lo = Math.max(a.y, b.y);
  const hi = Math.min(a.y + a.h, b.y + b.h);
  return hi <= lo ? 0 : (hi - lo) / Math.min(a.h, b.h);
}

/**
 * 行聚类:两节点纵向重叠 ≥ 较矮者的一半 → 同行(传递闭包,并查集)。
 * 行内按 x 排序;相邻成员横向相交 → 该行是「叠放」(层),否则是「横排」(flex row)。
 * 行按 y 排序。输出只读,不改动板。
 */
export function layoutTree(board) {
  const frame = frameOf(board);
  const nodes = board.nodes;
  const parent = nodes.map((_, i) => i);
  const find = (i) => {
    while (parent[i] !== i) {
      parent[i] = parent[parent[i]];
      i = parent[i];
    }
    return i;
  };
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (vOverlap(nodes[i], nodes[j]) >= 0.5) parent[find(i)] = find(j);
    }
  }
  const groups = new Map();
  nodes.forEach((n, i) => {
    const r = find(i);
    if (!groups.has(r)) groups.set(r, []);
    groups.get(r).push(n);
  });
  const rows = [...groups.values()].map((members) => {
    members.sort((a, b) => a.x - b.x || a.y - b.y || nodes.indexOf(a) - nodes.indexOf(b));
    const top = Math.min(...members.map((n) => n.y));
    const bottom = Math.max(...members.map((n) => n.y + n.h));
    const gaps = members.slice(1).map((n, i) => n.x - (members[i].x + members[i].w));
    const stacked = gaps.some((g) => g < 0);
    const gap = gaps.length > 0 && gaps.every((g) => Math.abs(g - gaps[0]) <= 1) ? gaps[0] : null;
    return { y: top, h: bottom - top, members, gaps, gap, kind: members.length === 1 ? "single" : stacked ? "stack" : "row" };
  });
  rows.sort((a, b) => a.y - b.y || a.members[0].x - b.members[0].x);
  return { frame, rows };
}

/** 画布四边内边距(各边取最靠边的节点) */
export function framePadding(board) {
  const { frame } = layoutTree(board);
  const nodes = board.nodes;
  if (nodes.length === 0) return { top: 0, right: frame.w, bottom: frame.h, left: 0 };
  return {
    top: Math.min(...nodes.map((n) => n.y)),
    right: frame.w - Math.max(...nodes.map((n) => n.x + n.w)),
    bottom: frame.h - Math.max(...nodes.map((n) => n.y + n.h)),
    left: Math.min(...nodes.map((n) => n.x)),
  };
}

/**
 * 纵向整理:行聚类不变,首行位置不动,其后每行紧接上一行底部 + gap;
 * 行内各节点保持自己在行内的纵向偏移。x / 宽 / z 序一律不动。
 * 节点高度是量出来的(调参后会变),行间距随之漂移——这一下把间距收回统一值。
 */
export function tidyBoard(board, gap = 16) {
  const { rows } = layoutTree(board);
  const moved = new Map();
  let cursor = null;
  for (const row of rows) {
    const top = cursor === null ? row.y : cursor + gap;
    for (const n of row.members) moved.set(n.id, { ...n, y: n.y - row.y + top });
    cursor = top + row.h;
  }
  return { ...board, nodes: board.nodes.map((n) => moved.get(n.id) ?? n) };
}

function kindLabel(row, zh) {
  if (row.kind === "single") return zh ? "单节点" : "single";
  if (row.kind === "stack") return zh ? "叠放,自左至右 = 自底至顶" : "stacked, left to right = bottom to top";
  if (row.gap === null) return zh ? "横向排列,间距不等" : "flex row, uneven gaps";
  return zh ? `横向排列,间距 ${row.gap}` : `flex row, gap ${row.gap}`;
}

/** 布局关系说明(供 agent 与人读的逐行规格) */
export function layoutLines(board, locale = "zh") {
  const zh = locale === "zh";
  const { frame, rows } = layoutTree(board);
  const pad = framePadding(board);
  const L = [];
  L.push(zh ? `画布 Canvas: ${frame.id} · ${frame.w} × ${frame.h} px` : `Canvas: ${frame.id} · ${frame.w} × ${frame.h} px`);
  L.push(
    zh
      ? `内边距 Padding: 上 ${pad.top} · 右 ${pad.right} · 下 ${pad.bottom} · 左 ${pad.left}(px)`
      : `Padding: top ${pad.top} · right ${pad.right} · bottom ${pad.bottom} · left ${pad.left} (px)`,
  );
  if (rows.length === 0) {
    L.push(zh ? "纵向:画布为空" : "Vertical: empty canvas");
    return L;
  }
  const rowGaps = rows.slice(1).map((r, i) => r.y - (rows[i].y + rows[i].h));
  L.push(
    zh
      ? `纵向:共 ${rows.length} 行${rowGaps.length ? `,行间距 ${rowGaps.join(" / ")}(px)` : ""}`
      : `Vertical: ${rows.length} row${rows.length > 1 ? "s" : ""}${rowGaps.length ? `, row gaps ${rowGaps.join(" / ")} (px)` : ""}`,
  );
  rows.forEach((row, i) => {
    const items =
      row.kind === "single"
        ? `${row.members[0].id} x ${row.members[0].x}${zh ? ",宽 " : ", w "}${row.members[0].w}`
        : row.members.map((n) => (row.kind === "row" ? `${n.id} x ${n.x}${zh ? ",宽 " : ", w "}${n.w}` : `${n.id} (${n.x}, ${n.y}, ${n.w}×${n.h})`)).join(
            row.kind === "row" ? " → " : zh ? " 底 → 顶 " : " base → top ",
          );
    L.push(zh ? `行 ${i + 1}(y ${row.y},高 ${row.h},${kindLabel(row, true)}):${items}` : `Row ${i + 1} (y ${row.y}, h ${row.h}, ${kindLabel(row, false)}): ${items}`);
  });
  return L;
}

/**
 * ASCII 示意图:字符格按 1:2(等宽字体近似),行数封顶 40 行、列数随之反推并钳进
 * [20, maxCols]。节点按 z 序(数组序)逐个落笔——后写的盖住先写的,顶层节点框完整;
 * 小于一个字符框的节点画成实心 #。纯 ASCII,agent 与任何等宽字体下都不错位。
 */
export function wireframe(board, maxCols = 60) {
  const { w: fw, h: fh } = frameOf(board);
  const cols = clamp(Math.round((80 * fw) / fh), 20, maxCols);
  const cw = fw / cols;
  const rows = Math.max(4, Math.round(fh / (2 * cw)));
  const grid = Array.from({ length: rows }, () => Array(cols).fill(" "));
  for (const n of board.nodes) {
    const c0 = clamp(Math.floor(n.x / cw), 0, cols - 1);
    const c1 = clamp(Math.ceil((n.x + n.w) / cw) - 1, c0, cols - 1);
    const r0 = clamp(Math.floor((n.y / fh) * rows), 0, rows - 1);
    const r1 = clamp(Math.ceil(((n.y + n.h) / fh) * rows) - 1, r0, rows - 1);
    if (c1 - c0 < 2 || r1 - r0 < 1) {
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) grid[r][c] = "#";
      continue;
    }
    for (let r = r0 + 1; r < r1; r++) for (let c = c0 + 1; c < c1; c++) grid[r][c] = " ";
    for (let c = c0; c <= c1; c++) {
      grid[r0][c] = "-";
      grid[r1][c] = "-";
    }
    for (let r = r0; r <= r1; r++) {
      grid[r][c0] = "|";
      grid[r][c1] = "|";
    }
    for (const [r, c] of [[r0, c0], [r0, c1], [r1, c0], [r1, c1]]) grid[r][c] = "+";
    if (n.id.length <= c1 - c0 - 1) {
      for (let k = 0; k < n.id.length; k++) grid[r0][c0 + 1 + k] = n.id[k];
    }
  }
  const edge = `+${"-".repeat(cols)}+`;
  return [edge, ...grid.map((r) => `|${r.join("")}|`), edge];
}

/* ── 复刻 Prompt 编译 ─────────────────────────────────────────────────────── */

/** 精简模式整节不收的二级标题(验证与元信息;规格类全部保留) */
const DROP_SECTIONS = ["验收", "Acceptance", "Checks", "接口", "Interface", "技法清单", "Techniques", "捕获清单", "Capture Manifest", "出处", "Source"];

/**
 * 条目 prompt → 精简节选:按 ## 二级标题切节(### 子节归属其父节),命中丢弃表的节
 * 整节不收。标题形态因渲染器而异(「验收要点」/「验收(Checks)」/「Acceptance Criteria」),
 * 所以按前缀匹配;一个都没命中就原样返回——精简模式绝不静默丢信息。
 */
export function compactNodePrompt(text) {
  const out = [];
  let dropping = false;
  for (const line of String(text).split("\n")) {
    if (/^#{1,2} /.test(line)) {
      const m = /^## ([^(（]+)/.exec(line);
      dropping = m !== null && DROP_SECTIONS.some((k) => m[1].trim().startsWith(k));
    }
    if (!dropping) out.push(line);
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

/**
 * 板 → 复刻 Prompt。
 *   mode = "full":每个节点逐字内嵌其条目页「复制复刻 Prompt」的全文
 *            (门禁据此断言「板 prompt ⊇ 条目 prompt」的逐字包含);
 *   mode = "compact":每个节点只留目标 / 场景 / 规格段(见 compactNodePrompt)。
 * ctx = { locale, mode, renderNode(schema, snapshot, locale, entryUrl, entryId), resolveEntry(id), entryUrl(id, locale), sourceUrl? }
 */
export function buildBoardPrompt(board, ctx) {
  const locale = ctx.locale === "en" ? "en" : "zh";
  const zh = locale === "zh";
  const mode = ctx.mode === "compact" ? "compact" : "full";
  const renderNode = typeof ctx.renderNode === "function" ? ctx.renderNode : null;
  const entryUrl = typeof ctx.entryUrl === "function" ? ctx.entryUrl : () => "";
  const title = board.name?.trim() || (zh ? "未命名" : "Untitled");
  const L = [
    zh ? `# 复刻任务:白板「${title}」` : `# Replication task: board "${title}"`,
    "",
    zh ? "## 目标" : "## Goal",
    "",
    zh
      ? "按「画布与布局」把下面每个节点一比一复刻到同一页面。节点全部取自 uiux-atlas 图集的既有条目,数值是锁定值:不要自行调整,不要用通用组件替代。"
      : "Replicate every node below into one page, following Canvas & layout. Every node is an existing uiux-atlas entry and every number is locked: do not alter values and do not substitute generic components.",
    "",
    zh ? "## 画布与布局" : "## Canvas & layout",
    "",
    ...layoutLines(board, locale),
    "",
    zh ? "## 示意图" : "## Wireframe",
    "",
    "```text",
    ...wireframe(board),
    "```",
    "",
    zh ? "## 节点(自下而上,数组序 = z 序)" : "## Nodes (bottom to top; array order = z-order)",
    "",
  ];
  const byEntry = new Map();
  for (const n of board.nodes) byEntry.set(n.entry, [...(byEntry.get(n.entry) ?? []), n.id]);

  board.nodes.forEach((node, i) => {
    const schema = ctx.resolveEntry ? ctx.resolveEntry(node.entry) : null;
    const url = schema ? entryUrl(node.entry, locale) : "";
    L.push(`### ${i + 1}. ${node.id}${schema ? ` · ${entryDisplayName(schema, locale)}` : ""}`, "");
    L.push(zh ? `条目 Entry: \`${node.entry}\`${schema ? "" : "(条目已不存在,请先在图集内确认)"}` : `Entry: \`${node.entry}\`${schema ? "" : " (entry not found; confirm it in the atlas first)"}`);
    L.push(
      zh
        ? `位置 Position: x ${node.x} · y ${node.y} · 宽 ${node.w} · 高 ${node.h}(px;原点 = 画布左上角)`
        : `Position: x ${node.x} · y ${node.y} · w ${node.w} · h ${node.h} (px; origin = canvas top-left)`,
    );
    if (node.hAuto !== false) {
      // 跟随舞台比例的节点:框 = 条目页舞台等比缩略,不代表组件自身尺寸
      const k = Math.round(stageScale(node) * 100) / 100;
      L.push(
        zh
          ? `展示 Display:节点框是条目页演示舞台(${STAGE.w}×${STAGE.h})约 ${k}× 的等比缩略;组件自身尺寸以条目 Prompt 为准,节点框只决定它在页面里的位置与占位。`
          : `Display: this node's box is the entry page's demo stage (${STAGE.w}×${STAGE.h}) scaled by about ${k}×; the component's own sizes come from the entry prompt — the box only fixes its position and footprint on the page.`,
      );
    }
    const ids = byEntry.get(node.entry) ?? [];
    if (ids.length > 1) {
      L.push(zh ? `同一组件在本板出现 ${ids.length} 次(${ids.join(", ")}),各实例参数相互独立。` : `This component appears ${ids.length} times on this board (${ids.join(", ")}); each instance keeps its own parameters.`);
    }
    if (schema) {
      const overrides = nodeOverrides(node, schema);
      L.push(
        zh ? "参数快照(只列与官方默认不同的项;未列出 = 官方默认):" : "Parameter snapshot (only values that differ from the official defaults; unlisted = default):",
        "",
        overrides.length ? "```json" : "",
        overrides.length ? JSON.stringify(overrides, null, 2) : "",
        overrides.length ? "```" : "",
        overrides.length ? "" : zh ? "(全部为官方默认 / all official defaults)" : "(all official defaults)",
      );
    }
    if (url) L.push(zh ? `出处 Source: ${url}` : `Source: ${url}`);
    if (schema && renderNode) {
      const nodePrompt = renderNode(schema, effectiveSnapshot(node, schema), locale, url, node.entry);
      const body = mode === "compact" ? compactNodePrompt(nodePrompt) : nodePrompt;
      L.push(
        "",
        zh
          ? "以下是该节点的条目复刻 Prompt 全文(与条目页「复制复刻 Prompt」同源),逐条执行:"
          : "Below is this node's entry replication prompt (same text as the entry page's Copy replication prompt); follow it line by line:",
        "",
        body,
      );
    }
    L.push("");
  });

  L.push(zh ? "## 验收要点(板级)" : "## Acceptance (board-level)", "");
  const { frame } = layoutTree(board);
  const checks = [
    zh
      ? `- 画布为 ${frame.id} ${frame.w} × ${frame.h} px;各节点的 x / y / 宽 / 高与上表一致(容差 2px)。`
      : `- Canvas is ${frame.id} ${frame.w} × ${frame.h} px; every node's x / y / width / height matches the table above (±2px).`,
    zh
      ? "- 每个节点先按其条目复刻 Prompt 实现本体,再放到画布上的指定位置;参数逐项等于快照,未列出的参数等于条目官方默认。"
      : "- Build each node from its entry replication prompt first, then place it at the given position; parameters equal the snapshot item by item, unlisted parameters equal the entry defaults.",
    zh
      ? "- 各节点保持其条目的交互、键盘操作与 reduced-motion 降级;调节任一节点的参数不得影响其他节点。"
      : "- Each node keeps its entry's interaction, keyboard behavior and reduced-motion fallback; tuning one node's parameters must not affect any other node.",
  ];
  if ([...byEntry.values()].some((ids) => ids.length > 1)) {
    checks.push(
      zh
        ? "- 同一条目的多个实例各自独立:一个实例的状态与参数变化不串到另一个实例。"
        : "- Multiple instances of the same entry stay independent: state and parameter changes in one instance never leak into another.",
    );
  }
  checks.push(
    zh
      ? "- Done when: 把实现结果与「示意图」并排对照,行 / 列归属、叠放次序与间距一致,且逐节点参数读数与快照逐项相符,即为复刻完成。"
      : "- Done when: put the result next to the Wireframe; replication is complete when row/column membership, stacking order and gaps match, and every node's parameter readouts equal its snapshot.",
  );
  L.push(...checks);
  if (ctx.sourceUrl) L.push("", zh ? "## 出处" : "## Source", "", ctx.sourceUrl);
  return L.join("\n");
}

/** 结构化板规格(MCP 返回给 agent 的 JSON 形态;prompt 之外的第二出口) */
export function boardSpec(board, ctx) {
  const locale = ctx.locale === "en" ? "en" : "zh";
  const { frame, rows } = layoutTree(board);
  return {
    name: board.name ?? "",
    frame,
    bg: board.bg ?? DEFAULT_BG,
    padding: framePadding(board),
    layout: rows.map((r) => ({ y: r.y, h: r.h, kind: r.kind, gap: r.gap ?? null, nodes: r.members.map((n) => n.id) })),
    nodes: board.nodes.map((n) => {
      const schema = ctx.resolveEntry ? ctx.resolveEntry(n.entry) : null;
      return {
        id: n.id,
        entry: n.entry,
        name: schema ? entryDisplayName(schema, locale) : null,
        x: n.x,
        y: n.y,
        w: n.w,
        h: n.h,
        overrides: schema ? nodeOverrides(n, schema) : [],
        url: schema && ctx.entryUrl ? ctx.entryUrl(n.entry, locale) : null,
      };
    }),
  };
}

/* ── 分享编解码 ───────────────────────────────────────────────────────────── */

const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

/** 板 → base64url(JSON)(浏览器与 Node 同一实现:TextEncoder + 手写编码,不依赖 btoa/Buffer) */
export function encodeBoard(board) {
  const bytes = new TextEncoder().encode(serializeBoard(board));
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i];
    const b = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const c = i + 2 < bytes.length ? bytes[i + 2] : 0;
    out += B64[a >> 2] + B64[((a & 3) << 4) | (b >> 4)];
    out += i + 1 < bytes.length ? B64[((b & 15) << 2) | (c >> 6)] : "";
    out += i + 2 < bytes.length ? B64[c & 63] : "";
  }
  return out;
}

function decodeBase64Url(payload) {
  const clean = payload.replace(/=+$/, "");
  // 长度 mod 4 = 1 不是任何 base64 串的形态(实测教训:末组缺位曾被当成非法字符,
  // payload 长度恰为 4 的倍数的板子才解码成功——三个模板侥幸通过,第四个暴露)
  if (clean.length % 4 === 1) return null;
  const bytes = new Uint8Array(Math.floor((clean.length * 3) / 4));
  let o = 0;
  for (let i = 0; i < clean.length; i += 4) {
    const n = [0, 1, 2, 3].map((k) => (i + k < clean.length ? B64.indexOf(clean[i + k]) : 0));
    if (n.some((v, k) => i + k < clean.length && v < 0)) return null;
    bytes[o++] = (n[0] << 2) | (n[1] >> 4);
    if (i + 2 < clean.length) bytes[o++] = ((n[1] & 15) << 4) | (n[2] >> 2);
    if (i + 3 < clean.length) bytes[o++] = ((n[2] & 3) << 6) | n[3];
  }
  return bytes.subarray(0, o);
}

/** 分享链接 = 页面地址 + "#b=" + payload */
export function buildShareUrl(pageUrl, board) {
  return `${String(pageUrl).split("#")[0]}${SHARE_PREFIX}${encodeBoard(board)}`;
}

/**
 * 分享链接(或裸 payload)→ { board, errors, warnings }。
 * 非 base64 / 非 JSON / 超长 → board 为 null 并带 errors;不抛错。
 */
export function decodeBoardShare(input, resolveEntry) {
  const s = String(input ?? "").trim();
  const at = s.indexOf(SHARE_PREFIX);
  const payload = (at >= 0 ? s.slice(at + SHARE_PREFIX.length) : s).split("&")[0].trim();
  if (payload.length === 0) return { board: null, errors: ["share: 链接里没有板数据 / no board payload"], warnings: [] };
  if (payload.length > LIMITS.shareChars) return { board: null, errors: ["share: 板数据超长 / payload too long"], warnings: [] };
  const bytes = decodeBase64Url(payload);
  if (!bytes) return { board: null, errors: ["share: 不是合法的 base64url / invalid base64url"], warnings: [] };
  let json;
  try {
    json = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return { board: null, errors: ["share: 板数据不是合法 JSON / invalid JSON"], warnings: [] };
  }
  // json 随判读结果一并返回:调用方要先按节点条目预取 schema 再复判(分享链接到达时
  // 条目 schema 可能还没载入,首判只能拿到节点清单)
  return { ...validateBoard(json, resolveEntry), json };
}

/** 板文件内容(落盘用) */
export function toBoardFile(board) {
  return JSON.stringify({ type: BOARD_FILE_TYPE, v: BOARD_VERSION, savedAt: new Date().toISOString(), board: JSON.parse(serializeBoard(board)) }, null, 2);
}

/** 板文件 JSON 文本 → { board, errors, warnings } */
export function fromBoardFile(text, resolveEntry) {
  let json;
  try {
    json = JSON.parse(String(text));
  } catch {
    return { board: null, errors: ["file: 不是合法 JSON / invalid JSON"], warnings: [] };
  }
  if (!json || json.type !== BOARD_FILE_TYPE || !json.board) {
    return { board: null, errors: [`file: 不是白板文件(缺 type: "${BOARD_FILE_TYPE}")/ not a board file`], warnings: [] };
  }
  return validateBoard(json.board, resolveEntry);
}
