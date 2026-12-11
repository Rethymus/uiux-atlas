import { getCollection } from "astro:content";
import { CATEGORIES, type EntrySchema, type Locale } from "./types";
import { RECIPES } from "../data/recipes";
import { PATHS, isPublishedPath } from "../data/paths";
import { DEFAULT_CAPTURE_MANIFEST } from "./interaction-contract.mjs";

export interface ContractRow {
  id: string;
  category: string;
  categoryName: string;
  name: string;
  nameZh: string;
  promptVersion: number | null;
  motionProfile: string;
  captureMode: string;
  provenance: string;
  evidenceCount: number;
  recorder: boolean;
  presetCount: number;
  techniqueCount: number;
  reachable: boolean;
}

function reachableIds() {
  const ids = new Set<string>();
  for (const recipe of RECIPES) {
    for (const item of recipe.combines) ids.add(`${item.category}/${item.slug}`);
  }
  for (const path of PATHS) {
    if (!isPublishedPath(path)) continue;
    for (const step of path.steps) {
      if (step.kind === "entry" && step.category) ids.add(`${step.category}/${step.slug}`);
    }
  }
  return ids;
}

export async function listContractRows(locale: Locale): Promise<ContractRow[]> {
  const entries = await getCollection("entries");
  const reachable = reachableIds();
  return entries.map((entry) => {
    const schema = entry.data as unknown as EntrySchema;
    const [category] = entry.id.split("/");
    const cat = CATEGORIES.find((item) => item.id === category);
    return {
      id: entry.id,
      category,
      categoryName: locale === "zh" ? cat?.zh ?? category : cat?.en ?? category,
      name: schema.name,
      nameZh: schema.nameZh ?? schema.name,
      promptVersion: schema.promptTemplate?.schemaVersion ?? null,
      motionProfile: schema.promptTemplate?.interaction?.motionProfile ?? "missing",
      // 读取时回退默认值(round31 C3):数据层已删逐条重复的 static 清单,
      // 字段缺失即 DEFAULT_CAPTURE_MANIFEST(captureMode 与删除前同值)。
      captureMode: (schema.promptTemplate?.captureManifest ?? DEFAULT_CAPTURE_MANIFEST).mode,
      provenance: schema.promptTemplate?.interaction?.provenance
        ? `${schema.promptTemplate.interaction.provenance.source}/${schema.promptTemplate.interaction.provenance.review}`
        : "missing",
      evidenceCount: schema.promptTemplate?.acceptanceEvidence?.length ?? 0,
      recorder: Boolean(schema.promptTemplate?.recorder),
      presetCount: schema.presets?.length ?? 0,
      techniqueCount: schema.techniques?.length ?? 0,
      reachable: reachable.has(entry.id),
    };
  }).sort((a, b) => a.id.localeCompare(b.id, "en"));
}

export function summarizeContracts(rows: ContractRow[]) {
  return {
    entries: rows.length,
    // Prompt v2 contracts split by provenance, so the workbench never presents
    // derived-and-unreviewed contracts as signed off. "Approved" follows the
    // review state (a derived contract counts once it is signed off).
    v2Approved: rows.filter((row) => row.promptVersion === 2 && row.provenance.endsWith("/approved")).length,
    v2DerivedPending: rows.filter((row) => row.promptVersion === 2 && row.provenance === "derived/pending").length,
    interaction: rows.filter((row) => row.motionProfile !== "missing").length,
    capture: rows.filter((row) => row.captureMode !== "missing").length,
    deterministic: rows.filter((row) => row.captureMode === "deterministic").length,
    evidence: rows.filter((row) => row.evidenceCount > 0).length,
    presets: rows.reduce((sum, row) => sum + row.presetCount, 0),
    techniques: rows.filter((row) => row.techniqueCount > 0).length,
    reachable: rows.filter((row) => row.reachable).length,
  };
}
