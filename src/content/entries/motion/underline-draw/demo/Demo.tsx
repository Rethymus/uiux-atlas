import { useEffect, useRef, useState } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
}

interface TabDef {
  key: string;
  zh: string;
  en: string;
  body: { zh: string; en: string };
}

interface UdParams {
  strokeWidth: number;
  drawDuration: number;
  drawEasing: [number, number, number, number];
  relay: string;
  path: string;
  engine: string;
  replay: string;
}

/** 每枚标签的下划线载体与状态 */
interface LineRec {
  svg: SVGSVGElement | null;
  path: SVGPathElement | null;
  bar: HTMLSpanElement | null;
  /** getTotalLength() 实测长度(px) */
  L: number;
  /** 是否水平翻转(向左走时为 true:路径起点落到右端) */
  flip: boolean;
}

const TABS: TabDef[] = [
  {
    key: "home",
    zh: "首页",
    en: "Home",
    body: {
      zh: "当前项的下划线已描画完整;其它项的线处于「未起笔」态。",
      en: "The current item's underline is fully drawn; the other lines sit in their not-yet-started state.",
    },
  },
  {
    key: "guides",
    zh: "指南",
    en: "Guides",
    body: {
      zh: "换项时旧线向前擦除、新线沿行进方向从无到有描画。",
      en: "On a change the old line erases forward while the new one draws itself in along the direction of travel.",
    },
  },
  {
    key: "components",
    zh: "组件库",
    en: "Component library",
    body: {
      zh: "长度取自 getTotalLength();实段取 L、间隙扩为 L+4×线宽防圆头露点、初始 dashoffset 取 L+线宽(pathLength=1 下同比例归一),offset 归零即描画。",
      en: "The length comes from getTotalLength(); with dash L, gap L+4×strokeWidth (preventing round-cap leaks) and initial offset L+strokeWidth (normalized under pathLength=1), easing offset to zero draws the line.",
    },
  },
  {
    key: "principles",
    zh: "设计原则",
    en: "Design principles",
    body: {
      zh: "按方向键换项:描画方向随行进方向翻转,焦点环独立于描画。",
      en: "Change items with the arrow keys: the draw direction flips with travel, and the focus ring is independent of the drawing.",
    },
  },
  {
    key: "about",
    zh: "关于",
    en: "About",
    body: {
      zh: "波浪与手绘路径沿曲线生长——SVG 通路相对 scaleX 直线的价值所在。",
      en: "Wave and hand-drawn paths grow along their curves — the SVG route's advantage over a scaleX straight line.",
    },
  },
];

/** 擦除段时长(ms,23b 候选 4 的演示编排值)与曲线(M3 standard-accelerate,站内 easing-pairs origin) */
const ERASE = 100;
const ACCEL = "cubic-bezier(0.3, 0, 1, 1)";
/** svg 高度下限(px):给波浪/手绘留振幅余量 */
const MIN_H = 12;

/** 生成下划线路径 d(w = 标签宽,H = svg 高,sw = 线宽;中线 y = H/2) */
function buildD(kind: string, w: number, H: number, sw: number): string {
  const c = H / 2;
  if (kind === "wave") {
    const a = Math.max(0, (H - sw) / 2.1);
    const q = w / 4;
    return `M0 ${c} Q ${q / 2} ${c - a} ${q} ${c} T ${2 * q} ${c} T ${3 * q} ${c} T ${4 * q} ${c}`;
  }
  if (kind === "hand") {
    const a = Math.max(0, (H - sw) / 2.1);
    return `M0 ${c + a * 0.4} C ${w * 0.22} ${c - a}, ${w * 0.36} ${c + a}, ${w * 0.56} ${c - a * 0.7} S ${w * 0.86} ${c + a * 0.8}, ${w} ${c - a * 0.3}`;
  }
  return `M0 ${c} H ${w}`;
}

