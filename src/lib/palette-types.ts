import type { Locale } from "./types";

export type PaletteKind = "entry" | "destination" | "action";

export interface PaletteItem {
  /** Entry slug or stable command id. */
  slug: string;
  name: string;
  nameZh?: string;
  aliases: string[];
  category: string;
  star: number;
  kind?: PaletteKind;
  /** Locale-neutral route, e.g. "recipes/glass-card-pro/". */
  route?: string;
  hash?: string;
  group?: string;
  keywords?: string[];
  specimenId?: string;
}

export interface PaletteIndexV1 {
  version: 1;
  entries: PaletteItem[];
  destinations: PaletteItem[];
  actions: PaletteItem[];
}

export interface RankedPaletteItem extends PaletteItem {
  kind: PaletteKind;
  score: number;
}

export type PaletteMatchMode = "subsequence" | "prefix";

export function paletteItemHref(item: PaletteItem, locale: Locale, withBase: (path: string) => string): string {
  if (item.kind !== "entry" && item.route !== undefined) {
    const path = locale === "en" ? `en/${item.route}` : item.route;
    return `${withBase(path)}${item.hash ?? ""}`;
  }
  const path = locale === "en" ? `en/${item.slug}/` : `${item.slug}/`;
  return withBase(path);
}
