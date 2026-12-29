import { useEffect, useState } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";
import { demoT, type DemoLocale } from "@/lib/demo-locale";

interface DemoProps {
  entryId: string;
  schema: EntrySchema;
  locale?: DemoLocale;
}

interface ScaleParams {
  system: string;
  want: number;
  snap: string;
}

type SystemId = "carbon" | "fluent" | "atlassian" | "antd";

interface Scale {
  id: SystemId;
  label: string;
  /** 官方声明的基准单位(px);Ant 的令牌页未声明,记 0 表示「未声明」 */
  base: number;
  tokens: Array<[string, number]>;
}

/**
 * 四家官方间距刻度。数值逐条取自 schema.json sources(2026-12-25 抓取,底稿
 * out/design-study/v28-foundation/research.md §1)。Apple HIG 与 M3 未公布离散刻度,
 * 不在此表内。
 */
const SCALES: Record<SystemId, Scale> = {
  carbon: {
    id: "carbon",
    label: "IBM Carbon",
    base: 8,
    tokens: [
      ["$spacing-01", 2],
      ["$spacing-02", 4],
      ["$spacing-03", 8],
      ["$spacing-04", 12],
      ["$spacing-05", 16],
      ["$spacing-06", 24],
      ["$spacing-07", 32],
      ["$spacing-08", 40],
      ["$spacing-09", 48],
      ["$spacing-10", 64],
      ["$spacing-11", 80],
      ["$spacing-12", 96],
      ["$spacing-13", 160],
    ],
  },
  fluent: {
    id: "fluent",
    label: "Microsoft Fluent 2",
    base: 4,
    tokens: [
      ["sizeNone", 0],
      ["size20", 2],
      ["size40", 4],
      ["size60", 6],
      ["size80", 8],
      ["size100", 10],
      ["size120", 12],
      ["size160", 16],
      ["size200", 20],
      ["size240", 24],
      ["size280", 28],
      ["size320", 32],
      ["size360", 36],
      ["size400", 40],
      ["size480", 48],
      ["size520", 52],
      ["size560", 56],
    ],
  },
  atlassian: {
    id: "atlassian",
    label: "Atlassian",
    base: 8,
    tokens: [
      ["space.0", 0],
      ["space.025", 2],
      ["space.050", 4],
      ["space.075", 6],
      ["space.100", 8],
      ["space.150", 12],
      ["space.200", 16],
      ["space.250", 20],
      ["space.300", 24],
      ["space.400", 32],
      ["space.500", 40],
      ["space.600", 48],
      ["space.800", 64],
      ["space.1000", 80],
    ],
  },
  antd: {
    id: "antd",
    label: "Ant Design",
    base: 0,
    tokens: [
      ["marginXXS", 4],
      ["marginXS", 8],
      ["marginSM", 12],
      ["margin", 16],
      ["marginMD", 20],
      ["marginLG", 24],
      ["marginXL", 32],
      ["marginXXL", 48],
    ],
  },
};

const SYSTEM_IDS: SystemId[] = ["carbon", "fluent", "atlassian", "antd"];
/** 条轴上限 = 四家里最大的那一档(Carbon $spacing-13) */
const MAX_PX = 160;

/** 四家正值集合的交集:由四张表求交得出,不手写 */
const COMMON = SCALES.carbon.tokens
  .map(([, v]) => v)
  .filter((v) => v > 0 && SYSTEM_IDS.every((id) => SCALES[id].tokens.some(([, t]) => t === v)));

/** 最近令牌:按绝对差最小;平局时先遇到的小值胜出 */
function nearest(scale: Scale, want: number): { name: string; px: number; delta: number } {
  let best = scale.tokens[0];
  for (const t of scale.tokens) {
    if (Math.abs(t[1] - want) < Math.abs(best[1] - want)) best = t;
  }
  return { name: best[0], px: best[1], delta: best[1] - want };
}

const signed = (d: number) => (d > 0 ? `+${d}` : `${d}`);

