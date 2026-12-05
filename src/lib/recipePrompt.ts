import type { EntrySchema, Locale, LocalizedText } from "./types";
import { serializeParamValue } from "./store";

/**
 * 组合式复刻 Prompt(src/lib/prompt.ts 的配方层兄弟实现;prompt.ts 零改动):
 * 把一份设计配方浓缩成可丢给 AI agent 一比一复刻的结构化 prompt——
 *   目标(多组件方案一句话)
 *   → 参数快照(逐组件,引用各条目 schema.params 的官方默认值,
 *      序列化复用 store.serializeParamValue,与条目页导出同一形态)
 *   → 验收要点(逐组件,取各条目 schema.promptTemplate.acceptance + 配方级 seeds)
 *   → 出处(可选)。
 * 叙述语言跟随 locale;参数名/数值保留英文原词,与 buildPrompt 同纪律。
 */

/** 已解析的组合组件:slug + 条目 schema(由页面在构建期从 content collection 解析) */
export interface RecipePromptComponent {
  /** 条目 id,形如 "styles/glassmorphism" */
  slug: string;
  schema: EntrySchema;
}

/** 配方 prompt 种子(src/data/recipes.ts 的 promptSeeds;构建期从注册表取) */
export interface RecipePromptSeedsInput {
  nameZh: string;
  name: string;
  /** 目标段:多组件方案一句话 */
  goal: LocalizedText;
  /** 配方级验收要点(逐组件要点由各条目 promptTemplate.acceptance 供给) */
  acceptance: LocalizedText[];
  /** 调研出处(16 号组合配方调研),随「出处」段落盘 */
  source?: string;
}

export function buildRecipePrompt(
  seeds: RecipePromptSeedsInput,
  components: RecipePromptComponent[],
  locale: Locale,
  recipeUrl?: string,
): string {
  const zh = locale === "zh";

  const displayName = (c: RecipePromptComponent): string =>
    zh && c.schema.nameZh ? `${c.schema.name} / ${c.schema.nameZh}` : c.schema.name;

  const lines: string[] = [
    zh ? "## 目标" : "## Goal",
    "",
    seeds.goal[locale],
    "",
    zh
      ? "这是一个多组件组合方案,请一比一复刻。逐组件严格遵循下方官方默认参数快照,不要自行调整数值。"
      : "This is a multi-component composition. Replicate it one-to-one; follow each component's official-default parameter snapshot below and do not alter the values.",
    "",
    zh ? "## 参数快照(逐组件 · 官方默认)" : "## Parameter Snapshot (per component · official defaults)",
  ];

  for (const c of components) {
    lines.push(
      "",
      `### ${displayName(c)} (${c.slug})`,
      "",
      "```json",
      JSON.stringify(
        c.schema.params.map((p) => ({
          name: p.name,
          value: serializeParamValue(p, structuredClone(p.default)),
        })),
        null,
        2,
      ),
      "```",
    );
    const pt = c.schema.promptTemplate;
    if (pt.scene) lines.push("", zh ? "场景:" : "Scene:", pt.scene[locale]);
    if (pt.creativeDirection) lines.push("", zh ? "创意方向:" : "Creative direction:", pt.creativeDirection[locale]);
    if (pt.motionChoreography) lines.push("", zh ? "动效编排:" : "Motion choreography:", pt.motionChoreography[locale]);
    if (pt.characterPerformance) lines.push("", zh ? "角色表演:" : "Character performance:", pt.characterPerformance[locale]);
    if (pt.interface) lines.push("", zh ? "接口:" : "Interface:", pt.interface[locale]);
  }

  lines.push("", zh ? "## 验收要点(逐组件)" : "## Acceptance Criteria (per component)");

  for (const c of components) {
    lines.push("", `### ${displayName(c)}`);
    for (const a of c.schema.promptTemplate.acceptance) lines.push(`- ${a[locale]}`);
  }

  if (seeds.acceptance.length > 0) {
    lines.push("", zh ? "### 配方级" : "### Recipe-level");
    for (const a of seeds.acceptance) lines.push(`- ${a[locale]}`);
  }

  if (seeds.source) {
    lines.push("", zh ? "## 调研出处" : "## Research source", "", seeds.source);
  }

  if (recipeUrl) {
    lines.push("", zh ? `## 出处\n\n${recipeUrl}` : `## Source\n\n${recipeUrl}`);
  }

  return lines.join("\n");
}
