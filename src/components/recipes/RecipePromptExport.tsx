import { useRef, useState } from "react";
import type { Locale } from "@/lib/types";
import { t } from "@/i18n/ui";

interface RecipePromptExportProps {
  /** 组合式复刻 Prompt(构建期由 buildRecipePrompt 生成,整串传入;
      岛屿只承担复制/展开交互,不携带 schema 数据) */
  prompt: string;
  locale: Locale;
}

/**
 * 配方页 Prompt 导出块(PromptExport 的配方层兄弟岛屿;条目页组件零改动):
 * 「复制复刻 Prompt」写剪贴板 + 「查看 Prompt」折叠展开全文。
 * 复制态 morph(spec §3 Button / §6-18):成功后文案切换「已复制 ✓」+
 * copy-pulse 微脉冲一次,role="status" 向读屏播报;按钮默认文案沿用
 * dict.entry.copyPrompt(「复制复刻 Prompt」/「Copy replication prompt」,
 * 逐字与条目页同源,为产物校验标记,逐字保留)。
 * 「查看 Prompt」展开复用 .prompt-reveal/.prompt-fade/.prompt-pre
 * (spec §6-13 20px 渐变长出)。data-magnet:§6-2 磁吸复制钮(全站单例脚本,
 * 本页唯一 [data-magnet] 元素)。剪贴板写入与 PromptExport.writeClipboard 同源:
 * navigator.clipboard 优先,非安全上下文 execCommand 兜底。
 */
export default function RecipePromptExport({ prompt, locale }: RecipePromptExportProps) {
  const dict = t(locale);
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  const writeClipboard = async (text: string): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // 非安全上下文等场景的兜底(PromptExport.writeClipboard 同法)
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        ta.remove();
        return ok;
      } catch {
        return false;
      }
    }
  };

  const copy = async () => {
    if (await writeClipboard(prompt)) {
      setCopied(true);
      if (timerRef.current !== undefined) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="prompt-box">
      <div className="prompt-actions">
        <button
          type="button"
          className={copied ? "btn-primary is-copied" : "btn-primary"}
          onClick={copy}
          data-magnet
        >
          {copied ? dict.entry.copied : dict.entry.copyPrompt}
        </button>
        <button type="button" className="btn-ghost" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          {dict.entry.viewPrompt}
        </button>
        {/* 读屏回执(role="status"):视觉反馈由按钮文案切换 + 微脉冲承担 */}
        {copied && (
          <span className="copy-ok sr-only" role="status">
            {dict.entry.copied}
          </span>
        )}
      </div>
      {open && (
        <div className="prompt-reveal">
          <div className="prompt-fade" aria-hidden="true" />
          <pre className="prompt-pre">{prompt}</pre>
        </div>
      )}
    </div>
  );
}
