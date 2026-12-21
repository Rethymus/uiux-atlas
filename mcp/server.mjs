#!/usr/bin/env node
/**
 * uiux-atlas MCP server — 零依赖 stdio JSON-RPC(换行分隔消息)。
 *
 * 协议依据 MCP 官方 spec 2025-03-26(https://modelcontextprotocol.io/specification/2025-03-26):
 * - stdio transport:stdin 读 / stdout 写,消息按换行分隔且不得含嵌入换行,UTF-8;
 *   stdout 只允许合法 MCP 消息,日志一律走 stderr。
 * - initialize 握手:响应 { protocolVersion, capabilities, serverInfo };版本协商——
 *   客户端请求的版本受支持则原样回显,否则回落到本 server 支持的最新版本。
 * - tools/list / tools/call;prompts/resources 不提供(本站无此能力)。
 * - 未知工具 / 非法参数 → JSON-RPC 协议错误 -32602;工具执行层错误
 *   (条目不存在、过滤值非法等)→ result.isError: true。
 * - 2025-03-26 版仍允许 JSON-RPC batch(数组消息),一并支持。
 *
 * 不引入任何运行时依赖;search_entries / get_entry / build_prompt / list_categories
 * 只读 src/content/entries/<分类>/<slug>/schema.json;
 * get_recommendations / get_recipe / get_path 读构建产出的 dist/registry/graph.json
 * (由 src/pages/registry/graph.json.ts 静态端点产出;环境变量 ATLAS_GRAPH_JSON 可覆盖
 * 路径;文件缺失时返回 isError 的说明「请先 pnpm build」,不静默降级)。
 * 条目 id 形如 "styles/glassmorphism"(与 src/lib/urls.ts 的 entryUrl 注释同源)。
 *
 * build_board_prompt(V21 白板):把用户在 /studio/ 拼出的板(板文件 / 分享链接 / 内联 JSON)
 * 编译成整板复刻 Prompt。编译器与站点白板是同一份(src/lib/board.mjs);每个节点内嵌的
 * 条目 Prompt 与 build_prompt 的产物逐字相同(renderEntryPrompt 两个工具共用)。
 */
import { createInterface } from "node:readline";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { buildV2Prompt, isSignedV2Contract, maskUnsignedContract } from "../src/lib/prompt-v2.mjs";
import { serializeParamValue } from "../src/lib/param-value.mjs";
import { boardSpec, buildBoardPrompt, decodeBoardShare, fromBoardFile, validateBoard } from "../src/lib/board.mjs";
import { REFERENCE_SIZE, referenceFile } from "../src/lib/references.mjs";

const SERVER_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ENTRIES_ROOT = join(SERVER_ROOT, "src", "content", "entries");
const PKG = JSON.parse(readFileSync(join(SERVER_ROOT, "package.json"), "utf8"));
const SERVER_INFO = { name: "uiux-atlas", version: PKG.version ?? "0.0.0" };

/** 本 server 实现并声明的协议版本(spec 2025-03-26;版本协商的回落基准) */
const SUPPORTED_PROTOCOL_VERSIONS = ["2025-03-26"];

/**
 * 十分类与来源体系 —— 与 src/lib/types.ts 的 CATEGORIES / SYSTEMS 同源(只读副本;
 * server 零依赖,不 import TS)。顺序即 categories.ts 列表页顺序。
 * (清单 mcp-registry-stale:principles 分类此前漏同步,已补齐;条目数不再写死,
 *  initialize instructions / search_entries 描述运行时取 loadEntries().length。)
 */
const CATEGORIES = [
  { id: "styles", zh: "风格流派", en: "Styles" },
  { id: "materials", zh: "材质与光影", en: "Materials" },
  { id: "motion", zh: "动效与微交互", en: "Motion" },
  { id: "color", zh: "色彩与主题", en: "Color" },
  { id: "type", zh: "排版", en: "Typography" },
  { id: "layout", zh: "布局与响应式", en: "Layout" },
  { id: "components", zh: "前端部件", en: "Components" },
  { id: "icons", zh: "图标体系", en: "Icons" },
  { id: "dataviz", zh: "数据可视化", en: "Data Viz" },
  { id: "principles", zh: "交互法则", en: "Principles" },
];
const SYSTEMS = [
  { id: "apple", zh: "Apple HIG", en: "Apple HIG" },
  { id: "m3", zh: "Material 3", en: "Material 3" },
  { id: "fluent", zh: "Fluent", en: "Fluent" },
  { id: "web-std", zh: "Web 标准", en: "Web Standard" },
  { id: "component-lib", zh: "组件库", en: "Component Lib" },
  { id: "community", zh: "社区流派", en: "Community" },
];

// ---------------------------------------------------------------------------
// 条目加载(懒加载 + 缓存;统一条目谓词,清单 mcp-registry-stale)
// 谓词 = schema.json + demo/Demo.tsx + zh.mdx 三件齐全(与 generate-registry.mjs /
// verify-registry.mjs 同一口径):只有 schema.json 的在制骨架不进 MCP 索引,
// 三处口径一致后不会再出现「MCP 收了 / registry 没收」的互斥。
// ---------------------------------------------------------------------------

let entriesCache = null;

function loadEntries() {
  if (entriesCache) return entriesCache;
  const list = [];
  const categoryOrder = new Map(CATEGORIES.map((c, i) => [c.id, i]));
  for (const category of readdirSync(ENTRIES_ROOT, { withFileTypes: true })) {
    if (!category.isDirectory() || category.name.startsWith(".")) continue; // 隐藏目录(.mimosa hook 状态等)非分类,同 verify-entries.mjs 约定
    const catDir = join(ENTRIES_ROOT, category.name);
    for (const slug of readdirSync(catDir, { withFileTypes: true })) {
      if (!slug.isDirectory() || slug.name.startsWith(".")) continue; // 隐藏目录非条目(同 verify-entries.mjs 约定)
      const schemaPath = join(catDir, slug.name, "schema.json");
      // 统一谓词:三件套不全 = 在制骨架,跳过(如实写 stderr,不静默吞)
      const demoPath = join(catDir, slug.name, "demo", "Demo.tsx");
      const zhMdxPath = join(catDir, slug.name, "zh.mdx");
      if (!existsSync(schemaPath) || !existsSync(demoPath) || !existsSync(zhMdxPath)) {
        process.stderr.write(`[uiux-atlas-mcp] skip incomplete entry (需 schema.json + demo/Demo.tsx + zh.mdx): ${category.name}/${slug.name}\n`);
        continue;
      }
      let schema;
      try {
        schema = JSON.parse(readFileSync(schemaPath, "utf8"));
      } catch (e) {
        process.stderr.write(`[uiux-atlas-mcp] skip unreadable schema: ${category.name}/${slug.name} (${e.message})\n`);
        continue;
      }
      list.push({ id: `${category.name}/${slug.name}`, category: category.name, slug: slug.name, schema });
    }
  }
  // 确定性排序:分类按 CATEGORIES 顺序,其余按 slug 字典序
  list.sort(
    (a, b) =>
      (categoryOrder.get(a.category) ?? 99) - (categoryOrder.get(b.category) ?? 99) ||
      a.slug.localeCompare(b.slug, "en"),
  );
  entriesCache = list;
  return list;
}

