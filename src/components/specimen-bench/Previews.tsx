import { useState } from "react";
import type { Locale } from "@/lib/types";
import type { SpecimenPreview } from "@/data/specimens";
import { t } from "@/i18n/ui";

interface PreviewProps {
  kind: SpecimenPreview;
  value: number;
  reduced: boolean;
  locale: Locale;
}

export function SpecimenPreviewView({ kind, value, reduced, locale }: PreviewProps) {
  const copy = t(locale).palette;
  if (kind === "backdrop") {
    return (
      <div className="sp-preview sp-backdrop" aria-hidden="true">
        <div className="sp-backdrop-scene">
          <span className="sp-orb sp-orb-a" />
          <span className="sp-orb sp-orb-b" />
          <span className="sp-backdrop-type">A</span>
        </div>
        <div className="sp-glass-panel" style={{ backdropFilter: `blur(${value}px) saturate(1.5)` }}>
          <span className="sp-glass-line" />
          <span className="sp-glass-line is-short" />
        </div>
      </div>
    );
  }

  if (kind === "overlay") {
    return (
      <div className="sp-preview sp-overlay" aria-hidden="true">
        <span className="sp-overlay-trigger">{copy.trigger}</span>
        <div
          key={value}
          className="sp-overlay-card"
          style={{ animationDuration: reduced ? "0ms" : `${value}ms` }}
        >
          <span className="sp-overlay-dot" />
          <span className="sp-overlay-line" />
          <span className="sp-overlay-line is-short" />
        </div>
      </div>
    );
  }

  if (kind === "press") {
    return <PressPreview value={value} reduced={reduced} locale={locale} />;
  }

  return (
    <div className="sp-preview sp-slider" aria-hidden="true">
      <div className="sp-slider-head">
        <span>{copy.previewValue}</span>
        <strong>{value}px</strong>
      </div>
      <input
        type="range"
        min={10}
        max={28}
        step={2}
        value={value}
        readOnly
        tabIndex={-1}
        style={{ "--sp-thumb": `${value}px`, "--sp-fill": "62%" } as React.CSSProperties}
      />
      <div className="sp-slider-scale"><span>10</span><span>28</span></div>
    </div>
  );
}

function PressPreview({ value, reduced, locale }: { value: number; reduced: boolean; locale: Locale }) {
  const [pressed, setPressed] = useState(false);
  const label = t(locale).palette.pressPreview;
  return (
    <div className="sp-preview sp-press">
      <button
        type="button"
        className="sp-press-button"
        data-pressed={pressed}
        aria-label={label}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          setPressed(true);
        }}
        onPointerUp={() => setPressed(false)}
        onPointerCancel={() => setPressed(false)}
        onKeyDown={(event) => {
          if ((event.key === " " || event.key === "Enter") && !event.repeat) setPressed(true);
        }}
        onKeyUp={(event) => {
          if (event.key === " " || event.key === "Enter") setPressed(false);
        }}
        onBlur={() => setPressed(false)}
        style={{
          transform: pressed && !reduced ? "scale(0.94)" : "scale(1)",
          transitionDuration: reduced ? "0ms" : `${value}ms`,
        }}
      >
        {t(locale).palette.pressHold}
      </button>
      <span className="sp-press-state" aria-live="polite">
        {pressed ? t(locale).palette.pressed : t(locale).palette.released}
      </span>
    </div>
  );
}
