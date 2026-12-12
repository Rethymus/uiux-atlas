// 关系推荐门禁:逐张 zh 条目页核验「下一步学什么」面板,并核验 Agent 数据出口
// dist/registry/graph.json。零依赖、只读 dist(与 verify-dist.mjs 同法;不写任何文件)。
// 生命周期(root/base 定位、exit code)由 lib/gate-kit.mjs 引擎承担(27-cleanup L2 试点)。
//
// 用法:
//   node scripts/check-relations.mjs                  # 汇总检查(stdout 摘要;错误一律 stderr)
//   node scripts/check-relations.mjs --gaps           # stdout 仅输出稀疏清单 JSON 数组,日志全走 stderr
//   node scripts/check-relations.mjs --max-sparse=80  # 覆盖稀疏上限(缺省 = MAX_SPARSE 常量)
//
// 检查项:
//  · 逐张 zh 条目页(dist/{cat}/{slug}/index.html):面板存在 ⇒ 1–3 条;每条
//    data-next-source ∈ curated/path-next/reverse/path/recipe 且理由非空;
//    面板缺席 = 可用推荐 0 条,计入稀疏(与「不凑数」纪律一致——同分类相邻
//    填充层已删,推荐不足 3 条的条目由 MAX_SPARSE 哨兵控制;确实补不出且已
//    在 SPARSE_ALLOWLIST 逐条登记原因的豁免计数,但仍出现在 --gaps 清单)。
//  · dist/registry/graph.json:可解析;entryCount = zh 条目页数 = nodes 条目数;
//    recommendations 键集与 zh 条目页一一对应、每键 ≤3 条;推荐里每个 href
//    (zh·en)在 dist 有对应 index.html;recipes / paths 条数等于 dist 各自
//    详情页数(id 集一致);配方复刻 Prompt 双语全文非空。
//
// exit 0 = 通过;exit 1 = 断言失败或稀疏条目数超上限;exit 2 = 用法错误。
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { defineGate, runGates } from "./lib/gate-kit.mjs";

/**
 * 稀疏条目(可用推荐 < 3 条)数量上限,超过即门禁失败 —— 回归哨兵:
 * 新增条目而未配推荐、或推荐层回退成填充时,此数上涨即报错;
 * 补精选关系使稀疏下降后,可同步下调本常量。--max-sparse 可临时覆盖。
 * 登记进 SPARSE_ALLOWLIST 的条目不计入本上限。
 * 实测基线(2026-11-28,批次 b35-theme-liquid 六个 part 全量并入后的完整
 * 构建):224 张 zh 条目页面板全满,稀疏 0 条(推荐总数 672 = 224×3;来源分布
 * curated=417 path-next=22 reverse=220 path=9 recipe=4),取 0 = 目标值;
 * 新增条目若不配推荐,此门禁立即红 —— 上涨即补,不做余量。
 */
const MAX_SPARSE = 0;

/**
 * 稀疏豁免登记表 —— 确实补不出第 3 条有依据推荐的条目在此逐条登记:
 *  · 键 = 条目 id("category/slug"),值 = 一句登记原因(写明检索过哪些候选、
 *    为何两页无互读依据;登记不等于放行凑数);
 *  · 登记条目不计入稀疏上限,但仍如实出现在 --gaps 清单里(不隐藏事实);
 *  · 移除登记的唯一途径 = 补足有依据推荐后从本表删除。
 * 依据纪律:精选关系的 why 必须承诺目标页内容、part 新增必须带目标条目正文
 * 逐字 evidence(src/data/relations.ts assertCuratedEvidence 构建期核对);
 * 检索口径 = 目标条目 zh.mdx / schema.json 中可逐字引用的原句互证。
 * 实测(2026-11-27):稀疏 0,本表当前为空、无待登记项。
 */
const SPARSE_ALLOWLIST = new Map([]);

const CATEGORIES = [
  "styles",
  "materials",
  "motion",
  "color",
  "type",
  "layout",
  "components",
  "icons",
  "dataviz",
  "principles",
];
/** 合法来源域(与 src/data/relations.ts NEXT_SOURCES 同一名单) */
const VALID_SOURCES = new Set(["curated", "path-next", "reverse", "path", "recipe"]);

const PANEL_RE = /<aside class="next-panel"[^>]*data-next-panel[^>]*>([\s\S]*?)<\/aside>/;
const ITEM_RE = /<li class="next-panel-item"([^>]*)>([\s\S]*?)<\/li>/g;
const REASON_RE = /<p class="next-panel-reason">([\s\S]*?)<\/p>/;

