import { useMemo, useState } from "react";
import type { DragEvent } from "react";
import { CATEGORIES, type Locale } from "@/lib/types";
import { matchItems } from "@/lib/palette-search.mjs";
import type { PaletteItem } from "@/lib/palette-types";
import { t } from "@/i18n/ui";
import { referenceUrl } from "@/lib/urls";
import { STUDIO_ENTRY_NOTES } from "@/data/studio-entry-notes.mjs";

/** 搜索结果上限(空查询时整库直出:272 行按钮,DOM 可承受) */
const SEARCH_LIMIT = 40;
/** 拖拽载荷类型:与 StudioCanvas 的 onDrop 约定 */
export const ENTRY_DRAG_TYPE = "text/plain";

interface StudioPaletteProps {
  items: PaletteItem[];
  locale: Locale;
  state: "loading" | "ready" | "error";
  onPick: (entryId: string) => void;
}

/**
 * 条目库(左栏):搜索 + 分类筛选 + 条目行。搜索走全站命令面板同一份 matchItems
 * (子序列匹配,字段 = id / 中英名 / 别名),所以这里搜得到的,⌘K 里也搜得到。
 * 行可点(加到画布默认位)也可拖(HTML5 DnD,载荷 = 条目 id)。
 */
export function StudioPalette({ items, locale, state, onPick }: StudioPaletteProps) {
  const dict = t(locale).studio;
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  const searching = query.trim() !== "";
  const shown = useMemo(() => {
    const pool = category === "all" ? items : items.filter((item) => item.category === category);
    return matchItems(pool, query, "subsequence", locale, searching ? SEARCH_LIMIT + 1 : pool.length);
  }, [items, category, query, locale, searching]);
  const overflow = searching ? Math.max(0, shown.length - SEARCH_LIMIT) : 0;
  const rows = overflow > 0 ? shown.slice(0, SEARCH_LIMIT) : shown;

  const primaryName = (item: PaletteItem): string => (locale === "zh" ? (item.nameZh ?? item.name) : item.name);
  const secondaryName = (item: PaletteItem): string =>
    locale === "zh" ? item.name : (item.nameZh && item.nameZh !== item.name ? item.nameZh : item.slug);
  const catLabel = (id: string): string => {
    const cat = CATEGORIES.find((c) => c.id === id);
    return cat ? (locale === "en" ? cat.en : cat.zh) : id;
  };

  return (
    <aside className="wb-pane wb-palette" aria-label={dict.paletteTitle}>
      <h2 className="wb-pane-title">{dict.paletteTitle}</h2>
      <div>
        <label className="wb-sr" htmlFor="wb-palette-search">
          {dict.searchLabel}
        </label>
        <input
          id="wb-palette-search"
          className="wb-search"
          type="search"
          value={query}
          placeholder={dict.searchPlaceholder}
          autoComplete="off"
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <div className="wb-cats" role="group" aria-label={dict.paletteTitle}>
        <button type="button" className="wb-cat" aria-pressed={category === "all"} onClick={() => setCategory("all")}>
          {dict.allCategories}
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            className="wb-cat"
            aria-pressed={category === c.id}
            onClick={() => setCategory(c.id)}
          >
            {locale === "en" ? c.en : c.zh}
          </button>
        ))}
      </div>
      <div className="wb-list">
        {state === "loading" && <p className="wb-empty">{dict.paletteLoading}</p>}
        {state === "error" && <p className="wb-empty">{dict.paletteError}</p>}
        {state === "ready" && rows.length === 0 && <p className="wb-empty">{dict.noMatch}</p>}
        {rows.map((item) => {
          const fixedId = item.slug in STUDIO_ENTRY_NOTES.sharedIds;
          const globalFx = STUDIO_ENTRY_NOTES.globalFx.includes(item.slug);
          return (
            <button
              key={item.slug}
              type="button"
              className="wb-item wb-palette-item"
              data-entry={item.slug}
              draggable
              title={fixedId ? dict.tipFixedId : globalFx ? dict.tipGlobal : undefined}
              onClick={() => onPick(item.slug)}
              onDragStart={(e: DragEvent<HTMLButtonElement>) => {
                e.dataTransfer.setData(ENTRY_DRAG_TYPE, item.slug);
                e.dataTransfer.effectAllowed = "copy";
              }}
            >
              <span className="wb-dot" style={{ ["--cat" as string]: `var(--cat-${item.category})` }} aria-hidden="true" />
              {/* 参考图缩略图(V22):装饰性(alt 空、aria-hidden),行文字已承载名称;懒加载——空查询直出全部行,只拉近视口的那几张 */}
              <img
                className="wb-thumb"
                src={referenceUrl(item.slug, "thumb")}
                alt=""
                width={421}
                height={280}
                loading="lazy"
                decoding="async"
                aria-hidden="true"
              />
              <span className="wb-item-main">
                <span className="wb-item-name">{primaryName(item)}</span>
                <span className="wb-item-sub">
                  {secondaryName(item)} · {catLabel(item.category)}
                </span>
              </span>
              {(fixedId || globalFx) && (
                <span className="wb-fx">{fixedId ? dict.badgeFixedId : dict.badgeGlobal}</span>
              )}
            </button>
          );
        })}
        {overflow > 0 && <p className="wb-more">{dict.more.replace("{n}", String(overflow))}</p>}
      </div>
    </aside>
  );
}
