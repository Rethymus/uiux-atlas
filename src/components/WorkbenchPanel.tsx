import ParamPanel from "@/components/ParamPanel";
import PromptExport from "@/components/PromptExport";
import { getEntryStore } from "@/lib/store";
import { applyPreset } from "@/lib/presets";
import type { EntrySchema, Locale, PromptVerification } from "@/lib/types";
import { t } from "@/i18n/ui";
import { useEffect, useState } from "react";

interface WorkbenchPanelProps {
  entryId: string;
  schema: EntrySchema;
  locale: Locale;
  /** 复刻验证三态(22 号调研 A4/R1-4):EntryDetail 构建期从 out/prompt-test/report.json 读出后透传 */
  verification?: PromptVerification;
}

/**
 * 预设 chip 行(22 号报告 §7 R2-4;机制批,schema.presets 数据延后下一批):
 * 有预设的条目渲染一排参数皮肤预设 chip,点击即整组应用(lib/presets.ts
 * applyPreset:先复位官方默认,再逐键走 store.set 既有参数通道)。
 * 选中态如实反映参数漂移:任一参数偏离官方默认(dirty)即取消高亮——chip
 * 是动作钮而非持久开关,aria-pressed 不虚报。
 */
function PresetChipRow({ entryId, schema, locale }: { entryId: string; schema: EntrySchema; locale: Locale }) {
  const dict = t(locale);
  const store = getEntryStore(entryId, schema);
  const [, setTick] = useState(0);
  const [appliedIdx, setAppliedIdx] = useState<number | null>(null);

  useEffect(() => {
    const unsubscribe = store.subscribe(() => setTick((n) => n + 1));
    return () => {
      unsubscribe();
    };
  }, [store]);

  // dirty = 任一参数偏离官方默认 → 无选中 chip(选中态不虚报)
  const dirty = schema.params.some((p) => JSON.stringify(store.get(p.name)) !== JSON.stringify(p.default));
  const activeIdx = dirty ? null : appliedIdx;

  return (
    <div className="preset-row" role="group" aria-label={dict.entry.presets}>
      <span className="preset-row-label">{dict.entry.presets}</span>
      {schema.presets!.map((preset, i) => (
        <button
          key={`${preset.name.en}-${i}`}
          type="button"
          className="fchip"
          aria-pressed={activeIdx === i}
          title={dict.entry.presetApplyHint}
          onClick={() => {
            applyPreset(store, preset);
            setAppliedIdx(i);
          }}
        >
          {locale === "en" ? preset.name.en : preset.name.zh}
        </button>
      ))}
    </div>
  );
}

/** 条目页右栏:预设 chip 行(有预设时)+ 参数面板 + Prompt 导出(挂载为 client:visible 岛屿) */
export default function WorkbenchPanel({ entryId, schema, locale, verification }: WorkbenchPanelProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      {schema.presets && schema.presets.length > 0 && (
        <PresetChipRow entryId={entryId} schema={schema} locale={locale} />
      )}
      <ParamPanel entryId={entryId} schema={schema} locale={locale} />
      <PromptExport entryId={entryId} schema={schema} locale={locale} verification={verification} />
    </div>
  );
}
