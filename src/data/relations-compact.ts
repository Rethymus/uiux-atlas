import type { LocalizedText } from "@/lib/types";
import type { RelationKind } from "./relations";

/**
 * 精选关系 · 紧凑元组展开器(B5 relations 紧凑化,27-cleanup 审计 §1 B2;
 * out/transform-relations.mjs 一次性变换的配套展开器)。
 *
 * 元组字段序固定 5 段:target \t kind \t whyZh \t whyEn \t evidence
 * (tab 分隔;无 evidence 的既有内联条目第 5 段留空)。本文件只做
 * 「元组 → 对象」的机械展开:属性序 slug → kind → why{zh,en} → evidence
 * 与原对象字面量完全一致;evidence 为空段时不落属性(与既有内联豁免
 * 形态一致)。来源键分组与书写顺序由各数据文件 expandCurated 入参的
 * 对象字面量保持(键序 = 图谱关系清单与推荐面板顺序)。
 * 内容守卫不在本层:kind 四枚举、数量纪律、evidence 逐字引文仍由
 * relations.ts 的 assertRelationsValid / assertCuratedEvidence 构建期核对;
 * 本展开器仅断言段数恰为 5(段内裸 tab 会让段数异常,构建即失败)。
 */
export interface CuratedRelation {
  slug: string;
  kind: RelationKind;
  why: LocalizedText;
  evidence?: string;
}

/** 展开元组注册表(键 = 来源条目 id「category/slug」,值 = 元组行,书写序保留) */
export function expandCurated(records: Record<string, readonly string[]>): Record<string, CuratedRelation[]> {
  const out: Record<string, CuratedRelation[]> = {};
  for (const [from, tuples] of Object.entries(records)) {
    out[from] = tuples.map((t) => {
      const f = t.split("\t");
      if (f.length !== 5) {
        throw new Error(
          `relations-compact: 元组必须恰为 5 段(target\\tkind\\twhyZh\\twhyEn\\tevidence),from "${from}" 实测 ${f.length} 段:「${t.slice(0, 40)}…」`,
        );
      }
      const slug = f[0]!;
      const kind = f[1]!;
      const whyZh = f[2]!;
      const whyEn = f[3]!;
      const evidence = f[4]!;
      return {
        slug,
        kind: kind as RelationKind,
        why: { zh: whyZh, en: whyEn },
        ...(evidence ? { evidence } : {}),
      };
    });
  }
  return out;
}
