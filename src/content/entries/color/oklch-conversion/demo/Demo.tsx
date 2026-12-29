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

/** —— 零依赖转换链(调研 14§2.4,Node v22 实跑核验:往返误差 6.7e-7) —— */

const srgb2lin = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lin2srgb = (c: number): number =>
  c <= 0.0031308 ? c * 12.92 : 1.055 * Math.cbrt(c * c * c) - 0.055;

function oklabToSrgb(L: number, a: number, b: number): [number, number, number] {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3, m = m_ ** 3, s = s_ ** 3;
  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return [lin2srgb(lin[0]), lin2srgb(lin[1]), lin2srgb(lin[2])];
}

function hexToRgb8(hex: string): [number, number, number] {
  const v = hex.replace("#", "");
  const n = parseInt(v.length === 3 ? v.replace(/./g, (c) => c + c) : v.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const REF_CHIPS: { hex: string; zh: string; en: string }[] = [
  { hex: "#ff0000", zh: "纯红(核验值)", en: "pure red (verified)" },
  { hex: "#ffffff", zh: "白 → OKLab(1,0,0)", en: "white → OKLab(1,0,0)" },
  { hex: "#767676", zh: "AA 临界灰", en: "AA-critical gray" },
];

const css = `
/* light-03(视觉精修 R5·浅色):曾 position:absolute + inset:0 + 顶距 30px——
   顶距小于舞台铭牌占位(plate 12px + ~24px 高 ≈ 36px),首行「sRGB 8bit」的
   条纹带顶端钻进铭牌下缘;且 inset:0 绕过了 .demo-stage 的 flex 居中与定高,
   ~190px 内容顶置、「反向链」以下 ~320px 全是空网格纸。现改静态块 + 定宽,
   由 .demo-stage 既有 flex 居中把「内容 + 底注」作为整体垂直居中(与命令面板
   等同页型的居中构图一致);顶距 52px ≥ 铭牌占位 + 裕量 */
.ok-stage { display: flex; flex-direction: column; gap: 2px; padding: 52px 16px 12px; inline-size: min(100%, 640px); margin-inline: auto; }
.ok-row {
  display: grid; grid-template-columns: 128px 1fr 22px; align-items: center; gap: 8px;
  padding: 2px 8px; border-radius: 8px; min-height: 0;
}
.ok-row:nth-child(odd) { background: color-mix(in srgb, var(--border) 16%, transparent); }
/* light-09(视觉精修 R5·浅色):三处 11px 曾低于本站纪律「faint/meta ≥12px」
   (global.css --text-faint 注释明示)——统一提到 var(--step--1)(12–13px),
   行 padding 3px→2px 抵消表格增高 */
.ok-name { font-size: var(--step--1); color: var(--text-dim); white-space: nowrap; }
.ok-vals { font-size: var(--step--1); color: var(--text); font-variant-numeric: tabular-nums; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
.ok-chip { width: 20px; height: 14px; border-radius: 4px; border: 1px solid var(--border); justify-self: end; }
.ok-foot { margin-top: 8px; display: flex; flex-wrap: wrap; gap: 6px; align-items: center; font-size: var(--step--1); color: var(--text-faint); font-variant-numeric: tabular-nums; }
.ok-tag { padding: 1px 9px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); }
.ok-chips { display: flex; gap: 4px; }
.ok-chips button {
  border: 1px solid var(--border); border-radius: 999px; background: transparent;
  padding: 2px 10px; font-size: var(--step--1); cursor: pointer; color: var(--text-dim);
}
.ok-chips button[aria-pressed="true"] { background: var(--accent); border-color: transparent; color: var(--bg); }
.ok-stage { animation: ok-in 0.4s ease-out both; }
@keyframes ok-in { from { opacity: 0; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .ok-stage { animation: none; } }
@media (max-width: 640px) {
  /* V27 窄屏(≤640px 视口,桌面档不受影响):294px 舞台扣掉四周 24px 内距后表格只有
     244px,「128px 名称列 + 22px 色块」把数值列压剩 ~32px,nowrap 数值文本盒伸出
     舞台右缘最多 83px、折行后又逐行省略号截断。表格左右各外扩 24px 抵消舞台内距
     (铺满舞台内容区,不越过 overflow:hidden 的裁剪边),数值列回到 ~78px;
     再允许数值在分隔符(逗号 / 间隔点)处折行,行随内容增高,数值按 token 完整可读。 */
  .ok-stage { inline-size: calc(100% + 48px); margin-inline: -24px; }
  .ok-vals { white-space: normal; }
}
`;

const fmt = (x: number, d = 4): string => String(+x.toFixed(d));

/**
 * OKLCH 转换公式演示:source(hex,面板参数)驱动五段转换流水线,
 * 每级中间值可见,末行显示反向链往返误差;无自主动画。
 */
export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const [hex, setHex] = useState(() => (store.get("source") as string).toUpperCase());

  useEffect(
    () =>
      store.subscribe(() => {
        setHex((store.get("source") as string).toUpperCase());
      }),
    [store],
  );

  const [r8, g8, b8] = hexToRgb8(hex);
  const [r, g, b] = [r8 / 255, g8 / 255, b8 / 255];
  const [lr, lg, lb] = [srgb2lin(r), srgb2lin(g), srgb2lin(b)];
  const l = 0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb;
  const m = 0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb;
  const s = 0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb;
  const [l_, m_, s_] = [Math.cbrt(l), Math.cbrt(m), Math.cbrt(s)];
  const [L, a, bb] = [
    0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_,
    1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_,
    0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_,
  ];
  const C = Math.sqrt(a * a + bb * bb);
  const Hdeg = C <= 4e-6 ? NaN : ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360;
  const [rb, gb, bbin] = oklabToSrgb(L, a, bb);
  const err = Math.max(
    Math.abs(rb - r),
    Math.abs(gb - g),
    Math.abs(bbin - b),
  ).toExponential(1);

  const cssOut = Number.isNaN(Hdeg)
    ? `oklch(${fmt(L * 100, 1)}% ${fmt(C, 4)} 0)` // 灰色:H 未定义,取 0
    : `oklch(${fmt(L * 100, 1)}% ${fmt(C, 4)} ${fmt(Hdeg, 2)})`;

  const rows: { name: string; vals: string; chip?: string }[] = [
    { name: "sRGB 8bit", vals: `${r8}, ${g8}, ${b8}`, chip: hex },
    { name: t("线性 sRGB(γ 解码)", "Linear sRGB (γ)"), vals: `${fmt(lr)}, ${fmt(lg)}, ${fmt(lb)}` },
    { name: t("LMS(矩阵①)", "LMS (matrix ①)"), vals: `${fmt(l)}, ${fmt(m)}, ${fmt(s)}` },
    { name: t("LMS′(立方根)", "LMS′ (cube root)"), vals: `${fmt(l_)}, ${fmt(m_)}, ${fmt(s_)}` },
    { name: t("OKLab(矩阵②)", "OKLab (matrix ②)"), vals: `L ${fmt(L)} · a ${fmt(a)} · b ${fmt(bb)}` },
    {
      name: t("OKLCH(柱坐标)", "OKLCH (cylindrical)"),
      vals: `L ${fmt(L * 100, 1)}% · C ${fmt(C, 4)} · H ${Number.isNaN(Hdeg) ? "—" : fmt(Hdeg, 2) + "°"}`,
    },
    { name: t("反向链 → sRGB", "Inverse chain → sRGB"), vals: `${fmt(rb * 255, 2)}, ${fmt(gb * 255, 2)}, ${fmt(bbin * 255, 2)}` },
  ];

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="ok-stage">
        {rows.map((row) => (
          <div className="ok-row" key={row.name}>
            <span className="ok-name">{row.name}</span>
            <code className="ok-vals">{row.vals}</code>
            {row.chip ? (
              <span className="ok-chip" style={{ background: row.chip }} aria-hidden="true" />
            ) : (
              <span />
            )}
          </div>
        ))}
        <div className="ok-foot">
          <span className="ok-tag">{cssOut}</span>
          <span className="ok-tag">{t(`往返误差 max|Δ| = ${err}`, `Round-trip error max|Δ| = ${err}`)}</span>
          <span className="ok-chips" role="group" aria-label={t("参考色 Reference colors", "Reference colors")}>
            {REF_CHIPS.map((c) => (
              <button
                key={c.hex}
                type="button"
                aria-pressed={hex === c.hex}
                title={c.en}
                onClick={() => store.set("source", c.hex)}
              >
                {t(c.zh, c.en)}
              </button>
            ))}
          </span>
        </div>
        <style>{css}</style>
      </div>
    </DemoStage>
  );
}
