import { useEffect, useRef, useState } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";
import { installRecorder } from "@/lib/demo-kit/deterministic-recorder";
import { demoT, type DemoLocale } from "@/lib/demo-locale";

interface DemoProps { entryId: string; schema: EntrySchema; locale?: DemoLocale }
interface GuideParams { followMs: number; fadeInMs: number; expression: string; size: number; enabled: string }

interface PointerFrame {
  u: number;
  v: number;
  opacity: number;
  token: string;
  expressionOpacity: number;
  rings: Array<{ scale: number; opacity: number }>;
}

/** Pure 120-step pointer script; positions are normalized for viewport-independent replay. */
export function pointerFrameAt(rawStep: number, followMs = 50, fadeInMs = 100): PointerFrame {
  const step = Math.max(0, Math.min(120, Math.floor(Number.isFinite(rawStep) ? rawStep : 0)));
  const dt = 1000 / 60;
  const follow = 1 - Math.exp(-dt / Math.max(1, followMs));
  const fadeIn = 1 - Math.exp(-dt / Math.max(1, fadeInMs));
  const fadeOut = 1 - Math.exp(-dt / 160);
  let u = 0.12;
  let v = 0.2;
  let tu = 0.12;
  let tv = 0.2;
  let opacity = 0;
  let targetOpacity = 1;
  for (let i = 0; i <= step; i += 1) {
    if (i === 15) { tu = 0.58; tv = 0.28; }
    if (i === 45) { tu = 0.74; tv = 0.58; }
    if (i === 75) { tu = 0.46; tv = 0.72; }
    if (i === 105) targetOpacity = 0;
    u += (tu - u) * follow;
    v += (tv - v) * follow;
    opacity += (targetOpacity - opacity) * (targetOpacity > opacity ? fadeIn : fadeOut);
  }
  const clicks = [30, 60, 90];
  const token = step >= 90 ? "pour" : step >= 60 ? "tune" : step >= 30 ? "pick" : "pick";
  const latest = clicks.filter((c) => c <= step).at(-1);
  const expressionOpacity = latest === undefined ? 0 : Math.max(0, Math.min(1, (step - latest) / 4, (latest + 20 - step) / 6));
  const rings = clicks.map((click) => [0, 4].map((delay) => {
    const p = (step - click - delay) / 25;
    return { scale: 0.6 + 1.2 * Math.max(0, Math.min(1, p)), opacity: p < 0 || p > 1 ? 0 : 0.75 * (1 - p) };
  })).flat();
  return { u, v, opacity, token, expressionOpacity, rings };
}

const css = `
.pge-stage { position: absolute; inset: 0; overflow: hidden; background: #0d1220; color: #eef1f7; }
.pge-grid { position: absolute; inset: 0; background-image: linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px); background-size: 32px 32px; }
.pge-copy { position: absolute; top: 48px; left: 28px; max-width: 420px; }
.pge-copy strong { display: block; margin-bottom: 8px; font-size: 22px; letter-spacing: -.02em; }
.pge-copy p { margin: 0; color: #aab4c5; font-size: 13px; line-height: 1.7; }
.pge-targets { position: absolute; right: 36px; bottom: 32px; display: grid; gap: 12px; }
.pge-target { min-height: 44px; padding: 0 18px; border: 1px solid #3a4558; border-radius: 999px; background: #171e2d; color: #eef1f7; font: 600 13px/1 var(--font-sans); cursor: pointer; }
.pge-target:focus-visible { outline: 2px solid #ffd166; outline-offset: 2px; }
.pge-guide { position: absolute; top: 0; left: 0; width: var(--pge-size,34px); height: var(--pge-size,34px); color: #6db2ff; opacity: 0; pointer-events: none; filter: drop-shadow(0 3px 8px rgba(0,0,0,.45)); }
.pge-guide svg { display: block; width: 100%; height: 100%; overflow: visible; }
.pge-expression { position: absolute; top: -20px; left: 50%; padding: 2px 7px; border: 1px solid #3a4558; border-radius: 999px; background: #171e2d; color: #eef1f7; font: 600 10px/1.2 var(--font-mono); opacity: 0; transform: translate(-50%,4px); }
.pge-ring { position: absolute; inset: 0; border: 1px solid #6db2ff; border-radius: 999px; opacity: 0; }
.pge-ring.is-on { animation: pge-ring 420ms cubic-bezier(.05,.7,.1,1) both; }
.pge-ring.is-on:nth-child(2) { animation-delay: 60ms; }
.pge-readout { position: absolute; left: 28px; bottom: 28px; color: #8f9bb0; font: 500 12px/1.4 var(--font-mono); }
@keyframes pge-ring { 0% { opacity: .75; transform: scale(.6); } 100% { opacity: 0; transform: scale(1.8); } }
@media (max-width: 900px) { .pge-stage { position: static; width: 100%; height: 440px; } }
@media (prefers-reduced-motion: reduce) { .pge-ring.is-on { animation: none !important; } }
html[data-rec="true"] .pge-ring, html[data-rec="true"] .pge-expression { animation: none !important; transition: none !important; }
`;

