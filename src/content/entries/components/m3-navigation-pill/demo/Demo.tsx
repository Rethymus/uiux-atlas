import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
}

interface PillParams {
  indicatorWidth: number;
  indicatorHeight: number;
  barHeight: number;
  motion: string;
  labelProminent: string;
  scheme: string;
}

interface DestDef {
  key: string;
  zh: string;
  en: string;
  /** 24×24 原创填充字形(viewBox 0 0 24 24),currentColor 染色 */
  d: string;
  body: { zh: string; en: string };
  rows: string[];
}

const DESTS: DestDef[] = [
  {
    key: "home",
    zh: "首页",
    en: "Home",
    d: "M12 3 2.5 11h2.6v9.5h5.4v-6h3v6h5.4V11h2.6z",
    body: {
      zh: "M3 导航栏的选中标记不是文字变色,而是一枚 64×32 的全圆胶囊垫在 24px 图标后面——图标、胶囊、标签三件套。",
      en: "In the M3 navigation bar the selection mark is not a text color but a fully round 64×32 pill seated behind the 24px icon — icon, pill and label as a set.",
    },
    rows: [
      "container-height 80px / container-elevation level2",
      "active-indicator 64×32 · corner-full · secondary-container",
      "icon-size 24px / label label-medium",
    ],
  },
  {
    key: "search",
    zh: "搜索",
    en: "Search",
    d: "M10 3a7 7 0 1 0 4.4 12.5l4.6 4.6 1.4-1.4-4.6-4.6A7 7 0 0 0 10 3zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10z",
    body: {
      zh: "胶囊在各自目的地原地展开:新目的地从正圆展宽到 64px 并渐显,旧目的地收拢渐隐——它不跨目的地滑动。",
      en: "The pill unfolds in place at its own destination: the new one widens from a circle to 64px and fades in while the old one contracts and fades out — it never travels between destinations.",
    },
    rows: [
      "inactive:宽 = 高(正圆)、opacity 0 / inactive: circle, opacity 0",
      "active:宽 64px、opacity 1 / active: 64px wide, opacity 1",
      "Standard 300ms 或 expressive 350ms(非组件专属动效数值)",
    ],
  },
  {
    key: "saved",
    zh: "收藏",
    en: "Saved",
    d: "M6 3h12v18l-6-4.2L6 21z",
    body: {
      zh: "状态层是全系统共用 token:悬停 8%、焦点 12%、按压 12%,颜色取 on-surface;焦点环另由 outline 独立画出。",
      en: "State layers are system-wide tokens: hover 8%, focus 12%, pressed 12%, colored on-surface; the focus ring is drawn separately by the outline.",
    },
    rows: [
      "hover-state-layer-opacity 0.08",
      "focus / pressed-state-layer-opacity 0.12",
      "focus-visible 环独立于胶囊 / focus ring independent of the pill",
    ],
  },
  {
    key: "profile",
    zh: "我的",
    en: "Profile",
    d: "M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zm-8 16c.6-3.6 3.9-6 8-6s7.4 2.4 8 6z",
    body: {
      zh: "指示器由 CSS 的 aria-selected 选择器显隐,不依赖 JS 测量;无 JS 时初始选中项照常呈现,只是无法切换。",
      en: "The indicator shows and hides through CSS aria-selected selectors with no JS measuring; without JS the initially selected item still renders, it just cannot switch.",
    },
    rows: [
      "roving tabindex + ←/→ + Home/End",
      "aria-selected 承载选中,胶囊 aria-hidden / pill is aria-hidden",
      "prefers-reduced-motion:直落 / reduced motion: lands directly",
    ],
  },
];

const MOTION: Record<string, { label: string; dur: number; ease: string }> = {
  standard: { label: "Standard 300ms", dur: 300, ease: "cubic-bezier(0.2, 0, 0, 1)" },
  expressive: {
    label: "Expressive fast spatial 350ms",
    dur: 350,
    ease: "cubic-bezier(0.42, 1.67, 0.21, 0.9)",
  },
};

