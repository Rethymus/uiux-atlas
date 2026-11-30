import { useEffect, useRef, useState } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";
import { useLiquidTheme } from "@/lib/liquid-theme";
import type { LiquidPhase } from "@/lib/liquid-theme";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
}

type ThemeName = "dark" | "light";

interface LiquidParams {
  duration: number;
  sway: number;
  waveAmp: number;
  droplets: number;
}

const PHASES: Array<{ id: LiquidPhase; zh: string }> = [
  { id: "pour", zh: "流出" },
  { id: "splash", zh: "落底" },
  { id: "rise", zh: "上涨" },
  { id: "finish", zh: "收尾" },
];

/**
 * 可观测调试镜像(动效实证门禁断言用,不靠听/看):
 * - window.__liquidFx.events / progress / end —— 模块阶段与进度事件的逐条记录;
 * - window.__liquidSound —— 内置音效引擎的 stats(同一对象引用,实时可读);
 * AudioContext 构造计数由门禁侧 evaluateOnNewDocument 包一层计数器测得。
 */
function installDebugMirror(): void {
  const w = window as unknown as {
    __liquidFx?: { events: unknown[]; progress: unknown[]; end: unknown[] };
    __liquidSound?: unknown;
  };
  if (!w.__liquidFx) w.__liquidFx = { events: [], progress: [], end: [] };
}

