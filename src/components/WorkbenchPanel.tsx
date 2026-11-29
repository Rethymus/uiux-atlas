import ParamPanel from "@/components/ParamPanel";
import PromptExport from "@/components/PromptExport";
import type { EntrySchema, Locale, PromptVerification } from "@/lib/types";

interface WorkbenchPanelProps {
  entryId: string;
  schema: EntrySchema;
  locale: Locale;
  /** 复刻验证三态(22 号调研 A4/R1-4):EntryDetail 构建期从 out/prompt-test/report.json 读出后透传 */
  verification?: PromptVerification;
}

/** 条目页右栏:参数面板 + Prompt 导出(挂载为 client:visible 岛屿) */
export default function WorkbenchPanel({ entryId, schema, locale, verification }: WorkbenchPanelProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <ParamPanel entryId={entryId} schema={schema} locale={locale} />
      <PromptExport entryId={entryId} schema={schema} locale={locale} verification={verification} />
    </div>
  );
}
