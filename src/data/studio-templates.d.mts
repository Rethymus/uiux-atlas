import type { Board, BoardFrame } from "@/lib/board.mjs";

export interface StudioTemplate {
  id: string;
  name: { zh: string; en: string };
  blurb: { zh: string; en: string };
  board: Board;
}

export type { Board, BoardFrame };
export const STUDIO_TEMPLATES: StudioTemplate[];
