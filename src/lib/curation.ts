/**
 * 条目集合按策展序返回。
 *
 * 事实源 = src/data/curation-order.mjs(来历与钉死原因见该文件头)。未登记的条目排在所有已登记条目之后,
 * 其间保持 getCollection 的返回序(Array.prototype.sort 是稳定排序);覆盖面由 scripts/verify-entries.mjs 断言。
 * 凡是「条目的先后」会影响页面的地方(列表 / 上一步下一步 / 图谱 / 契约 / sitemap / llms.txt)一律走这里,
 * 不要直接用 getCollection("entries") 的返回序——那是 Astro 数据仓的插入序,数据仓一清空就变。
 */
import { getCollection, type CollectionEntry } from "astro:content";
import { CURATION_ORDER } from "@/data/curation-order.mjs";

type Entry = CollectionEntry<"entries">;

let rank: Map<string, number> | null = null;
const UNLISTED = Number.MAX_SAFE_INTEGER;

/** 策展序内的位次;未登记的条目排在所有已登记条目之后 */
export function curationRank(slug: string): number {
  rank ??= new Map(CURATION_ORDER.map((id, i) => [id, i]));
  return rank.get(slug) ?? UNLISTED;
}

export async function listEntries(): Promise<Entry[]> {
  const entries = await getCollection("entries");
  return entries.slice().sort((a, b) => curationRank(a.id) - curationRank(b.id));
}
