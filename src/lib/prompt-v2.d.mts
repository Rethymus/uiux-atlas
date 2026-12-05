import type { EntrySchema, Locale, SnapshotItem } from "./types";

export function buildV2Prompt(
  schema: EntrySchema,
  snapshot: SnapshotItem[],
  locale: Locale,
  entryUrl?: string,
  techniqueName?: (id: string, locale: Locale) => string | null,
): string;