const css = `
/* 舞台主题令牌只作用于本舞台(data-fx-theme 切换令牌组;值 = 站点 token 的
   深/浅两套原值,design-spec §2.1 语义分层;不动站点主题)。 */
.lqr-stage {
  position: absolute; inset: 0; overflow: hidden;
  font-size: 12px;
  /* light-02/light-05(视觉精修 R5·浅色):舞台改 flex 纵向布局取代「head 与 page
     双 absolute」——旧构图里 .lqr-head(absolute,无高度约束)的双语注释第 2–4 行
     被 .lqr-page 卡片(top = plate+96px,DOM 靠后)直接盖住截断;现在 head/page/
     soundbar 全部静态流式,注释永不裁切,音效条也不再悬浮压住卡片底边
     (light-05:作舞台底部独立工具行,折行时自然撑高,无需按行数预留) */
  display: flex; flex-direction: column; gap: 8px;
  padding: calc(var(--plate-h, 40px) + 8px) 16px 12px;
  --lq-bg: #0b0e13;          /* spec §2.1 --bg 深色 */
  --lq-bg-elev: #10141b;     /* --bg-elev */
  --lq-surface: #161b23;     /* --surface */
  --lq-surface-2: #1d232d;   /* --surface-2 */
  --lq-border: #2b323d;      /* --border */
  --lq-border-strong: #3a434f; /* --border-strong */
  --lq-text: #e9edf3;        /* --text */
  --lq-text-dim: #a7b1bd;    /* --text-dim */
  --lq-text-faint: #8b96a3;  /* --text-faint */
  --lq-fill-1: rgba(233, 237, 243, 0.04); /* --fill-1 */
  --lq-fill-2: rgba(233, 237, 243, 0.08); /* --fill-2 */
  --lq-accent: #6db2ff;      /* --accent */
  --lq-accent-strong: #9cc9ff; /* --accent-strong */
  --lq-accent-dim: rgba(109, 178, 255, 0.14); /* --accent-dim */
  --lq-chart-line: var(--lq-accent);
  --lq-chart-bar: var(--lq-accent-dim);
  background: var(--lq-bg);
  color: var(--lq-text);
}
.lqr-stage[data-fx-theme="light"] {
  --lq-bg: #f3f5f8;          /* spec §2.1 浅色表 --bg */
  --lq-bg-elev: #eaeef3;
  --lq-surface: #ffffff;
  --lq-surface-2: #eef1f5;
  --lq-border: #dde2ea;
  --lq-border-strong: #bcc4d1;
  --lq-text: #1d242f;
  --lq-text-dim: #47546b;
  --lq-text-faint: #5e6b81;
  --lq-fill-1: rgba(29, 36, 47, 0.05);
  --lq-fill-2: rgba(29, 36, 47, 0.09);
  --lq-accent: #1a69d2;
  --lq-accent-strong: #124ea6;
  --lq-accent-dim: rgba(26, 105, 210, 0.1);
}
.lqr-head {
  display: flex; flex-direction: column; gap: 6px; align-items: flex-start; pointer-events: none;
}
.lqr-title { margin: 0; font-size: 16px; font-weight: 650; letter-spacing: 0.02em; }
.lqr-chips { display: flex; flex-wrap: wrap; gap: 6px; font-size: 12px; font-variant-numeric: tabular-nums; }
.lqr-chip { padding: 1px 10px; border-radius: 999px; border: 1px solid var(--lq-border); background: var(--lq-surface); }
.lqr-note { max-width: 520px; margin: 0; font-size: 12px; line-height: 1.5; color: var(--lq-text-dim); text-align: left; }
.lqr-page {
  flex: 1 1 0; min-height: 0;
  display: grid; gap: 8px;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr);
  grid-template-rows: minmax(0, 1.1fr) minmax(0, 1fr);
}
.lqr-card {
  border: 1px solid var(--lq-border); border-radius: 12px; background: var(--lq-surface);
  padding: 10px 12px; display: flex; flex-direction: column; gap: 6px; min-width: 0; min-height: 0; overflow: hidden;
}
.lqr-card h4 { margin: 0; font-size: 13px; font-weight: 600; }
.lqr-card p { margin: 0; font-size: 12px; line-height: 1.55; color: var(--lq-text-dim); }
.lqr-kpi { font-size: 20px; font-weight: 650; font-variant-numeric: tabular-nums; color: var(--lq-accent-strong); }
.lqr-chart { flex: 1; min-height: 0; }
.lqr-chart svg { display: block; width: 100%; height: 100%; }
.lqr-form { grid-column: 2 / 4; }
.lqr-field { display: flex; align-items: center; gap: 8px; min-height: 24px; }
.lqr-field label { min-width: 64px; color: var(--lq-text-dim); }
.lqr-field input[type="text"], .lqr-field select {
  height: 26px; padding: 0 8px; border: 1px solid var(--lq-border-strong); border-radius: 8px;
  background: var(--lq-bg-elev); color: var(--lq-text); font-size: 12px; min-width: 0; flex: 1;
}
.lqr-field input[type="range"] { flex: 1; accent-color: var(--lq-accent); }
.lqr-field input[type="checkbox"] { accent-color: var(--lq-accent); }
.lqr-toggle {
  position: absolute; top: 12px; right: 12px; z-index: 3;
  border: 1px solid var(--lq-border-strong); border-radius: 999px;
  padding: 6px 14px; font-size: 12px; cursor: pointer;
  background: var(--lq-surface); color: inherit; transition: background-color var(--dur-1, 150ms) var(--ease-standard, ease);
}
.lqr-toggle:hover { background: var(--lq-fill-1); }
.lqr-toggle:focus-visible { outline: 2px solid var(--lq-accent); outline-offset: 2px; }
.lqr-soundbar {
  /* light-05:舞台底部独立工具行(flex 流内 align-self:end),不再悬浮压在
     Card B/C 底边上;360px 档折成两行时自然向下撑高,卡片网格随之收缩 */
  align-self: flex-end;
  display: flex; align-items: center; flex-wrap: wrap; gap: 6px;
  border: 1px solid var(--lq-border); border-radius: 12px;
  background: var(--lq-bg-elev); padding: 8px 10px; max-width: 100%;
}
.lqr-soundbar .lqr-sb-label { color: var(--lq-text-faint); font-size: 12px; }
.lqr-sbtn {
  border: 1px solid var(--lq-border-strong); border-radius: 8px; background: var(--lq-surface);
  color: inherit; font-size: 12px; padding: 3px 9px; cursor: pointer;
}
.lqr-sbtn:hover { background: var(--lq-fill-1); }
.lqr-sbtn[aria-pressed="true"] { background: var(--lq-accent-dim); border-color: var(--lq-accent); color: var(--lq-accent-strong); }
.lqr-sbtn:focus-visible { outline: 2px solid var(--lq-accent); outline-offset: 2px; }
.lqr-vol { width: 96px; accent-color: var(--lq-accent); }
.lqr-vol:disabled { opacity: 0.45; }
@media (max-width: 760px) {
  .lqr-page { grid-template-columns: minmax(0, 1fr); grid-template-rows: none; grid-auto-rows: minmax(96px, auto); }
  .lqr-form { grid-column: auto; }
}
`;

