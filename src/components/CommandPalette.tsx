import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { t } from "@/i18n/ui";
import type { Locale } from "@/lib/types";
import { entryUrl, withBase } from "@/lib/urls";
import { paletteItemsFromIndex, normalizePaletteIndex } from "@/lib/palette-search.mjs";
import { paletteItemHref, type PaletteIndexV1, type PaletteItem } from "@/lib/palette-types";
import { SPECIMENS, getSpecimen } from "@/data/specimens";
import { benchReducer, composeBenchPrompt, createBenchState, hasSharedDuration, promptHash } from "@/lib/specimen-bench.mjs";
import type { BenchState } from "@/lib/specimen-bench.mjs";
import { PalettePanel } from "./PalettePanel";
import { SpecimenBench } from "./SpecimenBench";
import { BENCH_RECORDER_SEED, BENCH_RECORDER_STEPS, recorderFrameAt } from "./specimen-bench/recorder";
import "@/styles/specimen-bench.css";

export type { PaletteItem } from "./PalettePanel";
export { PalettePanel } from "./PalettePanel";
export { matchItems } from "@/lib/palette-search.mjs";
export type { PaletteMatchMode as MatchMode } from "@/lib/palette-types";

interface BenchWindow extends Window {
  __ATLAS_BENCH__?: {
    __READY: boolean;
    __LOOP: Readonly<{ durationSteps: number; seed: number }>;
    __TRACE: Array<Record<string, unknown>>;
    __render: (step: number) => number;
  };
}

let indexPromise: Promise<PaletteIndexV1> | null = null;
function loadIndex(): Promise<PaletteIndexV1> {
  if (!indexPromise) {
    indexPromise = fetch(withBase("registry/palette.json"))
      .then((response) => {
        if (!response.ok) throw new Error(`palette.json ${response.status}`);
        return response.json();
      })
      .then(normalizePaletteIndex)
      .catch((error) => {
        indexPromise = null;
        throw error;
      });
  }
  return indexPromise;
}

