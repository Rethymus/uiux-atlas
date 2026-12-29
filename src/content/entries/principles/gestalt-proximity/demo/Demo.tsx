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

const css = `
.demo-stage {
  --gp-gap: 36px;
  --gp-inner: 10px;
}
.gp-field { position: absolute; inset: 0; }
.gp-board {
  position: absolute;
  left: 50%;
  top: 50%;
  translate: -50% -50%;
  display: flex;
  gap: var(--gp-gap);
  transition: gap 0.2s ease;
}
.gp-group {
  display: flex;
  gap: var(--gp-inner);
  padding: 0;
  border: 0;
  background: transparent;
  transition: gap 0.2s ease;
}
.gp-cell {
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  border-radius: 10px;
  background: oklch(0.52 0.1 250); /* 白字 5.5:1;原 L62 只有 3.6:1(V25) */
  color: #fff;
  font-size: 12px;
  font-weight: 650;
}
.gp-readout {
  position: absolute;
  right: 12px;
  top: 34px;
  width: 168px;
  padding: 10px 12px;
  border: 1px solid oklch(0.5 0 0 / 0.25);
  border-radius: 12px;
  background: color-mix(in srgb, var(--surface) 80%, transparent);
  font-size: 12px;
  line-height: 1.7;
  font-variant-numeric: tabular-nums;
}
.gp-verdict[data-strong="true"] { color: var(--ok); }
.gp-verdict[data-strong="false"] { color: var(--danger); }
.gp-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  max-width: 34%;
  font-size: 11px;
  line-height: 1.5;
  color: var(--text-dim);
}
@media (max-width: 900px) {
  /* V31 窄屏:瓷片板、间距读数、说明改纵向文档流——读数不再压瓷片、说明不再穿过瓷片,
     360 与 768 的叠印同根因,一并修 */
  .gp-field { position: static; width: 100%; display: flex; flex-direction: column; gap: 12px; padding: 12px 4px; }
  /* V32:板与组都允许换行——gap 拉满(96px)时三组共 1032px,768 档 686px 的舞台放不下,
     第 9–12 枚被舞台的 overflow 裁掉(实测);放得下时换行不触发,版面不变 */
  .gp-board { position: static; translate: none; flex-wrap: wrap; justify-content: center; }
  .gp-group { flex-wrap: wrap; justify-content: center; }
  .gp-readout { position: static; width: auto; }
  .gp-hint { position: static; max-width: none; }
}
@media (max-width: 480px) {
  .gp-board { flex-direction: column; align-items: center; }
  .gp-group { flex-wrap: wrap; justify-content: center; }
}
@media (prefers-reduced-motion: reduce) {
  .gp-board, .gp-group { transition: none; }
}
`;

export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const [layout, setLayout] = useState(() => store.get("layout") as string);

  useEffect(
    () =>
      store.subscribe(() => {
        setLayout(store.get("layout") as string);
      }),
    [store],
  );

  const uniform = layout === "uniform";

  const boardStyle = uniform
    ? { gap: "var(--gp-inner)" }
    : { gap: "var(--gp-gap)" };

  const groupStyle = uniform ? { gap: "var(--gp-inner)" } : undefined;

  const gap = store.get("gap") as number;
  const inner = store.get("inner") as number;
  const ratio = inner > 0 ? gap / inner : Infinity;
  const strong = uniform ? false : gap >= inner * 2;

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="gp-field">
        <div className="gp-board" style={boardStyle}>
          {[0, 1, 2].map((g) => (
            <div key={g} className="gp-group" style={groupStyle} aria-label={t(`组 ${g + 1},4 个元素`, `Group ${g + 1}, 4 items`)}>
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className="gp-cell">{g * 4 + i + 1}</span>
              ))}
            </div>
          ))}
        </div>

        <aside className="gp-readout" aria-label={t("间距读数 Spacing readout", "Spacing readout")}>
          <b>{t("间距读数 Spacing", "Spacing")}</b>
          <p style={{ margin: 0 }}>
            {uniform ? (
              <>
                {t("均匀网格 uniform:全部等距", "Uniform grid: all gaps equal")}
                <br />
                {t("分组感知 ", "Grouping perceived ")}<span className="gp-verdict" data-strong="false">{t("无 none", "none")}</span>
              </>
            ) : (
              <>
                {t(`组间 gap: ${gap}px`, `Between groups: ${gap}px`)}
                <br />
                {t(`组内 inner: ${inner}px`, `Within group: ${inner}px`)}
                <br />
                {t(
                  `比值 ratio: ${ratio === Infinity ? "∞" : `${ratio.toFixed(1)} : 1`}`,
                  `Ratio: ${ratio === Infinity ? "∞" : `${ratio.toFixed(1)} : 1`}`,
                )}
                <br />
                {t("分组感知", "Grouping perceived")}{" "}
                <span className="gp-verdict" data-strong={strong}>
                  {strong ? t("成立 strong", "strong") : t("崩解 weak", "weak")}
                </span>
              </>
            )}
          </p>
        </aside>

        <p className="gp-hint">
          {t(
            "把 gap 拖小到等于 inner,三组退化成 12 个散点;切到 uniform 看阴性对照。 Drag gap down to equal inner and the groups dissolve; uniform is the negative control.",
            "Drag gap down to equal inner and the groups dissolve; uniform is the negative control.",
          )}
        </p>
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
