import { z } from "astro:schema";
import { CATEGORIES, SUBGROUPS, SYSTEMS, type EntrySchema, type Param } from "./types";
import { isTechniqueId } from "../data/techniques";
import { DEFAULT_CAPTURE_MANIFEST } from "./interaction-contract.mjs";

export const categoryIdSchema = z.enum(CATEGORIES.map((c) => c.id) as [string, ...string[]]);
export const systemIdSchema = z.enum(SYSTEMS.map((s) => s.id) as [string, ...string[]]);
export const subgroupIdSchema = z.enum(SUBGROUPS.map((s) => s.id) as [string, ...string[]]);

const localizedText = z.object({ zh: z.string(), en: z.string() });

const paramBase = {
  name: z.string().min(1),
  effect: localizedText,
  cssVar: z.string().regex(/^--[\w-]+$/).optional(),
};

const numberRange = { min: z.number(), max: z.number(), step: z.number().positive(), default: z.number() };

export const paramSchema = z.discriminatedUnion("type", [
  z.object({ ...paramBase, type: z.literal("dimension"), unit: z.string().min(1), ...numberRange }),
  z.object({ ...paramBase, type: z.literal("number"), ...numberRange, unit: z.string().optional() }),
  z.object({
    ...paramBase,
    type: z.literal("color"),
    format: z.enum(["oklch", "hex"]),
    default: z.string().min(1),
    /** 预设色板(清单 color-no-preset-swatches;zod 默认剥除未知键,须显式收编) */
    presets: z.array(z.string().min(1)).optional(),
  }),
  z.object({
    ...paramBase,
    type: z.literal("cubicBezier"),
    default: z.tuple([z.number(), z.number(), z.number(), z.number()]),
  }),
  z.object({
    ...paramBase,
    type: z.literal("enum"),
    options: z.array(z.object({ value: z.string(), label: localizedText })).min(2),
    default: z.string(),
  }),
  z.object({
    ...paramBase,
    type: z.literal("shadow"),
    default: z.array(
      z.object({
        x: z.number(),
        y: z.number(),
        blur: z.number().min(0),
        spread: z.number().default(0),
        color: z.string().min(1),
      }),
    ),
    /** 逐层 color 预设色板(可选;zod 默认剥除未知键,须显式收编) */
    presets: z.array(z.string().min(1)).optional(),
  }),
]);

const provenanceSchema = z.object({
  source: z.enum(["authored", "derived"]),
  review: z.enum(["approved", "pending"]),
});

export const interactionContractSchema = z.object({
  version: z.literal(1),
  trigger: localizedText,
  states: z.array(localizedText).min(1),
  interruption: localizedText,
  keyboard: localizedText,
  pointerTouch: localizedText,
  focus: localizedText,
  feedback: localizedText,
  motionProfile: z.enum(["static", "standard", "surface", "expressive"]),
  reducedCalm: localizedText,
  fallback: localizedText,
  character: localizedText,
  provenance: provenanceSchema,
});

export const captureManifestSchema = z.object({
  version: z.literal(1),
  mode: z.enum(["static", "deterministic"]),
  fps: z.number().int().min(1).max(120),
  durationSteps: z.number().int().positive(),
  seed: z.number().int().nonnegative(),
  checkpoints: z.array(z.number().int().nonnegative()).min(1),
  viewports: z.array(z.string().min(1)).min(1),
  themes: z.array(z.enum(["light", "dark"])).min(1),
  settleRules: z.array(z.string().min(1)).min(1),
  forbiddenInputs: z.array(z.string().min(1)).min(1),
  artifacts: z.array(z.string().min(1)).min(1),
  provenance: provenanceSchema,
});

