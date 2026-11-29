import { getCollection } from "astro:content";
import type { EntryMeta } from "./types";
import { entryVerification, readPromptReport, type PromptVerificationMap } from "./promptReport";

/**
 * entries collection → 列表页/首页用的可序列化精简元数据(EntryMeta)。
 * schema.json 经 zod 校验后是普通 JSON,可直接传给 React 岛屿。
 *
 * 微元数据(22 号报告 §7 R2-4,EntryCard「N 参数 · N 预设 · 已验证」徽章与
 * FilterBar「按技法」维的数据源):paramCount / presetCount 从 schema 同源直算;
 * techniques 透传封闭词表标注;verification 在构建期读 out/prompt-test/report.json
 * 内联(scripts/verify-prompt-test.mjs 产物;文件缺失/无记录如实 unverified,
 * 不虚报)。纯构建期数据,运行时零读取。
 */
export async function listEntryMetas(): Promise<EntryMeta[]> {
  const entries = await getCollection("entries");
  const verifications: PromptVerificationMap = readPromptReport();
  return entries.map((e) => ({
    slug: e.id,
    name: e.data.name,
    nameZh: e.data.nameZh,
    /** 22 号报告 §7 R2-5:FilterBar 关键词搜索的别名匹配字段(schema 同源透传) */
    aliases: e.data.aliases,
    subgroup: e.data.subgroup as EntryMeta["subgroup"],
    system: e.data.system as EntryMeta["system"],
    star: e.data.star,
    tagline: e.data.tagline,
    paramCount: e.data.params.length,
    presetCount: e.data.presets?.length ?? 0,
    techniques: e.data.techniques,
    verification: entryVerification(verifications, e.id),
  }));
}
