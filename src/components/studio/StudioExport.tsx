import { useState } from "react";
import type { Locale } from "@/lib/types";
import { t } from "@/i18n/ui";

export type ExportMode = "full" | "compact";

interface StudioExportProps {
  /** 当前板 + 模式编译出的复刻 Prompt;null = 条目 schema 还在载入 */
  prompt: string | null;
  nodeCount: number;
  /** 最近一次生成的分享链接(板数据编码在 #b= 之后;null = 还没生成) */
  shareUrl: string | null;
  mode: ExportMode;
  locale: Locale;
  onMode: (mode: ExportMode) => void;
  onCopy: () => Promise<boolean>;
  onDownloadMd: () => void;
  onDownloadBoard: () => void;
  onShare: () => Promise<boolean>;
  onBack: () => void;
}

/**
 * 导出视图(占用右栏):模式切换 + 统计 + 出口(复制 / 下载 .md / 下载板文件 / 分享链接)
 * + Prompt 预览 + 交给 agent 的两种方式。预览是只读 <pre>,复制失败时用户可手动选取。
 */
export function StudioExport({ prompt, nodeCount, shareUrl, mode, locale, onMode, onCopy, onDownloadMd, onDownloadBoard, onShare, onBack }: StudioExportProps) {
  const dict = t(locale).studio;
  const [done, setDone] = useState<string | null>(null);

  const flash = (text: string): void => {
    setDone(text);
    window.setTimeout(() => setDone(null), 2000);
  };

  return (
    <aside className="wb-pane wb-inspector" aria-label={dict.exportTitle}>
      <div className="wb-sec">
        <button type="button" className="wb-btn" onClick={onBack}>
          ← {dict.inspectorBoard}
        </button>
        <h2 className="wb-head-name">{dict.exportTitle}</h2>
        <div className="wb-mode" role="group" aria-label={dict.exportTitle}>
          <button type="button" className="wb-btn" aria-pressed={mode === "full"} onClick={() => onMode("full")}>
            {dict.modeFull}
          </button>
          <button type="button" className="wb-btn" aria-pressed={mode === "compact"} onClick={() => onMode("compact")}>
            {dict.modeCompact}
          </button>
        </div>
        <p className="wb-sub">{mode === "full" ? dict.modeFullHint : dict.modeCompactHint}</p>
        <p className="wb-sub" role="status">
          {prompt === null
            ? dict.loadingDemo
            : dict.exportStats.replace("{n}", String(nodeCount)).replace("{chars}", String(prompt.length))}
        </p>
        <div className="wb-actions">
          <button
            type="button"
            className="wb-btn wb-btn-primary"
            data-act="copy-prompt"
            disabled={prompt === null}
            onClick={async () => {
              flash((await onCopy()) ? dict.copied : dict.copyFailed);
            }}
          >
            {dict.copy}
          </button>
          <button type="button" className="wb-btn" data-act="download-md" disabled={prompt === null} onClick={onDownloadMd}>
            {dict.downloadMd}
          </button>
          <button type="button" className="wb-btn" data-act="download-board" onClick={onDownloadBoard}>
            {dict.downloadBoard}
          </button>
          <button
            type="button"
            className="wb-btn"
            data-act="share"
            onClick={async () => {
              flash((await onShare()) ? dict.shared : dict.copyFailed);
            }}
          >
            {dict.share}
          </button>
        </div>
        {done && (
          <p className="wb-sub" role="status">
            {done}
          </p>
        )}
        {shareUrl !== null && (
          <label className="wb-share-row">
            <span className="wb-sec-title">{dict.share}</span>
            <input className="wb-share" data-wb-share readOnly value={shareUrl} aria-label={dict.share} onFocus={(e) => e.target.select()} />
          </label>
        )}
      </div>
      <div className="wb-sec">
        <p className="wb-sec-title">{dict.mcpTitle}</p>
        <p className="wb-sub">{dict.mcpHint}</p>
      </div>
      <div className="wb-sec">
        {prompt === null ? (
          <p className="wb-sub">{dict.loadingDemo}</p>
        ) : (
          <pre className="wb-pre wb-export-pre" data-wb-export tabIndex={0} aria-label={dict.exportTitle}>
            {prompt}
          </pre>
        )}
      </div>
    </aside>
  );
}