const css = `
.mnp-stage {
  position: absolute; inset: 0; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 12px; padding: 8px;
}
@media (max-width: 900px) {
  .mnp-stage { position: static; width: 100%; padding: var(--plate-h, 40px) 8px 8px; }
}
/* M3 基线色:全部取自 material-web tokens/versions/v0_192 的 md-sys-color(经 md-ref-palette tone),
   本条目实抓逐值核对;注释即 token 角色 */
.mnp-frame {
  --mnp-surface: #fef7ff;            /* surface = neutral98 */
  --mnp-container: #f3edf7;          /* surface-container = neutral94 */
  --mnp-indicator: #e8def8;          /* secondary-container = secondary90 */
  --mnp-on-indicator: #1d192b;       /* on-secondary-container = secondary10 */
  --mnp-on-surface: #1d1b20;         /* on-surface = neutral10 */
  --mnp-on-surface-variant: #49454f; /* on-surface-variant = neutral-variant30 */
  --mnp-line: rgba(0, 0, 0, 0.12);
  width: min(440px, 100%);
  border: 1px solid var(--mnp-line);
  border-radius: 18px;               /* 演示外壳圆角(非 token) */
  overflow: hidden;
  background: var(--mnp-surface);
  color: var(--mnp-on-surface);
  font-family: var(--font-sans);     /* 字体族按站点字体栈,未复刻 Roboto */
  /* 动效档:M3 通用 token(Standard / Expressive fast spatial),非 navigation bar 组件专属数值 */
  --mnp-dur: 300ms; --mnp-ease: cubic-bezier(0.2, 0, 0, 1);
}
.mnp-frame[data-scheme="dark"] {
  --mnp-surface: #141218;            /* surface = neutral6 */
  --mnp-container: #211f26;          /* surface-container = neutral12 */
  --mnp-indicator: #4a4458;          /* secondary-container = secondary30 */
  --mnp-on-indicator: #e8def8;       /* on-secondary-container = secondary90 */
  --mnp-on-surface: #e6e0e9;         /* on-surface = neutral90 */
  --mnp-on-surface-variant: #cac4d0; /* on-surface-variant = neutral-variant80 */
  --mnp-line: rgba(255, 255, 255, 0.1);
}
.mnp-frame[data-motion="expressive"] {
  --mnp-dur: 350ms; --mnp-ease: cubic-bezier(0.42, 1.67, 0.21, 0.9);
}
.mnp-screen {
  min-height: 176px; padding: 16px;
  background: var(--mnp-surface); color: var(--mnp-on-surface);
}
.mnp-screen[hidden] { display: none; }
.mnp-screen:focus-visible { outline: 2px solid var(--mnp-on-surface); outline-offset: -2px; }
.mnp-screen h4 { margin: 0 0 8px; font-size: 15px; font-weight: 650; }
.mnp-screen > p { margin: 0 0 10px; font-size: 13px; line-height: 1.7; opacity: 0.86; }
.mnp-row {
  display: flex; align-items: center; gap: 8px;
  font-size: 12px; padding: 6px 10px; border-radius: 6px;
  background: color-mix(in srgb, var(--mnp-on-surface) 8%, transparent); margin-bottom: 6px;
}
.mnp-row::before { content: ""; width: 6px; height: 6px; border-radius: 999px; background: var(--mnp-on-surface); opacity: 0.6; flex-shrink: 0; }
/* 容器:height 80px(token,经 --mnp-bar-h 注入)、container-shape corner-none、
   container-elevation level2(token 只给层级;下方阴影数值为演示值,未核官方数值) */
.mnp-bar {
  height: var(--mnp-bar-h, 80px);
  display: flex;
  background: var(--mnp-container);
  border-radius: 0;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3), 0 1px 3px 1px rgba(0, 0, 0, 0.15);
}
/* 目的地:状态层色取 on-surface,不透明度 hover 0.08 / focus 0.12 / pressed 0.12(md-sys-state) */
.mnp-dest {
  position: relative; flex: 1 1 0; min-width: 0;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;
  border: 0; padding: 0; background: none; cursor: pointer;
  color: var(--mnp-on-surface-variant);
}
.mnp-dest::before {
  content: ""; position: absolute; inset: 0; border-radius: 999px;
  background: var(--mnp-on-surface); opacity: 0; pointer-events: none;
}
.mnp-dest:hover::before { opacity: 0.08; }
.mnp-dest:focus-visible::before { opacity: 0.12; }
.mnp-dest:active::before { opacity: 0.12; }
.mnp-dest:focus-visible { outline: 2px solid var(--mnp-on-surface); outline-offset: 2px; border-radius: 999px; }
/* 活动指示器:64×32(经 --mnp-ind-w / --mnp-ind-h 注入)、corner-full(9999px)、secondary-container;
   未选中时收成正圆(宽 = 高)并透明——选中态完全由 CSS 的 aria-selected 选择器决定 */
.mnp-stack {
  position: relative; display: grid; place-items: center;
  height: var(--mnp-ind-h, 32px); width: 100%;
}
.mnp-indicator {
  position: absolute; left: 50%; top: 50%;
  width: min(var(--mnp-ind-w, 64px), var(--mnp-ind-h, 32px));
  height: var(--mnp-ind-h, 32px);
  translate: -50% -50%;
  border-radius: 9999px;
  background: var(--mnp-indicator);
  opacity: 0;
  transition: width var(--mnp-dur) var(--mnp-ease), opacity var(--mnp-dur) var(--mnp-ease);
}
.mnp-dest[aria-selected="true"] .mnp-indicator { width: var(--mnp-ind-w, 64px); opacity: 1; }
/* 图标 24px 居中于胶囊;label-medium 12/16、字距 0.5px、字重 500(选中 700 = weight-prominent) */
.mnp-icon {
  position: relative; width: 24px; height: 24px;
  color: var(--mnp-on-surface-variant);
  transition: color var(--mnp-dur) var(--mnp-ease);
}
.mnp-label {
  position: relative;
  font-size: 12px; line-height: 16px; letter-spacing: 0.5px; font-weight: 500;
  color: var(--mnp-on-surface-variant); white-space: nowrap;
  transition: color var(--mnp-dur) var(--mnp-ease);
}
.mnp-dest[aria-selected="true"] .mnp-icon { color: var(--mnp-on-indicator); }
.mnp-dest[aria-selected="true"] .mnp-label { color: var(--mnp-on-surface); }
.mnp-frame[data-prominent="on"] .mnp-dest[aria-selected="true"] .mnp-label { font-weight: 700; }
@media (prefers-reduced-motion: reduce) {
  .mnp-indicator, .mnp-icon, .mnp-label { transition: none; }
}
.mnp-readout {
  display: flex; flex-wrap: wrap; justify-content: center; gap: 6px;
  font-size: 12px; color: var(--text-dim); font-variant-numeric: tabular-nums;
}
.mnp-chip { padding: 1px 10px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); }
.mnp-hint { max-width: 560px; margin: 0; font-size: 12px; color: var(--text-faint); line-height: 1.6; text-align: left; }
`;