export const entrySchemaZod = z.object({
  name: z.string().min(1),
  nameZh: z.string().min(1).optional(),
  aliases: z.array(z.string()).default([]),
  category: categoryIdSchema,
  /** 子分组(仅 category="components" 条目使用;值域六子分组 id) */
  subgroup: subgroupIdSchema.optional(),
  /**
   * 技法标注(22 号调研 §7 R2-3;可选,缺失合法):每个值必须命中封闭词表
   * src/data/techniques.ts TECHNIQUES 的 id——zod 构建期即拒非法值
   * (scripts/verify-entries.mjs 同源双重校验)。本批机制批不给条目填数据。
   */
  techniques: z
    .array(z.string().min(1).refine(isTechniqueId, {
      message: "unknown technique id — must be a closed-vocabulary id from src/data/techniques.ts (TECHNIQUES)",
    }))
    .optional(),
  /**
   * 参数皮肤预设(22 号调研 §7 R2-4;可选,缺失合法):name 双语 +
   * values 键值对(键 = schema.params[].name;键是否命中本条目参数由
   * scripts/verify-entries.mjs 逐条校验——zod 层看不到跨字段上下文)。
   */
  presets: z
    .array(
      z.object({
        name: localizedText,
        values: z.record(z.string(), z.unknown()),
      }),
    )
    .optional(),
  /**
   * 行为契约(V20;可选,缺失合法;语义见 src/lib/types.ts BehaviorContract):
   * 存在时 prompt v2 追加行为契约段、DemoStage 渲染时间轴、两道行为门禁生效。
   */
  behavior: z
    .object({
      states: z
        .array(
          z.object({
            name: z.string().min(1),
            enterCondition: z.string().min(1),
            exitCondition: z.string().min(1),
            interruptible: z.boolean().optional(),
            completion: z.string().optional(),
          }),
        )
        .min(2),
      interruptions: z.object({
        states: z.array(z.string().min(1)).min(2),
        events: z.array(z.string().min(1)).min(1),
        rows: z
          .array(
            z.object({
              from: z.string().min(1),
              on: z.string().min(1),
              to: z.string().min(1),
              guard: z.string().optional(),
              note: z.string().optional(),
            }),
          )
          .min(1),
        invariants: z.array(z.string().min(1)).min(1),
      }),
      timeline: z
        .object({
          stimulus: z.string().min(1),
          durationMs: z.number().positive(),
          states: z
            .array(
              z.object({
                name: z.string().min(1),
                tStart: z.number().nonnegative(),
                tEnd: z.number().positive(),
                note: z.string().optional(),
              }),
            )
            .min(2),
        })
        .optional(),
      measuredCurves: z
        .array(
          z.object({
            model: z.string().min(1),
            params: z.record(z.string(), z.number()),
            provenance: z.string().min(1),
            rmse: z.number().nonnegative().optional(),
            divergenceNote: z.string().optional(),
          }),
        )
        .optional(),
    })
    .optional(),
  system: systemIdSchema,
  star: z.number().int().min(1).max(3),
  tagline: localizedText,
  origin: localizedText,
  params: z.array(paramSchema).min(1),
  browserSupport: z.object({ note: localizedText, baseline: z.string().optional() }),
  fallback: localizedText,
  scenarios: z.object({ use: z.array(localizedText), avoid: z.array(localizedText) }),
  a11y: localizedText,
  sources: z.array(z.string().url()).min(1),
  promptTemplate: z.object({
    schemaVersion: z.literal(2).optional(),
    goal: localizedText,
    acceptance: z.array(localizedText).min(1),
    creativeDirection: localizedText.optional(),
    referenceHierarchy: localizedText.optional(),
    specContract: localizedText.optional(),
    antiDefaults: z.object({ banned: z.array(localizedText), required: z.array(localizedText) }).optional(),
    motionChoreography: localizedText.optional(),
    characterPerformance: localizedText.optional(),
    acceptanceEvidence: z.array(z.object({
      id: z.string().min(1),
      checkIds: z.array(z.string().min(1)),
      method: z.enum(["computed-style", "screenshot-diff", "pixel-diff", "trace", "static-scan", "hybrid", "manual"]),
      target: z.string().min(1),
      threshold: z.record(z.unknown()),
      artifact: z.string().min(1),
      environment: z.string().min(1),
      required: z.boolean().optional(),
    })).optional(),
    recorder: z.object({
      query: z.string().min(1),
      readyHook: z.string().min(1),
      renderHook: z.string().min(1),
      loopHook: z.string().min(1),
      traceHook: z.string().optional(),
      clock: z.literal("integer-step"),
      fps: z.number().int().min(1).max(120),
      durationSteps: z.number().int().positive(),
      seed: z.number().int().nonnegative(),
      capture: z.string().min(1),
      selectors: z.record(z.string().min(1)),
      waitFor: z.array(z.string().min(1)),
      outputs: z.record(z.unknown()),
      determinismRules: z.array(z.string().min(1)),
    }).optional(),
    /** V18 交互契约与确定性捕获清单;缺失时保持既有输出兼容。 */
    interaction: interactionContractSchema.optional(),
    /**
     * 捕获清单(round31 清理 C3 defaults+override):250/252 条目为同一 static
     * 清单,schema.json 数据层已删除逐条重复(仅 2 条 deterministic 自定义保留);
     * 字段缺失时由 zod default 单点回填 DEFAULT_CAPTURE_MANIFEST(src/lib/
     * interaction-contract.mjs),entry.data 对构建期消费方保持「始终在位」——
     * 产物字节与删除前一致。
     */
    captureManifest: captureManifestSchema.optional().default(captureManifestSchema.parse(DEFAULT_CAPTURE_MANIFEST)),
    /** 四层结构可选字段(scene/visualChecks/interface):缺失合法,zod 须显式收编 */
    scene: localizedText.optional(),
    visualChecks: z.array(z.string().min(1)).optional(),
    interface: localizedText.optional(),
  }),
});

export type { EntrySchema, Param };
