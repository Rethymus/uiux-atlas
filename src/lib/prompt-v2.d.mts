import type { EntrySchema, Locale, SnapshotItem } from "./types";

export function buildV2Prompt(
  schema: EntrySchema,
  snapshot: SnapshotItem[],
  locale: Locale,
  entryUrl?: string,
  techniqueName?: (id: string, locale: Locale) => string | null,
): string;
export function isSignedV2Contract(schema: EntrySchema): boolean;
export function isDerivedInterface(schema: EntrySchema): boolean;
export function maskUnsignedContract(schema: EntrySchema): EntrySchema;
export function stripUnsignedIslandSchema(schema: EntrySchema): EntrySchema;
