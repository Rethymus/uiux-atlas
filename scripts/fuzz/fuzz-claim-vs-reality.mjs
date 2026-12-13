// 类别 21/22:声明-实况失配(教学文案/数值)。
// 历史实例:91d0a632(R1 五条终修:措辞向 Demo 实况对齐)、round30
// out/round30-report.md:24(scene 数值笔误 offset 12px/箭头 6px → 实测 8px/10×10;
// §三 ~100ms 意图延时声称未实现 → 真实现)、round26 out/round26-report.md:51(arcGap
// 28.2px 说法 → 更正 √2·P≈22.6px/外扩 6.6px 四处+如实注记)。
// 防线锚点:fresh-eyes 三路复核 Edge 实测 + 定向复验探针(round30 §四 r30-reverify.mjs
// 9/9 全过)+「scene 数值与 demo 实测对齐」纪律。
// 性质:
//   A(fuzz,红/绿):声明-实测比较器 —— |claim − measured| > 容差必标;容差内必过。
//   B(确定,红):两历史红例逐字(offset 12 vs 实测 8,容差 2;arcGap 28.2 vs 22.6,
//     容差 1)必标;更正后数值必过。
// 分类 gap 已记档:文案正确性无机器门禁,靠评审抽样;断言面外的措辞失配仍漏。
export function claimMismatch(claim, measured, tolerancePx) {
  return Math.abs(claim - measured) > tolerancePx ? `声明 ${claim} 与实测 ${measured} 差 ${Math.abs(claim - measured).toFixed(1)}px 超 ${tolerancePx}px 容差` : null;
}

import * as fc from "fast-check";
import { runSuite, assertTrue, assertEq } from "./lib/harness.mjs";

export async function run(baseSeed) {
  return runSuite("claim-vs-reality", baseSeed, [
    {
      name: "㉑声明-实测比较器:超容差必标,容差内必过(含边界 =容差)",
      property: fc.property(
        fc.float({ min: 0, max: 200, noNaN: true }),
        fc.float({ min: 0, max: 200, noNaN: true }),
        fc.float({ min: 0.5, max: 8, noNaN: true }),
        (claim, measured, tol) => {
          const mismatch = claimMismatch(claim, measured, tol);
          const expect = Math.abs(claim - measured) > tol;
          assertEq(mismatch !== null, expect, `比较器判定错(${claim} vs ${measured}, 容差 ${tol})`);
          assertEq(claimMismatch(claim, measured, Math.abs(claim - measured)), null, "恰等于容差应放过");
        },
      ),
      numRuns: 200,
      anchors: ["round30 §四 r30-reverify.mjs 9/9", "out/round30-report.md:24"],
    },
    {
      name: "㉑历史红例逐字:offset 12 vs 实测 8 标;arcGap 28.2 vs 22.6 标;更正值过",
      kind: "deterministic",
      anchors: ["out/round30-report.md:24", "out/round26-report.md:51", "91d0a632"],
      check: async () => {
        assertTrue(claimMismatch(12, 8, 2) !== null, "round30 offset 笔误(12 vs 8)未标");
        assertTrue(claimMismatch(28.2, 22.6, 1) !== null, "round26 arcGap 说法(28.2 vs √2·P≈22.6)未标");
        assertEq(claimMismatch(8, 8, 2), null, "更正后 offset 应过");
        assertEq(claimMismatch(22.6, 22.63, 1), null, "更正后 arcGap 应过");
      },
    },
  ]);
}
