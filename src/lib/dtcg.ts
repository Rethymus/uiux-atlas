import type { EntrySchema, Param, ParamValue } from "./types";

type DtcgToken = Record<string, unknown>;

/** 将条目参数快照导出为 DTCG 2025.10 风格的设计令牌组。 */
export function buildDtcg(schema: EntrySchema, values: Record<string, ParamValue> = {}): Record<string, unknown> {
  const tokens: Record<string, DtcgToken> = {};
  for (const p of schema.params) {
    const value = Object.hasOwn(values, p.name) ? values[p.name] : p.default;
    tokens[p.name] = tokenFor(p, value);
  }
  return {
    $type: "group",
    name: schema.name,
    $description: `${schema.nameZh ?? schema.name} — ${schema.tagline.zh}`,
    $extensions: {
      "uiux-atlas": {
        category: schema.category,
        system: schema.system,
        star: schema.star,
        sources: schema.sources,
      },
    },
    ...tokens,
  };
}

function tokenFor(p: Param, value: ParamValue): DtcgToken {
  const base: DtcgToken = { $description: p.effect.zh };
  switch (p.type) {
    case "dimension":
      return { ...base, $type: "dimension", $value: `${value}${p.unit}` };
    case "number":
      return p.unit
        ? { ...base, $type: "dimension", $value: `${value}${p.unit}` }
        : { ...base, $type: "number", $value: value };
    case "color":
      return { ...base, $type: "color", $value: value };
    case "enum":
      return { ...base, $type: "string", $value: value };
    case "cubicBezier":
      return { ...base, $type: "cubicBezier", $value: value };
    case "shadow":
      return {
        ...base,
        $type: "shadow",
        $value: (value as Array<{ x: number; y: number; blur: number; spread: number; color: string }>).map((layer) => ({
          type: "shadow",
          color: layer.color,
          offsetX: `${layer.x}px`,
          offsetY: `${layer.y}px`,
          blur: `${layer.blur}px`,
          spread: `${layer.spread}px`,
        })),
      };
  }
}
