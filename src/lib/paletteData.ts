import { getCollection } from "astro:content";
import { PATHS } from "@/data/paths";
import { RECIPES } from "@/data/recipes";
import { SPECIMENS } from "@/data/specimens";
import type { PaletteIndexV1, PaletteItem } from "./palette-types";

export type { PaletteItem } from "./palette-types";

export async function listPaletteItems(): Promise<PaletteItem[]> {
  const entries = await getCollection("entries");
  return entries
    .map((entry) => ({
      slug: entry.id,
      name: entry.data.name,
      nameZh: entry.data.nameZh,
      aliases: entry.data.aliases ?? [],
      category: entry.data.category as string,
      star: entry.data.star,
      kind: "entry" as const,
      specimenId: SPECIMENS.find((specimen) => specimen.entryId === entry.id)?.entryId,
    }))
    .sort((a, b) => a.slug.localeCompare(b.slug));
}

export async function listPaletteIndex(): Promise<PaletteIndexV1> {
  const entries = await listPaletteItems();
  for (const specimen of SPECIMENS) {
    const entry = entries.find((item) => item.slug === specimen.entryId);
    if (!entry) throw new Error(`specimen entry missing: ${specimen.entryId}`);
    const source = await getCollection("entries");
    const schema = source.find((item) => item.id === specimen.entryId)?.data;
    const param = schema?.params.find((item) => item.name === specimen.paramKey);
    if (!param) throw new Error(`specimen parameter missing: ${specimen.entryId}/${specimen.paramKey}`);
    if (param.type !== "dimension" && param.type !== "number") throw new Error(`specimen parameter must be numeric: ${specimen.entryId}/${specimen.paramKey}`);
    if (param.min !== specimen.min || param.max !== specimen.max || param.step !== specimen.step || param.default !== specimen.defaultValue) {
      throw new Error(`specimen parameter contract mismatch: ${specimen.entryId}/${specimen.paramKey}`);
    }
  }

  const destinations: PaletteItem[] = [
    ...RECIPES.map((recipe) => ({
      slug: `recipe:${recipe.id}`,
      name: recipe.name,
      nameZh: recipe.nameZh,
      aliases: [recipe.tagline.zh, recipe.tagline.en],
      category: "resources",
      star: 3,
      kind: "destination" as const,
      route: `recipes/${recipe.id}/`,
      group: "recipes",
      keywords: ["recipe", "配方"],
    })),
    ...PATHS.map((path) => ({
      slug: `path:${path.id}`,
      name: path.name,
      nameZh: path.nameZh,
      aliases: [path.audience.zh, path.audience.en],
      category: "resources",
      star: 3,
      kind: "destination" as const,
      route: `paths/${path.id}/`,
      group: "paths",
      keywords: ["path", "学习路径"],
    })),
    { slug: "graph", name: "Knowledge Graph", nameZh: "知识图谱", aliases: ["关系", "graph"], category: "resources", star: 3, kind: "destination", route: "graph/", group: "destinations", keywords: ["图谱", "relations"] },
    { slug: "contracts", name: "Interaction Contracts", nameZh: "交互契约工作台", aliases: ["contract", "契约", "证据"], category: "resources", star: 3, kind: "destination", route: "contracts/", group: "destinations", keywords: ["contract", "evidence", "prompt"] },
    { slug: "trends", name: "Trends", nameZh: "趋势追踪", aliases: ["趋势", "trends"], category: "resources", star: 3, kind: "destination", route: "trends/", group: "destinations", keywords: ["季度", "quarterly"] },
    { slug: "resources", name: "Resources", nameZh: "资源导航", aliases: ["资源", "resources"], category: "resources", star: 3, kind: "destination", route: "resources/", group: "destinations", keywords: ["规范", "tools"] },
  ];

  const actions: PaletteItem[] = [
    { slug: "browse", name: "Browse categories", nameZh: "浏览全部分类", aliases: ["browse", "分类"], category: "resources", star: 0, kind: "action", route: "", hash: "#browse", group: "actions", keywords: ["目录", "categories"] },
    { slug: "selection-lab", name: "Open Precision Slider Lab", nameZh: "打开精密滑杆实验室", aliases: ["slider lab", "滑杆"], category: "resources", star: 0, kind: "action", route: "", hash: "#selection-lab", group: "actions", keywords: ["precision", "实验室"] },
  ];

  return { version: 1, entries, destinations, actions };
}