/**
 * M3 导航栏活动指示器胶囊演示:官方 token 级复刻(material-web tokens/versions/v0_192 的
 * _md-comp-navigation-bar.scss,23b §2.2 记载 + 本条目实抓逐值核对):
 * container-height 80px、active-indicator 64×32 corner-full、icon-size 24px、label label-medium
 * (active weight-prominent)、container-elevation level2、surface-container / secondary-container 等角色色。
 * indicatorWidth / indicatorHeight / barHeight 为 CSS 变量型参数(--mnp-ind-w / --mnp-ind-h / --mnp-bar-h);
 * motion / labelProminent / scheme 为 JS 型参数(demo 订阅后切 data 属性)。
 * 指示器的显隐只由 CSS 的 [aria-selected] 决定(无 JS 时初始选中项照常呈现),选中态在原位展开:
 * 正圆 → 64px 胶囊。动效档是 M3 通用 token(Standard 300ms / Expressive fast spatial 350ms),
 * 不是该组件的官方动效数值。prefers-reduced-motion 下直落。
 */
export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const readParams = (): PillParams => ({
    indicatorWidth: store.get("indicatorWidth") as number,
    indicatorHeight: store.get("indicatorHeight") as number,
    barHeight: store.get("barHeight") as number,
    motion: store.get("motion") as string,
    labelProminent: store.get("labelProminent") as string,
    scheme: store.get("scheme") as string,
  });
  const [params, setParams] = useState<PillParams>(readParams);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  activeRef.current = active;
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(
    () =>
      store.subscribe(() => {
        setParams(readParams());
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- readParams 依赖 store,以本 effect 为准
    [store],
  );

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const idx = activeRef.current;
    let target = -1;
    if (e.key === "ArrowRight") target = (idx + 1) % DESTS.length;
    else if (e.key === "ArrowLeft") target = (idx - 1 + DESTS.length) % DESTS.length;
    else if (e.key === "Home") target = 0;
    else if (e.key === "End") target = DESTS.length - 1;
    if (target >= 0) {
      e.preventDefault();
      setActive(target); // 内容已预载 → 选中随焦点(APG 自动激活)
      tabRefs.current[DESTS[target].key]?.focus();
    }
  };

  const motion = MOTION[params.motion] ?? MOTION.standard;

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="mnp-stage">
        <div
          className="mnp-frame"
          data-scheme={params.scheme}
          data-motion={params.motion}
          data-prominent={params.labelProminent}
        >
          {DESTS.map((d, i) => (
            <div
              key={d.key}
              className="mnp-screen"
              role="tabpanel"
              id={`mnp-panel-${d.key}`}
              aria-labelledby={`mnp-tab-${d.key}`}
              tabIndex={0}
              hidden={active !== i}
            >
              <h4>
                {d.zh} {d.en}
              </h4>
              <p>
                {d.body.zh}
                <br />
                {d.body.en}
              </p>
              {d.rows.map((row) => (
                <div key={row} className="mnp-row">
                  {row}
                </div>
              ))}
            </div>
          ))}
          <div
            className="mnp-bar"
            role="tablist"
            aria-label="M3 导航栏 M3 navigation bar"
            onKeyDown={onKeyDown}
          >
            {DESTS.map((d, i) => (
              <button
                key={d.key}
                ref={(el) => {
                  tabRefs.current[d.key] = el;
                }}
                type="button"
                role="tab"
                id={`mnp-tab-${d.key}`}
                className="mnp-dest"
                aria-selected={active === i}
                aria-controls={`mnp-panel-${d.key}`}
                tabIndex={active === i ? 0 : -1}
                onClick={() => setActive(i)}
              >
                <span className="mnp-stack">
                  <span className="mnp-indicator" aria-hidden="true" />
                  <svg
                    className="mnp-icon"
                    aria-hidden="true"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    focusable="false"
                  >
                    <path d={d.d} />
                  </svg>
                </span>
                <span className="mnp-label">{d.zh}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="mnp-readout">
          <span className="mnp-chip">
            indicator {params.indicatorWidth}×{params.indicatorHeight}
            {params.indicatorWidth === 64 && params.indicatorHeight === 32
              ? "(baseline)"
              : params.indicatorWidth === 56 && params.indicatorHeight === 32
                ? "(flexible)"
                : "(演示值)"}
          </span>
          <span className="mnp-chip">
            container {params.barHeight}px
            {params.barHeight === 80 ? "(baseline)" : params.barHeight === 64 ? "(flexible)" : "(演示值)"}
          </span>
          <span className="mnp-chip">label-medium 12/16 · active {params.labelProminent === "on" ? "700" : "500"}</span>
          <span className="mnp-chip">{motion.label}</span>
          <span className="mnp-chip">scheme: {params.scheme}</span>
        </div>
        <p className="mnp-hint">
          点击或用 ←/→ 切换目的地:胶囊在各自原位从正圆展宽到 64px 并渐显,旧目的地的胶囊收拢渐隐,图标色与标签字重同步切换。
          Click or press ←/→: each destination's pill widens in place from a circle to 64px and fades in while the old one contracts and fades out, with icon color and label weight following.
        </p>
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