const css = `
.spsc-stage { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 8px; padding: 48px 16px 12px; overflow: hidden; font-size: 11px; color: var(--text); }
.spsc-head { display: flex; flex-wrap: wrap; gap: 2px 10px; align-items: baseline; }
.spsc-head b { font-size: 12px; }
.spsc-head span { color: var(--text-dim); }
.spsc-main { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(300px, 46%) 1fr; gap: 14px; }
.spsc-left { display: flex; flex-direction: column; min-height: 0; }
.spsc-ladder { display: flex; flex-direction: column; flex: 1; min-height: 0; }
.spsc-lrow { flex: 1; min-height: 0; display: grid; grid-template-columns: 84px 1fr 32px; align-items: center; gap: 6px; }
.spsc-lname { font-family: var(--font-mono); font-size: 10px; color: var(--text-dim); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.spsc-lrow.spsc-near .spsc-lname { color: var(--text); font-weight: 600; }
.spsc-track { position: relative; height: 8px; border-radius: 4px; background: var(--fill-1); }
.spsc-bar { position: absolute; inset: 0 auto 0 0; border-radius: 4px; background: var(--accent-dim); }
.spsc-lrow.spsc-near .spsc-bar { background: var(--accent); }
.spsc-mark { position: absolute; top: -4px; bottom: -4px; width: 1px; background: var(--text); }
.spsc-lval { text-align: right; font-variant-numeric: tabular-nums; color: var(--text-dim); }
.spsc-lrow.spsc-near .spsc-lval { color: var(--text); font-weight: 600; }
.spsc-range { display: flex; align-items: center; gap: 8px; height: 44px; flex: none; }
.spsc-range > span:first-child { color: var(--text-dim); white-space: nowrap; }
.spsc-range input { flex: 1; min-width: 0; height: 44px; margin: 0; accent-color: var(--accent); }
.spsc-range .spsc-lval { min-width: 40px; }
.spsc-right { display: flex; flex-direction: column; gap: 8px; min-width: 0; min-height: 0; }
.spsc-readout { padding: 8px 10px; border: 1px solid var(--border); border-radius: var(--radius-m); background: var(--surface); display: flex; flex-direction: column; gap: 2px; flex: none; }
.spsc-readout b { font-size: 12px; }
.spsc-readout span { color: var(--text-dim); }
.spsc-readout.spsc-off b { color: var(--danger); }
.spsc-sample { flex: 1; min-height: 0; display: grid; place-items: center; border: 1px dashed var(--border); border-radius: var(--radius-m); overflow: hidden; padding: 10px; }
.spsc-cardwrap { display: flex; flex-direction: column; align-items: center; gap: 8px; min-width: 0; }
.spsc-card { display: flex; flex-direction: column; width: min(100%, 280px); background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-l); }
.spsc-inline { display: flex; align-items: center; flex-wrap: wrap; }
.spsc-avatar { width: 22px; height: 22px; border-radius: 50%; background: var(--accent-dim); flex: none; }
.spsc-chip { padding: 1px 8px; border-radius: var(--radius-pill); border: 1px solid var(--border); font-size: 10px; white-space: nowrap; }
.spsc-btn { padding: 3px 10px; border-radius: var(--radius-s); border: 1px solid var(--border); font-size: 10px; white-space: nowrap; }
.spsc-btn-primary { background: var(--accent); color: var(--bg); border-color: var(--accent); }
.spsc-cap { font-size: 10px; color: var(--text-dim); font-variant-numeric: tabular-nums; white-space: nowrap; }
.spsc-cap.spsc-off { color: var(--danger); }
.spsc-consensus { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 6px; flex: none; }
.spsc-consensus > span:first-child { color: var(--text-dim); }
.spsc-chip.spsc-hit { border-color: var(--accent); color: var(--text); font-weight: 600; }
.spsc-note { color: var(--text-dim); }
.spsc-stage { animation: spsc-in 0.4s ease-out both; }
@keyframes spsc-in { from { opacity: 0; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .spsc-stage { animation: none; } }
/* 画布下限(窄屏档舞台画布,见 global.css「窄屏档的演示舞台」):刻度梯(最小 300px)与「读数 + 样张」
   并排是本条的对照方式——手机档 294 宽的舞台里右列整列落到舞台外;不压扁,舞台横向可拖。
   单栏档(≤900px)舞台没有定高、只保底 320px,13 档刻度 + 滑杆 + 读数 + 样张要 500px 才放得下 */
.demo-stage { --stage-min-width: 560px; }
@media (max-width: 900px) { .demo-stage { min-height: 500px; } }
`;

