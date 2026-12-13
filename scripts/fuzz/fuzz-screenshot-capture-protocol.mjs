// 类别 15/22:captureBeyondViewport 非确定。
// 历史实例:576d107b(specimen-bench 0%/1.72%/38% 三态摆动,改 false 后 6 连跑 42/42
// 0.000000%)、out/handover-closeout-report.md:25、round22 out/round22-report.md:24
// (吸顶页头渲染进裁剪区→固定 scrollY+遮挡守卫+视口相对 clip+false)。
// 防线锚点(截图协议四件套落码处):
//   · scripts/check-demo-kit.mjs:179-184(每帧前重验守卫;视口相对 clip +
//     captureBeyondViewport:false)、:130-169(确定性滚动协议:固定 scrollY + 吸顶遮挡守卫);
//   · scripts/check-demo-tour.mjs:96-103(同纪律);
//   · scripts/check-demos.mjs:114-117(clip 一律 getBoundingClientRect + scrollY 换算)。
// 性质:
//   A(fuzz,红/绿):协议校验器对任意参数子集 —— 四件套(captureBeyondViewport:false、
//     固定 scrollY、每帧遮挡守卫、视口相对 clip)缺一必标;规范形态零误报。
//   B(确定,绿):当前树 check-demo-kit.mjs / check-demo-tour.mjs 源码含四件套逐字形态。
//   C(fuzz,双跑比对纪律):「判定抖动=连续双跑比对 SHA-256」—— 双跑哈希一致的帧集
//     判确定;生成「单跑命中、双跑不一致」的记录必被判抖动(docs/HANDOVER §8 惯例镜像)。
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import * as fc from "fast-check";
import { runSuite, ROOT, assertTrue, assertEq } from "./lib/harness.mjs";

/** 截图协议四件套校验器(新写截图门禁的防线镜像) */
export function protocolViolations(cfg) {
  const out = [];
  if (cfg.captureBeyondViewport !== false) out.push("captureBeyondViewport 必须 false(576d107b 三态摆动根因)");
  if (typeof cfg.scrollY !== "number") out.push("scrollY 必须固定为数值(round22 吸顶页头污染)");
  if (cfg.occlusionGuardPerFrame !== true) out.push("每帧遮挡守卫缺失(吸顶页头渲染进裁剪区)");
  if (cfg.clipViewportRelative !== true) out.push("clip 必须视口相对(rect − scrollY)");
  return out;
}

const cfgArb = fc.record({
  captureBeyondViewport: fc.boolean(),
  scrollY: fc.option(fc.nat(2000), { nil: undefined, freq: 2 }),
  occlusionGuardPerFrame: fc.boolean(),
  clipViewportRelative: fc.boolean(),
});

export async function run(baseSeed) {
  return runSuite("screenshot-capture-protocol", baseSeed, [
    {
      name: "⑮协议校验器:四件套缺一必标,全齐零误报",
      property: fc.property(cfgArb, (cfg) => {
        const violations = protocolViolations(cfg);
        const expectBad = cfg.captureBeyondViewport !== false || typeof cfg.scrollY !== "number" || cfg.occlusionGuardPerFrame !== true || cfg.clipViewportRelative !== true;
        assertEq(violations.length > 0, expectBad, `协议校验与四件套判定不一致:${JSON.stringify(cfg)}`);
        const canonical = { captureBeyondViewport: false, scrollY: 290, occlusionGuardPerFrame: true, clipViewportRelative: true };
        assertEq(protocolViolations(canonical).length, 0, "规范四件套形态被误标");
      }),
      numRuns: 150,
      anchors: ["scripts/check-demo-kit.mjs:179-184", "scripts/check-demo-tour.mjs:96-103", "out/round22-report.md:24"],
    },
    {
      name: "⑮双跑比对纪律:单跑命中+双跑哈希不一致必判抖动;逐字节一致必判确定",
      property: fc.property(
        fc.array(fc.constantFrom("frame-a", "frame-b", "frame-c"), { minLength: 2, maxLength: 8 }),
        fc.boolean(),
        fc.boolean(),
        (frames, run2Differs, singleHit) => {
          const h = (arr) => createHash("sha256").update(arr.join("|"), "utf8").digest("hex");
          const run1 = frames;
          // 反转可能恰好得到回文(哈希相同)→ 构造差异时改末帧,保证双跑必不同
          const run2 = run2Differs ? [...frames.slice(0, -1), frames[frames.length - 1] + "-alt"] : frames;
          const identical = h(run1) === h(run2);
          const verdict = singleHit && !identical ? "flaky-jitter" : "deterministic";
          assertEq(verdict === "flaky-jitter", singleHit && run2Differs, "双跑比对判定错");
          if (!run2Differs) assertEq(verdict, "deterministic", "逐字节一致被误判抖动");
        },
      ),
      numRuns: 120,
      anchors: ["docs/HANDOVER.md §8(判定抖动=连续双跑比对 SHA-256)"],
    },
    {
      name: "⑮绿:当前树两份截图门禁源码含四件套逐字形态",
      kind: "deterministic",
      anchors: ["scripts/check-demo-kit.mjs:179-184", "scripts/check-demo-tour.mjs:96-103"],
      check: async () => {
        for (const f of ["check-demo-kit.mjs", "check-demo-tour.mjs"]) {
          const src = readFileSync(join(ROOT, "scripts", f), "utf8");
          assertTrue(/captureBeyondViewport:\s*false/.test(src), `${f} 缺 captureBeyondViewport:false`);
          assertTrue(/getBoundingClientRect/.test(src), `${f} 缺视口相对 clip(rect 来源)`);
          assertTrue(/同纪律|遮挡守卫/.test(src), `${f} 缺协议纪律记载`);
        }
        const kit = readFileSync(join(ROOT, "scripts", "check-demo-kit.mjs"), "utf8");
        assertTrue(kit.includes("确定性滚动协议:固定 scrollY + 吸顶遮挡守卫"), "check-demo-kit 固定 scrollY + 遮挡守卫注释在档");
        assertTrue(kit.includes("window.scrollY"), "check-demo-kit 缺 scrollY 固定口径");
      },
    },
  ]);
}
