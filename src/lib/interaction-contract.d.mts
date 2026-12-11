import type { CaptureManifest, EntrySchema, InteractionContract } from "./types.ts";

/** 默认捕获清单(round31 C3):250/252 条目共享的 static 清单,数据层缺失时单点回填。 */
export const DEFAULT_CAPTURE_MANIFEST: CaptureManifest;

export function compileInteractionContract(schema: EntrySchema): InteractionContract;
export function compileCaptureManifest(schema: EntrySchema): CaptureManifest;
export function compileEntryContract(schema: EntrySchema): {
  interaction: InteractionContract;
  captureManifest: CaptureManifest;
};
