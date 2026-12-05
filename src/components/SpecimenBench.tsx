import { useId, useState } from "react";
import { SPECIMENS, getSpecimen, type SpecimenDefinition } from "@/data/specimens";
import { composeBenchPrompt, hasSharedDuration } from "@/lib/specimen-bench.mjs";
import { entryUrl, pathUrl, recipeUrl } from "@/lib/urls";
import { t } from "@/i18n/ui";
import type { Locale } from "@/lib/types";
import { SpecimenPreviewView } from "./specimen-bench/Previews";

interface SpecimenBenchProps {
  locale: Locale;
  mode: "preview" | "compare";
  activeId: string | null;
  pinnedIds: string[];
  values: Record<string, number>;
  reduced: boolean;
  onValueChange: (id: string, value: number) => void;
  onSharedDuration: (value: number) => void;
  onPin: (id: string) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
  onCompare: () => void;
  onBack: () => void;
  onStatus: (message: string) => void;
}

export function SpecimenBench({
  locale,
  mode,
  activeId,
  pinnedIds,
  values,
  reduced,
  onValueChange,
  onSharedDuration,
  onPin,
  onRemove,
  onClear,
  onCompare,
  onBack,
  onStatus,
}: SpecimenBenchProps) {
  const copy = t(locale).palette;
  const uid = useId();
  const [fallback, setFallback] = useState(false);
  const active = activeId ? getSpecimen(activeId) : undefined;
  const pinned = pinnedIds.map((id) => getSpecimen(id)).filter((item): item is SpecimenDefinition => Boolean(item));
  const prompt = composeBenchPrompt(locale, { pinnedIds, values }, SPECIMENS);
  const shared = hasSharedDuration({ pinnedIds, values });

  const copyPrompt = async () => {
    if (new URLSearchParams(location.search).has("paletteRec")) {
      setFallback(true);
      onStatus(copy.copyFailed);
      return;
    }
    try {
      await navigator.clipboard.writeText(prompt);
      setFallback(false);
      onStatus(copy.copied);
    } catch {
      setFallback(true);
      onStatus(copy.copyFailed);
    }
  };

  if (mode === "preview" && active) {
    const isPinned = pinnedIds.includes(active.entryId);
    return (
      <section className="sp-bench" data-bench-view="preview" aria-labelledby={`${uid}-title`}>
        <header className="sp-bench-head">
          <button type="button" className="sp-back" onClick={onBack}>← {copy.back}</button>
          <p className="sp-eyebrow">{copy.previewTitle}</p>
          <h2 id={`${uid}-title`} data-bench-heading tabIndex={-1}>{active.name[locale]}</h2>
          <p className="sp-summary">{active.summary[locale]}</p>
        </header>
        <div className="sp-preview-wrap">
          <SpecimenPreviewView kind={active.preview} value={values[active.entryId] ?? active.defaultValue} reduced={reduced} locale={locale} />
        </div>
        <div className="sp-control">
          <label htmlFor={`${uid}-value`}>{active.controlLabel[locale]}</label>
          <input
            id={`${uid}-value`}
            type="range"
            min={active.min}
            max={active.max}
            step={active.step}
            value={values[active.entryId] ?? active.defaultValue}
            onChange={(event) => onValueChange(active.entryId, Number(event.target.value))}
          />
          <output htmlFor={`${uid}-value`}>{values[active.entryId] ?? active.defaultValue}{active.unit}</output>
        </div>
        <div className="sp-actions">
          <button type="button" className="is-primary" onClick={() => onPin(active.entryId)} disabled={isPinned}>
            {isPinned ? copy.onBench : copy.addToBench}
          </button>
          <a href={entryUrl(locale, active.entryId)}>{copy.openEntry}</a>
          {pinnedIds.length > 0 ? <button type="button" onClick={onCompare}>{copy.compare} ({pinnedIds.length})</button> : null}
        </div>
        <SpecimenRelated specimen={active} locale={locale} />
      </section>
    );
  }

  return (
    <section className="sp-bench" data-bench-view="compare" aria-labelledby={`${uid}-title`}>
      <header className="sp-bench-head">
        <button type="button" className="sp-back" onClick={onBack}>← {copy.back}</button>
        <p className="sp-eyebrow">{copy.pinnedCount} · {pinnedIds.length}/3</p>
        <h2 id={`${uid}-title`} data-bench-heading tabIndex={-1}>{copy.compareTitle}</h2>
        {pinned.length === 0 ? <p className="sp-summary">{copy.noPins}</p> : null}
      </header>

      {shared ? (
        <div className="sp-shared">
          <label htmlFor={`${uid}-shared`}>{copy.sharedDuration}</label>
          <input
            id={`${uid}-shared`}
            type="range"
            min={100}
            max={400}
            step={10}
            value={values["motion/overlay-entrance"] ?? 200}
            onChange={(event) => onSharedDuration(Number(event.target.value))}
          />
          <output htmlFor={`${uid}-shared`}>{values["motion/overlay-entrance"] ?? 200}ms</output>
          <p>{copy.sharedHint}</p>
        </div>
      ) : null}

      <div className="sp-compare-grid">
        {pinned.map((specimen) => (
          <article className="sp-card" key={specimen.entryId} data-specimen={specimen.entryId}>
            <header>
              <div>
                <h3>{specimen.name[locale]}</h3>
                <p>{specimen.summary[locale]}</p>
              </div>
              <button type="button" className="sp-remove" onClick={() => onRemove(specimen.entryId)} aria-label={`${copy.remove} ${specimen.name[locale]}`}>×</button>
            </header>
            <SpecimenPreviewView kind={specimen.preview} value={values[specimen.entryId] ?? specimen.defaultValue} reduced={reduced} locale={locale} />
            {shared && (specimen.entryId === "motion/overlay-entrance" || specimen.entryId === "motion/press-feedback") ? (
              <div className="sp-control is-readonly">
                <span>{specimen.controlLabel[locale]}</span>
                <output>{values[specimen.entryId] ?? specimen.defaultValue}{specimen.unit}</output>
              </div>
            ) : (
              <div className="sp-control">
                <label htmlFor={`${uid}-${specimen.entryId}`}>{specimen.controlLabel[locale]}</label>
                <input
                  id={`${uid}-${specimen.entryId}`}
                  type="range"
                  min={specimen.min}
                  max={specimen.max}
                  step={specimen.step}
                  value={values[specimen.entryId] ?? specimen.defaultValue}
                  onChange={(event) => onValueChange(specimen.entryId, Number(event.target.value))}
                />
                <output htmlFor={`${uid}-${specimen.entryId}`}>{values[specimen.entryId] ?? specimen.defaultValue}{specimen.unit}</output>
              </div>
            )}
            <div className="sp-card-actions">
              <a href={entryUrl(locale, specimen.entryId)}>{copy.openEntry}</a>
              <SpecimenRelated specimen={specimen} locale={locale} compact />
            </div>
          </article>
        ))}
      </div>

      {pinned.length > 0 ? (
        <div className="sp-export">
          <div className="sp-actions">
            <button type="button" className="is-primary" onClick={copyPrompt}>{copy.copyPrompt}</button>
            <button type="button" onClick={onClear}>{copy.clear}</button>
          </div>
          {fallback ? (
            <label className="sp-fallback">
              {copy.manualCopy}
              <textarea readOnly value={prompt} onFocus={(event) => event.currentTarget.select()} />
            </label>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

function SpecimenRelated({ specimen, locale, compact = false }: { specimen: SpecimenDefinition; locale: Locale; compact?: boolean }) {
  const copy = t(locale).palette;
  return (
    <div className={`sp-related${compact ? " is-compact" : ""}`}>
      {specimen.related.recipe ? <a href={recipeUrl(locale, specimen.related.recipe)}>{copy.relatedRecipe} →</a> : null}
      {specimen.related.path ? <a href={pathUrl(locale, specimen.related.path)}>{copy.relatedPath} →</a> : null}
    </div>
  );
}