interface PointerWindow extends Window {
  __TRACE?: unknown;
  __atlasPointerFx?: { getDiagnostics: () => unknown };
}

export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const read = (): GuideParams => ({ followMs: store.get("followMs") as number, fadeInMs: store.get("fadeInMs") as number, expression: store.get("expression") as string, size: store.get("size") as number, enabled: store.get("enabled") as string });
  const [params, setParams] = useState<GuideParams>(read);
  const stageRef = useRef<HTMLDivElement>(null);
  const guideRef = useRef<HTMLDivElement>(null);
  const expressionRef = useRef<HTMLSpanElement>(null);
  const ringRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const pos = useRef({ x: -100, y: -100, tx: -100, ty: -100, o: 0, to: 0, raf: 0, last: 0 });
  const [token, setToken] = useState(params.expression);
  const tokens = ["pick", "tune", "pour"];

  useEffect(() => store.subscribe(() => setParams(read())), [store]);
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has("rec")) return;
    const win = window as PointerWindow;
    win.__atlasPointerFx = { getDiagnostics: () => win.__TRACE };
    const dispose = installRecorder({
      durationSteps: 120,
      seed: 17,
      render: async (step) => {
        const current = read();
        const frame = pointerFrameAt(step, current.followMs, current.fadeInMs);
        const stage = stageRef.current;
        const guide = guideRef.current;
        const expression = expressionRef.current;
        if (stage && guide) {
          const x = frame.u * stage.clientWidth - current.size / 2;
          const y = frame.v * stage.clientHeight - current.size / 2;
          guide.style.transform = `translate3d(${x.toFixed(3)}px,${y.toFixed(3)}px,0)`;
          guide.style.opacity = frame.opacity.toFixed(4);
        }
        setToken(frame.token);
        if (expression) {
          expression.textContent = frame.token;
          expression.style.opacity = frame.expressionOpacity.toFixed(4);
          expression.style.transform = `translate(-50%,${(4 * (1 - frame.expressionOpacity)).toFixed(3)}px)`;
        }
        ringRefs.current.forEach((ring, index) => {
          if (!ring) return;
          const value = frame.rings[index] ?? { scale: 0.6, opacity: 0 };
          ring.classList.remove("is-on");
          ring.style.transform = `scale(${value.scale.toFixed(4)})`;
          ring.style.opacity = value.opacity.toFixed(4);
        });
        await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
        return {
          u: Number(frame.u.toFixed(6)),
          v: Number(frame.v.toFixed(6)),
          opacity: Number(frame.opacity.toFixed(6)),
          token: frame.token,
          expressionOpacity: Number(frame.expressionOpacity.toFixed(6)),
          rings: frame.rings,
          enabled: true,
          recorder: true,
        };
      },
    });
    return () => {
      dispose();
      delete win.__atlasPointerFx;
    };
  }, [store]);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("rec")) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const enabled = () => params.enabled === "on" && fine.matches && !reduce.matches;
    const write = () => {
      const p = pos.current;
      if (guideRef.current) {
        guideRef.current.style.transform = `translate3d(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px,0)`;
        guideRef.current.style.opacity = p.o.toFixed(3);
      }
    };
    const pump = () => {
      const p = pos.current;
      if (p.raf || !enabled()) return;
      p.last = performance.now();
      const step = (now: number) => {
        const dt = Math.min((now - p.last) / 1000, .1); p.last = now;
        const f = reduce.matches ? 1 : 1 - Math.exp(-dt / (params.followMs / 1000));
        const fi = reduce.matches ? 1 : 1 - Math.exp(-dt / (params.fadeInMs / 1000));
        const fo = reduce.matches ? 1 : 1 - Math.exp(-dt / .16);
        p.x += (p.tx - p.x) * f; p.y += (p.ty - p.y) * f; p.o += (p.to - p.o) * (p.to >= p.o ? fi : fo); write();
        if (Math.abs(p.tx - p.x) < .1 && Math.abs(p.ty - p.y) < .1 && Math.abs(p.to - p.o) < .002) { p.raf = 0; return; }
        p.raf = requestAnimationFrame(step);
      };
      p.raf = requestAnimationFrame(step);
    };
    const move = (event: PointerEvent) => {
      if (!enabled() || event.pointerType === "touch" || !stageRef.current) return;
      const r = stageRef.current.getBoundingClientRect(); const p = pos.current;
      p.tx = event.clientX - r.left - params.size / 2; p.ty = event.clientY - r.top - params.size / 2;
      if (p.to === 0) { p.x = p.tx; p.y = p.ty; }
      p.to = 1; pump();
    };
    const leave = () => { pos.current.to = 0; pump(); };
    const click = () => {
      if (!enabled() || pos.current.to === 0) return;
      setToken((old) => tokens[(tokens.indexOf(old) + 1) % tokens.length]);
      ringRefs.current.forEach((ring, i) => { if (!ring) return; ring.classList.remove("is-on"); void ring.offsetWidth; ring.style.animationDelay = i === 1 ? "60ms" : "0ms"; ring.classList.add("is-on"); });
    };
    const sync = () => { if (!enabled()) { pos.current.to = 0; pos.current.o = 0; write(); } };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener("click", click, { passive: true });
    fine.addEventListener?.("change", sync); reduce.addEventListener?.("change", sync);
    return () => { cancelAnimationFrame(pos.current.raf); window.removeEventListener("pointermove", move); document.documentElement.removeEventListener("pointerleave", leave); window.removeEventListener("click", click); fine.removeEventListener?.("change", sync); reduce.removeEventListener?.("change", sync); };
  }, [params.enabled, params.followMs, params.fadeInMs, params.size]);

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="pge-stage" data-scene="pointer-guide" ref={stageRef}>
        <div className="pge-grid" aria-hidden="true"></div>
        <div className="pge-copy"><strong>{t("Pointer Guide / 指针向导", "Pointer Guide")}</strong><p>{t("移动指针观察跟随,点击任意目标触发一次表情。向导不拦截点击,也不替代原生光标。", "Move the pointer to see it follow; click any target to trigger an expression. The guide never intercepts clicks or replaces the native cursor.")}</p></div>
        <div className="pge-targets"><button className="pge-target" type="button">Pick a card</button><button className="pge-target" type="button">Tune a value</button><button className="pge-target" type="button">Pour a theme</button></div>
        {/* 初始 rest 点放舞台内安全处(opacity:0 不可见):避免 0,0 落进铭牌区、表情芯片伸出舞台顶 */}
        <div className="pge-guide" data-pointer-guide-demo ref={guideRef} style={{ "--pge-size": `${params.size}px`, transform: "translate3d(24px, 96px, 0)" } as React.CSSProperties} aria-hidden="true">
          <svg viewBox="0 0 34 34" fill="none"><path d="M7 5.5c0-2 2.4-3.1 4-1.7l14.5 12.7c1.2 1 1.2 2.8 0 3.8L11 30.2c-1.6 1.4-4 .3-4-1.7v-23Z" fill="currentColor" opacity=".16" stroke="currentColor" strokeWidth="1.5"/><circle cx="13" cy="14" r="1.6" fill="currentColor"/><circle cx="20" cy="14" r="1.6" fill="currentColor"/></svg>
          <span className="pge-expression" data-guide-expression ref={expressionRef}>{token}</span>
          <span className="pge-ring" ref={(el) => { ringRefs.current[0] = el; }}></span><span className="pge-ring" ref={(el) => { ringRefs.current[1] = el; }}></span>
        </div>
        <div className="pge-readout">follow {params.followMs}ms · fade {params.fadeInMs}ms · {params.enabled}</div>
      </div>
      <style>{css}</style>
    </DemoStage>
  );
}
