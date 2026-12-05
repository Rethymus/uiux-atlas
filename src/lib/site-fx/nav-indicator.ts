export interface NavIndicatorDiagnostics {
  ready: boolean;
  target: string;
  x: number;
  width: number;
  durationMs: number;
  reducedMotion: boolean;
}

export interface NavIndicatorController {
  refresh: () => void;
  dispose: () => void;
  getDiagnostics: () => NavIndicatorDiagnostics;
}

export function initNavIndicator(nav: HTMLElement): NavIndicatorController {
  const indicator = nav.querySelector<HTMLElement>("[data-nav-indicator]");
  if (!indicator) {
    return { refresh() {}, dispose() {}, getDiagnostics: () => ({ ready: false, target: "", x: 0, width: 0, durationMs: 220, reducedMotion: false }) };
  }
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  let raf = 0;
  let ready = false;
  let target = "";
  let x = 0;
  let width = 0;
  let disposed = false;
  indicator.style.width = "1px";

  const measure = () => {
    raf = 0;
    if (disposed) return;
    const active = nav.querySelector<HTMLAnchorElement>("a[aria-current='true']");
    if (!active) {
      ready = false;
      indicator.dataset.ready = "false";
      indicator.dataset.target = "";
      indicator.style.opacity = "0";
      return;
    }
    const nextX = active.offsetLeft;
    const nextWidth = Math.max(1, active.offsetWidth);
    const first = !ready;
    target = active.getAttribute("href") ?? active.textContent?.trim() ?? "";
    x = nextX;
    width = nextWidth;
    ready = true;
    indicator.dataset.target = target;
    indicator.dataset.ready = "true";
    indicator.dataset.initial = first ? "true" : "false";
    indicator.style.opacity = "1";
    indicator.style.transform = `translate3d(${x}px, 0, 0) scaleX(${width})`;
    if (first) requestAnimationFrame(() => indicator.removeAttribute("data-initial"));
  };
  const schedule = () => {
    if (disposed || raf) return;
    raf = requestAnimationFrame(measure);
  };
  const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(schedule) : null;
  ro?.observe(nav);
  for (const link of Array.from(nav.querySelectorAll("a"))) ro?.observe(link);
  window.addEventListener("resize", schedule, { passive: true });
  window.addEventListener("load", schedule);
  document.fonts?.ready.then(schedule).catch(() => {});
  reduce.addEventListener?.("change", schedule);
  schedule();

  return {
    refresh: schedule,
    dispose() {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener("resize", schedule);
      window.removeEventListener("load", schedule);
      reduce.removeEventListener?.("change", schedule);
    },
    getDiagnostics: () => ({ ready, target, x, width, durationMs: reduce.matches ? 0 : 220, reducedMotion: reduce.matches }),
  };
}