/**
 * 间距刻度演示:左列阶梯图(条长 ∝ px 值,扫描线 = want,最近令牌高亮),
 * 右列样例卡片(所有留白取同一个值:吸附 = 最近令牌,不吸附 = 原始值),
 * 底部四家交集。system/want/snap 均订阅 store;几何变化无 transition。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const read = (): ScaleParams => ({
    system: store.get("system") as string,
    want: store.get("want") as number,
    snap: store.get("snap") as string,
  });
  const [p, setP] = useState<ScaleParams>(read);

  useEffect(
    () =>
      store.subscribe(() => {
        setP(read());
      }),
    [store],
  );

  const scale: Scale = p.system in SCALES ? SCALES[p.system as SystemId] : SCALES.carbon;
  const want = Math.min(MAX_PX, Math.max(0, p.want));
  const near = nearest(scale, want);
  const snapped = p.snap === "on";
  const onScale = near.delta === 0;
  const gap = snapped ? near.px : want;
  const offScale = !snapped && !onScale;
  const values = scale.tokens.map(([, v]) => v);
  const min = Math.min(...values);
  const max = Math.max(...values);

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="spsc-stage">
        <div className="spsc-head">
          <b>{scale.label}</b>
          <span>
            {scale.base > 0
              ? t(`基准 ${scale.base}px · ${scale.tokens.length} 档 · ${min}–${max}px`, `Base ${scale.base}px · ${scale.tokens.length} steps · ${min}–${max}px`)
              : t(`基准未声明 · ${scale.tokens.length} 档 · ${min}–${max}px`, `Base not declared · ${scale.tokens.length} steps · ${min}–${max}px`)}
          </span>
        </div>
        <div className="spsc-main">
          <div className="spsc-left">
            <div className="spsc-ladder" aria-hidden="true">
              {scale.tokens.map(([name, px]) => {
                const isNear = name === near.name;
                return (
                  <div key={name} className={"spsc-lrow" + (isNear ? " spsc-near" : "")}>
                    <span className="spsc-lname">{name}</span>
                    <span className="spsc-track">
                      <span className="spsc-bar" style={{ width: `${(px / MAX_PX) * 100}%` }} />
                      <span className="spsc-mark" style={{ left: `${(want / MAX_PX) * 100}%` }} />
                    </span>
                    <span className="spsc-lval">{px}</span>
                  </div>
                );
              })}
            </div>
            <div className="spsc-range">
              <span>{t("想要的间距", "Target spacing")}</span>
              <input
                type="range"
                min={0}
                max={MAX_PX}
                step={1}
                value={want}
                aria-label={t("想要的间距(像素)", "Target spacing (pixels)")}
                onChange={(e) => store.set("want", Number(e.target.value))}
              />
              <span className="spsc-lval">{want}px</span>
            </div>
          </div>
          <div className="spsc-right">
            <p className={"spsc-readout" + (offScale ? " spsc-off" : "")}>
              {snapped ? (
                <b>
                  {near.name} = {near.px}px
                </b>
              ) : onScale ? (
                <b>
                  {want}px = {near.name}
                </b>
              ) : (
                <b>{t(`${want}px 不在刻度上 · off-scale`, `${want}px off-scale`)}</b>
              )}
              <span>
                {onScale
                  ? t("原始值正好落在刻度上", "Value lands exactly on the scale")
                  : t(
                      `最近令牌 ${near.name}(${near.px}px),与 ${want}px 差 ${signed(near.delta)}px`,
                      `Nearest token ${near.name} (${near.px}px), differs from ${want}px by ${signed(near.delta)}px`,
                    )}
              </span>
            </p>
            <div className="spsc-sample" aria-hidden="true">
              <div className="spsc-cardwrap">
                <div className="spsc-card" style={{ padding: gap, gap }}>
                  <div className="spsc-inline" style={{ gap }}>
                    <span className="spsc-avatar" />
                    <b>{t("标题 Title", "Title")}</b>
                  </div>
                  <p style={{ margin: 0 }}>{t("一行说明文字,长度控制在两行以内。", "Description text, kept within two lines.")}</p>
                  <div className="spsc-inline" style={{ gap }}>
                    <span className="spsc-chip">{t("标签 tag", "Tag")}</span>
                    <span className="spsc-chip">{t("标签 tag", "Tag")}</span>
                  </div>
                  <div className="spsc-inline" style={{ gap }}>
                    <span className="spsc-btn spsc-btn-primary">{t("主操作", "Primary")}</span>
                    <span className="spsc-btn">{t("次要", "Secondary")}</span>
                  </div>
                </div>
                <span className={"spsc-cap" + (offScale ? " spsc-off" : "")}>
                  {t(`卡片留白 gap = ${gap}px · ${near.name}`, `Card gap = ${gap}px · ${near.name}`)}
                  {offScale ? t("(不在刻度上 off-scale)", " (off-scale)") : ""}
                </span>
              </div>
            </div>
            <div className="spsc-consensus">
              <span>{t("四家共有 all four", "All four")}</span>
              {COMMON.map((v) => (
                <span key={v} className={"spsc-chip" + (v === gap ? " spsc-hit" : "")}>
                  {v}
                </span>
              ))}
              <span className="spsc-note">{t("Apple HIG · M3:未公布离散刻度", "Apple HIG · M3: no published discrete scale")}</span>
            </div>
          </div>
        </div>
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