const css = `
.ud-stage { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 20px; }
@media (max-width: 900px) {
  .ud-stage { position: static; padding: var(--plate-h, 40px) 12px 12px; }
}
.ud-bar-card {
  width: min(640px, 100%);
  background: var(--surface);
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: 12px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08);
}
.ud-nav {
  position: relative;
  display: flex; align-items: stretch; gap: 4px;
  padding: 0 8px 8px; margin: 0;
  overflow-x: auto; scrollbar-width: none;
  /* 轴线画在标签底边;background-attachment: local 让它随内容一起横向滚动;
     底部 8px 内边距留给 svg 的下半段(滚动容器会裁掉溢出部分) */
  background: linear-gradient(var(--border-strong), var(--border-strong)) left bottom 8px / 100% 1px no-repeat;
  background-attachment: local;
}
.ud-nav::-webkit-scrollbar { display: none; }
.ud-tab {
  position: relative; flex: 0 0 auto;
  border: 0; background: none; cursor: pointer;
  padding: 10px 10px 12px; font-size: 14px; font-family: inherit; font-weight: 500;
  color: var(--text-dim); white-space: nowrap; border-radius: 8px 8px 0 0;
}
.ud-tab:hover { color: var(--text); }
.ud-tab[aria-selected="true"] { color: var(--text); font-weight: 650; }
/* 焦点环不在此覆盖:沿用 global.css 的 :focus-visible(2px accent + offset 1px) */
.ud-svg { position: absolute; left: 0; bottom: -6px; width: 100%; height: 12px; display: block; overflow: visible; pointer-events: none; }
.ud-path { fill: none; stroke: var(--ud-color, #1677ff); stroke-width: var(--ud-stroke, 2px); stroke-dasharray: 1; stroke-dashoffset: 1; }
.ud-tab[aria-selected="true"] .ud-path { stroke-dashoffset: 0; }
.ud-bar {
  position: absolute; bottom: -1px; left: 0; width: 100%; height: var(--ud-stroke, 2px);
  background: var(--ud-color, #1677ff);
  transform: scaleX(0); pointer-events: none;
}
.ud-tab[aria-selected="true"] .ud-bar { transform: scaleX(1); }
.ud-panel { padding: 14px 20px 16px; min-height: 92px; }
.ud-panel h4 { margin: 0 0 6px; font-size: 15px; font-weight: 650; }
.ud-panel p { margin: 0; font-size: 13px; line-height: 1.7; color: var(--text-dim); }
.ud-actions { display: flex; align-items: center; gap: 10px; }
.ud-replay {
  border: 1px solid var(--border-strong); background: var(--surface); color: var(--text);
  font: inherit; font-size: 13px; padding: 6px 14px; border-radius: 999px; cursor: pointer;
}
.ud-replay:disabled { opacity: 0.45; cursor: not-allowed; }
.ud-readout { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; font-size: 12px; color: var(--text-dim); font-variant-numeric: tabular-nums; }
.ud-tag { padding: 1px 10px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); }
.ud-hint { max-width: 560px; margin: 0; font-size: 12px; color: var(--text-faint); line-height: 1.6; text-align: left; }
@media (prefers-reduced-motion: reduce) {
  .ud-path, .ud-bar { transition: none !important; }
}
`;

/**
 * 下划线描画:每枚标签自带一条下划线,换项时「旧线擦除 + 新线描画」接力。
 * - strokeWidth / color 为 CSS 变量型(--ud-stroke / --ud-color);其余六个为 JS 型;
 * - svg 引擎:静态标记带 pathLength="1" 与默认 CSS 选中态(无 JS 时直接显示完整下划线);JS 接管后
 *   以 getTotalLength() 取长 L,归一坐标系下设 dasharray = 1 与 1+4×sw/L、dashoffset = ±(1+sw/L),
 *   offset → 0 即「从起点描画」,0 → ±pad 按行进方向朝新项一侧擦除;svg 以 scaleX(−1) 翻转改起笔端;
 * - scaleX 引擎:矩形下划线 transform: scaleX(0→1),transform-origin 随方向左右互换(无 SVG 的降级通路);
 * - 接力:sequential 用 transition-delay(旧线 100ms 擦完新线起笔),parallel 同时;
 * - 中断续接:重新描画一条擦到一半的线时从当前 offset 续接;线完全不可见时才重置方向与起点;
 * - ARIA:APG Tabs(tablist/tab/tabpanel + aria-selected),roving tabindex + 方向键/Home/End;
 *   下划线 SVG aria-hidden + focusable="false";reduced-motion 时 offset 直接为 0。
 */
