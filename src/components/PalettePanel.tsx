import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, ReactNode, Ref } from "react";
import { CATEGORIES, type Locale } from "@/lib/types";
import { t } from "@/i18n/ui";
import { matchItems } from "@/lib/palette-search.mjs";
import type { PaletteItem, PaletteMatchMode } from "@/lib/palette-types";

export type { PaletteItem } from "@/lib/palette-types";
export { matchItems } from "@/lib/palette-search.mjs";
export type { PaletteMatchMode as MatchMode } from "@/lib/palette-types";

const categoryLabel = (category: string, locale: Locale): string => {
  const cat = CATEGORIES.find((item) => item.id === category);
  if (!cat) return category;
  return locale === "en" ? cat.en : cat.zh;
};

const primaryName = (item: PaletteItem, locale: Locale): string =>
  locale === "zh" ? (item.nameZh ?? item.name) : item.name;

const secondaryName = (item: PaletteItem, locale: Locale): string => {
  const other = locale === "zh" ? item.name : (item.nameZh ?? "");
  if (other && other !== primaryName(item, locale)) return other;
  return item.aliases[0] ?? "";
};

const groupName = (group: string | undefined, locale: Locale): string => {
  const groups = t(locale).palette.groups;
  if (group === "recipes") return groups.recipes;
  if (group === "paths") return groups.paths;
  if (group === "destinations") return groups.destinations;
  if (group === "actions") return groups.actions;
  return group ?? "";
};

interface PalettePanelProps {
  idPrefix: string;
  items: PaletteItem[];
  locale: Locale;
  matchMode?: PaletteMatchMode;
  maxResults?: number;
  hotkeyLabel?: string;
  variant?: "modal" | "inline";
  onSelect?: (item: PaletteItem) => void;
  onClose?: () => void;
  inputRef?: Ref<HTMLInputElement>;
  toolbar?: ReactNode;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onActiveChange?: (item: PaletteItem | undefined) => void;
  showClose?: boolean;
  query?: string;
  onQueryChange?: (query: string) => void;
}

/** Shared search/listbox panel used by the site palette and the inline entry demo. */
export function PalettePanel({
  idPrefix,
  items,
  locale,
  matchMode = "subsequence",
  maxResults = 12,
  hotkeyLabel = "",
  variant = "inline",
  onSelect,
  onClose,
  inputRef,
  toolbar,
  loading = false,
  error = null,
  onRetry,
  onActiveChange,
  showClose = false,
  query: controlledQuery,
  onQueryChange,
}: PalettePanelProps) {
  const copy = t(locale).palette;
  const [internalQuery, setInternalQuery] = useState("");
  const query = controlledQuery ?? internalQuery;
  const setQuery = onQueryChange ?? setInternalQuery;
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);
  const results = useMemo(
    () => matchItems(items, query, matchMode, locale, maxResults),
    [items, query, matchMode, locale, maxResults],
  );

  useEffect(() => setActive(0), [query, matchMode, maxResults, items]);
  useEffect(() => {
    if (active >= results.length) setActive(results.length > 0 ? results.length - 1 : 0);
  }, [active, results.length]);
  useEffect(() => onActiveChange?.(results[active]), [active, results, onActiveChange]);
  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [active, results]);

  const pick = useCallback((item: PaletteItem | undefined) => {
    if (item) onSelect?.(item);
  }, [onSelect]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => (results.length > 0 ? (index + 1) % results.length : 0));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => (results.length > 0 ? (index - 1 + results.length) % results.length : 0));
    } else if (event.key === "Home") {
      event.preventDefault();
      setActive(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setActive(Math.max(0, results.length - 1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      pick(results[active]);
    } else if (event.key === "Escape") {
      event.stopPropagation();
      onClose?.();
    }
  };

  return (
    <div
      className="cmdk-panel material"
      data-variant={variant}
      aria-busy={loading}
      onKeyDown={onKeyDown}
    >
      <div className="cmdk-head">
        <svg className="cmdk-head-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="M20.5 20.5 15.3 15.3" />
        </svg>
        <input
          ref={inputRef}
          id={`${idPrefix}-input`}
          className="cmdk-input"
          role="combobox"
          type="text"
          autoComplete="off"
          aria-expanded="true"
          aria-haspopup="listbox"
          aria-controls={`${idPrefix}-listbox`}
          aria-autocomplete="list"
          aria-activedescendant={results[active] ? `${idPrefix}-opt-${active}` : undefined}
          aria-label={copy.inputLabel}
          placeholder={copy.placeholder}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        {hotkeyLabel ? <kbd className="cmdk-kbd" aria-hidden="true">{hotkeyLabel}</kbd> : null}
        {showClose ? (
          <button type="button" className="cmdk-close" onClick={onClose} aria-label={copy.close}>
            <span aria-hidden="true">×</span>
          </button>
        ) : null}
      </div>

      {loading ? (
        <div className="cmdk-state" role="status">{copy.loading}</div>
      ) : error ? (
        <div className="cmdk-state is-error" role="alert">
          <p>{copy.error}</p>
          <button type="button" onClick={onRetry}>{copy.retry}</button>
        </div>
      ) : (
        <>
          <ul ref={listRef} id={`${idPrefix}-listbox`} className="cmdk-list" role="listbox" aria-label={copy.listLabel}>
            {results.map((item, index) => (
              <li
                key={item.slug}
                id={`${idPrefix}-opt-${index}`}
                role="option"
                className="cmdk-opt"
                aria-selected={index === active}
                data-kind={item.kind ?? "entry"}
                data-slug={item.slug}
                data-specimen-id={item.specimenId}
                onMouseMove={() => setActive(index)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => pick(item)}
              >
                <span className="cmdk-opt-name">{primaryName(item, locale)}</span>
                <span className="cmdk-opt-sub">{secondaryName(item, locale)}</span>
                <span
                  className="cmdk-opt-cat"
                  style={{ "--cat": `var(--cat-${item.category}, var(--accent))`, color: "var(--cat)" } as CSSProperties}
                >
                  <span className="cmdk-opt-dot" aria-hidden="true" />
                  {item.kind === "destination" || item.kind === "action" ? groupName(item.group, locale) : categoryLabel(item.category, locale)}
                </span>
                <span className="cmdk-opt-stars" aria-hidden="true">{"★".repeat(Math.max(0, item.star))}</span>
              </li>
            ))}
          </ul>
          {results.length === 0 && <div className="cmdk-state" role="status">{copy.empty}</div>}
          {toolbar && results.length > 0 ? <div className="cmdk-toolbar">{toolbar}</div> : null}
        </>
      )}

      <div className="cmdk-foot">
        <span className="cmdk-hints" aria-hidden="true">
          <kbd className="cmdk-kbd">↑</kbd><kbd className="cmdk-kbd">↓</kbd>{copy.navigate}
          <kbd className="cmdk-kbd">↵</kbd>{copy.open}
          <kbd className="cmdk-kbd">Esc</kbd>{copy.close}
        </span>
        <span className="cmdk-count" role="status" aria-live="polite" aria-atomic="true">{loading ? "…" : `${results.length} / ${items.length}`}</span>
      </div>
    </div>
  );
}