/** 解析条目:支持完整 id("styles/glassmorphism")或唯一 slug 短名("glassmorphism") */
function resolveEntry(id) {
  const entries = loadEntries();
  const exact = entries.find((e) => e.id === id);
  if (exact) return exact;
  if (!id.includes("/")) {
    const bySlug = entries.filter((e) => e.slug === id);
    if (bySlug.length === 1) return bySlug[0];
    if (bySlug.length > 1) {
      return { error: `ambiguous slug "${id}" — matches ${bySlug.map((e) => e.id).join(", ")}; pass the full id` };
    }
  }
  return { error: `entry not found: "${id}" — use search_entries / list_categories to discover ids` };
}

/**
 * 条目页 URL(zh 为主 locale 无前缀、en 在 /en/ 下,与 src/lib/urls.ts entryUrl 同源)。
 * 部署子路径直接读 astro.config.mjs 文本里的 base(零依赖,不 import astro)——
 * 站点作为 GitHub Pages 项目页发布在 <base>/ 下,返回根路径地址会让 agent 打开 404。
 */
const SITE_BASE = (() => {
  try {
    const raw = readFileSync(join(SERVER_ROOT, "astro.config.mjs"), "utf8").match(/\bbase:\s*["']([^"']+)["']/)?.[1] ?? "/";
    return raw.endsWith("/") ? raw : `${raw}/`;
  } catch {
    return "/";
  }
})();
/**
 * 可选的环境变量 ATLAS_SITE_ORIGIN(如 https://example.github.io):设置后条目 URL 输出绝对地址,
 * agent 可直接打开;未设置则输出带 base 的站内路径。只接受 http/https 来源,其余一律忽略。
 */
const SITE_ORIGIN = /^https?:\/\/[^/\s]+$/i.test(process.env.ATLAS_SITE_ORIGIN ?? "")
  ? process.env.ATLAS_SITE_ORIGIN
  : "";
const siteUrl = (path) => (SITE_ORIGIN ? `${SITE_ORIGIN}${path}` : path);
const entryUrlZh = (id) => siteUrl(`${SITE_BASE}${id}/`);
const entryUrlEn = (id) => siteUrl(`${SITE_BASE}en/${id}/`);
/** 条目参考图(V22):路径事实源 src/lib/references.mjs,与站点 index.md 端点 / 条目页同一份 */
const referenceUrl = (id) => siteUrl(`${SITE_BASE}${referenceFile(id)}`);

// ---------------------------------------------------------------------------
// 关系图数据出口 dist/registry/graph.json —— get_recommendations / get_recipe /
// get_path 三工具的数据源。graph.json 由 astro build 的静态端点
// src/pages/registry/graph.json.ts 产出(entryCount / nodes / edges /
// recommendations / recipes / paths 六段,与站内面板 / 配方页 / 路径页同一份
// 注册表);环境变量 ATLAS_GRAPH_JSON 可覆盖路径。文件缺失 / 不可解析 →
// isError 明示「请先 pnpm build」,绝不静默降级(其余四工具不受影响,
// 仍读 src 条目);懒加载 + 缓存,与 loadEntries 同法。
// ---------------------------------------------------------------------------

/** 条目间精选边的 kind 集合(与 graph.json edges 同源;recipe:/path: 边另两域) */
const CURATED_EDGE_KINDS = ["pairs-with", "extends", "contrasts", "requires"];

const GRAPH_PATH =
  typeof process.env.ATLAS_GRAPH_JSON === "string" && process.env.ATLAS_GRAPH_JSON.trim() !== ""
    ? process.env.ATLAS_GRAPH_JSON
    : join(SERVER_ROOT, "dist", "registry", "graph.json");

let graphCache; // undefined = 未加载;{ data } 或 { error }

function loadGraph() {
  if (graphCache) return graphCache;
  if (!existsSync(GRAPH_PATH)) {
    graphCache = {
      error: `关系图数据缺失:找不到 ${GRAPH_PATH}。graph.json 由 astro build 的静态端点(src/pages/registry/graph.json.ts)产出,请先 pnpm build 再调用本工具;或用环境变量 ATLAS_GRAPH_JSON 指向有效的 graph.json。`,
    };
    return graphCache;
  }
  try {
    const data = JSON.parse(readFileSync(GRAPH_PATH, "utf8"));
    for (const key of ["entryCount", "nodes", "edges", "recommendations", "recipes", "paths"]) {
      if (data[key] === undefined) throw new Error(`缺少 "${key}" 段`);
    }
    graphCache = { data };
  } catch (e) {
    graphCache = {
      error: `关系图数据不可读:${GRAPH_PATH}(${e.message})。请先 pnpm build 重新产出 dist/registry/graph.json,或用环境变量 ATLAS_GRAPH_JSON 指向有效的 graph.json。`,
    };
  }
  return graphCache;
}

/** 三关系工具共用入口:graph.json 不可用时返回 isError 结果,可用时返回 null */
function graphUnavailable() {
  const g = loadGraph();
  return g.error ? toolError(g.error) : null;
}

/** 校验 locale 参数(与 toolBuildPrompt 同口径);合法返回 { zh } 或 { error } */
function checkLocale(locale) {
  if (locale !== "zh" && locale !== "en") {
    return { error: `locale must be "zh" or "en", got ${JSON.stringify(locale)}` };
  }
  return { zh: locale === "zh" };
}

/**
 * 解析 graph.json 里的条目 id:recommendations 的键即条目全 id
 * ("styles/glassmorphism");支持唯一 slug 短名("glassmorphism",与
 * resolveEntry 同法:不带 / 时按 "<分类>/<slug>" 后缀唯一匹配)。
 */
