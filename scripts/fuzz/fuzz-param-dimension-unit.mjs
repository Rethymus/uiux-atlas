// 类别 14/22:m3 指示器 0×0 参数缺陷。
// 历史实例:576d107b(m3-navigation-pill 指示器 0×0:参数缺 dimension/px,CSS 失效;
// 同批修 stretchy 胶囊哑铃几何)、out/handover-closeout-report.md:20。
// 防线锚点:
//   · scripts/verify-entries.mjs:529(dimension 型 unit 必填静态校验);
//   · out/nav-review/ 三轮人工复核 Edge 实测 + check:demos 9/9 行为断言(渲染层)。
// 性质:
//   A(fuzz,红/绿):静态校验对「数字有值但缺 unit/维度」必拒(dimension 型);
//      有 unit 的合法 dimension 零误报。
//   B(fuzz,文档化缺口陷阱):value=0 + unit 合法 → 静态校验照过而派生 CSS 得 0×0
//      (渲染层不可见)—— 渲染形状计算器必标记,静态校验必放行(缺口面逐例锁定)。
//   C(确定,绿):当前树 m3-navigation-pill / stretchy-indicator schema 的 dimension
//      参数全部带非空 unit(576d107b 修复在库)。
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import * as fc from "fast-check";
import { runSuite, ROOT, assertTrue, assertEq } from "./lib/harness.mjs";

/** 静态校验镜像(verify-entries.mjs:528-533,dimension 分支) */
function staticDimensionProblems(p) {
  const out = [];
  if (p.type !== "dimension") return out;
  if (typeof p.unit !== "string" || !p.unit) out.push("unit missing");
  for (const k of ["min", "max", "step", "default"]) if (typeof p[k] !== "number") out.push(`${k} not number`);
  return out;
}

/** 渲染形状计算器(行为断言的静态替身):派生 CSS 宽高 → 可见性 */
function renderedBox(p) {
  // 指示器宽 = default 值 + unit;高 = 另一 dimension 参数(缺 = 0)
  const widthVal = typeof p.default === "number" ? p.default : 0;
  const heightVal = typeof p.thickness === "number" ? p.thickness : 0;
  const unit = typeof p.unit === "string" && p.unit ? p.unit : "px";
  const width = `${widthVal}${unit}`;
  const height = `${heightVal}${unit}`;
  const invisible = widthVal <= 0 || heightVal <= 0;
  return { width, height, invisible, zeroCross: invisible };
}

const dimArb = fc.record({
  unit: fc.option(fc.constantFrom("px", "em", "%"), { nil: undefined, freq: 2 }),
  defVal: fc.float({ min: -4, max: 24, noNaN: true }),
  thickness: fc.option(fc.float({ min: -2, max: 12, noNaN: true }), { nil: undefined, freq: 2 }),
});

export async function run(baseSeed) {
  return runSuite("param-dimension-unit", baseSeed, [
    {
      name: "⑭静态校验:dimension 缺/空 unit 必拒;数字有值但缺维度亦拒(min/max/step/default)",
      property: fc.property(dimArb, ({ unit, defVal, thickness }) => {
        const base = { type: "dimension", unit, min: 0, max: 100, step: 1, default: defVal, thickness };
        const problems = staticDimensionProblems(base);
        const expectUnitFault = typeof unit !== "string" || !unit;
        assertEq(problems.includes("unit missing"), expectUnitFault, `unit 校验错(unit=${String(unit)})`);
        // 缺维度(去掉 min)必拒
        const { min, ...noMin } = base;
        assertTrue(staticDimensionProblems(noMin).length > 0, "缺 min 维度未被拒");
        // 有 unit 合法 → 零误报
        if (!expectUnitFault) {
          const good = { ...base, thickness: typeof thickness === "number" ? thickness : 2 };
          assertEq(staticDimensionProblems(good).length, 0, "合法 dimension 被误拒");
        }
      }),
      numRuns: 150,
      anchors: ["scripts/verify-entries.mjs:528-533", "576d107b"],
    },
    {
      name: "⑭缺口陷阱:value=0+unit 合法 → 静态放行但渲染 0×0;渲染形状计算器必标记",
      property: fc.property(dimArb, ({ unit, thickness }) => {
        const u = typeof unit === "string" && unit ? unit : "px";
        const zeroWidth = { type: "dimension", unit: u, min: 0, max: 100, step: 1, default: 0, thickness: typeof thickness === "number" ? thickness : 2 };
        const zeroHeight = { ...zeroWidth, default: 8, thickness: 0 };
        for (const p of [zeroWidth, zeroHeight]) {
          assertEq(staticDimensionProblems(p).length, 0, "0 值合法 unit 不应被静态校验拒(缺口面:静态只查 unit)");
          const box = renderedBox(p);
          assertTrue(box.invisible, `0 值参数派生 ${box.width}×${box.height} 应被渲染形状计算器标记`);
        }
      }),
      numRuns: 100,
      anchors: ["分类 gap:0×0 是渲染层结果,纯静态校验查不出,依赖行为断言命中"],
    },
    {
      name: "⑭绿:当前树 m3-navigation-pill / stretchy-indicator 的 dimension 参数全带非空 unit",
      kind: "deterministic",
      anchors: ["576d107b", "out/handover-closeout-report.md:20"],
      check: async () => {
        for (const [cat, slug] of [["components", "m3-navigation-pill"], ["motion", "stretchy-indicator"]]) {
          const p = join(ROOT, "src", "content", "entries", cat, slug, "schema.json");
          assertTrue(existsSync(p), `${cat}/${slug} schema.json 缺失`);
          const schema = JSON.parse(readFileSync(p, "utf8"));
          for (const param of schema.params ?? []) {
            if (param.type === "dimension") {
              assertTrue(typeof param.unit === "string" && param.unit !== "", `${cat}/${slug}.${param.name} dimension 缺 unit`);
            }
          }
        }
      },
    },
  ]);
}
