import type { CaptureManifest, EntrySchema, InteractionContract } from "./types.ts";

export function compileInteractionContract(schema: EntrySchema): InteractionContract;
export function compileCaptureManifest(schema: EntrySchema): CaptureManifest;
export function compileEntryContract(schema: EntrySchema): {
  interaction: InteractionContract;
  captureManifest: CaptureManifest;
};
