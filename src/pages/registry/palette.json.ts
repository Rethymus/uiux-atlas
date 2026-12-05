import type { APIRoute } from "astro";
import { listPaletteIndex } from "@/lib/paletteData";

/** Static, locale-neutral command index loaded once by the global palette. */
export const GET: APIRoute = async () => {
  const index = await listPaletteIndex();
  return new Response(JSON.stringify(index), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
};
