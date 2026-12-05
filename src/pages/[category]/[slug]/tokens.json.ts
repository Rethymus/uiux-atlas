import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { CATEGORIES, type EntrySchema } from "@/lib/types";
import { buildDtcg } from "@/lib/dtcg";

interface EntryProps { entryId: string; schema: EntrySchema }

export async function getStaticPaths() {
  const entries = await getCollection("entries");
  return entries.flatMap((entry) => {
    const [category, slug] = entry.id.split("/");
    if (!slug || !CATEGORIES.some((c) => c.id === category)) return [];
    return [{ params: { category, slug }, props: { entryId: entry.id, schema: entry.data as unknown as EntrySchema } }];
  });
}

export const GET: APIRoute = ({ props }) => {
  const { schema } = props as EntryProps;
  return new Response(JSON.stringify(buildDtcg(schema), null, 2) + "\n", {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
};
