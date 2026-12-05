import type { PaletteIndexV1, PaletteItem, PaletteMatchMode } from "./palette-types";

export function fieldsOf(item: PaletteItem, locale: "zh" | "en"): string[];
export function matchItems(items: PaletteItem[], query: string, mode: PaletteMatchMode, locale: "zh" | "en", limit: number): PaletteItem[];
export function paletteItemsFromIndex(index: PaletteIndexV1): PaletteItem[];
export function normalizePaletteIndex(index: unknown): PaletteIndexV1;