export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const readParams = (): UdParams => ({
    strokeWidth: store.get("strokeWidth") as number,
    drawDuration: store.get("drawDuration") as number,
    drawEasing: store.get("drawEasing") as [number, number, number, number],
    relay: store.get("relay") as string,
    path: store.get("path") as string,
    engine: store.get("engine") as string,
    replay: store.get("replay") as string,
  });
  const [params, setParams] = useState<UdParams>(readParams);
  const [selected, setSelected] = useState(0);
  const [reduced, setReduced] = useState(false);
  const [readout, setReadout] = useState({ len: 0, dir: "→", mode: "首次描画 first draw" });

  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const svgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const recsRef = useRef<LineRec[]>(TABS.map(() => ({ svg: null, path: null, bar: null, L: 0, flip: false })));
  const timerRef = useRef<number | null>(null);
  const selectedRef = useRef(0);
  const lastDirRef = useRef(true);
  const drawnOnceRef = useRef(false);
  const builtOnceRef = useRef(false);
  const paramsRef = useRef(params);
  paramsRef.current = params;
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;

  useEffect(
    () =>
      store.subscribe(() => {
        setParams(readParams());
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- readParams 只读 store
    [store],
  );

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener?.("change", sync);
    return () => mq.removeEventListener?.("change", sync);
  }, []);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const rec = (i: number): LineRec => {
    const r = recsRef.current[i];
    r.svg = svgRefs.current[i] ?? null;
    r.path = pathRefs.current[i] ?? null;
    r.bar = barRefs.current[i] ?? null;
    return r;
  };

  const setSvgOffset = (r: LineRec, value: number, transition: string) => {
    if (!r.path) return;
    r.path.style.transition = transition;
    r.path.style.strokeDashoffset = String(value);
  };

  const drawCurve = () => `cubic-bezier(${paramsRef.current.drawEasing.join(", ")})`;

  /** pathLength=1 归一坐标系下的线宽余量(等价实长 L+sw / L+4×sw) */
  const normPad = (r: LineRec, sw: number) => (r.L > 0 ? 1 + sw / r.L : 1);
  const normGap = (r: LineRec, sw: number) => (r.L > 0 ? 1 + (4 * sw) / r.L : 1);

  /** 量标签、生成路径、取长度。只动几何;当前项的 offset 保持原样(可能正在描画),其余线停回「未起笔」 */
  const rebuild = () => {
    const { strokeWidth, path: kind, engine } = paramsRef.current;
    const H = Math.max(MIN_H, strokeWidth + 6);
    for (let i = 0; i < TABS.length; i++) {
      const label = labelRefs.current[i];
      const r = rec(i);
      if (!label) continue;
      const left = label.offsetLeft;
      const w = label.offsetWidth;
      const current = i === selectedRef.current;
      if (engine === "svg" && r.svg && r.path) {
        r.svg.setAttribute("width", String(w));
        r.svg.setAttribute("height", String(H));
        r.svg.setAttribute("viewBox", `0 0 ${w} ${H}`);
        r.svg.style.left = `${left}px`;
        r.svg.style.bottom = `${-H / 2}px`;
        r.svg.style.width = `${w}px`;
        r.svg.style.height = `${H}px`;
        r.path.setAttribute("d", buildD(kind, w, H, strokeWidth));
        r.path.style.strokeLinecap = kind === "straight" ? "butt" : "round";
        r.L = r.path.getTotalLength();
        // 间隙取 L + 4×线宽(pathLength=1 归一为 1 + 4×sw/L):圆头线帽下,「未起笔 / 已擦除」态才不会在另一端露出下一截虚线的圆头
        // (同为 L 时实测会各露一枚 4px 圆点)
        r.path.style.strokeDasharray = `1 ${normGap(r, strokeWidth)}`;
        if (!current) setSvgOffset(r, normPad(r, strokeWidth), "none");
      } else if (r.bar) {
        r.bar.style.left = `${left}px`;
        r.bar.style.width = `${w}px`;
        r.L = w;
        if (!current) {
          r.bar.style.transition = "none";
          r.bar.style.transform = "scaleX(0)";
        }
      }
    }
    const cur = rec(selectedRef.current);
    setReadout((r) => ({ ...r, len: cur.L }));
  };

  /** 无动画落定:currentOn 为真时当前项画满,否则(首次起笔前)全部「未起笔」 */
  const resetLines = (currentOn: boolean) => {
    const sw = paramsRef.current.strokeWidth;
    for (let i = 0; i < TABS.length; i++) {
      const r = rec(i);
      const on = currentOn && i === selectedRef.current;
      if (r.path) setSvgOffset(r, on ? 0 : normPad(r, sw), "none");
      if (r.bar) {
        r.bar.style.transition = "none";
        r.bar.style.transform = on ? "scaleX(1)" : "scaleX(0)";
      }
    }
  };

  /** 旧线擦除:svg 按行进方向相对当前朝向选正负偏移(始终朝新项一侧收缩,不翻转曲线);scaleX 画满时按方向设 origin */
  const erase = (i: number, dirRight: boolean) => {
    const sw = paramsRef.current.strokeWidth;
    const r = rec(i);
    if (r.path) {
      const sign = dirRight !== r.flip ? -1 : 1;
      setSvgOffset(r, sign * normPad(r, sw), `stroke-dashoffset ${ERASE}ms ${ACCEL}`);
    }
    if (r.bar) {
      // 画到一半的线保持原 origin 原路收回,避免换 origin 造成跳变
      const m = new DOMMatrixReadOnly(getComputedStyle(r.bar).transform);
      if (Math.abs(m.m11 - 1) < 0.01) r.bar.style.transformOrigin = dirRight ? "right center" : "left center";
      r.bar.style.transition = `transform ${ERASE}ms ${ACCEL}`;
      r.bar.style.transform = "scaleX(0)";
    }
  };

  /** 新线描画:线完全不可见时重置方向与起点,否则从当前 offset 续接 */
  const draw = (i: number, dirRight: boolean, delay: number) => {
    const p = paramsRef.current;
    const r = rec(i);
    if (r.path) {
      const pad = normPad(r, p.strokeWidth);
      const cur = Math.abs(Number.parseFloat(getComputedStyle(r.path).strokeDashoffset));
      const invisible = !Number.isFinite(cur) || cur >= pad - 0.005;
      if (invisible) {
        r.flip = !dirRight;
        if (r.svg) r.svg.style.transform = r.flip ? "scaleX(-1)" : "";
        setSvgOffset(r, pad, "none");
        void r.path.getBoundingClientRect();
      }
      setSvgOffset(r, 0, `stroke-dashoffset ${p.drawDuration}ms ${drawCurve()} ${delay}ms`);
    }
    if (r.bar) {
      r.flip = !dirRight;
      r.bar.style.transformOrigin = r.flip ? "right center" : "left center";
      r.bar.style.transition = `transform ${p.drawDuration}ms ${drawCurve()} ${delay}ms`;
      r.bar.style.transform = "scaleX(1)";
    }
  };

  /** 无动画换线(reduced-motion / replay=once) */
  const swapInstantly = (prev: number, next: number, dirRight: boolean) => {
    const sw = paramsRef.current.strokeWidth;
    const a = rec(prev);
    const b = rec(next);
    if (a.path) {
      const sign = dirRight !== a.flip ? -1 : 1;
      setSvgOffset(a, sign * normPad(a, sw), "none");
    }
    if (a.bar) {
      a.bar.style.transition = "none";
      a.bar.style.transform = "scaleX(0)";
    }
    b.flip = !dirRight;
    if (b.path) {
      if (b.svg) b.svg.style.transform = b.flip ? "scaleX(-1)" : "";
      setSvgOffset(b, 0, "none");
    }
    if (b.bar) {
      b.bar.style.transformOrigin = b.flip ? "right center" : "left center";
      b.bar.style.transition = "none";
      b.bar.style.transform = "scaleX(1)";
    }
  };

  const change = (next: number, focus: boolean) => {
    const idx = Math.max(0, Math.min(TABS.length - 1, next));
    clearTimer();
    if (focus) tabRefs.current[idx]?.focus();
    const prev = selectedRef.current;
    if (idx === prev) return;
    const dirRight = idx > prev;
    selectedRef.current = idx;
    lastDirRef.current = dirRight;
    setSelected(idx);
    const p = paramsRef.current;
    if (reducedRef.current || (p.replay === "once" && drawnOnceRef.current)) {
      swapInstantly(prev, idx, dirRight);
      setReadout({
        len: rec(idx).L,
        dir: dirRight ? "→" : "←",
        mode: reducedRef.current ? "reduced-motion 直出" : "once:瞬时换线",
      });
      return;
    }
    drawnOnceRef.current = true;
    erase(prev, dirRight);
    draw(idx, dirRight, p.relay === "sequential" ? ERASE : 0);
    setReadout({
      len: rec(idx).L,
      dir: dirRight ? "→" : "←",
      mode: p.relay === "sequential" ? `先擦 ${ERASE}ms 后画` : "同时交叉",
    });
  };

  /** 重播:把当前线擦净再画一遍 */
  const redraw = () => {
    if (reducedRef.current) return;
    clearTimer();
    const idx = selectedRef.current;
    const dirRight = lastDirRef.current;
    erase(idx, dirRight);
    timerRef.current = window.setTimeout(() => draw(idx, dirRight, 0), ERASE);
  };

  // 字体加载 / 视口变化 → 重生成路径(每帧最多一次)
  useEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    let queued = false;
    const ro = new ResizeObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        rebuild();
      });
    });
    for (const el of labelRefs.current) if (el) ro.observe(el);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- rebuild 只用 ref
  }, []);

  // 参数 / 引擎 / reduced 变化 → 重建并落定(当前项画满,其余未起笔);首次构建后描画一次
  useEffect(() => {
    clearTimer();
    const first = !builtOnceRef.current;
    rebuild();
    resetLines(!first);
    builtOnceRef.current = true;
    if (first && !reducedRef.current) {
      // 初次落位:全部「未起笔」,下一帧当前项起笔(方向向右:从左端画到右端)
      const idx = selectedRef.current;
      const id = requestAnimationFrame(() => {
        draw(idx, true, 0);
        drawnOnceRef.current = true;
        setReadout((r) => ({ ...r, dir: "→", mode: "首次描画 first draw" }));
      });
      return () => cancelAnimationFrame(id);
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 参数变化即重建
  }, [params, reduced]);

  useEffect(() => () => clearTimer(), []);

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    let target = -1;
    if (e.key === "ArrowRight") target = (selected + 1) % TABS.length;
    else if (e.key === "ArrowLeft") target = (selected - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") target = 0;
    else if (e.key === "End") target = TABS.length - 1;
    if (target >= 0) {
      e.preventDefault();
      change(target, true); // 内容已预载 → 选中随焦点(APG 自动激活)
    }
  };

  const activeDef = TABS[selected];
  const svgEngine = params.engine === "svg";

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="ud-stage">
        <div className="ud-bar-card">
          <div className="ud-nav" role="tablist" aria-label="站点分区 Site sections" onKeyDown={onKeyDown}>
            {TABS.map((t, i) => (
              <button
                key={t.key}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`ud-tab-${t.key}`}
                className="ud-tab"
                title={t.en}
                aria-selected={selected === i}
                aria-controls="ud-panel"
                tabIndex={selected === i ? 0 : -1}
                onClick={() => change(i, false)}
              >
                <span
                  className="ud-label"
                  ref={(el) => {
                    labelRefs.current[i] = el;
                  }}
                >
                  {t.zh}
                </span>
                {/* 下划线:装饰层,aria-hidden,不含可聚焦元素 */}
                {svgEngine ? (
                  <svg
                    className="ud-svg"
                    viewBox="0 0 100 12"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    focusable="false"
                    ref={(el) => {
                      svgRefs.current[i] = el;
                    }}
                  >
                    <path
                      className="ud-path"
                      d="M0 6 H100"
                      pathLength={1}
                      ref={(el) => {
                        pathRefs.current[i] = el;
                      }}
                    />
                  </svg>
                ) : (
                  <span
                    className="ud-bar"
                    aria-hidden="true"
                    ref={(el) => {
                      barRefs.current[i] = el;
                    }}
                  />
                )}
              </button>
            ))}
          </div>
          <div
            className="ud-panel"
            role="tabpanel"
            id="ud-panel"
            aria-labelledby={`ud-tab-${activeDef.key}`}
            tabIndex={0}
          >
            <h4>
              {activeDef.zh} {activeDef.en}
            </h4>
            <p>
              {activeDef.body.zh} {activeDef.body.en}
            </p>
          </div>
        </div>
        <div className="ud-actions">
          <button type="button" className="ud-replay" onClick={redraw} disabled={reduced}>
            重播描画 Replay draw
          </button>
        </div>
        <div className="ud-readout">
          <span className="ud-tag">
            {svgEngine
              ? `路径长度 getTotalLength ${readout.len.toFixed(1)}px`
              : `直条宽度 width ${readout.len.toFixed(1)}px (无 SVG)`}
          </span>
          <span className="ud-tag">描画 {params.drawDuration}ms</span>
          <span className="ud-tag">擦除 {ERASE}ms</span>
          <span className="ud-tag">方向 {readout.dir}</span>
          <span className="ud-tag">{readout.mode}</span>
        </div>
        <p className="ud-hint">
          点击标签或按方向键换项:旧线擦除,新线沿行进方向描画;向右走从左端起笔,向左走从右端起笔。
          Click a tab or press the arrow keys: the old line erases and the new one draws along the direction of travel — from the left end going right, from the right end going left.
        </p>
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