function resolveGraphEntry(id) {
  const g = loadGraph().data;
  const keys = Object.keys(g.recommendations);
  if (keys.includes(id)) return { id };
  if (typeof id === "string" && !id.includes("/")) {
    const matches = keys.filter((k) => k.endsWith(`/${id}`));
    if (matches.length === 1) return { id: matches[0] };
    if (matches.length > 1) {
      return { error: `ambiguous slug "${id}" — matches ${matches.join(", ")}; pass the full id` };
    }
  }
  return {
    error: `entry not found in graph.json: ${JSON.stringify(id)} — graph.json 只收录已构建条目,请先 pnpm build;发现 id 可用 search_entries / list_categories`,
  };
}

/**
 * 面板推荐条(graph.json recommendations 值)→ 节点:nodes 与 recommendations
 * 同一构建产出,直接按节点自身 href 对上(nodes 里 recipe:/path: 节点的
 * hrefZh 形如 /uiux-atlas/recipes/<id>/,与推荐 href 同一 urls.ts 口径)。
 */
function nodeByHref(nodes, rec) {
  return nodes.find((n) => n.hrefZh === rec.hrefZh || n.hrefEn === rec.hrefEn) ?? null;
}

/**
 * graph 节点 → locale 视角的 { id, title, url };recipe:/path: 前缀归一为裸 id
 * (与 get_recipe / get_path 的入参口径一致,agent 可拿 id 直接续调)。
 */
function graphRef(node, zh) {
  const rawId = node.id;
  const id = rawId.startsWith("recipe:") || rawId.startsWith("path:") ? rawId.slice(rawId.indexOf(":") + 1) : rawId;
  return { id, title: zh ? node.titleZh : node.titleEn, url: siteUrl(zh ? node.hrefZh : node.hrefEn) };
}

/** href 兜底推导 id(nodes 缺失时):/uiux-atlas/recipes/x/ → "glass-card-pro" 等 */
function idFromHref(href) {
  let p = href.startsWith(SITE_BASE) ? href.slice(SITE_BASE.length) : href.replace(/^\/+/, "");
  if (p.startsWith("en/")) p = p.slice(3);
  if (p.startsWith("recipes/")) return p.slice("recipes/".length).replace(/\/+$/, "");
  if (p.startsWith("paths/")) return p.slice("paths/".length).replace(/\/+$/, "");
  return p.replace(/\/+$/, "");
}

/**
 * 条目/配方/路径 id → locale 详情页地址:优先按 nodes 的 href(nodes 与
 * src/lib/urls.ts 同一构建产出,天然带部署子路径);节点缺失时按 entryUrl /
 * recipeUrl / pathUrl 同构兜底推导(正常构建下不会走到)。
 */
function pageUrl(nodesById, id, zh) {
  const node = nodesById.get(id) ?? nodesById.get(`recipe:${id}`) ?? nodesById.get(`path:${id}`);
  if (node) return siteUrl(zh ? node.hrefZh : node.hrefEn);
  const seg = id.includes("/") ? id : id.startsWith("path-") ? `paths/${id}` : `recipes/${id}`;
    return siteUrl(`${SITE_BASE}${zh ? "" : "en/"}${seg}/`);
}

// 参数值序列化已下沉到 src/lib/param-value.mjs 单一源(V21 白板批:站点、MCP 与
// 板书编译器三处同用一份实现),本文件顶部直接 import。

let techniqueNamesCache;
function techniqueName(id, locale) {
  if (!techniqueNamesCache) {
    techniqueNamesCache = new Map();
    const source = readFileSync(join(SERVER_ROOT, "src", "data", "techniques.ts"), "utf8");
    for (const match of source.matchAll(/\{\s*id:\s*"([a-z0-9-]+)",\s*zh:\s*"([^"]+)",\s*en:\s*"([^"]+)"\s*\}/g)) {
      techniqueNamesCache.set(match[1], { zh: match[2], en: match[3] });
    }
  }
  return techniqueNamesCache.get(id)?.[locale] ?? null;
}

// ---------------------------------------------------------------------------
// 工具实现
// ---------------------------------------------------------------------------

function toolError(message) {
  return { isError: true, content: [{ type: "text", text: message }] };
}

function toolText(text) {
  return { content: [{ type: "text", text }] };
}

