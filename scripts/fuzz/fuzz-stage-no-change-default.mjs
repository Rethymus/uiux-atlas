// 类别 22/22:demo 默认态隐藏参数效果(stage-no-change)。
// 历史实例:round30 out/round30-report.md:41(第 3 轮三条新条目全败
// stage-no-change/tab-never-reached-panel,默认态可见化修复)、666ddcca(popover 默认展开/
// pip 默认模拟浮出/sheet 默认 dismissible+困焦门控)、92f1c6de(sheet dismissible/context-menu
// 默认锚可见/lightbox 缩略图墙)、round33 out/round33-report.md:41(DemoStage 不收 style
// prop——cssVar 型参数须走 store.setRoot 通道,四 demo 改造)。
// 防线锚点:
//   · scripts/check-demos.mjs:763-764 哨兵帧封口设计(预算线/迟到线,stage-no-change 分类确定);
//   · src/components/DemoStage.tsx:17(挂载交 store.setRoot,cssVar 立即落节点)、:39-55
//     (SJ-04:默认值序列化内联 style;用户调参走 store.set 通道)。
// 性质:
//   A(fuzz,红/绿):默认态可见性预测器 —— cssVar 参数走 style prop 通道(不透传)→
//     必判 stage-no-change;走 store.setRoot → 过;默认隐藏(未展开 popover 等)→ 必判
//     stage-no-change;默认态可见 → 过。
//   B(确定,绿):当前树 DemoStage.tsx 的 cssVar 通道为 store.setRoot(getEntryStore)且
//     默认值序列化内联 style 由 DemoStage 自挂(而非外部 style prop)。
//   C(确定,真实门禁实证,需 FUZZ_RUN_GATE=1):静置舞台 + 改值无像素变化的 fixture
//     跑 node scripts/check-demos.mjs 单条模式必记 stage-no-change(哨兵帧封口语义)。
import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as fc from "fast-check";
import { runSuite, ROOT, assertTrue, assertEq } from "./lib/harness.mjs";

/** 默认态可见性预测器(round25 教科书分类 + round33 通道纪律) */
export function predictedReasons({ paramChannel, defaultVisible, cssVarParam }) {
  const reasons = [];
  if (cssVarParam && paramChannel === "style-prop") {
    reasons.push("stage-no-change"); // DemoStage 不收 style prop:改值静默无效(round33)
  }
  if (!defaultVisible) {
    reasons.push("stage-no-change"); // 默认隐藏/未展开:舞台无首变(round25/round30 形态)
  }
  return reasons;
}

const demoArb = fc.record({
  cssVarParam: fc.boolean(),
  paramChannel: fc.constantFrom("style-prop", "store-setRoot"),
  defaultVisible: fc.boolean(),
});

export async function run(baseSeed) {
  const gateOn = process.env.FUZZ_RUN_GATE === "1";
  const { runGateExpect } = await import("./fuzz-stage-unstable-hazard.mjs");
  return runSuite("stage-no-change-default", baseSeed, [
    {
      name: "㉒默认态可见性预测器:style-prop 通道/默认隐藏必判 stage-no-change;setRoot+可见必过",
      property: fc.property(demoArb, (d) => {
        const reasons = predictedReasons(d);
        const expectBad = (d.cssVarParam && d.paramChannel === "style-prop") || !d.defaultVisible;
        assertEq(reasons.length > 0, expectBad, `预测器判定不一致:${JSON.stringify(d)} → ${JSON.stringify(reasons)}`);
        if (d.cssVarParam && d.paramChannel === "style-prop") {
          assertTrue(reasons.includes("stage-no-change"), "style-prop 通道未被标(round33 形态)");
        }
        if (!d.defaultVisible) assertTrue(reasons.includes("stage-no-change"), "默认隐藏未被标(round25 教科书形态)");
        if (!expectBad) {
          assertEq(reasons.length, 0, "可见+setRoot 形态被误标");
        }
      }),
      numRuns: 100,
      anchors: ["out/round30-report.md:41", "out/round33-report.md:41", "src/components/DemoStage.tsx:17,39-55"],
    },
    {
      name: "㉒绿:当前树 DemoStage 的 cssVar 通道 = store.setRoot;默认值内联 style 由组件自挂",
      kind: "deterministic",
      anchors: ["src/components/DemoStage.tsx:17,39-55,72", "round33 四 demo 改造"],
      check: async () => {
        const src = readFileSync(join(ROOT, "src", "components", "DemoStage.tsx"), "utf8");
        assertTrue(src.includes("getEntryStore"), "DemoStage 未走 getEntryStore(store.setRoot 通道)");
        assertTrue(/store\.setRoot|setRoot\(/.test(src), "setRoot 调用缺失");
        assertTrue(src.includes("defaultVarsStyle"), "默认值序列化内联 style(SJ-04)缺失");
        assertTrue(src.includes("serializeParamValue"), "与 store 同源序列化缺失");
      },
    },
    {
      name: "㉒真实门禁红例:静置舞台+改值无像素变化 fixture(经 --dist 借真实 id slider-fill 之壳)必记 stage-no-change(FUZZ_RUN_GATE=1)",
      kind: "deterministic",
      skip: gateOn ? undefined : "未设 FUZZ_RUN_GATE=1,真实门禁实证跳过;本次 ask 中已单独执行并记录",
      anchors: ["scripts/check-demos.mjs:763-764(哨兵帧封口)", "scripts/check-demos.mjs:1355-1358(单条模式校验 id 须在 entries 树)", "out/round30-report.md:41"],
      check: gateOn ? () => runGateExpect("components/slider-fill", "stage-no-change") : undefined,
    },
  ]);
}
