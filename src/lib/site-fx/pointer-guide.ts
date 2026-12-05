export interface PointerGuideDiagnostics {
  enabled: boolean;
  visible: boolean;
  frozen: boolean;
  rafActive: boolean;
  expressionCount: number;
  passive: boolean;
}

export interface PointerGuideController {
  onPointerMove: (event: PointerEvent) => void;
  onPointerLeave: () => void;
  onClick: (event: MouseEvent) => void;
  freeze: () => void;
  thaw: () => void;
  dispose: () => void;
  getDiagnostics: () => PointerGuideDiagnostics;
}

const TOKENS = ["pick", "tune", "pour"] as const;

export function initPointerGuide(node: HTMLElement): PointerGuideController {
  const params = new URLSearchParams(location.search);
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const forced = window.matchMedia("(forced-colors: active)");
  const enabled = () => params.get("guide") === "1" && fine.matches && !reduce.matches && !forced.matches && !params.has("rec");
  const expression = node.querySelector<HTMLElement>("[data-guide-expression]");
  const rings = Array.from(node.querySelectorAll<HTMLElement>("[data-guide-ring]"));
  let visible = false;
  let frozen = false;
  let raf = 0;
  let last = 0;
  let x = -100;
  let y = -100;
  let tx = -100;
  let ty = -100;
  let opacity = 0;
  let targetOpacity = 0;
  let expressionCount = 0;
  let tokenIndex = 0;
  let disposed = false;

  const write = () => {
    node.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    node.style.opacity = opacity.toFixed(3);
  };
  const stop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  };
  const pump = () => {
    if (raf || disposed || !enabled() || frozen) return;
    last = performance.now();
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      const follow = 1 - Math.exp(-dt / 0.05);
      const fadeIn = 1 - Math.exp(-dt / 0.1);
      const fadeOut = 1 - Math.exp(-dt / 0.16);
      x += (tx - x) * follow;
      y += (ty - y) * follow;
      opacity += (targetOpacity - opacity) * (targetOpacity >= opacity ? fadeIn : fadeOut);
      write();
      const settled = Math.abs(tx - x) < 0.1 && Math.abs(ty - y) < 0.1 && Math.abs(targetOpacity - opacity) < 0.002;
      if (settled) {
        raf = 0;
        if (targetOpacity === 0) {
          visible = false;
          node.dataset.visible = "false";
        }
        return;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  };
  const show = () => {
    if (!enabled() || frozen) return;
    visible = true;
    targetOpacity = 1;
    node.dataset.visible = "true";
    pump();
  };
  const hide = () => {
    targetOpacity = 0;
    pump();
  };
  const syncEnabled = () => {
    if (!enabled()) {
      frozen = false;
      visible = false;
      targetOpacity = 0;
      opacity = 0;
      node.dataset.visible = "false";
      node.dataset.frozen = "false";
      stop();
      write();
    }
  };
  fine.addEventListener?.("change", syncEnabled);
  reduce.addEventListener?.("change", syncEnabled);
  forced.addEventListener?.("change", syncEnabled);

  return {
    onPointerMove(event) {
      if (!enabled() || frozen || event.pointerType === "touch") return;
      tx = event.clientX - 17;
      ty = event.clientY - 17;
      if (!visible) {
        x = tx;
        y = ty;
      }
      show();
    },
    onPointerLeave() {
      hide();
    },
    onClick() {
      if (!enabled() || frozen || !visible) return;
      expressionCount += 1;
      const token = TOKENS[tokenIndex % TOKENS.length];
      tokenIndex += 1;
      if (expression) {
        expression.textContent = token;
        expression.animate?.([{ opacity: 0, transform: "translate(-50%, 4px)" }, { opacity: 1, transform: "translate(-50%, 0)" }], { duration: 120, fill: "forwards" });
      }
      rings.forEach((ring, i) => {
        ring.classList.remove("is-on");
        void ring.offsetWidth;
        ring.style.animationDelay = i === 1 ? "60ms" : "0ms";
        ring.classList.add("is-on");
      });
    },
    freeze() {
      frozen = true;
      targetOpacity = 0;
      node.dataset.frozen = "true";
      stop();
      node.style.opacity = "0";
    },
    thaw() {
      if (!enabled()) return;
      frozen = false;
      node.dataset.frozen = "false";
      hide();
    },
    dispose() {
      disposed = true;
      stop();
      fine.removeEventListener?.("change", syncEnabled);
      reduce.removeEventListener?.("change", syncEnabled);
      forced.removeEventListener?.("change", syncEnabled);
    },
    getDiagnostics: () => ({ enabled: enabled(), visible, frozen, rafActive: raf !== 0, expressionCount, passive: true }),
  };
}
