// 类别 19/22:重构接线缺陷误诊 flake(漏传参数/解构键名错)。
// 历史实例:065a3a26(S12/S13 openPourCase 漏传 opts:{soundOn:true} → 确定性 FAIL,
// 即 c07e8a58 所记「已知 flake」的真实根因;S4 shootRefPair 解构键名不匹配
// {darkRefS,lightRefS} → pngjs TypeError 中止)。
// 防线锚点:归因流程 = 39 确定性帧跨原码+重构码×旧+新 dist 9 轮逐字节一致证伪 flake
// 假说(065a3a26);各轮 log+sha256 存证 out/theme-fx-rounds/。
// 分类 gap:「已知 flake」标签一旦入库,后续轮会跳过归因;无门禁强制对 flake 做根因复判。
// 性质:
//   A(fuzz,红/绿):flake 分类器 —— 结果序列跨轮恒定 FAIL 必判「deterministic-fail」
//     绝不判 flake(c07e8a58 教训);仅跨轮变化才判 flake。
//   B(fuzz,红/绿):调用形状校验器 —— 漏传参数 / 解构键名错配必标;形状一致零误报。
//   C(确定,红):两历史形状逐字复现(openPourCase 缺 opts;shootRefPair 键名错配)。
import * as fc from "fast-check";
import { runSuite, assertTrue, assertEq } from "./lib/harness.mjs";

export function flakeClassifier(sequence) {
  const allFail = sequence.length > 0 && sequence.every((r) => r === "FAIL");
  const mixed = sequence.includes("FAIL") && sequence.includes("PASS");
  if (allFail) return "deterministic-fail"; // 恒定失败 = 确定性缺陷,强制根因复判,不许贴 flake
  if (mixed) return "flake";
  return "pass";
}

/** 调用形状校验器:callee 参数名表 vs caller 实参表;解构键名集合比对 */
export function callShapeViolations(callee, call) {
  const out = [];
  const missing = callee.params.filter((p) => p.required && !call.args.includes(p.name));
  if (missing.length > 0) out.push(`漏传参数:${missing.map((m) => m.name).join(", ")}`);
  if (callee.destructures) {
    const provided = new Set(call.destructureKeys ?? []);
    const mismatched = callee.destructures.filter((k) => !provided.has(k));
    if (mismatched.length > 0) out.push(`解构键名错配:期望 {${callee.destructures.join(", ")}} 实得 {${[...provided].join(", ") || "∅"}}`);
  }
  return out;
}

const seqArb = fc.array(fc.constantFrom("PASS", "FAIL"), { minLength: 1, maxLength: 9 });
const shapeArb = fc.record({
  calleeParams: fc.array(fc.record({ name: fc.constantFrom("id", "opts", "seed", "frame"), required: fc.boolean() }), { minLength: 1, maxLength: 4 }),
  provideAll: fc.boolean(),
  keys: fc.constantFrom("darkRefS", "lightRefS", "darkRef", "lightRef", "refs"),
});

export async function run(baseSeed) {
  return runSuite("flake-misdiagnosis", baseSeed, [
    {
      name: "⑲flake 分类器:恒定 FAIL 序列必判 deterministic-fail(不许贴 flake);混合序列才判 flake",
      property: fc.property(seqArb, (seq) => {
        const verdict = flakeClassifier(seq);
        const allFail = seq.every((r) => r === "FAIL");
        const mixed = seq.includes("FAIL") && seq.includes("PASS");
        if (allFail) assertEq(verdict, "deterministic-fail", `恒定 FAIL 被判 ${verdict}(c07e8a58 形态)`);
        else if (mixed) assertEq(verdict, "flake", "混合序列应判 flake");
        else assertEq(verdict, "pass", "全过序列应判 pass");
      }),
      numRuns: 150,
      anchors: ["065a3a26(39 确定性帧 9 轮证伪 flake 假说)", "c07e8a58(『已知 flake』标签先例)"],
    },
    {
      name: "⑲调用形状校验器:漏传参数/解构键名错配必标;形状一致零误报",
      property: fc.property(shapeArb, ({ calleeParams, provideAll, keys }) => {
        const callee = { params: calleeParams, destructures: ["darkRefS", "lightRefS"] };
        const call = {
          args: provideAll ? calleeParams.map((p) => p.name) : calleeParams.filter((p, i) => i > 0 || !p.required).map((p) => p.name),
          destructureKeys: keys.includes("darkRefS") && keys.includes("lightRefS") ? ["darkRefS", "lightRefS"] : [keys],
        };
        const violations = callShapeViolations(callee, call);
        const expectMissing = calleeParams.some((p) => p.required && !call.args.includes(p.name));
        const expectKeyMismatch = !call.destructureKeys.includes("darkRefS") || !call.destructureKeys.includes("lightRefS");
        assertEq(violations.length > 0, expectMissing || expectKeyMismatch, `调用形状判定不一致:${JSON.stringify(call)} → ${JSON.stringify(violations)}`);
        if (expectMissing) assertTrue(violations.some((v) => v.includes("漏传参数")), "漏传参数未被标(065a3a26 S12/S13 形态)");
        if (expectKeyMismatch) assertTrue(violations.some((v) => v.includes("解构键名错配")), "键名错配未被标(065a3a26 S4 形态)");
      }),
      numRuns: 150,
      anchors: ["065a3a26"],
    },
    {
      name: "⑲历史红例逐字:openPourCase 缺 opts;shootRefPair {darkRef,lightRef} 错配",
      kind: "deterministic",
      anchors: ["065a3a26(S12/S13 openPourCase、S4 shootRefPair)"],
      check: async () => {
        const callee = { params: [{ name: "caseId", required: true }, { name: "opts", required: true }], destructures: null };
        assertTrue(callShapeViolations(callee, { args: ["caseId"], destructureKeys: [] }).some((v) => v.includes("opts")), "漏传 opts 未标");
        const shootRefPair = { params: [], destructures: ["darkRefS", "lightRefS"] };
        assertTrue(callShapeViolations(shootRefPair, { args: [], destructureKeys: ["darkRef", "lightRef"] }).some((v) => v.includes("解构键名错配")), "键名错配未标");
        assertEq(callShapeViolations(shootRefPair, { args: [], destructureKeys: ["darkRefS", "lightRefS"] }).length, 0, "正确键名被误报");
      },
    },
  ]);
}