/**
 * 液体主题切换(Liquid Theme Reveal)完整调用示例。
 * 舞台 = 一小页界面(卡片、文字、表单控件、图表),两层内容与布局完全对应:
 * 原主题 = 底层(旧快照),新主题 = 揭示层(::view-transition-new(root) 被动态
 * SVG clipPath 裁剪;液柱/液滴/飞溅/波浪的联合轮廓逐帧重算 path d)。
 *
 * 本组件就是 useLiquidTheme 的接入样版:
 * - 受控主题:const [theme, setTheme] = useState<ThemeName>("dark");
 * - onThemeChange:setTheme(与 DOM 应用同帧,动画期不回闪旧主题);
 * - scopeRef:舞台根(data-fx-theme 落点 + 填充区域);originRef:切换钮(液体起点);
 * - duration:来自参数面板(data-fx-duration 与实际时长一致;reduced 时 0);
 * - 音效:内置引擎默认关;音效条提供开关/音量/四阶段试听;设置持久化
 *   localStorage("atlas-sound"),AudioContext 模块单例,点击手势内创建/恢复;
 * - 断言镜像:阶段/进度/结束事件与音效 stats 挂 window.__liquidFx / __liquidSound,
 *   门禁(check-theme-fx.mjs)用它们做可观测断言。
 */