/** search_entries({query?, category?, system?, star?}) */
function toolSearchEntries(args) {
  const { query, category, system, star } = args;
  if (category !== undefined && !CATEGORIES.some((c) => c.id === category)) {
    return toolError(`unknown category "${category}" — valid ids: ${CATEGORIES.map((c) => c.id).join(", ")}`);
  }
  if (system !== undefined && !SYSTEMS.some((s) => s.id === system)) {
    return toolError(`unknown system "${system}" — valid ids: ${SYSTEMS.map((s) => s.id).join(", ")}`);
  }
  if (star !== undefined && (!Number.isInteger(star) || star < 1 || star > 3)) {
    return toolError(`star must be an integer 1–3 (parameterization level), got ${JSON.stringify(star)}`);
  }
  const q = typeof query === "string" ? query.trim().toLowerCase() : undefined;
  const matched = loadEntries().filter((e) => {
    const s = e.schema;
    if (category !== undefined && s.category !== category) return false;
    if (system !== undefined && s.system !== system) return false;
    if (star !== undefined && s.star !== star) return false;
    if (q !== undefined && q !== "") {
      const haystack = [
        e.id,
        s.name,
        s.nameZh ?? "",
        ...(Array.isArray(s.aliases) ? s.aliases : []),
        s.tagline?.zh ?? "",
        s.tagline?.en ?? "",
      ]
        .join("\n")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
  // 每条只返回精简字段(id/name/nameZh/tagline/star/system/url),详情走 get_entry
  const results = matched.map((e) => ({
    id: e.id,
    name: e.schema.name,
    nameZh: e.schema.nameZh ?? e.schema.name,
    tagline: e.schema.tagline,
    star: e.schema.star,
    system: e.schema.system,
    url: entryUrlZh(e.id),
  }));
  return toolText(JSON.stringify({ count: results.length, entries: results }, null, 2));
}

/** get_entry({id}) — schema 全文 + zh/en 双语参数表 + sources + 参考图地址 */
function toolGetEntry(args) {
  const found = resolveEntry(args.id);
  if (found.error) return toolError(found.error);
  const s = found.schema;
  const paramRows = s.params
    .map((p) => {
      const defaultStr = serializeParamValue(p);
      return `| ${p.name} | ${p.type} | \`${defaultStr}\` | ${p.effect?.zh ?? "—"} | ${p.effect?.en ?? "—"} |`;
    })
    .join("\n");
  const header =
    `# ${s.name} / ${s.nameZh ?? s.name}\n\n` +
    `- id: ${found.id}\n` +
    `- category: ${s.category} / system: ${s.system} / star: ${s.star}\n` +
    `- zh page: ${entryUrlZh(found.id)} · en page: ${entryUrlEn(found.id)}\n` +
    `- DTCG tokens: ${entryUrlZh(found.id)}tokens.json\n` +
    `- reference image: ${referenceUrl(found.id)}(${REFERENCE_SIZE.width}×${REFERENCE_SIZE.height} WebP;演示舞台的确定性截图——默认参数 / 深色主题 / 减动效定格,站内自摄、非官方产品截图;多模态 agent 可直接打开看目标,动效与打断行为以 schema.behavior 与 build_prompt 为准)\n\n` +
    `## 完整 schema(schema.json 全文)\n\n\`\`\`json\n${JSON.stringify(s, null, 2)}\n\`\`\`\n\n` +
    `## 参数表(zh / en 双语:名称、类型、默认值、effect)\n\n` +
    `| 名称 name | 类型 type | 默认值 default(已按 CSS 序列化) | effect(zh) | effect(en) |\n` +
    `|---|---|---|---|---|\n${paramRows}\n\n` +
    `## sources\n${(s.sources ?? []).map((u) => `- ${u}`).join("\n")}`;
  return toolText(header);
}

/** build_prompt({id, params?, locale?}) —— 组装结构与 src/lib/prompt.ts 的 buildPrompt 同构 */
function toolBuildPrompt(args) {
  const found = resolveEntry(args.id);
  if (found.error) return toolError(found.error);
  const s = found.schema;
  const locale = args.locale ?? "zh";
  if (locale !== "zh" && locale !== "en") {
    return toolError(`locale must be "zh" or "en", got ${JSON.stringify(locale)}`);
  }
  const overrides = args.params ?? {};
  if (typeof overrides !== "object" || Array.isArray(overrides) || overrides === null) {
    return toolError(`params must be an object of { paramName: value }, got ${JSON.stringify(overrides)}`);
  }
  const byName = new Map(s.params.map((p) => [p.name, p]));
  const unknown = Object.keys(overrides).filter((k) => !byName.has(k));
  if (unknown.length > 0) {
    return toolError(
      `unknown param(s): ${unknown.join(", ")} — valid params for ${found.id}: ${s.params.map((p) => p.name).join(", ")}`,
    );
  }
  // 类型校验(与 src/lib/types.ts 的 Param 各分支一致)
  for (const [name, value] of Object.entries(overrides)) {
    const p = byName.get(name);
    const bad = (msg) => toolError(`invalid value for param "${name}": ${msg}`);
    switch (p.type) {
      case "dimension":
      case "number":
        if (typeof value !== "number" || !Number.isFinite(value)) return bad(`expected a finite number, got ${JSON.stringify(value)}`);
        break;
      case "color":
        if (typeof value !== "string" || !value) return bad(`expected a color string, got ${JSON.stringify(value)}`);
        break;
      case "enum":
        if (typeof value !== "string" || !p.options.some((o) => o.value === value)) {
          return bad(`expected one of [${p.options.map((o) => o.value).join(", ")}], got ${JSON.stringify(value)}`);
        }
        break;
      case "cubicBezier":
        if (
          !Array.isArray(value) || value.length !== 4 || !value.every((n) => typeof n === "number" && Number.isFinite(n))
        ) {
          return bad(`expected [x1, y1, x2, y2] numbers, got ${JSON.stringify(value)}`);
        }
        break;
      case "shadow": {
        const layersOk =
          Array.isArray(value) &&
          value.length >= 1 &&
          value.every(
            (l) =>
              l && typeof l === "object" &&
              ["x", "y", "blur", "spread"].every((k) => typeof l[k] === "number" && Number.isFinite(l[k])) &&
              typeof l.color === "string" && l.color,
          );
        if (!layersOk) return bad(`expected [{ x, y, blur, spread, color }, ...] with >= 1 layer, got ${JSON.stringify(value)}`);
        break;
      }
    }
  }

  // 参数快照:默认值 + 调用方覆盖(值序列化与 serializeParamValue 同源,见上)
  const snapshot = s.params.map((p) => ({
    name: p.name,
    value: serializeParamValue(p, Object.hasOwn(overrides, p.name) ? overrides[p.name] : p.default),
  }));
  return toolText(renderEntryPrompt(found, snapshot, locale));
}

/**
 * 条目 → 复刻 Prompt 文本(build_prompt 与 build_board_prompt 共用:白板里每个节点
 * 内嵌的就是这一段,逐字相同)。snapshot = 已序列化的参数快照。
 */
function renderEntryPrompt(found, snapshot, locale) {
  const s = found.schema;
  const snapshotJson = JSON.stringify(snapshot, null, 2);
  const bulletLines = snapshot.map((it) => `- ${it.name} ${it.value}`).join("\n");
  const cssVarHints = s.params.filter((p) => p.cssVar).map((p) => `- ${p.name} → ${p.cssVar}`);
  const zh = locale === "zh";

  const source = `${entryUrlZh(found.id)} (zh) · ${entryUrlEn(found.id)} (en)`;
  // 路由与站点 src/lib/prompt.ts 的 buildPrompt 共用同一判定(prompt-v2.mjs):
  // 仅 interaction 与 captureManifest 双双 authored + approved(已签审)才输出 v2;
  // 其余条目(含全部 derived/pending)走下方内联渲染,与切换到 v2 之前逐字节一致。
  if (isSignedV2Contract(s)) {
    return buildV2Prompt(s, snapshot, locale, source, techniqueName);
  }

  // 未签审条目:屏蔽迁移脚本由未签审契约派生的 interface(未签审内容不进产物),
  // 其余字段与原对象相同——无派生 interface 的条目拿到的就是 s.promptTemplate 本身。
  const pt = maskUnsignedContract(s).promptTemplate;

  const lines = [zh ? "## 目标" : "## Goal", "", pt.goal[locale], ""];
  if (pt.scene) lines.push(zh ? "## 场景(Scene)" : "## Scene", "", pt.scene[locale], "");
  lines.push(
    zh ? "请一比一复刻该设计效果,严格遵循以下参数快照,不要自行调整数值。" : "Replicate this design one-to-one. Strictly follow the parameter snapshot below; do not alter the values.",
    "",
    zh ? "## 参数快照(Parameter Snapshot)" : "## Parameter Snapshot",
    "",
    bulletLines,
    "",
    "```json",
    snapshotJson,
    "```",
    "",
    zh ? "## 验收要点" : "## Acceptance Criteria",
    "",
    ...pt.acceptance.map((a) => `- ${a[locale]}`),
  );
  if (cssVarHints.length > 0) lines.push("", zh ? "## 参数 → CSS 变量映射" : "## Parameter → CSS Variable Mapping", "", ...cssVarHints);
  if (pt.interface) lines.push("", zh ? "## 接口(Interface)" : "## Interface", "", pt.interface[locale]);
  if (s.fallback) lines.push("", zh ? "## 兼容性回退" : "## Fallback", "", s.fallback[locale]);
  lines.push("", zh ? "## 出处" : "## Source", "", source);
  return lines.join("\n");
}

/**
 * build_board_prompt({ path? , url?, board?, locale?, mode? }) — 白板 → 复刻 Prompt(V21)。
 *  · path:本地板文件(.atlas-board.json,/studio/ 「下载板文件」的产物);
 *  · url:白板分享链接(板数据 base64url 编码在 #b= 之后,本地解码,不联网);
 *  · board:直接传板 JSON 对象。三者给且只给一个。
 * 编译器与站点白板是同一份(src/lib/board.mjs);每个节点内嵌的条目 Prompt 与
 * build_prompt 的产物逐字相同(同一 renderEntryPrompt)。返回:板规格 JSON +
 * 警告(越界几何 / 非法参数被自动修正的项)+ Prompt 全文(在末尾,逐字可截取)。
 */
function toolBuildBoardPrompt(args) {
  const { path, url, board } = args;
  const localeCheck = checkLocale(args.locale ?? "zh");
  if (localeCheck.error) return toolError(localeCheck.error);
  const locale = args.locale ?? "zh";
  const mode = args.mode ?? "full";
  if (mode !== "full" && mode !== "compact") {
    return toolError(`mode must be "full" or "compact", got ${JSON.stringify(args.mode)}`);
  }
  const given = [path, url, board].filter((v) => v !== undefined);
  if (given.length !== 1) {
    return toolError("provide exactly one of path (board file), url (share link) or board (JSON object)");
  }
  const schemaOf = (id) => {
    const found = resolveEntry(id);
    return found.error ? null : found.schema;
  };
  let verdict;
  if (path !== undefined) {
    if (typeof path !== "string" || path.trim() === "") {
      return toolError(`path must be a non-empty string, got ${JSON.stringify(path)}`);
    }
    const abs = resolve(path);
    let text;
    try {
      text = readFileSync(abs, "utf8");
    } catch (e) {
      return toolError(`cannot read board file: ${abs} (${e.message})`);
    }
    verdict = fromBoardFile(text, schemaOf);
  } else if (url !== undefined) {
    if (typeof url !== "string" || url.trim() === "") {
      return toolError(`url must be a non-empty string, got ${JSON.stringify(url)}`);
    }
    verdict = decodeBoardShare(url, schemaOf);
  } else {
    verdict = validateBoard(board, schemaOf);
  }
  if (!verdict.board) {
    return toolError(`invalid board:\n- ${verdict.errors.join("\n- ")}`);
  }

  const entryUrl = (id, l) => siteUrl(`${SITE_BASE}${l === "en" ? "en/" : ""}${id}/`);
  const prompt = buildBoardPrompt(verdict.board, {
    locale,
    mode,
    resolveEntry: schemaOf,
    entryUrl,
    renderNode: (schema, snapshot, l, _url, entryId) => {
      const found = resolveEntry(entryId);
      return found.error ? "" : renderEntryPrompt(found, snapshot, l);
    },
    sourceUrl: siteUrl(`${SITE_BASE}${locale === "en" ? "en/" : ""}studio/`),
  });
  const spec = boardSpec(verdict.board, { locale, resolveEntry: schemaOf, entryUrl });
  const head = [
    `# Board: ${verdict.board.name || (locale === "zh" ? "未命名" : "Untitled")} (${verdict.board.nodes.length} nodes)`,
    "",
    ...(verdict.warnings.length > 0
      ? [`Warnings (${verdict.warnings.length}; values corrected on import):`, ...verdict.warnings.map((w) => `- ${w}`), ""]
      : []),
    "## Spec",
    "",
    "```json",
    JSON.stringify(spec, null, 2),
    "```",
    "",
    `## Replication prompt (${mode} / ${locale})`,
    "",
  ];
  return toolText(`${head.join("\n")}${prompt}`);
}

/** list_categories() — 十分类与计数 */
function toolListCategories() {
  const entries = loadEntries();
  const categories = CATEGORIES.map((c) => ({
    id: c.id,
    zh: c.zh,
    en: c.en,
    count: entries.filter((e) => e.category === c.id).length,
  }));
  return toolText(JSON.stringify({ categories, total: entries.length }, null, 2));
}

/**
 * get_recommendations({id, locale?, include?}) — 条目关系推荐。
 *  · include = "next"(默认):与条目页「下一步学什么」面板同源同序的 ≤3 条
 *    (类型 type / id / 标题 title / 关系类型 relation / 理由 reason / 地址 url;
 *    relation = 面板 li 的 data-next-source 同值:curated/path-next/reverse/path/recipe);
 *  · include = "all":全部关系 —— 出向精选(curatedOutgoing)/ 入向反向
 *    (incomingReverse)/ 路径下一站与归属(paths,含 whyNow 与下一站)/
 *    配方归属(recipes)。
 */
function toolGetRecommendations(args) {
  const unavailable = graphUnavailable();
  if (unavailable) return unavailable;
  const locale = checkLocale(args.locale ?? "zh");
  if (locale.error) return toolError(locale.error);
  const include = args.include ?? "next";
  if (include !== "next" && include !== "all") {
    return toolError(`include must be "next" or "all", got ${JSON.stringify(include)}`);
  }
  const found = resolveGraphEntry(args.id);
  if (found.error) return toolError(found.error);
  const g = loadGraph().data;
  const { zh } = locale;

  /* next:面板同序(graph.json 已按面板取数顺序存好),≤3 条 */
  const panel = g.recommendations[found.id] ?? [];
  const next = panel.map((rec) => {
    const node = nodeByHref(g.nodes, rec);
    const href = zh ? rec.hrefZh : rec.hrefEn;
    const ref = node ? graphRef(node, zh) : { id: idFromHref(href), title: zh ? rec.titleZh : rec.titleEn, url: siteUrl(href) };
    return {
      type: rec.type,
      id: ref.id,
      title: ref.title,
      relation: rec.source,
      reason: zh ? rec.reasonZh : rec.reasonEn,
      url: ref.url,
    };
  });
  if (include === "next") {
    return toolText(JSON.stringify({ id: found.id, include, count: next.length, recommendations: next }, null, 2));
  }

  /* all:出向精选 / 入向反向(edges 的条目间精选域)/ 路径下一站与归属 /
     配方归属;全部经 nodes 映射成 { id, title, url } locale 视角 */
  const nodesById = new Map(g.nodes.map((n) => [n.id, n]));
  const ref = (nodeId) => {
    const node = nodesById.get(nodeId);
    return node
      ? graphRef(node, zh)
      : { id: nodeId, title: nodeId, url: pageUrl(nodesById, nodeId, zh) };
  };
  const edgeRef = (e, key) => {
    const r = ref(e[key]);
    return { id: r.id, relation: e.kind, title: r.title, url: r.url };
  };
  const curatedOutgoing = g.edges
    .filter((e) => e.source === found.id && CURATED_EDGE_KINDS.includes(e.kind))
    .map((e) => edgeRef(e, "target"));
  const incomingReverse = g.edges
    .filter((e) => e.target === found.id && CURATED_EDGE_KINDS.includes(e.kind))
    .map((e) => edgeRef(e, "source"));
  const paths = g.paths
    .filter((p) => p.steps.some((s) => s.id === found.id))
    .map((p) => {
      const idx = p.steps.findIndex((s) => s.id === found.id);
      const step = p.steps[idx];
      const after = p.steps[idx + 1] ?? null;
      return {
        id: p.id,
        name: zh ? p.nameZh : p.name,
        stepIndex: idx + 1,
        whyNow: zh ? step.whyNow.zh : step.whyNow.en,
        nextStep: after
          ? { id: after.id, kind: after.kind, title: zh ? after.titleZh : after.titleEn, url: siteUrl(zh ? after.hrefZh : after.hrefEn) }
          : null,
        url: pageUrl(nodesById, p.id, zh),
      };
    });
  const recipes = g.recipes
    .filter((r) => r.combines.some((c) => c.id === found.id))
    .map((r) => ({ id: r.id, name: zh ? r.nameZh : r.name, tagline: zh ? r.tagline.zh : r.tagline.en, url: pageUrl(nodesById, r.id, zh) }));

  return toolText(
    JSON.stringify({ id: found.id, include, curatedOutgoing, incomingReverse, paths, recipes }, null, 2),
  );
}

/** get_recipe({id, locale?}) — 配方详情:名 / tagline / 组合条目(带 url)/ rationale / 复刻 Prompt 全文 */
function toolGetRecipe(args) {
  const unavailable = graphUnavailable();
  if (unavailable) return unavailable;
  const locale = checkLocale(args.locale ?? "zh");
  if (locale.error) return toolError(locale.error);
  const g = loadGraph().data;
  const requested = typeof args.id === "string" ? args.id : "";
  const bare = requested.startsWith("recipe:") ? requested.slice("recipe:".length) : requested;
  const found = g.recipes.find((r) => r.id === bare);
  if (!found) {
    return toolError(
      `recipe not found: ${JSON.stringify(args.id)} — available recipe ids: ${g.recipes.map((r) => r.id).join(", ")}`,
    );
  }
  const { zh } = locale;
  const nodesById = new Map(g.nodes.map((n) => [n.id, n]));
  return toolText(
    JSON.stringify(
      {
        id: found.id,
        name: zh ? found.nameZh : found.name,
        nameZh: found.nameZh,
        nameEn: found.name,
        tagline: zh ? found.tagline.zh : found.tagline.en,
        url: pageUrl(nodesById, found.id, zh),
        combines: found.combines.map((c) => ({
          id: c.id,
          title: zh ? c.titleZh : c.titleEn,
          url: pageUrl(nodesById, c.id, zh),
        })),
        rationale: zh ? found.rationale.zh : found.rationale.en,
        prompt: zh ? found.prompt.zh : found.prompt.en,
      },
      null,
      2,
    ),
  );
}

/** get_path({id, locale?}) — 路径详情:名 / 受众 / 学完能做什么 / 步骤(每步 whyNow + url)/ 自测清单 */
function toolGetPath(args) {
  const unavailable = graphUnavailable();
  if (unavailable) return unavailable;
  const locale = checkLocale(args.locale ?? "zh");
  if (locale.error) return toolError(locale.error);
  const g = loadGraph().data;
  const requested = typeof args.id === "string" ? args.id : "";
  const bare = requested.startsWith("path:") ? requested.slice("path:".length) : requested;
  const found = g.paths.find((p) => p.id === bare);
  if (!found) {
    return toolError(
      `path not found: ${JSON.stringify(args.id)} — available path ids: ${g.paths.map((p) => p.id).join(", ")}`,
    );
  }
  const { zh } = locale;
  const nodesById = new Map(g.nodes.map((n) => [n.id, n]));
  return toolText(
    JSON.stringify(
      {
        id: found.id,
        name: zh ? found.nameZh : found.name,
        nameZh: found.nameZh,
        nameEn: found.name,
        url: pageUrl(nodesById, found.id, zh),
        audience: zh ? found.audience.zh : found.audience.en,
        outcome: zh ? found.outcome.zh : found.outcome.en,
        steps: found.steps.map((s, i) => ({
          step: i + 1,
          kind: s.kind,
          id: s.id,
          title: zh ? s.titleZh : s.titleEn,
          whyNow: zh ? s.whyNow.zh : s.whyNow.en,
          url: siteUrl(zh ? s.hrefZh : s.hrefEn),
        })),
        checklist: found.checklist.map((c) => (zh ? c.zh : c.en)),
      },
      null,
      2,
    ),
  );
}

// ---------------------------------------------------------------------------
// 工具注册表(tools/list 的 definitions)
// ---------------------------------------------------------------------------

const CATEGORY_IDS = CATEGORIES.map((c) => c.id);
const SYSTEM_IDS = SYSTEMS.map((s) => s.id);

/* 条目总数(模块加载时实算一次;清单 mcp-registry-stale:描述/说明里的数字
   不再写死,清单增删自动跟随 loadEntries 口径) */
const ENTRY_COUNT = loadEntries().length;

const TOOLS = [
  {
    name: "search_entries",
    description: `检索 uiux-atlas 图集条目(${ENTRY_COUNT} 条,十分类)。按关键词 / 分类 / 来源体系 / 参数化星级过滤,返回精简列表(id、name、nameZh、tagline、star、system、url)。query 大小写不敏感子串匹配,覆盖 id、英文名、中文名、aliases、双语 tagline。`,
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "关键词(可选):匹配 id / name / nameZh / aliases / tagline(zh+en)" },
        category: { type: "string", enum: CATEGORY_IDS, description: "十分类 id,如 styles / materials" },
        system: { type: "string", enum: SYSTEM_IDS, description: "来源体系 id,如 apple / m3 / fluent / web-std / component-lib / community" },
        star: { type: "integer", minimum: 1, maximum: 3, description: "参数化程度精确匹配(1–3)" },
      },
      additionalProperties: false,
    },
    handler: (args) => toolSearchEntries(args ?? {}),
  },
  {
    name: "get_entry",
    description:
      '读取单个条目:id 支持 "styles/glassmorphism" 全 id 或唯一 slug 短名("glassmorphism")。返回 schema.json 全文 + zh/en 双语参数表(名称 / 类型 / 默认值(已序列化)/ effect)+ sources 来源清单 + 参考图地址(reference image:演示舞台确定性截图,默认参数 / 深色主题 / 减动效定格;多模态模型可直接打开看目标)。',
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: '条目 id,如 "styles/glassmorphism"(或唯一 slug "glassmorphism")' },
      },
      required: ["id"],
      additionalProperties: false,
    },
    handler: (args) => toolGetEntry(args),
  },
  {
    name: "build_prompt",
    description:
      "生成一比一复刻 prompt:按 schema.promptTemplate(目标 + 验收要点)+ 参数快照组装;快照默认取 schema 默认值,params 可部分覆盖(仅已知参数名,类型校验)。序列化与站点「复制复刻 Prompt」按钮同源:dimension 带单位、cubic-bezier(...)、shadow 多层拼接。locale 控制叙述语言(参数名与数值保留英文原词)。",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: "条目 id(全 id 或唯一 slug)" },
        params: { type: "object", description: '可选:部分参数覆盖,如 { "blur": 30 }', additionalProperties: true },
        locale: { type: "string", enum: ["zh", "en"], description: "叙述语言,默认 zh" },
      },
      required: ["id"],
      additionalProperties: false,
    },
    handler: (args) => toolBuildPrompt(args),
  },
  {
    name: "list_categories",
    description: "列出十分类(id、中文名、英文名)与各类条目计数、总数。",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    handler: () => toolListCategories(),
  },
  {
    name: "get_recommendations",
    description:
      '读取条目的关系推荐与全部关系(数据源 = 构建产出的 dist/registry/graph.json,与条目页「下一步学什么」面板 / 知识图谱页同源;文件缺失会返回 isError 提示「请先 pnpm build」)。id 支持全 id("styles/glassmorphism")或唯一 slug 短名。include="next"(默认)返回与站点面板同序的 ≤3 条(类型 type / id / 标题 title / 关系类型 relation / 理由 reason / 地址 url;relation = curated/path-next/reverse/path/recipe);include="all" 返回全部关系:出向精选 curatedOutgoing、入向反向 incomingReverse、路径下一站与归属 paths(含 whyNow 与下一站)、配方归属 recipes。',
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: '条目 id,如 "styles/glassmorphism"(或唯一 slug "glassmorphism")' },
        locale: { type: "string", enum: ["zh", "en"], description: "标题 / 理由 / 地址语言,默认 zh" },
        include: { type: "string", enum: ["next", "all"], description: '"next"=面板同序 ≤3 条(默认);"all"=全部关系' },
      },
      required: ["id"],
      additionalProperties: false,
    },
    handler: (args) => toolGetRecommendations(args ?? {}),
  },
  {
    name: "get_recipe",
    description:
      "读取「设计配方」详情(数据源 = dist/registry/graph.json,与配方详情页同一形态;文件缺失返回 isError 提示「请先 pnpm build」)。返回配方名(双语)、tagline、组合条目 combines(每条带条目 id 与站内地址,带部署子路径)、rationale 组合理由、复刻 Prompt 双语全文(与配方页「复制复刻 Prompt」产物同源,按 locale 输出)。id 形如 \"glass-card-pro\"。",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: '配方 id,如 "glass-card-pro"' },
        locale: { type: "string", enum: ["zh", "en"], description: "叙述与 Prompt 语言,默认 zh" },
      },
      required: ["id"],
      additionalProperties: false,
    },
    handler: (args) => toolGetRecipe(args ?? {}),
  },
  {
    name: "get_path",
    description:
      "读取「学习路径」详情(数据源 = dist/registry/graph.json,与路径详情页同一形态;文件缺失返回 isError 提示「请先 pnpm build」)。返回路径名(双语)、受众 audience、学完能做什么 outcome、有序步骤 steps(每步:序号 / 类型 entry·recipe / id / 标题 / whyNow 为什么是现在 / 站内地址)、自测清单 checklist。id 形如 \"path-zero-to-glass\"。",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: '路径 id,如 "path-zero-to-glass"' },
        locale: { type: "string", enum: ["zh", "en"], description: "叙述语言,默认 zh" },
      },
      required: ["id"],
      additionalProperties: false,
    },
    handler: (args) => toolGetPath(args ?? {}),
  },
  {
    name: "build_board_prompt",
    description:
      "把白板(/studio/,用户拖拽图集条目拼出的页面)变成一比一复刻 Prompt。三种入参给且只给一个:path = 本地板文件路径(.atlas-board.json,白板页「下载板文件」的产物,建议绝对路径);url = 白板分享链接(板数据编码在 #b= 之后,本地解码、不联网);board = 直接传板 JSON 对象。返回:结构化板规格(画布 / 内边距 / 行布局 / 逐节点覆盖参数与条目地址)+ 导入时被自动修正的警告 + Prompt 全文(在末尾)。locale 控制叙述语言;mode = full(默认,每个节点逐字内嵌其条目复刻 Prompt,与 build_prompt 产物相同)| compact(只留目标 / 场景 / 规格段,附条目地址)。",
    inputSchema: {
      type: "object",
      properties: {
        path: { type: "string", description: '板文件路径,如 "F:/work/login.atlas-board.json"' },
        url: { type: "string", description: '白板分享链接,形如 "https://<site>/uiux-atlas/studio/#b=…"' },
        board: { type: "object", description: "板 JSON 对象(v / name / frame / bg / nodes)", additionalProperties: true },
        locale: { type: "string", enum: ["zh", "en"], description: "叙述语言,默认 zh" },
        mode: { type: "string", enum: ["full", "compact"], description: "full(默认)= 节点内嵌条目 Prompt 全文;compact = 只留目标 / 场景 / 规格" },
      },
      additionalProperties: false,
    },
    handler: (args) => toolBuildBoardPrompt(args ?? {}),
  },
];

