import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { listEntryMetas } from "@/lib/metas";
import { buildGraphData, getRecommendations, assertCuratedEvidence } from "@/data/relations";
import type { GraphEdge, GraphNode, Recommendation } from "@/data/relations";
import { RECIPES, isPublished, type PublishedRecipe } from "@/data/recipes";
import { PATHS, isPublishedPath } from "@/data/paths";
import { buildRecipePrompt, type RecipePromptComponent } from "@/lib/recipePrompt";
import type { EntrySchema } from "@/lib/types";
import { entryUrl, recipeUrl } from "@/lib/urls";

/**
 * 关系图数据出口(静态构建期端点 → dist/registry/graph.json):
 * 给 Agent 通道的机器可读层 —— entryCount / nodes / edges / recommendations /
 * recipes / paths 六段,全部来自与站内同一份注册表(同一构建 → 同一字节序,
 * 键序按对象字面量书写顺序固定;recommendations 键按 slug 排序)。
 *
 *  · nodes / edges:src/data/relations.ts buildGraphData()(214 条目 + 8 配方 +
 *    6 路径节点;配方 combines + 路径步骤 + 精选关系边);
 *  · recommendations:每条目 ≤3 条(与条目页「下一步学什么」面板同源同序,
 *    curated → path-next → reverse → path → recipe 取数),双语标题/理由与
 *    zh·en 两套 href(source 字段 = 面板 li 的 data-next-source 同值);
 *  · recipes:published 配方(id / 双语名 / 双语 tagline / combines 含条目标题
 *    与 href / rationale 双语 / 复刻 Prompt 双语全文 —— 复用 src/lib/recipePrompt.ts,
 *    与配方详情页同一形态);
 *  · paths:published 路径(id / 双语名 / audience / outcome / steps 含 whyNow
 *    与 href / checklist 双语)。
 *
 * 站内地址一律经 src/lib/urls.ts(带部署子路径);门禁
 * scripts/check-relations.mjs 校验本端点可解析、推荐 href 在 dist 有对应文件、
 * 配方与路径条数等于 dist 详情页数。
 */

/** graph.json 里单条推荐(双语标题/理由 + zh·en 两套 href + 来源层) */
interface GraphRecommendation {
  type: Recommendation["type"];
  source: Recommendation["source"];
  titleZh: string;
  titleEn: string;
  reasonZh: string;
  reasonEn: string;
  hrefZh: string;
  hrefEn: string;
}

/** graph.json 里的配方条目(复刻 Prompt 双语全文随附) */
interface GraphRecipe {
  id: string;
  nameZh: string;
  name: string;
  tagline: { zh: string; en: string };
  combines: { id: string; titleZh: string; titleEn: string; hrefZh: string; hrefEn: string }[];
  rationale: { zh: string; en: string };
  prompt: { zh: string; en: string };
}

/** graph.json 里的路径条目(steps 含 whyNow 与 href;checklist 双语) */
interface GraphPath {
  id: string;
  nameZh: string;
  name: string;
  audience: { zh: string; en: string };
  outcome: { zh: string; en: string };
  steps: {
    kind: "entry" | "recipe";
    id: string;
    titleZh: string;
    titleEn: string;
    whyNow: { zh: string; en: string };
    hrefZh: string;
    hrefEn: string;
  }[];
  checklist: { zh: string; en: string }[];
}