export default function Demo({ entryId, schema }: DemoProps) {
  const store = getEntryStore(entryId, schema);
  const readParams = (): LiquidParams => ({
    duration: store.get("duration") as number,
    sway: store.get("sway") as number,
    waveAmp: store.get("waveAmp") as number,
    droplets: store.get("droplets") as number,
  });
  const [params, setParams] = useState<LiquidParams>(readParams);
  const [theme, setTheme] = useState<ThemeName>("dark");
  const [reduced, setReduced] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [volume, setVolume] = useState(0.7);

  const stageRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const liquid = useLiquidTheme({
    theme,
    onThemeChange: (t) => setTheme(t as ThemeName),
    scopeRef: stageRef,
    originRef: toggleRef,
    duration: reduced ? 0 : params.duration,
    tuning: { sway: params.sway, waveAmp: params.waveAmp, droplets: params.droplets },
    hooks: {
      onPhase(phase, info) {
        const w = window as unknown as { __liquidFx?: { events: unknown[] } };
        w.__liquidFx?.events.push({ phase, runId: info.runId, instant: info.instant, t: performance.now() });
      },
      onProgress(progress, runId) {
        const w = window as unknown as { __liquidFx?: { progress: unknown[] } };
        w.__liquidFx?.progress.push({ progress, runId, t: performance.now() });
      },
      onEnd(info) {
        const w = window as unknown as { __liquidFx?: { end: unknown[] } };
        w.__liquidFx?.end.push({ reason: info.reason, runId: info.runId, target: info.target, t: performance.now() });
      },
    },
  });
  const { toggle, sound } = liquid;

  // 调试镜像:核心实例(getter 在 effect 执行时读,已是挂载后的实例)
  useEffect(() => {
    (window as unknown as { __liquidReveal?: unknown }).__liquidReveal = liquid.reveal;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 仅挂载时镜像一次,实例稳定
  }, []);

  // 音效 stats 镜像(同一引用,门禁实时读取:flowDisconnects/finishPlays 等)
  useEffect(() => {
    if (sound) {
      (window as unknown as { __liquidSound?: unknown }).__liquidSound = sound.stats;
    }
    installDebugMirror();
  }, [sound]);

  // 音效设置初值(挂载后从引擎读,避免 SSR/首帧不一致)
  useEffect(() => {
    if (sound) {
      setSoundOn(sound.settings.enabled);
      setVolume(sound.settings.volume);
    }
  }, [sound]);

  // 参数面板 → demo:任一参数改动即时生效
  useEffect(
    () =>
      store.subscribe(() => {
        setParams(readParams());
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 依赖 store 与 ref,以本 effect 为准
    [store],
  );

  // prefers-reduced-motion:reduce → 时长视作 0(data-fx-duration 同步为 0),点击瞬时完成
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = (): void => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // 首屏主题恢复(接入样版):舞台主题跟随站点主题——站点级持久化 = Base.astro 的
  // localStorage("atlas-theme") + BeforePaint 防闪烁,站点 chrome 本身无闪现;
  // demo 舞台作为岛屿在挂载后对齐一次,刷新后不再回到默认深色
  useEffect(() => {
    const site = document.documentElement.dataset.theme;
    if (site === "light" || site === "dark") setTheme((cur) => (cur === site ? cur : (site as ThemeName)));
  }, []);

  const durationAttr = reduced ? "0" : String(Math.max(0, Math.round(params.duration)));
  const nextDirection = theme === "dark" ? "to-light" : "to-dark";

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div
        ref={stageRef}
        className="lqr-stage"
        data-fx-stage=""
        data-fx-theme={theme}
        data-fx-duration={durationAttr}
      >
        <div className="lqr-head">
          <p className="lqr-title">液体主题切换 Liquid Theme Reveal</p>
          <div className="lqr-chips" aria-hidden="true">
            <span className="lqr-chip">{reduced ? "duration 0 (reduce)" : `${params.duration}ms`}</span>
            <span className="lqr-chip">sway {params.sway}px</span>
            <span className="lqr-chip">waveAmp {params.waveAmp}px</span>
            <span className="lqr-chip">droplets {params.droplets}</span>
            <span className="lqr-chip">data-fx-theme = {theme}</span>
          </div>
          <p className="lqr-note">
            液柱 → 飞溅 → 波浪液面上涨:液体经过处卡片、文字、边框与图表即刻切到新主题,
            未覆盖处保持原主题;表单里随便输入,切换后内容原样保留。/ Column → splash → rising
            wave: cards, text, borders and charts switch as the liquid passes, untouched areas keep
            the old theme — anything you type here survives the reveal.
          </p>
        </div>

        <div className="lqr-page" aria-hidden="false">
          <div className="lqr-card">
            <h4>概览 Overview</h4>
            <span className="lqr-kpi">1,024</span>
            <p>这张卡的底色、文字与边框随揭示层逐帧切换(联合轮廓经过即切换)。</p>
          </div>
          <div className="lqr-card lqr-form">
            <h4>表单与业务状态 Form state</h4>
            <div className="lqr-field">
              <label htmlFor={`lqr-name-${entryId.replace(/[^a-z0-9]+/gi, "-")}`}>名称 Name</label>
              <input
                id={`lqr-name-${entryId.replace(/[^a-z0-9]+/gi, "-")}`}
                type="text"
                defaultValue="液体的旅程"
                placeholder="切换后我还在"
              />
            </div>
            <div className="lqr-field">
              <label htmlFor={`lqr-tier-${entryId.replace(/[^a-z0-9]+/gi, "-")}`}>档位 Tier</label>
              <select id={`lqr-tier-${entryId.replace(/[^a-z0-9]+/gi, "-")}`} defaultValue="b">
                <option value="a">标准 Standard</option>
                <option value="b">专业 Pro</option>
                <option value="c">旗舰 Ultra</option>
              </select>
            </div>
            <div className="lqr-field">
              <label htmlFor={`lqr-check-${entryId.replace(/[^a-z0-9]+/gi, "-")}`}>同步 Sync</label>
              <input id={`lqr-check-${entryId.replace(/[^a-z0-9]+/gi, "-")}`} type="checkbox" defaultChecked />
            </div>
            <div className="lqr-field">
              <label htmlFor={`lqr-range-${entryId.replace(/[^a-z0-9]+/gi, "-")}`}>阈值 Threshold</label>
              <input id={`lqr-range-${entryId.replace(/[^a-z0-9]+/gi, "-")}`} type="range" min={0} max={100} defaultValue={62} />
            </div>
          </div>
          <div className="lqr-card">
            <h4>图表 Chart</h4>
            <div className="lqr-chart">
              <svg viewBox="0 0 220 96" role="img" aria-label="柱状与折线组合图,颜色随主题切换">
                {[18, 34, 26, 46, 38, 56].map((h, i) => (
                  <rect
                    key={i}
                    className="lqr-bar"
                    x={10 + i * 34}
                    y={86 - h}
                    width={18}
                    height={h}
                    rx={3}
                    fill="var(--lq-chart-bar)"
                    stroke="var(--lq-border)"
                  />
                ))}
                <polyline
                  points="19,64 53,48 87,58 121,36 155,44 189,24"
                  fill="none"
                  stroke="var(--lq-chart-line)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {[64, 48, 58, 36, 44, 24].map((y, i) => (
                  <circle key={i} cx={19 + i * 34} cy={y} r={3} fill="var(--lq-chart-line)" />
                ))}
              </svg>
            </div>
          </div>
          <div className="lqr-card">
            <h4>卡片 Card B</h4>
            <p>
              液缘是逐帧重算的联合轮廓(液柱 + 液滴 + 飞溅 + 波面),不是圆形扩散、不是渐变淡入、
              也不是整页同切——未被液体覆盖的区域一直保持旧主题。
            </p>
          </div>
          <div className="lqr-card">
            <h4>卡片 Card C</h4>
            <p>
              揭示层 = ::view-transition-new(root) 快照被 SVG clipPath 裁剪;两层由浏览器快照呈现,
              尺寸、滚动位置与 sticky/fixed 自动对齐。
            </p>
          </div>
        </div>

        <button
          ref={toggleRef}
          type="button"
          className="lqr-toggle"
          data-fx-toggle
          onClick={(e) => toggle(e.currentTarget)}
        >
          切换主题 Toggle
        </button>

        <div className="lqr-soundbar" role="group" aria-label="音效设置与阶段试听">
          <button
            type="button"
            className="lqr-sbtn"
            aria-pressed={soundOn}
            onClick={() => {
              if (!sound) return;
              sound.setEnabled(!sound.settings.enabled);
              setSoundOn(sound.settings.enabled);
            }}
          >
            音效 {soundOn ? "开" : "关"}
          </button>
          <label className="lqr-sb-label" htmlFor={`lqr-vol-${entryId.replace(/[^a-z0-9]+/gi, "-")}`}>
            音量
          </label>
          <input
            id={`lqr-vol-${entryId.replace(/[^a-z0-9]+/gi, "-")}`}
            className="lqr-vol"
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            disabled={!soundOn}
            onChange={(e) => {
              const v = Number(e.currentTarget.value);
              setVolume(v);
              sound?.setVolume(v);
            }}
          />
          <span className="lqr-sb-label">试听:</span>
          {PHASES.map((p) => (
            <button
              key={p.id}
              type="button"
              className="lqr-sbtn"
              disabled={!soundOn}
              onClick={() => sound?.preview(p.id, nextDirection)}
            >
              {p.zh}
            </button>
          ))}
        </div>

        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