export default function CommandPalette({ locale }: { locale: Locale }) {
  const copy = t(locale).palette;
  const uid = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const invokerRef = useRef<Element | null>(null);
  const openRef = useRef(false);
  const traceRef = useRef<Array<Record<string, unknown>>>([]);
  const [open, setOpen] = useState(false);
  const [rec, setRec] = useState(false);
  const [index, setIndex] = useState<PaletteIndexV1 | null>(null);
  const [loadState, setLoadState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [requestId, setRequestId] = useState(0);
  const [hotkeyLabel, setHotkeyLabel] = useState("");
  const [query, setQuery] = useState("");
  const [activeItem, setActiveItem] = useState<PaletteItem | undefined>();
  const [view, setView] = useState<"results" | "preview" | "compare">("results");
  const [bench, setBench] = useState<BenchState>(() => createBenchState(SPECIMENS));
  const [status, setStatus] = useState("");
  const [reduced, setReduced] = useState(false);
  const [recorderStep, setRecorderStep] = useState<number | null>(null);
  const ready = loadState === "ready";
  const items = useMemo(() => (index ? paletteItemsFromIndex(index) : []), [index]);

  const restoreFocus = useCallback(() => {
    requestAnimationFrame(() => {
      const element = invokerRef.current;
      if (element instanceof HTMLElement && element.isConnected) element.focus();
    });
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    setView("results");
    restoreFocus();
  }, [restoreFocus]);

  const backToResults = useCallback(() => {
    setView("results");
    requestAnimationFrame(() => inputRef.current?.focus());
  }, []);

  useEffect(() => {
    dialogRef.current?.setAttribute("data-palette-ready", "");
    setRec(new URLSearchParams(location.search).has("paletteRec"));
  }, []);

  useEffect(() => {
    openRef.current = open;
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (rec) setOpen(true);
  }, [rec]);

  useEffect(() => {
    if (!open || ready) return;
    let alive = true;
    setLoadState("loading");
    setStatus(copy.loading);
    loadIndex()
      .then((data) => {
        if (!alive) return;
        setIndex(data);
        setLoadState("ready");
        setStatus("");
      })
      .catch(() => {
        if (!alive) return;
        setLoadState("error");
        setStatus(copy.error);
      });
    return () => { alive = false; };
  }, [open, ready, requestId, copy.loading, copy.error]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const isMac = /mac/i.test(navigator.userAgent);
    const label = isMac ? "⌘K" : "Ctrl K";
    setHotkeyLabel(label);
    for (const element of document.querySelectorAll<HTMLElement>("[data-palette-kbd]")) {
      element.textContent = label;
      element.dataset.ready = "";
    }
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k" || event.altKey || event.shiftKey) return;
      if (!(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      if (openRef.current) close();
      else {
        invokerRef.current = document.activeElement;
        setOpen(true);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [close]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const button = (event.target as Element | null)?.closest?.("[data-palette-open]");
      if (!button) return;
      event.preventDefault();
      invokerRef.current = button;
      setOpen(true);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (!open) return;
    const body = document.body;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    const previousOverflow = body.style.overflow;
    const previousPadding = body.style.paddingRight;
    body.style.overflow = "hidden";
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
    return () => {
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPadding;
    };
  }, [open]);

  useEffect(() => {
    if (view === "results") return;
    requestAnimationFrame(() => dialogRef.current?.querySelector<HTMLElement>("[data-bench-heading]")?.focus());
  }, [view]);

  useEffect(() => {
    if (!rec) return;
    const api: NonNullable<BenchWindow["__ATLAS_BENCH__"]> = {
      __READY: false,
      __LOOP: Object.freeze({ durationSteps: BENCH_RECORDER_STEPS, seed: BENCH_RECORDER_SEED }),
      __TRACE: traceRef.current,
      __render: (rawStep) => {
        const frame = recorderFrameAt(rawStep);
        setRecorderStep(frame.step);
        setView(frame.view);
        setQuery(frame.query);
        setActiveItem(items.find((item) => item.slug === frame.activeId));
        setBench({ pinnedIds: [...frame.pinnedIds], values: { ...frame.values } });
        setStatus(frame.status);
        setOpen(true);
        return frame.step;
      },
    };
    (window as BenchWindow).__ATLAS_BENCH__ = api;
    return () => { delete (window as BenchWindow).__ATLAS_BENCH__; };
  }, [rec, items]);

  useEffect(() => {
    if (rec && ready && (window as BenchWindow).__ATLAS_BENCH__) (window as BenchWindow).__ATLAS_BENCH__!.__READY = true;
  }, [rec, ready]);

  useEffect(() => {
    if (!rec || recorderStep === null || !ready) return;
    const prompt = composeBenchPrompt(locale, bench, SPECIMENS);
    const entry = {
      ...recorderFrameAt(recorderStep),
      query,
      activeId: activeItem?.slug ?? null,
      pinnedIds: [...bench.pinnedIds],
      values: { ...bench.values },
      sharedControl: hasSharedDuration(bench),
      status,
      promptHash: promptHash(prompt),
    };
    const last = traceRef.current.at(-1);
    if (last?.step === entry.step && last?.view === entry.view) traceRef.current[traceRef.current.length - 1] = entry;
    else {
      traceRef.current.push(entry);
      if (traceRef.current.length > BENCH_RECORDER_STEPS) traceRef.current.shift();
    }
  }, [rec, recorderStep, ready, locale, bench, query, activeItem, status]);

  const selectItem = (item: PaletteItem) => {
    window.location.assign(item.kind === "entry" ? entryUrl(locale, item.slug) : paletteItemHref(item, locale, withBase));
  };

  const openPreview = () => {
    if (!activeItem?.specimenId) return;
    setView("preview");
    setStatus(copy.previewTitle);
  };

  const pin = (id: string) => {
    if (bench.pinnedIds.includes(id)) {
      setStatus(copy.duplicate);
      return;
    }
    if (bench.pinnedIds.length >= 3) {
      setStatus(copy.benchFull);
      return;
    }
    setBench((current) => benchReducer(current, { type: "pin", id }, SPECIMENS));
    setStatus(`${copy.addToBench}: ${getSpecimen(id)?.name[locale] ?? id}`);
  };

  const compare = () => {
    if (bench.pinnedIds.length === 0) {
      setStatus(copy.noPins);
      return;
    }
    setView("compare");
    setStatus(copy.compareTitle);
  };

  const toolbar = (
    <>
      {activeItem?.specimenId ? <button type="button" onClick={openPreview}>{copy.preview}</button> : null}
      {bench.pinnedIds.length > 0 ? <button type="button" onClick={compare}>{copy.compare} ({bench.pinnedIds.length})</button> : null}
    </>
  );

  return (
    <dialog
      ref={dialogRef}
      className="cmdk-dialog"
      data-view={view}
      aria-labelledby={`${uid}-title`}
      onCancel={(event) => {
        event.preventDefault();
        if (view === "results") close();
        else backToResults();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      onClose={() => {
        setOpen(false);
        restoreFocus();
      }}
    >
      <h2 id={`${uid}-title`} className="sr-only">{copy.dialogTitle}</h2>
      <div className="cmdk-dialog-shell">
        {view === "results" ? (
          <PalettePanel
            idPrefix={`cmdk-${uid}`}
            items={items}
            locale={locale}
            variant="modal"
            maxResults={30}
            hotkeyLabel={hotkeyLabel}
            onSelect={selectItem}
            onClose={close}
            inputRef={inputRef}
            toolbar={toolbar}
            loading={loadState === "loading" || loadState === "idle"}
            error={loadState === "error" ? copy.error : null}
            onRetry={() => setRequestId((value) => value + 1)}
            onActiveChange={setActiveItem}
            showClose
            query={query}
            onQueryChange={setQuery}
          />
        ) : (
          <SpecimenBench
            locale={locale}
            mode={view}
            activeId={activeItem?.specimenId ?? null}
            pinnedIds={bench.pinnedIds}
            values={bench.values}
            reduced={reduced}
            onValueChange={(id, value) => setBench((current) => benchReducer(current, { type: "set-value", id, value }, SPECIMENS))}
            onSharedDuration={(value) => setBench((current) => benchReducer(current, { type: "set-shared-duration", value }, SPECIMENS))}
            onPin={pin}
            onRemove={(id) => setBench((current) => benchReducer(current, { type: "remove", id }, SPECIMENS))}
            onClear={() => setBench((current) => benchReducer(current, { type: "clear" }, SPECIMENS))}
            onCompare={compare}
            onBack={backToResults}
            onStatus={setStatus}
          />
        )}
      </div>
      <p className="sr-only" role="status" aria-live="polite">{status}</p>
    </dialog>
  );
}
