import { getCollection } from "astro:content";
import { CATEGORIES, type EntrySchema } from "@/lib/types";
import { RECIPES, isPublished } from "@/data/recipes";
import { PATHS, isPublishedPath } from "@/data/paths";
import { entryUrl, graphUrl, pathUrl, pathsUrl, recipeUrl, recipesUrl, withBase } from "@/lib/urls";

/** entryId 形如 "styles/glassmorphism" → 对应条目 .md 端点路径(带部署子路径) */
const mdUrl = (entryId: string): string => withBase(`${entryId}/index.md`);

/**
 * llms.txt(agent 消费通道,静态端点):
 * 站点一句话定位 + 十分类(遍历 CATEGORIES,清单增删自动跟随)+
 * 全部条目清单(name/nameZh/URL/.md 链接)+ 设计配方章节(组合式复刻 Prompt
 * 所在页;撰写中占位如实标注,不给出不可达的详情页地址)+
 * 学习路径章节(有序学习路线;同样如实标注占位)。
 * 纯文本输出;Content-Type: text/plain; charset=utf-8。
 */
export async function GET() {
  const entries = await getCollection("entries");

  const byCat = new Map<string, typeof entries>();
  for (const c of CATEGORIES) byCat.set(c.id, []);
  for (const e of entries) {
    const [cat] = e.id.split("/");
    byCat.get(cat)?.push(e);
  }

  const lines: string[] = [
    "# UI/UX 设计全解图集 / UI/UX Design Atlas",
    "",
    "> 可交互实例 · 代码拆解 · 参数实时调节 · 一键复刻 Prompt / Interactive examples · Code breakdown · Live parameter tuning · One-click replication prompt",
    "> 每个条目页含可交互 demo、实时参数面板与「复制复刻 Prompt / Copy replication prompt」;每条另有 agent 可读的纯文本版(路径见各行 md 链接)。",
    "",
    `条目总数 / Total entries: ${entries.length}`,
    "",
    `Agent Skill: ${withBase("skills/uiux-atlas/SKILL.md")}`,
    `DTCG: every entry line includes its tokens.json endpoint; shadcn registry: ${withBase("registry/index.json")}`,
    "",
  ];

  for (const c of CATEGORIES) {
    const list = (byCat.get(c.id) ?? []).sort((a, b) => a.id.localeCompare(b.id));
    lines.push(`## ${c.id} ${c.zh} / ${c.en} (${list.length})`);
    lines.push("");
    if (list.length === 0) {
      lines.push("(暂无条目 / No entries yet)");
    } else {
      for (const e of list) {
        const s = e.data as unknown as EntrySchema;
        const name = s.nameZh ? `${s.name} / ${s.nameZh}` : s.name;
        // 技法标注(22 号调研 §7 R2-3;可选):有则附 techniques 段(封闭词表 id,
        // 逗号分隔),缺失/为空整段省略——与既有行格式向后兼容
        const techniques =
          s.techniques && s.techniques.length > 0 ? ` | techniques: ${s.techniques.join(",")}` : "";
        lines.push(
          `- [${name}](${entryUrl("zh", e.id)}) — ${s.tagline.zh} | md: ${mdUrl(e.id)} | tokens: ${withBase(`${e.id}/tokens.json`)} | en: ${entryUrl("en", e.id)}${techniques}`,
        );
      }
    }
    lines.push("");
  }

  /* ── 设计配方章节:组合式复刻 Prompt 所在页(逐条带 URL;撰写中占位如实标注,
      不给不可达的详情页地址)。数据源 src/data/recipes.ts(组合依据引
      out/design-study/16-composition-recipes.md)。 ── */
  lines.push(`## recipes 设计配方 / Design recipes (${RECIPES.length})`);
  lines.push("");
  lines.push(
    `- [${"设计配方列表 / Recipes index"}](${recipesUrl("zh")}) | en: ${recipesUrl("en")}`,
  );
  for (const r of RECIPES) {
    const name = `${r.name} / ${r.nameZh}`;
    if (isPublished(r)) {
      lines.push(`- [${name}](${recipeUrl("zh", r.id)}) — ${r.tagline.zh} | en: ${recipeUrl("en", r.id)}`);
    } else {
      lines.push(`- ${name} — ${r.tagline.zh}(撰写中 / in writing)`);
    }
  }
  lines.push("");

  /* ── 学习路径章节:有序学习路线(逐条带 URL;撰写中占位如实标注,
      不给不可达的详情页地址)。数据源 src/data/paths.ts(步骤引用在
      构建期经 assertPathsValid 守卫)。 ── */
  lines.push(`## paths 学习路径 / Learning paths (${PATHS.length})`);
  lines.push("");
  lines.push(
    `- [${"学习路径列表 / Paths index"}](${pathsUrl("zh")}) | en: ${pathsUrl("en")}`,
  );
  for (const p of PATHS) {
    const name = `${p.name} / ${p.nameZh}`;
    if (isPublishedPath(p)) {
      lines.push(`- [${name}](${pathUrl("zh", p.id)}) — ${p.outcome.zh} | en: ${pathUrl("en", p.id)}`);
    } else {
      lines.push(`- ${name} — ${p.audience.zh}(撰写中 / in writing)`);
    }
  }
  lines.push("");

  /* ── 知识图谱章节:站内条目关系网络(/graph/;静态 SVG 构建期生成,
      数据源 src/data/relations.ts —— 路径归属 × 配方归属 × 精选关系)。 ── */
  lines.push(`## graph 知识图谱 / Knowledge graph`);
  lines.push("");
  lines.push(
    `- [${"知识图谱 / Knowledge graph"}](${graphUrl("zh")}) — ${entries.length} 个条目的站内关系网络:十分类簇 + 配方/路径资源外节点,静态 SVG 构建期生成 | en: ${graphUrl("en")}`,
  );
  lines.push("");

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