// ---------------------------------------------------------------------------
// JSON-RPC 消息层
// ---------------------------------------------------------------------------

function writeMessage(obj) {
  // spec:stdout 只输出合法 MCP 消息;换行分隔且不得含嵌入换行(JSON.stringify 保证单行)
  process.stdout.write(`${JSON.stringify(obj)}\n`);
}

function respond(id, result) {
  writeMessage({ jsonrpc: "2.0", id, result });
}

function respondError(id, code, message, data) {
  const error = { code, message };
  if (data !== undefined) error.data = data;
  writeMessage({ jsonrpc: "2.0", id, error });
}

/** 处理单条 JSON-RPC 消息;返回要回发的响应(无 id 的通知返回 null) */
function handleMessage(msg) {
  if (typeof msg !== "object" || msg === null || Array.isArray(msg)) {
    return { id: msg?.id ?? null, error: { code: -32600, message: "Invalid request: not a JSON-RPC message object" } };
  }
  const { id, method, params } = msg;
  if (msg.jsonrpc !== "2.0" || typeof method !== "string") {
    return { id: id ?? null, error: { code: -32600, message: 'Invalid request: missing jsonrpc "2.0" or method' } };
  }

  // —— initialize 握手(spec lifecycle:响应 protocolVersion + capabilities + serverInfo)——
  if (method === "initialize") {
    const requested = params?.protocolVersion;
    const negotiated = SUPPORTED_PROTOCOL_VERSIONS.includes(requested)
      ? requested
      : SUPPORTED_PROTOCOL_VERSIONS[SUPPORTED_PROTOCOL_VERSIONS.length - 1];
    return {
      id,
      result: {
        protocolVersion: negotiated,
        capabilities: { tools: { listChanged: false } }, // 仅 tools 能力;prompts/resources 不提供
        serverInfo: SERVER_INFO,
        instructions: `uiux-atlas 设计图集:十分类 ${loadEntries().length} 条目(${CATEGORIES.map((c) => `${c.id} ${c.zh}`).join(" / ")})。list_categories 看分类计数 → search_entries 检索 → get_entry 看详情与参数 → build_prompt 生成一比一复刻 prompt;关系层(需先 pnpm build 产出 dist/registry/graph.json):get_recommendations 看条目关系推荐(含全部关系)、get_recipe 看设计配方、get_path 看学习路径;白板(V21):用户在 /studio/ 把条目拖上画布拼出页面后,把板文件路径或分享链接交给 build_board_prompt({ "path" } 或 { "url" }),得到整板的一比一复刻 Prompt(每个节点逐字内嵌其条目 Prompt)。端到端话术示例:①「复刻 slot-spring 的卡片弹簧」→ 先 get_entry({ "id": "motion/slot-spring" }) 看参数与默认值,再 build_prompt({ "id": "motion/slot-spring", "params": { "stiffness": 300, "damping": 25 } }) 得一比一复刻 prompt;②「毛玻璃再模糊一点」→ search_entries({ "query": "毛玻璃" }) 定位 styles/glassmorphism → build_prompt({ "id": "styles/glassmorphism", "params": { "blur": 30 } });③「学玻璃拟态该按什么顺序」→ get_path({ "id": "path-zero-to-glass" }) 拿路径步骤并沿途 get_entry,再用 get_recommendations({ "id": "styles/glassmorphism" }) 看下一步推荐。`,
      },
    };
  }

  // 通知:initialized 等,不回发任何消息
  if (id === undefined || id === null) {
    return null; // 未知通知静默丢弃(spec:notifications 不产生响应)
  }

  switch (method) {
    case "ping":
      return { id, result: {} };
    case "tools/list":
      return { id, result: { tools: TOOLS.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })) } };
    case "tools/call": {
      const name = params?.name;
      const tool = TOOLS.find((t) => t.name === name);
      if (!tool) {
        return { id, error: { code: -32602, message: `Unknown tool: ${JSON.stringify(name)}` } };
      }
      const args = params?.arguments;
      if (args !== undefined && (typeof args !== "object" || Array.isArray(args) || args === null)) {
        return { id, error: { code: -32602, message: `Invalid arguments: expected an object, got ${JSON.stringify(args)}` } };
      }
      for (const key of tool.inputSchema.required ?? []) {
        if (args === undefined || args[key] === undefined) {
          return { id, error: { code: -32602, message: `Invalid arguments: missing required param "${key}"` } };
        }
      }
      try {
        return { id, result: tool.handler(args ?? {}) };
      } catch (e) {
        return { id, error: { code: -32603, message: `Internal error in tool "${name}": ${e.message}` } };
      }
    }
    default:
      return { id, error: { code: -32601, message: `Method not found: ${method}` } };
  }
}

function dispatch(messageText) {
  const line = messageText.trim();
  if (line === "") return;
  let parsed;
  try {
    parsed = JSON.parse(line);
  } catch (e) {
    respondError(null, -32700, `Parse error: ${e.message}`);
    return;
  }
  // 2025-03-26 仍支持 JSON-RPC batch(数组消息):逐条处理,回发响应数组
  if (Array.isArray(parsed)) {
    const responses = parsed.map(handleMessage).filter((r) => r !== null);
    if (responses.length > 0) writeMessage(responses);
    return;
  }
  const response = handleMessage(parsed);
  if (response !== null) {
    if (response.error) respondError(response.id, response.error.code, response.error.message, response.error.data);
    else respond(response.id, response.result);
  }
}

const rl = createInterface({ input: process.stdin, terminal: false });
rl.on("line", dispatch);
rl.on("close", () => process.exit(0));

process.on("SIGINT", () => process.exit(0));
process.on("SIGTERM", () => process.exit(0));