export const GET: APIRoute = async () => {
  /* 构建期 evidence 守卫:带 evidence 的精选关系对目标条目 zh.mdx / schema.json
     逐字核对,分文件新增缺 evidence 直接失败(既有内联 178 条豁免)——
     本端点在 astro build 静态产出期执行,守卫抛错即构建失败(与 graph.astro
     调 assertRelationsValid 同法;/graph/ 页本身本批不改)。 */
  assertCuratedEvidence();

  const metas = await listEntryMetas();
  const entries = await getCollection("entries");
  const graph = await buildGraphData();
  const nodes: GraphNode[] = graph.nodes;
  const edges: GraphEdge[] = graph.edges;

  /* recommendations:每条目 ≤3 条,与面板同源同序;zh/en 两次调用共享同一
     推导缓存,取数顺序确定性一致 → 按序号一一配对 zh·en href */
  const recommendations: Record<string, GraphRecommendation[]> = {};
  for (const m of [...metas].sort((a, b) => (a.slug < b.slug ? -1 : 1))) {
    const recsZh = await getRecommendations(m.slug, "zh");
    const recsEn = await getRecommendations(m.slug, "en");
    if (recsZh.length !== recsEn.length) {
      throw new Error(`graph.json: 条目 "${m.slug}" 的 zh/en 推荐条数不一致(${recsZh.length}/${recsEn.length})`);
    }
    recommendations[m.slug] = recsZh.map((rec, i) => ({
      type: rec.type,
      source: rec.source,
      titleZh: rec.titleZh,
      titleEn: rec.titleEn,
      reasonZh: rec.reasonZh,
      reasonEn: rec.reasonEn,
      hrefZh: rec.href,
      hrefEn: recsEn[i]!.href,
    }));
  }

  /* recipes:published 配方;复刻 Prompt = buildRecipePrompt(与配方详情页同一
     调用形态,双语各生成全文;「出处」段 = 配方详情页地址,带部署子路径) */
  const publishedRecipes = RECIPES.filter(isPublished);
  const recipes: GraphRecipe[] = publishedRecipes.map((r: PublishedRecipe) => {
    const components: RecipePromptComponent[] = r.combines.flatMap((c) => {
      const e = entries.find((x) => x.id === `${c.category}/${c.slug}`);
      return e ? [{ slug: e.id, schema: e.data as unknown as EntrySchema }] : [];
    });
    const seeds = {
      nameZh: r.nameZh,
      name: r.name,
      goal: r.promptSeeds.goal,
      acceptance: r.promptSeeds.acceptance,
      source: r.source,
    };
    return {
      id: r.id,
      nameZh: r.nameZh,
      name: r.name,
      tagline: { zh: r.tagline.zh, en: r.tagline.en },
      combines: r.combines.map((c) => {
        const slug = `${c.category}/${c.slug}`;
        const meta = metas.find((x) => x.slug === slug);
        return {
          id: slug,
          titleZh: meta ? (meta.nameZh ?? meta.name) : slug,
          titleEn: meta ? meta.name : slug,
          hrefZh: entryUrl("zh", slug),
          hrefEn: entryUrl("en", slug),
        };
      }),
      rationale: { zh: r.rationale.zh, en: r.rationale.en },
      prompt: {
        zh: buildRecipePrompt(seeds, components, "zh", recipeUrl("zh", r.id)),
        en: buildRecipePrompt(seeds, components, "en", recipeUrl("en", r.id)),
      },
    };
  });

  /* paths:published 路径;步骤只存引用(kind/id/标题/whyNow/href),内容在条目 */
  const paths: GraphPath[] = PATHS.filter(isPublishedPath).map((p) => ({
    id: p.id,
    nameZh: p.nameZh,
    name: p.name,
    audience: { zh: p.audience.zh, en: p.audience.en },
    outcome: { zh: p.outcome.zh, en: p.outcome.en },
    steps: p.steps.map((s) => {
      const isEntry = s.kind === "entry";
      const id = isEntry ? `${s.category}/${s.slug}` : s.slug;
      const entryMeta = isEntry ? metas.find((x) => x.slug === id) : undefined;
      const recipe = isEntry ? undefined : RECIPES.find((x) => x.id === id);
      return {
        kind: s.kind,
        id,
        titleZh: isEntry ? (entryMeta ? (entryMeta.nameZh ?? entryMeta.name) : id) : (recipe?.nameZh ?? id),
        titleEn: isEntry ? (entryMeta?.name ?? id) : (recipe?.name ?? id),
        whyNow: { zh: s.whyNow.zh, en: s.whyNow.en },
        hrefZh: isEntry ? entryUrl("zh", id) : recipeUrl("zh", id),
        hrefEn: isEntry ? entryUrl("en", id) : recipeUrl("en", id),
      };
    }),
    checklist: p.checklist.map((c) => ({ zh: c.zh, en: c.en })),
  }));

  const payload = {
    entryCount: metas.length,
    nodes,
    edges,
    recommendations,
    recipes,
    paths,
  };

  return new Response(JSON.stringify(payload), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
};
