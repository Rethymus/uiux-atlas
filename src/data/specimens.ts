import type { LocalizedText } from "@/lib/types";

export type SpecimenPreview = "backdrop" | "overlay" | "press" | "slider";

export interface SpecimenDefinition {
  entryId: string;
  name: LocalizedText;
  preview: SpecimenPreview;
  paramKey: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  unit: string;
  controlLabel: LocalizedText;
  summary: LocalizedText;
  related: { recipe?: string; path?: string };
}

export const SPECIMENS: SpecimenDefinition[] = [
  {
    entryId: "materials/backdrop-filter",
    name: { zh: "背景滤镜", en: "Backdrop Filter" },
    preview: "backdrop",
    paramKey: "blur",
    min: 0,
    max: 40,
    step: 1,
    defaultValue: 20,
    unit: "px",
    controlLabel: { zh: "背景模糊", en: "Backdrop blur" },
    summary: {
      zh: "把彩色背景磨成柔焦,直接看见材质厚度与可读性之间的取舍。",
      en: "Frost a colorful backdrop and feel the trade-off between material depth and readability.",
    },
    related: { recipe: "glass-card-pro", path: "path-zero-to-glass" },
  },
  {
    entryId: "motion/overlay-entrance",
    name: { zh: "浮层入场", en: "Overlay Entrance" },
    preview: "overlay",
    paramKey: "inDuration",
    min: 100,
    max: 600,
    step: 20,
    defaultValue: 200,
    unit: "ms",
    controlLabel: { zh: "入场时长", en: "Entrance duration" },
    summary: {
      zh: "让浮层从触发点长出来,比较果断与隆重两种时间感。",
      en: "Grow an overlay from its trigger and compare decisive with ceremonial timing.",
    },
    related: { recipe: "command-surface", path: "path-motion-fundamentals" },
  },
  {
    entryId: "motion/press-feedback",
    name: { zh: "按压反馈对", en: "Press Feedback Pair" },
    preview: "press",
    paramKey: "releaseDuration",
    min: 0,
    max: 400,
    step: 10,
    defaultValue: 120,
    unit: "ms",
    controlLabel: { zh: "释放时长", en: "Release duration" },
    summary: {
      zh: "按住、释放、回弹:一组低成本却能提升触感的成对状态。",
      en: "Press, release and settle: a low-cost state pair that makes touch feel physical.",
    },
    related: { recipe: "glass-card-pro", path: "path-zero-to-glass" },
  },
  {
    entryId: "components/slider-fill",
    name: { zh: "原生滑杆·填充注入", en: "Native Slider Fill" },
    preview: "slider",
    paramKey: "thumbSize",
    min: 10,
    max: 28,
    step: 2,
    defaultValue: 20,
    unit: "px",
    controlLabel: { zh: "拇指直径", en: "Thumb diameter" },
    summary: {
      zh: "用原生 range 展示视觉尺寸与 44px 命中区可以彼此独立。",
      en: "A native range shows that visual size and a 44px hit area can stay independent.",
    },
    related: { recipe: "selection-lab", path: "path-accessibility-essentials" },
  },
];

export const SPECIMEN_IDS = SPECIMENS.map((specimen) => specimen.entryId);

export function getSpecimen(entryId: string): SpecimenDefinition | undefined {
  return SPECIMENS.find((specimen) => specimen.entryId === entryId);
}