const gate = defineGate({
  name: "check-relations",
  url: import.meta.url,
  // 不设 needs.dist 预检:原实现无「dist missing」早退,而是逐分类扫目录、
  // 把「分类目录缺失」计作断言错误(errors)——保持该语义零变化。
  needs: {},
  async run(ctx) {
    const dist = ctx.dist;
    // 部署子路径(与 verify-dist.mjs 同源读 astro.config.mjs;base 带尾斜杠归一)
    const BASE_SLASH = ctx.base;

    const argv = process.argv.slice(2);
    const gapsMode = argv.includes("--gaps");
    const maxSparseArg = argv.find((a) => a.startsWith("--max-sparse="));
    const maxSparse = maxSparseArg ? Number.parseInt(maxSparseArg.slice("--max-sparse=".length), 10) : MAX_SPARSE;
    if (!Number.isInteger(maxSparse) || maxSparse < 0) {
      console.error(`check-relations: --max-sparse 需为非负整数,收到 "${maxSparseArg ?? ""}"`);
      ctx.exit(2);
    }

    // --gaps 模式:stdout 只输出一个 JSON 数组,一切日志走 stderr
    const log = gapsMode ? () => {} : (...a) => console.log(...a);
    const err = (...a) => console.error(...a);

    const errors = [];

    /* ── 1) 逐张 zh 条目页:面板 + 来源 + 理由 ── */

    const pages = [];
    for (const cat of CATEGORIES) {
      const catDir = join(dist, cat);
      if (!existsSync(catDir)) {
        errors.push(`分类目录缺失:dist/${cat}/`);
        continue;
      }
      for (const slug of readdirSync(catDir)) {
        const p = join(catDir, slug, "index.html");
        if (!existsSync(p)) continue; // 分类列表页等非条目产物
        pages.push({ slug: `${cat}/${slug}`, html: readFileSync(p, "utf8") });
      }
    }

    const sourceCounts = { curated: 0, "path-next": 0, reverse: 0, path: 0, recipe: 0 };
    const gaps = [];
    let panelPages = 0;

    for (const page of pages) {
      const panel = page.html.match(PANEL_RE);
      if (!panel) {
        // 面板缺席 = 可用推荐 0 条(计入稀疏;无「空面板」产物)
        gaps.push({ slug: page.slug, quality: 0 });
        continue;
      }
      panelPages += 1;
      const items = [...panel[1].matchAll(ITEM_RE)];
      if (items.length < 1 || items.length > 3) {
        errors.push(`[${page.slug}] 面板条数 ${items.length} 不在 1–3`);
      }
      for (let i = 0; i < items.length; i += 1) {
        const attrs = items[i][1];
        const body = items[i][2];
        const src = (attrs.match(/data-next-source="([^"]*)"/) ?? [])[1];
        if (!src || !VALID_SOURCES.has(src)) {
          errors.push(`[${page.slug}] 第${i + 1}条 data-next-source 非法:"${src ?? ""}"(合法域:curated/path-next/reverse/path/recipe)`);
        } else {
          sourceCounts[src] += 1;
        }
        const reason = ((body.match(REASON_RE) ?? [])[1] ?? "")
          .replace(/<[^>]*>/g, "")
          .replace(/\s+/g, " ")
          .trim();
        if (!reason) errors.push(`[${page.slug}] 第${i + 1}条推荐理由为空`);
      }
      gaps.push({ slug: page.slug, quality: Math.min(items.length, 3) });
    }
    gaps.sort((a, b) => (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0));
    // 稀疏裁决清单:排除 SPARSE_ALLOWLIST 已登记条目(--gaps 全量清单仍如实输出它们)
    const sparse = gaps.filter((g) => g.quality < 3 && !SPARSE_ALLOWLIST.has(g.slug));
    const allowlistedSparse = gaps.filter((g) => g.quality < 3 && SPARSE_ALLOWLIST.has(g.slug));

    /* ── 2) graph.json 数据出口 ── */

    const graphFile = join(dist, "registry", "graph.json");
    let graph = null;
    try {
      graph = JSON.parse(readFileSync(graphFile, "utf8"));
    } catch (e) {
      errors.push(`dist/registry/graph.json 不可解析:${e?.message ?? e}`);
    }

    if (graph) {
      const nodeEntryCount = Array.isArray(graph.nodes) ? graph.nodes.filter((n) => n?.kind === "entry").length : -1;
      if (graph.entryCount !== pages.length) {
        errors.push(`graph.json entryCount=${graph.entryCount} ≠ zh 条目页数 ${pages.length}`);
      }
      if (nodeEntryCount !== pages.length) {
        errors.push(`graph.json nodes 条目数=${nodeEntryCount} ≠ zh 条目页数 ${pages.length}`);
      }

      const recs = graph.recommendations ?? {};
      const slugSet = new Set(pages.map((p) => p.slug));
      const recKeys = Object.keys(recs);
      if (recKeys.length !== slugSet.size || [...slugSet].some((s) => !Object.hasOwn(recs, s))) {
        errors.push(`graph.json recommendations 键集与 zh 条目页集不一致(${recKeys.length} vs ${slugSet.size})`);
      }
      for (const [slug, list] of Object.entries(recs)) {
        if (!Array.isArray(list)) {
          errors.push(`[${slug}] graph.json recommendations 非数组`);
          continue;
        }
        if (list.length > 3) errors.push(`[${slug}] graph.json 推荐 ${list.length} 条,超 ≤3 上限`);
        for (let i = 0; i < list.length; i += 1) {
          const rec = list[i];
          if (!VALID_SOURCES.has(rec?.source)) errors.push(`[${slug}] graph.json 第${i + 1}条 source 非法:"${rec?.source ?? ""}"`);
          for (const key of ["hrefZh", "hrefEn"]) {
            const href = rec?.[key];
            if (typeof href !== "string" || !href.startsWith(BASE_SLASH)) {
              errors.push(`[${slug}] graph.json 第${i + 1}条 ${key} 非法:"${href ?? ""}"`);
              continue;
            }
            if (!existsSync(join(dist, href.slice(BASE_SLASH.length), "index.html"))) {
              errors.push(`[${slug}] graph.json 第${i + 1}条 ${key} 在 dist 无对应文件:${href}`);
            }
          }
        }
      }

      // 配方与路径:条数 = dist 各自详情页数(id 集一致)
      const distDetailIds = (sub) => {
        const dir = join(dist, sub);
        return existsSync(dir)
          ? readdirSync(dir)
              .filter((s) => existsSync(join(dir, s, "index.html")))
              .sort()
          : [];
      };
      const compareRegistry = (label, graphIds, distIds) => {
        if (graphIds.length !== distIds.length) {
          errors.push(`${label} 条数 ${graphIds.length} ≠ dist/${label === "recipes" ? "recipes" : "paths"} 详情页数 ${distIds.length}`);
          return;
        }
        const sorted = [...graphIds].sort();
        for (let i = 0; i < sorted.length; i += 1) {
          if (sorted[i] !== distIds[i]) errors.push(`${label} id 不一致:graph="${sorted[i]}" dist="${distIds[i]}"`);
        }
      };
      compareRegistry(
        "recipes",
        (Array.isArray(graph.recipes) ? graph.recipes : []).map((r) => r?.id),
        distDetailIds("recipes"),
      );
      compareRegistry(
        "paths",
        (Array.isArray(graph.paths) ? graph.paths : []).map((p) => p?.id),
        distDetailIds("paths"),
      );
      for (const r of Array.isArray(graph.recipes) ? graph.recipes : []) {
        if (!r?.prompt?.zh || !r?.prompt?.en) errors.push(`recipes[${r?.id ?? "?"}] 复刻 Prompt 双语全文缺失`);
      }
    }

    /* ── 3) 输出与裁决 ── */

    const totalRecs = gaps.reduce((sum, g) => sum + g.quality, 0);
    const sparseSlugs = sparse.map((g) => g.slug);

    if (gapsMode) {
      // stdout 只有这一个 JSON 数组(质量 <3 的全部条目,含 SPARSE_ALLOWLIST 已登记
      // 的;quality = 可用推荐条数;门禁计数见下方裁决,只罚未登记者)
      process.stdout.write(`${JSON.stringify(gaps.filter((g) => g.quality < 3))}\n`);
    } else {
      log(`check-relations:zh 条目页 ${pages.length} 张(含面板 ${panelPages} 张,推荐总数 ${totalRecs} 条)`);
      log(
        `来源分布:curated=${sourceCounts.curated} path-next=${sourceCounts["path-next"]} reverse=${sourceCounts.reverse} path=${sourceCounts.path} recipe=${sourceCounts.recipe}`,
      );
      log(`稀疏(可用推荐 <3 条):${sparse.length} 条(上限 ${maxSparse});graph.json = ${(() => {
        try {
          return `${readFileSync(graphFile, "utf8").length} 字节`;
        } catch {
          return "缺失";
        }
      })()}`);
      if (allowlistedSparse.length > 0) {
        log(`稀疏豁免登记(SPARSE_ALLOWLIST,不计上限):${allowlistedSparse.length} 条 —— ${allowlistedSparse.map((g) => `${g.slug}(${SPARSE_ALLOWLIST.get(g.slug)})`).join("; ")}`);
      }
      if (sparse.length > 0 && sparse.length <= 20) log(`稀疏清单:${sparseSlugs.join(", ")}`);
    }

    for (const e of errors) err(`check-relations: ${e}`);
    if (sparse.length > maxSparse) {
      err(
        `check-relations: 稀疏条目 ${sparse.length} 超上限 ${maxSparse}(调 --max-sparse 临时放宽;补精选关系后下调 MAX_SPARSE)`,
      );
    }
    return { ok: errors.length === 0 && sparse.length <= maxSparse };
  },
});

process.exit(await runGates([gate]));
